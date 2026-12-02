import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Pipette } from 'lucide-react';
import './ap.css';

/**
 * Kit visual do editor imersivo de vitrines, no estilo dos apps da Apple:
 * popover flutuante (Folha), grupos "inset" com linhas, controle segmentado, chave, controle deslizante,
 * amostras de cor, campos e botões em cápsula. Tudo com prefixo `ap-` (ap.css).
 */

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

// ── Folha (popover ancorado) ─────────────────────────────────────────
export interface FolhaProps {
  ancora: HTMLElement | null;
  aberto: boolean;
  onFechar: () => void;
  titulo?: string;
  largura?: number;
  children: React.ReactNode;
  /** Rótulo acessível (padrão: título). */
  rotulo?: string;
  /** Altura máxima em px (padrão 520); o que passar rola por dentro. */
  alturaMax?: number;
}

/**
 * Popover que flutua junto do elemento de origem (abaixo ou acima, o que couber), renderizado no body
 * para escapar das container queries da vitrine. Fecha com Esc ou clicando fora; devolve o foco à origem.
 */
const ALTURA_MAX_FOLHA = 520;

export function Folha({ ancora, aberto, onFechar, titulo, largura = 320, alturaMax = ALTURA_MAX_FOLHA, children, rotulo }: FolhaProps) {
  const ref = useRef(null) as { current: HTMLDivElement | null };
  const [pos, setPos] = useState(null) as [{ top: number; left: number; w: number; maxH: number; acima: boolean } | null, (p: { top: number; left: number; w: number; maxH: number; acima: boolean } | null) => void];
  const fecharRef = useRef(onFechar);
  fecharRef.current = onFechar;

  useLayoutEffect(() => {
    if (!aberto || !ancora) return;
    const medir = () => {
      const r = ancora.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.min(largura, vw - 24);
      const h = ref.current?.scrollHeight ?? 320;
      const abaixo = vh - r.bottom - 22;
      const acima = r.top - 22;
      const colocarAcima = abaixo < Math.min(h, 420) && acima > abaixo;
      /** Altura máxima da folha (o resto rola por dentro). */
      const maxH = Math.min(alturaMax, Math.max(180, colocarAcima ? acima : abaixo));
      const alt = Math.min(h, maxH);
      const left = clamp(r.left + r.width / 2 - w / 2, 12, vw - w - 12);
      const top = colocarAcima ? Math.max(12, r.top - 10 - alt) : r.bottom + 10;
      setPos({ top, left, w, maxH, acima: colocarAcima });
    };
    medir();
    const ro = typeof ResizeObserver !== 'undefined' && ref.current ? new ResizeObserver(medir) : null;
    if (ro && ref.current) ro.observe(ref.current);
    window.addEventListener('resize', medir);
    document.addEventListener('scroll', medir, true);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', medir);
      document.removeEventListener('scroll', medir, true);
    };
  }, [aberto, ancora, largura, alturaMax]);

  // Fechar: clique fora (exceto na origem) e Esc.
  useEffect(() => {
    if (!aberto) return;
    // Com o conta-gotas aberto, o clique para pegar a cor não fecha a folha.
    const pegandoCor = () => document.documentElement.hasAttribute('data-ap-conta-gotas');
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (pegandoCor() || ref.current?.contains(t) || ancora?.contains(t)) return;
      // Diálogos abertos a partir da folha (confirmações, painel de criação) não a fecham.
      if ((t as HTMLElement).closest?.('.adm-modal, .vf-root, .ap-sheet-raiz')) return;
      fecharRef.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || pegandoCor()) return;
      if ((e.target as HTMLElement)?.closest?.('.vt-inline.is-editing')) return;
      e.preventDefault();
      e.stopPropagation();
      fecharRef.current();
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [aberto, ancora]);

  // Foco: entra na folha ao abrir e volta à origem ao fechar.
  useEffect(() => {
    if (!aberto) return;
    const origem = ancora;
    const t = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 30);
    return () => {
      window.clearTimeout(t);
      if (origem && document.contains(origem)) origem.focus({ preventScroll: true });
    };
  }, [aberto, ancora]);

  if (!aberto || !ancora) return null;
  return createPortal(
    <div
      ref={ref}
      className={`ap ap-folha${pos?.acima ? ' is-acima' : ''}`}
      role="dialog"
      aria-label={rotulo ?? titulo}
      tabIndex={-1}
      style={pos ? { top: pos.top, left: pos.left, width: pos.w, maxHeight: pos.maxH } : { top: -9999, left: -9999, width: largura, visibility: 'hidden' }}
    >
      {titulo && <p className="ap-folha-t">{titulo}</p>}
      <div className="ap-folha-corpo">{children}</div>
    </div>,
    document.body,
  );
}

/** Estado de uma folha ancorada: guarda o elemento de origem. */
export function useFolha() {
  const [ancora, setAncora] = useState(null) as [HTMLElement | null, (el: HTMLElement | null) => void];
  return {
    ancora,
    aberto: !!ancora,
    abrir: (el: HTMLElement) => setAncora(el),
    alternar: (el: HTMLElement) => setAncora(ancora === el ? null : el),
    fechar: () => setAncora(null),
  };
}

// ── Grupos e linhas (lista "inset", como os Ajustes do iPhone) ───────
export function Grupo({ titulo, rodape, children }: { titulo?: string; rodape?: string; children: React.ReactNode }) {
  return (
    <section className="ap-grupo">
      {titulo && <p className="ap-grupo-t">{titulo}</p>}
      <div className="ap-grupo-caixa">{children}</div>
      {rodape && <p className="ap-grupo-rodape">{rodape}</p>}
    </section>
  );
}

export function Linha({ rotulo, children, id, coluna }: { rotulo: string; children?: React.ReactNode; id?: string; coluna?: boolean }) {
  return (
    <div className={`ap-linha${coluna ? ' is-coluna' : ''}`}>
      {id ? (
        <label className="ap-linha-r" htmlFor={id}>
          {rotulo}
        </label>
      ) : (
        <span className="ap-linha-r">{rotulo}</span>
      )}
      {children && <span className="ap-linha-c">{children}</span>}
    </div>
  );
}

// ── Controle segmentado ──────────────────────────────────────────────
export interface OpcaoSegmento<V extends string | number> {
  valor: V;
  rotulo: string;
  Icone?: React.ElementType;
  /** Mostra só o ícone (o rótulo vira nome acessível e dica). */
  soIcone?: boolean;
}

export function Segmento<V extends string | number>({ opcoes, valor, onChange, rotulo, largo }: { opcoes: OpcaoSegmento<V>[]; valor: V; onChange: (v: V) => void; rotulo: string; largo?: boolean }) {
  const refs = useRef([]) as { current: (HTMLButtonElement | null)[] };
  const i = Math.max(0, opcoes.findIndex((o) => o.valor === valor));
  return (
    <div className={`ap-seg${largo ? ' is-largo' : ''}`} role="radiogroup" aria-label={rotulo} style={{ '--n': opcoes.length, '--i': i } as React.CSSProperties}>
      <span className="ap-seg-marca" aria-hidden="true" />
      {opcoes.map((o, k) => {
        const on = o.valor === valor;
        const I = o.Icone;
        return (
          <button
            key={String(o.valor)}
            ref={(el: HTMLButtonElement | null) => {
              refs.current[k] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.soIcone ? o.rotulo : undefined}
            title={o.soIcone ? o.rotulo : undefined}
            tabIndex={on ? 0 : -1}
            className={`ap-seg-op${on ? ' is-on' : ''}`}
            onClick={() => onChange(o.valor)}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              e.preventDefault();
              const n = (k + (e.key === 'ArrowRight' ? 1 : -1) + opcoes.length) % opcoes.length;
              onChange(opcoes[n].valor);
              refs.current[n]?.focus();
            }}
          >
            {I && <I size={15} aria-hidden="true" />}
            {!o.soIcone && <span>{o.rotulo}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ── Chave (interruptor) ──────────────────────────────────────────────
export function Chave({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo: string }) {
  return (
    <button type="button" role="switch" aria-checked={ligado} aria-label={rotulo} className={`ap-chave${ligado ? ' is-on' : ''}`} onClick={() => onChange(!ligado)}>
      <span aria-hidden="true" />
    </button>
  );
}

/** Linha com rótulo e chave (atalho comum). */
export function LinhaChave({ rotulo, ligado, onChange }: { rotulo: string; ligado: boolean; onChange: (v: boolean) => void; key?: string }) {
  return (
    <Linha rotulo={rotulo}>
      <Chave rotulo={rotulo} ligado={ligado} onChange={onChange} />
    </Linha>
  );
}

// ── Controle deslizante ──────────────────────────────────────────────
export function Deslizante({ valor, min = 0, max = 100, passo = 1, onChange, rotulo, sufixo = '' }: { valor: number; min?: number; max?: number; passo?: number; onChange: (v: number) => void; rotulo: string; sufixo?: string }) {
  const p = ((valor - min) / (max - min)) * 100;
  return (
    <span className="ap-desl">
      <input type="range" min={min} max={max} step={passo} value={valor} aria-label={rotulo} style={{ '--p': `${p}%` } as React.CSSProperties} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value))} />
      <output>
        {Math.round(valor)}
        {sufixo}
      </output>
    </span>
  );
}

// ── Amostras de cor ──────────────────────────────────────────────────
export function Amostras({ cores, valor, onChange, rotulo }: { cores: { valor: string; nome: string; fundo?: string }[]; valor: string; onChange: (v: string) => void; rotulo: string }) {
  return (
    <div className="ap-amostras" role="radiogroup" aria-label={rotulo}>
      {cores.map((c) => {
        const on = c.valor.toLowerCase() === valor.toLowerCase();
        return (
          <button key={c.valor} type="button" role="radio" aria-checked={on} aria-label={c.nome} title={c.nome} className={`ap-amostra${on ? ' is-on' : ''}`} style={{ background: c.fundo ?? c.valor }} onClick={() => onChange(c.valor)}>
            {on && <Check size={13} strokeWidth={3} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

// ── Seletor de cor ───────────────────────────────────────────────────
interface Hsv {
  h: number;
  s: number;
  v: number;
}

function hexParaRgb(hex: string): [number, number, number] | null {
  let m = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(m)) m = m.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(m)) return null;
  const n = parseInt(m, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const rgbParaHex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

function rgbParaHsv(r: number, g: number, b: number): Hsv {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const d = max - Math.min(R, G, B);
  let h = 0;
  if (d) {
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

function hsvParaHex({ h, s, v }: Hsv): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbParaHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

/** "#rrggbb", "#rgb" ou "rgb(r, g, b)" → "#RRGGBB" (ou null). */
export function normalizarCor(v: string): string | null {
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(v.trim());
  if (rgb) return rgbParaHex(Number(rgb[1]), Number(rgb[2]), Number(rgb[3]));
  const t = hexParaRgb(v);
  return t ? rgbParaHex(t[0], t[1], t[2]) : null;
}

/** HSV de um hex; cinzas e preto mantêm a matiz anterior (a barra de matiz não pula). */
const hsvDe = (hex: string, matizAnterior?: number): Hsv => {
  const t = hexParaRgb(hex) ?? [0, 0, 0];
  const n = rgbParaHsv(t[0], t[1], t[2]);
  return matizAnterior !== undefined && (n.s === 0 || n.v === 0) ? { ...n, h: matizAnterior } : n;
};

type ConstrutorContaGotas = new () => { open: () => Promise<{ sRGBHex: string }> };
const contaGotas = (): ConstrutorContaGotas | undefined =>
  typeof window === 'undefined' ? undefined : (window as unknown as { EyeDropper?: ConstrutorContaGotas }).EyeDropper;

/**
 * Seletor de cor no estilo do macOS/Chrome: área de saturação e brilho (arrastar), barra de matiz,
 * conta-gotas para pegar uma cor de qualquer lugar da tela (onde o navegador permite) e o código hex.
 * Muda na hora (no máximo uma atualização por quadro).
 */
function SeletorCorBase({ valor, onChange, rotulo }: { valor: string; onChange: (hex: string) => void; rotulo: string; key?: string | number }) {
  const [hsv, setHsv] = useState(() => hsvDe(valor)) as [Hsv, (h: Hsv | ((p: Hsv) => Hsv)) => void];
  const [texto, setTexto] = useState((normalizarCor(valor) ?? '#000000').slice(1)) as [string, (t: string) => void];
  const area = useRef(null) as { current: HTMLDivElement | null };
  const hsvRef = useRef(hsv);
  hsvRef.current = hsv;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  /** Última cor escolhida aqui e última entregue ao painel (para não confundir com mudanças de fora). */
  const escolhida = useRef(normalizarCor(valor));
  const entregue = useRef(normalizarCor(valor));
  const pendente = useRef(null) as { current: string | null };
  const quadro = useRef(0);

  // Mudou por fora (tema, desfazer): acompanha.
  useEffect(() => {
    const c = normalizarCor(valor);
    if (!c || c === escolhida.current || c === entregue.current) return;
    escolhida.current = c;
    entregue.current = c;
    setTexto(c.slice(1));
    setHsv((p: Hsv) => hsvDe(c, p.h));
  }, [valor]);

  useEffect(() => () => cancelAnimationFrame(quadro.current), []);

  const emitir = (hex: string) => {
    escolhida.current = hex;
    setTexto(hex.slice(1));
    pendente.current = hex;
    if (quadro.current) return;
    quadro.current = requestAnimationFrame(() => {
      quadro.current = 0;
      const h = pendente.current;
      pendente.current = null;
      if (!h) return;
      entregue.current = h;
      onChangeRef.current(h);
    });
  };
  const mudar = (n: Hsv) => {
    setHsv(n);
    emitir(hsvParaHex(n));
  };
  const usarHex = (hex: string) => {
    const c = normalizarCor(hex);
    if (!c) return;
    setHsv((p: Hsv) => hsvDe(c, p.h));
    emitir(c);
  };

  const pelaArea = (e: React.PointerEvent) => {
    const el = area.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mudar({ h: hsvRef.current.h, s: clamp((e.clientX - r.left) / r.width, 0, 1), v: clamp(1 - (e.clientY - r.top) / r.height, 0, 1) });
  };

  const Gotas = contaGotas();
  const pegarDaTela = async () => {
    if (!Gotas) return;
    const raiz = document.documentElement;
    raiz.setAttribute('data-ap-conta-gotas', '');
    try {
      const r = await new Gotas().open();
      if (r?.sRGBHex) usarHex(r.sRGBHex);
    } catch {
      /* cancelado com Esc */
    } finally {
      window.setTimeout(() => raiz.removeAttribute('data-ap-conta-gotas'), 150);
    }
  };

  const atual = hsvParaHex(hsv);
  return (
    <div className="ap-sc" style={{ '--h': Math.round(hsv.h) } as React.CSSProperties}>
      <div
        ref={area}
        className="ap-sc-area"
        role="slider"
        tabIndex={0}
        aria-label={`${rotulo}: saturação e brilho`}
        aria-valuetext={`Saturação ${Math.round(hsv.s * 100)}%, brilho ${Math.round(hsv.v * 100)}%`}
        onPointerDown={(e: React.PointerEvent) => {
          if (e.button !== 0) return;
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          (e.currentTarget as HTMLElement).focus({ preventScroll: true });
          pelaArea(e);
        }}
        onPointerMove={(e: React.PointerEvent) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) pelaArea(e);
        }}
        onPointerUp={(e: React.PointerEvent) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
            (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
          }
        }}
        onPointerCancel={(e: React.PointerEvent) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
            (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
          }
        }}
        onKeyDown={(e: React.KeyboardEvent) => {
          const passo = e.shiftKey ? 0.1 : 0.01;
          const d = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, passo], ArrowDown: [0, -passo] }[e.key as string] as number[] | undefined;
          if (!d) return;
          e.preventDefault();
          const h = hsvRef.current;
          mudar({ h: h.h, s: clamp(h.s + d[0], 0, 1), v: clamp(h.v + d[1], 0, 1) });
        }}
      >
        <span className="ap-sc-alca" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: atual }} />
      </div>
      <div className="ap-sc-linha">
        {Gotas && (
          <button type="button" className="ap-sc-gotas" aria-label="Pegar uma cor da tela (conta-gotas)" title="Pegar uma cor da tela" onClick={pegarDaTela}>
            <Pipette size={15} aria-hidden="true" />
          </button>
        )}
        <input
          type="range"
          className="ap-sc-matiz"
          min={0}
          max={359}
          step={1}
          value={Math.round(hsv.h)}
          style={{ '--h': Math.round(hsv.h) } as React.CSSProperties}
          aria-label={`${rotulo}: matiz`}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => mudar({ ...hsvRef.current, h: Number(e.target.value) })}
        />
        <label className="ap-sc-hex">
          <span aria-hidden="true">#</span>
          <input
            value={texto}
            maxLength={6}
            spellCheck={false}
            autoComplete="off"
            aria-label={`${rotulo}: código da cor`}
            onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.currentTarget.select()}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const t = e.target.value.replace(/[^0-9a-f]/gi, '').slice(0, 6).toUpperCase();
              setTexto(t);
              if (t.length === 6) usarHex(`#${t}`);
            }}
            onPaste={(e: React.ClipboardEvent<HTMLInputElement>) => {
              const paste = e.clipboardData.getData('text');
              const normal = normalizarCor(paste);
              if (normal) {
                e.preventDefault();
                setTexto(normal.slice(1));
                usarHex(normal);
              }
            }}
            onBlur={() => {
              if (texto.length === 3) usarHex(`#${texto}`);
              else setTexto((escolhida.current ?? atual).slice(1));
            }}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Enter') {
                if (texto.length === 3) usarHex(`#${texto}`);
                (e.currentTarget as HTMLInputElement).blur();
              }
            }}
          />
        </label>
      </div>
    </div>
  );
}

/** Degradê do seletor: duas cores, da esquerda para a direita. */
const GRAD = /^linear-gradient\(\s*(\d+)deg\s*,\s*(#[0-9a-f]{6})[^,]*,\s*(#[0-9a-f]{6})/i;
const montarGradiente = (a: string, b: string, ang = 90) => `linear-gradient(${ang}deg, ${a} 0%, ${b} 100%)`;

/**
 * Seletor de cor. Com `gradiente`, ganha "Sólida | Degradê": no degradê, as duas pontas da faixa são
 * as cores — toque numa ponta para editá-la com o mesmo seletor (área, matiz, conta-gotas e hex).
 * Entrega um hex (sólida) ou `linear-gradient(...)` (degradê).
 */
export function SeletorCor({ valor, onChange, rotulo, gradiente, anguloPadrao = 90 }: { valor: string; onChange: (cor: string) => void; rotulo: string; gradiente?: boolean; /** Direção do degradê novo (90 = da esquerda para a direita, 180 = de cima para baixo). */ anguloPadrao?: number }) {
  const lido = GRAD.exec(valor ?? '');
  const [modo, setModo] = useState(lido ? 'degrade' : 'solida') as ['solida' | 'degrade', (m: 'solida' | 'degrade') => void];
  const solidaInicial = normalizarCor(lido ? lido[2] : valor) ?? '#F66B0A';
  const [pontas, setPontas] = useState(() => (lido ? [lido[2].toUpperCase(), lido[3].toUpperCase()] : [solidaInicial, '#FFD9B8'])) as [string[], (p: string[] | ((p: string[]) => string[])) => void];
  const angulo = lido ? Number(lido[1]) : anguloPadrao;
  const [ativa, setAtiva] = useState(0) as [number, (i: number) => void];
  if (!gradiente) return <SeletorCorBase valor={valor} onChange={onChange} rotulo={rotulo} />;

  const trocarModo = (m: 'solida' | 'degrade') => {
    setModo(m);
    onChange(m === 'solida' ? pontas[0] : montarGradiente(pontas[0], pontas[1], angulo));
  };
  return (
    <div className="ap-scg">
      <div className="ap-scg-topo">
        <Segmento
          rotulo={`${rotulo}: tipo`}
          valor={modo}
          opcoes={[{ valor: 'solida', rotulo: 'Sólida' }, { valor: 'degrade', rotulo: 'Degradê' }]}
          onChange={(m) => trocarModo(m as 'solida' | 'degrade')}
        />
      </div>
      {modo === 'degrade' && (
        <div className="ap-scg-faixa" style={{ background: montarGradiente(pontas[0], pontas[1], 90) }}>
          {[0, 1].map((i) => (
            <button
              key={i}
              type="button"
              className={`ap-scg-ponta${ativa === i ? ' is-on' : ''}`}
              style={{ background: pontas[i] }}
              aria-label={i === 0 ? 'Cor inicial do degradê' : 'Cor final do degradê'}
              aria-pressed={ativa === i}
              onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
              onClick={() => setAtiva(i)}
            />
          ))}
        </div>
      )}
      <SeletorCorBase
        key={modo === 'degrade' ? `d${ativa}` : 's'}
        valor={modo === 'degrade' ? pontas[ativa] : (normalizarCor(valor) ?? pontas[0])}
        rotulo={modo === 'degrade' ? `${rotulo}: ${ativa === 0 ? 'cor inicial' : 'cor final'}` : rotulo}
        onChange={(hex) => {
          if (modo === 'solida') {
            setPontas((p) => [hex, p[1]]);
            onChange(hex);
            return;
          }
          const n = ativa === 0 ? [hex, pontas[1]] : [pontas[0], hex];
          setPontas(n);
          onChange(montarGradiente(n[0], n[1], angulo));
        }}
      />
    </div>
  );
}

/** Linha de uma cor: rótulo, código e amostra; tocar abre o seletor logo abaixo (um por vez). */
export function LinhaCor({ rotulo, valor, aberto, onAlternar, onChange, gradiente, anguloPadrao }: { rotulo: string; valor: string; aberto: boolean; onAlternar: () => void; onChange: (hex: string) => void; key?: string; /** Oferece degradê no seletor. */ gradiente?: boolean; anguloPadrao?: number }) {
  const ehDegrade = GRAD.test(valor ?? '');
  return (
    <div className={`ap-cor${aberto ? ' is-aberto' : ''}`}>
      <button type="button" className="ap-linha ap-cor-linha" aria-expanded={aberto} onClick={onAlternar}>
        <span className="ap-linha-r">{rotulo}</span>
        <span className="ap-cor-valor">
          <span className="ap-cor-hex">{ehDegrade ? 'Degradê' : valor.toUpperCase()}</span>
          <span className="ap-cor-chip" style={{ background: valor }} aria-hidden="true" />
        </span>
      </button>
      {aberto && <SeletorCor valor={valor} rotulo={rotulo} onChange={onChange} gradiente={gradiente} anguloPadrao={anguloPadrao} />}
    </div>
  );
}

// ── Campos ───────────────────────────────────────────────────────────
export function Campo({ valor, onChange, placeholder, rotulo, id, tipo = 'text', autoFocus }: { valor: string; onChange: (v: string) => void; placeholder?: string; rotulo: string; id?: string; tipo?: string; autoFocus?: boolean }) {
  return (
    <input
      id={id}
      className="ap-campo"
      type={tipo}
      value={valor}
      placeholder={placeholder}
      aria-label={rotulo}
      autoFocus={autoFocus}
      spellCheck={tipo === 'text'}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
      }}
    />
  );
}

/** Botão de escolha em lista ("pop-up button"), usando o select nativo por baixo. */
export function Escolha<V extends string>({ valor, opcoes, onChange, rotulo }: { valor: V; opcoes: { valor: V; rotulo: string }[]; onChange: (v: V) => void; rotulo: string }) {
  return (
    <span className="ap-escolha">
      <select value={valor} aria-label={rotulo} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value as V)}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
      <ChevronDown size={14} aria-hidden="true" />
    </span>
  );
}

// ── Botões ───────────────────────────────────────────────────────────
export function Botao({
  children,
  onClick,
  variante = 'secundario',
  disabled,
  Icone,
  largo,
  titulo,
}: {
  children?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variante?: 'primario' | 'secundario' | 'texto' | 'perigo';
  disabled?: boolean;
  Icone?: React.ElementType;
  largo?: boolean;
  titulo?: string;
}) {
  return (
    <button type="button" className={`ap-btn is-${variante}${largo ? ' is-largo' : ''}`} onClick={onClick} disabled={disabled} title={titulo}>
      {Icone && <Icone size={15} aria-hidden="true" />}
      {children}
    </button>
  );
}
