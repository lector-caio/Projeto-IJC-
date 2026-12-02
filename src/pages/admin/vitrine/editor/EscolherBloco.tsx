import React from 'react';
import type { TipoBloco } from '../vitrineStore';

/**
 * Seletor de seções do "+": grade de opções com uma miniatura desenhada de cada tipo.
 * Escolher insere a seção na hora (com conteúdo de exemplo); o carrossel abre a escolha de conteúdos.
 */

interface Opcao {
  tipo: TipoBloco;
  nome: string;
  dica: string;
  /** Formas da miniatura: [esquerda, topo, largura, altura] em %, e a variação de cor. */
  formas: [number, number, number, number, ('a' | 'e' | 'c' | '')?][];
  fundo?: string;
}

const OPCOES: Opcao[] = [
  {
    tipo: 'hero',
    nome: 'Capa',
    dica: 'Título grande com imagem',
    fundo: 'linear-gradient(90deg,#14243f 45%,#3a4a66)',
    formas: [
      [8, 26, 38, 9, 'c'],
      [8, 42, 30, 9, 'c'],
      [8, 60, 26, 5, ''],
      [8, 74, 16, 9, 'a'],
    ],
  },
  { tipo: 'banner', nome: 'Banner', dica: 'Imagens em destaque', formas: [[6, 18, 88, 64, 'e'], [44, 86, 12, 4, 'a']] },
  {
    tipo: 'carrossel',
    nome: 'Carrossel',
    dica: 'Treinamentos e trilhas',
    formas: [
      [6, 14, 30, 6, ''],
      [6, 30, 26, 56, 'c'],
      [37, 30, 26, 56, 'c'],
      [68, 30, 26, 56, 'c'],
    ],
  },
  { tipo: 'richtext', nome: 'Texto', dica: 'Títulos e parágrafos', formas: [[10, 20, 50, 10, 'e'], [10, 42, 80, 5, ''], [10, 54, 74, 5, ''], [10, 66, 64, 5, '']] },
  {
    tipo: 'recursos',
    nome: 'Recursos',
    dica: 'Ícones com texto',
    formas: [
      [6, 20, 27, 62, 'c'],
      [37, 20, 27, 62, 'c'],
      [68, 20, 27, 62, 'c'],
      [11, 28, 7, 12, 'a'],
      [42, 28, 7, 12, 'a'],
      [73, 28, 7, 12, 'a'],
    ],
  },
  {
    tipo: 'numeros',
    nome: 'Números',
    dica: 'Resultados em destaque',
    formas: [
      [8, 30, 18, 20, 'e'],
      [41, 30, 18, 20, 'e'],
      [74, 30, 18, 20, 'e'],
      [8, 58, 18, 5, ''],
      [41, 58, 18, 5, ''],
      [74, 58, 18, 5, ''],
    ],
  },
  { tipo: 'chamada', nome: 'Chamada', dica: 'Convite com botão', fundo: 'linear-gradient(135deg,#ff8a2a,#c2410c)', formas: [[22, 28, 56, 10, 'c'], [30, 46, 40, 5, 'c'], [40, 62, 20, 10, 'c']] },
  { tipo: 'pesquisa', nome: 'Busca', dica: 'Campo de pesquisa', formas: [[8, 22, 44, 9, 'e'], [8, 52, 62, 16, 'c'], [74, 52, 18, 16, 'a']] },
  { tipo: 'diagnosticos', nome: 'Diagnósticos', dica: 'Avaliações e testes', formas: [[6, 14, 30, 6, ''], [6, 30, 41, 56, 'e'], [53, 30, 41, 56, 'e'], [12, 70, 29, 8, 'a'], [59, 70, 29, 8, 'a']] },
  {
    tipo: 'html',
    nome: 'HTML e CSS',
    dica: 'Código, SVG e animações',
    fundo: 'linear-gradient(135deg,#1d1f24,#3a3d46)',
    formas: [
      [10, 22, 16, 8, 'a'],
      [30, 22, 30, 8, ''],
      [16, 40, 52, 7, 'c'],
      [16, 54, 38, 7, 'c'],
      [10, 70, 22, 8, 'a'],
    ],
  },
];

export function EscolherBloco({ onEscolher }: { onEscolher: (tipo: TipoBloco) => void }) {
  return (
    <div className="ed-tiles" role="list" aria-label="Tipos de seção">
      {OPCOES.map((o) => (
        <button key={o.tipo} type="button" role="listitem" className="ed-tile" onClick={() => onEscolher(o.tipo)}>
          <span className="ed-mini" style={o.fundo ? { background: o.fundo } : undefined} aria-hidden="true">
            {o.formas.map(([l, t, w, h, c], i) => (
              <i key={i} className={c ? `is-${c}` : undefined} style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }} />
            ))}
          </span>
          <strong>{o.nome}</strong>
          <small>{o.dica}</small>
        </button>
      ))}
    </div>
  );
}

export default EscolherBloco;
