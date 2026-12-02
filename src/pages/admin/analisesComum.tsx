import React from 'react';

/**
 * Peças comuns de Relatórios › Análises de provas (lista, Detalhes e Auditoria): endereço da API do analisador
 * multifaixa, normalização defensiva, rótulos pt-BR e o selo de status.
 */

// ── API do analisador (pública, sem autenticação — intencional) ───────
const ANALISE_API_BASE = 'https://119.8.150.97.sslip.io/proof-analyzer/api';
const ANALISE_APP_URL = 'https://119.8.150.97.sslip.io/proof-analyzer/#/analise/';
export const TIMEOUT_MS = 20_000;
/** Testes podem apontar para um servidor falso (mesmo padrão do player de treinamento). */
export const apiBase = () => (window as Window & { __ANALISE_API_BASE_TESTE?: string }).__ANALISE_API_BASE_TESTE || ANALISE_API_BASE;
/** Análise na interface do próprio analisador (nova aba). */
export const analiseUrl = (id: string) => ANALISE_APP_URL + encodeURIComponent(id);
/** Tentativas da Certificação Lector gravadas pelo player (identificador `cert1-0-<timestamp>`). */
export const isCert = (identificador: string) => identificador.startsWith('cert1-0-');

/**
 * fetch com tempo-limite (AbortController) e mensagem de erro em pt-BR (usa `{ erro }` do servidor quando vier).
 * `ctrl` permite cancelar de fora (ex.: modal fechado). Lança Error com a mensagem pronta para a tela.
 */
export async function pedirJson(url: string, init: RequestInit, ctrl: AbortController = new AbortController()): Promise<unknown> {
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal });
    const text = await res.text();
    let body: unknown;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = undefined;
    }
    if (!res.ok) {
      const msg = str(obj(body).erro).slice(0, 200);
      throw new Error(`O servidor do analisador respondeu com erro (HTTP ${res.status})${msg ? `: ${msg}` : '.'}`);
    }
    if (body === undefined) throw new Error('O servidor do analisador enviou uma resposta inesperada.');
    return body;
  } catch (e) {
    if (timedOut) throw new Error(`O servidor do analisador não respondeu em ${TIMEOUT_MS / 1000} segundos.`);
    if (e instanceof Error && e.name === 'Error') throw e;
    if (e instanceof DOMException && e.name === 'AbortError') throw e; // cancelada de fora: quem chamou ignora
    throw new Error('Não foi possível conectar ao servidor do analisador.');
  } finally {
    window.clearTimeout(timer);
  }
}

// ── Normalização ──────────────────────────────────────────────────────
export const str = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
export const numOrNull = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
export const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});
export const timeOf = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? 0 : t;
};

// ── Rótulos ───────────────────────────────────────────────────────────
export const ROTULO_PAPEL: Record<string, string> = { camera: 'Câmera', tela: 'Tela', ambiente: 'Ambiente', detect: 'A definir' };

/** Tipos de alerta (mesma tradução da interface do analisador); desconhecidos viram texto legível. */
const ROTULO_TIPO: Record<string, string> = {
  tab_change: 'Troca de aba',
  external_navigation: 'Navegação externa',
  possible_second_device: 'Possível segundo dispositivo',
  possible_phone: 'Possível celular',
  another_person: 'Outra pessoa no ambiente',
  person_absent: 'Ninguém no enquadramento',
  unusual_movement: 'Movimento atípico',
  external_material: 'Material externo',
  possible_communication: 'Possível comunicação',
  unusual_audio: 'Áudio atípico',
  candidate_present: 'Candidato presente',
  person_entered: 'Pessoa entrou no quadro',
  person_left: 'Pessoa saiu do quadro',
  head_turn: 'Rotação de cabeça',
  looking_away: 'Olhar desviado da tela',
  prolonged_downward_gaze: 'Olhar persistente para baixo',
  possible_speaking: 'Possível fala / movimento labial',
  object_interaction: 'Manipulação de objeto',
  candidate_standing: 'Candidato levantou',
  candidate_leaving_frame: 'Candidato saindo do enquadramento',
  repeated_look_away: 'Desvios repetidos de olhar',
  face_not_visible: 'Rosto não visível',
  correlated_event: 'Correlação Tela + Câmera',
  other: 'Outro',
};
export const tipoLabel = (t: string) => {
  if (!t) return 'Sem tipo';
  if (ROTULO_TIPO[t]) return ROTULO_TIPO[t];
  const s = t.replace(/[_-]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// ── Selo ──────────────────────────────────────────────────────────────
export type Tone = 'ok' | 'bad' | 'warn' | 'info' | 'muted';
export const Badge: React.FC<{ tone: Tone; live?: boolean; children: React.ReactNode }> = ({ tone, live, children }) => (
  <span className={`adm-an-badge is-${tone}${live ? ' is-live' : ''}`}>{children}</span>
);
