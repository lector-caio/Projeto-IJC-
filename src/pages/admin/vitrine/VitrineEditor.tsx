import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Ellipsis,
  Eye,
  ListTree,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Undo2,
  X,
} from 'lucide-react';
import { Modal, useAdminToast } from '../adminUi';
import { BrFlag } from '../lojaUi';
import { FluxoConteudo } from './fluxo/FluxoConteudo';
import { mesmoConteudo, novoId, type InicioFluxo, type ItemCarrossel } from './contrato';
import { useHistorico } from './historico';
import { VitrineRender, arrastoValido, type Arrasto, type EdicaoCanvas } from './VitrineCanvas';
import {
  BLOCO_META,
  TIPOS_BLOCO,
  contagemBloco,
  duplicarBloco,
  moverNaLista,
  novoBloco,
  tituloBloco,
  vitrineStore,
  type Bloco,
  type TipoBloco,
  type Vitrine,
} from './vitrineStore';
import { MOD, MenuItem, Popover, Segmentado, isCampoDeTexto, useMedia, usePopover } from './vitrineUi';
import './vitrine.css';

/**
 * Editor visual de vitrines (estilo Gamma/PowerPoint): barra superior com nome, status, desfazer/refazer,
 * Desktop/Celular, Estilos, Configurações, Pré-visualizar e Salvar; estrutura (miniaturas) à esquerda;
 * a vitrine renderizada no centro; barra de inserção de blocos e inspetor à direita.
 * Integra o painel de criação em camadas (fluxo/FluxoConteudo, frente B) nos carrosséis.
 */

type Dispositivo = 'desktop' | 'celular';

interface EstadoFluxo {
  blocoId: string;
  inicio: InicioFluxo;
  chave: number;
}

export interface VitrineEditorProps {
  inicial: Vitrine;
  /** Ainda não gravada (rota #vitrines/nova). */
  novo: boolean;
}

/** Preferência do painel Estrutura (por navegador). Sem preferência: aberto a partir de 1280px. */
const ESTRUTURA_KEY = 'lector_vitrine_estrutura';
const lerEstrutura = (): boolean => {
  try {
    const v = window.localStorage.getItem(ESTRUTURA_KEY);
    if (v === '1' || v === '0') return v === '1';
  } catch {
    /* sem armazenamento */
  }
  return window.innerWidth >= 1280;
};
const gravarEstrutura = (aberta: boolean) => {
  try {
    window.localStorage.setItem(ESTRUTURA_KEY, aberta ? '1' : '0');
  } catch {
    /* preferência só desta visita */
  }
};

const OPCOES_DISPOSITIVO = [
  { valor: 'desktop' as const, rotulo: 'Desktop', Icone: Monitor },
  { valor: 'celular' as const, rotulo: 'Celular', Icone: Smartphone },
];

// ── Estrutura (painel esquerdo) ──────────────────────────────────────
function MenuNovoBloco({ onEscolher, classe, rotulo, children, lado = 'below' }: { onEscolher: (t: TipoBloco) => void; classe: string; rotulo: string; children: React.ReactNode; lado?: 'below' | 'below-end' | 'left' }) {
  const pop = usePopover();
  return (
    <>
      <button ref={pop.ancora} type="button" className={classe} aria-label={rotulo} aria-haspopup="menu" aria-expanded={pop.aberto} onClick={pop.alternar}>
        {children}
      </button>
      <Popover ancora={pop.ancora} aberto={pop.aberto} onFechar={pop.fechar} label={rotulo} lado={lado} className="is-wide">
        <p className="vt-pop-head">Inserir bloco</p>
        {TIPOS_BLOCO.map((t) => (
          <MenuItem
            key={t}
            Icone={BLOCO_META[t].Icone}
            rotulo={BLOCO_META[t].rotulo}
            descricao={BLOCO_META[t].descricao}
            onClick={() => {
              pop.fechar(false);
              onEscolher(t);
            }}
          />
        ))}
      </Popover>
    </>
  );
}

function Estrutura({
  vitrine,
  selId,
  aberta,
  gaveta,
  onAlternar,
  onEscolher,
  onMover,
  onMoverPara,
  onInserir,
  arrasto,
  setArrasto,
}: {
  vitrine: Vitrine;
  selId: string | null;
  aberta: boolean;
  gaveta: boolean;
  onAlternar: () => void;
  onEscolher: (id: string) => void;
  onMover: (id: string, dir: -1 | 1) => void;
  onMoverPara: (de: number, para: number) => void;
  onInserir: (t: TipoBloco) => void;
  arrasto: Arrasto | null;
  setArrasto: (a: Arrasto | null) => void;
}) {
  const blocos = vitrine.blocos;
  const valido = arrastoValido(arrasto, blocos);
  const largo = aberta || gaveta;
  return (
    <nav className={`vt-struct${largo ? ' is-open' : ' is-slim'}${gaveta ? ' is-drawer' : ''}`} aria-label="Estrutura da vitrine">
      <div className="vt-struct-head">
        {largo && (
          <h2 className="vt-struct-t">
            Estrutura <span>{blocos.length}</span>
          </h2>
        )}
        <button
          type="button"
          className="vt-ico-btn"
          onClick={onAlternar}
          aria-expanded={largo}
          aria-label={gaveta ? 'Fechar estrutura' : aberta ? 'Recolher estrutura' : 'Expandir estrutura'}
          title={gaveta ? 'Fechar' : aberta ? 'Recolher estrutura' : 'Expandir estrutura'}
        >
          {gaveta ? <X size={18} aria-hidden="true" /> : aberta ? <PanelLeftClose size={18} aria-hidden="true" /> : <PanelLeftOpen size={18} aria-hidden="true" />}
        </button>
      </div>
      {blocos.length === 0 ? (
        largo && <p className="vt-struct-empty">Os blocos que você inserir aparecem aqui, na ordem da vitrine.</p>
      ) : (
        <ol className="vt-struct-list">
          {blocos.map((b, i) => {
            const meta = BLOCO_META[b.tipo];
            const Icone = meta.Icone;
            const sel = b.id === selId;
            const cont = contagemBloco(b);
            return (
              <li
                key={b.id}
                className={`vt-struct-li${arrasto?.id === b.id ? ' is-dragging' : ''}${valido && arrasto?.para === i ? ' is-drop-before' : ''}${valido && arrasto?.para === blocos.length && i === blocos.length - 1 ? ' is-drop-after' : ''}`}
                draggable
                onDragStart={(e: React.DragEvent) => {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', b.id);
                  setArrasto({ id: b.id, para: i });
                }}
                onDragOver={(e: React.DragEvent) => {
                  if (!arrasto) return;
                  e.preventDefault();
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  const para = e.clientY < r.top + r.height / 2 ? i : i + 1;
                  if (para !== arrasto.para) setArrasto({ ...arrasto, para });
                }}
                onDrop={(e: React.DragEvent) => {
                  e.preventDefault();
                  if (arrasto && valido) onMoverPara(blocos.findIndex((x) => x.id === arrasto.id), arrasto.para);
                  setArrasto(null);
                }}
                onDragEnd={() => setArrasto(null)}
              >
                <div
                  role="button"
                  tabIndex={0}
                  className={`vt-struct-it${sel ? ' is-sel' : ''}`}
                  aria-current={sel ? 'true' : undefined}
                  aria-label={`${i + 1}. ${meta.rotulo}: ${tituloBloco(b)}${cont ? `, ${cont}` : ''}`}
                  title={largo ? undefined : `${i + 1}. ${meta.curto}: ${tituloBloco(b)}`}
                  onClick={() => onEscolher(b.id)}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                      e.preventDefault();
                      e.stopPropagation();
                      onMover(b.id, e.key === 'ArrowUp' ? -1 : 1);
                    } else if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onEscolher(b.id);
                    }
                  }}
                >
                  <span className="vt-struct-n" aria-hidden="true">{i + 1}</span>
                  <span className="vt-struct-thumb" aria-hidden="true" style={{ background: vitrine.cores.fundo, color: vitrine.cores.fonteTitulos, borderColor: vitrine.cores.bordaCartao }}>
                    <Icone size={largo ? 16 : 15} />
                  </span>
                  {largo && (
                    <span className="vt-struct-txt">
                      <strong>{tituloBloco(b)}</strong>
                      <small>
                        <span>{meta.curto}</span>
                        {cont && <span className="vt-struct-cont">{cont}</span>}
                      </small>
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <div className="vt-struct-foot">
        <MenuNovoBloco classe={`vt-struct-add${largo ? '' : ' is-slim'}`} rotulo="Adicionar bloco" onEscolher={onInserir}>
          <Plus size={16} aria-hidden="true" />
          {largo && <span>Adicionar bloco</span>}
        </MenuNovoBloco>
        {largo && blocos.length > 1 && <p className="vt-struct-tip">Arraste para reordenar ou use Alt + ↑/↓.</p>}
      </div>
    </nav>
  );
}

// ── Barra vertical de inserção ───────────────────────────────────────
function BarraInsercao({ onInserir }: { onInserir: (t: TipoBloco) => void }) {
  const refs = useRef([]) as { current: (HTMLButtonElement | null)[] };
  const [foco, setFoco] = useState(0) as [number, (n: number) => void];
  return (
    <div className="vt-rail" role="toolbar" aria-label="Inserir bloco" aria-orientation="vertical">
      {TIPOS_BLOCO.map((t, i) => {
        const Icone = BLOCO_META[t].Icone;
        return (
          <button
            key={t}
            ref={(el: HTMLButtonElement | null) => {
              refs.current[i] = el;
            }}
            type="button"
            className="vt-rail-btn"
            data-tip={BLOCO_META[t].rotulo}
            aria-label={`Inserir ${BLOCO_META[t].rotulo}`}
            tabIndex={i === foco ? 0 : -1}
            onFocus={() => setFoco(i)}
            onClick={() => onInserir(t)}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
              e.preventDefault();
              const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + TIPOS_BLOCO.length) % TIPOS_BLOCO.length;
              refs.current[n]?.focus();
            }}
          >
            <Icone size={18} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

// ── Editor ───────────────────────────────────────────────────────────
export function VitrineEditor({ inicial, novo: novoInicial }: VitrineEditorProps) {
  const toast = useAdminToast();
  const h = useHistorico<Vitrine>(inicial);
  const v = h.presente;
  const { aplicar, desfazer, refazer } = h;
  const inicialRef = useRef(inicial);
  const [salvo, setSalvo] = useState(novoInicial ? null : inicial) as [Vitrine | null, (v: Vitrine | null) => void];
  const [novo, setNovo] = useState(novoInicial) as [boolean, (v: boolean) => void];
  const sujo = salvo ? v !== salvo : v !== inicialRef.current;
  const precisaConfirmar = novo ? v !== inicialRef.current : sujo;

  const celular = useMedia('(max-width: 767px)');
  const reduz = useMedia('(prefers-reduced-motion: reduce)');
  const [selId, setSelId] = useState(null) as [string | null, (v: string | null) => void];
  const [dispositivo, setDispositivo] = useState('desktop') as [Dispositivo, (v: Dispositivo) => void];
  const [estruturaAberta, setEstruturaAberta] = useState(() => window.innerWidth >= 768 && lerEstrutura()) as [boolean, (v: boolean | ((b: boolean) => boolean)) => void];
  const [preview, setPreview] = useState(false) as [boolean, (v: boolean) => void];
  const [dispPreview, setDispPreview] = useState('desktop') as [Dispositivo, (v: Dispositivo) => void];
  const [fluxo, setFluxo] = useState(null) as [EstadoFluxo | null, (v: EstadoFluxo | null | ((f: EstadoFluxo | null) => EstadoFluxo | null)) => void];
  const [sair, setSair] = useState(null) as [{ destino: string } | null, (v: { destino: string } | null) => void];
  const [nomeErro, setNomeErro] = useState('') as [string, (v: string) => void];
  const [arrasto, setArrasto] = useState(null) as [Arrasto | null, (v: Arrasto | null) => void];
  const [excluido, setExcluido] = useState(null) as [{ bloco: Bloco; indice: number; chave: number } | null, (v: { bloco: Bloco; indice: number; chave: number } | null) => void];
  const [rolarPara, setRolarPara] = useState(null) as [{ id: string; focar: boolean } | null, (v: { id: string; focar: boolean } | null) => void];
  const nomeRef = useRef(null) as { current: HTMLInputElement | null };
  const stageRef = useRef(null) as { current: HTMLDivElement | null };
  const previewSairRef = useRef(null) as { current: HTMLButtonElement | null };
  const previewBtnRef = useRef(null) as { current: HTMLButtonElement | null };
  const maisPop = usePopover();

  const sel = v.blocos.find((b) => b.id === selId) ?? null;
  const indiceSel = sel ? v.blocos.indexOf(sel) : -1;

  // Celular: a estrutura sai da frente.
  useEffect(() => {
    if (celular) setEstruturaAberta(false);
  }, [celular]);

  // Seleção que deixou de existir (desfazer, exclusão) é limpa.
  useEffect(() => {
    if (selId && !sel) setSelId(null);
  }, [selId, sel]);

  // Rolar/focar um bloco depois de inserir, duplicar, mover ou restaurar.
  useEffect(() => {
    if (!rolarPara) return;
    const el = stageRef.current?.querySelector<HTMLElement>(`[data-bloco="${rolarPara.id}"]`);
    if (el) {
      el.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'nearest' });
      if (rolarPara.focar) el.focus({ preventScroll: true });
    }
    setRolarPara(null);
  }, [rolarPara, reduz]);

  // Aviso de exclusão some sozinho.
  useEffect(() => {
    if (!excluido) return;
    const t = window.setTimeout(() => setExcluido(null), 7000);
    return () => window.clearTimeout(t);
  }, [excluido]);

  // ── Operações nos blocos ──
  const atualizarBloco = useCallback(
    (id: string, fn: (b: Bloco) => Bloco, chave?: string) => aplicar((x) => ({ ...x, blocos: x.blocos.map((b) => (b.id === id ? fn(b) : b)) }), chave),
    [aplicar],
  );

  const selecionar = (id: string | null) => {
    setSelId(id);
  };

  const inserir = (tipo: TipoBloco, indice: number) => {
    const nb = novoBloco(tipo);
    aplicar((x) => {
      const bl = x.blocos.slice();
      bl.splice(Math.max(0, Math.min(indice, bl.length)), 0, nb);
      return { ...x, blocos: bl };
    });
    setSelId(nb.id);
    setRolarPara({ id: nb.id, focar: true });
  };

  const inserirAposSelecao = (tipo: TipoBloco) => inserir(tipo, indiceSel >= 0 ? indiceSel + 1 : v.blocos.length);

  const duplicar = (id: string) => {
    const i = v.blocos.findIndex((b) => b.id === id);
    if (i < 0) return;
    const copia = duplicarBloco(v.blocos[i]);
    aplicar((x) => {
      const bl = x.blocos.slice();
      bl.splice(i + 1, 0, copia);
      return { ...x, blocos: bl };
    });
    setSelId(copia.id);
    setRolarPara({ id: copia.id, focar: true });
    toast.push('Bloco duplicado');
  };

  const mover = (id: string, dir: -1 | 1) => {
    const i = v.blocos.findIndex((b) => b.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= v.blocos.length) return;
    aplicar((x) => ({ ...x, blocos: moverNaLista(x.blocos, i, dir < 0 ? i - 1 : i + 2) }));
    setRolarPara({ id, focar: false });
  };

  const moverPara = (de: number, para: number) => {
    const id = v.blocos[de]?.id;
    aplicar((x) => ({ ...x, blocos: moverNaLista(x.blocos, de, para) }));
    if (id) setRolarPara({ id, focar: false });
  };

  const excluir = (id: string) => {
    const i = v.blocos.findIndex((b) => b.id === id);
    if (i < 0) return;
    const bloco = v.blocos[i];
    const vizinho = v.blocos[i + 1] ?? v.blocos[i - 1];
    aplicar((x) => ({ ...x, blocos: x.blocos.filter((b) => b.id !== id) }));
    setSelId(null);
    setExcluido({ bloco, indice: i, chave: Date.now() });
    if (vizinho) setRolarPara({ id: vizinho.id, focar: true });
    else stageRef.current?.focus({ preventScroll: true });
  };

  const restaurarExcluido = () => {
    const d = excluido;
    setExcluido(null);
    if (!d || v.blocos.some((b) => b.id === d.bloco.id)) return;
    aplicar((x) => {
      const bl = x.blocos.slice();
      bl.splice(Math.min(d.indice, bl.length), 0, d.bloco);
      return { ...x, blocos: bl };
    });
    setSelId(d.bloco.id);
    setRolarPara({ id: d.bloco.id, focar: true });
  };

  const editar = (id: string) => {
    setSelId(id);
  };

  /** Foco num elemento depois do próximo render (gavetas do celular abertas pelo menu ⋯). */
  const focarDepois = (seletor: string) => window.setTimeout(() => document.querySelector<HTMLElement>(seletor)?.focus(), 60);

  // ── Painel de criação (frente B) ──
  const abrirFluxo = (blocoId: string, inicio: InicioFluxo) => {
    setSelId(blocoId);
    setFluxo({ blocoId, inicio, chave: Date.now() });
  };
  const blocoFluxo = fluxo ? v.blocos.find((b) => b.id === fluxo.blocoId) : undefined;
  const carrosselFluxo = blocoFluxo?.tipo === 'carrossel' ? blocoFluxo : null;

  const adicionarItens = (blocoId: string, chave: number, itens: ItemCarrossel[]) => {
    const atual = v.blocos.find((b) => b.id === blocoId);
    if (atual?.tipo === 'carrossel') {
      const usados = new Set(atual.itens.map((it) => it.uid));
      const novos: ItemCarrossel[] = [];
      itens.forEach((it) => {
        if (atual.itens.some((e) => mesmoConteudo(e, it)) || novos.some((e) => mesmoConteudo(e, it))) return;
        const uid = it.uid && !usados.has(it.uid) ? it.uid : novoId('it');
        usados.add(uid);
        novos.push({ ...it, uid });
      });
      const repetidos = itens.length - novos.length;
      if (novos.length) {
        atualizarBloco(blocoId, (b) => (b.tipo === 'carrossel' ? { ...b, itens: [...b.itens, ...novos] } : b));
        const msg = novos.length === 1 ? '1 conteúdo adicionado ao carrossel' : `${novos.length} conteúdos adicionados ao carrossel`;
        toast.push(repetidos ? `${msg} (${repetidos} já ${repetidos === 1 ? 'estava' : 'estavam'} nele).` : msg);
        setRolarPara({ id: blocoId, focar: false });
      } else if (repetidos) {
        toast.push(repetidos === 1 ? 'Esse conteúdo já está no carrossel.' : 'Esses conteúdos já estão no carrossel.', 'info');
      }
    }
    // O painel fecha sozinho; desmonta depois da animação de saída. Se o foco ficou perdido
    // (o botão que abriu o painel sumiu junto com o carrossel vazio), ele vai para o bloco.
    window.setTimeout(() => {
      setFluxo((f) => (f && f.chave === chave ? null : f));
      const ativo = document.activeElement;
      if (!ativo || ativo === document.body) stageRef.current?.querySelector<HTMLElement>(`[data-bloco="${blocoId}"]`)?.focus({ preventScroll: true });
    }, 320);
  };

  // ── Salvar ──
  const salvar = (): boolean => {
    if (!v.nome.trim()) {
      setNomeErro('Dê um nome à vitrine para salvar.');
      nomeRef.current?.focus();
      toast.push('Dê um nome à vitrine para salvar.', 'error');
      return false;
    }
    const r = vitrineStore.salvar(v);
    h.redefinir(r.vitrine);
    setSalvo(r.vitrine);
    setNomeErro('');
    if (novo) {
      setNovo(false);
      inicialRef.current = r.vitrine;
      window.history.replaceState(window.history.state, '', `#vitrines/${r.vitrine.id}`);
    }
    toast.push(
      r.persistido ? 'Vitrine salva' : 'Vitrine salva só nesta sessão: o navegador não permitiu gravar (espaço cheio ou modo privado).',
      r.persistido ? 'success' : 'error',
    );
    return true;
  };

  // ── Sair com alterações não salvas ──
  const guarda = useRef(precisaConfirmar);
  guarda.current = precisaConfirmar;
  const liberado = useRef(false);

  useEffect(() => {
    // Captura: roda antes do listener do AdminShell e pode impedir a troca de seção.
    const onHash = (e: HashChangeEvent) => {
      if (!guarda.current || liberado.current) return;
      e.stopImmediatePropagation();
      let destino = '#vitrines';
      try {
        destino = new URL(e.newURL).hash || '#';
      } catch {
        /* mantém o padrão */
      }
      window.history.replaceState(window.history.state, '', e.oldURL);
      setSair({ destino });
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      if (!guarda.current || liberado.current) return;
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

  const irPara = (destino: string) => {
    if (guarda.current) setSair({ destino });
    else window.location.hash = destino.replace(/^#/, '');
  };

  const confirmarSaida = (salvarAntes: boolean) => {
    const d = sair?.destino ?? '#vitrines';
    if (salvarAntes && !salvar()) {
      setSair(null);
      return;
    }
    liberado.current = true;
    setSair(null);
    window.location.hash = d.replace(/^#/, '');
  };

  // ── Pré-visualização ──
  const abrirPreview = () => {
    setDispPreview(dispositivo);
    setPreview(true);
  };
  const fecharPreview = () => {
    setPreview(false);
    window.setTimeout(() => previewBtnRef.current?.focus(), 0);
  };
  useEffect(() => {
    if (preview) previewSairRef.current?.focus();
  }, [preview]);

  // ── Atalhos de teclado ──
  const teclas = useRef((_e: KeyboardEvent) => { }) as { current: (e: KeyboardEvent) => void };
  teclas.current = (e: KeyboardEvent) => {
    if (fluxo || sair || document.querySelector('.adm-modal')) return;
    if (preview) {
      if (e.key === 'Escape') {
        e.preventDefault();
        fecharPreview();
      } else if (e.key === 'Tab') {
        // Foco preso na pré-visualização.
        const raiz = document.querySelector<HTMLElement>('.vt-preview');
        if (!raiz) return;
        const f = Array.from(raiz.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([tabindex="-1"]), [tabindex="0"]')).filter((el) => el.offsetParent !== null) as HTMLElement[];
        if (!f.length) return;
        const ativo = document.activeElement as HTMLElement | null;
        if (!ativo || !raiz.contains(ativo)) {
          e.preventDefault();
          f[0].focus();
        } else if (e.shiftKey && ativo === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && ativo === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
      return;
    }
    if (e.key === 'Escape' && celular && estruturaAberta && !(e.target as HTMLElement).closest?.('[data-modal-esc="local"]')) {
      e.preventDefault();
      setEstruturaAberta(false);
      return;
    }
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (mod && k === 's') {
      e.preventDefault();
      salvar();
      return;
    }
    const digitando = isCampoDeTexto(e.target);
    if (mod && !digitando && (k === 'z' || k === 'y')) {
      e.preventDefault();
      if (k === 'y' || e.shiftKey) refazer();
      else desfazer();
      return;
    }
    if (digitando) return;
    const alvo = e.target as HTMLElement;
    const noEditor = alvo === document.body || !!alvo.closest?.('.vt-stage, .vt-struct');
    if (e.key === 'Escape' && selId) {
      if (alvo.closest?.('.vt-insp')) return;
      e.preventDefault();
      selecionar(null);
      return;
    }
    if (!selId || !noEditor) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      excluir(selId);
    } else if (mod && k === 'd') {
      e.preventDefault();
      duplicar(selId);
    } else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      mover(selId, e.key === 'ArrowUp' ? -1 : 1);
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => teclas.current(e);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const edicao: EdicaoCanvas = {
    selecionadoId: selId,
    selecionar,
    atualizarBloco,
    inserir,
    duplicar,
    mover,
    moverPara,
    excluir,
    editar,
    abrirFluxo,
    arrasto,
    setArrasto,
  };

  const status = novo ? { cls: 'is-draft', txt: 'Rascunho' } : sujo ? { cls: 'is-dirty', txt: 'Alterações não salvas' } : { cls: 'is-saved', txt: 'Salvo' };
  const nomeExibido = v.nome.trim() || 'Vitrine sem título';
  const estruturaGaveta = celular && estruturaAberta;
  const inspGaveta = celular;

  return (
    <div className={`vt-ed${celular ? ' is-phone' : ''}`}>
      <div className="vt-ed-shell" inert={preview || undefined}>
        {/* Barra superior */}
        <header className="vt-top">
          <button type="button" className="vt-top-back" onClick={() => irPara('#vitrines')} aria-label="Voltar para Vitrines">
            <ArrowLeft size={18} aria-hidden="true" />
            <span className="vt-top-lbl">Vitrines</span>
          </button>
          <span className="vt-top-sep" aria-hidden="true" />
          <div className={`vt-top-nome${nomeErro ? ' is-invalid' : ''}`}>
            <span className="vt-nome-size" data-value={v.nome || 'Vitrine sem título'}>
              <input
                ref={nomeRef}
                className="vt-nome"
                value={v.nome}
                placeholder="Vitrine sem título"
                aria-label="Nome da vitrine (obrigatório)"
                aria-invalid={nomeErro ? true : undefined}
                aria-describedby={nomeErro ? 'vt-nome-err' : undefined}
                maxLength={80}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const nome = e.target.value;
                  aplicar((x) => ({ ...x, nome }), 'nome');
                  if (nomeErro && nome.trim()) setNomeErro('');
                }}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
                }}
              />
            </span>
            <BrFlag />
            {nomeErro && (
              <span id="vt-nome-err" className="vt-nome-err" role="alert">
                {nomeErro}
              </span>
            )}
          </div>
          <span className={`vt-status ${status.cls}`} role="status" aria-label={`Status: ${status.txt}`}>
            {status.cls === 'is-saved' ? <Check size={13} aria-hidden="true" /> : <i aria-hidden="true" />}
            <span className="vt-status-txt">{status.txt}</span>
          </span>

          <div className="vt-top-acts">
            {!celular && (
              <>
                <div className="vt-top-grp">
                  <button type="button" className="vt-top-ico" onClick={desfazer} disabled={!h.podeDesfazer} aria-label={`Desfazer (${MOD}+Z)`} data-tip={`Desfazer  ${MOD}+Z`}>
                    <Undo2 size={18} aria-hidden="true" />
                  </button>
                  <button type="button" className="vt-top-ico" onClick={refazer} disabled={!h.podeRefazer} aria-label={`Refazer (${MOD}+Shift+Z)`} data-tip={`Refazer  ${MOD}+Shift+Z`}>
                    <Redo2 size={18} aria-hidden="true" />
                  </button>
                </div>
                <Segmentado label="Prévia do dispositivo" valor={dispositivo} onChange={setDispositivo} opcoes={OPCOES_DISPOSITIVO} soIcone compacto />
                <button ref={previewBtnRef} type="button" className="vt-top-btn" onClick={abrirPreview}>
                  <Eye size={17} aria-hidden="true" />
                  <span className="vt-top-lbl">Pré-visualizar</span>
                </button>
              </>
            )}
            {celular && (
              <>
                <button ref={maisPop.ancora} type="button" className="vt-top-ico" aria-label="Mais ações" aria-haspopup="menu" aria-expanded={maisPop.aberto} onClick={maisPop.alternar}>
                  <Ellipsis size={20} aria-hidden="true" />
                </button>
                <Popover ancora={maisPop.ancora} aberto={maisPop.aberto} onFechar={maisPop.fechar} label="Mais ações" lado="below-end" className="is-wide">
                  <MenuItem Icone={Undo2} rotulo="Desfazer" disabled={!h.podeDesfazer} onClick={() => desfazer()} />
                  <MenuItem Icone={Redo2} rotulo="Refazer" disabled={!h.podeRefazer} onClick={() => refazer()} />
                  <MenuItem
                    Icone={ListTree}
                    rotulo="Estrutura"
                    onClick={() => {
                      maisPop.fechar(false);
                      setEstruturaAberta(true);
                      focarDepois('.vt-struct.is-drawer .vt-struct-head .vt-ico-btn');
                    }}
                  />
                  <MenuItem Icone={Eye} rotulo="Pré-visualizar" onClick={() => { maisPop.fechar(false); abrirPreview(); }} />
                  <p className="vt-pop-head is-sep">Prévia</p>
                  <MenuItem Icone={Monitor} rotulo="Desktop" marcado={dispositivo === 'desktop'} onClick={() => setDispositivo('desktop')} />
                  <MenuItem Icone={Smartphone} rotulo="Celular" marcado={dispositivo === 'celular'} onClick={() => setDispositivo('celular')} />
                </Popover>
              </>
            )}
            <button type="button" className="vt-save" onClick={() => salvar()} aria-keyshortcuts={MOD === '⌘' ? 'Meta+S' : 'Control+S'}>
              <Save size={17} aria-hidden="true" />
              <span>Salvar</span>
            </button>
          </div>
        </header>

        <div className="vt-ed-main">
          {(!celular || estruturaAberta) && (
            <Estrutura
              vitrine={v}
              selId={selId}
              aberta={estruturaAberta}
              gaveta={estruturaGaveta}
              onAlternar={() =>
                setEstruturaAberta((a) => {
                  if (!celular) gravarEstrutura(!a);
                  return !a;
                })
              }
              onEscolher={(id) => {
                selecionar(id);
                setRolarPara({ id, focar: celular });
                if (celular) setEstruturaAberta(false);
              }}
              onMover={mover}
              onMoverPara={moverPara}
              onInserir={(t) => {
                inserirAposSelecao(t);
                if (celular) setEstruturaAberta(false);
              }}
              arrasto={arrasto}
              setArrasto={setArrasto}
            />
          )}
          {estruturaGaveta && <button type="button" className="vt-scrim" aria-label="Fechar estrutura" tabIndex={-1} onClick={() => setEstruturaAberta(false)} />}

          <div className="vt-stage-wrap">
            <div
              className="vt-stage"
              ref={stageRef}
              tabIndex={-1}
              aria-label="Vitrine em edição"
              onClick={(e: React.MouseEvent) => {
                const t = e.target as HTMLElement;
                if (t === e.currentTarget || t.classList.contains('vt-frame-wrap') || t.classList.contains('vt-vv') || t.classList.contains('vt-ins')) selecionar(null);
              }}
            >
              <div className="vt-frame-wrap">
                <div className={`vt-frame is-${dispositivo}`}>
                  <VitrineRender vitrine={v} edicao={edicao} />
                </div>
              </div>
            </div>
            {!celular && <BarraInsercao onInserir={inserirAposSelecao} />}
            {celular && (
              <MenuNovoBloco classe="vt-fab" rotulo="Inserir bloco" onEscolher={inserirAposSelecao} lado="below-end">
                <Plus size={24} aria-hidden="true" />
              </MenuNovoBloco>
            )}
            <div className="vt-snack-host" role="status" aria-live="polite">
              {excluido && (
                <div className="vt-snack" key={excluido.chave}>
                  <span>Bloco excluído</span>
                  <button type="button" className="vt-snack-act" onClick={restaurarExcluido}>
                    Desfazer
                  </button>
                  <button type="button" className="vt-snack-x" onClick={() => setExcluido(null)} aria-label="Fechar aviso">
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pré-visualização em tela cheia */}
      {preview && (
        <div className="vt-preview" role="dialog" aria-modal="true" aria-label={`Pré-visualização: ${nomeExibido}`}>
          <div className="vt-preview-bar">
            <span className="vt-preview-t">
              <Eye size={16} aria-hidden="true" />
              Pré-visualização
            </span>
            <Segmentado label="Dispositivo da pré-visualização" valor={dispPreview} onChange={setDispPreview} opcoes={OPCOES_DISPOSITIVO} soIcone compacto />
            <button ref={previewSairRef} type="button" className="vt-preview-sair" onClick={fecharPreview}>
              <X size={16} aria-hidden="true" />
              Sair
              <kbd>Esc</kbd>
            </button>
          </div>
          <div className="vt-preview-stage">
            <div className={`vt-frame is-${dispPreview} is-preview`}>
              <VitrineRender vitrine={v} />
            </div>
          </div>
        </div>
      )}

      {/* Painel de criação em camadas (frente B) */}
      {fluxo && carrosselFluxo && (
        <FluxoConteudo
          key={fluxo.chave}
          inicio={fluxo.inicio}
          contexto={`Carrossel “${carrosselFluxo.titulo.trim() || 'sem título'}”`}
          existentes={carrosselFluxo.itens}
          onAdicionar={(itens: ItemCarrossel[]) => adicionarItens(fluxo.blocoId, fluxo.chave, itens)}
          onFechar={() => setFluxo(null)}
        />
      )}

      {sair && (
        <Modal
          title="Sair sem salvar?"
          size="sm"
          onClose={() => setSair(null)}
          footer={(
            <>
              <button type="button" className="adm-btn is-ghost" onClick={() => setSair(null)}>
                Continuar editando
              </button>
              <button type="button" className="adm-btn is-danger-soft" onClick={() => confirmarSaida(false)}>
                Sair sem salvar
              </button>
              <button type="button" className="adm-btn is-primary" onClick={() => confirmarSaida(true)} data-autofocus>
                Salvar e sair
              </button>
            </>
          )}
        >
          <p className="adm-confirm-msg">As alterações em “{nomeExibido}” ainda não foram salvas e serão perdidas se você sair agora.</p>
        </Modal>
      )}
    </div>
  );
}

export default VitrineEditor;
