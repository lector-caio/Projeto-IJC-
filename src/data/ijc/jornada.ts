/**
 * Jornada IJC — Método IJC de Suporte Familiar para TEA.
 *
 * Metadados escritos à mão a partir dos documentos "0. Jornada TI – Semana N" (perfis, materiais, regras
 * de visibilidade) + o índice gerado por `scripts/ijc/gerar-jornada.py` (formulários e questões).
 * Os formulários completos ficam em `public/ijc/dados/semana-NN.json` e são carregados sob demanda.
 */
import indiceJson from './indice.json';
import { chaveDaFamilia } from '../../lib/ijcContexto';

// ── Paleta IJC (medida em ijc.org.br e na logo) ─────────────────────────
export const IJC = {
  rosa: '#E64783',
  rosaEscuro: '#D1336F',
  laranja: '#FF8035',
  ambar: '#F39324',
  ameixa: '#9D1D64',
  roxo: '#704493',
  indigo: '#35387E',
  profundo: '#32005F',
  nevoa: '#FFF3F8',
  lilas: '#F2B8E0',
  texto: '#3C3C3C',
  cinzaLogo: '#849090',
} as const;

// ── Perfis ──────────────────────────────────────────────────────────────
export type Perfil = 'familia' | 'multiplicadora' | 'supervisor' | 'avaliador';

export const PERFIS: { id: Perfil; rotulo: string; curto: string; descricao: string; icone: string }[] = [
  { id: 'familia', rotulo: 'Família', curto: 'Família', descricao: 'Cuidador principal: termos, registros da rotina, questões e mapas do cuidado.', icone: 'heart' },
  { id: 'multiplicadora', rotulo: 'Multiplicadora', curto: 'Multiplicadora', descricao: 'Conduz o encontro semanal, escreve devolutivas, metas e planos com a família.', icone: 'users' },
  { id: 'supervisor', rotulo: 'Supervisor técnico', curto: 'Supervisor', descricao: 'Acompanha a equipe, vê os instrumentos T0, T1 e T2 e recebe os avisos de risco.', icone: 'shield' },
  { id: 'avaliador', rotulo: 'Avaliador', curto: 'Avaliador', descricao: 'Aplica os Instrumentos do Cuidador nas semanas 2, 16 e 23.', icone: 'clipboard' },
];

// ── Módulos ─────────────────────────────────────────────────────────────
export type ModuloId = 'acolhimento' | 'm1' | 'm2' | 'm3' | 't1' | 'm4' | 'm5' | 'encerramento';

export interface Modulo {
  id: ModuloId;
  nome: string;
  rotulo: string;
  semanas: [number, number];
  cor: string;
  /** Cor do texto sobre `cor` (contraste AA). */
  tinta: string;
  /** Fundo claro do módulo. */
  claro: string;
  temas: string[];
}

export const MODULOS: Modulo[] = [
  { id: 'acolhimento', nome: 'Acolhimento', rotulo: 'Acolhimento', semanas: [0, 0], cor: IJC.rosa, tinta: '#FFFFFF', claro: '#FDE7F0', temas: ['Termos de consentimento', 'Uso de imagem e voz', 'Recepção da família'] },
  { id: 'm1', nome: 'Conhecer o TEA e a família', rotulo: 'Módulo 1', semanas: [1, 4], cor: IJC.laranja, tinta: IJC.profundo, claro: '#FFEBDD', temas: ['O papel da família', 'TEA e neurodiversidade', 'Rotina, observação e metas'] },
  { id: 'm2', nome: 'Comunicação', rotulo: 'Módulo 2', semanas: [5, 9], cor: IJC.roxo, tinta: '#FFFFFF', claro: '#EFE6F7', temas: ['Funções da comunicação', 'Interação e responsividade', 'CAA e apoios visuais'] },
  { id: 'm3', nome: 'Comportamento, segurança e autonomia', rotulo: 'Módulo 3', semanas: [10, 15], cor: IJC.ameixa, tinta: '#FFFFFF', claro: '#F8E3EE', temas: ['Comportamento como comunicação', 'Plano de calma e recomeço', 'Autonomia na rotina'] },
  { id: 't1', nome: 'Avaliação intermediária', rotulo: 'Marco T1', semanas: [16, 16], cor: IJC.profundo, tinta: '#FFFFFF', claro: '#EAE3F1', temas: ['Instrumentos do Cuidador'] },
  { id: 'm4', nome: 'Cuidar de quem cuida e rede de apoio', rotulo: 'Módulo 4', semanas: [17, 21], cor: IJC.ambar, tinta: IJC.profundo, claro: '#FEF0DC', temas: ['Sinais de sobrecarga e pausas', 'Coparentalidade e irmãos', 'Escola parceira'] },
  { id: 'm5', nome: 'Direitos, rede e futuro possível', rotulo: 'Módulo 5', semanas: [22, 24], cor: IJC.indigo, tinta: '#FFFFFF', claro: '#E6E7F3', temas: ['Direitos da pessoa autista', 'Rede intersetorial', 'Plano de continuidade'] },
  { id: 'encerramento', nome: 'Encerramento', rotulo: 'Encerramento', semanas: [25, 25], cor: IJC.rosa, tinta: '#FFFFFF', claro: '#FDE7F0', temas: ['Encaminhamentos', 'Avaliação de satisfação', 'Certificado'] },
];

export const moduloDaSemana = (n: number): Modulo =>
  MODULOS.find((m) => n >= m.semanas[0] && n <= m.semanas[1]) ?? MODULOS[0];

// ── Guias e manuais ─────────────────────────────────────────────────────
export const GUIAS: Record<number, string> = {
  1: 'Entendendo o TEA',
  2: 'Comorbidades no TEA: o que você precisa saber',
  3: 'Comunicação verbal no TEA',
  4: 'Comunicação Aumentativa e Alternativa',
  5: 'Análise Funcional do Comportamento',
  6: 'Diferenciando birra, crise e comportamento disruptivo',
  7: 'Antecedentes: sono, fome, dor, demandas, transições e ambiente',
  8: 'O que vem depois do comportamento e a aprendizagem',
  9: 'Como dizer “não” sem escalar conflito',
  10: 'Reforçamento positivo na rotina familiar',
  11: 'Menos pressão, mais colaboração',
  12: 'Comunicação antes da exigência',
  13: 'Avaliação funcional antes do manejo',
  14: 'Como construir redes de apoio',
  15: 'Como pedir o Atendimento Educacional Especializado na escola',
  16: 'Direitos e legislação para famílias de pessoas autistas',
  17: 'Como acessar o Benefício de Prestação Continuada',
  18: 'Como acessar o diagnóstico de autismo pelo SUS',
};

export const MANUAIS: Record<number, string> = {
  1: 'Cozinha em família',
  2: 'Descobrindo o jeito de aprender',
  3: 'Plano de apoio da família',
  4: 'Escutar de todos os jeitos',
  5: 'Criando pontes de interação',
  6: 'Comunicação para participar da vida',
  7: 'Entendendo o comportamento como mensagem',
  8: 'Preparando o ambiente antes da tempestade',
  9: 'Plano de calma e recomeço',
  10: 'Pequenos passos de autonomia na rotina',
  11: 'Ensinar sem fazer pela pessoa',
  12: 'Cuidar de quem cuida',
  13: 'Dividir para sustentar o cuidado',
  14: 'Participar da casa, da escola e da comunidade',
  15: 'Rede de apoio, direitos e futuro possível',
};

export type NotaMaterial = 'continua' | 'retomada' | 'consulta';
export interface RefMaterial {
  n: number;
  nota?: NotaMaterial;
  /** Nome diferente do padrão (o Guia 13 aparece com outro nome na S23). */
  titulo?: string;
}

// ── Semanas ─────────────────────────────────────────────────────────────
export interface SemanaMeta {
  n: number;
  tema: string;
  /** true = tema proposto (a semana não traz o tema escrito nos documentos). */
  temaProposto?: boolean;
  marco?: 'T0' | 'T1' | 'T2';
  guias: RefMaterial[];
  manuais: RefMaterial[];
  /** Observação curta sobre materiais ("Sem microaulas", "Guias 01 a 18 para consulta livre"). */
  notaMateriais?: string;
  /** Envio do vídeo familiar (opcional) — Semana 6. */
  envioVideo?: boolean;
}

const g = (n: number, nota?: NotaMaterial, titulo?: string): RefMaterial => ({ n, nota, titulo });

export const SEMANAS: SemanaMeta[] = [
  { n: 0, tema: 'Boas-vindas, termos e recepção da família', temaProposto: true, guias: [], manuais: [] },
  { n: 1, tema: 'Acolhimento e Ficha de Acompanhamento da Jornada da Família', guias: [g(1)], manuais: [g(1)] },
  { n: 2, tema: 'Avaliação inicial: linha de base com os Instrumentos do Cuidador', temaProposto: true, marco: 'T0', guias: [], manuais: [] },
  { n: 3, tema: 'Conferência da anamnese, TEA, neurodiversidade e heterogeneidade dos perfis', guias: [g(1, 'continua')], manuais: [g(2)] },
  { n: 4, tema: 'Desenvolvimento, rotina, observação e metas', guias: [g(2)], manuais: [g(3)] },
  { n: 5, tema: 'Comunicação funcional e funções da comunicação', guias: [g(3)], manuais: [g(4)] },
  { n: 6, tema: 'Estratégias de interação e responsividade', guias: [g(3, 'continua')], manuais: [g(4, 'continua')], envioVideo: true },
  { n: 7, tema: 'Discussão da gravação, CAA e oportunidades de comunicação', guias: [g(4)], manuais: [g(5)] },
  { n: 8, tema: 'Comunicação em momentos difíceis, transições e apoios visuais', guias: [g(4, 'continua')], manuais: [g(6)] },
  { n: 9, tema: 'Revisão do Módulo 2 e plano de comunicação funcional', guias: [g(3, 'consulta'), g(4, 'consulta')], manuais: [g(6, 'continua')], notaMateriais: 'Semana sem microaulas: tempo para revisar e montar o plano de comunicação.' },
  { n: 10, tema: 'Introdução à avaliação funcional e registro ABC', guias: [g(5), g(13)], manuais: [g(7)] },
  { n: 11, tema: 'Prevenção, ajuste do ambiente e reforçamento positivo', guias: [g(7), g(10)], manuais: [g(7, 'continua')] },
  { n: 12, tema: 'Ensino de respostas alternativas e reforçamento diferencial', guias: [g(8), g(11), g(12)], manuais: [g(8)] },
  { n: 13, tema: 'Segurança, plano familiar e limites da atuação da família', guias: [g(6), g(9)], manuais: [g(9)] },
  { n: 14, tema: 'Rotinas, autonomia e retirada gradual de ajuda', guias: [], manuais: [g(10)] },
  { n: 15, tema: 'Sono, alimentação, higiene e parceria técnica', guias: [g(2, 'retomada'), g(7, 'retomada')], manuais: [g(11)] },
  { n: 16, tema: 'Avaliação intermediária com os Instrumentos do Cuidador', temaProposto: true, marco: 'T1', guias: [], manuais: [] },
  { n: 17, tema: 'Revisão do Módulo 3, cuidar de quem cuida, sinais de sobrecarga e pausas', guias: [], manuais: [g(12)] },
  { n: 18, tema: 'Coparentalidade, família extensa e irmãos', guias: [], manuais: [g(13)] },
  { n: 19, tema: 'Rede ampliada, ficha de cuidado e plano de crise compartilhado', guias: [g(14)], manuais: [g(13, 'continua')] },
  { n: 20, tema: 'Escola parceira, adaptações razoáveis e pauta de reunião', guias: [g(15), g(16)], manuais: [g(14)] },
  { n: 21, tema: 'Participação social, plano de bem-estar e revisão do Módulo 4', guias: [g(14, 'retomada'), g(15, 'continua')], manuais: [g(14, 'continua')] },
  { n: 22, tema: 'Direitos, organização documental e advocacy familiar', guias: [g(17), g(16)], manuais: [g(15)] },
  { n: 23, tema: 'Serviços e rede intersetorial: comparação entre o início e o agora', temaProposto: true, marco: 'T2', guias: [g(13, undefined, 'Do registro ao plano'), g(18)], manuais: [g(15, 'continua')] },
  { n: 24, tema: 'Rede intersetorial, revisão integrada do percurso e plano de continuidade', guias: [14, 15, 16, 17, 18].map((n) => g(n, 'consulta')), manuais: [g(15, 'continua')], notaMateriais: 'Semana sem microaulas: guias 14 a 18 para consulta.' },
  { n: 25, tema: 'Encaminhamentos, avaliação de satisfação e certificado', temaProposto: true, guias: [], manuais: [g(15, 'continua')], notaMateriais: 'Guias 01 a 18 liberados para consulta livre.' },
];

// ── Índice gerado (formulários e questões) ──────────────────────────────
export interface ResumoFormulario {
  id: string;
  nome: string;
  titulo: string;
  campos: number;
  secoes: number;
}
export interface ResumoQuiz {
  id: string;
  titulo: string;
  questoes: number;
  aulas: string[];
}
interface ResumoSemana {
  semana: number;
  formularios: ResumoFormulario[];
  quiz: ResumoQuiz | null;
}

const INDICE = (indiceJson as { semanas: ResumoSemana[] }).semanas;
export const resumoDaSemana = (n: number): ResumoSemana =>
  INDICE.find((s) => s.semana === n) ?? { semana: n, formularios: [], quiz: null };

export interface Microaula {
  n: number;
  titulo: string;
  semana: number;
}

/** As 60 microaulas, com o título que aparece nas questões da semana ("Aula 01: Boas-vindas…"). */
export const MICROAULAS: Microaula[] = INDICE.flatMap((s) =>
  (s.quiz?.aulas ?? []).flatMap((a) => {
    const m = a.match(/^Aula\s*(\d+)\s*[:–-]\s*(.+)$/i);
    return m ? [{ n: Number(m[1]), titulo: m[2].trim(), semana: s.semana }] : [];
  }),
).sort((a, b) => a.n - b.n);

export const microaulasDaSemana = (n: number) => MICROAULAS.filter((m) => m.semana === n);

// ── Quem preenche e quem vê ─────────────────────────────────────────────
export interface Acesso {
  preenche: Perfil[];
  ve: Perfil[];
  /** Frase curta mostrada no cartão. */
  nota?: string;
  /** Quem recebe e quando. */
  grupo: 'familia' | 'equipe' | 'avaliador' | 'supervisor';
}

const FAMILIA_PODE_MULT = 'Preenchido pela família. A multiplicadora também pode preencher, se precisar.';
const VAI_PARA_FAMILIA = 'Aparece para a família depois que a multiplicadora preencher.';

export function acessoDoFormulario(nome: string, semana: number): Acesso {
  const n = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  if (n.startsWith('instrumentos do cuidador')) {
    return {
      preenche: ['avaliador'],
      ve: ['avaliador', 'supervisor'],
      grupo: 'avaliador',
      nota: semana === 23
        ? 'Resultado só para o supervisor. A multiplicadora só recebe um aviso, sem escores, se houver risco.'
        : 'Depois da aplicação, o resultado aparece apenas para o supervisor.',
    };
  }
  if (n.includes('verificacao do supervisor')) {
    return { preenche: ['supervisor'], ve: ['supervisor'], grupo: 'supervisor', nota: 'Só o supervisor técnico tem acesso.' };
  }
  if (n.startsWith('avaliacao de satisfacao')) {
    return { preenche: ['familia'], ve: ['familia', 'supervisor'], grupo: 'familia', nota: 'A multiplicadora não tem acesso a este formulário.' };
  }
  if (/^(tcle|tale|termo de uso)/.test(n)) {
    return { preenche: ['familia'], ve: ['familia', 'multiplicadora', 'supervisor'], grupo: 'familia', nota: 'Lido e aceito pela família no primeiro acesso.' };
  }
  if (/^anamnese - (a|c)\b/.test(n) || n.includes('gestacao_cuidador') || /^(mapa do cuidado|meu perfil|documentos da familia)/.test(n)) {
    return { preenche: ['familia', 'multiplicadora'], ve: ['familia', 'multiplicadora', 'supervisor'], grupo: 'familia', nota: FAMILIA_PODE_MULT };
  }
  if (n.startsWith('ficha de registro da rotina')) {
    return { preenche: ['familia'], ve: ['familia', 'multiplicadora', 'supervisor'], grupo: 'familia', nota: 'A família registra um momento da rotina da semana.' };
  }
  if (n.includes('para o cuidador') || /- cuidador$/.test(n) || n.startsWith('plano de continuidade') || n.startsWith('carga horaria')) {
    return { preenche: ['multiplicadora'], ve: ['multiplicadora', 'supervisor', 'familia'], grupo: 'equipe', nota: VAI_PARA_FAMILIA };
  }
  return { preenche: ['multiplicadora'], ve: ['multiplicadora', 'supervisor'], grupo: 'equipe' };
}

export const QUIZ_ACESSO: Acesso = { preenche: ['familia'], ve: ['familia', 'multiplicadora', 'supervisor'], grupo: 'familia', nota: 'Questões das microaulas da semana, com explicação.' };

// ── Dados completos (carregados sob demanda) ────────────────────────────
export type TipoCampo =
  | 'texto' | 'data' | 'hora' | 'unica' | 'multipla' | 'confirmacao'
  | 'aviso' | 'titulo' | 'botao' | 'auto';

export interface Condicao {
  campo: string;
  valores: string[];
  negar?: boolean;
}

export interface Campo {
  id: string;
  tipo: TipoCampo;
  rotulo: string;
  ajuda?: string;
  opcoes?: string[];
  texto?: string[];
  obrigatorio?: boolean;
  curto?: boolean;
  destaque?: 'risco';
  carimbo?: boolean;
  auto?: boolean;
  exclusivas?: string[];
  quando?: Condicao;
  quandoAlgum?: Condicao[];
}

export interface Secao {
  id: string;
  titulo: string;
  /** Aba do formulário a que a seção pertence (ex.: "Aba 2 · Família"), quando o documento de referência divide em abas. */
  aba?: string;
  campos: Campo[];
  semanas?: number[];
  quando?: Condicao;
}

export interface Formulario {
  id: string;
  nome: string;
  titulo: string;
  arquivo: string;
  secoes: Secao[];
  baseadoEm?: string;
}

export interface Questao {
  n: number;
  aula: string;
  enunciado: string;
  alternativas: { letra: string; texto: string }[];
  correta: string;
  explicacao: string;
}

export interface Quiz {
  id: string;
  titulo: string;
  subtitulo?: string;
  arquivo: string;
  questoes: Questao[];
}

export interface DadosSemana {
  semana: number;
  formularios: Formulario[];
  quiz: Quiz | null;
}

const cache = new Map<number, Promise<DadosSemana>>();

export function carregarSemana(n: number): Promise<DadosSemana> {
  if (!cache.has(n)) {
    const p = fetch(`/ijc/dados/semana-${String(n).padStart(2, '0')}.json`).then((r) => {
      if (!r.ok) throw new Error(`Semana ${n}: ${r.status}`);
      return r.json() as Promise<DadosSemana>;
    });
    p.catch(() => cache.delete(n));
    cache.set(n, p);
  }
  return cache.get(n)!;
}

// ── Números da jornada ──────────────────────────────────────────────────
export const NUMEROS = {
  semanas: SEMANAS.length,
  microaulas: MICROAULAS.length,
  guias: Object.keys(GUIAS).length,
  manuais: Object.keys(MANUAIS).length,
  formularios: INDICE.reduce((t, s) => t + s.formularios.length, 0),
  questionarios: INDICE.filter((s) => s.quiz).length,
};

/** Nome amigável do formulário, sem o sufixo técnico (_Cuidador, - Multiplicador…). */
export function nomeAmigavel(nome: string): string {
  return nome
    .replace(/_Cuidador$/, ' · Cuidador')
    .replace(/_Multiplicador$/, ' · Multiplicadora')
    .replace(/ - Multiplicador$/, ' · Multiplicadora')
    .replace(/ - Cuidador$/, ' · Cuidador')
    .replace(/Comunicacao/g, 'Comunicação')
    .replace(/Seguranca/g, 'Segurança')
    .replace(/Familia/g, 'Família')
    .replace(/Formulario/g, 'Formulário');
}

/** Progresso salvo no navegador (protótipo). */
export const CHAVE_PROGRESSO = 'ijc-jornada-progresso-v1';
export const CHAVE_PERFIL = 'ijc-jornada-perfil-v1';
export const CHAVE_CALMO = 'ijc-jornada-calmo-v1';

export type Progresso = Record<string, 'rascunho' | 'enviado'>;

/** Progresso da família em contexto (o Cuidador logado ou a família escolhida pela equipe). */
export function lerProgresso(familia?: string): Progresso {
  try {
    return JSON.parse(localStorage.getItem(chaveDaFamilia.progresso(familia)) || '{}') as Progresso;
  } catch {
    return {};
  }
}

export function salvarProgresso(p: Progresso, familia?: string) {
  try {
    localStorage.setItem(chaveDaFamilia.progresso(familia), JSON.stringify(p));
  } catch {
    /* navegador sem armazenamento: segue sem salvar */
  }
}
