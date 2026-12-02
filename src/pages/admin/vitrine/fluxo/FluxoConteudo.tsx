import './fluxo.css';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, CloudOff, GalleryHorizontal, X } from 'lucide-react';
import { ConfirmDialog } from '../../adminUi';
import { TIPO_META, mesmoConteudo, novoId, type FluxoConteudoProps, type ItemCarrossel, type TipoConteudo } from '../contrato';
import {
  getBiblioteca,
  itemDeDocumento,
  itemDeGravacao,
  itemDeMinhaArea,
  itemDeTreinamento,
  itemDeTrilha,
  itemDeVideo,
  useBiblioteca,
} from './biblioteca';
import {
  FluxoCtx,
  NivelCtx,
  type FluxoApi,
  type MapaCriacao,
  type NivelApi,
  type NivelDef,
  type OpcoesCriacao,
  type OpcoesDocumentos,
  type OpcoesSelecao,
  type TipoCriavel,
  type TipoSelecionavel,
} from './pilha';
import { TelaAvaliacao } from './telas/Avaliacao';
import { TelaDocumentos } from './telas/Documentos';
import { TelaDocumentoNovo, TelaGravacao, TelaScorm, TelaVideo } from './telas/Midias';
import { TelaMinhaArea } from './telas/MinhaArea';
import { TelaQuestao } from './telas/Questao';
import { TelaSelecao } from './telas/Selecao';
import { TelaTreinamento } from './telas/Treinamento';
import { TelaTrilha } from './telas/Trilha';
import { editarRotulo, ehFeminino, novoRotulo, pluralMinusculo } from './ui';

/**
 * Painel de criação em camadas (um painel lateral só, com trilha de navegação — nada de modais empilhados).
 *
 * - Cada nível é uma tela; as de baixo continuam montadas (inert + escondidas), então nada se perde.
 * - O filho devolve o resultado ao pai por callback e a pilha volta um nível; o pai mostra o item com realce.
 * - Voltar/fechar com dados preenchidos pede confirmação (ConfirmDialog, z 90; o painel fica em z 80).
 * - role="dialog" + aria-modal, foco preso no painel e devolvido ao abridor; Esc volta um nível (no raiz, fecha),
 *   exceto dentro de [data-modal-esc="local"] ou com um diálogo de confirmação aberto.
 * - Concluir no raiz chama onAdicionar(itens) e fecha sozinho (onFechar não é chamado nesse caso).
 *   O editor deve desmontar o componente nos dois callbacks; se não desmontar, ele passa a renderizar nada.
 */

interface NivelInterno extends NivelDef {
  id: string;
  /** Elemento focado quando este nível foi aberto (recebe o foco de volta quando ele sai). */
  retorno: HTMLElement | null;
}

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

const DURACAO_SAIDA = 200;
const reduzMovimento = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const visivel = (el: Element) => !el.closest('[inert]') && el.getClientRects().length > 0;
const juntar = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`);

/** "no carrossel “Destaques”" a partir de 'Carrossel “Destaques”'; outro contexto vira "em …". */
const destinoDoContexto = (contexto: string) => {
  const c = contexto.trim();
  return /^carrossel\b/i.test(c) ? `no ${c.replace(/^carrossel/i, 'carrossel')}` : `em ${c || 'carrossel'}`;
};

interface Acoes {
  abrir: (def: NivelDef) => void;
  concluir: (id: string, depois?: () => void) => void;
  voltarDe: (id: string) => void;
}

function NivelHost({ nivel, indice, ativo, acoes, sujos }: { nivel: NivelInterno; indice: number; ativo: boolean; acoes: React.MutableRefObject<Acoes>; sujos: React.MutableRefObject<Record<string, boolean>> }) {
  const valor = useMemo<NivelApi>(
    () => ({
      id: nivel.id,
      indice,
      ativo,
      raiz: indice === 0,
      rotulo: nivel.rotulo,
      marcarSujo: (v: boolean) => {
        sujos.current[nivel.id] = v;
      },
      concluir: (depois?: () => void) => acoes.current.concluir(nivel.id, depois),
      voltar: () => acoes.current.voltarDe(nivel.id),
    }),
    [nivel.id, nivel.rotulo, indice, ativo, acoes, sujos],
  );
  return <NivelCtx.Provider value={valor}>{nivel.elemento}</NivelCtx.Provider>;
}

/**
 * `key` opcional só para o tsc deste projeto: sem @types/react, o JSX não reconhece `key` em componentes de
 * função tipados, e o editor remonta o painel a cada abertura com `key`. As props continuam as do contrato.
 */
type PropsFluxo = FluxoConteudoProps & {
  key?: string | number;
  /** Apresentação como modal centralizado (editor imersivo), em vez de painel lateral. */
  centro?: boolean;
};

export function FluxoConteudo({ inicio, contexto, existentes, onAdicionar, onFechar, centro }: PropsFluxo) {
  const bib = useBiblioteca();
  const rootRef = useRef<HTMLDivElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);
  const trilhaRef = useRef<HTMLOListElement>(null);
  const abridor = useRef<HTMLElement | null>(null);
  if (abridor.current === null && typeof document !== 'undefined') {
    const a = document.activeElement;
    abridor.current = a instanceof HTMLElement && a !== document.body ? a : null;
  }
  const callbacks = useRef({ onAdicionar, onFechar });
  callbacks.current = { onAdicionar, onFechar };
  const sujos = useRef<Record<string, boolean>>({});
  const encerrando = useRef(false);
  const [saindo, setSaindo] = useState(false);
  const [encerrado, setEncerrado] = useState(false);
  const [empurrado, setEmpurrado] = useState<string | null>(null);
  const [confirmacao, setConfirmacao] = useState<{ rotulos: string[]; acao: () => void } | null>(null);

  // ── Encerrar (anima a saída e chama o callback) ──
  const encerrar = useCallback((fn: () => void) => {
    if (encerrando.current) return;
    encerrando.current = true;
    const fim = () => {
      setEncerrado(true);
      fn();
    };
    if (reduzMovimento()) fim();
    else {
      setSaindo(true);
      window.setTimeout(fim, DURACAO_SAIDA);
    }
  }, []);

  const fechar = useCallback(() => encerrar(() => callbacks.current.onFechar()), [encerrar]);

  const finalizar = useCallback(
    (itens: ItemCarrossel[]) => {
      const unicos: ItemCarrossel[] = [];
      for (const it of itens) {
        if (existentes.some((e) => mesmoConteudo(e, it)) || unicos.some((u) => mesmoConteudo(u, it))) continue;
        unicos.push(it);
      }
      if (!unicos.length) {
        fechar();
        return;
      }
      encerrar(() => callbacks.current.onAdicionar(unicos));
    },
    [encerrar, existentes, fechar],
  );
  const finalizarRef = useRef(finalizar);
  finalizarRef.current = finalizar;

  // ── Nível raiz conforme `inicio` ──
  const criarRaiz = (): NivelInterno => {
    const fin = (itens: ItemCarrossel[]) => finalizarRef.current(itens);
    const ja = (t: TipoConteudo) => existentes.filter((e) => e.tipo === t).map((e) => e.refId);
    const destino = destinoDoContexto(contexto);
    const { tipo } = inicio;
    const base = { id: novoId('nv'), retorno: null, tipo };

    // Editar: a mesma tela da criação, já preenchida (só conteúdos criados pelo painel).
    if (inicio.modo === 'editar' && inicio.refId) {
      const b = getBiblioteca();
      // O item editado já pode estar no carrossel: volta sempre (quem abriu atualiza os cartões).
      const fin = (itens: ItemCarrossel[]) => encerrar(() => callbacks.current.onAdicionar(itens));
      const rotulo = editarRotulo(tipo);
      const r = inicio.refId;
      const t = tipo === 'treinamento' ? b.treinamentos.find((x) => x.id === r) : undefined;
      if (t) return { ...base, rotulo, elemento: <TelaTreinamento destino={destino} editar={t} onCriado={(x) => fin([itemDeTreinamento(x)])} /> };
      const tr = tipo === 'trilha' ? b.trilhas.find((x) => x.id === r) : undefined;
      if (tr) return { ...base, rotulo, elemento: <TelaTrilha destino={destino} editar={tr} onCriado={(x) => fin([itemDeTrilha(x)])} /> };
      const v = tipo === 'video' ? b.videos.find((x) => x.id === r) : undefined;
      if (v) return { ...base, rotulo, elemento: <TelaVideo destino={destino} editar={v} onCriado={(x) => fin([itemDeVideo(x)])} /> };
      const g = tipo === 'gravacao' ? b.gravacoes.find((x) => x.id === r) : undefined;
      if (g) return { ...base, rotulo, elemento: <TelaGravacao destino={destino} editar={g} onCriado={(x) => fin([itemDeGravacao(x)])} /> };
      const d = tipo === 'documento' ? b.documentos.find((x) => x.id === r) : undefined;
      if (d) return { ...base, rotulo, elemento: <TelaDocumentoNovo destino={destino} editar={d} onCriado={(docs) => fin(docs.map((x) => itemDeDocumento(x, getBiblioteca().pastas)))} /> };
    }

    if ((inicio.modo === 'criar' || inicio.modo === 'editar') && tipo !== 'minha-area') {
      const rotulo = novoRotulo(tipo);
      if (tipo === 'treinamento') return { ...base, rotulo, elemento: <TelaTreinamento destino={destino} onCriado={(t) => fin([itemDeTreinamento(t)])} /> };
      if (tipo === 'trilha') return { ...base, rotulo, elemento: <TelaTrilha destino={destino} onCriado={(t) => fin([itemDeTrilha(t)])} /> };
      if (tipo === 'video') return { ...base, rotulo, elemento: <TelaVideo destino={destino} onCriado={(v) => fin([itemDeVideo(v)])} /> };
      if (tipo === 'gravacao') return { ...base, rotulo, elemento: <TelaGravacao destino={destino} onCriado={(g) => fin([itemDeGravacao(g)])} /> };
      return {
        ...base,
        rotulo,
        elemento: (
          <TelaDocumentoNovo
            destino={destino}
            padrao={inicio.pastaId !== undefined ? { pastaId: inicio.pastaId } : undefined}
            onCriado={(docs) => fin(docs.map((d) => itemDeDocumento(d, getBiblioteca().pastas)))}
          />
        ),
      };
    }

    if (tipo === 'documento') {
      return {
        ...base,
        rotulo: 'Adicionar documentos',
        elemento: (
          <TelaDocumentos
            jaIncluidos={ja('documento')}
            rotuloJa="Já no carrossel"
            titulo="Adicionar documentos"
            subtitulo={`Navegue pelas pastas e marque os arquivos que vão entrar ${destino}.`}
            onSelecionados={(docs) => fin(docs.map((d) => itemDeDocumento(d, getBiblioteca().pastas)))}
          />
        ),
      };
    }
    if (tipo === 'minha-area') {
      return { ...base, rotulo: 'Minha área', elemento: <TelaMinhaArea jaIncluidos={ja('minha-area')} onSelecionados={(as) => fin(as.map(itemDeMinhaArea))} /> };
    }
    const plural = pluralMinusculo(tipo);
    const paraItens = (ids: string[]): ItemCarrossel[] => {
      const b = getBiblioteca();
      return ids.flatMap((rid) => {
        if (tipo === 'treinamento') {
          const x = b.treinamentos.find((y) => y.id === rid);
          return x ? [itemDeTreinamento(x)] : [];
        }
        if (tipo === 'trilha') {
          const x = b.trilhas.find((y) => y.id === rid);
          return x ? [itemDeTrilha(x)] : [];
        }
        if (tipo === 'video') {
          const x = b.videos.find((y) => y.id === rid);
          return x ? [itemDeVideo(x)] : [];
        }
        const x = b.gravacoes.find((y) => y.id === rid);
        return x ? [itemDeGravacao(x)] : [];
      });
    };
    return {
      ...base,
      rotulo: `Adicionar ${plural}`,
      elemento: (
        <TelaSelecao
          tipo={tipo}
          jaIncluidos={ja(tipo)}
          rotuloJa="Já no carrossel"
          titulo={`Adicionar ${plural}`}
          subtitulo={`Marque ${ehFeminino(tipo) ? 'as' : 'os'} ${plural} que vão entrar ${destino}.`}
          acao="Adicionar"
          onSelecionados={(ids) => fin(paraItens(ids))}
        />
      ),
    };
  };

  const [niveis, setNiveis] = useState<NivelInterno[]>(() => [criarRaiz()]);
  const niveisRef = useRef(niveis);
  niveisRef.current = niveis;
  const raizId = niveis[0].id;

  // ── Operações da pilha ──
  const voltarPara = useCallback(
    (indice: number) => {
      if (encerrando.current) return;
      const ns = niveisRef.current;
      if (indice >= ns.length - 1) return;
      const removidos = ns.slice(Math.max(0, indice + 1));
      const rotulos = removidos.filter((n) => sujos.current[n.id]).map((n) => `“${n.rotulo}”`);
      const executar = () => {
        if (indice < 0) {
          fechar();
          return;
        }
        removidos.forEach((n) => delete sujos.current[n.id]);
        setEmpurrado(null);
        setNiveis((prev: NivelInterno[]) => prev.slice(0, indice + 1));
      };
      if (rotulos.length) setConfirmacao({ rotulos, acao: executar });
      else executar();
    },
    [fechar],
  );

  const acoes = useRef<Acoes>({ abrir: () => {}, concluir: () => {}, voltarDe: () => {} });
  acoes.current = {
    abrir: (def) => {
      if (encerrando.current) return;
      const ativo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const n: NivelInterno = { ...def, id: novoId('nv'), retorno: ativo };
      setEmpurrado(n.id);
      setNiveis((prev: NivelInterno[]) => [...prev, n]);
    },
    concluir: (id, depois) => {
      if (encerrando.current) return;
      if (id === raizId) {
        depois?.();
        return;
      }
      setEmpurrado(null);
      setNiveis((prev: NivelInterno[]) => {
        const i = prev.findIndex((n) => n.id === id);
        if (i <= 0) return prev;
        prev.slice(i).forEach((n) => delete sujos.current[n.id]);
        return prev.slice(0, i);
      });
      depois?.();
    },
    voltarDe: (id) => {
      const i = niveisRef.current.findIndex((n) => n.id === id);
      if (i >= 0) voltarPara(i - 1);
    },
  };

  // API estável para as telas (useFluxo).
  const [fluxo] = useState<FluxoApi>(() => {
    const abrir = (def: NivelDef) => acoes.current.abrir(def);
    return {
      contexto,
      abrir,
      criar<K extends TipoCriavel>(tipo: K, op: OpcoesCriacao<MapaCriacao[K]>) {
        const p = { destino: op.destino, padrao: op.padrao, onCriado: op.onCriado as never };
        let elemento: React.ReactNode;
        switch (tipo as TipoCriavel) {
          case 'treinamento':
            elemento = <TelaTreinamento {...p} />;
            break;
          case 'trilha':
            elemento = <TelaTrilha {...p} />;
            break;
          case 'video':
            elemento = <TelaVideo {...p} />;
            break;
          case 'documento':
            elemento = <TelaDocumentoNovo {...p} />;
            break;
          case 'gravacao':
            elemento = <TelaGravacao {...p} />;
            break;
          case 'avaliacao':
            elemento = <TelaAvaliacao {...p} />;
            break;
          case 'questao':
            elemento = <TelaQuestao {...p} />;
            break;
          default:
            elemento = <TelaScorm {...p} />;
        }
        abrir({ rotulo: tipo === 'avaliacao' && op.padrao?.modo === 'pesquisa' ? 'Nova pesquisa' : novoRotulo(tipo), tipo, elemento });
      },
      selecionar(tipo: TipoSelecionavel, op: OpcoesSelecao) {
        abrir({
          rotulo: op.rotulo ?? `Selecionar ${pluralMinusculo(tipo)}`,
          tipo,
          elemento: <TelaSelecao tipo={tipo} {...op} />,
        });
      },
      documentos(op: OpcoesDocumentos) {
        abrir({ rotulo: 'Documentos', tipo: 'documento', elemento: <TelaDocumentos {...op} /> });
      },
    };
  });

  // ── Foco: título da tela nova; ao voltar, o botão que abriu o nível que saiu ──
  const focarTitulo = useCallback((id: string) => {
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-nivel="${id}"] [data-vf-titulo]`);
    el?.focus({ preventScroll: true });
  }, []);

  const anteriores = useRef<NivelInterno[]>(niveis);
  useEffect(() => {
    const antes = anteriores.current;
    anteriores.current = niveis;
    const topo = niveis[niveis.length - 1];
    if (antes === niveis || niveis.length > antes.length) {
      focarTitulo(topo.id);
    } else {
      const alvo = antes[niveis.length]?.retorno;
      if (alvo && alvo.isConnected && visivel(alvo) && rootRef.current?.contains(alvo)) alvo.focus({ preventScroll: true });
      else focarTitulo(topo.id);
    }
    const ol = trilhaRef.current;
    if (ol) ol.scrollLeft = ol.scrollWidth;
  }, [niveis, focarTitulo]);

  // Rolagem da página travada enquanto o painel está aberto.
  useEffect(() => {
    if (encerrado) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [encerrado]);

  // Foco não sai do painel (cliques fora, Tab a partir do navegador…); o aviso (toast) pode receber foco.
  useEffect(() => {
    if (encerrado) return;
    const onFocusIn = (e: FocusEvent) => {
      if (encerrando.current) return;
      const t = e.target as Element | null;
      if (!t || rootRef.current?.contains(t)) return;
      if (document.querySelector('.adm-modal') || t.closest?.('.adm-ui-toast-host')) return;
      const topo = niveisRef.current[niveisRef.current.length - 1];
      if (topo) focarTitulo(topo.id);
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [encerrado, focarTitulo]);

  // Devolve o foco a quem abriu o painel.
  useEffect(() => {
    if (!encerrado) return;
    const a = abridor.current;
    if (a && a.isConnected) a.focus({ preventScroll: true });
  }, [encerrado]);
  useEffect(
    () => () => {
      const a = abridor.current;
      if (a && a.isConnected && !rootRef.current?.contains(a)) a.focus({ preventScroll: true });
    },
    [],
  );

  // ── Teclado: Esc volta um nível; Tab fica preso no painel; nada vaza para os atalhos do editor ──
  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (encerrando.current) return;
    if (e.key === 'Escape') {
      if (e.defaultPrevented || confirmacao || document.querySelector('.adm-modal')) return;
      if ((e.target as Element | null)?.closest?.('[data-modal-esc="local"]')) return;
      e.preventDefault();
      const ns = niveisRef.current;
      voltarPara(ns.length - 2);
      return;
    }
    if (e.key !== 'Tab' || e.defaultPrevented) return;
    const painel = painelRef.current;
    if (!painel || !painel.contains(e.target as Node) || document.querySelector('.adm-modal')) return;
    const f = (Array.from(painel.querySelectorAll<HTMLElement>(FOCAVEIS)) as HTMLElement[]).filter(visivel);
    if (!f.length) return;
    const primeiro = f[0];
    const ultimo = f[f.length - 1];
    const atual = document.activeElement as HTMLElement | null;
    if (e.shiftKey && atual === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && atual === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  if (encerrado) return null;

  const topo = niveis.length - 1;
  const atual = niveis[topo];
  const anterior = topo > 0 ? niveis[topo - 1].rotulo : contexto;
  const folhas = Math.min(3, niveis.length - 1);

  return (
    <FluxoCtx.Provider value={fluxo}>
      <div ref={rootRef} className={`vf-root${centro ? ' is-centro' : ''}${saindo ? ' is-saindo' : ''}`} onKeyDown={onKeyDown}>
        <div className="vf-fundo" aria-hidden="true" onClick={() => voltarPara(-1)} />
        {Array.from({ length: folhas }, (_, i) => (
          <div key={i} className="vf-folha" style={{ '--i': folhas - i } as React.CSSProperties} aria-hidden="true" />
        ))}
        <div ref={painelRef} className="vf-painel" role="dialog" aria-modal="true" aria-label={`${atual.rotulo} — ${contexto}`}>
          <div className="vf-cab">
            <button type="button" className="vf-icobtn vf-cab-voltar" onClick={() => voltarPara(topo - 1)} aria-label={`Voltar para ${anterior}`} title={`Voltar para ${anterior}`}>
              <ArrowLeft aria-hidden="true" />
              <span className="vf-cab-voltar-txt" aria-hidden="true">
                {anterior}
              </span>
            </button>
            <nav className="vf-trilha" aria-label="Trilha de navegação">
              <ol ref={trilhaRef}>
                <li>
                  <button type="button" className="vf-chip is-contexto" onClick={() => voltarPara(-1)} title={`${contexto} (fechar o painel)`}>
                    <GalleryHorizontal aria-hidden="true" />
                    <span>{contexto}</span>
                  </button>
                </li>
                {niveis.map((n, i) => {
                  const meta = TIPO_META[n.tipo];
                  const I = meta.Icone;
                  const estilo = { '--vf-cor': meta.cor } as React.CSSProperties;
                  return (
                    <li key={n.id}>
                      <ChevronRight className="vf-trilha-sep" aria-hidden="true" />
                      {i === topo ? (
                        <span className="vf-chip is-atual" style={estilo} aria-current="page" title={n.rotulo}>
                          <I aria-hidden="true" />
                          <span>{n.rotulo}</span>
                        </span>
                      ) : (
                        <button type="button" className="vf-chip" style={estilo} onClick={() => voltarPara(i)} title={`Voltar para ${n.rotulo}`}>
                          <I aria-hidden="true" />
                          <span>{n.rotulo}</span>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
            <span className="vf-cab-atual" aria-hidden="true">
              <ChevronRight aria-hidden="true" />
              <strong>{atual.rotulo}</strong>
            </span>
            <button type="button" className="vf-icobtn vf-cab-fechar" onClick={() => voltarPara(-1)} aria-label="Fechar painel" title="Fechar (Esc no primeiro nível)">
              <X aria-hidden="true" />
            </button>
          </div>
          {!bib.persistenciaOk && (
            <div className="vf-faixa" role="status">
              <CloudOff aria-hidden="true" />
              Não foi possível gravar no navegador: o que você criar fica disponível só até fechar esta aba.
            </div>
          )}
          <div className="vf-niveis">
            {niveis.map((n, i) => {
              const ehTopo = i === topo;
              return (
                <div
                  key={n.id}
                  data-nivel={n.id}
                  className={`vf-nivel ${ehTopo ? 'is-topo' : 'is-baixo'}${ehTopo && n.id === empurrado ? ' is-entrando' : ''}`}
                  inert={ehTopo ? undefined : true}
                  aria-hidden={ehTopo ? undefined : true}
                >
                  <NivelHost nivel={n} indice={i} ativo={ehTopo} acoes={acoes} sujos={sujos} />
                </div>
              );
            })}
          </div>
        </div>
        {confirmacao && (
          <ConfirmDialog
            title="Descartar o que foi preenchido?"
            message={`Descartar o que você preencheu em ${juntar(confirmacao.rotulos)}? Essa ação não pode ser desfeita.`}
            confirmLabel="Descartar"
            danger
            onConfirm={() => {
              const acao = confirmacao.acao;
              setConfirmacao(null);
              acao();
            }}
            onCancel={() => setConfirmacao(null)}
          />
        )}
      </div>
    </FluxoCtx.Provider>
  );
}
