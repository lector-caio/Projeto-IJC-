import { useSyncExternalStore } from 'react';
import type { LojaRecompensasApi } from '../../types/loja-recompensas';

/**
 * Ponte React ↔ window.LojaRecompensas (public/loja-recompensas.js).
 * Regra: o React nunca escreve em localStorage nem calcula regra de negócio;
 * só chama a API do módulo e re-renderiza quando o estado muda.
 *
 * Os getters do módulo podem devolver a mesma referência mutada, então o
 * snapshot do store é um contador de versão (muda a cada 'lojaestado' ou
 * mudança vinda de outra aba), não o dado em si.
 */

const STORAGE_KEY = 'lector_loja_recompensas_v1';
const MISSING_MESSAGE =
  'O módulo da loja (/loja-recompensas.js) não foi carregado. Confira se admin.html inclui o script antes de /src/admin.tsx.';

let version = 0;
let bound = false;
const listeners = new Set<() => void>();

function bump() {
  version += 1;
  listeners.forEach((l) => l());
}

function bind() {
  if (bound || typeof window === 'undefined') return;
  bound = true;
  window.addEventListener('lojaestado', bump);
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) bump();
  });
  if (!window.LojaRecompensas) {
    const existing = document.querySelector('script[src*="loja-recompensas.js"]');
    if (existing) {
      existing.addEventListener('load', bump);
    } else {
      const s = document.createElement('script');
      s.src = '/loja-recompensas.js';
      s.onload = bump;
      document.head.appendChild(s);
    }
  }
}

function subscribe(listener: () => void) {
  bind();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => version;

export function getLojaApi(): LojaRecompensasApi | null {
  return typeof window !== 'undefined' && window.LojaRecompensas ? window.LojaRecompensas : null;
}

export interface UseLoja {
  /** API do módulo, ou null se o script não carregou. */
  api: LojaRecompensasApi | null;
  /** Mensagem clara para exibir quando o módulo está ausente. */
  error: string | null;
  /** Incrementa a cada mudança de estado; use para memoizar leituras. */
  version: number;
}

export function useLoja(): UseLoja {
  const v = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const api = getLojaApi();
  return { api, error: api ? null : MISSING_MESSAGE, version: v };
}

/** Lista segura: o módulo pode devolver {success:false} (não implementado) no lugar de um array. */
export function asArray<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

/** Resultado padrão quando a API/método não existe no módulo carregado. */
export const NOT_AVAILABLE = { success: false, message: 'Recurso indisponível no módulo da loja.' } as const;
