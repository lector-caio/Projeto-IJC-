import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Columns3Cog, Copy, File as FileIcon, FileSpreadsheet, FileText, Maximize2, Minimize2, Printer } from 'lucide-react';
import { useAdminToast } from './adminUi';
import {
  ReportEmpty,
  ReportFooter,
  SortTh,
  byText,
  norm,
  pageItems,
  useReportController,
  useReportChrome,
  type ReportColumn,
} from './relatorioUi';
import type { ConteudoBase, ConteudoCategoria, StatusTreinamento } from './conteudoData';

/**
 * Peças das listagens de Trilhas e Treinamentos do admin — réplica de /trails e /courses do Lector Live (UI 2026):
 * breadcrumb + tela cheia, title-bar fixa (busca, ordenação, modo de exibição, extras e "+"), grade de cards
 * nos modos Cartões / Somente Capa / Miniaturas, paginação de 40 por página e o modo Lista (tabela no padrão
 * dos Relatórios, com as exportações de relatorioUi). Estilos: `.adm-ct-*` em admin.css.
 * "+", lápis e clique no card ainda não têm tela: mostram o aviso "Em breve".
 */

// ── Tipos e constantes ───────────────────────────────────────────────
export type ViewMode = 'THUMBNAILS' | 'COVER_ONLY' | 'SMALL_THUMBS' | 'LIST';
export type SortMode = 'az' | 'za' | 'antigas' | 'recentes';

export interface CtOption<V extends string = string> {
  value: V;
  label: string;
}

const SORT_OPTIONS: CtOption<SortMode>[] = [
  { value: 'az', label: 'Nome A-Z' },
  { value: 'za', label: 'Nome Z-A' },
  { value: 'antigas', label: 'Mais antigas' },
  { value: 'recentes', label: 'Mais recentes' },
];

const VIEW_OPTIONS: CtOption<ViewMode>[] = [
  { value: 'THUMBNAILS', label: 'Cartões' },
  { value: 'COVER_ONLY', label: 'Somente Capa' },
  { value: 'SMALL_THUMBS', label: 'Miniaturas' },
  { value: 'LIST', label: 'Lista' },
];

/** Classe da grade por modo (Cartões, Somente Capa, Miniaturas). */
const MODE_CLASS: Record<Exclude<ViewMode, 'LIST'>, string> = {
  THUMBNAILS: 'is-cards',
  COVER_ONLY: 'is-cover',
  SMALL_THUMBS: 'is-mini',
};

const SORTERS: Record<SortMode, (a: ConteudoBase, b: ConteudoBase) => number> = {
  az: (a, b) => byText(a.titulo, b.titulo),
  za: (a, b) => byText(b.titulo, a.titulo),
  antigas: (a, b) => a.criadoEm.localeCompare(b.criadoEm) || byText(a.titulo, b.titulo),
  recentes: (a, b) => b.criadoEm.localeCompare(a.criadoEm) || byText(a.titulo, b.titulo),
};

/** Cards por página nos modos de grade (como na referência). */
const GRID_PAGE_SIZE = 40;

/** Período de um filtro de data (aaaa-mm-dd; vazio = sem limite). */
export interface Periodo {
  de: string;
  ate: string;
}
export const PERIODO_VAZIO: Periodo = { de: '', ate: '' };
/** Data aaaa-mm-dd dentro do período (limites inclusivos). */
export const noPeriodo = (data: string | undefined, p: Periodo) =>
  !p.de && !p.ate ? true : !!data && (!p.de || data >= p.de) && (!p.ate || data <= p.ate);

const dataCurta = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1].slice(2)}` : '';
};

/** Fecha um popup ao clicar/tocar fora do elemento. */
function useOutsideClose(open: boolean, wrapRef: React.RefObject<HTMLElement | null>, close: () => void) {
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const onDown = (e: Event) => {
      if (!wrapRef.current?.contains(e.target as Node)) closeRef.current();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open, wrapRef]);
}

// ── Select (lector-select) ───────────────────────────────────────────
/** Caixa em pílula com seta à direita e lista flutuante (listbox): setas, Home/End, Enter/Espaço, Esc e clique fora. */
export function CtSelect<V extends string>({
  label,
  value,
  options,
  onChange,
  placeholder,
  className,
}: {
  /** Nome acessível (ex.: "Ordenação"). */
  label: string;
  value: V;
  options: CtOption<V>[];
  onChange: (v: V) => void;
  /** Texto quando o valor não está na lista (ou é a opção vazia). */
  placeholder?: string;
  className?: string;
}) {
  const uid = useId();
  const listId = `${uid}-list`;
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selIdx = options.findIndex((o) => o.value === value);
  const current = selIdx >= 0 ? options[selIdx] : undefined;
  const showPlaceholder = !!placeholder && (!current || current.value === '');
  const shown = showPlaceholder ? placeholder : current?.label ?? '';

  useOutsideClose(open, wrapRef, () => setOpen(false));

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIdx]);

  const openList = () => {
    setActiveIdx(selIdx >= 0 ? selIdx : 0);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    btnRef.current?.focus();
  };
  const choose = (i: number) => {
    onChange(options[i].value);
    close();
  };

  const onBtnKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openList();
    }
  };
  const onListKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIdx((i) => Math.min(last, i + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
        break;
      case 'Home':
        e.preventDefault();
        setActiveIdx(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIdx(last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(activeIdx);
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        close();
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div className={`adm-ct-select${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`} ref={wrapRef}>
      <button
        type="button"
        ref={btnRef}
        className={`adm-ct-select-btn${showPlaceholder ? ' is-placeholder' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${shown}`}
        title={shown}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onBtnKey}
      >
        <span className="adm-ct-select-val">{shown}</span>
        <i className="icon-pointer-down" aria-hidden="true" />
      </button>
      {open && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${uid}-opt-${activeIdx}`}
          className="adm-ct-choices"
          onKeyDown={onListKey}
        >
          {options.map((o, i) => (
            <li
              key={o.value || '_'}
              id={`${uid}-opt-${i}`}
              data-idx={i}
              role="option"
              aria-selected={o.value === value}
              className={`adm-ct-choice${i === activeIdx ? ' is-active' : ''}`}
              onMouseEnter={() => setActiveIdx(i)}
              onClick={() => choose(i)}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Select com caixas de seleção ("Outros filtros", "Configurar colunas") ──
/** Popup com checkboxes nativos: setas movem entre as opções, Esc fecha e devolve o foco ao botão. */
function CheckPopup({
  id,
  label,
  options,
  values,
  onToggle,
  isDisabled,
  onClose,
}: {
  id: string;
  label: string;
  options: CtOption[];
  values: string[];
  onToggle: (v: string) => void;
  isDisabled?: (v: string) => boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLInputElement>('input:not([disabled])')?.focus();
  }, []);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const inputs: HTMLInputElement[] = ref.current ? Array.from(ref.current.querySelectorAll<HTMLInputElement>('input:not([disabled])')) : [];
    const i = inputs.indexOf(document.activeElement as HTMLInputElement);
    const next = e.key === 'ArrowDown' ? Math.min(inputs.length - 1, i + 1) : Math.max(0, i - 1);
    inputs[next]?.focus();
  };
  return (
    <div id={id} ref={ref} role="group" aria-label={label} className="adm-ct-choices is-check" onKeyDown={onKey}>
      {options.map((o) => (
        <label key={o.value} className="adm-ct-choice">
          <input type="checkbox" checked={values.includes(o.value)} disabled={isDisabled?.(o.value)} onChange={() => onToggle(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

/** Select em pílula ("Outros filtros") cujo popup tem caixas de seleção (várias opções ao mesmo tempo). */
export const CtCheckSelect: React.FC<{
  label: string;
  options: CtOption[];
  values: string[];
  onChange: (values: string[]) => void;
}> = ({ label, options, values, onChange }) => {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  useOutsideClose(open, wrapRef, () => setOpen(false));
  const selected = options.filter((o) => values.includes(o.value)).map((o) => o.label);
  const shown = selected.length ? selected.join(', ') : label;
  const toggle = (v: string) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);
  return (
    <div
      className={`adm-ct-select${open ? ' is-open' : ''}`}
      ref={wrapRef}
      onBlur={(e) => {
        // Saiu do componente com o teclado (Tab): fecha. Clique fora é tratado no mousedown.
        if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={btnRef}
        className={`adm-ct-select-btn${selected.length ? '' : ' is-placeholder'}`}
        aria-expanded={open}
        aria-controls={open ? `${uid}-pop` : undefined}
        aria-label={selected.length ? `${label}: ${shown}` : label}
        title={shown}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="adm-ct-select-val">{shown}</span>
        <i className="icon-pointer-down" aria-hidden="true" />
      </button>
      {open && (
        <CheckPopup
          id={`${uid}-pop`}
          label={label}
          options={options}
          values={values}
          onToggle={toggle}
          onClose={() => {
            setOpen(false);
            btnRef.current?.focus();
          }}
        />
      )}
    </div>
  );
};

// ── Busca (form.multiselect: campo + lupa) ───────────────────────────
export const CtSearch: React.FC<{ placeholder: string; value: string; onChange: (v: string) => void; className?: string }> = ({
  placeholder,
  value,
  onChange,
  className,
}) => (
  <form
    className={`adm-ct-search${className ? ` ${className}` : ''}`}
    role="search"
    aria-label={placeholder}
    onSubmit={(e) => e.preventDefault()}
  >
    <input type="text" value={value} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onChange(e.target.value)} />
    <button type="submit" className="adm-ct-search-btn" aria-label="Pesquisar" title="Pesquisar">
      <i className="icon-spyglass" aria-hidden="true" />
    </button>
  </form>
);

// ── Período (date-range) ─────────────────────────────────────────────
/** Largura aproximada do popup (2 colunas de 160px + espaços), usada para decidir o alinhamento. */
const DATE_POP_WIDTH = 370;

/** Caixa "Filtrar data" com calendário; abre um popup com início/fim, "Aplicar" e "Limpar". */
export const CtDateRange: React.FC<{ label: string; value: Periodo; onChange: (p: Periodo) => void }> = ({ label, value, onChange }) => {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Periodo>(value);
  const [erro, setErro] = useState('');
  /** Sem espaço à direita (ex.: última coluna da Busca avançada): o popup abre alinhado pela direita. */
  const [alignRight, setAlignRight] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  useOutsideClose(open, wrapRef, () => setOpen(false));
  useEffect(() => {
    if (open) popRef.current?.querySelector<HTMLInputElement>('input')?.focus();
  }, [open]);

  const ativo = !!(value.de || value.ate);
  const shown = ativo ? `${dataCurta(value.de) || '…'} - ${dataCurta(value.ate) || '…'}` : label;
  const fechar = () => {
    setOpen(false);
    btnRef.current?.focus();
  };
  const aplicar = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.de && draft.ate && draft.de > draft.ate) {
      setErro('A data inicial deve ser anterior à final.');
      return;
    }
    onChange({ ...draft });
    fechar();
  };
  const limpar = () => {
    onChange(PERIODO_VAZIO);
    fechar();
  };

  return (
    <div className="adm-ct-date" ref={wrapRef}>
      <button
        type="button"
        ref={btnRef}
        className={`adm-ct-date-btn${ativo ? '' : ' is-placeholder'}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${uid}-pop` : undefined}
        aria-label={ativo ? `${label}: ${shown}` : label}
        title={shown}
        onClick={() => {
          if (open) {
            setOpen(false);
            return;
          }
          setDraft(value);
          setErro('');
          const r = btnRef.current?.getBoundingClientRect();
          setAlignRight(!!r && r.left + DATE_POP_WIDTH > document.documentElement.clientWidth - 12 && r.right - DATE_POP_WIDTH >= 12);
          setOpen(true);
        }}
      >
        <span className="adm-ct-select-val">{shown}</span>
        <i className="icon-calendar" aria-hidden="true" />
      </button>
      {open && (
        <div
          id={`${uid}-pop`}
          ref={popRef}
          role="dialog"
          aria-label={label}
          className={`adm-ct-date-pop${alignRight ? ' is-right' : ''}`}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              fechar();
            }
          }}
        >
          <form onSubmit={aplicar} noValidate>
            <label htmlFor={`${uid}-de`}>De</label>
            <input id={`${uid}-de`} type="date" value={draft.de} max={draft.ate || undefined} onChange={(e) => setDraft((d) => ({ ...d, de: e.target.value }))} />
            <label htmlFor={`${uid}-ate`}>Até</label>
            <input id={`${uid}-ate`} type="date" value={draft.ate} min={draft.de || undefined} onChange={(e) => setDraft((d) => ({ ...d, ate: e.target.value }))} />
            {erro && <p className="adm-ct-date-err" role="alert">{erro}</p>}
            <div className="adm-ct-date-actions">
              <button type="submit" className="adm-ct-btn-main">Aplicar</button>
              <button type="button" className="adm-ct-btn-outline" onClick={limpar}>Limpar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

// ── Breadcrumb + tela cheia ──────────────────────────────────────────
const CtCrumbBar: React.FC<{
  secao: string;
  titulo: string;
  categoria?: string;
  chrome: ReturnType<typeof useReportChrome>;
}> = ({ secao, titulo, categoria, chrome }) => (
  <div className="adm-rc-crumbbar adm-ct-crumbbar">
    <nav className="adm-rc-breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li>{titulo}</li>
        {categoria ? (
          <>
            <li><a href={`#${secao}`}>Todos</a></li>
            <li aria-current="page">{categoria}</li>
          </>
        ) : (
          <li aria-current="page">Todos</li>
        )}
      </ol>
    </nav>
    {chrome.canFullscreen && (
      <button
        type="button"
        className="adm-rc-fs-btn"
        onClick={chrome.toggleFullscreen}
        aria-label={chrome.isFullscreen ? 'Sair da tela cheia' : 'Expandir'}
        title={chrome.isFullscreen ? 'Sair da tela cheia' : 'Expandir'}
      >
        {chrome.isFullscreen ? <Minimize2 size={20} strokeWidth={1.75} aria-hidden="true" /> : <Maximize2 size={20} strokeWidth={1.75} aria-hidden="true" />}
      </button>
    )}
  </div>
);

// ── Card ─────────────────────────────────────────────────────────────
const STATUS_LABEL: Record<StatusTreinamento, string> = { APPROVED: 'Aprovado', DISAPPROVED: 'Reprovado' };

const CtCard: React.FC<{
  item: ConteudoBase;
  icone: string;
  termo: string;
  editLabel: string;
  progresso?: number;
  status?: StatusTreinamento;
  onOpen: () => void;
  onEdit: () => void;
}> = ({ item, icone, termo, editLabel, progresso, status, onOpen, onEdit }) => {
  const descId = useId();
  const [imgErro, setImgErro] = useState(false);
  const comImagem = !!item.imagem && !imgErro;
  const pct = progresso == null ? null : Math.max(0, Math.min(100, Math.round(progresso)));
  return (
    <li className="adm-ct-card">
      <div className="adm-ct-thumb">
        {comImagem ? (
          <>
            <img className="adm-ct-bg-thumb" src={item.imagem} alt="" aria-hidden="true" loading="lazy" decoding="async" />
            <img src={item.imagem} alt="" loading="lazy" decoding="async" onError={() => setImgErro(true)} />
          </>
        ) : (
          <i className={`adm-ct-ph ${icone}`} aria-hidden="true" />
        )}
      </div>
      <button
        type="button"
        className="adm-ct-card-hit"
        title={item.titulo}
        aria-label={`Abrir ${termo}: ${item.titulo}${status ? ` (${STATUS_LABEL[status]})` : ''}${pct != null ? `, ${pct}% concluído` : ''}`}
        aria-describedby={descId}
        onClick={onOpen}
      />
      <div className="adm-ct-card-items">
        <div className="adm-ct-card-top">
          <div className="adm-ct-flex1">
            {pct != null && (
              <div className="adm-ct-percent" aria-hidden="true">
                <div className="adm-ct-prog">
                  <div className="adm-ct-progress">
                    <div className="adm-ct-progress-bar" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="adm-ct-percent-txt">{pct}%</div>
              </div>
            )}
          </div>
          <div className="adm-ct-flex">
            <button type="button" className="adm-ct-ctl" title={editLabel} aria-label={`${editLabel}: ${item.titulo}`} onClick={onEdit}>
              <i className="icon-edit" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div aria-hidden="true">
          <div className="adm-ct-card-title">{item.titulo}</div>
          <div className="adm-ct-card-desc" id={descId}>{item.descricao}</div>
          <div className="adm-ct-card-price">&nbsp;</div>
        </div>
      </div>
      {status && (
        <div className="adm-ct-card-overlay" aria-hidden="true">
          <div className="adm-ct-ribbon">
            <span className={status === 'APPROVED' ? 'is-approved' : 'is-disapproved'}>{STATUS_LABEL[status]}</span>
          </div>
        </div>
      )}
    </li>
  );
};

// ── Paginação da grade (paging-row) ──────────────────────────────────
const CtPaging: React.FC<{ page: number; pages: number; onChange: (p: number) => void }> = ({ page, pages, onChange }) => (
  <nav className="adm-ct-paging" aria-label="Paginação">
    <ul>
      {pageItems(page, pages).map((p, i) =>
        p === 'gap' ? (
          <li key={`gap-${i}`} aria-hidden="true"><span>…</span></li>
        ) : (
          <li key={p}>
            <button
              type="button"
              className={p === page ? 'is-active' : undefined}
              aria-current={p === page ? 'page' : undefined}
              aria-label={`Página ${p}`}
              onClick={() => p !== page && onChange(p)}
            >
              {p}
            </button>
          </li>
        ),
      )}
    </ul>
  </nav>
);

// ── Modo Lista: configurar colunas ───────────────────────────────────
const CtColumnsMenu: React.FC<{ columns: CtOption[]; hidden: string[]; onChange: (hidden: string[]) => void }> = ({ columns, hidden, onChange }) => {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  useOutsideClose(open, wrapRef, () => setOpen(false));
  const visible = columns.map((c) => c.value).filter((f) => !hidden.includes(f));
  return (
    <div
      className="adm-ct-pop-wrap"
      ref={wrapRef}
      onBlur={(e) => {
        if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={btnRef}
        className="adm-rc-round-btn"
        aria-label="Configurar colunas"
        title="Configurar colunas"
        aria-expanded={open}
        aria-controls={open ? `${uid}-pop` : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <Columns3Cog size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open && (
        <CheckPopup
          id={`${uid}-pop`}
          label="Colunas visíveis"
          options={columns}
          values={visible}
          // Pelo menos uma coluna de dados continua visível.
          isDisabled={(f) => visible.length === 1 && visible[0] === f}
          onToggle={(f) => onChange(hidden.includes(f) ? hidden.filter((x) => x !== f) : [...hidden, f])}
          onClose={() => {
            setOpen(false);
            btnRef.current?.focus();
          }}
        />
      )}
    </div>
  );
};

// ── Página de listagem ───────────────────────────────────────────────
export interface CtColumn<T> extends ReportColumn<T, string> {
  /** Conteúdo da célula na tela (padrão: o valor exportado). */
  render?: (r: T) => React.ReactNode;
  /** Azul e negrito (nome e categoria, como na referência). */
  strong?: boolean;
  /** Pode quebrar linha (nome). */
  wrap?: boolean;
}

const NO_FILTERS = {};
const matchAll = () => true;

export interface ConteudoListagemProps<T extends ConteudoBase> {
  /** Id da seção no hash ("trilhas" | "treinamentos"). */
  secao: string;
  /** Título no breadcrumb ("Trilhas"). */
  titulo: string;
  /** Ícone lector-icons do placeholder dos cards. */
  icone: string;
  /** "trilha" / "treinamento" (avisos e rótulos acessíveis). */
  termo: string;
  /** "trilhas" / "treinamentos". */
  termoPlural: string;
  placeholderBusca: string;
  /** Mensagens dos estados vazios. */
  vazio: { categoria: string; busca: string; verTodos: string };
  itens: T[];
  categorias: ConteudoCategoria[];
  /** Categoria do hash (#secao/<id>); vazia = todas. */
  categoriaId?: string;
  defaultSort: SortMode;
  /** Colunas de dados do modo Lista (constante do módulo). */
  colunas: CtColumn<T>[];
  /** Prefixo dos arquivos exportados. */
  fileBase: string;
  /** Title do lápis ("Alterar" / "Editar treinamento"). */
  editLabel: string;
  /** Rótulo do "+" ("Nova trilha"). */
  novoLabel: string;
  /** Filtro extra (Busca avançada); passe uma referência estável. */
  extraMatch?: (item: T) => boolean;
  /** Há filtro extra ativo (vazio com "Limpar filtros"). */
  extraAtivo?: boolean;
  onLimparExtra?: () => void;
  /** Controles extras na title-bar, antes do "+" (ex.: "Busca avançada"). */
  titleBarExtra?: React.ReactNode;
  /** Painel logo abaixo da title-bar (ex.: filtros da Busca avançada). */
  painel?: React.ReactNode;
  /** Progresso e faixa de status do card (treinamentos). */
  cardInfo?: (item: T) => { progresso?: number; status?: StatusTreinamento };
  /** Abre o item (clique no card). Sem isto, mostra "Em breve". */
  onAbrir?: (item: T) => void;
}

export function ConteudoListagem<T extends ConteudoBase>(p: ConteudoListagemProps<T>) {
  const toast = useAdminToast();
  const [busca, setBusca] = useState('');
  const [sort, setSort] = useState<SortMode>(p.defaultSort);
  const [mode, setMode] = useState<ViewMode>('THUMBNAILS');
  const [hiddenCols, setHiddenCols] = useState<string[]>([]);
  const crumbRef = useRef<HTMLDivElement>(null);

  const { itens, categorias, categoriaId, extraMatch, colunas } = p;
  const categoria = categoriaId ? categorias.find((c) => c.id === categoriaId) : undefined;
  const categoriaInvalida = !!categoriaId && !categoria;

  const filtrados = useMemo(() => {
    if (categoriaInvalida) return [];
    const q = norm(busca.trim());
    return itens.filter(
      (i) => (!categoriaId || i.categoriaId === categoriaId) && (!q || norm(i.titulo).includes(q)) && (!extraMatch || extraMatch(i)),
    );
  }, [itens, categoriaId, categoriaInvalida, busca, extraMatch]);

  // ── Grade: ordenação do select e 40 por página (volta à 1ª página quando a lista muda) ──
  const ordenados = useMemo(() => [...filtrados].sort(SORTERS[sort]), [filtrados, sort]);
  const [pg, setPg] = useState<{ src: T[]; page: number }>({ src: ordenados, page: 1 });
  const pages = Math.max(1, Math.ceil(ordenados.length / GRID_PAGE_SIZE));
  const page = pg.src === ordenados ? Math.min(pg.page, pages) : 1;
  const pageCards = ordenados.slice((page - 1) * GRID_PAGE_SIZE, page * GRID_PAGE_SIZE);
  const goPage = (n: number) => {
    setPg({ src: ordenados, page: n });
    crumbRef.current?.scrollIntoView({ block: 'start' });
  };

  // ── Lista: tabela no padrão dos Relatórios (ordenação por coluna, paginação, copiar/CSV/XLS/PDF/imprimir) ──
  const colunasVisiveis = useMemo(() => colunas.filter((c) => !hiddenCols.includes(c.field)), [colunas, hiddenCols]);
  const rc = useReportController<T, object, string>({
    rows: filtrados,
    emptyFilters: NO_FILTERS,
    matches: matchAll,
    columns: colunasVisiveis,
    defaultSort: { field: colunas[0].field, asc: true },
    describe: () => 'Listagem',
    fileBase: p.fileBase,
  });
  const { setPage: setListPage } = rc;
  useEffect(() => {
    setListPage(1);
  }, [setListPage, categoriaId, busca, extraMatch]);
  const { chrome } = rc;

  const emBreve = (acao: string) => toast.push(`Em breve: ${acao}.`, 'info');
  const total = filtrados.length;
  const filtrando = !!busca.trim() || !!p.extraAtivo;
  const limpar = () => {
    setBusca('');
    p.onLimparExtra?.();
  };

  const vazio = categoriaInvalida ? (
    <div className="adm-empty adm-ct-empty">
      <strong>Categoria não encontrada.</strong>
      <span>O endereço aponta para uma categoria que não existe mais.</span>
      <a className="adm-rc-btn-outline" href={`#${p.secao}`}>{p.vazio.verTodos}</a>
    </div>
  ) : filtrando ? (
    <div className="adm-empty adm-ct-empty">
      <strong>{p.vazio.busca}</strong>
      <span>Revise a busca ou limpe os filtros para ver a lista completa.</span>
      <button type="button" className="adm-rc-btn-outline" onClick={limpar}>Limpar filtros</button>
    </div>
  ) : (
    <div className="adm-empty adm-ct-empty">
      <strong>{p.vazio.categoria}</strong>
      <span>Use o botão “+” para cadastrar.</span>
    </div>
  );

  const exportActions = [
    { key: 'copiar', Icon: Copy, label: 'Copiar', onClick: rc.copyRows },
    { key: 'csv', Icon: FileSpreadsheet, label: 'Exportar CSV', onClick: rc.exportCsv },
    { key: 'xls', Icon: FileIcon, label: 'Exportar XLS', onClick: rc.exportXls },
    { key: 'pdf', Icon: FileText, label: 'Exportar PDF (escolha “Salvar como PDF” na impressão)', onClick: rc.printReport },
    { key: 'imprimir', Icon: Printer, label: 'Imprimir', onClick: rc.printReport },
  ];

  return (
    <div className="adm-ct-page adm-rc-page" ref={chrome.pageRef}>
      <div ref={crumbRef} className="adm-ct-crumb-anchor">
        <CtCrumbBar secao={p.secao} titulo={p.titulo} categoria={categoria?.nome} chrome={chrome} />
      </div>

      <div className="adm-ct-titlebar">
        <CtSearch placeholder={p.placeholderBusca} value={busca} onChange={setBusca} />
        {mode !== 'LIST' && <CtSelect label="Ordenação" value={sort} options={SORT_OPTIONS} onChange={setSort} />}
        <CtSelect label="Exibição" value={mode} options={VIEW_OPTIONS} onChange={setMode} />
        {p.titleBarExtra}
        <button type="button" className="adm-ct-add" aria-label={p.novoLabel} title={p.novoLabel} onClick={() => emBreve(`criar ${p.termo}`)}>
          <i className="icon-add" aria-hidden="true" />
        </button>
      </div>

      {p.painel}

      <p className="adm-sr-only" aria-live="polite">
        {categoriaInvalida ? 'Categoria não encontrada.' : `${total} ${total === 1 ? p.termo : p.termoPlural}`}
      </p>

      {mode === 'LIST' && !categoriaInvalida ? (
        <>
          <div className="adm-rc-toolbar adm-ct-exports">
            <div className="adm-rc-toolbar-row is-icons">
              <CtColumnsMenu columns={colunas.map((c) => ({ value: c.field, label: c.label }))} hidden={hiddenCols} onChange={setHiddenCols} />
              {exportActions.map(({ key, Icon, label, onClick }) => (
                <button key={key} type="button" className="adm-rc-round-btn" onClick={onClick} disabled={rc.total === 0} aria-label={label} title={label}>
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="adm-rc-card adm-rc-table-card">
            {rc.total === 0 ? (
              filtrando ? (
                <ReportEmpty title={p.vazio.busca} text="Revise a busca ou limpe os filtros para ver a lista completa." onClear={limpar} />
              ) : (
                <ReportEmpty title={p.vazio.categoria} text="Use o botão “+” para cadastrar." />
              )
            ) : (
              <div className="adm-rc-table-container">
                <table className="adm-rc-table adm-ct-table" aria-label={categoria ? `${p.titulo} — ${categoria.nome}` : p.titulo}>
                  <thead>
                    <tr>
                      {colunasVisiveis.map(({ field, label }) => (
                        <SortTh key={field} label={label} active={rc.sortField === field} asc={rc.sortAsc} onSort={() => rc.toggleSort(field)} />
                      ))}
                      <th scope="col">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rc.pageRows.map((r) => (
                      <tr key={r.id}>
                        {colunasVisiveis.map((c) => (
                          <td key={c.field} className={[c.strong && 'is-strong', c.wrap && 'is-wrap'].filter(Boolean).join(' ') || undefined}>
                            {c.render ? c.render(r) : c.cell(r)}
                          </td>
                        ))}
                        <td className="adm-ct-td-act">
                          <button type="button" className="adm-ct-row-edit" title={p.editLabel} aria-label={`${p.editLabel}: ${r.titulo}`} onClick={() => emBreve(`editar ${p.termo}`)}>
                            <i className="icon-edit" aria-hidden="true" />
                          </button>
                        </td>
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
              perPageId={`adm-ct-${p.secao}-perpage`}
            />
          </div>
        </>
      ) : total === 0 ? (
        vazio
      ) : (
        <>
          <ul className={`adm-ct-contents ${MODE_CLASS[mode === 'LIST' ? 'THUMBNAILS' : mode]}`} aria-label={categoria ? `${p.titulo} — ${categoria.nome}` : p.titulo}>
            {pageCards.map((item) => {
              const info = p.cardInfo?.(item);
              return (
                <CtCard
                  key={item.id}
                  item={item}
                  icone={p.icone}
                  termo={p.termo}
                  editLabel={p.editLabel}
                  progresso={info?.progresso}
                  status={info?.status}
                  onOpen={() => (p.onAbrir ? p.onAbrir(item) : emBreve(`abrir ${p.termo}`))}
                  onEdit={() => emBreve(`editar ${p.termo}`)}
                />
              );
            })}
          </ul>
          <CtPaging page={page} pages={pages} onChange={goPage} />
        </>
      )}
    </div>
  );
}
