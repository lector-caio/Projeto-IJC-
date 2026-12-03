import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, BookOpen, ChevronLeft, Check, CheckCircle2, ChevronDown, ChevronRight, ClipboardCheck, ClipboardList, Clock, FileText, Heart, Mail, Menu, Play, PlayCircle, Lock, Shield, Sparkles, Upload, Users, Video, X } from 'lucide-react';
import { IjcShell, URL_VITRINE, corDoModulo, urlSemana, useIjc } from './IjcShell';
import { FormularioIJC } from './FormularioIJC';
import { QuestionarioIJC, type QuizNav } from './QuestionarioIJC';
import {
  GUIAS,
  MANUAIS,
  MODULOS,
  PERFIS,
  QUIZ_ACESSO,
  SEMANAS,
  carregarSemana,
  microaulasDaSemana,
  moduloDaSemana,
  nomeAmigavel,
  resumoDaSemana,
  type DadosSemana,
  type Perfil,
  type RefMaterial,
} from '../../data/ijc/jornada';
import { formulariosDaSemana, formulariosVisiveis, minutosEstimados, semAcaoNaSemana, statusDaSemana, temMateriais, temQuestoes, type ItemFormulario, type StatusSemana } from './semanaUtil';
import './semana.css';
import { registrarLog } from './termos';
import { avisarEnvio, novoAviso } from './notificacoes';
import { familiaAtual } from '../../lib/ijcContexto';
import { familia as lerFamilia, registrarEnvio, semanaLiberada, dataDoEnvio, ULTIMA_SEMANA_ABERTA } from './base';

type Aba = 'descricao' | 'resumo' | 'desempenho';

type GrupoId = ItemFormulario['acesso']['grupo'] | 'recebidos';
const GRUPOS: { id: GrupoId; titulo: string; texto: string; Icone: typeof Heart }[] = [
  { id: 'familia', titulo: 'Para a família', texto: 'Preenchidos pelo cuidador principal.', Icone: Heart },
  { id: 'recebidos', titulo: 'Enviados pela multiplicadora', texto: 'Aparecem para a família depois que a multiplicadora preenche.', Icone: Mail },
  { id: 'equipe', titulo: 'Para a equipe', texto: 'Multiplicadora e supervisor técnico.', Icone: Users },
  { id: 'avaliador', titulo: 'Para o avaliador', texto: 'Aplicados pelo avaliador nos marcos T0, T1 e T2.', Icone: ClipboardCheck },
  { id: 'supervisor', titulo: 'Só para o supervisor', texto: 'Restrito ao supervisor técnico.', Icone: Shield },
];

const notaTexto = (r: RefMaterial) => (r.nota === 'continua' ? 'Continuação' : r.nota === 'retomada' ? 'Retomada' : r.nota === 'consulta' ? 'Para consulta' : 'Novo nesta semana');

function MiniAula({ n }: { n: number }) {
  return (
    <svg className="fundo" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx={260 - (n % 5) * 14} cy="40" r="70" fill="#FFFFFF" opacity="0.14" />
      <circle cx="40" cy="170" r="60" fill="#FFFFFF" opacity="0.1" />
      <circle cx={250} cy={130 + (n % 3) * 6} r="22" fill="#FFFFFF" opacity="0.28" />
      <path d="M24 46 C 44 34, 64 58, 84 46 S 124 34, 144 46" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.45" />
    </svg>
  );
}

function EnvioVideo() {
  const { progresso, marcar } = useIjc();
  const [arquivo, setArquivo] = useState<string | null>(null);
  const id = 's06-envio-video-familiar';
  const enviado = progresso[id] === 'enviado';
  return (
    <div className="ijc-card ijc-video-envio" style={{ marginBottom: 16 }}>
      <span className="ic">
        <Video size={26} aria-hidden="true" />
      </span>
      <div>
        <h4 style={{ fontSize: 18 }}>Envio do vídeo familiar (opcional)</h4>
        <p style={{ fontSize: 14, color: 'var(--texto-2)', marginTop: 4 }}>
          Grave um momento da rotina com a pessoa autista e envie antes do encontro da Semana 7. O vídeo aparece só para a
          equipe de pesquisa (multiplicadora e supervisor). A recusa não muda nada na participação.
        </p>
        {(arquivo || enviado) && (
          <p style={{ fontSize: 14, fontWeight: 600, color: '#11643A', marginTop: 8 }}>
            <CheckCircle2 size={15} aria-hidden="true" style={{ verticalAlign: -3, marginRight: 6 }} />
            {arquivo ? `${arquivo} selecionado` : 'Vídeo marcado como enviado'} (protótipo: o arquivo não sai do seu computador).
          </p>
        )}
      </div>
      <label className="ijc-btn ijc-btn--sec ijc-btn--pq" style={{ cursor: 'pointer' }}>
        <Upload size={16} aria-hidden="true" /> Escolher vídeo
        <input
          type="file"
          accept="video/*"
          className="ijc-sr"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setArquivo(f.name);
              marcar(id, 'enviado');
              const fam = familiaAtual();
              registrarEnvio(fam, id, false);
              novoAviso({ para: 'multiplicador', familia: fam, texto: `A família ${lerFamilia(fam)?.nome ?? ''} enviou o vídeo familiar.`, href: `/ijc/semana/6?familia=${fam}` });
            }
          }}
        />
      </label>
    </div>
  );
}

type AbaTela = 'descricao' | 'resumo' | 'desempenho' | 'material';

/** Abas sob o conteúdo aberto em tela cheia (mesmo desenho do treinamento da trilha). */
function AbasTela({ n, meta, titulo, tipo, item, quiz, status, enviados, totalItens, pct, concluidas, comAcao, aulas, perfil }: {
  n: number;
  meta: (typeof SEMANAS)[number];
  titulo: string;
  tipo: string;
  item?: ItemFormulario;
  quiz?: { id: string; questoes: number; aulas: string[] };
  status?: string;
  enviados: number;
  totalItens: number;
  pct: number;
  concluidas: number;
  comAcao: number;
  aulas: { n: number; titulo: string }[];
  perfil: Perfil;
  key?: string;
}) {
  const [aba, setAba] = useState<AbaTela>('descricao');
  const faixa = React.useRef<HTMLDivElement>(null);
  const quem = (ids: readonly string[]) => ids.map((p) => PERFIS.find((x) => x.id === p)?.rotulo ?? p).join(' ou ');
  const idItem = item?.id ?? quiz?.id;
  const envio = idItem ? dataDoEnvio(familiaAtual(), idItem) : undefined;
  const minutos = item ? minutosEstimados(item.campos) : quiz ? Math.max(3, Math.round(quiz.questoes * 0.8)) : 0;
  const material = temMateriais(n, perfil);
  const abas: { id: AbaTela; rotulo: string }[] = [
    { id: 'descricao', rotulo: 'Descrição' },
    { id: 'resumo', rotulo: 'Resumo' },
    { id: 'desempenho', rotulo: 'Desempenho' },
    ...(material ? [{ id: 'material' as const, rotulo: 'Material complementar' }] : []),
  ];
  const stTxt = status === 'enviado' ? 'Concluído' : status === 'rascunho' ? 'Em andamento' : 'Não iniciado';
  return (
    <section className="sw-tabs">
      <h2 className="sw-tabs__tit">{titulo}</h2>
      <div className="sw-tabs__wrap">
        <button type="button" className="sw-tabs__nav" aria-label="Aba anterior" onClick={() => faixa.current?.scrollBy({ left: -220, behavior: 'smooth' })}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <div className="sw-tabs__abas" role="tablist" aria-label="Detalhes do conteúdo" ref={faixa}>
          {abas.map((a) => (
            <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} onClick={() => setAba(a.id)}>
              {a.rotulo}
            </button>
          ))}
        </div>
        <button type="button" className="sw-tabs__nav" aria-label="Próxima aba" onClick={() => faixa.current?.scrollBy({ left: 220, behavior: 'smooth' })}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="sw-tabs__corpo" role="tabpanel">
        {aba === 'descricao' && (
          <>
            <p>
              {tipo === 'Avaliação'
                ? `Questões da Semana ${n} (${meta.tema}). ${quiz?.aulas.join(' · ') ?? ''}`
                : `${titulo} faz parte da Semana ${n} · ${meta.tema}.`}
            </p>
            {item && (
              <p>
                Quem preenche: <b>{quem(item.acesso.preenche)}</b>.{item.acesso.nota ? ` ${item.acesso.nota}` : ''}
              </p>
            )}
            <p>Suas respostas são salvas automaticamente e você pode voltar depois para continuar de onde parou.</p>
          </>
        )}
        {aba === 'resumo' && (
          <div className="sw-tabs__grade">
            <div><small>Status</small><b>{stTxt}</b></div>
            <div><small>{quiz ? 'Perguntas' : 'Campos'}</small><b>{quiz ? quiz.questoes : item?.campos ?? 0}</b></div>
            <div><small>Tempo estimado</small><b>{minutos} min</b></div>
            <div><small>Entregue em</small><b>{envio ? new Date(envio).toLocaleDateString('pt-BR') : '—'}</b></div>
          </div>
        )}
        {aba === 'desempenho' && (
          <>
            <div className="sw-tabs__grade">
              <div><small>Itens da semana</small><b>{enviados}/{totalItens}</b></div>
              <div><small>Progresso da semana</small><b>{pct}%</b></div>
              <div><small>Semanas concluídas</small><b>{concluidas}/{comAcao}</b></div>
            </div>
            <div className="sw-barra sw-barra--escura" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <span style={{ width: `${pct}%` }} />
            </div>
          </>
        )}
        {aba === 'material' && (
          <ul className="sw-tabs__lista">
            {aulas.map((a) => (<li key={`a${a.n}`}><i>Microaula</i>{a.titulo}</li>))}
            {meta.guias.map((r) => (<li key={`g${r.n}`}><i>Guia</i>{r.titulo ?? GUIAS[r.n]}</li>))}
            {meta.manuais.map((r) => (<li key={`m${r.n}`}><i>Manual</i>{MANUAIS[r.n]}</li>))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* Arquivos de exemplo do protótipo, até os materiais reais ficarem prontos (mesmo leitor do treinamento da Lector). */
const PDF_EXEMPLO = '/assistir-treinamento/uploads/manual-minha-area.pdf';
const VIDEO_EXEMPLO = '/lector-completo.mp4';

/** Microaula (vídeo) ou guia/manual (PDF) aberto dentro do treinamento, no leitor em tela cheia como o da Lector. */
function VisorMaterial({ item }: { item: { nome: string; tipo: string; num?: number }; key?: string }) {
  return item.tipo === 'Microaula' ? (
    <video className="sw-visor sw-visor--video" src={VIDEO_EXEMPLO} controls playsInline preload="metadata" title={item.nome} />
  ) : (
    <iframe className="sw-visor sw-visor--pdf" src={`${PDF_EXEMPLO}#toolbar=1&navpanes=1&view=FitH`} title={item.nome} />
  );
}

function Conteudo({ n }: { n: number; key?: number }) {
  const { perfil, progresso, marcar } = useIjc();
  const meta = SEMANAS.find((s) => s.n === n)!;
  const modulo = moduloDaSemana(n);
  const corHero = meta.marco ? MODULOS.find((m) => m.id === 't1')! : modulo;
  const aulas = microaulasDaSemana(n);
  const forms = useMemo(() => formulariosDaSemana(n), [n]);
  const quizResumo = resumoDaSemana(n).quiz;
  const [aba, setAba] = useState<Aba>('descricao');
  const [dados, setDados] = useState<DadosSemana | null>(null);
  const [erro, setErro] = useState(false);
  const [aberto, setAberto] = useState<string | null>(() => new URLSearchParams(window.location.search).get('form'));

  useEffect(() => {
    let vivo = true;
    setDados(null);
    carregarSemana(n)
      .then((d) => vivo && setDados(d))
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
    };
  }, [n]);

  const abrir = useCallback((id: string | null) => {
    setAberto(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('form', id);
    else url.searchParams.delete('form');
    window.history.replaceState(null, '', url.toString());
  }, []);

  // O que cada perfil vê vem do documento "0. Jornada TI" da semana: questões e materiais são só do participante.
  const ehFamilia = perfil === 'familia';
  const visiveis = formulariosVisiveis(n, perfil, progresso);
  const quizVisivel = !!quizResumo && temQuestoes(n, perfil);
  const semAcao = semAcaoNaSemana(n, perfil, progresso);
  const enviados = [...visiveis.map((f) => f.id), ...(quizVisivel && quizResumo ? [quizResumo.id] : [])].filter((id) => progresso[id] === 'enviado').length;
  const totalItens = visiveis.length + (quizVisivel ? 1 : 0);
  const concluida = progresso[`semana-${n}`] === 'enviado';
  const anterior = n > 0 ? n - 1 : null;
  const proxima = n < 25 ? n + 1 : null;
  const materiais = temMateriais(n, perfil) ? aulas.length + meta.guias.length + meta.manuais.length : 0;
  // A família só abre as semanas já liberadas (a próxima libera quando ela conclui a atual).
  const liberada = ehFamilia ? semanaLiberada(familiaAtual()) : ULTIMA_SEMANA_ABERTA;
  const bloqueada = n > liberada;
  // Entregou tudo da semana: a semana conta como concluída (e libera a próxima).
  useEffect(() => {
    if (ehFamilia && !bloqueada && totalItens > 0 && enviados === totalItens && !concluida) marcar(`semana-${n}`, 'enviado');
  }, [ehFamilia, bloqueada, totalItens, enviados, concluida, marcar, n]);

  const formAberto = aberto && dados ? dados.formularios.find((f) => f.id === aberto) : undefined;
  const itemAberto = aberto ? forms.find((f) => f.id === aberto) : undefined;
  const quizAberto = aberto && dados?.quiz && dados.quiz.id === aberto ? dados.quiz : undefined;

  /* ── Guia: próximo passo da semana ── */
  const pendentes = [
    ...visiveis.filter((f) => progresso[f.id] !== 'enviado').map((f) => ({ id: f.id, nome: nomeAmigavel(f.nome), tipo: 'Formulário' })),
    ...(quizVisivel && quizResumo && progresso[quizResumo.id] !== 'enviado' ? [{ id: quizResumo.id, nome: `Questões da semana ${n}`, tipo: 'Questões' }] : []),
  ];
  const proximo = pendentes[0];
  const pct = totalItens ? Math.round((enviados / totalItens) * 100) : concluida ? 100 : 0;
  const [sidebarAberta, setSidebarAberta] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth > 1000;
    }
    return true;
  });
  const [ladoTelaAberto, setLadoTelaAberto] = useState(true);
  const [navInterna, setNavInterna] = useState<QuizNav | null>(null);
  const [modAberto, setModAberto] = useState<Record<string, boolean>>({ [`s${n}`]: true });
  const status = (id: string) => progresso[id];
  const bolinha = (st?: string) => (
    <span className={`sw-dot${st === 'enviado' ? ' is-ok' : st === 'rascunho' ? ' is-and' : ''}`} aria-hidden="true">
      {st === 'enviado' && <Check size={11} strokeWidth={3} />}
    </span>
  );
  const irPara = (id: string) => {
    if (typeof window !== 'undefined' && window.innerWidth <= 1000) {
      setSidebarAberta(false);
    }
    setAba('descricao');
    abrir(id);
  };
  /* "Deseja continuar de onde parou?": ao entrar numa semana já iniciada, uma vez por sessão. */
  const chaveRetomar = `ijc-retomar-${familiaAtual()}-${n}`;
  const retomar = pendentes.find((p) => status(p.id) === 'rascunho') ?? proximo;
  const [perguntaRetomar, setPerguntaRetomar] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (new URLSearchParams(window.location.search).get('form')) return false;
    return !sessionStorage.getItem(chaveRetomar);
  });
  const mostrarRetomar = perguntaRetomar && ehFamilia && !bloqueada && !aberto && !!retomar && (enviados > 0 || pendentes.some((p) => status(p.id) === 'rascunho'));
  const respondeRetomar = (continuar: boolean) => {
    sessionStorage.setItem(chaveRetomar, '1');
    setPerguntaRetomar(false);
    if (continuar && retomar) irPara(retomar.id);
  };
  /* Itens do treinamento da semana: conteúdos (microaulas, guias, manuais em PDF), formulários e a avaliação. */
  type ItemLista = { id: string; nome: string; tipo: string; num?: number; nota?: string };
  const itensMaterial: ItemLista[] = temMateriais(n, perfil)
    ? [
        ...aulas.map((a) => ({ id: `micro-${a.n}`, nome: a.titulo, tipo: 'Microaula', num: a.n })),
        ...meta.guias.map((r) => ({ id: `guia-${r.n}`, nome: `Guia ${String(r.n).padStart(2, '0')} · ${r.titulo ?? GUIAS[r.n]}`, tipo: 'Guia', num: r.n, nota: notaTexto(r) })),
        ...meta.manuais.map((r) => ({ id: `manual-${r.n}`, nome: `Manual ${String(r.n).padStart(2, '0')} · ${MANUAIS[r.n]}`, tipo: 'Manual', num: r.n, nota: notaTexto(r) })),
      ]
    : [];
  const itensLista: ItemLista[] = [
    ...itensMaterial,
    ...visiveis.map((f) => ({
      id: f.id,
      nome: nomeAmigavel(f.nome),
      tipo: /^(tcle|tale|termo de uso)/i.test(f.nome) ? 'Termo' : f.acesso.preenche.includes(perfil) ? 'Formulário' : 'Documento',
    })),
    ...(quizVisivel && quizResumo ? [{ id: quizResumo.id, nome: 'Questões da semana', tipo: 'Avaliação' }] : []),
  ];
  /* Fluxo de navegação entre itens (anterior / próximo), como no treinamento */
  const fluxo = itensLista.map((x) => ({ id: x.id, nome: x.nome }));
  const pos = aberto ? fluxo.findIndex((x) => x.id === aberto) : -1;
  const itemProx = pos >= 0 ? fluxo[pos + 1] : undefined;
  const itemAnt = pos > 0 ? fluxo[pos - 1] : undefined;
  const itemMaterial = aberto ? itensMaterial.find((x) => x.id === aberto) : undefined;
  // Com as perguntas (ou as etapas de um formulário) abertas, as setas laterais andam entre elas; no fim voltam a andar entre os conteúdos.
  const acaoAnt = navInterna?.voltar ?? (itemAnt ? () => irPara(itemAnt.id) : undefined);
  const acaoProx = navInterna ? navInterna.avancar ?? undefined : itemProx ? () => irPara(itemProx.id) : undefined;
  const rotAnt = navInterna?.voltar ? { t: navInterna.rotuloVoltar ?? 'Pergunta anterior', n: navInterna.nomeVoltar } : itemAnt ? { t: 'Conteúdo anterior', n: itemAnt.nome } : null;
  const rotProx = navInterna ? (navInterna.avancar ? { t: navInterna.rotuloAvancar, n: navInterna.nomeAvancar } : null) : itemProx ? { t: 'Próximo conteúdo', n: itemProx.nome } : null;
  const abrirTreinamento = () => {
    const alvo = proximo?.id ?? itensLista[0]?.id;
    if (alvo) irPara(alvo);
  };
  const iconeTipo = (tipo: string) => (tipo === 'Microaula' ? <PlayCircle size={15} aria-hidden="true" /> : tipo === 'Guia' || tipo === 'Manual' ? <BookOpen size={15} aria-hidden="true" /> : tipo === 'Termo' ? <Shield size={15} aria-hidden="true" /> : tipo === 'Avaliação' ? <Sparkles size={15} aria-hidden="true" /> : tipo === 'Formulário' ? <ClipboardList size={15} aria-hidden="true" /> : <FileText size={15} aria-hidden="true" />);
  const linhaItem = (it: ItemLista) => {
    const sts = status(it.id);
    const p = sts === 'enviado' ? 100 : sts === 'rascunho' ? 50 : 0;
    const ativo = !!aberto && it.id === aberto;
    const material = ['Microaula', 'Guia', 'Manual'].includes(it.tipo);
    const stCls = sts === 'enviado' ? 'approved' : sts === 'rascunho' ? 'progress' : 'muted';
    return (
      <div key={it.id} className={`conteudo${ativo ? ' active' : ''}${sts === 'enviado' ? ' checked' : ''}`} role="button" tabIndex={0} aria-current={ativo ? 'true' : undefined} onClick={() => irPara(it.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); irPara(it.id); } }}>
        <div className={`ctico ctico--${it.tipo.toLowerCase()}`}>{iconeTipo(it.tipo)}</div>
        <div className="cc-mid">
          {!material && <div className="pa">
            <span className="pa-item" style={{ ['--pct' as string]: p }}>
              <span className="lab" title={`Progresso: ${p}%`}>P</span>
              <span className="pa-pie">{p}%</span>
            </span>
          </div>}
          <div className="cc-name" title={it.nome}>{it.nome}</div>
          <div className="cc-type">{it.tipo}</div>
          {!material && <div className="cc-meta-row"><div className={`cc-status ${stCls}`}>{sts === 'enviado' ? 'Concluído' : sts === 'rascunho' ? 'Em andamento' : 'Não iniciado'}</div></div>}
        </div>
      </div>
    );
  };
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 2600);
    return () => window.clearTimeout(t);
  }, [aviso]);
  const listaRef = React.useRef<HTMLElement>(null);
  useEffect(() => {
    const el = listaRef.current?.querySelector<HTMLElement>('.sw-et.is-atual');
    if (el && listaRef.current) listaRef.current.scrollTop = Math.max(0, el.offsetTop - 70);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const concluidas = SEMANAS.filter((x) => statusDaSemana(x.n, perfil, progresso) === 'concluida').length;
  const comAcao = SEMANAS.filter((x) => statusDaSemana(x.n, perfil, progresso) !== 'semacao').length;

  const linha = (f: ItemFormulario, apagado = false) => {
    const st = status(f.id);
    const quem = f.acesso.preenche.map((p) => PERFIS.find((x) => x.id === p)!.curto).join(' ou ');
    return (
      <button key={f.id} type="button" className="sw-linha" onClick={() => abrir(f.id)} aria-label={`Abrir ${nomeAmigavel(f.nome)}`}>
        {bolinha(st)}
        <span className="sw-linha__txt">
          <b>{nomeAmigavel(f.nome)}</b>
          <small>
            {f.campos} campos · ≈ {minutosEstimados(f.campos)} min · Preenche: {quem}
          </small>
        </span>
        <span className={`sw-chip${st === 'enviado' ? ' is-ok' : st === 'rascunho' ? ' is-and' : ''}`}>
          {ehFamilia ? (!f.acesso.preenche.includes('familia') ? 'Pronto para ler' : st === 'enviado' ? 'Entregue' : st === 'rascunho' ? 'Em preenchimento' : apagado ? 'Só consulta' : 'Não iniciado') : st === 'enviado' ? 'Preenchido' : 'Pendente'}
        </span>
        <ChevronRight size={18} aria-hidden="true" className="sw-linha__seta" />
      </button>
    );
  };

  return (
    <div className={`sw${!sidebarAberta ? ' is-recolhido' : ''}`} style={corDoModulo(modulo)}>
      {/* ───────── Menu lateral: jornada, semanas e formulários ───────── */}
      <aside className={`sw-lado sd-scope${sidebarAberta ? ' is-aberto' : ''}`} aria-label="Semanas da jornada">
        <div className="sd-head">
          <button type="button" className="sd-close" onClick={() => setSidebarAberta(false)} aria-label="Recolher menu lateral" title="Recolher menu lateral">
            <X size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
        <div className="sd-prog">
          <div className="pm">
            <div className="pt"><span>Progresso da jornada</span><b>{Math.round((concluidas / Math.max(1, comAcao)) * 100)}%</b></div>
            <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((concluidas / Math.max(1, comAcao)) * 100)}><i style={{ width: `${Math.round((concluidas / Math.max(1, comAcao)) * 100)}%` }} /></div>
          </div>
        </div>

        <nav className="sd-etapas" ref={listaRef} aria-label="Semanas da jornada">
          {SEMANAS.map((sm) => {
            const st: StatusSemana = statusDaSemana(sm.n, perfil, progresso);
            const atual = sm.n === n;
            const bloq = sm.n > liberada;
            const sem = st === 'semacao';
            const aberta = atual && !!modAberto[`s${sm.n}`];
            const feita = st === 'concluida' && !bloq;
            const rotuloStatus = bloq ? 'Bloqueada · não iniciada' : sem ? 'Sem ação nesta semana' : st === 'concluida' ? 'Concluída' : st === 'andamento' ? 'Em andamento' : 'Não iniciada';
            const cab = (
              <>
                <div className="node">{bloq ? <Lock size={13} aria-hidden="true" /> : sm.n}</div>
                <div className="eh-mid">
                  <div className="name">Semana {sm.n} · {sm.tema}</div>
                  <div className={`eh-date${sem || bloq ? ' none' : ''}`}><Clock size={12} aria-hidden="true" />{rotuloStatus}</div>
                </div>
                <span className="chev"><ChevronDown size={14} aria-hidden="true" /></span>
              </>
            );
            return (
              <div key={sm.n} className={`etapa${feita ? ' done' : ''}${aberta ? ' open' : ''}${bloq ? ' locked' : ''}`}>
                {atual ? (
                  <button type="button" className="etapa-h" aria-expanded={aberta} onClick={() => setModAberto((o) => ({ ...o, [`s${sm.n}`]: !aberta }))}>{cab}</button>
                ) : (
                  <a className="etapa-h" href={bloq ? undefined : urlSemana(sm.n)} aria-disabled={bloq || undefined}>{cab}</a>
                )}
                {aberta && !sem && !bloqueada && (
                  <div className="etapa-body">
                    <div className={`conteudo${aberto ? ' active' : ''}${pct === 100 ? ' checked' : ''}`} role="button" tabIndex={0} onClick={abrirTreinamento} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirTreinamento(); } }}>
                      <div className="ctico ctico--treinamento"><PlayCircle size={15} aria-hidden="true" /></div>
                      <div className="cc-mid">
                        <div className="pa">
                          <span className="pa-item" style={{ ['--pct' as string]: pct }}>
                            <span className="lab" title={`Progresso: ${pct}%`}>P</span>
                            <span className="pa-pie">{pct}%</span>
                          </span>
                        </div>
                        <div className="cc-name">Semana {n} · {meta.tema}</div>
                        <div className="cc-type">Treinamento</div>
                        <div className="cc-meta-row"><div className={`cc-status ${pct === 100 ? 'approved' : pct > 0 ? 'progress' : 'muted'}`}>{pct === 100 ? 'Concluído' : pct > 0 ? 'Em andamento' : 'Não iniciado'}</div></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
      {sidebarAberta && <button type="button" className="sw-veu" aria-label="Fechar menu" onClick={() => setSidebarAberta(false)} />}

      {/* ───────── Área principal ───────── */}
      <div className="sw-main">
        <header className="sw-barra-topo">
          <button type="button" className="sw-menu-btn" onClick={() => setSidebarAberta(true)} aria-label="Abrir menu das semanas" title="Abrir menu das semanas">
            <Menu size={20} aria-hidden="true" />
          </button>
          <a className="sw-voltar" href={URL_VITRINE} aria-label="Voltar para a vitrine">
            <ArrowLeft size={18} aria-hidden="true" />
          </a>
          <nav className="sw-migalha" aria-label="Você está em">
            <a href={URL_VITRINE}>Vitrine IJC</a>
            <span aria-hidden="true">›</span>
            <strong>Semana {n}</strong>
          </nav>
        </header>

        {aberto && (
          <div className={`sw-tela${!ladoTelaAberto ? ' is-recolhido' : ''}`} role="dialog" aria-label="Conteúdo aberto">
          <div className="sw-tela__topo">
            {!ladoTelaAberto && (
              <button type="button" className="sw-menu-btn sw-tela__menu" onClick={() => setLadoTelaAberto(true)} aria-label="Abrir menu lateral" title="Abrir menu lateral">
                <Menu size={20} aria-hidden="true" />
              </button>
            )}
            <button type="button" className="sw-tela__voltar" onClick={() => abrir(null)}>
              <ArrowLeft size={16} aria-hidden="true" /> Voltar para a semana
            </button>
            <strong>{formAberto ? nomeAmigavel(formAberto.nome) : quizAberto ? `Questões da semana ${n}` : itemMaterial ? itemMaterial.nome : 'Carregando…'}</strong>
            <div className="sw-tela__nav-top">
              <button type="button" aria-label={rotAnt?.t ?? 'Conteúdo anterior'} disabled={!acaoAnt} onClick={() => acaoAnt?.()}>
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button type="button" aria-label={rotProx?.t ?? 'Próximo conteúdo'} disabled={!acaoProx} onClick={() => acaoProx?.()}>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="sw-setas" aria-hidden={!acaoAnt && !acaoProx && !navInterna}>
            <button type="button" className="sw-seta sw-seta--ant" aria-label={rotAnt?.t ?? 'Conteúdo anterior'} disabled={!acaoAnt} onClick={() => acaoAnt?.()}>
              <ChevronLeft size={22} aria-hidden="true" />
              {rotAnt && (
                <span className="sw-seta__prev">
                  <ChevronLeft size={45} aria-hidden="true" />
                  <span className="sw-seta__txt">
                    <small>{rotAnt.t}</small>
                    <b>{rotAnt.n}</b>
                  </span>
                </span>
              )}
            </button>
            <button type="button" className="sw-seta sw-seta--prox" aria-label={rotProx?.t ?? 'Próximo conteúdo'} disabled={!acaoProx} onClick={() => acaoProx?.()}>
              <ChevronRight size={22} aria-hidden="true" />
              {rotProx && (
                <span className="sw-seta__prev">
                  <ChevronRight size={45} aria-hidden="true" />
                  <span className="sw-seta__txt">
                    <small>{rotProx.t}</small>
                    <b>{rotProx.n}</b>
                  </span>
                </span>
              )}
            </button>
          </div>
          <div className="sw-tela__base">
          <aside className={`sw-tela__lado sd-scope${ladoTelaAberto ? '' : ' is-recolhido'}`} aria-label="Itens da semana">
            <div className="sd-head sd-head--titulo">
              <button type="button" className="sd-close" onClick={() => setLadoTelaAberto(false)} aria-label="Recolher menu lateral" title="Recolher menu lateral">
                <X size={20} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <h1>Semana {n} · {meta.tema}</h1>
            </div>
            <div className="sd-prog">
              <div className="pm">
                <div className="pt"><span>Progresso da semana</span><b>{pct}%</b></div>
                <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></div>
              </div>
            </div>
            <div className="conteudos">
              <div className="conteudos-lista">{itensLista.map(linhaItem)}</div>
            </div>
          </aside>
          <div className={`sw-tela__corpo${itemMaterial ? ' sw-tela__corpo--midia' : ''}`}>
          {itemMaterial && <VisorMaterial key={itemMaterial.id} item={itemMaterial} />}
          {!itemMaterial && <div className="sw-form-linha">
            {formAberto && itemAberto && <FormularioIJC key={formAberto.id} form={formAberto} semana={n} modulo={meta.marco ? corHero : modulo} acesso={itemAberto.acesso} onFechar={() => abrir(null)} proximo={itemProx} onProximo={itemProx ? () => irPara(itemProx.id) : undefined} registrarNav={setNavInterna} onEnviado={({ vals, form: fm }) => { const fam = familiaAtual(); registrarEnvio(fam, fm.id, perfil === 'multiplicadora' && itemAberto.acesso.preenche.includes('familia')); avisarEnvio({ form: fm, vals, autor: perfil === 'familia' ? 'cuidador' : perfil === 'multiplicadora' ? 'multiplicador' : perfil, semana: n, familia: fam, nomeFamilia: lerFamilia(fam)?.nome }); setAviso(`${nomeAmigavel(formAberto.nome)} enviado`); registrarLog('Enviou formulário', nomeAmigavel(formAberto.nome), `Semana ${n}: formulário finalizado e enviado.`); }} />}
            {quizAberto && <QuestionarioIJC key={quizAberto.id} quiz={quizAberto} semana={n} modulo={modulo} onFechar={() => abrir(null)} proximo={itemProx} onProximo={itemProx ? () => irPara(itemProx.id) : undefined} registrarNav={setNavInterna} />}
            {!formAberto && !quizAberto && !itemMaterial && !erro && <p className="sw-carregando">Carregando…</p>}
            {(formAberto || quizAberto) && <p className="sw-tela__legenda">{formAberto ? nomeAmigavel(formAberto.nome) : `Questões da semana ${n}`}</p>}
            {(formAberto || quizAberto) && (
              <AbasTela
                key={`abas-${aberto ?? ''}`}
                n={n}
                meta={meta}
                titulo={formAberto ? nomeAmigavel(formAberto.nome) : `Questões da semana ${n}`}
                tipo={itensLista.find((x) => x.id === aberto)?.tipo ?? ''}
                item={itemAberto}
                quiz={quizAberto ? quizResumo ?? undefined : undefined}
                status={aberto ? status(aberto) : undefined}
                enviados={enviados}
                totalItens={totalItens}
                pct={pct}
                concluidas={concluidas}
                comAcao={comAcao}
                aulas={aulas}
                perfil={perfil}
              />
            )}
          </div>}
          </div>
          </div>
          </div>
        )}
        {mostrarRetomar && retomar && (
          <div className="sw-modal-fundo">
            <div className="sw-modal" role="dialog" aria-modal="true" aria-labelledby="sw-retomar-t">
              <h2 id="sw-retomar-t">Deseja continuar de onde parou?</h2>
              <p>Próximo passo: <b>{retomar.nome}</b></p>
              <div className="sw-modal__acoes">
                <button type="button" className="sw-btn sw-btn--sec" onClick={() => respondeRetomar(false)}>
                  Não: Acessar a semana desde o início
                </button>
                <button type="button" className="sw-btn" autoFocus onClick={() => respondeRetomar(true)}>
                  Sim: Continuar de onde parou
                </button>
              </div>
            </div>
          </div>
        )}
        {aviso && (
          <div className="sw-toast" role="status">
            <Check size={16} strokeWidth={3} aria-hidden="true" /> {aviso}
          </div>
        )}

        <div className="sw-conteudo" style={aberto ? { display: 'none' } : undefined}>
          {bloqueada ? (
            <section className="sw-semacao">
              <span className="sw-semacao__ic">
                <Lock size={26} aria-hidden="true" />
              </span>
              <small>{modulo.rotulo} · Semana {n}</small>
              <h1>Semana bloqueada</h1>
              <p>
                Esta semana está bloqueada e não foi iniciada. As semanas a partir da Semana {ULTIMA_SEMANA_ABERTA + 1} ainda não estão
                disponíveis. Por enquanto, a jornada vai até a Semana {liberada}.
              </p>
              <div className="sw-semacao__nav">
                <a className="sw-btn" href={urlSemana(liberada)}>
                  Ir para a Semana {liberada} <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </section>
          ) : semAcao ? (
            <section className="sw-semacao">
              <span className="sw-semacao__ic">
                <Clock size={26} aria-hidden="true" />
              </span>
              <small>{modulo.rotulo} · Semana {n}</small>
              <h1>Sem ação nesta semana</h1>
              <p>
                {perfil === 'familia'
                  ? 'Nesta semana não há nada para você ler nem preencher. Continue na próxima semana.'
                  : perfil === 'avaliador'
                    ? 'Você aplica os Instrumentos do Cuidador nas semanas 2, 16 e 23. Nesta semana não há nada para você.'
                    : 'Nesta semana o avaliador aplica os Instrumentos do Cuidador. Não há nada para a equipe fazer.'}
              </p>
              <div className="sw-semacao__nav">
                {anterior !== null && (
                  <a className="sw-btn sw-btn--sec" href={urlSemana(anterior)}>
                    <ArrowLeft size={15} aria-hidden="true" /> Semana {anterior}
                  </a>
                )}
                {proxima !== null && (
                  <a className="sw-btn" href={urlSemana(proxima)}>
                    Semana {proxima} <ArrowRight size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </section>
          ) : (
          <>
          {/* Cabeçalho da semana */}
          <section className="sw-cab">
            <div className="sw-cab__capa">
              <img src="/images/ijc/capa-jornada.svg" alt="Jornada IJC" />
            </div>
            <div className="sw-cab__txt">
              <h1>Jornada IJC · Método IJC de Suporte Familiar para TEA</h1>
              <p>por Instituto Jô Clemente</p>
            </div>
          </section>

          {/* Abas (igual ao treinamento da Lector): o conteúdo em si abre pelo menu lateral */}
          <div className="sw-abas" role="tablist" aria-label="Sobre a semana">
            {([['descricao', 'Descrição'], ['resumo', 'Resumo'], ['desempenho', 'Desempenho']] as const).map(([id, rotulo]) => (
              <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)}>
                {rotulo}
              </button>
            ))}
          </div>

          {erro && (
            <div className="sw-aviso" role="alert">
              Não deu para carregar os formulários desta semana. Recarregue a página para tentar de novo.
            </div>
          )}

          {aba === 'descricao' && (
            <section className="sw-bloco">
              <h2>Sobre a semana</h2>
              {meta.envioVideo && perfil === 'familia' && <EnvioVideo />}
              <p>
                Semana {n} · {meta.tema}. {modulo.rotulo} · {modulo.nome}.
              </p>
              {itensLista.length > 0 ? (
                <>
                  <p>No treinamento da semana, abra pelo menu lateral:</p>
                  <ul className="sw-tabs__lista">
                    {itensLista.map((it) => (<li key={it.id}><i>{it.tipo}</i>{it.nome}</li>))}
                  </ul>
                </>
              ) : (
                <p>
                  {meta.marco
                    ? 'Nesta semana o avaliador aplica os Instrumentos do Cuidador. Não há microaulas.'
                    : 'Nesta semana a família lê os termos e a equipe faz a recepção. As microaulas começam na Semana 1.'}
                </p>
              )}
            </section>
          )}

          {aba === 'resumo' && (
            <section className="sw-bloco">
              <h2>Resumo</h2>
              <div className="sw-tabs__grade">
                <div><small>Status</small><b>{concluida ? 'Concluída' : totalItens > 0 && enviados === totalItens ? 'Tudo entregue' : enviados ? 'Em andamento' : 'Não iniciada'}</b></div>
                <div><small>Itens entregues</small><b>{enviados}/{totalItens}</b></div>
                <div><small>Microaulas</small><b>{aulas.length}</b></div>
                <div><small>Tempo estimado</small><b>{minutosEstimados(visiveis.reduce((t, f) => t + f.campos, 0) + (quizVisivel && quizResumo ? quizResumo.questoes * 2 : 0))} min</b></div>
              </div>
              {meta.notaMateriais && <div className="sw-aviso" style={{ marginTop: 12 }}>{meta.notaMateriais}</div>}
            </section>
          )}

          {aba === 'desempenho' && (
            <section className="sw-bloco">
              <h2>Desempenho</h2>
              <div className="sw-tabs__grade">
                <div><small>Progresso da semana</small><b>{pct}%</b></div>
                <div><small>Itens entregues</small><b>{enviados}/{totalItens}</b></div>
                <div><small>Semanas concluídas</small><b>{concluidas}/{comAcao}</b></div>
              </div>
              <div className="sw-barra sw-barra--escura" style={{ margin: '14px 0' }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                <span style={{ width: `${pct}%`, background: 'var(--sw-rosa)' }} />
              </div>
              <ul className="sw-tabs__lista">
                {itensLista.map((it) => {
                  const s = status(it.id);
                  return (<li key={it.id}><i>{s === 'enviado' ? 'Concluído' : s === 'rascunho' ? 'Em andamento' : 'Não iniciado'}</i>{it.nome}</li>);
                })}
              </ul>
            </section>
          )}


          </>
          )}
        </div>
      </div>

    </div>
  );
}

export default function SemanaPage() {
  const { n } = useParams({ strict: false }) as { n?: string };
  const num = Math.min(25, Math.max(0, Number.parseInt(n ?? '0', 10) || 0));
  return (
    <IjcShell pagina="semana" limpo>
      <Conteudo key={num} n={num} />
    </IjcShell>
  );
}
