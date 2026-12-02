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
  ReportSelectFilter,
  ReportTextFilter,
  ReportToolbar,
  SortTh,
  byText,
  norm,
  useReportController,
  type ReportColumn,
} from './relatorioUi';
import type { LojaActivity, LojaUser } from '../../types/loja-recompensas';

/** Relatórios › Ranking analítico: pontos por usuário e tipo de ação, no padrão da tela Recompensas. */

type AnaliticoRow = { id: string; name: string; email: string; tipo: string; points: number };
type SortField = 'name' | 'email' | 'tipo' | 'points';
type Filters = { user: string; tipo: string };

const EMPTY_FILTERS: Filters = { user: '', tipo: '' };
const EMPTY_ROWS: AnaliticoRow[] = [];
const FILTERS_ID = 'adm-ra-filtros';

const COLUMNS: ReportColumn<AnaliticoRow, SortField>[] = [
  { field: 'name', label: 'Nome do usuário', sort: (a, b) => byText(a.name, b.name), cell: (r) => r.name },
  { field: 'email', label: 'E-mail', sort: (a, b) => byText(a.email, b.email), cell: (r) => r.email },
  { field: 'tipo', label: 'Tipo', sort: (a, b) => byText(a.tipo, b.tipo), cell: (r) => r.tipo },
  { field: 'points', label: 'Pontos', sort: (a, b) => a.points - b.points, cell: (r) => r.points },
];
/** Empate: mais pontos primeiro e depois nome. */
const tieBreak = (a: AnaliticoRow, b: AnaliticoRow) => b.points - a.points || byText(a.name, b.name);
const matches = (r: AnaliticoRow, f: Filters) =>
  (!f.user || norm(`${r.name} ${r.email}`).includes(norm(f.user))) && (!f.tipo || r.tipo === f.tipo);
const describe = (f: Filters) => {
  const parts: string[] = [];
  if (f.user) parts.push(`Usuário “${f.user}”`);
  if (f.tipo) parts.push(`Tipo ${f.tipo}`);
  return parts.length ? parts.join(' · ') : 'Sem filtros';
};

export const RelatorioRankingAnalitico: React.FC = () => {
  const { api, error, version } = useLoja();

  // Cross-join usuários e atividades para gerar dados analíticos (mock/demo)
  const rows = useMemo<AnaliticoRow[] | null>(() => {
    if (!api) return null;
    try {
      const list = typeof api.getUsers === 'function' ? asArray<LojaUser>(api.getUsers()) : [];
      const users = list.length ? list : [api.getUser()].filter(Boolean);

      const activities = typeof api.getActivities === 'function' ? asArray<LojaActivity>(api.getActivities()) : [];

      const analitico: AnaliticoRow[] = [];
      for (const u of users) {
        if (activities.length === 0) {
          // Fallback se não houver atividades
          analitico.push({ id: `${u.id}-1`, name: u.name, email: u.email, tipo: 'Ações diversas', points: u.lifetimePoints });
        } else {
          // Distribui os pontos totais do usuário pelas atividades para fins de demonstração
          let remaining = u.lifetimePoints;
          const userActivities = [...activities].sort(() => 0.5 - Math.random()).slice(0, Math.max(1, Math.min(3, activities.length)));

          userActivities.forEach((act, idx) => {
            const pts = idx === userActivities.length - 1 ? remaining : Math.floor(Math.random() * (remaining * 0.6));
            remaining -= pts;
            if (pts > 0) {
              analitico.push({ id: `${u.id}-${act.id}`, name: u.name, email: u.email, tipo: act.name, points: pts });
            }
          });
        }
      }

      return analitico;
    } catch {
      return null;
    }
  }, [api, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const typeOptions = useMemo(() => {
    const types = Array.from(new Set((rows ?? []).map((r) => r.tipo))).sort(byText);
    return [{ value: '', label: 'Todos os tipos' }, ...types.map((t) => ({ value: t, label: t }))];
  }, [rows]);

  const rc = useReportController({
    rows: rows ?? EMPTY_ROWS,
    emptyFilters: EMPTY_FILTERS,
    matches,
    columns: COLUMNS,
    defaultSort: { field: 'points', asc: false },
    tieBreak,
    describe,
    fileBase: 'ranking-analitico',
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
        <ModuleError message="Não foi possível carregar o ranking analítico. Recarregue a página." />
      </div>
    );
  }

  const { chrome } = rc;

  return (
    <div className="adm-recomp-page adm-rc-page" ref={chrome.pageRef}>
      <ReportCrumbBar title="Ranking analítico" canFullscreen={chrome.canFullscreen} isFullscreen={chrome.isFullscreen} onToggleFullscreen={chrome.toggleFullscreen} />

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

      <ReportFilterCard id={FILTERS_ID} ariaLabel="Filtros do ranking analítico" open={rc.filtersOpen} format={rc.format} error={rc.filterError} onSubmit={rc.apply} onClear={rc.clear}>
        <ReportTextFilter
          id="ra-user"
          label="USUÁRIO OU E-MAIL"
          className="adm-rc-field-user"
          placeholder="Nome ou e-mail"
          icon={FILTER_ICONS.user}
          value={rc.draft.user}
          onChange={(v) => rc.setField('user', v)}
        />
        <ReportSelectFilter
          id="ra-tipo"
          label="TIPO DE AÇÃO"
          className="adm-rc-field-wide"
          icon={FILTER_ICONS.zap}
          value={rc.draft.tipo}
          options={typeOptions}
          onChange={(v) => rc.setField('tipo', v)}
        />
      </ReportFilterCard>

      <div className="adm-rc-card adm-rc-table-card">
        {rc.total === 0 ? (
          rows.length === 0 ? (
            <ReportEmpty title="Nenhuma pontuação registrada." text="As pontuações por tipo de ação aparecem aqui assim que os usuários pontuarem." />
          ) : (
            <ReportEmpty title="Nenhum registro encontrado." text="Ajuste os filtros ou limpe-os para ver todo o ranking." onClear={rc.clear} />
          )
        ) : (
          <div className="adm-rc-table-container">
            <table className="adm-rc-table is-data" aria-label="Ranking analítico de pontuação">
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
                    <td>{r.name || '—'}</td>
                    <td>{r.email || '—'}</td>
                    <td>{r.tipo}</td>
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
          perPageId="adm-ra-perpage"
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

export default RelatorioRankingAnalitico;
