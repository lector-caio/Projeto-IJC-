/**
 * geminiService.ts — Integração com a API do Google Gemini (Free Tier)
 * Fornece inteligência conversacional contextualizada para a Lívia com fallback de modelos.
 */

import { LECTOR_KNOWLEDGE_BASE } from '../rag/lectorKnowledge';
import { ConversationMemory } from '../rag/types';
import { LIVIA_PERSONA } from '../../../api/_rag/persona.js';

const GEMINI_API_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) ||
  (typeof process !== 'undefined' && process.env?.VITE_GEMINI_API_KEY) ||
  '';

// Modelos prioritários suportados no Google AI Studio v1beta.
// Usamos os aliases "-latest" (em vez de fixar uma versão como "gemini-2.0-flash")
// porque a API descontinua modelos com frequência — o alias sempre aponta pro
// mais novo da mesma categoria, evitando quebrar quando o Google aposenta uma
// versão específica. "flash-lite" vem primeiro: é o mais rápido, tem o tier
// gratuito mais generoso e não gasta tokens de "thinking" à toa num chat curto.
const FALLBACK_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
];

const SYSTEM_PROMPT = `${LIVIA_PERSONA}
BASE DE CONHECIMENTO CANÔNICA DA LECTOR:
${LECTOR_KNOWLEDGE_BASE.map(
  (k) => `[${k.title}] (${k.category}):
${k.summary}
${k.content}`
).join('\n\n')}
`;

/**
 * Decide os botões de sugestão a partir do texto da resposta da Lívia —
 * usado tanto aqui quanto nas respostas da rota /api/livia-chat.
 */
export function suggestOptionsForReply(text: string): {
  isScheduleIntent: boolean;
  suggestedOptions: { label: string; action: string }[];
} {
  const lower = text.toLowerCase();
  const isScheduleIntent =
    lower.includes('agend') ||
    lower.includes('demonstração') ||
    lower.includes('horário') ||
    lower.includes('especialista');

  const suggestedOptions = isScheduleIntent
    ? [
        { label: '📅 Agendar Demonstração (15 min)', action: 'agendar_reuniao' },
        { label: '💬 Falar no WhatsApp com Consultor', action: 'whatsapp' },
        { label: '🧭 Fazer tour pela plataforma', action: 'fazer_tour' },
      ]
    : [
        { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
        { label: '🤖 O que a IA faz?', action: 'ia_lector' },
        { label: '🎓 LMS & Treinamentos', action: 'como_funciona' },
      ];

  return { isScheduleIntent, suggestedOptions };
}

export interface GeminiResponse {
  text: string;
  suggestedOptions?: { label: string; action: string }[];
  isScheduleIntent?: boolean;
}

export async function generateLiviaGeminiReply(
  userInput: string,
  memory: ConversationMemory,
  userName?: string
): Promise<GeminiResponse | null> {
  if (!GEMINI_API_KEY) {
    return null;
  }

  // Monta o histórico recente para a API do Gemini
  const recentMessages = memory.messages.slice(-6);
  const contents: Array<{ role: 'user' | 'model'; parts: [{ text: string }] }> = [];

  // Instrução do sistema como primeira mensagem contextual
  let contextPrompt = SYSTEM_PROMPT;
  if (userName) {
    contextPrompt += `\n\nNome da pessoa com quem você está conversando agora: ${userName}.`;
  }

  for (const m of recentMessages) {
    if (m.role === 'user') {
      contents.push({
        role: 'user',
        parts: [{ text: m.content }],
      });
    } else if (m.role === 'assistant') {
      contents.push({
        role: 'model',
        parts: [{ text: m.content }],
      });
    }
  }

  // Adiciona a pergunta atual se ainda não estiver
  if (
    contents.length === 0 ||
    contents[contents.length - 1].parts[0].text !== userInput
  ) {
    contents.push({
      role: 'user',
      parts: [{ text: userInput }],
    });
  }

  const payload = {
    system_instruction: {
      parts: [{ text: contextPrompt }],
    },
    contents,
    generationConfig: {
      temperature: 0.65,
      maxOutputTokens: 600,
    },
  };

  // Tenta os modelos da lista com fallback automático
  for (const model of FALLBACK_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        continue;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (rawText && typeof rawText === 'string') {
        const text = rawText.trim();
        const { isScheduleIntent, suggestedOptions } = suggestOptionsForReply(text);

        return {
          text,
          suggestedOptions,
          isScheduleIntent,
        };
      }
    } catch (_) {
      // Tenta o próximo modelo
      continue;
    }
  }

  return null;
}
