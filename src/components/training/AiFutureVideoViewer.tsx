import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  Maximize, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Quote, 
  Lightbulb, 
  Target, 
  ShieldCheck, 
  TrendingUp 
} from 'lucide-react';

export const AiFutureVideoViewer: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(28);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="w-full flex flex-col gap-6 my-2">
      {/* Main Video Screen Container */}
      <div className="w-full aspect-video bg-slate-950 rounded-2xl overflow-hidden shadow-2xl relative flex items-center justify-center border border-slate-800 group select-none">
        {/* Cinematic Backdrop with Glowing Waves */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#061427] via-[#0A1E38] to-[#040C18]">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #38BDF8 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>

        {/* Video Visual Content Mockup */}
        <div className="relative z-10 text-center px-6 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-4 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" /> Aula Magna • Visão Estratégica
          </div>

          <h2 className="text-xl sm:text-3xl font-black text-white leading-tight mb-3">
            O Futuro do Trabalho com Inteligência Artificial
          </h2>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 font-medium">
            "A Inteligência Artificial não vai substituir você. Mas o profissional que sabe usar IA estrategicamente vai substituir quem não sabe."
          </p>

          <button
            onClick={togglePlay}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-r from-[#F05A22] to-[#EB5B17] text-white flex items-center justify-center mx-auto shadow-[0_0_35px_rgba(242,101,34,0.6)] hover:scale-108 active:scale-95 transition-all cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 fill-white" />
            ) : (
              <Play className="w-8 h-8 fill-white translate-x-0.5" />
            )}
          </button>
        </div>

        {/* Bottom Custom Video Controls */}
        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-2 z-20">
          {/* Progress bar */}
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pos = (e.clientX - rect.left) / rect.width;
              setProgress(Math.round(pos * 100));
            }}
            className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden cursor-pointer hover:h-2 transition-all relative"
          >
            <div
              className="h-full bg-gradient-to-r from-[#F2722B] to-amber-400 rounded-full transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-white/90 font-medium">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="hover:text-white cursor-pointer">
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <span className="font-mono text-[11px] text-slate-300">05:04 / 18:00</span>
              <Volume2 className="w-4 h-4 text-slate-300 cursor-pointer hidden sm:block" />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-amber-300 font-semibold hidden md:inline">
                Qualidade 1080p HD
              </span>
              <Maximize className="w-4 h-4 text-slate-300 hover:text-white cursor-pointer" />
            </div>
          </div>
        </div>
      </div>

      {/* Strategic Synthesis Card & Inspiring Closing Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main synthesis takeaways */}
        <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-[#0B2546] text-base flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Pilares Estratégicos Discutidos na Aula
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block mb-1">1. Mudança de Paradigma</strong>
              Deixamos de executar tarefas mecânicas para atuar como diretores e curadores de IA.
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block mb-1">2. Pensamento Crítico</strong>
              Nunca aceite uma resposta sem validar fontes, coerência e alinhamento ético.
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block mb-1">3. O Fator Humano</strong>
              Empatia, negociação, liderança e contexto continuam sendo insubstituíveis.
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <strong className="text-slate-900 block mb-1">4. Metodologia de Começo Rápido</strong>
              Identifique uma dor específica, faça um protótipo, meça o ganho e expanda.
            </div>
          </div>
        </div>

        {/* Closing Inspiring Quote Box */}
        <div className="bg-gradient-to-br from-[#0B2546] to-[#041224] text-white rounded-2xl p-6 shadow-md flex flex-col justify-between border border-slate-800">
          <div>
            <Quote className="w-8 h-8 text-[#F2722B] mb-2 opacity-80" />
            <p className="text-xs sm:text-sm font-medium leading-relaxed text-slate-200 italic">
              "Você não precisa transformar toda a sua empresa com Inteligência Artificial amanhã.
              Comece identificando um problema. Faça um teste. Meça o resultado. E evolua."
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Equipe Lector Live</span>
            <span className="text-[#F2722B]">Conselho Executivo</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiFutureVideoViewer;
