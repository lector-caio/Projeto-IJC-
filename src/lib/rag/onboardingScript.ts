/**
 * onboardingScript.ts — Roteiro de boas-vindas da Lívia no primeiro acesso.
 *
 * Ordem: boas-vindas → nome → cargo → setor → apresentação da Lector →
 * diagnóstico de gaps → jornada personalizada. Toda conversa nova começa
 * pelas boas-vindas.
 */

export type OnboardingStep = 'boas_vindas' | 'nome' | 'cargo' | 'setor' | 'apresentacao' | 'concluido';

export interface OnboardingMessage {
  text: string;
  type?: 'options' | 'select';
  options?: { label: string; action: string }[];
  selectOptions?: string[];
}

export const SETORES = [
  'T&D',
  'RH',
  'DHO',
  'Vendas',
  'Projetos',
  'Marketing',
  'Qualidade',
  'Compras / Suprimentos',
  'Administrativo / Financeiro',
  'Compliance',
  'TI',
  'Outro',
];

/** Guarda cargo e setor informados no roteiro (para personalizar o atendimento). */
export function storeLeadProfile(data: { cargo?: string; setor?: string }): void {
  try {
    if (data.cargo) localStorage.setItem('lector_user_cargo', data.cargo);
    if (data.setor) localStorage.setItem('lector_user_setor', data.setor);
  } catch (_) {}
}

/** "maria clara" → "Maria Clara" */
export function formatPersonName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => (w.length > 2 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

const normalize = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

const QUESTION_START =
  /^(como|qual|quais|quanto|quanta|quantos|quantas|quando|onde|quem|por ?que|pq|o que|oq|vcs|voces|voce|tem|existe|pode|posso|consigo|da pra|da para|gostaria|quero|preciso|me (fala|explica|conta|passa|mostra)|e se|sera|isso|a lector|a plataforma)\b/;

const REFUSAL =
  /^(prefiro nao|nao quero|nao vou (dizer|falar|informar|responder)|nao (preciso|precisa|e necessario) (dizer|informar)|pula|pular|passa|proxim|sem nome|anonim|segredo|nao interessa)/;
const UNSURE_SETOR = /^(nao sei|sei la|varios|varias|de tudo|um pouco de tudo|faco de tudo|todos|todas|nenhum|meio que)/;

export type OnboardingAnswer =
  | { kind: 'answer'; value: string }
  | { kind: 'skip' }
  | { kind: 'question' };

/**
 * Interpreta o que a pessoa digitou numa etapa do roteiro:
 *  - answer:   o dado pedido (já limpo: "meu nome é Ana" → "Ana");
 *  - skip:     não quer responder ("prefiro não dizer") → segue sem o dado;
 *  - question: é uma dúvida ou comentário longo → responde e oferece voltar.
 */
export function parseOnboardingAnswer(step: OnboardingStep, text: string): OnboardingAnswer {
  const t = normalize(text);
  if (REFUSAL.test(t)) return { kind: 'skip' };
  if (step === 'setor') {
    const exact = SETORES.find((s) => normalize(s) === t);
    if (exact) return { kind: 'answer', value: exact };
  }
  if (text.includes('?') || QUESTION_START.test(t)) return { kind: 'question' };

  if (step === 'nome') {
    const cleaned = text
      .trim()
      .replace(/^(oi|ola|olá)[,!\s]+/i, '')
      .replace(/^(meu nome (é|e)|me chamo|pode me chamar de|sou (o|a)|aqui (é|e) (o|a)|eu sou (o|a)?)\s+/i, '')
      .replace(/[.!]+$/, '')
      .trim();
    const words = cleaned.split(/\s+/).filter(Boolean);
    const looksLikeName = words.length >= 1 && words.length <= 4 && !/\d/.test(cleaned);
    return looksLikeName ? { kind: 'answer', value: cleaned } : { kind: 'question' };
  }
  if (step === 'cargo') {
    const cleaned = text.trim().replace(/^(eu )?(sou|trabalho como|atuo como)\s+((o|a|um|uma)\s+)?/i, '').replace(/[.!]+$/, '').trim();
    return cleaned.split(/\s+/).length <= 8 ? { kind: 'answer', value: cleaned } : { kind: 'question' };
  }
  if (step === 'setor') {
    if (UNSURE_SETOR.test(t)) return { kind: 'answer', value: 'Outro' };
    return t.split(' ').length <= 4 ? { kind: 'answer', value: text.trim() } : { kind: 'question' };
  }
  return { kind: 'question' };
}

/** Botões depois de responder uma dúvida que interrompeu o roteiro. */
export const INTERRUPTION_OPTIONS = [
  { label: '📅 Agendar demonstração', action: 'agendar_reuniao' },
  { label: '↩️ Voltar ao menu principal', action: 'onb_voltar' },
];

/** Botões que encerram o roteiro e cada apresentação de solução. */
export const END_OPTIONS = [
  { label: '📅 Agendar demonstração', action: 'agendar_reuniao' },
  { label: '👀 Fazer tour pela plataforma', action: 'fazer_tour' },
  { label: '🔎 Conhecer outras soluções', action: 'onb_solucoes' },
];

export const SOLUCOES: Record<string, { label: string; text: string }> = {
  lms: {
    label: '🎓 LMS',
    text:
      '**LMS — Learning Management System**\n\n' +
      'O LMS da Lector é o ambiente onde sua empresa pode centralizar, organizar e acompanhar toda a jornada de aprendizagem dos colaboradores.\n\n' +
      'Com ele, você pode criar e disponibilizar treinamentos, organizar trilhas de aprendizagem, acompanhar o progresso dos colaboradores e ter uma visão completa dos resultados.\n\n' +
      'Tudo isso integrado às demais soluções da Lector.',
  },
  rede_social: {
    label: '💬 Rede Social Corporativa',
    text:
      '**Rede Social Corporativa**\n\n' +
      'Transforme a comunicação e a colaboração entre as pessoas em uma experiência mais dinâmica.\n\n' +
      'A Rede Social Corporativa da Lector permite criar um ambiente para compartilhar conhecimento, promover interação, comunicação e engajamento entre os colaboradores.\n\n' +
      'E tudo isso conectado ao ecossistema de desenvolvimento da Lector.',
  },
  webconferencia: {
    label: '🎥 Webconferência',
    text:
      '**Webconferência**\n\n' +
      'Leve encontros, aulas, treinamentos e eventos para dentro da sua plataforma.\n\n' +
      'A solução de Webconferência permite realizar experiências de aprendizagem e comunicação online, conectando pessoas de diferentes locais.',
  },
  autoria: {
    label: '✍️ Ferramenta de Autoria',
    text:
      '**Ferramenta de Autoria**\n\n' +
      'Crie conteúdos de aprendizagem de forma mais simples e estruturada.\n\n' +
      'A Ferramenta de Autoria permite que sua empresa transforme conhecimento interno em conteúdos e experiências de aprendizagem, ajudando a disseminar conhecimento de forma escalável.',
  },
  talentos: {
    label: '🧑‍💼 Gestão de Talentos',
    text:
      '**Gestão de Talentos**\n\n' +
      'Desenvolver pessoas também significa acompanhar suas competências, potencial e evolução.\n\n' +
      'Com a Gestão de Talentos, sua empresa pode centralizar informações e processos relacionados ao desenvolvimento das pessoas, conectando talento, competências e estratégia.',
  },
  documentos: {
    label: '📄 Gestão de Documentos',
    text:
      '**Gestão de Documentos**\n\n' +
      'Centralize os documentos importantes da sua empresa e facilite o acesso ao conhecimento.\n\n' +
      'A solução ajuda a organizar, disponibilizar e gerenciar documentos, mantendo as informações importantes mais acessíveis para as pessoas que precisam delas.',
  },
  ia: {
    label: '🤖 Inteligência Artificial',
    text:
      '**Inteligência Artificial nativa**\n\n' +
      'A Inteligência Artificial já faz parte da Lector.\n\n' +
      'Ela pode apoiar sua empresa na identificação de gaps de conhecimento, personalização das jornadas de desenvolvimento e transformação do conhecimento em experiências mais relevantes para cada colaborador.\n\n' +
      'O objetivo é usar IA não apenas como uma ferramenta isolada, mas como parte da estratégia de desenvolvimento de pessoas.',
  },
};

export const ONBOARDING = {
  boasVindas: (): OnboardingMessage[] => [
    {
      text: 'Olá! Seja bem-vindo à Lector! 👋\n\nPosso te apresentar todas as funcionalidades e soluções da Lector?',
      type: 'options',
      options: [{ label: 'Claro! Vamos lá!', action: 'onb_iniciar' }],
    },
  ],

  nome: (): OnboardingMessage[] => [{ text: 'Qual é o seu nome?' }],

  cargoSemNome: (): OnboardingMessage[] => [
    { text: 'Sem problemas! 😊' },
    { text: 'E qual é o seu cargo?' },
  ],

  cargo: (nome: string): OnboardingMessage[] => [
    { text: `Prazer, ${nome}!` },
    { text: `${nome}, qual é o seu cargo?` },
  ],

  setor: (): OnboardingMessage[] => [
    { text: 'E em qual setor você atua?', type: 'select', selectOptions: SETORES },
  ],

  setorSemCargo: (): OnboardingMessage[] => [
    { text: 'Tudo bem!' },
    { text: 'E em qual setor você atua?', type: 'select', selectOptions: SETORES },
  ],

  apresentacao: (nome: string): OnboardingMessage[] => [
    { text: nome ? `Maravilha, ${nome}!` : 'Maravilha!' },
    {
      text:
        'A Lector é uma plataforma com **mais de 20 anos de mercado** e já impactou milhares de pessoas, transformando conhecimento em resultado real.\n\n' +
        'Somos uma plataforma que reúne todas as ferramentas que sua empresa precisa para treinar e desenvolver pessoas:\n' +
        '• LMS\n• Rede Social Corporativa\n• Webconferência\n• Ferramenta de Autoria\n• Gestão de Talentos\n• Gestão de Documentos\n• Inteligência Artificial nativa',
      type: 'options',
      options: [{ label: 'Quero conhecer mais!', action: 'onb_conhecer_mais' }],
    },
  ],

  diagnosticoEJornada: (): OnboardingMessage[] => [
    {
      text:
        'Antes de desenvolver pessoas, precisamos compreender profundamente o negócio.\n\n' +
        'Porque o verdadeiro resultado não é um certificado.\nÉ uma empresa inteira evoluindo, competência por competência.\n\n' +
        'A Lector começa realizando um **Diagnóstico de Gaps de Conhecimento**, completamente contextualizado ao seu negócio.\n\n' +
        'Nossa equipe, junto com nossa IA, analisa processos, cargos, documentos, normas, objetivos estratégicos e competências essenciais para identificar, colaborador por colaborador, quais conhecimentos impulsionam resultados e quais lacunas ainda limitam sua performance.\n\n' +
        'Não existem avaliações genéricas.\nCada diagnóstico reflete a realidade da sua operação.',
    },
    {
      text:
        'Depois do diagnóstico, cada colaborador recebe uma **jornada personalizada**, construída para fechar seus próprios gaps de conhecimento.\n\n' +
        'O aprendizado deixa de ser uma obrigação e passa a fazer sentido, porque cada pessoa entende onde pode evoluir e como isso impacta sua carreira.\n\n' +
        'Para a empresa, isso significa equipes mais preparadas, investimentos mais inteligentes e uma cultura de aprendizado que gera resultados reais.',
      type: 'options',
      options: END_OPTIONS,
    },
  ],

  menuSolucoes: (): OnboardingMessage[] => [
    {
      text: 'Qual solução da Lector você quer conhecer melhor?',
      type: 'options',
      options: Object.entries(SOLUCOES).map(([id, s]) => ({ label: s.label, action: `sol_${id}` })),
    },
  ],

  /** Retoma o roteiro no ponto em que a pessoa parou (ou mostra o menu principal). */
  retomar: (step: OnboardingStep, nome: string): OnboardingMessage[] => {
    const primeiro = nome.split(' ')[0];
    switch (step) {
      case 'boas_vindas':
        return ONBOARDING.boasVindas();
      case 'nome':
        return ONBOARDING.nome();
      case 'cargo':
        return [{ text: `${primeiro ? `${primeiro}, q` : 'Q'}ual é o seu cargo?` }];
      case 'setor':
        return ONBOARDING.setor();
      case 'apresentacao':
        return ONBOARDING.apresentacao(primeiro).slice(1);
      default:
        return [{ text: 'Como posso te ajudar agora?', type: 'options', options: END_OPTIONS }];
    }
  },

  solucao: (id: string): OnboardingMessage[] => {
    const s = SOLUCOES[id];
    return s ? [{ text: s.text, type: 'options', options: END_OPTIONS }] : [];
  },
};
