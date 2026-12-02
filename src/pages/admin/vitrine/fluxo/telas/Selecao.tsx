import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check as CheckIcon, Clock, Plus, Search, SearchX, Sparkles, X } from 'lucide-react';
import { useAdminToast } from '../../../adminUi';
import { TREINAMENTO_CATEGORIAS, TRILHA_CATEGORIAS, formatPreco } from '../../../conteudoData';
import { norm } from '../../../relatorioUi';
import { TIPO_META } from '../../contrato';
import {
  CERTIFICADOS_LECTOR,
  DIFICULDADES,
  VERSOES_SCORM,
  minutosDe,
  nomeCategoriaTreinamento,
  nomeCategoriaTrilha,
  rotuloCarga,
  rotuloTipoQuestao,
  useBiblioteca,
  type Biblioteca,
} from '../biblioteca';
import { useFluxo, useNivel, useRealce, useSujo, type TipoCriavel, type TipoSelecionavel } from '../pilha';
import { BotaoCancelar, Miniatura, Rodape, Selo, Tela, Vazio, criadoTxt, ehFeminino, nomeMinusculo, pluralMinusculo, textoDoHtml } from '../ui';

/**
 * Seleção de conteúdos existentes (treinamentos, trilhas, vídeos-link, gravações, avaliações, questões, SCORMs):
 * filtro + busca, lista com checkbox (ou rádio), "Selecionar todos", rodapé "N selecionados".
 * "Não encontrou? Criar novo…" empurra a tela de criação e o item criado volta já marcado.
 */

interface Opcao {
  id: string;
  titulo: string;
  descricao?: string;
  imagem?: string;
  /** Valor do filtro (categoria, provedor…). */
  grupo?: string;
  /** Selo à direita (categoria). */
  selo?: string;
  meta: string[];
  cargaMin?: number;
  criado?: boolean;
}

interface Adaptador {
  opcoes: Opcao[];
  filtro?: { rotulo: string; todos: string; valores: { id: string; nome: string }[] };
}

function adaptar(tipo: TipoSelecionavel, bib: Biblioteca): Adaptador {
  switch (tipo) {
    case 'treinamento':
      return {
        filtro: { rotulo: 'Categoria', todos: 'Todas as categorias', valores: TREINAMENTO_CATEGORIAS },
        opcoes: bib.treinamentos.map((t) => ({
          id: t.id,
          titulo: t.titulo,
          descricao: t.descricao,
          imagem: t.imagem,
          grupo: t.categoriaId,
          selo: nomeCategoriaTreinamento(t.categoriaId),
          meta: [t.tipo, formatPreco(t.preco)],
          cargaMin: minutosDe(t.cargaHoraria),
          criado: t.criado,
        })),
      };
    case 'trilha':
      return {
        filtro: { rotulo: 'Categoria', todos: 'Todas as categorias', valores: TRILHA_CATEGORIAS },
        opcoes: bib.trilhas.map((t) => ({
          id: t.id,
          titulo: t.titulo,
          descricao: t.descricao,
          imagem: t.imagem,
          grupo: t.categoriaId,
          selo: nomeCategoriaTrilha(t.categoriaId),
          meta: t.etapas?.length ? [`${t.etapas.length} ${t.etapas.length === 1 ? 'etapa' : 'etapas'}`] : [],
          cargaMin: minutosDe(t.cargaHoraria),
          criado: t.criado,
        })),
      };
    case 'video':
      return {
        filtro: {
          rotulo: 'Provedor',
          todos: 'Todos os provedores',
          valores: [
            { id: 'YouTube', nome: 'YouTube' },
            { id: 'Vimeo', nome: 'Vimeo' },
            { id: 'Link externo', nome: 'Link externo' },
          ],
        },
        opcoes: bib.videos.map((v) => ({
          id: v.id,
          titulo: v.titulo,
          descricao: v.descricao,
          imagem: v.imagem,
          grupo: v.provedor,
          selo: v.provedor,
          meta: [v.url.replace(/^https?:\/\/(www\.)?/, '')],
          cargaMin: v.duracaoMin,
          criado: v.criado,
        })),
      };
    case 'gravacao':
      return {
        opcoes: bib.gravacoes.map((g) => ({
          id: g.id,
          titulo: g.titulo,
          descricao: g.descricao,
          meta: [new Date(`${g.criadoEm}T12:00:00`).toLocaleDateString('pt-BR'), ...(g.arquivo ? [g.arquivo.nome] : [])],
          cargaMin: g.duracaoMin,
          criado: g.criado,
        })),
      };
    case 'avaliacao':
      return {
        filtro: {
          rotulo: 'Tipo',
          todos: 'Avaliações e pesquisas',
          valores: [
            { id: 'avaliacao', nome: 'Avaliação' },
            { id: 'pesquisa', nome: 'Avaliação de reação/Pesquisa' },
          ],
        },
        opcoes: bib.avaliacoes.map((a) => ({
          id: a.id,
          titulo: a.titulo,
          grupo: a.modo,
          selo: a.modo === 'pesquisa' ? 'Pesquisa' : 'Avaliação',
          meta: [
            `${a.questoes.length} ${a.questoes.length === 1 ? 'questão' : 'questões'}`,
            ...(a.modo === 'avaliacao' && a.notaMinima ? [`nota mínima ${a.notaMinima}%`] : []),
            a.tentativas ? `${a.tentativas} ${a.tentativas === 1 ? 'tentativa' : 'tentativas'}` : 'tentativas ilimitadas',
          ],
          cargaMin: a.tempoLimiteMin || undefined,
          criado: a.criado,
        })),
      };
    case 'questao':
      return {
        filtro: { rotulo: 'Dificuldade', todos: 'Todas as dificuldades', valores: DIFICULDADES.map((d) => ({ id: d, nome: d })) },
        opcoes: bib.questoes.map((q) => ({
          id: q.id,
          titulo: q.nome,
          descricao: textoDoHtml(q.enunciado),
          grupo: q.dificuldade,
          selo: q.dificuldade,
          meta: [rotuloTipoQuestao(q.tipo), q.tipoAvaliacao === 'Todos' ? 'Avaliação e pesquisa' : q.tipoAvaliacao, ...q.tags.slice(0, 3)],
          criado: q.criado,
        })),
      };
    case 'certificado':
      // Certificados já criados na Lector: só se escolhem (não se criam aqui).
      return {
        filtro: { rotulo: 'Orientação', todos: 'Todas as orientações', valores: [{ id: 'Paisagem', nome: 'Paisagem' }, { id: 'Retrato', nome: 'Retrato' }] },
        opcoes: CERTIFICADOS_LECTOR.map((c) => ({ id: c.id, titulo: c.nome, descricao: c.descricao, grupo: c.orientacao, selo: c.orientacao, meta: [`Criado em ${c.criadoEm.split('-').reverse().join('/')}`] })),
      };
    case 'scorm':
    default:
      return {
        filtro: { rotulo: 'Versão', todos: 'Todas as versões', valores: VERSOES_SCORM.map((v) => ({ id: v, nome: v })) },
        opcoes: bib.scorms.map((s) => ({
          id: s.id,
          titulo: s.nome,
          grupo: s.versao,
          selo: s.versao,
          meta: s.arquivo ? [s.arquivo.nome] : ['Sem pacote enviado'],
          criado: s.criado,
        })),
      };
  }
}

const CRIAVEIS = new Set<TipoSelecionavel>(['treinamento', 'trilha', 'video', 'gravacao', 'avaliacao', 'questao', 'scorm']);

export interface TelaSelecaoProps {
  tipo: TipoSelecionavel;
  jaIncluidos: string[];
  rotuloJa: string;
  multiplo?: boolean;
  titulo?: string;
  subtitulo?: string;
  acao?: string;
  permitirCriar?: boolean;
  onSelecionados: (ids: string[]) => void;
}

export function TelaSelecao({ tipo, jaIncluidos, rotuloJa, multiplo = true, titulo, subtitulo, acao, permitirCriar = true, onSelecionados }: TelaSelecaoProps) {
  const bib = useBiblioteca();
  const fluxo = useFluxo();
  const nivel = useNivel();
  const toast = useAdminToast();
  const meta = TIPO_META[tipo];
  const id = useId();
  const { opcoes, filtro } = useMemo(() => adaptar(tipo, bib), [tipo, bib]);
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [aviso, setAviso] = useState('');
  const [realce, realcar] = useRealce();
  const todosRef = useRef<HTMLInputElement>(null);
  const ja = useMemo(() => new Set(jaIncluidos), [jaIncluidos]);

  useSujo(sel.length > 0);

  const filtradas = useMemo(() => {
    const q = norm(busca.trim());
    return opcoes.filter((o) => (!grupo || o.grupo === grupo) && (!q || norm(`${o.titulo} ${o.descricao ?? ''} ${o.meta.join(' ')}`).includes(q)));
  }, [opcoes, busca, grupo]);

  const habilitadas = filtradas.filter((o) => !ja.has(o.id));
  const marcadasFiltradas = habilitadas.filter((o) => sel.includes(o.id)).length;
  const todas = habilitadas.length > 0 && marcadasFiltradas === habilitadas.length;

  useEffect(() => {
    if (todosRef.current) todosRef.current.indeterminate = marcadasFiltradas > 0 && !todas;
  }, [marcadasFiltradas, todas]);

  const alternar = (oid: string) => {
    setAviso('');
    if (!multiplo) {
      setSel([oid]);
      return;
    }
    setSel((s: string[]) => (s.includes(oid) ? s.filter((x) => x !== oid) : [...s, oid]));
  };

  const alternarTodas = () => {
    setAviso('');
    const ids = habilitadas.map((o) => o.id);
    setSel((s: string[]) => (todas ? s.filter((x) => !ids.includes(x)) : [...new Set([...s, ...ids])]));
  };

  const criarNovo = () => {
    fluxo.criar(tipo as TipoCriavel, {
      destino: `já ${fem ? 'marcada' : 'marcado'} nesta seleção`,
      onCriado: ((r: { id: string }) => {
        setSel((s: string[]) => (multiplo ? [...s.filter((x) => x !== r.id), r.id] : [r.id]));
        setBusca('');
        setGrupo('');
        setAviso('');
        realcar([r.id]);
        toast.push(`${meta.rotulo} ${criadoTxt(tipo)} e ${ehFeminino(tipo) ? 'selecionada' : 'selecionado'}`);
      }) as never,
    });
  };

  const confirmar = () => {
    if (!sel.length) {
      setAviso(multiplo ? `Selecione pelo menos ${ehFeminino(tipo) ? 'uma' : 'um'} ${nomeMinusculo(tipo)}.` : `Escolha ${ehFeminino(tipo) ? 'uma' : 'um'} ${nomeMinusculo(tipo)}.`);
      return;
    }
    // Mantém a ordem em que aparecem na lista (mais previsível no carrossel).
    const ordem = opcoes.map((o) => o.id).filter((x) => sel.includes(x));
    nivel.concluir(() => onSelecionados(ordem));
  };

  const podeCriar = permitirCriar && CRIAVEIS.has(tipo);
  const limparFiltros = () => {
    setBusca('');
    setGrupo('');
  };
  const n = sel.length;
  const plural = pluralMinusculo(tipo);
  const fem = ehFeminino(tipo);

  const barra = (
    <div className="vf-filtros">
      {filtro && (
        <label className="vf-filtro">
          <span className="adm-sr-only">{filtro.rotulo}</span>
          <select className="adm-input" value={grupo} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setGrupo(e.target.value)} aria-label={filtro.rotulo}>
            <option value="">{filtro.todos}</option>
            {filtro.valores.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nome}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="vf-busca">
        <Search aria-hidden="true" />
        <input
          type="search"
          className="adm-input"
          placeholder={`Pesquisar ${plural}`}
          aria-label={`Pesquisar ${plural}`}
          value={busca}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusca(e.target.value)}
        />
        {busca && (
          <button type="button" className="vf-busca-limpar" aria-label="Limpar busca" onClick={() => setBusca('')}>
            <X aria-hidden="true" />
          </button>
        )}
      </div>
      <span className="vf-filtros-cont" aria-live="polite">
        {filtradas.length} {filtradas.length === 1 ? 'resultado' : 'resultados'}
      </span>
    </div>
  );

  return (
    <Tela
      tipo={tipo}
      titulo={titulo ?? `Adicionar ${plural}`}
      subtitulo={subtitulo ?? `Marque ${ehFeminino(tipo) ? 'as' : 'os'} ${plural} e clique em “${acao ?? 'Adicionar'}”.`}
      barra={barra}
      rodape={
        <Rodape
          aviso={aviso}
          info={
            <span className="vf-cont-sel">
              <strong>{n}</strong> {n === 1 ? (multiplo ? 'selecionado' : 'escolhido') : multiplo ? 'selecionados' : 'escolhidos'}
              {n > 0 && multiplo && (
                <button type="button" className="vf-link" onClick={() => setSel([])}>
                  Limpar
                </button>
              )}
            </span>
          }
        >
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={confirmar}>
            {acao ?? 'Adicionar'}
            {multiplo && n > 0 ? ` (${n})` : ''}
          </button>
        </Rodape>
      }
    >
      {opcoes.length === 0 ? (
        <Vazio
          Icone={meta.Icone}
          titulo={`Nenhum${fem ? 'a' : ''} ${nomeMinusculo(tipo)} na biblioteca ainda`}
          texto={fem ? 'Crie a primeira agora: ao salvar, ela já volta marcada nesta lista.' : 'Crie o primeiro agora: ao salvar, ele já volta marcado nesta lista.'}
        >
          {podeCriar && (
            <button type="button" className="adm-btn is-primary" onClick={criarNovo}>
              <Plus aria-hidden="true" />
              Criar {ehFeminino(tipo) ? 'nova' : 'novo'} {nomeMinusculo(tipo)}
            </button>
          )}
        </Vazio>
      ) : filtradas.length === 0 ? (
        <Vazio Icone={SearchX} titulo="Nenhum resultado" texto={busca ? `Nada encontrado para “${busca.trim()}”${grupo ? ' com o filtro escolhido' : ''}.` : 'Nenhum item com o filtro escolhido.'}>
          <button type="button" className="adm-btn is-ghost" onClick={limparFiltros}>
            Limpar filtros
          </button>
          {podeCriar && (
            <button type="button" className="adm-btn is-outline" onClick={criarNovo}>
              <Plus aria-hidden="true" />
              Criar {ehFeminino(tipo) ? 'nova' : 'novo'} {nomeMinusculo(tipo)}
            </button>
          )}
        </Vazio>
      ) : (
        <>
          <div className="vf-lista" role="group" aria-label={titulo ?? `Lista de ${plural}`}>
            {multiplo && (
              <label className="vf-lista-cab">
                <input ref={todosRef} type="checkbox" className="adm-check" checked={todas} disabled={!habilitadas.length} onChange={alternarTodas} />
                <span>
                  Selecionar todos <span className="vf-muted">({habilitadas.length}{filtradas.length !== opcoes.length ? ' filtrados' : ''})</span>
                </span>
              </label>
            )}
            {filtradas.map((o) => {
              const bloqueado = ja.has(o.id);
              const marcado = bloqueado || sel.includes(o.id);
              return (
                <label
                  key={o.id}
                  className={`vf-opcao${marcado && !bloqueado ? ' is-sel' : ''}${bloqueado ? ' is-off' : ''}${realce.has(o.id) ? ' is-realce' : ''}`}
                  title={bloqueado ? rotuloJa : undefined}
                >
                  <input
                    type={multiplo ? 'checkbox' : 'radio'}
                    name={multiplo ? undefined : `${id}-r`}
                    className="adm-check"
                    checked={marcado}
                    disabled={bloqueado}
                    onChange={() => alternar(o.id)}
                    aria-describedby={`${id}-${o.id}-d`}
                  />
                  <Miniatura tipo={tipo} imagem={o.imagem} />
                  <span className="vf-opcao-txt">
                    <span className="vf-opcao-titulo">{o.titulo}</span>
                    <span className="vf-opcao-desc" id={`${id}-${o.id}-d`}>
                      {o.descricao || o.meta.join(' · ')}
                    </span>
                    {o.descricao && o.meta.length > 0 && <span className="vf-opcao-meta">{o.meta.filter(Boolean).join(' · ')}</span>}
                  </span>
                  <span className="vf-opcao-lado">
                    {bloqueado ? (
                      <Selo variante="ja" Icone={CheckIcon}>
                        {rotuloJa}
                      </Selo>
                    ) : o.criado ? (
                      <Selo variante="novo" Icone={Sparkles}>
                        Novo
                      </Selo>
                    ) : null}
                    {o.selo && <Selo>{o.selo}</Selo>}
                    {o.cargaMin ? (
                      <span className="vf-carga-txt">
                        <Clock aria-hidden="true" />
                        {rotuloCarga(o.cargaMin)}
                      </span>
                    ) : null}
                  </span>
                </label>
              );
            })}
          </div>
          {podeCriar && (
            <div className="vf-criar-dica">
              <span>Não encontrou?</span>
              <button type="button" className="adm-btn is-outline is-sm" onClick={criarNovo}>
                <Plus aria-hidden="true" />
                Criar {ehFeminino(tipo) ? 'nova' : 'novo'} {nomeMinusculo(tipo)}
              </button>
            </div>
          )}
        </>
      )}
    </Tela>
  );
}
