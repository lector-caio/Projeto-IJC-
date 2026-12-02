import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bold, Eraser, Italic, Link2, Underline } from 'lucide-react';
import { FONTES_DISPONIVEIS } from '../vitrineStore';
import { Escolha, SeletorCor, normalizarCor } from './ApUi';

/**
 * Barra de estilo de um elemento da seção (estilo Apple, flutuando sobre ele):
 * - texto: fonte, negrito, itálico, sublinhado e cor (com conta-gotas);
 * - ícone (SVG): só a cor.
 * Com um trecho selecionado durante a edição, vale só para o trecho.
 */

export interface AlvoEstilo {
  el: Element;
  /** Trecho selecionado dentro do texto em edição. */
  faixa?: Range;
  icone: boolean;
}

export type AcaoEstilo = { tipo: 'negrito' | 'italico' | 'sublinhado' } | { tipo: 'cor' | 'fundo' | 'fonte' | 'hover'; valor: string };

const FORMAS = 'path,circle,ellipse,rect,line,polyline,polygon,text,tspan,use';
const corPlana = (v: string) => !!v && v !== 'none' && !v.startsWith('url(');

/** O botão que contém o texto (até 3 níveis acima), se houver: ganha a "Cor do botão". */
export function botaoDe(el: Element): HTMLElement | null {
  let n: Element | null = el;
  for (let i = 0; n && i < 4; i++, n = n.parentElement) {
    if (!(n instanceof HTMLElement)) continue;
    const cls = typeof n.className === 'string' ? n.className : '';
    if (n.localName === 'button' || /(^|[\s_-])(btn|bt|botao|button|cta)([\s_-]|$)/i.test(cls) || (n.localName === 'a' && getComputedStyle(n).backgroundColor !== 'rgba(0, 0, 0, 0)')) return n;
  }
  return null;
}

/** Cor de fundo visível de um botão (ou a primeira cor de um degradê). */
function fundoDe(b: HTMLElement): string {
  // A cor definida aqui vence (o computado pode estar no meio de uma transição).
  if (b.style.backgroundColor) return b.style.backgroundColor;
  const cs = getComputedStyle(b);
  if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)') return cs.backgroundColor;
  return /rgba?\([^)]*\)|#[0-9a-f]{3,8}/i.exec(cs.backgroundImage)?.[0] ?? '#ffffff';
}

/** Elemento de onde lemos o estado (início do trecho, ou o próprio elemento). */
export function baseDoAlvo(a: AlvoEstilo): Element {
  if (!a.faixa) return a.el;
  const n = a.faixa.startContainer;
  return (n.nodeType === 1 ? (n as Element) : n.parentElement) ?? a.el;
}

function corDoIcone(svg: Element): string {
  for (const f of [svg, ...Array.from(svg.querySelectorAll(FORMAS))]) {
    const cs = getComputedStyle(f);
    if (corPlana(cs.fill) && f !== svg) return cs.fill;
    if (corPlana(cs.stroke) && f !== svg) return cs.stroke;
  }
  return getComputedStyle(svg).color;
}

export function lerEstado(a: AlvoEstilo) {
  const base = baseDoAlvo(a);
  const cs = getComputedStyle(base);
  const inline = (base as HTMLElement).style?.fontFamily || cs.fontFamily || '';
  const fam = inline.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
  const fonte = FONTES_DISPONIVEIS.find((f) => f.nome.replace(' (Padrão)', '').toLowerCase() === fam)?.id ?? '';
  return {
    negrito: Number(cs.fontWeight) >= 600,
    italico: cs.fontStyle === 'italic',
    sublinhado: cs.textDecorationLine.includes('underline'),
    cor: normalizarCor((a.el as HTMLElement).style?.color && !a.faixa ? (a.el as HTMLElement).style.color : a.icone ? corDoIcone(a.el) : (base as HTMLElement).style?.color || cs.color) ?? '#000000',
    fonte,
    fundo: (() => {
      const b = a.icone ? null : botaoDe(a.el);
      return b ? normalizarCor(fundoDe(b)) ?? '#FFFFFF' : null;
    })(),
  };
}

/** Aplica no DOM (sem gravar). Devolve a nova faixa quando o trecho foi embrulhado num span. */
export function aplicarEstilo(a: AlvoEstilo, acao: AcaoEstilo): Range | undefined {
  if (a.icone) {
    if (acao.tipo !== 'cor') return;
    const svg = a.el as SVGElement;
    svg.style.color = acao.valor;
    for (const f of Array.from(svg.querySelectorAll(FORMAS)) as SVGElement[]) {
      const cs = getComputedStyle(f);
      if (corPlana(cs.fill)) f.style.fill = acao.valor;
      if (corPlana(cs.stroke)) f.style.stroke = acao.valor;
    }
    return;
  }
  if (acao.tipo === 'fundo') {
    const b = botaoDe(a.el);
    if (b) b.style.background = acao.valor;
    return;
  }
  const est = lerEstado(a);
  const decl: Partial<CSSStyleDeclaration> =
    acao.tipo === 'negrito'
      ? { fontWeight: est.negrito ? '400' : '700' }
      : acao.tipo === 'italico'
        ? { fontStyle: est.italico ? 'normal' : 'italic' }
        : acao.tipo === 'sublinhado'
          ? { textDecoration: est.sublinhado ? 'none' : 'underline' }
          : acao.tipo === 'cor'
            ? { color: acao.valor }
            : { fontFamily: FONTES_DISPONIVEIS.find((f) => f.id === (acao as { valor: string }).valor)?.familia ?? '' };

  const r = a.faixa;
  if (!r || r.collapsed) {
    Object.assign((a.el as HTMLElement).style, decl);
    return;
  }
  // Trecho: reaproveita o span que já envolve exatamente o trecho; senão, cria um.
  const c = r.commonAncestorContainer;
  const cand = (c.nodeType === 1 ? (c as Element) : c.parentElement) as HTMLElement | null;
  if (cand && cand.localName === 'span' && cand.textContent === r.toString() && cand !== a.el) {
    Object.assign(cand.style, decl);
    return;
  }
  const span = document.createElement('span');
  Object.assign(span.style, decl);
  span.appendChild(r.extractContents());
  r.insertNode(span);
  const nova = document.createRange();
  nova.selectNodeContents(span);
  return nova;
}

const OPCOES_FONTE = [{ valor: '', rotulo: 'Fonte da seção' }, ...FONTES_DISPONIVEIS.map((f) => ({ valor: f.id, rotulo: f.nome.replace(' (Padrão)', '') }))];

export function BarraEstilo({
  alvo,
  onAcao,
  corHover,
  corAtual,
  fundoAtual,
  gradiente,
  onRemoverDestaque,
  link,
  ancora,
  chave,
}: {
  alvo: AlvoEstilo;
  onAcao: (a: AcaoEstilo) => void;
  /** Cor ao passar o mouse (textos dos cartões); ausente = sem essa opção. */
  corHover?: string;
  /** Cor guardada do texto (pode ser um degradê, que o navegador não devolve como cor). */
  corAtual?: string;
  /** Cor guardada do botão (idem). */
  fundoAtual?: string;
  /** O seletor oferece degradê. */
  gradiente?: boolean;
  /** Trecho em destaque no título: botão para tirar o destaque. */
  onRemoverDestaque?: () => void;
  /** Textos de botão e de link: para onde levam (editado aqui mesmo). */
  link?: { valor: string; onChange: (url: string) => void };
  /** Retângulo a seguir (lido depois de cada atualização da página, ex.: o trecho em destaque). */
  ancora?: () => DOMRect | null;
  /** Identidade do texto (ex.: seção + campo): só trocar de texto fecha o seletor aberto. */
  chave?: string;
}) {
  const ref = useRef(null) as { current: HTMLDivElement | null };
  const [corAberta, setCorAberta] = useState(null) as ['texto' | 'fundo' | 'hover' | 'link' | null, (c: 'texto' | 'fundo' | 'hover' | 'link' | null) => void];
  const [, setTique] = useState(0) as [number, (f: (n: number) => number) => void];
  const [pos, setPos] = useState(null) as [{ top: number; left: number; anel: DOMRect; abaixo: boolean } | null, (p: { top: number; left: number; anel: DOMRect; abaixo: boolean } | null) => void];

  // Outro texto: fecha o seletor. O mesmo texto entrando/saindo da edição troca o elemento, mas não fecha.
  useEffect(() => setCorAberta(null), [chave ?? alvo.el]);

  useLayoutEffect(() => {
    const medir = () => {
      const r = ancora?.() ?? (alvo.faixa && !alvo.faixa.collapsed ? alvo.faixa.getBoundingClientRect() : alvo.el.getBoundingClientRect());
      const w = ref.current?.offsetWidth ?? 260;
      const h = ref.current?.offsetHeight ?? 40;
      const abaixo = r.top - h - 12 < 64;
      const top = abaixo ? r.bottom + 10 : r.top - h - 10;
      const left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12));
      setPos({ top, left, anel: r, abaixo });
    };
    medir();
    document.addEventListener('scroll', medir, true);
    window.addEventListener('resize', medir);
    return () => {
      document.removeEventListener('scroll', medir, true);
      window.removeEventListener('resize', medir);
    };
  }, [alvo, corAberta]);

  const lido = lerEstado(alvo);
  const est = { ...lido, cor: corAtual ?? lido.cor, fundo: lido.fundo ? (fundoAtual ?? lido.fundo) : null };
  const agir = (a: AcaoEstilo) => {
    onAcao(a);
    setTique((n) => n + 1);
  };
  /** Botões não tiram o foco do texto em edição (a seleção continua visível). */
  const semFoco = (e: React.MouseEvent) => e.preventDefault();

  return createPortal(
    <>
      {pos && <span className="ap-eb-anel" aria-hidden="true" style={{ top: pos.anel.top - 3, left: pos.anel.left - 3, width: pos.anel.width + 6, height: pos.anel.height + 6 }} />}
      <div
        ref={ref}
        className={`ap ap-eb${pos && pos.top > 300 ? ' is-pop-cima' : ''}`}
        role="toolbar"
        aria-label={alvo.icone ? 'Estilo do ícone' : 'Estilo do texto'}
        style={pos ? { top: pos.top, left: pos.left } : { top: -9999, left: -9999 }}
      >
        {!alvo.icone && (
          <>
            <Escolha rotulo="Fonte" valor={est.fonte} opcoes={OPCOES_FONTE} onChange={(v) => agir({ tipo: 'fonte', valor: v })} />
            <span className="ed-barra-sep" aria-hidden="true" />
            <button type="button" className={`ed-bt${est.negrito ? ' is-on' : ''}`} aria-label="Negrito" aria-pressed={est.negrito} data-tip="Negrito" onMouseDown={semFoco} onClick={() => agir({ tipo: 'negrito' })}>
              <Bold size={15} aria-hidden="true" />
            </button>
            <button type="button" className={`ed-bt${est.italico ? ' is-on' : ''}`} aria-label="Itálico" aria-pressed={est.italico} data-tip="Itálico" onMouseDown={semFoco} onClick={() => agir({ tipo: 'italico' })}>
              <Italic size={15} aria-hidden="true" />
            </button>
            <button type="button" className={`ed-bt${est.sublinhado ? ' is-on' : ''}`} aria-label="Sublinhado" aria-pressed={est.sublinhado} data-tip="Sublinhado" onMouseDown={semFoco} onClick={() => agir({ tipo: 'sublinhado' })}>
              <Underline size={15} aria-hidden="true" />
            </button>
            <span className="ed-barra-sep" aria-hidden="true" />
          </>
        )}
        <button type="button" className={`ed-bt ap-eb-cor${corAberta === 'texto' ? ' is-on' : ''}`} aria-label="Cor" aria-expanded={corAberta === 'texto'} data-tip={est.fundo ? 'Cor do texto' : 'Cor'} onMouseDown={semFoco} onClick={() => setCorAberta(corAberta === 'texto' ? null : 'texto')}>
          <span style={{ background: est.cor }} aria-hidden="true" />
        </button>
        {est.fundo && (
          <button type="button" className={`ed-bt ap-eb-cor is-fundo${corAberta === 'fundo' ? ' is-on' : ''}`} aria-label="Cor do botão" aria-expanded={corAberta === 'fundo'} data-tip="Cor do botão" onMouseDown={semFoco} onClick={() => setCorAberta(corAberta === 'fundo' ? null : 'fundo')}>
            <span style={{ background: est.fundo }} aria-hidden="true" />
          </button>
        )}
        {corHover && (
          <button type="button" className={`ed-bt ap-eb-cor is-hover${corAberta === 'hover' ? ' is-on' : ''}`} aria-label="Cor ao passar o mouse" aria-expanded={corAberta === 'hover'} data-tip="Cor ao passar o mouse" onMouseDown={semFoco} onClick={() => setCorAberta(corAberta === 'hover' ? null : 'hover')}>
            <span style={{ background: corHover }} aria-hidden="true" />
          </button>
        )}
        {link && (
          <>
            <span className="ed-barra-sep" aria-hidden="true" />
            <button type="button" className={`ed-bt${corAberta === 'link' ? ' is-on' : ''}${link.valor ? ' tem-link' : ''}`} aria-label="Link" aria-expanded={corAberta === 'link'} data-tip={link.valor ? `Link: ${link.valor}` : 'Adicionar link'} onMouseDown={semFoco} onClick={() => setCorAberta(corAberta === 'link' ? null : 'link')}>
              <Link2 size={15} aria-hidden="true" />
            </button>
          </>
        )}
        {onRemoverDestaque && (
          <>
            <span className="ed-barra-sep" aria-hidden="true" />
            <button type="button" className="ed-bt" aria-label="Tirar o destaque" data-tip="Tirar o destaque" onMouseDown={semFoco} onClick={onRemoverDestaque}>
              <Eraser size={15} aria-hidden="true" />
            </button>
          </>
        )}
        {corAberta && (
          <div className={`ap-eb-pop${corAberta === 'link' ? ' is-link' : ''}`}>
            {corAberta === 'link' && link ? (
              <CampoLink key="link" valor={link.valor} onChange={link.onChange} onFechar={() => setCorAberta(null)} />
            ) : corAberta === 'hover' && corHover ? (
              <React.Fragment key="hover"><SeletorCor valor={corHover} rotulo="Cor ao passar o mouse" onChange={(hex) => agir({ tipo: 'hover', valor: hex })} /></React.Fragment>
            ) : corAberta === 'fundo' && est.fundo ? (
              <React.Fragment key="fundo"><SeletorCor valor={est.fundo} rotulo="Cor do botão" gradiente={gradiente} onChange={(hex) => agir({ tipo: 'fundo', valor: hex })} /></React.Fragment>
            ) : (
              <React.Fragment key="texto"><SeletorCor valor={est.cor} rotulo={alvo.icone ? 'Cor do ícone' : onRemoverDestaque ? 'Cor do destaque' : 'Cor do texto'} gradiente={gradiente && !alvo.icone} onChange={(hex) => agir({ tipo: 'cor', valor: hex })} /></React.Fragment>
            )}
          </div>
        )}
      </div>
    </>,
    document.body,
  );
}

/** Campo do link do botão: grava ao digitar; Enter ou Esc fecham. */
function CampoLink({ valor, onChange, onFechar }: { valor: string; onChange: (url: string) => void; onFechar: () => void; key?: string }) {
  const [texto, setTexto] = useState(valor);
  const ref = useRef(null) as { current: HTMLInputElement | null };
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  return (
    <div className="ap-eb-link">
      <label className="ap-eb-link-t" htmlFor="ap-eb-link-in">Link</label>
      <input
        id="ap-eb-link-in"
        ref={ref}
        className="ap-campo"
        type="text"
        inputMode="url"
        spellCheck={false}
        autoComplete="off"
        placeholder="https://… ou /trilhas"
        value={texto}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setTexto(e.target.value);
          onChange(e.target.value.trim());
        }}
        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'Enter' || e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onFechar();
          }
        }}
      />
      {texto && (
        <button
          type="button"
          className="ap-eb-link-x"
          onClick={() => {
            setTexto('');
            onChange('');
            ref.current?.focus();
          }}
        >
          Remover link
        </button>
      )}
    </div>
  );
}
