import React, { useId, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Clock, File as IconeArquivo, FolderOpen, FolderPlus, Layers, Plus, Trash2, Upload } from 'lucide-react';
import { useAdminToast } from '../../../adminUi';
import { FUNCOES_TREINAMENTO, TIPOS_TREINAMENTO, TREINAMENTO_CATEGORIAS, type TipoTreinamento } from '../../../conteudoData';
import { TIPO_META, novoId } from '../../contrato';
import {
  CERTIFICADOS_LECTOR,
  CONFIG_TREINAMENTO_PADRAO,
  IDIOMAS,
  biblioteca,
  formatarBytes,
  getBiblioteca,
  hhmmss,
  minutosDe,
  nomeCategoriaTreinamento,
  novoConteudoTreinamento,
  rotuloCarga,
  type ArquivoInfo,
  type BibTreinamento,
  type BibliotecaMaterial,
  type ConfigTreinamento,
  type ConteudoTreinamento,
  type Idioma,
  type TipoConteudoTreinamento,
  type Turma,
} from '../biblioteca';
import { focarDepois, useFluxo, useNivel, useRealce, useSujo, type PadraoCriacao } from '../pilha';
import {
  Abas,
  Bloco,
  BotaoCancelar,
  Campo,
  CampoCarga,
  CampoImagem,
  CampoNumero,
  Check,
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
 * Novo treinamento: abas Geral, Conteúdos, Turmas (com as permissões dentro) e Material complementar.
 * Conteúdos: "Adicionar existente ▾" e "Criar conteúdo ▾" empurram telas filhas; o que volta entra na tabela com realce.
 */

interface Props {
  destino: string;
  onCriado: (t: BibTreinamento) => void;
  padrao?: PadraoCriacao;
  /** Editar: o treinamento abre preenchido e o salvar grava por cima. */
  editar?: BibTreinamento;
}

type AbaId = 'geral' | 'conteudos' | 'turmas' | 'material';

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Quem pode receber a listagem de inscritos (exemplo do protótipo; no portal vem do cadastro de usuários). */
const USUARIOS_AVISO = ['Administrador do portal', 'Coordenação de T&D', 'Gestor da área', 'Recursos Humanos', 'Suporte Lector'];


const GERAL_INICIAL = { titulo: '', descricao: '', categoriaId: '', tipo: 'EAD' as TipoTreinamento, idioma: 'Português' as Idioma, cargaMin: 60, preco: '0', imagem: '' };

export function TelaTreinamento({ destino, onCriado, editar }: Props) {
  const fluxo = useFluxo();
  const nivel = useNivel();
  const toast = useAdminToast();
  const id = useId();
  const [aba, setAba] = useState<AbaId>('geral');
  const ini = useMemo(
    () =>
      editar
        ? {
            g: { titulo: editar.titulo, descricao: editar.descricao, categoriaId: editar.categoriaId, tipo: editar.tipo, idioma: editar.idioma, cargaMin: minutosDe(editar.cargaHoraria) || 60, preco: String(editar.preco ?? 0).replace('.', ','), imagem: editar.imagem ?? '' },
            conteudos: editar.conteudos ?? [],
            // As permissões ficam dentro da turma (antes eram uma aba à parte).
            // O preço vive na turma; treinamentos antigos sem turma trazem o preço que tinham.
            turmas: (editar.turmas?.length
              ? editar.turmas
              : [
                  {
                    ...TURMA_PADRAO,
                    ...(editar.turma ?? (editar.preco > 0 ? { gratuita: false, preco: String(editar.preco) } : {})),
                    permissao: editar.turma?.permissao ?? editar.permissao ?? PERMISSAO_PADRAO,
                  },
                ]
            ).map((t) => ({ ...t, id: t.id ?? novoId('tu') })),
            materiais: editar.materiais ?? [],
            cfg: { ...CONFIG_TREINAMENTO_PADRAO, ...editar.config },
          }
        : { g: GERAL_INICIAL, conteudos: [] as ConteudoTreinamento[], turmas: [{ ...TURMA_PADRAO, id: novoId('tu'), permissao: PERMISSAO_PADRAO }] as Turma[], materiais: [] as BibliotecaMaterial[], cfg: CONFIG_TREINAMENTO_PADRAO },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const [g, setG] = useState(ini.g);
  const [conteudos, setConteudos] = useState<ConteudoTreinamento[]>(ini.conteudos);
  const [turmas, setTurmas] = useState<Turma[]>(ini.turmas);
  /** Turma aberta para editar (null = lista). */
  const [turmaAberta, setTurmaAberta] = useState(null as string | null);
  const [cfg, setCfg] = useState<ConfigTreinamento>(ini.cfg);
  const [materiais, setMateriais] = useState<BibliotecaMaterial[]>(ini.materiais);
  const setC = (p: Partial<ConfigTreinamento>) => setCfg((v: ConfigTreinamento) => ({ ...v, ...p }));
  const [aberto, setAberto] = useState<string | null>(null);
  const [tentou, setTentou] = useState(false);
  const [realce, realcar] = useRealce();

  const inicial = useMemo(() => JSON.stringify([ini.g, ini.conteudos, ini.turmas, ini.cfg, ini.materiais]), [ini]);
  useSujo(JSON.stringify([g, conteudos, turmas, cfg, materiais]) !== inicial);

  const setGeral = (p: Partial<typeof g>) => setG((v: typeof g) => ({ ...v, ...p }));
  const somaConteudos = conteudos.reduce((s, c) => s + (c.cargaMin || 0), 0);
  const precoDe = (t: Turma) => (t.gratuita ? 0 : Number(String(t.preco).replace(',', '.')) || 0);
  /** Preço do treinamento no cartão = o da primeira turma (Gratuito ou Fixo). */
  const precoTurma = turmas[0] ? precoDe(turmas[0]) : 0;
  /** Primeira turma com preço Fixo sem valor. */
  const turmaSemPreco = turmas.find((t) => !t.gratuita && !(precoDe(t) > 0));
  /** Carga em uso: a soma dos conteúdos quando o cálculo automático está ligado. */
  const cargaMin = cfg.cargaAuto ? somaConteudos : g.cargaMin;

  const erros = {
    titulo: g.titulo.trim() ? undefined : 'Informe o nome do treinamento.',
    turmaPreco: turmaSemPreco ? `Informe o preço da turma “${turmaSemPreco.nome || 'sem nome'}” ou marque como gratuita.` : undefined,
  };
  const e: Partial<typeof erros> = tentou ? erros : {};
  const errosGeral = !!e.titulo;

  // ── Conteúdos ──
  const jaDoTipo = (t: TipoConteudoTreinamento) => conteudos.filter((c) => c.tipo === t).map((c) => c.refId);
  const adicionar = (novos: ConteudoTreinamento[], msg: string) => {
    const unicos = novos.filter((n) => !conteudos.some((c) => c.tipo === n.tipo && c.refId === n.refId));
    if (!unicos.length) return;
    setConteudos((cs: ConteudoTreinamento[]) => [...cs, ...unicos.filter((n) => !cs.some((c) => c.tipo === n.tipo && c.refId === n.refId))]);
    setAba('conteudos');
    realcar(unicos.map((n) => n.uid));
    toast.push(msg);
  };
  const msgExistentes = (n: number) => (n === 1 ? '1 conteúdo adicionado ao treinamento' : `${n} conteúdos adicionados ao treinamento`);
  const msgCriado = (t: TipoConteudoTreinamento) => `${TIPO_META[t].rotulo} ${criadoTxt(t)} e ${ehFeminino(t) ? 'adicionada' : 'adicionado'} ao treinamento`;

  const deIds = (tipo: Exclude<TipoConteudoTreinamento, 'documento'>, ids: string[]): ConteudoTreinamento[] => {
    const b = getBiblioteca(); // snapshot atual: inclui o que acabou de ser criado na seleção
    return ids.flatMap((rid) => {
      if (tipo === 'avaliacao') {
        const a = b.avaliacoes.find((x) => x.id === rid);
        return a ? [novoConteudoTreinamento('avaliacao', a.id, a.titulo, { cargaMin: a.tempoLimiteMin, obrigatorioCertificado: a.modo === 'avaliacao' })] : [];
      }
      if (tipo === 'gravacao') {
        const x = b.gravacoes.find((y) => y.id === rid);
        return x ? [novoConteudoTreinamento('gravacao', x.id, x.titulo, { cargaMin: x.duracaoMin ?? 0 })] : [];
      }
      if (tipo === 'video') {
        const x = b.videos.find((y) => y.id === rid);
        return x ? [novoConteudoTreinamento('video', x.id, x.titulo, { cargaMin: x.duracaoMin ?? 0 })] : [];
      }
      if (tipo === 'certificado') {
        const c = CERTIFICADOS_LECTOR.find((y) => y.id === rid);
        return c ? [novoConteudoTreinamento('certificado', c.id, c.nome)] : [];
      }
      const s = b.scorms.find((y) => y.id === rid);
      return s ? [novoConteudoTreinamento('scorm', s.id, s.nome)] : [];
    });
  };

  const adicionarExistente = (tipo: TipoConteudoTreinamento) => {
    if (tipo === 'documento') {
      fluxo.documentos({
        jaIncluidos: jaDoTipo('documento'),
        rotuloJa: 'Já no treinamento',
        acao: 'Selecionar',
        subtitulo: 'Marque os documentos que entram nos conteúdos do treinamento.',
        onSelecionados: (docs) => adicionar(docs.map((d) => novoConteudoTreinamento('documento', d.id, d.nome, { exigirAceite: !!d.exigirAceite })), msgExistentes(docs.length)),
      });
      return;
    }
    fluxo.selecionar(tipo, {
      jaIncluidos: jaDoTipo(tipo),
      rotuloJa: 'Já no treinamento',
      rotulo: `${TIPO_META[tipo].plural}`,
      titulo: tipo === 'certificado' ? 'Adicionar certificado ao treinamento' : `Adicionar ${tipo === 'scorm' ? 'SCORMs' : TIPO_META[tipo].plural.toLowerCase()} ao treinamento`,
      // Certificado: um por vez, só dos já criados na Lector (não se cria aqui).
      ...(tipo === 'certificado' ? { multiplo: false, permitirCriar: false, subtitulo: 'Escolha um dos certificados já criados na Lector.' } : {}),
      onSelecionados: (ids) => adicionar(deIds(tipo, ids), msgExistentes(ids.length)),
    });
  };

  const criarConteudo = (tipo: Exclude<TipoConteudoTreinamento, 'scorm'>) => {
    const destinoFilho = 'nos conteúdos do treinamento';
    if (tipo === 'documento') {
      fluxo.criar('documento', {
        destino: destinoFilho,
        onCriado: (docs) => adicionar(docs.map((d) => novoConteudoTreinamento('documento', d.id, d.nome, { exigirAceite: !!d.exigirAceite })), docs.length === 1 && docs[0].criado ? msgCriado('documento') : msgExistentes(docs.length)),
      });
    } else if (tipo === 'avaliacao') {
      fluxo.criar('avaliacao', {
        destino: destinoFilho,
        onCriado: (a) => adicionar([novoConteudoTreinamento('avaliacao', a.id, a.titulo, { cargaMin: a.tempoLimiteMin, obrigatorioCertificado: a.modo === 'avaliacao' })], msgCriado('avaliacao')),
      });
    } else if (tipo === 'gravacao') {
      fluxo.criar('gravacao', { destino: destinoFilho, onCriado: (x) => adicionar([novoConteudoTreinamento('gravacao', x.id, x.titulo, { cargaMin: x.duracaoMin ?? 0 })], msgCriado('gravacao')) });
    } else {
      fluxo.criar('video', { destino: destinoFilho, onCriado: (x) => adicionar([novoConteudoTreinamento('video', x.id, x.titulo, { cargaMin: x.duracaoMin ?? 0 })], msgCriado('video')) });
    }
  };

  const mudar = (uid: string, p: Partial<ConteudoTreinamento>) => setConteudos((cs: ConteudoTreinamento[]) => cs.map((c) => (c.uid === uid ? { ...c, ...p } : c)));
  const mover = (i: number, d: -1 | 1) =>
    setConteudos((cs: ConteudoTreinamento[]) => {
      const j = i + d;
      if (j < 0 || j >= cs.length) return cs;
      const c = [...cs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const remover = (c: ConteudoTreinamento) => {
    setConteudos((cs: ConteudoTreinamento[]) => cs.filter((x) => x.uid !== c.uid));
    if (aberto === c.uid) setAberto(null);
    toast.push(`“${c.nome}” removido dos conteúdos`, 'info');
  };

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
      cargaHoraria: hhmmss(cargaMin),
      imagem: g.imagem || undefined,
      tipo: g.tipo,
      idioma: g.idioma,
      preco: Math.round(precoTurma * 100) / 100,
      conteudos,
      turmas,
      turma: turmas[0],
      permissao: turmas[0]?.permissao ?? PERMISSAO_PADRAO,
      materiais: materiais.map((m) => ({ ...m, nome: m.nome.trim() || 'Biblioteca sem nome' })),
      config: { ...cfg, resumo: cfg.resumo.trim(), observacoes: cfg.observacoes.trim(), observacoesEmail: cfg.observacoesEmail.trim(), termosTexto: cfg.termosTexto.trim() },
    };
    const t = editar ? (biblioteca.atualizar('treinamentos', { ...editar, ...dados }) as BibTreinamento) : biblioteca.criarTreinamento(dados);
    nivel.concluir(() => onCriado(t));
  };

  const qtdErros = [erros.titulo, erros.turmaPreco].filter(Boolean).length;
  const qtdArquivos = materiais.reduce((n, m) => n + m.arquivos.length, 0);

  const menuExistente = (
    <Menu
      rotulo="Adicionar existente"
      variante="fantasma"
      pequeno
      itens={(['documento', 'avaliacao', 'gravacao', 'video', 'scorm', 'certificado'] as TipoConteudoTreinamento[]).map((t) => ({ id: t, rotulo: TIPO_META[t].rotulo, tipo: t, dica: t === 'certificado' ? 'Dos certificados já criados na Lector' : undefined, onSelect: () => adicionarExistente(t) }))}
    />
  );
  const menuCriar = (
    <Menu
      rotulo="Criar conteúdo"
      variante="contorno"
      pequeno
      itens={(['documento', 'avaliacao', 'gravacao', 'video'] as const).map((t) => ({ id: t, rotulo: TIPO_META[t].rotulo, tipo: t, dica: t === 'avaliacao' ? 'Com questões novas ou do banco' : undefined, onSelect: () => criarConteudo(t) }))}
    />
  );

  return (
    <Tela
      tipo="treinamento"
      titulo={editar ? 'Editar treinamento' : 'Novo treinamento'}
      subtitulo={editar ? 'Altere os dados do treinamento; o carrossel se atualiza ao salvar.' : `Cadastre um novo treinamento; ao salvar, ele entra ${destino}.`}
      abas={
        <Abas
          rotulo="Seções do treinamento"
          ativa={aba}
          onTrocar={(x) => setAba(x as AbaId)}
          abas={[
            { id: 'geral', rotulo: 'Geral', erro: errosGeral },
            { id: 'conteudos', rotulo: 'Conteúdos', contador: conteudos.length },
            { id: 'turmas', rotulo: 'Turmas', erro: !!e.turmaPreco, contador: turmas.length },
            { id: 'material', rotulo: 'Material complementar', contador: qtdArquivos || undefined },
          ]}
        />
      }
      rodape={
        <Rodape aviso={tentou && qtdErros ? (qtdErros === 1 ? (erros.titulo ?? erros.turmaPreco) : 'Revise os campos destacados.') : ''} info={`${conteudos.length} ${conteudos.length === 1 ? 'conteúdo' : 'conteúdos'} · ${rotuloCarga(cargaMin)}`}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Salvar treinamento
          </button>
        </Rodape>
      }
    >
      {aba === 'geral' && (
        <PainelAba rotulo="Geral">
          <Bloco titulo="Identificação do treinamento">
            <div className="vf-grade">
              <div className="vf-span-2">
                <CampoImagem id={`${id}-capa`} rotulo="Capa do treinamento" valor={g.imagem} onChange={(v) => setGeral({ imagem: v })} />
              </div>
              <Campo id={`${id}-nome`} rotulo="Título do treinamento" obrigatorio erro={e.titulo} className="vf-span-2">
                <input {...ariaCampo(`${id}-nome`, e.titulo, false, true)} className="adm-input" value={g.titulo} maxLength={140} placeholder="Ex.: Liderança para novos gestores" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setGeral({ titulo: ev.target.value })} />
              </Campo>
              <Campo id={`${id}-desc`} rotulo="Descrição" className="vf-span-2">
                <textarea id={`${id}-desc`} className="adm-input" rows={3} maxLength={800} value={g.descricao} placeholder="O que o aluno vai aprender e para quem o treinamento é indicado." onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => setGeral({ descricao: ev.target.value })} />
              </Campo>
              <Campo id={`${id}-resumo`} rotulo="Resumo" className="vf-span-2" dica="Uma ou duas frases que aparecem nas listagens.">
                <textarea id={`${id}-resumo`} className="adm-input" rows={2} maxLength={240} value={cfg.resumo} placeholder="Ex.: Fundamentos para liderar o primeiro time." onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => setC({ resumo: ev.target.value })} />
              </Campo>
              <Campo id={`${id}-cat`} rotulo="Categoria">
                <SeletorCategoriaRamos id={`${id}-cat`} value={g.categoriaId} categorias={TREINAMENTO_CATEGORIAS} onChange={(categoriaId) => setGeral({ categoriaId })} />
              </Campo>
              <Campo id={`${id}-tipo`} rotulo="Tipo de treinamento">
                <select id={`${id}-tipo`} className="adm-input" value={g.tipo} onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => setGeral({ tipo: ev.target.value as TipoTreinamento })}>
                  {TIPOS_TREINAMENTO.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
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
              <Campo id={`${id}-idioma`} rotulo="Idioma">
                <select id={`${id}-idioma`} className="adm-input" value={g.idioma} onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => setGeral({ idioma: ev.target.value as Idioma })}>
                  {IDIOMAS.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
          </Bloco>

          <Bloco titulo="Carga horária e aprovação">
            <LinhaInterruptor titulo="Calcular automaticamente carga horária dos conteúdos" descricao={cfg.cargaAuto ? `Soma dos conteúdos: ${rotuloCarga(somaConteudos)}.` : undefined} ligado={cfg.cargaAuto} onChange={(v) => setC({ cargaAuto: v })} />
            <div className="vf-grade">
              <fieldset className="vf-span-2 vf-fieldset" disabled={cfg.cargaAuto}>
                <CampoCarga id={`${id}-carga`} rotulo="Carga horária" minutos={cargaMin} onChange={(m) => setGeral({ cargaMin: m })} dica={cfg.cargaAuto ? 'Calculada pelos conteúdos.' : 'Aparece no cartão da vitrine.'} />
              </fieldset>
              <CampoNumero id={`${id}-aprov`} rotulo="Aproveitamento mínimo para aprovação" unidade="%" valor={cfg.aproveitamentoMin} onChange={(n) => setC({ aproveitamentoMin: n })} />
              <CampoNumero id={`${id}-progobr`} rotulo="Progresso mínimo para conteúdos obrigatórios" unidade="%" valor={cfg.progressoObrigatorios} onChange={(n) => setC({ progressoObrigatorios: n })} />
              <CampoNumero id={`${id}-progmed`} rotulo="Progresso mínimo médio de todos os conteúdos" unidade="%" valor={cfg.progressoMedio} onChange={(n) => setC({ progressoMedio: n })} />
            </div>
          </Bloco>

          <Bloco titulo="Matrículas">
            <LinhaInterruptor titulo="Limitar tentativas de matrículas por usuário" ligado={cfg.limitarTentativas} onChange={(v) => setC({ limitarTentativas: v })} />
          </Bloco>

          <Bloco titulo="Gamificação">
            <LinhaInterruptor titulo="Utilizar pontuação personalizada" descricao="Sobrescreve os valores padrões do portal." ligado={cfg.pontuacaoPersonalizada} onChange={(v) => setC({ pontuacaoPersonalizada: v })} />
            <div className="vf-grade">
              <CampoNumero id={`${id}-ptconc`} rotulo="Pontos adquiridos ao concluir o treinamento" unidade="pts" max={99999} valor={cfg.pontosConcluir} desabilitado={!cfg.pontuacaoPersonalizada} onChange={(n) => setC({ pontosConcluir: n })} />
              <CampoNumero id={`${id}-ptaprov`} rotulo="Pontos adquiridos ao aprovar no treinamento" unidade="pts" max={99999} valor={cfg.pontosAprovar} desabilitado={!cfg.pontuacaoPersonalizada} onChange={(n) => setC({ pontosAprovar: n })} />
            </div>
          </Bloco>

          <Bloco titulo="Notificações por e-mail">
            <LinhaInterruptor titulo="Enviar e-mail aos usuários da lista de espera quando uma vaga for disponibilizada" ligado={cfg.emailListaEspera} onChange={(v) => setC({ emailListaEspera: v })} />
            <LinhaInterruptor titulo="Enviar e-mail aos usuários sobre expiração da turma" ligado={cfg.emailExpiracao} onChange={(v) => setC({ emailExpiracao: v })} />
            <LinhaInterruptor titulo="Enviar e-mail sobre a listagem de usuários inscritos" ligado={cfg.emailInscritos} onChange={(v) => setC({ emailInscritos: v })} />
            <div className="vf-grade">
              <Campo id={`${id}-usuario`} rotulo="Escolha um usuário" dica={cfg.emailInscritos ? 'Quem recebe a listagem de inscritos.' : 'Ligue o envio da listagem de inscritos para escolher.'}>
                <select id={`${id}-usuario`} className="adm-input" value={cfg.usuarioEmail} disabled={!cfg.emailInscritos} onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => setC({ usuarioEmail: ev.target.value })}>
                  <option value="">Selecione…</option>
                  {USUARIOS_AVISO.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
          </Bloco>

          <Bloco titulo="Configurações adicionais">
            <LinhaInterruptor titulo="Habilitar acessibilidade" ligado={cfg.acessibilidade} onChange={(v) => setC({ acessibilidade: v })} />
            <LinhaInterruptor titulo="Ocultar desempenho de conteúdos sem peso" ligado={cfg.ocultarDesempenhoSemPeso} onChange={(v) => setC({ ocultarDesempenhoSemPeso: v })} />
            <LinhaInterruptor titulo="Ocultar botões Anterior/Próximo nos conteúdos" ligado={cfg.ocultarAnteriorProximo} onChange={(v) => setC({ ocultarAnteriorProximo: v })} />
          </Bloco>

          <Bloco titulo="Termos de aceite">
            <LinhaInterruptor titulo="Habilitar termos de aceite" ligado={cfg.termosAceite} onChange={(v) => setC({ termosAceite: v })} />
            {cfg.termosAceite && (
              <Campo id={`${id}-termos`} rotulo="Termo de aceite" dica="O aluno precisa aceitar este texto antes de começar o treinamento.">
                <textarea id={`${id}-termos`} className="adm-input" rows={5} maxLength={5000} value={cfg.termosTexto} placeholder="Escreva aqui o termo que o aluno vai ler e aceitar." autoFocus onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => setC({ termosTexto: ev.target.value })} />
              </Campo>
            )}
          </Bloco>

          <Bloco titulo="Observações">
            <div className="vf-grade">
              <Campo id={`${id}-obs`} rotulo="Observações" className="vf-span-2">
                <textarea id={`${id}-obs`} className="adm-input" rows={3} maxLength={1000} value={cfg.observacoes} onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => setC({ observacoes: ev.target.value })} />
              </Campo>
              <Campo id={`${id}-obsmail`} rotulo="Informe as observações enviadas por e-mail" className="vf-span-2">
                <textarea id={`${id}-obsmail`} className="adm-input" rows={3} maxLength={1000} value={cfg.observacoesEmail} onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => setC({ observacoesEmail: ev.target.value })} />
              </Campo>
            </div>
          </Bloco>
        </PainelAba>
      )}

      {aba === 'conteudos' && (
        <PainelAba rotulo="Conteúdos">
          <Bloco
            titulo="Conteúdos do treinamento"
            descricao="O aluno segue esta ordem. Expanda uma linha para ver todas as regras."
            acoes={
              conteudos.length ? (
                <>
                  {menuExistente}
                  {menuCriar}
                </>
              ) : undefined
            }
          >
            {conteudos.length === 0 ? (
              <Vazio compacto Icone={Layers} titulo="Nenhum conteúdo ainda" texto="Use um documento, avaliação, gravação, vídeo-link, SCORM ou certificado que já existe, ou crie um novo sem sair daqui.">
                {menuExistente}
                {menuCriar}
              </Vazio>
            ) : (
              <div className="vf-tabela-wrap">
                <table className="vf-tabela">
                  <thead>
                    <tr>
                      <th scope="col">Tipo</th>
                      <th scope="col">Nome</th>
                      <th scope="col" className="is-centro">Obrigatório</th>
                      <th scope="col" className="is-centro">Obrig. p/ certificado</th>
                      <th scope="col" className="is-centro">Oculto</th>
                      <th scope="col">Peso</th>
                      <th scope="col" className="is-dir">
                        <span className="adm-sr-only">Ações</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {conteudos.map((c, i) => {
                      const exp = aberto === c.uid;
                      return (
                        <React.Fragment key={c.uid}>
                          <tr className={`${realce.has(c.uid) ? 'is-realce' : ''}${exp ? ' is-aberta' : ''}`}>
                            <td data-rotulo="Tipo">
                              <SeloTipo tipo={c.tipo} />
                            </td>
                            <td data-rotulo="Nome" className="vf-td-nome">
                              <span>{c.nome}</span>
                              <small>
                                <Clock aria-hidden="true" /> {rotuloCarga(c.cargaMin)}
                                {c.progressoMinimo > 0 ? ` · libera o próximo com ${c.progressoMinimo}%` : ''}
                              </small>
                            </td>
                            <td data-rotulo="Obrigatório" className="is-centro">
                              <input type="checkbox" className="adm-check" aria-label={`Obrigatório: ${c.nome}`} checked={c.obrigatorio} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudar(c.uid, { obrigatorio: ev.target.checked })} />
                            </td>
                            <td data-rotulo="Obrig. p/ certificado" className="is-centro">
                              <input type="checkbox" className="adm-check" aria-label={`Obrigatório para certificado: ${c.nome}`} checked={c.obrigatorioCertificado} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudar(c.uid, { obrigatorioCertificado: ev.target.checked })} />
                            </td>
                            <td data-rotulo="Oculto" className="is-centro">
                              <input type="checkbox" className="adm-check" aria-label={`Ocultar conteúdo: ${c.nome}`} checked={c.oculto} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudar(c.uid, { oculto: ev.target.checked })} />
                            </td>
                            <td data-rotulo="Peso">
                              <input type="number" min={0} max={100} className="adm-input vf-num" aria-label={`Peso: ${c.nome}`} value={c.peso} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudar(c.uid, { peso: limitar(Number(ev.target.value) || 0, 0, 100) })} />
                            </td>
                            <td className="vf-td-acoes">
                              <span className="vf-acoes">
                                <button type="button" className={`vf-icobtn${exp ? ' is-on' : ''}`} aria-expanded={exp} aria-controls={`${id}-det-${c.uid}`} aria-label={`${exp ? 'Recolher' : 'Expandir'} regras de ${c.nome}`} onClick={() => setAberto(exp ? null : c.uid)}>
                                  <ChevronDown className={`vf-seta${exp ? ' is-aberta' : ''}`} aria-hidden="true" />
                                </button>
                                <button type="button" className="vf-icobtn" aria-label={`Subir ${c.nome}`} disabled={i === 0} onClick={() => mover(i, -1)}>
                                  <ArrowUp aria-hidden="true" />
                                </button>
                                <button type="button" className="vf-icobtn" aria-label={`Descer ${c.nome}`} disabled={i === conteudos.length - 1} onClick={() => mover(i, 1)}>
                                  <ArrowDown aria-hidden="true" />
                                </button>
                                <button type="button" className="vf-icobtn is-perigo" aria-label={`Remover ${c.nome}`} onClick={() => remover(c)}>
                                  <Trash2 aria-hidden="true" />
                                </button>
                              </span>
                            </td>
                          </tr>
                          {exp && (
                            <tr className="vf-tr-detalhe">
                              <td colSpan={7} id={`${id}-det-${c.uid}`}>
                                <div className="vf-detalhe">
                                  <Campo id={`${id}-peso-${c.uid}`} rotulo="Peso">
                                    <input id={`${id}-peso-${c.uid}`} type="number" min={0} max={100} className="adm-input" value={c.peso} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudar(c.uid, { peso: limitar(Number(ev.target.value) || 0, 0, 100) })} />
                                  </Campo>
                                  <CampoCarga id={`${id}-carga-${c.uid}`} rotulo="Carga horária" minutos={c.cargaMin} onChange={(m) => mudar(c.uid, { cargaMin: m })} />
                                  <Campo id={`${id}-prog-${c.uid}`} rotulo="Progresso mínimo para liberar o próximo (%)" dica="0 = libera sem exigir progresso.">
                                    <input {...ariaCampo(`${id}-prog-${c.uid}`, undefined, true)} type="number" min={0} max={100} step={5} className="adm-input" value={c.progressoMinimo} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => mudar(c.uid, { progressoMinimo: limitar(Number(ev.target.value) || 0, 0, 100) })} />
                                  </Campo>
                                  <div className="vf-detalhe-checks">
                                    <Check rotulo="Não considerar progresso" checked={c.naoConsiderarProgresso} onChange={(v) => mudar(c.uid, { naoConsiderarProgresso: v })} />
                                    {c.tipo === 'documento' && <Check rotulo="Exigir aceite do usuário" checked={c.exigirAceite} onChange={(v) => mudar(c.uid, { exigirAceite: v })} />}
                                    <Check rotulo="Obrigatório" checked={c.obrigatorio} onChange={(v) => mudar(c.uid, { obrigatorio: v })} />
                                    <Check rotulo="Obrigatório para certificado" checked={c.obrigatorioCertificado} onChange={(v) => mudar(c.uid, { obrigatorioCertificado: v })} />
                                    <Check rotulo="Ocultar conteúdo" checked={c.oculto} onChange={(v) => mudar(c.uid, { oculto: v })} />
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Bloco>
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


      {aba === 'material' && (
        <PainelAba rotulo="Material complementar">
          <SecaoMaterial idBase={`${id}-mat`} valor={materiais} onChange={setMateriais} />
        </PainelAba>
      )}
    </Tela>
  );
}

/**
 * Material complementar: bibliotecas (pastas) com arquivos para o aluno acessar e, se permitido, enviar.
 * Cada biblioteca tem nome, arquivos (vários de uma vez, ou arrastando) e as regras de envio pelos alunos.
 */
function SecaoMaterial({ idBase, valor, onChange }: { idBase: string; valor: BibliotecaMaterial[]; onChange: (v: BibliotecaMaterial[]) => void }) {
  /** Biblioteca aberta para editar (as outras ficam como pastas). */
  const [aberta, setAberta] = useState(null as string | null);
  const mudar = (mid: string, p: Partial<BibliotecaMaterial>) => onChange(valor.map((m) => (m.id === mid ? { ...m, ...p } : m)));
  const nova = () => {
    const id = novoId('bm');
    onChange([...valor, { id, nome: '', arquivos: [], alunosEnviam: false, aprovarEnvios: false }]);
    setAberta(id);
    focarDepois(`${idBase}-${id}-nome`);
  };
  const atual = valor.find((m) => m.id === aberta);

  if (atual) {
    return (
      <BibliotecaCard
        idBase={`${idBase}-${atual.id}`}
        m={atual}
        onChange={(p) => mudar(atual.id, p)}
        onSalvar={() => {
          if (!atual.nome.trim()) mudar(atual.id, { nome: 'Biblioteca sem nome' });
          setAberta(null);
        }}
        onRemover={() => {
          onChange(valor.filter((x) => x.id !== atual.id));
          setAberta(null);
        }}
      />
    );
  }
  if (!valor.length) {
    return (
      <Bloco titulo="Material complementar" descricao="Pastas com arquivos que o aluno acessa durante o treinamento — e, se você permitir, onde ele também envia os dele.">
        <Vazio compacto Icone={FolderOpen} titulo="Nenhuma biblioteca ainda" texto="Crie uma biblioteca (pasta) e suba apostilas, planilhas, modelos e outros arquivos.">
          <button type="button" className="adm-btn is-ghost" onClick={nova}>
            <FolderPlus aria-hidden="true" />
            Nova biblioteca
          </button>
        </Vazio>
      </Bloco>
    );
  }
  return (
    <Bloco titulo="Material complementar" descricao="Cada pasta é uma biblioteca. Clique numa pasta para ver os arquivos e as regras.">
      <ul className="vf-pastas">
        {/* Criar sempre em primeiro, em destaque (como o "Adicionar" do menu Explorar). */}
        <li>
          <button type="button" className="vf-pasta is-nova" onClick={nova}>
            <span className="vf-pasta-mais" aria-hidden="true">
              <Plus />
            </span>
            <strong>Nova biblioteca</strong>
            <small>Criar uma pasta</small>
          </button>
        </li>
        {valor.map((m) => (
          <li key={m.id}>
            <button type="button" className="vf-pasta" onClick={() => setAberta(m.id)} aria-label={`Abrir a biblioteca ${m.nome}`}>
              <IconePasta />
              <strong>{m.nome || 'Biblioteca sem nome'}</strong>
              <small>
                {m.arquivos.length ? `${m.arquivos.length} ${m.arquivos.length === 1 ? 'arquivo' : 'arquivos'}` : 'Vazia'}
                {m.alunosEnviam ? ' · alunos enviam' : ''}
              </small>
            </button>
          </li>
        ))}
      </ul>
    </Bloco>
  );
}

/** Pasta no estilo do Finder (aba e corpo azuis), a mesma do "Adicionar ao carrossel". */
function IconePasta() {
  return (
    <svg className="vf-pasta-ico" viewBox="0 0 64 52" aria-hidden="true">
      <path d="M4 9a5 5 0 0 1 5-5h13.4a4 4 0 0 1 2.9 1.2L29.5 9.5H55a5 5 0 0 1 5 5V19H4z" fill="#5EA8F2" />
      <rect x="4" y="13.5" width="56" height="34.5" rx="5.5" fill="#7DBCFB" />
      <rect x="4" y="13.5" width="56" height="3" rx="1.5" fill="#A9D3FF" opacity="0.8" />
    </svg>
  );
}

function BibliotecaCard({ idBase, m, onChange, onRemover, onSalvar }: { idBase: string; m: BibliotecaMaterial; onChange: (p: Partial<BibliotecaMaterial>) => void; onRemover: () => void; onSalvar: () => void; key?: string }) {
  const inputRef = React.useRef(null) as { current: HTMLInputElement | null };
  const [arrastando, setArrastando] = useState(false);
  const adicionar = (lista: FileList | null) => {
    if (!lista?.length) return;
    const novos: ArquivoInfo[] = Array.from(lista).map((f) => ({ nome: f.name, tamanho: f.size, tipo: f.type }));
    onChange({ arquivos: [...m.arquivos, ...novos.filter((n) => !m.arquivos.some((a) => a.nome === n.nome && a.tamanho === n.tamanho))] });
  };
  return (
    <Bloco
      titulo={m.nome.trim() || 'Nova biblioteca'}
      descricao={`${m.arquivos.length} ${m.arquivos.length === 1 ? 'arquivo' : 'arquivos'}`}
      acoes={
        <button type="button" className="vf-icobtn is-perigo" aria-label={`Remover a biblioteca ${m.nome || ''}`} title="Remover biblioteca" onClick={onRemover}>
          <Trash2 aria-hidden="true" />
        </button>
      }
    >
      <Campo id={`${idBase}-nome`} rotulo="Nome">
        <input id={`${idBase}-nome`} className="adm-input" value={m.nome} maxLength={120} placeholder="Nome da biblioteca" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => onChange({ nome: ev.target.value })} />
      </Campo>
      <div
        className={`vf-mat-drop${arrastando ? ' is-sobre' : ''}`}
        onDragOver={(ev: React.DragEvent) => {
          if (!Array.from(ev.dataTransfer.types).includes('Files')) return;
          ev.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(ev: React.DragEvent) => {
          ev.preventDefault();
          setArrastando(false);
          adicionar(ev.dataTransfer.files);
        }}
      >
        <button type="button" className="adm-btn is-ghost" onClick={() => inputRef.current?.click()}>
          <Upload aria-hidden="true" />
          Enviar arquivos
        </button>
        <span>ou arraste os arquivos para cá</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(ev: React.ChangeEvent<HTMLInputElement>) => {
            adicionar(ev.target.files);
            ev.target.value = '';
          }}
        />
      </div>
      {m.arquivos.length > 0 && (
        <ul className="vf-mat-lista">
          {m.arquivos.map((a, i) => (
            <li key={`${a.nome}-${i}`}>
              <IconeArquivo aria-hidden="true" />
              <span className="vf-mat-nome">{a.nome}</span>
              <small>{formatarBytes(a.tamanho)}</small>
              <button type="button" className="vf-icobtn is-perigo" aria-label={`Remover ${a.nome}`} title="Remover" onClick={() => onChange({ arquivos: m.arquivos.filter((_, k) => k !== i) })}>
                <Trash2 aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <LinhaInterruptor titulo="Permitir que alunos insiram arquivos" ligado={m.alunosEnviam} onChange={(v) => onChange({ alunosEnviam: v, aprovarEnvios: v ? m.aprovarEnvios : false })} />
      {m.alunosEnviam && <LinhaInterruptor titulo="Arquivos carregados por alunos precisam ser aprovados" ligado={m.aprovarEnvios} onChange={(v) => onChange({ aprovarEnvios: v })} />}
      <div className="vf-mat-acoes">
        <button type="button" className="adm-btn is-primary is-sm" onClick={onSalvar}>
          Salvar biblioteca
        </button>
      </div>
    </Bloco>
  );
}

