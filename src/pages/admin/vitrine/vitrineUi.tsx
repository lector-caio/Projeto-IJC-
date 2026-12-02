import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isSafeImageSrc } from '../adminUi';
import { getLojaApi } from '../lojaStore';
import { TIPO_META, type TipoQualquer } from './contrato';

/** Peças pequenas do editor de vitrines: sanitização, texto editável inline, switch, popover/menu, cor, chips. */

// ── Sanitização do Rich Text ─────────────────────────────────────────
const TAGS_OK = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'S', 'STRIKE', 'U', 'UL', 'OL', 'LI', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'A', 'SPAN', 'HR', 'DIV']);
const TAGS_FORA = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'SVG', 'MATH', 'TEMPLATE', 'NOSCRIPT', 'FRAME', 'FRAMESET', 'IMG', 'VIDEO', 'AUDIO', 'SOURCE', 'TITLE']);
const ESTILOS_OK = new Set(['color', 'background-color', 'text-align']);
const HREF_OK = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

function limpar(el: Element) {
  Array.from(el.children).forEach((filho) => {
    const tag = filho.tagName.toUpperCase();
    if (TAGS_FORA.has(tag)) {
      filho.remove();
      return;
    }
    limpar(filho);
    if (!TAGS_OK.has(tag)) {
      filho.replaceWith(...Array.from(filho.childNodes));
      return;
    }
    Array.from(filho.attributes).forEach((a) => {
      const nome = a.name.toLowerCase();
      if (nome === 'href' && tag === 'A' && HREF_OK.test(a.value.trim())) return;
      if (nome === 'style') {
        const ok = a.value
          .split(';')
          .map((d) => d.split(':').map((p) => p.trim()))
          .filter(([k, v]) => k && v && ESTILOS_OK.has(k.toLowerCase()) && /^[#\w\s(),.%-]+$/.test(v))
          .map(([k, v]) => `${k}: ${v}`)
          .join('; ');
        if (ok) filho.setAttribute('style', ok);
        else filho.removeAttribute('style');
        return;
      }
      filho.removeAttribute(a.name);
    });
    if (tag === 'A') {
      filho.setAttribute('rel', 'noopener noreferrer');
      filho.setAttribute('target', '_blank');
    }
  });
}

function sanitizarLocal(html: string): string {
  if (typeof DOMParser === 'undefined') return html.replace(/<[^>]*>/g, '');
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const raiz = doc.body.firstElementChild;
  if (!raiz) return '';
  limpar(raiz);
  return raiz.innerHTML;
}

/** Sanitizador do módulo da loja (mesmo do resto do admin) com fallback local por lista de permissões. */
export function sanitizarHtml(html: string): string {
  const api = getLojaApi();
  try {
    if (api?.sanitizeRichText) return String(api.sanitizeRichText(html) ?? '');
  } catch {
    /* cai no fallback */
  }
  return sanitizarLocal(html);
}

// ── Utilitários ──────────────────────────────────────────────────────
/** Alvo de digitação: atalhos do editor não valem dentro de campos. */
export const isCampoDeTexto = (el: EventTarget | null) => {
  const e = el as HTMLElement | null;
  if (!e || !e.closest) return false;
  return !!e.closest('input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]');
};

export function useMedia(query: string): boolean {
  const [ok, setOk] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setOk(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return ok as boolean;
}

const hexRgb = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const luz = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Razão de contraste WCAG entre duas cores hex (1–21); null se inválidas. */
export function contraste(a: string, b: string): number | null {
  const x = hexRgb(a);
  const y = hexRgb(b);
  if (!x || !y) return null;
  const [l1, l2] = [luz(x), luz(y)].sort((p, q) => q - p);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Cor hex normalizada (#RRGGBB) ou null. Aceita #RGB. */
export function normalizarHex(v: string): string | null {
  const t = v.trim().replace(/^#?/, '#');
  if (/^#[0-9a-f]{6}$/i.test(t)) return t.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(t)) return `#${t.slice(1).split('').map((c) => c + c).join('')}`.toUpperCase();
  return null;
}

// ── Ícone do tipo de conteúdo (TIPO_META do contrato) ────────────────
export function TipoIcone({ tipo, size = 16, comFundo = false }: { tipo: TipoQualquer; size?: number; comFundo?: boolean; key?: string }) {
  const meta = TIPO_META[tipo];
  const Icone = meta.Icone;
  if (!comFundo) return <Icone size={size} strokeWidth={2} color={meta.cor} aria-hidden="true" />;
  return (
    <span className="vt-tipo-ico" style={{ '--vt-tipo': meta.cor } as React.CSSProperties} aria-hidden="true">
      <Icone size={size} strokeWidth={2} />
    </span>
  );
}

// ── Imagem segura com fallback próprio ───────────────────────────────
export function VtImg({ src, alt, fallback, className }: { src?: string; alt: string; fallback: React.ReactNode; className?: string }) {
  const [falhou, setFalhou] = useState(false);
  useEffect(() => setFalhou(false), [src]);
  if (!isSafeImageSrc(src) || falhou) return <>{fallback}</>;
  return <img className={className} src={src} alt={alt} loading="lazy" draggable={false} onError={() => setFalhou(true)} />;
}

// ── Texto editável direto na tela ────────────────────────────────────
const SUPORTA_PLAINTEXT = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const d = document.createElement('div');
    d.contentEditable = 'plaintext-only';
    return d.contentEditable === 'plaintext-only';
  } catch {
    return false;
  }
})();

export interface InlineTextProps {
  value: string;
  onCommit: (v: string) => void;
  /** Nome acessível (ex.: "Título do carrossel"). */
  label: string;
  placeholder?: string;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div' | 'strong';
  className?: string;
  /** Exibição fora da edição (ex.: título com destaque). Padrão: o próprio texto. */
  exibir?: (v: string) => React.ReactNode;
  /** Permite várias linhas (Shift+Enter quebra; Enter confirma). */
  multilinha?: boolean;
  /** Desliga a edição (pré-visualização). */
  desabilitado?: boolean;
  /** Como a edição começa: um clique (padrão) ou dois cliques (editor imersivo, onde um clique só seleciona). */
  ativar?: 'clique' | 'duplo';
  /** Estilo próprio do texto (cor, fonte…). */
  style?: React.CSSProperties;
  /** Um clique (ou o início/fim da edição) seleciona o texto para a barra de estilo. */
  onSelecionar?: (el: HTMLElement) => void;
}

/**
 * Texto que vira campo ao clicar (ou Enter/F2 com foco). Enter confirma, Esc desfaz, sair do campo confirma.
 * Só texto puro: colar com formatação é convertido em texto.
 */
export function InlineText({ value, onCommit, label, placeholder, as = 'span', className = '', exibir, multilinha, desabilitado, ativar = 'clique', style, onSelecionar }: InlineTextProps) {
  const [editando, setEditando] = useState(false);
  const ref = useRef(null) as { current: HTMLElement | null };
  const exibRef = useRef(null) as { current: HTMLElement | null };
  const editou = useRef(false);
  // Entrar/sair da edição troca o elemento: a seleção de estilo acompanha.
  useLayoutEffect(() => {
    if (editando) {
      editou.current = true;
      if (ref.current) onSelecionar?.(ref.current);
    } else if (editou.current && exibRef.current) {
      onSelecionar?.(exibRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editando]);
  const cancelou = useRef(false);
  const Tag = as as unknown as React.ElementType;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!editando || !el) return;
    el.textContent = value;
    el.focus();
    const sel = window.getSelection();
    if (sel) {
      const r = document.createRange();
      r.selectNodeContents(el);
      // Duplo clique (editor imersivo): o texto já vem todo selecionado, pronto para ser trocado.
      if (ativar !== 'duplo') r.collapse(false);
      sel.removeAllRanges();
      sel.addRange(r);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editando]);

  if (desabilitado) {
    return <Tag className={className} style={style}>{exibir ? exibir(value) : value}</Tag>;
  }

  if (editando) {
    const confirmar = () => {
      const el = ref.current;
      const bruto = el?.textContent ?? '';
      const texto = (multilinha ? bruto.replace(/[ \t]+/g, ' ') : bruto.replace(/\s+/g, ' ')).trim();
      setEditando(false);
      if (!cancelou.current && texto !== value) onCommit(texto);
      cancelou.current = false;
    };
    return (
      <Tag
        key="editando"
        ref={ref}
        className={`${className} vt-inline is-editing`}
        style={style}
        contentEditable={SUPORTA_PLAINTEXT ? 'plaintext-only' : 'true'}
        suppressContentEditableWarning
        role="textbox"
        aria-label={label}
        aria-multiline={multilinha ? 'true' : undefined}
        data-placeholder={placeholder}
        spellCheck
        onBlur={confirmar}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        onDoubleClick={(e: React.MouseEvent) => e.stopPropagation()}
        onPaste={(e: React.ClipboardEvent) => {
          e.preventDefault();
          const t = e.clipboardData.getData('text/plain');
          document.execCommand('insertText', false, multilinha ? t : t.replace(/\s+/g, ' '));
        }}
        onKeyDown={(e: React.KeyboardEvent) => {
          e.stopPropagation();
          if (e.key === 'Escape') {
            e.preventDefault();
            cancelou.current = true;
            (e.currentTarget as HTMLElement).blur();
          } else if (e.key === 'Enter' && !(multilinha && e.shiftKey)) {
            e.preventDefault();
            (e.currentTarget as HTMLElement).blur();
          }
        }}
      />
    );
  }

  const vazio = !value.trim();
  // `key` diferente do modo de edição: o navegador mexe no texto durante a edição, então o elemento
  // de exibição precisa ser novo (senão o React junta o texto antigo com o novo, ex.: título com destaque).
  return (
    <Tag
      key="exibindo"
      ref={exibRef}
      className={`${className} vt-inline${vazio ? ' is-empty' : ''}${ativar === 'duplo' ? ' is-duplo' : ''}`}
      style={style}
      tabIndex={0}
      role="button"
      aria-label={`${label}: ${vazio ? 'vazio' : value}. ${ativar === 'duplo' ? 'Clique duas vezes ou pressione Enter para editar' : 'Clique para editar'}`}
      title={ativar === 'duplo' ? 'Clique duas vezes para editar' : 'Clique para editar'}
      onClick={ativar === 'duplo' ? (onSelecionar ? (e: React.MouseEvent) => onSelecionar(e.currentTarget as HTMLElement) : undefined) : () => setEditando(true)}
      onDoubleClick={
        ativar === 'duplo'
          ? (e: React.MouseEvent) => {
              e.preventDefault();
              // Não deixa o duplo clique chegar a quem está por trás (ex.: trocar a imagem da capa).
              e.stopPropagation();
              window.getSelection()?.removeAllRanges();
              setEditando(true);
            }
          : undefined
      }
      onKeyDown={(e: React.KeyboardEvent) => {
        // Backspace/Delete aqui editam o texto (não excluem o bloco inteiro).
        if (e.key === 'Enter' || e.key === 'F2' || e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          e.stopPropagation();
          setEditando(true);
        }
      }}
    >
      {vazio ? <span className="vt-inline-ph">{placeholder}</span> : exibir ? exibir(value) : value}
    </Tag>
  );
}

// ── Switch ───────────────────────────────────────────────────────────
export function Switch({ checked, onChange, label, descricao, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; descricao?: string; id?: string }) {
  const uid = useId();
  const sid = id ?? `${uid}-sw`;
  return (
    <div className="vt-switch-row">
      <label htmlFor={sid} className="vt-switch-txt">
        <span>{label}</span>
        {descricao && <small>{descricao}</small>}
      </label>
      <button id={sid} type="button" role="switch" aria-checked={checked} className={`vt-switch${checked ? ' is-on' : ''}`} onClick={() => onChange(!checked)}>
        <span className="vt-switch-knob" aria-hidden="true" />
      </button>
    </div>
  );
}

// ── Segmentado (grupo de rádio) ──────────────────────────────────────
export interface OpcaoSeg<V extends string> {
  valor: V;
  rotulo: string;
  Icone?: React.ElementType;
}

export function Segmentado<V extends string>({ opcoes, valor, onChange, label, compacto, soIcone }: { opcoes: OpcaoSeg<V>[]; valor: V; onChange: (v: V) => void; label: string; compacto?: boolean; soIcone?: boolean }) {
  const refs = useRef([]) as { current: (HTMLButtonElement | null)[] };
  const idx = Math.max(0, opcoes.findIndex((o) => o.valor === valor));
  const ir = (i: number) => {
    const n = (i + opcoes.length) % opcoes.length;
    onChange(opcoes[n].valor);
    refs.current[n]?.focus();
  };
  return (
    <div className={`vt-seg${compacto ? ' is-compact' : ''}`} role="radiogroup" aria-label={label}>
      {opcoes.map((o, i) => {
        const on = i === idx;
        const Icone = o.Icone;
        return (
          <button
            key={o.valor}
            ref={(el: HTMLButtonElement | null) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={soIcone ? o.rotulo : undefined}
            title={soIcone ? o.rotulo : undefined}
            tabIndex={on ? 0 : -1}
            className={`vt-seg-btn${on ? ' is-on' : ''}`}
            onClick={() => onChange(o.valor)}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                ir(i + 1);
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                ir(i - 1);
              }
            }}
          >
            {Icone && <Icone size={16} strokeWidth={2} aria-hidden="true" />}
            {!soIcone && <span>{o.rotulo}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ── Chips de seleção múltipla ────────────────────────────────────────
export function Chips({ opcoes, selecionados, onChange, label }: { opcoes: string[]; selecionados: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div className="vt-chips" role="group" aria-label={label}>
      {opcoes.map((o) => {
        const on = selecionados.includes(o);
        return (
          <button
            key={o}
            type="button"
            className={`vt-chip${on ? ' is-on' : ''}`}
            aria-pressed={on}
            onClick={() => onChange(on ? selecionados.filter((s) => s !== o) : [...selecionados, o])}
          >
            {on && (
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            )}
            {o}
          </button>
        );
      })}
    </div>
  );
}

// ── Campo de cor (seletor + hex) ─────────────────────────────────────
export function CampoCor({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void; key?: string }) {
  const uid = useId();
  const [texto, setTexto] = useState(value);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    setTexto(value);
    setErro(false);
  }, [value]);
  return (
    <div className="vt-color">
      <label className="vt-color-lbl" htmlFor={`${uid}-hex`}>{label}</label>
      <div className={`vt-color-ctl${erro ? ' is-invalid' : ''}`}>
        <span className="vt-color-swatch" style={{ background: value }}>
          <input type="color" value={value.toLowerCase()} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value.toUpperCase())} aria-label={`${label}: escolher cor`} />
        </span>
        <input
          id={`${uid}-hex`}
          className="vt-color-hex"
          value={texto}
          maxLength={7}
          spellCheck={false}
          aria-invalid={erro}
          aria-describedby={erro ? `${uid}-err` : undefined}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const v = e.target.value;
            setTexto(v);
            const hex = normalizarHex(v);
            setErro(!hex && v.replace('#', '').length >= 6);
            if (hex && hex.length === 7 && v.replace('#', '').length === 6) onChange(hex);
          }}
          onBlur={() => {
            const hex = normalizarHex(texto);
            if (hex) {
              setErro(false);
              if (hex !== value) onChange(hex);
              setTexto(hex);
            } else {
              setErro(true);
            }
          }}
        />
      </div>
      {erro && <span id={`${uid}-err`} className="vt-field-err" role="alert">Use o formato #RRGGBB.</span>}
    </div>
  );
}

// ── Popover com posição fixa (não é cortado por áreas com rolagem) ───
export interface PopoverProps {
  ancora: { current: HTMLElement | null };
  aberto: boolean;
  onFechar: (devolverFoco?: boolean) => void;
  children: React.ReactNode;
  /** below (padrão, alinha pelo início), below-end, left (ao lado esquerdo da âncora). */
  lado?: 'below' | 'below-end' | 'left';
  className?: string;
  /** Nome acessível do menu. */
  label: string;
  role?: 'menu' | 'dialog';
}

export function Popover({ ancora, aberto, onFechar, children, lado = 'below', className = '', label, role = 'menu' }: PopoverProps) {
  const ref = useRef(null) as { current: HTMLDivElement | null };
  const [pos, setPos] = useState(null) as [{ top: number; left: number } | null, (p: { top: number; left: number } | null) => void];
  const fecharRef = useRef(onFechar);
  fecharRef.current = onFechar;

  useLayoutEffect(() => {
    if (!aberto) {
      setPos(null);
      return;
    }
    const posicionar = () => {
      const a = ancora.current;
      const p = ref.current;
      if (!a || !p) return;
      const r = a.getBoundingClientRect();
      const w = p.offsetWidth;
      const h = p.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let top: number;
      let left: number;
      if (lado === 'left') {
        left = r.left - w - 10;
        if (left < 8) left = Math.min(vw - w - 8, r.right + 10);
        top = Math.min(Math.max(8, r.top - 8), vh - h - 8);
      } else {
        top = r.bottom + 6;
        if (top + h > vh - 8 && r.top - h - 6 >= 8) top = r.top - h - 6;
        top = Math.max(8, Math.min(top, vh - h - 8));
        left = lado === 'below-end' ? r.right - w : r.left;
      }
      left = Math.max(8, Math.min(left, vw - w - 8));
      setPos({ top, left });
    };
    posicionar();
    let raf = 0;
    const agenda = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(posicionar);
    };
    window.addEventListener('resize', agenda);
    window.addEventListener('scroll', agenda, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', agenda);
      window.removeEventListener('scroll', agenda, true);
    };
  }, [aberto, ancora, lado]);

  // Foco inicial no primeiro item
  useEffect(() => {
    if (!aberto || !pos) return;
    const p = ref.current;
    const primeiro = p?.querySelector<HTMLElement>('[data-autofocus]') ?? p?.querySelector<HTMLElement>('[role^="menuitem"]:not([disabled]), button:not([disabled]), input, select, textarea');
    primeiro?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, !!pos]);

  // Clique fora fecha
  useEffect(() => {
    if (!aberto) return;
    const onDown = (e: Event) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || ancora.current?.contains(t)) return;
      fecharRef.current(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [aberto, ancora]);

  if (!aberto) return null;
  const host = (document.querySelector('.adm-root') as HTMLElement | null) ?? document.body;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      fecharRef.current(true);
      return;
    }
    if (e.key === 'Tab') {
      fecharRef.current(false);
      return;
    }
    if (role !== 'menu') return;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const itens = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([disabled])') ?? []) as HTMLElement[];
    if (!itens.length) return;
    e.preventDefault();
    const i = itens.indexOf(document.activeElement as HTMLElement);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? itens.length - 1 : e.key === 'ArrowDown' ? (i + 1) % itens.length : (i - 1 + itens.length) % itens.length;
    itens[n].focus();
  };

  return createPortal(
    <div
      ref={ref}
      className={`vt-pop ${className}`}
      role={role}
      aria-label={label}
      data-modal-esc="local"
      style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, visibility: pos ? 'visible' : 'hidden' }}
      onKeyDown={onKeyDown}
      onClick={(e: React.MouseEvent) => e.stopPropagation()}
    >
      {children}
    </div>,
    host,
  );
}

/** Estado de abertura + ref da âncora + fechar devolvendo o foco. */
export function usePopover() {
  const ancora = useRef(null) as { current: HTMLButtonElement | null };
  const [aberto, setAberto] = useState(false) as [boolean, (v: boolean | ((p: boolean) => boolean)) => void];
  const fechar = (devolverFoco = true) => {
    setAberto(false);
    if (devolverFoco) ancora.current?.focus();
  };
  return { ancora, aberto, abrir: () => setAberto(true), alternar: () => setAberto((a) => !a), fechar };
}

/** Item de menu padrão (ícone + rótulo + descrição opcional). */
export function MenuItem({
  Icone,
  cor,
  rotulo,
  descricao,
  onClick,
  perigo,
  marcado,
  disabled,
  atalho,
}: {
  Icone?: React.ElementType;
  cor?: string;
  rotulo: string;
  descricao?: string;
  onClick: () => void;
  perigo?: boolean;
  /** Item de rádio (menuitemradio). */
  marcado?: boolean;
  disabled?: boolean;
  atalho?: string;
  key?: string;
}) {
  return (
    <button
      type="button"
      role={marcado === undefined ? 'menuitem' : 'menuitemradio'}
      aria-checked={marcado === undefined ? undefined : marcado}
      className={`vt-mi${perigo ? ' is-danger' : ''}${marcado ? ' is-on' : ''}`}
      onClick={onClick}
      disabled={disabled}
      tabIndex={-1}
    >
      {Icone && (
        <span className="vt-mi-ico" style={cor ? ({ '--vt-tipo': cor } as React.CSSProperties) : undefined} aria-hidden="true">
          <Icone size={16} strokeWidth={2} />
        </span>
      )}
      <span className="vt-mi-txt">
        <span>{rotulo}</span>
        {descricao && <small>{descricao}</small>}
      </span>
      {atalho && <kbd className="vt-mi-kbd">{atalho}</kbd>}
      {marcado && (
        <svg className="vt-mi-check" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
    </button>
  );
}

/** Tecla modificadora exibida nos atalhos (⌘ no Mac, Ctrl no resto). */
export const MOD = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl';
