import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Loader2, Play, RefreshCw, VideoOff } from 'lucide-react';
import { Modal } from './adminUi';
import { LoadingState } from './PageHeader';
import { Badge, ROTULO_PAPEL, analiseUrl, apiBase, isCert, numOrNull, obj, pedirJson, str, tipoLabel, type Tone } from './analisesComum';

/**
 * Modal "Análise de Provas" (Relatórios › Análises de provas › Revisar análise): o auditor decide cada alerta
 * sem sair do admin. Lê `GET /analises/:id`, grava a decisão com `PATCH /eventos/:id { status }` (só muda o
 * veredito do alerta no banco: não chama IA nem reanalisa) e toca o trecho em `GET /faixas/:id/video`.
 * Nunca usa DELETE nem as rotas de reanálise/recorte do analisador.
 */

// ── Rótulos ───────────────────────────────────────────────────────────
type StatusEvento = 'needs_review' | 'confirmed' | 'discarded' | 'inconclusive';
/** Opções do select "Ação" → status gravado no analisador. */
const ACOES: { value: StatusEvento; label: string }[] = [
  { value: 'needs_review', label: 'Pendente' },
  { value: 'confirmed', label: '✓ Procede' },
  { value: 'discarded', label: '✗ Não procede' },
  { value: 'inconclusive', label: 'Inconclusivo' },
];
const STATUS_CHIP: Record<string, { label: string; tone: Tone }> = {
  needs_review: { label: 'Pendente', tone: 'warn' },
  confirmed: { label: 'Procede', tone: 'bad' },
  discarded: { label: 'Não procede', tone: 'ok' },
  inconclusive: { label: 'Inconclusivo', tone: 'muted' },
};
const GRAVIDADE_CHIP: Record<string, { label: string; tone: Tone }> = {
  high: { label: 'Alta', tone: 'bad' },
  medium: { label: 'Média', tone: 'warn' },
  low: { label: 'Baixa', tone: 'muted' },
};
/** Turma da certificação (mesma de public/inscricao/Inscricao Treinamento.html, CURSO_CERT). */
const TURMA_CERT = 'Turma única — com aprovação do gestor';
const TREINAMENTO_CERT = 'Certificação Fundamentals';

// ── Modelo ────────────────────────────────────────────────────────────
interface FaixaAud {
  id: string;
  papel: string;
  rotulo: string;
  offset: number;
}
interface EventoAud {
  id: string;
  faixaId: string;
  instante: number;
  tipo: string;
  gravidade: string;
  observacao: string;
  motivo: string;
  status: string;
  miniatura: string;
}
interface DetalheAud {
  status: string;
  candidato: string;
  identificador: string;
  titulo: string;
  faixas: FaixaAud[];
}

/** Só miniaturas embutidas (data URL de imagem); qualquer outra coisa vira placeholder (nada é buscado fora). */
const MINIATURA_OK = /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/;

function toDetalhe(raw: unknown): { d: DetalheAud; eventos: EventoAud[] } {
  const a = obj(raw);
  const faixas: FaixaAud[] = (Array.isArray(a.faixas) ? a.faixas : []).map((fr) => {
    const f = obj(fr);
    return { id: str(f.id), papel: str(f.papel), rotulo: str(f.rotulo), offset: numOrNull(f.offsetSegundos) ?? 0 };
  });
  const eventos: EventoAud[] = (Array.isArray(a.eventos) ? a.eventos : [])
    .map((er) => {
      const e = obj(er);
      const mini = str(e.miniatura);
      return {
        id: str(e.id),
        faixaId: str(e.faixaId),
        instante: Math.max(0, numOrNull(e.instanteSegundos) ?? 0),
        tipo: str(e.tipo),
        gravidade: str(e.gravidade),
        observacao: str(e.observacao),
        motivo: str(e.motivo),
        status: str(e.status),
        miniatura: MINIATURA_OK.test(mini) ? mini : '',
      };
    })
    .filter((e) => e.id)
    .sort((x, y) => x.instante - y.instante);
  return {
    d: { status: str(a.status).toUpperCase(), candidato: str(a.candidato), identificador: str(a.identificador), titulo: str(a.titulo), faixas },
    eventos,
  };
}

/** Prioridade: falhou › em análise › aguardando auditoria › auditada › sem alertas. */
function statusAuditoria(statusAnalise: string, eventos: EventoAud[]): { label: string; tone: Tone } {
  if (statusAnalise === 'FALHOU') return { label: 'Falhou', tone: 'bad' };
  if (statusAnalise !== 'CONCLUIDA') return { label: 'Em análise', tone: 'info' };
  if (eventos.some((e) => e.status === 'needs_review')) return { label: 'Aguardando auditoria', tone: 'warn' };
  if (eventos.length) return { label: 'Auditada', tone: 'ok' };
  return { label: 'Sem alertas', tone: 'muted' };
}

/** Instante do alerta: mm:ss, ou h:mm:ss a partir de 1 hora. */
function fmtInstante(seg: number): string {
  const t = Math.floor(seg);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}
const papelDe = (f?: FaixaAud) => (f ? ROTULO_PAPEL[f.papel] || f.rotulo || 'Faixa' : '');

// ── Modal ─────────────────────────────────────────────────────────────
export interface AuditoriaDialogProps {
  analiseId: string;
  /** Dados da linha da lista (mostrados enquanto o detalhe carrega). */
  inicial: { candidato: string; identificador: string; titulo: string; status: string };
  /** `alterou`: alguma decisão foi gravada (a lista do relatório deve ser recarregada). */
  onClose: (alterou: boolean) => void;
}

export const AuditoriaDialog: React.FC<AuditoriaDialogProps> = ({ analiseId, inicial, onClose }) => {
  const uid = useId();
  const [detalhe, setDetalhe] = useState<DetalheAud | null>(null);
  const [eventos, setEventos] = useState<EventoAud[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState<Record<string, boolean>>({});
  const [erroLinha, setErroLinha] = useState<Record<string, string>>({});
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [videoErro, setVideoErro] = useState('');
  /** Fechamento pedido com gravações em andamento: espera os PATCH antes de fechar (e de a lista recarregar). */
  const [fechando, setFechando] = useState(false);
  const fechandoRef = useRef(false);
  /** Gravações em andamento por alerta; cada promessa resolve true (gravou) ou false (falhou). */
  const pendentes = useRef(new Map<string, Promise<boolean>>());
  /** Selects da coluna Ação (para devolver o foco depois do "Salvando…"). */
  const selects = useRef(new Map<string, HTMLSelectElement>());
  /** Alertas cujo select tinha o foco quando a gravação começou. */
  const focoSelect = useRef(new Set<string>());
  const alterou = useRef(false);
  const vivo = useRef(true);
  const cargaRef = useRef<AbortController | null>(null);
  const playerOpener = useRef<HTMLElement | null>(null);
  /** Miniatura que receberá o foco assim que o player sair da tela. */
  const focoPendente = useRef<HTMLElement | null>(null);
  const playerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const carregar = useCallback(async () => {
    cargaRef.current?.abort();
    const ctrl = new AbortController();
    cargaRef.current = ctrl;
    setLoading(true);
    setErro('');
    try {
      const body = await pedirJson(`${apiBase()}/analises/${encodeURIComponent(analiseId)}`, { method: 'GET', cache: 'no-store' }, ctrl);
      if (cargaRef.current !== ctrl) return;
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('O servidor do analisador enviou uma resposta inesperada.');
      const { d, eventos: evs } = toDetalhe(body);
      setDetalhe(d);
      setEventos(evs);
    } catch (e) {
      if (cargaRef.current !== ctrl) return;
      setErro(e instanceof Error ? e.message : 'Não foi possível carregar a análise.');
    } finally {
      if (cargaRef.current === ctrl) setLoading(false);
    }
  }, [analiseId]);

  useEffect(() => {
    vivo.current = true;
    void carregar();
    return () => {
      vivo.current = false;
      const c = cargaRef.current;
      cargaRef.current = null;
      c?.abort();
    };
  }, [carregar]);

  /**
   * Fechar (botão, X ou Esc). Sem gravação em andamento: fecha na hora. Com gravação: mostra "Salvando…", espera os
   * PATCH e só então fecha (a lista recarrega depois de gravar). Se alguma falhar, fica aberto com o erro na linha;
   * o próximo clique fecha. Cliques/Esc repetidos durante a espera são ignorados.
   */
  const fechar = async () => {
    if (fechandoRef.current) return;
    const emCurso = Array.from(pendentes.current.values());
    if (!emCurso.length) {
      onClose(alterou.current);
      return;
    }
    fechandoRef.current = true;
    setFechando(true);
    const resultados = await Promise.all(emCurso);
    fechandoRef.current = false;
    if (!vivo.current) return;
    setFechando(false);
    if (resultados.every(Boolean)) onClose(true);
  };

  // ── Decisão do auditor: grava na hora (otimista); erro desfaz e avisa na linha ──
  const decidir = (ev: EventoAud, novo: StatusEvento, select: HTMLSelectElement) => {
    const anterior = ev.status;
    if (novo === anterior || salvando[ev.id] || fechandoRef.current) return;
    if (document.activeElement === select) focoSelect.current.add(ev.id);
    setEventos((l) => l.map((e) => (e.id === ev.id ? { ...e, status: novo } : e)));
    setSalvando((s) => ({ ...s, [ev.id]: true }));
    setErroLinha((s) => ({ ...s, [ev.id]: '' }));
    const gravacao = (async () => {
      try {
        const body = await pedirJson(`${apiBase()}/eventos/${encodeURIComponent(ev.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: novo }),
          cache: 'no-store',
        });
        alterou.current = true;
        const gravado = str(obj(body).status);
        if (vivo.current && gravado && gravado !== novo) setEventos((l) => l.map((e) => (e.id === ev.id ? { ...e, status: gravado } : e)));
        return true;
      } catch (e) {
        if (vivo.current) {
          setEventos((l) => l.map((x) => (x.id === ev.id ? { ...x, status: anterior } : x)));
          setErroLinha((s) => ({ ...s, [ev.id]: `Não foi possível salvar a decisão. ${e instanceof Error ? e.message : ''}`.trim() }));
        }
        return false;
      } finally {
        pendentes.current.delete(ev.id);
        if (vivo.current) setSalvando((s) => ({ ...s, [ev.id]: false }));
      }
    })();
    pendentes.current.set(ev.id, gravacao);
  };

  // Fim do "Salvando…": o select volta a ficar habilitado e recebe o foco de volta se ele o tinha
  // (o navegador manda o foco para <body> quando o select é desabilitado). Não rouba o foco de outro elemento.
  useLayoutEffect(() => {
    focoSelect.current.forEach((id) => {
      if (salvando[id]) return;
      focoSelect.current.delete(id);
      const sel = selects.current.get(id);
      const ativo = document.activeElement;
      if (sel && !sel.disabled && (ativo === sel || ativo === document.body || ativo === null)) sel.focus();
    });
  }, [salvando]);

  // ── Player do trecho ──
  const playerEv = playerId ? eventos.find((e) => e.id === playerId) ?? null : null;
  const playerFaixa = playerEv ? detalhe?.faixas.find((f) => f.id === playerEv.faixaId) : undefined;

  const abrirPlayer = (ev: EventoAud, opener: HTMLElement) => {
    playerOpener.current = opener;
    setVideoErro('');
    setPlayerId(ev.id);
  };
  const fecharPlayer = useCallback(() => {
    videoRef.current?.pause();
    focoPendente.current = playerOpener.current;
    setPlayerId(null);
    setVideoErro('');
  }, []);
  // Player fechado: o foco volta para a miniatura que o abriu (no mesmo commit em que o vídeo sai do DOM).
  useLayoutEffect(() => {
    if (playerId !== null || !focoPendente.current) return;
    focoPendente.current.focus();
    focoPendente.current = null;
  }, [playerId]);

  // Esc com o player aberto fecha só o player (captura em window: roda antes do Esc do modal, em document).
  useEffect(() => {
    if (!playerId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      e.preventDefault();
      fecharPlayer();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [playerId, fecharPlayer]);

  useEffect(() => {
    if (!playerId) return;
    playerRef.current?.scrollIntoView({ block: 'nearest' });
    videoRef.current?.focus();
  }, [playerId]);

  const irParaInstante = () => {
    const v = videoRef.current;
    if (!v || !playerEv) return;
    // Mesma conta do analisador (Mesa.tsx): instante do alerta menos o deslocamento da faixa.
    const alvo = Math.max(0, playerEv.instante - (playerFaixa?.offset ?? 0));
    v.currentTime = Number.isFinite(v.duration) && v.duration > 0 ? Math.min(alvo, Math.max(0, v.duration - 0.1)) : alvo;
    v.play().catch(() => {
      /* sem autoplay: o auditor aperta play */
    });
  };

  // ── Cabeçalho ──
  const cert = isCert(detalhe?.identificador ?? inicial.identificador);
  const aluno = (detalhe ? detalhe.candidato : inicial.candidato) || '—';
  const treinamento = cert ? TREINAMENTO_CERT : (detalhe ? detalhe.titulo : inicial.titulo) || '—';
  const auditoria = detalhe ? statusAuditoria(detalhe.status, eventos) : null;
  const total = eventos.length;
  const auditados = eventos.filter((e) => e.status !== 'needs_review').length;

  return (
    <Modal
      title="Análise de Provas"
      size="lg"
      className={`adm-au-modal${fechando ? ' is-closing' : ''}`}
      onClose={() => void fechar()}
      footer={(
        <>
          <div className="adm-au-foot-info">
            {detalhe && !erro && (
              <span className="adm-au-count" aria-live="polite">
                {total === 0 ? 'Nenhum alerta para auditar' : `${auditados} de ${total} ${total === 1 ? 'alerta auditado' : 'alertas auditados'}`}
              </span>
            )}
            <a className="adm-au-ext" href={analiseUrl(analiseId)} target="_blank" rel="noopener noreferrer">
              Abrir no analisador <span aria-hidden="true">↗</span>
              <span className="adm-sr-only">(abre em nova aba)</span>
            </a>
            {fechando && <span className="adm-au-closing" role="status">Salvando as decisões; o modal fecha quando terminar.</span>}
          </div>
          <button type="button" className="adm-btn is-ghost adm-au-close-btn" onClick={() => void fechar()} aria-disabled={fechando || undefined}>
            {fechando ? (
              <>
                <Loader2 size={16} className="is-spinning" aria-hidden="true" /> Salvando…
              </>
            ) : 'Fechar'}
          </button>
        </>
      )}
    >
      <dl className="adm-au-grid">
        <div><dt>Aluno</dt><dd>{aluno}</dd></div>
        <div><dt>Treinamento</dt><dd>{treinamento}</dd></div>
        <div><dt>Turma</dt><dd>{cert ? TURMA_CERT : '—'}</dd></div>
        <div>
          <dt>Status de auditoria</dt>
          <dd>{auditoria ? <Badge tone={auditoria.tone}>{auditoria.label}</Badge> : '—'}</dd>
        </div>
      </dl>

      {playerEv && (
        <section className="adm-au-player" aria-labelledby={`${uid}-pl`} ref={playerRef}>
          <div className="adm-au-player-head">
            <h3 id={`${uid}-pl`}>
              {tipoLabel(playerEv.tipo)}
              <span>{['', papelDe(playerFaixa), fmtInstante(playerEv.instante)].filter((t, i) => i === 0 || t).join(' · ')}</span>
            </h3>
            <button type="button" className="adm-btn is-ghost is-sm" onClick={fecharPlayer}>Fechar vídeo</button>
          </div>
          {videoErro ? (
            <div className="adm-au-video-fail">
              {playerEv.miniatura ? <img src={playerEv.miniatura} alt="" /> : <span className="adm-au-thumb-ph is-lg"><VideoOff size={28} aria-hidden="true" /></span>}
              <p role="alert">{videoErro}</p>
            </div>
          ) : (
            <video
              key={playerEv.id}
              ref={videoRef}
              className="adm-au-video"
              src={`${apiBase()}/faixas/${encodeURIComponent(playerEv.faixaId)}/video`}
              controls
              playsInline
              preload="metadata"
              poster={playerEv.miniatura || undefined}
              onLoadedMetadata={irParaInstante}
              onError={() => setVideoErro('Não foi possível carregar o vídeo desta faixa. Ele pode ainda estar em processamento no analisador.')}
            />
          )}
        </section>
      )}

      {loading && !detalhe ? (
        <LoadingState label="Carregando a análise…" />
      ) : erro && !detalhe ? (
        <div className="adm-empty adm-au-state" role="alert">
          <strong>Não foi possível carregar a análise.</strong>
          <span>{erro}</span>
          <button type="button" className="adm-rc-btn-outline adm-an-refresh-btn" style={{ marginTop: '1rem' }} onClick={() => void carregar()}>
            <RefreshCw size={16} strokeWidth={2} aria-hidden="true" />
            Tentar novamente
          </button>
        </div>
      ) : total === 0 ? (
        <div className="adm-empty adm-au-state">
          <strong>Nenhum alerta nesta análise.</strong>
          {auditoria?.label === 'Em análise' && <span>A análise ainda está em andamento; os alertas aparecem quando ela terminar.</span>}
        </div>
      ) : (
        <section className="adm-au-alerts" aria-label="Alertas da análise">
          <div className="adm-au-head" aria-hidden="true">
            <span />
            <span>Motivo</span>
            <span>Ação</span>
          </div>
          <ul className="adm-au-list">
            {eventos.map((ev) => {
              const faixa = detalhe?.faixas.find((f) => f.id === ev.faixaId);
              const titulo = tipoLabel(ev.tipo);
              const instante = fmtInstante(ev.instante);
              const st = STATUS_CHIP[ev.status] ?? { label: ev.status || '—', tone: 'muted' as Tone };
              const grav = GRAVIDADE_CHIP[ev.gravidade];
              const saving = !!salvando[ev.id];
              const titleId = `${uid}-t-${ev.id}`;
              const thumb = ev.miniatura ? <img src={ev.miniatura} alt="" loading="lazy" /> : <span className="adm-au-thumb-ph"><VideoOff size={20} aria-hidden="true" /></span>;
              return (
                <li key={ev.id} className={`adm-au-item${playerId === ev.id ? ' is-playing' : ''}`} aria-labelledby={titleId}>
                  <div className="adm-au-cell-alerta">
                    {faixa ? (
                      <button
                        type="button"
                        className="adm-au-thumb"
                        onClick={(e) => abrirPlayer(ev, e.currentTarget)}
                        aria-label={`Ver vídeo do alerta "${titulo}" em ${instante}`}
                        title="Ver o trecho no vídeo"
                      >
                        {thumb}
                        <span className="adm-au-play" aria-hidden="true"><Play size={14} strokeWidth={2.5} /></span>
                      </button>
                    ) : (
                      <span className="adm-au-thumb is-static" title="Vídeo da faixa indisponível">{thumb}</span>
                    )}
                    <div className="adm-au-info">
                      <p className="adm-au-title" id={titleId}>{titulo}</p>
                      <div className="adm-au-chips">
                        <span className="adm-au-time">{instante}</span>
                        {faixa && <span className="adm-au-chip">{papelDe(faixa)}</span>}
                        {grav && <Badge tone={grav.tone}>{grav.label}</Badge>}
                        <Badge tone={st.tone}>{st.label}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="adm-au-cell-motivo">
                    <p>{ev.observacao || ev.motivo || 'Sem descrição do alerta.'}</p>
                    {ev.motivo && ev.observacao && ev.motivo !== ev.observacao && (
                      <p className="adm-au-why"><span>Por quê:</span> {ev.motivo}</p>
                    )}
                  </div>
                  <div className="adm-au-cell-acao">
                    <span className="adm-au-select">
                      <select
                        ref={(el) => {
                          if (el) selects.current.set(ev.id, el);
                          else selects.current.delete(ev.id);
                        }}
                        value={ACOES.some((a) => a.value === ev.status) ? ev.status : ''}
                        disabled={saving}
                        aria-disabled={fechando || undefined}
                        aria-label={`Ação para o alerta "${titulo}" em ${instante}`}
                        aria-describedby={erroLinha[ev.id] ? `${titleId}-err` : undefined}
                        onChange={(e) => decidir(ev, e.target.value as StatusEvento, e.currentTarget)}
                      >
                        {!ACOES.some((a) => a.value === ev.status) && <option value="" disabled>—</option>}
                        {ACOES.map((a) => (
                          <option key={a.value} value={a.value}>{a.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
                    </span>
                    {saving && (
                      <span className="adm-au-saving" role="status">
                        <Loader2 size={13} className="is-spinning" aria-hidden="true" /> Salvando…
                      </span>
                    )}
                    {erroLinha[ev.id] && <span className="adm-au-row-err" id={`${titleId}-err`} role="alert">{erroLinha[ev.id]}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Modal>
  );
};

export default AuditoriaDialog;
