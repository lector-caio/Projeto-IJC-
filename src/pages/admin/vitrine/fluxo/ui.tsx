import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  Check as CheckIcon,
  ChevronDown,
  ChevronRight,
  CalendarDays,
  CircleAlert,
  FileUp,
  Globe,
  ImagePlus,
  Info,
  Lock,
  Minus,
  Pencil,
  Plus,
  Search,
  Users,
  Trash2,
  TriangleAlert,
  Upload,
  X,
  type LucideIcon,
} from 'lucide-react';
import { SafeImg, isSafeImageSrc, prepareImage } from '../../adminUi';
import { caminhoCategoria, encontrarCategoria, type ConteudoCategoria } from '../../conteudoData';
import { getLojaApi } from '../../lojaStore';
import { TIPO_META, novoId, type TipoQualquer } from '../contrato';
import { GRUPOS_PERMISSAO, PERFIS_PERMISSAO, formatarBytes, type ArquivoInfo, type Periodo, type Permissao, type Turma } from './biblioteca';
import { focarDepois, useNivel } from './pilha';

/** Peças visuais compartilhadas pelas telas do painel (.vf-*). */

// ── Textos por tipo ──────────────────────────────────────────────────
const FEMININOS = new Set<TipoQualquer>(['trilha', 'gravacao', 'avaliacao', 'questao', 'minha-area']);
export const ehFeminino = (t: TipoQualquer) => FEMININOS.has(t);
/** "trilha", "vídeo-link", "SCORM"… */
export const nomeMinusculo = (t: TipoQualquer) => (t === 'scorm' ? 'SCORM' : TIPO_META[t].rotulo.toLowerCase());
/** "trilhas", "vídeos-link", "SCORMs"… */
export const pluralMinusculo = (t: TipoQualquer) => (t === 'scorm' ? 'SCORMs' : TIPO_META[t].plural.toLowerCase());
/** "Nova trilha", "Novo treinamento", "Novo SCORM". */
export const novoRotulo = (t: TipoQualquer) => `${ehFeminino(t) ? 'Nova' : 'Novo'} ${nomeMinusculo(t)}`;
/** "Editar treinamento" (mesma tela da criação, com os dados já preenchidos). */
export const editarRotulo = (t: TipoQualquer) => `Editar ${nomeMinusculo(t)}`;
/** "criada" / "criado". */
export const criadoTxt = (t: TipoQualquer) => (ehFeminino(t) ? 'criada' : 'criado');

// ── Rich Text ────────────────────────────────────────────────────────
const TAGS_OK = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'DEL', 'UL', 'OL', 'LI', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'A', 'SPAN', 'DIV', 'HR', 'SUB', 'SUP', 'CODE', 'PRE', 'FONT']);
const TAGS_REMOVER = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'IMG', 'VIDEO', 'AUDIO', 'SOURCE', 'FRAME', 'FRAMESET']);
const PROPS_ESTILO = new Set(['color', 'background-color', 'text-align']);

function filtrarEstilo(estilo: string): string {
  return estilo
    .split(';')
    .map((d) => d.split(':').map((x) => x.trim()))
    .filter(([p, v]) => p && v && PROPS_ESTILO.has(p.toLowerCase()) && /^[#a-z0-9(),.%\s-]+$/i.test(v) && !/url|expression/i.test(v))
    .map(([p, v]) => `${p.toLowerCase()}: ${v}`)
    .join('; ');
}

/** Sanitizador local (lista de permissão) usado quando o módulo da loja não expõe sanitizeRichText. */
export function sanitizarLocal(html: string): string {
  if (typeof DOMParser === 'undefined') return String(html || '').replace(/<[^>]*>/g, '');
  const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html');
  const raiz = doc.body.firstElementChild;
  if (!raiz) return '';
  const limpar = (el: Element) => {
    for (const filho of Array.from(el.children)) {
      const tag = filho.tagName.toUpperCase();
      if (TAGS_REMOVER.has(tag)) {
        filho.remove();
        continue;
      }
      limpar(filho);
      if (!TAGS_OK.has(tag)) {
        filho.replaceWith(...Array.from(filho.childNodes));
        continue;
      }
      for (const at of Array.from(filho.attributes)) {
        const n = at.name.toLowerCase();
        const v = at.value.trim();
        if (tag === 'A' && n === 'href' && /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(v)) continue;
        if (tag === 'A' && n === 'target' && v === '_blank') continue;
        if (n === 'style') {
          const s = filtrarEstilo(v);
          if (s) {
            filho.setAttribute('style', s);
            continue;
          }
        }
        filho.removeAttribute(at.name);
      }
      if (tag === 'A') filho.setAttribute('rel', 'noopener noreferrer');
    }
  };
  limpar(raiz);
  return raiz.innerHTML;
}

/** sanitizeRichText do módulo da loja, com o sanitizador local como reserva. */
export function sanitizarHtml(html: string): string {
  const api = getLojaApi();
  try {
    if (api?.sanitizeRichText) return api.sanitizeRichText(html);
  } catch {
    /* cai no local */
  }
  return sanitizarLocal(html);
}

/** Texto puro do HTML (para validar "enunciado vazio" e mostrar resumos). */
export function textoDoHtml(html: string): string {
  if (typeof DOMParser === 'undefined') return String(html || '').replace(/<[^>]*>/g, ' ').trim();
  return (new DOMParser().parseFromString(html || '', 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
}

// ── Ícones e selos de tipo ───────────────────────────────────────────
const corVar = (cor: string) => ({ '--vf-cor': cor }) as React.CSSProperties;

export function IconeTipo({ tipo, Icone, grande }: { tipo: TipoQualquer; Icone?: LucideIcon; grande?: boolean }) {
  const meta = TIPO_META[tipo];
  const I = Icone ?? meta.Icone;
  return (
    <span className={`vf-ico-tipo${grande ? ' is-grande' : ''}`} style={corVar(meta.cor)} aria-hidden="true">
      <I />
    </span>
  );
}

export function SeloTipo({ tipo }: { tipo: TipoQualquer }) {
  const meta = TIPO_META[tipo];
  const I = meta.Icone;
  return (
    <span className="vf-selo is-tipo" style={corVar(meta.cor)}>
      <I aria-hidden="true" />
      {meta.rotulo}
    </span>
  );
}

export function Selo({ children, variante = 'neutro', Icone }: { children: React.ReactNode; variante?: 'neutro' | 'novo' | 'ja' | 'ok' | 'info' | 'alerta'; Icone?: LucideIcon }) {
  return (
    <span className={`vf-selo is-${variante}`}>
      {Icone && <Icone aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Miniatura 16:10: imagem (se segura) ou bloco colorido com o ícone do tipo. */
export function Miniatura({ tipo, imagem, Icone }: { tipo: TipoQualquer; imagem?: string; Icone?: LucideIcon }) {
  const meta = TIPO_META[tipo];
  const I = Icone ?? meta.Icone;
  return (
    <span className="vf-mini" style={corVar(meta.cor)} aria-hidden="true">
      {isSafeImageSrc(imagem) ? <SafeImg src={imagem} alt="" fit="cover" small /> : <I />}
    </span>
  );
}

// ── Estrutura de uma tela ────────────────────────────────────────────
export interface TelaProps {
  tipo: TipoQualquer;
  Icone?: LucideIcon;
  titulo: string;
  subtitulo: string;
  /** Faixa de abas entre o cabeçalho e o corpo. */
  abas?: React.ReactNode;
  /** Conteúdo fixo acima da rolagem (ex.: filtros). */
  barra?: React.ReactNode;
  rodape: React.ReactNode;
  children: React.ReactNode;
}

export function Tela({ tipo, Icone, titulo, subtitulo, abas, barra, rodape, children }: TelaProps) {
  const id = useId();
  return (
    <section className="vf-tela" aria-labelledby={`${id}-t`}>
      <header className="vf-tela-cab">
        <IconeTipo tipo={tipo} Icone={Icone} grande />
        <div className="vf-tela-cab-txt">
          <h2 id={`${id}-t`} tabIndex={-1} data-vf-titulo="">
            {titulo}
          </h2>
          <p>{subtitulo}</p>
        </div>
      </header>
      {abas}
      {barra && <div className="vf-tela-barra">{barra}</div>}
      <div className="vf-tela-corpo">{children}</div>
      {rodape}
    </section>
  );
}

export function Rodape({ info, aviso, children }: { info?: React.ReactNode; aviso?: string; children: React.ReactNode }) {
  return (
    <footer className="vf-rodape">
      <div className="vf-rodape-info">
        {aviso ? (
          <span className="vf-aviso" role="alert">
            <TriangleAlert aria-hidden="true" />
            {aviso}
          </span>
        ) : (
          info
        )}
      </div>
      <div className="vf-rodape-acoes">{children}</div>
    </footer>
  );
}

/** "Cancelar" do rodapé: volta um nível (no raiz, fecha o painel), confirmando se houver dados. */
export function BotaoCancelar({ rotulo }: { rotulo?: string }) {
  const nivel = useNivel();
  return (
    <button type="button" className="adm-btn is-ghost" onClick={() => nivel.voltar()}>
      {rotulo ?? (nivel.raiz ? 'Cancelar' : 'Voltar')}
    </button>
  );
}

export function Bloco({ titulo, descricao, acoes, children, className }: { titulo?: string; descricao?: string; acoes?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`vf-bloco${className ? ` ${className}` : ''}`}>
      {(titulo || acoes) && (
        <div className="vf-bloco-cab">
          <div>
            {titulo && <h3>{titulo}</h3>}
            {descricao && <p>{descricao}</p>}
          </div>
          {acoes && <div className="vf-bloco-acoes">{acoes}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

// ── Menu suspenso (position: fixed, não é cortado pela rolagem/abas) ──
export interface ItemMenu {
  id: string;
  rotulo: string;
  tipo?: TipoQualquer;
  Icone?: LucideIcon;
  dica?: string;
  onSelect: () => void;
}

export interface MenuProps {
  rotulo: string;
  Icone?: LucideIcon;
  itens: ItemMenu[];
  variante?: 'primario' | 'contorno' | 'fantasma' | 'aba';
  /** Mostra o botão como selecionado (aba "Mais" com uma aba extra aberta). */
  ativo?: boolean;
  /** Seta ▾ depois do rótulo (padrão: sim). */
  seta?: boolean;
  pequeno?: boolean;
  idBotao?: string;
}

export function Menu({ rotulo, Icone, itens, variante = 'contorno', ativo, seta = true, pequeno, idBotao }: MenuProps) {
  const [aberto, setAberto] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; minWidth: number } | null>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  const fechar = (devolverFoco: boolean) => {
    setAberto(false);
    setPos(null);
    if (devolverFoco) botao.current?.focus();
  };

  useLayoutEffect(() => {
    if (!aberto || !botao.current || !menu.current) return;
    const b = botao.current.getBoundingClientRect();
    const m = menu.current;
    const w = Math.max(m.offsetWidth, b.width);
    const h = m.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = b.left;
    if (left + w > vw - 8) left = Math.max(8, b.right - w);
    const top = b.bottom + 6 + h <= vh - 8 ? b.bottom + 6 : Math.max(8, b.top - 6 - h);
    setPos({ top, left, minWidth: b.width });
  }, [aberto]);

  useEffect(() => {
    if (!pos) return;
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [pos]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: Event) => {
      const t = e.target as Node | null;
      if (t && (menu.current?.contains(t) || botao.current?.contains(t))) return;
      fechar(false);
    };
    const rolou = (e: Event) => {
      if (menu.current && e.target instanceof Node && menu.current.contains(e.target)) return;
      fechar(false);
    };
    const redim = () => fechar(false);
    document.addEventListener('pointerdown', fora, true);
    document.addEventListener('scroll', rolou, true);
    window.addEventListener('resize', redim);
    return () => {
      document.removeEventListener('pointerdown', fora, true);
      document.removeEventListener('scroll', rolou, true);
      window.removeEventListener('resize', redim);
    };
  }, [aberto]);

  const onKeyMenu = (e: React.KeyboardEvent) => {
    const itensEl = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []) as HTMLElement[];
    const i = itensEl.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      fechar(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      itensEl[(i + 1) % itensEl.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      itensEl[(i - 1 + itensEl.length) % itensEl.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      itensEl[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      itensEl[itensEl.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      fechar(false);
    }
  };

  const classeBotao =
    variante === 'aba'
      ? `vf-aba vf-aba-mais${ativo ? ' is-ativa' : ''}`
      : `adm-btn ${variante === 'primario' ? 'is-primary' : variante === 'fantasma' ? 'is-ghost' : 'is-outline'}${pequeno ? ' is-sm' : ''} vf-btn-menu`;

  return (
    <div className="vf-menu-wrap" data-modal-esc={aberto ? 'local' : undefined}>
      <button
        ref={botao}
        id={idBotao}
        type="button"
        className={classeBotao}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={aberto ? `${id}-m` : undefined}
        onClick={() => (aberto ? fechar(false) : setAberto(true))}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'ArrowDown' && !aberto) {
            e.preventDefault();
            setAberto(true);
          }
        }}
      >
        {Icone && <Icone aria-hidden="true" />}
        <span>{rotulo}</span>
        {seta && <ChevronDown className={`vf-seta${aberto ? ' is-aberta' : ''}`} aria-hidden="true" />}
      </button>
      {aberto && (
        <div
          ref={menu}
          id={`${id}-m`}
          role="menu"
          aria-label={rotulo}
          className="vf-menu"
          style={pos ? { top: pos.top, left: pos.left, minWidth: Math.max(220, pos.minWidth) } : { visibility: 'hidden', top: 0, left: 0 }}
          onKeyDown={onKeyMenu}
        >
          {itens.map((it) => {
            const I = it.Icone ?? (it.tipo ? TIPO_META[it.tipo].Icone : Plus);
            const cor = it.tipo ? TIPO_META[it.tipo].cor : 'var(--vf-navy)';
            return (
              <button
                key={it.id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                className="vf-menu-item"
                onClick={() => {
                  fechar(true);
                  it.onSelect();
                }}
              >
                <span className="vf-menu-ico" style={corVar(cor)} aria-hidden="true">
                  <I />
                </span>
                <span className="vf-menu-txt">
                  <span>{it.rotulo}</span>
                  {it.dica && <small>{it.dica}</small>}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Abas ─────────────────────────────────────────────────────────────
export interface AbaDef {
  id: string;
  rotulo: string;
  contador?: number;
  erro?: boolean;
}

export function Abas({ abas, extras, ativa, onTrocar, rotulo }: { abas: AbaDef[]; extras?: AbaDef[]; ativa: string; onTrocar: (id: string) => void; rotulo: string }) {
  const lista = useRef<HTMLDivElement>(null);
  const extraAtiva = extras?.find((x) => x.id === ativa);
  const onKey = (e: React.KeyboardEvent) => {
    const i = abas.findIndex((a) => a.id === ativa);
    let prox = -1;
    if (e.key === 'ArrowRight') prox = (Math.max(0, i) + 1) % abas.length;
    else if (e.key === 'ArrowLeft') prox = (Math.max(0, i) - 1 + abas.length) % abas.length;
    else if (e.key === 'Home') prox = 0;
    else if (e.key === 'End') prox = abas.length - 1;
    if (prox < 0) return;
    e.preventDefault();
    onTrocar(abas[prox].id);
    window.setTimeout(() => lista.current?.querySelectorAll<HTMLElement>('[role="tab"]')[prox]?.focus(), 0);
  };
  return (
    <div className="vf-abas">
      <div ref={lista} role="tablist" aria-label={rotulo} className="vf-abas-lista" onKeyDown={onKey}>
        {abas.map((a) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={a.id === ativa}
            tabIndex={a.id === ativa || (!abas.some((x) => x.id === ativa) && a === abas[0]) ? 0 : -1}
            className={`vf-aba${a.id === ativa ? ' is-ativa' : ''}`}
            onClick={() => onTrocar(a.id)}
          >
            {a.rotulo}
            {a.contador ? <span className="vf-aba-cont">{a.contador}</span> : null}
            {a.erro && (
              <span className="vf-aba-erro" title="Há campos para revisar">
                <span className="adm-sr-only">(há campos para revisar)</span>
              </span>
            )}
          </button>
        ))}
      </div>
      {extras && extras.length > 0 && (
        <Menu
          variante="aba"
          rotulo={extraAtiva ? `Mais: ${extraAtiva.rotulo}` : 'Mais'}
          ativo={!!extraAtiva}
          itens={extras.map((x) => ({ id: x.id, rotulo: x.rotulo, Icone: Info, onSelect: () => onTrocar(x.id) }))}
        />
      )}
    </div>
  );
}

/** Painel da aba ativa. */
export function PainelAba({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div role="tabpanel" aria-label={rotulo} className="vf-painel-aba">
      {children}
    </div>
  );
}

// ── Campos ───────────────────────────────────────────────────────────
export interface CampoProps {
  id: string;
  rotulo: string;
  obrigatorio?: boolean;
  dica?: React.ReactNode;
  erro?: string;
  children: React.ReactNode;
  className?: string;
  /** Rótulo não é <label for> (grupo de controles). */
  grupo?: boolean;
}

export function Campo({ id, rotulo, obrigatorio, dica, erro, children, className, grupo }: CampoProps) {
  const R = grupo ? 'span' : 'label';
  return (
    <div className={`vf-campo${className ? ` ${className}` : ''}`}>
      <R className="vf-rotulo" {...(grupo ? { id: `${id}-rot` } : { htmlFor: id })}>
        {rotulo}
        {obrigatorio && (
          <span className="vf-obrig" aria-hidden="true">
            *
          </span>
        )}
      </R>
      {children}
      {erro ? (
        <span className="vf-erro" id={`${id}-erro`} role="alert">
          <CircleAlert aria-hidden="true" />
          {erro}
        </span>
      ) : dica ? (
        <span className="vf-dica" id={`${id}-dica`}>
          {dica}
        </span>
      ) : null}
    </div>
  );
}

/** Atributos de acessibilidade do controle de um <Campo>. */
export const ariaCampo = (id: string, erro?: string, dica?: unknown, obrigatorio?: boolean) => ({
  id,
  'aria-invalid': erro ? true : undefined,
  'aria-describedby': erro ? `${id}-erro` : dica ? `${id}-dica` : undefined,
  'aria-required': obrigatorio || undefined,
});

export function Interruptor({ ligado, onChange, rotuloId, descricaoId, rotulo, desabilitado }: { ligado: boolean; onChange: (v: boolean) => void; rotuloId?: string; descricaoId?: string; rotulo?: string; desabilitado?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-labelledby={rotuloId}
      aria-describedby={descricaoId}
      aria-label={rotuloId ? undefined : rotulo}
      disabled={desabilitado}
      className={`adm-switch vf-switch${ligado ? ' is-on' : ''}`}
      onClick={() => onChange(!ligado)}
    >
      <span className="adm-switch-knob" />
    </button>
  );
}

export function LinhaInterruptor({ titulo, descricao, ligado, onChange }: { titulo: string; descricao?: string; ligado: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="vf-linha-switch">
      <div>
        <span className="vf-linha-titulo" id={`${id}-t`}>
          {titulo}
        </span>
        {descricao && (
          <span className="vf-linha-desc" id={`${id}-d`}>
            {descricao}
          </span>
        )}
      </div>
      <Interruptor ligado={ligado} onChange={onChange} rotuloId={`${id}-t`} descricaoId={descricao ? `${id}-d` : undefined} />
    </div>
  );
}

export function Check({ rotulo, descricao, checked, onChange, disabled }: { rotulo: React.ReactNode; descricao?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={`vf-check${disabled ? ' is-off' : ''}`}>
      <input type="checkbox" className="adm-check" checked={checked} disabled={disabled} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)} />
      <span>
        <span className="vf-check-txt">{rotulo}</span>
        {descricao && <small>{descricao}</small>}
      </span>
    </label>
  );
}

export interface OpcaoSeg<T extends string> {
  valor: T;
  rotulo: string;
  Icone?: LucideIcon;
}

export function Segmentado<T extends string>({ rotulo, opcoes, valor, onChange, ocultarRotulo, rotuloId }: { rotulo: string; opcoes: OpcaoSeg<T>[]; valor: T; onChange: (v: T) => void; ocultarRotulo?: boolean; rotuloId?: string }) {
  const nome = useId();
  return (
    <div className="vf-seg" role="radiogroup" aria-label={rotuloId ? undefined : rotulo} aria-labelledby={rotuloId}>
      {opcoes.map((o) => {
        const I = o.Icone;
        return (
          <label key={o.valor} className={`vf-seg-op${o.valor === valor ? ' is-on' : ''}`} title={ocultarRotulo ? o.rotulo : undefined}>
            <input type="radio" className="adm-sr-only" name={nome} value={o.valor} checked={o.valor === valor} onChange={() => onChange(o.valor)} />
            {I && <I aria-hidden="true" />}
            <span className={ocultarRotulo ? 'adm-sr-only' : undefined}>{o.rotulo}</span>
          </label>
        );
      })}
    </div>
  );
}

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Campo numérico com unidade à direita (%, pts). */
export function CampoNumero({ id, rotulo, valor, onChange, unidade, max = 100, dica, desabilitado }: { id: string; rotulo: string; valor: number; onChange: (n: number) => void; unidade: string; max?: number; dica?: string; desabilitado?: boolean }) {
  return (
    <Campo id={id} rotulo={rotulo} dica={dica}>
      <label className="vf-carga-parte vf-numero">
        <input id={id} type="number" inputMode="numeric" min={0} max={max} className="adm-input" value={valor} disabled={desabilitado} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => onChange(limitar(Number(ev.target.value) || 0, 0, max))} />
        <span aria-hidden="true">{unidade}</span>
      </label>
    </Campo>
  );
}

/** Carga horária em horas + minutos (valor em minutos). */
export function CampoCarga({ id, rotulo, minutos, onChange, dica }: { id: string; rotulo: string; minutos: number; onChange: (m: number) => void; dica?: React.ReactNode }) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return (
    <Campo id={id} rotulo={rotulo} dica={dica} grupo>
      <div className="vf-carga" role="group" aria-labelledby={`${id}-rot`} aria-describedby={dica ? `${id}-dica` : undefined}>
        <label className="vf-carga-parte">
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={0}
            max={999}
            className="adm-input"
            value={h}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(limitar(Number(e.target.value) || 0, 0, 999) * 60 + m)}
          />
          <span aria-hidden="true">h</span>
          <span className="adm-sr-only">horas</span>
        </label>
        <label className="vf-carga-parte">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={59}
            step={5}
            className="adm-input"
            value={m}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(h * 60 + limitar(Number(e.target.value) || 0, 0, 59))}
          />
          <span aria-hidden="true">min</span>
          <span className="adm-sr-only">minutos</span>
        </label>
      </div>
    </Campo>
  );
}

/** Capa: prévia 16:9 + escolher/alterar/remover, com prepareImage (≤ 300 KB) e arrastar e soltar. */
export function CampoImagem({ id, rotulo, valor, onChange }: { id: string; rotulo: string; valor: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const tem = isSafeImageSrc(valor);
  const ler = async (f?: File | null) => {
    if (!f) return;
    setOcupado(true);
    setErro('');
    try {
      onChange(await prepareImage(f));
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível carregar a imagem.');
    } finally {
      setOcupado(false);
    }
  };
  return (
    <div className="vf-campo">
      <span className="vf-rotulo" id={`${id}-rot`}>
        {rotulo}
      </span>
      <div className="vf-imagem">
        <input
          ref={input}
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          className="adm-sr-only"
          tabIndex={-1}
          aria-labelledby={`${id}-rot`}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            void ler(f);
          }}
        />
        <button
          type="button"
          className={`vf-imagem-prev${arrastando ? ' is-arrastando' : ''}${tem ? ' tem-imagem' : ''}`}
          onClick={() => input.current?.click()}
          aria-labelledby={`${id}-rot`}
          aria-describedby={erro ? `${id}-erro` : `${id}-dica`}
          onDragOver={(e: React.DragEvent) => {
            e.preventDefault();
            setArrastando(true);
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={(e: React.DragEvent) => {
            e.preventDefault();
            setArrastando(false);
            void ler(e.dataTransfer.files?.[0]);
          }}
        >
          {tem ? (
            <SafeImg src={valor} alt="Capa selecionada" fit="cover" />
          ) : (
            <span className="vf-imagem-vazia">
              <ImagePlus aria-hidden="true" />
              <span>{ocupado ? 'Processando…' : 'Escolher imagem'}</span>
            </span>
          )}
        </button>
        <div className="vf-imagem-lado">
          <span className="vf-dica" id={`${id}-dica`}>
            PNG, JPG, GIF ou WebP até 300 KB. Imagens maiores são reduzidas automaticamente. Você também pode arrastar o arquivo.
          </span>
          <div className="vf-imagem-acoes">
            <button type="button" className="adm-btn is-ghost is-sm" onClick={() => input.current?.click()} disabled={ocupado}>
              <Upload aria-hidden="true" />
              {tem ? 'Alterar' : 'Enviar'}
            </button>
            {tem && (
              <button
                type="button"
                className="adm-btn is-ghost is-sm is-danger-text"
                onClick={() => {
                  onChange('');
                  setErro('');
                }}
              >
                Remover
              </button>
            )}
          </div>
        </div>
      </div>
      {erro && (
        <span className="vf-erro" id={`${id}-erro`} role="alert">
          <CircleAlert aria-hidden="true" />
          {erro}
        </span>
      )}
    </div>
  );
}

/** Arquivo qualquer: guarda só nome/tamanho/tipo (sem upload real no protótipo). */
export function CampoArquivo({
  id,
  rotulo,
  obrigatorio,
  accept,
  valor,
  onChange,
  validar,
  erro,
  dica,
  textoVazio = 'Clique para escolher ou arraste o arquivo aqui',
  Icone = FileUp,
}: {
  id: string;
  rotulo: string;
  obrigatorio?: boolean;
  accept?: string;
  valor?: ArquivoInfo;
  onChange: (v: ArquivoInfo | undefined) => void;
  validar?: (f: File) => string | null;
  erro?: string;
  dica?: string;
  textoVazio?: string;
  Icone?: LucideIcon;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [erroLocal, setErroLocal] = useState('');
  const [arrastando, setArrastando] = useState(false);
  const msg = erroLocal || erro;
  const escolher = (f?: File | null) => {
    if (!f) return;
    const problema = validar?.(f) ?? null;
    if (problema) {
      setErroLocal(problema);
      return;
    }
    setErroLocal('');
    onChange({ nome: f.name, tamanho: f.size, tipo: f.type });
  };
  return (
    <div className="vf-campo">
      <span className="vf-rotulo" id={`${id}-rot`}>
        {rotulo}
        {obrigatorio && (
          <span className="vf-obrig" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="adm-sr-only"
        tabIndex={-1}
        aria-labelledby={`${id}-rot`}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          escolher(f);
        }}
      />
      {valor ? (
        <div className="vf-arquivo">
          <span className="vf-arquivo-ico" aria-hidden="true">
            <Icone />
          </span>
          <span className="vf-arquivo-txt">
            <strong>{valor.nome}</strong>
            <small>{formatarBytes(valor.tamanho)}</small>
          </span>
          <button type="button" id={id} className="adm-btn is-ghost is-sm" onClick={() => input.current?.click()}>
            Trocar
          </button>
          <button
            type="button"
            className="vf-icobtn is-perigo"
            aria-label={`Remover ${valor.nome}`}
            onClick={() => {
              onChange(undefined);
              setErroLocal('');
            }}
          >
            <X aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          id={id}
          className={`vf-soltar${arrastando ? ' is-arrastando' : ''}${msg ? ' is-invalido' : ''}`}
          onClick={() => input.current?.click()}
          aria-labelledby={`${id}-rot ${id}-txt`}
          aria-describedby={msg ? `${id}-erro` : dica ? `${id}-dica` : undefined}
          aria-invalid={msg ? true : undefined}
          onDragOver={(e: React.DragEvent) => {
            e.preventDefault();
            setArrastando(true);
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={(e: React.DragEvent) => {
            e.preventDefault();
            setArrastando(false);
            escolher(e.dataTransfer.files?.[0]);
          }}
        >
          <Icone aria-hidden="true" />
          <span id={`${id}-txt`}>{textoVazio}</span>
        </button>
      )}
      {msg ? (
        <span className="vf-erro" id={`${id}-erro`} role="alert">
          <CircleAlert aria-hidden="true" />
          {msg}
        </span>
      ) : dica ? (
        <span className="vf-dica" id={`${id}-dica`}>
          {dica}
        </span>
      ) : null}
    </div>
  );
}

/** Tags em chips: Enter ou vírgula adiciona, Backspace no campo vazio remove a última. */
export function CampoTags({ id, rotulo, valor, onChange, sugestoes = [] }: { id: string; rotulo: string; valor: string[]; onChange: (v: string[]) => void; sugestoes?: string[] }) {
  const [texto, setTexto] = useState('');
  const adicionar = (t: string) => {
    const limpo = t.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
    if (!limpo) return;
    if (!valor.some((v) => v.toLowerCase() === limpo.toLowerCase())) onChange([...valor, limpo]);
    setTexto('');
  };
  return (
    <Campo id={id} rotulo={rotulo} dica="Enter ou vírgula para adicionar.">
      <div className="vf-tags" onClick={() => document.getElementById(id)?.focus()}>
        {valor.map((t) => (
          <span key={t} className="vf-tag">
            {t}
            <button type="button" aria-label={`Remover a tag ${t}`} onClick={() => onChange(valor.filter((x) => x !== t))}>
              <X aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className="vf-tags-input"
          value={texto}
          list={sugestoes.length ? `${id}-sug` : undefined}
          placeholder={valor.length ? '' : 'Ex.: LGPD, Liderança'}
          aria-describedby={`${id}-dica`}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const v = e.target.value;
            if (v.endsWith(',')) adicionar(v);
            else setTexto(v);
          }}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              adicionar(texto);
            } else if (e.key === 'Backspace' && !texto && valor.length) {
              onChange(valor.slice(0, -1));
            }
          }}
          onBlur={() => adicionar(texto)}
        />
        {sugestoes.length > 0 && (
          <datalist id={`${id}-sug`}>
            {sugestoes.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
      </div>
    </Campo>
  );
}

// ── Estados ──────────────────────────────────────────────────────────
export function Vazio({ Icone, titulo, texto, children, compacto }: { Icone: LucideIcon; titulo: string; texto?: string; children?: React.ReactNode; compacto?: boolean }) {
  return (
    <div className={`vf-vazio${compacto ? ' is-compacto' : ''}`}>
      <span className="vf-vazio-ico" aria-hidden="true">
        <Icone />
      </span>
      <strong>{titulo}</strong>
      {texto && <p>{texto}</p>}
      {children && <div className="vf-vazio-acoes">{children}</div>}
    </div>
  );
}

/** Abas extras do PDF: ficam disponíveis na tela completa depois de salvar. */
export function InfoAba({ titulo, texto, Icone = Info, children }: { titulo: string; texto: string; Icone?: LucideIcon; children?: React.ReactNode }) {
  return (
    <div className="vf-info">
      <span className="vf-info-ico" aria-hidden="true">
        <Icone />
      </span>
      <div>
        <strong>{titulo}</strong>
        <p>{texto}</p>
        {children}
      </div>
    </div>
  );
}

// ── Seções reaproveitadas (Turmas / Permissões) ──────────────────────
export const TURMA_PADRAO: Turma = { nome: 'Turma padrão', vagas: '', gratuita: true, preco: '', aprovacaoGestor: false };
export const PERMISSAO_PADRAO: Permissao = { publica: true, grupos: [] };

/** Período com início e fim, lado a lado. */
function CampoPeriodo({ id, rotulo, valor, onChange, dica }: { id: string; rotulo: string; valor?: Periodo; onChange: (p: Periodo) => void; dica?: string }) {
  const v = valor ?? { inicio: '', fim: '' };
  const invertido = !!v.inicio && !!v.fim && v.fim < v.inicio;
  return (
    <Campo id={id} rotulo={rotulo} grupo dica={invertido ? undefined : dica} erro={invertido ? 'O fim precisa ser depois do início.' : undefined}>
      <div className="vf-periodo" role="group" aria-labelledby={`${id}-rot`}>
        <label className="vf-periodo-parte">
          <span>Início</span>
          <input id={id} type="date" className="adm-input" value={v.inicio} max={v.fim || undefined} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...v, inicio: e.target.value })} />
        </label>
        <label className="vf-periodo-parte">
          <span>Fim</span>
          <input type="date" className="adm-input" value={v.fim} min={v.inicio || undefined} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...v, fim: e.target.value })} />
        </label>
      </div>
    </Campo>
  );
}

type ItemPermissao = { tipo: 'grupo' | 'perfil'; nome: string };
const TODOS_PERMISSAO: ItemPermissao[] = [...GRUPOS_PERMISSAO.map((nome) => ({ tipo: 'grupo' as const, nome })), ...PERFIS_PERMISSAO.map((nome) => ({ tipo: 'perfil' as const, nome }))];
const normBusca = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Permissões como nas vitrines: busque grupos ou perfis e adicione; a lista mostra quem tem acesso.
 * Lista vazia = todos os alunos.
 */
export function PermissoesLista({ valor, onChange, sujeito }: { valor: Permissao; onChange: (p: Permissao) => void; sujeito: string }) {
  const [busca, setBusca] = useState('');
  const perfis = valor.perfis ?? [];
  const atuais: ItemPermissao[] = [...valor.grupos.map((nome) => ({ tipo: 'grupo' as const, nome })), ...perfis.map((nome) => ({ tipo: 'perfil' as const, nome }))];
  const tem = (p: ItemPermissao) => atuais.some((a) => a.tipo === p.tipo && a.nome === p.nome);
  const mudar = (p: ItemPermissao, incluir: boolean) => {
    const grupos = p.tipo === 'grupo' ? (incluir ? [...valor.grupos, p.nome] : valor.grupos.filter((g) => g !== p.nome)) : valor.grupos;
    const novosPerfis = p.tipo === 'perfil' ? (incluir ? [...perfis, p.nome] : perfis.filter((g) => g !== p.nome)) : perfis;
    onChange({ grupos, perfis: novosPerfis, publica: grupos.length + novosPerfis.length === 0 });
  };
  const termo = normBusca(busca.trim());
  const resultados = termo ? TODOS_PERMISSAO.filter((p) => !tem(p) && normBusca(p.nome).includes(termo)) : [];
  return (
    <div className="vf-perm">
      <label className="vf-busca">
        <Search aria-hidden="true" />
        <input className="adm-input" type="search" value={busca} placeholder="Buscar grupos ou perfis" aria-label="Buscar grupos ou perfis" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusca(e.target.value)} />
      </label>
      {termo && (
        <div className="vf-perm-lista" aria-label="Resultados">
          {resultados.length ? (
            resultados.map((p) => (
              <button key={`${p.tipo}:${p.nome}`} type="button" className="vf-perm-linha is-opcao" aria-label={`Adicionar ${p.nome}`} onClick={() => { mudar(p, true); setBusca(''); }}>
                <span className="vf-perm-nome">
                  <strong>{p.nome}</strong>
                  <small>{p.tipo === 'grupo' ? 'Grupo' : 'Perfil'}</small>
                </span>
                <span className="vf-perm-acao is-add" aria-hidden="true">
                  <Plus />
                </span>
              </button>
            ))
          ) : (
            <p className="vf-perm-linha is-nada">Nada encontrado para “{busca.trim()}”.</p>
          )}
        </div>
      )}
      <span className="vf-rotulo">Quem pode ver</span>
      <div className="vf-perm-lista">
        {atuais.length ? (
          atuais.map((p) => (
            <div key={`${p.tipo}:${p.nome}`} className="vf-perm-linha">
              <span className="vf-perm-nome">
                <strong>{p.nome}</strong>
                <small>{p.tipo === 'grupo' ? 'Grupo' : 'Perfil'}</small>
              </span>
              <button type="button" className="vf-perm-acao is-remover" aria-label={`Remover ${p.nome}`} onClick={() => mudar(p, false)}>
                <Minus />
              </button>
            </div>
          ))
        ) : (
          <div className="vf-perm-linha">
            <span className="vf-perm-nome is-todos">
              <Users aria-hidden="true" />
              <strong>Todos os alunos</strong>
            </span>
          </div>
        )}
      </div>
      <span className="vf-dica">{atuais.length ? `Só quem está nesta lista vê ${sujeito}.` : `Sem permissões, todos os alunos veem ${sujeito}.`}</span>
    </div>
  );
}

export function SecaoTurma({ idBase, valor, onChange, erroPreco, comPermissao, titulo = 'Turma padrão', descricao = 'A primeira turma já fica aberta para inscrições. Outras turmas podem ser criadas depois de salvar.' }: { idBase: string; valor: Turma; onChange: (t: Turma) => void; erroPreco?: string; /** Mostra as permissões dentro da turma. */ comPermissao?: boolean; titulo?: string; descricao?: string }) {
  const set = (p: Partial<Turma>) => onChange({ ...valor, ...p });
  return (
    <>
      <Bloco titulo={titulo} descricao={descricao}>
        <div className="vf-grade">
          <Campo id={`${idBase}-tnome`} rotulo="Nome" className="vf-span-2">
            <input id={`${idBase}-tnome`} className="adm-input" value={valor.nome} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set({ nome: e.target.value })} />
          </Campo>
          <Campo id={`${idBase}-tpreco-tipo`} rotulo="Preço" grupo>
            <Segmentado
              rotulo="Preço"
              rotuloId={`${idBase}-tpreco-tipo-rot`}
              valor={valor.gratuita ? 'gratuito' : 'fixo'}
              opcoes={[{ valor: 'gratuito', rotulo: 'Gratuito' }, { valor: 'fixo', rotulo: 'Fixo' }]}
              onChange={(v) => set({ gratuita: v === 'gratuito' })}
            />
          </Campo>
          {valor.gratuita ? (
            <div className="vf-campo vf-campo-fim">
              <Check rotulo="Esconder gratuito nas miniaturas" descricao="Os cartões da vitrine não mostram “Gratuito”." checked={!!valor.esconderGratuito} onChange={(v) => set({ esconderGratuito: v })} />
            </div>
          ) : (
            <Campo id={`${idBase}-tpreco`} rotulo="R$" erro={erroPreco}>
              <input
                {...ariaCampo(`${idBase}-tpreco`, erroPreco)}
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                className="adm-input"
                placeholder="0,00"
                value={valor.preco}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => set({ preco: e.target.value })}
              />
            </Campo>
          )}
          <CampoPeriodo id={`${idBase}-real`} rotulo="Período de realização" valor={valor.realizacao} onChange={(p) => set({ realizacao: p })} />
          <CampoPeriodo id={`${idBase}-insc`} rotulo="Período de inscrição" valor={valor.inscricao} onChange={(p) => set({ inscricao: p })} />
          <CampoPeriodo id={`${idBase}-canc`} rotulo="Período de cancelamento" valor={valor.cancelamento} onChange={(p) => set({ cancelamento: p })} />
          <CampoPeriodo id={`${idBase}-aces`} rotulo="Período de acesso" valor={valor.acesso} onChange={(p) => set({ acesso: p })} />
          <Campo id={`${idBase}-tvagas`} rotulo="Vagas" dica="Deixe em branco para vagas ilimitadas.">
            <input
              {...ariaCampo(`${idBase}-tvagas`, undefined, true)}
              type="number"
              min={1}
              inputMode="numeric"
              className="adm-input"
              placeholder="Ilimitadas"
              value={valor.vagas}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => set({ vagas: e.target.value.replace(/\D/g, '') })}
            />
          </Campo>
        </div>
      </Bloco>
      {comPermissao && (
        <Bloco titulo="Permissões" descricao="Quem pode ver e se inscrever nesta turma.">
          <PermissoesLista valor={valor.permissao ?? PERMISSAO_PADRAO} onChange={(permissao) => set({ permissao })} sujeito="a turma" />
        </Bloco>
      )}
    </>
  );
}

export function SecaoPermissao({ valor, onChange, sujeito }: { valor: Permissao; onChange: (p: Permissao) => void; sujeito: string }) {
  const nome = useId();
  const alternar = (g: string) => onChange({ ...valor, grupos: valor.grupos.includes(g) ? valor.grupos.filter((x) => x !== g) : [...valor.grupos, g] });
  return (
    <Bloco titulo="Quem pode ver" descricao={`Defina quem encontra ${sujeito} nas vitrines e na busca.`}>
      <div className="vf-cartoes-radio" role="radiogroup" aria-label="Visibilidade">
        <label className={`vf-cartao-radio${valor.publica ? ' is-on' : ''}`}>
          <input type="radio" className="adm-sr-only" name={nome} checked={valor.publica} onChange={() => onChange({ ...valor, publica: true })} />
          <span className="vf-cartao-radio-ico" aria-hidden="true">
            <Globe />
          </span>
          <span>
            <strong>Pública</strong>
            <small>Todos os usuários do portal.</small>
          </span>
        </label>
        <label className={`vf-cartao-radio${!valor.publica ? ' is-on' : ''}`}>
          <input type="radio" className="adm-sr-only" name={nome} checked={!valor.publica} onChange={() => onChange({ ...valor, publica: false })} />
          <span className="vf-cartao-radio-ico" aria-hidden="true">
            <Lock />
          </span>
          <span>
            <strong>Restrita</strong>
            <small>Só os grupos escolhidos.</small>
          </span>
        </label>
      </div>
      {!valor.publica && (
        <div className="vf-campo">
          <span className="vf-rotulo" id={`${nome}-g`}>
            Grupos com acesso
          </span>
          <div className="vf-chips" role="group" aria-labelledby={`${nome}-g`}>
            {GRUPOS_PERMISSAO.map((g) => (
              <button key={g} type="button" className={`vf-chip-op${valor.grupos.includes(g) ? ' is-on' : ''}`} aria-pressed={valor.grupos.includes(g)} onClick={() => alternar(g)}>
                {g}
              </button>
            ))}
          </div>
          {valor.grupos.length === 0 && <span className="vf-dica">Nenhum grupo escolhido: só administradores verão.</span>}
        </div>
      )}
    </Bloco>
  );
}

/** Seletor de categoria com subcategorias e sub-subcategorias em ramos e truncamento "...". */
export function SeletorCategoriaRamos({
  id,
  value,
  categorias,
  placeholder = 'Selecione uma categoria',
  onChange,
}: {
  id: string;
  value: string;
  categorias: ConteudoCategoria[];
  placeholder?: string;
  onChange: (id: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [abertos, setAbertos] = useState<Record<string, boolean>>(() => {
    const ini: Record<string, boolean> = {};
    categorias.forEach((c) => {
      if (c.subcategorias?.length) ini[c.id] = true;
    });
    return ini;
  });
  const raizRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const onDown = (e: MouseEvent) => {
      if (raizRef.current && !raizRef.current.contains(e.target as Node)) setAberto(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [aberto]);

  useEffect(() => {
    if (!value) return;
    const caminho = caminhoCategoria(categorias, value);
    if (caminho.length > 1) {
      setAbertos((prev) => {
        const next = { ...prev };
        caminho.slice(0, -1).forEach((c) => { next[c.id] = true; });
        return next;
      });
    }
  }, [value, categorias]);

  const caminhoAtual = value ? caminhoCategoria(categorias, value) : [];
  const rotuloAtual = caminhoAtual.length > 0 ? caminhoAtual.map((c) => c.nome).join(' › ') : '';

  const alternar = (catId: string, ev: React.MouseEvent) => {
    ev.stopPropagation();
    setAbertos((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const renderRamos = (lista: ConteudoCategoria[], nivel: number) =>
    lista.map((cat) => {
      const temFilhos = Boolean(cat.subcategorias && cat.subcategorias.length > 0);
      const expandido = Boolean(abertos[cat.id]);
      const ativo = value === cat.id;
      return (
        <div key={cat.id} className={nivel > 0 ? 'vf-cat-ramo' : undefined}>
          <div className={`vf-cat-row${ativo ? ' is-active' : ''}`}>
            {temFilhos ? (
              <button
                type="button"
                className={`vf-cat-toggle${expandido ? ' is-open' : ''}`}
                aria-label={expandido ? `Recolher ${cat.nome}` : `Expandir ${cat.nome}`}
                aria-expanded={expandido}
                onClick={(ev) => alternar(cat.id, ev)}
              >
                <ChevronRight />
              </button>
            ) : (
              <span className="vf-cat-dot" aria-hidden="true" />
            )}
            <button
              type="button"
              role="option"
              aria-selected={ativo}
              title={cat.nome}
              className="vf-cat-opt"
              onClick={() => {
                onChange(cat.id);
                setAberto(false);
              }}
            >
              <span className="vf-cat-txt">{cat.nome}</span>
              {ativo && <CheckIcon className="vf-cat-check" aria-hidden="true" />}
            </button>
          </div>
          {temFilhos && expandido && (
            <div className="vf-cat-filhos">{renderRamos(cat.subcategorias!, nivel + 1)}</div>
          )}
        </div>
      );
    });

  return (
    <div ref={raizRef} className="vf-cat-wrap">
      <button
        id={id}
        type="button"
        className="adm-input vf-cat-trigger"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        title={rotuloAtual || placeholder}
        onClick={() => setAberto((v) => !v)}
      >
        <span className={`vf-cat-val${rotuloAtual ? '' : ' is-placeholder'}`}>{rotuloAtual || placeholder}</span>
        <ChevronDown className={`vf-cat-chev${aberto ? ' is-open' : ''}`} aria-hidden="true" />
      </button>
      {aberto && (
        <div className="vf-cat-menu" role="listbox" aria-labelledby={id}>
          <button
            type="button"
            role="option"
            aria-selected={value === ''}
            className={`vf-cat-clear${value === '' ? ' is-active' : ''}`}
            onClick={() => {
              onChange('');
              setAberto(false);
            }}
          >
            <span className="vf-cat-txt">{placeholder}</span>
            {value === '' && <CheckIcon className="vf-cat-check" aria-hidden="true" />}
          </button>
          {renderRamos(categorias, 0)}
        </div>
      )}
    </div>
  );
}

/** Período curto para a lista: "10/02 – 30/03/2026", "a partir de 10/02/2026", ou vazio. */
function periodoCurto(p?: { inicio: string; fim: string }) {
  const br = (d: string) => d.split('-').reverse().join('/');
  if (!p || (!p.inicio && !p.fim)) return '';
  if (p.inicio && p.fim) return `${br(p.inicio)} – ${br(p.fim)}`;
  return p.inicio ? `a partir de ${br(p.inicio)}` : `até ${br(p.fim)}`;
}

/**
 * Turmas do treinamento: lista das turmas salvas (nome, preço, período, vagas e público), com
 * "Nova turma" sempre em primeiro e Editar / Remover em cada linha. Editar abre o formulário completo.
 */
export function SecaoTurmas({
  idBase,
  turmas,
  onChange,
  aberta,
  onAbrir,
  erroPreco,
}: {
  idBase: string;
  turmas: Turma[];
  onChange: (t: Turma[]) => void;
  aberta: string | null;
  onAbrir: (id: string | null) => void;
  erroPreco: (t: Turma) => string | undefined;
}) {
  const atual = turmas.find((t) => t.id === aberta);
  const nova = () => {
    const tid = novoId('tu');
    onChange([...turmas, { ...TURMA_PADRAO, id: tid, nome: `Turma ${turmas.length + 1}`, permissao: PERMISSAO_PADRAO }]);
    onAbrir(tid);
    focarDepois(`${idBase}-tnome`);
  };

  if (atual) {
    const i = turmas.indexOf(atual);
    return (
      <>
        <SecaoTurma
          idBase={idBase}
          valor={atual}
          onChange={(t) => onChange(turmas.map((x) => (x.id === atual.id ? t : x)))}
          erroPreco={erroPreco(atual)}
          comPermissao
          titulo={atual.nome.trim() || `Turma ${i + 1}`}
          descricao={i === 0 ? 'A primeira turma define o preço mostrado no cartão da vitrine.' : 'Configure preço, períodos, vagas e quem pode se inscrever.'}
        />
        <div className="vf-turma-acoes">
          {turmas.length > 1 && (
            <button
              type="button"
              className="adm-btn is-ghost is-sm vf-turma-remover"
              onClick={() => {
                onChange(turmas.filter((x) => x.id !== atual.id));
                onAbrir(null);
              }}
            >
              <Trash2 aria-hidden="true" />
              Remover turma
            </button>
          )}
          <button
            type="button"
            className="adm-btn is-primary is-sm"
            onClick={() => {
              if (!atual.nome.trim()) onChange(turmas.map((x) => (x.id === atual.id ? { ...x, nome: `Turma ${i + 1}` } : x)));
              onAbrir(null);
            }}
          >
            Salvar turma
          </button>
        </div>
      </>
    );
  }

  return (
    <Bloco
      titulo="Turmas"
      descricao="Cada turma tem preço, períodos, vagas e público próprios. A primeira define o preço do cartão na vitrine."
      acoes={
        <button type="button" className="vf-turma-nova" onClick={nova}>
          <span className="vf-turma-nova-ico" aria-hidden="true">
            <Plus />
          </span>
          <strong>Nova turma</strong>
        </button>
      }
    >
      <ul className="vf-turmas">
        {turmas.map((t, i) => {
          const perm = t.permissao;
          const publico = perm && !perm.publica ? [...perm.grupos, ...(perm.perfis ?? [])].join(', ') : 'Todos os alunos';
          const periodo = periodoCurto(t.realizacao);
          const comErro = !!erroPreco(t);
          return (
            <li key={t.id} className={comErro ? 'is-erro' : undefined}>
              <div className="vf-turma-info">
                <strong>{t.nome || `Turma ${i + 1}`}</strong>
                <span className="vf-turma-meta">
                  <span>{t.gratuita ? 'Gratuito' : precoBR(t.preco)}</span>
                  {periodo && (
                    <span>
                      <CalendarDays aria-hidden="true" />
                      {periodo}
                    </span>
                  )}
                  <span>{t.vagas ? `${t.vagas} vagas` : 'Vagas ilimitadas'}</span>
                  <span>
                    <Users aria-hidden="true" />
                    {publico || 'Todos os alunos'}
                  </span>
                </span>
                {comErro && <span className="vf-erro">Informe o preço desta turma ou marque como gratuita.</span>}
              </div>
              <div className="vf-turma-botoes">
                <button type="button" className="adm-btn is-ghost is-sm" onClick={() => onAbrir(t.id ?? null)}>
                  <Pencil aria-hidden="true" />
                  Editar
                </button>
                {turmas.length > 1 && (
                  <button type="button" className="vf-icobtn is-perigo" aria-label={`Remover ${t.nome}`} title="Remover turma" onClick={() => onChange(turmas.filter((x) => x.id !== t.id))}>
                    <Trash2 aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Bloco>
  );
}

const precoBR = (v: string) => {
  const n = Number(String(v).replace(',', '.'));
  return n > 0 ? n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Preço a definir';
};
