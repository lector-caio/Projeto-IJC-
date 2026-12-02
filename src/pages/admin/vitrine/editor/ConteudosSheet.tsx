import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, GraduationCap, Pencil, Plus, Route, Search, Star, X, type LucideIcon } from 'lucide-react';
import { FluxoConteudo } from '../fluxo/FluxoConteudo';
import { TIPO_META, mesmoConteudo, novoId, type ItemCarrossel, type TipoConteudo } from '../contrato';
import {
  caminhoPasta,
  formatarBytes,
  itemDeDocumento,
  itemDeGravacao,
  itemDeMinhaArea,
  MINHA_AREA,
  itemDeTreinamento,
  itemDeTrilha,
  itemDeVideo,
  minutosDe,
  nomeCategoriaTreinamento,
  nomeCategoriaTrilha,
  rotuloCarga,
  useBiblioteca,
  type BibPasta,
  type Biblioteca,
} from '../fluxo/biblioteca';
import type { BlocoCarrossel } from '../vitrineStore';
import { TREINAMENTO_CATEGORIAS, TRILHA_CATEGORIAS, type ConteudoCategoria } from '../../conteudoData';
import { Botao, Segmento } from './ApUi';

/**
 * Folha "Adicionar ao carrossel": escolhe conteúdos existentes (por tipo, com busca) numa grade de
 * miniaturas, ou cria um novo sem sair daqui. A ordem e a remoção ficam no próprio carrossel.
 * Em Documentos (pastas da biblioteca) e em Treinamentos e Trilhas (categorias), a grade navega como o
 * Finder: um clique abre a pasta, o caminho no topo volta, a seleção vale entre pastas e a busca procura
 * em todas. Dentro de uma pasta, "Selecionar todos" marca tudo o que ela tem (com as subpastas).
 */

/** Pasta no estilo do Finder (aba e corpo azuis). */
function IconePasta() {
  return (
    <svg className="ap-pasta-ico" viewBox="0 0 64 52" aria-hidden="true">
      <path d="M4 9a5 5 0 0 1 5-5h13.4a4 4 0 0 1 2.9 1.2L29.5 9.5H55a5 5 0 0 1 5 5V19H4z" fill="#5EA8F2" />
      <rect x="4" y="13.5" width="56" height="34.5" rx="5.5" fill="#7DBCFB" />
      <rect x="4" y="13.5" width="56" height="3" rx="1.5" fill="#A9D3FF" opacity="0.8" />
    </svg>
  );
}

const TIPOS: TipoConteudo[] = ['treinamento', 'trilha', 'video', 'documento', 'gravacao', 'minha-area'];
const ROTULO_TIPO: Record<string, string> = { treinamento: 'Treinamentos', trilha: 'Trilhas', video: 'Vídeos', documento: 'Documentos', gravacao: 'Gravações', 'minha-area': 'Minha área' };
const UM: Record<string, [string, string]> = { treinamento: ['treinamento', 'treinamentos'], trilha: ['trilha', 'trilhas'], documento: ['documento', 'documentos'] };

/** Categorias (com subcategorias) viram pastas. */
function achatar(lista: ConteudoCategoria[], paiId: string | null = null, out: BibPasta[] = []): BibPasta[] {
  lista.forEach((c) => {
    out.push({ id: c.id, nome: c.nome, paiId });
    if (c.subcategorias) achatar(c.subcategorias, c.id, out);
  });
  return out;
}
const PASTAS_TREINAMENTO = achatar(TREINAMENTO_CATEGORIAS);
const PASTAS_TRILHA = achatar(TRILHA_CATEGORIAS);
const pastasDo = (tipo: TipoConteudo, bib: Biblioteca): BibPasta[] | null =>
  tipo === 'documento' ? bib.pastas : tipo === 'treinamento' ? PASTAS_TREINAMENTO : tipo === 'trilha' ? PASTAS_TRILHA : null;
const naCategoria = (pastas: BibPasta[], id: string) => (pastas.some((p) => p.id === id) ? id : null);

const NOVO: Record<string, string> = { treinamento: 'Novo treinamento', trilha: 'Nova trilha', video: 'Novo vídeo', documento: 'Novo documento', gravacao: 'Nova gravação' };

interface Opcao {
  refId: string;
  titulo: string;
  meta: string;
  imagem?: string;
  /** Pasta onde está (documentos: pasta da biblioteca; treinamentos e trilhas: categoria). null = raiz. */
  pastaId?: string | null;
  /** Ícone próprio do cartão (senão usa o do tipo). */
  Icone?: LucideIcon;
  /** Pode ser editado (lápis): criados e exemplos. */
  editavel?: boolean;
  item: () => ItemCarrossel;
}

const ICONE_MINHA_AREA: Record<string, LucideIcon> = { 'ma-treinamentos': GraduationCap, 'ma-trilhas': Route, 'ma-habilidades': Star };

function opcoesDo(tipo: TipoConteudo, bib: Biblioteca): Opcao[] {
  const carga = (min?: number) => (min ? rotuloCarga(min) : '');
  const meta = (...p: string[]) => p.filter(Boolean).join(' · ');
  switch (tipo) {
    case 'treinamento':
      return bib.treinamentos.map((t) => ({ refId: t.id, titulo: t.titulo, meta: meta(nomeCategoriaTreinamento(t.categoriaId), carga(minutosDe(t.cargaHoraria))), imagem: t.imagem, pastaId: naCategoria(PASTAS_TREINAMENTO, t.categoriaId), editavel: true, item: () => itemDeTreinamento(t) }));
    case 'trilha':
      return bib.trilhas.map((t) => ({ refId: t.id, titulo: t.titulo, meta: meta(nomeCategoriaTrilha(t.categoriaId), carga(minutosDe(t.cargaHoraria))), imagem: t.imagem, pastaId: naCategoria(PASTAS_TRILHA, t.categoriaId), editavel: true, item: () => itemDeTrilha(t) }));
    case 'video':
      return bib.videos.map((v) => ({ refId: v.id, titulo: v.titulo, meta: meta(v.provedor, carga(v.duracaoMin)), imagem: v.imagem, editavel: true, item: () => itemDeVideo(v) }));
    case 'documento':
      return bib.documentos.map((d) => ({ refId: d.id, titulo: d.nome, meta: meta(d.formato, formatarBytes(d.tamanho), caminhoPasta(bib.pastas, d.pastaId).pop()?.nome ?? ''), pastaId: d.pastaId, editavel: true, item: () => itemDeDocumento(d, bib.pastas) }));
    case 'gravacao':
      return bib.gravacoes.map((g) => ({ refId: g.id, titulo: g.titulo, meta: carga(g.duracaoMin), editavel: true, item: () => itemDeGravacao(g) }));
    case 'minha-area':
      return MINHA_AREA.map((a) => ({ refId: a.id, titulo: a.titulo, meta: a.descricao, Icone: ICONE_MINHA_AREA[a.id], item: () => itemDeMinhaArea(a) }));
    default:
      return [];
  }
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function ConteudosSheet({ b, onAdicionar, onAtualizado, onFechar }: { b: BlocoCarrossel; onAdicionar: (itens: ItemCarrossel[]) => void; onAtualizado?: (item: ItemCarrossel) => void; onFechar: () => void }) {
  const bib = useBiblioteca();
  const [tipo, setTipo] = useState('treinamento') as [TipoConteudo, (t: TipoConteudo) => void];
  const [busca, setBusca] = useState('') as [string, (s: string) => void];
  const [sel, setSel] = useState([]) as [string[], (l: string[] | ((p: string[]) => string[])) => void];
  const [criando, setCriando] = useState(false) as [boolean, (b: boolean) => void];
  /** Conteúdo criado aberto para edição (mesma tela da criação). */
  const [editando, setEditando] = useState(null) as [string | null, (id: string | null) => void];
  const [voltando, setVoltando] = useState(false) as [boolean, (b: boolean) => void];
  /** Pasta aberta em Documentos (null = Pasta Raiz). */
  const [pasta, setPasta] = useState(null) as [string | null, (p: string | null) => void];
  const buscaRef = useRef(null) as { current: HTMLInputElement | null };
  const anterior = useRef(null) as { current: HTMLElement | null };

  const chave = (t: TipoConteudo, refId: string) => `${t}:${refId}`;
  // Vídeo-link é por carrossel: a aba só lista os que já estão neste carrossel (começa vazia e, ao remover do
  // carrossel, o vídeo some da lista). Novos entram por "Novo vídeo".
  const opcoes = useMemo(() => {
    const todas = opcoesDo(tipo, bib);
    return tipo === 'video' ? todas.filter((o) => b.itens.some((it) => mesmoConteudo(it, { tipo: 'video', refId: o.refId }))) : todas;
  }, [tipo, bib, b.itens]);
  const termo = norm(busca.trim());
  const visiveis = termo ? opcoes.filter((o) => norm(o.titulo).includes(termo) || norm(o.meta).includes(termo)) : opcoes;
  const noCarrossel = (o: Opcao) => b.itens.some((it) => mesmoConteudo(it, { tipo, refId: o.refId }));

  // Por pastas (sem busca): subpastas primeiro, depois os conteúdos da pasta aberta.
  const pastas = pastasDo(tipo, bib) ?? [];
  const porPastas = pastas.length > 0 && !termo;
  const caminho = porPastas ? caminhoPasta(pastas, pasta) : [];
  /** Pastas sem nada dentro (nem nas subpastas) ficam de fora, exceto em Documentos (pastas criadas pelo usuário). */
  const temConteudo = (id: string) => tipo === 'documento' || opcoes.some((o) => dentroDe(o.pastaId ?? null, id));
  const subpastas = porPastas ? pastas.filter((p) => p.paiId === pasta && temConteudo(p.id)).sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR')) : [];
  const lista = porPastas ? visiveis.filter((o) => (o.pastaId ?? null) === pasta) : visiveis;
  /** A pasta (ou uma subpasta dela) contém o conteúdo? */
  function dentroDe(pastaId: string | null, alvo: string) {
    return caminhoPasta(pastas, pastaId).some((p) => p.id === alvo);
  }
  const [um, varios] = UM[tipo] ?? ['item', 'itens'];
  const resumoPasta = (p: BibPasta) => {
    const n = opcoes.filter((o) => dentroDe(o.pastaId ?? null, p.id)).length;
    return n ? `${n} ${n === 1 ? um : varios}` : 'Vazia';
  };
  const marcadosEm = (p: BibPasta) => opcoes.filter((o) => sel.includes(chave(tipo, o.refId)) && dentroDe(o.pastaId ?? null, p.id)).length;
  /** "Selecionar todos" da pasta aberta (com as subpastas), sem o que já está no carrossel. */
  const daPasta = porPastas && pasta ? opcoes.filter((o) => dentroDe(o.pastaId ?? null, pasta) && !noCarrossel(o)).map((o) => chave(tipo, o.refId)) : [];
  const todosMarcados = daPasta.length > 0 && daPasta.every((k) => sel.includes(k));

  // A pasta aberta deixou de existir (ou mudou o tipo): volta para a raiz.
  useEffect(() => {
    if (pasta && !pastas.some((p) => p.id === pasta)) setPasta(null);
  }, [pastas, pasta]);

  useEffect(() => {
    anterior.current = document.activeElement as HTMLElement | null;
    window.setTimeout(() => buscaRef.current?.focus(), 60);
    return () => anterior.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || criando || editando || document.querySelector('.vf-root, .adm-modal')) return;
      e.preventDefault();
      onFechar();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [criando, editando, onFechar]);

  const alternar = (o: Opcao) => {
    const k = chave(tipo, o.refId);
    setSel((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  };

  const confirmar = () => {
    const itens: ItemCarrossel[] = [];
    sel.forEach((k) => {
      const [t, refId] = k.split(':') as [TipoConteudo, string];
      const o = opcoesDo(t, bib).find((x) => x.refId === refId);
      if (o) itens.push({ ...o.item(), uid: novoId('it') });
    });
    onAdicionar(itens);
    onFechar();
  };

  const fecharCriacao = () => {
    setCriando(false);
    setEditando(null);
    // Evita que o "soltar" de um clique demorado em "Salvar" da criação caia no botão de baixo.
    setVoltando(true);
    window.setTimeout(() => setVoltando(false), 450);
  };

  const Icone = TIPO_META[tipo].Icone;
  /** Minha área não se cria: só se escolhe. */
  const podeCriar = tipo !== 'minha-area';

  return (
    <div className="ap ap-sheet-raiz">
      <div className="ap-sheet-fundo" onClick={onFechar} />
      <div className="ap-sheet" role="dialog" aria-modal="true" aria-labelledby="ap-sheet-t" inert={criando || editando || voltando ? true : undefined}>
        <header className="ap-sheet-cab">
          <h2 id="ap-sheet-t">
            Adicionar ao carrossel
            <small>{b.titulo.trim() || 'Carrossel sem título'}</small>
          </h2>
          <button type="button" className="ap-fechar" onClick={onFechar} aria-label="Fechar">
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="ap-sheet-ferr">
          <Segmento rotulo="Tipo de conteúdo" valor={tipo} opcoes={TIPOS.map((t) => ({ valor: t, rotulo: ROTULO_TIPO[t] }))} onChange={(t) => { setTipo(t); setPasta(null); }} />
          <label className="ap-busca">
            <Search size={15} aria-hidden="true" />
            <input ref={buscaRef} className="ap-campo" type="search" value={busca} placeholder={`Buscar em ${ROTULO_TIPO[tipo].toLowerCase()}`} aria-label="Buscar" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusca(e.target.value)} />
          </label>
        </div>

        <div className="ap-sheet-corpo">
          {porPastas && (
            <nav className="ap-migalhas" aria-label="Pastas">
              {caminho.length ? (
                <button type="button" onClick={() => setPasta(null)}>
                  {ROTULO_TIPO[tipo]}
                </button>
              ) : (
                <strong aria-current="page">{ROTULO_TIPO[tipo]}</strong>
              )}
              {caminho.map((p, i) => (
                <React.Fragment key={p.id}>
                  <ChevronRight size={13} aria-hidden="true" />
                  {i < caminho.length - 1 ? (
                    <button type="button" onClick={() => setPasta(p.id)}>
                      {p.nome}
                    </button>
                  ) : (
                    <strong aria-current="page">{p.nome}</strong>
                  )}
                </React.Fragment>
              ))}
              {daPasta.length > 0 && (
                <button
                  type="button"
                  className="ap-migalhas-todos"
                  onClick={() => setSel((p) => (todosMarcados ? p.filter((k) => !daPasta.includes(k)) : [...p, ...daPasta.filter((k) => !p.includes(k))]))}
                >
                  {todosMarcados ? 'Desmarcar todos' : 'Selecionar todos'}
                </button>
              )}
            </nav>
          )}
          {lista.length === 0 && subpastas.length === 0 && !podeCriar ? (
            <p className="ap-vazio">
              {termo ? `Nada encontrado para “${busca.trim()}”.` : 'Nada para escolher por aqui.'}
            </p>
          ) : (
            <>
            <ul className="ap-grade">
              {/* Criar sempre em primeiro e em destaque (como "Nova biblioteca" e o "Adicionar" do Explorar). */}
              {podeCriar && (
                <li>
                  <button type="button" className="ap-cont is-novo" onClick={() => setCriando(true)}>
                    <span className="ap-cont-img">
                      <span className="ap-cont-novo-ico" aria-hidden="true">
                        <Plus size={20} strokeWidth={3} />
                      </span>
                    </span>
                    <span className="ap-cont-txt">
                      <strong>{NOVO[tipo]}</strong>
                      <small>{tipo === 'video' ? 'A partir de um link' : 'Criar e já adicionar'}</small>
                    </span>
                  </button>
                </li>
              )}
              {subpastas.map((p) => {
                const marcados = marcadosEm(p);
                return (
                  <li key={p.id}>
                    <button type="button" className="ap-cont is-pasta" aria-label={`Abrir a pasta ${p.nome}`} onClick={() => setPasta(p.id)}>
                      <span className="ap-cont-img">
                        <IconePasta />
                        {marcados > 0 && <span className="ap-pasta-marcados">{marcados} {marcados === 1 ? 'marcado' : 'marcados'}</span>}
                      </span>
                      <span className="ap-cont-txt">
                        <strong>{p.nome}</strong>
                        <small>{resumoPasta(p)}</small>
                      </span>
                    </button>
                  </li>
                );
              })}
              {lista.map((o) => {
                const ja = noCarrossel(o);
                const on = ja || sel.includes(chave(tipo, o.refId));
                return (
                  <li key={o.refId} className={o.editavel ? 'ap-cont-li' : undefined}>
                    <button type="button" className={`ap-cont${on ? ' is-on' : ''}${ja ? ' is-ja' : ''}`} aria-pressed={on} disabled={ja} onClick={() => alternar(o)}>
                      <span className="ap-cont-img">
                        {o.imagem ? <img src={o.imagem} alt="" loading="lazy" /> : o.Icone ? <o.Icone size={30} aria-hidden="true" /> : <Icone size={26} aria-hidden="true" />}
                        {!ja && <span className="ap-cont-marca" aria-hidden="true">{on && <Check size={13} strokeWidth={3} />}</span>}
                        {ja && <span className="ap-cont-tag">No carrossel</span>}
                      </span>
                      <span className="ap-cont-txt">
                        <strong>{o.titulo}</strong>
                        {o.meta && <small>{o.meta}</small>}
                      </span>
                    </button>
                    {o.editavel && (
                      <button type="button" className="ap-cont-editar" aria-label={`Editar ${o.titulo}`} title="Editar" onClick={() => setEditando(o.refId)}>
                        <Pencil size={13} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            {lista.length === 0 && subpastas.length === 0 && (
              <p className="ap-vazio is-baixo">
                {termo ? `Nada encontrado para “${busca.trim()}”.` : porPastas && pasta ? (tipo === 'documento' ? 'Esta pasta está vazia.' : 'Esta categoria está vazia.') : tipo === 'video' ? 'Nenhum vídeo neste carrossel ainda.' : `Ainda não há ${ROTULO_TIPO[tipo].toLowerCase()}.`}
              </p>
            )}
            </>
          )}
        </div>

        <footer className="ap-sheet-rodape">
          <span />
          <span>
            {sel.length > 0 && <span className="ap-contagem">{sel.length} {sel.length === 1 ? 'selecionado' : 'selecionados'}</span>}
            <Botao variante="secundario" onClick={onFechar}>
              Cancelar
            </Botao>
            <Botao variante="primario" disabled={!sel.length} onClick={confirmar}>
              Adicionar
            </Botao>
          </span>
        </footer>
      </div>

      {editando && (
        <FluxoConteudo
          centro
          inicio={{ modo: 'editar', tipo, refId: editando }}
          contexto={`Carrossel “${b.titulo.trim() || 'sem título'}”`}
          existentes={b.itens}
          onAdicionar={(itens: ItemCarrossel[]) => {
            if (itens[0]) onAtualizado?.(itens[0]);
            fecharCriacao();
          }}
          onFechar={fecharCriacao}
        />
      )}

      {criando && (
        <FluxoConteudo
          centro
          inicio={{ modo: 'criar', tipo, ...(tipo === 'documento' ? { pastaId: pasta } : {}) }}
          contexto={`Carrossel “${b.titulo.trim() || 'sem título'}”`}
          existentes={b.itens}
          onAdicionar={(novos: ItemCarrossel[]) => {
            onAdicionar(novos.map((n) => ({ ...n, uid: novoId('it') })));
            fecharCriacao();
          }}
          onFechar={fecharCriacao}
        />
      )}
    </div>
  );
}

export default ConteudosSheet;
