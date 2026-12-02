import React, { useState } from 'react';
import { 
  Gamepad2, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  RotateCcw, 
  Building2, 
  MessageSquare, 
  Megaphone, 
  TrendingUp, 
  BarChart3, 
  Cpu, 
  User, 
  Bot, 
  Send, 
  Target, 
  Award,
  HelpCircle,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScormProps {
  moduleId: 1 | 2; // 1 = SCORM 1 (Aplicações nos Negócios), 2 = SCORM 2 (Como trabalhar com IA)
  onComplete?: () => void;
}

// ══════════════════════════════════════════════════════════════════
// SCORM 1 DATA: IA NA PRÁTICA (APLICAÇÕES NOS NEGÓCIOS)
// ══════════════════════════════════════════════════════════════════
const SCORM1_SCENARIOS = [
  {
    id: 1,
    department: 'Atendimento & Suporte ao Cliente',
    icon: <MessageSquare className="w-6 h-6 text-blue-600" />,
    badgeColor: 'bg-blue-100 text-blue-700',
    problem: 'A equipe de suporte gasta mais de 4 horas por dia respondendo repetidamente as mesmas 15 perguntas sobre faturamento e prazos de entrega.',
    options: [
      {
        id: 'a',
        text: 'Contratar mais 5 atendentes para diminuir a fila de chamados.',
        isOptimal: false,
        feedback: '❌ Aumenta o custo fixo sem resolver a raiz do problema (a repetitividade das dúvidas).',
      },
      {
        id: 'b',
        text: 'Implementar um Chatbot inteligente com IA Generativa alimentado pela base de conhecimento da empresa.',
        isOptimal: true,
        feedback: '✅ Excelente! O agente de IA responde 24/7 com precisão, liberando a equipe humana para casos complexos.',
      },
      {
        id: 'c',
        text: 'Desativar o chat e atender os clientes apenas por e-mail semanal.',
        isOptimal: false,
        feedback: '❌ Prejudica drasticamente a experiência e a retenção do cliente.',
      },
    ],
  },
  {
    id: 2,
    department: 'Marketing & Conteúdo',
    icon: <Megaphone className="w-6 h-6 text-amber-600" />,
    badgeColor: 'bg-amber-100 text-amber-700',
    problem: 'O time de marketing precisa produzir 20 variações de campanhas publicitárias por semana, mas está sobrecarregado e demorando dias em cada peça.',
    options: [
      {
        id: 'a',
        text: 'Usar IA Generativa para gerar rascunhos, testes A/B de copywriting e sugestões de criativos em minutos.',
        isOptimal: true,
        feedback: '✅ Perfeito! A IA acelera a ideação e os testes em escala, com refinamento final pelo time criativo.',
      },
      {
        id: 'b',
        text: 'Repetir a mesma campanha do ano passado para economizar tempo.',
        isOptimal: false,
        feedback: '❌ Perda de relevância e desgaste da marca com o público.',
      },
      {
        id: 'c',
        text: 'Proibir o uso de ferramentas de IA para manter o processo 100% manual.',
        isOptimal: false,
        feedback: '❌ Reduz a competitividade da empresa frente a concorrentes mais ágeis.',
      },
    ],
  },
  {
    id: 3,
    department: 'Vendas & Pré-Qualificação',
    icon: <TrendingUp className="w-6 h-6 text-emerald-600" />,
    badgeColor: 'bg-emerald-100 text-emerald-700',
    problem: 'O time comercial recebe 3.000 contatos por mês, mas os vendedores perdem tempo ligando para pessoas que não têm perfil de compra.',
    options: [
      {
        id: 'a',
        text: 'Fazer os vendedores ligarem aleatoriamente para todos na lista.',
        isOptimal: false,
        feedback: '❌ Causa exaustão no time e baixa taxa de conversão.',
      },
      {
        id: 'b',
        text: 'Adotar algoritmo de Machine Learning para Lead Scoring (pontuação preditiva baseada em comportamento e fit).',
        isOptimal: true,
        feedback: '✅ Correto! Os vendedores priorizam leads com alta probabilidade de fechamento, aumentando as vendas.',
      },
      {
        id: 'c',
        text: 'Descartar todos os contatos que não forem grandes corporações.',
        isOptimal: false,
        feedback: '❌ Perde clientes de médio porte altamente lucrativos.',
      },
    ],
  },
  {
    id: 4,
    department: 'Gestão & Tomada de Decisão',
    icon: <BarChart3 className="w-6 h-6 text-purple-600" />,
    badgeColor: 'bg-purple-100 text-purple-700',
    problem: 'A diretoria possui gigabytes de relatórios em PDF e planilhas dispersas, levando semanas para entender tendências de faturamento e estoque.',
    options: [
      {
        id: 'a',
        text: 'Integrar os dados em um Copiloto Analítico com IA que responde perguntas em linguagem natural e detecta anomalias.',
        isOptimal: true,
        feedback: '✅ Excelente! Decisões estratégicas passam a ser tomadas em tempo real com base em evidências.',
      },
      {
        id: 'b',
        text: 'Imprimir todos os relatórios em papel e ler página por página.',
        isOptimal: false,
        feedback: '❌ Lento, custoso e propenso a erros de interpretação humana.',
      },
      {
        id: 'c',
        text: 'Tomar decisões por intuição sem consultar os números históricos.',
        isOptimal: false,
        feedback: '❌ Alto risco de prejuízos operacionais e financeiros.',
      },
    ],
  },
];

// ══════════════════════════════════════════════════════════════════
// SCORM 2 DATA: COMO TRABALHAR COM IA (PROMPTS & MATRIZ DE DECISÃO)
// ══════════════════════════════════════════════════════════════════
const SCORM2_DECISION_CASES = [
  {
    id: 1,
    title: 'Enviar automaticamente um e-mail de confirmação com link de rastreio quando um pedido é faturado.',
    correctChoice: 'automacao',
    explanation: '⚙️ Automação (RPA / Regra): O processo é 100% determinístico e previsível. Não há necessidade de inferência probabilística da IA.',
  },
  {
    id: 2,
    title: 'Analisar 5.000 avaliações de clientes nas redes sociais, identificar sentimentos e agrupar os principais problemas citados.',
    correctChoice: 'ia',
    explanation: '🤖 Inteligência Artificial: Envolve processamento de linguagem natural (PLN), sarcasmo, gírias e dados não estruturados.',
  },
  {
    id: 3,
    title: 'Conduzir uma conversa confidencial de alinhamento com um executivo insatisfeito e negociar sua permanência.',
    correctChoice: 'manual',
    explanation: '👤 Resolver Manualmente: Requer empatia humana genuína, inteligência emocional e julgamento ético.',
  },
  {
    id: 4,
    title: 'Prever quais clientes têm maior risco de cancelar a assinatura (churn) no próximo mês com base no histórico de uso.',
    correctChoice: 'ia',
    explanation: '🤖 Inteligência Artificial (Machine Learning): Identifica padrões complexos e correlações estatísticas sutis.',
  },
  {
    id: 5,
    title: 'Copiar linhas de uma planilha de conciliação bancária todo dia 1º e salvar no formato CSV.',
    correctChoice: 'automacao',
    explanation: '⚙️ Automação: Tarefa de rotina repetitiva sem ambiguidade.',
  },
];

export const ScormInteractiveViewer: React.FC<ScormProps> = ({ moduleId, onComplete }) => {
  // ── SCORM 1 State ──
  const [scorm1Step, setScorm1Step] = useState(0);
  const [scorm1Answers, setScorm1Answers] = useState<Record<number, string>>({});
  const [showOpportunityMap, setShowOpportunityMap] = useState(false);

  // ── SCORM 2 State ──
  const [scorm2Tab, setScorm2Tab] = useState<'prompt' | 'matriz'>('prompt');
  const [promptViewMode, setPromptViewMode] = useState<'bad' | 'good'>('bad');
  const [decisionStep, setDecisionStep] = useState(0);
  const [decisionAnswers, setDecisionAnswers] = useState<Record<number, string>>({});
  const [decisionFinished, setDecisionFinished] = useState(false);

  // ══════════════════════════════════════════════════════════════════
  // RENDER SCORM 1: APLICAÇÕES NOS NEGÓCIOS
  // ══════════════════════════════════════════════════════════════════
  if (moduleId === 1) {
    const currentScenario = SCORM1_SCENARIOS[scorm1Step];
    const isAnswered = scorm1Answers[currentScenario?.id] !== undefined;
    const selectedOption = currentScenario?.options.find(
      (o) => o.id === scorm1Answers[currentScenario?.id]
    );

    const handleSelectOption = (optId: string) => {
      setScorm1Answers((prev) => ({ ...prev, [currentScenario.id]: optId }));
    };

    const handleNextScenario = () => {
      if (scorm1Step < SCORM1_SCENARIOS.length - 1) {
        setScorm1Step((prev) => prev + 1);
      } else {
        setShowOpportunityMap(true);
        if (onComplete) onComplete();
      }
    };

    if (showOpportunityMap) {
      return (
        <div className="w-full bg-slate-900 text-white rounded-2xl p-6 sm:p-10 border border-slate-800 shadow-xl my-2">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#F2722B]/20 text-[#F2722B] flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Mapa de Oportunidades de IA
            </h2>
            <p className="text-slate-400 text-sm">
              Você concluiu a jornada de diagnóstico da empresa fictícia! Aqui está o framework para identificar onde a IA gera valor real no seu negócio:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto mb-8">
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
              <div className="text-2xl mb-2">🔄</div>
              <h3 className="font-bold text-white text-sm mb-1">Processos Repetitivos</h3>
              <p className="text-xs text-slate-400">Perguntas frequentes, respostas padrão e tarefas com padrões previsíveis.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
              <div className="text-2xl mb-2">⏳</div>
              <h3 className="font-bold text-white text-sm mb-1">Atividades Demoradas</h3>
              <p className="text-xs text-slate-400">Geração de rascunhos, sínteses, tradução e ideação de campanhas.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
              <div className="text-2xl mb-2">📊</div>
              <h3 className="font-bold text-white text-sm mb-1">Grande Volume de Dados</h3>
              <p className="text-xs text-slate-400">Classificação de milhares de leads, análise de sentimentos e logs de sistema.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
              <div className="text-2xl mb-2">❌</div>
              <h3 className="font-bold text-white text-sm mb-1">Processos com Erros Manuais</h3>
              <p className="text-xs text-slate-400">Digitação de dados, conferência de contratos e conciliação de faturas.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
              <div className="text-2xl mb-2">🎯</div>
              <h3 className="font-bold text-white text-sm mb-1">Personalização em Escala</h3>
              <p className="text-xs text-slate-400">Recomendações customizadas para cada cliente de forma individualizada.</p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#F2722B]/30 to-[#F2722B]/10 border border-[#F2722B]/40 flex flex-col justify-center text-center">
              <h3 className="font-bold text-[#F2722B] text-sm mb-1">Módulo Concluído!</h3>
              <p className="text-xs text-slate-300">Você já tem o discernimento necessário para o próximo passo prático.</p>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => {
                setShowOpportunityMap(false);
                setScorm1Step(0);
                setScorm1Answers({});
              }}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> Jogar Novamente
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden my-2">
        {/* Top Gamification Bar */}
        <div className="bg-[#0B1E36] text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-amber-400" />
            <span className="font-bold text-xs sm:text-sm">
              SCORM 1 • Simulador Empresarial: Onde Gerar Valor com IA?
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
            <span>Cenário {scorm1Step + 1} de {SCORM1_SCENARIOS.length}</span>
            <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#F2722B] transition-all duration-300"
                style={{ width: `${((scorm1Step + 1) / SCORM1_SCENARIOS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scenario Body */}
        <div className="p-6 sm:p-8 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-slate-100">{currentScenario.icon}</div>
            <div>
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${currentScenario.badgeColor} mb-1`}>
                {currentScenario.department}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#0B2546]">
                Desafio Operacional #{currentScenario.id}
              </h3>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 mb-6 text-sm text-slate-700 leading-relaxed">
            <strong className="text-slate-900 block mb-1">O Problema na Empresa:</strong>
            {currentScenario.problem}
          </div>

          <div className="space-y-3 mb-6">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Qual decisão estratégica você toma?
            </span>
            {currentScenario.options.map((opt) => {
              const isSelected = scorm1Answers[currentScenario.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-[#F2722B] bg-orange-50/50 text-[#0B2546] shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected ? 'border-[#F2722B] bg-[#F2722B]' : 'border-slate-300'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <span className="text-sm font-medium">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback Area */}
          <AnimatePresence>
            {isAnswered && selectedOption && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border mb-6 text-xs sm:text-sm font-medium ${
                  selectedOption.isOptimal
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {selectedOption.feedback}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-end">
            <button
              onClick={handleNextScenario}
              disabled={!isAnswered}
              className="px-6 py-3 rounded-xl bg-[#0B2546] hover:bg-[#14355D] text-white font-bold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {scorm1Step === SCORM1_SCENARIOS.length - 1 ? 'Ver Mapa de Oportunidades' : 'Próximo Cenário'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════
  // RENDER SCORM 2: COMO TRABALHAR COM IA (PROMPTS & MATRIZ)
  // ══════════════════════════════════════════════════════════════════
  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden my-2">
      {/* Header & Tabs */}
      <div className="bg-[#0B1E36] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-amber-400" />
          <span className="font-bold text-xs sm:text-sm">
            SCORM 2 • Como Trabalhar com IA: Engenharia de Prompt & Tomada de Decisão
          </span>
        </div>

        <div className="flex bg-slate-800 rounded-lg p-0.5 text-xs font-semibold">
          <button
            onClick={() => setScorm2Tab('prompt')}
            className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
              scorm2Tab === 'prompt' ? 'bg-[#F2722B] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            Parte 1: Estrutura de Prompt
          </button>
          <button
            onClick={() => setScorm2Tab('matriz')}
            className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
              scorm2Tab === 'matriz' ? 'bg-[#F2722B] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            Parte 2: Quando Usar IA?
          </button>
        </div>
      </div>

      {scorm2Tab === 'prompt' ? (
        /* ─── PARTE 1: SIMULADOR DE PROMPTS ─── */
        <div className="p-6 sm:p-8 max-w-4xl mx-auto space-y-8">
          {/* Framework 4 Blocos */}
          <div>
            <h3 className="text-lg font-bold text-[#0B2546] mb-2 flex items-center gap-2">
              <Target className="w-5 h-5 text-[#F2722B]" />
              Os 4 Blocos Essenciais de um Prompt Empresarial
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mb-4">
              Para obter respostas de alto valor, estruture seus comandos seguindo este fluxo lógico:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50">
                <span className="font-bold text-blue-900 text-xs uppercase block mb-1">1. Contexto</span>
                <p className="text-xs text-slate-600">Quem você é, papel da IA e qual é o cenário.</p>
              </div>
              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50">
                <span className="font-bold text-amber-900 text-xs uppercase block mb-1">2. Objetivo</span>
                <p className="text-xs text-slate-600">O que exatamente você precisa que seja produzido.</p>
              </div>
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50">
                <span className="font-bold text-emerald-900 text-xs uppercase block mb-1">3. Informações</span>
                <p className="text-xs text-slate-600">Dados, regras, público-alvo e limites a considerar.</p>
              </div>
              <div className="p-3.5 rounded-xl border border-purple-200 bg-purple-50/50">
                <span className="font-bold text-purple-900 text-xs uppercase block mb-1">4. Formato</span>
                <p className="text-xs text-slate-600">Como entregar: tabela, tópicos, tom de voz, etc.</p>
              </div>
            </div>
          </div>

          {/* Desafio Interativo: Prompt Ruim vs Prompt Bom */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
            <h4 className="font-bold text-slate-900 text-sm mb-4">
              Laboratório Interativo: Compare o Impacto do Prompt
            </h4>

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setPromptViewMode('bad')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  promptViewMode === 'bad'
                    ? 'bg-red-500 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                ❌ Prompt Genérico (Ruim)
              </button>
              <button
                onClick={() => setPromptViewMode('good')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  promptViewMode === 'good'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                ✨ Prompt Estruturado (Excelente)
              </button>
            </div>

            {promptViewMode === 'bad' ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white border border-red-200">
                  <span className="text-[11px] font-bold text-red-600 uppercase block mb-1">Comando Enviado pelo Usuário:</span>
                  <code className="text-sm text-slate-800 font-mono">"Faça uma campanha para minha empresa."</code>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 text-slate-200 text-xs leading-relaxed font-mono">
                  <span className="text-amber-400 block font-bold mb-1">🤖 Resposta da IA (Genérica e Vaga):</span>
                  "Claro! Aqui está uma ideia de campanha: Compre nossos produtos e melhore sua vida. Faça postagens nas redes sociais e envie e-mails aos seus clientes dizendo que você tem novidades..."
                </div>
                <p className="text-xs text-red-600 font-medium">
                  ⚠️ <strong>Diagnóstico:</strong> Sem contexto, sem público e sem objetivo claro, a IA produz respostas clichês e pouco úteis.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white border border-emerald-200">
                  <span className="text-[11px] font-bold text-emerald-600 uppercase block mb-1">Comando Enviado pelo Usuário:</span>
                  <div className="text-xs text-slate-800 space-y-1 font-mono">
                    <div><strong className="text-blue-700">[Contexto]</strong> Você é um especialista em marketing digital B2B.</div>
                    <div><strong className="text-amber-700">[Objetivo]</strong> Crie uma campanha de lançamento para cursos corporativos voltados a profissionais de RH.</div>
                    <div><strong className="text-emerald-700">[Informações]</strong> Foco em desenvolver liderança e retenção de talentos.</div>
                    <div><strong className="text-purple-700">[Formato]</strong> Entregue 3 ideias de anúncios para LinkedIn com: Gancho, Corpo e Chamada para Ação (CTA).</div>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 text-slate-200 text-xs leading-relaxed">
                  <span className="text-emerald-400 block font-bold mb-2">🤖 Resposta da IA (Pronta para Aplicação):</span>
                  <div className="space-y-2 text-slate-300">
                    <div className="p-2.5 rounded bg-slate-800/80 border border-slate-700">
                      <strong className="text-white">Anúncio 1 (Foco em Retenção):</strong>
                      <p className="mt-1">🪝 <em>Gancho:</em> 70% dos pedidos de demissão não são por salário, mas por falta de desenvolvimento.</p>
                      <p><em>Corpo:</em> Conheça nossa nova trilha de formação executiva desenhada para os desafios do RH moderno.</p>
                      <p>🎯 <em>CTA:</em> Baixe a ementa completa no link da bio.</p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-emerald-700 font-medium">
                  💡 <strong>Conclusão:</strong> Prompt estruturado transforma a IA em uma consultora estratégica de alta precisão.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ─── PARTE 2: MATRIZ DE DECISÃO (QUANDO USAR IA?) ─── */
        <div className="p-6 sm:p-8 max-w-3xl mx-auto">
          {!decisionFinished ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Situação {decisionStep + 1} de {SCORM2_DECISION_CASES.length}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Matriz de Decisão Tecnológica
                </span>
              </div>

              {/* Case Card */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 mb-6">
                <span className="text-xs font-bold text-indigo-900 uppercase block mb-1">Cenário Empresarial:</span>
                <p className="text-sm font-semibold text-slate-800 leading-snug">
                  "{SCORM2_DECISION_CASES[decisionStep].title}"
                </p>
              </div>

              <span className="text-xs font-bold text-slate-600 block mb-3">
                Como você resolveria esta necessidade de forma mais eficiente?
              </span>

              {/* 3 Choice Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <button
                  onClick={() => setDecisionAnswers((prev) => ({ ...prev, [decisionStep]: 'ia' }))}
                  className={`p-4 rounded-xl border-2 text-center transition-all cursor-pointer ${
                    decisionAnswers[decisionStep] === 'ia'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950 font-bold'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <Bot className="w-6 h-6 mx-auto mb-2 text-indigo-600" />
                  <span className="text-sm block font-bold">🤖 Usar IA</span>
                  <span className="text-[11px] text-slate-500">Julgamento / Dados</span>
                </button>

                <button
                  onClick={() => setDecisionAnswers((prev) => ({ ...prev, [decisionStep]: 'automacao' }))}
                  className={`p-4 rounded-xl border-2 text-center transition-all cursor-pointer ${
                    decisionAnswers[decisionStep] === 'automacao'
                      ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <Zap className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                  <span className="text-sm block font-bold">⚙️ Usar Automação</span>
                  <span className="text-[11px] text-slate-500">Regras Fixas / RPA</span>
                </button>

                <button
                  onClick={() => setDecisionAnswers((prev) => ({ ...prev, [decisionStep]: 'manual' }))}
                  className={`p-4 rounded-xl border-2 text-center transition-all cursor-pointer ${
                    decisionAnswers[decisionStep] === 'manual'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <User className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                  <span className="text-sm block font-bold">👤 Resolver Manual</span>
                  <span className="text-[11px] text-slate-500">Empatia / Ética</span>
                </button>
              </div>

              {/* Feedback */}
              {decisionAnswers[decisionStep] && (
                <div
                  className={`p-4 rounded-xl border mb-6 text-xs sm:text-sm font-medium ${
                    decisionAnswers[decisionStep] === SCORM2_DECISION_CASES[decisionStep].correctChoice
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {SCORM2_DECISION_CASES[decisionStep].explanation}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    if (decisionStep < SCORM2_DECISION_CASES.length - 1) {
                      setDecisionStep((prev) => prev + 1);
                    } else {
                      setDecisionFinished(true);
                      if (onComplete) onComplete();
                    }
                  }}
                  disabled={!decisionAnswers[decisionStep]}
                  className="px-6 py-3 rounded-xl bg-[#0B2546] hover:bg-[#14355D] text-white font-bold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {decisionStep === SCORM2_DECISION_CASES.length - 1 ? 'Concluir SCORM 2' : 'Próxima Situação'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#0B2546] mb-2">
                Parabéns! Módulo Interativo Concluído!
              </h3>
              <p className="text-slate-600 text-sm max-w-md mx-auto mb-6">
                Você dominou a arte de construir prompts eficientes e compreendeu a matriz de decisão tecnológica entre IA, Automação e Solução Humana.
              </p>
              <button
                onClick={() => {
                  setDecisionFinished(false);
                  setDecisionStep(0);
                  setDecisionAnswers({});
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
              >
                Refazer Matriz de Decisão
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScormInteractiveViewer;
