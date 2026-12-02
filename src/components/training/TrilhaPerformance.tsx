import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight, ChevronDown, Lock, Play, FileText, HelpCircle, Award,
  Box, Target, List, MonitorPlay, Video, UploadCloud, MessageSquare, User
} from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────
interface PerfItem {
  id: string;
  type: string;
  title: string;
  completed: boolean;
}

interface PerfEtapa {
  id: string;
  number: number;
  title: string;
  progress: number;
  items: PerfItem[];
}

interface TrilhaPerformanceProps {
  trailTitle: string;
  etapas: PerfEtapa[];
  progresso: number;
  aproveitamento: number;
  /** Aproveitamento mínimo exigido para aprovação (%) */
  requerido?: number;
  /** Carga horária já cumprida */
  cargaFeita?: string;
  /** Carga horária total da trilha */
  cargaTotal?: string;
  /** Data de início exibida no card de status */
  inicio?: string;
  onContinue?: () => void;
}

// ── Estilo por tipo de conteúdo (ícone + cores do bloco) ───────
const TYPE_STYLE: Record<string, { icon: React.ReactNode; bg: string; fg: string }> = {
  'Vídeos':       { icon: <Play size={18} />,          bg: 'bg-brand/10',   fg: 'text-brand' },
  'Gravado':      { icon: <Video size={18} />,         bg: 'bg-brand/10',   fg: 'text-brand' },
  'Webconferência': { icon: <MonitorPlay size={18} />, bg: 'bg-brand/10',   fg: 'text-brand' },
  'Documentos':   { icon: <FileText size={18} />,      bg: 'bg-sky-50',     fg: 'text-sky-600' },
  'Tópico':       { icon: <List size={18} />,          bg: 'bg-sky-50',     fg: 'text-sky-600' },
  'Scorm':        { icon: <Box size={18} />,           bg: 'bg-indigo-50',  fg: 'text-indigo-600' },
  'Treinamento':  { icon: <Target size={18} />,        bg: 'bg-indigo-50',  fg: 'text-indigo-600' },
  'Avaliação':    { icon: <HelpCircle size={18} />,    bg: 'bg-amber-50',   fg: 'text-amber-600' },
  'Avaliação de reação/pesquisa': { icon: <MessageSquare size={18} />, bg: 'bg-amber-50', fg: 'text-amber-600' },
  'Entrega de atividade': { icon: <UploadCloud size={18} />, bg: 'bg-amber-50', fg: 'text-amber-600' },
  'Aula presencial': { icon: <User size={18} />,       bg: 'bg-sky-50',     fg: 'text-sky-600' },
  'Certificado':  { icon: <Award size={18} />,         bg: 'bg-emerald-50', fg: 'text-emerald-600' },
};
const typeStyle = (type: string) =>
  TYPE_STYLE[type] ?? { icon: <FileText size={18} />, bg: 'bg-gray-100', fg: 'text-gray-500' };

const fmtPct = (n: number) => `${n.toFixed(2).replace('.00', '').replace('.', ',')}%`;

// ── KPI card ───────────────────────────────────────────────────
const Kpi = ({ label, value, sub, accent, valueClass = 'text-[#041433]', small = false }: {
  label: string; value: string; sub: string; accent: string; valueClass?: string; small?: boolean;
}) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
    <div className={`h-[3px] w-full ${accent}`} />
    <div className="px-4 py-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.07em] text-gray-400">{label}</p>
      <p className={`${small ? 'text-[17px]' : 'text-[26px]'} font-black tracking-tight leading-none mt-2 ${valueClass}`}>
        {value}
      </p>
      <p className="text-[11px] text-gray-500 mt-1.5">{sub}</p>
    </div>
  </div>
);

// ── Main ───────────────────────────────────────────────────────
export const TrilhaPerformance: React.FC<TrilhaPerformanceProps> = ({
  trailTitle,
  etapas,
  progresso,
  aproveitamento,
  requerido = 100,
  cargaFeita = '02:00',
  cargaTotal = '06:00',
  inicio,
  onContinue,
}) => {
  const [filtro, setFiltro] = useState<string>('todas');

  const allItems = useMemo(() => etapas.flatMap(e => e.items), [etapas]);
  const doneCount = allItems.filter(i => i.completed).length;

  // Etapa atual = primeira não concluída (ou a última, se tudo pronto)
  const etapaAtualIdx = useMemo(() => {
    const idx = etapas.findIndex(e => e.items.some(i => !i.completed));
    return idx === -1 ? Math.max(etapas.length - 1, 0) : idx;
  }, [etapas]);
  const etapaAtual = etapas[etapaAtualIdx];

  const concluida = progresso >= 100;
  const naoIniciada = doneCount === 0;
  const status = concluida ? 'CONCLUÍDA' : naoIniciada ? 'NÃO INICIADA' : 'EM ANDAMENTO';
  const statusAccent = concluida ? 'bg-emerald-500' : naoIniciada ? 'bg-gray-300' : 'bg-sky-500';
  const statusText = concluida ? 'text-emerald-600' : naoIniciada ? 'text-gray-500' : 'text-sky-600';

  const faltam = Math.max(requerido - aproveitamento, 0);

  // Barras: todas as etapas, ou os conteúdos de uma etapa específica
  const bars = useMemo(() => {
    if (filtro === 'todas') {
      return etapas.map(e => ({ key: e.id, label: `Etapa ${e.number}`, full: e.title, value: e.progress }));
    }
    const etapa = etapas.find(e => e.id === filtro);
    if (!etapa) return [];
    return etapa.items.map(i => ({ key: i.id, label: i.title, full: i.title, value: i.completed ? 100 : 0 }));
  }, [filtro, etapas]);

  // Próximos conteúdos da etapa atual — o primeiro pendente vira "Continuar"
  const proximos = useMemo(() => {
    const items = etapaAtual?.items ?? [];
    let primeiroPendente = true;
    return items.map(item => {
      let badge: 'done' | 'continue' | 'todo' | 'locked' = 'todo';
      if (item.completed) {
        badge = 'done';
      } else if (item.type === 'Certificado' && !concluida) {
        badge = 'locked';
      } else if (primeiroPendente) {
        badge = 'continue';
        primeiroPendente = false;
      }
      return { ...item, badge };
    });
  }, [etapaAtual, concluida]);

  return (
    <div className="w-full space-y-4">

      {/* ───── Hero ───── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center gap-5">
        <div
          className="relative w-[84px] h-[84px] flex-none rounded-full"
          style={{ background: `conic-gradient(var(--brand-color) ${progresso}%, #EEF2F7 0)` }}
        >
          <div className="absolute inset-[8px] bg-white rounded-full" />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[21px] font-black text-[#041433] leading-none">{Math.round(progresso)}%</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.07em] text-gray-400 mt-1">Progresso</span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="text-[19px] font-bold text-[#041433] tracking-tight leading-snug">{trailTitle}</h2>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-2 text-[12px] text-gray-500 font-medium">
            <span>Etapa {etapaAtual ? etapaAtual.number : 0} de {etapas.length}</span>
            <span className="text-gray-300">·</span>
            <span>{doneCount} de {allItems.length} conteúdos concluídos</span>
            <span className="text-gray-300">·</span>
            <span className={`inline-flex items-center gap-1.5 font-bold ${statusText}`}>
              <i className={`w-2 h-2 rounded-full ${statusAccent}`} />
              {concluida ? 'Concluída' : naoIniciada ? 'Não iniciada' : 'Em andamento'}
            </span>
          </div>
        </div>

        <button
          onClick={onContinue}
          className="flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand text-white text-[13px] font-bold shadow-sm hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 transition-all"
        >
          {naoIniciada ? 'Começar trilha' : concluida ? 'Revisar conteúdos' : 'Continuar de onde parei'}
          <ArrowRight size={15} />
        </button>
      </div>

      {/* ───── KPIs ───── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          label="Aproveitamento requerido"
          value={fmtPct(requerido)}
          sub="mínimo para aprovação"
          accent="bg-brand"
          valueClass="text-brand"
        />
        <Kpi
          label="Aproveitamento parcial"
          value={fmtPct(aproveitamento)}
          sub={faltam > 0 ? `faltam ${fmtPct(faltam).replace('%', '')} pontos` : 'meta atingida'}
          accent="bg-brand"
          valueClass="text-brand"
        />
        <Kpi
          label="Status atual"
          value={status}
          sub={inicio ? `iniciada em ${inicio}` : 'acompanhamento em tempo real'}
          accent={statusAccent}
          valueClass={statusText}
          small
        />
        <Kpi
          label="Carga horária"
          value={cargaFeita}
          sub={`de ${cargaTotal} totais`}
          accent="bg-[#041433]"
          valueClass="text-[#041433]"
        />
      </div>

      {/* ───── Gráfico + próximos conteúdos ───── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_1fr] gap-4">

        {/* Aproveitamento por etapa */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <h3 className="text-[14px] font-bold text-[#041433] tracking-tight">Aproveitamento por etapa</h3>
            <div className="relative">
              <select
                value={filtro}
                onChange={e => setFiltro(e.target.value)}
                className="appearance-none text-[11px] font-bold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-7 py-1.5 cursor-pointer hover:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/20 transition-colors"
              >
                <option value="todas">Todas as etapas</option>
                {etapas.map(e => (
                  <option key={e.id} value={e.id}>Etapa {e.number}</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="p-5">
            <div className="flex gap-2.5">
              {/* eixo Y */}
              <div className="flex flex-col justify-between h-[240px] pb-[26px] w-7 flex-none text-[10px] font-semibold text-gray-400">
                {[100, 75, 50, 25, 0].map(v => (
                  <span key={v} className="h-0 flex items-center justify-end leading-none">{v}</span>
                ))}
              </div>

              {/* plot */}
              <div className="flex-1 relative min-w-0">
                <div className="absolute inset-x-0 top-0 bottom-[26px] flex flex-col justify-between pointer-events-none">
                  {[0, 1, 2, 3, 4].map(i => <i key={i} className="block h-0 border-t border-gray-100" />)}
                </div>
                <div className="relative flex items-end gap-3 sm:gap-6 h-[240px] pb-[26px]">
                  {bars.map(bar => (
                    <div key={bar.key} className="group flex-1 flex flex-col items-center justify-end h-full relative min-w-0">
                      <span className="absolute -top-[17px] text-[11px] font-black text-gray-500 group-hover:text-brand-dark transition-colors">
                        {Math.round(bar.value)}%
                      </span>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(bar.value, 1.5)}%` }}
                        transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
                        title={`${bar.full} — ${Math.round(bar.value)}%`}
                        className="w-[64%] max-w-[72px] rounded-t-md bg-brand group-hover:bg-brand-dark transition-colors cursor-pointer"
                      />
                      <span className="absolute -bottom-[19px] w-full text-center text-[10px] font-semibold text-gray-500 truncate px-0.5">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Próximos conteúdos */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <h3 className="text-[14px] font-bold text-[#041433] tracking-tight">Próximos conteúdos</h3>
            {etapaAtual && (
              <span className="text-[11px] font-bold text-brand-dark bg-brand/10 border border-brand/20 rounded-lg px-2.5 py-1.5">
                Etapa {etapaAtual.number}
              </span>
            )}
          </div>

          <div className="px-5 py-1">
            {proximos.length === 0 && (
              <p className="py-6 text-[12px] text-gray-400 font-medium text-center">Nenhum conteúdo nesta etapa.</p>
            )}
            {proximos.map(item => {
              const st = typeStyle(item.type);
              return (
                <div key={item.id} className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-none ${st.bg} ${st.fg}`}>
                    {st.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.06em] text-gray-400">{item.type}</p>
                    <p className="text-[12.5px] font-semibold text-[#041433] truncate mt-0.5">{item.title}</p>
                  </div>
                  {item.badge === 'done' && (
                    <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 flex-none">100%</span>
                  )}
                  {item.badge === 'continue' && (
                    <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-brand/10 text-brand-dark flex-none">Continuar</span>
                  )}
                  {item.badge === 'todo' && (
                    <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-500 flex-none">A fazer</span>
                  )}
                  {item.badge === 'locked' && (
                    <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-400 inline-flex items-center gap-1.5 flex-none">
                      <Lock size={11} />Bloqueado
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
