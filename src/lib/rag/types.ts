/**
 * types.ts — Tipos compartilhados da base de conhecimento e da memória de
 * conversa da Lívia.
 */

export interface KnowledgeMetadata {
  entities?: string[];
  tags?: string[];
  targetAudience?: string[];
  products?: string[];
  [key: string]: unknown;
}

export interface KnowledgeChunk {
  id: string;
  category: string; // Aberto, sem enum rígido
  title: string;
  keywords: string[];
  summary: string;
  content: string;
  metadata?: KnowledgeMetadata;
  suggestedAction?: string;
  suggestedOptions?: { label: string; action: string }[];
}

export interface ConversationMessage {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface ConversationMemory {
  messages: ConversationMessage[];
}
