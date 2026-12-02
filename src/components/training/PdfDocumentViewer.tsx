import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Download, 
  Printer, 
  BookOpen, 
  FileText, 
  CheckCircle,
  Brain,
  Cpu,
  Layers,
  Sparkles,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import logoLector from '../../assets/logo-lector.svg';

interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

const PDF_CHAPTERS: Chapter[] = [
  {
    id: 1,
    title: 'Capítulo 1 — O que é Inteligência Artificial',
    subtitle: 'Conceito, presença no cotidiano e por que ganhou tanta força',
    icon: <Brain className="w-5 h-5 text-[#F2722B]" />,
    content: (
      <div className="space-y-6 text-slate-700 leading-relaxed text-sm">
        <div className="p-4 bg-orange-50/80 border-l-4 border-[#F2722B] rounded-r-xl">
          <h4 className="font-bold text-[#0B2546] text-base mb-1">Conceito Essencial</h4>
          <p>
            Inteligência Artificial (IA) é o ramo da ciência da computação dedicado a desenvolver sistemas 
            capazes de realizar tarefas que normalmente exigiriam <strong>inteligência humana</strong> — como 
            reconhecer padrões, aprender com experiências, compreender linguagem e tomar decisões baseadas em dados.
          </p>
        </div>

        <div>
          <h4 className="font-bold text-[#0B2546] text-base mb-2">1.1 Onde a IA já está presente</h4>
          <p className="mb-3">
            A IA não é uma tecnologia do futuro: ela já opera nos bastidores de quase todas as interações digitais modernas:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="font-semibold text-slate-900 block mb-1">📱 Algoritmos de Recomendação</span>
              <span className="text-xs text-slate-600">Netflix, Spotify, feeds de redes sociais e e-commerces que prevêem seus interesses.</span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="font-semibold text-slate-900 block mb-1">🚗 Navegação e Mobilidade</span>
              <span className="text-xs text-slate-600">Waze e Google Maps calculando rotas dinâmicas com previsão de tráfego em tempo real.</span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="font-semibold text-slate-900 block mb-1">🏦 Detecção de Fraudes</span>
              <span className="text-xs text-slate-600">Bancos bloqueando compras suspeitas em milissegundos através de análise de anomalias.</span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="font-semibold text-slate-900 block mb-1">💬 Assistentes Virtuais</span>
              <span className="text-xs text-slate-600">Siri, Alexa e chatbots de suporte ao cliente com processamento de linguagem natural.</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-[#0B2546] text-base mb-2">1.2 Por que a IA ganhou tanta força agora?</h4>
          <p>
            O salto exponencial recente da IA deve-se à convergência de 3 pilares fundamentais:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1.5 text-xs sm:text-sm text-slate-600">
            <li><strong>Volume massivo de dados (Big Data):</strong> A digitalização global gerou a matéria-prima necessária para treinar modelos complexos.</li>
            <li><strong>Poder computacional acelerado:</strong> A evolução das GPUs e TPUs possibilitou processar bilhões de parâmetros em tempo viável.</li>
            <li><strong>Avanço em arquiteturas neurais (Transformers):</strong> A descoberta de novas arquiteturas permitiu à IA compreender contextos longos e gerar conteúdos coerentes.</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: 2,
    title: 'Capítulo 2 — IA, Automação e Software Tradicional',
    subtitle: 'Entendendo as diferenças fundamentais com exemplos práticos',
    icon: <Cpu className="w-5 h-5 text-sky-600" />,
    content: (
      <div className="space-y-6 text-slate-700 leading-relaxed text-sm">
        <p>
          Muitas empresas confundem <strong>software tradicional</strong>, <strong>automação de regras</strong> e <strong>inteligência artificial</strong>. 
          Saber diferenciar essas tecnologias é o primeiro passo para não desperdiçar investimentos.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-[11px]">
              <tr>
                <th className="p-3 border-b border-slate-200">Abordagem</th>
                <th className="p-3 border-b border-slate-200">Como Funciona</th>
                <th className="p-3 border-b border-slate-200">Exemplo Prático</th>
                <th className="p-3 border-b border-slate-200">Limitação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr className="hover:bg-slate-50">
                <td className="p-3 font-semibold text-[#0B2546]">Software Tradicional</td>
                <td className="p-3 text-slate-600">Executa lógica estática previamente programada (Se X, então Y).</td>
                <td className="p-3 text-slate-600">Planilha calculando soma de colunas ou sistema de folha de pagamento.</td>
                <td className="p-3 text-slate-600">Não aprende e não lida com imprevistos fora do código.</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="p-3 font-semibold text-blue-700">Automação (RPA)</td>
                <td className="p-3 text-slate-600">Replica ações humanas repetitivas de forma acelerada.</td>
                <td className="p-3 text-slate-600">Enviar e-mail automático com boleto quando uma compra é aprovada.</td>
                <td className="p-3 text-slate-600">Se o formato mudar 1 milímetro, o fluxo pode quebrar.</td>
              </tr>
              <tr className="hover:bg-slate-50 bg-orange-50/40">
                <td className="p-3 font-semibold text-[#F2722B]">Inteligência Artificial</td>
                <td className="p-3 text-slate-600">Identifica padrões em dados não estruturados e faz inferências probabilísticas.</td>
                <td className="p-3 text-slate-600">Ler 10.000 avaliações de clientes e classificar o sentimento e principais queixas.</td>
                <td className="p-3 text-slate-600">Requer validação humana e depende da qualidade dos dados de treino.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <strong className="block mb-1 text-sm text-sky-950">💡 Regra de Ouro para Decisão:</strong>
          Se o processo é 100% determinístico e segue regras fixas → use <strong>Automação</strong>. 
          Se o processo exige julgamento sobre linguagem, imagens ou dados variáveis → use <strong>IA</strong>.
        </div>
      </div>
    ),
  },
  {
    id: 3,
    title: 'Capítulo 3 — Principais Tipos e Ramos de IA',
    subtitle: 'IA Generativa, Machine Learning, PLN e Visão Computacional',
    icon: <Layers className="w-5 h-5 text-indigo-600" />,
    content: (
      <div className="space-y-6 text-slate-700 leading-relaxed text-sm">
        <p>
          A Inteligência Artificial é um campo amplo composto por diversas especialidades. As 4 principais vertentes aplicadas aos negócios são:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/40">
            <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm mb-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>1. IA Generativa (GenAI)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Modelos capazes de gerar <strong>novos conteúdos originais</strong> (textos, imagens, áudios, códigos) a partir de comandos textuais (prompts).
              <br /><strong className="text-indigo-950">Exemplos:</strong> ChatGPT, Claude, Midjourney, Copilot.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/40">
            <div className="flex items-center gap-2 font-bold text-blue-900 text-sm mb-1.5">
              <Cpu className="w-4 h-4 text-blue-600" />
              <span>2. Machine Learning (ML)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Algoritmos que analisam dados históricos para <strong>prever comportamentos futuros</strong> ou classificar informações sem serem explicitamente programados.
              <br /><strong className="text-blue-950">Exemplos:</strong> Previsão de churn, scoring de crédito, precificação dinâmica.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40">
            <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm mb-1.5">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>3. Processamento de Linguagem Natural (PLN)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Capacidade dos computadores de <strong>compreender, traduzir e interpretar a linguagem humana</strong> falada ou escrita.
              <br /><strong className="text-emerald-950">Exemplos:</strong> Tradução automática, análise de sentimento em redes sociais, transcrição de voz.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/40">
            <div className="flex items-center gap-2 font-bold text-amber-900 text-sm mb-1.5">
              <Layers className="w-4 h-4 text-amber-600" />
              <span>4. Visão Computacional</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sistemas treinados para <strong>extrair informações e entender imagens e vídeos digitais</strong>.
              <br /><strong className="text-amber-950">Exemplos:</strong> Reconhecimento facial, leitura de placas, inspeção de qualidade industrial e leitura de notas fiscais (OCR).
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    title: 'Capítulo 4 — Como a IA Aprende',
    subtitle: 'Dados, padrões, ciclo de treinamento e limitações inerentes',
    icon: <Sparkles className="w-5 h-5 text-amber-600" />,
    content: (
      <div className="space-y-6 text-slate-700 leading-relaxed text-sm">
        <p>
          Diferente dos softwares convencionais que são programados linha por linha por humanos, a IA aprende por meio de <strong>exposição massiva a exemplos</strong>.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
          <div className="flex-1">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center mx-auto mb-1">1</span>
            <span className="font-semibold text-xs text-slate-900 block">Coleta de Dados</span>
            <span className="text-[11px] text-slate-500">Milhões de textos, imagens ou tabelas</span>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 rotate-90 sm:rotate-0" />
          <div className="flex-1">
            <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center mx-auto mb-1">2</span>
            <span className="font-semibold text-xs text-slate-900 block">Detecção de Padrões</span>
            <span className="text-[11px] text-slate-500">Cálculo de correlações e pesos estatísticos</span>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 rotate-90 sm:rotate-0" />
          <div className="flex-1">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center mx-auto mb-1">3</span>
            <span className="font-semibold text-xs text-slate-900 block">Ajuste & Validação</span>
            <span className="text-[11px] text-slate-500">Reforço por feedback humano (RLHF)</span>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-bold text-[#0B2546] text-base">Conceito Crítico: A IA não "pensa", ela calcula probabilidades</h4>
          <p className="text-xs sm:text-sm text-slate-600">
            Quando um modelo de linguagem (LLM) gera um parágrafo, ele está continuamente calculando: 
            <em> "Dado todo o texto anterior, qual é a próxima palavra estatisticamente mais provável e relevante?"</em>.
            Não há consciência, emoção ou intenção — apenas processamento matemático avançado.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 5,
    title: 'Capítulo 5 — O que a IA Consegue e NÃO Consegue Fazer',
    subtitle: 'Alinhando expectativas e entendendo a fronteira da tecnologia',
    icon: <ShieldAlert className="w-5 h-5 text-rose-600" />,
    content: (
      <div className="space-y-6 text-slate-700 leading-relaxed text-sm">
        <p>
          Para liderar iniciativas bem-sucedidas de IA, é crucial saber exatamente o que esperar e onde manter a supervisão humana ativa.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
            <div className="flex items-center gap-2 font-bold text-emerald-800 text-sm mb-3">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>O que a IA faz com excelência:</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              <li>✓ Sintetizar relatórios extensos e extrair pontos-chave em segundos.</li>
              <li>✓ Gerar rascunhos de e-mails, artigos, códigos e roteiros.</li>
              <li>✓ Identificar anomalias e tendências em volumes colossais de dados.</li>
              <li>✓ Atendimento preliminar 24/7 com resolução de dúvidas frequentes.</li>
              <li>✓ Tradução instantânea contextualizada em dezenas de idiomas.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50">
            <div className="flex items-center gap-2 font-bold text-rose-800 text-sm mb-3">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>O que a IA NÃO consegue fazer:</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              <li>✗ Substituir o julgamento ético, moral e bom senso humano.</li>
              <li>✗ Entender o contexto político, cultural e emocional das relações.</li>
              <li>✗ Garantir 100% de precisão (risco de <em>alucinações</em>).</li>
              <li>✗ Assumir responsabilidade legal ou executiva por decisões.</li>
              <li>✗ Criar empatia genuína em negociações complexas e crises.</li>
            </ul>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 text-white text-xs leading-relaxed">
          <strong className="text-amber-400 block text-sm mb-1">📌 Conclusão do Módulo Teórico:</strong>
          A IA deve ser encarada como um <strong>copiloto de altíssima produtividade</strong>, nunca como um substituto autônomo do profissional. 
          O valor real nasce da combinação entre a velocidade da IA e o discernimento estratégico humano.
        </div>
      </div>
    ),
  },
];

export const PdfDocumentViewer: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);

  const currentChapter = PDF_CHAPTERS[currentPage];
  const totalPages = PDF_CHAPTERS.length;

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1);
    } else if (onComplete) {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  return (
    <div className="w-full flex flex-col bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden shadow-sm my-2">
      {/* PDF Header / Toolbar */}
      <div className="bg-[#0B1E36] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 select-none">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-amber-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs sm:text-sm font-bold block text-white">
              Apostila Oficial: Fundamentos da Inteligência Artificial
            </span>
            <span className="text-[11px] text-slate-400">
              Lector Tecnologia • Material Didático Digital
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="hidden sm:flex items-center bg-white/10 rounded-lg p-0.5 text-xs text-slate-300">
            <button
              onClick={() => setZoomLevel((prev) => Math.max(80, prev - 10))}
              className="p-1.5 hover:text-white transition-colors cursor-pointer"
              title="Diminuir Zoom"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((prev) => Math.min(130, prev + 10))}
              className="p-1.5 hover:text-white transition-colors cursor-pointer"
              title="Aumentar Zoom"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Page navigator */}
          <div className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg text-xs">
            <button
              onClick={handlePrev}
              disabled={currentPage === 0}
              className="p-0.5 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-slate-200">
              {currentPage + 1} / {totalPages}
            </span>
            <button
              onClick={handleNext}
              disabled={currentPage === totalPages - 1}
              className="p-0.5 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Print / Download mock */}
          <button
            onClick={() => window.print()}
            className="p-2 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer hidden md:block"
            title="Imprimir"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PDF Main Reading Canvas */}
      <div className="p-4 sm:p-8 flex justify-center items-start overflow-x-auto min-h-[520px]">
        <div
          className="w-full max-w-3xl bg-white rounded-xl shadow-md border border-slate-200/80 p-6 sm:p-10 transition-all"
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
        >
          {/* Document Header with Lector Brand */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
            <img src={logoLector} alt="Lector" className="h-6 w-auto opacity-80" />
            <div className="text-right">
              <span className="text-[11px] font-bold text-[#F2722B] uppercase tracking-wider block">
                Módulo 1 • Fundamentos
              </span>
              <span className="text-[11px] text-slate-400">Página {currentPage + 1} de {totalPages}</span>
            </div>
          </div>

          {/* Chapter Title */}
          <div className="mb-6">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="p-2 rounded-lg bg-slate-100">{currentChapter.icon}</div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0B2546]">
                {currentChapter.title}
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {currentChapter.subtitle}
            </p>
          </div>

          {/* Chapter Body Content */}
          <div className="my-6">{currentChapter.content}</div>

          {/* Document Footer */}
          <div className="border-t border-slate-200 pt-4 mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
            <span>© 2026 Lector Tecnologia — Uso exclusivo educacional</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                disabled={currentPage === 0}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed font-medium text-xs flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Página Anterior
              </button>
              <button
                onClick={handleNext}
                className="px-3 py-1.5 rounded-lg bg-[#0B2546] hover:bg-[#14355D] text-white cursor-pointer font-medium text-xs flex items-center gap-1"
              >
                {currentPage === totalPages - 1 ? 'Concluir Leitura ✓' : 'Próxima Página'}
                {currentPage < totalPages - 1 && <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Thumbnails Bar */}
      <div className="bg-slate-200/70 border-t border-slate-300 p-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {PDF_CHAPTERS.map((chap, idx) => (
          <button
            key={chap.id}
            onClick={() => setCurrentPage(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              currentPage === idx
                ? 'bg-[#0B2546] text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-300/60'
            }`}
          >
            Capítulo {chap.id}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PdfDocumentViewer;
