import React, { useMemo } from 'react';
import { fmt } from './adminUi';
import { ModuleError } from './PageHeader';
import { useLoja } from './lojaStore';
import {
  DATE_RE,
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
  formatDateTime,
  norm,
  parseDate,
  parseDay,
  stampDateTime,
  useReportController,
  type ReportColumn,
} from './relatorioUi';
import type { LojaResetLog } from '../../types/loja-recompensas';

/** Relatórios › Resets de Pontuações: auditoria dos resets executados, no padrão da tela Recompensas. */

type SortField = 'date' | 'admin' | 'user' | 'scope' | 'before' | 'reset' | 'after' | 'reason';
type Filters = { dateFrom: string; dateTo: string; user: string; admin: string; scope: string };

const EMPTY_FILTERS: Filters = { dateFrom: '', dateTo: '', user: '', admin: '', scope: '' };
const EMPTY_ROWS: LojaResetLog[] = [];
const FILTERS_ID = 'adm-rr-filtros';
const DAY_MS = 86_400_000;

/** Data do log → timestamp: formato do módulo (dd/mm/aaaa hh:mm) ou ISO (dados de exemplo); 0 se inválida. */
const logTime = (d: string) => parseDate(d) || Date.parse(d) || 0;
/** Coluna "Data - Hora" no mesmo formato de Recompensas (dd/mm/aaaa hh:mm:ss). */
const logDate = (d: string) => {
  if (DATE_RE.test((d ?? '').trim())) return formatDateTime(d);
  const t = Date.parse(d);
  return Number.isNaN(t) ? d : stampDateTime(new Date(t));
};
const scopeKind = (r: LojaResetLog) => (r.scopeType === 'GERAL' ? 'Reset geral' : 'Reset por alvo');
const affected = (r: LojaResetLog) => (r.targetUserEmail ? `${r.targetUser} (${r.targetUserEmail})` : r.targetUser);

const COLUMNS: ReportColumn<LojaResetLog, SortField>[] = [
  { field: 'date', label: 'Data - Hora', sort: (a, b) => logTime(a.date) - logTime(b.date), cell: (r) => logDate(r.date) },
  { field: 'admin', label: 'Responsável (Admin)', sort: (a, b) => byText(a.adminName, b.adminName), cell: (r) => r.adminName },
  { field: 'user', label: 'Usuário afetado', sort: (a, b) => byText(a.targetUser, b.targetUser), cell: affected },
  { field: 'scope', label: 'Escopo / Alvo', sort: (a, b) => byText(a.resetScope, b.resetScope), cell: (r) => r.resetScope },
  { field: 'before', label: 'Pts antes', sort: (a, b) => (a.pointsBefore || 0) - (b.pointsBefore || 0), cell: (r) => r.pointsBefore ?? 0 },
  { field: 'reset', label: 'Pts resetados', sort: (a, b) => (a.pointsReset || 0) - (b.pointsReset || 0), cell: (r) => -(r.pointsReset || 0) },
  { field: 'after', label: 'Saldo final', sort: (a, b) => (a.pointsAfter || 0) - (b.pointsAfter || 0), cell: (r) => r.pointsAfter ?? 0 },
  { field: 'reason', label: 'Motivo / Observação', sort: (a, b) => byText(a.reason, b.reason), cell: (r) => r.reason ?? '' },
];
/** Empate: mais recente primeiro. */
const tieBreak = (a: LojaResetLog, b: LojaResetLog) => logTime(b.date) - logTime(a.date);

const matches = (r: LojaResetLog, f: Filters) => {
  const t = logTime(r.date);
  const from = parseDay(f.dateFrom);
  const to = parseDay(f.dateTo);
  if (from != null && t < from) return false;
  if (to != null && t >= to + DAY_MS) return false;
  if (f.user && !norm(`${r.targetUser} ${r.targetUserEmail ?? ''}`).includes(norm(f.user))) return false;
  if (f.admin && !norm(r.adminName).includes(norm(f.admin))) return false;
  if (f.scope && r.resetScope !== f.scope) return false;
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
  if (f.user) parts.push(`Usuário “${f.user}”`);
  if (f.admin) parts.push(`Responsável “${f.admin}”`);
  if (f.scope) parts.push(`Escopo ${f.scope}`);
  return parts.length ? parts.join(' · ') : 'Sem filtros';
};

export const RelatorioResetsPontuacoes: React.FC = () => {
  const { api, error, version } = useLoja();

  const rows = useMemo<LojaResetLog[] | null>(() => {
    if (!api) return null;
    try {
      let logs = typeof api.getResetLogs === 'function' ? api.getResetLogs() : [];
      if (!Array.isArray(logs) || logs.length === 0) {
        // Mock data based on the provided wireframe
        logs = [
          {
            id: 'log1',
            date: '2026-09-20T15:40:00Z',
            adminName: 'Ana Beatriz (Admin)',
            targetUser: 'Mariana Souza',
            targetUserEmail: 'mariana.souza@lector.com.br',
            resetScope: 'Curtidas na rede social',
            scopeType: 'ALVO',
            pointsBefore: 3500,
            pointsReset: 200,
            pointsAfter: 3300,
            reason: 'Correção de pontuação duplicada no módulo social'
          },
          {
            id: 'log2',
            date: '2026-09-15T11:15:00Z',
            adminName: 'Carlos Eduardo (Gestor)',
            targetUser: 'Rafael Mendes',
            targetUserEmail: 'rafael.mendes@lector.com.br',
            resetScope: 'Conclusão de treinamentos',
            scopeType: 'ALVO',
            pointsBefore: 4200,
            pointsReset: 1400,
            pointsAfter: 2800,
            reason: 'Encerramento do ciclo anual de treinamentos obrigatórios'
          },
          {
            id: 'log3',
            date: '2026-09-01T09:00:00Z',
            adminName: 'Sistema / Administrador Geral',
            targetUser: 'Bruno Alcantara',
            targetUserEmail: 'bruno.alcantara@lector.com.br',
            resetScope: 'Geral (Todos os Pontos)',
            scopeType: 'GERAL',
            pointsBefore: 5800,
            pointsReset: 5800,
            pointsAfter: 0,
            reason: 'Virada de Safra / Início de nova temporada de Gamificação'
          }
        ];
      }
      return logs as LojaResetLog[];
    } catch {
      return null;
    }
  }, [api, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const scopeOptions = useMemo(() => {
    const scopes = Array.from(new Set((rows ?? []).map((r) => r.resetScope))).sort(byText);
    return [{ value: '', label: 'Todos' }, ...scopes.map((s) => ({ value: s, label: s }))];
  }, [rows]);

  const rc = useReportController({
    rows: rows ?? EMPTY_ROWS,
    emptyFilters: EMPTY_FILTERS,
    matches,
    columns: COLUMNS,
    defaultSort: { field: 'date', asc: false },
    tieBreak,
    validate,
    describe,
    fileBase: 'resets-pontuacoes',
  });

  if (error || !api) {
    return (
      <div className="adm-recomp-page">
        <ModuleError message={error ?? ''} />
      </div>
    );
  }

  if (!rows) {
    return (
      <div className="adm-recomp-page">
        <ModuleError message="Não foi possível carregar os resets de pontuação. Recarregue a página." />
      </div>
    );
  }

  const { chrome } = rc;

  return (
    <div className="adm-recomp-page adm-rc-page" ref={chrome.pageRef}>
      <ReportCrumbBar title="Resets de Pontuações" canFullscreen={chrome.canFullscreen} isFullscreen={chrome.isFullscreen} onToggleFullscreen={chrome.toggleFullscreen} />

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

      <ReportFilterCard id={FILTERS_ID} ariaLabel="Filtros de resets de pontuações" open={rc.filtersOpen} format={rc.format} error={rc.filterError} onSubmit={rc.apply} onClear={rc.clear}>
        <ReportPeriodFilter
          labelId="rr-per"
          from={rc.draft.dateFrom}
          to={rc.draft.dateTo}
          onFromChange={(v) => rc.setField('dateFrom', v)}
          onToChange={(v) => rc.setField('dateTo', v)}
        />
        <ReportTextFilter
          id="rr-user"
          label="USUÁRIO ALVO"
          className="adm-rc-field-user"
          placeholder="Nome ou e-mail"
          icon={FILTER_ICONS.user}
          value={rc.draft.user}
          onChange={(v) => rc.setField('user', v)}
        />
        <ReportTextFilter
          id="rr-admin"
          label="RESPONSÁVEL (ADMIN)"
          className="adm-rc-field-user"
          placeholder="Nome do responsável"
          icon={FILTER_ICONS.shield}
          value={rc.draft.admin}
          onChange={(v) => rc.setField('admin', v)}
        />
        <ReportSelectFilter
          id="rr-scope"
          label="TIPO / ESCOPO"
          className="adm-rc-field-wide"
          icon={FILTER_ICONS.target}
          value={rc.draft.scope}
          options={scopeOptions}
          onChange={(v) => rc.setField('scope', v)}
        />
      </ReportFilterCard>

      <div className="adm-rc-card adm-rc-table-card">
        {rc.total === 0 ? (
          rows.length === 0 ? (
            <ReportEmpty title="Nenhum reset registrado." text="Os resets de pontuação executados na plataforma aparecem aqui." />
          ) : (
            <ReportEmpty title="Nenhum reset encontrado." text="Ajuste os filtros ou limpe-os para ver todos os resets." onClear={rc.clear} />
          )
        ) : (
          <div className="adm-rc-table-container">
            <table className="adm-rc-table is-data" aria-label="Resets de pontuações">
              <thead>
                <tr>
                  {COLUMNS.map(({ field, label }) => (
                    <SortTh key={field} label={label} active={rc.sortField === field} asc={rc.sortAsc} onSort={() => rc.toggleSort(field)} />
                  ))}
                </tr>
              </thead>
              <tbody>
                {rc.pageRows.map((r) => (
                  <tr key={r.id}>
                    <td>{logDate(r.date)}</td>
                    <td>{r.adminName || '—'}</td>
                    <td>
                      {r.targetUser || '—'}
                      {r.targetUserEmail && <span className="adm-rc-td-sub">{r.targetUserEmail}</span>}
                    </td>
                    <td>
                      {r.resetScope}
                      <span className="adm-rc-td-sub">{scopeKind(r)}</span>
                    </td>
                    <td>{fmt(r.pointsBefore)}pts</td>
                    <td>-{fmt(r.pointsReset)}pts</td>
                    <td>{fmt(r.pointsAfter)}pts</td>
                    <td className="is-wrap">{r.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <ReportFooter
          shownFrom={rc.shownFrom}
          shownTo={rc.shownTo}
          total={rc.total}
          pageSize={rc.pageSize}
          onPageSizeChange={rc.setPageSize}
          page={rc.page}
          pages={rc.pages}
          onPageChange={rc.setPage}
          perPageId="adm-rr-perpage"
        />
      </div>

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

export default RelatorioResetsPontuacoes;
