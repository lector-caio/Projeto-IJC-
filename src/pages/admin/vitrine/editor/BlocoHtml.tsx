import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Monitor, Smartphone, Tablet, X } from 'lucide-react';
import type { BlocoHtml } from '../vitrineStore';
import { Botao, Escolha, Segmento } from './ApUi';
import { sanitizarCss, sanitizarHtmlSecao } from './htmlSeguro';
import { BarraEstilo, aplicarEstilo, type AcaoEstilo, type AlvoEstilo } from './BarraEstilo';

/**
 * Seção "HTML e CSS".
 * - HtmlBloco: o código da seção num Shadow DOM (estilo isolado nos dois sentidos), sempre higienizado.
 *   No editor (`ed`), dois cliques num texto editam aquele texto ali mesmo, como no resto da vitrine;
 *   links não navegam. Um clique num texto ou ícone seleciona e abre a barra de estilo (fonte, negrito,
 *   itálico, sublinhado, cor); com um trecho selecionado durante a edição, o estilo vale só para o trecho.
 * - EditorHtml: folha grande para o código completo (HTML | CSS), com prévia ao vivo em três larguras
 *   de tela e modelos prontos para começar.
 */

/**
 * Base de cada seção: a raiz interna é um contêiner (para @container) e herda fonte e cores da vitrine.
 * Tudo em :where() (especificidade zero): qualquer regra do autor vence a base.
 */
const CSS_BASE = `
:where(.vh-raiz) { position: relative; container-type: inline-size; color: var(--vv-ink, #101828); font-family: inherit; line-height: 1.5; -webkit-font-smoothing: antialiased; }
:where(.vh-raiz *, .vh-raiz *::before, .vh-raiz *::after) { box-sizing: border-box; }
:where(.vh-raiz) :where(img) { max-width: 100%; height: auto; }
:where(.vh-raiz) :where(a) { color: var(--vv-accent, #f66b0a); }
.vh-raiz [contenteditable] { outline: 2px solid rgba(0, 113, 227, 0.6); outline-offset: 4px; border-radius: 4px; cursor: text; }
`;

const TEXTO = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,caption,td,th,label,button,summary,a,span,strong,em,b,i,small,q,cite,time,mark,div';
const BLOCO_DE_TEXTO = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,caption,td,th,label,button,summary';
const XHTML = 'http://www.w3.org/1999/xhtml';
const temTextoProprio = (el: Element) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && !!n.textContent?.trim());
const naBarra = (caminho: EventTarget[]) => caminho.some((n) => n instanceof Element && n.classList.contains('ap-eb'));
const pegandoCor = () => document.documentElement.hasAttribute('data-ap-conta-gotas');

/** Trecho selecionado dentro do Shadow DOM (Chrome: sr.getSelection; Safari/Firefox: getComposedRanges). */
function faixaNoShadow(sr: ShadowRoot): Range | null {
  const s = (sr as unknown as { getSelection?: () => Selection | null }).getSelection?.();
  if (s && s.rangeCount) return s.getRangeAt(0);
  const d = document.getSelection() as (Selection & { getComposedRanges?: (...a: unknown[]) => StaticRange[] }) | null;
  if (!d) return null;
  if (d.getComposedRanges) {
    let lista: StaticRange[] = [];
    try {
      lista = d.getComposedRanges({ shadowRoots: [sr] });
    } catch {
      try {
        lista = d.getComposedRanges(sr);
      } catch {
        /* sem suporte */
      }
    }
    if (lista[0]) {
      const r = document.createRange();
      r.setStart(lista[0].startContainer, lista[0].startOffset);
      r.setEnd(lista[0].endContainer, lista[0].endOffset);
      return r;
    }
  }
  return d.rangeCount ? d.getRangeAt(0) : null;
}

function selecionar(r: Range) {
  const s = document.getSelection();
  if (!s) return;
  s.removeAllRanges();
  s.addRange(r);
}

export function HtmlBloco({ b, ed }: { b: Pick<BlocoHtml, 'html' | 'css' | 'largura'>; ed?: { set: (patch: Partial<BlocoHtml>, chave?: string) => void } }) {
  const host = useRef(null) as { current: HTMLDivElement | null };
  const edRef = useRef(ed);
  edRef.current = ed;
  const htmlRef = useRef(b.html);
  htmlRef.current = b.html;
  const editavel = !!ed;
  /** Texto ou ícone selecionado (barra de estilo). */
  const [alvo, setAlvo] = useState(null) as [AlvoEstilo | null, (a: AlvoEstilo | null) => void];
  /** O que está montado no Shadow DOM: se a gravação veio daqui, o DOM já está certo e não remonta. */
  const noDom = useRef({ html: null as string | null, css: null as string | null });
  /** Texto em edição agora (o estilo é gravado ao sair da edição). */
  const editandoRef = useRef(null) as { current: HTMLElement | null };

  // Monta (ou remonta) o conteúdo isolado.
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const sr = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
    if (sr.querySelector('.vh-raiz') && noDom.current.html === b.html && noDom.current.css === b.css) return;
    noDom.current = { html: b.html, css: b.css };
    setAlvo(null);
    const base = document.createElement('style');
    base.textContent = CSS_BASE;
    const estilo = document.createElement('style');
    estilo.textContent = sanitizarCss(b.css);
    const raiz = document.createElement('div');
    raiz.className = 'vh-raiz';
    raiz.innerHTML = sanitizarHtmlSecao(b.html);
    sr.replaceChildren(base, estilo, raiz);
  }, [b.html, b.css]);

  // Editor: dois cliques editam um texto; links não navegam.
  useEffect(() => {
    const sr = host.current?.shadowRoot;
    if (!sr || !editavel) return;
    let ativo: HTMLElement | null = null;
    let encerrarAtual: ((salvar: boolean) => void) | null = null;

    const editar = (el: HTMLElement) => {
      if (ativo === el) return;
      encerrarAtual?.(true);
      ativo = el;
      editandoRef.current = el;
      const original = el.innerHTML;
      let feito = false;
      try {
        el.contentEditable = 'plaintext-only';
      } catch {
        el.contentEditable = 'true';
      }
      if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
      el.focus();
      const sair = (salvar: boolean) => {
        if (feito) return;
        feito = true;
        ativo = null;
        editandoRef.current = null;
        encerrarAtual = null;
        document.removeEventListener('selectionchange', aoSelecionar);
        el.removeEventListener('keydown', tecla, true);
        el.removeEventListener('blur', aoSair);
        document.removeEventListener('pointerdown', foraDoTexto, true);
        el.removeAttribute('contenteditable');
        if (!salvar) {
          el.innerHTML = original;
          return;
        }
        const raiz = sr.querySelector('.vh-raiz');
        if (!raiz) return;
        const novo = sanitizarHtmlSecao(raiz.innerHTML);
        if (novo !== sanitizarHtmlSecao(htmlRef.current)) {
          noDom.current.html = novo;
          edRef.current?.set({ html: novo }, 'html-texto');
        }
      };
      // Trecho selecionado no texto em edição: a barra passa a valer só para ele.
      const aoSelecionar = () => {
        const r = faixaNoShadow(sr);
        if (!r || !el.contains(r.commonAncestorContainer)) return;
        setAlvo({ el, icone: false, faixa: r.collapsed ? undefined : r.cloneRange() });
      };
      const tecla = (e: KeyboardEvent) => {
        // Nada de atalhos do editor (Delete, ⌘Z…) enquanto se escreve aqui.
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          sair(false);
          el.blur();
        } else if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          el.blur();
        } else if ((e.metaKey || e.ctrlKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
          e.preventDefault();
          const r = faixaNoShadow(sr);
          const tipo = ({ b: 'negrito', i: 'italico', u: 'sublinhado' } as const)[e.key.toLowerCase() as 'b' | 'i' | 'u'];
          const a: AlvoEstilo = { el, icone: false, faixa: r && !r.collapsed && el.contains(r.commonAncestorContainer) ? r : undefined };
          const nova = aplicarEstilo(a, { tipo });
          if (nova) selecionar(nova);
          setAlvo({ ...a, faixa: nova ?? a.faixa });
        }
      };
      const aoSair = () => sair(true);
      // Clique fora do texto também encerra (mesmo se o navegador não disparar o blur).
      const foraDoTexto = (e: PointerEvent) => {
        const c = e.composedPath();
        if (!c.includes(el) && !naBarra(c) && !pegandoCor()) sair(true);
      };
      encerrarAtual = sair;
      el.addEventListener('keydown', tecla, true);
      el.addEventListener('blur', aoSair);
      document.addEventListener('pointerdown', foraDoTexto, true);
      document.addEventListener('selectionchange', aoSelecionar);
      setAlvo({ el, icone: false });
    };

    const aoDuplo = (ev: Event) => {
      const caminho = ev.composedPath();
      let alvo = caminho.find((n) => n instanceof HTMLElement && n.namespaceURI === XHTML && n.matches(TEXTO) && temTextoProprio(n)) as HTMLElement | undefined;
      if (!alvo || alvo.classList.contains('vh-raiz')) return;
      // Num trecho dentro de um parágrafo (strong, span…), edita o parágrafo inteiro.
      const bloco = alvo.closest(BLOCO_DE_TEXTO);
      if (bloco instanceof HTMLElement && sr.contains(bloco)) alvo = bloco;
      ev.stopPropagation();
      editar(alvo);
    };
    const aoClicar = (ev: Event) => {
      const caminho = ev.composedPath();
      if (caminho.some((n) => n instanceof HTMLAnchorElement)) ev.preventDefault();
      if (ativo && caminho.includes(ativo)) return;
      // Um clique seleciona o ícone ou o texto (o menor elemento com texto próprio) e abre a barra de estilo.
      const svg = caminho.find((n) => n instanceof SVGSVGElement) as SVGSVGElement | undefined;
      const texto = caminho.find((n) => n instanceof HTMLElement && n.namespaceURI === XHTML && n.matches(TEXTO) && temTextoProprio(n) && !n.classList.contains('vh-raiz')) as HTMLElement | undefined;
      if (svg && (!texto || texto.contains(svg))) setAlvo({ el: svg, icone: true });
      else setAlvo(texto ? { el: texto, icone: false } : null);
    };
    // Clique fora da seção (e fora da barra) tira a seleção.
    const aoTocarFora = (e: PointerEvent) => {
      const c = e.composedPath();
      if (!c.includes(sr.host) && !naBarra(c) && !pegandoCor()) setAlvo(null);
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !ativo) setAlvo(null);
    };
    document.addEventListener('pointerdown', aoTocarFora, true);
    document.addEventListener('keydown', aoTeclar);
    sr.addEventListener('dblclick', aoDuplo);
    sr.addEventListener('click', aoClicar, true);
    return () => {
      encerrarAtual?.(false);
      sr.removeEventListener('dblclick', aoDuplo);
      sr.removeEventListener('click', aoClicar, true);
      document.removeEventListener('pointerdown', aoTocarFora, true);
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [editavel, b.html, b.css]);

  /** Aplica o estilo; fora da edição grava na hora (durante a edição, grava ao sair dela). */
  const aoEstilo = (acao: AcaoEstilo) => {
    if (!alvo) return;
    const nova = aplicarEstilo(alvo, acao);
    if (nova) {
      if (editandoRef.current) selecionar(nova);
      setAlvo({ ...alvo, faixa: nova });
    }
    if (editandoRef.current) return;
    const raiz = host.current?.shadowRoot?.querySelector('.vh-raiz');
    if (!raiz) return;
    const novo = sanitizarHtmlSecao(raiz.innerHTML);
    noDom.current.html = novo;
    edRef.current?.set({ html: novo }, `html-estilo-${acao.tipo}`);
  };

  return (
    <>
      <div ref={host} className={`bx-html is-${b.largura}${editavel ? ' is-ed' : ''}`} title={editavel ? 'Um clique seleciona · dois cliques editam o texto · código em Ajustes' : undefined} />
      {alvo && alvo.el.isConnected && <BarraEstilo alvo={alvo} onAcao={aoEstilo} />}
    </>
  );
}

// ── Modelos para começar ─────────────────────────────────────────────
export interface ModeloHtml {
  id: string;
  nome: string;
  largura: BlocoHtml['largura'];
  html: string;
  css: string;
}

const sol = (classe = 'sol') => `<svg class="${classe}" viewBox="0 0 120 120" aria-hidden="true">
    <g class="raios">${[0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<rect x="56" y="4" width="8" height="20" rx="4"${g ? ` transform="rotate(${g} 60 60)"` : ''} />`).join('')}</g>
    <circle cx="60" cy="60" r="24" />
  </svg>`;

export const MODELOS_HTML: ModeloHtml[] = [
  {
    id: 'sol',
    nome: 'Sol animado',
    largura: 'conteudo',
    html: `<section class="destaque">
  ${sol()}
  <div>
    <p class="selo">Nosso compromisso</p>
    <h2>Um título que resume a sua mensagem</h2>
    <p>Uma frase de apoio, curta e direta, que convida a continuar.</p>
  </div>
</section>`,
    css: `.destaque { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 36px; padding: 48px 56px; border-radius: 28px; background: var(--vv-card); box-shadow: 0 0 0 1px var(--vv-border); }
.sol { width: 128px; height: 128px; fill: var(--vv-accent); }
.raios { transform-origin: 60px 60px; animation: girar 30s linear infinite; }
.selo { margin: 0; font-size: 13px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--vv-accent); }
h2 { margin: 8px 0 0; font-size: clamp(26px, 4.4cqi, 42px); line-height: 1.08; letter-spacing: -0.02em; color: var(--vv-title); }
p { margin: 12px 0 0; max-width: 56ch; font-size: 17px; line-height: 1.55; color: var(--vv-ink-2); }
@keyframes girar { to { transform: rotate(360deg); } }
@container (max-width: 620px) { .destaque { grid-template-columns: 1fr; justify-items: center; padding: 36px 24px; text-align: center; } }
@media (prefers-reduced-motion: reduce) { .raios { animation: none; } }`,
  },
  {
    id: 'ondas',
    nome: 'Ondas (divisória)',
    largura: 'tela',
    html: `<div class="ondas" aria-hidden="true">
  <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
    <path class="o1" d="M0 34 C 180 4, 360 4, 540 30 S 900 58, 1080 30 S 1320 6, 1440 26" />
    <path class="o2" d="M0 40 C 200 16, 380 14, 560 36 S 920 60, 1100 36 S 1330 14, 1440 32" />
  </svg>
</div>`,
    css: `.ondas { height: 60px; }
svg { display: block; width: 100%; height: 100%; }
path { fill: none; stroke-width: 2.5; stroke-linecap: round; }
.o1 { stroke: var(--vv-accent); }
.o2 { stroke: var(--vv-title); opacity: .55; }`,
  },
  {
    id: 'linha-do-tempo',
    nome: 'Linha do tempo',
    largura: 'conteudo',
    html: `<section class="tempo">
  <h2>Nossa trajetória</h2>
  <ol>
    <li><strong>2010</strong><span>Começamos</span><p>O primeiro passo da história.</p></li>
    <li><strong>2015</strong><span>Crescemos</span><p>Novos times e novas cidades.</p></li>
    <li><strong>2020</strong><span>Reconhecimento</span><p>Uma conquista importante.</p></li>
    <li><strong>Hoje</strong><span>Seguimos</span><p>O que nos move daqui para a frente.</p></li>
  </ol>
</section>`,
    css: `.tempo { padding: 8px 0; }
h2 { margin: 0 0 32px; text-align: center; font-size: clamp(28px, 4cqi, 40px); letter-spacing: -0.02em; color: var(--vv-title); }
ol { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin: 0; padding: 0; list-style: none; }
ol::before { content: ""; position: absolute; top: 9px; left: 12%; right: 12%; height: 2px; background: var(--vv-border); }
li { position: relative; padding-top: 34px; text-align: center; }
li::before { content: ""; position: absolute; top: 0; left: 50%; width: 20px; height: 20px; margin-left: -10px; border-radius: 50%; background: var(--vv-accent); box-shadow: 0 0 0 6px color-mix(in srgb, var(--vv-accent) 18%, transparent); }
strong { display: block; font-size: 28px; color: var(--vv-accent); }
span { display: block; margin-top: 4px; font-weight: 600; color: var(--vv-title); }
p { margin: 6px auto 0; max-width: 24ch; font-size: 15px; color: var(--vv-ink-2); }
@container (max-width: 640px) {
  ol { grid-template-columns: 1fr; gap: 28px; }
  ol::before { top: 0; bottom: 0; left: 9px; right: auto; width: 2px; height: auto; }
  li { padding: 0 0 0 40px; text-align: left; }
  li::before { left: 0; margin-left: 0; }
  p { margin-left: 0; }
}`,
  },
  {
    id: 'selo',
    nome: 'Selo de certificação',
    largura: 'conteudo',
    html: `<section class="cert">
  <div class="selo" aria-hidden="true"><span>ISO</span><b>9001</b><small>Certificada</small></div>
  <div>
    <h2>Qualidade certificada</h2>
    <p>Explique o que a certificação garante para quem aprende e para quem é atendido.</p>
  </div>
</section>`,
    css: `.cert { display: flex; align-items: center; gap: 40px; padding: 40px 48px; border-radius: 28px; background: var(--vv-card); box-shadow: 0 0 0 1px var(--vv-border); }
.selo { flex: none; display: grid; place-items: center; align-content: center; width: 148px; height: 148px; border-radius: 34px; background: linear-gradient(150deg, var(--vv-accent), color-mix(in srgb, var(--vv-accent) 55%, #000)); color: #fff; text-align: center; box-shadow: 0 18px 40px -18px color-mix(in srgb, var(--vv-accent) 70%, #000); }
.selo span { font-size: 15px; font-weight: 600; letter-spacing: .2em; }
.selo b { font-size: 40px; line-height: 1; }
.selo small { margin-top: 6px; font-size: 11px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; opacity: .9; }
h2 { margin: 0; font-size: clamp(26px, 3.6cqi, 36px); color: var(--vv-title); }
p { margin: 10px 0 0; max-width: 52ch; color: var(--vv-ink-2); font-size: 17px; }
@container (max-width: 600px) { .cert { flex-direction: column; text-align: center; padding: 32px 24px; } }`,
  },
  {
    id: 'rodape',
    nome: 'Rodapé institucional',
    largura: 'tela',
    html: `<footer class="rodape">
  <div class="cols">
    <div class="marca">
      <strong>Sua empresa</strong>
      <p>Uma frase sobre o propósito da empresa.</p>
    </div>
    <nav><h3>Institucional</h3><a href="#">Quem somos</a><a href="#">Missão e valores</a><a href="#">Trabalhe conosco</a></nav>
    <nav><h3>Aprender</h3><a href="#">Trilhas</a><a href="#">Treinamentos</a><a href="#">Documentos</a></nav>
    <nav><h3>Contato</h3><a href="mailto:contato@empresa.com.br">contato@empresa.com.br</a><a href="tel:+550000000000">(00) 0000-0000</a></nav>
  </div>
  <p class="copy">© 2026 Sua empresa · Todos os direitos reservados</p>
</footer>`,
    css: `.rodape { padding: 64px clamp(24px, 7cqi, 132px) 28px; background: color-mix(in srgb, var(--vv-accent) 16%, #0b1220); color: rgba(255,255,255,.86); }
.cols { display: grid; grid-template-columns: 1.4fr repeat(3, 1fr); gap: 32px; }
.marca strong { font-size: 24px; color: #fff; }
.marca p { margin: 10px 0 0; max-width: 32ch; font-size: 15px; }
nav { display: flex; flex-direction: column; gap: 10px; }
h3 { margin: 0 0 6px; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: #fff; }
a { color: inherit; font-size: 15px; text-decoration: none; }
a:hover { color: #fff; text-decoration: underline; }
.copy { margin: 48px 0 0; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.16); font-size: 13px; opacity: .8; }
@container (max-width: 760px) { .cols { grid-template-columns: 1fr 1fr; } .marca { grid-column: 1 / -1; } }
@container (max-width: 440px) { .cols { grid-template-columns: 1fr; } }`,
  },
  {
    id: 'branco',
    nome: 'Em branco',
    largura: 'conteudo',
    html: `<section class="secao">
  <h2>Título</h2>
  <p>Texto.</p>
</section>`,
    css: `.secao { padding: 32px 0; }
h2 { margin: 0; color: var(--vv-title); }
p { color: var(--vv-ink-2); }`,
  },
];

// ── Editor de código ─────────────────────────────────────────────────
function CampoCodigo({ valor, onChange, rotulo }: { valor: string; onChange: (v: string) => void; rotulo: string }) {
  const numeros = useRef(null) as { current: HTMLPreElement | null };
  const linhas = valor.split('\n').length;
  return (
    <div className="ap-cod">
      <pre ref={numeros} className="ap-cod-num" aria-hidden="true">
        {Array.from({ length: linhas }, (_, i) => i + 1).join('\n')}
      </pre>
      <textarea
        className="ap-cod-txt"
        value={valor}
        aria-label={rotulo}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        onScroll={(e: React.UIEvent<HTMLTextAreaElement>) => {
          if (numeros.current) numeros.current.scrollTop = (e.currentTarget as HTMLTextAreaElement).scrollTop;
        }}
        onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
          if (e.key !== 'Tab' || e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;
          e.preventDefault();
          // Mantém o desfazer do próprio campo.
          if (!document.execCommand('insertText', false, '  ')) {
            const t = e.currentTarget as HTMLTextAreaElement;
            const { selectionStart: i, selectionEnd: f } = t;
            onChange(`${t.value.slice(0, i)}  ${t.value.slice(f)}`);
            requestAnimationFrame(() => t.setSelectionRange(i + 2, i + 2));
          }
        }}
      />
    </div>
  );
}

const TELAS = { computador: 1280, tablet: 768, celular: 390 } as const;
type Tela = keyof typeof TELAS;

/** Folha "HTML e CSS": código à esquerda, a seção ao vivo à direita (em largura real, reduzida para caber). */
export function EditorHtml({ b, vars, onSalvar, onFechar }: { b: BlocoHtml; vars: React.CSSProperties; onSalvar: (p: Pick<BlocoHtml, 'html' | 'css' | 'largura'>) => void; onFechar: () => void }) {
  const [aba, setAba] = useState('html') as ['html' | 'css', (a: 'html' | 'css') => void];
  const [html, setHtml] = useState(b.html) as [string, (v: string) => void];
  const [css, setCss] = useState(b.css) as [string, (v: string) => void];
  const [largura, setLargura] = useState(b.largura) as [BlocoHtml['largura'], (v: BlocoHtml['largura']) => void];
  const [tela, setTela] = useState('computador') as [Tela, (t: Tela) => void];
  const [previa, setPrevia] = useState({ html: b.html, css: b.css }) as [{ html: string; css: string }, (p: { html: string; css: string }) => void];
  const [caixa, setCaixa] = useState({ escala: 1, esquerda: 16 }) as [{ escala: number; esquerda: number }, (c: { escala: number; esquerda: number }) => void];
  const palco = useRef(null) as { current: HTMLDivElement | null };
  const mudou = html !== b.html || css !== b.css || largura !== b.largura;
  const mudouRef = useRef(mudou);
  mudouRef.current = mudou;

  useEffect(() => {
    const t = window.setTimeout(() => setPrevia({ html, css }), 160);
    return () => window.clearTimeout(t);
  }, [html, css]);

  // A prévia é renderizada na largura real da tela escolhida e reduzida para caber no painel.
  useLayoutEffect(() => {
    const el = palco.current;
    if (!el) return;
    const medir = () => {
      const escala = Math.min(1, (el.clientWidth - 32) / TELAS[tela]);
      setCaixa({ escala, esquerda: Math.max(16, (el.clientWidth - TELAS[tela] * escala) / 2) });
    };
    medir();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [tela]);

  // Esc fecha só quando não há nada a perder.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || mudouRef.current) return;
      e.preventDefault();
      onFechar();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onFechar]);

  const aplicarModelo = (id: string) => {
    const m = MODELOS_HTML.find((x) => x.id === id);
    if (!m) return;
    setHtml(m.html);
    setCss(m.css);
    setLargura(m.largura);
  };

  return createPortal(
    <div className="ap ap-sheet-raiz" role="dialog" aria-modal="true" aria-label="Editar HTML e CSS">
      <div className="ap-sheet-fundo" aria-hidden="true" />
      <div className="ap-sheet ap-codigo">
        <header className="ap-sheet-cab">
          <h2>
            HTML e CSS
            <small>O código fica isolado nesta seção e pode usar as cores da vitrine, como var(--vv-accent).</small>
          </h2>
          <button type="button" className="ap-fechar" aria-label="Fechar" onClick={onFechar}>
            <X size={15} aria-hidden="true" />
          </button>
        </header>
        <div className="ap-sheet-ferr">
          <Segmento rotulo="Código" valor={aba} opcoes={[{ valor: 'html' as const, rotulo: 'HTML' }, { valor: 'css' as const, rotulo: 'CSS' }]} onChange={setAba} />
          <Escolha rotulo="Começar de um modelo" valor="" opcoes={[{ valor: '', rotulo: 'Modelos…' }, ...MODELOS_HTML.map((m) => ({ valor: m.id, rotulo: m.nome }))]} onChange={aplicarModelo} />
          <span className="ap-cod-espaco" />
          <Segmento rotulo="Largura da seção" valor={largura} opcoes={[{ valor: 'conteudo' as const, rotulo: 'Conteúdo' }, { valor: 'tela' as const, rotulo: 'Tela inteira' }]} onChange={setLargura} />
          <Segmento
            rotulo="Tela da prévia"
            valor={tela}
            opcoes={[
              { valor: 'computador' as const, rotulo: 'Computador', Icone: Monitor, soIcone: true },
              { valor: 'tablet' as const, rotulo: 'Tablet', Icone: Tablet, soIcone: true },
              { valor: 'celular' as const, rotulo: 'Celular', Icone: Smartphone, soIcone: true },
            ]}
            onChange={setTela}
          />
        </div>
        <div className="ap-cod-corpo">
          <CampoCodigo valor={aba === 'html' ? html : css} onChange={aba === 'html' ? setHtml : setCss} rotulo={aba === 'html' ? 'Código HTML da seção' : 'Código CSS da seção'} />
          <div ref={palco} className="ap-cod-palco" aria-label="Prévia da seção">
            <div className="ap-cod-tela" style={{ width: TELAS[tela], left: caixa.esquerda, transform: `scale(${caixa.escala})` }}>
              <div className={`vt-vv ap-cod-vitrine is-${largura}`} style={vars}>
                <HtmlBloco b={{ html: previa.html, css: previa.css, largura }} />
              </div>
            </div>
          </div>
        </div>
        <footer className="ap-sheet-rodape">
          <span className="ap-cod-nota">Scripts, iframes e eventos (on…) são removidos ao salvar.</span>
          <span>
            <Botao onClick={onFechar}>Cancelar</Botao>
            <Botao variante="primario" disabled={!mudou} onClick={() => onSalvar({ html: sanitizarHtmlSecao(html), css: sanitizarCss(css), largura })}>
              Concluído
            </Botao>
          </span>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export default HtmlBloco;
