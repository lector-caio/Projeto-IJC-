import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import {
  SUB_BALANCE,
  SUB_HERO,
  SUB_HOW_IT_WORKS,
  SUB_ORDER_FOOTER,
  SUB_TRANSFORMATIONS,
} from './substanceHtml';

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

const html = (id: string, p: { html: string; css: string }): Bloco => ({
  id,
  tipo: 'html',
  largura: 'tela',
  html: p.html,
  css: p.css,
});

/**
 * Vitrine "The Substance" (`vit-substance`).
 * Inspirada no layout bio-futurista verde neon (#B8FF2C) e preto obsidiana (#050705),
 * construída no editor com seções HTML+CSS animadas e blocos nativos de carrossel e busca.
 */
export function vitrineSubstance(itensFn: Itens): Vitrine {
  return {
    id: 'vit-substance',
    nome: 'The Substance — Experiência Bio-Futurista',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português', 'Inglês'],
    temaId: 'lector-noite',
    fonte: 'outfit',
    cores: {
      fundo: '#050705',
      fundoCartao: '#101510',
      bordaCartao: '#233020',
      fonte: '#F4F7F2',
      fonteSecundaria: '#9BA698',
      fonteTitulos: '#FFFFFF',
    },
    destaque: '#B8FF2C',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/substance/dna-helix-bg.jpg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-25T10:35:00.000Z',
    blocos: [
      html('blk-sub-hero', SUB_HERO),
      html('blk-sub-balance', SUB_BALANCE),
      html('blk-sub-how', SUB_HOW_IT_WORKS),
      html('blk-sub-cases', SUB_TRANSFORMATIONS),
      {
        id: 'blk-sub-carrossel',
        tipo: 'carrossel',
        titulo: 'Protocolos & Trilhas de Evolução',
        mostrarTitulo: true,
        descricao: 'Conteúdos curados para potencializar foco, produtividade e equilíbrio.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: itensFn('it-sub', ['a1-0', 'a1-1', 'a1-3', 't1-0', 't1-3']),
      },
      {
        id: 'blk-sub-pesquisa',
        tipo: 'pesquisa',
        titulo: 'Explore o catálogo do protocolo',
        destaque: 'protocolo',
        texto: 'Pesquise treinamentos, trilhas e materiais disponíveis.',
        placeholder: 'Buscar no catálogo...',
        botao: 'Buscar',
        fundo: 'tema',
      },
      html('blk-sub-order', SUB_ORDER_FOOTER),
    ],
  };
}
