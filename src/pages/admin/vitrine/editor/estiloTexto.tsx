import React, { createContext, useContext } from 'react';
import { FONTES_DISPONIVEIS } from '../vitrineStore';

/**
 * Estilo de um texto das seções nativas (capa, chamada, números…), guardado na própria seção
 * (`bloco.estilos[id]`) e aplicado igual no editor e para o aluno.
 */
export interface EstiloTexto {
  cor?: string;
  /** Id de FONTES_DISPONIVEIS. */
  fonte?: string;
  negrito?: boolean;
  italico?: boolean;
  sublinhado?: boolean;
  /** Cor do botão (fundo), nos textos de botão. */
  fundo?: string;
  /** Textos dos cartões: cor ao passar o mouse no cartão. */
  hover?: string;
  /** Cartões do carrossel: cor da borda. */
  borda?: string;
}

/** Cor em degradê (o seletor de cores devolve `linear-gradient(...)`). */
export const ehGradiente = (v?: string) => !!v && /^linear-gradient\(/i.test(v.trim());

/** Texto em degradê: o fundo recortado nas letras. */
const textoGradiente = (g: string): React.CSSProperties => ({ backgroundImage: g, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent' });

export function cssDoEstilo(e?: EstiloTexto): React.CSSProperties | undefined {
  if (!e) return undefined;
  const s: React.CSSProperties = {};
  if (e.cor) Object.assign(s, ehGradiente(e.cor) ? textoGradiente(e.cor) : { color: e.cor });
  if (e.fonte) s.fontFamily = FONTES_DISPONIVEIS.find((f) => f.id === e.fonte)?.familia;
  if (e.negrito !== undefined) s.fontWeight = e.negrito ? 700 : 400;
  if (e.italico !== undefined) s.fontStyle = e.italico ? 'italic' : 'normal';
  if (e.sublinhado !== undefined) s.textDecoration = e.sublinhado ? 'underline' : 'none';
  return s;
}

/** Chave do estilo do trecho em destaque no título (capa e busca). */
export const CHAVE_DESTAQUE = 'destaque';

/**
 * Estilo do trecho em destaque: a cor (sólida ou degradê) vai sempre no fundo recortado nas letras,
 * substituindo o degradê padrão da vitrine; fonte, negrito etc. como nos outros textos.
 */
export function cssDoDestaque(e?: EstiloTexto): React.CSSProperties | undefined {
  if (!e) return undefined;
  const s = { ...cssDoEstilo({ ...e, cor: undefined }) };
  if (e.cor) Object.assign(s, textoGradiente(ehGradiente(e.cor) ? e.cor : `linear-gradient(${e.cor}, ${e.cor})`));
  return s;
}

export interface CtxEstilo {
  estilos?: Record<string, EstiloTexto>;
  /** Só no editor: um clique no texto o seleciona para a barra de estilo. */
  selecionar?: (id: string, el: HTMLElement) => void;
}

export const EstiloCtx = createContext(null as CtxEstilo | null);
export const useEstiloTexto = () => useContext(EstiloCtx);

/** Declarações CSS de um estilo (para regras geradas, como as dos cartões). */
function declaracoes(e: EstiloTexto): string {
  const s = cssDoEstilo(e) ?? {};
  const out: string[] = [];
  if (s.color) out.push(`color:${s.color}`);
  if (s.fontFamily) out.push(`font-family:${s.fontFamily}`);
  if (s.fontWeight !== undefined) out.push(`font-weight:${s.fontWeight}`);
  if (s.fontStyle) out.push(`font-style:${s.fontStyle}`);
  if (s.textDecoration) out.push(`text-decoration:${s.textDecoration}`);
  return out.join(';');
}

/** Prefixo das chaves de estilo dos textos dos cartões (vale para todos os cartões do carrossel). */
export const CHAVE_CARTAO = 'cartao:';

/** Caminho do texto dentro do cartão (".vca"), igual em todos os cartões do mesmo estilo. */
export function caminhoNoCartao(el: Element, cartao: Element): string | null {
  const partes: string[] = [];
  let n: Element | null = el;
  while (n && n !== cartao) {
    const pai: Element | null = n.parentElement;
    if (!pai) return null;
    partes.unshift(`${n.localName}:nth-child(${Array.from(pai.children).indexOf(n) + 1})`);
    n = pai;
  }
  return n === cartao ? partes.join('>') : null;
}

/** Regras dos textos dos cartões de um carrossel (editor e aluno). */
export function EstilosCartoes({ blocoId, estilos }: { blocoId: string; estilos?: Record<string, EstiloTexto> }) {
  if (!estilos) return null;
  const idBloco = blocoId.replace(/[^\w-]/g, '');
  const hex = (c?: string) => !!c && /^#[0-9a-f]{3,8}$/i.test(c);
  const { fundo, borda } = estilos.cartoes ?? {};
  /** Fundo e borda de todos os cartões do carrossel (a raiz do cartão do aluno e o cartão de reserva). */
  const decl = [hex(fundo) ? `background-color:${fundo}` : '', hex(borda) ? `border-color:${borda}` : ''].filter(Boolean).join(';');
  const regraFundo = decl ? [`.vt-vv [data-bloco="${idBloco}"] .vca>div:not(.vca-ph),.vt-vv [data-bloco="${idBloco}"] .vt-card{${decl}}`] : [];
  const regras = [...regraFundo, ...Object.entries(estilos)
    .filter(([k]) => k.startsWith(CHAVE_CARTAO) && /^[a-z0-9>:()-]+$/.test(k.slice(CHAVE_CARTAO.length)))
    .flatMap(([k, e]) => {
      const id = blocoId.replace(/[^\w-]/g, '');
      const caminho = k.slice(CHAVE_CARTAO.length);
      const r = [`[data-bloco="${id}"] .vca>${caminho}{${declaracoes(e)}}`];
      if (e.hover) r.push(`[data-bloco="${id}"] .vca:hover>${caminho}{color:${e.hover}}`);
      return r;
    })]
    .join('\n');
  return regras ? <style>{regras}</style> : null;
}
