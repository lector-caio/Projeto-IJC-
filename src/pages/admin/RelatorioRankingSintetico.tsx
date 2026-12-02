import React, { useMemo } from 'react';
import { fmt } from './adminUi';
import { ModuleError } from './PageHeader';
import { asArray, useLoja } from './lojaStore';
import {
  ExportsModal,
  FILTER_ICONS,
  ReportCrumbBar,
  ReportEmpty,
  ReportFilterCard,
  ReportFooter,
  ReportTextFilter,
  ReportToolbar,
  SortTh,
  byText,
  norm,
  useReportController,
  type ReportColumn,
} from './relatorioUi';
import type { LojaUser } from '../../types/loja-recompensas';

/** Relatórios › Ranking sintético: pontos totais (lifetimePoints) por usuário, no padrão da tela Recompensas. */

type RankRow = { pos: number; id: string; name: string; email: string; points: number };
type SortField = 'pos' | 'name' | 'email' | 'points';
type Filters = { user: string };

const EMPTY_FILTERS: Filters = { user: '' };
const EMPTY_ROWS: RankRow[] = [];
const FILTERS_ID = 'adm-rk-filtros';

const COLUMNS: ReportColumn<RankRow, SortField>[] = [
  { field: 'pos', label: 'Posição', sort: (a, b) => a.pos - b.pos, cell: (r) => r.pos },
  { field: 'name', label: 'Nome do usuário', sort: (a, b) => byText(a.name, b.name), cell: (r) => r.name },
  { field: 'email', label: 'E-mail', sort: (a, b) => byText(a.email, b.email), cell: (r) => r.email },
  { field: 'points', label: 'Pontos totais', sort: (a, b) => a.points - b.points, cell: (r) => r.points },
];
/** Empate: posição no ranking e depois nome. */
const tieBreak = (a: RankRow, b: RankRow) => a.pos - b.pos || byText(a.name, b.name);
const matches = (r: RankRow, f: Filters) => !f.user || norm(`${r.name} ${r.email}`).includes(norm(f.user));
const describe = (f: Filters) => (f.user ? `Usuário “${f.user}”` : 'Sem filtros');

export const RelatorioRankingSintetico: React.FC = () => {
  const { api, error, version } = useLoja();

  /** Usuários do maior para o menor saldo histórico; empates dividem a posição (1º, 2º, 2º, 4º…). */
  const rows = useMemo<RankRow[] | null>(() => {
    if (!api) return null;
    try {
      const list = typeof api.getUsers === 'function' ? asArray<LojaUser>(api.getUsers()) : [];
      const users = list.length ? list : [api.getUser()].filter(Boolean);
      const sorted = [...users].sort((a, b) => (b.lifetimePoints || 0) - (a.lifetimePoints || 0));
      let pos = 0;
      return sorted.map((u, i) => {
        const points = u.lifetimePoints || 0;
        if (i === 0 || points !== (sorted[i - 1].lifetimePoints || 0)) pos = i + 1;
        return { pos, id: u.id, name: u.name || '', email: u.email || '', points };
      });
    } catch {
      return null;
    }
  }, [api, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const rc = useReportController({
    rows: rows ?? EMPTY_ROWS,
    emptyFilters: EMPTY_FILTERS,
    matches,
    columns: COLUMNS,
    defaultSort: { field: 'pos', asc: true },
    tieBreak,
    describe,
    fileBase: 'ranking-sintetico',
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
        <ModuleError message="Não foi possível carregar o ranking. Recarregue a página." />
      </div>
    );
  }

  const { chrome } = rc;

  return (
    <div className="adm-recomp-page adm-rc-page" ref={chrome.pageRef}>
      <ReportCrumbBar title="Ranking sintético" canFullscreen={chrome.canFullscreen} isFullscreen={chrome.isFullscreen} onToggleFullscreen={chrome.toggleFullscreen} />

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

      <ReportFilterCard id={FILTERS_ID} ariaLabel="Filtros do ranking sintético" open={rc.filtersOpen} format={rc.format} error={rc.filterError} onSubmit={rc.apply} onClear={rc.clear}>
        <ReportTextFilter
          id="rk-user"
          label="USUÁRIO OU E-MAIL"
          className="adm-rc-field-user adm-rc-field-cap"
          placeholder="Nome ou e-mail"
          icon={FILTER_ICONS.user}
          value={rc.draft.user}
          onChange={(v) => rc.setField('user', v)}
        />
      </ReportFilterCard>

      <div className="adm-rc-card adm-rc-table-card">
        {rc.total === 0 ? (
          rows.length === 0 ? (
            <ReportEmpty title="Nenhum usuário no ranking." text="Os usuários aparecem aqui assim que acumularem pontos." />
          ) : (
            <ReportEmpty title="Nenhum usuário encontrado." text="Ajuste os filtros ou limpe-os para ver todo o ranking." onClear={rc.clear} />
          )
        ) : (
          <div className="adm-rc-table-container">
            <table className="adm-rc-table is-data" aria-label="Ranking sintético de pontuação">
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
                    <td>{r.pos}º</td>
                    <td>{r.name || '—'}</td>
                    <td>{r.email || '—'}</td>
                    <td>{fmt(r.points)}pts</td>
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
          perPageId="adm-rk-perpage"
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

export default RelatorioRankingSintetico;
