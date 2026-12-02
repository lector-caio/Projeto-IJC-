import { useSyncExternalStore } from 'react';
import {
  BookOpenCheck,
  CodeXml,
  GalleryHorizontalEnd,
  HeartPulse,
  Images,
  LayoutGrid,
  LayoutPanelTop,
  Megaphone,
  Pilcrow,
  Search,
  Stethoscope,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import {
  TREINAMENTOS,
  TREINAMENTO_CATEGORIAS,
  TRILHAS,
  TRILHA_CATEGORIAS,
  type Treinamento,
  type Trilha,
} from '../conteudoData';
import { novoId, type ItemCarrossel } from './contrato';
import { AMB_AREAS, AMB_GOVERNANCA, AMB_ONDAS, AMB_RODAPE, AMB_SOL, AMB_TRAJETORIA, AMB_WORKSHOP } from './seeds/ambientalHtml';
import { categoriaInstitucionais, vitrineBenner, vitrineBradesco, vitrineInter, vitrineNubank, vitrineUnimed } from './seeds/inspiradas';
import { vitrinePremium } from './seeds/premium';
import { vitrineEspectro } from './seeds/espectro';
import { vitrineLectorDefinitiva } from './seeds/lectorDefinitiva';
import { vitrineSubstance } from './seeds/substance';
import { vitrineInovacaoTech } from './seeds/inovacaoTech';
import { vitrineIjcJornada } from './seeds/ijcJornada';
import { vitrineRender } from './seeds/render';
import { vitrineRessoa } from './seeds/ressoa';
import { vitrineTourbillon } from './seeds/tourbillon';

/**
 * Modelo de dados das Vitrines (editor visual do admin): tipos dos blocos, temas, estilos de cartão,
 * diagnósticos de exemplo, modelos de "Nova vitrine", seeds e o store persistido em localStorage
 * (`lector_vitrines_v1`, sempre com try/catch e fallback em memória).
 * Os itens dos carrosséis usam `ItemCarrossel` do contrato com o painel de criação (vitrine/fluxo).
 */

// ── Estilos do cartão ────────────────────────────────────────────────
export type EstiloCartaoId =
  | 'simples'
  | 'simples-carga'
  | 'simples-progresso'
  | 'simples-circulo'
  | 'simples-preco'
  | 'completo-basico'
  | 'completo-carga'
  | 'completo-progresso'
  | 'completo-circulo'
  | 'completo'
  | 'avancado'
  | 'avancado-2'
  | 'avancado-3'
  | 'avancado-4'
  | 'avancado-5'
  | 'avancado-6'
  | 'avancado-7';

export type GrupoEstilo = 'Simples' | 'Completo' | 'Avançado';

/** O que o cartão mostra (miniatura do seletor e cartão de reserva). */
export interface PartesCartao {
  imagem?: boolean;
  tipo?: boolean;
  descricao?: boolean;
  carga?: boolean;
  barras?: boolean;
  circulo?: boolean;
  preco?: boolean;
  poster?: boolean;
}

export interface EstiloCartao {
  id: EstiloCartaoId;
  grupo: GrupoEstilo;
  nome: string;
  descricao: string;
  /** Variante do cartão do aluno (ContentCard em App.tsx). */
  variante: string;
  partes: PartesCartao;
}

export const ESTILOS_CARTAO: EstiloCartao[] = [
  { id: 'simples', grupo: 'Simples', nome: 'Básico', descricao: 'Ícone, tipo, título e autor', variante: 'simples-1', partes: { tipo: true } },
  { id: 'simples-carga', grupo: 'Simples', nome: 'Carga horária', descricao: 'Básico com a carga horária', variante: 'simples-2', partes: { tipo: true, carga: true } },
  { id: 'simples-progresso', grupo: 'Simples', nome: 'Progresso', descricao: 'Barras de progresso e aproveitamento', variante: 'simples-3', partes: { tipo: true, barras: true } },
  { id: 'simples-circulo', grupo: 'Simples', nome: 'Círculo de %', descricao: 'Progresso num círculo', variante: 'simples-4', partes: { tipo: true, circulo: true } },
  { id: 'simples-preco', grupo: 'Simples', nome: 'Preço', descricao: 'Básico com o preço', variante: 'simples-5', partes: { tipo: true, preco: true } },
  { id: 'completo-basico', grupo: 'Completo', nome: 'Básico', descricao: 'Imagem, título, autor e tipo', variante: 'completo-1', partes: { imagem: true, tipo: true } },
  { id: 'completo-carga', grupo: 'Completo', nome: 'Carga horária', descricao: 'Imagem com a carga horária', variante: 'completo-2', partes: { imagem: true, carga: true } },
  { id: 'completo-progresso', grupo: 'Completo', nome: 'Progresso', descricao: 'Imagem, tipo e barras de progresso', variante: 'completo-3', partes: { imagem: true, tipo: true, barras: true } },
  { id: 'completo-circulo', grupo: 'Completo', nome: 'Círculo de %', descricao: 'Imagem e progresso num círculo', variante: 'completo-4', partes: { imagem: true, circulo: true } },
  { id: 'completo', grupo: 'Completo', nome: 'Preço', descricao: 'Imagem grande, título, autor e preço', variante: 'completo-5', partes: { imagem: true, preco: true } },
  { id: 'avancado', grupo: 'Avançado', nome: 'Descrição e barras', descricao: 'Imagem, descrição, carga, tipo, preço e barras', variante: 'avancado-1', partes: { imagem: true, descricao: true, carga: true, tipo: true, preco: true, barras: true } },
  { id: 'avancado-2', grupo: 'Avançado', nome: 'Barras', descricao: 'Carga, tipo, preço e barras', variante: 'avancado-2', partes: { imagem: true, carga: true, tipo: true, preco: true, barras: true } },
  { id: 'avancado-3', grupo: 'Avançado', nome: 'Preço e barras', descricao: 'Preço e barras de progresso', variante: 'avancado-3', partes: { imagem: true, preco: true, barras: true } },
  { id: 'avancado-4', grupo: 'Avançado', nome: 'Descrição e círculo', descricao: 'Círculo, descrição, carga, tipo e preço', variante: 'avancado-4', partes: { imagem: true, circulo: true, descricao: true, carga: true, tipo: true, preco: true } },
  { id: 'avancado-5', grupo: 'Avançado', nome: 'Círculo', descricao: 'Círculo, carga, tipo e preço', variante: 'avancado-5', partes: { imagem: true, circulo: true, carga: true, tipo: true, preco: true } },
  { id: 'avancado-6', grupo: 'Avançado', nome: 'Descrição', descricao: 'Descrição, carga, tipo e preço', variante: 'avancado-6', partes: { imagem: true, descricao: true, carga: true, tipo: true, preco: true } },
  { id: 'avancado-7', grupo: 'Avançado', nome: 'Pôster', descricao: 'Imagem de fundo com o texto por cima', variante: 'avancado-7', partes: { imagem: true, poster: true, preco: true } },
];

export const GRUPOS_ESTILO: GrupoEstilo[] = ['Simples', 'Completo', 'Avançado'];

export const estiloPorId = (id: string): EstiloCartao => ESTILOS_CARTAO.find((e) => e.id === id) ?? ESTILOS_CARTAO.find((e) => e.id === 'completo')!;

// ── Blocos ───────────────────────────────────────────────────────────
export type TipoBloco =
  | 'hero'
  | 'banner'
  | 'carrossel'
  | 'diagnosticos'
  | 'diagnosticos-conhecimento'
  | 'diagnosticos-nr1'
  | 'richtext'
  | 'pesquisa'
  | 'recursos'
  | 'numeros'
  | 'chamada'
  | 'html';

export type TipoDiagnostico = 'diagnosticos' | 'diagnosticos-conhecimento' | 'diagnosticos-nr1';

interface BlocoBase {
  id: string;
  /** Estilo de cada texto da seção (cor, fonte, negrito…), pela chave do texto. */
  estilos?: Record<string, import('./editor/estiloTexto').EstiloTexto>;
}

/**
 * Enquadramento de uma imagem na moldura onde ela aparece (capa, slide…), sem alterar o arquivo:
 * a imagem cobre a moldura, ampliada por `zoom`, e `x`/`y` dizem quanto da sobra fica de cada lado
 * (0 = encostada à esquerda/no topo, 50 = centralizada, 100 = à direita/embaixo). Vale em qualquer
 * tamanho de tela, porque é relativo à moldura.
 */
export interface AjusteImagem {
  x: number;
  y: number;
  /** 1 (a imagem só cobre a moldura) até ZOOM_MAXIMO. */
  zoom: number;
}

export const ZOOM_MAXIMO = 4;

/** Ajuste vindo do localStorage: números dentro dos limites, ou nenhum. */
export function normalizarAjuste(raw: unknown): AjusteImagem | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const a = raw as Record<string, unknown>;
  const num = (v: unknown, d: number, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d);
  return { x: num(a.x, 50, 0, 100), y: num(a.y, 50, 0, 100), zoom: num(a.zoom, 1, 1, ZOOM_MAXIMO) };
}

export interface SlideBanner {
  id: string;
  /** data:image/* (prepareImage) ou caminho absoluto. Sem imagem: faixa com as cores do tema. */
  imagem?: string;
  /** Recorte e posição da imagem no banner (ausente = centralizada). */
  ajuste?: AjusteImagem;
  /** Texto alternativo da imagem. */
  alt: string;
  /** http(s) ou caminho interno; vazio = slide sem link. */
  link?: string;
  /** Texto sobre o slide (opcional; útil sem imagem). */
  titulo?: string;
  texto?: string;
}

export type AlturaBanner = 'baixa' | 'media' | 'alta';
/** Proporção do banner (largura:altura). Definida, substitui a altura fixa. */
export type ProporcaoBanner = '6:1' | '3:1' | '21:9' | '16:9' | '4:3' | '1:1' | '3:4' | '9:16' | '9:21';

export interface BlocoBanner extends BlocoBase {
  tipo: 'banner';
  slides: SlideBanner[];
  altura: AlturaBanner;
  /** Proporção escolhida no editor imersivo; ausente = usa `altura`. */
  proporcao?: ProporcaoBanner;
  /** Troca automática dos slides. */
  autoplay: boolean;
}

export interface BlocoCarrossel extends BlocoBase {
  tipo: 'carrossel';
  titulo: string;
  mostrarTitulo: boolean;
  descricao: string;
  mostrarDescricao: boolean;
  estilo: EstiloCartaoId | 'padrao';
  itens: ItemCarrossel[];
}

export interface BlocoDiagnosticos extends BlocoBase {
  tipo: TipoDiagnostico;
  titulo: string;
  mostrarTitulo: boolean;
  /** Ids de DIAGNOSTICOS (do mesmo tipo), na ordem de exibição. */
  selecionados: string[];
}

export interface BlocoRichText extends BlocoBase {
  tipo: 'richtext';
  /** HTML (sempre sanitizado antes de ir ao DOM). */
  html: string;
  alinhamento?: 'esquerda' | 'centro';
  largura?: 'estreita' | 'larga';
  fundo?: 'nenhum' | 'cartao';
}

export interface BlocoPesquisa extends BlocoBase {
  tipo: 'pesquisa';
  titulo: string;
  /** Trecho do título sublinhado em laranja. */
  destaque: string;
  texto: string;
  placeholder: string;
  botao: string;
  /** "claro": faixa branca, como a busca da vitrine do aluno; "tema": usa as cores da vitrine. */
  fundo?: 'claro' | 'tema';
}

/** Capa de alto impacto: título grande, texto, botões e imagem (ao lado ou de fundo). */
export interface BlocoHero extends BlocoBase {
  tipo: 'hero';
  /** Selo acima do título (vazio = sem selo). */
  selo: string;
  titulo: string;
  /** Trecho do título em destaque (cor da vitrine). */
  destaque: string;
  texto: string;
  /** Botão principal (vazio = sem botão). */
  botao: string;
  link: string;
  /** Link secundário ao lado do botão (vazio = sem link). */
  botao2: string;
  /** Para onde o link secundário leva (http(s) ou caminho interno; vazio = só texto). */
  link2?: string;
  imagem?: string;
  /** Recorte e posição da imagem na capa (ausente = enquadramento padrão do layout). */
  ajusteImagem?: AjusteImagem;
  /** "lado": imagem à direita, fundida ao fundo; "fundo": imagem cobrindo a capa. */
  layout: 'lado' | 'fundo';
  alinhamento: 'esquerda' | 'centro';
  altura: 'media' | 'alta' | 'tela';
  /** Escurecimento da imagem de fundo, 0–90 (%). */
  escurecer: number;
}

export interface ItemRecurso {
  id: string;
  /** Chave de ICONES_RECURSO. */
  icone: string;
  titulo: string;
  texto: string;
}

export interface BlocoRecursos extends BlocoBase {
  tipo: 'recursos';
  titulo: string;
  mostrarTitulo: boolean;
  descricao: string;
  colunas: 2 | 3 | 4;
  estilo: 'cartoes' | 'simples';
  itens: ItemRecurso[];
}

export interface ItemNumero {
  id: string;
  valor: string;
  rotulo: string;
}

export interface BlocoNumeros extends BlocoBase {
  tipo: 'numeros';
  estilo: 'linha' | 'cartoes';
  itens: ItemNumero[];
}

export type CorChamada = 'laranja' | 'azul' | 'navy' | 'roxo' | 'verde';

export interface BlocoChamada extends BlocoBase {
  tipo: 'chamada';
  titulo: string;
  texto: string;
  botao: string;
  link: string;
  cor: CorChamada;
  alinhamento: 'esquerda' | 'centro';
}

/**
 * Seção "HTML e CSS": código próprio (ilustrações, SVG, animações, rodapés…), exibido isolado num
 * Shadow DOM e sempre higienizado (editor/htmlSeguro.ts). Usa as variáveis da vitrine (--vv-*).
 */
export interface BlocoHtml extends BlocoBase {
  tipo: 'html';
  html: string;
  css: string;
  /** "tela": de ponta a ponta da página; "conteudo": alinhada às demais seções. */
  largura: 'tela' | 'conteudo';
}

export type Bloco =
  | BlocoHtml
  | BlocoHero
  | BlocoBanner
  | BlocoCarrossel
  | BlocoDiagnosticos
  | BlocoRichText
  | BlocoPesquisa
  | BlocoRecursos
  | BlocoNumeros
  | BlocoChamada;

export interface BlocoMeta {
  rotulo: string;
  /** Rótulo curto (estrutura, mini-barra). */
  curto: string;
  descricao: string;
  Icone: LucideIcon;
}

export const BLOCO_META: Record<TipoBloco, BlocoMeta> = {
  hero: { rotulo: 'Capa', curto: 'Capa', descricao: 'Título grande, texto, botão e imagem', Icone: LayoutPanelTop },
  recursos: { rotulo: 'Recursos', curto: 'Recursos', descricao: 'Ícones com título e texto', Icone: LayoutGrid },
  numeros: { rotulo: 'Números', curto: 'Números', descricao: 'Resultados em destaque', Icone: TrendingUp },
  chamada: { rotulo: 'Chamada', curto: 'Chamada', descricao: 'Convite com botão de ação', Icone: Megaphone },
  banner: { rotulo: 'Banner', curto: 'Banner', descricao: 'Slides com imagem, texto e link', Icone: Images },
  carrossel: { rotulo: 'Carrossel', curto: 'Carrossel', descricao: 'Treinamentos, trilhas, vídeos e documentos', Icone: GalleryHorizontalEnd },
  diagnosticos: { rotulo: 'Carrossel de diagnósticos', curto: 'Diagnósticos', descricao: 'Perfil, liderança e comunicação', Icone: Stethoscope },
  'diagnosticos-conhecimento': { rotulo: 'Carrossel de diagnósticos do conhecimento', curto: 'Diag. do conhecimento', descricao: 'Testes de conhecimento por tema', Icone: BookOpenCheck },
  'diagnosticos-nr1': { rotulo: 'Carrossel de diagnósticos NR-1', curto: 'Diagnósticos NR-1', descricao: 'Riscos psicossociais e clima', Icone: HeartPulse },
  richtext: { rotulo: 'Texto', curto: 'Texto', descricao: 'Títulos e parágrafos com formatação', Icone: Pilcrow },
  pesquisa: { rotulo: 'Busca', curto: 'Busca', descricao: 'Campo para o aluno buscar conteúdos', Icone: Search },
  html: { rotulo: 'HTML e CSS', curto: 'HTML e CSS', descricao: 'Seu próprio código: ilustrações, SVG e animações', Icone: CodeXml },
};

/** Ordem do menu "+" do Lector Live. */
export const TIPOS_BLOCO: TipoBloco[] = [
  'banner',
  'carrossel',
  'diagnosticos',
  'diagnosticos-conhecimento',
  'diagnosticos-nr1',
  'richtext',
  'pesquisa',
  'hero',
  'recursos',
  'numeros',
  'chamada',
  'html',
];

/** Ícones disponíveis para os itens de "Recursos" (nomes do lucide-react, resolvidos no editor). */
export const ICONES_RECURSO = [
  'sparkles',
  'target',
  'award',
  'rocket',
  'graduation',
  'users',
  'clock',
  'shield',
  'chart',
  'book',
  'lightbulb',
  'heart',
  'zap',
  'globe',
  'trophy',
  'message',
] as const;

export const isDiagnostico = (b: Bloco): b is BlocoDiagnosticos =>
  b.tipo === 'diagnosticos' || b.tipo === 'diagnosticos-conhecimento' || b.tipo === 'diagnosticos-nr1';

/** Título exibido do bloco (estrutura, rótulos acessíveis). */
export function tituloBloco(b: Bloco): string {
  switch (b.tipo) {
    case 'carrossel':
      return b.titulo.trim() || 'Carrossel sem título';
    case 'pesquisa':
      return b.titulo.trim() || 'Pesquisa';
    case 'banner': {
      const n = b.slides.length;
      return `${n} ${n === 1 ? 'slide' : 'slides'}`;
    }
    case 'numeros':
      return b.itens.map((i) => i.valor).join(' · ') || 'Números';
    case 'richtext': {
      const txt = b.html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      return txt ? txt.slice(0, 60) : 'Texto vazio';
    }
    case 'html': {
      const titulo = /<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i.exec(b.html)?.[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
      return titulo ? titulo.slice(0, 60) : 'HTML e CSS';
    }
    default:
      return b.titulo.trim() || BLOCO_META[b.tipo].curto;
  }
}

/** Contagem exibida na estrutura ("6 itens", "3 slides"…); vazio quando não se aplica. */
export function contagemBloco(b: Bloco): string {
  if (b.tipo === 'carrossel') return b.itens.length ? `${b.itens.length} ${b.itens.length === 1 ? 'item' : 'itens'}` : 'Vazio';
  if (b.tipo === 'banner') return `${b.slides.length} ${b.slides.length === 1 ? 'slide' : 'slides'}`;
  if (isDiagnostico(b)) return `${b.selecionados.length} ${b.selecionados.length === 1 ? 'diagnóstico' : 'diagnósticos'}`;
  return '';
}

// ── Diagnósticos de exemplo ──────────────────────────────────────────
export interface Diagnostico {
  id: string;
  tipo: TipoDiagnostico;
  titulo: string;
  descricao: string;
  questoes: number;
  minutos: number;
}

export const DIAGNOSTICOS: Diagnostico[] = [
  { id: 'dg-lideranca', tipo: 'diagnosticos', titulo: 'Diagnóstico de Liderança', descricao: 'Estilo de liderança, feedback, delegação e desenvolvimento do time.', questoes: 24, minutos: 15 },
  { id: 'dg-comunicacao', tipo: 'diagnosticos', titulo: 'Diagnóstico de Comunicação', descricao: 'Clareza, escuta ativa e adaptação da mensagem ao público.', questoes: 18, minutos: 10 },
  { id: 'dg-perfil', tipo: 'diagnosticos', titulo: 'Diagnóstico de Perfil Comportamental', descricao: 'Preferências de trabalho, tomada de decisão e relacionamento.', questoes: 30, minutos: 20 },
  { id: 'dc-excel', tipo: 'diagnosticos-conhecimento', titulo: 'Diagnóstico do Conhecimento em Excel', descricao: 'Fórmulas, tabelas dinâmicas, gráficos e boas práticas.', questoes: 20, minutos: 25 },
  { id: 'dc-lgpd', tipo: 'diagnosticos-conhecimento', titulo: 'Diagnóstico do Conhecimento em LGPD', descricao: 'Bases legais, direitos do titular e tratamento de dados.', questoes: 15, minutos: 15 },
  { id: 'nr-psicossociais', tipo: 'diagnosticos-nr1', titulo: 'Diagnóstico NR-1 Riscos Psicossociais', descricao: 'Sobrecarga, assédio, autonomia e suporte no trabalho.', questoes: 32, minutos: 20 },
  { id: 'nr-clima', tipo: 'diagnosticos-nr1', titulo: 'Diagnóstico NR-1 Clima e Bem-estar', descricao: 'Relações, reconhecimento, equilíbrio e saúde emocional.', questoes: 26, minutos: 15 },
];

export const diagnosticosDoTipo = (tipo: TipoDiagnostico) => DIAGNOSTICOS.filter((d) => d.tipo === tipo);

/** Selo exibido no cartão de diagnóstico. */
export const SELO_DIAGNOSTICO: Record<TipoDiagnostico, string> = {
  diagnosticos: 'Diagnóstico',
  'diagnosticos-conhecimento': 'Conhecimento',
  'diagnosticos-nr1': 'NR-1',
};

// ── Temas e cores ────────────────────────────────────────────────────
export interface CoresVitrine {
  fundo: string;
  fundoCartao: string;
  bordaCartao: string;
  fonte: string;
  fonteSecundaria: string;
  fonteTitulos: string;
}

/** Os 6 campos de cor do Lector Live, na mesma ordem. */
export const CAMPOS_COR: { chave: keyof CoresVitrine; rotulo: string }[] = [
  { chave: 'fundo', rotulo: 'Cor de fundo' },
  { chave: 'fundoCartao', rotulo: 'Cor de fundo dos cartões' },
  { chave: 'bordaCartao', rotulo: 'Cor das bordas dos cartões' },
  { chave: 'fonte', rotulo: 'Cor da fonte' },
  { chave: 'fonteSecundaria', rotulo: 'Cor da fonte secundária' },
  { chave: 'fonteTitulos', rotulo: 'Cor da fonte de títulos' },
];

export interface Tema {
  id: string;
  nome: string;
  descricao: string;
  cores: CoresVitrine;
}

export const TEMAS: Tema[] = [
  {
    id: 'lector-claro',
    nome: 'Claro',
    descricao: 'Padrão: fundo claro e títulos em navy',
    cores: { fundo: '#F5F7FB', fundoCartao: '#FFFFFF', bordaCartao: '#E4E7EC', fonte: '#101828', fonteSecundaria: '#5B6474', fonteTitulos: '#0F294E' },
  },
  {
    id: 'lector-noite',
    nome: 'Noite',
    descricao: 'Fundo navy, como a vitrine principal',
    cores: { fundo: '#041433', fundoCartao: '#0F294E', bordaCartao: '#1F3B66', fonte: '#FFFFFF', fonteSecundaria: '#A9B8D0', fonteTitulos: '#FFFFFF' },
  },
  {
    id: 'laranja-energia',
    nome: 'Laranja Energia',
    descricao: 'Tons quentes com destaque laranja',
    cores: { fundo: '#FFF4EC', fundoCartao: '#FFFFFF', bordaCartao: '#FFD3B0', fonte: '#2B1A0E', fonteSecundaria: '#7A5A44', fonteTitulos: '#B8430A' },
  },
  {
    id: 'grafite',
    nome: 'Grafite',
    descricao: 'Escuro neutro, sóbrio',
    cores: { fundo: '#1E2228', fundoCartao: '#2A2F37', bordaCartao: '#3B424D', fonte: '#F2F4F7', fonteSecundaria: '#A3ACB9', fonteTitulos: '#FFFFFF' },
  },
  {
    id: 'oceano',
    nome: 'Oceano',
    descricao: 'Azuis claros e títulos em azul',
    cores: { fundo: '#EAF4FB', fundoCartao: '#FFFFFF', bordaCartao: '#C7DEEF', fonte: '#0B2540', fonteSecundaria: '#4A6580', fonteTitulos: '#003A75' },
  },
  {
    id: 'areia',
    nome: 'Areia',
    descricao: 'Bege suave e marrom',
    cores: { fundo: '#F7F1E8', fundoCartao: '#FFFDF9', bordaCartao: '#E6DACB', fonte: '#3A2E22', fonteSecundaria: '#7D6B58', fonteTitulos: '#5A3E22' },
  },
];

export const TEMA_PADRAO = 'lector-claro';

/** Degradê de duas cores, no formato que o seletor de cores grava. */
const DEGRADE_FUNDO = /^linear-gradient\(\d{1,3}deg, #[0-9a-f]{6} 0%, #[0-9a-f]{6} 100%\)$/i;

/** Cores de destaque da vitrine (botões, destaques do título, ícones). */
export const DESTAQUE_PADRAO = '#F66B0A';
export const CORES_DESTAQUE: { valor: string; nome: string }[] = [
  { valor: '#F66B0A', nome: 'Laranja Lector' },
  { valor: '#2563EB', nome: 'Azul' },
  { valor: '#0E9F6E', nome: 'Verde' },
  { valor: '#7C3AED', nome: 'Roxo' },
  { valor: '#DB2777', nome: 'Rosa' },
  { valor: '#0F294E', nome: 'Azul-marinho' },
];
export const temaPorId = (id: string): Tema => TEMAS.find((t) => t.id === id) ?? TEMAS[0];
export const mesmasCores = (a: CoresVitrine, b: CoresVitrine) =>
  CAMPOS_COR.every(({ chave }) => a[chave].toLowerCase() === b[chave].toLowerCase());

// ── Vitrine ──────────────────────────────────────────────────────────
export type TipoVitrine = 'Vitrine' | 'Categoria';

export interface PermissoesVitrine {
  publica: boolean;
  grupos: string[];
  perfis: string[];
}

export interface OpcaoFonte {
  id: string;
  nome: string;
  familia: string;
  categoria: 'sans-serif' | 'serif';
}

export const FONTES_DISPONIVEIS: OpcaoFonte[] = [
  { id: 'inter', nome: 'Inter (Padrão)', familia: '"Inter", sans-serif', categoria: 'sans-serif' },
  { id: 'roboto', nome: 'Roboto', familia: '"Roboto", sans-serif', categoria: 'sans-serif' },
  { id: 'open-sans', nome: 'Open Sans', familia: '"Open Sans", sans-serif', categoria: 'sans-serif' },
  { id: 'poppins', nome: 'Poppins', familia: '"Poppins", sans-serif', categoria: 'sans-serif' },
  { id: 'montserrat', nome: 'Montserrat', familia: '"Montserrat", sans-serif', categoria: 'sans-serif' },
  { id: 'lato', nome: 'Lato', familia: '"Lato", sans-serif', categoria: 'sans-serif' },
  { id: 'nunito', nome: 'Nunito', familia: '"Nunito", sans-serif', categoria: 'sans-serif' },
  { id: 'raleway', nome: 'Raleway', familia: '"Raleway", sans-serif', categoria: 'sans-serif' },
  { id: 'dm-sans', nome: 'DM Sans', familia: '"DM Sans", sans-serif', categoria: 'sans-serif' },
  { id: 'plus-jakarta-sans', nome: 'Plus Jakarta Sans', familia: '"Plus Jakarta Sans", sans-serif', categoria: 'sans-serif' },
  { id: 'outfit', nome: 'Outfit', familia: '"Outfit", sans-serif', categoria: 'sans-serif' },
  { id: 'merriweather', nome: 'Merriweather', familia: '"Merriweather", serif', categoria: 'serif' },
  { id: 'playfair-display', nome: 'Playfair Display', familia: '"Playfair Display", serif', categoria: 'serif' },
];

export interface Vitrine {
  id: string;
  nome: string;
  tipo: TipoVitrine;
  categoria: string;
  idiomas: string[];
  temaId: string;
  fonte?: string;
  cores: CoresVitrine;
  estiloPadrao: EstiloCartaoId;
  /** Capa da página inicial (data:image/* via prepareImage). */
  capa?: string;
  /** Cor de destaque (botões, palavras em destaque, ícones). Ausente = laranja Lector. */
  destaque?: string;
  permissoes: PermissoesVitrine;
  blocos: Bloco[];
  /** Barra superior do aluno nesta vitrine (cor de fundo, cor do texto, logo em data:image/*). */
  navbar?: { fundo?: string; texto?: string; destaque?: string; logo?: string };
  /** Vitrine "mãe" no menu Explorar (árvore de ramos). Ausente ou inexistente = raiz. */
  paiId?: string;
  /** ISO. */
  atualizadoEm: string;
}

export const IDIOMAS = ['Português', 'Inglês', 'Espanhol'];
export const SIGLA_IDIOMA: Record<string, string> = { Português: 'PT', Inglês: 'EN', Espanhol: 'ES' };
export const CATEGORIAS_VITRINE = ['Geral', 'Institucional', 'Onboarding', 'Compliance e Segurança', 'Comercial e Vendas', 'Gestão e Liderança'];
export const GRUPOS = ['Colaboradores', 'Gestores', 'Parceiros', 'Clientes'];
export const PERFIS = ['ADMIN', 'CONFIG', 'SUPPORT'];

// ── Fábricas ─────────────────────────────────────────────────────────
const TREINO_CAT = new Map(TREINAMENTO_CATEGORIAS.map((c) => [c.id, c.nome]));
const TRILHA_CAT = new Map(TRILHA_CATEGORIAS.map((c) => [c.id, c.nome]));
const AUTOR_PADRAO = 'Equipe Lector';

export function itemDeTreinamento(t: Treinamento, uid = novoId('it')): ItemCarrossel {
  return {
    uid,
    tipo: 'treinamento',
    refId: t.id,
    titulo: t.titulo,
    descricao: t.descricao,
    imagem: t.imagem,
    categoria: TREINO_CAT.get(t.categoriaId),
    cargaHoraria: t.cargaHoraria,
    autor: AUTOR_PADRAO,
    preco: t.preco,
  };
}

export function itemDeTrilha(t: Trilha, uid = novoId('it')): ItemCarrossel {
  return {
    uid,
    tipo: 'trilha',
    refId: t.id,
    titulo: t.titulo,
    descricao: t.descricao,
    imagem: t.imagem,
    categoria: TRILHA_CAT.get(t.categoriaId),
    cargaHoraria: t.cargaHoraria,
    autor: AUTOR_PADRAO,
    preco: 0,
  };
}

const TREINO_POR_ID = new Map(TREINAMENTOS.map((t) => [t.id, t]));
const TRILHA_POR_ID = new Map(TRILHAS.map((t) => [t.id, t]));

/** Itens de exemplo a partir dos ids de conteudoData (ids inexistentes são ignorados). */
export function itensSeed(prefixo: string, refs: string[]): ItemCarrossel[] {
  return refs.flatMap((ref, i) => {
    const uid = `${prefixo}-${i}`;
    const tr = TREINO_POR_ID.get(ref);
    if (tr) return [itemDeTreinamento(tr, uid)];
    const tl = TRILHA_POR_ID.get(ref);
    return tl ? [itemDeTrilha(tl, uid)] : [];
  });
}

export function novoBloco(tipo: TipoBloco): Bloco {
  const id = novoId('blk');
  switch (tipo) {
    case 'hero':
      return {
        id,
        tipo,
        selo: 'Novo',
        titulo: 'Aprenda o que move a sua carreira.',
        destaque: 'move',
        texto: 'Trilhas, treinamentos e certificações para o seu dia a dia, no seu ritmo.',
        botao: 'Começar agora',
        link: '',
        botao2: 'Ver trilhas',
        imagem: '/images/capa-profissional.jpg',
        layout: 'lado',
        alinhamento: 'esquerda',
        altura: 'alta',
        escurecer: 45,
      };
    case 'recursos':
      return {
        id,
        tipo,
        titulo: 'Por que aprender aqui',
        mostrarTitulo: true,
        descricao: '',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: novoId('rc'), icone: 'sparkles', titulo: 'Conteúdo atualizado', texto: 'Treinamentos revisados por especialistas e alinhados ao dia a dia.' },
          { id: novoId('rc'), icone: 'target', titulo: 'Trilhas sob medida', texto: 'Uma jornada clara do básico ao avançado, no seu ritmo.' },
          { id: novoId('rc'), icone: 'award', titulo: 'Certificados', texto: 'Comprove o que aprendeu e acompanhe a sua evolução.' },
        ],
      };
    case 'numeros':
      return {
        id,
        tipo,
        estilo: 'linha',
        itens: [
          { id: novoId('nm'), valor: '+120', rotulo: 'treinamentos' },
          { id: novoId('nm'), valor: '48', rotulo: 'trilhas completas' },
          { id: novoId('nm'), valor: '4,9', rotulo: 'avaliação média' },
          { id: novoId('nm'), valor: '24h', rotulo: 'acesso todos os dias' },
        ],
      };
    case 'chamada':
      return {
        id,
        tipo,
        titulo: 'Pronto para o próximo nível?',
        texto: 'Comece hoje uma trilha completa e conquiste o seu certificado.',
        botao: 'Explorar trilhas',
        link: '',
        cor: 'laranja',
        alinhamento: 'centro',
      };
    case 'banner':
      return { id, tipo, slides: [{ id: novoId('sl'), alt: '' }], altura: 'media', autoplay: true };
    case 'carrossel':
      return { id, tipo, titulo: 'Novo carrossel', mostrarTitulo: true, descricao: '', mostrarDescricao: false, estilo: 'padrao', itens: [] };
    case 'diagnosticos':
    case 'diagnosticos-conhecimento':
    case 'diagnosticos-nr1':
      return {
        id,
        tipo,
        titulo: tipo === 'diagnosticos' ? 'Diagnósticos' : tipo === 'diagnosticos-nr1' ? 'Diagnósticos NR-1' : 'Diagnósticos do conhecimento',
        mostrarTitulo: true,
        selecionados: diagnosticosDoTipo(tipo).map((d) => d.id),
      };
    case 'richtext':
      return {
        id,
        tipo,
        html: '<h2>Um título para esta seção</h2><p>Use este espaço para apresentar os conteúdos, dar avisos ou explicar como a vitrine funciona.</p>',
        alinhamento: 'esquerda',
        largura: 'estreita',
        fundo: 'nenhum',
      };
    case 'html':
      return { id, tipo, largura: 'conteudo', html: HTML_EXEMPLO, css: CSS_EXEMPLO };
    case 'pesquisa':
    default:
      return {
        id,
        tipo: 'pesquisa',
        titulo: 'Encontre seu conteúdo',
        destaque: 'conteúdo',
        texto: 'Busque por treinamentos, trilhas, vídeos e documentos.',
        placeholder: 'O que você quer aprender hoje?',
        botao: 'Buscar',
        fundo: 'claro',
      };
  }
}

/** Conteúdo de exemplo da seção "HTML e CSS": um sol animado com as cores da vitrine. */
const HTML_EXEMPLO = `<section class="destaque">
  <svg class="sol" viewBox="0 0 120 120" aria-hidden="true">
    <g class="raios">
      <rect x="56" y="4" width="8" height="20" rx="4" />
      <rect x="56" y="4" width="8" height="20" rx="4" transform="rotate(45 60 60)" />
      <rect x="56" y="4" width="8" height="20" rx="4" transform="rotate(90 60 60)" />
      <rect x="56" y="4" width="8" height="20" rx="4" transform="rotate(135 60 60)" />
      <rect x="56" y="4" width="8" height="20" rx="4" transform="rotate(180 60 60)" />
      <rect x="56" y="4" width="8" height="20" rx="4" transform="rotate(225 60 60)" />
      <rect x="56" y="4" width="8" height="20" rx="4" transform="rotate(270 60 60)" />
      <rect x="56" y="4" width="8" height="20" rx="4" transform="rotate(315 60 60)" />
    </g>
    <circle cx="60" cy="60" r="24" />
  </svg>
  <div class="texto">
    <p class="selo">Seção personalizada</p>
    <h2>Crie o que quiser com HTML e CSS</h2>
    <p>Dois cliques num texto editam ali mesmo. O código completo fica em Ajustes, em “Editar HTML e CSS”.</p>
  </div>
</section>`;

const CSS_EXEMPLO = `/* As cores e a fonte vêm da vitrine: --vv-accent, --vv-title, --vv-ink, --vv-ink-2, --vv-card, --vv-border, --vv-bg */
.destaque {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 36px;
  padding: 48px 56px;
  border-radius: 28px;
  background: var(--vv-card);
  box-shadow: 0 0 0 1px var(--vv-border);
}
.sol { width: 128px; height: 128px; fill: var(--vv-accent); }
.raios { transform-origin: 60px 60px; animation: girar 30s linear infinite; }
.selo { margin: 0; font-size: 13px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--vv-accent); }
h2 { margin: 8px 0 0; font-size: clamp(26px, 4.4cqi, 42px); line-height: 1.08; letter-spacing: -0.02em; color: var(--vv-title); }
p { margin: 12px 0 0; max-width: 56ch; font-size: 17px; line-height: 1.55; color: var(--vv-ink-2); }
@keyframes girar { to { transform: rotate(360deg); } }
/* Responsivo pela largura da própria seção */
@container (max-width: 620px) {
  .destaque { grid-template-columns: 1fr; justify-items: center; padding: 36px 24px; text-align: center; }
}
@media (prefers-reduced-motion: reduce) { .raios { animation: none; } }`;

/** Cópia com ids novos (bloco, slides e itens). */
export function duplicarBloco(b: Bloco): Bloco {
  const copia = JSON.parse(JSON.stringify(b)) as Bloco;
  copia.id = novoId('blk');
  if (copia.tipo === 'banner') copia.slides = copia.slides.map((s) => ({ ...s, id: novoId('sl') }));
  if (copia.tipo === 'carrossel') copia.itens = copia.itens.map((it) => ({ ...it, uid: novoId('it') }));
  if (copia.tipo === 'recursos') copia.itens = copia.itens.map((it) => ({ ...it, id: novoId('rc') }));
  if (copia.tipo === 'numeros') copia.itens = copia.itens.map((it) => ({ ...it, id: novoId('nm') }));
  return copia;
}

const agoraIso = () => new Date().toISOString();

export function novaVitrine(parcial: Partial<Vitrine> = {}): Vitrine {
  const tema = temaPorId(parcial.temaId ?? TEMA_PADRAO);
  return {
    id: novoId('vit'),
    nome: '',
    tipo: 'Vitrine',
    categoria: 'Geral',
    idiomas: ['Português'],
    temaId: tema.id,
    fonte: 'inter',
    cores: { ...tema.cores },
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    blocos: [],
    atualizadoEm: agoraIso(),
    ...parcial,
  };
}

// ── Modelos de "Nova vitrine" ────────────────────────────────────────
export interface ModeloVitrine {
  id: string;
  nome: string;
  descricao: string;
  montar: () => Partial<Vitrine>;
}

const slide = (imagem: string | undefined, alt: string, titulo?: string, texto?: string, link?: string): SlideBanner => ({
  id: novoId('sl'),
  imagem,
  alt,
  titulo,
  texto,
  link,
});

const carrossel = (titulo: string, refs: string[], extra: Partial<BlocoCarrossel> = {}): BlocoCarrossel => ({
  id: novoId('blk'),
  tipo: 'carrossel',
  titulo,
  mostrarTitulo: true,
  descricao: '',
  mostrarDescricao: false,
  estilo: 'padrao',
  itens: itensSeed(novoId('it'), refs),
  ...extra,
});

const diagnosticos = (tipo: TipoDiagnostico, titulo: string, ids: string[]): BlocoDiagnosticos => ({
  id: novoId('blk'),
  tipo,
  titulo,
  mostrarTitulo: true,
  selecionados: ids,
});

const pesquisa = (extra: Partial<BlocoPesquisa> = {}): BlocoPesquisa => ({ ...(novoBloco('pesquisa') as BlocoPesquisa), ...extra });
const richtext = (html: string): BlocoRichText => ({ id: novoId('blk'), tipo: 'richtext', html });

export const MODELO_BRANCO: ModeloVitrine = {
  id: 'branco',
  nome: 'Em branco',
  descricao: 'Comece do zero e monte bloco a bloco.',
  montar: () => ({}),
};

export const MODELOS: ModeloVitrine[] = [
  {
    id: 'premium',
    nome: 'Lector Premium',
    descricao: 'Capa de impacto, números, recursos e trilhas em destaque.',
    montar: () => ({
      nome: 'Vitrine Lector Premium',
      categoria: 'Institucional',
      temaId: 'lector-noite',
      estiloPadrao: 'completo',
      blocos: [
        {
          ...(novoBloco('hero') as BlocoHero),
          selo: 'Lector Academy',
          titulo: 'Aprenda o que move a sua carreira.',
          destaque: 'move',
          texto: 'Trilhas, treinamentos e certificações criados para o seu dia a dia — no seu ritmo, de qualquer lugar.',
          botao: 'Começar agora',
          botao2: 'Ver trilhas',
        },
        novoBloco('numeros'),
        carrossel('Continue de onde parou', ['a1-0', 'a1-1', 'a1-3', 'a1-5', 'a1-9'], { descricao: 'Os treinamentos mais procurados pelo seu time neste mês.', mostrarDescricao: true, estilo: 'avancado' }),
        {
          ...(novoBloco('recursos') as BlocoRecursos),
          titulo: 'Por que aprender com a Lector',
          itens: [
            { id: novoId('rc'), icone: 'sparkles', titulo: 'Conteúdo com IA', texto: 'Recomendações que entendem o seu momento e o que você precisa aprender agora.' },
            { id: novoId('rc'), icone: 'target', titulo: 'Trilhas sob medida', texto: 'Jornadas completas, do básico ao avançado, com começo, meio e fim.' },
            { id: novoId('rc'), icone: 'award', titulo: 'Certificados reconhecidos', texto: 'Comprove o que aprendeu e leve a sua evolução para o currículo.' },
          ],
        },
        carrossel('Trilhas em destaque', ['t1-0', 't1-1', 't1-5', 't1-8']),
        pesquisa({ titulo: 'Encontre o seu próximo passo', destaque: 'próximo passo', texto: 'Mais de 120 treinamentos e 48 trilhas esperando por você.', fundo: 'tema' }),
        novoBloco('chamada'),
      ],
    }),
  },
  {
    id: 'institucional',
    nome: 'Institucional',
    descricao: 'Busca, banner e os conteúdos em destaque da empresa.',
    montar: () => ({
      categoria: 'Institucional',
      temaId: 'lector-claro',
      estiloPadrao: 'completo',
      blocos: [
        pesquisa(),
        { id: novoId('blk'), tipo: 'banner', altura: 'media', autoplay: true, slides: [slide('/images/banner-plataforma-lector.jpg', 'Conheça a plataforma Lector')] },
        carrossel('Treinamentos em destaque', ['a1-0', 'a1-1', 'a1-3', 'a1-5', 'a1-9']),
        carrossel('Trilhas para você', ['t1-0', 't1-1', 't1-5', 't1-8'], { estilo: 'avancado' }),
      ],
    }),
  },
  {
    id: 'onboarding',
    nome: 'Onboarding',
    descricao: 'Boas-vindas, primeiros passos e perfil do novo colaborador.',
    montar: () => ({
      categoria: 'Onboarding',
      temaId: 'oceano',
      estiloPadrao: 'avancado',
      blocos: [
        { id: novoId('blk'), tipo: 'banner', altura: 'baixa', autoplay: false, slides: [slide(undefined, '', 'Boas-vindas à equipe!', 'Seu primeiro mês, organizado em uma vitrine só.')] },
        richtext('<h3>Por onde começar</h3><p>Faça a <strong>trilha de onboarding</strong> na primeira semana e responda ao diagnóstico de perfil para receber recomendações.</p>'),
        carrossel('Primeira semana', ['tr-onboarding', 'tn-integracao', 'tn-lgpd', 'a1-6']),
        diagnosticos('diagnosticos', 'Conheça seu perfil', ['dg-perfil', 'dg-comunicacao']),
      ],
    }),
  },
  {
    id: 'compliance',
    nome: 'Compliance NR-1',
    descricao: 'Treinamentos obrigatórios e diagnósticos NR-1.',
    montar: () => ({
      categoria: 'Compliance e Segurança',
      temaId: 'lector-noite',
      estiloPadrao: 'simples-progresso',
      blocos: [
        { id: novoId('blk'), tipo: 'banner', altura: 'media', autoplay: true, slides: [slide('/images/banner-nr1.webp', 'A NR-1 exige gestão de riscos psicossociais')] },
        diagnosticos('diagnosticos-nr1', 'Diagnósticos NR-1', ['nr-psicossociais', 'nr-clima']),
        carrossel('Treinamentos obrigatórios', ['tn-nr1', 'tn-lgpd', 'tn-brigada', 'tn-socorros']),
      ],
    }),
  },
  {
    id: 'lideres',
    nome: 'Desenvolvimento de líderes',
    descricao: 'Diagnóstico de liderança e trilhas para gestores.',
    montar: () => ({
      categoria: 'Gestão e Liderança',
      temaId: 'areia',
      estiloPadrao: 'completo',
      permissoes: { publica: false, grupos: ['Gestores'], perfis: [] },
      blocos: [
        richtext('<h2>Liderar é desenvolver pessoas</h2><p>Comece pelo diagnóstico e siga a trilha recomendada para o seu momento.</p>'),
        diagnosticos('diagnosticos', 'Diagnósticos de liderança', ['dg-lideranca', 'dg-comunicacao']),
        carrossel('Trilhas de liderança', ['tr-novos-lideres', 't1-8', 't1-6']),
        carrossel('Habilidades do gestor', ['tn-feedback', 'tn-oratoria', 'tn-negociacao', 'a1-3'], { estilo: 'simples-carga' }),
      ],
    }),
  },
  {
    id: 'ambiental',
    nome: 'Ambiental SC',
    descricao: 'Vitrine institucional da Ambiental SC com números, sustentabilidade e carrosséis.',
    montar: () => vitrineAmbiental(),
  },
  {
    id: 'esmp-mpsp',
    nome: 'ESMP — Ministério Público de SP',
    descricao: 'Vitrine institucional solene da Escola Superior do MPSP com pós-graduações, extensão e Escola de Governo.',
    montar: () => vitrineEsmp(),
  },
  {
    id: 'prime-video',
    nome: 'Prime Video (Streaming & Séries)',
    descricao: 'Experiência imersiva dark inspirada no Prime Video: produções originais, 4K HDR e carrosséis cinematográficos.',
    montar: () => vitrinePrimeVideo(),
  },
  {
    id: 'lector-ai',
    nome: 'Lector AI (Engenharia, MCPs & Design Systems)',
    descricao: 'Vitrine dedicada ao ecossistema de desenvolvimento com IA: Claude Code, servidores MCP, Playwright e Design System.',
    montar: () => vitrineLectorAi(),
  },
  {
    id: 'suporte-lector',
    nome: 'Suporte Lector (Atendimento & Operações)',
    descricao: 'Vitrine completa para o time de suporte da Lector: procedimentos operacionais (POPs), diagnósticos técnicos, SLAs e macros.',
    montar: () => vitrineSuporteLector(),
  },
  {
    id: 'lector-definitiva',
    nome: 'Lector — Experiência Definitiva',
    descricao: 'Vitrine showcase da plataforma Lector com capa orbital, Bento Grid, hub interativo de 7 ferramentas, White Label e blocos nativos.',
    montar: () => vitrineLectorDefinitiva(itensSeed),
  },
  {
    id: 'substance',
    nome: 'The Substance — Bio-Futurista',
    descricao: 'Vitrine dark bio-futurista com DNA 3D neon, animações, selo giratório, retratos split-face e carrossel.',
    montar: () => vitrineSubstance(itensSeed),
  },
  {
    id: 'inovacao-tech',
    nome: 'Inovação & Tecnologia — INOVATECH',
    descricao: 'Vitrine dark-orange com grade técnica, iluminação âmbar, cards de diagnóstico, solução em 4 pilares e carrossel.',
    montar: () => vitrineInovacaoTech(itensSeed),
  },
  {
    id: 'ijc-jornada',
    nome: 'IJC · Jornada de Suporte Familiar para TEA',
    descricao: 'Identidade do Instituto Jô Clemente: navbar rosa, mapa colorido das 26 semanas, módulos, perfis, biblioteca e um carrossel com a trilha.',
    montar: () => vitrineIjcJornada(),
  },
  {
    id: 'render',
    nome: 'RENDER/ — Programação Front-end',
    descricao: 'Papel milimetrado e azul Klein: interface explodida em camadas 3D, wireframe que vira interface ao vivo e overlay de DevTools.',
    montar: () => vitrineRender(itensSeed),
  },
  {
    id: 'ressoa',
    nome: 'RESSOA — Comunicação & Persuasão',
    descricao: 'Cartaz editorial carmim: tipografia extrudada, caneta que edita ao vivo, post-its que grudam, cartazes 3D e túnel de frases.',
    montar: () => vitrineRessoa(itensSeed),
  },
  {
    id: 'tourbillon',
    nome: 'TOURBILLON — Alta Relojoaria do Tempo',
    descricao: 'Verde-noite e ouro: movimento mecânico 3D, complicações animadas, calibre de 24h e certificado com lacre.',
    montar: () => vitrineTourbillon(itensSeed),
  },
];

/** Vitrine nova a partir de um modelo (tema e cores aplicados). */
export function vitrineDoModelo(modelo: ModeloVitrine): Vitrine {
  const parcial = modelo.montar();
  const tema = temaPorId(parcial.temaId ?? TEMA_PADRAO);
  return novaVitrine({ ...parcial, temaId: tema.id, cores: { ...tema.cores } });
}

// ── Vitrine Institucional Ambiental SC ────────────────────────────────
export function vitrineAmbiental(): Vitrine {
  return {
    id: 'vit-ambiental-sc',
    nome: 'Ambiental SC — Vitrine Institucional',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'poppins',
    cores: {
      fundo: '#F7F9F4',
      fundoCartao: '#FFFFFF',
      bordaCartao: '#DCE5D2',
      fonte: '#312D31',
      fonteSecundaria: '#5A655C',
      fonteTitulos: '#164194',
    },
    destaque: '#4A7E15',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/capa-ambiental.jpg',
    /** No Explorar, dentro de "Vitrines institucionais". */
    paiId: 'vit-cat-institucionais',
    // 25/11: vitrine institucional completa (seções HTML com sol, ondas, selo, workshop e rodapé).
    atualizadoEm: '2026-11-25T06:00:00.000Z',
    blocos: [
      {
        id: 'blk-amb-hero',
        tipo: 'hero',
        selo: 'Desde 1999 · Santa Catarina',
        titulo: 'Cuidar das cidades para preservar o meio ambiente.',
        destaque: 'preservar o meio ambiente',
        texto: 'Treinamentos, trilhas e materiais para os mais de 4.000 colaboradores que cuidam, todos os dias, de mais de 100 cidades catarinenses.',
        botao: 'Começar agora',
        link: '',
        botao2: 'Ver trilhas',
        imagem: '/images/capa-ambiental.jpg',
        layout: 'lado',
        alinhamento: 'esquerda',
        altura: 'alta',
        escurecer: 30,
      },
      { id: 'blk-amb-ondas', tipo: 'html', largura: 'tela', ...AMB_ONDAS },
      {
        id: 'blk-amb-num',
        tipo: 'numeros',
        estilo: 'linha',
        itens: [
          { id: 'nm-amb-1', valor: '100+', rotulo: 'municípios atendidos' },
          { id: 'nm-amb-2', valor: '3,4M', rotulo: 'pessoas beneficiadas' },
          { id: 'nm-amb-3', valor: '4.000+', rotulo: 'colaboradores' },
          { id: 'nm-amb-4', valor: '582K t', rotulo: 'resíduos/ano' },
          { id: 'nm-amb-5', valor: '980K', rotulo: 'pessoas com água e esgoto' },
        ],
      },
      {
        id: 'blk-amb-car1',
        tipo: 'carrossel',
        titulo: 'Treinamentos obrigatórios',
        mostrarTitulo: true,
        descricao: 'Conteúdos essenciais para a segurança e conformidade no trabalho.',
        mostrarDescricao: true,
        estilo: 'padrao',
        itens: [
          {
            uid: 'it-amb-1',
            tipo: 'treinamento',
            refId: 'tn-nr1',
            titulo: 'NR-1 — Gestão de Riscos Ocupacionais',
            descricao: 'Requisitos da NR-1 para identificação e gestão de riscos no ambiente de trabalho.',
            categoria: 'Compliance e Segurança',
            cargaHoraria: '08:00:00',
            autor: 'Equipe Ambiental SC',
            preco: 0,
          },
          {
            uid: 'it-amb-2',
            tipo: 'treinamento',
            refId: 'tn-lgpd',
            titulo: 'LGPD na Prática',
            descricao: 'Como proteger dados pessoais e atender à Lei Geral de Proteção de Dados.',
            categoria: 'Compliance e Segurança',
            cargaHoraria: '04:00:00',
            autor: 'Equipe Ambiental SC',
            preco: 0,
          },
          {
            uid: 'it-amb-3',
            tipo: 'treinamento',
            refId: 'tn-brigada',
            titulo: 'Brigada de Incêndio',
            descricao: 'Prevenção e combate a princípios de incêndio e evacuação de áreas.',
            categoria: 'Segurança',
            cargaHoraria: '12:00:00',
            autor: 'Equipe Ambiental SC',
            preco: 0,
          },
          {
            uid: 'it-amb-4',
            tipo: 'treinamento',
            refId: 'tn-socorros',
            titulo: 'Primeiros Socorros',
            descricao: 'Procedimentos básicos de atendimento em emergências.',
            categoria: 'Segurança',
            cargaHoraria: '06:00:00',
            autor: 'Equipe Ambiental SC',
            preco: 0,
          },
        ],
      },
      { id: 'blk-amb-traj', tipo: 'html', largura: 'conteudo', ...AMB_TRAJETORIA },
      {
        id: 'blk-amb-rec1',
        tipo: 'recursos',
        titulo: 'Nossa identidade',
        mostrarTitulo: true,
        descricao: 'Missão, Visão e Valores que guiam cada colaborador Ambiental SC.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-amb-1', icone: 'target', titulo: 'Missão', texto: 'Cuidar das cidades para preservar o meio ambiente.' },
          { id: 'rc-amb-2', icone: 'sparkles', titulo: 'Visão', texto: 'Ser reconhecida como a melhor empresa brasileira de limpeza urbana e saneamento.' },
          { id: 'rc-amb-3', icone: 'heart', titulo: 'Valores', texto: 'Confiabilidade · Valorização das pessoas · Qualidade em tudo que fazemos.' },
        ],
      },
      { id: 'blk-amb-sol', tipo: 'html', largura: 'tela', ...AMB_SOL },
      { id: 'blk-amb-areas', tipo: 'html', largura: 'conteudo', ...AMB_AREAS },
      {
        id: 'blk-amb-car2',
        tipo: 'carrossel',
        titulo: 'Trilhas de desenvolvimento',
        mostrarTitulo: true,
        descricao: 'Jornadas de aprendizado para evoluir na carreira.',
        mostrarDescricao: true,
        estilo: 'padrao',
        itens: [
          {
            uid: 'it-amb-5',
            imagem: '/images/ambiental/capas/trilha-integracao.svg',
            tipo: 'trilha',
            refId: 'tr-onboarding',
            titulo: 'Integração — Bem-vindo à Ambiental SC',
            descricao: 'Tudo que você precisa saber para começar bem na empresa.',
            categoria: 'Onboarding',
            cargaHoraria: '16:00:00',
            autor: 'RH Ambiental SC',
            preco: 0,
          },
          {
            uid: 'it-amb-6',
            imagem: '/images/ambiental/capas/trilha-saude-mental.svg',
            tipo: 'trilha',
            refId: 'tr-nr1',
            titulo: 'Saúde Mental e NR-1',
            descricao: 'Bem-estar, riscos psicossociais e conformidade com a NR-1.',
            categoria: 'Compliance e Segurança',
            cargaHoraria: '10:00:00',
            autor: 'RH Ambiental SC',
            preco: 0,
          },
          {
            uid: 'it-amb-7',
            imagem: '/images/ambiental/capas/trilha-seguranca-informacao.svg',
            tipo: 'trilha',
            refId: 'tr-seguranca-info',
            titulo: 'Segurança da Informação',
            descricao: 'Proteção de dados e boas práticas digitais no trabalho.',
            categoria: 'Compliance e Segurança',
            cargaHoraria: '08:00:00',
            autor: 'TI Ambiental SC',
            preco: 0,
          },
        ],
      },
      {
        id: 'blk-amb-ban',
        tipo: 'banner',
        altura: 'media',
        autoplay: false,
        slides: [
          {
            id: 'sl-amb-1',
            imagem: '/images/banner-ambiental.jpg',
            alt: 'Vista aérea de Santa Catarina — cidades sustentáveis cuidadas pela Ambiental SC',
            titulo: 'Sustentabilidade em cada rua',
            texto: '100 municípios. 3,4 milhões de pessoas. Um compromisso com o meio ambiente.',
            link: '',
          },
        ],
      },
      {
        id: 'blk-amb-rec2',
        tipo: 'recursos',
        titulo: 'Sustentabilidade em prática',
        mostrarTitulo: true,
        descricao: 'Iniciativas que fazem a diferença no dia a dia das nossas cidades.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-amb-4', icone: 'globe', titulo: 'Coleta seletiva', texto: 'Programa de separação de resíduos em todos os municípios atendidos.' },
          { id: 'rc-amb-5', icone: 'shield', titulo: 'ISO 14001', texto: 'Certificação ambiental que comprova nosso compromisso com as boas práticas.' },
          { id: 'rc-amb-6', icone: 'users', titulo: 'Educação ambiental', texto: 'Capacitação contínua dos colaboradores para proteger o meio ambiente.' },
          { id: 'rc-amb-7', icone: 'rocket', titulo: 'ReciclaBC e ReciclaItajaí', texto: 'Incentivo à separação, à coleta e à destinação correta dos recicláveis nas cidades.' },
          { id: 'rc-amb-8', icone: 'graduation', titulo: 'Arborização Escolar', texto: 'Plantio de árvores nas escolas, com conscientização ambiental para os alunos.' },
          { id: 'rc-amb-9', icone: 'heart', titulo: 'Cidade Limpa, Criança Feliz', texto: 'Educação ambiental de forma lúdica para as crianças das cidades atendidas.' },
        ],
      },
      { id: 'blk-amb-workshop', tipo: 'html', largura: 'tela', ...AMB_WORKSHOP },
      { id: 'blk-amb-gov', tipo: 'html', largura: 'conteudo', ...AMB_GOVERNANCA },
      {
        id: 'blk-amb-car3',
        tipo: 'carrossel',
        titulo: 'Documentos e políticas',
        mostrarTitulo: true,
        descricao: 'Acesse as políticas, códigos e manuais da empresa.',
        mostrarDescricao: true,
        estilo: 'padrao',
        itens: [
          {
            uid: 'it-amb-8',
            imagem: '/images/ambiental/capas/doc-codigo-etica.svg',
            tipo: 'documento',
            refId: 'doc-codigo-etica',
            titulo: 'Código de Ética e Conduta',
            descricao: 'Princípios e valores que orientam a conduta de todos os colaboradores.',
            categoria: 'Institucional',
            autor: 'Compliance Ambiental SC',
            preco: 0,
          },
          {
            uid: 'it-amb-9',
            imagem: '/images/ambiental/capas/doc-politica-meio-ambiente.svg',
            tipo: 'documento',
            refId: 'doc-politica-ambiental',
            titulo: 'Política do Meio Ambiente',
            descricao: 'Compromissos e diretrizes ambientais da Ambiental SC.',
            categoria: 'Sustentabilidade',
            autor: 'QSMS Ambiental SC',
            preco: 0,
          },
          {
            uid: 'it-amb-10',
            imagem: '/images/ambiental/capas/doc-programa-integridade.svg',
            tipo: 'documento',
            refId: 'doc-programa-integridade',
            titulo: 'Programa de Integridade',
            descricao: 'Diretrizes do programa anticorrupção e de conformidade.',
            categoria: 'Compliance',
            autor: 'Jurídico Ambiental SC',
            preco: 0,
          },
        ],
      },
      {
        id: 'blk-amb-txt',
        tipo: 'richtext',
        html: '<h2>Sobre a Ambiental</h2><p>Com sede administrativa em Joinville, a <strong>Ambiental</strong> atua em limpeza urbana desde 1999 e em saneamento desde 2003. São mais de <strong>4.000 colaboradores</strong> em <strong>mais de 100 cidades catarinenses</strong>, cuidando do meio ambiente todos os dias.</p><ul><li>Coleta e destinação adequada de <strong>582 mil toneladas/ano</strong> de resíduos</li><li>3,4 milhões de pessoas beneficiadas com serviços de qualidade</li><li>Certificação <strong>ISO 14001</strong> em gestão ambiental</li><li>Programa de Integridade e Código de Ética consolidados</li></ul>',
        alinhamento: 'esquerda',
        largura: 'estreita',
        fundo: 'nenhum',
      },
      {
        id: 'blk-amb-pesq',
        tipo: 'pesquisa',
        titulo: 'Encontre seu treinamento',
        destaque: 'treinamento',
        texto: 'Busque entre treinamentos, trilhas e documentos disponíveis para você.',
        placeholder: 'O que você quer aprender hoje?',
        botao: 'Buscar',
        fundo: 'tema',
      },
      {
        id: 'blk-amb-cta',
        tipo: 'chamada',
        titulo: 'Pronto para evoluir?',
        texto: 'Acesse os treinamentos, complete as trilhas e contribua para uma Ambiental SC ainda mais forte.',
        botao: 'Começar agora',
        link: '',
        cor: 'verde',
        alinhamento: 'centro',
      },
      { id: 'blk-amb-rodape', tipo: 'html', largura: 'tela', ...AMB_RODAPE },
    ],
  };
}

// ── Vitrine Institucional ESMP / MPSP ────────────────────────────────
export function vitrineEsmp(): Vitrine {
  return {
    id: 'vit-esmp-mpsp',
    nome: 'ESMP — Escola Superior do Ministério Público de SP',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'montserrat',
    cores: {
      fundo: '#F8F9FA',
      fundoCartao: '#FFFFFF',
      bordaCartao: '#E2E8F0',
      fonte: '#212125',
      fonteSecundaria: '#4B5563',
      fonteTitulos: '#1E293B',
    },
    destaque: '#C40008',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/capa-esmp.jpg',
    atualizadoEm: '2026-11-24T16:50:00.000Z',
    blocos: [
      {
        id: 'blk-esmp-hero',
        tipo: 'hero',
        selo: 'Escola de Governo · MPSP',
        titulo: 'Excelência e Tradição na Formação Jurídica',
        destaque: 'Formação Jurídica',
        texto: 'Pós-graduação, aperfeiçoamento contínuo e extensão universitária para membros do Ministério Público, servidores e operadores do Direito na defesa da sociedade.',
        botao: 'Conhecer Cursos',
        link: '',
        botao2: 'Pós-Graduação',
        imagem: '/images/capa-esmp.jpg',
        layout: 'lado',
        alinhamento: 'esquerda',
        altura: 'alta',
        escurecer: 25,
      },
      {
        id: 'blk-esmp-num',
        tipo: 'numeros',
        estilo: 'linha',
        itens: [
          { id: 'nm-esmp-1', valor: '40+', rotulo: 'anos de tradição acadêmica' },
          { id: 'nm-esmp-2', valor: '15.000+', rotulo: 'alunos capacitados/ano' },
          { id: 'nm-esmp-3', valor: '100%', rotulo: 'reconhecimento MEC (EGOV)' },
          { id: 'nm-esmp-4', valor: '120+', rotulo: 'programas e seminários anuais' },
        ],
      },
      {
        id: 'blk-esmp-rec1',
        tipo: 'recursos',
        titulo: 'Pilares da Escola Superior',
        mostrarTitulo: true,
        descricao: 'O centro de inteligência, pensamento crítico e produção científica do Ministério Público de São Paulo.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-esmp-1', icone: 'award', titulo: 'Escola de Governo (MEC)', texto: 'Reconhecimento oficial que confere titulação acadêmica de pós-graduação e validade nacional aos programas.' },
          { id: 'rc-esmp-2', icone: 'users', titulo: 'Corpo Docente de Elite', texto: 'Promotores, Procuradores de Justiça, Magistrados e Doutores com sólida produção doutrinária e atuação prática.' },
          { id: 'rc-esmp-3', icone: 'book-open', titulo: 'Pesquisa e Publicações', texto: 'Revista Jurídica da ESMP, podcasts ESMP Talks e publicações que debatem as vanguardas do Direito contemporâneo.' },
        ],
      },
      {
        id: 'blk-esmp-ban',
        tipo: 'banner',
        altura: 'media',
        autoplay: false,
        slides: [
          {
            id: 'sl-esmp-1',
            imagem: '/images/banner-esmp.jpg',
            alt: 'Biblioteca Jurídica da ESMP MPSP — Espaço de pesquisa, reflexão e pós-graduação',
            titulo: 'Capacitação Contínua para a Defesa da Sociedade',
            texto: 'Programas desenvolvidos para responder aos desafios mais complexos do sistema de justiça e das políticas públicas.',
            link: '',
          },
        ],
      },
      {
        id: 'blk-esmp-rec2',
        tipo: 'recursos',
        titulo: 'Grandes Áreas de Atuação',
        mostrarTitulo: true,
        descricao: 'Matrizes curriculares alinhadas às demandas estratégicas da tutela coletiva e dos direitos fundamentais.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-esmp-4', icone: 'shield', titulo: 'Tutela Coletiva e Difusos', texto: 'Meio ambiente, patrimônio público, infância, saúde, consumidor e direitos humanos com foco em resolutividade.' },
          { id: 'rc-esmp-5', icone: 'target', titulo: 'Persecução Penal e Inteligência', texto: 'Enfrentamento às organizações criminosas, novas tecnologias investigativas, lavagem de capitais e Tribunal do Júri.' },
          { id: 'rc-esmp-6', icone: 'sparkles', titulo: 'Gestão Pública e Inovação', texto: 'Controle de legalidade, novas regras de licitações e contratos, integridade pública e inteligência artificial no Direito.' },
        ],
      },
      {
        id: 'blk-esmp-car1',
        tipo: 'carrossel',
        titulo: 'Pós-Graduação Lato Sensu',
        mostrarTitulo: true,
        descricao: 'Cursos de especialização credenciados pelo MEC, voltados ao aprofundamento prático e doutrinário.',
        mostrarDescricao: true,
        estilo: 'padrao',
        itens: [
          {
            uid: 'it-esmp-1',
            tipo: 'treinamento',
            refId: 'tn-proc-civil',
            titulo: 'Direito Processual Civil — Inovações e Prática Coletiva',
            descricao: 'Teoria geral, tutela coletiva recursal e precedentes vinculantes no CPC.',
            categoria: 'Pós-Graduação',
            cargaHoraria: '360:00:00',
            autor: 'Coordenação ESMP',
            preco: 0,
          },
          {
            uid: 'it-esmp-2',
            tipo: 'treinamento',
            refId: 'tn-difusos',
            titulo: 'Interesses Difusos e Coletivos — Meio Ambiente e Cidadania',
            descricao: 'Ação civil pública, inquérito civil, proteção ambiental e patrimônio histórico.',
            categoria: 'Pós-Graduação',
            cargaHoraria: '360:00:00',
            autor: 'Coordenação ESMP',
            preco: 0,
          },
          {
            uid: 'it-esmp-3',
            tipo: 'treinamento',
            refId: 'tn-gestao-pub',
            titulo: 'Gestão Pública, Governança e Responsabilidade',
            descricao: 'Controle de políticas públicas, improbidade administrativa e nova Lei de Licitações.',
            categoria: 'Pós-Graduação',
            cargaHoraria: '360:00:00',
            autor: 'Coordenação ESMP',
            preco: 0,
          },
          {
            uid: 'it-esmp-4',
            tipo: 'treinamento',
            refId: 'tn-mulheres-justica',
            titulo: 'Mulheres no Sistema de Justiça e Direitos Humanos',
            descricao: 'Enfrentamento à violência de gênero, convenções internacionais e garantias fundamentais.',
            categoria: 'Pós-Graduação',
            cargaHoraria: '360:00:00',
            autor: 'Coordenação ESMP',
            preco: 0,
          },
        ],
      },
      {
        id: 'blk-esmp-car2',
        tipo: 'carrossel',
        titulo: 'Extensão e Cursos de Curta Duração',
        mostrarTitulo: true,
        descricao: 'Capacitações rápidas e temáticas para atualização ágil dos operadores do Direito.',
        mostrarDescricao: true,
        estilo: 'padrao',
        itens: [
          {
            uid: 'it-esmp-5',
            tipo: 'treinamento',
            refId: 'tn-juri',
            titulo: 'Atuação do MPSP no Tribunal do Júri',
            descricao: 'Oratória, técnicas de sustentação em plenário e psicologia forense.',
            categoria: 'Extensão',
            cargaHoraria: '20:00:00',
            autor: 'CAO Criminal',
            preco: 0,
          },
          {
            uid: 'it-esmp-6',
            tipo: 'treinamento',
            refId: 'tn-intel-crim',
            titulo: 'Investigação Criminal e Inteligência Financeira',
            descricao: 'Análise de dados bancários, quebra de sigilo e cooperação jurídica.',
            categoria: 'Extensão',
            cargaHoraria: '16:00:00',
            autor: 'GAECO / ESMP',
            preco: 0,
          },
          {
            uid: 'it-esmp-7',
            tipo: 'treinamento',
            refId: 'tn-licitacoes',
            titulo: 'Nova Lei de Licitações (Lei 14.133/21) na Visão do MPSP',
            descricao: 'Contratos administrativos, fiscalização e controle de preços.',
            categoria: 'Extensão',
            cargaHoraria: '12:00:00',
            autor: 'Patrimônio Público',
            preco: 0,
          },
          {
            uid: 'it-esmp-8',
            tipo: 'treinamento',
            refId: 'tn-ia-direito',
            titulo: 'Inteligência Artificial e Direito Probatório Digital',
            descricao: 'Validade de evidências digitais, deepfakes e desafios éticos da IA.',
            categoria: 'Extensão',
            cargaHoraria: '08:00:00',
            autor: 'Núcleo de Inovação',
            preco: 0,
          },
        ],
      },
      {
        id: 'blk-esmp-car3',
        tipo: 'carrossel',
        titulo: 'Trilhas de Aprendizagem Institucionais',
        mostrarTitulo: true,
        descricao: 'Jornadas estruturadas para o desenvolvimento funcional de membros e servidores.',
        mostrarDescricao: true,
        estilo: 'padrao',
        itens: [
          {
            uid: 'it-esmp-9',
            tipo: 'trilha',
            refId: 'tr-vitaliciamento',
            titulo: 'Trilha de Vitaliciamento de Promotores Substitutos',
            descricao: 'Programa oficial de acompanhamento e práticas ministeriais no primeiro biênio.',
            categoria: 'Carreira MPSP',
            cargaHoraria: '120:00:00',
            autor: 'Diretoria ESMP',
            preco: 0,
          },
          {
            uid: 'it-esmp-10',
            tipo: 'trilha',
            refId: 'tr-servidores',
            titulo: 'Trilha de Capacitação Contínua para Servidores e Analistas',
            descricao: 'Gestão de processos, redação jurídica oficial e ferramentas digitais do MPSP.',
            categoria: 'Servidores',
            cargaHoraria: '40:00:00',
            autor: 'Centro de Formação',
            preco: 0,
          },
          {
            uid: 'it-esmp-11',
            tipo: 'trilha',
            refId: 'tr-autocomposicao',
            titulo: 'Trilha de Mediação e Autocomposição de Conflitos',
            descricao: 'Negociação colaborativa, acordos de não persecução cível e justiça restaurativa.',
            categoria: 'Resolução de Conflitos',
            cargaHoraria: '30:00:00',
            autor: 'Núcleo de Autocomposição',
            preco: 0,
          },
        ],
      },
      {
        id: 'blk-esmp-car4',
        tipo: 'carrossel',
        titulo: 'Publicações e Normativos',
        mostrarTitulo: true,
        descricao: 'Acesse revistas jurídicas, manuais de orientação e editais em vigor.',
        mostrarDescricao: true,
        estilo: 'padrao',
        itens: [
          {
            uid: 'it-esmp-12',
            tipo: 'documento',
            refId: 'doc-revista-esmp',
            titulo: 'Revista Jurídica da ESMP — Edição Atual',
            descricao: 'Artigos científicos e doutrinários selecionados por comissão avaliadora.',
            categoria: 'Publicação Científica',
            autor: 'Corpo Editorial ESMP',
            preco: 0,
          },
          {
            uid: 'it-esmp-13',
            tipo: 'documento',
            refId: 'doc-regimento-esmp',
            titulo: 'Regimento Interno da Escola Superior do MPSP',
            descricao: 'Estrutura organizacional, finalidades e competências regimentais.',
            categoria: 'Normativo',
            autor: 'Conselho do MPSP',
            preco: 0,
          },
          {
            uid: 'it-esmp-14',
            tipo: 'documento',
            refId: 'doc-manual-tcc',
            titulo: 'Manual de Normas para TCC de Pós-Graduação',
            descricao: 'Diretrizes metodológicas da ABNT e critérios acadêmicos da Escola.',
            categoria: 'Acadêmico',
            autor: 'Comitê Científico',
            preco: 0,
          },
          {
            uid: 'it-esmp-15',
            tipo: 'documento',
            refId: 'doc-edital-bolsas',
            titulo: 'Edital de Bolsas e Seleção de Pós-Graduação',
            descricao: 'Regras de concessão de bolsas parciais para servidores e ampla concorrência.',
            categoria: 'Editais',
            autor: 'Diretoria ESMP',
            preco: 0,
          },
        ],
      },
      {
        id: 'blk-esmp-txt',
        tipo: 'richtext',
        html: '<h2>Sobre a Escola Superior do MPSP</h2><p>Criada para promover a excelência técnica, a ética e a reflexão crítica, a <strong>Escola Superior do Ministério Público de São Paulo (ESMP)</strong> é um órgão auxiliar da Administração Superior do MPSP e credenciada pelo MEC como <strong>Escola de Governo</strong>.</p><p>Com mais de 40 anos de dedicação à sociedade paulista, a ESMP capacita membros, servidores e toda a comunidade jurídica em temas vitais da justiça social e da cidadania:</p><ul><li>Mais de <strong>15.000 profissionais e operadores do Direito</strong> certificados anualmente;</li><li>Cursos presenciais na capital e transmissões ao vivo para promotorias de todo o Estado de São Paulo;</li><li>Programas de pós-graduação <em>lato sensu</em> com corpo docente de renome nacional e bolsas institucionais;</li><li>Publicação continuada da <em>Revista Jurídica da ESMP</em> e podcasts <em>ESMP Talks</em> na vanguarda do Direito.</li></ul>',
        alinhamento: 'esquerda',
        largura: 'estreita',
        fundo: 'nenhum',
      },
      {
        id: 'blk-esmp-pesq',
        tipo: 'pesquisa',
        titulo: 'Consulte os Cursos e Eventos da ESMP',
        destaque: 'Cursos e Eventos',
        texto: 'Pesquise entre pós-graduações, cursos de extensão, seminários e publicações oficiais.',
        placeholder: 'Buscar por área do Direito, tema ou professor…',
        botao: 'Buscar',
        fundo: 'tema',
      },
      {
        id: 'blk-esmp-cta',
        tipo: 'chamada',
        titulo: 'Faça parte da Escola Superior do Ministério Público',
        texto: 'Inscreva-se nos editais em aberto ou consulte as próximas turmas de extensão e pós-graduação.',
        botao: 'Acessar Cursos Abertos',
        link: '',
        cor: 'navy',
        alinhamento: 'centro',
      },
    ],
  };
}

// ── Vitrine Inspirada em Prime Video ─────────────────────────────────
export function vitrinePrimeVideo(): Vitrine {
  return {
    id: 'vit-prime-video',
    nome: 'Prime Video — Séries & Filmes Originais',
    tipo: 'Vitrine',
    categoria: 'Entretenimento',
    idiomas: ['Português', 'Inglês', 'Espanhol'],
    temaId: 'lector-noite',
    fonte: 'inter',
    cores: {
      fundo: '#0B0F17',
      fundoCartao: '#131B26',
      bordaCartao: '#233044',
      fonte: '#FFFFFF',
      fonteSecundaria: '#899AA8',
      fonteTitulos: '#FFFFFF',
    },
    destaque: '#00A8E1',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/capa-prime.jpg',
    atualizadoEm: '2026-11-24T17:15:00.000Z',
    blocos: [
      {
        id: 'blk-prime-hero',
        tipo: 'hero',
        selo: 'PRIME ORIGINAL',
        titulo: 'Histórias Épicas. Produções Exclusivas.',
        destaque: 'Produções Exclusivas',
        texto: 'Assista a séries originais aclamadas, lançamentos mundiais e documentários imperdíveis em 4K HDR com áudio espacial.',
        botao: '▶ Assistir Agora',
        link: '',
        botao2: '+ Minha Lista',
        imagem: '/images/capa-prime.jpg',
        layout: 'lado',
        alinhamento: 'esquerda',
        altura: 'alta',
        escurecer: 35,
      },
      {
        id: 'blk-prime-num',
        tipo: 'numeros',
        estilo: 'linha',
        itens: [
          { id: 'nm-p-1', valor: '4K UHD', rotulo: 'Ultra HD & HDR10+' },
          { id: 'nm-p-2', valor: 'Dolby', rotulo: 'Atmos Spatial Audio' },
          { id: 'nm-p-3', valor: 'Offline', rotulo: 'Download em celular e tablet' },
          { id: 'nm-p-4', valor: 'X-Ray', rotulo: 'Elenco, trilhas e bastidores' },
        ],
      },
      {
        id: 'blk-prime-rec1',
        tipo: 'recursos',
        titulo: 'Recursos Exclusivos da Experiência Prime',
        mostrarTitulo: true,
        descricao: 'Tudo o que você precisa para uma imersão cinematográfica completa em qualquer tela.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-p-1', icone: 'sparkles', titulo: 'Tecnologia X-Ray', texto: 'Identifique atores na cena, acompanhe a trilha sonora oficial e veja curiosidades dos bastidores sem pausar a emoção.' },
          { id: 'rc-p-2', icone: 'target', titulo: 'Download para Viagem', texto: 'Baixe episódios e temporadas inteiras no smartphone ou tablet para assistir no avião ou sem conexão.' },
          { id: 'rc-p-3', icone: 'users', titulo: 'Perfis Individuais & Família', texto: 'Até 6 perfis personalizados com histórico próprio de reprodução, listas exclusivas e controle parental de segurança.' },
        ],
      },
      {
        id: 'blk-prime-ban',
        tipo: 'banner',
        altura: 'media',
        autoplay: false,
        slides: [
          {
            id: 'sl-p-1',
            imagem: '/images/banner-prime.jpg',
            alt: 'Superprodução Original Prime Video — Ação e Ficção Científica Widescreen',
            titulo: 'Nova Temporada em 4K HDR',
            texto: 'Episódios inéditos toda semana. Sinta cada detalhe com a mais avançada tecnologia de imagem e som.',
            link: '',
          },
        ],
      },
      {
        id: 'blk-prime-rec2',
        tipo: 'recursos',
        titulo: 'Explore por Gêneros & Experiências',
        mostrarTitulo: true,
        descricao: 'Das sagas de ficção científica aos dramas humanos mais profundos.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-p-4', icone: 'shield', titulo: 'Ação & Ficção Científica', texto: 'Superproduções com efeitos visuais premiados, cenários épicos e narrativas que desafiam a imaginação.' },
          { id: 'rc-p-5', icone: 'heart', titulo: 'Dramas & Histórias Reais', texto: 'Séries e filmes premiados que tocam o coração, inspirados em grandes acontecimentos e biografias mundiais.' },
          { id: 'rc-p-6', icone: 'award', titulo: 'Masterclasses & Bastidores', texto: 'Aprenda sobre roteiro, direção, efeitos visuais e produção cinematográfica com lendas da indústria.' },
        ],
      },
      {
        id: 'blk-prime-car1',
        tipo: 'carrossel',
        titulo: 'Em Alta no Prime — Top 10 Brasil',
        mostrarTitulo: true,
        descricao: 'Os títulos mais assistidos e comentados pelos assinantes nesta semana.',
        mostrarDescricao: true,
        estilo: 'completo',
        itens: [
          {
            uid: 'it-p-1',
            tipo: 'treinamento',
            refId: 'a1-0',
            titulo: 'Fallout — O Despertar da Superfície',
            descricao: 'Uma jornada épica e sarcástica pelo deserto pós-apocalíptico.',
            categoria: 'Ficção Científica',
            cargaHoraria: '08:45:00',
            autor: 'Prime Originals',
            preco: 0,
            imagem: '/images/prime/prime-fallout.jpg',
          },
          {
            uid: 'it-p-2',
            tipo: 'treinamento',
            refId: 'a1-1',
            titulo: 'Os Anéis de Poder — Segunda Era',
            descricao: 'A forja das alianças e o ressurgimento da maior ameaça da Terra-média.',
            categoria: 'Fantasia Épica',
            cargaHoraria: '09:20:00',
            autor: 'Prime Originals',
            preco: 0,
            imagem: '/images/prime/prime-aneis.jpg',
          },
          {
            uid: 'it-p-3',
            tipo: 'treinamento',
            refId: 'a1-2',
            titulo: 'Citadel — Rede Global de Espionagem',
            descricao: 'Agentes de elite desvendam uma conspiração que ameaça o equilíbrio mundial.',
            categoria: 'Ação & Suspense',
            cargaHoraria: '06:30:00',
            autor: 'Prime Originals',
            preco: 0,
            imagem: '/images/prime/prime-citadel.jpg',
          },
          {
            uid: 'it-p-4',
            tipo: 'treinamento',
            refId: 'a1-3',
            titulo: 'The Boys — Poder sem Limites',
            descricao: 'O confronto implacável entre vigilantes rebeldes e super-heróis corporativos.',
            categoria: 'Ação',
            cargaHoraria: '08:00:00',
            autor: 'Prime Originals',
            preco: 0,
            imagem: '/images/prime/prime-theboys.jpg',
          },
        ],
      },
      {
        id: 'blk-prime-car2',
        tipo: 'carrossel',
        titulo: 'Originais & Exclusivos Prime',
        mostrarTitulo: true,
        descricao: 'Produções aclamadas mundialmente que você só assiste aqui.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: [
          {
            uid: 'it-p-5',
            tipo: 'trilha',
            refId: 't1-0',
            titulo: 'Saga Épica — Do Roteiro à Tela',
            descricao: 'Acompanhe a criação de universos fantásticos e produção de ponta.',
            categoria: 'Trilhas Especiais',
            cargaHoraria: '14:00:00',
            autor: 'Studios Academy',
            preco: 0,
            imagem: '/images/prime/prime-saga-epica.jpg',
          },
          {
            uid: 'it-p-6',
            tipo: 'trilha',
            refId: 't1-1',
            titulo: 'Suspense & Investigação — Temporadas Completas',
            descricao: 'Maratone as tramas de mistério mais elogiadas pela crítica.',
            categoria: 'Séries Originais',
            cargaHoraria: '18:30:00',
            autor: 'Studios Academy',
            preco: 0,
            imagem: '/images/prime/prime-suspense.jpg',
          },
          {
            uid: 'it-p-7',
            tipo: 'trilha',
            refId: 't1-5',
            titulo: 'Sci-Fi Universe — Futuros Possíveis',
            descricao: 'Exploração espacial, inteligência artificial e viagens no tempo.',
            categoria: 'Ficção Científica',
            cargaHoraria: '12:00:00',
            autor: 'Studios Academy',
            preco: 0,
            imagem: '/images/prime/prime-scifi.jpg',
          },
        ],
      },
      {
        id: 'blk-prime-car3',
        tipo: 'carrossel',
        titulo: 'Continue Assistindo',
        mostrarTitulo: true,
        descricao: 'Retome sua maratona de onde parou em qualquer dispositivo.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: [
          {
            uid: 'it-p-8',
            tipo: 'treinamento',
            refId: 'a1-4',
            titulo: 'Reacher — Temporada 2, Episódio 5',
            descricao: 'Investigação profunda sem rodeios.',
            categoria: 'Ação',
            cargaHoraria: '00:52:00',
            autor: 'Prime Video',
            preco: 0,
            imagem: '/images/prime/prime-reacher.jpg',
          },
          {
            uid: 'it-p-9',
            tipo: 'treinamento',
            refId: 'a1-5',
            titulo: 'The Wheel of Time — Temporada 2, Episódio 3',
            descricao: 'A busca pelo Dragão Renascido.',
            categoria: 'Fantasia',
            cargaHoraria: '01:04:00',
            autor: 'Prime Video',
            preco: 0,
            imagem: '/images/prime/prime-wheeloftime.jpg',
          },
          {
            uid: 'it-p-10',
            tipo: 'treinamento',
            refId: 'a1-7',
            titulo: 'Invincible — Temporada 2, Episódio 4',
            descricao: 'Heróis, lealdade e escolhas difíceis.',
            categoria: 'Animação Adulta',
            cargaHoraria: '00:48:00',
            autor: 'Prime Video',
            preco: 0,
            imagem: '/images/prime/prime-invincible.jpg',
          },
        ],
      },
      {
        id: 'blk-prime-car4',
        tipo: 'carrossel',
        titulo: 'Documentários, Guias & Manuais do Assinante',
        mostrarTitulo: true,
        descricao: 'Consulte os recursos, catálogo de áudio e guia de compatibilidade de aparelhos.',
        mostrarDescricao: true,
        estilo: 'completo',
        itens: [
          {
            uid: 'it-p-11',
            tipo: 'documento',
            refId: 'doc-guia-4k',
            titulo: 'Guia de Calibração 4K HDR e Áudio Dolby Atmos',
            descricao: 'Como configurar sua Smart TV e soundbar para a experiência perfeita de cinema.',
            categoria: 'Suporte Técnico',
            autor: 'Engenharia Prime',
            preco: 0,
            imagem: '/images/prime/prime-doc-4k.jpg',
          },
          {
            uid: 'it-p-12',
            tipo: 'documento',
            refId: 'doc-catalogo-idiomas',
            titulo: 'Catálogo de Dublagens e Legendas Disponíveis',
            descricao: 'Mais de 30 idiomas com áudio descritivo e legendas para acessibilidade.',
            categoria: 'Acessibilidade',
            autor: 'Equipe Global',
            preco: 0,
            imagem: '/images/prime/prime-doc-idiomas.jpg',
          },
          {
            uid: 'it-p-13',
            tipo: 'documento',
            refId: 'doc-termos-prime',
            titulo: 'Termos de Uso e Política de Privacidade do Streaming',
            descricao: 'Condições de assinatura, reprodução simultânea e uso de dados.',
            categoria: 'Jurídico',
            autor: 'Compliance Digital',
            preco: 0,
            imagem: '/images/prime/prime-doc-termos.jpg',
          },
        ],
      },
      {
        id: 'blk-prime-txt',
        tipo: 'richtext',
        html: '<h2>Entretenimento Sem Limites em Qualquer Lugar</h2><p>Com o <strong>Prime Video</strong>, você tem acesso imediato a um dos maiores catálogos do mundo de entretenimento premium. De produções <em>Amazon MGM Studios</em> a sucessos de bilheteria e canais parceiros, assista quando e onde quiser:</p><ul><li><strong>Qualidade Máxima de Imagem e Som:</strong> Transmissão inteligente adaptada à sua conexão com suporte a 4K Ultra HD, HDR10+, Dolby Vision e Dolby Atmos;</li><li><strong>Multitelas Simultâneas:</strong> Curta em até 3 telas ao mesmo tempo na Smart TV, videogame, computador, celular ou tablet;</li><li><strong>Informações com o X-Ray:</strong> Exclusividade Prime para consultar elenco, trilha sonora e bastidores em tempo real com dados do IMDb;</li><li><strong>Controle Total:</strong> Crie perfis infantis dedicados com classificação indicativa por idade e PIN de segurança.</li></ul>',
        alinhamento: 'esquerda',
        largura: 'estreita',
        fundo: 'nenhum',
      },
      {
        id: 'blk-prime-pesq',
        tipo: 'pesquisa',
        titulo: 'O que você quer assistir hoje?',
        destaque: 'assistir hoje',
        texto: 'Pesquise por títulos, franquias, gêneros, atores ou diretores no catálogo.',
        placeholder: 'Buscar séries, filmes, gêneros, atores…',
        botao: 'Buscar',
        fundo: 'tema',
      },
      {
        id: 'blk-prime-cta',
        tipo: 'chamada',
        titulo: 'Comece a maratonar no Prime Video',
        texto: 'Experimente 30 dias grátis. Cancele online a qualquer momento com apenas um clique.',
        botao: 'Começar Teste Grátis de 30 Dias',
        link: '',
        cor: 'navy',
        alinhamento: 'centro',
      },
    ],
  };
}

// ── Vitrine Lector AI (Engenharia, MCPs & Design Systems) ─────────────
export function vitrineLectorAi(): Vitrine {
  return {
    id: 'vit-lector-ai',
    nome: 'Lector AI — Engenharia, MCPs & Design Systems',
    tipo: 'Vitrine',
    categoria: 'Tecnologia & IA',
    idiomas: ['Português', 'Inglês'],
    temaId: 'lector-noite',
    fonte: 'inter',
    cores: {
      fundo: '#0A0D14',
      fundoCartao: '#121722',
      bordaCartao: '#1F293D',
      fonte: '#FFFFFF',
      fonteSecundaria: '#94A3B8',
      fonteTitulos: '#F8FAFC',
    },
    destaque: '#6366F1',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/ai/capa-ai.jpg',
    atualizadoEm: '2026-11-24T17:25:00.000Z',
    blocos: [
      {
        id: 'blk-ai-hero',
        tipo: 'hero',
        selo: 'LECTOR AI LABS · AGENTIC WORKFLOWS',
        titulo: 'Engenharia com IA, Claude Code & MCPs',
        destaque: 'Claude Code & MCPs',
        texto: 'Capacitação prática em agentes autônomos, orquestração multiagente, integração com servidores MCP, skills especializadas e tokens de Design System.',
        botao: 'Explorar Skills & MCPs',
        link: '',
        botao2: 'Design System',
        imagem: '/images/ai/capa-ai.jpg',
        layout: 'lado',
        alinhamento: 'esquerda',
        altura: 'alta',
        escurecer: 20,
      },
      {
        id: 'blk-ai-num',
        tipo: 'numeros',
        estilo: 'linha',
        itens: [
          { id: 'nm-ai-1', valor: '10x', rotulo: 'velocidade de ciclo no terminal' },
          { id: 'nm-ai-2', valor: '15+', rotulo: 'servidores MCP integrados' },
          { id: 'nm-ai-3', valor: '100%', rotulo: 'conformidade com Design Tokens' },
          { id: 'nm-ai-4', valor: 'Zero', rotulo: 'regressão visual com Playwright' },
        ],
      },
      {
        id: 'blk-ai-rec1',
        tipo: 'recursos',
        titulo: 'Pilares de IA do Nosso Dia a Dia',
        mostrarTitulo: true,
        descricao: 'Ferramentas e metodologias que transformam nossa engenharia de software em um processo contínuo e inteligente.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-ai-1', icone: 'sparkles', titulo: 'Claude Code no Terminal', texto: 'Agente autônomo com acesso a ferramentas de shell, leitura semântica de repositório, refatorações seguras e execução de testes.' },
          { id: 'rc-ai-2', icone: 'target', titulo: 'Model Context Protocol (MCP)', texto: 'Padrão aberto que conecta o Claude a bancos de dados, browsers, repositórios e serviços sem fragmentação.' },
          { id: 'rc-ai-3', icone: 'award', titulo: 'Design System & Tokens', texto: 'Componentes reutilizáveis em React com tipagem estrita, tokens semânticos e contratos de interface consistentes.' },
        ],
      },
      {
        id: 'blk-ai-ban',
        tipo: 'banner',
        altura: 'media',
        autoplay: false,
        slides: [
          {
            id: 'sl-ai-1',
            imagem: '/images/ai/banner-ai.jpg',
            alt: 'Arquitetura Multiagente Lector AI — Da Ideia à Produção',
            titulo: 'Da Ideia à Produção em Ciclos Contínuos',
            texto: 'Orquestrador (Claude) · Programador (Antigravity) · Validador (Playwright) · Design Tokens.',
            link: '',
          },
        ],
      },
      {
        id: 'blk-ai-rec2',
        tipo: 'recursos',
        titulo: 'Práticas Modernas de Desenvolvimento',
        mostrarTitulo: true,
        descricao: 'Padrões adotados em nossos repositórios para entregas rápidas com máxima confiabilidade.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-ai-4', icone: 'shield', titulo: 'Skills Especializadas', texto: 'Instruções declarativas em SKILL.md que ensinam os agentes a executar fluxos avançados sem reinventar a roda.' },
          { id: 'rc-ai-5', icone: 'globe', titulo: 'Playwright & E2E Testing', texto: 'Automação sem cabeça com validação visual de layouts, captura de screenshots e garantia de conformidade de design.' },
          { id: 'rc-ai-6', icone: 'users', titulo: 'Arquitetura Multiagente', texto: 'Separação clara entre quem planeja, quem codifica e quem revisa, garantindo qualidade e reversibilidade.' },
        ],
      },
      {
        id: 'blk-ai-car1',
        tipo: 'carrossel',
        titulo: 'Treinamentos em Destaque',
        mostrarTitulo: true,
        descricao: 'Aprenda as ferramentas que aceleram o desenvolvimento da Lector todos os dias.',
        mostrarDescricao: true,
        estilo: 'completo',
        itens: [
          {
            uid: 'it-ai-1',
            tipo: 'treinamento',
            refId: 'a1-0',
            titulo: 'Claude Code no Terminal — Workflows Ágeis, Shell & Refatoração',
            descricao: 'Como usar agentes autônomos no CLI com controle de escopo e testes.',
            categoria: 'Agentes CLI',
            cargaHoraria: '06:00:00',
            autor: 'Lector AI Labs',
            preco: 0,
            imagem: '/images/ai/ai-claude-code.jpg',
          },
          {
            uid: 'it-ai-2',
            tipo: 'treinamento',
            refId: 'a1-1',
            titulo: 'Servidores MCP na Prática — Model Context Protocol & Ferramentas',
            descricao: 'Crie ferramentas customizadas e exponha bancos de dados e APIs via JSON-RPC.',
            categoria: 'Arquitetura',
            cargaHoraria: '08:00:00',
            autor: 'Lector AI Labs',
            preco: 0,
            imagem: '/images/ai/ai-mcp-servers.jpg',
          },
          {
            uid: 'it-ai-3',
            tipo: 'treinamento',
            refId: 'a1-2',
            titulo: 'Design Systems Escaláveis — Tokens, Figma, Tailwind & Componentes',
            descricao: 'Arquitetura de componentes React atômicos com tipagem estrita e tokens.',
            categoria: 'Frontend & UI',
            cargaHoraria: '10:00:00',
            autor: 'Design Ops Lector',
            preco: 0,
            imagem: '/images/ai/ai-design-systems.jpg',
          },
          {
            uid: 'it-ai-4',
            tipo: 'treinamento',
            refId: 'a1-3',
            titulo: 'Playwright & Visual E2E — Automação, Regressão Visual e Headless',
            descricao: 'Testes de fluxo completos em Chromium, WebKit e Firefox com snapshots.',
            categoria: 'Qualidade & QA',
            cargaHoraria: '05:30:00',
            autor: 'QA Platform',
            preco: 0,
            imagem: '/images/ai/ai-playwright.jpg',
          },
        ],
      },
      {
        id: 'blk-ai-car2',
        tipo: 'carrossel',
        titulo: 'Trilhas de Formação Técnica',
        mostrarTitulo: true,
        descricao: 'Jornadas completas para dominar engenharia orientada a agentes e design systems.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: [
          {
            uid: 'it-ai-5',
            tipo: 'trilha',
            refId: 't1-0',
            titulo: 'Trilha: Engenheiro Agentic & Multiagente',
            descricao: 'Orquestração avançada, separação de papéis e relatórios de implementação.',
            categoria: 'Trilha de Formação',
            cargaHoraria: '40:00:00',
            autor: 'Lector AI Labs',
            preco: 0,
            imagem: '/images/ai/ai-trilha-agentic.jpg',
          },
          {
            uid: 'it-ai-6',
            tipo: 'trilha',
            refId: 't1-1',
            titulo: 'Trilha: Arquiteto de Design System',
            descricao: 'Consistência visual, contratos de interface e acessibilidade WCAG.',
            categoria: 'Trilha de Formação',
            cargaHoraria: '32:00:00',
            autor: 'Design Ops Lector',
            preco: 0,
            imagem: '/images/ai/ai-trilha-ds.jpg',
          },
          {
            uid: 'it-ai-7',
            tipo: 'trilha',
            refId: 't1-5',
            titulo: 'Trilha: Dev Fullstack Potencializado por IA',
            descricao: 'Do protótipo ao deploy com Claude Code, Playwright e servidores MCP.',
            categoria: 'Trilha de Formação',
            cargaHoraria: '48:00:00',
            autor: 'Lector AI Labs',
            preco: 0,
            imagem: '/images/ai/ai-trilha-fullstack.jpg',
          },
        ],
      },
      {
        id: 'blk-ai-car3',
        tipo: 'carrossel',
        titulo: 'Continue Desenvolvendo',
        mostrarTitulo: true,
        descricao: 'Módulos práticos em andamento no seu ambiente de trabalho.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: [
          {
            uid: 'it-ai-8',
            tipo: 'treinamento',
            refId: 'a1-4',
            titulo: 'Hooks, Regras & AGENTS.md — Padronização de Contexto',
            descricao: 'Como estruturar regras de projeto que qualquer agente respeita.',
            categoria: 'Configuração',
            cargaHoraria: '02:00:00',
            autor: 'Lector AI Labs',
            preco: 0,
            imagem: '/images/ai/ai-cont-hooks.jpg',
          },
          {
            uid: 'it-ai-9',
            tipo: 'treinamento',
            refId: 'a1-5',
            titulo: 'MCP Postgres & Ferramentas DB — Consultas Seguras com IA',
            descricao: 'Análise de schemas, geração de consultas e migrations automatizadas.',
            categoria: 'Database & IA',
            cargaHoraria: '03:15:00',
            autor: 'Lector AI Labs',
            preco: 0,
            imagem: '/images/ai/ai-cont-postgres.jpg',
          },
          {
            uid: 'it-ai-10',
            tipo: 'treinamento',
            refId: 'a1-7',
            titulo: 'Dark Mode & Variantes de Tema — Tokens Semânticos',
            descricao: 'Implementando transições de tema com CSS variables e React context.',
            categoria: 'Design System',
            cargaHoraria: '02:45:00',
            autor: 'Design Ops Lector',
            preco: 0,
            imagem: '/images/ai/ai-cont-darkmode.jpg',
          },
        ],
      },
      {
        id: 'blk-ai-car4',
        tipo: 'carrossel',
        titulo: 'Documentação Técnica & Guidelines',
        mostrarTitulo: true,
        descricao: 'Manuais, especificações e contratos oficiais de engenharia.',
        mostrarDescricao: true,
        estilo: 'completo',
        itens: [
          {
            uid: 'it-ai-11',
            tipo: 'documento',
            refId: 'doc-ai-prompts',
            titulo: 'Guia de Regras para Agentes Autônomos',
            descricao: 'Diretrizes para escrita de prompts estruturados e instruções em Markdown.',
            categoria: 'Boas Práticas',
            autor: 'Lector AI Labs',
            preco: 0,
            imagem: '/images/ai/ai-doc-prompts.jpg',
          },
          {
            uid: 'it-ai-12',
            tipo: 'documento',
            refId: 'doc-ai-mcp',
            titulo: 'Especificação Oficial do Model Context Protocol (MCP)',
            descricao: 'Padrão aberto de transporte e ferramentas JSON-RPC 2.0.',
            categoria: 'Documentação',
            autor: 'Anthropic / MCP Spec',
            preco: 0,
            imagem: '/images/ai/ai-doc-mcp-spec.jpg',
          },
          {
            uid: 'it-ai-13',
            tipo: 'documento',
            refId: 'doc-ai-ds',
            titulo: 'Lector Design System Guidelines v2.0',
            descricao: 'Escalas tipográficas, sistema de espaçamento e guia de acessibilidade.',
            categoria: 'Manual de Marca',
            autor: 'Design Ops Lector',
            preco: 0,
            imagem: '/images/ai/ai-doc-ds-guide.jpg',
          },
          {
            uid: 'it-ai-14',
            tipo: 'documento',
            refId: 'doc-ai-pw',
            titulo: 'Manual de Automação e Testes Playwright',
            descricao: 'Guia passo a passo para testes headless, assertions e relatórios.',
            categoria: 'Testes Automatizados',
            autor: 'QA Platform',
            preco: 0,
            imagem: '/images/ai/ai-doc-playwright.jpg',
          },
        ],
      },
      {
        id: 'blk-ai-txt',
        tipo: 'richtext',
        html: '<h2>Engenharia de Software Acelerada por IA</h2><p>Na <strong>Lector</strong>, a inteligência artificial não substitui o rigor da engenharia — ela o potencializa. Ao combinar <strong>Claude Code</strong>, <strong>Model Context Protocol (MCP)</strong> e um <strong>Design System consistente</strong>, criamos um fluxo contínuo de inovação com zero atrito:</p><ul><li><strong>Agentes Especializados:</strong> Regras claras em <code>AGENTS.md</code> definem o escopo do Planejador, Programador e Revisor;</li><li><strong>Interoperabilidade MCP:</strong> Conexão padronizada de ferramentas locais, bancos de dados e navegadores;</li><li><strong>Design Tokens Reutilizáveis:</strong> Garantia de que cada botão, input e cartão respeite a identidade visual da Lector;</li><li><strong>Validação Visual Contínua:</strong> Testes automatizados com Playwright para prevenir qualquer regressão antes do deploy.</li></ul>',
        alinhamento: 'esquerda',
        largura: 'estreita',
        fundo: 'nenhum',
      },
      {
        id: 'blk-ai-pesq',
        tipo: 'pesquisa',
        titulo: 'O que você quer construir ou automatizar hoje?',
        destaque: 'construir ou automatizar',
        texto: 'Pesquise por ferramentas, servidores MCP, componentes de UI, prompts ou trilhas.',
        placeholder: 'Buscar Claude Code, MCP, Design Tokens, Playwright…',
        botao: 'Buscar',
        fundo: 'tema',
      },
      {
        id: 'blk-ai-cta',
        tipo: 'chamada',
        titulo: 'Pronto para transformar sua produtividade?',
        texto: 'Acesse o laboratório de IA da Lector e comece a construir softwares melhores em menos tempo.',
        botao: 'Acessar Laboratório de IA',
        link: '',
        cor: 'navy',
        alinhamento: 'centro',
      },
    ],
  };
}

// ── Vitrine Suporte Lector (Atendimento & Operações) ─────────────────
export function vitrineSuporteLector(): Vitrine {
  return {
    id: 'vit-suporte-lector',
    nome: 'Central do Suporte — Atendimento & Operações Lector',
    tipo: 'Vitrine',
    categoria: 'Operações & Suporte',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'inter',
    cores: {
      fundo: '#F8FAFC',
      fundoCartao: '#FFFFFF',
      bordaCartao: '#E2E8F0',
      fonte: '#0F172A',
      fonteSecundaria: '#475569',
      fonteTitulos: '#0F294E',
    },
    destaque: '#FF7A1A',
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/suporte/capa-suporte.jpg',
    atualizadoEm: '2026-11-24T17:35:00.000Z',
    blocos: [
      {
        id: 'blk-sup-hero',
        tipo: 'hero',
        selo: 'CENTRAL DE OPERAÇÕES · SUPORTE LECTOR',
        titulo: 'Excelência no Atendimento & Sucesso do Aluno',
        destaque: 'Sucesso do Aluno',
        texto: 'Guias operacionais passo a passo, procedimentos rápidos (POPs), scripts de atendimento, diagnósticos de SCORM e base de conhecimento unificada.',
        botao: 'Base de Conhecimento',
        link: '',
        botao2: 'Scripts & Macros',
        imagem: '/images/suporte/capa-suporte.jpg',
        layout: 'lado',
        alinhamento: 'esquerda',
        altura: 'alta',
        escurecer: 20,
      },
      {
        id: 'blk-sup-num',
        tipo: 'numeros',
        estilo: 'linha',
        itens: [
          { id: 'nm-sup-1', valor: '< 5 min', rotulo: 'tempo de 1ª resposta (FRT)' },
          { id: 'nm-sup-2', valor: '98.5%', rotulo: 'CSAT (satisfação do aluno)' },
          { id: 'nm-sup-3', valor: '92%', rotulo: 'resolução no 1º contato (FCR)' },
          { id: 'nm-sup-4', valor: '24/7', rotulo: 'monitoramento da plataforma' },
        ],
      },
      {
        id: 'blk-sup-rec1',
        tipo: 'recursos',
        titulo: 'Pilares do Atendimento Lector',
        mostrarTitulo: true,
        descricao: 'Princípios que orientam cada interação com alunos, instrutores e gestores de treinamento.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-sup-1', icone: 'heart', titulo: 'Empatia e Escuta Ativa', texto: 'Comunicação acolhedora e clara que entende a urgência do aluno e resolve a raiz da dúvida sem rodeios.' },
          { id: 'rc-sup-2', icone: 'target', titulo: 'Domínio Técnico e Autonomia', texto: 'Capacidade de diagnosticar falhas de login SSO, certificados, trilhas e pacotes SCORM com agilidade.' },
          { id: 'rc-sup-3', icone: 'award', titulo: 'Melhoria Contínua e Feedback', texto: 'Feedback em tempo real para os times de Engenharia e Produto para eliminar problemas recorrentes.' },
        ],
      },
      {
        id: 'blk-sup-ban',
        tipo: 'banner',
        altura: 'media',
        autoplay: false,
        slides: [
          {
            id: 'sl-sup-1',
            imagem: '/images/suporte/banner-suporte.jpg',
            alt: 'Resolução de Incidentes e Matriz de SLA — Suporte Lector Live',
            titulo: 'Procedimentos Ágeis para Momentos Críticos',
            texto: 'Fluxo claro de escalonamento: N1 (Atendimento) → N2 (Técnico) → Engenharia (DevOps).',
            link: '',
          },
        ],
      },
      {
        id: 'blk-sup-rec2',
        tipo: 'recursos',
        titulo: 'Ferramentas do Dia a Dia do Suporte',
        mostrarTitulo: true,
        descricao: 'O stack operacional utilizado pelos analistas da Lector.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-sup-4', icone: 'globe', titulo: 'Zendesk & Chat em Tempo Real', texto: 'Fila unificada de tickets, tags automáticas por categoria e respostas rápidas com macros oficiais.' },
          { id: 'rc-sup-5', icone: 'shield', titulo: 'Painel Admin Lector Live', texto: 'Gestão de matrículas, reset de senhas, reenvio de convites e liberação pontual de conteúdos.' },
          { id: 'rc-sup-6', icone: 'users', titulo: 'Status Page & Alertas DevOps', texto: 'Acompanhamento do status dos servidores, comunicação proativa de manutenções e escalonamento N3.' },
        ],
      },
      {
        id: 'blk-sup-car1',
        tipo: 'carrossel',
        titulo: 'Treinamentos Obrigatórios de Suporte',
        mostrarTitulo: true,
        descricao: 'Capacitações essenciais para analistas novatos e reciclagem contínua da equipe.',
        mostrarDescricao: true,
        estilo: 'completo',
        itens: [
          {
            uid: 'it-sup-1',
            tipo: 'treinamento',
            refId: 'a1-0',
            titulo: 'Onboarding do Analista de Suporte — Rotinas & SLAs',
            descricao: 'Tudo o que você precisa dominar na sua primeira semana de atendimento.',
            categoria: 'Onboarding',
            cargaHoraria: '06:00:00',
            autor: 'Coordenação de Suporte',
            preco: 0,
            imagem: '/images/suporte/sup-onboarding.jpg',
          },
          {
            uid: 'it-sup-2',
            tipo: 'treinamento',
            refId: 'a1-1',
            titulo: 'Diagnóstico Técnico & Pacotes SCORM — Resolução Ágil',
            descricao: 'Identificação de falhas de carregamento de vídeo, API SCORM e progresso.',
            categoria: 'Técnico',
            cargaHoraria: '08:00:00',
            autor: 'Engenharia Lector',
            preco: 0,
            imagem: '/images/suporte/sup-diagnostico-tecnico.jpg',
          },
          {
            uid: 'it-sup-3',
            tipo: 'treinamento',
            refId: 'a1-2',
            titulo: 'Comunicação Empática & Gestão de Conflitos no Chat',
            descricao: 'Técnicas de comunicação não-violenta e reversão de clientes insatisfeitos.',
            categoria: 'Humanização',
            cargaHoraria: '04:30:00',
            autor: 'Customer Experience',
            preco: 0,
            imagem: '/images/suporte/sup-comunicacao-empatia.jpg',
          },
          {
            uid: 'it-sup-4',
            tipo: 'treinamento',
            refId: 'a1-3',
            titulo: 'Segurança da Informação & LGPD no Atendimento ao Aluno',
            descricao: 'Regras de validação de identidade, sigilo e tratamento de dados pessoais.',
            categoria: 'Compliance',
            cargaHoraria: '04:00:00',
            autor: 'Compliance & Jurídico',
            preco: 0,
            imagem: '/images/suporte/sup-seguranca-lgpd.jpg',
          },
        ],
      },
      {
        id: 'blk-sup-car2',
        tipo: 'carrossel',
        titulo: 'Trilhas de Carreira & Especialização',
        mostrarTitulo: true,
        descricao: 'Desenvolva suas competências operacionais e técnicas para avançar de nível.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: [
          {
            uid: 'it-sup-5',
            tipo: 'trilha',
            refId: 't1-0',
            titulo: 'Trilha: Analista de Suporte N1 — Resolução no 1º Contato',
            descricao: 'Domínio do atendimento rápido, macros assertivas e satisfação máxima.',
            categoria: 'Trilha de Carreira',
            cargaHoraria: '24:00:00',
            autor: 'Lector Academy',
            preco: 0,
            imagem: '/images/suporte/sup-trilha-n1.jpg',
          },
          {
            uid: 'it-sup-6',
            tipo: 'trilha',
            refId: 't1-1',
            titulo: 'Trilha: Analista Técnico N2 — Diagnóstico Avançado & APIs',
            descricao: 'Integrações SSO/SAML, webhooks, logs de erro e relatórios técnicos.',
            categoria: 'Trilha de Carreira',
            cargaHoraria: '36:00:00',
            autor: 'Lector Academy',
            preco: 0,
            imagem: '/images/suporte/sup-trilha-n2.jpg',
          },
          {
            uid: 'it-sup-7',
            tipo: 'trilha',
            refId: 't1-5',
            titulo: 'Trilha: Customer Success & Retenção de Clientes',
            descricao: 'Monitoramento de engajamento, prevenção de churn e valor contínuo.',
            categoria: 'Trilha de Carreira',
            cargaHoraria: '30:00:00',
            autor: 'Lector Academy',
            preco: 0,
            imagem: '/images/suporte/sup-trilha-cs.jpg',
          },
        ],
      },
      {
        id: 'blk-sup-car3',
        tipo: 'carrossel',
        titulo: 'Procedimentos Operacionais Padrão (POPs)',
        mostrarTitulo: true,
        descricao: 'Passo a passo visual para as demandas mais frequentes dos alunos.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: [
          {
            uid: 'it-sup-8',
            tipo: 'treinamento',
            refId: 'a1-4',
            titulo: 'POP: Reset de Senha e Falhas de Login SSO/SAML',
            descricao: 'Como desbloquear usuários, resetar credenciais e conferir provedor de ID.',
            categoria: 'Procedimento',
            cargaHoraria: '01:30:00',
            autor: 'Suporte Lector',
            preco: 0,
            imagem: '/images/suporte/sup-pop-sso.jpg',
          },
          {
            uid: 'it-sup-9',
            tipo: 'treinamento',
            refId: 'a1-5',
            titulo: 'POP: Correção e Reemissão de Certificados Digitais',
            descricao: 'Ajuste de nome civil, carga horária e validação de autenticidade no QR code.',
            categoria: 'Procedimento',
            cargaHoraria: '01:45:00',
            autor: 'Suporte Lector',
            preco: 0,
            imagem: '/images/suporte/sup-pop-certificados.jpg',
          },
          {
            uid: 'it-sup-10',
            tipo: 'treinamento',
            refId: 'a1-7',
            titulo: 'POP: Vídeo Travado ou Progresso Não Salvo (Cache/Codec)',
            descricao: 'Instruções para o aluno limpar cache, liberar acelerador de hardware e testar rede.',
            categoria: 'Procedimento',
            cargaHoraria: '01:15:00',
            autor: 'Suporte Lector',
            preco: 0,
            imagem: '/images/suporte/sup-pop-video.jpg',
          },
        ],
      },
      {
        id: 'blk-sup-car4',
        tipo: 'carrossel',
        titulo: 'Manuais, Macros & Documentação',
        mostrarTitulo: true,
        descricao: 'Modelos de respostas, políticas oficiais e tabela de prioridades.',
        mostrarDescricao: true,
        estilo: 'completo',
        itens: [
          {
            uid: 'it-sup-11',
            tipo: 'documento',
            refId: 'doc-sup-macros',
            titulo: 'Guia de Macros & Respostas Padrão do Zendesk',
            descricao: 'Templates aprovados para chat e e-mail com linguagem humanizada.',
            categoria: 'Comunicação',
            autor: 'Coordenação de Atendimento',
            preco: 0,
            imagem: '/images/suporte/sup-doc-macros.jpg',
          },
          {
            uid: 'it-sup-12',
            tipo: 'documento',
            refId: 'doc-sup-bug',
            titulo: 'Manual de Bug Report para Engenharia e DevOps',
            descricao: 'Critérios mínimos: evidências em vídeo, logs do console e request ID.',
            categoria: 'Escalonamento',
            autor: 'QA Platform',
            preco: 0,
            imagem: '/images/suporte/sup-doc-bug-report.jpg',
          },
          {
            uid: 'it-sup-13',
            tipo: 'documento',
            refId: 'doc-sup-sla',
            titulo: 'Matriz de SLAs & Prioridades de Atendimento',
            descricao: 'Tempos máximos de resposta e resolução por criticidade (P1, P2, P3 e P4).',
            categoria: 'Qualidade',
            autor: 'Operações Lector',
            preco: 0,
            imagem: '/images/suporte/sup-doc-sla.jpg',
          },
          {
            uid: 'it-sup-14',
            tipo: 'documento',
            refId: 'doc-sup-priv',
            titulo: 'Diretrizes de Privacidade e Acesso a Dados do Aluno',
            descricao: 'Regras de compliance para consulta de dados cadastrais e logs de acesso.',
            categoria: 'Compliance',
            autor: 'DPO Lector',
            preco: 0,
            imagem: '/images/suporte/sup-doc-privacidade.jpg',
          },
        ],
      },
      {
        id: 'blk-sup-txt',
        tipo: 'richtext',
        html: '<h2>O Jeito Lector de Atender</h2><p>Na <strong>Lector</strong>, o time de suporte não é apenas uma central de chamados: é a voz e o coração da nossa relação com mais de centenas de milhares de alunos e clientes corporativos.</p><p>Cada chamado é uma oportunidade de demonstrar compromisso, rapidez e respeito:</p><ul><li><strong>Resolução no Primeiro Contato:</strong> Buscamos solucionar a demanda do aluno imediatamente, evitando idas e vindas;</li><li><strong>Comunicação Transparente:</strong> Sem jargões técnicos complexos quando falamos com alunos, e com máxima precisão quando escalamos para Engenharia;</li><li><strong>Documentação Viva:</strong> Se um problema aconteceu mais de duas vezes, nós criamos ou atualizamos um POP correspondente;</li><li><strong>Foco em Segurança:</strong> Jamais compartilhamos senhas ou dados sensíveis sem validação prévia de identidade.</li></ul>',
        alinhamento: 'esquerda',
        largura: 'estreita',
        fundo: 'nenhum',
      },
      {
        id: 'blk-sup-pesq',
        tipo: 'pesquisa',
        titulo: 'Qual procedimento ou chamado você precisa consultar?',
        destaque: 'procedimento ou chamado',
        texto: 'Pesquise por POPs, erros de login, certificados, macros do Zendesk ou contatos de escalonamento.',
        placeholder: 'Buscar certificado, reset de senha, SCORM, macro...',
        botao: 'Buscar',
        fundo: 'tema',
      },
      {
        id: 'blk-sup-cta',
        tipo: 'chamada',
        titulo: 'Dúvida técnica em um chamado crítico?',
        texto: 'Consulte a documentação completa ou acione um especialista N2 no canal de suporte interno.',
        botao: 'Acionar Especialista N2',
        link: '',
        cor: 'laranja',
        alinhamento: 'centro',
      },
    ],
  };
}

// ── Seeds (vitrines de exemplo) ──────────────────────────────────────
function seeds(): Vitrine[] {
  const comTema = (temaId: string) => ({ temaId, cores: { ...temaPorId(temaId).cores } });
  return [
    vitrineSuporteLector(),
    vitrineLectorAi(),
    vitrinePrimeVideo(),
    vitrineEsmp(),
    vitrineAmbiental(),
    // 25/11: vitrines institucionais (categoria no Explorar + inspiradas) e a Premium criada no editor.
    categoriaInstitucionais(),
    vitrineNubank(itensSeed),
    vitrineInter(itensSeed),
    vitrineBradesco(itensSeed),
    vitrineUnimed(itensSeed),
    vitrineBenner(itensSeed),
    vitrinePremium(itensSeed),
    // 25/11: Espectro — inteligência emocional, foco e evolução (primeiro nível do Explorar).
    vitrineEspectro(itensSeed),
    // 25/11: Lector Definitiva — showcase do editor com identidade Lector completa.
    vitrineLectorDefinitiva(itensSeed),
    // 25/11: The Substance — vitrine bio-futurista com DNA 3D neon e animações.
    vitrineSubstance(itensSeed),
    // 25/11: Inovação & Tecnologia — INOVATECH dark-orange com grade técnica e animações.
    vitrineInovacaoTech(itensSeed),
    // 26/11: IJC — Jornada de Suporte Familiar para TEA (1 trilha, 26 etapas, formulários interativos).
    vitrineIjcJornada(),
    // 25/11: três vitrines conceituais — RENDER/ (front-end), RESSOA (comunicação) e TOURBILLON (tempo).
    vitrineRender(itensSeed),
    vitrineRessoa(itensSeed),
    vitrineTourbillon(itensSeed),
    {
      id: 'vit-ptbr',
      nome: 'PT - BR',
      tipo: 'Vitrine',
      categoria: 'Geral',
      idiomas: ['Português'],
      ...comTema('lector-noite'),
      estiloPadrao: 'completo',
      permissoes: { publica: true, grupos: [], perfis: [] },
      atualizadoEm: '2026-11-21T14:20:00.000Z',
      blocos: [
        { id: 'blk-ptbr-1', tipo: 'pesquisa', titulo: 'Encontre seu conteúdo', destaque: 'conteúdo', texto: 'Mais de 30 treinamentos e trilhas para o seu desenvolvimento.', placeholder: 'O que você quer aprender hoje?', botao: 'Buscar' },
        {
          id: 'blk-ptbr-2',
          tipo: 'banner',
          altura: 'media',
          autoplay: true,
          slides: [
            { id: 'sl-ptbr-1', imagem: '/images/banner-nr1.webp', alt: 'A NR-1 exige gestão de riscos psicossociais; a Lector entrega o processo inteiro.' },
            { id: 'sl-ptbr-2', imagem: '/images/banner-plataforma-lector.jpg', alt: 'Conheça a plataforma Lector.' },
          ],
        },
        { id: 'blk-ptbr-3', tipo: 'carrossel', titulo: 'Treinamentos em destaque', mostrarTitulo: true, descricao: 'Os mais acessados pelos colaboradores neste mês.', mostrarDescricao: true, estilo: 'padrao', itens: itensSeed('it-ptbr-a', ['a1-0', 'a1-1', 'a1-2', 'a1-3', 'a1-4', 'a1-5', 'a1-7']) },
        { id: 'blk-ptbr-4', tipo: 'carrossel', titulo: 'Trilhas', mostrarTitulo: true, descricao: '', mostrarDescricao: false, estilo: 'avancado', itens: itensSeed('it-ptbr-b', ['t1-0', 't1-1', 't1-2', 't1-3', 't1-5', 't1-8']) },
      ],
    },
    {
      id: 'vit-onboarding',
      nome: 'Onboarding 2026',
      tipo: 'Vitrine',
      categoria: 'Onboarding',
      idiomas: ['Português', 'Inglês'],
      ...comTema('lector-claro'),
      estiloPadrao: 'avancado',
      permissoes: { publica: false, grupos: ['Colaboradores'], perfis: [] },
      atualizadoEm: '2026-11-18T09:05:00.000Z',
      blocos: [
        { id: 'blk-onb-1', tipo: 'banner', altura: 'baixa', autoplay: false, slides: [{ id: 'sl-onb-1', alt: '', titulo: 'Boas-vindas à Lector!', texto: 'Seu primeiro mês, organizado em uma vitrine só.' }] },
        { id: 'blk-onb-2', tipo: 'richtext', html: '<h3>Por onde começar</h3><p>Faça a <strong>trilha de onboarding</strong> na primeira semana. Depois, responda ao diagnóstico de perfil para receber recomendações.</p><ul><li>Semana 1: cultura e ferramentas</li><li>Semana 2: segurança e LGPD</li></ul>' },
        { id: 'blk-onb-3', tipo: 'carrossel', titulo: 'Primeira semana', mostrarTitulo: true, descricao: '', mostrarDescricao: false, estilo: 'padrao', itens: itensSeed('it-onb-a', ['tr-onboarding', 'tn-integracao', 'tn-lgpd', 'a1-6', 'tn-humanizado']) },
        { id: 'blk-onb-4', tipo: 'diagnosticos', titulo: 'Conheça seu perfil', mostrarTitulo: true, selecionados: ['dg-perfil', 'dg-comunicacao'] },
      ],
    },
    {
      id: 'vit-compliance',
      nome: 'Compliance e NR-1',
      tipo: 'Vitrine',
      categoria: 'Compliance e Segurança',
      idiomas: ['Português'],
      ...comTema('oceano'),
      estiloPadrao: 'simples-progresso',
      permissoes: { publica: true, grupos: [], perfis: [] },
      atualizadoEm: '2026-11-10T17:40:00.000Z',
      blocos: [
        { id: 'blk-cmp-1', tipo: 'banner', altura: 'media', autoplay: true, slides: [{ id: 'sl-cmp-1', imagem: '/images/banner-nr1.webp', alt: 'A NR-1 exige gestão de riscos psicossociais.' }] },
        { id: 'blk-cmp-2', tipo: 'diagnosticos-nr1', titulo: 'Diagnósticos NR-1', mostrarTitulo: true, selecionados: ['nr-psicossociais', 'nr-clima'] },
        { id: 'blk-cmp-3', tipo: 'carrossel', titulo: 'Treinamentos obrigatórios', mostrarTitulo: true, descricao: 'Conclua até 15/12 para manter a conformidade.', mostrarDescricao: true, estilo: 'padrao', itens: itensSeed('it-cmp-a', ['tn-nr1', 'tn-lgpd', 'tn-brigada', 'tn-socorros']) },
        { id: 'blk-cmp-4', tipo: 'carrossel', titulo: 'Trilhas de segurança', mostrarTitulo: true, descricao: '', mostrarDescricao: false, estilo: 'completo', itens: itensSeed('it-cmp-b', ['tr-nr1', 'tr-seguranca-info']) },
      ],
    },
    {
      id: 'vit-comercial',
      nome: 'Vitrine Comercial',
      tipo: 'Categoria',
      categoria: 'Comercial e Vendas',
      idiomas: ['Português', 'Espanhol'],
      ...comTema('laranja-energia'),
      estiloPadrao: 'completo',
      permissoes: { publica: false, grupos: ['Colaboradores', 'Parceiros'], perfis: [] },
      atualizadoEm: '2026-10-29T11:15:00.000Z',
      blocos: [
        { id: 'blk-com-1', tipo: 'pesquisa', titulo: 'Venda mais com método', destaque: 'método', texto: 'Treinamentos e trilhas do time comercial.', placeholder: 'Buscar por negociação, prospecção…', botao: 'Buscar' },
        { id: 'blk-com-2', tipo: 'carrossel', titulo: 'Para o time comercial', mostrarTitulo: true, descricao: '', mostrarDescricao: false, estilo: 'simples-preco', itens: itensSeed('it-com-a', ['tr-vendas', 'tn-negociacao', 'tn-oratoria', 'a1-4', 'tn-espanol']) },
      ],
    },
  ];
}

// ── Normalização (dados vindos do localStorage) ──────────────────────
const TIPOS_VALIDOS = new Set<string>(TIPOS_BLOCO);
const ESTILOS_VALIDOS = new Set<string>(ESTILOS_CARTAO.map((e) => e.id));
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
const arrStr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** Imagens de asset (hash muda a cada build): para conteúdos de conteudoData, usa sempre a URL atual. */
function hidratarItem(it: ItemCarrossel): ItemCarrossel {
  if (it.imagem) return it;
  const atual = it.tipo === 'treinamento' ? TREINO_POR_ID.get(it.refId)?.imagem : it.tipo === 'trilha' ? TRILHA_POR_ID.get(it.refId)?.imagem : undefined;
  return atual ? { ...it, imagem: atual } : it;
}

function normalizarBloco(raw: unknown): Bloco | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;
  const tipo = str(b.tipo);
  if (!TIPOS_VALIDOS.has(tipo)) return null;
  const base = { ...novoBloco(tipo as TipoBloco), ...(b as object), id: str(b.id) || novoId('blk') } as Bloco;
  if (base.tipo === 'carrossel') {
    base.itens = Array.isArray(base.itens) ? base.itens.filter((x) => x && typeof x === 'object' && typeof x.refId === 'string').map(hidratarItem) : [];
    if (base.estilo !== 'padrao' && !ESTILOS_VALIDOS.has(base.estilo)) base.estilo = 'padrao';
  }
  if (base.tipo === 'banner') {
    base.slides = (Array.isArray(base.slides) ? base.slides.filter((s) => s && typeof s === 'object') : []).map((s) => ({ ...s, ajuste: normalizarAjuste(s.ajuste) }));
  }
  if (isDiagnostico(base)) base.selecionados = arrStr(base.selecionados);
  if (base.tipo === 'richtext') base.html = str(base.html);
  if (base.tipo === 'html') {
    base.html = str(base.html);
    base.css = str(base.css);
    if (base.largura !== 'tela' && base.largura !== 'conteudo') base.largura = 'conteudo';
  }
  if (base.tipo === 'recursos') {
    base.itens = (Array.isArray(base.itens) ? base.itens : [])
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: str(x.id) || novoId('rc'), icone: str(x.icone, 'sparkles'), titulo: str(x.titulo), texto: str(x.texto) }));
    if (![2, 3, 4].includes(base.colunas)) base.colunas = 3;
  }
  if (base.tipo === 'numeros') {
    base.itens = (Array.isArray(base.itens) ? base.itens : [])
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: str(x.id) || novoId('nm'), valor: str(x.valor), rotulo: str(x.rotulo) }));
  }
  if (base.tipo === 'hero') {
    const e = Number(base.escurecer);
    base.escurecer = Number.isFinite(e) ? Math.max(0, Math.min(90, e)) : 45;
    base.ajusteImagem = normalizarAjuste(base.ajusteImagem);
  }
  return base;
}

function normalizarVitrine(raw: unknown): Vitrine | null {
  if (!raw || typeof raw !== 'object') return null;
  const v = raw as Record<string, unknown>;
  const id = str(v.id);
  if (!id) return null;
  const tema = temaPorId(str(v.temaId, TEMA_PADRAO));
  const cores = (v.cores && typeof v.cores === 'object' ? v.cores : {}) as Partial<CoresVitrine>;
  const perm = (v.permissoes && typeof v.permissoes === 'object' ? v.permissoes : {}) as Partial<PermissoesVitrine>;
  return {
    id,
    nome: str(v.nome),
    tipo: v.tipo === 'Categoria' ? 'Categoria' : 'Vitrine',
    categoria: str(v.categoria, 'Geral'),
    idiomas: arrStr(v.idiomas),
    temaId: tema.id,
    fonte: str(v.fonte, 'inter'),
    // O fundo aceita também o degradê do seletor de cores (só esse formato, nada de CSS livre).
    cores: Object.fromEntries(CAMPOS_COR.map(({ chave }) => [chave, /^#[0-9a-f]{6}$/i.test(str(cores[chave])) || (chave === 'fundo' && DEGRADE_FUNDO.test(str(cores[chave]))) ? str(cores[chave]) : tema.cores[chave]])) as unknown as CoresVitrine,
    estiloPadrao: ESTILOS_VALIDOS.has(str(v.estiloPadrao)) ? (v.estiloPadrao as EstiloCartaoId) : 'completo',
    capa: typeof v.capa === 'string' && v.capa ? v.capa : undefined,
    destaque: /^#[0-9a-f]{6}$/i.test(str(v.destaque)) ? str(v.destaque) : undefined,
    navbar: normalizarNavbar(v.navbar),
    permissoes: { publica: perm.publica !== false, grupos: arrStr(perm.grupos), perfis: arrStr(perm.perfis) },
    blocos: Array.isArray(v.blocos) ? v.blocos.map(normalizarBloco).filter((b): b is Bloco => !!b) : [],
    paiId: str(v.paiId) || undefined,
    atualizadoEm: str(v.atualizadoEm) || agoraIso(),
  };
}

/** Barra superior da vitrine: só cores hex e um caminho de logo (o resto é descartado). */
function normalizarNavbar(raw: unknown): Vitrine['navbar'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const hex = (x: unknown) => (typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x) ? x : undefined);
  const nb = { fundo: hex(o.fundo), texto: hex(o.texto), destaque: hex(o.destaque), logo: typeof o.logo === 'string' && o.logo ? o.logo : undefined };
  return nb.fundo || nb.texto || nb.destaque || nb.logo ? nb : undefined;
}

// ── Store (localStorage + fallback em memória) ───────────────────────
export const STORAGE_KEY = 'lector_vitrines_v1';

let lista: Vitrine[] | null = null;
let ligado = false;
const ouvintes = new Set<() => void>();

function carregar(): Vitrine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        let salvos = parsed.map(normalizarVitrine).filter((v): v is Vitrine => !!v);
        const seedMap = new Map(seeds().map((s) => [s.id, s]));
        let alterou = false;
        salvos = salvos.map((v) => {
          const seed = seedMap.get(v.id);
          if (seed) {
            if (v.id === 'vit-prime-video') {
              const temCapasPrime = v.blocos.some(
                (b) => b.tipo === 'carrossel' && b.itens.some((it) => it.imagem?.includes('/images/prime/'))
              );
              if (!temCapasPrime) {
                alterou = true;
                return seed;
              }
            }
            if (seed.atualizadoEm && (!v.atualizadoEm || seed.atualizadoEm > v.atualizadoEm)) {
              alterou = true;
              return seed;
            }
          }
          return v;
        });
        const idsSalvos = new Set(salvos.map((v) => v.id));
        const faltantes = seeds().filter((s) => !idsSalvos.has(s.id));
        const combinada = faltantes.length > 0 ? [...faltantes, ...salvos] : salvos;
        if (alterou || faltantes.length > 0) {
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(combinada));
          } catch {
            /* ignore */
          }
        }
        return combinada;
      }
    }
  } catch {
    /* armazenamento indisponível ou corrompido: usa os exemplos */
  }
  return seeds();
}

function avisar() {
  ouvintes.forEach((l) => l());
}

function ligar() {
  if (ligado || typeof window === 'undefined') return;
  ligado = true;
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      lista = carregar();
      avisar();
    }
  });
}

function atual(): Vitrine[] {
  if (!lista) lista = carregar();
  return lista;
}

/** Grava a lista; devolve false quando o navegador recusou (fica só em memória nesta sessão). */
function gravar(nova: Vitrine[]): boolean {
  lista = nova;
  let ok = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nova));
  } catch {
    ok = false;
  }
  avisar();
  return ok;
}

function subscribe(l: () => void) {
  ligar();
  ouvintes.add(l);
  return () => {
    ouvintes.delete(l);
  };
}

/** Lista de vitrines (reativa). */
export function useVitrines(): Vitrine[] {
  return useSyncExternalStore(subscribe, atual, atual) as Vitrine[];
}

export interface ResultadoGravacao {
  /** false: o navegador recusou (espaço cheio, modo privado); os dados ficam só nesta sessão. */
  persistido: boolean;
}

export const vitrineStore = {
  listar: (): Vitrine[] => atual(),
  obter: (id: string): Vitrine | undefined => atual().find((v) => v.id === id),
  salvar(v: Vitrine): ResultadoGravacao & { vitrine: Vitrine } {
    const salva: Vitrine = { ...v, nome: v.nome.trim(), atualizadoEm: agoraIso() };
    const l = atual();
    const i = l.findIndex((x) => x.id === v.id);
    const nova = i >= 0 ? l.map((x, j) => (j === i ? salva : x)) : [salva, ...l];
    return { persistido: gravar(nova), vitrine: salva };
  },
  excluir(id: string): ResultadoGravacao {
    // Os ramos da vitrine excluída sobem um nível (ficam com o pai dela).
    const l = atual();
    const pai = l.find((v) => v.id === id)?.paiId;
    return { persistido: gravar(l.filter((v) => v.id !== id).map((v) => (v.paiId === id ? { ...v, paiId: pai } : v))) };
  },
  /** Cria uma vitrine vazia (que funciona como categoria) dentro de `paiId` no menu Explorar. */
  criarRamo(nome: string, paiId?: string): ResultadoGravacao & { vitrine: Vitrine } {
    const v = novaVitrine({ nome: nome.trim(), tipo: 'Categoria', paiId, atualizadoEm: agoraIso() });
    return { persistido: gravar([...atual(), v]), vitrine: v };
  },
  duplicar(id: string): (ResultadoGravacao & { vitrine: Vitrine }) | null {
    const l = atual();
    const i = l.findIndex((v) => v.id === id);
    if (i < 0) return null;
    const orig = l[i];
    const copia: Vitrine = {
      ...(JSON.parse(JSON.stringify(orig)) as Vitrine),
      id: novoId('vit'),
      nome: `Cópia de ${orig.nome || 'Vitrine sem título'}`,
      atualizadoEm: agoraIso(),
    };
    copia.blocos = copia.blocos.map(duplicarBloco);
    const nova = [...l.slice(0, i + 1), copia, ...l.slice(i + 1)];
    return { persistido: gravar(nova), vitrine: copia };
  },
  /** Sobe (-1) ou desce (+1) na ordem da listagem. */
  mover(id: string, dir: -1 | 1): ResultadoGravacao {
    const l = atual().slice();
    const i = l.findIndex((v) => v.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= l.length) return { persistido: true };
    [l[i], l[j]] = [l[j], l[i]];
    return { persistido: gravar(l) };
  },
};

// ── Árvore do menu Explorar ──────────────────────────────────────────
/** Ramos diretos de `paiId` (undefined = raiz). Pai inexistente conta como raiz. */
export function filhosDe(lista: Vitrine[], paiId?: string): Vitrine[] {
  const ids = new Set(lista.map((v) => v.id));
  return lista.filter((v) => (v.paiId && ids.has(v.paiId) ? v.paiId : undefined) === paiId);
}
/** No menu, uma vitrine vazia (sem blocos) ou com ramos se comporta como categoria: abre o próximo nível. */
export const ehCategoria = (v: Vitrine, lista: Vitrine[]) => v.blocos.length === 0 || lista.some((x) => x.paiId === v.id);

// ── Utilitários de exibição ──────────────────────────────────────────
export const contarConteudos = (v: Vitrine) =>
  v.blocos.reduce((n, b) => n + (b.tipo === 'carrossel' ? b.itens.length : 0), 0);

/** Títulos únicos dos itens de um tipo em todos os carrosséis (colunas TREINAMENTOS / TRILHAS da lista). */
export function titulosDoTipo(v: Vitrine, tipo: 'treinamento' | 'trilha'): string[] {
  const vistos = new Set<string>();
  const out: string[] = [];
  v.blocos.forEach((b) => {
    if (b.tipo !== 'carrossel') return;
    b.itens.forEach((it) => {
      if (it.tipo !== tipo || vistos.has(it.refId)) return;
      vistos.add(it.refId);
      out.push(it.titulo);
    });
  });
  return out;
}

const rtf = typeof Intl !== 'undefined' ? new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' }) : null;

/** "Editada agora", "Editada há 5 minutos", "Editada ontem", "Editada em 12/09/2026". */
export function editadaHa(iso: string, agora = Date.now()): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return 'Sem data de edição';
  const seg = Math.round((agora - t) / 1000);
  if (seg < 45) return 'Editada agora mesmo';
  if (!rtf) return `Editada em ${new Date(t).toLocaleDateString('pt-BR')}`;
  const min = Math.round(seg / 60);
  if (min < 60) return `Editada ${rtf.format(-min, 'minute')}`;
  const h = Math.round(min / 60);
  if (h < 24) return `Editada ${rtf.format(-h, 'hour')}`;
  const d = Math.round(h / 24);
  if (d < 30) return `Editada ${rtf.format(-d, 'day')}`;
  return `Editada em ${new Date(t).toLocaleDateString('pt-BR')}`;
}

/** "hh:mm:ss" → "32h00m" (vazio quando ausente). */
export function cargaCurta(carga?: string): string {
  const m = /^(\d+):(\d{2})/.exec(carga ?? '');
  if (!m) return '';
  return `${Number(m[1])}h${m[2]}m`;
}

/** Valores de exemplo (estáveis por conteúdo) para as barras de progresso/aproveitamento da prévia. */
export function progressoExemplo(refId: string): { progresso: number; aproveitamento: number } {
  let h = 0;
  for (let i = 0; i < refId.length; i += 1) h = (h * 31 + refId.charCodeAt(i)) >>> 0;
  const progresso = 20 + (h % 8) * 10;
  return { progresso, aproveitamento: Math.max(10, progresso - 20 - ((h >> 3) % 3) * 10) };
}

/** Move o elemento de `de` para a posição de inserção `para` (0..n, índices da lista original). */
export function moverNaLista<T>(arr: T[], de: number, para: number): T[] {
  if (de < 0 || de >= arr.length) return arr;
  const alvo = para > de ? para - 1 : para;
  if (alvo === de) return arr;
  const out = arr.slice();
  const [x] = out.splice(de, 1);
  out.splice(Math.max(0, Math.min(out.length, alvo)), 0, x);
  return out;
}
