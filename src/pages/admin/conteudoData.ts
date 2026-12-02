import { CATALOG_COURSES, CATALOG_TRAILS } from '../../data/catalog';
import c01 from '../../assets/lector/courses/c01-ai-business.jpg';
import c02 from '../../assets/lector/courses/c02-chatgpt-productivity.jpg';
import c03 from '../../assets/lector/courses/c03-automation-ai.jpg';
import c04 from '../../assets/lector/courses/c04-time-management.jpg';
import c05 from '../../assets/lector/courses/c05-content-creation.jpg';
import c06 from '../../assets/lector/courses/c06-excel-ai.jpg';
import c07 from '../../assets/lector/courses/c07-notion.jpg';
import c08 from '../../assets/lector/courses/c08-prompt-engineering.jpg';
import c09 from '../../assets/lector/courses/c09-virtual-assistants.jpg';
import c10 from '../../assets/lector/courses/c10-dashboards.jpg';
import c11 from '../../assets/lector/courses/c11-personal-productivity.jpg';
import t01 from '../../assets/lector/trails/t01-time.jpg';
import t02 from '../../assets/lector/trails/t02-communication.jpg';
import t03 from '../../assets/lector/trails/t03-digital-org.jpg';
import t04 from '../../assets/lector/trails/t04-processes.jpg';
import t05 from '../../assets/lector/trails/t05-meetings.jpg';
import t06 from '../../assets/lector/trails/t06-collaboration.jpg';
import t07 from '../../assets/lector/trails/t07-projects.jpg';
import t08 from '../../assets/lector/trails/t08-workflows.jpg';
import t09 from '../../assets/lector/trails/t09-leadership.jpg';
import t10 from '../../assets/lector/trails/t10-service.jpg';
import t11 from '../../assets/lector/trails/t11-accountability.jpg';

/**
 * Dados de exemplo das telas de Trilhas e Treinamentos do admin (listagens no padrão do Lector Live).
 * Títulos, ids e cargas horárias vêm do catálogo da vitrine (src/data/catalog.ts, só leitura);
 * o resto (categoria, descrição, data de criação, imagem, tipo, preço…) é complemento local do protótipo.
 * Itens sem `imagem` mostram o ícone de placeholder, como na referência.
 */

export interface ConteudoCategoria {
  /** Vai no hash: #trilhas/<id>, #treinamentos/<id>. */
  id: string;
  nome: string;
  subcategorias?: ConteudoCategoria[];
}

/** Busca recursiva de categoria/subcategoria/sub-subcategoria por id. */
export function encontrarCategoria(lista: ConteudoCategoria[], id: string): ConteudoCategoria | undefined {
  for (const c of lista) {
    if (c.id === id) return c;
    if (c.subcategorias) {
      const achado = encontrarCategoria(c.subcategorias, id);
      if (achado) return achado;
    }
  }
  return undefined;
}

/** Caminho completo até uma categoria (ex.: [Categoria, Subcategoria, Sub-subcategoria]). */
export function caminhoCategoria(lista: ConteudoCategoria[], id: string): ConteudoCategoria[] {
  for (const c of lista) {
    if (c.id === id) return [c];
    if (c.subcategorias) {
      const sub = caminhoCategoria(c.subcategorias, id);
      if (sub.length > 0) return [c, ...sub];
    }
  }
  return [];
}

export interface ConteudoBase {
  id: string;
  titulo: string;
  descricao: string;
  categoriaId: string;
  /** hh:mm:ss */
  cargaHoraria: string;
  /** aaaa-mm-dd (ordenação "Mais antigas" / "Mais recentes" e filtro de data). */
  criadoEm: string;
  imagem?: string;
}

export type Trilha = ConteudoBase;

export type TipoTreinamento = 'EAD' | 'SCORM' | 'Webconferência' | 'Presencial' | 'Híbrido';
export type StatusTreinamento = 'APPROVED' | 'DISAPPROVED';

export interface Treinamento extends ConteudoBase {
  idioma: 'Português' | 'Inglês' | 'Espanhol';
  tipo: TipoTreinamento;
  /** Em reais; 0 = gratuito. */
  preco: number;
  /** Função (cargo) a que o treinamento se destina — filtro "Escolha uma função de treinamento". */
  funcao: string;
  /** 0–100: barra de progresso no card. */
  progresso?: number;
  /** Faixa "Aprovado" / "Reprovado" no canto do card (nos dados de exemplo, sem barra de progresso junto:
   *  como na referência, o "100%" ficaria por cima da faixa). */
  status?: StatusTreinamento;
  /** Presencial/Híbrido: local (filtro "Cidade ou endereço...") e data do encontro (filtro "Data presencial"). */
  cidade?: string;
  dataPresencial?: string;
  /** "Outros filtros". */
  interessado?: boolean;
  aguardandoVaga?: boolean;
}

// ── Categorias (ordem alfabética, com subcategorias e sub-subcategorias em ramos) ──
export const TRILHA_CATEGORIAS: ConteudoCategoria[] = [
  {
    id: 'atendimento-ao-cliente',
    nome: 'Atendimento ao Cliente',
    subcategorias: [
      {
        id: 'atendimento-suporte-tecnico',
        nome: 'Suporte Técnico & SLA',
        subcategorias: [
          { id: 'atendimento-suporte-n1', nome: 'Triagem e Atendimento N1' },
          { id: 'atendimento-suporte-n2', nome: 'Diagnóstico Avançado N2' },
        ],
      },
      { id: 'atendimento-sucesso-cliente', nome: 'Sucesso do Cliente (CS)' },
    ],
  },
  {
    id: 'comercial-e-vendas',
    nome: 'Comercial e Vendas',
    subcategorias: [
      {
        id: 'comercial-prospeccao',
        nome: 'Prospecção & Pré-vendas',
        subcategorias: [
          { id: 'comercial-sdr-outbound', nome: 'Outbound e Cold Outreach' },
          { id: 'comercial-qualificacao', nome: 'Qualificação Consultiva' },
        ],
      },
      { id: 'comercial-negociacao', nome: 'Negociação e Fechamento' },
    ],
  },
  {
    id: 'compliance-e-seguranca',
    nome: 'Compliance e Segurança',
    subcategorias: [
      {
        id: 'compliance-normas',
        nome: 'Normas Regulamentadoras',
        subcategorias: [
          { id: 'compliance-nr1-psico', nome: 'NR-1 e Riscos Psicossociais' },
          { id: 'compliance-cipa-brigada', nome: 'CIPA e Brigada de Incêndio' },
        ],
      },
      { id: 'compliance-lgpd-seguranca', nome: 'LGPD e Segurança da Informação' },
    ],
  },
  {
    id: 'comunicacao',
    nome: 'Comunicação',
    subcategorias: [
      { id: 'comunicacao-assertiva', nome: 'Comunicação Assertiva' },
      { id: 'comunicacao-apresentacoes', nome: 'Apresentações Executivas' },
    ],
  },
  {
    id: 'cultura-organizacional',
    nome: 'Cultura Organizacional',
    subcategorias: [
      { id: 'cultura-onboarding', nome: 'Onboarding e Integração' },
      { id: 'cultura-diversidade', nome: 'Diversidade, Equidade e Inclusão' },
    ],
  },
  {
    id: 'gestao-e-lideranca',
    nome: 'Gestão e Liderança',
    subcategorias: [
      {
        id: 'gestao-pessoas',
        nome: 'Desenvolvimento de Pessoas',
        subcategorias: [
          { id: 'gestao-feedback-1on1', nome: 'Feedback Contínuo e 1:1' },
          { id: 'gestao-pdi-carreira', nome: 'PDI e Plano de Carreira' },
        ],
      },
      { id: 'gestao-projetos-okrs', nome: 'Projetos, Metas e OKRs' },
    ],
  },
  {
    id: 'processos-e-operacoes',
    nome: 'Processos e Operações',
    subcategorias: [
      { id: 'processos-bpm', nome: 'Mapeamento e Padronização (BPM)' },
      { id: 'processos-qualidade', nome: 'Melhoria Contínua e Qualidade' },
    ],
  },
  {
    id: 'produtividade',
    nome: 'Produtividade',
    subcategorias: [
      { id: 'produtividade-tempo', nome: 'Gestão do Tempo e Foco' },
      { id: 'produtividade-rotinas', nome: 'Rotinas Digitais e Automação' },
    ],
  },
];

export const TREINAMENTO_CATEGORIAS: ConteudoCategoria[] = [
  {
    id: 'atendimento',
    nome: 'Atendimento',
    subcategorias: [
      {
        id: 'atendimento-canais',
        nome: 'Canais de Atendimento',
        subcategorias: [
          { id: 'atendimento-chat-omnichannel', nome: 'Chat, WhatsApp e Omnichannel' },
          { id: 'atendimento-voz-escalonamento', nome: 'Atendimento por Voz e Escalonamento' },
        ],
      },
      { id: 'atendimento-humanizado', nome: 'Atendimento Humanizado' },
    ],
  },
  {
    id: 'compliance-e-nr',
    nome: 'Compliance e NR',
    subcategorias: [
      {
        id: 'compliance-nr-saude',
        nome: 'Saúde e Segurança no Trabalho',
        subcategorias: [
          { id: 'compliance-nr1-gestao', nome: 'NR-1 Riscos Psicossociais e Clima' },
          { id: 'compliance-primeiros-socorros', nome: 'Primeiros Socorros e Prevenção' },
        ],
      },
      { id: 'compliance-etica-lgpd', nome: 'Ética Corporativa e LGPD' },
    ],
  },
  {
    id: 'dados-e-relatorios',
    nome: 'Dados e Relatórios',
    subcategorias: [
      {
        id: 'dados-bi-analytics',
        nome: 'BI e Indicadores',
        subcategorias: [
          { id: 'dados-dashboards-kpi', nome: 'Dashboards Executivos e KPIs' },
          { id: 'dados-excel-avancado', nome: 'Excel Avançado e Tabelas Dinâmicas' },
        ],
      },
      { id: 'dados-governanca', nome: 'Governança e Qualidade de Dados' },
    ],
  },
  {
    id: 'desenvolvimento-pessoal',
    nome: 'Desenvolvimento Pessoal',
    subcategorias: [
      { id: 'desenvolvimento-inteligencia-emocional', nome: 'Inteligência Emocional' },
      { id: 'desenvolvimento-oratoria', nome: 'Oratória e Escuta Ativa' },
    ],
  },
  {
    id: 'ferramentas-digitais',
    nome: 'Ferramentas Digitais',
    subcategorias: [
      { id: 'ferramentas-colaboracao', nome: 'Colaboração e Documentação' },
      { id: 'ferramentas-gestao-tarefas', nome: 'Gestão de Tarefas e Fluxos' },
    ],
  },
  {
    id: 'inteligencia-artificial',
    nome: 'Inteligência Artificial',
    subcategorias: [
      {
        id: 'ia-aplicada-negocios',
        nome: 'IA Aplicada aos Negócios',
        subcategorias: [
          { id: 'ia-engenharia-prompts', nome: 'Engenharia de Prompts e Copilotos' },
          { id: 'ia-agentes-automacao', nome: 'Agentes Autônomos, MCPs e Automação' },
        ],
      },
      { id: 'ia-governanca-privacidade', nome: 'IA Corporativa Segura e LGPD' },
    ],
  },
  {
    id: 'produtividade',
    nome: 'Produtividade',
    subcategorias: [
      { id: 'produtividade-gestao-tempo', nome: 'Gestão do Tempo e Priorização' },
      { id: 'produtividade-reunioes', nome: 'Reuniões Objetivas e Decisões' },
    ],
  },
];

export const TIPOS_TREINAMENTO: TipoTreinamento[] = ['EAD', 'SCORM', 'Webconferência', 'Presencial', 'Híbrido'];
export const FUNCOES_TREINAMENTO = ['Atendimento', 'Comercial', 'Gestão', 'Operações', 'Recursos Humanos', 'Tecnologia'];

// ── Trilhas ──────────────────────────────────────────────────────────
type TrilhaMeta = Omit<Trilha, 'id' | 'titulo' | 'cargaHoraria'>;

const TRILHA_META: Record<string, TrilhaMeta> = {
  't1-0': { categoriaId: 'produtividade', criadoEm: '2025-02-10', imagem: t01, descricao: 'Técnicas para organizar a agenda, definir prioridades e proteger o tempo de foco.' },
  't1-1': { categoriaId: 'comunicacao', criadoEm: '2025-03-04', imagem: t02, descricao: 'Comunicação clara e objetiva em e-mails, apresentações e conversas do dia a dia.' },
  't1-2': { categoriaId: 'produtividade', criadoEm: '2025-04-22', imagem: t03, descricao: 'Ferramentas e rotinas digitais para organizar tarefas, arquivos e informações.' },
  't1-3': { categoriaId: 'processos-e-operacoes', criadoEm: '2025-05-15', imagem: t04, descricao: 'Mapeamento, padronização e melhoria contínua dos processos da operação.' },
  't1-4': { categoriaId: 'comunicacao', criadoEm: '2025-06-30', imagem: t05, descricao: 'Pautas, papéis e acompanhamento de decisões para reuniões mais curtas e úteis.' },
  't1-5': { categoriaId: 'cultura-organizacional', criadoEm: '2025-08-12', imagem: t06, descricao: 'Práticas de colaboração, alinhamento de metas e confiança entre equipes.' },
  't1-6': { categoriaId: 'gestao-e-lideranca', criadoEm: '2025-09-03', imagem: t07, descricao: 'Planejamento, execução e controle de projetos em times corporativos.' },
  't1-7': { categoriaId: 'processos-e-operacoes', criadoEm: '2025-10-21', imagem: t08, descricao: 'Organização de demandas, filas de trabalho e automação de fluxos.' },
  't1-8': { categoriaId: 'gestao-e-lideranca', criadoEm: '2025-12-01', imagem: t09, descricao: 'Liderança, feedback e gestão de desempenho para equipes de alta performance.' },
  't1-9': { categoriaId: 'atendimento-ao-cliente', criadoEm: '2026-01-19', imagem: t10, descricao: 'Canais, técnicas e indicadores para um atendimento consistente e humano.' },
  't1-10': { categoriaId: 'cultura-organizacional', criadoEm: '2026-03-09', imagem: t11, descricao: 'Metas, responsabilidade e hábitos que sustentam uma cultura de resultado.' },
};

/** Trilhas que não estão na vitrine (sem imagem: mostram o placeholder). */
const TRILHAS_EXTRAS: Trilha[] = [
  { id: 'tr-onboarding', titulo: 'Trilha Onboarding de Novos Colaboradores', cargaHoraria: '04:30:00', categoriaId: 'cultura-organizacional', criadoEm: '2026-04-14', descricao: 'Primeiros passos na empresa: cultura, políticas, ferramentas e pessoas-chave.' },
  { id: 'tr-seguranca-info', titulo: 'Trilha Segurança da Informação e LGPD', cargaHoraria: '06:10:00', categoriaId: 'compliance-e-seguranca', criadoEm: '2026-05-06', descricao: 'Proteção de dados, senhas, phishing e as obrigações da LGPD no dia a dia.' },
  { id: 'tr-vendas', titulo: 'Trilha Vendas Consultivas', cargaHoraria: '07:20:00', categoriaId: 'comercial-e-vendas', criadoEm: '2026-06-23', descricao: 'Diagnóstico, proposta de valor e negociação em vendas complexas.' },
  { id: 'tr-nr1', titulo: 'Trilha Saúde Mental e NR-1', cargaHoraria: '05:00:00', categoriaId: 'compliance-e-seguranca', criadoEm: '2026-08-04', descricao: 'Riscos psicossociais, prevenção e o papel da liderança segundo a NR-1.' },
  { id: 'tr-novos-lideres', titulo: 'Trilha Formação de Novos Líderes', cargaHoraria: '12:00:00', categoriaId: 'gestao-e-lideranca', criadoEm: '2026-09-29', descricao: 'Da gestão de tarefas à gestão de pessoas: os fundamentos da primeira liderança.' },
];

export const TRILHAS: Trilha[] = [
  ...CATALOG_TRAILS.flatMap((t) => {
    const meta = TRILHA_META[t.id];
    return meta ? [{ id: t.id, titulo: t.title, cargaHoraria: t.duration, ...meta }] : [];
  }),
  ...TRILHAS_EXTRAS,
];

// ── Treinamentos ─────────────────────────────────────────────────────
type TreinamentoMeta = Omit<Treinamento, 'id' | 'titulo' | 'cargaHoraria'>;

const TREINAMENTO_META: Record<string, TreinamentoMeta> = {
  'a1-0': { categoriaId: 'inteligencia-artificial', criadoEm: '2025-01-27', imagem: c01, idioma: 'Português', tipo: 'EAD', preco: 0, funcao: 'Gestão', status: 'APPROVED', descricao: 'Conceitos de IA e como aplicá-los a decisões e processos do negócio.' },
  'a1-1': { categoriaId: 'inteligencia-artificial', criadoEm: '2025-03-18', imagem: c02, idioma: 'Português', tipo: 'SCORM', preco: 0, funcao: 'Operações', progresso: 75, descricao: 'Prompts e fluxos com ChatGPT para ganhar tempo em tarefas recorrentes.' },
  'a1-2': { categoriaId: 'inteligencia-artificial', criadoEm: '2025-04-08', imagem: c03, idioma: 'Português', tipo: 'EAD', preco: 149.9, funcao: 'Tecnologia', descricao: 'Automação de rotinas com IA: do mapeamento do processo à implantação.' },
  'a1-3': { categoriaId: 'produtividade', criadoEm: '2025-05-29', imagem: c04, idioma: 'Português', tipo: 'Webconferência', preco: 0, funcao: 'Gestão', progresso: 40, descricao: 'Agenda, foco e priorização com o apoio de ferramentas de IA.' },
  'a1-4': { categoriaId: 'inteligencia-artificial', criadoEm: '2025-07-02', imagem: c05, idioma: 'Português', tipo: 'EAD', preco: 99.9, funcao: 'Comercial', status: 'DISAPPROVED', descricao: 'Criação de textos, imagens e roteiros com IA, com revisão e ética.' },
  'a1-5': { categoriaId: 'ferramentas-digitais', criadoEm: '2025-08-19', imagem: c06, idioma: 'Português', tipo: 'EAD', preco: 89.9, funcao: 'Operações', descricao: 'Fórmulas, análises e automações no Excel com recursos de IA.' },
  'a1-6': { categoriaId: 'ferramentas-digitais', criadoEm: '2025-09-24', imagem: c07, idioma: 'Português', tipo: 'SCORM', preco: 0, funcao: 'Recursos Humanos', descricao: 'Bases, páginas e modelos no Notion para organizar o trabalho do time.' },
  'a1-7': { categoriaId: 'inteligencia-artificial', criadoEm: '2025-11-11', imagem: c08, idioma: 'Português', tipo: 'Webconferência', preco: 199, funcao: 'Tecnologia', progresso: 20, descricao: 'Estruturas de prompt, contexto e avaliação de respostas para uso profissional.' },
  'a1-8': { categoriaId: 'atendimento', criadoEm: '2026-01-06', imagem: c09, idioma: 'Português', tipo: 'EAD', preco: 0, funcao: 'Atendimento', descricao: 'Chatbots e assistentes virtuais no atendimento e no suporte ao cliente.' },
  'a1-9': { categoriaId: 'dados-e-relatorios', criadoEm: '2026-02-17', imagem: c10, idioma: 'Português', tipo: 'EAD', preco: 129.9, funcao: 'Gestão', status: 'APPROVED', descricao: 'Indicadores, painéis e relatórios gerados e explicados com IA.' },
  'a1-10': { categoriaId: 'produtividade', criadoEm: '2026-03-24', imagem: c11, idioma: 'Português', tipo: 'Híbrido', preco: 0, funcao: 'Recursos Humanos', cidade: 'Curitiba - PR', dataPresencial: '2026-11-25', descricao: 'Sistemas pessoais de produtividade: captura, revisão semanal e hábitos.' },
};

/** Treinamentos que não estão na vitrine (sem imagem: mostram o placeholder). */
const TREINAMENTOS_EXTRAS: Treinamento[] = [
  { id: 'tn-nr1', titulo: 'NR-1: Gerenciamento de Riscos Psicossociais', cargaHoraria: '01:30:00', categoriaId: 'compliance-e-nr', criadoEm: '2026-04-02', idioma: 'Português', tipo: 'EAD', preco: 0, funcao: 'Gestão', descricao: 'O que muda com a NR-1 e como identificar e tratar riscos psicossociais.' },
  { id: 'tn-lgpd', titulo: 'LGPD na Prática', cargaHoraria: '02:00:00', categoriaId: 'compliance-e-nr', criadoEm: '2025-06-10', idioma: 'Português', tipo: 'SCORM', preco: 0, funcao: 'Tecnologia', progresso: 60, descricao: 'Bases legais, direitos do titular e cuidados com dados pessoais no dia a dia.' },
  { id: 'tn-brigada', titulo: 'Brigada de Incêndio', cargaHoraria: '08:00:00', categoriaId: 'compliance-e-nr', criadoEm: '2026-05-12', idioma: 'Português', tipo: 'Presencial', preco: 0, funcao: 'Operações', cidade: 'São Paulo - SP', dataPresencial: '2026-11-10', aguardandoVaga: true, descricao: 'Prevenção e combate a princípios de incêndio, abandono de área e primeiros passos.' },
  { id: 'tn-socorros', titulo: 'Primeiros Socorros no Ambiente de Trabalho', cargaHoraria: '04:00:00', categoriaId: 'compliance-e-nr', criadoEm: '2026-06-01', idioma: 'Português', tipo: 'Presencial', preco: 0, funcao: 'Operações', cidade: 'Campinas - SP', dataPresencial: '2026-10-28', interessado: true, status: 'APPROVED', descricao: 'Atendimento inicial a emergências até a chegada do socorro especializado.' },
  { id: 'tn-powerbi', titulo: 'Power BI Essencial', cargaHoraria: '06:00:00', categoriaId: 'dados-e-relatorios', criadoEm: '2025-10-07', idioma: 'Português', tipo: 'EAD', preco: 249.9, funcao: 'Gestão', progresso: 85, descricao: 'Importação, modelagem e visualização de dados em painéis do Power BI.' },
  { id: 'tn-excel', titulo: 'Excel Avançado: Tabelas Dinâmicas', cargaHoraria: '03:30:00', categoriaId: 'ferramentas-digitais', criadoEm: '2025-12-15', idioma: 'Português', tipo: 'EAD', preco: 79.9, funcao: 'Operações', status: 'DISAPPROVED', descricao: 'Tabelas e gráficos dinâmicos, segmentações e análise de grandes planilhas.' },
  { id: 'tn-humanizado', titulo: 'Atendimento Humanizado', cargaHoraria: '02:15:00', categoriaId: 'atendimento', criadoEm: '2026-02-03', idioma: 'Português', tipo: 'Webconferência', preco: 0, funcao: 'Atendimento', descricao: 'Escuta ativa, empatia e linguagem positiva em todos os canais.' },
  { id: 'tn-negociacao', titulo: 'Técnicas de Negociação', cargaHoraria: '06:00:00', categoriaId: 'desenvolvimento-pessoal', criadoEm: '2026-07-07', idioma: 'Português', tipo: 'Presencial', preco: 390, funcao: 'Comercial', cidade: 'Belo Horizonte - MG', dataPresencial: '2026-12-02', interessado: true, descricao: 'Preparação, concessões e fechamento em negociações ganha-ganha.' },
  { id: 'tn-oratoria', titulo: 'Oratória e Apresentações de Impacto', cargaHoraria: '05:00:00', categoriaId: 'desenvolvimento-pessoal', criadoEm: '2026-08-18', idioma: 'Português', tipo: 'Híbrido', preco: 290, funcao: 'Comercial', cidade: 'Rio de Janeiro - RJ', dataPresencial: '2026-11-18', descricao: 'Voz, postura e roteiro para apresentar com segurança e clareza.' },
  { id: 'tn-ingles', titulo: 'Inglês para Reuniões de Negócios', cargaHoraria: '10:00:00', categoriaId: 'desenvolvimento-pessoal', criadoEm: '2025-09-09', idioma: 'Inglês', tipo: 'Webconferência', preco: 390, funcao: 'Comercial', progresso: 35, descricao: 'Vocabulário e expressões para conduzir reuniões e calls em inglês.' },
  { id: 'tn-espanol', titulo: 'Español para Atención al Cliente', cargaHoraria: '04:00:00', categoriaId: 'atendimento', criadoEm: '2026-09-15', idioma: 'Espanhol', tipo: 'EAD', preco: 0, funcao: 'Atendimento', descricao: 'Expressões e roteiros de atendimento para clientes hispanofalantes.' },
  { id: 'tn-feedback', titulo: 'Feedback e Conversas Difíceis', cargaHoraria: '01:45:00', categoriaId: 'desenvolvimento-pessoal', criadoEm: '2026-10-01', idioma: 'Português', tipo: 'Webconferência', preco: 0, funcao: 'Gestão', aguardandoVaga: true, descricao: 'Como dar e receber feedback e conduzir conversas difíceis com respeito.' },
  { id: 'tn-integracao', titulo: 'Integração de Novos Colaboradores', cargaHoraria: '03:00:00', categoriaId: 'desenvolvimento-pessoal', criadoEm: '2026-10-08', idioma: 'Português', tipo: 'Presencial', preco: 0, funcao: 'Recursos Humanos', cidade: 'São Paulo - SP', dataPresencial: '2026-10-20', descricao: 'Encontro de boas-vindas: história, valores, benefícios e ferramentas da empresa.' },
];

export const TREINAMENTOS: Treinamento[] = [
  ...CATALOG_COURSES.flatMap((c) => {
    const meta = TREINAMENTO_META[c.id];
    return meta ? [{ id: c.id, titulo: c.title, cargaHoraria: c.duration, ...meta }] : [];
  }),
  ...TREINAMENTOS_EXTRAS,
];

/** R$ 1.234,56 ou "Gratuito". */
export const formatPreco = (v: number) =>
  v > 0 ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Gratuito';
