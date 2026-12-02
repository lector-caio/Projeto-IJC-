import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { Modal, fmt } from './adminUi';
import { LoadingState } from './PageHeader';
import {
  ExportsModal,
  FILTER_ICONS,
  ReportCrumbBar,
  ReportEmpty,
  ReportFilterCard,
  ReportFooter,
  ReportPeriodFilter,
  ReportSelectFilter,
  ReportTextFilter,
  ReportToolbar,
  SortTh,
  byText,
  norm,
  parseDay,
  stampDateTime,
  useReportController,
  type ReportColumn,
} from './relatorioUi';
import {
  Badge,
  ROTULO_PAPEL,
  TIMEOUT_MS,
  analiseUrl,
  apiBase,
  isCert,
  numOrNull,
  obj,
  str,
  timeOf,
  tipoLabel,
  type Tone,
} from './analisesComum';
import { AuditoriaDialog } from './AuditoriaAnalise';

/**
 * Relatórios › Certificação › Análises de provas: lista as análises da "Lector · Análise multifaixa"
 * (provas gravadas na Certificação Fundamentals e demais envios ao analisador), no padrão da tela Recompensas.
 * A lista só faz GET em /analises. "Revisar análise" abre a auditoria (AuditoriaAnalise.tsx), que grava apenas o
 * veredito de cada alerta (PATCH /eventos/:id). Nada de reanálise/exclusão daqui (não consome créditos de IA).
 */

// ── Modelo normalizado (campos ausentes/nulos viram valores neutros) ──

interface FaixaRow {
  id: string;
  papel: string;
  rotulo: string;
  duracaoSegundos: number;
  temAudio: boolean | null;
  tamanhoBytes: number | null;
  status: string;
  erro: string;
  /** Recorte derivado de outra faixa (ex.: câmera dentro da gravação de tela): não conta na duração/papéis. */
  derivada: boolean;
}
interface EventoRow {
  tipo: string;
  gravidade: string;
  status: string;
}
interface AnaliseRow {
  id: string;
  titulo: string;
  candidato: string;
  identificador: string;
  status: string;
  erro: string;
  avaliacao: string;
  resumo: string;
  criadaEm: string;
  criadaMs: number;
  iniciadaEm: string;
  atualizadaEm: string;
  faixas: FaixaRow[];
  eventos: EventoRow[];
  totalAlertas: number;
  /** Alertas de gravidade alta que não foram descartados na auditoria. */
  graves: number;
  /** Alertas ainda sem veredito do auditor (needs_review). */
  pendentes: number;
  cert: boolean;
  papeis: string;
  duracao: number;
}

const papelLabel = (f: FaixaRow) => ROTULO_PAPEL[f.papel] || f.rotulo || f.papel || 'Faixa';

/** Papéis sem repetição ("Câmera · Tela"; repetidos viram "Câmera ×2"). */
function resumoPapeis(faixas: FaixaRow[]): string {
  const counts = new Map<string, number>();
  faixas.forEach((f) => {
    const l = papelLabel(f);
    counts.set(l, (counts.get(l) ?? 0) + 1);
  });
  return Array.from(counts, ([l, n]) => (n > 1 ? `${l} ×${n}` : l)).join(' · ');
}

function toRow(raw: unknown, i: number): AnaliseRow {
  const a = obj(raw);
  const faixas: FaixaRow[] = (Array.isArray(a.faixas) ? a.faixas : []).map((fr, j) => {
    const f = obj(fr);
    return {
      id: str(f.id) || `faixa-${j}`,
      papel: str(f.papel),
      rotulo: str(f.rotulo),
      duracaoSegundos: numOrNull(f.duracaoSegundos) ?? 0,
      temAudio: typeof f.temAudio === 'boolean' ? f.temAudio : null,
      tamanhoBytes: numOrNull(f.tamanhoBytes),
      status: str(f.status),
      erro: str(f.erro),
      derivada: f.derived === true,
    };
  });
  const eventos: EventoRow[] = (Array.isArray(a.eventos) ? a.eventos : []).map((er) => {
    const e = obj(er);
    return { tipo: str(e.tipo), gravidade: str(e.gravidade), status: str(e.status) };
  });
  const count = numOrNull(obj(a._count).eventos);
  const principais = faixas.filter((f) => !f.derivada);
  const identificador = str(a.identificador);
  const criadaEm = str(a.criadaEm);
  return {
    id: str(a.id) || `sem-id-${i}`,
    titulo: str(a.titulo),
    candidato: str(a.candidato),
    identificador,
    status: str(a.status).toUpperCase(),
    erro: str(a.erro),
    avaliacao: str(a.avaliacao),
    resumo: str(a.resumo),
    criadaEm,
    criadaMs: timeOf(criadaEm),
    iniciadaEm: str(a.iniciadaEm),
    atualizadaEm: str(a.atualizadaEm),
    faixas,
    eventos,
    totalAlertas: count ?? eventos.length,
    graves: eventos.filter((e) => e.gravidade === 'high' && e.status !== 'discarded').length,
    pendentes: eventos.filter((e) => e.status === 'needs_review').length,
    cert: isCert(identificador),
    papeis: resumoPapeis(principais),
    // As faixas são gravadas em paralelo (câmera e tela ao mesmo tempo): a duração da prova é a maior, não a soma.
    duracao: principais.reduce((m, f) => Math.max(m, f.duracaoSegundos), 0),
  };
}

// ── Rótulos em pt-BR ──────────────────────────────────────────────────
const STATUS_VIEW: Record<string, { label: string; tone: Tone }> = {
  RECEBENDO: { label: 'Recebendo', tone: 'info' },
  ENVIO_CONCLUIDO: { label: 'Envio concluído', tone: 'info' },
  MEDINDO: { label: 'Medindo', tone: 'info' },
  ANALISANDO: { label: 'Analisando', tone: 'info' },
  CONCLUIDA: { label: 'Concluída', tone: 'ok' },
  FALHOU: { label: 'Falhou', tone: 'bad' },
};
const STATUS_ORDER = ['RECEBENDO', 'ENVIO_CONCLUIDO', 'MEDINDO', 'ANALISANDO', 'CONCLUIDA', 'FALHOU'];
const EM_ANDAMENTO = STATUS_ORDER.slice(0, 4);
const statusView = (s: string) => STATUS_VIEW[s] ?? { label: s || '—', tone: 'muted' as Tone };

const VEREDITO_VIEW: Record<string, { label: string; tone: Tone }> = {
  normal: { label: 'Sem indícios', tone: 'ok' },
  needs_review: { label: 'Revisar', tone: 'warn' },
  suspicious: { label: 'Suspeita', tone: 'bad' },
  inconclusive: { label: 'Inconclusiva', tone: 'muted' },
};
/** Ordenação do veredito por gravidade (crescente): sem veredito < sem indícios < inconclusiva < revisar < suspeita. */
const VEREDITO_RANK: Record<string, number> = { normal: 1, inconclusive: 2, needs_review: 3, suspicious: 4 };
const vereditoView = (v: string) => (v ? VEREDITO_VIEW[v] ?? { label: v, tone: 'muted' as Tone } : null);

const FAIXA_STATUS: Record<string, { label: string; tone: Tone }> = {
  PENDENTE: { label: 'Pendente', tone: 'muted' },
  ANALISANDO: { label: 'Analisando', tone: 'info' },
  CONCLUIDA: { label: 'Concluída', tone: 'ok' },
  FALHOU: { label: 'Falhou', tone: 'bad' },
};

// ── Formatação ────────────────────────────────────────────────────────
/** "dd/mm/aaaa hh:mm:ss" (mesmo formato da coluna "Data - Hora" dos outros relatórios). */
const dataHora = (iso: string) => {
  const t = timeOf(iso);
  return t ? stampDateTime(new Date(t)) : iso || '—';
};
function fmtDuracao(s: number): string {
  if (!s || s <= 0) return '';
  if (s < 60) return `${Math.round(s)} s`;
  const min = Math.round(s / 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')} min` : `${h} h`;
}
function fmtBytes(b: number | null): string {
  if (b == null || b <= 0) return '—';
  if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024)).toLocaleString('pt-BR')} KB`;
  if (b < 1024 ** 3) return `${(b / 1024 ** 2).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
  return `${(b / 1024 ** 3).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} GB`;
}
const faixasTexto = (r: AnaliseRow) => {
  if (!r.papeis) return '—';
  const d = fmtDuracao(r.duracao);
  return d ? `${r.papeis} — ${d}` : r.papeis;
};
const plural = (n: number, um: string, varios: string) => `${fmt(n)} ${n === 1 ? um : varios}`;
const quem = (r: AnaliseRow) => r.candidato || r.identificador || r.titulo || r.id;

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const v = statusView(status);
  return <Badge tone={v.tone} live={EM_ANDAMENTO.includes(status)}>{v.label}</Badge>;
};
const VereditoBadge: React.FC<{ avaliacao: string }> = ({ avaliacao }) => {
  const v = vereditoView(avaliacao);
  return v ? <Badge tone={v.tone}>{v.label}</Badge> : <span aria-label="Sem veredito">—</span>;
};

// ── Filtros ───────────────────────────────────────────────────────────
type Filters = { dateFrom: string; dateTo: string; busca: string; status: string; veredito: string; origem: string };
const EMPTY_FILTERS: Filters = { dateFrom: '', dateTo: '', busca: '', status: '', veredito: '', origem: '' };
const EMPTY_ROWS: AnaliseRow[] = [];
/** Dica de teclado das linhas clicáveis (lida por leitores de tela via aria-describedby). */
const ROW_HINT_ID = 'adm-an-row-hint';
const FILTERS_ID = 'adm-an-filtros';
const DAY_MS = 86_400_000;

const STATUS_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'ANDAMENTO', label: 'Em andamento' },
  ...STATUS_ORDER.map((s) => ({ value: s, label: STATUS_VIEW[s].label })),
];
const VEREDITO_OPTIONS = [
  { value: '', label: 'Todos' },
  ...Object.entries(VEREDITO_VIEW).map(([value, v]) => ({ value, label: v.label })),
  { value: 'SEM', label: 'Sem veredito' },
];
const ORIGEM_OPTIONS = [
  { value: '', label: 'Todas' },
  { value: 'cert', label: 'Certificação Lector' },
  { value: 'outras', label: 'Outras origens' },
];
const optLabel = (opts: { value: string; label: string }[], v: string) => opts.find((o) => o.value === v)?.label ?? v;

const matches = (r: AnaliseRow, f: Filters) => {
  const from = parseDay(f.dateFrom);
  const to = parseDay(f.dateTo);
  if (from != null && r.criadaMs < from) return false;
  if (to != null && r.criadaMs >= to + DAY_MS) return false;
  if (f.busca && !norm(`${r.candidato} ${r.titulo} ${r.identificador}`).includes(norm(f.busca.trim()))) return false;
  if (f.status === 'ANDAMENTO' ? !EM_ANDAMENTO.includes(r.status) : f.status && r.status !== f.status) return false;
  if (f.veredito === 'SEM' ? !!r.avaliacao : f.veredito && r.avaliacao !== f.veredito) return false;
  if (f.origem === 'cert' && !r.cert) return false;
  if (f.origem === 'outras' && r.cert) return false;
  return true;
};

const validate = (f: Filters) => {
  const from = parseDay(f.dateFrom);
  const to = parseDay(f.dateTo);
  if (f.dateFrom.trim() && from == null) return 'Data inicial inválida. Use o formato dd/mm/aaaa.';
  if (f.dateTo.trim() && to == null) return 'Data final inválida. Use o formato dd/mm/aaaa.';
  if (from != null && to != null && from > to) return 'A data inicial não pode ser maior que a data final.';
  return '';
};

const describe = (f: Filters) => {
  const parts: string[] = [];
  if (f.dateFrom || f.dateTo) parts.push(`Período ${f.dateFrom || '…'} a ${f.dateTo || '…'}`);
  if (f.busca) parts.push(`Busca “${f.busca}”`);
  if (f.status) parts.push(`Status ${optLabel(STATUS_OPTIONS, f.status)}`);
  if (f.veredito) parts.push(`Veredito ${optLabel(VEREDITO_OPTIONS, f.veredito)}`);
  if (f.origem) parts.push(`Origem ${optLabel(ORIGEM_OPTIONS, f.origem)}`);
  return parts.length ? parts.join(' · ') : 'Sem filtros';
};

const SEARCH_ICON = (
  <>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </>
);

// ── Colunas: exportação completa (copiar/CSV/XLS) e as 4 colunas visíveis na tabela ──
type SortField = 'date' | 'candidato' | 'prova' | 'faixas' | 'status' | 'veredito' | 'alertas'
  | 'graves' | 'pendentes' | 'identificador' | 'origem' | 'resumo' | 'erro' | 'link';

/** Colunas de dados exportadas (mesma ordem e rótulos da 1ª versão da tela). */
const DATA_COLUMNS: ReportColumn<AnaliseRow, SortField>[] = [
  { field: 'date', label: 'Data - Hora', sort: (a, b) => a.criadaMs - b.criadaMs, cell: (r) => dataHora(r.criadaEm) },
  { field: 'candidato', label: 'Candidato', sort: (a, b) => byText(a.candidato, b.candidato), cell: (r) => r.candidato },
  { field: 'prova', label: 'Prova', sort: (a, b) => byText(a.titulo, b.titulo), cell: (r) => r.titulo },
  { field: 'faixas', label: 'Faixas', sort: (a, b) => a.duracao - b.duracao || byText(a.papeis, b.papeis), cell: faixasTexto },
  {
    field: 'status',
    label: 'Status',
    sort: (a, b) => (STATUS_ORDER.indexOf(a.status) >>> 0) - (STATUS_ORDER.indexOf(b.status) >>> 0),
    cell: (r) => statusView(r.status).label,
  },
  {
    field: 'veredito',
    label: 'Veredito',
    sort: (a, b) => (VEREDITO_RANK[a.avaliacao] ?? (a.avaliacao ? 1.5 : 0)) - (VEREDITO_RANK[b.avaliacao] ?? (b.avaliacao ? 1.5 : 0)),
    cell: (r) => vereditoView(r.avaliacao)?.label ?? '',
  },
  { field: 'alertas', label: 'Alertas', sort: (a, b) => a.totalAlertas - b.totalAlertas || a.graves - b.graves || a.pendentes - b.pendentes, cell: (r) => r.totalAlertas },
];
/** Só na exportação: detalhes que ficam no modal "Detalhes". */
const EXPORT_COLUMNS: ReportColumn<AnaliseRow, SortField>[] = [
  { field: 'graves', label: 'Alertas graves', sort: (a, b) => a.graves - b.graves, cell: (r) => r.graves },
  { field: 'pendentes', label: 'Alertas pendentes', sort: (a, b) => a.pendentes - b.pendentes, cell: (r) => r.pendentes },
  { field: 'identificador', label: 'Identificador', sort: (a, b) => byText(a.identificador, b.identificador), cell: (r) => r.identificador },
  { field: 'origem', label: 'Origem', sort: (a, b) => Number(a.cert) - Number(b.cert), cell: (r) => (r.cert ? 'Certificação Lector' : 'Outra') },
  { field: 'resumo', label: 'Resumo do modelo', sort: (a, b) => byText(a.resumo, b.resumo), cell: (r) => r.resumo },
  { field: 'erro', label: 'Erro', sort: (a, b) => byText(a.erro, b.erro), cell: (r) => r.erro },
  { field: 'link', label: 'Link da análise', sort: (a, b) => byText(a.id, b.id), cell: (r) => analiseUrl(r.id) },
];
const COLUMNS = [...DATA_COLUMNS, ...EXPORT_COLUMNS];
/** Cabeçalho da tabela (pedido do usuário): Nome do usuário, Data - Hora, Prova, Status (+ Ações). A ordenação usa os comparadores de COLUMNS pelo `field`. */
const TABLE_HEAD: { field: SortField; label: string }[] = [
  { field: 'candidato', label: 'Nome do usuário' },
  { field: 'date', label: 'Data - Hora' },
  { field: 'prova', label: 'Prova' },
  { field: 'status', label: 'Status' },
];
/** Empate: mais recente primeiro. */
const tieBreak = (a: AnaliseRow, b: AnaliseRow) => b.criadaMs - a.criadaMs;

// ── Carga (GET com tempo-limite, Atualizar e Tentar novamente) ────────
function useAnalises() {
  const [rows, setRows] = useState<AnaliseRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  /** Requisição em curso; trocada a cada carga (respostas antigas são ignoradas). */
  const reqRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    reqRef.current?.abort();
    const ctrl = new AbortController();
    reqRef.current = ctrl;
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      ctrl.abort();
    }, TIMEOUT_MS);
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiBase()}/analises`, { method: 'GET', cache: 'no-store', signal: ctrl.signal });
      const text = await res.text();
      let body: unknown;
      try {
        body = text ? JSON.parse(text) : null;
      } catch {
        body = undefined;
      }
      if (!res.ok) {
        const msg = str(obj(body).erro).slice(0, 200);
        throw new Error(`O servidor do analisador respondeu com erro (HTTP ${res.status})${msg ? `: ${msg}` : '.'}`);
      }
      if (!Array.isArray(body)) throw new Error('O servidor do analisador enviou uma resposta inesperada.');
      if (reqRef.current !== ctrl) return;
      setRows(body.map(toRow));
      setUpdatedAt(new Date());
    } catch (e) {
      if (reqRef.current !== ctrl) return; // substituída por outra carga ou tela fechada
      setError(
        timedOut ? `O servidor do analisador não respondeu em ${TIMEOUT_MS / 1000} segundos.`
        : e instanceof Error && e.name === 'Error' ? e.message
        : 'Não foi possível conectar ao servidor do analisador.',
      );
    } finally {
      window.clearTimeout(timer);
      if (reqRef.current === ctrl) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    return () => {
      const c = reqRef.current;
      reqRef.current = null;
      c?.abort();
    };
  }, [load]);

  return { rows, loading, error, updatedAt, reload: load };
}

// ── Modal: detalhes ───────────────────────────────────────────────────
const GRAVIDADES = [
  { key: 'high', label: 'Alta' },
  { key: 'medium', label: 'Média' },
  { key: 'low', label: 'Baixa' },
];

function resumoVazio(r: AnaliseRow) {
  if (r.status === 'FALHOU') return 'Sem resumo: a análise falhou.';
  if (EM_ANDAMENTO.includes(r.status)) return 'O resumo aparece quando a análise for concluída.';
  return 'O modelo não gerou resumo para esta análise.';
}

const DetalhesDialog: React.FC<{ r: AnaliseRow; onClose: () => void }> = ({ r, onClose }) => {
  const uid = useId();
  const grupos = useMemo(() => {
    const map = new Map<string, { tipo: string; high: number; medium: number; low: number; outras: number; graves: number; pendentes: number; total: number }>();
    r.eventos.forEach((e) => {
      const g = map.get(e.tipo) ?? { tipo: e.tipo, high: 0, medium: 0, low: 0, outras: 0, graves: 0, pendentes: 0, total: 0 };
      if (e.gravidade === 'high' || e.gravidade === 'medium' || e.gravidade === 'low') g[e.gravidade] += 1;
      else g.outras += 1;
      if (e.gravidade === 'high' && e.status !== 'discarded') g.graves += 1;
      if (e.status === 'needs_review') g.pendentes += 1;
      g.total += 1;
      map.set(e.tipo, g);
    });
    return Array.from(map.values()).sort((a, b) => b.graves - a.graves || b.high - a.high || b.total - a.total || byText(tipoLabel(a.tipo), tipoLabel(b.tipo)));
  }, [r.eventos]);
  const descartados = r.eventos.filter((e) => e.status === 'discarded').length;
  const confirmados = r.eventos.filter((e) => e.status === 'confirmed').length;

  return (
    <Modal
      title="Detalhes da análise"
      subtitle={[r.candidato || 'Candidato não informado', dataHora(r.criadaEm)].join(' · ')}
      size="lg"
      className="adm-an-modal"
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="adm-btn is-ghost" onClick={onClose}>Fechar</button>
          <a className="adm-btn is-primary" href={analiseUrl(r.id)} target="_blank" rel="noopener noreferrer">
            Abrir análise
            <ExternalLink size={16} strokeWidth={2} aria-hidden="true" />
            <span className="adm-sr-only">(abre em nova aba)</span>
          </a>
        </>
      )}
    >
      <dl className="adm-an-dl">
        <div className="is-full"><dt>Prova</dt><dd>{r.titulo || 'Sem título'}</dd></div>
        <div><dt>Status</dt><dd><StatusBadge status={r.status} /></dd></div>
        <div><dt>Veredito</dt><dd><VereditoBadge avaliacao={r.avaliacao} /></dd></div>
        <div><dt>Origem</dt><dd>{r.cert ? 'Certificação Lector' : 'Outra origem'}</dd></div>
        <div><dt>Identificador</dt><dd className="is-mono">{r.identificador || '—'}</dd></div>
        <div><dt>Criada em</dt><dd>{dataHora(r.criadaEm)}</dd></div>
        <div><dt>Iniciada em</dt><dd>{r.iniciadaEm ? dataHora(r.iniciadaEm) : '—'}</dd></div>
        <div><dt>Atualizada em</dt><dd>{r.atualizadaEm ? dataHora(r.atualizadaEm) : '—'}</dd></div>
      </dl>

      {r.erro && (
        <div className="adm-an-error-note" role="note">
          <strong>Erro informado pelo analisador</strong>
          <p>{r.erro}</p>
        </div>
      )}

      <section className="adm-an-sec" aria-labelledby={`${uid}-res`}>
        <h3 id={`${uid}-res`}>Resumo do modelo</h3>
        {r.resumo ? <p className="adm-an-resumo">{r.resumo}</p> : <p className="adm-an-muted">{resumoVazio(r)}</p>}
      </section>

      <section className="adm-an-sec" aria-labelledby={`${uid}-fx`}>
        <h3 id={`${uid}-fx`}>Faixas ({fmt(r.faixas.length)})</h3>
        {r.faixas.length === 0 ? (
          <p className="adm-an-muted">Nenhuma faixa recebida ainda.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table is-stack is-compact adm-an-mtable">
              <thead>
                <tr><th scope="col">Faixa</th><th scope="col">Duração</th><th scope="col">Áudio</th><th scope="col" className="is-right">Tamanho</th><th scope="col">Status</th></tr>
              </thead>
              <tbody>
                {r.faixas.map((f) => {
                  const st = FAIXA_STATUS[f.status] ?? { label: f.status || '—', tone: 'muted' as Tone };
                  return (
                    <tr key={f.id}>
                      <td data-label="Faixa">
                        <span>
                          {papelLabel(f)}
                          {f.derivada && <span className="adm-an-muted"> (recorte)</span>}
                          {f.erro && <span className="adm-an-faixa-err">{f.erro}</span>}
                        </span>
                      </td>
                      <td data-label="Duração">{fmtDuracao(f.duracaoSegundos) || '—'}</td>
                      <td data-label="Áudio">{f.temAudio == null ? '—' : f.temAudio ? 'Sim' : 'Não'}</td>
                      <td data-label="Tamanho" className="is-right">{fmtBytes(f.tamanhoBytes)}</td>
                      <td data-label="Status"><Badge tone={st.tone} live={f.status === 'ANALISANDO'}>{st.label}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="adm-an-sec" aria-labelledby={`${uid}-al`}>
        <h3 id={`${uid}-al`}>Alertas ({fmt(r.totalAlertas)})</h3>
        {r.eventos.length === 0 ? (
          <p className="adm-an-muted">
            {r.totalAlertas > 0 ? 'O detalhamento dos alertas não veio nesta listagem. Abra a análise para vê-los.' : 'Nenhum alerta registrado.'}
          </p>
        ) : (
          <>
            <p className="adm-an-alert-sum">
              <span className={r.graves ? 'adm-an-txt-bad' : undefined}>{plural(r.graves, 'grave', 'graves')}</span>
              <span aria-hidden="true"> · </span>
              <span className={r.pendentes ? 'adm-an-txt-warn' : undefined}>{plural(r.pendentes, 'pendente de revisão', 'pendentes de revisão')}</span>
              <span aria-hidden="true"> · </span>
              <span>{plural(confirmados, 'confirmado', 'confirmados')}</span>
              <span aria-hidden="true"> · </span>
              <span>{plural(descartados, 'descartado', 'descartados')}</span>
            </p>
            <div className="adm-table-wrap">
              <table className="adm-table is-stack is-compact adm-an-mtable">
                <thead>
                  <tr>
                    <th scope="col">Tipo</th>
                    {GRAVIDADES.map((g) => <th key={g.key} scope="col" className="is-right">{g.label}</th>)}
                    <th scope="col" className="is-right">Pendentes</th>
                    <th scope="col" className="is-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {grupos.map((g) => (
                    <tr key={g.tipo || '-'}>
                      <td data-label="Tipo">{tipoLabel(g.tipo)}</td>
                      {GRAVIDADES.map((gr) => (
                        <td key={gr.key} data-label={gr.label} className={`is-right${gr.key === 'high' && g.graves ? ' adm-an-txt-bad' : ''}`}>
                          {g[gr.key as 'high' | 'medium' | 'low'] || '—'}
                        </td>
                      ))}
                      <td data-label="Pendentes" className={`is-right${g.pendentes ? ' adm-an-txt-warn' : ''}`}>{g.pendentes || '—'}</td>
                      <td data-label="Total" className="is-right"><strong>{g.total}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </Modal>
  );
};

// ── Tela ──────────────────────────────────────────────────────────────
export const RelatorioAnalises: React.FC = () => {
  const { rows, loading, error, updatedAt, reload } = useAnalises();
  const [detalhe, setDetalhe] = useState<AnaliseRow | null>(null);
  /** Análise aberta no modal de auditoria ("Revisar análise"). */
  const [auditoria, setAuditoria] = useState<AnaliseRow | null>(null);

  const rc = useReportController({
    rows: rows ?? EMPTY_ROWS,
    emptyFilters: EMPTY_FILTERS,
    matches,
    columns: COLUMNS,
    defaultSort: { field: 'date', asc: false },
    tieBreak,
    validate,
    describe,
    fileBase: 'analises-provas',
  });
  const { chrome } = rc;

  /** Indicadores das análises que passam nos filtros aplicados (todas as páginas). */
  const kpis = useMemo(() => {
    const list = (rows ?? EMPTY_ROWS).filter((r) => matches(r, rc.applied));
    return {
      total: list.length,
      concluidas: list.filter((r) => r.status === 'CONCLUIDA').length,
      andamento: list.filter((r) => EM_ANDAMENTO.includes(r.status)).length,
      atencao: list.filter((r) => r.avaliacao === 'suspicious' || r.avaliacao === 'needs_review').length,
      falhas: list.filter((r) => r.status === 'FALHOU').length,
    };
  }, [rows, rc.applied]);
  const filtered = describe(rc.applied) !== 'Sem filtros';

  // Detalhe aberto acompanha a versão mais nova da análise depois de "Atualizar".
  const detalheAtual = detalhe ? rows?.find((r) => r.id === detalhe.id) ?? detalhe : null;

  const firstLoad = rows === null;
  const refreshLabel = loading ? 'Atualizando…' : 'Atualizar';

  return (
    <div className="adm-recomp-page adm-rc-page adm-an-page" ref={chrome.pageRef}>
      <ReportCrumbBar title="Análises de provas" canFullscreen={chrome.canFullscreen} isFullscreen={chrome.isFullscreen} onToggleFullscreen={chrome.toggleFullscreen} />

      <ReportToolbar
        filtersId={FILTERS_ID}
        pageSize={rc.pageSize}
        onPageSizeChange={rc.setPageSize}
        format={rc.format}
        onFormatChange={rc.setFormat}
        filtersOpen={rc.filtersOpen}
        onToggleFilters={rc.toggleFilters}
        onOpenExports={rc.openExports}
        noRows={rc.total === 0}
        onCopy={rc.copyRows}
        onCsv={rc.exportCsv}
        onXls={rc.exportXls}
        onPrint={rc.printReport}
      />

      <ReportFilterCard id={FILTERS_ID} ariaLabel="Filtros de análises de provas" open={rc.filtersOpen} format={rc.format} error={rc.filterError} onSubmit={rc.apply} onClear={rc.clear}>
        <ReportPeriodFilter labelId="an-per" from={rc.draft.dateFrom} to={rc.draft.dateTo} onFromChange={(v) => rc.setField('dateFrom', v)} onToChange={(v) => rc.setField('dateTo', v)} />
        <ReportTextFilter
          id="an-busca"
          label="BUSCA"
          className="adm-rc-field-user adm-an-field-busca"
          placeholder="Candidato, prova ou identificador"
          icon={SEARCH_ICON}
          value={rc.draft.busca}
          onChange={(v) => rc.setField('busca', v)}
        />
        <ReportSelectFilter id="an-status" label="STATUS" className="adm-an-field-sel" icon={FILTER_ICONS.clock} value={rc.draft.status} options={STATUS_OPTIONS} onChange={(v) => rc.setField('status', v)} />
      </ReportFilterCard>

      {/* ── ATUALIZAR ── */}
      <section className="adm-rc-card adm-an-summary" aria-label="Resumo das análises">
        <div className="adm-an-summary-row">
          {firstLoad && (
            <p className="adm-an-summary-status" role="status">{loading ? 'Carregando análises do analisador…' : 'Análises indisponíveis no momento.'}</p>
          )}
          <div className="adm-an-refresh">
            {updatedAt && (
              <span className="adm-an-updated">
                Atualizado às {updatedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            <button type="button" className="adm-rc-btn-outline adm-an-refresh-btn" onClick={() => void reload()} disabled={loading}>
              <RefreshCw size={16} strokeWidth={2} className={loading ? 'is-spinning' : undefined} aria-hidden="true" />
              {refreshLabel}
            </button>
          </div>
        </div>
        {!firstLoad && error && (
          <div className="adm-an-inline-err" role="alert">
            <span>
              <strong>Não foi possível atualizar.</strong> {error}
              {updatedAt && ` Mostrando os dados carregados às ${updatedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`}
            </span>
          </div>
        )}
      </section>

      {/* ── TABELA ── */}
      <div className="adm-rc-card adm-rc-table-card" aria-busy={loading}>
        {firstLoad ? (
          loading ? (
            <div className="adm-an-loading">
              <LoadingState label="Carregando análises…" />
            </div>
          ) : (
            <div className="adm-empty adm-an-error" role="alert">
              <strong>Não foi possível carregar as análises.</strong>
              <span>{error || 'Tente novamente em instantes.'}</span>
              <button type="button" className="adm-rc-btn-outline adm-an-refresh-btn" style={{ marginTop: '1rem' }} onClick={() => void reload()}>
                <RefreshCw size={16} strokeWidth={2} aria-hidden="true" />
                Tentar novamente
              </button>
            </div>
          )
        ) : rc.total === 0 ? (
          rows.length === 0 ? (
            <ReportEmpty title="Nenhuma análise registrada." text="As provas enviadas ao analisador multifaixa aparecem aqui." />
          ) : (
            <ReportEmpty title="Nenhuma análise encontrada." text="Ajuste os filtros ou limpe-os para ver todas as análises." onClear={rc.clear} />
          )
        ) : (
          <div className="adm-rc-table-container">
            <table className="adm-rc-table adm-an-table" aria-label="Análises de provas">
              <thead>
                <tr>
                  {TABLE_HEAD.map(({ field, label }) => (
                    <SortTh key={field} label={label} active={rc.sortField === field} asc={rc.sortAsc} onSort={() => rc.toggleSort(field)} />
                  ))}
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {rc.pageRows.map((r) => {
                  const who = quem(r);
                  // A linha abre o modal Detalhes (clique, Enter ou Espaço); o botão "Revisar análise" abre o modal de auditoria (AuditoriaAnalise.tsx).
                  const abrirDetalhe = (e: React.KeyboardEvent<HTMLTableRowElement>) => {
                    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
                    e.preventDefault();
                    setDetalhe(r);
                  };
                  return (
                    <tr
                      key={r.id}
                      className="adm-an-row"
                      tabIndex={0}
                      onClick={() => setDetalhe(r)}
                      onKeyDown={abrirDetalhe}
                      aria-describedby={ROW_HINT_ID}
                      title="Ver detalhes da análise"
                    >
                      <td className="adm-an-td-name">{r.candidato || '—'}</td>
                      <td>{dataHora(r.criadaEm)}</td>
                      <td className="adm-an-td-prova">{r.titulo || 'Sem título'}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>
                        <button
                          type="button"
                          className="adm-an-review-btn"
                          onClick={(e) => {
                            e.stopPropagation(); // o clique na linha abre "Detalhes"; o botão abre a auditoria
                            setAuditoria(r);
                          }}
                          onKeyDown={(e) => e.stopPropagation()}
                          aria-haspopup="dialog"
                          aria-label={`Revisar análise de ${who}`}
                        >
                          Revisar análise
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <span id={ROW_HINT_ID} className="adm-sr-only">Enter ou Espaço abre os detalhes da análise.</span>
          </div>
        )}

        {!firstLoad && (
          <ReportFooter
            shownFrom={rc.shownFrom}
            shownTo={rc.shownTo}
            total={rc.total}
            pageSize={rc.pageSize}
            onPageSizeChange={rc.setPageSize}
            page={rc.page}
            pages={rc.pages}
            onPageChange={rc.setPage}
            perPageId="adm-an-perpage"
          />
        )}
      </div>

      {detalheAtual && <DetalhesDialog r={detalheAtual} onClose={() => setDetalhe(null)} />}
      {auditoria && (
        <AuditoriaDialog
          analiseId={auditoria.id}
          inicial={{ candidato: auditoria.candidato, identificador: auditoria.identificador, titulo: auditoria.titulo, status: auditoria.status }}
          onClose={(alterou) => {
            setAuditoria(null);
            // Decisões gravadas: recarrega a lista para os totais refletirem a auditoria.
            if (alterou) void reload();
          }}
        />
      )}
      {rc.exportsOpen && (
        <ExportsModal
          entries={rc.history}
          supported
          describe={(e) => e.filtersText}
          subtitle="Exportações em CSV feitas nesta sessão."
          onClose={rc.closeExports}
          onDownload={rc.redownload}
        />
      )}
    </div>
  );
};

export default RelatorioAnalises;
