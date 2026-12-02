import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Award, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  HelpCircle, 
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface QuizQuestion {
  id: number;
  category: 'Conceitual' | 'Cenário Prático' | 'Tomada de Decisão';
  text: string;
  options: string[];
  correct: number;
  explanation: string;
}

export const AI_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'Conceitual',
    text: 'Qual é a principal diferença entre Inteligência Artificial e Automação Tradicional (RPA)?',
    options: [
      'A automação tradicional possui consciência própria, enquanto a IA depende de código manual estático.',
      'A automação tradicional executa regras rígidas pré-programadas (Se X, então Y), enquanto a IA aprende padrões e lida com dados não estruturados e probabilidades.',
      'Não há diferença real; ambos os termos são sinônimos para planilhas eletrônicas avançadas.',
      'A IA só funciona em robôs físicos industriais, enquanto a automação tradicional é exclusivamente em nuvem.',
    ],
    correct: 1,
    explanation: 'A automação segue regras estáticas. A IA analisa dados variáveis e infere probabilidades para lidar com linguagem, imagens e previsões.',
  },
  {
    id: 2,
    category: 'Conceitual',
    text: 'O que define a IA Generativa (GenAI) em relação aos outros tipos de Inteligência Artificial?',
    options: [
      'É capaz de criar novos conteúdos originais (textos, códigos, imagens e áudios) a partir de instruções em linguagem natural.',
      'Serve apenas para calcular somatórios em bancos de dados SQL.',
      'É um software que funciona sem necessidade de energia elétrica.',
      'Trata-se apenas de um corretor ortográfico tradicional embutido em editores de texto.',
    ],
    correct: 0,
    explanation: 'A IA Generativa cria conteúdos novos e complexos a partir de comandos textuais (prompts).',
  },
  {
    id: 3,
    category: 'Conceitual',
    text: 'Como os Grandes Modelos de Linguagem (LLMs, como ChatGPT e Claude) produzem suas respostas?',
    options: [
      'Consultam uma pessoa oculta que digita as respostas em tempo real.',
      'Calculam estatisticamente a próxima palavra mais provável e coerente com base em bilhões de parâmetros de treino.',
      'Criam consciência moral e sentimentos reais sobre o assunto perguntado.',
      'Criam cópias exatas e idênticas de páginas inteiras da internet sem processamento.',
    ],
    correct: 1,
    explanation: 'Os LLMs utilizam redes neurais profundas para prever sequências de tokens/palavras mais prováveis de acordo com o contexto informado.',
  },
  {
    id: 4,
    category: 'Conceitual',
    text: 'Quais são os 4 blocos essenciais para construir um prompt empresarial de alto desempenho?',
    options: [
      'Título, Subtítulo, Rodapé e Número de Página.',
      'Contexto (papel/situação), Objetivo (o que precisa), Informações (regras/dados) e Formato (como entregar).',
      'Pergunta curta, E-mail de destino, Assinatura e Data.',
      'Apenas uma palavra-chave genérica em letras maiúsculas.',
    ],
    correct: 1,
    explanation: 'A estrutura Contexto + Objetivo + Informações + Formato garante respostas precisas e customizadas para o negócio.',
  },
  {
    id: 5,
    category: 'Cenário Prático',
    text: 'Uma empresa recebe 10.000 avaliações de clientes por mês nas redes sociais e precisa classificar automaticamente os principais motivos de insatisfação. Qual é a aplicação mais adequada?',
    options: [
      'Digitação manual em uma planilha por um estagiário.',
      'Inteligência Artificial com Processamento de Linguagem Natural (PLN) e análise de sentimento.',
      'Configuração de um robô para enviar e-mails de cobrança.',
      'Backup semanal do servidor de banco de dados.',
    ],
    correct: 1,
    explanation: 'O PLN permite interpretar a linguagem humana, classificar nuances de sentimento e agrupar tópicos de reclamação em larga escala.',
  },
  {
    id: 6,
    category: 'Cenário Prático',
    text: 'O time de marketing precisa produzir 15 variações de anúncios semanais para LinkedIn, com ganchos e CTAs diferentes. Como a IA deve ser utilizada?',
    options: [
      'Como copiloto criativo para gerar rascunhos, variações A/B e testes de copy, cabendo ao time humano a curadoria e refinamento final.',
      'Publicar automaticamente tudo o que a IA gerar sem qualquer revisão ou validação humana.',
      'Substituir 100% da equipe de marketing e desligar todos os designers.',
      'Proibir o time de usar ferramentas digitais.',
    ],
    correct: 0,
    explanation: 'A IA atua como aceleradora de produtividade e ideação, enquanto a supervisão humana garante o alinhamento com a marca.',
  },
  {
    id: 7,
    category: 'Cenário Prático',
    text: 'Uma instituição financeira deseja identificar clientes com alto risco de cancelamento (churn) antes que eles solicitem o encerramento da conta. Qual abordagem deve ser aplicada?',
    options: [
      'Machine Learning preditivo analisando o histórico transacional, frequência de uso e comportamento.',
      'Envio diário de 50 notificações genéricas para todos os usuários.',
      'Aguardar o cliente cancelar e depois perguntar o motivo.',
      'Desenvolver um formulário em papel para preenchimento presencial.',
    ],
    correct: 0,
    explanation: 'Modelos preditivos de Machine Learning identificam correlações sutis nos dados para antecipar comportamentos futuros.',
  },
  {
    id: 8,
    category: 'Tomada de Decisão',
    text: 'Em qual das seguintes situações a IA NÃO seria a melhor escolha, sendo recomendada a automação tradicional de regras (RPA)?',
    options: [
      'Interpretar um contrato jurídico complexo e apontar riscos de conformidade.',
      'Enviar automaticamente um e-mail com a nota fiscal em PDF assim que o pagamento no cartão for confirmado pelo gateway.',
      'Criar um roteiro de treinamento personalizado para novos líderes.',
      'Analisar imagens de radiografia médica para auxílio no diagnóstico.',
    ],
    correct: 1,
    explanation: 'O envio de e-mail com anexo pós-pagamento é um processo 100% determinístico baseado em evento, ideal para automação clássica.',
  },
  {
    id: 9,
    category: 'Tomada de Decisão',
    text: 'Em qual cenário a decisão final e a empatia humana são indispensáveis e NÃO devem ser totalmente terceirizadas para uma IA?',
    options: [
      'Condução de uma conversa sensível de desligamento ou gestão de crise ética e reputacional na organização.',
      'Formatação de uma tabela de despesas em ordem alfabética.',
      'Geração de fórmulas de PROCV no Excel.',
      'Conversão de um arquivo de áudio em texto transcrito.',
    ],
    correct: 0,
    explanation: 'Relações humanas, ética, inteligência emocional e negociações de alta complexidade exigem discernimento humano indispensável.',
  },
  {
    id: 10,
    category: 'Tomada de Decisão',
    text: 'Qual é a melhor estratégia recomendada para empresas que desejam iniciar a transformação digital com Inteligência Artificial?',
    options: [
      'Tentar automatizar todos os departamentos simultaneamente sem planejamento.',
      'Começar identificando um problema real e específico, testar um piloto com métricas claras, validar o retorno (ROI) e evoluir gradualmente.',
      'Comprar as ferramentas mais caras do mercado sem treinar a equipe.',
      'Aguardar 10 anos até que a tecnologia não sofra mais nenhuma atualização.',
    ],
    correct: 1,
    explanation: 'A abordagem ágil de identificar uma dor clara, rodar um piloto mensurável e expandir com base em aprendizado real é a mais sustentável.',
  },
];

const PASSING_SCORE = 70;

export const AiBusinessQuizView: React.FC<{
  lessonTitle?: string;
  onComplete?: () => void;
}> = ({ lessonTitle = 'Avaliação — Fundamentos de IA para Negócios', onComplete }) => {
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const total = AI_QUIZ_QUESTIONS.length;
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((answeredCount / total) * 100);
  const question = AI_QUIZ_QUESTIONS[current];
  const isLastQuestion = current === total - 1;

  const handleAnswer = (i: number) => setSelectedOption(i);

  const handleNext = () => {
    if (selectedOption === null) return;
    const updated = { ...answers, [question.id]: selectedOption };
    setAnswers(updated);

    if (isLastQuestion) {
      setPhase('result');
      if (onComplete) onComplete();
    } else {
      const nextQ = current + 1;
      setCurrent(nextQ);
      setSelectedOption(updated[AI_QUIZ_QUESTIONS[nextQ].id] ?? null);
    }
  };

  const handlePrev = () => {
    if (current === 0) return;
    const prevQ = current - 1;
    setCurrent(prevQ);
    setSelectedOption(answers[AI_QUIZ_QUESTIONS[prevQ].id] ?? null);
  };

  const handleJumpTo = (i: number) => {
    setCurrent(i);
    setSelectedOption(answers[AI_QUIZ_QUESTIONS[i].id] ?? null);
  };

  const handleRetry = () => {
    setPhase('intro');
    setCurrent(0);
    setAnswers({});
    setSelectedOption(null);
  };

  const score = AI_QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
  const scorePercent = Math.round((score / total) * 100);
  const passed = scorePercent >= PASSING_SCORE;

  // Intro Phase
  if (phase === 'intro') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-white rounded-2xl border border-slate-200 shadow-sm my-2">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 text-[#F2722B] flex items-center justify-center mx-auto mb-5 shadow-xs">
            <FileText className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B2546] mb-2">
            {lessonTitle}
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mb-6 leading-relaxed">
            Avaliação oficial para validação dos conhecimentos teóricos e práticos do treinamento.
            Nota mínima para aprovação e certificação: <strong>{PASSING_SCORE}%</strong>.
          </p>

          <div className="flex items-center justify-center gap-6 mb-8 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
            <div className="text-center">
              <div className="text-2xl font-bold text-[#0B2546]">{total}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Questões</div>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div className="text-center">
              <div className="text-2xl font-bold text-[#0B2546]">{PASSING_SCORE}%</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mínimo</div>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div className="text-center">
              <div className="text-2xl font-bold text-[#0B2546]">~15</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Minutos</div>
            </div>
          </div>

          <button
            onClick={() => setPhase('quiz')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#F2722B] hover:bg-[#E65C14] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            Iniciar Avaliação Agora
          </button>
        </div>
      </div>
    );
  }

  // Result Phase
  if (phase === 'result') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-white rounded-2xl border border-slate-200 shadow-sm my-2">
        <div className="max-w-md w-full text-center">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${
              passed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
            }`}
          >
            {passed ? <Award className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
          </div>

          <h2 className={`text-2xl sm:text-3xl font-bold mb-2 ${passed ? 'text-emerald-700' : 'text-rose-600'}`}>
            {passed ? 'Aprovado com Sucesso!' : 'Nota Insuficiente'}
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mb-6 leading-relaxed">
            {passed
              ? 'Parabéns! Você demonstrou domínio completo dos Fundamentos de Inteligência Artificial para Negócios.'
              : `Você atingiu ${scorePercent}%. É necessário obter pelo menos ${PASSING_SCORE}% para concluir o treinamento.`}
          </p>

          <div className="flex items-center justify-center gap-8 mb-8 p-5 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-center">
              <div className={`text-4xl font-black ${passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                {scorePercent}%
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Aproveitamento</div>
            </div>
            <div className="w-px h-10 bg-slate-200" />
            <div className="text-center">
              <div className="text-4xl font-black text-[#0B2546]">{score}/{total}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Acertos</div>
            </div>
          </div>

          {passed ? (
            <div className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm">
              <CheckCircle2 className="w-5 h-5" /> Treinamento 100% Concluído
            </div>
          ) : (
            <button
              onClick={handleRetry}
              className="w-full py-3.5 px-6 rounded-xl bg-[#0B2546] hover:bg-[#14355D] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> Tentar Novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  // Quiz Running Phase
  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 my-2">
      {/* Question Tracker Sidebar (Desktop) */}
      <div className="hidden lg:flex flex-col gap-4 w-44 shrink-0 border-r border-slate-100 pr-5">
        <div>
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <span>Progresso</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#F2722B] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {AI_QUIZ_QUESTIONS.map((q, i) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = i === current;
            return (
              <button
                key={q.id}
                onClick={() => handleJumpTo(i)}
                className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#F2722B] text-white shadow-xs scale-105'
                    : isAnswered
                    ? 'bg-[#0B2546] text-white'
                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 text-[9px] font-bold uppercase tracking-wider mt-auto text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded bg-[#F2722B]" /> Atual
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded bg-[#0B2546]" /> Respondida
          </div>
        </div>
      </div>

      {/* Question Main Panel */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#0B2546] text-[10px] font-bold uppercase">
              {question.category}
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              Questão {current + 1} de {total}
            </span>
          </div>

          <div className="lg:hidden flex items-center gap-2 text-[11px] text-slate-400 font-mono">
            {progress}% respondido
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col"
          >
            <h3 className="text-base sm:text-lg font-bold text-[#0B2546] mb-5 leading-snug">
              {question.text}
            </h3>

            <div className="space-y-2.5 mb-6">
              {question.options.map((option, i) => {
                const isSelected = selectedOption === i;
                return (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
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
                    <span className="text-xs sm:text-sm font-medium leading-relaxed">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
          <button
            onClick={handlePrev}
            disabled={current === 0}
            className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-[#0B2546] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Anterior
          </button>

          <button
            onClick={handleNext}
            disabled={selectedOption === null}
            className="px-6 py-2.5 rounded-xl bg-[#F2722B] hover:bg-[#E65C14] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs"
          >
            {isLastQuestion ? 'Finalizar Avaliação' : 'Próxima'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiBusinessQuizView;
