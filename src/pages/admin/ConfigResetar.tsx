import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ConfirmDialog, Modal, fmt, useAdminToast } from './adminUi';
import { EmptyState, ModuleError, SectionTitle } from './PageHeader';
import { NOT_AVAILABLE, asArray, useLoja } from './lojaStore';
import { FILTER_ICONS, ReportEmpty, ReportFooter, ReportTextFilter, SortTh, byText, norm } from './relatorioUi';
import type { LojaResetLog, LojaResult, LojaScoreData, LojaUser } from '../../types/loja-recompensas';

/**
 * Gamificação › Resetar: tabela de usuários (busca, ordenação e paginação no padrão dos relatórios) com
 * "Resetar" por linha — modal com alvo do reset (geral ou por categoria) e motivo obrigatório — e
 * "Restaurar valores padrão" (restaura o ambiente demo inteiro) no topo.
 */

type SortField = 'name' | 'email' | 'balance';
const COLUMNS: { field: SortField; label: string; sort: (a: LojaUser, b: LojaUser) => number }[] = [
  { field: 'name', label: 'Nome do usuário', sort: (a, b) => byText(a.name, b.name) },
  { field: 'email', label: 'E-mail', sort: (a, b) => byText(a.email, b.email) },
  { field: 'balance', label: 'Saldo atual', sort: (a, b) => (a.availableBalance || 0) - (b.availableBalance || 0) },
];
const DEFAULT_PAGE_SIZE = 10;
const GENERAL_LABEL = 'Reset geral (zerar todos os pontos)';

// ── Modal: alvo do reset + motivo ────────────────────────────────────
const ResetDialog: React.FC<{
  target: LojaUser;
  scores: LojaScoreData[];
  /** Pontos a deduzir do usuário no escopo (mesmo cálculo da tela anterior). */
  pointsFor: (scope: string) => number;
  onCancel: () => void;
  /** Executa o reset; devolve a mensagem de erro do módulo ou null quando deu certo. */
  onSubmit: (scope: string, reason: string) => string | null;
}> = ({ target, scores, pointsFor, onCancel, onSubmit }) => {
  const [scope, setScope] = useState('geral');
  const [reason, setReason] = useState('');
  const [reasonErr, setReasonErr] = useState('');
  const [failure, setFailure] = useState('');
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const points = pointsFor(scope);
  const canRun = points > 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canRun) return;
    if (!reason.trim()) {
      setReasonErr('Informe o motivo / observação.');
      reasonRef.current?.focus();
      return;
    }
    setReasonErr('');
    setFailure(onSubmit(scope, reason.trim()) ?? '');
  };

  return (
    <Modal
      title={`Resetar pontos — ${target.name}`}
      subtitle={`${target.email} · Saldo atual: ${fmt(target.availableBalance)}pts`}
      className="adm-modal-refund adm-rs-modal"
      size="md"
      onClose={onCancel}
      footer={(
        <>
          <button type="submit" form="rs-form" className="adm-refund-btn-confirm" disabled={!canRun}>Executar reset</button>
          <button type="button" className="adm-refund-btn-cancel" onClick={onCancel}>Cancelar</button>
        </>
      )}
    >
      <form id="rs-form" onSubmit={submit} noValidate>
        <p className="adm-refund-msg">
          Os pontos do alvo escolhido serão deduzidos do saldo de <strong>{target.name}</strong>. A ação não pode ser desfeita e fica registrada no relatório de resets.
        </p>

        {failure && <div className="adm-alert adm-rs-alert" role="alert">{failure}</div>}

        <div className="adm-refund-field">
          <label className="adm-refund-label" htmlFor="rs-scope">Alvo do reset</label>
          <div className="adm-rc-select-wrap adm-rs-select">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="adm-rc-inp-ico" aria-hidden="true">
              {FILTER_ICONS.target}
            </svg>
            <select
              id="rs-scope"
              className="adm-rc-select"
              value={scope}
              onChange={(e) => { setScope(e.target.value); setFailure(''); }}
              aria-describedby="rs-scope-h"
              data-autofocus
            >
              <option value="geral">{GENERAL_LABEL} — {fmt(pointsFor('geral'))} pts</option>
              {scores.map((s) => (
                <option key={s.tipo} value={s.tipo}>{s.tipo} — {fmt(pointsFor(s.tipo))} pts</option>
              ))}
            </select>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="adm-rc-sel-arr" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          <p className={`adm-rs-hint${canRun ? '' : ' is-warn'}`} id="rs-scope-h" aria-live="polite">
            {canRun
              ? <>Pontos a deduzir neste escopo: <strong>{fmt(points)}</strong></>
              : 'Nenhum ponto a deduzir neste escopo. Escolha outro alvo.'}
          </p>
        </div>

        <div className="adm-refund-field">
          <label className="adm-refund-label" htmlFor="rs-reason">
            Motivo / observação <span className="adm-rs-req" aria-hidden="true">*</span>
          </label>
          <textarea
            id="rs-reason"
            ref={reasonRef}
            className={`adm-refund-textarea${reasonErr ? ' is-invalid' : ''}`}
            rows={4}
            value={reason}
            onChange={(e) => { setReason(e.target.value); if (reasonErr && e.target.value.trim()) setReasonErr(''); }}
            placeholder="Ex.: correção de pontuação ou virada de safra"
            required
            aria-required="true"
            aria-invalid={!!reasonErr}
            aria-describedby={reasonErr ? 'rs-reason-err' : undefined}
          />
          {reasonErr && <span className="adm-error adm-rs-err" id="rs-reason-err" role="alert">{reasonErr}</span>}
        </div>
      </form>
    </Modal>
  );
};

// ── Tela ──────────────────────────────────────────────────────────────
type Dialog = { kind: 'reset'; userId: string } | { kind: 'restore' } | null;

export const ConfigResetar: React.FC = () => {
  const { api, error, version } = useLoja();
  const toast = useAdminToast();
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);

  const data = useMemo(() => {
    if (!api) return null;
    const user = api.getUser();
    const fetchedUsers: LojaUser[] = typeof api.getUsers === 'function' ? api.getUsers() : [user];
    const users: LojaUser[] = fetchedUsers.length > 0 ? fetchedUsers : [user];
    return {
      user,
      users,
      scores: asArray<LojaScoreData>(api.getScoresData?.())
    };
  }, [api, version]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error || !api || !data) return <ModuleError message={error ?? 'Não foi possível carregar os dados.'} />;
  const { user, users, scores } = data;

  /** Pontos a deduzir por escopo (mesma regra do formulário anterior). */
  const pointsFor = (target: LojaUser, scope: string) => {
    const isMainUser = target.id === user.id;
    return scope === 'geral'
      ? target.availableBalance
      : isMainUser
        ? (scores.find((s) => s.tipo === scope)?.pontosTotais ?? 0)
        : Math.min(target.availableBalance, scores.find((s) => s.tipo === scope)?.pontosTotais ?? 500);
  };

  // Busca (sem acento/caixa) + ordenação + paginação
  const q = norm(query.trim());
  const col = COLUMNS.find((c) => c.field === sortField) ?? COLUMNS[0];
  const filtered = users
    .filter((u) => !q || norm(`${u.name} ${u.email}`).includes(q))
    .sort((a, b) => (sortAsc ? 1 : -1) * col.sort(a, b) || byText(a.name, b.name));
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const cur = Math.min(page, pages);
  const startIdx = (cur - 1) * pageSize;
  const rows = filtered.slice(startIdx, startIdx + pageSize);

  const changeQuery = (v: string) => { setQuery(v); setPage(1); };
  const clearFilters = () => { setQuery(''); setPage(1); };
  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortAsc((a) => !a);
    else { setSortField(field); setSortAsc(true); }
    setPage(1);
  };
  const changePageSize = (n: number) => { setPageSize(n); setPage(1); };

  const resetTarget = dialog?.kind === 'reset' ? users.find((u) => u.id === dialog.userId) ?? null : null;

  const doReset = (target: LojaUser, scope: string, reason: string): string | null => {
    const res: LojaResult & { log?: LojaResetLog } =
      api.performUserReset?.(scope, reason, 'Administrador (você)', target) ?? NOT_AVAILABLE;
    if (!res.success) return res.message || 'Não foi possível executar o reset.';
    setDialog(null);
    const pts = res.log?.pointsReset;
    toast.push(pts != null
      ? `Reset executado com sucesso para ${target.name}! -${fmt(pts)} pontos deduzidos.`
      : `Reset executado com sucesso para ${target.name}!`);
    return null;
  };

  const doRestore = () => {
    const res = api.reset();
    setDialog(null);
    toast.push(res.success ? 'Ambiente restaurado para os valores padrão.' : res.message, res.success ? 'success' : 'error');
  };

  return (
    <div className="adm-gm-content adm-rs">
      <section aria-labelledby="rs-t">
        <SectionTitle
          id="rs-t"
          title="Resetar pontos de usuário"
          hint="Zere a pontuação geral ou de uma categoria específica de cada colaborador, com registro em auditoria."
          actions={(
            <button type="button" className="adm-btn is-outline" onClick={() => setDialog({ kind: 'restore' })} aria-describedby="rs-restore-h">
              <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
              Restaurar valores padrão
            </button>
          )}
        />
        <p className="adm-sr-only" id="rs-restore-h">Restaura o ambiente demo inteiro, para todos os usuários.</p>

        {/* FILTROS (busca ao digitar) */}
        <div className="adm-rc-card adm-rc-filter-card">
          <form role="search" aria-label="Buscar usuários" className="adm-rc-filter-form" onSubmit={(e) => e.preventDefault()}>
            <div className="adm-rc-fields-row">
              <ReportTextFilter
                id="rs-q"
                label="Usuário ou e-mail"
                className="adm-rc-field-cap"
                placeholder="Digite o nome ou o e-mail"
                icon={FILTER_ICONS.user}
                value={query}
                onChange={changeQuery}
              />
              <div className="adm-rc-actions-wrap">
                <button type="button" className="adm-rc-btn-ghost" onClick={clearFilters} disabled={!query}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  Limpar filtros
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* TABELA DE USUÁRIOS */}
        <div className="adm-rc-table-card adm-gm-bleed adm-rs-table">
          {users.length === 0 ? (
            <EmptyState title="Nenhum usuário cadastrado." text="Os colaboradores aparecem aqui assim que o módulo da loja tiver usuários." />
          ) : total === 0 ? (
            <ReportEmpty title="Nenhum usuário encontrado." text="Ajuste a busca ou limpe os filtros para ver todos os usuários." onClear={clearFilters} />
          ) : (
            <div className="adm-rc-table-container">
              <table className="adm-rc-table" aria-labelledby="rs-t">
                <thead>
                  <tr>
                    {COLUMNS.map(({ field, label }) => (
                      <SortTh key={field} label={label} active={sortField === field} asc={sortAsc} onSort={() => toggleSort(field)} />
                    ))}
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((u) => {
                    const empty = (u.availableBalance || 0) <= 0;
                    return (
                      <tr key={u.id}>
                        <td>{u.name || '—'}</td>
                        <td>{u.email || '—'}</td>
                        <td>{fmt(u.availableBalance)}pts</td>
                        <td>
                          <div className="adm-rc-row-actions">
                            <button
                              type="button"
                              className="adm-rc-pill-btn"
                              onClick={() => { if (!empty) setDialog({ kind: 'reset', userId: u.id }); }}
                              aria-disabled={empty || undefined}
                              aria-haspopup="dialog"
                              aria-label={empty ? `Resetar pontos de ${u.name} (indisponível: saldo zerado)` : `Resetar pontos de ${u.name}`}
                              title={empty ? 'Saldo zerado: não há pontos para resetar.' : undefined}
                            >
                              Resetar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {users.length > 0 && (
            <ReportFooter
              shownFrom={total === 0 ? 0 : startIdx + 1}
              shownTo={startIdx + rows.length}
              total={total}
              pageSize={pageSize}
              onPageSizeChange={changePageSize}
              page={cur}
              pages={pages}
              onPageChange={setPage}
              perPageId="rs-perpage"
            />
          )}
        </div>
      </section>

      {resetTarget && (
        <ResetDialog
          key={resetTarget.id}
          target={resetTarget}
          scores={scores}
          pointsFor={(scope) => pointsFor(resetTarget, scope)}
          onCancel={() => setDialog(null)}
          onSubmit={(scope, reason) => doReset(resetTarget, scope, reason)}
        />
      )}
      {dialog?.kind === 'restore' && (
        <ConfirmDialog
          title="Restaurar valores padrão"
          message="Isto restaura o ambiente inteiro, para todos os usuários: saldos, catálogo, emblemas, regras de pontuação e pedidos simulados voltam aos valores originais. A loja do aluno acompanha na hora. Esta ação não pode ser desfeita."
          confirmLabel="Restaurar tudo"
          danger
          onCancel={() => setDialog(null)}
          onConfirm={doRestore}
        />
      )}
    </div>
  );
};

export default ConfigResetar;
