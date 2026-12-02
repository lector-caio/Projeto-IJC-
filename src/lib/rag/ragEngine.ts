/**
 * ragEngine.ts — Motor de Conversa da Lívia
 *
 * A resposta segue uma cadeia de fallbacks, do melhor para o mais simples:
 *   1. /api/livia-chat — RAG no servidor: FAQ comercial + base + manuais e
 *      Gemini. Sem Gemini, a própria rota já responde pelo motor sem API.
 *   2. Gemini direto do navegador com a base comercial inteira no prompt
 *      (geminiService.ts) — cobre a rota fora do ar.
 *   3. Motor sem API no navegador (api/_rag/offline.js), carregado só quando
 *      necessário — cobre servidor e Gemini fora do ar ao mesmo tempo.
 */

import { generateLiviaGeminiReply, suggestOptionsForReply } from '../gemini/geminiService';
import { ConversationMemory } from './types';

type ReplyOption = { label: string; action: string };

export interface LiviaBrainResponse {
  text: string;
  type: 'text' | 'schedule_card' | 'options';
  options?: ReplyOption[];
  sources?: { title: string; section: string }[];
  /** Próximas perguntas propostas pelo modelo — viram botões na tela. */
  suggestions?: string[];
}

export interface LeadProfile {
  cargo?: string;
  setor?: string;
}

const offersSchedule = (options?: ReplyOption[]) => options?.[0]?.action === 'agendar_reuniao';

// Acima do pior caso da rota (≈17s), para receber a resposta sem API do servidor.
const API_TIMEOUT_MS = 20000;

class ApiTimeoutError extends Error {}

/**
 * Chama a rota de RAG no servidor. Retorna null se ela não existir ou falhar;
 * lança ApiTimeoutError se o servidor estiver lento demais.
 */
async function queryLiviaApi(
  userInput: string,
  memory: ConversationMemory,
  userName?: string,
  profile?: LeadProfile
): Promise<LiviaBrainResponse | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    const response = await fetch('/api/livia-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message: userInput,
        userName,
        profile,
        history: memory.messages
          .filter((m) => m.role !== 'system')
          .slice(-8)
          .map(({ role, content }) => ({ role, content })),
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (typeof data?.text !== 'string' || !data.text) return null;

    if (data.mode === 'offline' && Array.isArray(data.options)) {
      return {
        text: data.text,
        type: offersSchedule(data.options) ? 'schedule_card' : 'options',
        options: data.options,
        sources: data.sources,
      };
    }
    const suggestions = Array.isArray(data.suggestions)
      ? data.suggestions.filter((s: unknown): s is string => typeof s === 'string' && !!s.trim())
      : [];
    const { isScheduleIntent, suggestedOptions } = suggestOptionsForReply(data.text);
    return {
      text: data.text,
      type: isScheduleIntent ? 'schedule_card' : 'options',
      options: suggestedOptions,
      sources: data.sources,
      suggestions,
    };
  } catch (err) {
    if (controller.signal.aborted) throw new ApiTimeoutError();
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

let offlineEngine: Promise<{ mod: typeof import('../../../api/_rag/offline.js'); index: unknown }> | null = null;

/** Carrega o motor sem API só quando for usado (e uma vez só). */
function loadOfflineEngine() {
  offlineEngine ??= Promise.all([
    import('../../../api/_rag/offline.js'),
    import('../../../api/_rag/offline-index.js'),
  ]).then(([mod, { default: raw }]) => ({ mod, index: mod.loadOfflineIndex(raw) }));
  return offlineEngine;
}

/** Resposta oficial de um item do FAQ — usada quando a pessoa clica numa sugestão. */
export async function answerFaqItem(id: string): Promise<(LiviaBrainResponse & { title: string }) | null> {
  const { mod, index } = await loadOfflineEngine();
  const r = mod.answerFaqById(index, id);
  return r ? { text: r.text, title: r.title, type: 'options', options: r.options, sources: r.sources } : null;
}

/** Responde no navegador sem nenhuma API (FAQ comercial + base institucional). */
async function answerInBrowser(userInput: string): Promise<LiviaBrainResponse> {
  const { mod, index } = await loadOfflineEngine();
  const r = mod.answerOffline(index, userInput);
  return {
    text: r.text,
    type: offersSchedule(r.options) ? 'schedule_card' : 'options',
    options: r.options,
    sources: r.sources,
  };
}

/**
 * Ponto de entrada único: tenta o RAG no servidor, depois o Gemini direto e,
 * por último, o motor sem API no navegador.
 */
export async function queryLiviaBrain(
  userInput: string,
  memory: ConversationMemory,
  userName?: string,
  profile?: LeadProfile
): Promise<LiviaBrainResponse> {
  const trimmed = userInput.trim();

  try {
    const apiReply = await queryLiviaApi(trimmed, memory, userName, profile);
    if (apiReply) return apiReply;
  } catch (err) {
    // Servidor no ar, mas lento (Gemini sobrecarregado): não faz a pessoa esperar
    // mais uma tentativa com o Gemini — responde na hora sem API.
    if (err instanceof ApiTimeoutError) return answerInBrowser(trimmed);
  }

  try {
    const geminiReply = await generateLiviaGeminiReply(trimmed, memory, userName);
    if (geminiReply?.text) {
      return {
        text: geminiReply.text,
        type: geminiReply.isScheduleIntent ? 'schedule_card' : 'options',
        options: geminiReply.suggestedOptions,
      };
    }
  } catch (_) {
    // Segue para o motor sem API.
  }

  return answerInBrowser(trimmed);
}
