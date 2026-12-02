import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquare,
  Send,
  Mic,
  MicOff,
  X,
  RotateCcw,
  Compass,
  Calendar,
  CheckCircle2,
  Sparkles,
  Layers,
  Bot,
  ShieldCheck,
  Building2,
  Clock,
  ArrowRight,
  ExternalLink,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LiviaTour, resetTour } from './LiviaTour';
import { answerFaqItem, queryLiviaBrain } from '../../lib/rag/ragEngine';
import { buildNextSteps, actionsOferecidas } from '../../lib/rag/nextSteps';
import { createEmptyMemory, addMessageToMemory } from '../../lib/rag/memory';
import { handleDiagnosticAction } from '../../lib/rag/diagnosticScript';
import { createInitialDemoState, processDemoStep, DemoFlowState } from '../../lib/rag/demoFlow';
import {
  END_OPTIONS,
  INTERRUPTION_OPTIONS,
  ONBOARDING,
  OnboardingMessage,
  SOLUCOES,
  OnboardingStep,
  formatPersonName,
  parseOnboardingAnswer,
  storeLeadProfile,
} from '../../lib/rag/onboardingScript';
import { getStoredUserName, getStoredUserEmail, setStoredUserData } from '../../lib/userProfile';
import type { ConversationMemory } from '../../lib/rag/types';
import './livia-styles.css';

const DEFAULT_NAME_PLACEHOLDER = 'Aluno';

interface Message {
  id: string;
  sender: 'livia' | 'user';
  text: string;
  timestamp: string;
  type?: 'text' | 'schedule_card' | 'schedule_success' | 'options' | 'select';
  options?: { label: string; action: string }[];
  selectOptions?: string[];
  scheduleData?: {
    date?: string;
    time?: string;
    name?: string;
    email?: string;
    phone?: string;
  };
}

interface LiviaWidgetProps {
  tourTrigger?: boolean;
  onTourFinish?: () => void;
}

const INITIAL_SUGGESTIONS = [
  { label: '📅 Agendar Demonstração (15 min)', action: 'agendar_reuniao' },
];

/**
 * Separa o emoji do início do rótulo para ele virar o ícone do botão, alinhado
 * numa coluna própria. Rótulos sem emoji (títulos de FAQ) caem no fallback.
 */
const EMOJI_PREFIX = /^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u;

function splitOptionLabel(label: string): { icon: string | null; text: string } {
  const match = label.match(EMOJI_PREFIX);
  return match ? { icon: match[1], text: match[2] } : { icon: null, text: label };
}

/**
 * Ações de alta intenção (agendar, falar com consultor). A primeira delas em
 * cada grupo vira o botão laranja — mais de um "principal" anularia o destaque.
 */
const isHighIntent = (action: string) =>
  action === 'agendar_reuniao' ||
  action === 'whatsapp' ||
  action === 'fazer_tour' ||
  action.startsWith('demo_');

export const LiviaWidget: React.FC<LiviaWidgetProps> = ({
  tourTrigger = false,
  onTourFinish,
}) => {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [tourActive, setTourActive] = useState(false);

  // Nome/e-mail já conhecidos (login, ou capturados numa conversa anterior).
  const knownName = getStoredUserName();
  const hasKnownName = !!knownName && knownName !== DEFAULT_NAME_PLACEHOLDER;

  // Roteiro de boas-vindas (nome → cargo → setor → apresentação): toda conversa começa por ele.
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>('boas_vindas');
  const [onboardingName, setOnboardingName] = useState('');
  const [leadProfile, setLeadProfile] = useState<{ cargo?: string; setor?: string }>({});

  // Form states for booking meeting — pré-preenchidos se já soubermos quem é.
  const [scheduleName, setScheduleName] = useState(hasKnownName ? knownName : '');
  const [scheduleEmail, setScheduleEmail] = useState(getStoredUserEmail() || '');
  const [schedulePhone, setSchedulePhone] = useState('');
  const getTodayISO = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };
  const [scheduleDate, setScheduleDate] = useState(getTodayISO());
  const [scheduleTime, setScheduleTime] = useState('14:30');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const getFormattedTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const toLiviaMessage = (m: OnboardingMessage, idx = 0): Message => ({
    id: `livia-${Date.now()}-${idx}`,
    sender: 'livia',
    timestamp: getFormattedTime(),
    ...m,
  });

  const [messages, setMessages] = useState<Message[]>(() => ONBOARDING.boasVindas().map(toLiviaMessage));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (open) {
      scrollToBottom();
    }
  }, [messages, isTyping, open]);

  // Speech synthesis helper
  const speakText = useCallback(
    (text: string) => {
      if (!soundEnabled || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const clean = text.replace(/[*_#`]/g, '').trim();
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = 'pt-BR';
        utterance.rate = 1.08;

        const voices = window.speechSynthesis.getVoices();
        const ptVoice =
          voices.find(
            (v) =>
              (v.lang === 'pt-BR' || v.lang === 'pt_BR') &&
              (v.name.includes('Google') ||
                v.name.includes('Luciana') ||
                v.name.includes('Francisca') ||
                v.name.includes('Letícia') ||
                v.name.includes('Natural'))
          ) || voices.find((v) => v.lang.startsWith('pt'));

        if (ptVoice) utterance.voice = ptVoice;
        window.speechSynthesis.speak(utterance);
      } catch (_) {}
    },
    [soundEnabled]
  );

  // Speech Recognition (Microphone dictation)
  const toggleSpeechRecognition = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      alert('Reconhecimento de voz não suportado neste navegador.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'pt-BR';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputText(transcript);
          handleSendMessage(transcript);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (_) {
      setIsListening(false);
    }
  };



  const [memory, setMemory] = useState<ConversationMemory>(createEmptyMemory());
  const [demoState, setDemoState] = useState<DemoFlowState>(createInitialDemoState());

  /** Mostra as falas da Lívia uma a uma, com "digitando..." proporcional ao tamanho. */
  const playLiviaSequence = async (items: OnboardingMessage[]) => {
    for (let i = 0; i < items.length; i++) {
      setIsTyping(true);
      const delay = Math.min(600 + items[i].text.length * 6, 2200);
      await new Promise((r) => setTimeout(r, delay));
      setIsTyping(false);
      setMessages((prev) => [...prev, toLiviaMessage(items[i], i)]);
      // As falas do roteiro entram no histórico para a IA entender o contexto.
      setMemory((prev) => addMessageToMemory(prev, 'assistant', items[i].text));
      speakText(items[i].text);
    }
  };

  const pushUserMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: 'user', text, timestamp: getFormattedTime() },
    ]);
    setMemory((prev) => addMessageToMemory(prev, 'user', text));
  };

  /**
   * Avança o roteiro com a resposta da pessoa (nome, cargo ou setor).
   * `answer` null = a pessoa preferiu não responder; seguimos sem o dado.
   */
  const advanceOnboarding = (answer: string | null) => {
    if (onboardingStep === 'nome') {
      setOnboardingStep('cargo');
      if (!answer) {
        playLiviaSequence(ONBOARDING.cargoSemNome());
        return;
      }
      const nome = formatPersonName(answer);
      setOnboardingName(nome);
      setStoredUserData(nome, undefined);
      setScheduleName((prev) => prev || nome);
      playLiviaSequence(ONBOARDING.cargo(nome.split(' ')[0]));
    } else if (onboardingStep === 'cargo') {
      setOnboardingStep('setor');
      if (!answer) {
        playLiviaSequence(ONBOARDING.setorSemCargo());
        return;
      }
      storeLeadProfile({ cargo: answer });
      setLeadProfile((prev) => ({ ...prev, cargo: answer }));
      playLiviaSequence(ONBOARDING.setor());
    } else if (onboardingStep === 'setor') {
      if (answer) {
        storeLeadProfile({ setor: answer });
        setLeadProfile((prev) => ({ ...prev, setor: answer }));
      }
      setOnboardingStep('apresentacao');
      playLiviaSequence(ONBOARDING.apresentacao(onboardingName.split(' ')[0]));
    }
  };

  const handleSetorSelect = (setor: string) => {
    if (onboardingStep !== 'setor' || !setor) return;
    pushUserMessage(setor);
    advanceOnboarding(setor);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: getFormattedTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Roteiro de boas-vindas: nome, cargo e setor chegam pelo campo de texto.
    // Se a pessoa digitar uma dúvida no lugar, respondemos e oferecemos voltar.
    if (onboardingStep === 'nome' || onboardingStep === 'cargo' || onboardingStep === 'setor') {
      const parsed = parseOnboardingAnswer(onboardingStep, text);
      if (parsed.kind !== 'question') {
        setMemory((prev) => addMessageToMemory(prev, 'user', text));
        advanceOnboarding(parsed.kind === 'answer' ? parsed.value : null);
        return;
      }
    }

    setIsTyping(true);

    // Se estiver em andamento no fluxo de agendamento de demonstração guiado:
    if (demoState.step !== 'IDLE' && demoState.step !== 'COMPLETED') {
      const historyText = messages.map(m => m.text).join(' ');
      const demoRes = processDemoStep(demoState, text, historyText);
      setDemoState(demoRes.nextState);

      setTimeout(() => {
        setIsTyping(false);
        const assistantMsg: Message = {
          id: `livia-${Date.now()}`,
          sender: 'livia',
          text: demoRes.text,
          timestamp: getFormattedTime(),
          type: (demoRes.type as Message['type']) || 'options',
          options: demoRes.options,
        };
        if (demoRes.isComplete && demoRes.leadData) {
          setScheduleName(demoRes.leadData.nome || '');
          setScheduleEmail(demoRes.leadData.email || '');
        }
        setMessages((prev) => [...prev, assistantMsg]);
        speakText(demoRes.text);
      }, 450);
      return;
    }

    // Atualiza memória com a mensagem do usuário
    const currentMemory = addMessageToMemory(memory, 'user', text);
    setMemory(currentMemory);

    try {
      const currentName = onboardingName || getStoredUserName();
      const nameForGemini = currentName && currentName !== DEFAULT_NAME_PLACEHOLDER ? currentName : undefined;
      const reply = await queryLiviaBrain(text, currentMemory, nameForGemini, leadProfile);

      const assistantMsg: Message = {
        id: `livia-${Date.now()}`,
        sender: 'livia',
        text: reply.text,
        timestamp: getFormattedTime(),
        // Dúvida digitada: os botões seguem o assunto da resposta e o ponto da
        // conversa (ver nextSteps.ts), em vez do par fixo de antes.
        type: 'options',
        options: buildNextSteps({
          replyText: reply.text,
          suggestions: reply.suggestions,
          faqOptions: (reply.options || []).filter((o) => o.action.startsWith('faq:')),
          userTurns: currentMemory.messages.filter((m) => m.role === 'user').length,
          recentActions: actionsOferecidas(messages),
        }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
      speakText(reply.text);

      // Atualiza memória com a resposta da assistente
      const updatedMemory = addMessageToMemory(currentMemory, 'assistant', reply.text);
      setMemory(updatedMemory);
    } catch (_) {
      setIsTyping(false);
    }
  };

  const handleOptionClick = (action: string) => {
    // ── Roteiro de boas-vindas ──
    if (action === 'onb_iniciar') {
      if (onboardingStep !== 'boas_vindas') return;
      pushUserMessage('Claro! Vamos lá!');
      setOnboardingStep('nome');
      playLiviaSequence(ONBOARDING.nome());
      return;
    }
    if (action === 'onb_conhecer_mais') {
      if (onboardingStep !== 'apresentacao') return;
      pushUserMessage('Quero conhecer mais!');
      setOnboardingStep('concluido');
      playLiviaSequence(ONBOARDING.diagnosticoEJornada());
      return;
    }
    // Botão de pergunta sugerida: reenvia o texto como se a pessoa tivesse digitado.
    if (action.startsWith('ask:')) {
      handleSendMessage(action.slice(4));
      return;
    }
    if (action.startsWith('faq:')) {
      const label = messages.flatMap((m) => m.options || []).find((o) => o.action === action)?.label;
      if (label) pushUserMessage(label);
      setIsTyping(true);
      answerFaqItem(action.slice(4)).then((r) => {
        setIsTyping(false);
        if (!r) return;
        const options = buildNextSteps({
          replyText: r.text,
          faqOptions: (r.options || []).filter((o) => o.action.startsWith('faq:')),
          userTurns: memory.messages.filter((m) => m.role === 'user').length,
          recentActions: actionsOferecidas(messages),
        });
        playLiviaSequence([{ text: r.text, type: 'options', options }]);
      });
      return;
    }
    if (action === 'onb_voltar') {
      pushUserMessage(INTERRUPTION_OPTIONS[1].label);
      playLiviaSequence(ONBOARDING.retomar(onboardingStep, onboardingName));
      return;
    }
    if (action === 'onb_solucoes') {
      pushUserMessage(END_OPTIONS[2].label);
      playLiviaSequence(ONBOARDING.menuSolucoes());
      return;
    }
    if (action.startsWith('sol_') && SOLUCOES[action.slice(4)]) {
      pushUserMessage(SOLUCOES[action.slice(4)].label);
      playLiviaSequence(ONBOARDING.solucao(action.slice(4)));
      return;
    }

    // ── Fluxo Guiado de Demonstração (15 min) ──
    if (action === 'agendar_reuniao' || action.startsWith('demo_')) {
      setIsTyping(true);
      const historyText = messages.map(m => m.text).join(' ');
      const demoRes = processDemoStep(demoState, action, historyText);
      setDemoState(demoRes.nextState);

      setTimeout(() => {
        setIsTyping(false);
        const demoMsg: Message = {
          id: `demo-${Date.now()}`,
          sender: 'livia',
          text: demoRes.text,
          timestamp: getFormattedTime(),
          type: (demoRes.type as Message['type']) || 'options',
          options: demoRes.options,
        };
        if (demoRes.isComplete && demoRes.leadData) {
          setScheduleName(demoRes.leadData.nome || '');
          setScheduleEmail(demoRes.leadData.email || '');
        }
        setMessages((prev) => [...prev, demoMsg]);
        speakText(demoRes.text);
      }, 400);
      return;
    }

    // ── Fluxo Interativo de Diagnóstico ──
    if (action.startsWith('diag_')) {
      const diagResult = handleDiagnosticAction(action);
      if (diagResult) {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          const diagMsg: Message = {
            id: `diag-${Date.now()}`,
            sender: 'livia',
            text: diagResult.text,
            timestamp: getFormattedTime(),
            type: diagResult.type,
            options: diagResult.options,
          };
          setMessages((prev) => [...prev, diagMsg]);
          if (diagResult.actionEffect?.speak) {
            speakText(diagResult.actionEffect.speak);
          } else {
            speakText(diagResult.text);
          }
        }, 400);
        return;
      }
    }

    // ── Ações Tradicionais / Consultivas ──
    if (action === 'como_funciona') {
      handleSendMessage('Quais são as 7 ferramentas e soluções da Lector?');
    } else if (action === 'ia_lector') {
      handleSendMessage('Quais as capacidades de IA e Copiloto da Lector?');
    } else if (action === 'nr1_compliance') {
      handleSendMessage('Quais soluções corporativas a Lector oferece?');
    } else if (action === 'webconf_lector') {
      handleSendMessage('Como funciona a Webconferência integrada da Lector?');
    } else if (action === 'talentos_lector') {
      handleSendMessage('Como funciona o módulo de Gestão de Talentos e PDI?');
    } else if (action === 'fazer_tour') {
      setOpen(false);
      resetTour();
      setTimeout(() => setTourActive(true), 300);
    } else if (action === 'whatsapp') {
      window.open(
        'https://api.whatsapp.com/send?phone=5547988061278&text=Olá! Gostaria de conhecer a plataforma Lector.',
        '_blank'
      );
    }
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleName || !scheduleEmail) return;

    setStoredUserData(scheduleName, scheduleEmail);
    setIsTyping(true);

    // Dispara notificação por e-mail via /api/leads
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: scheduleName,
        email: scheduleEmail,
        phone: schedulePhone || '',
        date: scheduleDate,
        time: scheduleTime,
        interesse: 'Demonstração Gratuita (15 min) — Plataforma Lector',
        timestamp: new Date().toLocaleString('pt-BR'),
      }),
    }).catch(() => {});

    setTimeout(() => {
      setIsTyping(false);
      const successMsg: Message = {
        id: `success-${Date.now()}`,
        sender: 'livia',
        text: `🎉 **Solicitação de agendamento enviada!**\n\nOlá, **${scheduleName}**! Tudo bem? 😊\n\nJá enviamos sua solicitação de agendamento para **${scheduleDate ? new Date(scheduleDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }) : scheduleDate}, às ${scheduleTime.replace(':', 'h')}**.\n\nNossa equipe irá verificar a disponibilidade e, assim que tivermos a confirmação, entraremos em contato pelo e-mail **${scheduleEmail}**.\n\nEsperamos conseguir reservar esse horário para você! Caso não esteja disponível, combinaremos juntos um novo horário. 💙\n\nFicou com alguma dúvida? Estamos por aqui!`,
        timestamp: getFormattedTime(),
        type: 'schedule_success',
        scheduleData: {
          name: scheduleName,
          email: scheduleEmail,
          phone: schedulePhone,
          date: scheduleDate,
          time: scheduleTime,
        },
      };

      setMessages((prev) => [...prev, successMsg]);
      speakText('Solicitação de agendamento enviada! Entraremos em contato pelo e-mail informado.');
      setScheduleName('');
      setScheduleEmail('');
      setSchedulePhone('');
    }, 800);
  };

  const handleClearChat = () => {
    setMemory(createEmptyMemory());
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'livia',
        text: 'Conversa reiniciada! 👋 Sou a **Lívia**, especialista da Lector. Em que posso te ajudar agora?',
        timestamp: getFormattedTime(),
        type: 'options',
        options: INITIAL_SUGGESTIONS,
      },
    ]);
  };

  // External trigger for tour
  useEffect(() => {
    if (tourTrigger) {
      resetTour();
      const t = setTimeout(() => {
        setTourActive(true);
      }, 400);
      return () => clearTimeout(t);
    }
  }, [tourTrigger]);

  return (
    <>
      {/* Tour */}
      <LiviaTour
        active={tourActive}
        onFinish={() => {
          setTourActive(false);
          onTourFinish?.();
          // Abre o chat automaticamente pós-tour e inicia o script de diagnóstico
          setTimeout(() => {
            setOpen(true);
            const postTourMsg: Message = {
              id: `diag-welcome-${Date.now()}`,
              sender: 'livia',
              text: 'Parabéns por concluir o tour! 🎉\n\nAgora que você já conhece a interface geral, que tal fazermos um **diagnóstico rápido de 1 minuto**? Vou te mostrar a solução exata para os desafios da sua empresa e navegar pelas ferramentas em tempo real com você.',
              timestamp: getFormattedTime(),
              type: 'options',
              options: [
                { label: '🎯 Iniciar Diagnóstico (1 min)', action: 'diag_start' },
                { label: '📅 Agendar Demonstração (15 min)', action: 'agendar_reuniao' },
                { label: '🧭 Explorar Livremente', action: 'diag_skip' },
              ],
            };
            setMessages((prev) => [...prev, postTourMsg]);
            speakText('Parabéns por concluir o tour! Que tal fazermos um diagnóstico rápido de 1 minuto?');
          }, 350);
        }}
        autoStart={true}
      />

      {/* FAB Floating Button */}
      {!open && (
        <button
          className="livia-fab"
          onClick={() => setOpen(true)}
          aria-label="Fale com a Lívia"
          title="Fale com a Lívia — Consultora Lector"
        >
          <MessageSquare size={24} />
          <span className="livia-fab-badge" />
        </button>
      )}

      {/* Modern Bate-Papo Chat Window */}
      {open && (
        <>
          <div
            className="livia-modal-backdrop"
            onClick={() => setOpen(false)}
          />
          <div className="livia-chat-container">
            {/* Header */}
            <div className="livia-chat-header">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF7A1A] to-[#FFA25B] flex items-center justify-center text-white font-extrabold text-sm shadow-md border-2 border-white/20">
                    L
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#00204D] rounded-full" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm text-white leading-tight">
                    Lívia • Consultora Lector
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[11px] font-medium text-emerald-400">
                      Online agora
                    </span>
                  </div>
                </div>
              </div>

              {/* Header Actions */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors text-lg font-bold leading-none cursor-pointer"
                  title="Fechar"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="livia-chat-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`livia-msg-row ${
                    msg.sender === 'user' ? 'user-row' : 'livia-row'
                  }`}
                >
                  {msg.sender === 'livia' && (
                    <div className="livia-msg-avatar">L</div>
                  )}

                  <div className="livia-msg-bubble-wrapper">
                    <div
                      className={`livia-msg-bubble ${
                        msg.sender === 'user' ? 'user-bubble' : 'livia-bubble'
                      }`}
                    >
                      {/* Markdown Text Formatting */}
                      <div className="livia-msg-text">
                        {msg.text.split('\n\n').map((para, i) => (
                          <p key={i} className="mb-2 last:mb-0">
                            {para.split('\n').map((line, j) => {
                              const isBullet = line.startsWith('• ') || line.startsWith('- ');
                              const cleanLine = isBullet ? line.replace(/^[•\-]\s*/, '') : line;

                              // Parse **bold** e *italic*
                              const parts = cleanLine.split(/(\*\*.*?\*\*|\*.*?\*)/g);

                              const formattedContent = parts.map((part, k) => {
                                if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
                                  return (
                                    <strong key={k}>
                                      {part.slice(2, -2)}
                                    </strong>
                                  );
                                }
                                if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
                                  return (
                                    <em key={k}>
                                      {part.slice(1, -1)}
                                    </em>
                                  );
                                }
                                return part;
                              });

                              return (
                                <React.Fragment key={j}>
                                  {isBullet ? (
                                    <span className="flex items-start gap-1.5 pl-1 py-0.5">
                                      <span className="text-[#FF7A1A] font-bold">•</span>
                                      <span>{formattedContent}</span>
                                    </span>
                                  ) : (
                                    formattedContent
                                  )}
                                  {!isBullet && j < para.split('\n').length - 1 && <br />}
                                </React.Fragment>
                              );
                            })}
                          </p>
                        ))}
                      </div>

                      {/* Interactive Meeting Booking Card */}
                      {msg.type === 'schedule_card' && (
                        <div className="livia-schedule-card">
                          <div className="flex items-center gap-2 mb-3 text-slate-800 font-bold text-xs">
                            <Calendar size={15} className="text-[#FF7A1A]" />
                            <span>Agendar Demonstração Gratuita (15 min)</span>
                          </div>

                          <form
                            onSubmit={handleScheduleSubmit}
                            className="space-y-2.5"
                          >
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                                Seu Nome
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="Nome completo"
                                value={scheduleName}
                                onChange={(e) =>
                                  setScheduleName(e.target.value)
                                }
                                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 focus:border-[#FF7A1A] outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                                E-mail Corporativo
                              </label>
                              <input
                                type="email"
                                required
                                placeholder="seu.email@empresa.com.br"
                                value={scheduleEmail}
                                onChange={(e) =>
                                  setScheduleEmail(e.target.value)
                                }
                                className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 focus:border-[#FF7A1A] outline-none"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                                  Melhor Dia
                                </label>
                                <input
                                  type="date"
                                  value={scheduleDate}
                                  min={new Date().toISOString().split('T')[0]}
                                  onChange={(e) => setScheduleDate(e.target.value)}
                                  className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-300 focus:border-[#FF7A1A] outline-none bg-white cursor-pointer"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                                  Horário
                                </label>
                                <select
                                  value={scheduleTime}
                                  onChange={(e) =>
                                    setScheduleTime(e.target.value)
                                  }
                                  className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-300 bg-white"
                                >
                                  <option value="09:30">09:30</option>
                                  <option value="11:00">11:00</option>
                                  <option value="14:30">14:30</option>
                                  <option value="16:00">16:00</option>
                                  <option value="17:00">17:00</option>
                                </select>
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="w-full mt-2 py-2 rounded-lg bg-gradient-to-r from-[#FF7A1A] to-[#F2680D] hover:brightness-105 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>Confirmar Agendamento</span>
                              <ArrowRight size={13} />
                            </button>
                          </form>
                        </div>
                      )}

                      {/* Success Booking Badge */}
                      {msg.type === 'schedule_success' && (
                        <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
                          <CheckCircle2
                            size={18}
                            className="text-emerald-600 shrink-0 mt-0.5"
                          />
                          <div>
                            <span className="font-bold block">
                              Reunião Solicitada
                            </span>
                            <span>
                              {msg.scheduleData?.date} às{' '}
                              {msg.scheduleData?.time} • Convite enviado
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Dropdown do roteiro de boas-vindas (setor) */}
                      {msg.type === 'select' && msg.selectOptions && (
                        <select
                          className="livia-select"
                          defaultValue=""
                          disabled={onboardingStep !== 'setor'}
                          onChange={(e) => handleSetorSelect(e.target.value)}
                          aria-label="Selecione o seu setor"
                        >
                          <option value="" disabled>
                            Selecione o seu setor
                          </option>
                          {msg.selectOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}

                      {/* Quick Reply Pills */}
                      {msg.options && msg.options.length > 0 && (
                        <div className="livia-options-wrap">
                          {(() => {
                            const primaryIdx = msg.options.findIndex((o) => isHighIntent(o.action));
                            return msg.options.map((opt, idx) => {
                              const { icon, text } = splitOptionLabel(opt.label);
                              return (
                                <button
                                  key={idx}
                                  onClick={() => handleOptionClick(opt.action)}
                                  className={`livia-option-pill${idx === primaryIdx ? ' is-primary' : ''}`}
                                  style={{ animationDelay: `${idx * 60}ms` }}
                                >
                                  <span className="livia-option-icon" aria-hidden="true">
                                    {icon || (
                                      /* Sem emoji no rótulo = sugestão de FAQ */
                                      <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                      >
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6" />
                                        <path d="M12 17.2h.01" />
                                      </svg>
                                    )}
                                  </span>
                                  <span className="livia-option-text">{text}</span>
                                  <svg
                                    className="livia-option-chevron"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="m9 18 6-6-6-6" />
                                  </svg>
                                </button>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>

                    <span className="livia-msg-time">{msg.timestamp}</span>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="livia-msg-row livia-row">
                  <div className="livia-msg-avatar">L</div>
                  <div className="livia-typing-indicator">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Composer */}
            <div className="livia-chat-footer">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="livia-input-form"
              >
                <input
                  type="text"
                  placeholder={
                    onboardingStep === 'nome'
                      ? 'Digite o seu nome...'
                      : onboardingStep === 'cargo'
                        ? 'Digite o seu cargo...'
                        : onboardingStep === 'setor'
                          ? 'Escolha o setor na lista acima...'
                          : 'Pergunte sobre cursos, IA, plataforma...'
                  }
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="livia-chat-input"
                />

                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  className={`livia-mic-btn ${isListening ? 'listening' : ''}`}
                  title={
                    isListening ? 'Gravando... clique para parar' : 'Falar por voz'
                  }
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>

                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="livia-send-btn disabled:opacity-40"
                  title="Enviar mensagem"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default LiviaWidget;
