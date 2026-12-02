import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronUp, Copy, LayoutTemplate, Plus, Redo2, SlidersHorizontal, Trash2, Undo2 } from 'lucide-react';
import { ConfirmDialog, useAdminToast } from '../adminUi';
import { VitrineRender, varsTema } from './VitrineCanvas';
import { useHistorico } from './historico';
import { BannerAluno } from './BannerAluno';
import { CarrosselEditor } from './CarrosselEditor';
import type { ItemCarrossel } from './contrato';
import { BLOCO_META, DESTAQUE_PADRAO, TEMAS, duplicarBloco, itensSeed, novoBloco, tituloBloco, vitrineStore, type Bloco, type BlocoCarrossel, type BlocoHtml, type TipoBloco, type Vitrine } from './vitrineStore';
import { MOD, isCampoDeTexto } from './vitrineUi';
import { Botao, Folha } from './editor/ApUi';
import { Ajustes } from './editor/Ajustes';
import { ProvedorAjusteImagem, type ContextoAjuste } from './editor/AjusteImagem';
import { EditorHtml, HtmlBloco } from './editor/BlocoHtml';
import { ChamadaBloco, HeroBloco, NumerosBloco, PesquisaBloco, RecursosBloco, TextoBloco, type EdBloco } from './editor/blocos';
import { ConteudosSheet } from './editor/ConteudosSheet';
import { EscolherBloco } from './editor/EscolherBloco';
import { VitrineSheet } from './editor/VitrineSheet';
import { BarraEstilo, lerEstado, type AcaoEstilo } from './editor/BarraEstilo';
import { CHAVE_CARTAO, CHAVE_DESTAQUE, ehGradiente, type EstiloTexto } from './editor/estiloTexto';
import { BarraNavbar } from './editor/BarraNavbar';
import { blocosDoTema } from './seeds/temasProntos';
import './vitrine.css';
import './editor/ap.css';

/** Navbar da vitrine do aluno (a mesma Topbar do App), carregada só quando o editor abre. */
const TopbarAluno = lazy(() => import('../../../App').then((m) => ({ default: m.Topbar })));
/** Menu Explorar do editor (usa os dados do App; vem no mesmo pedaço carregado da Topbar). */
const MegaMenuEditor = lazy(() => import('./MegaMenuEditor'));
const semAcao = () => {};

/**
 * Editor imersivo de vitrines: a vitrine em tela cheia, exatamente como o aluno vê, e tudo se edita nela.
 * - Clique numa seção para selecioná-la: aparece a barra (Ajustes, subir, descer, duplicar, excluir, +).
 * - Dois cliques editam qualquer texto. Numa imagem, dois cliques abrem o recorte (arrastar para
 *   posicionar, ampliar para cortar); arrastar um arquivo para cima troca a imagem.
 * - "+" abre os tipos de seção; a seção entra na hora, com conteúdo de exemplo.
 * - O nome da vitrine, na cápsula do canto, abre tema, cor de destaque, fonte e cartões.
 * - Atalhos: ⌘Z/⌘⇧Z, ⌘S, Esc (tirar a seleção), ⌥↑/⌥↓ (mover), ⌘D (duplicar), Delete (excluir).
 */

export interface VitrineImersivaProps {
  inicial: Vitrine;
  /** Ainda não gravada (rota #vitrines/nova). */
  novo: boolean;
}

/** Texto de uma seção nativa selecionado para a barra de estilo. */
interface TextoSel {
  blocoId: string;
  id: string;
  el: HTMLElement;
  trecho?: string;
  /** Onde o trecho estava selecionado (até virar destaque). */
  faixa?: Range;
}

/** Títulos que aceitam um trecho em destaque (capa e busca). */
const TITULOS_COM_DESTAQUE = new Set(['Título da capa', 'Título da busca']);

const normTxt = (x: string | null | undefined) => (x ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

/** Seleciona a primeira ocorrência de `palavra` dentro do elemento (texto em edição). */
function selecionarPalavra(el: HTMLElement, palavra: string) {
  if (!el.isConnected) return;
  const alvo = palavra.toLowerCase();
  const it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = it.nextNode(); n; n = it.nextNode()) {
    const i = (n.textContent ?? '').toLowerCase().indexOf(alvo);
    if (i < 0) continue;
    const r = document.createRange();
    r.setStart(n, i);
    r.setEnd(n, i + palavra.length);
    const s = window.getSelection();
    s?.removeAllRanges();
    s?.addRange(r);
    return;
  }
}

/** Trecho selecionado dentro do texto (não vale o texto inteiro, que é estilizar o título todo). */
function trechoSelecionado(el: HTMLElement): { trecho: string; faixa: Range } | null {
  const s = window.getSelection();
  if (!s || s.isCollapsed || !s.rangeCount) return null;
  const r = s.getRangeAt(0);
  if (!el.contains(r.commonAncestorContainer)) return null;
  const txt = s.toString().replace(/\s+/g, ' ').trim();
  if (!txt || normTxt(txt) === normTxt(el.textContent)) return null;
  return { trecho: txt, faixa: r.cloneRange() };
}

type EstadoFolha =
  | { tipo: 'ajustes'; id: string; ancora: HTMLElement }
  | { tipo: 'inserir'; depoisDe: string | null; ancora: HTMLElement };

export function VitrineImersiva({ inicial, novo: novoInicial }: VitrineImersivaProps) {
  const toast = useAdminToast();
  const h = useHistorico<Vitrine>(inicial);
  const v = h.presente;
  const { aplicar, desfazer, refazer } = h;
  const [salvo, setSalvo] = useState(inicial) as [Vitrine, (v: Vitrine) => void];
  /** Entrada animada da vitrine pronta de um tema (seções surgindo em sequência). */
  const [entrando, setEntrando] = useState(false) as [boolean, (b: boolean) => void];
  const timerEntrada = useRef(0) as { current: number };
  const animarEntrada = () => {
    window.clearTimeout(timerEntrada.current);
    setEntrando(false);
    // Próximo quadro: reinicia a animação mesmo se outro tema acabou de ser escolhido.
    requestAnimationFrame(() => {
      setEntrando(true);
      document.querySelector('.vi-canvas')?.scrollTo?.({ top: 0 });
      window.scrollTo({ top: 0 });
      timerEntrada.current = window.setTimeout(() => setEntrando(false), 2200);
    });
  };
  useEffect(() => () => window.clearTimeout(timerEntrada.current), []);
  const [novo, setNovo] = useState(novoInicial) as [boolean, (b: boolean) => void];
  const [selId, setSelId] = useState(null) as [string | null, (id: string | null) => void];
  const [folha, setFolha] = useState(null) as [EstadoFolha | null, (f: EstadoFolha | null) => void];
  const [conteudos, setConteudos] = useState(null) as [string | null, (id: string | null) => void];
  /** Texto de uma seção nativa selecionado para a barra de estilo. */
  /** `trecho`: palavra(s) do título escolhidas para o destaque (seleção com o mouse ou clique no destaque). */
  const [textoSel, setTextoSel] = useState(null) as [TextoSel | null, (t: TextoSel | null | ((ant: TextoSel | null) => TextoSel | null)) => void];
  /** Onde foi o último clique dentro da vitrine (para saber se caiu no trecho em destaque). */
  const ultimoClique = useRef(null) as { current: Element | null };
  /** Palavra selecionada por dois cliques (antes de o texto entrar em edição). */
  const palavraDuplo = useRef(null) as { current: { txt: string; t: number } | null };
  /** Navbar selecionada (barra de cor e logo). */
  const [navSel, setNavSel] = useState(false) as [boolean, (b: boolean) => void];
  /** Vitrine aberta na folha "Editar vitrine" (lápis no menu Explorar). */
  const [editando, setEditando] = useState(null) as [Vitrine | null, (v: Vitrine | null) => void];
  const [saida, setSaida] = useState(null) as [string | null, (d: string | null) => void];
  /** Seção "HTML e CSS" com o editor de código aberto. */
  const [codigo, setCodigo] = useState(null) as [string | null, (id: string | null) => void];
  /** Imagem em recorte (uma por vez); abrir fecha a folha que estiver aberta. */
  const [ajustando, setAjustando] = useState(null) as [string | null, (c: string | null) => void];
  const ctxAjuste: ContextoAjuste = {
    ativo: ajustando,
    iniciar: (chave: string) => {
      setFolha(null);
      setAjustando(chave);
    },
    encerrar: () => setAjustando(null),
  };
  const liberado = useRef(false);
  const sujoRef = useRef(false);
  sujoRef.current = v !== salvo;

  const sel = v.blocos.find((b) => b.id === selId) ?? null;

  // Texto selecionado: clique fora dele (e fora da barra) ou Esc tira a seleção.
  useEffect(() => {
    if (!textoSel) return;
    const fora = (e: PointerEvent) => {
      const c = e.composedPath();
      if (document.documentElement.hasAttribute('data-ap-conta-gotas')) return;
      if (c.includes(textoSel.el) || c.some((n) => n instanceof Element && n.classList.contains('ap-eb'))) return;
      setTextoSel(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !textoSel.el.isContentEditable) setTextoSel(null);
    };
    document.addEventListener('pointerdown', fora, true);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fora, true);
      document.removeEventListener('keydown', esc);
    };
  }, [textoSel]);

  // Num título com destaque, selecionar uma palavra (inclusive durante a edição) muda o alvo da barra.
  useEffect(() => {
    if (!textoSel || !TITULOS_COM_DESTAQUE.has(textoSel.id)) return;
    const mudou = () => {
      const sel = trechoSelecionado(textoSel.el);
      if (sel && (normTxt(sel.trecho) !== normTxt(textoSel.trecho) || !textoSel.faixa)) setTextoSel((ant: TextoSel | null) => (ant ? { ...ant, ...sel } : ant));
    };
    document.addEventListener('selectionchange', mudou);
    return () => document.removeEventListener('selectionchange', mudou);
  }, [textoSel]);

  /** Barra de estilo num texto de seção nativa: grava o estilo daquele texto na seção. */
  /**
   * Clique num texto: nos títulos da capa e da busca, uma palavra selecionada com o mouse (ou um clique
   * no trecho já em destaque) vira o alvo da barra — a cor escolhida passa a destacar só aquele trecho.
   */
  const selecionarTexto = (blocoId: string, id: string, el: HTMLElement) => {
    let trecho: string | undefined;
    let faixa: Range | undefined;
    if (TITULOS_COM_DESTAQUE.has(id)) {
      const sel = trechoSelecionado(el);
      const bloco = v.blocos.find((b) => b.id === blocoId) as { destaque?: string } | undefined;
      const duplo = palavraDuplo.current && Date.now() - palavraDuplo.current.t < 1000 ? palavraDuplo.current.txt : '';
      if (sel) ({ trecho, faixa } = sel);
      // Dois cliques numa palavra: o navegador a seleciona antes de o texto entrar em edição.
      else if (duplo) {
        trecho = duplo;
        // A edição começa com o texto todo selecionado: volta a seleção para só a palavra.
        if (el.isContentEditable) window.setTimeout(() => selecionarPalavra(el, duplo), 0);
      }
      else if (ultimoClique.current?.closest?.('[data-destaque]') && el.contains(ultimoClique.current) && bloco?.destaque) trecho = bloco.destaque;
    }
    setTextoSel((ant: TextoSel | null) => {
      // O mesmo texto trocou de elemento (entrou ou saiu da edição): mantém o trecho escolhido.
      if (!trecho && ant && ant.blocoId === blocoId && ant.id === id && ant.el !== el) return { ...ant, el };
      return { blocoId, id, el, trecho, faixa };
    });
  };

  /** Tira o destaque do título (o trecho volta à cor do título). */
  const removerDestaque = () => {
    if (!textoSel) return;
    const { blocoId } = textoSel;
    aplicar((x) => ({ ...x, blocos: x.blocos.map((b) => (b.id === blocoId ? ({ ...b, destaque: '' } as Bloco) : b)) }), `${blocoId}:destaque`);
    setTextoSel({ ...textoSel, trecho: undefined, faixa: undefined });
  };

  const estiloTexto = (acao: AcaoEstilo) => {
    if (!textoSel) return;
    const { blocoId, el, trecho } = textoSel;
    // Trecho do título: o estilo vai para o destaque, e o destaque passa a ser esse trecho.
    const id = trecho ? CHAVE_DESTAQUE : textoSel.id;
    if (trecho) window.getSelection()?.removeAllRanges();
    const est = lerEstado({ el, icone: false });
    const patch: EstiloTexto =
      acao.tipo === 'negrito' ? { negrito: !est.negrito } : acao.tipo === 'italico' ? { italico: !est.italico } : acao.tipo === 'sublinhado' ? { sublinhado: !est.sublinhado } : acao.tipo === 'cor' ? { cor: acao.valor } : acao.tipo === 'fundo' ? { fundo: acao.valor } : acao.tipo === 'hover' ? { hover: acao.valor } : { fonte: (acao as { valor: string }).valor || undefined };
    aplicar(
      (x) => ({
        ...x,
        blocos: x.blocos.map((b) => (b.id === blocoId ? ({ ...b, ...(trecho ? { destaque: trecho } : {}), estilos: { ...b.estilos, [id]: { ...b.estilos?.[id], ...patch } } } as Bloco) : b)),
      }),
      `${blocoId}:estilo-${id}-${acao.tipo}`,
    );
  };

  /**
   * Onde a barra fica no destaque: lido depois de cada atualização (o trecho vira destaque e o título
   * é redesenhado), então a barra não pula para cima do título inteiro.
   */
  const ancoraDoTrecho = (t: TextoSel) => () => {
    if (!t.trecho) return null;
    const norm = (x: string | null) => (x ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
    const hl = t.el.querySelector('[data-destaque]');
    if (hl && norm(hl.textContent) === norm(t.trecho)) return hl.getBoundingClientRect();
    const r = t.faixa?.getBoundingClientRect();
    return r && r.width ? r : null;
  };
  /** Botão da capa/chamada e link secundário da capa: o link se edita na própria barra. */
  const linkDoTexto = (t: TextoSel) => {
    const b = v.blocos.find((x) => x.id === t.blocoId);
    if (!b) return undefined;
    const campoLink = t.id === 'Texto do botão' && (b.tipo === 'hero' || b.tipo === 'chamada') ? 'link' : t.id === 'Link secundário' && b.tipo === 'hero' ? 'link2' : null;
    if (!campoLink) return undefined;
    return {
      valor: ((b as unknown as Record<string, string | undefined>)[campoLink] ?? '') as string,
      onChange: (url: string) =>
        aplicar((x) => ({ ...x, blocos: x.blocos.map((y) => (y.id === b.id ? ({ ...y, [campoLink]: url } as Bloco) : y)) }), `${b.id}:${campoLink}`),
    };
  };
  /** Cor guardada: a do destaque (ou a cor da vitrine) no trecho; nos outros textos, só se for degradê. */
  const corGuardada = (t: TextoSel) => {
    const est = v.blocos.find((b) => b.id === t.blocoId)?.estilos;
    if (t.trecho) return est?.[CHAVE_DESTAQUE]?.cor ?? (v.destaque || DESTAQUE_PADRAO);
    const c = est?.[t.id]?.cor;
    return ehGradiente(c) ? c : undefined;
  };

  // Navbar selecionada: clique fora dela (e fora da barra) ou Esc tira a seleção.
  useEffect(() => {
    if (!navSel) return;
    const fora = (e: PointerEvent) => {
      if (document.documentElement.hasAttribute('data-ap-conta-gotas')) return;
      if (e.composedPath().some((n) => n instanceof Element && (n.classList.contains('ap-eb') || n.classList.contains('vi-navbar')))) return;
      setNavSel(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setNavSel(false);
    document.addEventListener('pointerdown', fora, true);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fora, true);
      document.removeEventListener('keydown', esc);
    };
  }, [navSel]);

  // Trava a rolagem da página do admin enquanto o editor cobre a tela.
  useEffect(() => {
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = 'hidden';
    html.classList.add('vi-aberto');
    return () => {
      html.style.overflow = antes;
      html.classList.remove('vi-aberto');
    };
  }, []);

  // Saída pelo voltar do navegador / troca de seção do admin: avisa se houver alterações não salvas.
  useEffect(() => {
    const onHash = (e: HashChangeEvent) => {
      if (!sujoRef.current || liberado.current) return;
      e.stopImmediatePropagation();
      let destino = '#vitrines';
      try {
        destino = new URL(e.newURL).hash || '#';
      } catch {
        /* mantém o padrão */
      }
      window.history.replaceState(window.history.state, '', e.oldURL);
      setSaida(destino);
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      if (!sujoRef.current || liberado.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('hashchange', onHash, true);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('hashchange', onHash, true);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, []);

  /** Sair do editor para outra seção do admin (confirma se houver alterações não salvas). */
  const irPara = (destino: string) => {
    if (sujoRef.current && !liberado.current) setSaida(destino);
    else window.location.hash = destino.replace(/^#/, '');
  };

  // Links do admin (menu lateral etc.) com alterações não salvas: confirma antes de trocar de seção.
  // (O admin troca de seção no hashchange antes do editor, então o aviso tem de vir no clique.)
  useEffect(() => {
    const onClique = (e: MouseEvent) => {
      if (!sujoRef.current || liberado.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const a = (e.target as HTMLElement)?.closest?.('a[href^="#"]');
      if (!a || a.closest('.vi')) return;
      e.preventDefault();
      setSaida(a.getAttribute('href') || '#vitrines');
    };
    document.addEventListener('click', onClique, true);
    return () => document.removeEventListener('click', onClique, true);
  }, []);

  const sair = () => {
    liberado.current = true;
    const d = saida ?? '#vitrines';
    setSaida(null);
    window.location.hash = d.replace(/^#/, '');
  };

  const podeSalvar = novo || v !== salvo;
  const salvar = () => {
    const r = vitrineStore.salvar({ ...v, nome: v.nome.trim() || 'Nova vitrine' });
    h.redefinir(r.vitrine);
    setSalvo(r.vitrine);
    if (novo) {
      setNovo(false);
      window.history.replaceState(window.history.state, '', `#vitrines/${r.vitrine.id}`);
    }
    toast.push(r.persistido ? 'Vitrine salva' : 'Vitrine salva só nesta sessão: o navegador não permitiu gravar.', r.persistido ? 'success' : 'error');
  };

  // ── Alterações ──
  const setBloco = (id: string, patch: Partial<Bloco>, chave?: string) =>
    aplicar((x) => ({ ...x, blocos: x.blocos.map((b) => (b.id === id ? ({ ...b, ...patch } as Bloco) : b)) }), chave ? `${id}:${chave}` : undefined);
  const edDe = <B extends Bloco>(b: B): EdBloco<B> => ({ set: (patch, chave) => setBloco(b.id, patch as Partial<Bloco>, chave) });

  const rolarAte = (id: string) =>
    window.setTimeout(() => document.querySelector(`[data-bloco="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);

  const inserir = (tipo: TipoBloco, depoisDe: string | null) => {
    const nb = novoBloco(tipo);
    aplicar((x) => {
      const bl = x.blocos.slice();
      const i = depoisDe ? bl.findIndex((b) => b.id === depoisDe) : -1;
      bl.splice(depoisDe ? (i < 0 ? bl.length : i + 1) : 0, 0, nb);
      return { ...x, blocos: bl };
    });
    setSelId(nb.id);
    rolarAte(nb.id);
    if (nb.tipo === 'carrossel') setConteudos(nb.id);
    if (nb.tipo === 'html') setCodigo(nb.id);
  };

  const mover = (id: string, dir: -1 | 1) => {
    aplicar((x) => {
      const i = x.blocos.findIndex((b) => b.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= x.blocos.length) return x;
      const bl = x.blocos.slice();
      [bl[i], bl[j]] = [bl[j], bl[i]];
      return { ...x, blocos: bl };
    });
    rolarAte(id);
  };
  const duplicar = (id: string) => {
    const orig = v.blocos.find((b) => b.id === id);
    if (!orig) return;
    const copia = duplicarBloco(orig);
    aplicar((x) => {
      const i = x.blocos.findIndex((b) => b.id === id);
      const bl = x.blocos.slice();
      bl.splice(i + 1, 0, copia);
      return { ...x, blocos: bl };
    });
    setSelId(copia.id);
    rolarAte(copia.id);
  };
  const excluir = (id: string) => {
    aplicar((x) => ({ ...x, blocos: x.blocos.filter((b) => b.id !== id) }));
    setSelId(null);
    setFolha(null);
    toast.push(`Seção excluída. ${MOD}+Z desfaz.`);
  };

  // Carrossel: itens no lugar
  const setItens = (id: string, fn: (itens: ItemCarrossel[]) => ItemCarrossel[]) =>
    aplicar((x) => ({ ...x, blocos: x.blocos.map((b) => (b.id === id && b.tipo === 'carrossel' ? { ...b, itens: fn(b.itens) } : b)) }));

  // ── Atalhos ──
  const teclas = useRef((_e: KeyboardEvent) => {}) as { current: (e: KeyboardEvent) => void };
  teclas.current = (e: KeyboardEvent) => {
    if (document.querySelector('.adm-modal, .vf-root, .ap-sheet-raiz, .ap-folha, .ap-aj')) return;
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (mod && k === 's') {
      e.preventDefault();
      if (podeSalvar) salvar();
      return;
    }
    const digitando = isCampoDeTexto(e.target) || !!(e.target as HTMLElement)?.isContentEditable;
    if (digitando) return;
    if (mod && (k === 'z' || k === 'y')) {
      e.preventDefault();
      if (k === 'y' || e.shiftKey) refazer();
      else desfazer();
      return;
    }
    if (!sel) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setSelId(null);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      excluir(sel.id);
    } else if (mod && k === 'd') {
      e.preventDefault();
      duplicar(sel.id);
    } else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      mover(sel.id, e.key === 'ArrowUp' ? -1 : 1);
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => teclas.current(e);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /** Título/descrição de carrosséis e diagnósticos (dois cliques). */
  const editarTexto = (blocoId: string, patch: { titulo?: string; descricao?: string }) => setBloco(blocoId, patch as Partial<Bloco>, `texto-${Object.keys(patch)[0]}`);

  /** Cada seção com o componente editável (o mesmo que o aluno vê). */
  const trocarBloco = (b: Bloco) => {
    switch (b.tipo) {
      case 'hero':
        return { largo: true, conteudo: <HeroBloco b={b} ed={edDe(b)} /> };
      case 'pesquisa':
        return { largo: true, conteudo: <PesquisaBloco b={b} ed={edDe(b)} /> };
      case 'banner':
        return {
          largo: true,
          conteudo: (
            <BannerAluno
              b={b}
              onImagem={(i: number, url: string) => setBloco(b.id, { slides: b.slides.map((s, k) => (k === i ? { ...s, imagem: url, ajuste: undefined } : s)) } as Partial<Bloco>)}
              onAjuste={(i: number, a) => setBloco(b.id, { slides: b.slides.map((s, k) => (k === i ? { ...s, ajuste: a } : s)) } as Partial<Bloco>)}
            />
          ),
        };
      case 'carrossel':
        return {
          conteudo: (
            <CarrosselEditor
              b={b}
              estiloPadrao={v.estiloPadrao}
              editarTexto={editarTexto}
              ed={{
                mover: (de, para) =>
                  setItens(b.id, (l) => {
                    const c = l.slice();
                    const [x] = c.splice(de, 1);
                    c.splice(para, 0, x);
                    return c;
                  }),
                remover: (uid) => setItens(b.id, (l) => l.filter((it) => it.uid !== uid)),
                adicionar: () => setConteudos(b.id),
                imagem: (uid, url) => setItens(b.id, (l) => l.map((it) => (it.uid === uid ? { ...it, imagem: url } : it))),
              }}
            />
          ),
        };
      case 'recursos':
        return { conteudo: <RecursosBloco b={b} ed={edDe(b)} /> };
      case 'numeros':
        return { conteudo: <NumerosBloco b={b} ed={edDe(b)} /> };
      case 'chamada':
        return { conteudo: <ChamadaBloco b={b} ed={edDe(b)} /> };
      case 'richtext':
        return { conteudo: <TextoBloco b={b} ed={edDe(b)} /> };
      case 'html':
        return { largo: b.largura === 'tela', conteudo: <HtmlBloco b={b} ed={edDe(b)} /> };
      default:
        return undefined;
    }
  };

  /** Contorno, rótulo e barra de ações de cada seção. */
  const controlesSecao = (b: Bloco, i: number, total: number) => {
    const meta = BLOCO_META[b.tipo];
    const Icone = meta.Icone;
    const nomeSecao = `${meta.rotulo}: ${tituloBloco(b)}`;
    const ativo = b.id === selId;
    return (
      <div className={`ed-sec${ativo ? ' is-sel' : ''}`}>
        <span className="ed-rotulo" aria-hidden="true">
          <Icone size={13} />
          {meta.curto}
        </span>
        <div className="ed-barra" role="toolbar" aria-label={`Ações da seção ${nomeSecao}`}>
          <button
            type="button"
            className={`ed-bt is-rotulo${folha?.tipo === 'ajustes' && folha.id === b.id ? ' is-on' : ''}`}
            aria-haspopup="dialog"
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              setSelId(b.id);
              const el = e.currentTarget;
              setFolha(folha?.tipo === 'ajustes' && folha.id === b.id ? null : { tipo: 'ajustes', id: b.id, ancora: el });
            }}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            Ajustes
          </button>
          <span className="ed-barra-sep" aria-hidden="true" />
          <button type="button" className="ed-bt" data-tip="Subir" aria-label={`Subir ${nomeSecao}`} disabled={i <= 0} onClick={() => mover(b.id, -1)}>
            <ChevronUp size={17} aria-hidden="true" />
          </button>
          <button type="button" className="ed-bt" data-tip="Descer" aria-label={`Descer ${nomeSecao}`} disabled={i >= total - 1} onClick={() => mover(b.id, 1)}>
            <ChevronDown size={17} aria-hidden="true" />
          </button>
          <span className="ed-barra-sep" aria-hidden="true" />
          <button type="button" className="ed-bt" data-tip="Duplicar" aria-label={`Duplicar ${nomeSecao}`} onClick={() => duplicar(b.id)}>
            <Copy size={15} aria-hidden="true" />
          </button>
          <button type="button" className="ed-bt is-perigo" data-tip="Excluir" aria-label={`Excluir ${nomeSecao}`} onClick={() => excluir(b.id)}>
            <Trash2 size={15} aria-hidden="true" />
          </button>
          <span className="ed-barra-sep" aria-hidden="true" />
          <button
            type="button"
            className={`ed-bt${folha?.tipo === 'inserir' && folha.depoisDe === b.id ? ' is-on' : ''}`}
            data-tip="Adicionar seção abaixo"
            aria-label={`Adicionar seção depois de ${nomeSecao}`}
            aria-haspopup="dialog"
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              setSelId(b.id);
              setFolha({ tipo: 'inserir', depoisDe: b.id, ancora: e.currentTarget });
            }}
          >
            <Plus size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  };

  const nome = v.nome.trim() || 'Vitrine sem título';
  const blocoAjustes = folha?.tipo === 'ajustes' ? v.blocos.find((b) => b.id === folha.id) : undefined;
  const carrosselConteudos = conteudos ? v.blocos.find((b): b is BlocoCarrossel => b.id === conteudos && b.tipo === 'carrossel') : undefined;
  const blocoCodigo = codigo ? v.blocos.find((b): b is BlocoHtml => b.id === codigo && b.tipo === 'html') : undefined;

  return (
    <ProvedorAjusteImagem value={ctxAjuste}>
    <div className={`vi${sel ? ' tem-sel' : ''}`} role="dialog" aria-modal="true" aria-label={`Editando a vitrine ${nome}`}>
      {/* Navbar do aluno: aparência real, mas sem navegar para fora do editor */}
      <div
        className={`vi-navbar${navSel ? ' is-sel' : ''}`}
        onDoubleClickCapture={(e: React.MouseEvent) => {
          const t = (e.target as HTMLElement).closest?.('.vt-inline') as HTMLElement | null;
          const sel = t ? trechoSelecionado(t) : null;
          palavraDuplo.current = sel ? { txt: sel.trecho, t: Date.now() } : null;
        }}
        onClickCapture={(e: React.MouseEvent) => {
          const t = e.target as HTMLElement;
          // Um clique na logo ou numa área vazia da barra seleciona a navbar (cor e logo).
          if (t.closest?.('[data-nb-logo]') || (t.closest?.('header') && !t.closest?.('button, a, input, nav, [role="menu"]'))) {
            e.preventDefault();
            e.stopPropagation();
            setNavSel(true);
            return;
          }
          const link = t.closest?.('a[href]');
          if (!link) return;
          e.preventDefault();
          toast.push('A navegação da barra fica desativada no editor.', 'info');
        }}
      >
        <Suspense fallback={<div className="vi-navbar-ph" aria-hidden="true" />}>
          <TopbarAluno
            onMenuToggle={semAcao}
            setActiveTab={semAcao}
            activeTab="Explorar"
            onSelectVitrine={semAcao}
            aparencia={v.navbar}
            renderMegaMenu={() => (
              <Suspense fallback={null}>
                <MegaMenuEditor
                  atualId={v.id}
                  onEditar={(alvo: Vitrine) => setEditando(alvo.id === v.id ? v : alvo)}
                  onExemplo={(_id: string, n: string) => toast.push(`“${n}” é uma vitrine de exemplo do aluno e ainda não pode ser editada aqui.`, 'info')}
                  onAbrir={(id: string) => {
                    if (id !== v.id) window.location.hash = `vitrines/${id}`;
                  }}
                  onCriada={(nova: Vitrine, persistido: boolean) =>
                    toast.push(
                      persistido ? `“${nova.nome}” criada. Vazia, ela funciona como categoria: passe o mouse para adicionar ramos.` : 'Vitrine criada só nesta sessão (o navegador não permitiu gravar).',
                      persistido ? 'success' : 'error',
                    )
                  }
                />
              </Suspense>
            )}
          />
        </Suspense>
      </div>

      {/* A vitrine, como o aluno vê — e editável */}
      <main
        className={`vi-canvas${entrando ? ' is-entrando' : ''}`}
        aria-label="Vitrine"
        onClickCapture={(e: React.MouseEvent) => {
          // Cliques em popovers abertos por uma seção (renderizados no body) chegam aqui pelo React: ignorar.
          if (!(e.currentTarget as HTMLElement).contains(e.target as Node)) return;
          ultimoClique.current = e.target as Element;
          const secao = (e.target as HTMLElement).closest?.('[data-bloco]');
          setSelId(secao ? secao.getAttribute('data-bloco') : null);
        }}
      >
        {v.blocos.length ? (
          <>
            <VitrineRender vitrine={v} extraSecao={controlesSecao} trocarBloco={trocarBloco} editarTexto={editarTexto} selecionarTexto={selecionarTexto} />
            {/* Sempre logo abaixo da última seção */}
            <div className="ap ed-add-fim" style={{ background: v.cores.fundo }}>
              <Botao
                variante="primario"
                Icone={Plus}
                onClick={(e) => setFolha({ tipo: 'inserir', depoisDe: v.blocos[v.blocos.length - 1].id, ancora: e.currentTarget })}
              >
                Adicionar seção
              </Botao>
            </div>
          </>
        ) : (
          <div className="ed-vazia" style={{ background: v.cores.fundo, color: v.cores.fonteTitulos }}>
            <div className="ed-vazia-caixa">
              <span className="ed-vazia-ico" aria-hidden="true">
                <LayoutTemplate size={28} />
              </span>
              <h2>Comece a sua vitrine</h2>
              <p>Adicione a primeira seção. Tudo pode ser trocado depois, direto aqui.</p>
              <Botao variante="primario" Icone={Plus} onClick={(e) => setFolha({ tipo: 'inserir', depoisDe: null, ancora: e.currentTarget })}>
                Adicionar seção
              </Botao>
              {/* Atalho discreto: começar por uma vitrine pronta de um tema (dá para desfazer). */}
              <div className="ed-vazia-temas">
                <span className="ed-vazia-ou">ou comece com um tema</span>
                <div className="ed-vazia-lista">
                  {TEMAS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className="ed-vazia-tema"
                      title={t.descricao}
                      onClick={() => {
                        aplicar((x) => ({ ...x, temaId: t.id, cores: { ...t.cores }, blocos: blocosDoTema(t, itensSeed) }), 'tema-pronto');
                        animarEntrada();
                      }}
                    >
                      <span className="ap-vs-tema-chip" style={{ background: t.cores.fundo }} aria-hidden="true">
                        <span style={{ background: t.cores.fundoCartao }} />
                        <span style={{ background: t.cores.fonteTitulos }} />
                      </span>
                      <span className="ed-vazia-tema-nome">{t.nome}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Botão flutuante sobre a logo: pequeno em repouso, expande no hover */}
      <button type="button" className="ed-logo-back" onClick={() => irPara('#trilhas')} aria-label="Voltar">
        <ArrowLeft size={14} aria-hidden="true" />
        <span className="ed-logo-back-txt">Voltar</span>
      </button>

      {/* Cápsula desfazer/refazer/salvar — flutuante no canto direito da navbar */}
      <div className="ed-pill" role="toolbar" aria-label="Vitrine">
        <button type="button" className="ed-bt" data-tip={`Desfazer  ${MOD}Z`} aria-label="Desfazer" disabled={!h.podeDesfazer} onClick={desfazer}>
          <Undo2 size={16} aria-hidden="true" />
        </button>
        <button type="button" className="ed-bt" data-tip={`Refazer  ${MOD}⇧Z`} aria-label="Refazer" disabled={!h.podeRefazer} onClick={refazer}>
          <Redo2 size={16} aria-hidden="true" />
        </button>
        <button type="button" className="ed-salvar" onClick={salvar} disabled={!podeSalvar}>
          {podeSalvar ? (
            'Salvar'
          ) : (
            <>
              <Check size={15} aria-hidden="true" />
              Salvo
            </>
          )}
        </button>
      </div>

      <Folha
        ancora={folha?.ancora ?? null}
        aberto={!!folha}
        onFechar={() => setFolha(null)}
        titulo={folha?.tipo === 'ajustes' ? (blocoAjustes ? BLOCO_META[blocoAjustes.tipo].rotulo : '') : 'Adicionar seção'}
        largura={folha?.tipo === 'inserir' ? 404 : blocoAjustes?.tipo === 'carrossel' ? 880 : 340}
        alturaMax={blocoAjustes?.tipo === 'carrossel' && folha?.tipo === 'ajustes' ? 720 : undefined}
      >
        {folha?.tipo === 'ajustes' && blocoAjustes && (
          <Ajustes
            b={blocoAjustes}
            vitrine={v}
            set={(p, c) => setBloco(blocoAjustes.id, p, c)}
            onEditarCodigo={() => {
              setFolha(null);
              setCodigo(blocoAjustes.id);
            }}
          />
        )}
        {folha?.tipo === 'inserir' && (
          <EscolherBloco
            onEscolher={(tipo) => {
              const depoisDe = folha.depoisDe;
              setFolha(null);
              inserir(tipo, depoisDe);
            }}
          />
        )}
      </Folha>

      {carrosselConteudos && (
        <ConteudosSheet
          b={carrosselConteudos}
          onFechar={() => setConteudos(null)}
          onAtualizado={(novo: ItemCarrossel) => {
            // Conteúdo editado: os cartões dele em todos os carrosséis desta vitrine pegam os dados novos.
            aplicar((x) => ({
              ...x,
              blocos: x.blocos.map((bl) =>
                bl.tipo === 'carrossel'
                  ? { ...bl, itens: bl.itens.map((it) => (it.tipo === novo.tipo && it.refId === novo.refId ? { ...it, ...novo, uid: it.uid, imagem: novo.imagem ?? it.imagem } : it)) }
                  : bl,
              ),
            }));
            toast.push(`“${novo.titulo}” atualizado`);
          }}
          onAdicionar={(itens: ItemCarrossel[]) => {
            if (!itens.length) return;
            setItens(carrosselConteudos.id, (l) => [...l, ...itens.filter((n) => !l.some((it) => it.tipo === n.tipo && it.refId === n.refId))]);
            toast.push(itens.length === 1 ? `“${itens[0].titulo}” entrou no carrossel` : `${itens.length} conteúdos entraram no carrossel`);
          }}
        />
      )}

      {navSel && <BarraNavbar navbar={v.navbar} onChange={(patch, chave) => aplicar((x) => ({ ...x, navbar: { ...x.navbar, ...patch } }), `navbar:${chave}`)} />}
      {textoSel && textoSel.el.isConnected && (
        <BarraEstilo
          alvo={{ el: textoSel.el, icone: false }}
          chave={`${textoSel.blocoId}:${textoSel.id}`}
          ancora={textoSel.trecho ? ancoraDoTrecho(textoSel) : undefined}
          onAcao={estiloTexto}
          gradiente={!textoSel.id.startsWith(CHAVE_CARTAO)}
          corAtual={corGuardada(textoSel)}
          fundoAtual={(() => {
            const f = v.blocos.find((b) => b.id === textoSel.blocoId)?.estilos?.[textoSel.id]?.fundo;
            return ehGradiente(f) ? f : undefined;
          })()}
          onRemoverDestaque={textoSel.trecho ? removerDestaque : undefined}
          link={linkDoTexto(textoSel)}
          corHover={
            textoSel.id.startsWith(CHAVE_CARTAO)
              ? (v.blocos.find((b) => b.id === textoSel.blocoId)?.estilos?.[textoSel.id]?.hover ?? (v.destaque || DESTAQUE_PADRAO))
              : undefined
          }
        />
      )}

      {editando && (
        <VitrineSheet
          vitrine={editando}
          onFechar={() => setEditando(null)}
          onSalvo={(gravada: Vitrine, persistido: boolean) => {
            if (gravada.id === v.id) {
              // A vitrine aberta: a folha gravou o rascunho dela inteiro, então o editor fica em dia (e salvo).
              // Trocou de tema (vitrine pronta nova): a página entra animada.
              if (gravada.temaId !== v.temaId) animarEntrada();
              h.redefinir(gravada);
              setSalvo(gravada);
              if (novo) setNovo(false);
            }
            toast.push(persistido ? 'Vitrine salva' : 'Vitrine salva só nesta sessão: o navegador não permitiu gravar.', persistido ? 'success' : 'error');
          }}
        />
      )}

      {blocoCodigo && (
        <EditorHtml
          b={blocoCodigo}
          vars={varsTema(v)}
          onFechar={() => setCodigo(null)}
          onSalvar={(p) => {
            setBloco(blocoCodigo.id, p as Partial<Bloco>);
            setCodigo(null);
          }}
        />
      )}

      {saida !== null && (
        <ConfirmDialog
          title="Sair sem salvar?"
          message={`As alterações em “${nome}” ainda não foram salvas e serão perdidas se você sair agora.`}
          confirmLabel="Sair sem salvar"
          danger
          onConfirm={sair}
          onCancel={() => setSaida(null)}
        />
      )}
    </div>
    </ProvedorAjusteImagem>
  );
}

export default VitrineImersiva;
