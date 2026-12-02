import React, { useMemo, useState } from 'react';
import { useAdminToast, fmt } from './adminUi';
import {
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
  norm,
  toCsv,
  toTsv,
  toXlsHtml,
  useReportChrome,
  type OutputFormat,
} from './relatorioUi';

/**
 * Relatório padrão Lector (filtros, tabela ordenável e paginada, copiar/CSV/XLS/imprimir) para qualquer lista.
 * Usado nos relatórios de Formulários (Trilhas, Treinamentos, Global) e no Log de Formulários.
 */
export interface RgColuna<R> {
  field: string;
  label: string;
  /** Texto que ordena e exporta. */
  texto: (r: R) => string;
  /** Conteúdo da célula na tela (padrão: o texto). */
  cell?: (r: R) => React.ReactNode;
}
export type RgFiltro<R> =
  | { id: string; tipo: 'texto'; label: string; placeholder: string; icone: React.ReactNode; busca: (r: R) => string }
  | { id: string; tipo: 'select'; label: string; icone: React.ReactNode; opcoes: { value: string; label: string }[]; valor: (r: R) => string };

interface Props<R> {
  titulo: string;
  /** Linha de cima do filtro de período (ISO) e o campo que ele usa. */
  periodo?: { label?: string; data: (r: R) => string };
  filtros: RgFiltro<R>[];
  colunas: RgColuna<R>[];
  linhas: R[];
  chave: (r: R) => string;
  fileBase: string;
  acoes?: (r: R) => React.ReactNode;
  ordemInicial?: { field: string; asc: boolean };
}

const dia = (iso: string) => (iso ? iso.slice(0, 10) : '');

export function RelatorioGenerico<R>({ titulo, periodo, filtros, colunas, linhas, chave, fileBase, acoes, ordemInicial }: Props<R>) {
  const toast = useAdminToast();
  const { pageRef, canFullscreen, isFullscreen, toggleFullscreen } = useReportChrome();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [applied, setApplied] = useState<Record<string, string>>({});
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [format, setFormat] = useState<OutputFormat>('tela');
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(ordemInicial ?? { field: colunas[0].field, asc: true });
  const [erroData, setErroData] = useState('');

  const filtradas = useMemo(() => {
    const de = applied.__de ?? '';
    const ate = applied.__ate ?? '';
    const base = linhas.filter((r) => {
      for (const f of filtros) {
        const v = applied[f.id];
        if (!v) continue;
        if (f.tipo === 'texto') {
          if (!norm(f.busca(r)).includes(norm(v))) return false;
        } else if (f.valor(r) !== v) return false;
      }
      if (periodo && (de || ate)) {
        const d = dia(periodo.data(r));
        if (!d || (de && d < de) || (ate && d > ate)) return false;
      }
      return true;
    });
    const col = colunas.find((c) => c.field === sort.field) ?? colunas[0];
    const dir = sort.asc ? 1 : -1;
    return [...base].sort((a, b) => dir * byText(col.texto(a), col.texto(b)));
  }, [linhas, applied, filtros, periodo, colunas, sort]);

  const total = filtradas.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(page, pages);
  const rows = filtradas.slice((cur - 1) * pageSize, cur * pageSize);
  const headers = colunas.map((c) => c.label);
  const cells = (r: R) => colunas.map((c) => c.texto(r));
  const stamp = new Date().toISOString().slice(0, 10);

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.__de && draft.__ate && draft.__de > draft.__ate) {
      setErroData('A data inicial não pode ser maior que a final.');
      return;
    }
    setErroData('');
    setApplied(draft);
    setPage(1);
    if (format === 'csv') {
      downloadCsv(toCsv(headers, filtradas.map(cells)), `${fileBase}-${stamp}.csv`);
      toast.push(`CSV exportado com sucesso (${fmt(total)} registros).`);
    }
  };
  const clear = () => {
    setDraft({});
    setApplied({});
    setErroData('');
    setPage(1);
  };
  const set = (k: string, v: string) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div className="adm-recomp-page adm-rc-page" ref={pageRef}>
      <ReportCrumbBar title={titulo} canFullscreen={canFullscreen} isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} />
      <ReportToolbar
        filtersId={`rg-${fileBase}`}
        pageSize={pageSize}
        onPageSizeChange={(n) => {
          setPageSize(n);
          setPage(1);
        }}
        format={format}
        onFormatChange={setFormat}
        filtersOpen={filtersOpen}
        onToggleFilters={() => setFiltersOpen((o) => !o)}
        onOpenExports={() => toast.push('Nenhuma exportação salva nesta sessão.')}
        noRows={total === 0}
        onCopy={async () => {
          const ok = await copyText(toTsv(headers, filtradas.map(cells)));
          toast.push(ok ? `${fmt(total)} linhas copiadas para a área de transferência.` : 'Não foi possível copiar.', ok ? 'success' : 'error');
        }}
        onCsv={() => {
          downloadCsv(toCsv(headers, filtradas.map(cells)), `${fileBase}-${stamp}.csv`);
          toast.push(`CSV exportado com sucesso (${fmt(total)} registros).`);
        }}
        onXls={() => {
          downloadCsv(toXlsHtml(headers, filtradas.map(cells)), `${fileBase}-${stamp}.xls`, 'application/vnd.ms-excel;charset=utf-8');
          toast.push(`XLS exportado com sucesso (${fmt(total)} registros).`);
        }}
        onPrint={() => window.print()}
      />

      <ReportFilterCard id={`rg-${fileBase}`} ariaLabel={`Filtros: ${titulo}`} open={filtersOpen} format={format} error={erroData} onSubmit={apply} onClear={clear}>
        {filtros.map((f) =>
          f.tipo === 'texto' ? (
            <ReportTextFilter key={f.id} id={`rg-${f.id}`} label={f.label} className="adm-rc-field-user" placeholder={f.placeholder} icon={f.icone} value={draft[f.id] ?? ''} onChange={(v) => set(f.id, v)} />
          ) : (
            <ReportSelectFilter key={f.id} id={`rg-${f.id}`} label={f.label} className="adm-rc-field-cat" icon={f.icone} value={draft[f.id] ?? ''} options={f.opcoes} onChange={(v) => set(f.id, v)} />
          ),
        )}
        {periodo && <ReportPeriodFilter labelId={`rg-per-${fileBase}`} from={draft.__de ?? ''} to={draft.__ate ?? ''} onFromChange={(v) => set('__de', v)} onToChange={(v) => set('__ate', v)} />}
      </ReportFilterCard>

      <div className="adm-rc-card adm-rc-table-card">
        {total === 0 ? (
          <ReportEmpty title="Nenhum registro encontrado." text="Ajuste os filtros ou limpe-os para ver todos os registros." onClear={clear} />
        ) : (
          <div className="adm-rc-table-container">
            <table className="adm-rc-table" aria-label={titulo}>
              <thead>
                <tr>
                  {colunas.map((c) => (
                    <SortTh
                      key={c.field}
                      label={c.label}
                      active={sort.field === c.field}
                      asc={sort.asc}
                      onSort={() => {
                        setSort((s) => (s.field === c.field ? { field: c.field, asc: !s.asc } : { field: c.field, asc: true }));
                        setPage(1);
                      }}
                    />
                  ))}
                  {acoes && <th scope="col">Ações</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={chave(r)}>
                    {colunas.map((c) => (
                      <td key={c.field}>{c.cell ? c.cell(r) : c.texto(r) || '—'}</td>
                    ))}
                    {acoes && <td>{acoes(r)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {total > 0 && (
          <ReportFooter
            shownFrom={(cur - 1) * pageSize + 1}
            shownTo={Math.min(total, cur * pageSize)}
            total={total}
            pageSize={pageSize}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
            page={cur}
            pages={pages}
            onPageChange={setPage}
            perPageId={`rg-pp-${fileBase}`}
          />
        )}
      </div>
    </div>
  );
}

export { FILTER_ICONS };
