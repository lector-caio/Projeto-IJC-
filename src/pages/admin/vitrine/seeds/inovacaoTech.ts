import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import {
  INOVA_FOOTER,
  INOVA_HERO,
  INOVA_PROBLEMS,
  INOVA_SOLUTION,
} from './inovacaoTechHtml';

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

const html = (id: string, p: { html: string; css: string }): Bloco => ({
  id,
  tipo: 'html',
  largura: 'tela',
  html: p.html,
  css: p.css,
});

/**
 * Vitrine "Inovação e Tecnologia — INOVATECH" (`vit-inovacao-tech`).
 * Baseada integralmente no layout dark-orange editorial (fundo #050505, iluminação âmbar #FF5A1F,
 * grade técnica e cards translúcidos), adaptada para Inovação e Tecnologia no editor.
 */
export function vitrineInovacaoTech(itensFn: Itens): Vitrine {
  return {
    id: 'vit-inovacao-tech',
    nome: 'Inovação & Tecnologia — INOVATECH',
    tipo: 'Vitrine',
    categoria: 'Tecnologia',
    idiomas: ['Português', 'Inglês'],
    temaId: 'lector-noite',
    fonte: 'outfit',
    cores: {
      fundo: '#050505',
      fundoCartao: '#101012',
      bordaCartao: '#262428',
      fonte: '#F4F4F6',
      fonteSecundaria: '#A1A1AA',
      fonteTitulos: '#FFFFFF',
    },
    destaque: '#FF5A1F',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/inovacao/capa-inovacao.svg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-25T10:45:00.000Z',
    blocos: [
      html('blk-inova-hero', INOVA_HERO),
      html('blk-inova-problems', INOVA_PROBLEMS),
      html('blk-inova-solution', INOVA_SOLUTION),
      {
        id: 'blk-inova-carrossel',
        tipo: 'carrossel',
        titulo: 'Trilhas de Inovação & Tecnologia',
        mostrarTitulo: true,
        descricao: 'Conteúdos práticos sobre IA aplicada, arquitetura cloud e engenharia de produto.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: itensFn('it-inova', ['a1-0', 'a1-1', 'a1-3', 't1-0', 't1-3']),
      },
      {
        id: 'blk-inova-pesquisa',
        tipo: 'pesquisa',
        titulo: 'Explore o ecossistema de tecnologia',
        destaque: 'tecnologia',
        texto: 'Busque treinamentos, trilhas de IA, dados e arquitetura.',
        placeholder: 'Ex.: inteligência artificial, cloud, automação...',
        botao: 'Buscar',
        fundo: 'tema',
      },
      html('blk-inova-footer', INOVA_FOOTER),
    ],
  };
}
