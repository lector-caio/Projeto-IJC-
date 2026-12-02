import React, { useEffect, useState } from 'react';
import { familiaAtual } from '../../lib/ijcContexto';
import { Award, Clock } from 'lucide-react';
import { useIjc } from './IjcShell';
import type { Modulo, Quiz } from '../../data/ijc/jornada';

/** O que as setas laterais da tela precisam saber enquanto as perguntas (ou as etapas de um formulário) estão abertas. */
export interface QuizNav {
  voltar: (() => void) | null;
  avancar: (() => void) | null;
  /** Texto da seta de voltar (padrão: "Pergunta anterior"). */
  rotuloVoltar?: string;
  rotuloAvancar: string;
  nomeVoltar: string;
  nomeAvancar: string;
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** Questões da semana no padrão da avaliação da Lector: número grande, alternativas em linhas e painel com o progresso. */
export function QuestionarioIJC({ quiz, semana, onFechar, proximo, onProximo, registrarNav }: { key?: string; quiz: Quiz; semana: number; modulo: Modulo; onFechar: () => void; proximo?: { nome: string }; onProximo?: () => void; registrarNav?: (nav: QuizNav | null) => void }) {
  const { marcar, progresso, perfil } = useIjc();
  // O cuidador não responde de novo: depois de concluir, as questões só mostram o resultado.
  const chave = `ijc-quiz-res-${familiaAtual()}-${quiz.id}`;
  const [guardado] = useState<{ acertos: number; total: number; seg: number } | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(chave) ?? 'null');
    } catch {
      return null;
    }
  });
  const [travado] = useState(() => perfil === 'familia' && (progresso[quiz.id] === 'enviado' || !!guardado));
  const [idx, setIdx] = useState(0);
  const [resp, setResp] = useState<Record<number, string>>({});
  const [seg, setSeg] = useState(0);
  const total = quiz.questoes.length;
  const fim = idx >= total || travado;
  const q = quiz.questoes[Math.min(idx, total - 1)];
  const escolhida = q ? resp[q.n] : undefined;
  const acertos = quiz.questoes.filter((x) => resp[x.n] === x.correta).length;
  const respondidas = Object.keys(resp).length;
  const pct = Math.round((respondidas / total) * 100);
  const pct100 = Math.round((acertos / total) * 100);

  useEffect(() => {
    if (fim) return;
    const t = window.setInterval(() => setSeg((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [fim]);

  const proxima = () => {
    const n = idx + 1;
    setIdx(n);
    if (n >= total) {
      try {
        localStorage.setItem(chave, JSON.stringify({ acertos, total, seg }));
      } catch {
        /* sem armazenamento */
      }
      marcar(quiz.id, 'enviado');
    }
    document.querySelector('.sw-tela__corpo')?.scrollTo({ top: 0 });
  };
  // As setas laterais da tela avançam e voltam entre as perguntas.
  useEffect(() => {
    if (!registrarNav) return;
    if (fim) {
      registrarNav(null);
      return;
    }
    registrarNav({
      voltar: idx > 0 ? () => setIdx((i) => i - 1) : null,
      avancar: escolhida ? proxima : null,
      rotuloAvancar: idx === total - 1 ? 'Ver resultado' : 'Próxima pergunta',
      nomeVoltar: `Questão ${idx}`,
      nomeAvancar: idx === total - 1 ? '' : `Questão ${idx + 2}`,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, escolhida, fim]);
  useEffect(() => () => registrarNav?.(null), []);
  const refazer = () => {
    setResp({});
    setIdx(0);
    setSeg(0);
  };

  if (fim) {
    const res = travado ? guardado : { acertos, total, seg };
    const semNota = !res;
    const pctFinal = res ? Math.round((res.acertos / res.total) * 100) : 0;
    const aprovado = semNota || pctFinal >= 60;
    return (
      <div className="lq lq--fim">
        <div className="lq__topo">
          <span className="lq__tempo"><Clock size={13} aria-hidden="true" /> {mmss(res?.seg ?? seg)}</span>
        </div>
        <div className="lq__final">
          <div className="lq__final-card">
            <div className={`lq__final-ico ${aprovado ? 'ok' : 'no'}`}><Award size={27} aria-hidden="true" /></div>
            <h2>{semNota ? 'Questões respondidas' : aprovado ? 'Avaliação concluída' : 'Avaliação finalizada'}</h2>
            <p className="lq__final-sub">
              {res
                ? `${res.acertos} de ${res.total} questões corretas · tempo ${mmss(res.seg)}${aprovado ? ' · você foi aprovado.' : ' · aproveitamento abaixo do mínimo (60%).'}`
                : 'Você já respondeu as questões desta semana.'}
            </p>
            {res && <div className="lq__final-nota">{pctFinal}%<small>Aproveitamento</small></div>}
            {perfil !== 'familia' && (
              <div className="lq__final-acoes">
                <button type="button" className="lq__outline" onClick={refazer}>Responder novamente</button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lq">
      <div className="lq__topo">
        <span className="lq__tempo"><Clock size={13} aria-hidden="true" /> {mmss(seg)}</span>
        <small className="lq__titulo-sem">Semana {semana}{quiz.subtitulo ? ` · ${quiz.subtitulo}` : ''}</small>
      </div>
      <div className="lq__corpo">
        <section className="lq__questao" key={q.n}>
          <p className="lq__aula">{q.aula}</p>
          <h2 className="lq__enun"><span>{q.n}.</span> {q.enunciado}</h2>
          <div className="lq__alts" role="radiogroup" aria-label="Alternativas">
            {q.alternativas.map((a) => {
              const marca = escolhida ? (a.letra === q.correta ? ' certa' : a.letra === escolhida ? ' errada' : '') : '';
              return (
                <button key={a.letra} type="button" role="radio" aria-checked={escolhida === a.letra} className={`lq__alt${escolhida === a.letra ? ' on' : ''}${marca}`} disabled={!!escolhida} onClick={() => setResp((p) => ({ ...p, [q.n]: a.letra }))}>
                  <i aria-hidden="true" />
                  <span>{a.texto}</span>
                </button>
              );
            })}
          </div>
          <p className="lq__dica">{escolhida ? 'Resposta registrada. Use a seta ao lado para continuar.' : 'Selecione uma alternativa para continuar'}</p>
        </section>

        <aside className="lq__painel" aria-label="Progresso das questões">
          <div className="lq__linha"><span>Progresso</span><b>{pct}%</b></div>
          <div className="lq__barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></div>
          <div className="lq__linha lq__linha--q"><span>Questões</span><small>{respondidas}/{total}</small></div>
          <div className="lq__grade">
            {quiz.questoes.map((x, i) => (
              <button key={x.n} type="button" className={`${i === idx ? 'at' : resp[x.n] ? 'ok' : ''}`} onClick={() => setIdx(i)} aria-label={`Questão ${x.n}`} aria-current={i === idx ? 'true' : undefined}>
                {x.n}
              </button>
            ))}
          </div>
          <ul className="lq__legenda">
            <li><i className="at" /> Questão atual</li>
            <li><i className="ok" /> Respondida</li>
            <li><i /> Não respondida</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
