import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  GripVertical,
  Layers,
  Palette,
  Plus,
  Search,
  SquareStack,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../adminUi';
import { BrFlag } from '../lojaUi';
import { CartaoAluno } from './CartaoAluno';
import { FluxoConteudo } from './fluxo/FluxoConteudo';
import { TIPO_META, mesmoConteudo, novoId, type ItemCarrossel, type TipoConteudo } from './contrato';
import {
  caminhoPasta,
  formatarBytes,
  itemDeDocumento,
  itemDeGravacao,
  itemDeTreinamento,
  itemDeTrilha,
  itemDeVideo,
  minutosDe,
  nomeCategoriaTreinamento,
  nomeCategoriaTrilha,
  rotuloCarga,
  useBiblioteca,
  type Biblioteca,
} from './fluxo/biblioteca';
import { ESTILOS_CARTAO, GRUPOS_ESTILO, estiloPorId, type BlocoCarrossel, type EstiloCartaoId } from './vitrineStore';

/**
 * Modal "Criar carrossel" / "Editar carrossel" do editor imersivo.
 * - Título e descrição (cada um com "Exibir na vitrine").
 * - À esquerda, a pré-visualização com o MESMO cartão do aluno e o estilo do cartão.
 * - "Como deseja montar o carrossel?": Adicionar conteúdo (escolher existentes numa tabela por tipo)
 *   ou Criar conteúdo (formulário completo do painel de criação, em modal centralizado).
 * - Lista ordenável dos conteúdos do carrossel (arrastar ou setas) e Salvar.
 */

const TIPOS: TipoConteudo[] = ['treinamento', 'trilha', 'video', 'documento', 'gravacao'];

const DESC_ADICIONAR: Record<string, string> = {
  treinamento: 'Treinamentos já cadastrados',
  trilha: 'Trilhas já cadastradas',
  video: 'Vídeos do YouTube, Vimeo e outros',
  documento: 'PDFs, apresentações e planilhas',
  gravacao: 'Gravações de aulas e eventos',
};
const DESC_CRIAR: Record<string, string> = {
  treinamento: 'Novo treinamento com conteúdos e turmas',
  trilha: 'Nova jornada com etapas e certificado',
  video: 'Novo vídeo a partir de um link',
  documento: 'Envie um novo arquivo',
  gravacao: 'Envie uma nova gravação',
};

interface Linha {
  refId: string;
  titulo: string;
  descricao: string;
  imagem?: string;
  categoria: string;
  carga: string;
  item: () => ItemCarrossel;
}

function linhasDo(tipo: TipoConteudo, bib: Biblioteca): Linha[] {
  const carga = (min?: number) => (min ? rotuloCarga(min) : '—');
  switch (tipo) {
    case 'treinamento':
      return bib.treinamentos.map((t) => ({ refId: t.id, titulo: t.titulo, descricao: t.descricao, imagem: t.imagem, categoria: nomeCategoriaTreinamento(t.categoriaId) || 'Sem categoria', carga: carga(minutosDe(t.cargaHoraria)), item: () => itemDeTreinamento(t) }));
    case 'trilha':
      return bib.trilhas.map((t) => ({ refId: t.id, titulo: t.titulo, descricao: t.descricao, imagem: t.imagem, categoria: nomeCategoriaTrilha(t.categoriaId) || 'Sem categoria', carga: carga(minutosDe(t.cargaHoraria)), item: () => itemDeTrilha(t) }));
    case 'video':
      return bib.videos.map((v) => ({ refId: v.id, titulo: v.titulo, descricao: v.descricao, imagem: v.imagem, categoria: v.provedor, carga: carga(v.duracaoMin), item: () => itemDeVideo(v) }));
    case 'documento':
      return bib.documentos.map((d) => ({ refId: d.id, titulo: d.nome, descricao: `${d.formato} · ${formatarBytes(d.tamanho)}`, categoria: caminhoPasta(bib.pastas, d.pastaId).pop()?.nome ?? 'Documentos', carga: '—', item: () => itemDeDocumento(d, bib.pastas) }));
    case 'gravacao':
      return bib.gravacoes.map((g) => ({ refId: g.id, titulo: g.titulo, descricao: g.descricao, categoria: 'Gravações', carga: carga(g.duracaoMin), item: () => itemDeGravacao(g) }));
    default:
      return [];
  }
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function IconeTipo({ tipo, tamanho = 16 }: { tipo: TipoConteudo; tamanho?: number }) {
  const m = TIPO_META[tipo];
  const I = m.Icone;
  return (
    <span className="cm-tipo-ico" style={{ color: m.cor, background: `color-mix(in srgb, ${m.cor} 12%, white)` }} aria-hidden="true">
      <I size={tamanho} />
    </span>
  );
}

function Miniatura({ item }: { item: Pick<ItemCarrossel, 'tipo' | 'imagem'> }) {
  return <span className="cm-mini">{item.imagem ? <img src={item.imagem} alt="" loading="lazy" /> : <IconeTipo tipo={item.tipo} tamanho={18} />}</span>;
}

function Interruptor({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo: string }) {
  return (
    <button type="button" role="switch" aria-checked={ligado} aria-label={rotulo} className={`cm-switch${ligado ? ' is-on' : ''}`} onClick={() => onChange(!ligado)}>
      <span className="cm-switch-trilho" aria-hidden="true">
        <span />
      </span>
      <span className="cm-switch-txt">Exibir na vitrine</span>
    </button>
  );
}

// ── Tabela "Adicionar conteúdo – <tipo>" ─────────────────────────────
function Escolher({ tipo, itens, onVoltar, onAdicionar }: { tipo: TipoConteudo; itens: ItemCarrossel[]; onVoltar: () => void; onAdicionar: (novos: ItemCarrossel[]) => void; key?: string }) {
  const bib = useBiblioteca();
  const linhas = useMemo(() => linhasDo(tipo, bib), [tipo, bib]);
  const categorias = useMemo(() => Array.from(new Set<string>(linhas.map((l) => l.categoria))).sort((a: string, b: string) => a.localeCompare(b, 'pt-BR')), [linhas]) as string[];
  const [categoria, setCategoria] = useState('') as [string, (s: string) => void];
  const [busca, setBusca] = useState('') as [string, (s: string) => void];
  const [sel, setSel] = useState([]) as [string[], (l: string[] | ((p: string[]) => string[])) => void];
  const buscaRef = useRef(null) as { current: HTMLInputElement | null };
  const meta = TIPO_META[tipo];

  useEffect(() => {
    buscaRef.current?.focus();
  }, []);

  const jaNoCarrossel = (l: Linha) => itens.some((it) => mesmoConteudo(it, { tipo, refId: l.refId }));
  const termo = norm(busca.trim());
  const visiveis = linhas.filter((l) => (!categoria || l.categoria === categoria) && (!termo || norm(l.titulo).includes(termo) || norm(l.descricao).includes(termo)));
  const selecionaveis = visiveis.filter((l) => !jaNoCarrossel(l));
  const todosMarcados = selecionaveis.length > 0 && selecionaveis.every((l) => sel.includes(l.refId));

  const alternar = (id: string) => setSel((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const alternarTodos = () =>
    setSel((p) => (todosMarcados ? p.filter((id) => !selecionaveis.some((l) => l.refId === id)) : Array.from(new Set([...p, ...selecionaveis.map((l) => l.refId)]))));

  const confirmar = () => onAdicionar(linhas.filter((l) => sel.includes(l.refId)).map((l) => l.item()));
  const plural = meta.plural.toLowerCase();

  return (
    <div className="cm-escolher">
      <div className="cm-esc-topo">
        <button type="button" className="cm-icobtn" onClick={onVoltar} aria-label="Voltar para o carrossel">
          <ArrowLeft size={18} />
        </button>
        <IconeTipo tipo={tipo} tamanho={18} />
        <div>
          <h3 className="cm-h3">Adicionar {plural}</h3>
          <p className="cm-sub">Pesquise, filtre e marque os {plural} que vão entrar no carrossel.</p>
        </div>
      </div>

      <div className="cm-filtros">
        <label className="cm-campo">
          <span className="cm-rotulo">Categoria</span>
          <span className="cm-select">
            <select value={categoria} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCategoria(e.target.value)}>
              <option value="">Todas as categorias</option>
              {categorias.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        </label>
        <label className="cm-campo is-largo">
          <span className="cm-rotulo">Buscar</span>
          <span className="cm-input is-busca">
            <Search size={16} aria-hidden="true" />
            <input ref={buscaRef} type="search" value={busca} placeholder={`Nome do ${meta.rotulo.toLowerCase()}…`} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusca(e.target.value)} />
          </span>
        </label>
      </div>

      <div className="cm-tabela" role="table" aria-label={meta.plural}>
        <div className="cm-tr is-cab" role="row">
          <span role="columnheader" className="cm-td is-check">
            <input type="checkbox" className="cm-check" aria-label="Marcar todos" checked={todosMarcados} disabled={!selecionaveis.length} onChange={alternarTodos} />
          </span>
          <span role="columnheader" className="cm-td is-nome">{meta.rotulo}</span>
          <span role="columnheader" className="cm-td is-cat">Categoria</span>
          <span role="columnheader" className="cm-td is-carga">Carga horária</span>
        </div>
        <div className="cm-tcorpo">
          {visiveis.length === 0 ? (
            <p className="cm-vazio-tab">Nenhum {meta.rotulo.toLowerCase()} encontrado{busca.trim() ? ` para “${busca.trim()}”` : ''}.</p>
          ) : (
            visiveis.map((l) => {
              const ja = jaNoCarrossel(l);
              const on = ja || sel.includes(l.refId);
              return (
                <label key={l.refId} role="row" className={`cm-tr${on ? ' is-on' : ''}${ja ? ' is-ja' : ''}`}>
                  <span role="cell" className="cm-td is-check">
                    <input type="checkbox" className="cm-check" checked={on} disabled={ja} onChange={() => alternar(l.refId)} aria-label={`Selecionar ${l.titulo}`} />
                  </span>
                  <span role="cell" className="cm-td is-nome">
                    <Miniatura item={{ tipo, imagem: l.imagem }} />
                    <span className="cm-nome">
                      <strong>{l.titulo}</strong>
                      {l.descricao && <small>{l.descricao}</small>}
                    </span>
                    {ja && <span className="cm-tag">No carrossel</span>}
                  </span>
                  <span role="cell" className="cm-td is-cat">
                    <span className="cm-pill">{l.categoria}</span>
                  </span>
                  <span role="cell" className="cm-td is-carga">
                    {l.carga !== '—' && <Clock size={14} aria-hidden="true" />}
                    {l.carga}
                  </span>
                </label>
              );
            })
          )}
        </div>
      </div>

      <div className="cm-esc-rodape">
        <span className="cm-info" aria-live="polite">
          {sel.length ? `${sel.length} ${sel.length === 1 ? meta.rotulo.toLowerCase() + ' selecionado' : plural + ' selecionados'}` : 'Nenhum selecionado'}
        </span>
        <span className="cm-botoes">
          <button type="button" className="cm-btn is-ghost" onClick={onVoltar}>
            Cancelar
          </button>
          <button type="button" className="cm-btn is-primario" disabled={!sel.length} onClick={confirmar}>
            <Plus size={16} aria-hidden="true" />
            Adicionar{sel.length ? ` (${sel.length})` : ''}
          </button>
        </span>
      </div>
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────────
export interface CarrosselModalProps {
  /** Carrossel existente (editar) ou ausente (criar). */
  inicial?: BlocoCarrossel;
  estiloPadrao: EstiloCartaoId;
  onSalvar: (b: BlocoCarrossel) => void;
  onFechar: () => void;
}

const AMOSTRA: ItemCarrossel = {
  uid: 'amostra',
  tipo: 'treinamento',
  refId: 'amostra',
  titulo: 'Título do conteúdo',
  descricao: 'Uma descrição breve aparece aqui, como o aluno verá na vitrine.',
  cargaHoraria: '02:00:00',
  preco: 0,
  autor: 'Equipe Lector',
};

export function CarrosselModal({ inicial, estiloPadrao, onSalvar, onFechar }: CarrosselModalProps) {
  const editar = !!inicial;
  const base = useMemo(
    () =>
      inicial ?? {
        id: novoId('blk'),
        tipo: 'carrossel' as const,
        titulo: '',
        mostrarTitulo: true,
        descricao: '',
        mostrarDescricao: false,
        estilo: 'padrao' as const,
        itens: [],
      },
    [inicial],
  );
  const [d, setD] = useState(base) as [BlocoCarrossel, (b: BlocoCarrossel | ((p: BlocoCarrossel) => BlocoCarrossel)) => void];
  const [menu, setMenu] = useState(null) as ['adicionar' | 'criar' | 'estilo' | null, (m: 'adicionar' | 'criar' | 'estilo' | null) => void];
  const [escolhendo, setEscolhendo] = useState(null) as [TipoConteudo | null, (t: TipoConteudo | null) => void];
  const [criando, setCriandoBruto] = useState(null) as [TipoConteudo | null, (t: TipoConteudo | null) => void];
  /** Bloqueia o modal por um instante depois que a criação fecha: evita que o "soltar" de um clique demorado
   *  em "Salvar …" da criação caia no botão "Salvar" do carrossel, que fica no mesmo lugar. */
  const [voltando, setVoltando] = useState(false) as [boolean, (b: boolean) => void];
  const setCriando = (t: TipoConteudo | null) => {
    if (!t && criando) {
      setVoltando(true);
      window.setTimeout(() => setVoltando(false), 450);
    }
    setCriandoBruto(t);
  };
  const [confirmar, setConfirmar] = useState(false) as [boolean, (b: boolean) => void];
  const [arrasto, setArrasto] = useState(null) as [{ de: number; para: number } | null, (a: { de: number; para: number } | null) => void];
  const [realce, setRealce] = useState([]) as [string[], (l: string[]) => void];
  const tituloRef = useRef(null) as { current: HTMLInputElement | null };
  const anteriorRef = useRef(null) as { current: HTMLElement | null };

  const estilo: EstiloCartaoId = d.estilo === 'padrao' ? estiloPadrao : d.estilo;
  const sujo = JSON.stringify(d) !== JSON.stringify(base);

  useEffect(() => {
    anteriorRef.current = document.activeElement as HTMLElement | null;
    tituloRef.current?.focus();
    return () => anteriorRef.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!realce.length) return;
    const t = window.setTimeout(() => setRealce([]), 2200);
    return () => window.clearTimeout(t);
  }, [realce]);

  const pedirFechar = () => (sujo ? setConfirmar(true) : onFechar());

  // Esc: fecha o menu, depois a tabela, depois o modal (o painel de criação cuida do próprio Esc).
  const esc = useRef(() => {}) as { current: () => void };
  esc.current = () => {
    if (criando || confirmar || document.querySelector('.vf-root, .adm-modal')) return;
    if (menu) setMenu(null);
    else if (escolhendo) setEscolhendo(null);
    else pedirFechar();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      esc.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const adicionar = (novos: ItemCarrossel[]) => {
    const unicos = novos.filter((n) => !d.itens.some((it) => mesmoConteudo(it, n))).map((n) => ({ ...n, uid: novoId('it') }));
    setD((p) => ({ ...p, itens: [...p.itens, ...unicos] }));
    setRealce(unicos.map((u) => u.uid));
  };
  const mover = (de: number, para: number) =>
    setD((p) => {
      const l = p.itens.slice();
      const [x] = l.splice(de, 1);
      l.splice(Math.max(0, Math.min(para, l.length)), 0, x);
      return { ...p, itens: l };
    });
  const remover = (uid: string) => setD((p) => ({ ...p, itens: p.itens.filter((it) => it.uid !== uid) }));

  const salvar = () => onSalvar({ ...d, titulo: d.titulo.trim(), descricao: d.descricao.trim() });
  const podeSalvar = d.itens.length > 0;

  return (
    <div className="cm">
      <div className="cm-fundo" onClick={pedirFechar} />
      <div className="cm-caixa" role="dialog" aria-modal="true" aria-labelledby="cm-titulo" inert={criando || voltando ? true : undefined}>
        <header className="cm-head">
          <span className="cm-head-ico" aria-hidden="true">
            <Layers size={20} />
          </span>
          <div className="cm-head-txt">
            <h2 id="cm-titulo">{editar ? 'Editar carrossel' : 'Criar carrossel'}</h2>
            <p>Monte uma sequência de conteúdos para a vitrine.</p>
          </div>
          <button type="button" className="cm-icobtn" onClick={pedirFechar} aria-label="Fechar">
            <X size={20} />
          </button>
        </header>

        <div className="cm-corpo">
          {/* Pré-visualização */}
          <aside className="cm-lado" aria-label="Pré-visualização">
            <p className="cm-rotulo">Pré-visualização</p>
            <div className="cm-previa">
              <CartaoAluno item={d.itens[0] ?? AMOSTRA} estilo={estilo} />
            </div>
            <p className="cm-previa-nota">{d.itens.length ? 'Primeiro conteúdo do carrossel, como o aluno vê.' : 'Exemplo de como os cartões vão aparecer.'}</p>

            <div className="cm-estilo">
              <button type="button" className={`cm-estilo-btn${menu === 'estilo' ? ' is-on' : ''}`} aria-haspopup="listbox" aria-expanded={menu === 'estilo'} onClick={() => setMenu(menu === 'estilo' ? null : 'estilo')}>
                <Palette size={16} aria-hidden="true" />
                <span>
                  <small>Estilo do cartão</small>
                  <strong>{d.estilo === 'padrao' ? `Padrão da vitrine · ${estiloPorId(estiloPadrao).nome}` : estiloPorId(d.estilo).nome}</strong>
                </span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              {menu === 'estilo' && (
                <div className="cm-menu is-estilo" role="listbox" aria-label="Estilo do cartão">
                  <button type="button" role="option" aria-selected={d.estilo === 'padrao'} className="cm-menu-it" onClick={() => { setD((p) => ({ ...p, estilo: 'padrao' })); setMenu(null); }}>
                    <span className="cm-menu-txt">
                      <strong>Padrão da vitrine</strong>
                      <small>{estiloPorId(estiloPadrao).nome}</small>
                    </span>
                    {d.estilo === 'padrao' && <Check size={16} className="cm-ok" aria-hidden="true" />}
                  </button>
                  {GRUPOS_ESTILO.map((g) => (
                    <React.Fragment key={g}>
                      <p className="cm-menu-grupo">{g}</p>
                      {ESTILOS_CARTAO.filter((e) => e.grupo === g).map((e) => (
                        <button key={e.id} type="button" role="option" aria-selected={d.estilo === e.id} className="cm-menu-it" onClick={() => { setD((p) => ({ ...p, estilo: e.id })); setMenu(null); }}>
                          <span className="cm-menu-txt">
                            <strong>{e.nome}</strong>
                            <small>{e.descricao}</small>
                          </span>
                          {d.estilo === e.id && <Check size={16} className="cm-ok" aria-hidden="true" />}
                        </button>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <main className="cm-principal">
            {escolhendo ? (
              <Escolher
                key={escolhendo}
                tipo={escolhendo}
                itens={d.itens}
                onVoltar={() => setEscolhendo(null)}
                onAdicionar={(novos) => {
                  adicionar(novos);
                  setEscolhendo(null);
                }}
              />
            ) : (
              <>
                <section className="cm-secao" aria-label="Informações">
                  <div className="cm-campo">
                    <div className="cm-campo-cab">
                      <label className="cm-rotulo" htmlFor="cm-f-titulo">Título</label>
                      <Interruptor rotulo="Exibir o título na vitrine" ligado={d.mostrarTitulo} onChange={(v) => setD((p) => ({ ...p, mostrarTitulo: v }))} />
                    </div>
                    <span className="cm-input">
                      <input id="cm-f-titulo" ref={tituloRef} value={d.titulo} maxLength={90} placeholder="Ex.: Treinamentos em destaque" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { const v = e.target.value; setD((p) => ({ ...p, titulo: v })); }} />
                      <BrFlag />
                    </span>
                  </div>
                  <div className="cm-campo">
                    <div className="cm-campo-cab">
                      <label className="cm-rotulo" htmlFor="cm-f-desc">Descrição</label>
                      <Interruptor rotulo="Exibir a descrição na vitrine" ligado={d.mostrarDescricao} onChange={(v) => setD((p) => ({ ...p, mostrarDescricao: v }))} />
                    </div>
                    <span className="cm-input">
                      <input id="cm-f-desc" value={d.descricao} maxLength={180} placeholder="Ex.: Os mais acessados pelos colaboradores neste mês." onChange={(e: React.ChangeEvent<HTMLInputElement>) => { const v = e.target.value; setD((p) => ({ ...p, descricao: v, mostrarDescricao: p.mostrarDescricao || (!p.descricao && !!v) })); }} />
                      <BrFlag />
                    </span>
                  </div>
                </section>

                <section className="cm-secao" aria-labelledby="cm-montar">
                  <h3 id="cm-montar" className="cm-h3">Como deseja montar o carrossel?</h3>
                  <p className="cm-sub">Adicione conteúdos que já existem ou crie novos sem sair daqui.</p>
                  <div className="cm-opcoes">
                    {(['adicionar', 'criar'] as const).map((modo) => {
                      const aberto = menu === modo;
                      return (
                        <div key={modo} className="cm-opcao-wrap">
                          <button type="button" className={`cm-opcao is-${modo}${aberto ? ' is-on' : ''}`} aria-haspopup="menu" aria-expanded={aberto} onClick={() => setMenu(aberto ? null : modo)}>
                            <span className="cm-opcao-ico" aria-hidden="true">
                              {modo === 'adicionar' ? <SquareStack size={22} /> : <Plus size={22} />}
                            </span>
                            <span className="cm-opcao-txt">
                              <strong>{modo === 'adicionar' ? 'Adicionar conteúdo' : 'Criar conteúdo'}</strong>
                              <small>{modo === 'adicionar' ? 'Escolha treinamentos, trilhas, documentos, vídeos e gravações já cadastrados.' : 'Cadastre um novo conteúdo e ele entra direto no carrossel.'}</small>
                            </span>
                            <span className="cm-opcao-seta" aria-hidden="true">
                              <ChevronDown size={18} />
                            </span>
                          </button>
                          {aberto && (
                            <div className="cm-menu" role="menu" aria-label={modo === 'adicionar' ? 'Adicionar conteúdo' : 'Criar conteúdo'}>
                              {TIPOS.map((t) => (
                                <button
                                  key={t}
                                  type="button"
                                  role="menuitem"
                                  className="cm-menu-it"
                                  onClick={() => {
                                    setMenu(null);
                                    if (modo === 'adicionar') setEscolhendo(t);
                                    else setCriando(t);
                                  }}
                                >
                                  <IconeTipo tipo={t} />
                                  <span className="cm-menu-txt">
                                    <strong>{modo === 'adicionar' ? TIPO_META[t].plural : TIPO_META[t].rotulo}</strong>
                                    <small>{modo === 'adicionar' ? DESC_ADICIONAR[t] : DESC_CRIAR[t]}</small>
                                  </span>
                                  <ChevronRight size={16} className="cm-menu-seta" aria-hidden="true" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="cm-secao" aria-labelledby="cm-lista-t">
                  <div className="cm-lista-cab">
                    <h3 id="cm-lista-t" className="cm-h3">
                      Conteúdos do carrossel <span className="cm-contagem">{d.itens.length}</span>
                    </h3>
                    {d.itens.length > 1 && <span className="cm-dica">Arraste as linhas ou use as setas para mudar a ordem.</span>}
                  </div>
                  {d.itens.length === 0 ? (
                    <div className="cm-vazio">
                      <SquareStack size={22} aria-hidden="true" />
                      <p>
                        <strong>Nenhum conteúdo ainda</strong>
                        <span>Use “Adicionar conteúdo” ou “Criar conteúdo” acima.</span>
                      </p>
                    </div>
                  ) : (
                    <ol className="cm-lista">
                      {d.itens.map((it, i) => (
                        <li
                          key={it.uid}
                          className={`cm-linha${realce.includes(it.uid) ? ' is-novo' : ''}${arrasto?.de === i ? ' is-arrastando' : ''}${arrasto && arrasto.para === i && arrasto.de !== i ? ' is-alvo' : ''}`}
                          draggable
                          onDragStart={(e: React.DragEvent) => {
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', it.uid);
                            setArrasto({ de: i, para: i });
                          }}
                          onDragOver={(e: React.DragEvent) => {
                            if (!arrasto) return;
                            e.preventDefault();
                            if (arrasto.para !== i) setArrasto({ ...arrasto, para: i });
                          }}
                          onDrop={(e: React.DragEvent) => {
                            e.preventDefault();
                            if (arrasto && arrasto.de !== i) mover(arrasto.de, i);
                            setArrasto(null);
                          }}
                          onDragEnd={() => setArrasto(null)}
                        >
                          <GripVertical size={16} className="cm-grip" aria-hidden="true" />
                          <span className="cm-ordem">{i + 1}</span>
                          <Miniatura item={it} />
                          <span className="cm-nome">
                            <strong>{it.titulo}</strong>
                            {it.descricao && <small>{it.descricao}</small>}
                          </span>
                          <span className="cm-chip" style={{ color: TIPO_META[it.tipo].cor }}>
                            {TIPO_META[it.tipo].rotulo}
                          </span>
                          <span className="cm-acoes">
                            <button type="button" className="cm-icobtn is-sm" disabled={i === 0} onClick={() => mover(i, i - 1)} aria-label={`Subir ${it.titulo}`}>
                              <ArrowUp size={16} />
                            </button>
                            <button type="button" className="cm-icobtn is-sm" disabled={i === d.itens.length - 1} onClick={() => mover(i, i + 1)} aria-label={`Descer ${it.titulo}`}>
                              <ArrowDown size={16} />
                            </button>
                            <button type="button" className="cm-icobtn is-sm is-perigo" onClick={() => remover(it.uid)} aria-label={`Remover ${it.titulo}`}>
                              <Trash2 size={16} />
                            </button>
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              </>
            )}
          </main>
        </div>

        {!escolhendo && (
          <footer className="cm-rodape">
            <span className="cm-info">{podeSalvar ? `${d.itens.length} ${d.itens.length === 1 ? 'conteúdo' : 'conteúdos'} · cartão ${estiloPorId(estilo).nome}` : 'Adicione pelo menos um conteúdo para salvar.'}</span>
            <span className="cm-botoes">
              <button type="button" className="cm-btn is-ghost" onClick={pedirFechar}>
                Cancelar
              </button>
              <button type="button" className="cm-btn is-primario" disabled={!podeSalvar} onClick={salvar}>
                <Check size={16} aria-hidden="true" />
                {editar ? 'Salvar alterações' : 'Salvar carrossel'}
              </button>
            </span>
          </footer>
        )}
      </div>

      {criando && (
        <FluxoConteudo
          centro
          inicio={{ modo: 'criar', tipo: criando }}
          contexto={`Carrossel “${d.titulo.trim() || 'novo'}”`}
          existentes={d.itens}
          onAdicionar={(novos: ItemCarrossel[]) => {
            adicionar(novos);
            setCriando(null);
          }}
          onFechar={() => setCriando(null)}
        />
      )}

      {confirmar && (
        <ConfirmDialog
          title={editar ? 'Descartar alterações?' : 'Descartar carrossel?'}
          message={editar ? 'As alterações feitas neste carrossel serão perdidas.' : 'O carrossel e os conteúdos escolhidos não serão adicionados à vitrine.'}
          confirmLabel="Descartar"
          danger
          onConfirm={onFechar}
          onCancel={() => setConfirmar(false)}
        />
      )}
    </div>
  );
}

export default CarrosselModal;
