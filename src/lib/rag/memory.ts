/**
 * memory.ts — Histórico curto da conversa, usado para dar contexto ao Gemini.
 */

import { ConversationMemory, ConversationMessage } from './types';

const DEFAULT_MAX_MESSAGES = 10;

/** Cria uma memória de conversa vazia. */
export function createEmptyMemory(): ConversationMemory {
  return { messages: [] };
}

/** Adiciona uma mensagem à memória, mantendo só a janela mais recente. */
export function addMessageToMemory(
  memory: ConversationMemory,
  role: 'user' | 'assistant' | 'system',
  content: string
): ConversationMemory {
  const newMessage: ConversationMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role,
    content: content.trim(),
    timestamp: Date.now(),
  };

  const updatedMessages = [...memory.messages, newMessage];
  const trimmedMessages =
    updatedMessages.length > DEFAULT_MAX_MESSAGES
      ? updatedMessages.slice(updatedMessages.length - DEFAULT_MAX_MESSAGES)
      : updatedMessages;

  return { ...memory, messages: trimmedMessages };
}
