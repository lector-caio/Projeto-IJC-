/**
 * Higienização da seção "HTML e CSS" (lista de permissões).
 * O código roda isolado num Shadow DOM, mas o que entra nele passa por aqui ao salvar e ao exibir:
 * - fica: HTML de conteúdo, imagens, links seguros, SVG (formas, gradientes, filtros, animações SMIL);
 * - sai com o conteúdo: script, style, iframe, object, embed, form e campos, link, meta, base, mídia,
 *   template, foreignObject, MathML;
 * - sai: atributos de evento (on…), srcdoc/action, URLs javascript:/vbscript:/data: (exceto imagens),
 *   animações que trocam href;
 * - no CSS: @import, expression(), behavior, -moz-binding e url() perigosos; `:host` vira a raiz interna.
 */

const PERMITIDOS = new Set(
  [
    // HTML
    'a', 'abbr', 'address', 'article', 'aside', 'b', 'bdi', 'bdo', 'blockquote', 'br', 'button', 'caption', 'cite', 'code', 'col', 'colgroup', 'dd', 'del', 'details', 'dfn', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure', 'footer', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'i', 'img', 'ins', 'kbd', 'label', 'li', 'main', 'mark', 'meter', 'nav', 'ol', 'p', 'picture', 'pre', 'progress', 'q', 's', 'samp', 'section', 'small', 'source', 'span', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'time', 'tr', 'u', 'ul', 'var', 'wbr',
    // SVG
    'svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'pattern', 'use', 'symbol', 'text', 'tspan', 'textpath', 'title', 'desc', 'marker', 'filter',
    'fegaussianblur', 'feoffset', 'feblend', 'fecolormatrix', 'femerge', 'femergenode', 'feflood', 'fecomposite', 'feturbulence', 'fedisplacementmap', 'fedropshadow', 'femorphology', 'fecomponenttransfer', 'fefunca', 'fefuncr', 'fefuncg', 'fefuncb',
    'animate', 'animatetransform', 'animatemotion', 'mpath', 'set',
  ].map((t) => t.toLowerCase()),
);

/** Saem junto com tudo o que têm dentro. */
const BLOQUEADOS = new Set(['script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'link', 'meta', 'base', 'form', 'input', 'textarea', 'select', 'option', 'noscript', 'template', 'audio', 'video', 'track', 'canvas', 'portal', 'math', 'xmp', 'plaintext', 'foreignobject', 'dialog', 'slot']);

const ATRIBUTOS_URL = new Set(['href', 'xlink:href', 'src', 'srcset', 'poster', 'background', 'action', 'formaction', 'data', 'ping', 'cite']);
const IMAGEM_DATA = /^data:image\/(png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]+$/i;

/** URL aceitável: relativa, âncora, http(s), mailto:, tel: — ou imagem em data: (só em src). */
export function urlSegura(valor: string, atributo: string): boolean {
  const v = valor.replace(/[\u0000-\u001f\u007f\s]+/g, '').toLowerCase();
  if (!v) return true;
  if (v.startsWith('data:')) return atributo === 'src' && IMAGEM_DATA.test(valor.trim());
  const esquema = /^([a-z][a-z0-9+.-]*):/.exec(v);
  if (!esquema) return true;
  return ['http', 'https', 'mailto', 'tel'].includes(esquema[1]);
}

/** CSS limpo (vale para a folha da seção e para atributos style). */
export function sanitizarCss(css: string): string {
  return (css || '')
    .replace(/<\/?\s*style[^>]*>/gi, '')
    .replace(/@import[^;]*;?/gi, '')
    .replace(/@charset[^;]*;?/gi, '')
    .replace(/@namespace[^;]*;?/gi, '')
    .replace(/expression\s*\(/gi, 'x(')
    .replace(/behavior\s*:/gi, 'x-behavior:')
    .replace(/-moz-binding\s*:/gi, 'x-binding:')
    .replace(/url\(\s*(['"]?)\s*(?:javascript|vbscript|data:(?!image\/(?:png|jpe?g|gif|webp|avif|svg\+xml)))(?:[^()]|\([^()]*\))*\)/gi, 'none')
    .replace(/:host-context\([^)]*\)/g, '.vh-raiz')
    .replace(/:host\(([^)]*)\)/g, '.vh-raiz$1')
    .replace(/:host\b/g, '.vh-raiz');
}

function limparElemento(el: Element) {
  for (const at of Array.from(el.attributes)) {
    const nome = at.name.toLowerCase();
    if (nome.startsWith('on') || nome === 'srcdoc' || nome === 'formaction' || nome === 'action' || nome === 'is' || nome === 'nonce') {
      el.removeAttribute(at.name);
      continue;
    }
    if (ATRIBUTOS_URL.has(nome)) {
      const tag = el.localName.toLowerCase();
      // <use> só referencia o próprio documento (#id).
      if (tag === 'use' && !at.value.trim().startsWith('#')) {
        el.removeAttribute(at.name);
        continue;
      }
      if (nome === 'srcset') {
        if (!at.value.split(',').every((p) => urlSegura(p.trim().split(/\s+/)[0] || '', 'src'))) el.removeAttribute(at.name);
        continue;
      }
      if (!urlSegura(at.value, nome === 'xlink:href' ? 'href' : nome)) el.removeAttribute(at.name);
      continue;
    }
    if (nome === 'style') el.setAttribute('style', sanitizarCss(at.value));
  }
  const tag = el.localName.toLowerCase();
  // Animações SMIL não podem trocar links nem eventos.
  if (['animate', 'set', 'animatetransform', 'animatemotion'].includes(tag)) {
    const alvo = (el.getAttribute('attributeName') || '').toLowerCase();
    if (alvo.includes('href') || alvo.startsWith('on') || alvo === 'style') el.remove();
  }
  if (tag === 'a' && el.getAttribute('target') === '_blank') el.setAttribute('rel', 'noopener noreferrer');
}

function limparArvore(no: ParentNode) {
  for (const filho of Array.from(no.childNodes)) {
    if (filho.nodeType === 8) {
      filho.remove();
      continue;
    }
    if (filho.nodeType !== 1) continue;
    const el = filho as Element;
    const tag = el.localName.toLowerCase();
    if (BLOQUEADOS.has(tag)) {
      el.remove();
      continue;
    }
    limparArvore(el);
    if (!PERMITIDOS.has(tag)) {
      // Desconhecido mas inofensivo: fica o conteúdo, sai a etiqueta.
      el.replaceWith(...Array.from(el.childNodes));
      continue;
    }
    limparElemento(el);
  }
}

/** HTML limpo da seção (para salvar e para exibir). */
export function sanitizarHtmlSecao(html: string): string {
  if (typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html || ''}</body>`, 'text/html');
  limparArvore(doc.body);
  return doc.body.innerHTML;
}

/** Texto visível (rótulos e verificação de vazio). */
export function textoDoHtml(html: string): string {
  return (html || '')
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
