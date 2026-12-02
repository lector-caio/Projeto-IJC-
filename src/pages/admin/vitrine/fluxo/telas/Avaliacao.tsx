import React, { useId, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ClipboardCheck, ListPlus, MessageSquareHeart, Plus, Trash2 } from 'lucide-react';
import { useAdminToast } from '../../../adminUi';
import { biblioteca, rotuloTipoQuestao, useBiblioteca, type BibAvaliacao, type BibQuestao, type ModoAvaliacao } from '../biblioteca';
import { focarDepois, useFluxo, useNivel, useRealce, useSujo, type PadraoCriacao } from '../pilha';
import { Abas, Bloco, BotaoCancelar, Campo, Check, PainelAba, Rodape, Selo, Tela, Vazio, ariaCampo } from '../ui';

/** Nova avaliação: primeiro o tipo (Avaliação ou Pesquisa) em cartões-rádio; depois Geral e Questões. */

interface Props {
  destino: string;
  onCriado: (a: BibAvaliacao) => void;
  padrao?: PadraoCriacao;
}

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function TelaAvaliacao({ destino, onCriado, padrao }: Props) {
  const bib = useBiblioteca();
  const fluxo = useFluxo();
  const nivel = useNivel();
  const toast = useAdminToast();
  const id = useId();
  const [passo, setPasso] = useState<'tipo' | 'form'>(padrao?.modo ? 'form' : 'tipo');
  const [modo, setModo] = useState<ModoAvaliacao>(padrao?.modo ?? 'avaliacao');
  const [aba, setAba] = useState<'geral' | 'questoes'>('geral');
  const [titulo, setTitulo] = useState('');
  const [notaMinima, setNotaMinima] = useState(70);
  const [tentativas, setTentativas] = useState(1);
  const [tempo, setTempo] = useState(0);
  const [embaralhar, setEmbaralhar] = useState(false);
  const [questoes, setQuestoes] = useState<string[]>([]);
  const [tentou, setTentou] = useState(false);
  const [realce, realcar] = useRealce();

  useSujo(passo === 'form' && (!!titulo.trim() || questoes.length > 0));

  const porId = useMemo(() => new Map<string, BibQuestao>(bib.questoes.map((q) => [q.id, q] as [string, BibQuestao])), [bib.questoes]) as Map<string, BibQuestao>;
  const lista = questoes.map((qid) => porId.get(qid)).filter((q): q is BibQuestao => !!q);
  const pesquisa = modo === 'pesquisa';
  const nomeModo = pesquisa ? 'pesquisa' : 'avaliação';

  const erros = {
    titulo: titulo.trim() ? undefined : `Informe o nome da ${nomeModo}.`,
    questoes: questoes.length ? undefined : 'Adicione pelo menos uma questão.',
  };
  const e: Partial<typeof erros> = tentou ? erros : {};

  const adicionarIds = (ids: string[], msg: string) => {
    const novos = ids.filter((x) => !questoes.includes(x));
    if (!novos.length) return;
    setQuestoes((qs: string[]) => [...qs, ...novos.filter((x) => !qs.includes(x))]);
    setAba('questoes');
    realcar(novos);
    toast.push(msg);
  };

  const buscarNoBanco = () =>
    fluxo.selecionar('questao', {
      jaIncluidos: questoes,
      rotuloJa: `Já na ${nomeModo}`,
      titulo: 'Banco de questões',
      subtitulo: `Marque as questões que vão entrar na ${nomeModo}.`,
      rotulo: 'Banco de questões',
      acao: 'Adicionar questões',
      onSelecionados: (ids) => adicionarIds(ids, ids.length === 1 ? `1 questão adicionada à ${nomeModo}` : `${ids.length} questões adicionadas à ${nomeModo}`),
    });

  const criarQuestao = () =>
    fluxo.criar('questao', {
      destino: `na ${nomeModo}`,
      padrao: { tipoAvaliacao: pesquisa ? 'Pesquisa' : 'Avaliação' },
      onCriado: (q) => adicionarIds([q.id], `Questão criada e adicionada à ${nomeModo}`),
    });

  const mover = (i: number, d: -1 | 1) =>
    setQuestoes((qs: string[]) => {
      const j = i + d;
      if (j < 0 || j >= qs.length) return qs;
      const c = [...qs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  const salvar = () => {
    setTentou(true);
    if (erros.titulo) {
      setAba('geral');
      focarDepois(`${id}-nome`);
      return;
    }
    if (erros.questoes) {
      setAba('questoes');
      focarDepois(`${id}-criar`);
      return;
    }
    const a = biblioteca.criarAvaliacao({
      titulo: titulo.trim(),
      modo,
      notaMinima: pesquisa ? 0 : notaMinima,
      tentativas,
      tempoLimiteMin: tempo,
      embaralhar,
      questoes,
    });
    nivel.concluir(() => onCriado(a));
  };

  if (passo === 'tipo') {
    return (
      <Tela
        tipo="avaliacao"
        titulo="Nova avaliação"
        subtitulo="Que tipo de avaliação você quer criar?"
        rodape={
          <Rodape info="Você poderá trocar o tipo depois, na aba Geral.">
            <BotaoCancelar />
            <button
              type="button"
              className="adm-btn is-primary"
              onClick={() => {
                setPasso('form');
                window.setTimeout(() => document.getElementById(`${id}-nome`)?.focus(), 30);
              }}
            >
              Avançar
            </button>
          </Rodape>
        }
      >
        <div className="vf-cartoes-radio is-grande" role="radiogroup" aria-label="Tipo de avaliação">
          {(
            [
              { v: 'avaliacao', t: 'Avaliação', d: 'Mede o aprendizado: tem resposta certa, nota mínima e pode reprovar.', I: ClipboardCheck },
              { v: 'pesquisa', t: 'Avaliação de reação/Pesquisa', d: 'Coleta a opinião dos alunos: sem nota e sem resposta certa.', I: MessageSquareHeart },
            ] as const
          ).map((o) => (
            <label key={o.v} className={`vf-cartao-radio${modo === o.v ? ' is-on' : ''}`}>
              <input type="radio" className="adm-sr-only" name={`${id}-modo`} checked={modo === o.v} onChange={() => setModo(o.v)} />
              <span className="vf-cartao-radio-ico" aria-hidden="true">
                <o.I />
              </span>
              <span>
                <strong>{o.t}</strong>
                <small>{o.d}</small>
              </span>
            </label>
          ))}
        </div>
      </Tela>
    );
  }

  return (
    <Tela
      tipo="avaliacao"
      Icone={pesquisa ? MessageSquareHeart : undefined}
      titulo={pesquisa ? 'Nova pesquisa de reação' : 'Nova avaliação'}
      subtitulo={pesquisa ? 'Monte as perguntas de opinião dos alunos.' : 'Defina as regras e as questões da avaliação.'}
      abas={
        <Abas
          rotulo="Seções da avaliação"
          ativa={aba}
          onTrocar={(x) => setAba(x as 'geral' | 'questoes')}
          abas={[
            { id: 'geral', rotulo: 'Geral', erro: !!e.titulo },
            { id: 'questoes', rotulo: 'Questões', contador: questoes.length, erro: !!e.questoes },
          ]}
        />
      }
      rodape={
        <Rodape aviso={tentou && (erros.titulo || erros.questoes) ? (erros.titulo ?? erros.questoes) : ''} info={`Ao salvar, ela entra ${destino}.`}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Salvar {nomeModo}
          </button>
        </Rodape>
      }
    >
      {aba === 'geral' ? (
        <PainelAba rotulo="Geral">
          <Bloco>
            <div className="vf-tipo-escolhido">
              <Selo variante="info" Icone={pesquisa ? MessageSquareHeart : ClipboardCheck}>
                {pesquisa ? 'Avaliação de reação/Pesquisa' : 'Avaliação'}
              </Selo>
              <button type="button" className="vf-link" onClick={() => setPasso('tipo')}>
                Alterar tipo
              </button>
            </div>
            <div className="vf-grade">
              <Campo id={`${id}-nome`} rotulo="Nome" obrigatorio erro={e.titulo} className="vf-span-2">
                <input
                  {...ariaCampo(`${id}-nome`, e.titulo, false, true)}
                  className="adm-input"
                  value={titulo}
                  maxLength={140}
                  placeholder={pesquisa ? 'Ex.: Pesquisa de reação — Onboarding' : 'Ex.: Avaliação final — Liderança'}
                  onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setTitulo(ev.target.value)}
                />
              </Campo>
              {!pesquisa && (
                <Campo id={`${id}-nota`} rotulo="Nota mínima para aprovação (%)">
                  <input id={`${id}-nota`} type="number" min={0} max={100} inputMode="numeric" className="adm-input" value={notaMinima} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setNotaMinima(limitar(Number(ev.target.value) || 0, 0, 100))} />
                </Campo>
              )}
              <Campo id={`${id}-tent`} rotulo="Tentativas" dica="0 = ilimitadas.">
                <input {...ariaCampo(`${id}-tent`, undefined, true)} type="number" min={0} max={99} inputMode="numeric" className="adm-input" value={tentativas} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setTentativas(limitar(Number(ev.target.value) || 0, 0, 99))} />
              </Campo>
              <Campo id={`${id}-tempo`} rotulo="Tempo limite (min)" dica="0 = sem limite de tempo.">
                <input {...ariaCampo(`${id}-tempo`, undefined, true)} type="number" min={0} max={600} step={5} inputMode="numeric" className="adm-input" value={tempo} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setTempo(limitar(Number(ev.target.value) || 0, 0, 600))} />
              </Campo>
              <div className="vf-span-2">
                <Check rotulo="Embaralhar questões" descricao="Cada aluno recebe as questões em uma ordem diferente." checked={embaralhar} onChange={setEmbaralhar} />
              </div>
            </div>
          </Bloco>
        </PainelAba>
      ) : (
        <PainelAba rotulo="Questões">
          <Bloco
            titulo={`${questoes.length} ${questoes.length === 1 ? 'questão' : 'questões'}`}
            descricao="Use as setas para mudar a ordem."
            acoes={
              <>
                <button type="button" className="adm-btn is-ghost is-sm" onClick={buscarNoBanco}>
                  <ListPlus aria-hidden="true" />
                  Adicionar questões
                </button>
                <button type="button" id={`${id}-criar`} className="adm-btn is-outline is-sm" onClick={criarQuestao}>
                  <Plus aria-hidden="true" />
                  Criar questão
                </button>
              </>
            }
          >
            {lista.length === 0 ? (
              <Vazio compacto Icone={ListPlus} titulo="Nenhuma questão ainda" texto="Busque no banco de questões ou crie uma nova; ela aparece aqui na hora.">
                {e.questoes && (
                  <span className="vf-erro" role="alert">
                    {e.questoes}
                  </span>
                )}
              </Vazio>
            ) : (
              <ol className="vf-questoes">
                {lista.map((q, i) => (
                  <li key={q.id} className={realce.has(q.id) ? 'is-realce' : undefined}>
                    <span className="vf-questao-num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="vf-questao-txt">
                      <strong>{q.nome}</strong>
                      <small>
                        {rotuloTipoQuestao(q.tipo)} · {q.dificuldade}
                        {q.tipo !== 'dissertativa' ? ` · ${q.alternativas.length} alternativas` : ''}
                      </small>
                    </span>
                    <span className="vf-acoes">
                      <button type="button" className="vf-icobtn" aria-label={`Subir ${q.nome}`} disabled={i === 0} onClick={() => mover(i, -1)}>
                        <ArrowUp aria-hidden="true" />
                      </button>
                      <button type="button" className="vf-icobtn" aria-label={`Descer ${q.nome}`} disabled={i === lista.length - 1} onClick={() => mover(i, 1)}>
                        <ArrowDown aria-hidden="true" />
                      </button>
                      <button type="button" className="vf-icobtn is-perigo" aria-label={`Remover ${q.nome}`} onClick={() => setQuestoes((qs: string[]) => qs.filter((x) => x !== q.id))}>
                        <Trash2 aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Bloco>
        </PainelAba>
      )}
    </Tela>
  );
}
