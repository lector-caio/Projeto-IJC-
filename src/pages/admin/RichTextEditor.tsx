import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { BrFlag, Icon } from './lojaUi';

/**
 * Editor de Rich Text sem dependência (contentEditable + document.execCommand).
 * execCommand é obsoleto, mas funciona em todos os navegadores atuais; a troca futura fica isolada aqui.
 *
 * - `value` é só o HTML inicial (o editor é não controlado); cada mudança chama `onChange(html)`.
 * - Todo HTML que entra no DOM do admin (carga inicial, colar, sair do Código-Fonte) passa por `sanitize`.
 * - A barra mostra só os botões que funcionam (decisão da tarefa); roving tabindex com as setas.
 */

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  sanitize: (html: string) => string;
  /** Rótulo acessível do conteúdo. */
  label?: string;
  autoFocus?: boolean;
}

type Cmd =
  | 'bold' | 'italic' | 'strikeThrough' | 'removeFormat'
  | 'insertOrderedList' | 'insertUnorderedList' | 'outdent' | 'indent'
  | 'justifyLeft' | 'justifyCenter' | 'justifyRight' | 'justifyFull'
  | 'undo' | 'redo' | 'unlink' | 'insertHorizontalRule';

interface ToolState {
  bold: boolean; italic: boolean; strikeThrough: boolean;
  insertOrderedList: boolean; insertUnorderedList: boolean;
  justifyLeft: boolean; justifyCenter: boolean; justifyRight: boolean; justifyFull: boolean;
  block: string; inList: boolean; inLink: boolean; inQuote: boolean;
}
const EMPTY_STATE: ToolState = {
  bold: false, italic: false, strikeThrough: false, insertOrderedList: false, insertUnorderedList: false,
  justifyLeft: false, justifyCenter: false, justifyRight: false, justifyFull: false,
  block: 'p', inList: false, inLink: false, inQuote: false,
};

const BLOCKS = [
  { value: 'p', label: 'Parágrafo' },
  { value: 'h2', label: 'Título 1' },
  { value: 'h3', label: 'Título 2' },
  { value: 'h4', label: 'Título 3' },
];

const I = {
  undo: (<><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" /></>),
  redo: (<><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" /></>),
  clear: (<><path d="M4 7V4h16v3" /><path d="M5 20h6" /><path d="M13 4 8 20" /><path d="m15 15 5 5" /><path d="m20 15-5 5" /></>),
  ol: (<><path d="M11 5h10" /><path d="M11 12h10" /><path d="M11 19h10" /><path d="M4 4h1v5" /><path d="M4 9h2" /><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" /></>),
  ul: (<><path d="M3 5h.01" /><path d="M3 12h.01" /><path d="M3 19h.01" /><path d="M8 5h13" /><path d="M8 12h13" /><path d="M8 19h13" /></>),
  outdent: (<><path d="M21 5H11" /><path d="M21 12H11" /><path d="M21 19H11" /><path d="m7 8-4 4 4 4" /></>),
  indent: (<><path d="M21 5H11" /><path d="M21 12H11" /><path d="M21 19H11" /><path d="m3 8 4 4-4 4" /></>),
  quote: (<><path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /></>),
  left: (<><path d="M21 5H3" /><path d="M15 12H3" /><path d="M17 19H3" /></>),
  center: (<><path d="M21 5H3" /><path d="M17 12H7" /><path d="M19 19H5" /></>),
  right: (<><path d="M21 5H3" /><path d="M21 12H9" /><path d="M21 19H7" /></>),
  justify: (<><path d="M3 5h18" /><path d="M3 12h18" /><path d="M3 19h18" /></>),
  link: (<><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>),
  unlink: (<><path d="m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71" /><path d="m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71" /><path d="M8 2v3" /><path d="M2 8h3" /><path d="M16 19v3" /><path d="M19 16h3" /></>),
  hr: <path d="M5 12h14" />,
  code: (<><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></>),
  color: (<><path d="m6 16 6-12 6 12" /><path d="M8 12h8" /></>),
  highlight: (<><path d="m9 11-6 6v3h9l3-3" /><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" /></>),
};

const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Normaliza o endereço do link para os esquemas aceitos pelo sanitizador (https, http, mailto, / e #). */
function normalizeUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v || /[\s<>"]/.test(v)) return null;
  if (/^(https?:\/\/|mailto:)/i.test(v) || v.startsWith('/') || v.startsWith('#')) return v;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v)) return `https://${v}`;
  if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v)) return `mailto:${v}`;
  return null;
}

/** Sobe do nó até o editor procurando um elemento. */
function closestIn(node: Node | null, root: HTMLElement, test: (el: Element) => boolean): Element | null {
  let n: Node | null = node;
  while (n && n !== root) {
    if (n.nodeType === 1 && test(n as Element)) return n as Element;
    n = n.parentNode;
  }
  return null;
}

/**
 * O Chrome cria a lista DENTRO do parágrafo (p > ol), o que é HTML inválido e vira parágrafos vazios
 * ao sanitizar. Tira as listas de dentro dos <p>, mantendo o resto do texto em parágrafos.
 */
function liftListsOutOfParagraphs(root: HTMLElement) {
  const ps = Array.from(root.querySelectorAll('p') as ArrayLike<HTMLParagraphElement>)
    .filter((p) => Array.from(p.children as ArrayLike<Element>).some((c) => c.tagName === 'OL' || c.tagName === 'UL'));
  ps.forEach((p) => {
    const parent = p.parentNode;
    if (!parent) return;
    let buf = null as HTMLParagraphElement | null;
    const flush = () => {
      if (buf && (buf.textContent ?? '').trim()) parent.insertBefore(buf, p);
      buf = null;
    };
    Array.from(p.childNodes as ArrayLike<ChildNode>).forEach((n) => {
      if (n.nodeType === 1 && /^(OL|UL)$/.test((n as Element).tagName)) {
        flush();
        parent.insertBefore(n, p);
      } else {
        if (!buf) {
          buf = document.createElement('p');
          const st = p.getAttribute('style');
          if (st) buf.setAttribute('style', st);
        }
        buf.appendChild(n);
      }
    });
    flush();
    parent.removeChild(p);
  });
}

/** Ao tirar uma lista, o Chrome deixa o texto solto na raiz: volta a ficar dentro de <p>. */
function wrapLooseInline(root: HTMLElement) {
  const BLOCK = /^(P|DIV|H1|H2|H3|H4|H5|H6|UL|OL|BLOCKQUOTE|HR|PRE|TABLE)$/;
  let run: ChildNode[] = [];
  const flush = (before: ChildNode | null) => {
    if (run.some((n) => (n.textContent ?? '').trim() || n.nodeName === 'BR')) {
      const p = document.createElement('p');
      root.insertBefore(p, before);
      run.forEach((n) => p.appendChild(n));
    }
    run = [];
  };
  Array.from(root.childNodes as ArrayLike<ChildNode>).forEach((n) => {
    if (n.nodeType === 1 && BLOCK.test(n.nodeName)) flush(n);
    else run.push(n);
  });
  flush(null);
}

/** Posição do cursor como índice no texto do editor (sobrevive à troca de nós feita pelos comandos de lista). */
function textIndex(root: Node, node: Node, offset: number): number {
  const r = document.createRange();
  r.selectNodeContents(root);
  r.setEnd(node, offset);
  return r.toString().length;
}
function pointAtIndex(root: Node, idx: number): { node: Node; offset: number } | null {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let acc = 0;
  let last: Text | null = null;
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const len = (n as Text).data.length;
    if (idx <= acc + len) return { node: n, offset: idx - acc };
    acc += len;
    last = n as Text;
  }
  return last ? { node: last, offset: last.data.length } : null;
}

const LIST_CMDS = ['insertOrderedList', 'insertUnorderedList', 'indent', 'outdent'];

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, sanitize, label = 'Conteúdo do Rich Text', autoFocus }) => {
  const uid = useId();
  const editorRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLTextAreaElement>(null);
  const textColorRef = useRef<HTMLInputElement>(null);
  const bgColorRef = useRef<HTMLInputElement>(null);
  const rangeRef = useRef<Range | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [tools, setTools] = useState<ToolState>(EMPTY_STATE);
  const [source, setSource] = useState<string | null>(null);
  const [link, setLink] = useState<{ url: string; error: string } | null>(null);
  const [rovingIdx, setRovingIdx] = useState(0);
  const sourceMode = source !== null;

  // Carga inicial (sanitizada) — o editor é não controlado depois disso.
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;
    ed.innerHTML = sanitize(value || '');
    if (autoFocus) ed.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = useCallback(() => {
    const ed = editorRef.current;
    if (ed) onChangeRef.current(ed.innerHTML);
  }, []);

  const refresh = useCallback(() => {
    const ed = editorRef.current;
    const sel = document.getSelection();
    if (!ed || !sel || !sel.rangeCount || !ed.contains(sel.anchorNode)) return;
    rangeRef.current = sel.getRangeAt(0).cloneRange();
    const q = (c: string) => { try { return document.queryCommandState(c); } catch { return false; } };
    let block = 'p';
    try { block = String(document.queryCommandValue('formatBlock') || 'p').toLowerCase(); } catch { /* sem suporte */ }
    setTools({
      bold: q('bold'), italic: q('italic'), strikeThrough: q('strikeThrough'),
      insertOrderedList: q('insertOrderedList'), insertUnorderedList: q('insertUnorderedList'),
      justifyLeft: q('justifyLeft'), justifyCenter: q('justifyCenter'), justifyRight: q('justifyRight'), justifyFull: q('justifyFull'),
      block,
      inList: !!closestIn(sel.anchorNode, ed, (el) => el.tagName === 'LI'),
      inLink: !!closestIn(sel.anchorNode, ed, (el) => el.tagName === 'A'),
      inQuote: !!closestIn(sel.anchorNode, ed, (el) => el.tagName === 'BLOCKQUOTE'),
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  }, [refresh]);

  /** Devolve o foco e a seleção ao editor antes de um comando (a barra pode ter roubado o foco). */
  const restore = () => {
    const ed = editorRef.current;
    if (!ed) return;
    // Foco e seleção ainda no editor (botões não roubam o foco): não mexe, para manter o estilo de digitação.
    const cur = document.getSelection();
    if (document.activeElement === ed && cur && cur.rangeCount && ed.contains(cur.anchorNode)) return;
    ed.focus({ preventScroll: true });
    const r = rangeRef.current;
    const sel = document.getSelection();
    if (r && sel && ed.contains(r.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(r);
    }
  };

  const exec = (cmd: string, arg?: string, css = false) => {
    restore();
    const ed = editorRef.current;
    const sel = document.getSelection();
    const r0 = ed && sel && sel.rangeCount && ed.contains(sel.getRangeAt(0).startContainer) ? sel.getRangeAt(0) : null;
    const mark = ed && r0 ? { s: textIndex(ed, r0.startContainer, r0.startOffset), e: textIndex(ed, r0.endContainer, r0.endOffset) } : null;
    // Calculado antes do comando: o Range de getRangeAt acompanha a seleção depois dele.
    const midText = !!r0 && r0.startContainer.nodeType === 3 && r0.startOffset > 0;
    try {
      // Cores viram <span style> (o sanitizador aceita); o resto vira tag (<b>, <i>, <s>…), que o sanitizador mantém.
      document.execCommand('styleWithCSS', false, css ? 'true' : 'false');
      document.execCommand(cmd, false, arg);
    } finally {
      document.execCommand('styleWithCSS', false, 'false');
    }
    if (ed && sel && LIST_CMDS.includes(cmd)) {
      // Onde o Chrome deixou o cursor (nós que só serão movidos, não recriados).
      const p0 = sel.rangeCount ? sel.getRangeAt(0) : null;
      const post = p0 ? { sc: p0.startContainer, so: p0.startOffset, ec: p0.endContainer, eo: p0.endOffset } : null;
      liftListsOutOfParagraphs(ed);
      wrapLooseInline(ed);
      // O Chrome manda o cursor para o início do item. Se ele estava no meio/fim de um texto,
      // volta ao mesmo ponto do texto; se estava num início de linha, fica onde o Chrome pôs.
      let target: { sc: Node; so: number; ec: Node; eo: number } | null = null;
      if (midText && mark) {
        const a = pointAtIndex(ed, mark.s);
        const b = pointAtIndex(ed, mark.e);
        if (a && b) target = { sc: a.node, so: a.offset, ec: b.node, eo: b.offset };
      } else if (post && ed.contains(post.sc) && ed.contains(post.ec)) {
        target = post;
      }
      if (target) {
        try {
          const nr = document.createRange();
          nr.setStart(target.sc, target.so);
          nr.setEnd(target.ec, target.eo);
          sel.removeAllRanges();
          sel.addRange(nr);
        } catch { /* seleção não restaurável */ }
      }
    }
    refresh();
    emit();
  };

  const run = (cmd: Cmd) => () => exec(cmd);

  const toggleQuote = () => {
    if (tools.inQuote) exec('formatBlock', '<p>');
    else exec('formatBlock', '<blockquote>');
  };

  // Cores: o evento nativo "change" (ao fechar o seletor) aplica uma vez, sem fechar o seletor no meio.
  useEffect(() => {
    const bind = (el: HTMLInputElement | null, cmd: string) => {
      if (!el) return () => {};
      const h = () => exec(cmd, el.value, true);
      el.addEventListener('change', h);
      return () => el.removeEventListener('change', h);
    };
    const a = bind(textColorRef.current, 'foreColor');
    const b = bind(bgColorRef.current, 'hiliteColor');
    return () => { a(); b(); };
  });

  const openLink = () => {
    const ed = editorRef.current;
    const r = rangeRef.current;
    const a = ed && r ? closestIn(r.startContainer, ed, (el) => el.tagName === 'A') : null;
    setLink({ url: a?.getAttribute('href') ?? '', error: '' });
  };

  const applyLink = () => {
    if (!link) return;
    const url = normalizeUrl(link.url);
    if (!url) {
      setLink({ ...link, error: 'Use um endereço como https://site.com.br, mailto:, / ou #.' });
      return;
    }
    const r = rangeRef.current;
    setLink(null);
    if (!r || r.collapsed) exec('insertHTML', `<a href="${escHtml(url)}">${escHtml(url)}</a>`);
    else exec('createLink', url);
  };

  const cancelLink = () => {
    setLink(null);
    restore();
  };

  const toggleSource = () => {
    const ed = editorRef.current;
    if (!ed) return;
    if (!sourceMode) {
      setSource(ed.innerHTML);
      setLink(null);
      window.setTimeout(() => sourceRef.current?.focus(), 0);
      return;
    }
    // Sai do Código-Fonte: o HTML digitado só entra no DOM depois de sanitizado.
    ed.innerHTML = sanitize(source ?? '');
    setSource(null);
    rangeRef.current = null;
    emit();
    window.setTimeout(() => ed.focus(), 0);
  };

  const onPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    if (html) exec('insertHTML', sanitize(html));
    else if (text) exec('insertText', text);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    // Sem imagens/arquivos dentro do texto.
    if (e.dataTransfer?.files?.length) e.preventDefault();
  };

  const off = sourceMode;
  /** Itens da barra na ordem de exibição; desabilitados nunca recebem a parada de Tab. */
  const ITEM_KEYS = ['undo', 'redo', 'link', 'unlink', 'hr', 'source', 'bold', 'italic', 'strike', 'clear', 'ol', 'ul', 'outdent', 'indent', 'quote', 'left', 'center', 'right', 'justify', 'block', 'color', 'bg'];
  const isDisabled = (k: string) => {
    if (k === 'source') return false;
    if (off) return true;
    if (k === 'unlink') return !tools.inLink;
    if (k === 'outdent' || k === 'indent') return !tools.inList;
    return false;
  };
  const tabStop = ITEM_KEYS[rovingIdx] && !isDisabled(ITEM_KEYS[rovingIdx]) ? ITEM_KEYS[rovingIdx] : ITEM_KEYS.find((k) => !isDisabled(k));
  /** Props comuns de um item da barra (roving tabindex). */
  const item = (k: string) => ({ 'data-rt-item': k, tabIndex: k === tabStop ? 0 : -1 });

  /** Barra: setas esquerda/direita, Home/End entre os itens habilitados. */
  const onBarKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll('[data-rt-item]') as ArrayLike<HTMLElement>).filter((el) => !(el as HTMLButtonElement).disabled);
    const idx = items.indexOf(document.activeElement as HTMLElement);
    if (idx < 0) return;
    e.preventDefault();
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else next = items.length - 1;
    items[next].focus();
  };
  const onBarFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    const k = (e.target as HTMLElement).getAttribute('data-rt-item');
    const i = k ? ITEM_KEYS.indexOf(k) : -1;
    if (i >= 0) setRovingIdx(i);
  };

  const btn = (k: string, o: { label: string; icon?: React.ReactNode; text?: React.ReactNode; onClick: () => void; pressed?: boolean; title?: string }) => (
    <button
      type="button"
      className={`adm-lj-cz-rt-btn${o.pressed ? ' is-on' : ''}`}
      aria-label={o.label}
      title={o.title ?? o.label}
      aria-pressed={o.pressed === undefined ? undefined : o.pressed}
      disabled={isDisabled(k)}
      onMouseDown={(e) => e.preventDefault()}
      onClick={o.onClick}
      {...item(k)}
    >
      {o.icon ? <Icon d={o.icon} /> : o.text}
    </button>
  );


  return (
    <div className={`adm-lj-cz-rt${sourceMode ? ' is-source' : ''}`}>
      <div className="adm-lj-cz-rt-bar" role="toolbar" aria-label="Formatação do texto" aria-controls={`${uid}-ed`} onKeyDown={onBarKey} onFocus={onBarFocus}>
        <div className="adm-lj-cz-rt-row">
          <div className="adm-lj-cz-rt-group">
            {btn('undo', { label: 'Desfazer', icon: I.undo, onClick: run('undo') })}
            {btn('redo', { label: 'Refazer', icon: I.redo, onClick: run('redo') })}
          </div>
          <div className="adm-lj-cz-rt-group">
            {btn('link', { label: 'Inserir link', icon: I.link, onClick: openLink, pressed: !!link })}
            {btn('unlink', { label: 'Remover link', icon: I.unlink, onClick: run('unlink') })}
          </div>
          <div className="adm-lj-cz-rt-group">
            {btn('hr', { label: 'Linha horizontal', icon: I.hr, onClick: run('insertHorizontalRule') })}
          </div>
          <div className="adm-lj-cz-rt-group">
            <button
              type="button"
              className={`adm-lj-cz-rt-btn is-text${sourceMode ? ' is-on' : ''}`}
              aria-pressed={sourceMode}
              onMouseDown={(e) => e.preventDefault()}
              onClick={toggleSource}
              {...item('source')}
            >
              <Icon d={I.code} />
              Código-Fonte
            </button>
          </div>
          <span className="adm-lj-cz-rt-flag"><BrFlag /></span>
        </div>
        <div className="adm-lj-cz-rt-row">
          <div className="adm-lj-cz-rt-group">
            {btn('bold', { label: 'Negrito', text: <b>B</b>, onClick: run('bold'), pressed: tools.bold })}
            {btn('italic', { label: 'Itálico', text: <i>I</i>, onClick: run('italic'), pressed: tools.italic })}
            {btn('strike', { label: 'Tachado', text: <s>S</s>, onClick: run('strikeThrough'), pressed: tools.strikeThrough })}
            {btn('clear', { label: 'Remover formatação', icon: I.clear, onClick: run('removeFormat') })}
          </div>
          <div className="adm-lj-cz-rt-group">
            {btn('ol', { label: 'Lista numerada', icon: I.ol, onClick: run('insertOrderedList'), pressed: tools.insertOrderedList })}
            {btn('ul', { label: 'Lista com marcadores', icon: I.ul, onClick: run('insertUnorderedList'), pressed: tools.insertUnorderedList })}
            {btn('outdent', { label: 'Diminuir recuo', title: 'Diminuir recuo (em listas)', icon: I.outdent, onClick: run('outdent') })}
            {btn('indent', { label: 'Aumentar recuo', title: 'Aumentar recuo (em listas)', icon: I.indent, onClick: run('indent') })}
            {btn('quote', { label: 'Citação', icon: I.quote, onClick: toggleQuote, pressed: tools.inQuote })}
          </div>
          <div className="adm-lj-cz-rt-group">
            {btn('left', { label: 'Alinhar à esquerda', icon: I.left, onClick: run('justifyLeft'), pressed: tools.justifyLeft })}
            {btn('center', { label: 'Centralizar', icon: I.center, onClick: run('justifyCenter'), pressed: tools.justifyCenter })}
            {btn('right', { label: 'Alinhar à direita', icon: I.right, onClick: run('justifyRight'), pressed: tools.justifyRight })}
            {btn('justify', { label: 'Justificar', icon: I.justify, onClick: run('justifyFull'), pressed: tools.justifyFull })}
          </div>
          <div className="adm-lj-cz-rt-group">
            <label className="adm-lj-cz-rt-select">
              <span className="adm-sr-only">Formatação do parágrafo</span>
              <select
                value={BLOCKS.some((b) => b.value === tools.block) ? tools.block : 'p'}
                disabled={off}
                onChange={(e) => exec('formatBlock', `<${e.target.value}>`)}
                {...item('block')}
              >
                {BLOCKS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
            </label>
          </div>
          <div className="adm-lj-cz-rt-group">
            <label className="adm-lj-cz-rt-color" title="Cor do texto">
              <Icon d={I.color} />
              <span className="adm-sr-only">Cor do texto</span>
              <input ref={textColorRef} type="color" defaultValue="#f2680d" disabled={off} {...item('color')} />
            </label>
            <label className="adm-lj-cz-rt-color is-bg" title="Cor de fundo do texto">
              <Icon d={I.highlight} />
              <span className="adm-sr-only">Cor de fundo do texto</span>
              <input ref={bgColorRef} type="color" defaultValue="#fff3b0" disabled={off} {...item('bg')} />
            </label>
          </div>
        </div>
      </div>

      {link && (
        <div
          className="adm-lj-cz-rt-link"
          data-modal-esc="local"
          onKeyDown={(e) => {
            // O modal ignora o Esc dentro desta linha (data-modal-esc), então ela fecha o link em qualquer controle.
            if (e.key === 'Escape') { e.preventDefault(); cancelLink(); }
          }}
        >
          <label className="adm-lj-ed-label" htmlFor={`${uid}-url`}>Endereço do link</label>
          <div className="adm-lj-cz-rt-link-row">
            <div className={`adm-lj-ed-pill${link.error ? ' is-invalid' : ''}`}>
              <input
                id={`${uid}-url`}
                type="url"
                inputMode="url"
                autoFocus
                value={link.url}
                placeholder="https://"
                aria-invalid={!!link.error}
                aria-describedby={link.error ? `${uid}-url-e` : undefined}
                onChange={(e) => setLink({ url: e.target.value, error: '' })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); applyLink(); }
                }}
              />
            </div>
            <button type="button" className="adm-lj-ed-btn is-orange is-sm" onClick={applyLink}>Aplicar</button>
            <button type="button" className="adm-lj-ed-btn is-light is-sm" onClick={cancelLink}>Cancelar</button>
          </div>
          {link.error && <span className="adm-error" id={`${uid}-url-e`} role="alert">{link.error}</span>}
        </div>
      )}

      <div
        ref={editorRef}
        id={`${uid}-ed`}
        className="adm-lj-cz-rt-area"
        contentEditable={!sourceMode}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        tabIndex={0}
        hidden={sourceMode}
        data-placeholder="Escreva o conteúdo…"
        data-autofocus={autoFocus ? '' : undefined}
        onInput={() => { emit(); refresh(); }}
        onKeyUp={refresh}
        onMouseUp={refresh}
        onFocus={() => {
          try {
            document.execCommand('defaultParagraphSeparator', false, 'p');
            // Editor vazio: o texto já começa dentro de um <p> (senão a 1ª linha fica solta e listas vão parar dentro de <p>).
            if (editorRef.current && !editorRef.current.textContent && !editorRef.current.querySelector('p, h2, h3, h4, ul, ol, blockquote, hr')) {
              document.execCommand('formatBlock', false, 'p');
            }
          } catch { /* sem suporte */ }
        }}
        onBlur={() => {
          // Só um parágrafo vazio: volta a ficar vazio para o texto de exemplo reaparecer.
          const ed = editorRef.current;
          if (ed && !ed.textContent && /^(<p>(<br>)?<\/p>|<br>)?$/i.test(ed.innerHTML.trim())) ed.innerHTML = '';
        }}
        onPaste={onPaste}
        onDrop={onDrop}
      />
      {sourceMode && (
        <textarea
          ref={sourceRef}
          className="adm-lj-cz-rt-source"
          aria-label="Código-fonte HTML do Rich Text"
          spellCheck={false}
          value={source ?? ''}
          onChange={(e) => { setSource(e.target.value); onChangeRef.current(e.target.value); }}
        />
      )}
    </div>
  );
};

export default RichTextEditor;
