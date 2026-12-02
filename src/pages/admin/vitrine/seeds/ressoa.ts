import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import { RESSOA_EDICAO, RESSOA_ESCALA, RESSOA_HERO, RESSOA_NOAR, RESSOA_TRIADE, RESSOA_TUNEL } from './ressoaHtml';

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

const html = (id: string, p: { html: string; css: string }): Bloco => ({ id, tipo: 'html', largura: 'tela', html: p.html, css: p.css });

/**
 * Vitrine "RESSOA — Comunicação & Persuasão de Alto Impacto" (`vit-ressoa`).
 * Cartaz editorial em carmim (#D7192A), creme (#F4ECDF) e tinta (#15110F): palavras como objetos físicos.
 * 3D tipográfico (letras extrudadas, cartazes que giram, túnel de frases) e post-its que grudam.
 */
export function vitrineRessoa(itensFn: Itens): Vitrine {
  return {
    id: 'vit-ressoa',
    nome: 'RESSOA — Comunicação & Persuasão',
    tipo: 'Vitrine',
    categoria: 'Desenvolvimento',
    idiomas: ['Português'],
    temaId: 'areia',
    fonte: 'inter',
    cores: { fundo: '#F4ECDF', fundoCartao: '#FFFAF1', bordaCartao: '#15110F', fonte: '#15110F', fonteSecundaria: '#4D433D', fonteTitulos: '#15110F' },
    destaque: '#D7192A',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/ressoa/capa-ressoa.svg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-25T13:30:00.000Z',
    blocos: [
      html('blk-ressoa-hero', RESSOA_HERO),
      html('blk-ressoa-edicao', RESSOA_EDICAO),
      html('blk-ressoa-triade', RESSOA_TRIADE),
      html('blk-ressoa-tunel', RESSOA_TUNEL),
      html('blk-ressoa-escala', RESSOA_ESCALA),
      {
        id: 'blk-ressoa-carrossel',
        tipo: 'carrossel',
        titulo: 'Treinamentos para soltar a voz',
        mostrarTitulo: true,
        descricao: 'Oratória, negociação, feedback e comunicação corporativa — escolha por onde começar.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: itensFn('it-ressoa', ['t1-1', 'tn-oratoria', 'tn-negociacao', 'tn-feedback', 'tr-vendas', 'tn-humanizado']),
      },
      html('blk-ressoa-noar', RESSOA_NOAR),
    ],
  };
}
