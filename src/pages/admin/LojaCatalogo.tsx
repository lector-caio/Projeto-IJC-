import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog, ImageField, SafeImg, fmt, useAdminToast } from './adminUi';
import { EmptyState, ModuleError, SectionTitle } from './PageHeader';
import { NOT_AVAILABLE, asArray, useLoja } from './lojaStore';
import { BrFlag, CHEVRON, CHEVRON_UP, EDIT, Icon, SEARCH, orderByIds } from './lojaUi';
import { LojaCarouselModal } from './LojaCarouselModal';
import { LojaPersonalizar } from './LojaPersonalizar';
import type { LojaCarousel, LojaReward, LojaResult } from '../../types/loja-recompensas';

type Dialog =
  | { kind: 'carousel'; id?: string }
  | { kind: 'confirm-reward'; reward: LojaReward }
  | { kind: 'confirm-carousel'; carousel: LojaCarousel }
  | { kind: 'confirm-discard' }
  | null;

// ── Tela de edição de recompensa (substitui o antigo modal) ───────────
interface RewardForm { name: string; description: string; type: string; stock: string; cost: string; carouselId: string; image: string }

/** Campo numérico em pílula com setas (as setas do teclado continuam funcionando no próprio campo). */
const NumberStepper: React.FC<{
  id: string; label: string; value: string; min: number; invalid?: boolean; describedBy?: string; placeholder?: string;
  onChange: (v: string) => void;
}> = ({ id, label, value, min, invalid, describedBy, placeholder, onChange }) => {
  const step = (d: number) => onChange(String(Math.max(min, (Number.parseInt(value, 10) || 0) + d)));
  return (
    <div className={`adm-lj-ed-num${invalid ? ' is-invalid' : ''}`}>
      <input id={id} type="number" inputMode="numeric" min={min} step={1} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} aria-describedby={describedBy} />
      <span className="adm-lj-ed-num-btns">
        <button type="button" tabIndex={-1} onClick={() => step(1)} aria-label={`Aumentar ${label}`} title="Aumentar"><Icon d={CHEVRON_UP} /></button>
        <button type="button" tabIndex={-1} onClick={() => step(-1)} aria-label={`Diminuir ${label}`} title="Diminuir"><Icon d={<path d="m6 9 6 6 6-6" />} /></button>
      </span>
    </div>
  );
};

const NO_CAROUSEL = '__sem-carrossel__';

const RewardEditor: React.FC<{
  reward?: LojaReward;
  defaultCarouselId?: string;
  carousels: LojaCarousel[];
  /** Fecha a tela de edição (salvou ou cancelou). */
  onClose: () => void;
  onDelete: (r: LojaReward) => void;
}> = ({ reward, defaultCarouselId, carousels, onClose, onDelete }) => {
  const { api } = useLoja();
  const toast = useAdminToast();
  const [f, setF] = useState<RewardForm>({
    name: reward?.name ?? '',
    description: reward?.description ?? '',
    type: reward?.type ?? 'fisico',
    stock: reward?.stock != null ? String(reward.stock) : '100',
    cost: reward ? String(reward.cost) : '',
    carouselId: reward?.carouselId ?? defaultCarouselId ?? '',
    image: reward?.image ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RewardForm, string>>>({});
  const [formError, setFormError] = useState('');
  const [tab, setTab] = useState<'geral' | 'permissoes'>('geral');
  /** "Sem carrossel" escolhido de propósito (mostra a opção em vez do placeholder). */
  const [noCarousel, setNoCarousel] = useState(!!reward && !reward.carouselId);
  const set = <K extends keyof RewardForm>(k: K, v: RewardForm[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Partial<Record<keyof RewardForm, string>> = {};
    const cost = Number(f.cost);
    const stock = Number(f.stock);
    if (!f.name.trim()) er.name = 'Informe o nome.';
    if (!f.description.trim()) er.description = 'Informe a descrição.';
    if (!Number.isInteger(cost) || cost <= 0) er.cost = 'Custo deve ser um inteiro maior que 0.';
    if (!Number.isInteger(stock) || stock < 0) er.stock = 'Estoque deve ser um inteiro maior ou igual a 0.';
    setErrors(er);
    setFormError('');
    if (Object.keys(er).length) return;
    const data = {
      name: f.name.trim(),
      description: f.description.trim(),
      cost,
      stock,
      type: f.type,
      carouselId: f.carouselId,
      image: f.image,
      ...(f.type === 'fisico' ? { requiresShipping: true } : {}),
    };
    const fn = reward ? api?.updateReward?.bind(api, reward.id, data) : api?.addReward?.bind(api, data);
    const res: LojaResult = fn ? fn() : NOT_AVAILABLE;
    if (!res.success) {
      setFormError(res.message);
      toast.push(res.message, 'error');
      return;
    }
    toast.push(reward ? 'Recompensa atualizada!' : 'Recompensa criada com sucesso!');
    onClose();
  };

  /** Abas: setas esquerda/direita, Home/End (ativação automática). */
  const TABS = ['geral', 'permissoes'] as const;
  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.indexOf(tab);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next]);
    document.getElementById(`adm-lj-tab-${TABS[next]}`)?.focus();
  };

  const categoryValue = f.carouselId || (noCarousel ? NO_CAROUSEL : '');
  const fieldInvalid = (k: keyof RewardForm) => (errors[k] ? ' is-invalid' : '');

  return (
    <div className="adm-lj-editor">
      <div className="adm-lj-tabs" role="tablist" aria-label="Seções da recompensa">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`adm-lj-tab-${t}`}
            className="adm-lj-tab"
            aria-selected={tab === t}
            aria-controls={`adm-lj-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={onTabKey}
          >
            {t === 'geral' ? 'Geral' : 'Permissões'}
          </button>
        ))}
      </div>

      <div className="adm-lj-ed-panel" role="tabpanel" id="adm-lj-panel-geral" aria-labelledby="adm-lj-tab-geral" hidden={tab !== 'geral'}>
        <form id="adm-lj-reward-form" onSubmit={submit} noValidate className="adm-lj-ed-form">
          <div className="adm-lj-ed-top">
            <div className="adm-lj-ed-image">
              <ImageField label="Imagem da recompensa" value={f.image} onChange={(v) => set('image', v)} />
            </div>
            <div className="adm-lj-ed-main">
              <div className="adm-lj-ed-field">
                <label className="adm-lj-ed-label" htmlFor="rw-name">Nome da recompensa</label>
                <div className={`adm-lj-ed-pill${fieldInvalid('name')}`}>
                  <input id="rw-name" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Nome da recompensa" aria-invalid={!!errors.name} />
                  <BrFlag />
                </div>
                {errors.name && <span className="adm-error">{errors.name}</span>}
              </div>
              <div className="adm-lj-ed-row">
                <div className="adm-lj-ed-field">
                  <label className="adm-lj-ed-label" htmlFor="rw-car">Categoria</label>
                  <div className="adm-lj-ed-pill adm-lj-ed-select">
                    <select
                      id="rw-car"
                      className={categoryValue === '' ? 'is-placeholder' : undefined}
                      value={categoryValue}
                      onChange={(e) => {
                        const v = e.target.value;
                        setNoCarousel(v === NO_CAROUSEL);
                        set('carouselId', v === NO_CAROUSEL ? '' : v);
                      }}
                    >
                      <option value="" disabled hidden>Escolha uma categoria</option>
                      {carousels.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                      <option value={NO_CAROUSEL}>Sem carrossel (não aparece na loja)</option>
                    </select>
                    <span className="adm-lj-ed-select-arrow" aria-hidden="true"><Icon d={CHEVRON} /></span>
                  </div>
                </div>
                <div className="adm-lj-ed-field">
                  <label className="adm-lj-ed-label" htmlFor="rw-type">Tipo de recompensa</label>
                  <div className="adm-lj-ed-pill adm-lj-ed-select">
                    <select id="rw-type" value={f.type} onChange={(e) => set('type', e.target.value)}>
                      <option value="fisico">Produto físico (requer entrega)</option>
                      <option value="voucher">Voucher / cupom</option>
                      <option value="trilha">Curso / trilha</option>
                    </select>
                    <span className="adm-lj-ed-select-arrow" aria-hidden="true"><Icon d={CHEVRON} /></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="adm-lj-ed-field">
            <label className="adm-lj-ed-label" htmlFor="rw-desc">Descrição</label>
            <div className={`adm-lj-ed-area${fieldInvalid('description')}`}>
              <textarea id="rw-desc" rows={5} value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Escreva a descrição da recompensa…" aria-invalid={!!errors.description} />
              <BrFlag />
            </div>
            {errors.description && <span className="adm-error">{errors.description}</span>}
          </div>

          <div className="adm-lj-ed-row is-numbers">
            <div className="adm-lj-ed-field">
              <label className="adm-lj-ed-label" htmlFor="rw-cost">Pontuação necessária</label>
              <NumberStepper id="rw-cost" label="pontuação necessária" value={f.cost} min={1} placeholder="Ex.: 500" invalid={!!errors.cost} onChange={(v) => set('cost', v)} />
              {errors.cost && <span className="adm-error">{errors.cost}</span>}
            </div>
            <div className="adm-lj-ed-field">
              <label className="adm-lj-ed-label" htmlFor="rw-stock">Estoque</label>
              <NumberStepper id="rw-stock" label="estoque" value={f.stock} min={0} invalid={!!errors.stock} describedBy="rw-stock-h" onChange={(v) => set('stock', v)} />
              <span className="adm-hint" id="rw-stock-h">Use 900 ou mais para estoque ilimitado.</span>
              {errors.stock && <span className="adm-error">{errors.stock}</span>}
            </div>
          </div>

          {formError && <div className="adm-alert" role="alert">{formError}</div>}

          <div className="adm-lj-ed-foot">
            {reward && (
              <button type="button" className="adm-lj-ed-btn is-orange" onClick={() => onDelete(reward)} aria-haspopup="dialog">
                <Icon d={(<><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" /></>)} />
                Excluir produto
              </button>
            )}
            <div className="adm-lj-ed-foot-r">
              <button type="submit" className="adm-lj-ed-btn is-orange">Salvar</button>
              <button type="button" className="adm-lj-ed-btn is-light" onClick={onClose}>Cancelar</button>
            </div>
          </div>
        </form>
      </div>

      <div className="adm-lj-ed-panel" role="tabpanel" id="adm-lj-panel-permissoes" aria-labelledby="adm-lj-tab-permissoes" hidden={tab !== 'permissoes'}>
        <EmptyState title="Permissões" text="Em breve: defina quais perfis podem ver e resgatar esta recompensa." />
      </div>
    </div>
  );
};

// ── Cartões (grade) ───────────────────────────────────────────────────
/** 'store' = ordem da loja do aluno: carrosséis na ordem deles e, em cada um, a ordem definida no modal. */
type SortKey = 'store' | 'az' | 'za' | 'cost-asc' | 'cost-desc';
type ViewKey = 'cards' | 'carousels';
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'store', label: 'Ordem da loja' },
  { value: 'az', label: 'Nome A-Z' },
  { value: 'za', label: 'Nome Z-A' },
  { value: 'cost-asc', label: 'Menor pontuação' },
  { value: 'cost-desc', label: 'Maior pontuação' },
];
const VIEW_OPTIONS: { value: ViewKey; label: string }[] = [
  { value: 'cards', label: 'Cartões' },
  { value: 'carousels', label: 'Carrosséis' },
];
const byName = (a: LojaReward, b: LojaReward) => (a.name ?? '').localeCompare(b.name ?? '', 'pt-BR', { sensitivity: 'base' });
const SORTERS: Record<Exclude<SortKey, 'store'>, (a: LojaReward, b: LojaReward) => number> = {
  az: byName,
  za: (a, b) => byName(b, a),
  'cost-asc': (a, b) => (a.cost || 0) - (b.cost || 0) || byName(a, b),
  'cost-desc': (a, b) => (b.cost || 0) - (a.cost || 0) || byName(a, b),
};
const norm = (v: unknown) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');


/** Cartão quadrado: imagem de fundo, nome e pontos; o cartão inteiro abre a edição. */
const RewardCard: React.FC<{ reward: LojaReward; onEdit: (r: LojaReward) => void }> = ({ reward: r, onEdit }) => {
  const out = typeof r.stock === 'number' && r.stock <= 0;
  return (
    <li className={`adm-lj-card${out ? ' is-out' : ''}`}>
      <button
        type="button"
        className="adm-lj-card-btn"
        onClick={() => onEdit(r)}
        data-lj-focus={`card-${r.id}`}
        aria-label={`Editar ${r.name}, ${fmt(r.cost)} pontos${out ? ', esgotado' : ''}`}
        title={r.name}
      >
        <SafeImg src={r.image} alt="" fit="cover" />
        <span className="adm-lj-card-shade" aria-hidden="true" />
        <span className="adm-lj-card-edit" aria-hidden="true"><Icon d={EDIT} /></span>
        {out && <span className="adm-lj-card-badge" aria-hidden="true">Esgotado</span>}
        <span className="adm-lj-card-text" aria-hidden="true">
          <span className="adm-lj-card-name">{r.name}</span>
          <span className="adm-lj-card-pts">{fmt(r.cost)} pontos</span>
        </span>
      </button>
    </li>
  );
};

const RewardGrid: React.FC<{ label: string; items: LojaReward[]; onEdit: (r: LojaReward) => void }> = ({ label, items, onEdit }) => (
  <ul className="adm-lj-grid" aria-label={label}>
    {items.map((r) => <RewardCard key={r.id} reward={r} onEdit={onEdit} />)}
  </ul>
);

/**
 * Cabeçalho da tela: breadcrumb (mesmo visual de Recompensas) + tela cheia; h1 só para leitor de tela.
 * Na edição, "Loja de recompensas" vira botão de voltar e o último item é o nome da recompensa.
 */
const LojaHeader: React.FC<{
  heading: string;
  headingRef?: React.Ref<HTMLHeadingElement>;
  editingLabel?: string;
  onBack?: () => void;
  canFullscreen: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}> = ({ heading, headingRef, editingLabel, onBack, canFullscreen, isFullscreen, onToggleFullscreen }) => (
  <>
    <h1 className="adm-sr-only" ref={headingRef} tabIndex={-1}>{heading}</h1>
    <div className="adm-rc-crumbbar">
      <nav className="adm-rc-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>Configurações</li>
          {editingLabel ? (
            <>
              <li><button type="button" className="adm-lj-crumb-back" onClick={onBack}>Loja de recompensas</button></li>
              <li aria-current="page">{editingLabel}</li>
            </>
          ) : (
            <li aria-current="page">Loja de recompensas</li>
          )}
        </ol>
      </nav>
      {canFullscreen && (
        <button
          type="button"
          className="adm-rc-fs-btn"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Sair da tela cheia' : 'Expandir'}
          title={isFullscreen ? 'Sair da tela cheia' : 'Expandir'}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {isFullscreen
              ? (<><path d="m14 10 7-7" /><path d="M20 10h-6V4" /><path d="m3 21 7-7" /><path d="M4 14h6v6" /></>)
              : (<><path d="M15 3h6v6" /><path d="m21 3-7 7" /><path d="m3 21 7-7" /><path d="M9 21H3v-6" /></>)}
          </svg>
        </button>
      )}
    </div>
  </>
);

// ── Tela ──────────────────────────────────────────────────────────────
export const LojaCatalogo: React.FC = () => {
  const { api, error, version } = useLoja();
  const toast = useAdminToast();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('store');
  const [view, setView] = useState<ViewKey>('cards');
  const [addOpen, setAddOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  /** Tela de edição aberta (sem id = nova recompensa). Por estado: o AdminShell só aceita ids de seção no hash. */
  const [editing, setEditing] = useState<{ id?: string; carouselId?: string } | null>(null);
  /** Editor "Personalizar loja" aberto (também por estado, como a edição de recompensa). */
  const [customizing, setCustomizing] = useState(false);
  /** Rascunho da personalização diferente do salvo (pede confirmação ao sair). */
  const customizeDirtyRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** Elemento (data-lj-focus) que recebe o foco ao voltar para a grade. */
  const returnFocusRef = useRef<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const fsElRef = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<HTMLDivElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled === true;

  const data = useMemo(() => {
    if (!api) return null;
    try {
      const store = api.getStoreConfig?.();
      /** Com a loja personalizada: carrosséis sem bloco na página inicial. */
      const offHome = new Set<string>();
      if (store?.customized) {
        const inHome = new Set(store.blocks.filter((b) => b.type === 'carousel').map((b) => (b.type === 'carousel' ? b.carouselId : '')));
        asArray<LojaCarousel>(api.getCarousels()).forEach((c) => { if (!inHome.has(c.id)) offHome.add(c.id); });
      }
      return { rewards: asArray<LojaReward>(api.getRewards()), carousels: asArray<LojaCarousel>(api.getCarousels()), offHome };
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, version]);

  // Tela cheia na área de conteúdo do admin (que também contém o toast), como em Recompensas.
  useEffect(() => {
    const sync = () => setIsFullscreen(!!fsElRef.current && document.fullscreenElement === fsElRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      if (fsElRef.current && document.fullscreenElement === fsElRef.current) document.exitFullscreen?.().catch(() => {});
    };
  }, []);

  // Menu do "+": foco no primeiro item, Esc devolve o foco ao botão, clique fora fecha.
  useEffect(() => {
    if (!addOpen) return undefined;
    addRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) setAddOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAddOpen(false);
        addBtnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [addOpen]);

  useEffect(() => {
    if (editing || customizing) {
      window.scrollTo({ top: 0 });
      if (pageRef.current) pageRef.current.scrollTop = 0;
      headingRef.current?.focus({ preventScroll: true });
      return;
    }
    const key = returnFocusRef.current;
    if (!key) return;
    returnFocusRef.current = null;
    const el = pageRef.current?.querySelector<HTMLElement>(`[data-lj-focus="${CSS.escape(key)}"]`) ?? addBtnRef.current;
    el?.focus();
  }, [editing, customizing]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    const target = pageRef.current?.parentElement ?? pageRef.current;
    if (!target?.requestFullscreen) return;
    fsElRef.current = target;
    target.requestFullscreen().catch(() => toast.push('Não foi possível abrir em tela cheia.', 'error'));
  };

  const fsProps = { canFullscreen, isFullscreen, onToggleFullscreen: toggleFullscreen };
  const header = <LojaHeader heading="Loja de recompensas" headingRef={headingRef} {...fsProps} />;
  if (error || !api) return (<div className="adm-lj-page" ref={pageRef}>{header}<ModuleError message={error ?? ''} /></div>);
  if (!data) return (<div className="adm-lj-page" ref={pageRef}>{header}<ModuleError message="Não foi possível carregar o catálogo. Recarregue a página." /></div>);

  const { rewards, carousels, offHome } = data;
  const unassigned = rewards.filter((r) => !carousels.some((c) => c.id === r.carouselId));
  const editingReward = editing?.id ? rewards.find((r) => r.id === editing.id) : undefined;
  /** Edição aberta e válida (uma recompensa excluída fecha a edição). */
  const editorOpen = !!editing && (!editing.id || !!editingReward);
  const editingCarousel = dialog?.kind === 'carousel' && dialog.id ? carousels.find((c) => c.id === dialog.id) : undefined;

  // Busca (por nome, sem acento) e ordenação valem nas duas visões.
  const q = norm(query.trim());
  const matches = rewards.filter((r) => !q || norm(r.name).includes(q));
  // "Ordem da loja": cada carrossel (na ordem atual) com a sua ordem de recompensas; depois as sem carrossel.
  const visible = sort === 'store'
    ? [
      ...carousels.flatMap((car) => orderByIds(matches.filter((r) => r.carouselId === car.id), car.rewardOrder)),
      ...matches.filter((r) => unassigned.includes(r)),
    ]
    : matches.sort(SORTERS[sort]);
  const searching = q.length > 0;
  const noMatches = searching && visible.length === 0;
  const openEditor = (target: { id?: string; carouselId?: string }, focusKey: string) => {
    returnFocusRef.current = focusKey;
    setEditing(target);
  };
  const closeEditor = () => setEditing(null);
  const openCustomize = () => {
    returnFocusRef.current = 'customize';
    customizeDirtyRef.current = false;
    setCustomizing(true);
  };
  const closeCustomize = () => {
    customizeDirtyRef.current = false;
    setCustomizing(false);
  };
  /** Voltar/Cancelar do editor da loja: com alterações não salvas, confirma antes. */
  const requestCloseCustomize = () => {
    if (customizeDirtyRef.current) setDialog({ kind: 'confirm-discard' });
    else closeCustomize();
  };
  const openReward = (x: LojaReward) => openEditor({ id: x.id }, `card-${x.id}`);

  const clearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  const pickAdd = (kind: 'reward' | 'carousel') => {
    setAddOpen(false);
    if (kind === 'reward') openEditor({}, 'add');
    else setDialog({ kind: 'carousel' });
  };

  /** Setas, Home/End e Tab dentro do menu do "+". */
  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll('[role="menuitem"]') as ArrayLike<HTMLButtonElement>);
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      items[e.key === 'Home' ? 0 : items.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      setAddOpen(false);
    }
  };

  const move = (id: string, dir: 'up' | 'down') => {
    const res = api.moveCarousel?.(id, dir) ?? NOT_AVAILABLE;
    if (!res.success) toast.push(res.message, 'error');
  };

  const doDeleteReward = (r: LojaReward) => {
    const res = api.deleteReward?.(r.id) ?? NOT_AVAILABLE;
    setDialog(null);
    if (res.success) closeEditor();
    toast.push(res.success ? 'Recompensa excluída com sucesso!' : res.message, res.success ? 'success' : 'error');
  };

  const doDeleteCarousel = (c: LojaCarousel) => {
    // Como na origem: as recompensas do carrossel ficam sem carrossel (não são excluídas).
    let res: LojaResult = api.deleteCarousel?.(c.id) ?? NOT_AVAILABLE;
    if (!res.success && api.updateReward) {
      const moved = rewards.filter((r) => r.carouselId === c.id).map((r) => api.updateReward!(r.id, { carouselId: '' }).success);
      if (moved.length && moved.every(Boolean)) res = api.deleteCarousel?.(c.id) ?? NOT_AVAILABLE;
    }
    setDialog(null);
    toast.push(res.success ? 'Carrossel excluído!' : res.message, res.success ? 'success' : 'error');
  };

  const visibleUnassigned = visible.filter((r) => unassigned.includes(r));

  return (
    <div className="adm-lj-page" ref={pageRef}>
      {customizing ? (
        <>
          <LojaHeader
            heading="Personalizar loja"
            headingRef={headingRef}
            editingLabel="Personalizar loja"
            onBack={requestCloseCustomize}
            {...fsProps}
          />
          <LojaPersonalizar
            onClose={closeCustomize}
            onCancel={requestCloseCustomize}
            onDirtyChange={(d) => { customizeDirtyRef.current = d; }}
          />
        </>
      ) : editorOpen ? (
        <>
          <LojaHeader
            heading={editingReward ? `Editar recompensa: ${editingReward.name}` : 'Nova recompensa'}
            headingRef={headingRef}
            editingLabel={editingReward ? editingReward.name : 'Nova recompensa'}
            onBack={closeEditor}
            {...fsProps}
          />
          <RewardEditor
            key={editing?.id ?? 'new'}
            reward={editingReward}
            defaultCarouselId={editing?.carouselId}
            carousels={carousels}
            onClose={closeEditor}
            onDelete={(r) => setDialog({ kind: 'confirm-reward', reward: r })}
          />
        </>
      ) : (
        <>
          {header}

          {/* ── BARRA DE FERRAMENTAS ── */}
          <div className="adm-lj-toolbar">
            <form className="adm-lj-search" role="search" onSubmit={(e) => { e.preventDefault(); searchRef.current?.focus(); }}>
              <label className="adm-sr-only" htmlFor="adm-lj-q">Pesquisar produto</label>
              <input
                ref={searchRef}
                id="adm-lj-q"
                type="search"
                placeholder="Pesquisar produto…"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="adm-lj-search-btn" aria-label="Pesquisar" title="Pesquisar">
                <Icon d={SEARCH} />
              </button>
            </form>

            <label className="adm-rc-pill-select adm-lj-select is-sort">
              <span className="adm-sr-only">Ordenar por</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <span className="adm-rc-pill-select-arrow" aria-hidden="true"><Icon d={CHEVRON} /></span>
            </label>

            <label className="adm-rc-pill-select adm-lj-select">
              <span className="adm-sr-only">Exibição</span>
              <select value={view} onChange={(e) => setView(e.target.value as ViewKey)}>
                {VIEW_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <span className="adm-rc-pill-select-arrow" aria-hidden="true"><Icon d={CHEVRON} /></span>
            </label>

            <div className="adm-lj-add" ref={addRef}>
              <button
                ref={addBtnRef}
                type="button"
                data-lj-focus="add"
                className="adm-lj-add-btn"
                aria-label="Adicionar"
                title="Adicionar"
                aria-haspopup="menu"
                aria-expanded={addOpen}
                aria-controls="adm-lj-add-menu"
                onClick={() => setAddOpen((o) => !o)}
              >
                <Icon d={(<><path d="M12 6v12" /><path d="M6 12h12" /></>)} />
              </button>
              {addOpen && (
                <div className="adm-lj-add-menu" id="adm-lj-add-menu" role="menu" aria-label="Adicionar" onKeyDown={onMenuKey}>
                  <button type="button" role="menuitem" onClick={() => pickAdd('reward')}>Nova recompensa</button>
                  <button type="button" role="menuitem" onClick={() => pickAdd('carousel')}>Novo carrossel</button>
                </div>
              )}
            </div>

            <button type="button" className="adm-lj-cz-open" data-lj-focus="customize" onClick={openCustomize}>
              Personalizar Loja
            </button>
          </div>

          {/* ── CONTEÚDO ── */}
          <p className="adm-sr-only" role="status" aria-live="polite">
            {searching ? `${visible.length} ${visible.length === 1 ? 'produto encontrado' : 'produtos encontrados'}` : ''}
          </p>

          {carousels.length === 0 && rewards.length === 0 ? (
            <EmptyState title="Nenhum carrossel ou recompensa cadastrado" text="Crie um carrossel e adicione recompensas para exibir a loja ao aluno." />
          ) : noMatches ? (
            <div className="adm-empty adm-lj-empty">
              <strong>Nenhum produto encontrado</strong>
              <span>Nenhuma recompensa tem “{query.trim()}” no nome.</span>
              <button type="button" className="adm-btn is-outline is-sm" onClick={clearSearch}>Limpar busca</button>
            </div>
          ) : view === 'cards' ? (
            rewards.length === 0
              ? <EmptyState title="Nenhuma recompensa cadastrada" text="Use o botão + para criar a primeira recompensa." />
              : <RewardGrid label="Recompensas" items={visible} onEdit={openReward} />
          ) : (
            <>
              {carousels.map((car, i) => {
                // Com "Ordem da loja", visible já traz cada carrossel na ordem dele.
                const items = visible.filter((r) => r.carouselId === car.id);
                if (searching && items.length === 0) return null;
                return (
                  <section key={car.id} className="adm-sec adm-lj-group" aria-labelledby={`car-${car.id}`}>
                    <SectionTitle
                      id={`car-${car.id}`}
                      title={car.title}
                      hint={offHome.has(car.id) ? (
                        <>
                          {car.description}
                          {car.description ? ' ' : ''}
                          <span className="adm-lj-cz-off">Fora da página inicial</span>
                        </>
                      ) : car.description}
                      actions={(
                        <>
                          <button type="button" className="adm-btn is-ghost is-sm" data-lj-focus={`car-add-${car.id}`} onClick={() => openEditor({ carouselId: car.id }, `car-add-${car.id}`)}>+ Recompensa</button>
                          <button type="button" className="adm-icon-btn" onClick={() => setDialog({ kind: 'carousel', id: car.id })} aria-label={`Editar carrossel ${car.title}`} title="Editar carrossel"><Icon d={EDIT} /></button>
                          <button type="button" className="adm-icon-btn" onClick={() => move(car.id, 'up')} disabled={i === 0} aria-label={`Mover ${car.title} para cima`} title="Mover para cima"><Icon d={<path d="m18 15-6-6-6 6" />} /></button>
                          <button type="button" className="adm-icon-btn" onClick={() => move(car.id, 'down')} disabled={i === carousels.length - 1} aria-label={`Mover ${car.title} para baixo`} title="Mover para baixo"><Icon d={CHEVRON} /></button>
                        </>
                      )}
                    />
                    {items.length === 0
                      ? <p className="adm-muted-italic">Nenhuma recompensa neste carrossel.</p>
                      : <RewardGrid label={car.title} items={items} onEdit={openReward} />}
                  </section>
                );
              })}

              {visibleUnassigned.length > 0 && (
                <section className="adm-sec adm-lj-group" aria-labelledby="car-none">
                  <SectionTitle id="car-none" title="Sem carrossel" hint="Recompensas que ainda não foram associadas a um carrossel (não aparecem na loja do aluno)." />
                  <RewardGrid label="Recompensas sem carrossel" items={visibleUnassigned} onEdit={openReward} />
                </section>
              )}
            </>
          )}

        </>
      )}

      {dialog?.kind === 'carousel' && (
        <LojaCarouselModal
          key={dialog.id ?? 'new'}
          variant="direct"
          carousel={editingCarousel}
          rewards={rewards}
          carousels={carousels}
          onClose={() => setDialog(null)}
          onDelete={(c) => setDialog({ kind: 'confirm-carousel', carousel: c })}
        />
      )}
      {dialog?.kind === 'confirm-discard' && (
        <ConfirmDialog
          title="Descartar alterações?"
          message="As alterações na personalização da loja ainda não foram salvas e serão perdidas."
          confirmLabel="Descartar"
          danger
          onCancel={() => setDialog(null)}
          onConfirm={() => { setDialog(null); closeCustomize(); }}
        />
      )}
      {dialog?.kind === 'confirm-reward' && (
        <ConfirmDialog
          title="Excluir recompensa"
          message={`Tem certeza que deseja excluir "${dialog.reward.name}"? Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          danger
          onCancel={() => setDialog(null)}
          onConfirm={() => doDeleteReward(dialog.reward)}
        />
      )}
      {dialog?.kind === 'confirm-carousel' && (
        <ConfirmDialog
          title="Excluir carrossel"
          message={`Tem certeza que deseja excluir "${dialog.carousel.title}"? As recompensas dele ficam sem carrossel. Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          danger
          onCancel={() => setDialog({ kind: 'carousel', id: dialog.carousel.id })}
          onConfirm={() => doDeleteCarousel(dialog.carousel)}
        />
      )}
    </div>
  );
};

export default LojaCatalogo;
