import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BadgeCheck, ChevronDown, Eye, Mail, Pencil, Plus, RotateCcw, Search, X } from 'lucide-react';
import { ROTULO_STATUS, ehAssistido, familias as lerFamilias, formsPorSemana, rotuloStatusPerfil, statusDoForm, type Familia } from './dados';
import { TURMAS } from './dados';
import { certificadoEmitido, emitirCertificado, matricularFamilia, reativarFamilia } from '../base';
import { idCargaHoraria, type FocoGerenciar } from '../gerenciarAcesso';
import { NOME_DO_PERFIL } from '../../../lib/perfilAtivo';
import { lerUsuario } from '../termos';
import type { Perfil } from '../../../data/ijc/jornada';
import { VerFormulario } from './VerFormulario';
import { ResultadosInstrumentos } from './ResultadosInstrumentos';

/** Link para abrir um formulário de uma família específica (a equipe preenche ou lê "por" aquela família). */
export const urlDoFormulario = (semana: number, formId: string, familia: string) => `/ijc/semana/${semana}?form=${formId}&familia=${familia}`;

/** Famílias da base, atualizadas quando algo muda (matrícula, reativação, envio). */
export function useFamilias(turma?: string): Familia[] {
  const [v, setV] = useState(() => lerFamilias(turma));
  useEffect(() => {
    const f = () => setV(lerFamilias(turma));
    window.addEventListener('ijc-base-mudou', f);
    window.addEventListener('storage', f);
    return () => {
      window.removeEventListener('ijc-base-mudou', f);
      window.removeEventListener('storage', f);
    };
  }, [turma]);
  return v;
}

/* ── Formulários: uma barra por semana; atividades à esquerda e famílias à direita ── */
function Formularios({ familias, perfil, foco }: { familias: Familia[]; perfil: Perfil; foco?: FocoGerenciar; key?: string }) {
  const FORMS_POR_SEMANA = useMemo(() => formsPorSemana(perfil), [perfil]);
  // Abre a semana mais recente em que há alguém (é onde está o trabalho de agora).
  const maisRecente = useMemo(() => {
    // A semana em que estão mais famílias agora (empate: a mais recente).
    const conta = new Map<number, number>();
    for (const f of familias) if (f.status !== 'aceite' && f.status !== 'inativo') conta.set(f.semana, (conta.get(f.semana) ?? 0) + 1);
    const comForm = FORMS_POR_SEMANA.map((g) => g.semana).filter((w) => conta.has(w));
    comForm.sort((a, b) => (conta.get(b)! - conta.get(a)!) || b - a);
    return comForm[0] ?? FORMS_POR_SEMANA[FORMS_POR_SEMANA.length - 1]?.semana ?? 0;
  }, [FORMS_POR_SEMANA, familias]);
  const ehAval = perfil === 'avaliador';
  const MARCO: Record<number, string> = { 2: 'T0', 16: 'T1', 23: 'T2' };
  // Todas as famílias da turma aparecem em todas as etapas (as que ainda não chegaram ficam como pendentes).
  const alunosDe = (_semana: number) => familias.filter((f) => f.status !== 'aceite' && f.status !== 'inativo');
  const pendentesDe = (g: (typeof FORMS_POR_SEMANA)[number]) => alunosDe(g.semana).filter((f) => g.forms.some((x) => x.voce && statusDoForm(f, x.id) !== 'enviado')).length;
  // Avaliador: abre o primeiro marco (T0, T1, T2) que ainda tem aplicação pendente.
  const marcoComPendencia = ehAval ? FORMS_POR_SEMANA.find((g) => pendentesDe(g) > 0)?.semana : undefined;
  const [abertas, setAbertas] = useState<Record<number, boolean>>(() => ({ [foco?.semana ?? marcoComPendencia ?? maisRecente]: true }));
  const [escolhido, setEscolhido] = useState<Record<number, number>>(() => {
    const g = foco ? FORMS_POR_SEMANA.find((x) => x.semana === foco.semana) : undefined;
    const k = g ? g.forms.findIndex((x) => x.id === foco!.formId) : -1;
    return foco && k >= 0 ? { [foco.semana]: k } : {};
  });
  const acao = perfil === 'avaliador' ? 'Aplicar' : 'Preencher';
  // O olho abre um modal grande com o formulário como a família preencheu (sem sair do Gerenciar).
  const [ver, setVer] = useState<{ semana: number; formId: string; familia: string; editar: boolean } | null>(() => {
    // Vindo de um aviso ou do painel: já abre o formulário da família (a equipe nunca entra como aluno).
    const fm = foco ? FORMS_POR_SEMANA.find((x) => x.semana === foco.semana)?.forms.find((x) => x.id === foco.formId) : undefined;
    return foco && fm ? { ...foco, editar: !!fm.voce } : null;
  });
  const [, atualizar] = useState(0);
  const conferirCarga = (familiaId: string) => {
    emitirCertificado(familiaId, NOME_DO_PERFIL.supervisor ?? 'Supervisor');
    atualizar((n) => n + 1);
  };

  return (
    <div className="mj-l-secoes">
      {ver && <VerFormulario semana={ver.semana} formId={ver.formId} familia={ver.familia} perfil={perfil} editar={ver.editar} onFechar={() => setVer(null)} />}
      {FORMS_POR_SEMANA.map((g) => {
        const aberta = !!abertas[g.semana];
        const i = escolhido[g.semana] ?? 0;
        const fm = g.forms[i];
        const pend = pendentesDe(g);
        const alunos = alunosDe(g.semana)
          .sort((a, b) => (ehAval ? Number(statusDoForm(a, fm.id) === 'enviado') - Number(statusDoForm(b, fm.id) === 'enviado') : 0));
        return (
          <section key={g.semana} className="mj-l-secao">
            <button type="button" className="mj-l-barra" aria-expanded={aberta} onClick={() => setAbertas((a) => ({ ...a, [g.semana]: !aberta }))}>
              <span>
                {ehAval ? `${MARCO[g.semana] ?? 'Marco'} · Semana ${g.semana} · ${g.tema}` : `Treinamento: Semana ${g.semana} · ${g.tema}`}
                <em className="mj-l-conta">{ehAval ? (pend ? `${pend} pendente${pend > 1 ? 's' : ''}` : 'tudo preenchido') : `${alunos.length} famílias`}</em>
              </span>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
            {aberta && (
              <div className="mj-l-corpo">
                <h3 className="mj-l-sub">Atividades</h3>
                <div className="mj-l-mestre">
                  <ul className="mj-l-atividades">
                    {g.forms.map((x, k) => (
                      <li key={x.id}>
                        <button type="button" aria-pressed={k === i} onClick={() => setEscolhido((e) => ({ ...e, [g.semana]: k }))}>
                          {x.nome}
                          <small>{x.voce ? 'Você preenche' : `Preenche: ${x.quem}`}</small>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <table className="mj-l-tabela">
                    <thead>
                      <tr>
                        <th>Família</th>
                        <th>Status</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alunos.map((f) => {
                        const st = statusDoForm(f, fm.id);
                        // Status por perfil de quem preenche: Cuidador (Não iniciado / Em preenchimento / Entregue), Multiplicador e Avaliador (Pendente / Preenchido) e Preenchimento assistido.
                        const rot = rotuloStatusPerfil(fm.quem, st, ehAssistido(f, fm, st));
                        return (
                          <tr key={f.id}>
                            <td>
                              {f.nome}
                              <small className="mj-l-pessoa">{f.codigo} · {f.pessoa}</small>
                            </td>
                            <td>
                              <span className={`mj-l-st mj-l-st--${/^(Preenchido|Entregue|Preenchimento assistido)/.test(rot) ? 'enviado' : rot === 'Em preenchimento' ? 'rascunho' : 'pendente'}`}>{rot}</span>
                            </td>
                            <td>
                              {ehAval ? (
                              <span className="mj-l-acoes mj-l-acoes--rot">
                                {st !== 'enviado' ? (
                                  <button type="button" className="mj-l-bt mj-l-bt--p" onClick={() => setVer({ semana: g.semana, formId: fm.id, familia: f.id, editar: true })} aria-label={`Responder: ${f.nome}`}>
                                    Responder
                                  </button>
                                ) : (
                                  <button type="button" className="mj-l-ver" onClick={() => setVer({ semana: g.semana, formId: fm.id, familia: f.id, editar: false })} aria-label={`Ver o que foi preenchido: ${f.nome}`} title="Ver o preenchido">
                                    <Eye size={15} aria-hidden="true" />
                                  </button>
                                )}
                              </span>
                            ) : (
                              <span className="mj-l-acoes">
                                {(fm.voce || (fm.assistivel && perfil === 'multiplicadora' && st !== 'enviado')) && (
                                  <button type="button" onClick={() => setVer({ semana: g.semana, formId: fm.id, familia: f.id, editar: true })} aria-label={`${fm.voce ? acao : 'Preencher com a família'}: ${f.nome}`} title={fm.voce ? acao : 'Preencher com a família (assistido)'}>
                                    <Pencil size={15} aria-hidden="true" />
                                  </button>
                                )}
                                {perfil === 'supervisor' && fm.id === idCargaHoraria() && st === 'enviado' && !certificadoEmitido(f.id) && (
                                  <button type="button" onClick={() => conferirCarga(f.id)} aria-label={`Aprovar e emitir certificado: ${f.nome}`} title="Aprovar e emitir certificado">
                                    <BadgeCheck size={15} aria-hidden="true" />
                                  </button>
                                )}
                                <button type="button" className="mj-l-ver" onClick={() => setVer({ semana: g.semana, formId: fm.id, familia: f.id, editar: false })} aria-label={`Ver o que ${f.nome} preencheu`} title="Ver o preenchido">
                                  <Eye size={15} aria-hidden="true" />
                                </button>
                              </span>
                            )}
                            </td>
                          </tr>
                        );
                      })}
                      {alunos.length === 0 && (
                        <tr>
                          <td colSpan={3} className="mj-l-vazio">Nenhuma família chegou a esta semana.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/* ── Famílias: matrícula, convite e reativação ── */
function NovaMatricula({ onFeito, onCancelar }: { onFeito: (f: Familia) => void; onCancelar: () => void }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [pessoa, setPessoa] = useState('');
  const [parentesco, setParentesco] = useState('Mãe');
  const [turma, setTurma] = useState(TURMAS[0].id);
  const [erro, setErro] = useState('');
  const salvar = (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !/^\S+@\S+\.\S+$/.test(email) || !pessoa.trim()) {
      setErro('Preencha o nome do cuidador, um e-mail válido e o nome da pessoa autista.');
      return;
    }
    if (lerFamilias().some((f) => f.email.toLowerCase() === email.trim().toLowerCase())) {
      setErro('Já existe uma família matriculada com este e-mail.');
      return;
    }
    onFeito(matricularFamilia({ nome, email, pessoa, parentesco, turma, por: lerUsuario()?.nome ?? 'Equipe IJC' }));
  };
  return (
    <form className="mj-nova" onSubmit={salvar}>
      <h3>Matricular família</h3>
      <p>A família recebe um e-mail de boas-vindas com o login e uma senha provisória. No primeiro acesso ela cria a própria senha e aceita os termos.</p>
      <div className="mj-nova__grade">
        <label>
          <span>Nome do cuidador principal</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Mariana Costa" />
        </label>
        <label>
          <span>E-mail</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="mariana.costa@email.com" type="email" />
        </label>
        <label>
          <span>Nome da pessoa autista</span>
          <input value={pessoa} onChange={(e) => setPessoa(e.target.value)} placeholder="Ex.: Joaquim" />
        </label>
        <label>
          <span>Parentesco</span>
          <select value={parentesco} onChange={(e) => setParentesco(e.target.value)}>
            {['Mãe', 'Pai', 'Avó', 'Avô', 'Tia', 'Tio', 'Responsável legal'].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Turma</span>
          <select value={turma} onChange={(e) => setTurma(e.target.value)}>
            {TURMAS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome} · início {t.inicio}
              </option>
            ))}
          </select>
        </label>
      </div>
      {erro && <p className="mj-nova__erro">{erro}</p>}
      <div className="mj-nova__acoes">
        <button type="button" className="lt-btn lt-btn--sec" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="lt-btn">
          <Mail size={14} aria-hidden="true" /> Matricular e enviar convite
        </button>
      </div>
    </form>
  );
}

function Familias({ familias, podeMatricular }: { familias: Familia[]; podeMatricular: boolean }) {
  const [nova, setNova] = useState(false);
  const [feita, setFeita] = useState<Familia | null>(null);
  return (
    <>
      {feita && (
        <div className="mj-convite" role="status">
          <Mail size={20} aria-hidden="true" />
          <div>
            <b>Convite enviado para {feita.email}</b>
            <p>
              Login: <code>{feita.email}</code> · Senha provisória: <code>{feita.senha}</code>
            </p>
          </div>
          <a className="lt-btn lt-btn--mini" href={`/ijc/convite?familia=${feita.id}`} target="_blank" rel="noreferrer">
            Ver o e-mail
          </a>
          <button type="button" className="lt-fechar lt-fechar--mini" onClick={() => setFeita(null)} aria-label="Fechar aviso">
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
      {nova ? (
        <NovaMatricula
          onCancelar={() => setNova(false)}
          onFeito={(f) => {
            setNova(false);
            setFeita(f);
          }}
        />
      ) : (
        podeMatricular && (
          <div className="mj-fam-topo">
            <button type="button" className="lt-btn" onClick={() => setNova(true)}>
              <Plus size={14} aria-hidden="true" /> Matricular família
            </button>
          </div>
        )
      )}
      <div className="lt-tabela-wrap">
        <table className="lt-tabela lt-tabela--grid">
          <thead>
            <tr>
              <th>Código</th>
              <th>Cuidador</th>
              <th>Pessoa autista</th>
              <th>Login</th>
              <th>Semana</th>
              <th>Situação</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {familias.map((f) => (
              <tr key={f.id}>
                <td>{f.codigo}</td>
                <td className="lt-nome">
                  {f.nome}
                  <small className="mj-l-pessoa">{f.parentesco}</small>
                </td>
                <td>{f.pessoa}</td>
                <td>{f.email}</td>
                <td>{f.status === 'aceite' || f.status === 'inativo' ? '—' : `Semana ${f.semana}`}</td>
                <td>
                  <span className={`mj-l-st mj-l-st--${f.status}`}>{f.primeiroAcesso ? 'Convite enviado' : ROTULO_STATUS[f.status]}</span>
                </td>
                <td>
                  <span className="mj-l-acoes">
                    {f.primeiroAcesso && (
                      <a href={`/ijc/convite?familia=${f.id}`} target="_blank" rel="noreferrer" title="Ver o convite" aria-label={`Ver o convite de ${f.nome}`}>
                        <Mail size={15} aria-hidden="true" />
                      </a>
                    )}
                    {f.status === 'inativo' && podeMatricular && (
                      <button type="button" title="Reativar o acesso" aria-label={`Reativar ${f.nome}`} onClick={() => reativarFamilia(f.id)}>
                        <RotateCcw size={15} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="lt-rodape">{familias.length} famílias matriculadas</p>
      </div>
    </>
  );
}

/* ── Resultados dos Instrumentos do Cuidador: só o Supervisor vê os escores ── */
function Resultados({ familias, perfil }: { familias: Familia[]; perfil: Perfil }) {
  const [ver, setVer] = useState<{ semana: number; formId: string; familia: string } | null>(null);
  const ativas = familias.filter((f) => f.status !== 'aceite' && f.status !== 'inativo');
  return (
    <>
      {ver && <VerFormulario semana={ver.semana} formId={ver.formId} familia={ver.familia} perfil={perfil} onFechar={() => setVer(null)} />}
      <ResultadosInstrumentos familias={ativas} onAbrir={(semana, formId, familia) => setVer({ semana, formId, familia })} />
    </>
  );
}

/* ── Gerenciar: modal grande (padrão Lector): turma, abas e conteúdo ── */
export type AbaGerenciar = 'familias' | 'formularios' | 'termos' | 'resultados';

export function GerenciarMatriculas({
  turma,
  onFechar,
  perfil = 'multiplicadora',
  abaInicial = 'formularios',
  foco,
}: {
  familias?: Familia[];
  turma: string;
  onFechar: () => void;
  perfil?: Perfil;
  abaInicial?: AbaGerenciar;
  foco?: FocoGerenciar;
}) {
  const [aba, setAba] = useState<AbaGerenciar>(perfil === 'avaliador' ? 'formularios' : abaInicial === 'termos' ? 'familias' : abaInicial);
  const [turmaSel, setTurmaSel] = useState(turma);
  const todas = useFamilias();
  const lista = turmaSel === 'Todas' ? todas : todas.filter((f) => TURMAS.find((t) => t.id === f.turma)?.nome === turmaSel);

  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', tecla);
    return () => {
      document.body.style.overflow = antes;
      window.removeEventListener('keydown', tecla);
    };
  }, [onFechar]);

  return (
    <div className="lt-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="lt-modal" role="dialog" aria-modal="true" aria-labelledby="lt-modal-t">
        <header className="lt-modal__topo">
          <div>
            <h2 id="lt-modal-t">Gerenciar</h2>
            <p className="lt-turma-ref">
              Turma:{' '}
              <select className="lt-turma-sel" value={turmaSel} onChange={(e) => setTurmaSel(e.target.value)} aria-label="Turma">
                {TURMAS.map((t) => (
                  <option key={t.id}>{t.nome}</option>
                ))}
                <option>Todas</option>
              </select>
            </p>
          </div>
          <button type="button" className="lt-fechar" onClick={onFechar} aria-label="Fechar">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="lt-abas" role="tablist">
          {perfil !== 'avaliador' && (
            <button type="button" role="tab" aria-selected={aba === 'familias'} onClick={() => setAba('familias')}>
              Famílias
            </button>
          )}
          <button type="button" role="tab" aria-selected={aba === 'formularios'} onClick={() => setAba('formularios')}>
            Formulários
          </button>
          {perfil === 'supervisor' && (
            <button type="button" role="tab" aria-selected={aba === 'resultados'} onClick={() => setAba('resultados')}>
              Resultados
            </button>
          )}
        </div>

        <div className="lt-modal__corpo">
          {aba === 'familias' ? (
            <Familias familias={lista} podeMatricular={perfil === 'supervisor' || perfil === 'multiplicadora'} />
          ) : aba === 'resultados' && perfil === 'supervisor' ? (
            <Resultados familias={lista} perfil={perfil} />
          ) : aba === 'formularios' ? (
            <Formularios key={turmaSel} familias={lista} perfil={perfil} foco={foco} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
