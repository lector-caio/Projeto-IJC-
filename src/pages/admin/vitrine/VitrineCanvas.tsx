import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  FilePlus2,
  GripVertical,
  ImagePlus,
  LayoutTemplate,
  Library,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { TIPOS_ADICIONAR, TIPOS_CRIAR, TIPO_META, type InicioFluxo, type TipoConteudo } from './contrato';
import { CartaoConteudo } from './CartaoConteudo';
import {
  BLOCO_META,
  DESTAQUE_PADRAO,
  DIAGNOSTICOS,
  ESTILOS_CARTAO,
  FONTES_DISPONIVEIS,
  SELO_DIAGNOSTICO,
  TIPOS_BLOCO,
  estiloPorId,
  isDiagnostico,
  tituloBloco,
  type Bloco,
  type BlocoBanner,
  type BlocoCarrossel,
  type BlocoDiagnosticos,
  type BlocoPesquisa,
  type BlocoRichText,
  type EstiloCartaoId,
  type TipoBloco,
  type Vitrine,
} from './vitrineStore';
import { InlineText, MenuItem, Popover, TipoIcone, VtImg, sanitizarHtml, useMedia, usePopover } from './vitrineUi';
import { EstiloCtx, EstilosCartoes, cssDoEstilo, useEstiloTexto } from './editor/estiloTexto';
import { ChamadaBloco, HeroBloco, NumerosBloco, PesquisaBloco, RecursosBloco, TextoBloco } from './editor/blocos';
import { HtmlBloco } from './editor/BlocoHtml';
import { textoDoHtml } from './editor/htmlSeguro';

/**
 * Renderização da vitrine como o aluno vê (cores do tema + cartão padrão), em três modos:
 * - edição (`edicao` presente): contorno ao passar o mouse, alça de arrastar, mini-barra por bloco,
 *   linhas "+" entre blocos, textos editáveis na tela e ações de carrossel vazio;
 * - pré-visualização (sem `edicao`): só a vitrine, com banner em troca automática;
 * - miniatura (`mini`): sem interação (listagem e seletor de modelos).
 */

export interface Arrasto {
  id: string;
  /** Posição de inserção (0..n) na lista atual. */
  para: number;
}

export interface EdicaoCanvas {
  selecionadoId: string | null;
  selecionar: (id: string | null) => void;
  atualizarBloco: (id: string, fn: (b: Bloco) => Bloco, chave?: string) => void;
  inserir: (tipo: TipoBloco, indice: number) => void;
  duplicar: (id: string) => void;
  mover: (id: string, dir: -1 | 1) => void;
  moverPara: (de: number, para: number) => void;
  excluir: (id: string) => void;
  /** Abre o inspector no bloco (no celular, a gaveta). */
  editar: (id: string) => void;
  abrirFluxo: (blocoId: string, inicio: InicioFluxo) => void;
  arrasto: Arrasto | null;
  setArrasto: (a: Arrasto | null) => void;
}

/** Variáveis do tema para o contêiner da vitrine. */
export const varsTema = (v: Vitrine): React.CSSProperties => {
  const fonteObj = FONTES_DISPONIVEIS.find((f) => f.id === v.fonte);
  return {
    '--vv-bg': v.cores.fundo,
    '--vv-card': v.cores.fundoCartao,
    '--vv-border': v.cores.bordaCartao,
    '--vv-ink': v.cores.fonte,
    '--vv-ink-2': v.cores.fonteSecundaria,
    '--vv-title': v.cores.fonteTitulos,
    '--vv-accent': v.destaque || DESTAQUE_PADRAO,
    ...(fonteObj ? { '--vv-font': fonteObj.familia } : {}),
  } as React.CSSProperties;
};

/** O arrasto muda mesmo a ordem? (soltar logo antes/depois de si mesmo não muda) */
export const arrastoValido = (arrasto: Arrasto | null, blocos: Bloco[]) => {
  if (!arrasto) return false;
  const de = blocos.findIndex((b) => b.id === arrasto.id);
  return de >= 0 && arrasto.para !== de && arrasto.para !== de + 1;
};

// ── Trilho horizontal com setas ──────────────────────────────────────
export function Trilho({ children, rotulo, mini }: { children: React.ReactNode; rotulo: string; mini?: boolean }) {
  const ref = useRef(null) as { current: HTMLDivElement | null };
  const qtd = React.Children.count(children);
  const [lim, setLim] = useState({ ini: true, fim: true }) as [{ ini: boolean; fim: boolean }, (v: { ini: boolean; fim: boolean }) => void];

  useEffect(() => {
    const el = ref.current;
    if (!el || mini) return;
    const medir = () => setLim({ ini: el.scrollLeft <= 2, fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    medir();
    el.addEventListener('scroll', medir, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    ro?.observe(el);
    Array.from(el.children).forEach((c) => ro?.observe(c));
    return () => {
      el.removeEventListener('scroll', medir);
      ro?.disconnect();
    };
  }, [mini, qtd]);

  const rolar = (dir: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <div className="vt-trilho-wrap">
      {!mini && !lim.ini && (
        <button type="button" className="vt-trilho-seta is-prev" onClick={() => rolar(-1)} aria-label={`Voltar em ${rotulo}`}>
          <SetaTrilho />
        </button>
      )}
      <div className="vt-trilho" ref={ref} role="list" aria-label={rotulo}>
        {React.Children.map(children, (c: React.ReactNode) => (c ? <div className="vt-trilho-it" role="listitem">{c}</div> : null))}
      </div>
      {!mini && !lim.fim && (
        <button type="button" className="vt-trilho-seta is-next" onClick={() => rolar(1)} aria-label={`Avançar em ${rotulo}`}>
          <SetaTrilho />
        </button>
      )}
    </div>
  );
}

/** Seta do carrossel, a mesma do Lector Live (aponta para a direita; a do início é girada no CSS). */
function SetaTrilho() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <path d="m15.5 0.932-4.3 4.38 14.5 14.6-14.5 14.5 4.3 4.4 14.6-14.6 4.4-4.3-4.4-4.4-14.6-14.6z" />
    </svg>
  );
}

// ── Botão que abre o menu de tipos (Adicionar existente / Criar novo) ─
const DESCRICAO_TIPO: Partial<Record<TipoConteudo, string>> = {
  'minha-area': 'Atalhos da área do aluno',
};

/** "Novo treinamento", "Nova trilha"… (menu Criar novo). */
export const ROTULO_CRIAR: Record<TipoConteudo, string> = {
  treinamento: 'Novo treinamento',
  trilha: 'Nova trilha',
  video: 'Novo vídeo-link',
  documento: 'Novo documento',
  gravacao: 'Nova gravação',
  'minha-area': 'Minha área',
};

export function BotaoFluxo({
  modo,
  onEscolher,
  className,
  children,
  rotulo,
}: {
  modo: 'adicionar' | 'criar';
  onEscolher: (tipo: TipoConteudo) => void;
  className: string;
  children: React.ReactNode;
  /** Nome acessível do botão (quando o conteúdo não basta). */
  rotulo?: string;
}) {
  const pop = usePopover();
  const tipos = modo === 'adicionar' ? TIPOS_ADICIONAR : TIPOS_CRIAR;
  return (
    <>
      <button
        ref={pop.ancora}
        type="button"
        className={className}
        aria-haspopup="menu"
        aria-expanded={pop.aberto}
        aria-label={rotulo}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          pop.alternar();
        }}
      >
        {children}
      </button>
      <Popover ancora={pop.ancora} aberto={pop.aberto} onFechar={pop.fechar} label={modo === 'adicionar' ? 'Adicionar conteúdo existente' : 'Criar conteúdo novo'}>
        <p className="vt-pop-head">{modo === 'adicionar' ? 'Adicionar existente' : 'Criar novo'}</p>
        {tipos.map((t) => (
          <MenuItem
            key={t}
            Icone={TIPO_META[t].Icone}
            cor={TIPO_META[t].cor}
            rotulo={modo === 'adicionar' ? TIPO_META[t].plural : ROTULO_CRIAR[t]}
            descricao={DESCRICAO_TIPO[t]}
            onClick={() => {
              pop.fechar(true);
              onEscolher(t);
            }}
          />
        ))}
      </Popover>
    </>
  );
}

/** As duas ações grandes do carrossel vazio (também usadas no inspector). */
export function AcoesCarrossel({ onEscolher, compacto }: { onEscolher: (inicio: InicioFluxo) => void; compacto?: boolean }) {
  return (
    <div className={`vt-car-acts${compacto ? ' is-compact' : ''}`}>
      <BotaoFluxo modo="adicionar" className="vt-car-act" onEscolher={(tipo) => onEscolher({ modo: 'adicionar', tipo })}>
        <span className="vt-car-act-ico" aria-hidden="true">
          <Library size={20} />
        </span>
        <span className="vt-car-act-txt">
          <strong>Adicionar existente</strong>
          <small>Escolha na biblioteca</small>
        </span>
        <span className="vt-car-act-tipos" aria-hidden="true">
          {TIPOS_ADICIONAR.map((t) => (
            <TipoIcone key={t} tipo={t} size={14} />
          ))}
        </span>
      </BotaoFluxo>
      <BotaoFluxo modo="criar" className="vt-car-act is-create" onEscolher={(tipo) => onEscolher({ modo: 'criar', tipo })}>
        <span className="vt-car-act-ico" aria-hidden="true">
          <FilePlus2 size={20} />
        </span>
        <span className="vt-car-act-txt">
          <strong>Criar novo</strong>
          <small>Cadastre sem sair da vitrine</small>
        </span>
        <span className="vt-car-act-tipos" aria-hidden="true">
          {TIPOS_CRIAR.map((t) => (
            <TipoIcone key={t} tipo={t} size={14} />
          ))}
        </span>
      </BotaoFluxo>
    </div>
  );
}

/** Cartão "+" no fim do trilho (edição): os dois menus num só lugar. */
function CartaoAdicionar({ onEscolher }: { onEscolher: (inicio: InicioFluxo) => void }) {
  const pop = usePopover();
  return (
    <>
      <button
        ref={pop.ancora}
        type="button"
        className="vt-card-add"
        aria-haspopup="menu"
        aria-expanded={pop.aberto}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          pop.alternar();
        }}
      >
        <span className="vt-card-add-ico" aria-hidden="true">
          <Plus size={22} />
        </span>
        <span>Adicionar conteúdo</span>
      </button>
      <Popover ancora={pop.ancora} aberto={pop.aberto} onFechar={pop.fechar} label="Adicionar conteúdo ao carrossel" lado="left" className="is-wide">
        <p className="vt-pop-head">Adicionar existente</p>
        {TIPOS_ADICIONAR.map((t) => (
          <MenuItem
            key={`a-${t}`}
            Icone={TIPO_META[t].Icone}
            cor={TIPO_META[t].cor}
            rotulo={TIPO_META[t].plural}
            onClick={() => {
              pop.fechar(true);
              onEscolher({ modo: 'adicionar', tipo: t });
            }}
          />
        ))}
        <p className="vt-pop-head is-sep">Criar novo</p>
        {TIPOS_CRIAR.map((t) => (
          <MenuItem
            key={`c-${t}`}
            Icone={TIPO_META[t].Icone}
            cor={TIPO_META[t].cor}
            rotulo={ROTULO_CRIAR[t]}
            onClick={() => {
              pop.fechar(true);
              onEscolher({ modo: 'criar', tipo: t });
            }}
          />
        ))}
      </Popover>
    </>
  );
}

// ── Blocos ───────────────────────────────────────────────────────────
/** Edição de textos por duplo clique na visão do aluno (editor imersivo): título e descrição de um bloco. */
export type EditarTexto = (blocoId: string, patch: { titulo?: string; descricao?: string }) => void;

interface ViewProps<B extends Bloco> {
  b: B;
  edicao?: EdicaoCanvas;
  mini?: boolean;
  editarTexto?: EditarTexto;
}

/** Título com o trecho de destaque sublinhado em laranja. */
export function comDestaque(titulo: string, destaque: string): React.ReactNode {
  const d = destaque.trim();
  const i = d ? titulo.toLowerCase().indexOf(d.toLowerCase()) : -1;
  if (i < 0) return titulo;
  return (
    <>
      {titulo.slice(0, i)}
      <span className="vt-hl">{titulo.slice(i, i + d.length)}</span>
      {titulo.slice(i + d.length)}
    </>
  );
}

function PesquisaView({ b, edicao, mini }: ViewProps<BlocoPesquisa>) {
  const set = (campo: keyof BlocoPesquisa) => (v: string) => edicao?.atualizarBloco(b.id, (x) => ({ ...x, [campo]: v }) as Bloco);
  return (
    <div className="vt-search">
      <InlineText
        as="h2"
        className="vt-search-title"
        value={b.titulo}
        onCommit={set('titulo')}
        label="Título da pesquisa"
        placeholder="Título da pesquisa"
        exibir={(t) => comDestaque(t, b.destaque)}
        desabilitado={!edicao}
      />
      {(b.texto || edicao) && (
        <InlineText as="p" className="vt-search-txt" value={b.texto} onCommit={set('texto')} label="Texto de apoio" placeholder="Texto de apoio (opcional)" desabilitado={!edicao} />
      )}
      <form className="vt-search-form" role="search" onSubmit={(e: React.FormEvent) => e.preventDefault()}>
        <span className="vt-search-field">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder={b.placeholder}
            aria-label={b.placeholder || 'Pesquisar'}
            readOnly={!!edicao || mini}
            tabIndex={edicao || mini ? -1 : undefined}
          />
        </span>
        <button type="submit" className="vt-search-btn" tabIndex={edicao || mini ? -1 : undefined}>
          {b.botao || 'Buscar'}
        </button>
      </form>
    </div>
  );
}

const ALTURA_CLASSE: Record<BlocoBanner['altura'], string> = { baixa: 'is-low', media: 'is-mid', alta: 'is-high' };

/** Banner com proporção: ocupa a largura toda, mas nunca passa de 640px de altura (os verticais ficam centralizados). */
const ALTURA_MAX_PROPORCAO = 640;
export function estiloProporcao(p: string): React.CSSProperties {
  const [w, h] = p.split(':').map(Number);
  return { aspectRatio: `${w} / ${h}`, width: `min(100%, ${Math.round((ALTURA_MAX_PROPORCAO * w) / h)}px)` };
}

function BannerView({ b, edicao, mini }: ViewProps<BlocoBanner>) {
  const [i, setI] = useState(0) as [number, (v: number | ((p: number) => number)) => void];
  const [pausado, setPausado] = useState(false) as [boolean, (v: boolean) => void];
  const reduz = useMedia('(prefers-reduced-motion: reduce)');
  const n = b.slides.length;
  const idx = n ? Math.min(i, n - 1) : 0;

  useEffect(() => {
    if (edicao || mini || !b.autoplay || n < 2 || pausado || reduz) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), 5000);
    return () => window.clearInterval(t);
  }, [edicao, mini, b.autoplay, n, pausado, reduz]);

  if (!n) {
    return edicao ? (
      <div className={`vt-banner is-empty ${ALTURA_CLASSE[b.altura]}`}>
        <ImagePlus size={26} aria-hidden="true" />
        <span>Adicione um slide no painel de propriedades</span>
      </div>
    ) : null;
  }

  return (
    <div
      className={`vt-banner ${ALTURA_CLASSE[b.altura]}${b.proporcao ? ' is-ratio' : ''}`}
      style={b.proporcao ? estiloProporcao(b.proporcao) : undefined}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Banner"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <div className="vt-banner-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {b.slides.map((s, k) => {
          const ativo = k === idx;
          const corpo = (
            <>
              <VtImg
                src={s.imagem}
                alt={s.alt}
                className="vt-slide-img"
                fallback={(
                  <span className="vt-slide-ph" aria-hidden="true">
                    {edicao && !s.titulo && !s.texto && (
                      <span className="vt-slide-ph-hint">
                        <ImagePlus size={22} />
                        Adicione a imagem do slide
                      </span>
                    )}
                  </span>
                )}
              />
              {(s.titulo || s.texto) && (
                <span className={`vt-slide-txt${s.imagem ? ' is-over-img' : ''}`}>
                  {s.titulo && <strong>{s.titulo}</strong>}
                  {s.texto && <span>{s.texto}</span>}
                </span>
              )}
            </>
          );
          const props = {
            className: 'vt-slide',
            'aria-roledescription': 'slide',
            'aria-label': `${k + 1} de ${n}`,
            'aria-hidden': !ativo,
            inert: !ativo || undefined,
          };
          return s.link && !edicao && !mini ? (
            <a key={s.id} {...props} href={s.link} target="_blank" rel="noopener noreferrer">
              {corpo}
            </a>
          ) : (
            <div key={s.id} {...props}>
              {corpo}
            </div>
          );
        })}
      </div>
      {n > 1 && !mini && (
        <>
          <button type="button" className="vt-banner-seta is-prev" onClick={() => setI((idx - 1 + n) % n)} aria-label="Slide anterior">
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="vt-banner-seta is-next" onClick={() => setI((idx + 1) % n)} aria-label="Próximo slide">
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <div className="vt-banner-dots">
            {b.slides.map((s, k) => (
              <button key={s.id} type="button" className={`vt-banner-dot${k === idx ? ' is-on' : ''}`} aria-label={`Ir para o slide ${k + 1}`} aria-current={k === idx ? 'true' : undefined} onClick={() => setI(k)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function CabecalhoBloco({
  b,
  edicao,
  editarTexto,
  campoTitulo,
  campoDesc,
}: {
  editarTexto?: EditarTexto;
  b: BlocoCarrossel | BlocoDiagnosticos;
  edicao?: EdicaoCanvas;
  campoTitulo: string;
  campoDesc?: string;
}) {
  const editavel = !!edicao || !!editarTexto;
  const desc = b.tipo === 'carrossel' && b.mostrarDescricao && (editavel || b.descricao.trim()) ? b.descricao : null;
  const titulo = b.mostrarTitulo && (editavel || b.titulo.trim());
  const ativar = editarTexto && !edicao ? ('duplo' as const) : ('clique' as const);
  const ctx = useEstiloTexto();
  const sel = ctx?.selecionar;
  if (!titulo && desc === null) return null;
  return (
    <header className="vt-sec-head">
      {titulo && (
        <InlineText
          as="h3"
          className="vt-sec-title"
          value={b.titulo}
          onCommit={(v) => (edicao ? edicao.atualizarBloco(b.id, (x) => ({ ...x, titulo: v }) as Bloco) : editarTexto?.(b.id, { titulo: v }))}
          label={campoTitulo}
          placeholder="Título"
          desabilitado={!editavel}
          ativar={ativar}
          style={cssDoEstilo(ctx?.estilos?.titulo)}
          onSelecionar={sel ? (el) => sel('titulo', el) : undefined}
        />
      )}
      {desc !== null && b.tipo === 'carrossel' && (
        <InlineText
          as="p"
          className="vt-sec-desc"
          value={b.descricao}
          onCommit={(v) => (edicao ? edicao.atualizarBloco(b.id, (x) => ({ ...x, descricao: v }) as Bloco) : editarTexto?.(b.id, { descricao: v }))}
          label={campoDesc ?? 'Descrição'}
          placeholder="Descrição do carrossel"
          multilinha
          desabilitado={!editavel}
          ativar={ativar}
          style={cssDoEstilo(ctx?.estilos?.descricao)}
          onSelecionar={sel ? (el) => sel('descricao', el) : undefined}
        />
      )}
    </header>
  );
}

function CarrosselView({ b, edicao, mini, estiloPadrao, editarTexto }: ViewProps<BlocoCarrossel> & { estiloPadrao: EstiloCartaoId }) {
  const estilo = b.estilo === 'padrao' ? estiloPadrao : b.estilo;
  const abrir = (inicio: InicioFluxo) => edicao?.abrirFluxo(b.id, inicio);
  return (
    <div className="vt-car">
      <EstilosCartoes blocoId={b.id} estilos={b.estilos} />
      <CabecalhoBloco b={b} edicao={edicao} editarTexto={editarTexto} campoTitulo="Título do carrossel" campoDesc="Descrição do carrossel" />
      {b.itens.length === 0 ? (
        edicao ? (
          <div className="vt-car-empty">
            <p className="vt-car-empty-t">Este carrossel ainda não tem conteúdos.</p>
            <AcoesCarrossel onEscolher={abrir} />
          </div>
        ) : mini ? (
          <div className="vt-trilho is-ghost" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        ) : null
      ) : (
        <Trilho rotulo={b.titulo || 'Carrossel'} mini={mini}>
          {b.itens.map((it) => (
            <CartaoConteudo key={it.uid} item={it} estilo={estilo} />
          ))}
          {edicao && <CartaoAdicionar onEscolher={abrir} />}
        </Trilho>
      )}
    </div>
  );
}

function DiagnosticosView({ b, edicao, mini, editarTexto }: ViewProps<BlocoDiagnosticos>) {
  const lista = b.selecionados.map((id) => DIAGNOSTICOS.find((d) => d.id === id && d.tipo === b.tipo)).filter((d): d is (typeof DIAGNOSTICOS)[number] => !!d);
  const Icone = BLOCO_META[b.tipo].Icone;
  return (
    <div className="vt-car">
      <CabecalhoBloco b={b} edicao={edicao} editarTexto={editarTexto} campoTitulo="Título dos diagnósticos" />
      {lista.length === 0 ? (
        edicao ? <p className="vt-blk-hint">Escolha os diagnósticos no painel de propriedades.</p> : null
      ) : (
        <Trilho rotulo={b.titulo || 'Diagnósticos'} mini={mini}>
          {lista.map((d) => (
            <article key={d.id} className={`vt-diag is-${b.tipo}`} aria-label={d.titulo}>
              <div className="vt-diag-top">
                <span className="vt-diag-ico" aria-hidden="true">
                  <Icone size={20} />
                </span>
                <span className="vt-diag-selo">{SELO_DIAGNOSTICO[b.tipo]}</span>
              </div>
              <h4 className="vt-diag-title">{d.titulo}</h4>
              <p className="vt-diag-desc">{d.descricao}</p>
              <div className="vt-diag-meta">
                <span>{d.questoes} questões</span>
                <span>{d.minutos} min</span>
              </div>
              <span className="vt-diag-cta">Iniciar diagnóstico</span>
            </article>
          ))}
        </Trilho>
      )}
    </div>
  );
}

function RichTextView({ b, edicao }: ViewProps<BlocoRichText>) {
  const html = useMemo(() => sanitizarHtml(b.html || ''), [b.html]);
  const vazio = !html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim();
  if (vazio) return edicao ? <p className="vt-blk-hint">Texto vazio. Escreva no painel de propriedades.</p> : null;
  return (
    <div
      className="vt-rt"
      onClickCapture={(e: React.MouseEvent) => {
        // Na edição, clicar num link só seleciona o bloco.
        if (edicao && (e.target as Element).closest('a')) e.preventDefault();
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function ConteudoBloco({ b, edicao, mini, vitrine, editarTexto }: { b: Bloco; edicao?: EdicaoCanvas; mini?: boolean; vitrine: Vitrine; editarTexto?: EditarTexto }) {
  switch (b.tipo) {
    case 'hero':
      return <HeroBloco b={b} />;
    case 'recursos':
      return <RecursosBloco b={b} />;
    case 'numeros':
      return <NumerosBloco b={b} />;
    case 'chamada':
      return <ChamadaBloco b={b} />;
    case 'pesquisa':
      return edicao ? <PesquisaView b={b} edicao={edicao} mini={mini} /> : <PesquisaBloco b={b} />;
    case 'banner':
      return <BannerView b={b} edicao={edicao} mini={mini} />;
    case 'carrossel':
      return <CarrosselView b={b} edicao={edicao} mini={mini} estiloPadrao={vitrine.estiloPadrao} editarTexto={editarTexto} />;
    case 'richtext':
      return edicao ? <RichTextView b={b} edicao={edicao} /> : <TextoBloco b={b} />;
    case 'html':
      return <HtmlBloco b={b} />;
    default:
      return isDiagnostico(b) ? <DiagnosticosView b={b} edicao={edicao} mini={mini} editarTexto={editarTexto} /> : null;
  }
}

// ── Chrome de edição ─────────────────────────────────────────────────
function MenuEstiloCartao({ b, padrao, onEscolher }: { b: BlocoCarrossel; padrao: EstiloCartaoId; onEscolher: (e: BlocoCarrossel['estilo']) => void }) {
  const pop = usePopover();
  return (
    <>
      <button
        ref={pop.ancora}
        type="button"
        className="vt-blk-bar-btn"
        data-tip="Estilo do cartão"
        aria-label="Estilo do cartão"
        aria-haspopup="menu"
        aria-expanded={pop.aberto}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          pop.alternar();
        }}
      >
        <LayoutTemplate size={16} aria-hidden="true" />
      </button>
      <Popover ancora={pop.ancora} aberto={pop.aberto} onFechar={pop.fechar} label="Estilo do cartão" lado="below-end">
        <p className="vt-pop-head">Estilo do cartão</p>
        <MenuItem
          rotulo="Padrão da vitrine"
          descricao={estiloPorId(padrao).nome}
          marcado={b.estilo === 'padrao'}
          onClick={() => {
            onEscolher('padrao');
            pop.fechar(true);
          }}
        />
        {ESTILOS_CARTAO.map((e) => (
          <MenuItem
            key={e.id}
            rotulo={e.grupo === 'Simples' ? `Simples: ${e.nome}` : e.nome}
            descricao={e.descricao}
            marcado={b.estilo === e.id}
            onClick={() => {
              onEscolher(e.id);
              pop.fechar(true);
            }}
          />
        ))}
      </Popover>
    </>
  );
}

function LinhaInserir({ indice, edicao, ativa }: { indice: number; edicao: EdicaoCanvas; ativa: boolean; key?: string }) {
  const pop = usePopover();
  return (
    <div
      className={`vt-ins${pop.aberto ? ' is-open' : ''}${ativa ? ' is-drop' : ''}`}
      onDragOver={(e: React.DragEvent) => {
        if (!edicao.arrasto) return;
        e.preventDefault();
        if (edicao.arrasto.para !== indice) edicao.setArrasto({ ...edicao.arrasto, para: indice });
      }}
    >
      <span className="vt-ins-line" aria-hidden="true" />
      <button
        ref={pop.ancora}
        type="button"
        className="vt-ins-btn"
        aria-label={`Inserir bloco na posição ${indice + 1}`}
        data-tip="Inserir bloco aqui"
        aria-haspopup="menu"
        aria-expanded={pop.aberto}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          pop.alternar();
        }}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
      <Popover ancora={pop.ancora} aberto={pop.aberto} onFechar={pop.fechar} label="Inserir bloco" className="is-wide">
        <p className="vt-pop-head">Inserir bloco</p>
        {TIPOS_BLOCO.map((t) => (
          <MenuItem
            key={t}
            Icone={BLOCO_META[t].Icone}
            rotulo={BLOCO_META[t].rotulo}
            descricao={BLOCO_META[t].descricao}
            onClick={() => {
              pop.fechar(false);
              edicao.inserir(t, indice);
            }}
          />
        ))}
      </Popover>
    </div>
  );
}

function BlocoFrame({ b, i, total, edicao, vitrine }: { b: Bloco; i: number; total: number; edicao: EdicaoCanvas; vitrine: Vitrine; key?: string }) {
  const sel = edicao.selecionadoId === b.id;
  const meta = BLOCO_META[b.tipo];
  const Icone = meta.Icone;
  const arrastando = edicao.arrasto?.id === b.id;
  const parar = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    fn();
  };

  return (
    <section
      className={`vt-blk is-${b.tipo}${sel ? ' is-sel' : ''}${arrastando ? ' is-dragging' : ''}`}
      data-bloco={b.id}
      tabIndex={0}
      role="group"
      aria-roledescription="bloco"
      aria-label={`Bloco ${i + 1} de ${total}: ${meta.rotulo}, ${tituloBloco(b)}${sel ? ' (selecionado)' : ''}`}
      onClick={() => {
        if (!sel) edicao.selecionar(b.id);
      }}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (sel) edicao.editar(b.id);
          else edicao.selecionar(b.id);
        }
      }}
      onDragOver={(e: React.DragEvent) => {
        if (!edicao.arrasto) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const para = e.clientY < r.top + r.height / 2 ? i : i + 1;
        if (edicao.arrasto.para !== para) edicao.setArrasto({ ...edicao.arrasto, para });
      }}
    >
      <span className="vt-blk-tag" aria-hidden="true">
        <Icone size={13} />
        {meta.curto}
      </span>
      <span
        className="vt-blk-handle"
        draggable
        role="button"
        tabIndex={0}
        aria-label={`Reordenar ${meta.rotulo}: arraste ou use as setas`}
        title="Arraste para reordenar (ou Alt + ↑/↓)"
        onClick={parar(() => edicao.selecionar(b.id))}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            edicao.mover(b.id, e.key === 'ArrowUp' ? -1 : 1);
          }
        }}
        onDragStart={(e: React.DragEvent) => {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', b.id);
          const sec = (e.currentTarget as HTMLElement).closest('.vt-blk');
          if (sec) e.dataTransfer.setDragImage(sec, 24, 24);
          edicao.setArrasto({ id: b.id, para: i });
        }}
        onDragEnd={() => edicao.setArrasto(null)}
      >
        <GripVertical size={16} aria-hidden="true" />
      </span>
      <div className="vt-blk-bar" role="toolbar" aria-label={`Ações do bloco ${meta.rotulo}`} onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <button type="button" className="vt-blk-bar-btn is-label" onClick={parar(() => edicao.editar(b.id))} aria-label={`Editar ${meta.rotulo}`}>
          <Pencil size={15} aria-hidden="true" />
          <span>Editar</span>
        </button>
        {b.tipo === 'carrossel' && (
          <MenuEstiloCartao b={b} padrao={vitrine.estiloPadrao} onEscolher={(estilo) => edicao.atualizarBloco(b.id, (x) => ({ ...x, estilo }) as Bloco)} />
        )}
        <button type="button" className="vt-blk-bar-btn" data-tip="Duplicar" aria-label="Duplicar bloco" onClick={parar(() => edicao.duplicar(b.id))}>
          <Copy size={16} aria-hidden="true" />
        </button>
        <button type="button" className="vt-blk-bar-btn" data-tip="Subir" aria-label="Subir bloco" disabled={i === 0} onClick={parar(() => edicao.mover(b.id, -1))}>
          <ArrowUp size={16} aria-hidden="true" />
        </button>
        <button type="button" className="vt-blk-bar-btn" data-tip="Descer" aria-label="Descer bloco" disabled={i === total - 1} onClick={parar(() => edicao.mover(b.id, 1))}>
          <ArrowDown size={16} aria-hidden="true" />
        </button>
        <button type="button" className="vt-blk-bar-btn is-danger" data-tip="Excluir" aria-label="Excluir bloco" onClick={parar(() => edicao.excluir(b.id))}>
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="vt-blk-body">
        <ConteudoBloco b={b} edicao={edicao} vitrine={vitrine} />
      </div>
    </section>
  );
}

/** Estado inicial (vitrine sem blocos): galeria dos 7 tipos. */
function VitrineVazia({ edicao }: { edicao: EdicaoCanvas }) {
  return (
    <div className="vt-vazio">
      <span className="vt-vazio-ico" aria-hidden="true">
        <LayoutTemplate size={26} />
      </span>
      <h2 className="vt-vazio-t">Monte sua vitrine</h2>
      <p className="vt-vazio-p">Escolha o primeiro bloco. Depois é só clicar nele para editar, arrastar para reordenar e trocar o tema em Estilos.</p>
      <div className="vt-vazio-grid">
        {TIPOS_BLOCO.map((t) => {
          const Icone = BLOCO_META[t].Icone;
          return (
            <button key={t} type="button" className="vt-vazio-op" onClick={() => edicao.inserir(t, 0)}>
              <span className="vt-vazio-op-ico" aria-hidden="true">
                <Icone size={20} />
              </span>
              <strong>{BLOCO_META[t].rotulo}</strong>
              <small>{BLOCO_META[t].descricao}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface VitrineRenderProps {
  vitrine: Vitrine;
  edicao?: EdicaoCanvas;
  mini?: boolean;
  /** Só na visão do aluno (sem `edicao`): conteúdo extra dentro de cada seção (ex.: controles do editor imersivo). */
  extraSecao?: (b: Bloco, i: number, total: number) => React.ReactNode;
  /**
   * Só na visão do aluno: troca o conteúdo de um bloco por outro componente (retorne `undefined` para manter).
   * `largo`: o bloco ocupa a largura toda da página (componentes reais do aluno, como a busca e o banner).
   */
  trocarBloco?: (b: Bloco) => { conteudo: React.ReactNode; largo?: boolean } | undefined;
  /** Só na visão do aluno: títulos e descrições editáveis por duplo clique. */
  editarTexto?: EditarTexto;
  /** Editor imersivo: um clique num texto de seção nativa o seleciona para a barra de estilo. */
  selecionarTexto?: (blocoId: string, id: string, el: HTMLElement) => void;
}

/** A vitrine renderizada (contêiner com as variáveis do tema). */
export function VitrineRender({ vitrine, edicao, mini, extraSecao, trocarBloco, editarTexto, selecionarTexto }: VitrineRenderProps) {
  const blocos = vitrine.blocos;
  const dropValido = edicao ? arrastoValido(edicao.arrasto, blocos) : false;
  return (
    <div
      className={`vt-vv${mini ? ' is-mini' : ''}${edicao ? ' is-edit' : ''}`}
      style={varsTema(vitrine)}
      onDragOver={(e: React.DragEvent) => {
        if (edicao?.arrasto) e.preventDefault();
      }}
      onDrop={(e: React.DragEvent) => {
        if (!edicao?.arrasto) return;
        e.preventDefault();
        const de = blocos.findIndex((b) => b.id === edicao.arrasto?.id);
        if (dropValido) edicao.moverPara(de, edicao.arrasto.para);
        edicao.setArrasto(null);
      }}
    >
      {blocos.length === 0 ? (
        edicao ? (
          <VitrineVazia edicao={edicao} />
        ) : (
          <p className="vt-vv-empty">{mini ? '' : 'Esta vitrine ainda não tem blocos.'}</p>
        )
      ) : edicao ? (
        <>
          <LinhaInserir indice={0} edicao={edicao} ativa={dropValido && edicao.arrasto?.para === 0} />
          {blocos.map((b, i) => (
            <React.Fragment key={b.id}>
              <BlocoFrame b={b} i={i} total={blocos.length} edicao={edicao} vitrine={vitrine} />
              <LinhaInserir indice={i + 1} edicao={edicao} ativa={dropValido && edicao.arrasto?.para === i + 1} />
            </React.Fragment>
          ))}
        </>
      ) : (
        blocos.filter((b) => blocoVisivel(b, mini) || !!trocarBloco?.(b)).map((b) => {
          const troca = trocarBloco?.(b);
          return (
            <section key={b.id} className={`vt-blk is-${b.tipo} is-view${troca?.largo ? ' is-aluno' : ''}`} data-bloco={b.id}>
              <EstiloCtx.Provider value={{ estilos: b.estilos, selecionar: selecionarTexto ? (id: string, el: HTMLElement) => selecionarTexto(b.id, id, el) : undefined }}>
                <div className="vt-blk-body">{troca ? troca.conteudo : <ConteudoBloco b={b} mini={mini} vitrine={vitrine} editarTexto={editarTexto} />}</div>
              </EstiloCtx.Provider>
              {extraSecao?.(b, blocos.indexOf(b), blocos.length)}
            </section>
          );
        })
      )}
    </div>
  );
}

/** O bloco aparece para o aluno? (vazios ficam só na edição) */
export function blocoVisivel(b: Bloco, mini?: boolean): boolean {
  if (b.tipo === 'carrossel') return b.itens.length > 0 || !!mini;
  if (b.tipo === 'banner') return b.slides.some((s) => !!(s.imagem || s.titulo || s.texto));
  if (b.tipo === 'richtext') return !!b.html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim();
  if (isDiagnostico(b)) return b.selecionados.length > 0;
  if (b.tipo === 'html') return !!textoDoHtml(b.html) || /<(svg|img|picture|hr)\b/i.test(b.html) || !!b.css.trim();
  return true;
}

/** Miniatura não interativa (renderização real reduzida). */
export function MiniaturaVitrine({ vitrine, largura = 1000 }: { vitrine: Vitrine; largura?: number }) {
  const ref = useRef(null) as { current: HTMLDivElement | null };
  const [escala, setEscala] = useState(0.25) as [number, (n: number) => void];
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => setEscala(el.clientWidth / largura || 0.25);
    medir();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [largura]);
  return (
    <div className="vt-thumb" ref={ref} aria-hidden="true" inert style={varsTema(vitrine)}>
      <div className="vt-thumb-in" style={{ width: largura, transform: `scale(${escala})` }}>
        <VitrineRender vitrine={vitrine} mini />
      </div>
    </div>
  );
}
