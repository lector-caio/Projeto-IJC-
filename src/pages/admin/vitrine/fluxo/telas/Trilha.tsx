import React, { useId, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Award, Check as CheckIco, ChevronDown, Import, ListTree, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog, useAdminToast } from '../../../adminUi';
import { FUNCOES_TREINAMENTO, TRILHA_CATEGORIAS } from '../../../conteudoData';
import { TIPO_META, novoId } from '../../contrato';
import {
  CERTIFICADOS_LECTOR,
  CONFIG_TRILHA_PADRAO,
  MODELOS_CERTIFICADO,
  biblioteca,
  etapasDaTrilha,
  getBiblioteca,
  hhmmss,
  minutosDe,
  novoItemEtapa,
  rotuloCarga,
  type BibTrilha,
  type Certificado,
  type ConfigTrilha,
  type Etapa,
  type ItemEtapa,
  type TipoItemEtapa,
  type Turma,
} from '../biblioteca';
import { focarDepois, useFluxo, useNivel, useRealce, useSujo, type PadraoCriacao } from '../pilha';
import {
  Abas,
  Bloco,
  BotaoCancelar,
  Campo,
  CampoImagem,
  CampoNumero,
  LinhaInterruptor,
  Menu,
  PERMISSAO_PADRAO,
  PainelAba,
  Rodape,
  SecaoTurmas,
  SeletorCategoriaRamos,
  SeloTipo,
  TURMA_PADRAO,
  Tela,
  Vazio,
  ariaCampo,
  criadoTxt,
  ehFeminino,
} from '../ui';

/**
 * Nova trilha: abas Geral, Etapas, Turmas (com as permissões dentro), Certificado.
 * Etapas em sanfona; cada etapa adiciona conteúdos existentes ou cria (Treinamento abre a tela completa, aninhada).
 */

interface Props {
  destino: string;
  onCriado: (t: BibTrilha) => void;
  padrao?: PadraoCriacao;
  /** Editar: a trilha abre preenchida e o salvar grava por cima. */
  editar?: BibTrilha;
}

type AbaId = 'geral' | 'etapas' | 'turmas' | 'certificado';

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const etapaNova = (n: number): Etapa => ({ id: novoId('et'), nome: `Etapa ${n}`, itens: [] });
/** "etapa 1" (nome padrão) ou etapa “Fundamentos”. */
const nomeEtapa = (e: Etapa) => (/^etapa\s+\d+$/i.test(e.nome.trim()) ? e.nome.trim().toLowerCase() : `etapa “${e.nome.trim() || 'sem nome'}”`);
const CERT_PADRAO: Certificado = { emitir: true, modelo: MODELOS_CERTIFICADO[0], notaMinima: 70 };
const GERAL_INICIAL = { titulo: '', descricao: '', categoriaId: '', imagem: '', cargaManual: null as number | null };

export function TelaTrilha({ destino, onCriado, editar }: Props) {
  const fluxo = useFluxo();
  const nivel = useNivel();
  const toast = useAdminToast();
  const id = useId();
  const [aba, setAba] = useState<AbaId>('geral');
  const ini = useMemo(() => {
    if (!editar) return { g: GERAL_INICIAL, etapas: [etapaNova(1)], turmas: [{ ...TURMA_PADRAO, id: novoId('tu'), permissao: PERMISSAO_PADRAO }] as Turma[], cert: CERT_PADRAO, cfg: CONFIG_TRILHA_PADRAO };
    const etapas = editar.etapas?.length ? editar.etapas : [etapaNova(1)];
    const soma = etapas.reduce((s, e) => s + e.itens.reduce((t, i) => t + (i.cargaMin || 0), 0), 0);
    const min = minutosDe(editar.cargaHoraria);
    return {
      g: { titulo: editar.titulo, descricao: editar.descricao, categoriaId: editar.categoriaId, imagem: editar.imagem ?? '', cargaManual: min && min !== soma ? min : null },
      etapas,
      // As permissões ficam dentro da turma (antes eram uma aba à parte).
      turmas: (editar.turmas?.length ? editar.turmas : [{ ...TURMA_PADRAO, ...editar.turma, permissao: editar.turma?.permissao ?? editar.permissao ?? PERMISSAO_PADRAO }]).map((t) => ({ ...t, id: t.id ?? novoId('tu') })),
      cert: editar.certificado ?? CERT_PADRAO,
      cfg: { ...CONFIG_TRILHA_PADRAO, ...editar.config },
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [g, setG] = useState(ini.g);
  const [etapas, setEtapas] = useState<Etapa[]>(() => ini.etapas);
  const [abertas, setAbertas] = useState<string[]>(() => [ini.etapas[0].id]);
  const [turmas, setTurmas] = useState<Turma[]>(ini.turmas);
  /** Turma aberta para editar (null = lista). */
  const [turmaAberta, setTurmaAberta] = useState(null as string | null);
  const [cert, setCert] = useState<Certificado>(ini.cert);
  const [cfg, setCfg] = useState<ConfigTrilha>(ini.cfg);
  const setC = (p: Partial<ConfigTrilha>) => setCfg((v: ConfigTrilha) => ({ ...v, ...p }));
  const [excluir, setExcluir] = useState<Etapa | null>(null);
  const [tentou, setTentou] = useState(false);
  const [realce, realcar] = useRealce();

  const inicialEtapas = useMemo(() => JSON.stringify(etapas.map((e) => ({ nome: e.nome, itens: e.itens }))), []); // eslint-disable-line react-hooks/exhaustive-deps
  const inicial = useMemo(() => JSON.stringify([ini.g, ini.turmas, ini.cert, ini.cfg]), [ini]);
  useSujo(JSON.stringify([g, turmas, cert, cfg]) !== inicial || JSON.stringify(etapas.map((e) => ({ nome: e.nome, itens: e.itens }))) !== inicialEtapas);

  const setGeral = (p: Partial<typeof g>) => setG((v: typeof g) => ({ ...v, ...p }));
  const soma = etapas.reduce((s, e) => s + e.itens.reduce((t, i) => t + (i.cargaMin || 0), 0), 0);
  const carga = g.cargaManual ?? soma;
  const totalItens = etapas.reduce((s, e) => s + e.itens.length, 0);

  const precoDe = (t: Turma) => (t.gratuita ? 0 : Number(String(t.preco).replace(',', '.')) || 0);
  /** Primeira turma com preço Fixo sem valor. */
  const turmaSemPreco = turmas.find((t) => !t.gratuita && !(precoDe(t) > 0));
  const erros = {
    titulo: g.titulo.trim() ? undefined : 'Informe o nome da trilha.',
    turmaPreco: turmaSemPreco ? `Informe o preço da turma “${turmaSemPreco.nome || 'sem nome'}” ou marque como gratuita.` : undefined,
  };
  const e: Partial<typeof erros> = tentou ? erros : {};

  // ── Etapas ──
  const alternarEtapa = (eid: string) => setAbertas((as: string[]) => (as.includes(eid) ? as.filter((x) => x !== eid) : [...as, eid]));
  const abrirEtapas = (ids: string[]) => setAbertas((as: string[]) => [...new Set([...as, ...ids])]);

  const novaEtapa = () => {
    const nova = etapaNova(etapas.length + 1);
    setEtapas((es: Etapa[]) => [...es, nova]);
    abrirEtapas([nova.id]);
    realcar([nova.id]);
    focarDepois(`${id}-et-${nova.id}`);
  };

  const mudarEtapa = (eid: string, p: Partial<Etapa>) => setEtapas((es: Etapa[]) => es.map((x) => (x.id === eid ? { ...x, ...p } : x)));
  const moverEtapa = (i: number, d: -1 | 1) =>
    setEtapas((es: Etapa[]) => {
      const j = i + d;
      if (j < 0 || j >= es.length) return es;
      const c = [...es];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const removerEtapa = (et: Etapa) => {
    setEtapas((es: Etapa[]) => es.filter((x) => x.id !== et.id));
    setExcluir(null);
    toast.push(`Etapa “${et.nome.trim() || 'sem nome'}” excluída`, 'info');
  };

  const mudarItem = (eid: string, uid: string, p: Partial<ItemEtapa>) =>
    setEtapas((es: Etapa[]) => es.map((x) => (x.id === eid ? { ...x, itens: x.itens.map((i) => (i.uid === uid ? { ...i, ...p } : i)) } : x)));
  const moverItem = (eid: string, i: number, d: -1 | 1) =>
    setEtapas((es: Etapa[]) =>
      es.map((x) => {
        if (x.id !== eid) return x;
        const j = i + d;
        if (j < 0 || j >= x.itens.length) return x;
        const c = [...x.itens];
        [c[i], c[j]] = [c[j], c[i]];
        return { ...x, itens: c };
      }),
    );
  const removerItem = (eid: string, it: ItemEtapa) => {
    setEtapas((es: Etapa[]) => es.map((x) => (x.id === eid ? { ...x, itens: x.itens.filter((i) => i.uid !== it.uid) } : x)));
    toast.push(`“${it.nome}” removido da etapa`, 'info');
  };

  const adicionarItens = (et: Etapa, novos: ItemEtapa[], msg: string) => {
    const unicos = novos.filter((n) => !et.itens.some((i) => i.tipo === n.tipo && i.refId === n.refId));
    if (!unicos.length) return;
    setEtapas((es: Etapa[]) => es.map((x) => (x.id === et.id ? { ...x, itens: [...x.itens, ...unicos.filter((n) => !x.itens.some((i) => i.tipo === n.tipo && i.refId === n.refId))] } : x)));
    abrirEtapas([et.id]);
    setAba('etapas');
    realcar(unicos.map((n) => n.uid));
    toast.push(msg);
  };

  const idsNaTrilha = (t: TipoItemEtapa) => etapas.flatMap((x) => x.itens.filter((i) => i.tipo === t).map((i) => i.refId));
  const msgExistentes = (et: Etapa, n: number) => (n === 1 ? `1 conteúdo adicionado à ${nomeEtapa(et)}` : `${n} conteúdos adicionados à ${nomeEtapa(et)}`);
  const msgCriado = (et: Etapa, t: TipoItemEtapa) => `${TIPO_META[t].rotulo} ${criadoTxt(t)} e ${ehFeminino(t) ? 'adicionada' : 'adicionado'} à ${nomeEtapa(et)}`;

  const itensDeIds = (t: Exclude<TipoItemEtapa, 'documento'>, ids: string[]): ItemEtapa[] => {
    const b = getBiblioteca();
    return ids.flatMap((rid) => {
      if (t === 'treinamento') {
        const x = b.treinamentos.find((y) => y.id === rid);
        return x ? [novoItemEtapa('treinamento', x.id, x.titulo, minutosDe(x.cargaHoraria))] : [];
      }
      if (t === 'avaliacao') {
        const x = b.avaliacoes.find((y) => y.id === rid);
        return x ? [novoItemEtapa('avaliacao', x.id, x.titulo, x.tempoLimiteMin)] : [];
      }
      const s = b.scorms.find((y) => y.id === rid);
      return s ? [novoItemEtapa('scorm', s.id, s.nome)] : [];
    });
  };

  const adicionarExistente = (et: Etapa, t: TipoItemEtapa) => {
    if (t === 'documento') {
      fluxo.documentos({
        jaIncluidos: idsNaTrilha('documento'),
        rotuloJa: 'Já na trilha',
        acao: 'Selecionar',
        subtitulo: `Marque os documentos que entram na ${nomeEtapa(et)}.`,
        onSelecionados: (docs) => adicionarItens(et, docs.map((d) => novoItemEtapa('documento', d.id, d.nome)), msgExistentes(et, docs.length)),
      });
      return;
    }
    fluxo.selecionar(t, {
      jaIncluidos: idsNaTrilha(t),
      rotuloJa: 'Já na trilha',
      rotulo: TIPO_META[t].plural,
      titulo: `Adicionar ${t === 'scorm' ? 'SCORMs' : TIPO_META[t].plural.toLowerCase()} à ${nomeEtapa(et)}`,
      onSelecionados: (ids) => adicionarItens(et, itensDeIds(t, ids), msgExistentes(et, ids.length)),
    });
  };

  const criarConteudo = (et: Etapa, t: TipoItemEtapa) => {
    const destinoFilho = `na ${nomeEtapa(et)} da trilha`;
    if (t === 'treinamento') {
      fluxo.criar('treinamento', { destino: destinoFilho, onCriado: (x) => adicionarItens(et, [novoItemEtapa('treinamento', x.id, x.titulo, minutosDe(x.cargaHoraria))], msgCriado(et, 'treinamento')) });
    } else if (t === 'avaliacao') {
      fluxo.criar('avaliacao', { destino: destinoFilho, onCriado: (x) => adicionarItens(et, [novoItemEtapa('avaliacao', x.id, x.titulo, x.tempoLimiteMin)], msgCriado(et, 'avaliacao')) });
    } else if (t === 'documento') {
      fluxo.criar('documento', {
        destino: destinoFilho,
        onCriado: (docs) => adicionarItens(et, docs.map((d) => novoItemEtapa('documento', d.id, d.nome)), docs.length === 1 && docs[0].criado ? msgCriado(et, 'documento') : msgExistentes(et, docs.length)),
      });
    } else {
      fluxo.criar('scorm', { destino: destinoFilho, onCriado: (x) => adicionarItens(et, [novoItemEtapa('scorm', x.id, x.nome)], msgCriado(et, 'scorm')) });
    }
  };

  const importar = () =>
    fluxo.selecionar('trilha', {
      multiplo: false,
      jaIncluidos: [],
      rotuloJa: '',
      permitirCriar: false,
      rotulo: 'Importar etapas',
      titulo: 'Importar etapas de outra trilha',
      subtitulo: 'Escolha uma trilha: as etapas e os conteúdos dela são copiados para esta.',
      acao: 'Importar etapas',
      onSelecionados: ([tid]) => {
        const b = getBiblioteca();
        const origem = b.trilhas.find((x) => x.id === tid);
        const novas = etapasDaTrilha(b, tid);
        if (!novas.length) return;
        setEtapas((es: Etapa[]) => (es.length === 1 && !es[0].itens.length && /^etapa\s+1$/i.test(es[0].nome.trim()) ? novas : [...es, ...novas]));
        setAbertas(novas.map((x) => x.id));
        setAba('etapas');
        realcar(novas.map((x) => x.id));
        toast.push(`${novas.length} ${novas.length === 1 ? 'etapa importada' : 'etapas importadas'} de “${origem?.titulo ?? 'outra trilha'}”`);
      },
    });

  // ── Salvar ──
  const salvar = () => {
    setTentou(true);
    if (erros.titulo) {
      setAba('geral');
      focarDepois(`${id}-nome`);
      return;
    }
    if (erros.turmaPreco && turmaSemPreco) {
      setAba('turmas');
      setTurmaAberta(turmaSemPreco.id ?? null);
      focarDepois(`${id}-turma-tpreco`);
      return;
    }
    const dados = {
      titulo: g.titulo.trim(),
      descricao: g.descricao.trim(),
      categoriaId: g.categoriaId,
      cargaHoraria: hhmmss(carga),
      imagem: g.imagem || undefined,
      etapas: etapas.map((x, i) => ({ ...x, nome: x.nome.trim() || `Etapa ${i + 1}` })),
      turmas,
      turma: turmas[0],
      certificado: cert,
      permissao: turmas[0]?.permissao ?? PERMISSAO_PADRAO,
      config: { ...cfg, termosTexto: cfg.termosTexto.trim() },
    };
    const t = editar ? (biblioteca.atualizar('trilhas', { ...editar, ...dados }) as BibTrilha) : biblioteca.criarTrilha(dados);
    nivel.concluir(() => onCriado(t));
  };

  const qtdErros = [erros.titulo, erros.turmaPreco].filter(Boolean).length;
  const TIPOS_ETAPA: TipoItemEtapa[] = ['treinamento', 'avaliacao', 'documento', 'scorm'];

  return (
    <Tela
      tipo="trilha"
      titulo={editar ? 'Editar trilha' : 'Nova trilha'}
      subtitulo={editar ? 'Altere os dados da trilha; o carrossel se atualiza ao salvar.' : `Cadastre uma nova trilha; ao salvar, ela entra ${destino}.`}
      abas={
        <Abas
          rotulo="Seções da trilha"
          ativa={aba}
          onTrocar={(x) => setAba(x as AbaId)}
          abas={[
            { id: 'geral', rotulo: 'Geral', erro: !!e.titulo },
            { id: 'etapas', rotulo: 'Etapas', contador: etapas.length },
            { id: 'turmas', rotulo: 'Turmas', erro: !!e.turmaPreco, contador: turmas.length },
            { id: 'certificado', rotulo: 'Certificado' },
          ]}
        />
      }
      rodape={
        <Rodape
          aviso={tentou && qtdErros ? (qtdErros === 1 ? (erros.titulo ?? erros.turmaPreco) : 'Revise os campos destacados.') : ''}
          info={`${etapas.length} ${etapas.length === 1 ? 'etapa' : 'etapas'} · ${totalItens} ${totalItens === 1 ? 'conteúdo' : 'conteúdos'} · ${rotuloCarga(carga)}`}
        >
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Salvar trilha
          </button>
        </Rodape>
      }
    >
      {aba === 'geral' && (
        <PainelAba rotulo="Geral">
          <Bloco titulo="Geral">
            <div className="vf-grade">
              <div className="vf-span-2">
                <CampoImagem id={`${id}-capa`} rotulo="Capa" valor={g.imagem} onChange={(v) => setGeral({ imagem: v })} />
              </div>
              <Campo id={`${id}-nome`} rotulo="Nome" obrigatorio erro={e.titulo} className="vf-span-2">
                <input {...ariaCampo(`${id}-nome`, e.titulo, false, true)} className="adm-input" value={g.titulo} maxLength={140} placeholder="Ex.: Trilha Formação de Líderes" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setGeral({ titulo: ev.target.value })} />
              </Campo>
              <Campo id={`${id}-funcoes`} rotulo="Funções">
                <select id={`${id}-funcoes`} className="adm-input" value={cfg.funcoes[0] ?? ''} onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => setC({ funcoes: ev.target.value ? [ev.target.value] : [] })}>
                  <option value="">Selecione…</option>
                  {FUNCOES_TREINAMENTO.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </Campo>
              <CampoNumero id={`${id}-aprov`} rotulo="Aproveitamento mínimo para aprovação" unidade="%" valor={cfg.aproveitamentoMin} onChange={(n) => setC({ aproveitamentoMin: n })} />
              <Campo id={`${id}-cat`} rotulo="Categoria" className="vf-span-2">
                <SeletorCategoriaRamos id={`${id}-cat`} value={g.categoriaId} categorias={TRILHA_CATEGORIAS} onChange={(categoriaId) => setGeral({ categoriaId })} />
              </Campo>
            </div>
            <LinhaInterruptor titulo="Impedir matrículas de serem concluídas" ligado={cfg.impedirConclusao} onChange={(v) => setC({ impedirConclusao: v })} />
            <div className="vf-grade">
              <Campo id={`${id}-desc`} rotulo="Descrição" className="vf-span-2">
                <textarea id={`${id}-desc`} className="adm-input" rows={3} maxLength={800} value={g.descricao} placeholder="O objetivo da trilha e o que o aluno conquista ao concluir." onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => setGeral({ descricao: ev.target.value })} />
              </Campo>
            </div>
          </Bloco>

          <Bloco titulo="Gamificação">
            <LinhaInterruptor titulo="Utilizar pontuação personalizada" descricao="Sobrescreve os valores padrões do portal." ligado={cfg.pontuacaoPersonalizada} onChange={(v) => setC({ pontuacaoPersonalizada: v })} />
            <div className="vf-grade">
              <CampoNumero id={`${id}-ptconc`} rotulo="Pontos adquiridos ao concluir a trilha" unidade="pts" max={99999} valor={cfg.pontosConcluir} desabilitado={!cfg.pontuacaoPersonalizada} onChange={(n) => setC({ pontosConcluir: n })} />
              <CampoNumero id={`${id}-ptaprov`} rotulo="Pontos adquiridos ao aprovar na trilha" unidade="pts" max={99999} valor={cfg.pontosAprovar} desabilitado={!cfg.pontuacaoPersonalizada} onChange={(n) => setC({ pontosAprovar: n })} />
            </div>
          </Bloco>

          <Bloco titulo="Matrículas">
            <LinhaInterruptor titulo="Limitar tentativas de matrículas por usuário" ligado={cfg.limitarTentativas} onChange={(v) => setC({ limitarTentativas: v })} />
            <LinhaInterruptor titulo="Enviar e-mail aos usuários da lista de espera quando uma vaga for disponibilizada" ligado={cfg.emailListaEspera} onChange={(v) => setC({ emailListaEspera: v })} />
          </Bloco>

          <Bloco titulo="Termos de aceite">
            <LinhaInterruptor titulo="Habilitar termos de aceite" ligado={cfg.termosAceite} onChange={(v) => setC({ termosAceite: v })} />
            {cfg.termosAceite && (
              <Campo id={`${id}-termos`} rotulo="Termo de aceite" dica="O aluno precisa aceitar este texto antes de começar a trilha.">
                <textarea id={`${id}-termos`} className="adm-input" rows={5} maxLength={5000} value={cfg.termosTexto} placeholder="Escreva aqui o termo que o aluno vai ler e aceitar." autoFocus onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => setC({ termosTexto: ev.target.value })} />
              </Campo>
            )}
          </Bloco>
        </PainelAba>
      )}

      {aba === 'etapas' && (
        <PainelAba rotulo="Etapas">
          <div className="vf-etapas-barra">
            <button type="button" className="adm-btn is-outline is-sm" onClick={novaEtapa}>
              <Plus aria-hidden="true" />
              Nova etapa
            </button>
            <button type="button" className="adm-btn is-ghost is-sm" onClick={importar}>
              <Import aria-hidden="true" />
              Importar etapas de outra trilha
            </button>
            <span className="vf-dica">O aluno avança etapa por etapa, na ordem abaixo.</span>
          </div>
          {etapas.length === 0 ? (
            <Bloco>
              <Vazio compacto Icone={ListTree} titulo="Nenhuma etapa" texto="Crie a primeira etapa ou importe as etapas de outra trilha.">
                <button type="button" className="adm-btn is-primary is-sm" onClick={novaEtapa}>
                  <Plus aria-hidden="true" />
                  Nova etapa
                </button>
              </Vazio>
            </Bloco>
          ) : (
            <ol className="vf-etapas">
              {etapas.map((et, ei) => {
                const aberta = abertas.includes(et.id);
                const cargaEt = et.itens.reduce((s, i) => s + (i.cargaMin || 0), 0);
                return (
                  <li key={et.id} className={`vf-etapa${aberta ? ' is-aberta' : ''}${realce.has(et.id) ? ' is-realce' : ''}`}>
                    <div className="vf-etapa-cab">
                      <button type="button" className="vf-icobtn" aria-expanded={aberta} aria-controls={`${id}-corpo-${et.id}`} aria-label={`${aberta ? 'Recolher' : 'Expandir'} etapa ${ei + 1}`} onClick={() => alternarEtapa(et.id)}>
                        <ChevronDown className={`vf-seta${aberta ? ' is-aberta' : ''}`} aria-hidden="true" />
                      </button>
                      <span className="vf-etapa-num" aria-hidden="true">
                        {ei + 1}
                      </span>
                      <input
                        id={`${id}-et-${et.id}`}
                        className="vf-inline"
                        value={et.nome}
                        maxLength={80}
                        aria-label={`Nome da etapa ${ei + 1}`}
                        onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudarEtapa(et.id, { nome: ev.target.value })}
                      />
                      <span className="vf-etapa-meta">
                        {et.itens.length} {et.itens.length === 1 ? 'conteúdo' : 'conteúdos'} · {rotuloCarga(cargaEt)}
                      </span>
                      <span className="vf-acoes">
                        <button type="button" className="vf-icobtn" aria-label={`Subir etapa ${ei + 1}`} disabled={ei === 0} onClick={() => moverEtapa(ei, -1)}>
                          <ArrowUp aria-hidden="true" />
                        </button>
                        <button type="button" className="vf-icobtn" aria-label={`Descer etapa ${ei + 1}`} disabled={ei === etapas.length - 1} onClick={() => moverEtapa(ei, 1)}>
                          <ArrowDown aria-hidden="true" />
                        </button>
                        <button type="button" className="vf-icobtn is-perigo" aria-label={`Excluir etapa ${ei + 1}`} onClick={() => (et.itens.length ? setExcluir(et) : removerEtapa(et))}>
                          <Trash2 aria-hidden="true" />
                        </button>
                      </span>
                    </div>
                    {aberta && (
                      <div className="vf-etapa-corpo" id={`${id}-corpo-${et.id}`}>
                        {et.itens.length === 0 ? (
                          <p className="vf-etapa-vazia">Nenhum conteúdo nesta etapa ainda.</p>
                        ) : (
                          <div className="vf-tabela-wrap">
                            <table className="vf-tabela">
                              <thead>
                                <tr>
                                  <th scope="col">Tipo</th>
                                  <th scope="col">Conteúdo</th>
                                  <th scope="col">Tentativas</th>
                                  <th scope="col">Carga horária</th>
                                  <th scope="col" className="is-centro">Ativo</th>
                                  <th scope="col" className="is-centro">Obrigatório</th>
                                  <th scope="col">Peso</th>
                                  <th scope="col" className="is-dir">
                                    <span className="adm-sr-only">Ações</span>
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {et.itens.map((it, ii) => (
                                  <tr key={it.uid} className={`${realce.has(it.uid) ? 'is-realce' : ''}${it.ativo ? '' : ' is-inativo'}`}>
                                    <td data-rotulo="Tipo">
                                      <SeloTipo tipo={it.tipo} />
                                    </td>
                                    <td data-rotulo="Conteúdo" className="vf-td-nome">
                                      <span>{it.nome}</span>
                                    </td>
                                    <td data-rotulo="Tentativas">
                                      <input type="number" min={0} max={99} className="adm-input vf-num" aria-label={`Tentativas: ${it.nome} (0 = ilimitadas)`} title="0 = ilimitadas" value={it.tentativas} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudarItem(et.id, it.uid, { tentativas: limitar(Number(ev.target.value) || 0, 0, 99) })} />
                                    </td>
                                    <td data-rotulo="Carga horária">{rotuloCarga(it.cargaMin)}</td>
                                    <td data-rotulo="Ativo" className="is-centro">
                                      <input type="checkbox" className="adm-check" aria-label={`Ativo: ${it.nome}`} checked={it.ativo} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudarItem(et.id, it.uid, { ativo: ev.target.checked })} />
                                    </td>
                                    <td data-rotulo="Obrigatório" className="is-centro">
                                      <input type="checkbox" className="adm-check" aria-label={`Obrigatório: ${it.nome}`} checked={it.obrigatorio} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudarItem(et.id, it.uid, { obrigatorio: ev.target.checked })} />
                                    </td>
                                    <td data-rotulo="Peso">
                                      <input type="number" min={0} max={100} className="adm-input vf-num" aria-label={`Peso: ${it.nome}`} value={it.peso} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudarItem(et.id, it.uid, { peso: limitar(Number(ev.target.value) || 0, 0, 100) })} />
                                    </td>
                                    <td className="vf-td-acoes">
                                      <span className="vf-acoes">
                                        <button type="button" className="vf-icobtn" aria-label={`Subir ${it.nome}`} disabled={ii === 0} onClick={() => moverItem(et.id, ii, -1)}>
                                          <ArrowUp aria-hidden="true" />
                                        </button>
                                        <button type="button" className="vf-icobtn" aria-label={`Descer ${it.nome}`} disabled={ii === et.itens.length - 1} onClick={() => moverItem(et.id, ii, 1)}>
                                          <ArrowDown aria-hidden="true" />
                                        </button>
                                        <button type="button" className="vf-icobtn is-perigo" aria-label={`Remover ${it.nome}`} onClick={() => removerItem(et.id, it)}>
                                          <Trash2 aria-hidden="true" />
                                        </button>
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                        <div className="vf-etapa-acoes">
                          <Menu rotulo="Adicionar existente" variante="fantasma" pequeno itens={TIPOS_ETAPA.map((t) => ({ id: t, rotulo: TIPO_META[t].rotulo, tipo: t, onSelect: () => adicionarExistente(et, t) }))} />
                          <Menu
                            rotulo="Criar conteúdo"
                            variante="contorno"
                            pequeno
                            itens={TIPOS_ETAPA.map((t) => ({ id: t, rotulo: TIPO_META[t].rotulo, tipo: t, dica: t === 'treinamento' ? 'Abre o cadastro completo' : undefined, onSelect: () => criarConteudo(et, t) }))}
                          />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </PainelAba>
      )}

      {aba === 'turmas' && (
        <PainelAba rotulo="Turmas">
          <SecaoTurmas
            idBase={`${id}-turma`}
            turmas={turmas}
            onChange={setTurmas}
            aberta={turmaAberta}
            onAbrir={setTurmaAberta}
            erroPreco={(t) => (tentou && !t.gratuita && !(precoDe(t) > 0) ? 'Informe o preço da turma ou marque como gratuita.' : undefined)}
          />
        </PainelAba>
      )}

      {aba === 'certificado' && (
        <PainelAba rotulo="Certificado">
          <Bloco titulo="Certificado de conclusão">
            <LinhaInterruptor titulo="Emitir certificado" descricao="O aluno recebe o certificado ao concluir todas as etapas obrigatórias." ligado={cert.emitir} onChange={(v) => setCert((c: Certificado) => ({ ...c, emitir: v }))} />
            {cert.emitir && <BuscaCertificado id={`${id}-cert`} valor={cert.modelo} onChange={(modelo) => setCert((c: Certificado) => ({ ...c, modelo }))} />}
          </Bloco>
        </PainelAba>
      )}


    </Tela>
  );
}

/** Escolher um dos certificados já criados na Lector, com busca pelo nome. */
function BuscaCertificado({ id, valor, onChange }: { id: string; valor: string; onChange: (nome: string) => void }) {
  const [busca, setBusca] = useState('');
  const norm = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const termo = norm(busca.trim());
  const lista = termo ? CERTIFICADOS_LECTOR.filter((c) => norm(c.nome).includes(termo) || norm(c.descricao).includes(termo)) : CERTIFICADOS_LECTOR;
  return (
    <Campo id={id} rotulo="Certificado" grupo dica="Certificados já criados na Lector.">
      <div className="vf-certs">
        <label className="vf-busca">
          <Search aria-hidden="true" />
          <input id={id} className="adm-input" type="search" value={busca} placeholder="Buscar certificados" aria-label="Buscar certificados" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setBusca(ev.target.value)} />
        </label>
        <div className="vf-certs-lista" role="radiogroup" aria-labelledby={`${id}-rot`}>
          {lista.length ? (
            lista.map((c) => {
              const on = c.nome === valor;
              return (
                <button key={c.nome} type="button" role="radio" aria-checked={on} className={`vf-cert-op${on ? ' is-on' : ''}`} onClick={() => onChange(c.nome)}>
                  <span className="vf-cert-ico" aria-hidden="true">
                    <Award />
                  </span>
                  <span className="vf-cert-txt">
                    <strong>{c.nome}</strong>
                    <small>
                      {c.descricao} · {c.orientacao}
                    </small>
                  </span>
                  <span className="vf-cert-marca" aria-hidden="true">
                    {on && <CheckIco />}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="vf-cert-vazio">Nenhum certificado encontrado para “{busca.trim()}”.</p>
          )}
        </div>
      </div>
    </Campo>
  );
}
