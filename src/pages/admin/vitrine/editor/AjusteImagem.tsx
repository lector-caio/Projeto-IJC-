import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Image as IconeImagem, ImageUp, Move, RotateCcw } from 'lucide-react';
import { prepareImage } from '../../adminUi';
import { ZOOM_MAXIMO, type AjusteImagem } from '../vitrineStore';
import { Botao } from './ApUi';

/**
 * Recortar e posicionar imagens na própria vitrine, como "Editar máscara" do Keynote.
 * - A imagem fica na moldura onde ela aparece (capa, slide do banner…) e o resto da tela escurece.
 * - Arraste para posicionar. O controle deslizante, a pinça do trackpad ou ⌘ + rolagem ampliam (cortam).
 * - O que fica fora da moldura aparece translúcido em volta: dá para ver o que está sendo cortado.
 * - Concluído, Enter ou um clique fora aplicam; Esc cancela. Nada é destruído: guarda {x, y, zoom}.
 * Para quem só exibe (aluno), ImagemEnquadrada é uma imagem com o enquadramento salvo.
 */

// ── Contexto: qual imagem está em ajuste (uma por vez) ───────────────
export interface ContextoAjuste {
  ativo: string | null;
  iniciar: (chave: string) => void;
  encerrar: () => void;
}

const Contexto = createContext({ ativo: null, iniciar: () => {}, encerrar: () => {} } as ContextoAjuste);
export const ProvedorAjusteImagem = Contexto.Provider;
export const useAjusteImagem = () => useContext(Contexto) as ContextoAjuste;

// ── Geometria ────────────────────────────────────────────────────────
const limitar = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Moldura (W×H, px) e tamanho natural da imagem. */
interface Geo {
  W: number;
  H: number;
  nw: number;
  nh: number;
}

/** Imagem ampliada: posição (L, T) e tamanho (S × A) dentro da moldura, em px. */
function posicao(g: Geo, a: AjusteImagem) {
  const base = Math.max(g.W / g.nw, g.H / g.nh);
  const S = g.nw * base * a.zoom;
  const A = g.nh * base * a.zoom;
  return { L: (a.x / 100) * (g.W - S), T: (a.y / 100) * (g.H - A), S, A };
}

/** Ajuste a partir da posição da imagem (px), sem deixar sobrar espaço vazio na moldura. */
function deslocar(g: Geo, zoom: number, L: number, T: number, antes: AjusteImagem): AjusteImagem {
  const base = Math.max(g.W / g.nw, g.H / g.nh);
  const sobraX = g.nw * base * zoom - g.W;
  const sobraY = g.nh * base * zoom - g.H;
  return {
    x: sobraX > 0.5 ? (limitar(-L, 0, sobraX) / sobraX) * 100 : antes.x,
    y: sobraY > 0.5 ? (limitar(-T, 0, sobraY) / sobraY) * 100 : antes.y,
    zoom,
  };
}

/** Amplia mantendo parado o ponto (px, py) da moldura (padrão: o centro). */
function ampliar(g: Geo, a: AjusteImagem, zoom: number, px = g.W / 2, py = g.H / 2): AjusteImagem {
  const z = limitar(zoom, 1, ZOOM_MAXIMO);
  const p = posicao(g, a);
  const u = (px - p.L) / p.S;
  const v = (py - p.T) / p.A;
  const base = Math.max(g.W / g.nw, g.H / g.nh);
  return deslocar(g, z, px - u * g.nw * base * z, py - v * g.nh * base * z, a);
}

export const mesmoAjuste = (a: AjusteImagem, b: AjusteImagem) => Math.abs(a.x - b.x) < 0.05 && Math.abs(a.y - b.y) < 0.05 && Math.abs(a.zoom - b.zoom) < 0.001;
const arredondar = (a: AjusteImagem): AjusteImagem => ({ x: Math.round(a.x * 100) / 100, y: Math.round(a.y * 100) / 100, zoom: Math.round(a.zoom * 1000) / 1000 });

/**
 * Corta de verdade (para imagens de tamanho fixo, como a capa de um conteúdo): devolve um data:image
 * com só a parte visível na moldura de `largura` × `altura`, já reduzido pelo prepareImage.
 */
export async function recortarImagem(src: string, a: AjusteImagem, largura: number, altura: number, larguraMax = 1280): Promise<string> {
  const im = await new Promise((ok: (i: HTMLImageElement) => void, erro: (e: Error) => void) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => erro(new Error('Não foi possível ler a imagem para recortar.'));
    i.src = src;
  });
  const g = { W: largura, H: altura, nw: im.naturalWidth, nh: im.naturalHeight };
  const p = posicao(g, a);
  const k = p.S / g.nw;
  const sw = largura / k;
  const sh = altura / k;
  const w = Math.max(1, Math.round(Math.min(larguraMax, sw)));
  const h = Math.max(1, Math.round((w * altura) / largura));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível recortar a imagem neste navegador.');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, -p.L / k, -p.T / k, sw, sh, 0, 0, w, h);
  const blob = await new Promise((ok: (b: Blob | null) => void) => canvas.toBlob(ok, 'image/jpeg', 0.9));
  if (!blob) throw new Error('Não foi possível recortar a imagem.');
  return prepareImage(new File([blob], 'recorte.jpg', { type: 'image/jpeg' }));
}

// ── Imagem com enquadramento ─────────────────────────────────────────
export interface PropsImagemEnquadrada {
  src: string;
  alt?: string;
  ajuste?: AjusteImagem;
  /** Enquadramento quando não há ajuste salvo (padrão: centralizada). */
  padrao?: { x: number; y: number };
  /** Classe da moldura (posição, tamanho, máscara). A imagem a preenche. */
  className?: string;
  title?: string;
  /** Editor: identifica a imagem; o ajuste abre quando useAjusteImagem().ativo === chave. */
  chave?: string;
  /** Fora do contexto do editor: controla o modo de ajuste por aqui. */
  ajustando?: boolean;
  onEncerrar?: () => void;
  /** Aplica o ajuste (undefined = voltou ao padrão). Recebe o tamanho da moldura, para recortes reais. */
  onAjuste?: (a: AjusteImagem | undefined, moldura: { largura: number; altura: number }) => void;
  onTrocar?: () => void;
}

export function ImagemEnquadrada({ src, alt = '', ajuste, padrao, className, title, chave, ajustando: ajustandoProp, onEncerrar, onAjuste, onTrocar }: PropsImagemEnquadrada) {
  const ctx = useAjusteImagem();
  const moldura = useRef(null) as { current: HTMLSpanElement | null };
  const img = useRef(null) as { current: HTMLImageElement | null };
  const ajustando = !!onAjuste && (ajustandoProp ?? (!!chave && ctx.ativo === chave));
  const inicio: AjusteImagem = { x: padrao?.x ?? 50, y: padrao?.y ?? 50, zoom: 1 };
  const [rascunho, setRascunho] = useState(null) as [AjusteImagem | null, (a: AjusteImagem | null) => void];

  useLayoutEffect(() => {
    setRascunho(ajustando ? (ajuste ?? inicio) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ajustando]);

  // Imagem trocada no meio do ajuste: recomeça do enquadramento padrão.
  const srcAntes = useRef(src);
  useEffect(() => {
    if (srcAntes.current === src) return;
    srcAntes.current = src;
    if (ajustando) setRascunho(inicio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const atual = (ajustando && rascunho) || ajuste || (padrao ? inicio : undefined);
  const estilo = atual ? ({ '--ai-x': `${atual.x}%`, '--ai-y': `${atual.y}%`, '--ai-z': String(atual.zoom) } as React.CSSProperties) : undefined;

  const fim = (aplicar: boolean) => {
    const r = rascunho;
    if (aplicar && r && onAjuste && !mesmoAjuste(r, ajuste ?? inicio)) {
      const el = moldura.current;
      onAjuste(mesmoAjuste(r, inicio) ? undefined : arredondar(r), { largura: el?.clientWidth ?? 0, altura: el?.clientHeight ?? 0 });
    }
    setRascunho(null);
    if (onEncerrar) onEncerrar();
    else ctx.encerrar();
  };

  return (
    <span ref={moldura} className={`ai${className ? ` ${className}` : ''}${ajustando ? ' is-ajustando' : ''}`} style={estilo} title={ajustando ? undefined : title}>
      <img ref={img} className="ai-img" src={src} alt={alt} draggable={false} />
      {ajustando && rascunho && <ModoAjuste moldura={moldura} img={img} src={src} valor={rascunho} padrao={inicio} onMudar={setRascunho} onFim={fim} onTrocar={onTrocar} />}
    </span>
  );
}

// ── Modo de ajuste (camada sobre a tela) ─────────────────────────────
interface Retangulo {
  left: number;
  top: number;
  width: number;
  height: number;
}

const mesmoRet = (a: Retangulo | null, b: Retangulo) => !!a && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;
const parar = (e: React.SyntheticEvent) => e.stopPropagation();

function ModoAjuste({
  moldura,
  img,
  src,
  valor,
  padrao,
  onMudar,
  onFim,
  onTrocar,
}: {
  moldura: { current: HTMLElement | null };
  img: { current: HTMLImageElement | null };
  src: string;
  valor: AjusteImagem;
  padrao: AjusteImagem;
  onMudar: (a: AjusteImagem) => void;
  onFim: (aplicar: boolean) => void;
  onTrocar?: () => void;
}) {
  const raiz = useRef(null) as { current: HTMLDivElement | null };
  const [caixa, setCaixa] = useState(null) as [Retangulo | null, (f: (p: Retangulo | null) => Retangulo | null) => void];
  const [visivel, setVisivel] = useState(null) as [Retangulo | null, (f: (p: Retangulo | null) => Retangulo | null) => void];
  const [nat, setNat] = useState(null) as [{ w: number; h: number } | null, (n: { w: number; h: number }) => void];
  const [arrastando, setArrastando] = useState(false) as [boolean, (b: boolean) => void];
  const [dica, setDica] = useState(true) as [boolean, (b: boolean) => void];
  const arrasto = useRef(null) as { current: { id: number; x0: number; y0: number; L: number; T: number; moveu: boolean; dentro: boolean } | null };

  // Mede a moldura a cada quadro: acompanha rolagem, redimensionamento e a animação dos slides.
  // A parte visível desconta o que os contêineres com overflow cortam (ex.: a área rolável da vitrine).
  useLayoutEffect(() => {
    const el = moldura.current;
    if (!el) return;
    const cortes: HTMLElement[] = [];
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') cortes.push(p);
    }
    let raf = 0;
    const medir = () => {
      const r = el.getBoundingClientRect();
      const c = { left: r.left, top: r.top, width: r.width, height: r.height };
      let l = r.left;
      let t = r.top;
      let d = r.right;
      let b = r.bottom;
      for (const p of cortes) {
        const q = p.getBoundingClientRect();
        l = Math.max(l, q.left);
        t = Math.max(t, q.top);
        d = Math.min(d, q.right);
        b = Math.min(b, q.bottom);
      }
      l = Math.max(l, 0);
      t = Math.max(t, 0);
      d = Math.min(d, window.innerWidth);
      b = Math.min(b, window.innerHeight);
      const v = { left: l, top: t, width: Math.max(0, d - l), height: Math.max(0, b - t) };
      setCaixa((p: Retangulo | null) => (mesmoRet(p, c) ? p : c));
      setVisivel((p: Retangulo | null) => (mesmoRet(p, v) ? p : v));
      raf = requestAnimationFrame(medir);
    };
    medir();
    return () => cancelAnimationFrame(raf);
  }, [moldura]);

  // Tamanho natural (de novo quando a imagem é trocada).
  useEffect(() => {
    const el = img.current;
    if (!el) return;
    const ler = () => {
      if (el.naturalWidth && el.naturalHeight) setNat({ w: el.naturalWidth, h: el.naturalHeight });
    };
    ler();
    el.addEventListener('load', ler);
    return () => el.removeEventListener('load', ler);
  }, [img, src]);

  // Ao abrir: mostra a moldura inteira, foca "Concluído" e esconde a dica depois de um tempo.
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    moldura.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const foco = window.setTimeout(() => raiz.current?.querySelector<HTMLElement>('.ap-aj-ok')?.focus({ preventScroll: true }), 40);
    const some = window.setTimeout(() => setDica(false), 2800);
    document.documentElement.classList.add('ap-ajustando');
    return () => {
      document.documentElement.classList.remove('ap-ajustando');
      window.clearTimeout(foco);
      window.clearTimeout(some);
      if (antes && document.contains(antes)) antes.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const g: Geo | null = caixa && nat && caixa.width > 0 && caixa.height > 0 ? { W: caixa.width, H: caixa.height, nw: nat.w, nh: nat.h } : null;
  const ultimo = useRef(null) as { current: { g: Geo | null; valor: AjusteImagem; caixa: Retangulo | null; onMudar: (a: AjusteImagem) => void; onFim: (aplicar: boolean) => void } | null };
  ultimo.current = { g, valor, caixa, onMudar, onFim };

  // Rolagem: pinça/⌘ amplia no ponto do cursor; dois dedos arrastam. (Ouvinte nativo para poder impedir a rolagem da página.)
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      const u = ultimo.current;
      if (!u?.g || !u.caixa) return;
      setDica(false);
      if (e.ctrlKey || e.metaKey) {
        u.onMudar(ampliar(u.g, u.valor, u.valor.zoom * Math.exp(-e.deltaY * 0.01), e.clientX - u.caixa.left, e.clientY - u.caixa.top));
      } else {
        const p = posicao(u.g, u.valor);
        u.onMudar(deslocar(u.g, u.valor.zoom, p.L - e.deltaX, p.T - e.deltaY, u.valor));
      }
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, []);

  // Teclado: Esc cancela, Enter aplica, setas movem, +/− ampliam. Nenhum atalho do editor passa daqui.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const u = ultimo.current;
      if (!u || e.key === 'Tab') return;
      const alvo = e.target as HTMLElement | null;
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        u.onFim(false);
        return;
      }
      if (e.key === 'Enter') {
        if (alvo?.closest?.('.ap-aj-barra button')) return;
        e.preventDefault();
        u.onFim(true);
        return;
      }
      if (alvo?.matches?.('input[type="range"]') && e.key.startsWith('Arrow')) return;
      if (!u.g) return;
      const passo = e.shiftKey ? 24 : 4;
      const mov = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] } as Record<string, number[]>;
      if (mov[e.key]) {
        e.preventDefault();
        setDica(false);
        const p = posicao(u.g, u.valor);
        u.onMudar(deslocar(u.g, u.valor.zoom, p.L + mov[e.key][0], p.T + mov[e.key][1], u.valor));
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        u.onMudar(ampliar(u.g, u.valor, u.valor.zoom + 0.1));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        u.onMudar(ampliar(u.g, u.valor, u.valor.zoom - 0.1));
      } else if (e.metaKey || e.ctrlKey) {
        e.preventDefault();
      }
    };
    document.addEventListener('keydown', tecla, true);
    return () => document.removeEventListener('keydown', tecla, true);
  }, []);

  const dentro = (x: number, y: number) => !!visivel && x >= visivel.left && x <= visivel.left + visivel.width && y >= visivel.top && y <= visivel.top + visivel.height;

  const aoPressionar = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (e.button !== 0 || (e.target as HTMLElement).closest('.ap-aj-barra') || !g) return;
    e.preventDefault();
    const p = posicao(g, valor);
    arrasto.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, L: p.L, T: p.T, moveu: false, dentro: dentro(e.clientX, e.clientY) };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const aoMover = (e: React.PointerEvent) => {
    const a = arrasto.current;
    if (!a || a.id !== e.pointerId || !g) return;
    const dx = e.clientX - a.x0;
    const dy = e.clientY - a.y0;
    if (!a.moveu) {
      if (Math.hypot(dx, dy) < 3) return;
      a.moveu = true;
      setArrastando(true);
      setDica(false);
    }
    onMudar(deslocar(g, valor.zoom, a.L + dx, a.T + dy, valor));
  };
  const aoSoltar = (e: React.PointerEvent) => {
    const a = arrasto.current;
    if (!a || a.id !== e.pointerId) return;
    arrasto.current = null;
    setArrastando(false);
    // Clique (sem arrastar) fora da moldura: aplica e sai, como no Keynote.
    if (!a.moveu && !a.dentro) onFim(true);
  };

  const p = g ? posicao(g, valor) : null;
  const fora = caixa && p ? { left: caixa.left + p.L, top: caixa.top + p.T } : null;
  // Só a parte de fora da moldura (furo "evenodd" no lugar da parte visível).
  const furo =
    fora && p && visivel
      ? `path(evenodd, 'M0 0H${p.S}V${p.A}H0Z M${visivel.left - fora.left} ${visivel.top - fora.top}h${visivel.width}v${visivel.height}h${-visivel.width}Z')`
      : undefined;
  const ref = visivel && visivel.width > 0 ? visivel : caixa;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const barra = ref ? { left: limitar(ref.left + ref.width / 2, Math.min(240, vw / 2), Math.max(vw - 240, vw / 2)), top: limitar(ref.top + ref.height + 14, 14, vh - 62) } : { left: vw / 2, top: vh - 62 };
  const pct = Math.round(valor.zoom * 100);

  return createPortal(
    <div
      ref={raiz}
      className={`ap ap-aj${arrastando ? ' is-arrastando' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Recortar e posicionar a imagem"
      onPointerDown={aoPressionar}
      onPointerMove={aoMover}
      onPointerUp={aoSoltar}
      onPointerCancel={aoSoltar}
      onClick={parar}
      onDoubleClick={parar}
      onMouseDown={parar}
      onContextMenu={parar}
      onDragOver={parar}
      onDrop={parar}
      onKeyDown={parar}
    >
      {visivel && <div className="ap-aj-veu" style={{ left: visivel.left, top: visivel.top, width: visivel.width, height: visivel.height }} />}
      {fora && p && <img className="ap-aj-fora" src={src} alt="" draggable={false} style={{ left: fora.left, top: fora.top, width: p.S, height: p.A, clipPath: furo }} />}
      {visivel && (
        <div className="ap-aj-moldura" style={{ left: visivel.left, top: visivel.top, width: visivel.width, height: visivel.height }}>
          <span className="ap-aj-grade" aria-hidden="true" />
          <span className={`ap-aj-dica${dica ? '' : ' is-oculta'}`} aria-hidden="true">
            <Move size={15} />
            Arraste para posicionar
          </span>
        </div>
      )}
      <div className="ap-aj-barra" style={{ left: barra.left, top: barra.top }}>
        <span className="ap-aj-zoom">
          <IconeImagem size={13} aria-hidden="true" />
          <input
            type="range"
            min={100}
            max={ZOOM_MAXIMO * 100}
            step={1}
            value={pct}
            aria-label="Ampliar a imagem"
            aria-valuetext={`${pct}%`}
            style={{ '--p': `${((valor.zoom - 1) / (ZOOM_MAXIMO - 1)) * 100}%` } as React.CSSProperties}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              if (!g) return;
              setDica(false);
              onMudar(ampliar(g, valor, Number(e.target.value) / 100));
            }}
          />
          <IconeImagem size={18} aria-hidden="true" />
          <output>{pct}%</output>
        </span>
        <span className="ap-aj-sep" aria-hidden="true" />
        {onTrocar && (
          <Botao variante="texto" Icone={ImageUp} onClick={onTrocar}>
            Trocar
          </Botao>
        )}
        <Botao variante="texto" Icone={RotateCcw} disabled={mesmoAjuste(valor, padrao)} onClick={() => onMudar(padrao)}>
          Redefinir
        </Botao>
        <button type="button" className="ap-btn is-primario ap-aj-ok" onClick={() => onFim(true)}>
          Concluído
        </button>
      </div>
    </div>,
    document.body,
  );
}
