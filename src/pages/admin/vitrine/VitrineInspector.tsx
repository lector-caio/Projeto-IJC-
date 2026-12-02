import React, { useId, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  Copy,
  Globe,
  GripVertical,
  ImagePlus,
  Lock,
  Maximize2,
  PanelRightClose,
  Plus,
  RotateCcw,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react';
import { ImageField, Modal, prepareImage, useAdminToast } from '../adminUi';
import { RichTextEditor } from '../RichTextEditor';
import { TIPO_META, novoId, type InicioFluxo } from './contrato';
import { MiniEstilo } from './CartaoConteudo';
import { AcoesCarrossel } from './VitrineCanvas';
import {
  BLOCO_META,
  CAMPOS_COR,
  CATEGORIAS_VITRINE,
  ESTILOS_CARTAO,
  FONTES_DISPONIVEIS,
  GRUPOS,
  GRUPOS_ESTILO,
  IDIOMAS,
  PERFIS,
  TEMAS,
  diagnosticosDoTipo,
  estiloPorId,
  isDiagnostico,
  mesmasCores,
  moverNaLista,
  temaPorId,
  type Bloco,
  type BlocoBanner,
  type BlocoCarrossel,
  type BlocoDiagnosticos,
  type BlocoPesquisa,
  type BlocoRichText,
  type EstiloCartaoId,
  type SlideBanner,
  type Vitrine,
} from './vitrineStore';
import { CampoCor, Chips, Segmentado, Switch, TipoIcone, VtImg, contraste, sanitizarHtml } from './vitrineUi';

/**
 * Inspetor de propriedades do editor (à direita; no celular, gaveta inferior).
 * Abas: Bloco (quando há seleção), Vitrine (Geral / Permissões) e Estilos (tema, 6 cores, cartão padrão).
 */

export type AbaInspector = 'bloco' | 'vitrine' | 'estilos';
export type SubVitrine = 'geral' | 'permissoes';

export interface InspectorProps {
  vitrine: Vitrine;
  bloco: Bloco | null;
  indiceBloco: number;
  aba: AbaInspector;
  onAba: (a: AbaInspector) => void;
  subVitrine: SubVitrine;
  onSubVitrine: (s: SubVitrine) => void;
  aplicar: (fn: (v: Vitrine) => Vitrine, chave?: string) => void;
  atualizarBloco: (id: string, fn: (b: Bloco) => Bloco, chave?: string) => void;
  /** Muda em desfazer/refazer: recarrega editores não controlados. */
  rev: number;
  abrirFluxo: (blocoId: string, inicio: InicioFluxo) => void;
  duplicar: (id: string) => void;
  excluir: (id: string) => void;
  deselecionar: () => void;
  /** Recolher (desktop) ou fechar a gaveta (celular). */
  onFechar: () => void;
  gaveta: boolean;
}

// ── Peças de formulário ──────────────────────────────────────────────
function Campo({ label, hint, erro, children, htmlFor, aviso }: { label: string; hint?: string; erro?: string; aviso?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="vt-field">
      {htmlFor ? (
        <label className="vt-label" htmlFor={htmlFor}>{label}</label>
      ) : (
        <span className="vt-label">{label}</span>
      )}
      {children}
      {hint && !erro && <span className="vt-hint">{hint}</span>}
      {aviso && !erro && (
        <span className="vt-warn">
          <TriangleAlert size={14} aria-hidden="true" />
          {aviso}
        </span>
      )}
      {erro && <span className="vt-field-err" role="alert">{erro}</span>}
    </div>
  );
}

function CampoTexto({
  label,
  value,
  onChange,
  placeholder,
  hint,
  erro,
  aviso,
  multilinha,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  erro?: string;
  aviso?: string;
  multilinha?: boolean;
  maxLength?: number;
}) {
  const id = useId();
  const props = {
    id,
    className: 'adm-input vt-input',
    value,
    placeholder,
    maxLength,
    'aria-invalid': erro ? true : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
  };
  return (
    <Campo label={label} hint={hint} erro={erro} aviso={aviso} htmlFor={id}>
      {multilinha ? <textarea {...props} rows={3} /> : <input {...props} />}
    </Campo>
  );
}

function Secao({ titulo, children, acao }: { titulo: string; children: React.ReactNode; acao?: React.ReactNode }) {
  return (
    <section className="vt-ins-sec">
      <div className="vt-ins-sec-head">
        <h3>{titulo}</h3>
        {acao}
      </div>
      {children}
    </section>
  );
}

const urlValida = (v: string) => !v.trim() || /^(https?:\/\/[^\s]+|\/[^\s]*)$/i.test(v.trim());

// ── Galeria de estilos de cartão ─────────────────────────────────────
export function GaleriaEstilos({ valor, onChange, rotulo }: { valor: EstiloCartaoId | null; onChange: (e: EstiloCartaoId) => void; rotulo: string }) {
  return (
    <div className="vt-estilos" role="radiogroup" aria-label={rotulo}>
      {GRUPOS_ESTILO.map((g) => (
        <div key={g} className="vt-estilos-g">
          <span className="vt-estilos-gt">{g}</span>
          <div className={`vt-estilos-grid${g === 'Simples' ? '' : ' is-wide'}`}>
            {ESTILOS_CARTAO.filter((e) => e.grupo === g).map((e) => {
              const on = valor === e.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`vt-estilo${on ? ' is-on' : ''}`}
                  onClick={() => onChange(e.id)}
                  title={e.descricao}
                >
                  <MiniEstilo estilo={e.id} />
                  <span className="vt-estilo-nome">{g === 'Simples' ? e.nome : e.descricao}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Aba Vitrine (Geral / Permissões) ─────────────────────────────────
function PainelVitrine({ vitrine: v, aplicar, sub, onSub, onAba }: { vitrine: Vitrine; aplicar: InspectorProps['aplicar']; sub: SubVitrine; onSub: (s: SubVitrine) => void; onAba: (a: AbaInspector) => void }) {
  const catId = useId();
  const tema = temaPorId(v.temaId);
  const personalizado = !mesmasCores(v.cores, tema.cores);
  return (
    <>
      <Segmentado
        label="Configurações da vitrine"
        valor={sub}
        onChange={onSub}
        opcoes={[
          { valor: 'geral', rotulo: 'Geral' },
          { valor: 'permissoes', rotulo: 'Permissões' },
        ]}
      />
      {sub === 'geral' ? (
        <div className="vt-ins-stack">
          <ImageField label="Capa da página inicial" value={v.capa ?? ''} onChange={(capa) => aplicar((x) => ({ ...x, capa: capa || undefined }))} />
          <Campo label="Tipo">
            <Segmentado
              label="Tipo"
              valor={v.tipo}
              onChange={(tipo) => aplicar((x) => ({ ...x, tipo }))}
              opcoes={[
                { valor: 'Vitrine', rotulo: 'Vitrine' },
                { valor: 'Categoria', rotulo: 'Categoria' },
              ]}
            />
          </Campo>
          <Campo label="Categoria" htmlFor={catId}>
            <select id={catId} className="adm-input vt-input" value={v.categoria} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => aplicar((x) => ({ ...x, categoria: e.target.value }))}>
              {CATEGORIAS_VITRINE.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Campo>
          <Campo label="Idiomas" aviso={v.idiomas.length ? undefined : 'Escolha pelo menos um idioma para a vitrine aparecer para os alunos.'}>
            <Chips label="Idiomas" opcoes={IDIOMAS} selecionados={v.idiomas} onChange={(idiomas) => aplicar((x) => ({ ...x, idiomas }))} />
          </Campo>
          <Campo label="Tema">
            <div className="vt-tema-atual">
              <span className="vt-tema-paleta" aria-hidden="true">
                {CAMPOS_COR.map(({ chave }) => (
                  <i key={chave} style={{ background: v.cores[chave] }} />
                ))}
              </span>
              <span className="vt-tema-atual-nome">
                {tema.nome}
                {personalizado && <small>Cores personalizadas</small>}
              </span>
              <button type="button" className="adm-btn is-ghost is-sm" onClick={() => onAba('estilos')}>Trocar tema</button>
            </div>
          </Campo>
        </div>
      ) : (
        <div className="vt-ins-stack">
          <div className="vt-radio-cards" role="radiogroup" aria-label="Visibilidade">
            {[
              { publica: true, Icone: Globe, t: 'Pública', d: 'Todos os usuários do portal veem esta vitrine.' },
              { publica: false, Icone: Lock, t: 'Restrita', d: 'Só os grupos e perfis escolhidos.' },
            ].map((o) => {
              const on = v.permissoes.publica === o.publica;
              return (
                <button
                  key={o.t}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`vt-radio-card${on ? ' is-on' : ''}`}
                  onClick={() => aplicar((x) => ({ ...x, permissoes: { ...x.permissoes, publica: o.publica } }))}
                >
                  <o.Icone size={18} aria-hidden="true" />
                  <span>
                    <strong>{o.t}</strong>
                    <small>{o.d}</small>
                  </span>
                </button>
              );
            })}
          </div>
          {!v.permissoes.publica && (
            <>
              <Campo label="Grupos">
                <Chips label="Grupos" opcoes={GRUPOS} selecionados={v.permissoes.grupos} onChange={(grupos) => aplicar((x) => ({ ...x, permissoes: { ...x.permissoes, grupos } }))} />
              </Campo>
              <Campo
                label="Perfis"
                aviso={v.permissoes.grupos.length || v.permissoes.perfis.length ? undefined : 'Ninguém verá esta vitrine até você escolher um grupo ou perfil.'}
              >
                <Chips label="Perfis" opcoes={PERFIS} selecionados={v.permissoes.perfis} onChange={(perfis) => aplicar((x) => ({ ...x, permissoes: { ...x.permissoes, perfis } }))} />
              </Campo>
            </>
          )}
        </div>
      )}
    </>
  );
}

// ── Aba Estilos ──────────────────────────────────────────────────────
function PainelEstilos({ vitrine: v, aplicar }: { vitrine: Vitrine; aplicar: InspectorProps['aplicar'] }) {
  const tema = temaPorId(v.temaId);
  const personalizado = !mesmasCores(v.cores, tema.cores);
  const cTexto = contraste(v.cores.fonte, v.cores.fundoCartao);
  const cTitulo = contraste(v.cores.fonteTitulos, v.cores.fundo);
  const fmt = (n: number) => n.toFixed(1).replace('.', ',');
  return (
    <div className="vt-ins-stack">
      <Secao titulo="Tema">
        <div className="vt-temas" role="radiogroup" aria-label="Tema da vitrine">
          {TEMAS.map((t) => {
            const on = t.id === v.temaId && !personalizado;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={t.id === v.temaId}
                className={`vt-tema${t.id === v.temaId ? ' is-on' : ''}`}
                onClick={() => aplicar((x) => ({ ...x, temaId: t.id, cores: { ...t.cores } }))}
                title={t.descricao}
              >
                <span className="vt-tema-prev" style={{ background: t.cores.fundo }} aria-hidden="true">
                  <i className="is-title" style={{ background: t.cores.fonteTitulos }} />
                  <span className="vt-tema-prev-cards">
                    {[0, 1, 2].map((k) => (
                      <i key={k} style={{ background: t.cores.fundoCartao, borderColor: t.cores.bordaCartao }}>
                        <b style={{ background: t.cores.fonte }} />
                        <b style={{ background: t.cores.fonteSecundaria }} />
                      </i>
                    ))}
                  </span>
                </span>
                <span className="vt-tema-nome">
                  {t.nome}
                  {on && <small>Em uso</small>}
                  {t.id === v.temaId && personalizado && <small>Personalizado</small>}
                </span>
                <span className="vt-tema-paleta" aria-hidden="true">
                  {CAMPOS_COR.map(({ chave }) => (
                    <i key={chave} style={{ background: t.cores[chave] }} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </Secao>

      <Secao
        titulo="Cores"
        acao={
          personalizado ? (
            <button type="button" className="vt-link-btn" onClick={() => aplicar((x) => ({ ...x, cores: { ...temaPorId(x.temaId).cores } }))}>
              <RotateCcw size={14} aria-hidden="true" />
              Restaurar do tema
            </button>
          ) : undefined
        }
      >
        <div className="vt-cores">
          {CAMPOS_COR.map(({ chave, rotulo }) => (
            <CampoCor key={chave} label={rotulo} value={v.cores[chave]} onChange={(cor) => aplicar((x) => ({ ...x, cores: { ...x.cores, [chave]: cor } }), `cor-${chave}`)} />
          ))}
        </div>
        {cTexto !== null && cTexto < 4.5 && (
          <p className="vt-warn is-block">
            <TriangleAlert size={14} aria-hidden="true" />
            Contraste baixo entre a fonte e o fundo dos cartões ({fmt(cTexto)}:1). O recomendado é 4,5:1.
          </p>
        )}
        {cTitulo !== null && cTitulo < 3 && (
          <p className="vt-warn is-block">
            <TriangleAlert size={14} aria-hidden="true" />
            Contraste baixo entre os títulos e o fundo ({fmt(cTitulo)}:1). O recomendado é 3:1.
          </p>
        )}
      </Secao>

      <Secao titulo="Tipografia">
        <Campo label="Fonte da vitrine" hint="Aplica-se aos títulos, textos e cartões desta vitrine.">
          <select
            className="adm-input vt-input"
            value={v.fonte ?? 'inter'}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => aplicar((x) => ({ ...x, fonte: e.target.value }), 'fonte')}
          >
            {FONTES_DISPONIVEIS.map((f) => (
              <option key={f.id} value={f.id} style={{ fontFamily: f.familia }}>
                {f.nome} {f.categoria === 'serif' ? '(Serifada)' : ''}
              </option>
            ))}
          </select>
        </Campo>
      </Secao>

      <Secao titulo="Cartão padrão">
        <p className="vt-hint is-top">Vale para todos os carrosséis que usam o padrão da vitrine. Progresso e aproveitamento aparecem com valores de exemplo.</p>
        <GaleriaEstilos rotulo="Cartão padrão" valor={v.estiloPadrao} onChange={(estiloPadrao) => aplicar((x) => ({ ...x, estiloPadrao }))} />
      </Secao>
    </div>
  );
}

// ── Bloco: Carrossel ─────────────────────────────────────────────────
function ListaItens({ b, atualizar }: { b: BlocoCarrossel; atualizar: (fn: (x: BlocoCarrossel) => BlocoCarrossel) => void }) {
  const toast = useAdminToast();
  const [arr, setArr] = useState(null) as [{ de: number; para: number } | null, (v: { de: number; para: number } | null) => void];
  const mover = (de: number, para: number) => atualizar((x) => ({ ...x, itens: moverNaLista(x.itens, de, para) }));
  if (!b.itens.length) return <p className="vt-ins-empty">Nenhum conteúdo ainda. Use os botões abaixo para adicionar.</p>;
  return (
    <>
      <ol className="vt-itens" aria-label="Conteúdos do carrossel">
        {b.itens.map((it, i) => {
          const meta = TIPO_META[it.tipo];
          const alvo = arr && arr.para === i && arr.de !== i && arr.de !== i - 1;
          const alvoFim = arr && i === b.itens.length - 1 && arr.para === b.itens.length && arr.de !== i;
          return (
            <li
              key={it.uid}
              className={`vt-itens-li${arr?.de === i ? ' is-dragging' : ''}${alvo ? ' is-drop-before' : ''}${alvoFim ? ' is-drop-after' : ''}`}
              draggable
              onDragStart={(e: React.DragEvent) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', it.uid);
                setArr({ de: i, para: i });
              }}
              onDragOver={(e: React.DragEvent) => {
                if (!arr) return;
                e.preventDefault();
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                const para = e.clientY < r.top + r.height / 2 ? i : i + 1;
                if (para !== arr.para) setArr({ ...arr, para });
              }}
              onDrop={(e: React.DragEvent) => {
                e.preventDefault();
                if (arr) mover(arr.de, arr.para);
                setArr(null);
              }}
              onDragEnd={() => setArr(null)}
            >
              <span className="vt-itens-grip" aria-hidden="true">
                <GripVertical size={14} />
              </span>
              <span className="vt-itens-ord" aria-hidden="true">{i + 1}</span>
              <span className="vt-itens-thumb" style={{ '--vt-tipo': meta.cor } as React.CSSProperties}>
                <VtImg src={it.imagem} alt="" fallback={<TipoIcone tipo={it.tipo} size={16} />} />
              </span>
              <span className="vt-itens-txt">
                <strong>{it.titulo}</strong>
                <small>
                  <TipoIcone tipo={it.tipo} size={12} />
                  {meta.rotulo}
                  {it.criadoAgora && <em className="vt-itens-new">Novo</em>}
                </small>
              </span>
              <span className="vt-itens-acts">
                <button type="button" className="vt-ico-btn" aria-label={`Subir ${it.titulo}`} disabled={i === 0} onClick={() => mover(i, i - 1)}>
                  <ArrowUp size={15} aria-hidden="true" />
                </button>
                <button type="button" className="vt-ico-btn" aria-label={`Descer ${it.titulo}`} disabled={i === b.itens.length - 1} onClick={() => mover(i, i + 2)}>
                  <ArrowDown size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="vt-ico-btn is-danger"
                  aria-label={`Remover ${it.titulo} do carrossel`}
                  onClick={() => {
                    atualizar((x) => ({ ...x, itens: x.itens.filter((y) => y.uid !== it.uid) }));
                    toast.push(`“${it.titulo}” removido do carrossel.`, 'info');
                  }}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="vt-hint">Arraste ou use as setas para reordenar.</p>
    </>
  );
}

function PropsCarrossel({ b, padrao, atualizar, abrirFluxo }: { b: BlocoCarrossel; padrao: EstiloCartaoId; atualizar: (fn: (x: BlocoCarrossel) => BlocoCarrossel, chave?: string) => void; abrirFluxo: InspectorProps['abrirFluxo'] }) {
  return (
    <div className="vt-ins-stack">
      <CampoTexto label="Título" value={b.titulo} onChange={(titulo) => atualizar((x) => ({ ...x, titulo }), `t-${b.id}`)} placeholder="Ex.: Treinamentos em destaque" maxLength={90} />
      <Switch label="Exibir título na vitrine" checked={b.mostrarTitulo} onChange={(mostrarTitulo) => atualizar((x) => ({ ...x, mostrarTitulo }))} />
      <CampoTexto label="Descrição" value={b.descricao} onChange={(descricao) => atualizar((x) => ({ ...x, descricao }), `d-${b.id}`)} placeholder="Uma linha sobre os conteúdos (opcional)" multilinha maxLength={200} />
      <Switch label="Exibir descrição na vitrine" checked={b.mostrarDescricao} onChange={(mostrarDescricao) => atualizar((x) => ({ ...x, mostrarDescricao }))} />

      <Secao titulo="Estilo do cartão">
        <Switch
          label="Usar o padrão da vitrine"
          descricao={`Hoje: ${estiloPorId(padrao).grupo === 'Simples' ? `Simples, ${estiloPorId(padrao).nome.toLowerCase()}` : estiloPorId(padrao).nome}`}
          checked={b.estilo === 'padrao'}
          onChange={(usar) => atualizar((x) => ({ ...x, estilo: usar ? 'padrao' : padrao }))}
        />
        {b.estilo !== 'padrao' && <GaleriaEstilos rotulo="Estilo do cartão deste carrossel" valor={b.estilo} onChange={(estilo) => atualizar((x) => ({ ...x, estilo }))} />}
      </Secao>

      <Secao titulo={`Conteúdos (${b.itens.length})`}>
        <ListaItens b={b} atualizar={(fn) => atualizar(fn)} />
        <AcoesCarrossel compacto onEscolher={(inicio) => abrirFluxo(b.id, inicio)} />
      </Secao>
    </div>
  );
}

// ── Bloco: Banner ────────────────────────────────────────────────────
function ImagemSlide({ s, onChange }: { s: SlideBanner; onChange: (imagem: string | undefined) => void }) {
  const ref = useRef(null) as { current: HTMLInputElement | null };
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const escolher = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setOcupado(true);
    setErro('');
    try {
      onChange(await prepareImage(f, 1600));
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível carregar a imagem.');
    } finally {
      setOcupado(false);
    }
  };
  return (
    <div className="vt-slide-img-ed">
      <input ref={ref} type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="adm-sr-only" tabIndex={-1} aria-hidden="true" onChange={escolher} />
      <button type="button" className="vt-slide-thumb" onClick={() => ref.current?.click()} aria-label={s.imagem ? 'Trocar imagem do banner' : 'Escolher imagem do banner'}>
        <VtImg
          src={s.imagem}
          alt=""
          fallback={(
            <span className="vt-slide-thumb-ph">
              <ImagePlus size={18} aria-hidden="true" />
              {ocupado ? 'Processando…' : 'Escolher imagem'}
            </span>
          )}
        />
      </button>
      <div className="vt-slide-img-acts">
        <span className="vt-hint">PNG, JPG, GIF ou WebP, até 300 KB (reduzimos automaticamente).</span>
        {s.imagem && (
          <button type="button" className="vt-link-btn is-danger" onClick={() => onChange(undefined)}>
            Remover imagem
          </button>
        )}
      </div>
      {erro && <span className="vt-field-err" role="alert">{erro}</span>}
    </div>
  );
}

function PropsBanner({ b, atualizar }: { b: BlocoBanner; atualizar: (fn: (x: BlocoBanner) => BlocoBanner, chave?: string) => void }) {
  const setSlide = (id: string, patch: Partial<SlideBanner>, chave?: string) =>
    atualizar((x) => ({ ...x, slides: x.slides.map((s) => (s.id === id ? { ...s, ...patch } : s)) }), chave);
  const moverSlide = (de: number, para: number) => atualizar((x) => ({ ...x, slides: moverNaLista(x.slides, de, para) }));
  return (
    <div className="vt-ins-stack">
      <Secao titulo={`Banners (${b.slides.length})`}>
        {b.slides.length === 0 && <p className="vt-ins-empty">Sem banners. O banner não aparece para o aluno.</p>}
        {b.slides.map((s, i) => (
          <div key={s.id} className="vt-slide-ed">
            <div className="vt-slide-ed-head">
              <strong>Banner {i + 1}</strong>
              <span className="vt-itens-acts">
                <button type="button" className="vt-ico-btn" aria-label={`Subir banner ${i + 1}`} disabled={i === 0} onClick={() => moverSlide(i, i - 1)}>
                  <ArrowUp size={15} aria-hidden="true" />
                </button>
                <button type="button" className="vt-ico-btn" aria-label={`Descer banner ${i + 1}`} disabled={i === b.slides.length - 1} onClick={() => moverSlide(i, i + 2)}>
                  <ArrowDown size={15} aria-hidden="true" />
                </button>
                <button type="button" className="vt-ico-btn is-danger" aria-label={`Remover banner ${i + 1}`} onClick={() => atualizar((x) => ({ ...x, slides: x.slides.filter((y) => y.id !== s.id) }))}>
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </span>
            </div>
            <ImagemSlide s={s} onChange={(imagem) => setSlide(s.id, { imagem })} />
            <CampoTexto
              label="Link (opcional)"
              value={s.link ?? ''}
              onChange={(link) => setSlide(s.id, { link }, `lk-${s.id}`)}
              placeholder="https://… ou /caminho"
              erro={urlValida(s.link ?? '') ? undefined : 'Use um endereço que comece com https:// ou /.'}
            />
          </div>
        ))}
        <button type="button" className="adm-btn is-ghost is-sm vt-btn-add" onClick={() => atualizar((x) => ({ ...x, slides: [...x.slides, { id: novoId('sl'), alt: '' }] }))}>
          <Plus size={16} aria-hidden="true" />
          Adicionar banner
        </button>
      </Secao>
      <Campo label="Altura">
        <Segmentado
          label="Altura do banner"
          valor={b.altura}
          onChange={(altura) => atualizar((x) => ({ ...x, altura }))}
          opcoes={[
            { valor: 'baixa', rotulo: 'Baixa' },
            { valor: 'media', rotulo: 'Média' },
            { valor: 'alta', rotulo: 'Alta' },
          ]}
        />
      </Campo>
      <Switch label="Troca automática" descricao="A cada 5 segundos; pausa quando o aluno passa o mouse." checked={b.autoplay} onChange={(autoplay) => atualizar((x) => ({ ...x, autoplay }))} />
    </div>
  );
}

// ── Bloco: Rich Text ─────────────────────────────────────────────────
function PropsRichText({ b, atualizar, rev }: { b: BlocoRichText; atualizar: (fn: (x: BlocoRichText) => BlocoRichText, chave?: string) => void; rev: number }) {
  const [amplo, setAmplo] = useState(false);
  const [volta, setVolta] = useState(0) as [number, (fn: (n: number) => number) => void];
  const onChange = (html: string) => atualizar((x) => ({ ...x, html }), `rt-${b.id}`);
  return (
    <div className="vt-ins-stack">
      {amplo ? (
        <p className="vt-ins-empty">Editando no editor amplo…</p>
      ) : (
        <div className="vt-rte-wrap">
          <RichTextEditor key={`${b.id}-${rev}-${volta}`} value={b.html} onChange={onChange} sanitize={sanitizarHtml} label="Conteúdo do Rich Text" />
        </div>
      )}
      <button type="button" className="adm-btn is-ghost is-sm vt-btn-add" onClick={() => setAmplo(true)}>
        <Maximize2 size={16} aria-hidden="true" />
        Abrir editor amplo
      </button>
      {amplo && (
        <Modal
          title="Rich Text"
          subtitle="As mudanças aparecem na vitrine enquanto você digita."
          size="lg"
          onClose={() => {
            setAmplo(false);
            setVolta((n) => n + 1);
          }}
          footer={(
            <button
              type="button"
              className="adm-btn is-primary"
              onClick={() => {
                setAmplo(false);
                setVolta((n) => n + 1);
              }}
            >
              Concluir
            </button>
          )}
        >
          <RichTextEditor key={`${b.id}-amplo-${rev}`} value={b.html} onChange={onChange} sanitize={sanitizarHtml} label="Conteúdo do Rich Text" autoFocus />
        </Modal>
      )}
    </div>
  );
}

// ── Bloco: Pesquisa ──────────────────────────────────────────────────
function PropsPesquisa({ b, atualizar }: { b: BlocoPesquisa; atualizar: (fn: (x: BlocoPesquisa) => BlocoPesquisa, chave?: string) => void }) {
  const set = (campo: keyof BlocoPesquisa) => (v: string) => atualizar((x) => ({ ...x, [campo]: v }), `${campo}-${b.id}`);
  const destaqueFora = b.destaque.trim() && !b.titulo.toLowerCase().includes(b.destaque.trim().toLowerCase());
  return (
    <div className="vt-ins-stack">
      <CampoTexto label="Título" value={b.titulo} onChange={set('titulo')} placeholder="Encontre seu conteúdo" maxLength={80} />
      <CampoTexto
        label="Destaque"
        value={b.destaque}
        onChange={set('destaque')}
        placeholder="Palavra do título"
        hint="Trecho do título sublinhado em laranja."
        aviso={destaqueFora ? 'Esse trecho não está no título, então nada fica sublinhado.' : undefined}
        maxLength={40}
      />
      <CampoTexto label="Texto de apoio" value={b.texto} onChange={set('texto')} placeholder="Opcional" multilinha maxLength={160} />
      <CampoTexto label="Texto do campo (placeholder)" value={b.placeholder} onChange={set('placeholder')} maxLength={60} />
      <CampoTexto label="Rótulo do botão" value={b.botao} onChange={set('botao')} placeholder="Buscar" maxLength={20} />
    </div>
  );
}

// ── Bloco: Diagnósticos ──────────────────────────────────────────────
function PropsDiagnosticos({ b, atualizar }: { b: BlocoDiagnosticos; atualizar: (fn: (x: BlocoDiagnosticos) => BlocoDiagnosticos, chave?: string) => void }) {
  const opcoes = diagnosticosDoTipo(b.tipo);
  return (
    <div className="vt-ins-stack">
      <CampoTexto label="Título" value={b.titulo} onChange={(titulo) => atualizar((x) => ({ ...x, titulo }), `t-${b.id}`)} maxLength={90} />
      <Switch label="Exibir título na vitrine" checked={b.mostrarTitulo} onChange={(mostrarTitulo) => atualizar((x) => ({ ...x, mostrarTitulo }))} />
      <Secao titulo="Diagnósticos">
        <div className="vt-diag-opts" role="group" aria-label="Diagnósticos exibidos">
          {opcoes.map((d) => {
            const on = b.selecionados.includes(d.id);
            return (
              <label key={d.id} className={`vt-diag-opt${on ? ' is-on' : ''}`}>
                <input
                  type="checkbox"
                  className="adm-check"
                  checked={on}
                  onChange={() =>
                    atualizar((x) => ({
                      ...x,
                      selecionados: on ? x.selecionados.filter((s) => s !== d.id) : opcoes.filter((o) => o.id === d.id || x.selecionados.includes(o.id)).map((o) => o.id),
                    }))
                  }
                />
                <span>
                  <strong>{d.titulo}</strong>
                  <small>
                    {d.questoes} questões, {d.minutos} min
                  </small>
                </span>
              </label>
            );
          })}
        </div>
        {!b.selecionados.length && (
          <p className="vt-warn is-block">
            <TriangleAlert size={14} aria-hidden="true" />
            Nenhum diagnóstico escolhido: o bloco não aparece para o aluno.
          </p>
        )}
      </Secao>
    </div>
  );
}

function PainelBloco({ bloco, vitrine, atualizarBloco, abrirFluxo, rev }: { bloco: Bloco; vitrine: Vitrine; atualizarBloco: InspectorProps['atualizarBloco']; abrirFluxo: InspectorProps['abrirFluxo']; rev: number }) {
  const at = <B extends Bloco>(fn: (x: B) => B, chave?: string) => atualizarBloco(bloco.id, (x) => fn(x as B), chave);
  switch (bloco.tipo) {
    case 'carrossel':
      return <PropsCarrossel b={bloco} padrao={vitrine.estiloPadrao} atualizar={at} abrirFluxo={abrirFluxo} />;
    case 'banner':
      return <PropsBanner b={bloco} atualizar={at} />;
    case 'richtext':
      return <PropsRichText b={bloco} atualizar={at} rev={rev} />;
    case 'pesquisa':
      return <PropsPesquisa b={bloco} atualizar={at} />;
    default:
      return isDiagnostico(bloco) ? <PropsDiagnosticos b={bloco} atualizar={at} /> : null;
  }
}

// ── Inspector ────────────────────────────────────────────────────────
export function VitrineInspector(p: InspectorProps) {
  const tabsRef = useRef([]) as { current: (HTMLButtonElement | null)[] };
  const abas: { id: AbaInspector; rotulo: string }[] = [
    ...(p.bloco ? [{ id: 'bloco' as const, rotulo: BLOCO_META[p.bloco.tipo].curto }] : []),
    { id: 'vitrine', rotulo: 'Vitrine' },
    { id: 'estilos', rotulo: 'Estilos' },
  ];
  const aba = abas.some((a) => a.id === p.aba) ? p.aba : abas[0].id;
  const idx = abas.findIndex((a) => a.id === aba);
  const meta = p.bloco ? BLOCO_META[p.bloco.tipo] : null;
  const IconeBloco = meta?.Icone;

  return (
    <aside className={`vt-insp${p.gaveta ? ' is-drawer' : ''}`} aria-label="Propriedades">
      {p.gaveta && <span className="vt-insp-grab" aria-hidden="true" />}
      <div className="vt-insp-head">
        <div className="vt-insp-tabs" role="tablist" aria-label="Painéis de propriedades">
          {abas.map((a, i) => (
            <button
              key={a.id}
              ref={(el: HTMLButtonElement | null) => {
                tabsRef.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`vt-tab-${a.id}`}
              aria-selected={a.id === aba}
              aria-controls="vt-insp-panel"
              tabIndex={a.id === aba ? 0 : -1}
              className={`vt-insp-tab${a.id === aba ? ' is-on' : ''}`}
              onClick={() => p.onAba(a.id)}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                const n = (idx + (e.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
                p.onAba(abas[n].id);
                tabsRef.current[n]?.focus();
              }}
            >
              {a.rotulo}
            </button>
          ))}
        </div>
        <button type="button" className="vt-ico-btn" onClick={p.onFechar} aria-label={p.gaveta ? 'Fechar propriedades' : 'Recolher painel de propriedades'} title={p.gaveta ? 'Fechar' : 'Recolher painel'}>
          {p.gaveta ? <X size={18} aria-hidden="true" /> : <PanelRightClose size={18} aria-hidden="true" />}
        </button>
      </div>

      <div className="vt-insp-body" id="vt-insp-panel" role="tabpanel" aria-labelledby={`vt-tab-${aba}`}>
        {aba === 'bloco' && p.bloco && meta && IconeBloco && (
          <>
            <div className="vt-insp-bloco">
              <span className="vt-insp-bloco-ico" aria-hidden="true">
                <IconeBloco size={18} />
              </span>
              <span className="vt-insp-bloco-txt">
                <strong>{meta.rotulo}</strong>
                <small>Bloco {p.indiceBloco + 1} de {p.vitrine.blocos.length}</small>
              </span>
              <button type="button" className="vt-link-btn" onClick={p.deselecionar}>
                <ChevronLeft size={14} aria-hidden="true" />
                Vitrine
              </button>
            </div>
            <PainelBloco bloco={p.bloco} vitrine={p.vitrine} atualizarBloco={p.atualizarBloco} abrirFluxo={p.abrirFluxo} rev={p.rev} />
            <div className="vt-insp-foot">
              <button type="button" className="adm-btn is-ghost is-sm" onClick={() => p.duplicar(p.bloco!.id)}>
                <Copy size={15} aria-hidden="true" />
                Duplicar bloco
              </button>
              <button type="button" className="adm-btn is-ghost is-sm is-danger-text" onClick={() => p.excluir(p.bloco!.id)}>
                <Trash2 size={15} aria-hidden="true" />
                Excluir bloco
              </button>
            </div>
          </>
        )}
        {aba === 'vitrine' && <PainelVitrine vitrine={p.vitrine} aplicar={p.aplicar} sub={p.subVitrine} onSub={p.onSubVitrine} onAba={p.onAba} />}
        {aba === 'estilos' && <PainelEstilos vitrine={p.vitrine} aplicar={p.aplicar} />}
      </div>
    </aside>
  );
}
