import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Modal, useAdminToast } from './adminUi';
import { NOT_AVAILABLE, useLoja } from './lojaStore';
import { BrFlag, CHEVRON, CHEVRON_UP, GRIP, Icon, SEARCH, TRASH, orderByIds, typeLabel } from './lojaUi';
import type { LojaCarousel, LojaResult, LojaReward } from '../../types/loja-recompensas';

/**
 * Modal "Criar/Editar Carrossel" (visual da ref-3).
 * - variant "direct": grava na hora (visão Carrosséis e "+ › Novo carrossel" da Loja), como o modal antigo.
 * - variant "draft": usado no editor "Personalizar loja"; não toca no módulo, devolve um rascunho
 *   que só é gravado no Salvar do editor (saveStoreConfig, transação única).
 * A ordem da tabela é a ordem do carrossel na loja: arrastar as linhas (mouse: a linha toda;
 * toque/caneta: a alça) ou usar os botões de subir/descer. Esc durante o arraste desfaz.
 */

export interface CarouselDraftResult {
  /** Carrossel existente editado/reaproveitado; ausente = carrossel novo. */
  carouselId?: string;
  title: string;
  description: string;
  rewardIds: string[];
  showTitle: boolean;
  showDescription: boolean;
}

interface CommonProps {
  rewards: LojaReward[];
  carousels: LojaCarousel[];
  onClose: () => void;
}
interface DirectProps extends CommonProps {
  variant: 'direct';
  carousel?: LojaCarousel;
  onDelete: (c: LojaCarousel) => void;
}
interface DraftProps extends CommonProps {
  variant: 'draft';
  /** Valores do bloco que está sendo editado (ausente = criar). */
  initial?: CarouselDraftResult;
  /** Carrosséis existentes fora da página inicial, que podem voltar a ela (só ao criar). */
  reusable?: LojaCarousel[];
  /** Membros atuais de um carrossel existente, já considerando os rascunhos dos outros blocos. */
  membersOf: (carouselId: string) => string[];
  /** Título do carrossel em que a recompensa está agora, sem contar este bloco (null = nenhum). */
  ownerLabel: (rewardId: string, ownCarouselId?: string) => string | null;
  onSubmit: (d: CarouselDraftResult) => void;
}
export type LojaCarouselModalProps = DirectProps | DraftProps;

const TYPE_FILTERS = [
  { value: 'fisico', label: 'Brinde físico', placeholder: 'Escolha um brinde físico', match: (t?: string) => t === 'fisico' },
  { value: 'voucher', label: 'Voucher', placeholder: 'Escolha um voucher', match: (t?: string) => t === 'voucher' },
  { value: 'trilha', label: 'Trilha / Curso', placeholder: 'Escolha uma trilha ou curso', match: (t?: string) => t === 'trilha' || t === 'curso' },
  { value: 'all', label: 'Todos os tipos', placeholder: 'Escolha uma recompensa', match: () => true },
] as const;
type TypeFilter = (typeof TYPE_FILTERS)[number]['value'];

const norm = (v: unknown) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const NEW_CAROUSEL = '__novo__';
/** Deslocamento mínimo (px) antes de o arraste começar (um clique simples não reordena). */
const DRAG_THRESHOLD = 4;
const moveId = (list: string[], id: string, to: number) => {
  const next = list.filter((x) => x !== id);
  next.splice(to, 0, id);
  return next;
};

export const LojaCarouselModal: React.FC<LojaCarouselModalProps> = (props) => {
  const { rewards, carousels, onClose } = props;
  const isDraft = props.variant === 'draft';
  const { api } = useLoja();
  const toast = useAdminToast();
  const uid = useId();
  const limits = api?.getStoreConfigLimits?.();
  const maxTitle = limits?.maxCarouselTitleChars ?? 80;
  const maxDesc = limits?.maxCarouselDescriptionChars ?? 200;

  const directCarousel = props.variant === 'direct' ? props.carousel : undefined;
  const draftInitial = props.variant === 'draft' ? props.initial : undefined;
  const reusable = props.variant === 'draft' && !props.initial ? props.reusable ?? [] : [];

  /** Carrossel existente que este modal edita (null = novo). */
  const [baseId, setBaseId] = useState<string | null>(directCarousel?.id ?? draftInitial?.carouselId ?? null);
  const [title, setTitle] = useState(directCarousel?.title ?? draftInitial?.title ?? '');
  const [description, setDescription] = useState(directCarousel?.description ?? draftInitial?.description ?? '');
  const [showTitle, setShowTitle] = useState(draftInitial?.showTitle ?? true);
  const [showDescription, setShowDescription] = useState(draftInitial?.showDescription ?? true);
  const [members, setMembers] = useState<string[]>(() => {
    if (directCarousel) return orderByIds(rewards.filter((r) => r.carouselId === directCarousel.id), directCarousel.rewardOrder).map((r) => r.id);
    return draftInitial ? [...draftInitial.rewardIds] : [];
  });
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('fisico');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [titleErr, setTitleErr] = useState('');
  const [pickErr, setPickErr] = useState('');
  const [formError, setFormError] = useState('');
  const [announce, setAnnounce] = useState('');
  const comboRef = useRef<HTMLInputElement>(null);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);
  /** Linha sendo arrastada (depois do limiar). */
  const [dragId, setDragId] = useState<string | null>(null);
  /** Encerra o arraste em andamento (listeners em window): ao desmontar ou se um pointerup se perdeu. */
  const stopDrag = useRef<((mode: 'drop' | 'unmount') => void) | null>(null);
  /** Foco a restaurar depois de mover pelo teclado (o React pode recriar o nó do botão). */
  const pendingFocus = useRef<{ id: string; dir: 'up' | 'down' } | null>(null);

  const isEdit = !!(directCarousel || draftInitial);
  /** Linhas da tabela, na ordem do carrossel (só recompensas que ainda existem). */
  const memberRows = members.map((id) => rewards.find((x) => x.id === id)).filter((r): r is LojaReward => !!r);
  const rowIds = memberRows.map((r) => r.id);
  const filter = TYPE_FILTERS.find((f) => f.value === typeFilter) ?? TYPE_FILTERS[0];
  const options = useMemo(() => {
    const q = norm(query.trim());
    return rewards
      .filter((r) => filter.match(r.type) && !members.includes(r.id) && (!q || norm(r.name).includes(q)))
      .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', 'pt-BR', { sensitivity: 'base' }));
  }, [rewards, members, query, filter]);

  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-opt-${i}`;

  /** Onde a recompensa está hoje (para a nota "Será movida de …"). */
  const ownerOf = (r: LojaReward): string | null => {
    if (props.variant === 'draft') return props.ownerLabel(r.id, baseId ?? undefined);
    if (!r.carouselId || r.carouselId === directCarousel?.id) return null;
    return carousels.find((c) => c.id === r.carouselId)?.title ?? null;
  };

  const choose = (r: LojaReward) => {
    setPicked(r.id);
    setQuery(r.name);
    setOpen(false);
    setActive(-1);
    setPickErr('');
  };

  const add = () => {
    let id = picked;
    if (!id) {
      const q = norm(query.trim());
      const exact = q ? options.find((r) => norm(r.name) === q) : undefined;
      id = exact?.id ?? (q && options.length === 1 ? options[0].id : '');
    }
    const r = rewards.find((x) => x.id === id);
    if (!r || members.includes(id)) {
      setPickErr(query.trim() ? 'Nenhuma recompensa com esse nome. Escolha uma da lista.' : 'Escolha uma recompensa da lista.');
      comboRef.current?.focus();
      return;
    }
    setMembers((m) => [...m, id]);
    setAnnounce(`${r.name} adicionada ao carrossel.`);
    setQuery('');
    setPicked('');
    setPickErr('');
    setOpen(false);
    comboRef.current?.focus();
  };

  const remove = (r: LojaReward) => {
    setMembers((m) => m.filter((x) => x !== r.id));
    setAnnounce(`${r.name} removida do carrossel.`);
  };

  // ── Ordem: botões (teclado) ──
  const movedText = (r: LojaReward | undefined, pos: number, total: number) =>
    (r ? `${r.name} movida para a posição ${pos + 1} de ${total}.` : '');

  const moveBy = (r: LojaReward, delta: -1 | 1) => {
    const from = rowIds.indexOf(r.id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= rowIds.length) return;
    setMembers(moveId(rowIds, r.id, to));
    setAnnounce(movedText(r, to, rowIds.length));
    pendingFocus.current = { id: r.id, dir: delta < 0 ? 'up' : 'down' };
  };

  // Depois de mover: foco no mesmo botão da linha movida; na ponta (desabilitado), no oposto.
  useEffect(() => {
    const p = pendingFocus.current;
    if (!p) return;
    pendingFocus.current = null;
    const row = tbodyRef.current?.querySelector<HTMLTableRowElement>(`tr[data-id="${CSS.escape(p.id)}"]`);
    const opposite = p.dir === 'up' ? 'down' : 'up';
    const same = row?.querySelector<HTMLButtonElement>(`[data-move="${p.dir}"]`);
    const other = row?.querySelector<HTMLButtonElement>(`[data-move="${opposite}"]`);
    (same && !same.disabled ? same : other)?.focus();
  }, [members]);

  // ── Ordem: arrastar (pointer events; listeners em window porque o React move a linha) ──
  useEffect(() => () => stopDrag.current?.('unmount'), []);

  const onRowPointerDown = (e: React.PointerEvent<HTMLTableRowElement>, id: string) => {
    if (!e.isPrimary || e.button !== 0) return;
    const target = e.target as Element;
    if (e.pointerType === 'mouse') {
      // Mouse: a linha toda, menos os controles.
      if (target.closest('button, input, select, textarea, a, label')) return;
    } else if (!target.closest('.adm-lj-cz-grip')) {
      // Toque/caneta: só pela alça (no resto da linha o gesto rola a página).
      return;
    }
    stopDrag.current?.('drop');
    const snapshot = rowIds.slice();
    const st = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, started: false, order: snapshot };
    const body = document.body;
    const prevUserSelect = body.style.userSelect;
    const prevCursor = body.style.cursor;
    const clearSelection = () => window.getSelection()?.removeAllRanges();
    const blockNative = (ev: Event) => ev.preventDefault();

    const reorderAt = (clientY: number) => {
      // Posição = quantas outras linhas têm o meio acima do ponteiro.
      let to = 0;
      tbodyRef.current?.querySelectorAll<HTMLTableRowElement>('tr[data-id]').forEach((row) => {
        if (row.dataset.id === id) return;
        const b = row.getBoundingClientRect();
        if (clientY > b.top + b.height / 2) to += 1;
      });
      if (to === st.order.indexOf(id)) return;
      st.order = moveId(st.order, id, to);
      setMembers(st.order);
    };
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== st.pointerId) return;
      if (!st.started) {
        if (Math.hypot(ev.clientX - st.x, ev.clientY - st.y) < DRAG_THRESHOLD) return;
        st.started = true;
        setDragId(id);
        body.style.userSelect = 'none';
        body.style.cursor = 'grabbing';
        clearSelection();
        document.addEventListener('selectionchange', clearSelection);
      }
      ev.preventDefault();
      reorderAt(ev.clientY);
    };
    const finish = (mode: 'drop' | 'cancel' | 'unmount') => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('dragstart', blockNative, true);
      document.removeEventListener('selectionchange', clearSelection);
      body.style.userSelect = prevUserSelect;
      body.style.cursor = prevCursor;
      stopDrag.current = null;
      if (!st.started || mode === 'unmount') return;
      setDragId(null);
      if (mode === 'cancel') {
        setMembers(snapshot);
        setAnnounce('Arraste cancelado. A ordem anterior foi mantida.');
        return;
      }
      if (st.order.join('\n') === snapshot.join('\n')) return;
      setAnnounce(movedText(rewards.find((x) => x.id === id), st.order.indexOf(id), st.order.length));
    };
    const onUp = (ev: PointerEvent) => { if (ev.pointerId === st.pointerId) finish('drop'); };
    const onCancel = (ev: PointerEvent) => { if (ev.pointerId === st.pointerId) finish('cancel'); };
    // Esc desfaz o arraste sem fechar o modal: window em captura roda antes do listener do Modal (document).
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape' || !st.started) return;
      ev.preventDefault();
      ev.stopPropagation();
      finish('cancel');
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('dragstart', blockNative, true);
    stopDrag.current = finish;
  };

  const onComboKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) { setOpen(true); setActive(options.length ? 0 : -1); return; }
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open) setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      // Enter nunca envia o formulário daqui: escolhe a opção ativa ou adiciona a escolhida.
      e.preventDefault();
      if (open && active >= 0 && options[active]) choose(options[active]);
      else add();
    } else if (e.key === 'Escape') {
      if (open) { e.preventDefault(); setOpen(false); setActive(-1); }
    }
  };

  const pickBase = (value: string) => {
    if (props.variant !== 'draft') return;
    if (value === NEW_CAROUSEL) {
      setBaseId(null);
      setTitle('');
      setDescription('');
      setMembers([]);
      return;
    }
    const c = carousels.find((x) => x.id === value);
    if (!c) return;
    setBaseId(c.id);
    setTitle(c.title);
    setDescription(c.description ?? '');
    setMembers(props.membersOf(c.id));
    setTitleErr('');
  };

  const submitDirect = () => {
    const carousel = directCarousel;
    // Uma gravação só: título, descrição, membros e ordem (rewardIds).
    const data = { title: title.trim(), description: description.trim(), rewardIds: rowIds };
    const res: LojaResult & { carousel?: LojaCarousel } = carousel
      ? (api?.updateCarousel?.(carousel.id, data) ?? NOT_AVAILABLE)
      : (api?.addCarousel?.(data) ?? NOT_AVAILABLE);
    if (!res.success) { setFormError(res.message); toast.push(res.message, 'error'); return; }
    toast.push(carousel ? 'Carrossel atualizado!' : 'Carrossel criado com sucesso!');
    onClose();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim()) {
      setTitleErr('Informe o título.');
      document.getElementById(`${uid}-title`)?.focus();
      return;
    }
    setTitleErr('');
    if (props.variant === 'direct') { submitDirect(); return; }
    props.onSubmit({
      carouselId: baseId ?? undefined,
      title: title.trim(),
      description: description.trim(),
      rewardIds: members,
      showTitle,
      showDescription,
    });
  };

  const formId = `${uid}-form`;

  return (
    <Modal
      title={isEdit || baseId ? 'Editar Carrossel' : 'Criar Carrossel'}
      size="xl"
      className="adm-lj-cz-modal"
      onClose={onClose}
      footer={(
        <>
          {directCarousel && (
            <button type="button" className="adm-lj-ed-btn is-orange adm-lj-cz-foot-left" aria-haspopup="dialog" onClick={() => props.variant === 'direct' && props.onDelete(directCarousel)}>
              <Icon d={TRASH} />
              Excluir carrossel
            </button>
          )}
          <button type="submit" form={formId} className="adm-lj-ed-btn is-orange">Salvar</button>
          <button type="button" className="adm-lj-ed-btn is-light" onClick={onClose}>Cancelar</button>
        </>
      )}
    >
      <form id={formId} onSubmit={submit} noValidate className="adm-lj-cz-car">
        {reusable.length > 0 && (
          <div className="adm-lj-cz-car-field">
            <label className="adm-lj-ed-label" htmlFor={`${uid}-base`}>Carrossel</label>
            <div className="adm-lj-ed-pill adm-lj-ed-select adm-lj-cz-car-base">
              <select id={`${uid}-base`} value={baseId ?? NEW_CAROUSEL} onChange={(e) => pickBase(e.target.value)} aria-describedby={`${uid}-base-h`}>
                <option value={NEW_CAROUSEL}>Novo carrossel</option>
                {reusable.map((c) => <option key={c.id} value={c.id}>{c.title} (fora da página inicial)</option>)}
              </select>
              <span className="adm-lj-ed-select-arrow" aria-hidden="true"><Icon d={CHEVRON} /></span>
            </div>
            <span className="adm-hint" id={`${uid}-base-h`}>Crie um carrossel ou traga de volta um que está fora da página inicial.</span>
          </div>
        )}

        <div className="adm-lj-cz-car-field">
          <div className="adm-lj-cz-car-head">
            {isDraft && (
              <input type="checkbox" id={`${uid}-show-t`} className="adm-lj-cz-check" checked={showTitle} onChange={(e) => setShowTitle(e.target.checked)} aria-describedby={`${uid}-show-h`} />
            )}
            <label className="adm-lj-ed-label" htmlFor={isDraft ? `${uid}-show-t` : `${uid}-title`}>
              Título{isDraft && <span className="adm-sr-only"> (exibir na página inicial)</span>}
            </label>
          </div>
          <div className={`adm-lj-cz-gray-pill${titleErr ? ' is-invalid' : ''}`}>
            <input
              id={`${uid}-title`}
              value={title}
              maxLength={maxTitle}
              onChange={(e) => { setTitle(e.target.value); if (titleErr) setTitleErr(''); }}
              placeholder="Título"
              aria-label={isDraft ? 'Título do carrossel (obrigatório)' : undefined}
              aria-required="true"
              aria-invalid={!!titleErr}
              aria-describedby={titleErr ? `${uid}-title-e` : undefined}
              data-autofocus
            />
            <BrFlag />
          </div>
          {titleErr && <span className="adm-error" id={`${uid}-title-e`}>{titleErr}</span>}
        </div>

        <div className="adm-lj-cz-car-field">
          <div className="adm-lj-cz-car-head">
            {isDraft && (
              <input type="checkbox" id={`${uid}-show-d`} className="adm-lj-cz-check" checked={showDescription} onChange={(e) => setShowDescription(e.target.checked)} aria-describedby={`${uid}-show-h`} />
            )}
            <label className="adm-lj-ed-label" htmlFor={isDraft ? `${uid}-show-d` : `${uid}-desc`}>
              Descrição{isDraft && <span className="adm-sr-only"> (exibir na página inicial)</span>}
            </label>
          </div>
          <div className="adm-lj-cz-gray-pill">
            <input
              id={`${uid}-desc`}
              value={description}
              maxLength={maxDesc}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição"
              aria-label={isDraft ? 'Descrição do carrossel' : undefined}
            />
            <BrFlag />
          </div>
          {isDraft && <span className="adm-hint" id={`${uid}-show-h`}>Marque Título e Descrição para exibi-los acima do carrossel na página inicial da loja.</span>}
        </div>

        {/* Faixa de seleção: tipo + busca (combobox) + Adicionar */}
        <div className="adm-lj-cz-band">
          <div className="adm-lj-ed-pill adm-lj-ed-select adm-lj-cz-band-type">
            <label className="adm-sr-only" htmlFor={`${uid}-type`}>Tipo de recompensa</label>
            <select
              id={`${uid}-type`}
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value as TypeFilter); setQuery(''); setPicked(''); setActive(-1); setPickErr(''); }}
            >
              {TYPE_FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            <span className="adm-lj-ed-select-arrow" aria-hidden="true"><Icon d={CHEVRON} /></span>
          </div>

          <div className={`adm-lj-cz-combo${pickErr ? ' is-invalid' : ''}`}>
            <label className="adm-sr-only" htmlFor={`${uid}-combo`}>Recompensa para adicionar</label>
            <input
              ref={comboRef}
              id={`${uid}-combo`}
              type="text"
              role="combobox"
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={listId}
              aria-activedescendant={open && active >= 0 && options[active] ? optId(active) : undefined}
              aria-invalid={!!pickErr}
              aria-describedby={pickErr ? `${uid}-pick-e` : undefined}
              data-modal-esc={open ? 'local' : undefined}
              placeholder={filter.placeholder}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPicked(''); setOpen(true); setActive(-1); setPickErr(''); }}
              onClick={() => setOpen(true)}
              onKeyDown={onComboKey}
              onBlur={() => window.setTimeout(() => setOpen(false), 120)}
            />
            <button
              type="button"
              className="adm-lj-cz-combo-btn"
              tabIndex={-1}
              aria-label="Mostrar recompensas"
              title="Mostrar recompensas"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { setOpen((o) => !o); comboRef.current?.focus(); }}
            >
              <Icon d={SEARCH} />
            </button>
            {open && (
              <ul className="adm-lj-cz-combo-list" id={listId} role="listbox" aria-label="Recompensas disponíveis">
                {options.length === 0 ? (
                  <li className="adm-lj-cz-combo-empty" role="option" aria-selected="false" aria-disabled="true">
                    {query.trim() ? 'Nenhuma recompensa encontrada.' : 'Nenhuma recompensa deste tipo para adicionar.'}
                  </li>
                ) : options.map((r, i) => {
                  const owner = ownerOf(r);
                  return (
                    <li
                      key={r.id}
                      id={optId(i)}
                      role="option"
                      aria-selected={i === active}
                      className={`adm-lj-cz-combo-opt${i === active ? ' is-active' : ''}`}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(r)}
                    >
                      <span>{r.name}</span>
                      {owner && <small>em {owner}</small>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button type="button" className="adm-lj-cz-band-add" onClick={add}>Adicionar</button>
          {pickErr && <span className="adm-error adm-lj-cz-band-err" id={`${uid}-pick-e`} role="alert">{pickErr}</span>}
        </div>

        <div className="adm-lj-cz-table-wrap">
          <table className={`adm-lj-cz-table${dragId ? ' is-sorting' : ''}`}>
            <thead>
              <tr>
                <th scope="col" className="is-grip"><span className="adm-sr-only">Reordenar</span></th>
                <th scope="col" className="is-type">Tipo</th>
                <th scope="col">Nome</th>
                <th scope="col" className="is-actions">Ações</th>
              </tr>
            </thead>
            <tbody ref={tbodyRef}>
              {memberRows.length === 0 && (
                <tr><td colSpan={4} className="adm-lj-cz-table-empty">Nenhuma recompensa adicionada</td></tr>
              )}
              {memberRows.map((r, i) => {
                const owner = ownerOf(r);
                return (
                  <tr
                    key={r.id}
                    data-id={r.id}
                    className={`adm-lj-cz-row${dragId === r.id ? ' is-dragging' : ''}`}
                    onPointerDown={(e) => onRowPointerDown(e, r.id)}
                  >
                    <td className="is-grip adm-lj-cz-grip" title="Arraste para mudar a ordem"><Icon d={GRIP} /></td>
                    <td className="is-type" data-label="Tipo">{typeLabel(r.type)}</td>
                    <td data-label="Nome">
                      {r.name}
                      {owner && <span className="adm-lj-cz-moved">Será movida de “{owner}”</span>}
                    </td>
                    <td className="is-actions">
                      <div className="adm-lj-cz-row-actions">
                        <button type="button" className="adm-icon-btn" data-move="up" aria-label={`Mover ${r.name} para cima`} title="Mover para cima" disabled={i === 0} onClick={() => moveBy(r, -1)}>
                          <Icon d={CHEVRON_UP} />
                        </button>
                        <button type="button" className="adm-icon-btn" data-move="down" aria-label={`Mover ${r.name} para baixo`} title="Mover para baixo" disabled={i === memberRows.length - 1} onClick={() => moveBy(r, 1)}>
                          <Icon d={CHEVRON} />
                        </button>
                        <button type="button" className="adm-icon-btn is-danger-text" aria-label={`Remover ${r.name} do carrossel`} title="Remover" onClick={() => remove(r)}>
                          <Icon d={TRASH} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {memberRows.length > 1 && (
          <p className="adm-hint adm-lj-cz-order-hint">Arraste as linhas ou use as setas para definir a ordem no carrossel.</p>
        )}
        <p className="adm-sr-only" role="status" aria-live="polite">{announce}</p>
        {formError && <div className="adm-alert" role="alert">{formError}</div>}
      </form>
    </Modal>
  );
};

export default LojaCarouselModal;
