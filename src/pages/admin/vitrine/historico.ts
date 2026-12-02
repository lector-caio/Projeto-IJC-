import { useCallback, useState } from 'react';

/**
 * Desfazer/refazer do editor de vitrines. Cada mudança empilha o estado anterior; mudanças com a mesma
 * `chave` em menos de 1,2 s (digitação num campo do inspetor) se juntam numa só entrada.
 * `rev` muda quando o estado veio de desfazer/refazer/redefinir: componentes não controlados
 * (Rich Text) usam isso na `key` para recarregar o conteúdo.
 */

const LIMITE = 100;
const JANELA_MS = 1200;

interface Pilha<T> {
  passado: T[];
  presente: T;
  futuro: T[];
  chave?: string;
  em: number;
  rev: number;
}

export interface Historico<T> {
  presente: T;
  /** Aplica uma mudança (função pura sobre o estado atual). */
  aplicar: (fn: (atual: T) => T, chave?: string) => void;
  desfazer: () => void;
  refazer: () => void;
  podeDesfazer: boolean;
  podeRefazer: boolean;
  /** Troca o estado sem histórico (ex.: depois de salvar, para fixar o objeto salvo). */
  redefinir: (novo: T, limparHistorico?: boolean) => void;
  rev: number;
}

export function useHistorico<T>(inicial: T | (() => T)): Historico<T> {
  const [pilha, setPilha] = useState(() => ({
    passado: [],
    presente: typeof inicial === 'function' ? (inicial as () => T)() : inicial,
    futuro: [],
    em: 0,
    rev: 0,
  })) as [Pilha<T>, (fn: (p: Pilha<T>) => Pilha<T>) => void];

  const aplicar = useCallback((fn: (atual: T) => T, chave?: string) => {
    setPilha((p) => {
      const prox = fn(p.presente);
      if (prox === p.presente) return p;
      const agora = Date.now();
      if (chave && p.chave === chave && agora - p.em < JANELA_MS && p.passado.length) {
        return { ...p, presente: prox, futuro: [], em: agora };
      }
      return { passado: [...p.passado, p.presente].slice(-LIMITE), presente: prox, futuro: [], chave, em: agora, rev: p.rev };
    });
  }, []);

  const desfazer = useCallback(() => {
    setPilha((p) => {
      if (!p.passado.length) return p;
      const anterior = p.passado[p.passado.length - 1];
      return { passado: p.passado.slice(0, -1), presente: anterior, futuro: [p.presente, ...p.futuro], em: 0, rev: p.rev + 1 };
    });
  }, []);

  const refazer = useCallback(() => {
    setPilha((p) => {
      if (!p.futuro.length) return p;
      const [prox, ...resto] = p.futuro;
      return { passado: [...p.passado, p.presente], presente: prox, futuro: resto, em: 0, rev: p.rev + 1 };
    });
  }, []);

  const redefinir = useCallback((novo: T, limparHistorico = false) => {
    setPilha((p) =>
      limparHistorico
        ? { passado: [], presente: novo, futuro: [], em: 0, rev: p.rev + 1 }
        : {
            ...p,
            // As entradas do histórico continuam válidas; só o "presente" passa a ser o objeto salvo.
            presente: novo,
            em: 0,
          },
    );
  }, []);

  return {
    presente: pilha.presente,
    aplicar,
    desfazer,
    refazer,
    podeDesfazer: pilha.passado.length > 0,
    podeRefazer: pilha.futuro.length > 0,
    redefinir,
    rev: pilha.rev,
  };
}
