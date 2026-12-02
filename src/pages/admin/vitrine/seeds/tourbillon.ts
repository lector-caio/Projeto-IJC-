import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import { TOURBILLON_CERTIFICADO, TOURBILLON_COMPLICACOES, TOURBILLON_DIA, TOURBILLON_HERO, TOURBILLON_MANIFESTO } from './tourbillonHtml';

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

const html = (id: string, p: { html: string; css: string }): Bloco => ({ id, tipo: 'html', largura: 'tela', html: p.html, css: p.css });

/**
 * Vitrine "TOURBILLON — A Alta Relojoaria do Tempo" (`vit-tourbillon`).
 * Gestão do tempo e alta performance executiva como alta relojoaria: verde-noite (#0A1A16),
 * ouro champanhe (#C9A96E) e marfim. Um movimento mecânico 3D é o protagonista.
 */
export function vitrineTourbillon(itensFn: Itens): Vitrine {
  return {
    id: 'vit-tourbillon',
    nome: 'TOURBILLON — A Alta Relojoaria do Tempo',
    tipo: 'Vitrine',
    categoria: 'Produtividade',
    idiomas: ['Português'],
    temaId: 'lector-noite',
    fonte: 'montserrat',
    cores: { fundo: '#0A1A16', fundoCartao: '#0F2621', bordaCartao: '#2B4A40', fonte: '#F3EBDD', fonteSecundaria: '#B8B19F', fonteTitulos: '#F3EBDD' },
    destaque: '#C9A96E',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/tourbillon/capa-tourbillon.svg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-25T13:30:00.000Z',
    blocos: [
      html('blk-tb-hero', TOURBILLON_HERO),
      html('blk-tb-manifesto', TOURBILLON_MANIFESTO),
      html('blk-tb-complicacoes', TOURBILLON_COMPLICACOES),
      html('blk-tb-dia', TOURBILLON_DIA),
      {
        id: 'blk-tb-carrossel',
        tipo: 'carrossel',
        titulo: 'A coleção',
        mostrarTitulo: true,
        descricao: 'Trilhas e treinamentos que compõem o calibre Tourbillon.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: itensFn('it-tb', ['t1-0', 'a1-3', 'a1-10', 't1-4', 't1-2', 't1-8']),
      },
      html('blk-tb-certificado', TOURBILLON_CERTIFICADO),
    ],
  };
}
