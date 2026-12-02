import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Award,
  Bold,
  BookOpen,
  ChartColumn,
  ChevronRight,
  Clock,
  Globe,
  GraduationCap,
  Heading2,
  Heading3,
  Heart,
  ImagePlus,
  Italic,
  Lightbulb,
  Link as LinkIcon,
  List,
  ListOrdered,
  MessageCircle,
  Pilcrow,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { prepareImage, useAdminToast } from '../../adminUi';
import { novoId } from '../contrato';
import { InlineText, sanitizarHtml } from '../vitrineUi';
import { CHAVE_DESTAQUE, cssDoDestaque, cssDoEstilo, useEstiloTexto } from './estiloTexto';
import { ICONES_RECURSO, type BlocoChamada, type BlocoHero, type BlocoNumeros, type BlocoPesquisa, type BlocoRecursos, type BlocoRichText } from '../vitrineStore';
import { Folha, Grupo, LinhaCor, normalizarCor, useFolha } from './ApUi';
import { ImagemEnquadrada, useAjusteImagem } from './AjusteImagem';
import './blocos.css';

/**
 * Seções da vitrine com o mesmo componente para o aluno e para o editor imersivo.
 * Sem `ed`, renderizam estáticas. Com `ed`, os textos se editam com dois cliques, as imagens
 * se trocam com dois cliques ou arrastando um arquivo, e os itens ganham adicionar/remover no lugar.
 */

export interface EdBloco<B> {
  set: (patch: Partial<B>, chave?: string) => void;
}

export const ICONE_RECURSO: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  target: Target,
  award: Award,
  rocket: Rocket,
  graduation: GraduationCap,
  users: Users,
  clock: Clock,
  shield: ShieldCheck,
  chart: ChartColumn,
  book: BookOpen,
  lightbulb: Lightbulb,
  heart: Heart,
  zap: Zap,
  globe: Globe,
  trophy: Trophy,
  message: MessageCircle,
};

/** Trecho em destaque dentro de um texto (primeira ocorrência, sem diferenciar maiúsculas). */
export function realce(texto: string, destaque: string, classe = 'bx-hl', estilo?: React.CSSProperties): React.ReactNode {
  const d = destaque.trim();
  const i = d ? texto.toLowerCase().indexOf(d.toLowerCase()) : -1;
  if (i < 0) return texto;
  return (
    <>
      {texto.slice(0, i)}
      <span className={classe} data-destaque="" style={estilo}>{texto.slice(i, i + d.length)}</span>
      {texto.slice(i + d.length)}
    </>
  );
}

type TagTexto = 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div' | 'strong';

/** Texto que, no editor, se edita com dois cliques; para o aluno, é só o texto. */
export function Txt({
  valor,
  onSalvar,
  as = 'span',
  className,
  rotulo,
  placeholder,
  multilinha,
  exibir,
  id,
}: {
  /** Chave do estilo deste texto na seção (padrão: o rótulo). */
  id?: string;
  valor: string;
  onSalvar?: (v: string) => void;
  as?: TagTexto;
  className?: string;
  rotulo: string;
  placeholder?: string;
  multilinha?: boolean;
  exibir?: (v: string) => React.ReactNode;
}) {
  const ctx = useEstiloTexto();
  const chave = id ?? rotulo;
  const style = cssDoEstilo(ctx?.estilos?.[chave]);
  if (!onSalvar) {
    if (!valor.trim()) return null;
    const Tag = as as unknown as React.ElementType;
    return <Tag className={className} style={style}>{exibir ? exibir(valor) : valor}</Tag>;
  }
  const selecionar = ctx?.selecionar;
  return <InlineText value={valor} onCommit={onSalvar} label={rotulo} placeholder={placeholder ?? rotulo} as={as} className={className} multilinha={multilinha} exibir={exibir} ativar="duplo" style={style} onSelecionar={selecionar ? (el) => selecionar(chave, el) : undefined} />;
}

/** Atalho: função de salvar um campo de texto do bloco (ou nada, fora do editor). */
function campo<B>(ed: EdBloco<B> | undefined, nome: keyof B) {
  return ed ? (v: string) => ed.set({ [nome]: v } as unknown as Partial<B>, String(nome)) : undefined;
}

/** O arrasto traz uma imagem (arquivo do computador ou imagem de uma página)? */
function aceitaArrasto(dt: DataTransfer) {
  const tipos = Array.from(dt.types);
  return tipos.includes('Files') || tipos.includes('text/uri-list') || tipos.includes('text/html');
}

/** Endereço da imagem arrastada de uma página: o <img> do HTML arrastado ou, na falta, o link. */
function urlDaImagemArrastada(dt: DataTransfer): string | null {
  const html = dt.getData('text/html');
  const src = html ? /<img[^>]+src=["']([^"']+)["']/i.exec(html)?.[1] : undefined;
  const lista = dt.getData('text/uri-list').split(/\r?\n/).find((l) => l && !l.startsWith('#'));
  const url = (src || lista || '').replace(/&amp;/g, '&').trim();
  return /^(https?:|data:image\/)/i.test(url) ? url : null;
}

/**
 * Trocar imagem arrastando um arquivo (ou uma imagem de outra página) para cima, ou com dois cliques.
 * Com `aoDuploClique` (a imagem já existe), os dois cliques abrem o ajuste de recorte em vez da troca.
 */
export function useImagemEditavel(onImagem?: (url: string) => void, aoDuploClique?: () => void) {
  const inputRef = useRef(null) as { current: HTMLInputElement | null };
  const [arrastando, setArrastando] = useState(false) as [boolean, (b: boolean) => void];
  const toast = useAdminToast();

  const carregar = async (f?: File) => {
    if (!f || !onImagem) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(f.type)) {
      toast.push('Use uma imagem PNG, JPG ou WEBP.', 'error');
      return;
    }
    try {
      onImagem(await prepareImage(f, 2400, 900 * 1024));
    } catch (e) {
      toast.push(e instanceof Error ? e.message : 'Não foi possível carregar a imagem.', 'error');
    }
  };

  /** Imagem da web: baixa e otimiza como um arquivo; se o site não deixar baixar, usa o endereço direto. */
  const carregarDaWeb = async (url: string) => {
    if (!onImagem) return;
    try {
      const r = await fetch(url, { mode: 'cors' });
      if (!r.ok) throw new Error(String(r.status));
      const blob = await r.blob();
      const tipo = /^image\/(png|jpe?g|webp|gif)$/i.test(blob.type) ? blob.type : 'image/png';
      onImagem(await prepareImage(new File([blob], 'imagem', { type: tipo }), 2400, 900 * 1024));
    } catch {
      if (/^(https?:|data:image\/)/i.test(url)) onImagem(url);
      else toast.push('Não foi possível usar essa imagem. Salve-a no computador e arraste o arquivo.', 'error');
    }
  };

  if (!onImagem) return { abrir: () => {}, arrastando: false, alvo: {}, input: null as React.ReactNode };
  return {
    abrir: () => inputRef.current?.click(),
    arrastando,
    alvo: {
      onDoubleClick: (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('.vt-inline, button, a, input, .bx-fmt')) return;
        if (aoDuploClique) aoDuploClique();
        else inputRef.current?.click();
      },
      onDragOver: (e: React.DragEvent) => {
        if (!aceitaArrasto(e.dataTransfer)) return;
        e.preventDefault();
        if (!arrastando) setArrastando(true);
      },
      onDragLeave: (e: React.DragEvent) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setArrastando(false);
      },
      onDrop: (e: React.DragEvent) => {
        setArrastando(false);
        if (e.dataTransfer.files?.length) {
          e.preventDefault();
          carregar(e.dataTransfer.files[0]);
          return;
        }
        // Imagem arrastada de outra página (outra aba, Google Imagens…): vem como endereço, não como arquivo.
        const url = urlDaImagemArrastada(e.dataTransfer);
        if (!url) return;
        e.preventDefault();
        setArrastando(false);
        void carregarDaWeb(url);
      },
    },
    input: (
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        hidden
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          carregar(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    ),
  };
}

/** Botão de ação da vitrine: link de verdade para o aluno, texto editável no editor. */
function BotaoAcao({ texto, link, onTexto, classe = 'bx-btn' }: { texto: string; link: string; onTexto?: (v: string) => void; classe?: string }) {
  // Cor do botão escolhida na barra de estilo (o texto do botão guarda o próprio estilo no Txt).
  const estiloBotao = useEstiloTexto()?.estilos?.['Texto do botão'];
  const fundo = estiloBotao?.fundo;
  const style = fundo ? { background: fundo } : undefined;
  if (onTexto) {
    return (
      <span className={classe} style={style}>
        <Txt valor={texto} onSalvar={onTexto} rotulo="Texto do botão" />
      </span>
    );
  }
  const css = { ...cssDoEstilo(estiloBotao), ...style };
  return link ? (
    <a className={classe} href={link} style={css}>
      {texto}
    </a>
  ) : (
    <span className={classe} style={css}>{texto}</span>
  );
}

// ── Capa ─────────────────────────────────────────────────────────────
/** Enquadramento padrão da imagem ao lado do texto (rostos ficam no terço de cima). */
const PADRAO_LADO = { x: 50, y: 24 };
export const chaveImagemCapa = (b: BlocoHero) => `capa-${b.id}`;

export function HeroBloco({ b, ed }: { b: BlocoHero; ed?: EdBloco<BlocoHero> }) {
  /** Cor (ou degradê), fonte… do trecho em destaque no título, escolhidos na barra de estilo. */
  const estDestaque = cssDoDestaque(useEstiloTexto()?.estilos?.[CHAVE_DESTAQUE]);
  const aj = useAjusteImagem();
  const img = useImagemEditavel(ed ? (url) => ed.set({ imagem: url, ajusteImagem: undefined }) : undefined, ed && b.imagem ? () => aj.iniciar(chaveImagemCapa(b)) : undefined);
  return (
    <div
      className={`bx-hero is-${b.layout} is-${b.alinhamento} is-${b.altura}${img.arrastando ? ' is-drop' : ''}${ed ? ' is-ed' : ''}`}
      style={{ '--veu': b.escurecer / 100 } as React.CSSProperties}
      {...img.alvo}
    >
      {b.imagem ? (
        <ImagemEnquadrada
          className="bx-hero-img"
          src={b.imagem}
          ajuste={b.ajusteImagem}
          padrao={b.layout === 'lado' ? PADRAO_LADO : undefined}
          title={ed ? 'Clique duas vezes para recortar e posicionar · arraste outra imagem para trocar' : undefined}
          chave={ed ? chaveImagemCapa(b) : undefined}
          onAjuste={ed ? (a) => ed.set({ ajusteImagem: a }) : undefined}
          onTrocar={ed ? img.abrir : undefined}
        />
      ) : (
        ed && (
          <span className="bx-hero-ph" aria-hidden="true">
            <ImagePlus size={26} />
            Arraste uma imagem ou clique duas vezes
          </span>
        )
      )}
      <span className="bx-hero-veu" aria-hidden="true" />
      <div className="bx-hero-in">
        <div className="bx-hero-txt">
          {b.selo && <Txt as="span" className="bx-selo" valor={b.selo} onSalvar={campo(ed, 'selo')} rotulo="Selo" />}
          <Txt as="h1" className="bx-hero-t" valor={b.titulo} onSalvar={campo(ed, 'titulo')} rotulo="Título da capa" multilinha exibir={(t) => realce(t, b.destaque, 'bx-hl', estDestaque)} />
          <Txt as="p" className="bx-hero-p" valor={b.texto} onSalvar={campo(ed, 'texto')} rotulo="Texto da capa" multilinha />
          {(b.botao || b.botao2) && (
            <div className="bx-acoes">
              {b.botao && <BotaoAcao texto={b.botao} link={b.link} onTexto={campo(ed, 'botao')} />}
              {b.botao2 &&
                (!ed && b.link2 ? (
                  <a className="bx-link" href={b.link2}>
                    <Txt valor={b.botao2} rotulo="Link secundário" />
                    <ChevronRight size={18} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="bx-link">
                    <Txt valor={b.botao2} onSalvar={campo(ed, 'botao2')} rotulo="Link secundário" />
                    <ChevronRight size={18} aria-hidden="true" />
                  </span>
                ))}
            </div>
          )}
        </div>
      </div>
      {img.arrastando && <span className="bx-drop">Solte para usar esta imagem</span>}
      {img.input}
    </div>
  );
}

// ── Cabeçalho comum (Recursos) ───────────────────────────────────────
function Cabecalho({ titulo, descricao, onTitulo, onDescricao }: { titulo: string; descricao: string; onTitulo?: (v: string) => void; onDescricao?: (v: string) => void }) {
  return (
    <header className="bx-cab">
      <Txt as="h2" className="bx-cab-t" valor={titulo} onSalvar={onTitulo} rotulo="Título da seção" />
      {descricao && <Txt as="p" className="bx-cab-d" valor={descricao} onSalvar={onDescricao} rotulo="Subtítulo da seção" multilinha />}
    </header>
  );
}

// ── Recursos ─────────────────────────────────────────────────────────
export function RecursosBloco({ b, ed }: { b: BlocoRecursos; ed?: EdBloco<BlocoRecursos> }) {
  const icones = useFolha();
  const [itemIcone, setItemIcone] = useState(null) as [string | null, (id: string | null) => void];
  const [corAberta, setCorAberta] = useState(false) as [boolean, (b: boolean) => void];
  /** Cor dos ícones desta seção (ausente = cor de destaque da vitrine). */
  const corIcones = b.estilos?.icones?.cor;
  const estiloIcone = corIcones ? { color: corIcones, background: `color-mix(in srgb, ${corIcones} 14%, transparent)` } : undefined;
  const setCorIcones = (cor?: string) => ed?.set({ estilos: { ...b.estilos, icones: { ...b.estilos?.icones, cor } } }, 'cor-icones');
  const setItem = (id: string, patch: Partial<BlocoRecursos['itens'][number]>, chave?: string) =>
    ed?.set({ itens: b.itens.map((it) => (it.id === id ? { ...it, ...patch } : it)) }, chave);
  return (
    <div className={`bx-rec cols-${b.colunas} is-${b.estilo}`}>
      {b.mostrarTitulo && <Cabecalho titulo={b.titulo} descricao={b.descricao} onTitulo={campo(ed, 'titulo')} onDescricao={campo(ed, 'descricao')} />}
      <ul className="bx-rec-grade">
        {b.itens.map((it) => {
          const Icone = ICONE_RECURSO[it.icone] ?? Sparkles;
          return (
            <li key={it.id} className="bx-rec-it ed-item">
              {ed ? (
                <button
                  type="button"
                  className="bx-rec-ico is-ed"
                  style={estiloIcone}
                  aria-label="Trocar ícone"
                  title="Trocar ícone"
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    setItemIcone(it.id);
                    icones.alternar(e.currentTarget);
                  }}
                >
                  <Icone size={22} aria-hidden="true" />
                </button>
              ) : (
                <span className="bx-rec-ico" style={estiloIcone} aria-hidden="true">
                  <Icone size={22} />
                </span>
              )}
              <Txt as="h3" id={`rc-t-${it.id}`} className="bx-rec-t" valor={it.titulo} onSalvar={ed ? (v) => setItem(it.id, { titulo: v }, `rc-t-${it.id}`) : undefined} rotulo="Título do recurso" />
              <Txt as="p" id={`rc-p-${it.id}`} className="bx-rec-p" valor={it.texto} onSalvar={ed ? (v) => setItem(it.id, { texto: v }, `rc-p-${it.id}`) : undefined} rotulo="Texto do recurso" multilinha />
              {ed && b.itens.length > 1 && (
                <button type="button" className="ed-x" aria-label={`Remover ${it.titulo}`} onClick={() => ed.set({ itens: b.itens.filter((x) => x.id !== it.id) })}>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
        {ed && b.itens.length < 8 && (
          <li className="bx-novo-li">
            <button
              type="button"
              className="bx-novo"
              onClick={() => ed.set({ itens: [...b.itens, { id: novoId('rc'), icone: ICONES_RECURSO[b.itens.length % ICONES_RECURSO.length], titulo: 'Novo recurso', texto: 'Descreva este benefício em uma frase.' }] })}
            >
              <Plus size={18} aria-hidden="true" />
              Adicionar recurso
            </button>
          </li>
        )}
      </ul>
      {ed && (
        <Folha ancora={icones.ancora} aberto={icones.aberto} onFechar={() => { setCorAberta(false); icones.fechar(); }} titulo="Ícone" largura={268}>
          <div className="bx-icones" role="radiogroup" aria-label="Ícone">
            {ICONES_RECURSO.map((nome) => {
              const I = ICONE_RECURSO[nome];
              const atual = b.itens.find((x) => x.id === itemIcone)?.icone === nome;
              return (
                <button
                  key={nome}
                  type="button"
                  role="radio"
                  aria-checked={atual}
                  aria-label={nome}
                  className={`bx-icone${atual ? ' is-on' : ''}`}
                  onClick={() => {
                    if (itemIcone) setItem(itemIcone, { icone: nome });
                    icones.fechar();
                  }}
                >
                  <I size={20} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <Grupo rodape="Vale para todos os ícones desta seção.">
            <LinhaCor rotulo="Cor dos ícones" valor={corIcones || (icones.ancora ? normalizarCor(getComputedStyle(icones.ancora).color) : null) || '#F66B0A'} aberto={corAberta} onAlternar={() => setCorAberta(!corAberta)} onChange={(hex) => setCorIcones(hex)} />
            {corIcones && (
              <button type="button" className="ap-linha ap-linha-acao" onClick={() => { setCorAberta(false); setCorIcones(undefined); }}>
                Usar a cor de destaque
              </button>
            )}
          </Grupo>
        </Folha>
      )}
    </div>
  );
}

// ── Números ──────────────────────────────────────────────────────────
export function NumerosBloco({ b, ed }: { b: BlocoNumeros; ed?: EdBloco<BlocoNumeros> }) {
  const setItem = (id: string, patch: Partial<BlocoNumeros['itens'][number]>, chave?: string) =>
    ed?.set({ itens: b.itens.map((it) => (it.id === id ? { ...it, ...patch } : it)) }, chave);
  return (
    <div className={`bx-num is-${b.estilo}`}>
      <ul className="bx-num-grade">
        {b.itens.map((it) => (
          <li key={it.id} className="bx-num-it ed-item">
            <Txt as="strong" id={`nm-v-${it.id}`} className="bx-num-v" valor={it.valor} onSalvar={ed ? (v) => setItem(it.id, { valor: v }, `nm-v-${it.id}`) : undefined} rotulo="Número" />
            <Txt as="span" id={`nm-r-${it.id}`} className="bx-num-r" valor={it.rotulo} onSalvar={ed ? (v) => setItem(it.id, { rotulo: v }, `nm-r-${it.id}`) : undefined} rotulo="Descrição do número" />
            {ed && b.itens.length > 1 && (
              <button type="button" className="ed-x" aria-label={`Remover ${it.valor}`} onClick={() => ed.set({ itens: b.itens.filter((x) => x.id !== it.id) })}>
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
        {ed && b.itens.length < 6 && (
          <li className="bx-num-it is-novo bx-novo-li">
            <button type="button" className="bx-novo is-num" onClick={() => ed.set({ itens: [...b.itens, { id: novoId('nm'), valor: '100%', rotulo: 'novo resultado' }] })}>
              <Plus size={18} aria-hidden="true" />
              Adicionar
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

// ── Chamada ──────────────────────────────────────────────────────────
export function ChamadaBloco({ b, ed }: { b: BlocoChamada; ed?: EdBloco<BlocoChamada> }) {
  return (
    <div className={`bx-cta is-${b.cor} is-${b.alinhamento}`}>
      <div className="bx-cta-txt">
        <Txt as="h2" className="bx-cta-t" valor={b.titulo} onSalvar={campo(ed, 'titulo')} rotulo="Título da chamada" multilinha />
        <Txt as="p" className="bx-cta-p" valor={b.texto} onSalvar={campo(ed, 'texto')} rotulo="Texto da chamada" multilinha />
      </div>
      {b.botao && <BotaoAcao texto={b.botao} link={b.link} onTexto={campo(ed, 'botao')} classe="bx-btn is-claro" />}
    </div>
  );
}

// ── Busca ────────────────────────────────────────────────────────────
export function PesquisaBloco({ b, ed }: { b: BlocoPesquisa; ed?: EdBloco<BlocoPesquisa> }) {
  /** Cor (ou degradê), fonte… do trecho em destaque no título, escolhidos na barra de estilo. */
  const estDestaque = cssDoDestaque(useEstiloTexto()?.estilos?.[CHAVE_DESTAQUE]);
  return (
    <div className={`bx-busca is-${b.fundo ?? 'claro'}`}>
      <div className="bx-busca-in">
        <div className="bx-busca-cx">
          <Txt as="h2" className="bx-busca-t" valor={b.titulo} onSalvar={campo(ed, 'titulo')} rotulo="Título da busca" exibir={(t) => realce(t, b.destaque, 'bx-sub', estDestaque)} />
          <Txt as="p" className="bx-busca-p" valor={b.texto} onSalvar={campo(ed, 'texto')} rotulo="Texto da busca" multilinha />
          <form className="bx-busca-form" role="search" onSubmit={(e: React.FormEvent) => e.preventDefault()}>
            <span className="bx-busca-campo">
              <Search size={18} aria-hidden="true" />
              {ed ? <Txt valor={b.placeholder} onSalvar={campo(ed, 'placeholder')} rotulo="Texto de exemplo do campo" className="bx-busca-ph" /> : <input type="search" placeholder={b.placeholder} aria-label={b.placeholder || 'Pesquisar'} />}
            </span>
            {ed ? (
              <span className="bx-busca-btn">
                <Txt valor={b.botao} onSalvar={campo(ed, 'botao')} rotulo="Texto do botão" />
              </span>
            ) : (
              <button type="submit" className="bx-busca-btn">
                {b.botao || 'Buscar'}
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Texto (rich text) ────────────────────────────────────────────────
/** Botão da barra de formatação: não tira o foco do texto (mantém a seleção). */
function Bt({ on, rotulo, onClick, children }: { on?: boolean; rotulo: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className={on ? 'is-on' : undefined} aria-label={rotulo} title={rotulo} aria-pressed={on} onMouseDown={(e: React.MouseEvent) => e.preventDefault()} onClick={onClick}>
      {children}
    </button>
  );
}

function TextoRico({ html, onSalvar }: { html: string; onSalvar: (v: string) => void }) {
  const [editando, setEditando] = useState(false) as [boolean, (b: boolean) => void];
  const [link, setLink] = useState(null) as [string | null, (v: string | null) => void];
  const [estado, setEstado] = useState({}) as [Record<string, boolean>, (v: Record<string, boolean>) => void];
  const ref = useRef(null) as { current: HTMLDivElement | null };
  const barra = useRef(null) as { current: HTMLDivElement | null };
  const faixa = useRef(null) as { current: Range | null };
  const cancelou = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!editando || !el) return;
    el.innerHTML = sanitizarHtml(html);
    el.focus();
    const sel = window.getSelection();
    if (sel) {
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
      sel.removeAllRanges();
      sel.addRange(r);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editando]);

  const atualizarEstado = () => {
    const bloco = String(document.queryCommandValue('formatBlock') || '').toLowerCase();
    setEstado({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      ul: document.queryCommandState('insertUnorderedList'),
      ol: document.queryCommandState('insertOrderedList'),
      h2: bloco === 'h2',
      h3: bloco === 'h3',
    });
  };

  const sair = (salvar: boolean) => {
    const el = ref.current;
    if (salvar && el && !cancelou.current) {
      const novo = sanitizarHtml(el.innerHTML);
      if (novo !== html) onSalvar(novo);
    }
    cancelou.current = false;
    setLink(null);
    setEditando(false);
  };

  const cmd = (c: string, v?: string) => {
    document.execCommand(c, false, v);
    ref.current?.focus();
    atualizarEstado();
  };
  const bloco = (tag: 'h2' | 'h3' | 'p') => cmd('formatBlock', estado[tag] && tag !== 'p' ? '<p>' : `<${tag}>`);

  if (!editando) {
    return (
      <div className="bx-texto-c ed-editavel" role="button" tabIndex={0} title="Clique duas vezes para editar" onDoubleClick={(e: React.MouseEvent) => { e.stopPropagation(); setEditando(true); }} onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); setEditando(true); } }} dangerouslySetInnerHTML={{ __html: sanitizarHtml(html) }} />
    );
  }

  return (
    <>
      <div ref={barra} className="bx-fmt" role="toolbar" aria-label="Formatação do texto">
        {link === null ? (
          <>
            <Bt rotulo="Título" on={estado.h2} onClick={() => bloco('h2')}>
              <Heading2 size={17} />
            </Bt>
            <Bt rotulo="Subtítulo" on={estado.h3} onClick={() => bloco('h3')}>
              <Heading3 size={17} />
            </Bt>
            <Bt rotulo="Parágrafo" onClick={() => bloco('p')}>
              <Pilcrow size={16} />
            </Bt>
            <span className="bx-fmt-sep" />
            <Bt rotulo="Negrito" on={estado.bold} onClick={() => cmd('bold')}>
              <Bold size={16} />
            </Bt>
            <Bt rotulo="Itálico" on={estado.italic} onClick={() => cmd('italic')}>
              <Italic size={16} />
            </Bt>
            <span className="bx-fmt-sep" />
            <Bt rotulo="Lista" on={estado.ul} onClick={() => cmd('insertUnorderedList')}>
              <List size={17} />
            </Bt>
            <Bt rotulo="Lista numerada" on={estado.ol} onClick={() => cmd('insertOrderedList')}>
              <ListOrdered size={17} />
            </Bt>
            <span className="bx-fmt-sep" />
            <Bt
              rotulo="Link"
              onClick={() => {
                const sel = window.getSelection();
                faixa.current = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
                setLink('https://');
              }}
            >
              <LinkIcon size={16} />
            </Bt>
          </>
        ) : (
          <form
            className="bx-fmt-link"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              const url = (link || '').trim();
              const sel = window.getSelection();
              ref.current?.focus();
              if (faixa.current && sel) {
                sel.removeAllRanges();
                sel.addRange(faixa.current);
              }
              if (url && url !== 'https://') document.execCommand('createLink', false, url);
              setLink(null);
            }}
          >
            <input autoFocus value={link} aria-label="Endereço do link" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLink(e.target.value)} onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setLink(null); ref.current?.focus(); } }} />
            <button type="submit">OK</button>
          </form>
        )}
      </div>
      <div
        ref={ref}
        className="bx-texto-c is-editando"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Texto da seção"
        onKeyUp={atualizarEstado}
        onMouseUp={atualizarEstado}
        onKeyDown={(e: React.KeyboardEvent) => {
          e.stopPropagation();
          if (e.key === 'Escape') {
            e.preventDefault();
            cancelou.current = true;
            sair(false);
          }
          const mod = e.metaKey || e.ctrlKey;
          if (mod && e.key.toLowerCase() === 'b') { e.preventDefault(); cmd('bold'); }
          if (mod && e.key.toLowerCase() === 'i') { e.preventDefault(); cmd('italic'); }
        }}
        onBlur={(e: React.FocusEvent) => {
          if (barra.current?.contains(e.relatedTarget as Node)) return;
          sair(true);
        }}
        onPaste={(e: React.ClipboardEvent) => {
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
      />
    </>
  );
}

export function TextoBloco({ b, ed }: { b: BlocoRichText; ed?: EdBloco<BlocoRichText> }) {
  const html = sanitizarHtml(b.html || '');
  return (
    <div className={`bx-texto is-${b.alinhamento ?? 'esquerda'} is-${b.largura ?? 'estreita'} is-${b.fundo ?? 'nenhum'}`}>
      {ed ? <TextoRico html={b.html} onSalvar={(v) => ed.set({ html: v })} /> : <div className="bx-texto-c" dangerouslySetInnerHTML={{ __html: html }} />}
    </div>
  );
}
