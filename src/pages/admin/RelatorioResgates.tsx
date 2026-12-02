import React, { useMemo, useState } from 'react';
import { Modal, fmt, useAdminToast } from './adminUi';
import { ModuleError } from './PageHeader';
import { NOT_AVAILABLE, asArray, useLoja } from './lojaStore';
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
  copyText,
  downloadCsv,
  formatDateTime,
  norm,
  parseDate,
  parseDay,
  toTsv,
  toXlsHtml,
  useReportChrome,
  type OutputFormat,
} from './relatorioUi';
import type { LojaExportEntry, LojaOrder, LojaOrderFilters, LojaResult, LojaReward } from '../../types/loja-recompensas';

/** Relatórios › Gamificação e Recompensas › Recompensas: filtros, tabela paginada, aprovar/recusar e exportação CSV. */

// ── Mapeamentos ───────────────────────────────────────────────────────
const CATEGORY_OPTIONS = [
  { value: '', label: 'Todas' },
  { value: 'fisico', label: 'Brindes físicos' },
  { value: 'voucher', label: 'Outros / Vouchers' },
  { value: 'trilha', label: 'Treinamentos' },
];
const CATEGORY_LABEL: Record<string, string> = { fisico: 'Brindes físicos', voucher: 'Outros', trilha: 'Treinamentos', curso: 'Treinamentos' };

const STATUS_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'PENDENTE', label: 'Aguardando Validação' },
  { value: 'EM_ANDAMENTO', label: 'Em andamento' },
  { value: 'CONCLUIDO', label: 'Concluído' },
  { value: 'ESTORNADO', label: 'Cancelado' },
];
const STATUS_VIEW: Record<string, { label: string; tone: 'warn' | 'ok' | 'bad' }> = {
  PENDENTE: { label: 'Aguardando Validação', tone: 'warn' },
  EM_ANDAMENTO: { label: 'Em andamento', tone: 'warn' },
  CONCLUIDO: { label: 'Concluído', tone: 'ok' },
  ESTORNADO: { label: 'Cancelado', tone: 'bad' },
  CANCELADO: { label: 'Cancelado', tone: 'bad' },
};
const isOpenStatus = (s: string) => s === 'PENDENTE';

const DAY_MS = 86_400_000;
const EMPTY_FILTERS: LojaOrderFilters = { dateFrom: '', dateTo: '', user: '', reward: '', category: '', status: '' };
const FILTERS_ID = 'adm-rc-filtros';

const orderSeq = (id: string) => Number(/(\d+)$/.exec(id)?.[1] ?? 0);
const categoryLabel = (type: string) => CATEGORY_LABEL[type] || 'Outros';
const statusLabel = (status: string) => STATUS_VIEW[status]?.label || status;

// ── Ordenação: todas as colunas de dados ────────────────────────────────
type OrderRow = { o: LojaOrder; type: string };
type SortField = 'name' | 'date' | 'email' | 'reward' | 'category' | 'cost' | 'status';
/** Comparadores em ordem crescente; a tela inverte quando a ordem é decrescente. */
const SORTERS: Record<SortField, (a: OrderRow, b: OrderRow) => number> = {
  name: (a, b) => byText(a.o.userName, b.o.userName),
  date: (a, b) => parseDate(a.o.date) - parseDate(b.o.date) || orderSeq(a.o.id) - orderSeq(b.o.id),
  email: (a, b) => byText(a.o.userEmail, b.o.userEmail),
  reward: (a, b) => byText(a.o.rewardName, b.o.rewardName),
  category: (a, b) => byText(categoryLabel(a.type), categoryLabel(b.type)),
  cost: (a, b) => (a.o.costAtRedemption || 0) - (b.o.costAtRedemption || 0),
  status: (a, b) => byText(statusLabel(a.o.status), statusLabel(b.o.status)),
};
const COLUMNS: { field: SortField; label: string }[] = [
  { field: 'name', label: 'Nome' },
  { field: 'date', label: 'Data - Hora' },
  { field: 'email', label: 'E-mail' },
  { field: 'reward', label: 'Recompensa' },
  { field: 'category', label: 'Categorias' },
  { field: 'cost', label: 'Pontos' },
  { field: 'status', label: 'Status' },
];

/** Descrição curta dos filtros (histórico de exportações). */
function describeFilters(f: LojaOrderFilters | string | undefined): string {
  if (!f) return 'Sem filtros';
  if (typeof f === 'string') return f;
  const parts: string[] = [];
  if (f.dateFrom || f.dateTo) parts.push(`Período ${f.dateFrom || '…'} a ${f.dateTo || '…'}`);
  if (f.user) parts.push(`Usuário “${f.user}”`);
  if (f.reward) parts.push(`Recompensa “${f.reward}”`);
  if (f.category) parts.push(`Categoria ${CATEGORY_OPTIONS.find((c) => c.value === f.category)?.label ?? f.category}`);
  if (f.status) parts.push(`Status ${STATUS_OPTIONS.find((s) => s.value === f.status)?.label ?? f.status}`);
  return parts.length ? parts.join(' · ') : 'Sem filtros';
}

// ── Copiar / XLS: todas as linhas filtradas (não só a página atual) ──────
/** Mesma ordem e formato das colunas da tabela. */
const EXPORT_HEADERS = COLUMNS.map((c) => c.label);
const exportCells = ({ o, type }: OrderRow): (string | number)[] => [
  o.userName ?? '',
  formatDateTime(o.date),
  o.userEmail ?? '',
  o.rewardName ?? '',
  categoryLabel(type),
  o.costAtRedemption ?? 0,
  statusLabel(o.status),
];

const Icon: React.FC<{ d: React.ReactNode }> = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

// ── Modal: aprovar (com confirmação e rastreio/voucher opcional) ─────
const ApproveDialog: React.FC<{ order: LojaOrder; onCancel: () => void; onConfirm: (orderId: string, customStatus: string, trackingInfo: string) => void }> = ({ order, onCancel, onConfirm }) => {
  const isPhysical = order.shippingData != null || (order.rewardName && order.rewardName.toLowerCase().includes('caneca'));
  const [extraInfo, setExtraInfo] = useState('');
  
  return (
    <Modal
      title="Confirmação"
      className="adm-modal-refund"
      size="md"
      onClose={onCancel}
      footer={(
        <>
          <button
            type="button"
            className="adm-refund-btn-confirm"
            onClick={() => onConfirm(order.id, isPhysical ? 'Item separado' : 'Aprovado pelo administrador', extraInfo.trim())}
          >
            Aprovar
          </button>
          <button type="button" className="adm-refund-btn-cancel" onClick={onCancel}>
            Cancelar
          </button>
        </>
      )}
    >
      <p className="adm-refund-msg">Você irá aprovar este pedido ({order.rewardName}). O pedido será concluído com sucesso.</p>
      <p className="adm-refund-confirm">Continuar?</p>
      
      <div className="adm-refund-field">
        <label className="adm-refund-label" htmlFor="ap-info">
          {isPhysical ? 'CÓDIGO DE RASTREIO / OBSERVAÇÃO (OPCIONAL)' : 'CÓDIGO DE VALIDAÇÃO / VOUCHER (OPCIONAL)'}
        </label>
        <textarea
          id="ap-info"
          className="adm-refund-textarea"
          rows={3}
          value={extraInfo}
          onChange={(e) => setExtraInfo(e.target.value)}
          placeholder={isPhysical ? 'Ex.: Correios BR123456789 ou Entregue no RH' : 'Ex.: Código do voucher gerado'}
          data-autofocus
        />
      </div>
    </Modal>
  );
};

// ── Modal: recusar (com motivo opcional) ─────────────────────────────
const RefundDialog: React.FC<{ order: LojaOrder; onCancel: () => void; onConfirm: (reason: string) => void }> = ({ order, onCancel, onConfirm }) => {
  const [reason, setReason] = useState('');
  return (
    <Modal
      title="Confirmação"
      className="adm-modal-refund"
      size="md"
      onClose={onCancel}
      footer={(
        <>
          <button type="button" className="adm-refund-btn-confirm" onClick={() => onConfirm(reason.trim())}>Recusar</button>
          <button type="button" className="adm-refund-btn-cancel" onClick={onCancel}>Cancelar</button>
        </>
      )}
    >
      <p className="adm-refund-msg">Você irá recusar este pedido ({order.rewardName}). O valor será devolvido ao saldo do aluno.</p>
      <p className="adm-refund-confirm">Continuar?</p>
      <div className="adm-refund-field">
        <label className="adm-refund-label" htmlFor="rf-reason">MOTIVO (OPCIONAL)</label>
        <textarea
          id="rf-reason"
          className="adm-refund-textarea"
          rows={5}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          data-autofocus
        />
      </div>
    </Modal>
  );
};

// ── Tela ──────────────────────────────────────────────────────────────
type Dialog =
  | { kind: 'approve'; order: LojaOrder }
  | { kind: 'refund'; order: LojaOrder }
  | { kind: 'exports' }
  | null;

export const RelatorioResgates: React.FC = () => {
  const { api, error, version } = useLoja();
  const toast = useAdminToast();
  const [draft, setDraft] = useState<LojaOrderFilters>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<LojaOrderFilters>(EMPTY_FILTERS);
  const [dateError, setDateError] = useState('');
  const [pageSize, setPageSize] = useState(50);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [format, setFormat] = useState<OutputFormat>('tela');
  const [filtersOpen, setFiltersOpen] = useState(true);
  /** Tela cheia + impressão (printAll: na impressão/PDF a tabela mostra todas as linhas filtradas). */
  const { pageRef, canFullscreen, isFullscreen, toggleFullscreen, printAll } = useReportChrome();

  const rewardsMap = useMemo(() => {
    if (!api) return new Map<string, LojaReward>();
    try {
      const rew = asArray<LojaReward>(api.getRewards());
      return new Map(rew.map((r) => [r.id, r]));
    } catch {
      return new Map<string, LojaReward>();
    }
  }, [api, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const data = useMemo(() => {
    if (!api) return null;
    try {
      const orders: OrderRow[] = asArray<LojaOrder>(api.getOrders()).map((o) => {
        const rew = rewardsMap.get(o.rewardId);
        return {
          o,
          type: rew?.type ?? (o.rewardName.toLowerCase().includes('voucher') || o.rewardName.toLowerCase().includes('bolsa') ? 'voucher' : 'fisico'),
        };
      });

      // Empate: mais recente primeiro.
      orders.sort((a, b) => {
        const diff = SORTERS[sortField](a, b);
        return (sortAsc ? diff : -diff) || SORTERS.date(b, a);
      });

      return orders;
    } catch {
      return null;
    }
  }, [api, version, rewardsMap, sortField, sortAsc]);

  if (error || !api) {
    return (
      <div className="adm-recomp-page">
        <ModuleError message={error ?? ''} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="adm-recomp-page">
        <ModuleError message="Não foi possível carregar os resgates. Recarregue a página." />
      </div>
    );
  }

  // Filtros aplicados
  const matches = (o: LojaOrder, type: string, f: LojaOrderFilters) => {
    const d = parseDate(o.date);
    const from = parseDay(f.dateFrom);
    const to = parseDay(f.dateTo);
    if (from != null && d < from) return false;
    if (to != null && d >= to + DAY_MS) return false;
    if (f.user && !norm(`${o.userName} ${o.userEmail}`).includes(norm(f.user))) return false;
    if (f.reward && !norm(o.rewardName).includes(norm(f.reward))) return false;
    if (f.category && !(type === f.category || (f.category === 'trilha' && type === 'curso'))) return false;
    if (f.status && o.status !== f.status && !(f.status === 'ESTORNADO' && o.status === ('CANCELADO' as LojaOrder['status']))) return false;
    return true;
  };

  const filtered = data.filter(({ o, type }) => matches(o, type, applied));
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(page, pages);
  const startIdx = (cur - 1) * pageSize;
  const rows = printAll ? filtered : filtered.slice(startIdx, startIdx + pageSize);
  const shownFrom = total === 0 ? 0 : printAll ? 1 : startIdx + 1;
  const shownTo = printAll ? total : startIdx + rows.length;

  const setD = <K extends keyof LojaOrderFilters>(k: K, v: string) => setDraft((p) => ({ ...p, [k]: v }));

  const apply = (e?: React.FormEvent) => {
    e?.preventDefault();
    const from = parseDay(draft.dateFrom);
    const to = parseDay(draft.dateTo);
    const err =
      draft.dateFrom?.trim() && from == null ? 'Data inicial inválida. Use o formato dd/mm/aaaa.'
      : draft.dateTo?.trim() && to == null ? 'Data final inválida. Use o formato dd/mm/aaaa.'
      : from != null && to != null && from > to ? 'A data inicial não pode ser maior que a data final.'
      : '';
    if (err) {
      setDateError(err);
      return;
    }
    setDateError('');
    // Formato "CSV": baixa o arquivo com os filtros do formulário em vez de aplicá-los na tela.
    if (format === 'csv') {
      const count = data.filter(({ o, type }) => matches(o, type, draft)).length;
      if (count === 0) {
        toast.push('Nenhum resgate encontrado com esses filtros para exportar.', 'info');
        return;
      }
      exportCsv({ ...draft }, count);
      return;
    }
    setApplied({ ...draft });
    setPage(1);
  };

  const clear = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setDateError('');
    setPage(1);
  };

  const report = (res: LojaResult, okMsg: string) => toast.push(res.success ? (res.message || okMsg) : res.message, res.success ? 'success' : 'error');

  const doApprove = (o: LojaOrder, customStatus?: string, trackingInfo?: string) => {
    // Cast to any since type definitions might not be updated yet
    const res = (api as any).approveOrder?.(o.id, customStatus, trackingInfo) ?? NOT_AVAILABLE;
    setDialog(null);
    report(res, 'Pedido atualizado e marcado como concluído.');
  };

  const doRefund = (o: LojaOrder, reason: string) => {
    const res = api.refundOrder?.(o.id, reason) ?? NOT_AVAILABLE;
    setDialog(null);
    report(res, 'Pedido recusado e valor devolvido ao saldo.');
  };

  const exportCsv = (filters: LojaOrderFilters, count: number) => {
    const res = api.exportOrdersCsv?.(filters) ?? NOT_AVAILABLE;
    const csv = typeof res === 'string' ? res : (res as { csv?: string }).csv;
    const ok = typeof res === 'string' || res.success;
    if (!ok || !csv) {
      toast.push((typeof res === 'object' && res.message) || 'Não foi possível exportar o CSV.', 'error');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    const filename = (typeof res === 'object' && (res as { filename?: string }).filename) || `resgates-${stamp}.csv`;
    downloadCsv(csv, filename);
    toast.push(`CSV exportado com sucesso (${fmt(typeof res === 'object' && (res as { count?: number }).count != null ? (res as { count?: number }).count : count)} registros).`);
  };

  const history = asArray<LojaExportEntry>(api.getExportHistory?.());
  const redownload = (e: LojaExportEntry) => {
    if (e.csv) {
      downloadCsv(e.csv, e.filename || `resgates-${e.id}.csv`);
      toast.push('Exportação baixada novamente.');
    } else if (e.filters && typeof e.filters === 'object') {
      exportCsv(e.filters, e.count);
    } else {
      toast.push('Esta exportação não pode ser baixada novamente.', 'error');
    }
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((a) => !a);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
    setPage(1);
  };

  // ── Ações da barra de ferramentas ──
  const toggleFilters = () => setFiltersOpen((o) => !o);

  const copyRows = async () => {
    const ok = await copyText(toTsv(EXPORT_HEADERS, filtered.map(exportCells)));
    toast.push(
      ok ? `${fmt(total)} ${total === 1 ? 'linha copiada' : 'linhas copiadas'} para a área de transferência.` : 'Não foi possível copiar. Verifique as permissões do navegador.',
      ok ? 'success' : 'error',
    );
  };

  const exportXls = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(toXlsHtml(EXPORT_HEADERS, filtered.map(exportCells)), `resgates-${stamp}.xls`, 'application/vnd.ms-excel;charset=utf-8');
    toast.push(`XLS exportado com sucesso (${fmt(total)} registros).`);
  };

  const printReport = () => window.print();

  const setPageSizeAndReset = (n: number) => {
    setPageSize(n);
    setPage(1);
  };

  return (
    <div className="adm-recomp-page adm-rc-page" ref={pageRef}>
      {/* ── BREADCRUMB + TELA CHEIA ── */}
      <ReportCrumbBar title="Recompensas" canFullscreen={canFullscreen} isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} />

      {/* ── BARRA DE FERRAMENTAS ── */}
      <ReportToolbar
        filtersId={FILTERS_ID}
        pageSize={pageSize}
        onPageSizeChange={setPageSizeAndReset}
        format={format}
        onFormatChange={setFormat}
        filtersOpen={filtersOpen}
        onToggleFilters={toggleFilters}
        onOpenExports={() => setDialog({ kind: 'exports' })}
        noRows={total === 0}
        onCopy={copyRows}
        onCsv={() => exportCsv(applied, total)}
        onXls={exportXls}
        onPrint={printReport}
      />

      {/* ── CARD DE FILTROS ── */}
      <ReportFilterCard id={FILTERS_ID} ariaLabel="Filtros de resgates" open={filtersOpen} format={format} error={dateError} onSubmit={apply} onClear={clear}>
        <ReportPeriodFilter labelId="fl-per" from={draft.dateFrom ?? ''} to={draft.dateTo ?? ''} onFromChange={(v) => setD('dateFrom', v)} onToChange={(v) => setD('dateTo', v)} />
        <ReportTextFilter id="fl-user" label="USUÁRIO" className="adm-rc-field-user" placeholder="Nome ou e-mail" icon={FILTER_ICONS.user} value={draft.user ?? ''} onChange={(v) => setD('user', v)} />
        <ReportTextFilter id="fl-rew" label="RECOMPENSA" className="adm-rc-field-rew" placeholder="Nome da recompensa" icon={FILTER_ICONS.gift} value={draft.reward ?? ''} onChange={(v) => setD('reward', v)} />
        <ReportSelectFilter id="fl-cat" label="CATEGORIA" className="adm-rc-field-cat" icon={FILTER_ICONS.tag} value={draft.category ?? ''} options={CATEGORY_OPTIONS} onChange={(v) => setD('category', v)} />
        <ReportSelectFilter id="fl-st" label="STATUS" className="adm-rc-field-st" icon={FILTER_ICONS.clock} value={draft.status ?? ''} options={STATUS_OPTIONS} onChange={(v) => setD('status', v)} />
      </ReportFilterCard>

      {/* ── PAINEL DA TABELA DE RESGATES ── */}
      <div className="adm-rc-card adm-rc-table-card">
        {total === 0 ? (
          <ReportEmpty title="Nenhum resgate encontrado." text="Ajuste os filtros ou limpe-os para ver todos os resgates." onClear={clear} />
        ) : (
          <div className="adm-rc-table-container">
            <table className="adm-rc-table" aria-label="Resgates de recompensas">
              <thead>
                <tr>
                  {COLUMNS.map(({ field, label }) => (
                    <SortTh key={field} label={label} active={sortField === field} asc={sortAsc} onSort={() => toggleSort(field)} />
                  ))}
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ o, type }) => {
                  const timeline = (o as { timeline?: { status?: string }[] }).timeline;
                  const lastEvent = timeline && timeline.length > 0 ? timeline[timeline.length - 1].status : '';
                  const who = o.userName || o.id;
                  return (
                    <tr key={o.id}>
                      <td>{o.userName || '—'}</td>
                      <td>{formatDateTime(o.date)}</td>
                      <td>{o.userEmail || '—'}</td>
                      <td>{o.rewardName}</td>
                      <td>{categoryLabel(type)}</td>
                      <td>{fmt(o.costAtRedemption)}pts</td>
                      <td>
                        {statusLabel(o.status)}
                        {lastEvent && <span className="adm-rc-td-sub">{lastEvent}</span>}
                      </td>
                      <td>
                        {isOpenStatus(o.status) ? (
                          <div className="adm-rc-row-actions">
                            <button type="button" className="adm-rc-pill-btn" onClick={() => setDialog({ kind: 'approve', order: o })} aria-label={`Aprovar pedido de ${who}`}>
                              Aprovar
                            </button>
                            <button type="button" className="adm-rc-pill-btn" onClick={() => setDialog({ kind: 'refund', order: o })} aria-label={`Recusar pedido de ${who}`}>
                              Recusar
                            </button>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* RODAPÉ: contagem, resultados por página e paginação */}
        <ReportFooter
          shownFrom={shownFrom}
          shownTo={shownTo}
          total={total}
          pageSize={pageSize}
          onPageSizeChange={setPageSizeAndReset}
          page={cur}
          pages={pages}
          onPageChange={setPage}
        />
      </div>

      {/* DIÁLOGOS DE CONFIRMAÇÃO / EXPORTAÇÃO */}
      {dialog?.kind === 'approve' && (
        <ApproveDialog
          order={dialog.order}
          onCancel={() => setDialog(null)}
          onConfirm={(orderId, customStatus, trackingInfo) => {
             doApprove(dialog.order, customStatus, trackingInfo);
          }}
        />
      )}
      {dialog?.kind === 'refund' && <RefundDialog order={dialog.order} onCancel={() => setDialog(null)} onConfirm={(r) => doRefund(dialog.order, r)} />}
      {dialog?.kind === 'exports' && (
        <ExportsModal
          entries={history}
          supported={typeof api.getExportHistory === 'function'}
          describe={(e) => describeFilters(e.filters)}
          onClose={() => setDialog(null)}
          onDownload={redownload}
        />
      )}
    </div>
  );
};

export default RelatorioResgates;
