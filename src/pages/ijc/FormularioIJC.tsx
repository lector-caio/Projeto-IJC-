import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Info, Plus, PartyPopper, Printer, Save, Send, X } from 'lucide-react';
import { Painel } from './Painel';
import type { QuizNav } from './QuestionarioIJC';
import { RotuloRico, useIjc } from './IjcShell';
import { chaveDaFamilia, familiaAtual } from '../../lib/ijcContexto';
import { escoresDoInstrumento, nomeDaFamilia, respostaFicticia } from './base';
import { nomeAmigavel, PERFIS, type Acesso, type Campo, type Condicao, type Formulario, type Modulo, type Secao } from '../../data/ijc/jornada';

type Valor = string | string[] | boolean | undefined;
type Valores = Record<string, Valor>;

const ENTRADAS = new Set(['texto', 'data', 'hora', 'unica', 'multipla', 'confirmacao']);
const ROTULO_GENERICO = /^(aviso|orienta[cç][aã]o|mensagem|o que dizer|texto|instru|apresenta|nota|observa)/i;

const limpaOpcao = (o: string) => o.replace(/_{3,}/g, '').replace(/:\s*$/, '').trim();
const rotuloAviso = (r: string) => r.replace(/\s*\(\d+\)\s*$/, '').trim();
const vazio = (v: Valor) => v === undefined || v === '' || v === false || (Array.isArray(v) && v.length === 0);
const hoje = () => new Date().toISOString().slice(0, 10);
const agora = () => new Date().toTimeString().slice(0, 5);

function bate(c: Condicao, vals: Valores): boolean {
  const v = vals[c.campo];
  let ok = false;
  if (Array.isArray(v)) ok = v.some((x) => c.valores.includes(x));
  else if (typeof v === 'boolean') ok = v && c.valores.includes('__marcado__');
  else if (typeof v === 'string') ok = c.valores.includes(v);
  return c.negar ? !ok : ok;
}

export const secaoVisivel = (s: Secao, semana: number, vals: Valores) =>
  (!s.semanas || s.semanas.includes(semana)) && (!s.quando || bate(s.quando, vals));

export const campoVisivel = (c: Campo, vals: Valores) =>
  (!c.quando || bate(c.quando, vals)) && (!c.quandoAlgum || c.quandoAlgum.some((q) => bate(q, vals)));

/** Campos repetidos por um botão "Adicionar nova…": os da seção entre o botão anterior (ou o início) e este. */
function grupoDoBotao(sec: Secao, idx: number): Campo[] {
  let ini = 0;
  for (let i = idx - 1; i >= 0; i--) {
    if (sec.campos[i].tipo === 'botao') {
      ini = i + 1;
      break;
    }
  }
  return sec.campos.slice(ini, idx).filter((c) => ENTRADAS.has(c.tipo) || c.tipo === 'auto');
}

const ehRepeticao = (c: Campo) => /^adicionar/i.test(c.rotulo);

interface Rascunho {
  vals: Valores;
  copias: Record<string, number>;
  salvoEm?: string;
}

const chaveRascunho = (id: string) => chaveDaFamilia.rascunho(id);
const chaveResposta = (id: string) => chaveDaFamilia.resposta(id);
function lerResposta(id: string): { vals: Valores; copias: Record<string, number> } | null {
  try {
    const v = localStorage.getItem(chaveResposta(id));
    return v ? (JSON.parse(v) as { vals: Valores; copias: Record<string, number> }) : null;
  } catch {
    return null;
  }
}
function lerRascunho(id: string): Rascunho | null {
  try {
    const t = localStorage.getItem(chaveRascunho(id));
    return t ? (JSON.parse(t) as Rascunho) : null;
  } catch {
    return null;
  }
}

// ── Peças de campo ──────────────────────────────────────────────────────
function Aviso({ campo }: { campo: Campo; key?: string }) {
  const texto = campo.texto ?? [];
  const risco = campo.destaque === 'risco';
  const fones = texto.join(' ').match(/188|192/g);
  const rot = rotuloAviso(campo.rotulo);
  return (
    <div className={`ijc-aviso${risco ? ' ijc-aviso--risco' : ''}`} role={risco ? 'alert' : 'note'}>
      {risco ? <AlertTriangle size={20} aria-hidden="true" /> : <Info size={20} aria-hidden="true" />}
      <div>
        {rot && <b>{ROTULO_GENERICO.test(rot) ? rot : <RotuloRico texto={rot} />}</b>}
        {texto.map((t, i) => (
          <p key={i}>
            <RotuloRico texto={t.replace(/^["“]|["”]$/g, '')} />
          </p>
        ))}
        {risco && fones && (
          <div className="ijc-aviso__tel">
            {fones.includes('188') && <a href="tel:188">Ligar 188 · CVV</a>}
            {fones.includes('192') && <a href="tel:192">Ligar 192 · SAMU</a>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Texto fixo curto com rótulo próprio (ex.: "Semana · Semana 4 · Desenvolvimento…"): vira uma linha de informação. */
function Informacao({ campo }: { campo: Campo; key?: string }) {
  return (
    <div className="ijc-campo">
      <span className="ijc-legenda">
        <RotuloRico texto={campo.rotulo} />
      </span>
      <div className="ijc-chip" style={{ whiteSpace: 'normal', fontSize: 14, padding: '8px 14px' }}>
        {(campo.texto ?? []).join(' · ')}
      </div>
    </div>
  );
}

function CampoEntrada({
  campo,
  id,
  valor,
  onMuda,
  erro,
  carimbo,
}: {
  key?: string;
  campo: Campo;
  id: string;
  valor: Valor;
  onMuda: (v: Valor, extra?: Record<string, Valor>) => void;
  erro?: boolean;
  carimbo?: string;
}) {
  const htmlId = `campo-${id}`;
  const legenda = (
    <>
      <RotuloRico texto={campo.rotulo} />
      {campo.obrigatorio && (
        <span className="req" aria-hidden="true">
          *
        </span>
      )}
      {campo.ajuda && <span className="ajuda">{campo.ajuda}</span>}
    </>
  );
  const cls = `ijc-campo${erro ? ' ijc-campo--erro' : ''}`;
  const msgErro = erro && (
    <p className="ijc-campo__erro" role="alert">
      Responda este campo para enviar.
    </p>
  );

  if (campo.tipo === 'texto' || campo.tipo === 'auto' || campo.tipo === 'data' || campo.tipo === 'hora') {
    const auto = campo.tipo === 'auto';
    const tipoInput = campo.tipo === 'data' ? 'date' : campo.tipo === 'hora' ? 'time' : 'text';
    const longo = campo.tipo === 'texto' && !campo.curto;
    return (
      <div className={cls} id={htmlId}>
        <label htmlFor={`${htmlId}-in`}>{legenda}</label>
        {longo ? (
          <textarea id={`${htmlId}-in`} value={(valor as string) ?? ''} onChange={(e) => onMuda(e.target.value)} aria-required={campo.obrigatorio || undefined} aria-invalid={erro || undefined} />
        ) : (
          <input
            id={`${htmlId}-in`}
            type={tipoInput}
            value={(valor as string) ?? ''}
            readOnly={auto}
            placeholder={auto ? 'Preenchido automaticamente pela plataforma' : undefined}
            onChange={(e) => onMuda(e.target.value)}
            aria-required={campo.obrigatorio || undefined}
            aria-invalid={erro || undefined}
          />
        )}
        {msgErro}
      </div>
    );
  }

  if (campo.tipo === 'confirmacao') {
    const on = valor === true;
    return (
      <div className={cls} id={htmlId}>
        <label className={`ijc-confirma${on ? ' on' : ''}`}>
          <input type="checkbox" checked={on} onChange={(e) => onMuda(e.target.checked, campo.carimbo ? { [`${id}__em`]: e.target.checked ? new Date().toISOString() : undefined } : undefined)} />
          <span className="marca" aria-hidden="true">
            {on && <Check size={16} strokeWidth={3} />}
          </span>
          <span>
            {legenda}
            {on && carimbo && <small>Registrado em {new Date(carimbo).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small>}
          </span>
        </label>
        {msgErro}
      </div>
    );
  }

  // Única ou múltipla
  const opcoes = campo.opcoes ?? [];
  const multipla = campo.tipo === 'multipla';
  const sel: string[] = multipla ? ((valor as string[]) ?? []) : valor ? [valor as string] : [];
  const exclusiva = sel.find((s) => campo.exclusivas?.includes(s));
  const longa = opcoes.some((o) => o.length > 38);
  const escolher = (o: string) => {
    if (!multipla) return onMuda(sel[0] === o ? undefined : o);
    if (campo.exclusivas?.includes(o)) return onMuda(sel.includes(o) ? [] : [o]);
    const prox = sel.includes(o) ? sel.filter((x) => x !== o) : [...sel.filter((x) => !campo.exclusivas?.includes(x)), o];
    onMuda(prox);
  };
  return (
    <fieldset className={cls} id={htmlId} style={{ border: 0, padding: 0, margin: '0 0 20px' }}>
      <legend className="ijc-legenda" style={{ padding: 0 }}>
        {legenda}
        {multipla && <span className="ajuda">Pode marcar mais de uma opção.</span>}
      </legend>
      <div className={`ijc-opcoes${longa ? ' ijc-opcoes--col' : ''}`}>
        {opcoes.map((o) => {
          const on = sel.includes(o);
          const bloqueada = !!exclusiva && exclusiva !== o;
          return (
            <label key={o} className={`ijc-opcao${multipla ? ' ijc-opcao--caixa' : ''}${on ? ' on' : ''}${bloqueada ? ' off' : ''}`}>
              <input type={multipla ? 'checkbox' : 'radio'} name={htmlId} checked={on} disabled={bloqueada} onChange={() => escolher(o)} onClick={() => !multipla && on && escolher(o)} />
              <span className="marca" aria-hidden="true">
                {on && <Check size={13} strokeWidth={3} />}
              </span>
              <span>{limpaOpcao(o)}</span>
            </label>
          );
        })}
      </div>
      {msgErro}
    </fieldset>
  );
}

// ── Formulário ──────────────────────────────────────────────────────────
export function FormularioIJC({
  form,
  semana,
  modulo,
  acesso,
  onFechar,
  proximo,
  onProximo,
  onEnviado,
  somenteLeitura = false,
  paginaUnica = false,
  permitirRecusar = false,
  avisoRecusa,
  valoresIniciais,
  registrarNav,
}: {
  key?: string;
  form: Formulario;
  semana: number;
  modulo: Modulo;
  acesso: Acesso;
  onFechar: () => void;
  /** Próximo item do fluxo da semana (se houver). */
  proximo?: { nome: string };
  onProximo?: () => void;
  /** Devolver false assume a navegação (o formulário não avança nem mostra a tela final). */
  onEnviado?: (info: { recusa: boolean; vals: Record<string, unknown>; form: Formulario }) => boolean | void;
  /** Mostra as respostas já dadas, sem permitir editar nem enviar (ex.: a equipe vendo o que a família preencheu). */
  somenteLeitura?: boolean;
  /** Mostra todas as seções numa página só, sem etapas (usado no modal do Gerenciar). */
  paginaUnica?: boolean;
  /** Termos de aceite: mostra os botões "Confirmar" e "Cancelar" (cancelar registra a recusa sem precisar marcar nada) e esconde o "Voltar". */
  permitirRecusar?: boolean;
  /** Pergunta de confirmação antes de recusar (ex.: recusar um termo obrigatório encerra a participação). */
  avisoRecusa?: string;
  /** Valores iniciais preenchidos por padrão quando não há rascunho salvo (ex.: termos na demonstração). */
  valoresIniciais?: Valores;
  /** Na tela da semana: as setas laterais fazem o papel do rodapé (voltam e avançam entre as etapas e enviam no fim). */
  registrarNav?: (nav: QuizNav | null) => void;
}) {
  const { marcar, progresso: prog, perfil } = useIjc();
  // Quem não preenche o formulário (ex.: o participante lendo uma devolutiva, a equipe vendo um termo) só lê e imprime.
  // Os termos (TCLE, TALE, Termo de Imagem e Voz) já vêm respondidos: abrem só para consulta.
  const termoRespondido = /^(tcle|tale|termo de uso)/i.test(form.nome) && prog[form.id] === 'enviado';
  // O cuidador não responde de novo o que já enviou: abre só para ler (a equipe edita pelo Gerenciar).
  const jaRespondeu = perfil === 'familia' && prog[form.id] === 'enviado' && !paginaUnica;
  const leitura = !acesso.preenche.includes(perfil) || termoRespondido || somenteLeitura || jaRespondeu;
  const tudo = somenteLeitura || paginaUnica;
  // Lendo: a resposta gravada da família; se a base de demonstração marcou como enviado e não há resposta, uma fictícia.
  const resposta = useMemo(
    () => (leitura ? lerResposta(form.id) ?? (prog[form.id] === 'enviado' ? { vals: respostaFicticia(form, familiaAtual(), semana) as Valores, copias: {} } : null) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [leitura, form.id],
  );
  const inicial = useMemo(() => (leitura ? null : lerRascunho(form.id)), [leitura, form.id]);
  const [vals, setVals] = useState<Valores>(() => {
    if (leitura) return (resposta?.vals as Valores) ?? {};
    if (inicial) return inicial.vals;
    if (paginaUnica) {
      const antes = lerResposta(form.id);
      if (antes) return antes.vals;
    }
    const v: Valores = { ...(valoresIniciais ?? {}) };
    for (const s of form.secoes) for (const c of s.campos) {
      if (c.auto && c.tipo === 'data' && !v[c.id]) v[c.id] = hoje();
      if (c.auto && c.tipo === 'hora' && !v[c.id]) v[c.id] = agora();
    }
    return v;
  });
  const [copias, setCopias] = useState<Record<string, number>>(() => (leitura ? resposta?.copias : inicial?.copias ?? (paginaUnica ? lerResposta(form.id)?.copias : undefined)) ?? {});
  const [salvoEm, setSalvoEm] = useState<string | undefined>(inicial?.salvoEm);
  const [erros, setErros] = useState<Set<string>>(new Set());
  const [enviado, setEnviado] = useState(!leitura && !paginaUnica && prog[form.id] === 'enviado' && !inicial);

  const tocou = useRef(false);
  const muda = useCallback((id: string, v: Valor, extra?: Record<string, Valor>) => {
    tocou.current = true;
    setVals((p) => ({ ...p, [id]: v, ...(extra ?? {}) }));
    setErros((p) => {
      if (!p.has(id)) return p;
      const n = new Set(p);
      n.delete(id);
      return n;
    });
  }, []);

  // Lista plana do que está visível (com cópias), para progresso e validação.
  const visiveis = useMemo(() => {
    const out: { id: string; campo: Campo; sec: string }[] = [];
    for (const s of form.secoes) {
      if (!secaoVisivel(s, semana, vals)) continue;
      s.campos.forEach((c, i) => {
        if (!campoVisivel(c, vals)) return;
        if (ENTRADAS.has(c.tipo)) out.push({ id: c.id, campo: c, sec: s.id });
        if (c.tipo === 'botao' && ehRepeticao(c)) {
          const grupo = grupoDoBotao(s, i);
          for (let k = 1; k <= (copias[c.id] ?? 0); k++) for (const g of grupo) if (ENTRADAS.has(g.tipo)) out.push({ id: `${g.id}__${k}`, campo: g, sec: s.id });
        }
      });
    }
    return out;
  }, [form, semana, vals, copias]);

  const passos = useMemo(
    () => form.secoes.filter((s) => secaoVisivel(s, semana, vals) && s.campos.some((c) => campoVisivel(c, vals))),
    [form, semana, vals],
  );
  const [passo, setPasso] = useState(0);
  const atual = passos[Math.min(passo, passos.length - 1)];
  const idxAtual = Math.max(0, passos.indexOf(atual));
  const irPasso = (k: number) => {
    setPasso(k);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Na tela cheia o miolo do formulário tem altura fixa e rola sozinho: o novo passo começa do topo.
    document.querySelector('[data-painel-corpo]')?.scrollTo({ top: 0 });
  };

  const preenchidos = visiveis.filter((v) => !vazio(vals[v.id])).length;
  const pct = visiveis.length ? Math.round((preenchidos / visiveis.length) * 100) : 0;
  const recusa = visiveis.some((v) => v.campo.tipo === 'unica' && typeof vals[v.id] === 'string' && /^n[ãa]o (aceito|quero) participar/i.test(vals[v.id] as string));

  const salvar = () => {
    const quando = new Date().toISOString();
    try {
      localStorage.setItem(chaveRascunho(form.id), JSON.stringify({ vals, copias, salvoEm: quando } satisfies Rascunho));
    } catch {
      /* sem armazenamento */
    }
    setSalvoEm(quando);
    if (prog[form.id] !== 'enviado') marcar(form.id, 'rascunho');
  };

  // Rascunho salvo sozinho, sem botão: dois segundos depois da última alteração.
  useEffect(() => {
    if (enviado || !tocou.current) return;
    const t = window.setTimeout(salvar, 1200);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vals, copias]);

  const [recusouAgora, setRecusouAgora] = useState(false);
  const enviar = (forcarRecusa = false) => {
    const rec = forcarRecusa || recusa;
    const faltam = visiveis.filter((v) => v.campo.obrigatorio && vazio(vals[v.id])).map((v) => v.id);
    if (faltam.length && !rec) {
      setErros(new Set(faltam));
      const k = passos.findIndex((p) => visiveis.some((v) => v.sec === p.id && v.id === faltam[0]));
      if (k >= 0) setPasso(k);
      window.setTimeout(() => document.getElementById(`campo-${faltam[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
      return;
    }
    try {
      localStorage.removeItem(chaveRascunho(form.id));
      // Guarda o que foi enviado: é o que o outro perfil lê depois (ex.: a família lendo a devolutiva).
      localStorage.setItem(chaveResposta(form.id), JSON.stringify({ vals, copias, em: new Date().toISOString() }));
    } catch {
      /* sem armazenamento */
    }
    marcar(form.id, 'enviado');
    if (forcarRecusa) setRecusouAgora(true);
    if (onEnviado?.({ recusa: rec, vals, form }) === false) return;
    if (onProximo) {
      onProximo();
      return;
    }
    setEnviado(true);
    window.scrollTo({ top: 0 });
  };

  const continuar = () => {
    const faltam = visiveis.filter((v) => v.sec === atual?.id && v.campo.obrigatorio && vazio(vals[v.id])).map((v) => v.id);
    if (faltam.length) {
      setErros(new Set(faltam));
      document.getElementById(`campo-${faltam[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setErros(new Set());
    irPasso(Math.min(passos.length - 1, idxAtual + 1));
  };

  const limpar = () => {
    setPasso(0);
    setVals({});
    setCopias({});
    setErros(new Set());
    setEnviado(false);
    try {
      localStorage.removeItem(chaveRascunho(form.id));
    } catch {
      /* sem armazenamento */
    }
    marcar(form.id, null);
  };

  const quemPreenche = acesso.preenche.map((p) => PERFIS.find((x) => x.id === p)!.rotulo).join(' ou ');

  // Setas laterais da tela da semana no lugar do rodapé. As ações passam por um ref para sempre usarem os valores atuais.
  const acoes = useRef({ irPasso, continuar, enviar, onProximo });
  acoes.current = { irPasso, continuar, enviar, onProximo };
  const nomePasso = (k: number) => passos[k]?.titulo.replace(/^\d+\.\s*/, '') ?? '';
  const ultimo = idxAtual >= passos.length - 1;
  useEffect(() => {
    if (!registrarNav) return;
    // Já enviado (ou tudo numa página): as setas voltam a andar entre os conteúdos da semana.
    if (enviado || tudo) {
      registrarNav(null);
      return;
    }
    const proxConteudo = onProximo ? () => acoes.current.onProximo?.() : null;
    let avancar: (() => void) | null;
    let rotuloAvancar: string;
    let nomeAvancar: string;
    if (leitura) {
      avancar = ultimo ? proxConteudo : () => acoes.current.irPasso(idxAtual + 1);
      rotuloAvancar = ultimo ? 'Próximo conteúdo' : 'Próxima etapa';
      nomeAvancar = ultimo ? proximo?.nome ?? '' : nomePasso(idxAtual + 1);
    } else if (!ultimo && !recusa) {
      avancar = () => acoes.current.continuar();
      rotuloAvancar = 'Próxima etapa';
      nomeAvancar = nomePasso(idxAtual + 1);
    } else {
      avancar = () => acoes.current.enviar();
      rotuloAvancar = recusa ? 'Registrar a decisão' : proximo ? 'Enviar e continuar' : 'Enviar';
      nomeAvancar = recusa ? '' : proximo?.nome ?? nomeAmigavel(form.nome);
    }
    registrarNav({
      voltar: idxAtual > 0 ? () => acoes.current.irPasso(idxAtual - 1) : null,
      rotuloVoltar: 'Etapa anterior',
      nomeVoltar: nomePasso(idxAtual - 1),
      avancar,
      rotuloAvancar,
      nomeAvancar,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registrarNav, idxAtual, passos.map((p) => p.id).join('|'), enviado, tudo, leitura, recusa, proximo?.nome, !!onProximo]);
  useEffect(() => () => registrarNav?.(null), [registrarNav]);

  const renderCampo = (c: Campo, id: string) => {
    if (c.tipo === 'titulo') return <h4 key={id} className="ijc-subtitulo"><RotuloRico texto={c.rotulo} /></h4>;
    if (c.tipo === 'aviso') {
      const txt = (c.texto ?? []).join(' ');
      if (!c.destaque && c.rotulo && !ROTULO_GENERICO.test(c.rotulo) && txt.length <= 120 && (c.texto ?? []).length === 1)
        return <Informacao key={id} campo={c} />;
      return <Aviso key={id} campo={c} />;
    }
    if (c.tipo === 'botao') return null;
    return <CampoEntrada key={id} campo={c} id={id} valor={vals[id]} onMuda={(v, extra) => muda(id, v, extra)} erro={erros.has(id)} carimbo={vals[`${id}__em`] as string | undefined} />;
  };

  return (
    <Painel
      modulo={modulo}
      titulo={`Semana ${semana} · ${nomeAmigavel(form.nome)}`}
      descricao={
        <>
          Quem preenche: <b>{quemPreenche}</b>
          {acesso.nota ? ` · ${acesso.nota}` : ''}
          {form.baseadoEm ? ` · Modelo da ${form.baseadoEm}.` : ''}
        </>
      }
      extraCab={
        !enviado && !tudo && passos.length > 1 ? (
          <div className="sw-passos" role="group" aria-label="Etapas do formulário">
            <div className="sw-passos__trilha">
              {passos.map((p, k) => (
                <button key={p.id} type="button" className={k < idxAtual ? 'ok' : k === idxAtual ? 'at' : ''} disabled={k > idxAtual} onClick={() => irPasso(k)} aria-label={`Etapa ${k + 1}`} aria-current={k === idxAtual ? 'step' : undefined} />
              ))}
            </div>
            <span>
              Etapa {idxAtual + 1} de {passos.length}
              {/* Sem rodapé (tela da semana): o aviso de leitura / salvamento fica aqui, ao lado da etapa. */}
              {registrarNav && (leitura ? ' · Somente leitura' : salvoEm ? ` · Salvo às ${new Date(salvoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '')}
            </span>
          </div>
        ) : undefined
      }
      onFechar={onFechar}
      rodape={
        registrarNav ? undefined : leitura ? (
          <>
            <small>Somente leitura{quemPreenche ? ` · preenchido por ${quemPreenche}` : ''}</small>
            <div className="sw-acoes">
              {tudo && (
                <button type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq" onClick={onFechar}>
                  Cancelar
                </button>
              )}
              {!tudo && idxAtual > 0 && (
                <button type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq" onClick={() => irPasso(idxAtual - 1)}>
                  <ArrowLeft size={16} aria-hidden="true" /> Voltar
                </button>
              )}
              {tudo ? (
                <button type="button" className="ijc-btn ijc-btn--pri ijc-btn--pq" onClick={onFechar}>
                  <Save size={16} aria-hidden="true" /> Salvar
                </button>
              ) : idxAtual < passos.length - 1 ? (
                <button type="button" className="ijc-btn ijc-btn--pri ijc-btn--pq" onClick={() => irPasso(idxAtual + 1)}>
                  {permitirRecusar ? 'Confirmar' : 'Continuar'} <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <>
                  <button type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq" onClick={() => window.print()}>
                    <Printer size={16} aria-hidden="true" /> Imprimir
                  </button>
                  <button type="button" className="ijc-btn ijc-btn--pri ijc-btn--pq" onClick={onProximo ?? onFechar}>
                    {proximo ? 'Próximo conteúdo' : 'Fechar'} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </>
        ) : enviado ? (
          <>
            <small>Enviado. Fica salvo só neste navegador (protótipo).</small>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="ijc-btn ijc-btn--pri ijc-btn--pq" onClick={onProximo ?? onFechar}>
                {proximo ? 'Próximo conteúdo' : 'Voltar para a semana'} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <>
            <small>
              {salvoEm ? `Salvo automaticamente às ${new Date(salvoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Suas respostas são salvas automaticamente'}
            </small>
            <div className="sw-acoes">
              {permitirRecusar && !paginaUnica && !recusa && (
                <button type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq ijc-btn--recusar" onClick={() => { if (!avisoRecusa || window.confirm(avisoRecusa)) enviar(true); }}>
                  <X size={16} aria-hidden="true" /> Cancelar
                </button>
              )}
              {paginaUnica && (
                <button type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq" onClick={onFechar}>
                  Cancelar
                </button>
              )}
              {!paginaUnica && !permitirRecusar && idxAtual > 0 && (
                <button type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq" onClick={() => irPasso(idxAtual - 1)}>
                  <ArrowLeft size={16} aria-hidden="true" /> Voltar
                </button>
              )}
              {paginaUnica ? (
                <button type="button" className="ijc-btn ijc-btn--pri ijc-btn--pq" onClick={() => enviar()}>
                  <Save size={16} aria-hidden="true" /> Salvar
                </button>
              ) : idxAtual < passos.length - 1 && !recusa ? (
                <button type="button" className="ijc-btn ijc-btn--pri ijc-btn--pq" onClick={continuar}>
                  {permitirRecusar ? 'Confirmar' : 'Continuar'} <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <button type="button" className="ijc-btn ijc-btn--pri ijc-btn--pq" onClick={() => enviar()}>
                  {recusa ? 'Registrar a decisão' : permitirRecusar ? 'Confirmar' : proximo ? 'Enviar e continuar' : 'Enviar'} <Check size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        )
      }
    >
      {enviado ? (
        <div className="ijc-sec ijc-fim">
          <div className="ijc-fim__icone">
            <PartyPopper size={44} aria-hidden="true" />
          </div>
          <h2>{recusa || recusouAgora ? 'Decisão registrada' : 'Formulário enviado'}</h2>
          <p>
            {recusa || recusouAgora
              ? 'Obrigado por ler com atenção. A sua decisão foi registrada e a participação se encerra aqui, sem nenhum prejuízo ao atendimento.'
              : `${nomeAmigavel(form.nome)} da Semana ${semana} foi registrado. ${acesso.nota ?? ''}`}
          </p>
        </div>
      ) : (
        <>
          {erros.size > 0 && (
            <div className="ijc-aviso ijc-aviso--risco" role="alert">
              <AlertTriangle size={20} aria-hidden="true" />
              <div>
                <b>Faltam respostas</b>
                <p>
                  {erros.size === 1 ? 'Um campo obrigatório está' : `${erros.size} campos obrigatórios estão`} sem resposta. Eles estão
                  marcados em vermelho.
                </p>
              </div>
            </div>
          )}
          {leitura && perfil !== 'familia' && (
            <p className="ijc-familia-ctx">
              Família: <b>{nomeDaFamilia(familiaAtual())}</b>
              {!resposta && ' · ainda não enviado'}
            </p>
          )}
          {leitura && perfil === 'supervisor' && /^instrumentos do cuidador/i.test(form.nome) && resposta && (
            <div className="ijc-escores" aria-label="Resultado dos instrumentos">
              <b>Resultado (só o supervisor vê)</b>
              <ul>
                {escoresDoInstrumento(form, resposta.vals as Record<string, unknown>).map((e) => (
                  <li key={e.escala}>
                    <span>{e.escala}</span>
                    <strong>
                      {e.total}
                      <small> / {e.maximo}</small>
                    </strong>
                    <em>{e.faixa}</em>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <fieldset disabled={leitura} className="ijc-leitura-campos">
          {form.secoes.map((s, si) => {
            if (!secaoVisivel(s, semana, vals) || (!tudo && s.id !== atual?.id)) return null;
            const numerada = form.secoes.some((x) => /^\d+\./.test(x.titulo));
            const numSecao = numerada ? (s.titulo.match(/^(\d+)\./)?.[1] ?? '•') : String(si + 1);
            const campos = s.campos.filter((c) => campoVisivel(c, vals));
            if (!campos.length) return null;
            return (
              <section key={s.id} className="ijc-sec">
                {s.aba && <p className="ijc-aba">{s.aba}</p>}
                <h3>
                  <span className="n" aria-hidden="true">
                    {numSecao}
                  </span>
                  <RotuloRico texto={s.titulo.replace(/^\d+\.\s*/, '')} />
                </h3>
                {s.campos.map((c, i) => {
                  if (!campoVisivel(c, vals)) return null;
                  if (c.tipo !== 'botao') return renderCampo(c, c.id);
                  if (!ehRepeticao(c)) {
                    if (/pdf/i.test(c.rotulo))
                      return (
                        <button key={c.id} type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq" onClick={() => window.print()} style={{ marginBottom: 12 }}>
                          <Printer size={16} aria-hidden="true" /> {c.rotulo}
                        </button>
                      );
                    return null;
                  }
                  const grupo = grupoDoBotao(s, i);
                  const n = copias[c.id] ?? 0;
                  return (
                    <React.Fragment key={c.id}>
                      {Array.from({ length: n }, (_, k) => (
                        <div key={k} className="ijc-copia">
                          <div className="ijc-copia__tit">Registro {k + 2}</div>
                          {grupo.map((g) => renderCampo(g, `${g.id}__${k + 1}`))}
                        </div>
                      ))}
                      <div className="ijc-repetir" style={{ marginTop: 14 }}>
                        <button type="button" className="ijc-btn ijc-btn--sec ijc-btn--pq" onClick={() => setCopias((p) => ({ ...p, [c.id]: n + 1 }))}>
                          <Plus size={16} aria-hidden="true" /> {c.rotulo}
                        </button>
                        {n > 0 && (
                          <button type="button" className="ijc-btn ijc-btn--fantasma ijc-btn--pq" onClick={() => setCopias((p) => ({ ...p, [c.id]: n - 1 }))}>
                            Remover o último
                          </button>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </section>
            );
          })}
          </fieldset>
          {recusa && (
            <div className="ijc-aviso" role="note">
              <Info size={20} aria-hidden="true" />
              <div>
                <b>Encerramento</b>
                <p>Com esta resposta, a participação na pesquisa se encerra. A recusa não muda nenhum atendimento da família no IJC.</p>
              </div>
            </div>
          )}
        </>
      )}
    </Painel>
  );
}
