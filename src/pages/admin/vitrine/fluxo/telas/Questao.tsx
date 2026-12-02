import React, { useId, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import RichTextEditor from '../../../RichTextEditor';
import { novoId } from '../../contrato';
import {
  DIFICULDADES,
  TIPOS_AVALIACAO_QUESTAO,
  TIPOS_QUESTAO,
  biblioteca,
  useBiblioteca,
  type Alternativa,
  type BibQuestao,
  type Dificuldade,
  type TipoAvaliacaoQuestao,
  type TipoQuestao,
} from '../biblioteca';
import { focarDepois, useNivel, useSujo, type PadraoCriacao } from '../pilha';
import { Bloco, BotaoCancelar, Campo, CampoTags, Check, Rodape, Segmentado, Tela, ariaCampo, sanitizarHtml } from '../ui';

/** Nova questão: enunciado em Rich Text, tipo, tags, dificuldade, alternativas e opções. */

const novaAlt = (texto = ''): Alternativa => ({ id: novoId('alt'), texto, correta: false });
const VF = () => [
  { id: novoId('alt'), texto: 'Verdadeiro', correta: false },
  { id: novoId('alt'), texto: 'Falso', correta: false },
];

interface Props {
  destino: string;
  onCriado: (q: BibQuestao) => void;
  padrao?: PadraoCriacao;
}

export function TelaQuestao({ destino, onCriado, padrao }: Props) {
  const bib = useBiblioteca();
  const nivel = useNivel();
  const id = useId();
  const [nome, setNome] = useState('');
  const [enunciado, setEnunciado] = useState('');
  const [tipo, setTipo] = useState<TipoQuestao>('multipla');
  const [tipoAvaliacao, setTipoAvaliacao] = useState<TipoAvaliacaoQuestao>(padrao?.tipoAvaliacao ?? 'Todos');
  const [tags, setTags] = useState<string[]>([]);
  const [dificuldade, setDificuldade] = useState<Dificuldade>('Médio');
  const [alternativas, setAlternativas] = useState<Alternativa[]>(() => [novaAlt(), novaAlt(), novaAlt()]);
  const [sortear, setSortear] = useState(false);
  const [parcial, setParcial] = useState(false);
  const [tentou, setTentou] = useState(false);

  const temTexto = (html: string) => html.replace(/<[^>]*>|&nbsp;|\s/g, '').length > 0;
  useSujo(!!nome.trim() || temTexto(enunciado) || tags.length > 0 || alternativas.some((a) => a.texto.trim() && tipo !== 'vf') || tipo !== 'multipla');

  const sugestoes = useMemo(() => [...new Set(bib.questoes.flatMap((q) => q.tags))].sort(), [bib.questoes]);
  const comAlternativas = tipo !== 'dissertativa';
  const pesquisa = tipoAvaliacao === 'Pesquisa';
  const exigeCorreta = comAlternativas && !pesquisa;
  const preenchidas = alternativas.filter((a) => a.texto.trim());

  const erros = {
    nome: nome.trim() ? undefined : 'Informe o nome da questão.',
    alternativas: !comAlternativas
      ? undefined
      : preenchidas.length < 2
        ? 'Cadastre pelo menos 2 alternativas.'
        : exigeCorreta && !preenchidas.some((a) => a.correta)
          ? tipo === 'multiplas'
            ? 'Marque pelo menos uma alternativa correta.'
            : 'Marque a alternativa correta.'
          : undefined,
  };
  const e: Partial<typeof erros> = tentou ? erros : {};
  const ids = { nome: `${id}-nome`, alternativas: `${id}-alt-0` };

  const trocarTipo = (t: TipoQuestao) => {
    setTipo(t);
    if (t === 'vf') setAlternativas(VF());
    else if (tipo === 'vf') setAlternativas([novaAlt(), novaAlt(), novaAlt()]);
    else if (t === 'multipla') {
      // Só uma correta: mantém a primeira marcada.
      let achou = false;
      setAlternativas((as: Alternativa[]) => as.map((a) => {
        if (a.correta && !achou) {
          achou = true;
          return a;
        }
        return { ...a, correta: false };
      }));
    }
    if (t !== 'multiplas') setParcial(false);
  };

  const marcarCorreta = (altId: string, v: boolean) =>
    setAlternativas((as: Alternativa[]) => as.map((a) => (tipo === 'multiplas' ? (a.id === altId ? { ...a, correta: v } : a) : { ...a, correta: a.id === altId })));

  const salvar = () => {
    setTentou(true);
    const primeiro = (Object.keys(erros) as (keyof typeof erros)[]).find((k) => erros[k]);
    if (primeiro) {
      focarDepois(primeiro === 'alternativas' ? (alternativas.length ? `${id}-alt-${alternativas[0].id}` : `${id}-add`) : ids[primeiro]);
      return;
    }
    const q = biblioteca.criarQuestao({
      nome: nome.trim(),
      enunciado: sanitizarHtml(enunciado),
      tipo,
      tipoAvaliacao,
      tags,
      dificuldade,
      alternativas: comAlternativas ? preenchidas.map((a) => ({ ...a, texto: a.texto.trim(), correta: pesquisa ? false : a.correta })) : [],
      sortear: comAlternativas && sortear,
      parcial: tipo === 'multiplas' && parcial,
    });
    nivel.concluir(() => onCriado(q));
  };

  return (
    <Tela
      tipo="questao"
      titulo="Nova questão"
      subtitulo="Escreva o enunciado, as alternativas e marque a resposta certa."
      rodape={
        <Rodape aviso={tentou && (erros.nome || erros.alternativas) ? erros.nome && erros.alternativas ? 'Revise os campos destacados.' : (erros.nome ?? erros.alternativas) : ''} info={`Ao salvar, ela entra ${destino}.`}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Salvar questão
          </button>
        </Rodape>
      }
    >
      <Bloco titulo="Questão">
        <div className="vf-grade">
          <Campo id={ids.nome} rotulo="Nome" obrigatorio erro={e.nome} dica="Usado para encontrar a questão no banco; o aluno não vê." className="vf-span-2">
            <input {...ariaCampo(ids.nome, e.nome, true, true)} className="adm-input" value={nome} maxLength={140} placeholder="Ex.: LGPD — bases legais" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setNome(ev.target.value)} />
          </Campo>
          <div className="vf-campo vf-span-2">
            <span className="vf-rotulo">Enunciado</span>
            <div className="vf-rte">
              <RichTextEditor value="" onChange={setEnunciado} sanitize={sanitizarHtml} label="Enunciado da questão" />
            </div>
          </div>
          <Campo id={`${id}-tipo`} rotulo="Tipo">
            <select id={`${id}-tipo`} className="adm-input" value={tipo} onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => trocarTipo(ev.target.value as TipoQuestao)}>
              {TIPOS_QUESTAO.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.rotulo}
                </option>
              ))}
            </select>
          </Campo>
          <Campo id={`${id}-tav`} rotulo="Tipo de avaliação" dica={pesquisa ? 'Em pesquisas não há resposta certa.' : undefined}>
            <select {...ariaCampo(`${id}-tav`, undefined, pesquisa)} className="adm-input" value={tipoAvaliacao} onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => setTipoAvaliacao(ev.target.value as TipoAvaliacaoQuestao)}>
              {TIPOS_AVALIACAO_QUESTAO.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Campo>
          <div className="vf-span-2">
            <CampoTags id={`${id}-tags`} rotulo="Tags" valor={tags} onChange={setTags} sugestoes={sugestoes} />
          </div>
          <Campo id={`${id}-dif`} rotulo="Nível de dificuldade" grupo className="vf-span-2">
            <Segmentado rotulo="Nível de dificuldade" rotuloId={`${id}-dif-rot`} valor={dificuldade} onChange={setDificuldade} opcoes={DIFICULDADES.map((d) => ({ valor: d, rotulo: d }))} />
          </Campo>
        </div>
      </Bloco>

      <Bloco
        titulo="Alternativas"
        descricao={
          !comAlternativas
            ? 'Questão dissertativa: o aluno responde com texto livre.'
            : pesquisa
              ? 'Pesquisa: as alternativas são opções de resposta, sem certa ou errada.'
              : tipo === 'multiplas'
                ? 'Marque todas as alternativas corretas.'
                : 'Marque a alternativa correta.'
        }
      >
        {comAlternativas && (
          <div className={`vf-alts${e.alternativas ? ' is-invalido' : ''}`} role="group" aria-label="Alternativas" aria-describedby={e.alternativas ? `${id}-alt-erro` : undefined}>
            {alternativas.map((a, i) => (
              <div key={a.id} className={`vf-alt${a.correta && !pesquisa ? ' is-correta' : ''}`}>
                <span className="vf-alt-letra" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                {!pesquisa && (
                  <label className="vf-alt-certa" title={tipo === 'multiplas' ? 'Correta' : 'Marcar como correta'}>
                    <input
                      type={tipo === 'multiplas' ? 'checkbox' : 'radio'}
                      name={`${id}-certa`}
                      aria-label={`Alternativa ${String.fromCharCode(65 + i)} correta`}
                      className="adm-check"
                      checked={a.correta}
                      onChange={(ev: React.ChangeEvent<HTMLInputElement>) => marcarCorreta(a.id, ev.target.checked)}
                    />
                    <span>Correta</span>
                  </label>
                )}
                <input
                  id={`${id}-alt-${a.id}`}
                  className="adm-input"
                  value={a.texto}
                  readOnly={tipo === 'vf'}
                  aria-label={`Texto da alternativa ${String.fromCharCode(65 + i)}`}
                  placeholder={`Alternativa ${String.fromCharCode(65 + i)}`}
                  onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setAlternativas((as: Alternativa[]) => as.map((x) => (x.id === a.id ? { ...x, texto: ev.target.value } : x)))}
                />
                {tipo !== 'vf' && (
                  <button
                    type="button"
                    className="vf-icobtn is-perigo"
                    aria-label={`Remover alternativa ${String.fromCharCode(65 + i)}`}
                    disabled={alternativas.length <= 2}
                    onClick={() => setAlternativas((as: Alternativa[]) => as.filter((x) => x.id !== a.id))}
                  >
                    <Trash2 aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
            {tipo !== 'vf' && (
              <button type="button" id={`${id}-add`} className="adm-btn is-ghost is-sm vf-alt-add" disabled={alternativas.length >= 10} onClick={() => {
                const nova = novaAlt();
                setAlternativas((as: Alternativa[]) => [...as, nova]);
                focarDepois(`${id}-alt-${nova.id}`);
              }}>
                <Plus aria-hidden="true" />
                Adicionar alternativa
              </button>
            )}
            {e.alternativas && (
              <span className="vf-erro" id={`${id}-alt-erro`} role="alert">
                {e.alternativas}
              </span>
            )}
          </div>
        )}
      </Bloco>

      {comAlternativas && (
        <Bloco titulo="Opções">
          <Check rotulo="Sortear ordem das alternativas" descricao="Cada aluno vê as alternativas em uma ordem diferente." checked={sortear} onChange={setSortear} />
          <Check
            rotulo="Considerar resultado parcial"
            descricao={tipo === 'multiplas' ? 'Acertos parciais valem parte da nota da questão.' : 'Disponível em questões de múltiplas respostas.'}
            checked={parcial}
            disabled={tipo !== 'multiplas' || pesquisa}
            onChange={setParcial}
          />
        </Bloco>
      )}
    </Tela>
  );
}
