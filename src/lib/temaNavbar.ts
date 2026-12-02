import { useEffect, useState } from 'react';

/**
 * Tema da barra superior (a mesma Topbar da vitrine). Escolhido em Admin > Configurações > Temas e
 * guardado no navegador, como o perfil ativo do protótipo.
 */
export type TemaId = 'lector' | 'ijc';

export interface Aparencia {
  fundo?: string;
  texto?: string;
  destaque?: string;
  logo?: string;
}

export const TEMAS: { id: TemaId; nome: string; descricao: string; aparencia?: Aparencia }[] = [
  { id: 'lector', nome: 'Lector', descricao: 'Barra branca com a logo Lector.' },
  {
    id: 'ijc',
    nome: 'Instituto Jô Clemente',
    descricao: 'Barra rosa com a logo do IJC.',
    aparencia: { fundo: '#E64783', texto: '#FFFFFF', destaque: '#FF8035', logo: '/images/ijc/logo-ijc-horizontal-branco.png' },
  },
];

const CHAVE = 'lector_tema_navbar';
const EVENTO = 'lector-tema-navbar';
const VALIDOS = new Set<string>(TEMAS.map((t) => t.id));

export function lerTema(): TemaId {
  try {
    const v = localStorage.getItem(CHAVE);
    return v && VALIDOS.has(v) ? (v as TemaId) : 'lector';
  } catch {
    return 'lector';
  }
}

export function gravarTema(t: TemaId) {
  try {
    localStorage.setItem(CHAVE, t);
  } catch {
    /* sem armazenamento: vale só nesta página */
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: t }));
}

export function useTemaNavbar(): [TemaId, (t: TemaId) => void] {
  const [tema, setTema] = useState<TemaId>(() => lerTema());
  useEffect(() => {
    const local = (e: Event) => setTema((e as CustomEvent<TemaId>).detail);
    const outraAba = (e: StorageEvent) => e.key === CHAVE && setTema(lerTema());
    window.addEventListener(EVENTO, local);
    window.addEventListener('storage', outraAba);
    return () => {
      window.removeEventListener(EVENTO, local);
      window.removeEventListener('storage', outraAba);
    };
  }, []);
  return [tema, gravarTema];
}
