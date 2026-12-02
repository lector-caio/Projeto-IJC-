import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import { ESP_BENTO, ESP_CAPA, ESP_CTA, ESP_FAIXA, ESP_NIVEIS, ESP_RITUAL, ESP_RODA, ESP_RODAPE } from './espectroHtml';

/**
 * Vitrine "Espectro" — inteligência emocional, produtividade e desenvolvimento pessoal.
 * Feita só com o que o editor oferece: seções "HTML e CSS" (capa, faixa, bento, roda das emoções,
 * ritual, níveis, chamada e rodapé) + blocos nativos (números, carrosséis da biblioteca com os cartões
 * do aluno, banner com recorte nas imagens, recursos e busca), tema escuro personalizado no painel de
 * cores e fonte Plus Jakarta Sans. Imagens geradas no ChatGPT para a coleção (public/images/espectro).
 */

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

/** Capas no estilo da coleção para as trilhas que não têm imagem na biblioteca. */
const CAPAS: Record<string, string> = {
  'tr-nr1': '/images/espectro/capas/trilha-saude-mental.svg',
  'tr-novos-lideres': '/images/espectro/capas/trilha-lideranca.svg',
};

const html = (id: string, largura: 'tela' | 'conteudo', p: { html: string; css: string }): Bloco => ({ id, tipo: 'html', largura, html: p.html, css: p.css });

function carrossel(itens: Itens, id: string, titulo: string, descricao: string, refs: string[], estilo: 'padrao' | 'completo' | 'avancado'): Bloco {
  return {
    id,
    tipo: 'carrossel',
    titulo,
    mostrarTitulo: true,
    descricao,
    mostrarDescricao: !!descricao,
    estilo,
    itens: itens(`it-${id}`, refs).map((it) => (CAPAS[it.refId] && !it.imagem ? { ...it, imagem: CAPAS[it.refId] } : it)),
  };
}

export function vitrineEspectro(itens: Itens): Vitrine {
  return {
    id: 'vit-espectro',
    nome: 'Espectro — emoção, foco e evolução',
    tipo: 'Vitrine',
    categoria: 'Desenvolvimento',
    idiomas: ['Português'],
    temaId: 'lector-noite',
    fonte: 'plus-jakarta-sans',
    cores: { fundo: '#07070C', fundoCartao: '#11111A', bordaCartao: '#24243A', fonte: '#F4F2EE', fonteSecundaria: '#A9A8BC', fonteTitulos: '#FFFFFF' },
    destaque: '#7C5CFF',
    estiloPadrao: 'avancado',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/espectro/retrato-prisma.jpg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-25T12:30:00.000Z',
    blocos: [
      html('blk-esp-capa', 'tela', ESP_CAPA),
      html('blk-esp-faixa', 'tela', ESP_FAIXA),
      html('blk-esp-bento', 'conteudo', ESP_BENTO),
      {
        id: 'blk-esp-num',
        tipo: 'numeros',
        estilo: 'linha',
        itens: [
          { id: 'nm-esp-1', valor: '3', rotulo: 'facetas para evoluir' },
          { id: 'nm-esp-2', valor: '24', rotulo: 'trilhas guiadas' },
          { id: 'nm-esp-3', valor: '180+', rotulo: 'aulas curtas' },
          { id: 'nm-esp-4', valor: '5 min', rotulo: 'por dia já bastam' },
        ],
      },
      carrossel(itens, 'blk-esp-c1', 'Comece pelo seu espectro', 'Uma seleção para os seus primeiros sete dias.', ['a1-3', 't1-0', 'a1-10', 't1-1', 'a1-7'], 'avancado'),
      html('blk-esp-roda', 'conteudo', ESP_RODA),
      carrossel(itens, 'blk-esp-c2', 'Inteligência emocional', 'Autoconhecimento, empatia e conversas que constroem.', ['tn-feedback', 'tr-nr1', 'tn-nr1', 'tn-humanizado', 't1-5'], 'completo'),
      {
        id: 'blk-esp-banner',
        tipo: 'banner',
        altura: 'alta',
        proporcao: '21:9',
        autoplay: true,
        slides: [
          { id: 'sl-esp-1', imagem: '/images/espectro/retrato-prisma.jpg', alt: 'Retrato de perfil de uma mulher de olhos fechados, atravessada por feixes de luz nas cores do espectro.', ajuste: { x: 62, y: 34, zoom: 1.06 } },
          { id: 'sl-esp-2', imagem: '/images/espectro/prisma-caderno.jpg', alt: 'Mãos segurando um prisma de vidro que projeta um arco-íris sobre um caderno aberto.', ajuste: { x: 50, y: 58, zoom: 1 } },
          { id: 'sl-esp-3', imagem: '/images/espectro/caminho-luz.jpg', alt: 'Pessoa caminhando por um corredor escuro em direção a uma parede de luz em espectro.', ajuste: { x: 50, y: 62, zoom: 1 } },
        ],
      },
      html('blk-esp-ritual', 'tela', ESP_RITUAL),
      carrossel(itens, 'blk-esp-c3', 'Produtividade sem ansiedade', 'Organize a agenda, proteja o foco e use a IA a seu favor.', ['t1-2', 'a1-1', 't1-7', 'a1-6', 'tn-excel'], 'avancado'),
      html('blk-esp-niveis', 'conteudo', ESP_NIVEIS),
      carrossel(itens, 'blk-esp-c4', 'Desenvolvimento pessoal', 'Comunicação, influência e as próximas habilidades da sua carreira.', ['tn-oratoria', 'tn-negociacao', 'tr-novos-lideres', 't1-8', 'tn-ingles'], 'avancado'),
      {
        id: 'blk-esp-rec',
        tipo: 'recursos',
        titulo: 'Como você aprende aqui',
        mostrarTitulo: true,
        descricao: 'Pouco tempo, muita prática e evolução que dá para ver.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-esp-1', icone: 'clock', titulo: 'Aulas de 5 minutos', texto: 'Conteúdo direto ao ponto, para encaixar entre uma reunião e outra.' },
          { id: 'rc-esp-2', icone: 'target', titulo: 'Prática guiada', texto: 'Exercícios curtos para levar cada aprendizado para a rotina.' },
          { id: 'rc-esp-3', icone: 'award', titulo: 'Evolução certificada', texto: 'Trilhas com certificado para registrar cada avanço.' },
        ],
      },
      { id: 'blk-esp-busca', tipo: 'pesquisa', titulo: 'O que você quer desenvolver hoje?', destaque: 'desenvolver', texto: 'Busque por emoção, foco, comunicação, liderança ou qualquer habilidade.', placeholder: 'Ex.: lidar com a ansiedade antes de uma apresentação', botao: 'Buscar', fundo: 'tema' },
      html('blk-esp-cta', 'conteudo', ESP_CTA),
      html('blk-esp-rodape', 'tela', ESP_RODAPE),
    ],
  };
}
