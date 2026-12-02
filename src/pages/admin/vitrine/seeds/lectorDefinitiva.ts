import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import {
  LEC_BENTO,
  LEC_CAPA,
  LEC_CTA,
  LEC_FAIXA,
  LEC_ORBIT,
  LEC_RODAPE,
  LEC_SOLUCOES,
  LEC_WHITE_LABEL,
} from './lectorDefinitivaHtml';

/**
 * Vitrine "Lector — Experiência Definitiva" (`vit-lector-definitiva`).
 * Construída integralmente com o editor de vitrines:
 * - Seções "HTML e CSS" com Shadow DOM isolado, animações CSS puras, `:has()`, `<details>` e `@container`
 * - Blocos nativos integrados (Números, Carrosséis com ContentCard do aluno, Banner 21:9, Diagnósticos e Busca)
 * - Identidade oficial Lector extraída de `src/assets/logo-lector.svg` (#00204D, #030F28, #F66B0A, #2563EB)
 * - Imagens e capas vetoriais exclusivas em `public/images/lector-nova/`
 */

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

const html = (id: string, largura: 'tela' | 'conteudo', p: { html: string; css: string }): Bloco => ({
  id,
  tipo: 'html',
  largura,
  html: p.html,
  css: p.css,
});

interface OverrideItem {
  titulo?: string;
  descricao?: string;
  categoria?: string;
  imagem: string;
}

const CAPAS_CUSTOM: Record<string, OverrideItem> = {
  'a1-0': {
    titulo: 'IA Lector na Prática — Do Documento ao Curso Pronto',
    descricao: 'Use a IA nativa e privada da Lector para estruturar módulos, quizzes comentados e resumos objetivos.',
    categoria: 'IA Nativa',
    imagem: '/images/lector-nova/capas/capa-ia-copiloto.svg',
  },
  'a1-8': {
    titulo: 'Copiloto Lívia & Atendimento Inteligente no LMS',
    descricao: 'Configure assistentes virtuais e trilhas interativas conectadas à base de conhecimento corporativa.',
    categoria: 'Copiloto & IA',
    imagem: '/images/lector-nova/capas/capa-lms-trilhas.svg',
  },
  'a1-1': {
    titulo: 'Webconferência Nativa — Aulas ao Vivo & Presença Automática',
    descricao: 'Conduza turmas síncronas direto no navegador com controle exato de tempo de permanência e gravação em nuvem.',
    categoria: 'Webconferência',
    imagem: '/images/lector-nova/capas/capa-webconf-nativa.svg',
  },
  't1-0': {
    titulo: 'Trilha LMS & Trilhas com Certificação QR Code',
    descricao: 'Organize jornadas por cargo, pré-requisitos e emita certificados com autenticidade verificável.',
    categoria: 'Trilha Oficial',
    imagem: '/images/lector-nova/capas/capa-autoria-scorm.svg',
  },
  't1-3': {
    titulo: 'Trilha Gestão de Talentos, Competências & PDI',
    descricao: 'Mapeie Hard/Soft Skills, identifique lacunas e conecte treinamentos ao plano de carreira.',
    categoria: 'Gestão de Talentos',
    imagem: '/images/lector-nova/capas/capa-talentos-pdi.svg',
  },
  'tn-humanizado': {
    titulo: 'Rede Social Corporativa, Gamificação & Loja de Prêmios',
    descricao: 'Engaje equipes com feed de conquistas, canais temáticos, rankings, emblemas e recompensas.',
    categoria: 'Engajamento',
    imagem: '/images/lector-nova/capas/capa-rede-gamificacao.svg',
  },
  'tn-lgpd': {
    titulo: 'Segurança LGPD, Governança & Gestão de Documentos',
    descricao: 'Versionamento, permissões RBAC, ciência de leitura obrigatória e criptografia TLS 1.3 / AES-256.',
    categoria: 'Segurança & Docs',
    imagem: '/images/lector-nova/capas/capa-documentos-wl.svg',
  },
  'tn-nr1': {
    titulo: 'Compliance NR-1 & Gestão de Riscos Psicossociais',
    descricao: 'Evidências auditáveis, recertificação periódica e diagnósticos integrados às exigências legais.',
    categoria: 'Compliance NR-1',
    imagem: '/images/lector-nova/capas/capa-compliance-nr1.svg',
  },
  'a1-2': {
    titulo: 'Copiloto de Vendas — Playbooks, Roleplay IA & Ramp-up',
    descricao: 'Treine objeções em simulações reais e acelere a produtividade da equipe comercial.',
    categoria: 'Vendas B2B',
    imagem: '/images/lector-nova/capas/capa-copiloto-vendas.svg',
  },
  'tr-vendas': {
    titulo: 'Universidades Corporativas, White Label & PWA Mobile',
    descricao: 'Crie vitrines segmentadas por filial ou público e entregue experiência mobile sem lojas de apps.',
    categoria: 'White Label',
    imagem: '/images/lector-nova/capas/capa-lideranca-loja.svg',
  },
};

function carrossel(
  itensFn: Itens,
  id: string,
  titulo: string,
  descricao: string,
  refs: string[],
  estilo: 'padrao' | 'completo' | 'avancado',
): Bloco {
  return {
    id,
    tipo: 'carrossel',
    titulo,
    mostrarTitulo: true,
    descricao,
    mostrarDescricao: !!descricao,
    estilo,
    itens: itensFn(`it-${id}`, refs).map((it) => {
      const ov = CAPAS_CUSTOM[it.refId];
      if (!ov) return it;
      return {
        ...it,
        titulo: ov.titulo ?? it.titulo,
        descricao: ov.descricao ?? it.descricao,
        categoria: ov.categoria ?? it.categoria,
        imagem: ov.imagem,
      };
    }),
  };
}

export function vitrineLectorDefinitiva(itensFn: Itens): Vitrine {
  return {
    id: 'vit-lector-definitiva',
    nome: 'Lector — Experiência Visual Definitiva',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-noite',
    fonte: 'plus-jakarta-sans',
    cores: {
      fundo: '#030F28',
      fundoCartao: '#081C44',
      bordaCartao: '#18376E',
      fonte: '#F8FAFC',
      fonteSecundaria: '#A6BAD8',
      fonteTitulos: '#FFFFFF',
    },
    destaque: '#F66B0A',
    estiloPadrao: 'avancado',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/lector-nova/hero-lector-orbital.jpg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-25T14:00:00.000Z',
    blocos: [
      html('blk-lec-capa', 'tela', LEC_CAPA),
      html('blk-lec-faixa', 'tela', LEC_FAIXA),
      {
        id: 'blk-lec-num',
        tipo: 'numeros',
        estilo: 'cartoes',
        itens: [
          { id: 'nm-lec-1', valor: '+20 anos', rotulo: 'de inovação em educação' },
          { id: 'nm-lec-2', valor: '+1.000', rotulo: 'empresas transformadas' },
          { id: 'nm-lec-3', valor: '+1,5M', rotulo: 'usuários ativos' },
          { id: 'nm-lec-4', valor: '7 em 1', rotulo: 'ferramentas no mesmo login' },
          { id: 'nm-lec-5', valor: '99,9%', rotulo: 'SLA cloud LGPD' },
        ],
      },
      html('blk-lec-bento', 'conteudo', LEC_BENTO),
      html('blk-lec-orbit', 'tela', LEC_ORBIT),
      carrossel(
        itensFn,
        'blk-lec-c1',
        'Explore o Ecossistema em Ação',
        'Da geração automática de cursos com IA privada à emissão de certificados verificáveis.',
        ['a1-0', 'a1-8', 'a1-1', 't1-0', 't1-3'],
        'avancado',
      ),
      html('blk-lec-wl', 'tela', LEC_WHITE_LABEL),
      {
        id: 'blk-lec-banner',
        tipo: 'banner',
        altura: 'alta',
        proporcao: '21:9',
        autoplay: true,
        slides: [
          {
            id: 'sl-lec-1',
            imagem: '/images/lector-nova/hero-lector-orbital.jpg',
            alt: 'Escultura 3D em vidro azul-marinho e arco orbital laranja representando a plataforma Lector Tudo-em-Um.',
            titulo: 'Uma plataforma. Sete ferramentas integradas.',
            texto: 'LMS, Webconferência, Autoria, IA Nativa, Rede Social, Gestão de Talentos e Documentos no mesmo login.',
            ajuste: { x: 64, y: 48, zoom: 1.05 },
          },
          {
            id: 'sl-lec-2',
            imagem: '/images/lector-nova/studio-ia-autoria.jpg',
            alt: 'Painéis de vidro translúcidos conectados por feixes luminosos representando a IA Lector privada.',
            titulo: 'IA Lector: produção de cursos em minutos.',
            texto: 'Gere módulos didáticos e quizzes direto dos seus documentos com total sigilo e privacidade.',
            ajuste: { x: 50, y: 50, zoom: 1.02 },
          },
          {
            id: 'sl-lec-3',
            imagem: '/images/lector-nova/conexao-webconf.jpg',
            alt: 'Profissionais colaborando em auditório corporativo iluminado em azul-marinho e laranja Lector.',
            titulo: 'Engajamento real com Webconferência e Rede Social.',
            texto: 'Aulas ao vivo no navegador, lista de presença automatizada, rankings e recompensas.',
            ajuste: { x: 50, y: 38, zoom: 1 },
          },
        ],
      },
      html('blk-lec-sol', 'conteudo', LEC_SOLUCOES),
      {
        id: 'blk-lec-diag',
        tipo: 'diagnosticos',
        titulo: 'Diagnósticos & Mapeamento de Competências',
        mostrarTitulo: true,
        selecionados: ['dg-lideranca', 'dg-comunicacao', 'dg-perfil'],
      },
      carrossel(
        itensFn,
        'blk-lec-c2',
        'Soluções Corporativas, Compliance & Engajamento',
        'Programas práticos combinando Rede Social, NR-1, Copiloto de Vendas e White Label.',
        ['tn-humanizado', 'tn-lgpd', 'tn-nr1', 'a1-2', 'tr-vendas'],
        'completo',
      ),
      {
        id: 'blk-lec-busca',
        tipo: 'pesquisa',
        titulo: 'O que você quer explorar na Lector hoje?',
        destaque: 'explorar',
        texto: 'Pesquise por treinamentos, trilhas, módulos do ecossistema, conformidade NR-1 ou governança.',
        placeholder: 'Ex.: IA Lector, Webconferência, Certificados, NR-1, Copiloto de Vendas…',
        botao: 'Buscar',
        fundo: 'tema',
      },
      html('blk-lec-cta', 'conteudo', LEC_CTA),
      html('blk-lec-rodape', 'tela', LEC_RODAPE),
    ],
  };
}
