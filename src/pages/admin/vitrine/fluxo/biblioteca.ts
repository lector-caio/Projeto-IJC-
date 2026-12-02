import { useSyncExternalStore } from 'react';
import {
  TREINAMENTOS,
  TREINAMENTO_CATEGORIAS,
  TRILHAS,
  TRILHA_CATEGORIAS,
  encontrarCategoria,
  type TipoTreinamento,
} from '../../conteudoData';
import { novoId, type ItemCarrossel } from '../contrato';

/**
 * Biblioteca de conteúdos do painel de criação (protótipo, sem backend).
 * - Treinamentos e trilhas de exemplo vêm de conteudoData.ts (só leitura).
 * - Vídeos-link, gravações, pastas/documentos, avaliações, questões e SCORMs têm seeds locais.
 * - Tudo o que é criado no painel entra aqui (aparece nas próximas seleções) e é gravado em
 *   localStorage (`lector_vitrine_biblioteca_v1`). Só os itens criados são gravados; os seeds ficam no código.
 * - Leitura via useSyncExternalStore (snapshot imutável, trocado a cada mudança).
 */

// ── Tipos ────────────────────────────────────────────────────────────
export type Idioma = 'Português' | 'Inglês' | 'Espanhol';
export const IDIOMAS: Idioma[] = ['Português', 'Inglês', 'Espanhol'];

/** Período com início e fim (datas AAAA-MM-DD; vazio = sem limite). */
export interface Periodo {
  inicio: string;
  fim: string;
}

export interface Turma {
  /** Identifica a turma na lista do treinamento. */
  id?: string;
  nome: string;
  /** Vazio = vagas ilimitadas. */
  vagas: string;
  gratuita: boolean;
  preco: string;
  aprovacaoGestor: boolean;
  /** Não mostrar "Gratuito" nas miniaturas (cartões) da vitrine. */
  esconderGratuito?: boolean;
  realizacao?: Periodo;
  inscricao?: Periodo;
  cancelamento?: Periodo;
  acesso?: Periodo;
  /** Quem pode se inscrever na turma (grupos e perfis, como nas vitrines). */
  permissao?: Permissao;
}

export interface Permissao {
  publica: boolean;
  grupos: string[];
  /** Perfis com acesso (ADMIN, CONFIG…), além dos grupos. */
  perfis?: string[];
}

export const PERFIS_PERMISSAO = ['ADMIN', 'CONFIG', 'SUPPORT'];

export const GRUPOS_PERMISSAO = ['Colaboradores', 'Gestores', 'Parceiros', 'Clientes'];

export type TipoConteudoTreinamento = 'documento' | 'avaliacao' | 'gravacao' | 'video' | 'scorm' | 'certificado';

/** Linha da aba Conteúdos de um treinamento. */
export interface ConteudoTreinamento {
  uid: string;
  tipo: TipoConteudoTreinamento;
  refId: string;
  nome: string;
  peso: number;
  cargaMin: number;
  naoConsiderarProgresso: boolean;
  /** Só documento. */
  exigirAceite: boolean;
  obrigatorio: boolean;
  /** 0–100: progresso mínimo para liberar o próximo conteúdo. */
  progressoMinimo: number;
  obrigatorioCertificado: boolean;
  oculto: boolean;
}

export interface BibTreinamento {
  id: string;
  titulo: string;
  descricao: string;
  categoriaId: string;
  /** hh:mm:ss */
  cargaHoraria: string;
  imagem?: string;
  tipo: TipoTreinamento;
  idioma: Idioma;
  /** Em reais; 0 = gratuito. */
  preco: number;
  criadoEm: string;
  /** Criado pelo painel (não é seed). */
  criado?: boolean;
  conteudos?: ConteudoTreinamento[];
  turma?: Turma;
  permissao?: Permissao;
  /** Configurações da aba Geral (aprovação, matrículas, gamificação, e-mails, observações…). */
  config?: ConfigTreinamento;
  /** Todas as turmas do treinamento (a primeira também fica em `turma`, para o preço e o cartão da vitrine). */
  turmas?: Turma[];
  /** Material complementar: bibliotecas (pastas) de arquivos para o aluno acessar ou enviar. */
  materiais?: BibliotecaMaterial[];
}

/** Uma biblioteca (pasta) do material complementar do treinamento. */
export interface BibliotecaMaterial {
  id: string;
  nome: string;
  arquivos: ArquivoInfo[];
  /** Os alunos podem enviar arquivos para esta biblioteca. */
  alunosEnviam: boolean;
  /** Arquivos enviados por alunos só aparecem depois de aprovados. */
  aprovarEnvios: boolean;
}

/** Configurações do treinamento (aba Geral do Novo treinamento). */
export interface ConfigTreinamento {
  resumo: string;
  funcoes: string[];
  cargaAuto: boolean;
  /** Percentuais, 0–100. */
  aproveitamentoMin: number;
  progressoObrigatorios: number;
  progressoMedio: number;
  limitarTentativas: boolean;
  pontuacaoPersonalizada: boolean;
  pontosConcluir: number;
  pontosAprovar: number;
  emailListaEspera: boolean;
  emailExpiracao: boolean;
  emailInscritos: boolean;
  /** Quem recebe a listagem de inscritos. */
  usuarioEmail: string;
  acessibilidade: boolean;
  ocultarDesempenhoSemPeso: boolean;
  ocultarAnteriorProximo: boolean;
  termosAceite: boolean;
  /** Texto do termo que o aluno aceita (com termosAceite ligado). */
  termosTexto: string;
  observacoes: string;
  observacoesEmail: string;
}

export const CONFIG_TREINAMENTO_PADRAO: ConfigTreinamento = {
  resumo: '',
  funcoes: [],
  cargaAuto: false,
  aproveitamentoMin: 70,
  progressoObrigatorios: 100,
  progressoMedio: 0,
  limitarTentativas: false,
  pontuacaoPersonalizada: false,
  pontosConcluir: 0,
  pontosAprovar: 0,
  emailListaEspera: false,
  emailExpiracao: false,
  emailInscritos: false,
  usuarioEmail: '',
  acessibilidade: false,
  ocultarDesempenhoSemPeso: false,
  ocultarAnteriorProximo: false,
  termosAceite: false,
  termosTexto: '',
  observacoes: '',
  observacoesEmail: '',
};

export type TipoItemEtapa = 'treinamento' | 'avaliacao' | 'documento' | 'scorm';

/** Linha de uma etapa de trilha. */
export interface ItemEtapa {
  uid: string;
  tipo: TipoItemEtapa;
  refId: string;
  nome: string;
  /** 0 = ilimitadas. */
  tentativas: number;
  cargaMin: number;
  ativo: boolean;
  obrigatorio: boolean;
  peso: number;
}

export interface Etapa {
  id: string;
  nome: string;
  itens: ItemEtapa[];
}

export interface Certificado {
  emitir: boolean;
  modelo: string;
  /** 0–100 (%). */
  notaMinima: number;
}

/** Certificados já criados na Lector (exemplos do protótipo; no portal vêm do cadastro de certificados). */
export interface CertificadoLector {
  id: string;
  nome: string;
  descricao: string;
  orientacao: 'Paisagem' | 'Retrato';
  criadoEm: string;
}

export const CERTIFICADOS_LECTOR: CertificadoLector[] = [
  { id: 'cl-padrao', nome: 'Certificado padrão Lector', descricao: 'Nome do aluno, curso e data de conclusão.', orientacao: 'Paisagem', criadoEm: '2025-02-10' },
  { id: 'cl-carga', nome: 'Certificado com carga horária', descricao: 'Inclui a carga horária e o aproveitamento.', orientacao: 'Paisagem', criadoEm: '2025-03-22' },
  { id: 'cl-bilingue', nome: 'Certificado bilíngue (PT/EN)', descricao: 'Textos em português e inglês.', orientacao: 'Paisagem', criadoEm: '2025-05-08' },
  { id: 'cl-nr', nome: 'Certificado NR — Segurança do Trabalho', descricao: 'Com norma, conteúdo programático e responsável técnico.', orientacao: 'Retrato', criadoEm: '2025-07-15' },
  { id: 'cl-lideranca', nome: 'Certificado de Liderança', descricao: 'Para programas de formação de gestores.', orientacao: 'Paisagem', criadoEm: '2025-09-03' },
  { id: 'cl-uc', nome: 'Certificado Universidade Corporativa', descricao: 'Com assinatura da diretoria e selo da empresa.', orientacao: 'Paisagem', criadoEm: '2026-01-20' },
];

export const MODELOS_CERTIFICADO = CERTIFICADOS_LECTOR.map((c) => c.nome);

export interface BibTrilha {
  id: string;
  titulo: string;
  descricao: string;
  categoriaId: string;
  /** hh:mm:ss */
  cargaHoraria: string;
  imagem?: string;
  criadoEm: string;
  criado?: boolean;
  etapas?: Etapa[];
  turma?: Turma;
  /** Todas as turmas da trilha (a primeira também fica em `turma`, para o cartão da vitrine). */
  turmas?: Turma[];
  certificado?: Certificado;
  permissao?: Permissao;
  /** Configurações da aba Geral (funções, aprovação, gamificação, matrículas, termos). */
  config?: ConfigTrilha;
}

/** Configurações da trilha (aba Geral da Nova trilha). */
export interface ConfigTrilha {
  funcoes: string[];
  /** Percentual, 0–100. */
  aproveitamentoMin: number;
  impedirConclusao: boolean;
  pontuacaoPersonalizada: boolean;
  pontosConcluir: number;
  pontosAprovar: number;
  limitarTentativas: boolean;
  emailListaEspera: boolean;
  termosAceite: boolean;
  termosTexto: string;
}

export const CONFIG_TRILHA_PADRAO: ConfigTrilha = {
  funcoes: [],
  aproveitamentoMin: 50,
  impedirConclusao: false,
  pontuacaoPersonalizada: false,
  pontosConcluir: 10,
  pontosAprovar: 10,
  limitarTentativas: false,
  emailListaEspera: false,
  termosAceite: false,
  termosTexto: '',
};

export type Provedor = 'YouTube' | 'Vimeo' | 'Link externo';

export interface BibVideo {
  id: string;
  titulo: string;
  url: string;
  provedor: Provedor;
  descricao: string;
  imagem?: string;
  duracaoMin?: number;
  criadoEm: string;
  criado?: boolean;
}

export interface ArquivoInfo {
  nome: string;
  /** Bytes. */
  tamanho: number;
  /** MIME informado pelo navegador (pode vir vazio). */
  tipo: string;
}

export interface BibGravacao {
  id: string;
  titulo: string;
  descricao: string;
  arquivo?: ArquivoInfo;
  duracaoMin?: number;
  criadoEm: string;
  criado?: boolean;
}

export interface BibPasta {
  id: string;
  nome: string;
  /** null = Pasta Raiz. */
  paiId: string | null;
  criado?: boolean;
}

export type FormatoDoc = 'PDF' | 'DOCX' | 'XLSX' | 'PPTX' | 'SCORM' | 'IMSCC' | 'Imagem' | 'Vídeo' | 'Arquivo';

export interface BibDocumento {
  id: string;
  nome: string;
  pastaId: string | null;
  formato: FormatoDoc;
  /** Bytes. */
  tamanho: number;
  exigirAceite?: boolean;
  criadoEm: string;
  criado?: boolean;
}

export type ModoAvaliacao = 'avaliacao' | 'pesquisa';

export interface BibAvaliacao {
  id: string;
  titulo: string;
  modo: ModoAvaliacao;
  /** 0–100 (%), só avaliação. */
  notaMinima: number;
  /** 0 = ilimitadas. */
  tentativas: number;
  /** 0 = sem limite. */
  tempoLimiteMin: number;
  embaralhar: boolean;
  /** Ids de BibQuestao, na ordem. */
  questoes: string[];
  criadoEm: string;
  criado?: boolean;
}

export type TipoQuestao = 'multipla' | 'multiplas' | 'vf' | 'dissertativa';
export const TIPOS_QUESTAO: { id: TipoQuestao; rotulo: string }[] = [
  { id: 'multipla', rotulo: 'Múltipla escolha' },
  { id: 'multiplas', rotulo: 'Múltiplas respostas' },
  { id: 'vf', rotulo: 'Verdadeiro ou falso' },
  { id: 'dissertativa', rotulo: 'Dissertativa' },
];
export const rotuloTipoQuestao = (t: TipoQuestao) => TIPOS_QUESTAO.find((x) => x.id === t)?.rotulo ?? t;

export type TipoAvaliacaoQuestao = 'Todos' | 'Avaliação' | 'Pesquisa';
export const TIPOS_AVALIACAO_QUESTAO: TipoAvaliacaoQuestao[] = ['Todos', 'Avaliação', 'Pesquisa'];

export type Dificuldade = 'Fácil' | 'Médio' | 'Difícil';
export const DIFICULDADES: Dificuldade[] = ['Fácil', 'Médio', 'Difícil'];

export interface Alternativa {
  id: string;
  texto: string;
  correta: boolean;
}

export interface BibQuestao {
  id: string;
  nome: string;
  /** HTML sanitizado. */
  enunciado: string;
  tipo: TipoQuestao;
  tipoAvaliacao: TipoAvaliacaoQuestao;
  tags: string[];
  dificuldade: Dificuldade;
  alternativas: Alternativa[];
  sortear: boolean;
  parcial: boolean;
  criadoEm: string;
  criado?: boolean;
}

export type VersaoScorm = 'SCORM 1.2' | 'SCORM 2004' | 'IMSCC';
export const VERSOES_SCORM: VersaoScorm[] = ['SCORM 1.2', 'SCORM 2004', 'IMSCC'];

export interface BibScorm {
  id: string;
  nome: string;
  versao: VersaoScorm;
  arquivo?: ArquivoInfo;
  criadoEm: string;
  criado?: boolean;
}

export interface AtalhoMinhaArea {
  id: string;
  titulo: string;
  descricao: string;
}

export interface Biblioteca {
  treinamentos: BibTreinamento[];
  trilhas: BibTrilha[];
  videos: BibVideo[];
  gravacoes: BibGravacao[];
  pastas: BibPasta[];
  documentos: BibDocumento[];
  avaliacoes: BibAvaliacao[];
  questoes: BibQuestao[];
  scorms: BibScorm[];
  /** false quando o navegador recusou gravar (cota cheia, modo privado): os itens ficam só nesta sessão. */
  persistenciaOk: boolean;
}

// ── Utilitários ──────────────────────────────────────────────────────
const pad2 = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

/** 'hh:mm:ss' → minutos. */
export function minutosDe(hhmmss?: string): number {
  if (!hhmmss) return 0;
  const [h, m] = hhmmss.split(':').map((x) => Number(x) || 0);
  return h * 60 + m;
}

/** minutos → 'hh:mm:00'. */
export const hhmmss = (min: number) => `${pad2(min / 60)}:${pad2(min % 60)}:00`;

/** minutos → '4h30m', '45m' ou '—'. */
export function rotuloCarga(min: number): string {
  if (!min || min <= 0) return '—';
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (!h) return `${m}m`;
  return `${h}h${pad2(m)}m`;
}

export function formatarBytes(n: number): string {
  if (!n || n < 1024) return `${n || 0} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toLocaleString('pt-BR', { maximumFractionDigits: mb < 10 ? 1 : 0 })} MB`;
}

export const hoje = () => new Date().toISOString().slice(0, 10);

/** URL http(s) válida? */
export function urlValida(v: string): boolean {
  try {
    const u = new URL(v.trim());
    return (u.protocol === 'http:' || u.protocol === 'https:') && !!u.hostname && u.hostname.includes('.');
  } catch {
    return false;
  }
}

/** Reconhece YouTube/Vimeo pelo endereço. */
export function detectarProvedor(v: string): Provedor | null {
  if (!urlValida(v)) return null;
  const host = new URL(v.trim()).hostname.replace(/^www\.|^m\./, '');
  if (host === 'youtube.com' || host === 'youtu.be' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com') return 'YouTube';
  if (host === 'vimeo.com' || host.endsWith('.vimeo.com')) return 'Vimeo';
  return 'Link externo';
}

/** Formato do documento pela extensão/MIME. */
export function formatoDoArquivo(nome: string, mime = ''): FormatoDoc {
  const ext = nome.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf') return 'PDF';
  if (['doc', 'docx', 'odt', 'rtf', 'txt'].includes(ext)) return 'DOCX';
  if (['xls', 'xlsx', 'ods', 'csv'].includes(ext)) return 'XLSX';
  if (['ppt', 'pptx', 'odp'].includes(ext)) return 'PPTX';
  if (ext === 'imscc') return 'IMSCC';
  if (ext === 'zip') return 'SCORM';
  if (mime.startsWith('image/')) return 'Imagem';
  if (mime.startsWith('video/')) return 'Vídeo';
  return 'Arquivo';
}

/** Nome do arquivo sem a extensão, para sugerir o nome do conteúdo. */
export const nomeSemExtensao = (nome: string) => nome.replace(/\.[^./\\]+$/, '').replace(/[_-]+/g, ' ').trim();

export const nomeCategoriaTreinamento = (id: string) => encontrarCategoria(TREINAMENTO_CATEGORIAS, id)?.nome ?? '';
export const nomeCategoriaTrilha = (id: string) => encontrarCategoria(TRILHA_CATEGORIAS, id)?.nome ?? '';

/** Caminho da raiz até a pasta (sem a Pasta Raiz). */
export function caminhoPasta(pastas: BibPasta[], id: string | null): BibPasta[] {
  const out: BibPasta[] = [];
  const vistos = new Set<string>();
  let atual = id ? pastas.find((p) => p.id === id) : undefined;
  while (atual && !vistos.has(atual.id)) {
    vistos.add(atual.id);
    out.unshift(atual);
    atual = atual.paiId ? pastas.find((p) => p.id === atual!.paiId) : undefined;
  }
  return out;
}

export const nomeCaminho = (pastas: BibPasta[], id: string | null) =>
  ['Pasta Raiz', ...caminhoPasta(pastas, id).map((p) => p.nome)].join(' / ');

// ── Seeds ────────────────────────────────────────────────────────────
const SEED_TREINAMENTOS: BibTreinamento[] = TREINAMENTOS.map((t) => ({
  id: t.id,
  titulo: t.titulo,
  descricao: t.descricao,
  categoriaId: t.categoriaId,
  cargaHoraria: t.cargaHoraria,
  imagem: t.imagem,
  tipo: t.tipo,
  idioma: t.idioma,
  preco: t.preco,
  criadoEm: t.criadoEm,
}));

const SEED_TRILHAS: BibTrilha[] = TRILHAS.map((t) => ({
  id: t.id,
  titulo: t.titulo,
  descricao: t.descricao,
  categoriaId: t.categoriaId,
  cargaHoraria: t.cargaHoraria,
  imagem: t.imagem,
  criadoEm: t.criadoEm,
}));

const SEED_VIDEOS: BibVideo[] = [
  { id: 'bv-ceo', titulo: 'Boas-vindas do CEO', url: 'https://www.youtube.com/watch?v=Lc7rB0asVnE', provedor: 'YouTube', duracaoMin: 6, criadoEm: '2026-01-12', descricao: 'Mensagem de abertura para novos colaboradores: propósito, valores e o que esperar dos primeiros meses.' },
  { id: 'bv-tour', titulo: 'Tour pela plataforma Lector', url: 'https://youtu.be/q3Lx9TzVk1M', provedor: 'YouTube', duracaoMin: 12, criadoEm: '2026-02-03', descricao: 'Onde ficam os treinamentos, as trilhas, os certificados e a Minha área.' },
  { id: 'bv-rh2026', titulo: 'Webinar: Tendências de RH para 2026', url: 'https://vimeo.com/873421905', provedor: 'Vimeo', duracaoMin: 58, criadoEm: '2026-03-18', descricao: 'Painel com especialistas sobre aprendizagem contínua, IA e experiência do colaborador.' },
  { id: 'bv-feedback', titulo: 'Pílula: Feedback em 3 passos', url: 'https://www.youtube.com/watch?v=Fb3pAs50s2c', provedor: 'YouTube', duracaoMin: 4, criadoEm: '2026-05-07', descricao: 'Um roteiro curto para dar feedback específico, respeitoso e acionável.' },
  { id: 'bv-pauta', titulo: 'Como montar uma pauta de reunião', url: 'https://vimeo.com/902114388', provedor: 'Vimeo', duracaoMin: 9, criadoEm: '2026-06-22', descricao: 'Objetivo, participantes, tempo por tópico e registro de decisões.' },
  { id: 'bv-epi', titulo: 'Uso correto de EPIs', url: 'https://www.youtube.com/watch?v=EpI7uS0c0rr', provedor: 'YouTube', duracaoMin: 15, criadoEm: '2026-08-11', descricao: 'Seleção, ajuste, conservação e troca dos equipamentos de proteção individual.' },
];

const MB = 1024 * 1024;
const SEED_GRAVACOES: BibGravacao[] = [
  { id: 'bg-atlas', titulo: 'Kick-off do Projeto Atlas', duracaoMin: 47, criadoEm: '2026-02-14', arquivo: { nome: 'kickoff-projeto-atlas.mp4', tamanho: 412 * MB, tipo: 'video/mp4' }, descricao: 'Apresentação do escopo, cronograma e responsáveis do projeto.' },
  { id: 'bg-vendas', titulo: 'Treinamento de Vendas — turma de março', duracaoMin: 92, criadoEm: '2026-03-27', arquivo: { nome: 'vendas-turma-marco.mp4', tamanho: 806 * MB, tipo: 'video/mp4' }, descricao: 'Gravação do encontro ao vivo com exercícios de diagnóstico e proposta de valor.' },
  { id: 'bg-saude', titulo: 'Live: Saúde mental no trabalho', duracaoMin: 61, criadoEm: '2026-05-19', arquivo: { nome: 'live-saude-mental.mp4', tamanho: 530 * MB, tipo: 'video/mp4' }, descricao: 'Conversa com a psicóloga convidada sobre sinais de alerta e rede de apoio.' },
  { id: 'bg-lideranca', titulo: 'Workshop de Liderança — módulo 1', duracaoMin: 120, criadoEm: '2026-07-02', arquivo: { nome: 'workshop-lideranca-m1.mp4', tamanho: 1024 * MB, tipo: 'video/mp4' }, descricao: 'Papéis do líder, combinados de equipe e rituais de acompanhamento.' },
  { id: 'bg-integracao', titulo: 'Integração de novos colaboradores — outubro', duracaoMin: 75, criadoEm: '2026-10-06', arquivo: { nome: 'integracao-outubro.mp4', tamanho: 640 * MB, tipo: 'video/mp4' }, descricao: 'Boas-vindas, benefícios, ferramentas e apresentação das áreas.' },
  { id: 'bg-produto', titulo: 'Q&A com o time de Produto', duracaoMin: 38, criadoEm: '2026-10-29', arquivo: { nome: 'qa-produto.mp4', tamanho: 290 * MB, tipo: 'video/mp4' }, descricao: 'Perguntas e respostas sobre o roadmap e as novidades da plataforma.' },
];

const SEED_PASTAS: BibPasta[] = [
  { id: 'bp-politicas', nome: 'Políticas Internas', paiId: null },
  { id: 'bp-procedimentos', nome: 'Procedimentos', paiId: null },
  { id: 'bp-manuais', nome: 'Manuais', paiId: null },
  { id: 'bp-rh', nome: 'Recursos Humanos', paiId: 'bp-politicas' },
];

const SEED_DOCUMENTOS: BibDocumento[] = [
  { id: 'bd-conduta', nome: 'Código de Conduta e Ética', pastaId: 'bp-politicas', formato: 'PDF', tamanho: Math.round(1.8 * MB), exigirAceite: true, criadoEm: '2025-11-03' },
  { id: 'bd-privacidade', nome: 'Política de Privacidade e LGPD', pastaId: 'bp-politicas', formato: 'PDF', tamanho: 920 * 1024, exigirAceite: true, criadoEm: '2026-01-20' },
  { id: 'bd-remoto', nome: 'Política de Trabalho Remoto', pastaId: 'bp-rh', formato: 'PDF', tamanho: 640 * 1024, criadoEm: '2026-02-10' },
  { id: 'bd-beneficios', nome: 'Política de Benefícios 2026', pastaId: 'bp-rh', formato: 'PDF', tamanho: Math.round(1.1 * MB), criadoEm: '2026-01-05' },
  { id: 'bd-reembolso', nome: 'Procedimento de Reembolso de Despesas', pastaId: 'bp-procedimentos', formato: 'DOCX', tamanho: 210 * 1024, criadoEm: '2025-09-15' },
  { id: 'bd-compras', nome: 'Procedimento de Compras e Contratações', pastaId: 'bp-procedimentos', formato: 'DOCX', tamanho: 340 * 1024, criadoEm: '2026-04-08' },
  { id: 'bd-atendimento', nome: 'Fluxo de Atendimento ao Cliente', pastaId: 'bp-procedimentos', formato: 'PPTX', tamanho: Math.round(4.2 * MB), criadoEm: '2026-06-01' },
  { id: 'bd-colaborador', nome: 'Manual do Colaborador', pastaId: 'bp-manuais', formato: 'PDF', tamanho: Math.round(3.4 * MB), exigirAceite: true, criadoEm: '2026-03-02' },
  { id: 'bd-plataforma', nome: 'Manual da Plataforma Lector', pastaId: 'bp-manuais', formato: 'PDF', tamanho: Math.round(2.6 * MB), criadoEm: '2026-05-25' },
  { id: 'bd-onboarding-scorm', nome: 'Onboarding Interativo', pastaId: 'bp-manuais', formato: 'SCORM', tamanho: 12 * MB, criadoEm: '2026-07-14' },
  { id: 'bd-metas', nome: 'Planilha de Metas Comerciais 2026', pastaId: null, formato: 'XLSX', tamanho: 480 * 1024, criadoEm: '2026-01-08' },
  { id: 'bd-calendario', nome: 'Calendário de Treinamentos 2026', pastaId: null, formato: 'PDF', tamanho: 300 * 1024, criadoEm: '2025-12-12' },
];

const alt = (id: string, texto: string, correta = false): Alternativa => ({ id, texto, correta });

const SEED_QUESTOES: BibQuestao[] = [
  { id: 'bq-lgpd-bases', nome: 'LGPD — bases legais', enunciado: '<p>Qual destas opções <strong>é</strong> uma base legal prevista na LGPD para o tratamento de dados pessoais?</p>', tipo: 'multipla', tipoAvaliacao: 'Avaliação', tags: ['LGPD', 'Compliance'], dificuldade: 'Médio', sortear: true, parcial: false, criadoEm: '2026-01-21', alternativas: [alt('a', 'Consentimento do titular', true), alt('b', 'Interesse comercial de qualquer área'), alt('c', 'Pedido verbal do gestor'), alt('d', 'Publicação em rede social')] },
  { id: 'bq-lgpd-direitos', nome: 'LGPD — direitos do titular', enunciado: '<p>Marque <strong>todos</strong> os direitos do titular previstos na LGPD.</p>', tipo: 'multiplas', tipoAvaliacao: 'Avaliação', tags: ['LGPD'], dificuldade: 'Médio', sortear: true, parcial: true, criadoEm: '2026-01-21', alternativas: [alt('a', 'Acesso aos dados', true), alt('b', 'Correção de dados incompletos', true), alt('c', 'Eliminação dos dados tratados com consentimento', true), alt('d', 'Venda dos próprios dados à empresa')] },
  { id: 'bq-lgpd-sensiveis', nome: 'Dados pessoais sensíveis', enunciado: '<p>Dados de saúde e biometria são considerados dados pessoais sensíveis.</p>', tipo: 'vf', tipoAvaliacao: 'Avaliação', tags: ['LGPD'], dificuldade: 'Fácil', sortear: false, parcial: false, criadoEm: '2026-01-22', alternativas: [alt('v', 'Verdadeiro', true), alt('f', 'Falso')] },
  { id: 'bq-phishing', nome: 'Phishing — sinais de alerta', enunciado: '<p>Qual destes é o sinal <strong>mais forte</strong> de um e-mail de phishing?</p>', tipo: 'multipla', tipoAvaliacao: 'Avaliação', tags: ['Segurança da Informação'], dificuldade: 'Fácil', sortear: true, parcial: false, criadoEm: '2026-02-11', alternativas: [alt('a', 'Pedido urgente de senha ou código por link', true), alt('b', 'Assinatura com o logotipo da empresa'), alt('c', 'Envio em horário comercial'), alt('d', 'Saudação com o seu nome')] },
  { id: 'bq-senhas', nome: 'Senhas fortes', enunciado: '<p>Usar a mesma senha em vários sistemas é uma boa prática, desde que ela seja longa.</p>', tipo: 'vf', tipoAvaliacao: 'Avaliação', tags: ['Segurança da Informação'], dificuldade: 'Fácil', sortear: false, parcial: false, criadoEm: '2026-02-11', alternativas: [alt('v', 'Verdadeiro'), alt('f', 'Falso', true)] },
  { id: 'bq-nr1-riscos', nome: 'NR-1 — riscos psicossociais', enunciado: '<p>Segundo a NR-1, os riscos psicossociais devem fazer parte de qual instrumento?</p>', tipo: 'multipla', tipoAvaliacao: 'Avaliação', tags: ['NR-1', 'Compliance'], dificuldade: 'Difícil', sortear: true, parcial: false, criadoEm: '2026-04-03', alternativas: [alt('a', 'Gerenciamento de Riscos Ocupacionais (GRO/PGR)', true), alt('b', 'Plano de cargos e salários'), alt('c', 'Regulamento interno de férias'), alt('d', 'Política comercial')] },
  { id: 'bq-nr1-lideranca', nome: 'NR-1 — papel da liderança', enunciado: '<p>Descreva duas atitudes da liderança que ajudam a prevenir riscos psicossociais na equipe.</p>', tipo: 'dissertativa', tipoAvaliacao: 'Avaliação', tags: ['NR-1', 'Liderança'], dificuldade: 'Médio', sortear: false, parcial: false, criadoEm: '2026-04-03', alternativas: [] },
  { id: 'bq-ia-prompt', nome: 'IA — o que é um prompt', enunciado: '<p>No uso de IA generativa, o que é um <em>prompt</em>?</p>', tipo: 'multipla', tipoAvaliacao: 'Avaliação', tags: ['Inteligência Artificial'], dificuldade: 'Fácil', sortear: true, parcial: false, criadoEm: '2025-11-12', alternativas: [alt('a', 'A instrução ou pergunta enviada ao modelo', true), alt('b', 'O servidor onde o modelo roda'), alt('c', 'Um tipo de planilha'), alt('d', 'A licença de uso da ferramenta')] },
  { id: 'bq-ia-alucinacao', nome: 'IA — alucinação', enunciado: '<p>Uma resposta de IA pode soar convincente e ainda assim estar errada.</p>', tipo: 'vf', tipoAvaliacao: 'Avaliação', tags: ['Inteligência Artificial'], dificuldade: 'Fácil', sortear: false, parcial: false, criadoEm: '2025-11-12', alternativas: [alt('v', 'Verdadeiro', true), alt('f', 'Falso')] },
  { id: 'bq-escuta', nome: 'Atendimento — escuta ativa', enunciado: '<p>Qual atitude demonstra escuta ativa no atendimento?</p>', tipo: 'multipla', tipoAvaliacao: 'Todos', tags: ['Atendimento'], dificuldade: 'Médio', sortear: true, parcial: false, criadoEm: '2026-02-04', alternativas: [alt('a', 'Resumir o que o cliente disse antes de responder', true), alt('b', 'Interromper para ganhar tempo'), alt('c', 'Responder com o roteiro padrão sem perguntar'), alt('d', 'Encaminhar sem registrar o contexto')] },
  { id: 'bq-satisfacao', nome: 'Satisfação com o treinamento', enunciado: '<p>Como você avalia este treinamento de forma geral?</p>', tipo: 'multipla', tipoAvaliacao: 'Pesquisa', tags: ['Reação'], dificuldade: 'Fácil', sortear: false, parcial: false, criadoEm: '2026-03-10', alternativas: [alt('a', 'Excelente'), alt('b', 'Bom'), alt('c', 'Regular'), alt('d', 'Ruim')] },
  { id: 'bq-sugestoes', nome: 'Comentários e sugestões', enunciado: '<p>O que podemos melhorar nas próximas turmas?</p>', tipo: 'dissertativa', tipoAvaliacao: 'Pesquisa', tags: ['Reação'], dificuldade: 'Fácil', sortear: false, parcial: false, criadoEm: '2026-03-10', alternativas: [] },
];

const SEED_AVALIACOES: BibAvaliacao[] = [
  { id: 'ba-lgpd', titulo: 'Avaliação final — LGPD na Prática', modo: 'avaliacao', notaMinima: 70, tentativas: 2, tempoLimiteMin: 30, embaralhar: true, questoes: ['bq-lgpd-bases', 'bq-lgpd-direitos', 'bq-lgpd-sensiveis'], criadoEm: '2026-01-25' },
  { id: 'ba-seguranca', titulo: 'Quiz — Segurança da Informação', modo: 'avaliacao', notaMinima: 60, tentativas: 0, tempoLimiteMin: 15, embaralhar: true, questoes: ['bq-phishing', 'bq-senhas'], criadoEm: '2026-02-12' },
  { id: 'ba-nr1', titulo: 'Avaliação — NR-1 Riscos Psicossociais', modo: 'avaliacao', notaMinima: 70, tentativas: 1, tempoLimiteMin: 40, embaralhar: false, questoes: ['bq-nr1-riscos', 'bq-nr1-lideranca'], criadoEm: '2026-04-05' },
  { id: 'ba-reacao', titulo: 'Pesquisa de reação — Treinamentos', modo: 'pesquisa', notaMinima: 0, tentativas: 1, tempoLimiteMin: 0, embaralhar: false, questoes: ['bq-satisfacao', 'bq-sugestoes'], criadoEm: '2026-03-11' },
];

const SEED_SCORMS: BibScorm[] = [
  { id: 'bs-onboarding', nome: 'Onboarding Interativo', versao: 'SCORM 1.2', arquivo: { nome: 'onboarding-interativo.zip', tamanho: 12 * MB, tipo: 'application/zip' }, criadoEm: '2026-07-14' },
  { id: 'bs-seguranca', nome: 'Segurança da Informação — módulo 1', versao: 'SCORM 2004', arquivo: { nome: 'seguranca-info-m1.zip', tamanho: 28 * MB, tipo: 'application/zip' }, criadoEm: '2026-02-20' },
  { id: 'bs-etica', nome: 'Código de Ética Interativo', versao: 'IMSCC', arquivo: { nome: 'codigo-etica.imscc', tamanho: 9 * MB, tipo: 'application/zip' }, criadoEm: '2025-12-01' },
];

export const MINHA_AREA: AtalhoMinhaArea[] = [
  { id: 'ma-treinamentos', titulo: 'Meus Treinamentos', descricao: 'Os treinamentos do aluno, com o progresso de cada um.' },
  { id: 'ma-trilhas', titulo: 'Minhas Trilhas', descricao: 'As trilhas em que o aluno está inscrito e a próxima etapa.' },
  { id: 'ma-habilidades', titulo: 'Minhas Habilidades', descricao: 'As habilidades que o aluno está desenvolvendo e conquistou.' },
];

// ── Store ────────────────────────────────────────────────────────────
const CHAVE = 'lector_vitrine_biblioteca_v1';

interface Criados {
  treinamentos: BibTreinamento[];
  trilhas: BibTrilha[];
  videos: BibVideo[];
  gravacoes: BibGravacao[];
  pastas: BibPasta[];
  documentos: BibDocumento[];
  avaliacoes: BibAvaliacao[];
  questoes: BibQuestao[];
  scorms: BibScorm[];
}
type Colecao = keyof Criados;
const COLECOES: Colecao[] = ['treinamentos', 'trilhas', 'videos', 'gravacoes', 'pastas', 'documentos', 'avaliacoes', 'questoes', 'scorms'];

const vazio = (): Criados => ({ treinamentos: [], trilhas: [], videos: [], gravacoes: [], pastas: [], documentos: [], avaliacoes: [], questoes: [], scorms: [] });

function ler(): Criados {
  const base = vazio();
  try {
    const raw = window.localStorage.getItem(CHAVE);
    if (!raw) return base;
    const dados = JSON.parse(raw) as Partial<Record<Colecao, unknown>>;
    if (!dados || typeof dados !== 'object') return base;
    for (const c of COLECOES) {
      const v = dados[c];
      // Só aceita objetos com id em texto (dado corrompido ou de versão antiga é ignorado).
      if (Array.isArray(v)) (base[c] as unknown[]) = v.filter((x) => x && typeof x === 'object' && typeof (x as { id?: unknown }).id === 'string');
    }
  } catch {
    /* localStorage indisponível ou JSON inválido: começa vazio */
  }
  return base;
}

let criados: Criados = typeof window === 'undefined' ? vazio() : ler();
let persistenciaOk = true;
/** Ids criados desde que a página abriu (viram `criadoAgora` no carrossel). */
const recentes = new Set<string>();

/** Criados primeiro; um exemplo editado (mesmo id gravado em `criados`) aparece no lugar do original. */
function juntar<T extends { id: string }>(meus: T[], exemplos: T[]): T[] {
  const porId = new Map(meus.map((x) => [x.id, x] as const));
  const ids = new Set(exemplos.map((x) => x.id));
  return [...meus.filter((x) => !ids.has(x.id)), ...exemplos.map((x) => porId.get(x.id) ?? x)];
}

function montar(): Biblioteca {
  return {
    treinamentos: juntar(criados.treinamentos, SEED_TREINAMENTOS),
    trilhas: juntar(criados.trilhas, SEED_TRILHAS),
    videos: juntar(criados.videos, SEED_VIDEOS),
    gravacoes: juntar(criados.gravacoes, SEED_GRAVACOES),
    pastas: [...SEED_PASTAS, ...criados.pastas],
    documentos: juntar(criados.documentos, SEED_DOCUMENTOS),
    avaliacoes: [...criados.avaliacoes, ...SEED_AVALIACOES],
    questoes: [...criados.questoes, ...SEED_QUESTOES],
    scorms: [...criados.scorms, ...SEED_SCORMS],
    persistenciaOk,
  };
}

let snapshot: Biblioteca = montar();
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((l) => l());

function gravar(prox: Criados) {
  criados = prox;
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(prox));
    persistenciaOk = true;
  } catch {
    persistenciaOk = false; // cota cheia ou armazenamento bloqueado: segue só em memória
  }
  snapshot = montar();
  avisar();
}

let ligado = false;
function assinar(l: () => void) {
  if (!ligado && typeof window !== 'undefined') {
    ligado = true;
    window.addEventListener('storage', (e: StorageEvent) => {
      if (e.key !== CHAVE && e.key !== null) return;
      criados = ler();
      snapshot = montar();
      avisar();
    });
  }
  ouvintes.add(l);
  return () => {
    ouvintes.delete(l);
  };
}

const lerSnapshot = () => snapshot;

export function useBiblioteca(): Biblioteca {
  return useSyncExternalStore(assinar, lerSnapshot, lerSnapshot);
}

export const getBiblioteca = () => snapshot;

function inserir<K extends Colecao>(col: K, item: Criados[K][number]): Criados[K][number] {
  recentes.add(item.id);
  gravar({ ...criados, [col]: [item, ...(criados[col] as Criados[K][number][])] } as Criados);
  return item;
}

type Novo<T> = Omit<T, 'id' | 'criadoEm' | 'criado'>;
const base = (prefixo: string) => ({ id: novoId(prefixo), criadoEm: hoje(), criado: true as const });

export const biblioteca = {
  criarTreinamento: (d: Novo<BibTreinamento>) => inserir('treinamentos', { ...d, ...base('tn') }) as BibTreinamento,
  criarTrilha: (d: Novo<BibTrilha>) => inserir('trilhas', { ...d, ...base('tr') }) as BibTrilha,
  criarVideo: (d: Novo<BibVideo>) => inserir('videos', { ...d, ...base('bv') }) as BibVideo,
  criarGravacao: (d: Novo<BibGravacao>) => inserir('gravacoes', { ...d, ...base('bg') }) as BibGravacao,
  criarDocumento: (d: Novo<BibDocumento>) => inserir('documentos', { ...d, ...base('bd') }) as BibDocumento,
  criarAvaliacao: (d: Novo<BibAvaliacao>) => inserir('avaliacoes', { ...d, ...base('ba') }) as BibAvaliacao,
  criarQuestao: (d: Novo<BibQuestao>) => inserir('questoes', { ...d, ...base('bq') }) as BibQuestao,
  criarScorm: (d: Novo<BibScorm>) => inserir('scorms', { ...d, ...base('bs') }) as BibScorm,
  /** Grava por cima (mesmo id). Num conteúdo de exemplo, a versão editada fica guardada e substitui o original. */
  atualizar<K extends Exclude<Colecao, 'pastas'>>(col: K, item: Criados[K][number]): Criados[K][number] {
    const lista = criados[col] as Criados[K][number][];
    const prox = lista.some((x) => x.id === item.id) ? lista.map((x) => (x.id === item.id ? item : x)) : [item, ...lista];
    gravar({ ...criados, [col]: prox } as Criados);
    return item;
  },
  criarPasta(nome: string, paiId: string | null): BibPasta {
    const p: BibPasta = { id: novoId('bp'), nome, paiId, criado: true };
    recentes.add(p.id);
    gravar({ ...criados, pastas: [...criados.pastas, p] });
    return p;
  },
};

export const foiCriadoAgora = (id: string) => recentes.has(id);

// ── Conversão para o carrossel (contrato) ────────────────────────────
const marca = (id: string) => (recentes.has(id) ? { criadoAgora: true as const } : {});

export const itemDeTreinamento = (t: BibTreinamento): ItemCarrossel => ({
  uid: novoId('it'),
  tipo: 'treinamento',
  refId: t.id,
  titulo: t.titulo,
  descricao: t.descricao || undefined,
  imagem: t.imagem || undefined,
  categoria: nomeCategoriaTreinamento(t.categoriaId) || undefined,
  cargaHoraria: t.cargaHoraria,
  preco: t.preco,
  // Sempre explícito: ao editar o treinamento, o item do carrossel é atualizado por cima (liga e desliga).
  esconderGratuito: !!t.turma?.esconderGratuito,
  ...marca(t.id),
});

export const itemDeTrilha = (t: BibTrilha): ItemCarrossel => ({
  uid: novoId('it'),
  tipo: 'trilha',
  refId: t.id,
  titulo: t.titulo,
  descricao: t.descricao || undefined,
  imagem: t.imagem || undefined,
  categoria: nomeCategoriaTrilha(t.categoriaId) || undefined,
  cargaHoraria: t.cargaHoraria,
  esconderGratuito: !!t.turma?.esconderGratuito,
  ...marca(t.id),
});

export const itemDeVideo = (v: BibVideo): ItemCarrossel => ({
  uid: novoId('it'),
  tipo: 'video',
  refId: v.id,
  titulo: v.titulo,
  descricao: v.descricao || undefined,
  imagem: v.imagem || undefined,
  categoria: v.provedor,
  cargaHoraria: v.duracaoMin ? hhmmss(v.duracaoMin) : undefined,
  ...marca(v.id),
});

export const itemDeGravacao = (g: BibGravacao): ItemCarrossel => ({
  uid: novoId('it'),
  tipo: 'gravacao',
  refId: g.id,
  titulo: g.titulo,
  descricao: g.descricao || undefined,
  cargaHoraria: g.duracaoMin ? hhmmss(g.duracaoMin) : undefined,
  ...marca(g.id),
});

export const itemDeDocumento = (d: BibDocumento, pastas: BibPasta[]): ItemCarrossel => ({
  uid: novoId('it'),
  tipo: 'documento',
  refId: d.id,
  titulo: d.nome,
  descricao: `${d.formato} · ${formatarBytes(d.tamanho)}`,
  categoria: caminhoPasta(pastas, d.pastaId).pop()?.nome ?? 'Documentos',
  ...marca(d.id),
});

export const itemDeMinhaArea = (a: AtalhoMinhaArea): ItemCarrossel => ({
  uid: novoId('it'),
  tipo: 'minha-area',
  refId: a.id,
  titulo: a.titulo,
  descricao: a.descricao,
  categoria: 'Minha área',
});

// ── Linhas de treinamento / etapa ────────────────────────────────────
export function novoConteudoTreinamento(tipo: TipoConteudoTreinamento, refId: string, nome: string, extra: Partial<ConteudoTreinamento> = {}): ConteudoTreinamento {
  return {
    uid: novoId('ct'),
    tipo,
    refId,
    nome,
    peso: 1,
    cargaMin: 0,
    naoConsiderarProgresso: false,
    exigirAceite: false,
    obrigatorio: true,
    progressoMinimo: 0,
    obrigatorioCertificado: false,
    oculto: false,
    ...extra,
  };
}

export function novoItemEtapa(tipo: TipoItemEtapa, refId: string, nome: string, cargaMin = 0): ItemEtapa {
  return { uid: novoId('ie'), tipo, refId, nome, tentativas: tipo === 'avaliacao' ? 2 : 0, cargaMin, ativo: true, obrigatorio: true, peso: 1 };
}

/** Etapas para "Importar etapas de outra trilha": as reais (trilha criada no painel) ou um exemplo coerente. */
export function etapasDaTrilha(bib: Biblioteca, trilhaId: string): Etapa[] {
  const t = bib.trilhas.find((x) => x.id === trilhaId);
  if (t?.etapas?.length) {
    return t.etapas.map((e) => ({ ...e, id: novoId('et'), itens: e.itens.map((i) => ({ ...i, uid: novoId('ie') })) }));
  }
  const semente = [...trilhaId].reduce((s, c) => s + c.charCodeAt(0), 0);
  const tr = bib.treinamentos.filter((x) => !x.criado);
  const lista = tr.length ? tr : bib.treinamentos;
  const pegar = (k: number) => lista[(semente + k * 5) % lista.length];
  const avs = bib.avaliacoes.filter((a) => a.modo === 'avaliacao');
  const docs = bib.documentos.filter((d) => d.formato === 'PDF');
  const deTreinamento = (x: BibTreinamento) => novoItemEtapa('treinamento', x.id, x.titulo, minutosDe(x.cargaHoraria));
  const etapas: Etapa[] = [
    { id: novoId('et'), nome: 'Fundamentos', itens: [deTreinamento(pegar(0)), deTreinamento(pegar(1))] },
    { id: novoId('et'), nome: 'Aprofundamento', itens: [deTreinamento(pegar(2))] },
  ];
  const doc = docs[semente % Math.max(1, docs.length)];
  if (doc) etapas[1].itens.push(novoItemEtapa('documento', doc.id, doc.nome));
  const av = avs[semente % Math.max(1, avs.length)];
  if (av) etapas.push({ id: novoId('et'), nome: 'Avaliação final', itens: [novoItemEtapa('avaliacao', av.id, av.titulo, av.tempoLimiteMin)] });
  return etapas;
}
