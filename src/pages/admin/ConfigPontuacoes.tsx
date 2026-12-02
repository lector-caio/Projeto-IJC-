import React, { useMemo, useState } from 'react';
import { fmt, useAdminToast } from './adminUi';
import { EmptyState, ModuleError } from './PageHeader';
import { NOT_AVAILABLE, asArray, useLoja } from './lojaStore';
import type { LojaActivity } from '../../types/loja-recompensas';

type SortField = 'name' | 'category' | 'points';
const byText = (a?: string, b?: string) => (a ?? '').localeCompare(b ?? '', 'pt-BR', { sensitivity: 'base' });
/** Comparadores em ordem crescente (pontos pelo valor salvo, para a linha não pular enquanto se digita). */
const SORTERS: Record<SortField, (a: LojaActivity, b: LojaActivity) => number> = {
  name: (a, b) => byText(a.name, b.name),
  category: (a, b) => byText(a.category, b.category) || byText(a.name, b.name),
  points: (a, b) => (a.points || 0) - (b.points || 0) || byText(a.name, b.name),
};
const COLUMNS: { label: string; field?: SortField }[] = [
  { label: 'Ação / recurso', field: 'name' },
  { label: 'Categoria', field: 'category' },
  { label: 'Descrição da regra' },
  { label: 'Pontos por ação', field: 'points' },
];
const Chevron: React.FC<{ up?: boolean; className?: string }> = ({ up, className }) => (
  <svg className={className} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={up ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} />
  </svg>
);

/** Gamificação › Pontuações: chave "Ativar gamificação" + regras de pontos por atividade. */
export const ConfigPontuacoes: React.FC = () => {
  const { api, error, version } = useLoja();
  const toast = useAdminToast();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  /** Sem ordenação = ordem do módulo da loja. */
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const activities = useMemo(() => (api ? asArray<LojaActivity>(api.getActivities()) : []), [api, version]); // eslint-disable-line react-hooks/exhaustive-deps
  if (error || !api) return <ModuleError message={error ?? ''} />;

  const raw = api.getGamificationEnabled?.();
  const supported = typeof raw === 'boolean';
  const enabled = supported ? raw : true;

  const valueOf = (a: LojaActivity) => draft[a.id] ?? String(a.points);
  const invalid = (a: LojaActivity) => {
    const n = Number(valueOf(a));
    return valueOf(a).trim() === '' || !Number.isInteger(n) || n < 0;
  };
  const dirty = activities.filter((a) => draft[a.id] !== undefined && Number(draft[a.id]) !== a.points);
  const hasInvalid = activities.some((a) => draft[a.id] !== undefined && invalid(a));

  const isDirty = (a: LojaActivity) => draft[a.id] !== undefined && Number(draft[a.id]) !== a.points;
  /** Setas da pílula: mesmo passo (5) e mínimo (0) do campo. */
  const stepPoints = (a: LojaActivity, delta: number) => {
    const cur = Number.parseInt(valueOf(a), 10) || 0;
    setDraft((d) => ({ ...d, [a.id]: String(Math.max(0, cur + delta)) }));
  };
  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortAsc((v) => !v);
    else {
      setSortField(field);
      setSortAsc(true);
    }
  };
  const rows = sortField ? [...activities].sort((a, b) => (sortAsc ? 1 : -1) * SORTERS[sortField](a, b)) : activities;

  const toggle = () => {
    const res = api.setGamificationEnabled?.(!enabled) ?? NOT_AVAILABLE;
    if (!res.success) toast.push(res.message, 'error');
    else toast.push(!enabled ? 'Gamificação ativada com sucesso!' : 'Gamificação desativada no sistema.', !enabled ? 'success' : 'info');
  };

  const save = () => {
    if (hasInvalid) { toast.push('Corrija os valores inválidos (inteiros maiores ou iguais a 0).', 'error'); return; }
    setSaving(true);
    const failed: string[] = [];
    dirty.forEach((a) => {
      const res = api.updateActivityPoints?.(a.id, Number(draft[a.id])) ?? NOT_AVAILABLE;
      if (!res.success) failed.push(`${a.name}: ${res.message}`);
    });
    setSaving(false);
    if (failed.length) { toast.push(failed[0], 'error'); return; }
    setDraft({});
    toast.push(dirty.length ? 'Pontuações salvas com sucesso!' : 'Nenhuma alteração para salvar.', dirty.length ? 'success' : 'info');
  };

  return (
    <div className="adm-gm-content">
      <section className="adm-gm-sec" aria-labelledby="gm-geral-t">
        <h2 className="adm-lj-ed-label adm-gm-sec-title" id="gm-geral-t">Geral</h2>
        <label className="adm-check-row">
          <input
            type="checkbox"
            className="adm-check"
            checked={enabled}
            onChange={toggle}
            disabled={!supported}
            aria-describedby="gm-geral-h"
          />
          <span>Habilitar gamificação</span>
        </label>
        <p className="adm-check-help" id="gm-geral-h">
          Liga o motor de pontuações, a conquista de emblemas e os resgates. Desligada, o aluno deixa de ver o simulador de pontos.
          {!supported && ' (Recurso indisponível no módulo da loja.)'}
        </p>
      </section>

      <section className="adm-gm-sec" aria-labelledby="gm-rules-t">
        <h2 className="adm-lj-ed-label adm-gm-sec-title" id="gm-rules-t">Regras de pontuação</h2>
        <p className="adm-gm-hint">Quantidade de pontos creditada ao colaborador para cada ação executada na plataforma.</p>
        {activities.length === 0 ? (
          <EmptyState title="Nenhuma atividade cadastrada" />
        ) : (
          <div className="adm-rc-table-container adm-gm-bleed">
            <table className="adm-rc-table adm-gm-table" aria-labelledby="gm-rules-t">
              <thead>
                <tr>
                  {COLUMNS.map(({ label, field }) => {
                    const active = !!field && sortField === field;
                    return (
                      <th key={label} scope="col" aria-sort={active ? (sortAsc ? 'ascending' : 'descending') : undefined}>
                        {field ? (
                          <button type="button" className={`adm-rc-sort-btn${active ? ' is-active' : ''}`} onClick={() => toggleSort(field)}>
                            {label}
                            <Chevron className={active && sortAsc ? 'is-up' : undefined} />
                          </button>
                        ) : label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => {
                  const bad = draft[a.id] !== undefined && invalid(a);
                  return (
                    <tr key={a.id}>
                      <td>{a.name}</td>
                      <td>{a.category}</td>
                      <td>{a.description || 'Pontuação creditada ao concluir esta atividade.'}</td>
                      <td>
                        <div className="adm-gm-pts">
                          <label className="adm-sr-only" htmlFor={`gm-pts-${a.id}`}>Pontos para {a.name}</label>
                          <div className={`adm-lj-ed-num adm-gm-num${bad ? ' is-invalid' : isDirty(a) ? ' is-dirty' : ''}`}>
                            <input
                              id={`gm-pts-${a.id}`}
                              type="number"
                              inputMode="numeric"
                              min={0}
                              step={5}
                              value={valueOf(a)}
                              onChange={(e) => setDraft((d) => ({ ...d, [a.id]: e.target.value }))}
                              aria-invalid={bad}
                            />
                            <span className="adm-lj-ed-num-btns">
                              <button type="button" tabIndex={-1} onClick={() => stepPoints(a, 5)} aria-label={`Aumentar pontos de ${a.name}`} title="Aumentar"><Chevron up /></button>
                              <button type="button" tabIndex={-1} onClick={() => stepPoints(a, -5)} aria-label={`Diminuir pontos de ${a.name}`} title="Diminuir"><Chevron /></button>
                            </span>
                          </div>
                          <span aria-hidden="true">pts</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="adm-gm-foot adm-gm-bleed">
          <span className="adm-gm-count" aria-live="polite">{dirty.length ? `${dirty.length} alteraç${dirty.length > 1 ? 'ões' : 'ão'} não salva${dirty.length > 1 ? 's' : ''}` : `${fmt(activities.length)} atividades`}</span>
          <button type="button" className="adm-lj-ed-btn is-orange" onClick={save} disabled={saving || dirty.length === 0 || hasInvalid}>Salvar alterações</button>
        </div>
      </section>
    </div>
  );
};

export default ConfigPontuacoes;
