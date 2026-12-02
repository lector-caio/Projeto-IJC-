import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import { RENDER_COMPILE, RENDER_DEPLOY, RENDER_HERO, RENDER_INSPECT, RENDER_PIPELINE } from './renderHtml';

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

const html = (id: string, p: { html: string; css: string }): Bloco => ({ id, tipo: 'html', largura: 'tela', html: p.html, css: p.css });

/**
 * Vitrine "RENDER/ — Programação Front-end" (`vit-render`).
 * Papel milimetrado, azul Klein (#2A1FFF) e coral (#FF5A36): a vitrine é uma interface sendo construída.
 * 3D estrutural (interface explodida em camadas) e overlay de DevTools como microinteração.
 */
export function vitrineRender(itensFn: Itens): Vitrine {
  return {
    id: 'vit-render',
    nome: 'RENDER/ — Programação Front-end',
    tipo: 'Vitrine',
    categoria: 'Tecnologia',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'plus-jakarta-sans',
    cores: { fundo: '#EEEFF3', fundoCartao: '#FFFFFF', bordaCartao: '#0E0F1A', fonte: '#0E0F1A', fonteSecundaria: '#4A4D63', fonteTitulos: '#0E0F1A' },
    destaque: '#2A1FFF',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/render/capa-render.svg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-25T13:30:00.000Z',
    blocos: [
      html('blk-render-hero', RENDER_HERO),
      html('blk-render-compile', RENDER_COMPILE),
      html('blk-render-inspect', RENDER_INSPECT),
      html('blk-render-pipeline', RENDER_PIPELINE),
      {
        id: 'blk-render-carrossel',
        tipo: 'carrossel',
        titulo: 'Ferramentas para acelerar o seu código',
        mostrarTitulo: true,
        descricao: 'Conteúdos complementares de automação, IA e projetos para quem constrói interfaces.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: itensFn('it-render', ['a1-7', 'a1-2', 'a1-4', 'a1-9', 't1-6']),
      },
      {
        id: 'blk-render-pesquisa',
        tipo: 'pesquisa',
        titulo: 'Procure o próximo componente da sua carreira',
        destaque: 'componente',
        texto: 'Busque treinamentos, trilhas e materiais do catálogo.',
        placeholder: 'Ex.: automação, prompts, projetos...',
        botao: 'Buscar',
        fundo: 'tema',
      },
      html('blk-render-deploy', RENDER_DEPLOY),
    ],
  };
}
