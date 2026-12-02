/**
 * demoFlow.ts — Motor Guiado do Fluxo de Demonstração (15 min) da Lívia
 *
 * Ordem:
 * Agendar demonstração → Confirmar nome → Confirmar e-mail → Quantidade de
 * Colaboradores → Objetivo → Enviar lead → Confirmar ao usuário.
 * Reaproveita informações previamente identificadas na conversa (nome/e-mail
 * já capturados naturalmente pela Lívia, ou vindos do login) para perguntar
 * apenas o que ainda falta.
 */

import { getStoredUserEmail, getStoredUserName, setStoredUserData } from '../userProfile';

const DEFAULT_NAME_PLACEHOLDER = 'Aluno';

export interface DemoFlowState {
  step:
    | 'IDLE'
    | 'CONFIRM_NAME'
    | 'WAITING_NAME_INPUT'
    | 'CONFIRM_EMAIL'
    | 'WAITING_EMAIL_INPUT'
    | 'SELECT_SIZE'
    | 'SELECT_OBJECTIVE'
    | 'COMPLETED';
  nome: string;
  email: string;
  objetivo: string;
  colaboradores: string;
  interesse: string;
  resumo: string;
}

export interface DemoStepResult {
  text: string;
  type?: 'text' | 'options' | 'schedule_card';
  options?: { label: string; action: string }[];
  nextState: DemoFlowState;
  isComplete?: boolean;
  leadData?: {
    nome: string;
    email: string;
    objetivo: string;
    colaboradores: string;
    interesse: string;
    resumo: string;
    timestamp: string;
    destinatarios: string[];
  };
}

export const DEMO_OBJECTIVE_OPTIONS = [
  { label: 'Gestão de treinamentos', action: 'demo_obj_Gestão de treinamentos' },
  { label: 'Desenvolvimento de colaboradores', action: 'demo_obj_Desenvolvimento de colaboradores' },
  { label: 'Gestão de documentos', action: 'demo_obj_Gestão de documentos' },
  { label: 'Gestão de talentos', action: 'demo_obj_Gestão de talentos' },
  { label: 'Usar IA para conhecimento', action: 'demo_obj_Usar IA para conhecimento' },
  { label: 'Conhecer a plataforma', action: 'demo_obj_Conhecer a plataforma' },
  { label: 'Outro', action: 'demo_obj_Outro' },
];

export const DEMO_SIZE_OPTIONS = [
  { label: 'Até 50', action: 'demo_size_Até 50' },
  { label: '51 a 200', action: 'demo_size_51 a 200' },
  { label: '201 a 500', action: 'demo_size_201 a 500' },
  { label: '501 a 1.000', action: 'demo_size_501 a 1.000' },
  { label: 'Mais de 1.000', action: 'demo_size_Mais de 1.000' },
];

export const RECIPIENT_EMAILS = ['comercial@lectortec.com.br', 'gcaio98406@gmail.com'];

export function createInitialDemoState(): DemoFlowState {
  return {
    step: 'IDLE',
    nome: getStoredUserName() || DEFAULT_NAME_PLACEHOLDER,
    email: getStoredUserEmail() || 'aluno@empresa.com.br',
    objetivo: '',
    colaboradores: '',
    interesse: 'Plataforma Lector & Educação Corporativa',
    resumo: '',
  };
}

/**
 * Envia o lead capturado para o backend / localStorage / webhooks
 */
export async function dispatchLeadNotification(leadData: any) {
  try {
    const existing = JSON.parse(localStorage.getItem('lector_captured_leads') || '[]');
    existing.push(leadData);
    localStorage.setItem('lector_captured_leads', JSON.stringify(existing));

    if (typeof window !== 'undefined' && (window as any).fetch) {
      fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadData)
      }).catch(() => {});
    }
  } catch (e) {
    console.error('Erro ao salvar lead:', e);
  }
}

/**
 * Inicia ou avança o fluxo de agendamento de demonstração
 */
export function processDemoStep(
  state: DemoFlowState,
  actionOrText: string,
  chatHistoryText: string = ''
): DemoStepResult {
  const normInput = actionOrText.toLowerCase().trim();

  // ── INÍCIO DO FLUXO (agendar_reuniao ou clique inicial) ──
  if (actionOrText === 'agendar_reuniao' || state.step === 'IDLE') {
    const nome = state.nome || getStoredUserName();
    const email = state.email || getStoredUserEmail();

    // Nome, e-mail, colaboradores e objetivo são sempre perguntados
    // explicitamente pelo fluxo abaixo — nada aqui tenta "adivinhar" essas
    // respostas vasculhando o histórico do chat, porque as próprias
    // mensagens da Lívia mencionam termos como "treinamento" o tempo todo e
    // geravam falso positivo, pulando a pergunta sem o usuário responder.
    const nextState: DemoFlowState = {
      ...state,
      nome,
      email,
      interesse: state.interesse || 'Plataforma Lector & Treinamentos',
      resumo: chatHistoryText || 'Interesse em agendar demonstração de 15 minutos.'
    };

    // 1. Passo: Confirmar nome (só se ainda não sabemos o nome real da pessoa)
    if (!nome || nome === DEFAULT_NAME_PLACEHOLDER) {
      return {
        text: 'Perfeito! Vamos agendar sua demonstração de 15 minutos. 😊\n\nAntes de continuar, como posso te chamar?',
        nextState: { ...nextState, step: 'WAITING_NAME_INPUT' }
      };
    }

    return confirmEmailStep(nextState);
  }

  // ── PASSO 1: NOME ──
  if (state.step === 'WAITING_NAME_INPUT') {
    const nome = actionOrText.trim();
    if (nome.length < 2 || nome.length > 60) {
      return {
        text: 'Não peguei bem seu nome — pode digitar novamente?',
        nextState: state
      };
    }
    setStoredUserData(nome, undefined);
    return confirmEmailStep({ ...state, nome });
  }

  // ── PASSO 2: CONFIRMAÇÃO DE E-MAIL ──
  if (state.step === 'CONFIRM_EMAIL') {
    if (actionOrText === 'demo_email_yes' || normInput === 'sim' || normInput.includes('usar este') || normInput.includes('sim, usar')) {
      return advanceAfterEmailConfirmed(state);
    } else if (actionOrText === 'demo_email_change' || normInput.includes('alterar')) {
      return {
        text: 'Por favor, digite o e-mail que deseja utilizar para o contato:',
        nextState: { ...state, step: 'WAITING_EMAIL_INPUT' }
      };
    } else {
      return confirmEmailStep(state);
    }
  }

  // ── PASSO 2.1: DIGITAÇÃO DE NOVO E-MAIL ──
  if (state.step === 'WAITING_EMAIL_INPUT') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(normInput)) {
      const updatedEmail = normInput.toLowerCase().trim();
      setStoredUserData(state.nome, updatedEmail);
      const updatedState = { ...state, email: updatedEmail };
      return advanceAfterEmailConfirmed(updatedState);
    } else {
      return {
        text: 'Desculpe, não consegui validar esse e-mail. Por favor, digite um e-mail válido (exemplo: usuario@empresa.com.br):',
        nextState: state
      };
    }
  }

  // ── PASSO 3: QUANTIDADE DE COLABORADORES ──
  if (state.step === 'SELECT_SIZE') {
    if (actionOrText.startsWith('demo_size_')) {
      const selectedSize = actionOrText.replace('demo_size_', '');
      const updatedState: DemoFlowState = { ...state, colaboradores: selectedSize };
      return advanceAfterSizeSet(updatedState);
    }

    const match = DEMO_SIZE_OPTIONS.find(o => normInput.includes(o.label.toLowerCase()));
    if (match) {
      const updatedState: DemoFlowState = { ...state, colaboradores: match.label };
      return advanceAfterSizeSet(updatedState);
    }

    return {
      text: 'Desculpe, não consegui identificar a quantidade. Para continuar, escolha uma das opções acima.',
      options: DEMO_SIZE_OPTIONS,
      nextState: state
    };
  }

  // ── PASSO 4: SELEÇÃO DE OBJETIVO ──
  if (state.step === 'SELECT_OBJECTIVE') {
    if (actionOrText.startsWith('demo_obj_')) {
      const selectedObj = actionOrText.replace('demo_obj_', '');
      const updatedState: DemoFlowState = { ...state, objetivo: selectedObj };
      return finalizeDemoBooking(updatedState);
    }

    const match = DEMO_OBJECTIVE_OPTIONS.find(o => normInput.includes(o.label.toLowerCase()));
    if (match) {
      const updatedState: DemoFlowState = { ...state, objetivo: match.label };
      return finalizeDemoBooking(updatedState);
    }

    return {
      text: 'Desculpe, não consegui entender sua resposta. Para continuar, escolha uma das opções acima.',
      options: DEMO_OBJECTIVE_OPTIONS,
      nextState: state
    };
  }

  // Fallback seguro
  return {
    text: 'Como posso te ajudar?',
    nextState: { ...state, step: 'IDLE' }
  };
}

function confirmEmailStep(state: DemoFlowState): DemoStepResult {
  return {
    text: `Prazer, ${state.nome}! 😊\n\nEncontrei este e-mail cadastrado na sua conta:\n\n**${state.email}**\n\nPodemos usar este e-mail para o contato?`,
    options: [
      { label: 'Sim, usar este e-mail', action: 'demo_email_yes' },
      { label: 'Alterar e-mail', action: 'demo_email_change' }
    ],
    nextState: { ...state, step: 'CONFIRM_EMAIL' }
  };
}

function advanceAfterEmailConfirmed(state: DemoFlowState): DemoStepResult {
  // Se colaboradores ainda não está preenchido
  if (!state.colaboradores) {
    return {
      text: 'E aproximadamente quantos colaboradores sua empresa possui?',
      options: DEMO_SIZE_OPTIONS,
      nextState: { ...state, step: 'SELECT_SIZE' }
    };
  }

  // Se objetivo ainda não está preenchido
  if (!state.objetivo) {
    return {
      text: 'Para personalizarmos sua demonstração e entendermos melhor o que sua empresa busca, qual é o principal objetivo de vocês hoje?',
      options: DEMO_OBJECTIVE_OPTIONS,
      nextState: { ...state, step: 'SELECT_OBJECTIVE' }
    };
  }

  return finalizeDemoBooking(state);
}

function advanceAfterSizeSet(state: DemoFlowState): DemoStepResult {
  if (!state.objetivo) {
    return {
      text: 'Para personalizarmos sua demonstração e entendermos melhor o que sua empresa busca, qual é o principal objetivo de vocês hoje?',
      options: DEMO_OBJECTIVE_OPTIONS,
      nextState: { ...state, step: 'SELECT_OBJECTIVE' }
    };
  }

  return finalizeDemoBooking(state);
}

function finalizeDemoBooking(state: DemoFlowState): DemoStepResult {
  const timestamp = new Date().toLocaleString('pt-BR');
  const leadData = {
    nome: state.nome || DEFAULT_NAME_PLACEHOLDER,
    email: state.email,
    objetivo: state.objetivo || 'Conhecer a plataforma',
    colaboradores: state.colaboradores || 'Não especificado',
    interesse: state.interesse || 'Plataforma Lector',
    resumo: state.resumo || 'Interesse em agendar demonstração de 15 min.',
    timestamp,
    destinatarios: RECIPIENT_EMAILS
  };

  dispatchLeadNotification(leadData);

  return {
    text: `Perfeito, ${state.nome || 'tudo certo'}! \uD83D\uDE0A Preencha os dados abaixo para confirmarmos sua demonstração gratuita de 15 minutos:`,
    type: 'schedule_card',
    isComplete: true,
    leadData,
    nextState: { ...state, step: 'COMPLETED' }
  };
}
