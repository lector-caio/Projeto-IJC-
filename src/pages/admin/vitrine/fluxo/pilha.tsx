import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { TipoQualquer } from '../contrato';
import type {
  BibAvaliacao,
  BibDocumento,
  BibGravacao,
  BibQuestao,
  BibScorm,
  BibTreinamento,
  BibTrilha,
  BibVideo,
  ModoAvaliacao,
  TipoAvaliacaoQuestao,
} from './biblioteca';

/**
 * Pilha de telas do painel de criação.
 * - Cada nível é uma tela montada uma vez (o elemento é criado no `abrir`); as de baixo continuam
 *   montadas e escondidas, então nada do que foi digitado se perde.
 * - O filho devolve o resultado ao pai por callback (o pai usa setState funcional, que continua válido
 *   porque ele não desmonta) e sai da pilha com `concluir`.
 * - As telas não se importam entre si: abrem as outras por `useFluxo().criar/selecionar/documentos`,
 *   que o FluxoConteudo implementa (evita importação circular Trilha → Treinamento → Avaliação → …).
 */

export interface NivelDef {
  /** Texto do chip na trilha de navegação, ex.: "Nova trilha". */
  rotulo: string;
  /** Ícone/cor do chip (TIPO_META). */
  tipo: TipoQualquer;
  elemento: React.ReactNode;
}

/** O que cada tela de criação devolve ao concluir. */
export interface MapaCriacao {
  treinamento: BibTreinamento;
  trilha: BibTrilha;
  video: BibVideo;
  /** Documento pode voltar mais de um (escolhidos no navegador de documentos). */
  documento: BibDocumento[];
  gravacao: BibGravacao;
  avaliacao: BibAvaliacao;
  questao: BibQuestao;
  scorm: BibScorm;
}
export type TipoCriavel = keyof MapaCriacao;

export interface PadraoCriacao {
  /** Avaliação: já começa com o tipo escolhido. */
  modo?: ModoAvaliacao;
  /** Questão criada dentro de uma pesquisa/avaliação. */
  tipoAvaliacao?: TipoAvaliacaoQuestao;
  /** Documento: pasta de destino sugerida. */
  pastaId?: string | null;
}

export interface OpcoesCriacao<R> {
  /** Complemento de "ao salvar, ele entra …", ex.: "na etapa 1 da trilha". */
  destino: string;
  onCriado: (r: R) => void;
  padrao?: PadraoCriacao;
}

export type TipoSelecionavel = 'treinamento' | 'trilha' | 'video' | 'gravacao' | 'avaliacao' | 'questao' | 'scorm' | 'certificado';

export interface OpcoesSelecao {
  /** Ids que já estão no destino: aparecem marcados e desabilitados. */
  jaIncluidos: string[];
  /** Selo dos já incluídos, ex.: "Já no carrossel". */
  rotuloJa: string;
  /** false = escolha única (rádio). Padrão: true. */
  multiplo?: boolean;
  titulo?: string;
  subtitulo?: string;
  /** Chip da trilha de navegação. */
  rotulo?: string;
  /** Texto do botão principal. */
  acao?: string;
  /** Oferece "Não encontrou? Criar novo…". Padrão: true. */
  permitirCriar?: boolean;
  onSelecionados: (ids: string[]) => void;
}

export interface OpcoesDocumentos {
  jaIncluidos: string[];
  rotuloJa: string;
  /** Verbo do botão: "Adicionar" (padrão) ou "Selecionar". */
  acao?: string;
  titulo?: string;
  subtitulo?: string;
  onSelecionados: (docs: BibDocumento[]) => void;
}

export interface FluxoApi {
  /** Rótulo do nível raiz (ex.: Carrossel “Destaques”). */
  contexto: string;
  abrir(def: NivelDef): void;
  criar<K extends TipoCriavel>(tipo: K, op: OpcoesCriacao<MapaCriacao[K]>): void;
  selecionar(tipo: TipoSelecionavel, op: OpcoesSelecao): void;
  documentos(op: OpcoesDocumentos): void;
}

export interface NivelApi {
  id: string;
  indice: number;
  /** É a tela visível (topo da pilha). */
  ativo: boolean;
  /** Tela raiz: Cancelar fecha o painel. */
  raiz: boolean;
  rotulo: string;
  /** Avisa se a tela tem dados não salvos (pede confirmação ao voltar/fechar). */
  marcarSujo(v: boolean): void;
  /** Sai deste nível sem confirmação (salvou) e roda `depois` — normalmente o callback do pai. */
  concluir(depois?: () => void): void;
  /** Volta um nível (confirma se houver dados). */
  voltar(): void;
}

export const FluxoCtx = createContext<FluxoApi | null>(null);
export const NivelCtx = createContext<NivelApi | null>(null);

export function useFluxo(): FluxoApi {
  const v = useContext(FluxoCtx) as FluxoApi | null;
  if (!v) throw new Error('useFluxo fora do FluxoConteudo');
  return v;
}

export function useNivel(): NivelApi {
  const v = useContext(NivelCtx) as NivelApi | null;
  if (!v) throw new Error('useNivel fora de um nível do FluxoConteudo');
  return v;
}

/** Liga o "tem dados não salvos" da tela ao nível da pilha. */
export function useSujo(sujo: boolean) {
  const nivel = useNivel();
  const marcar = nivel.marcarSujo;
  useEffect(() => {
    marcar(sujo);
  }, [sujo, marcar]);
}

/**
 * Realce breve de itens recém-adicionados (a animação roda na montagem da linha; o conjunto
 * é limpo depois para não repetir se a linha remontar, ex.: sanfona fechada e aberta).
 */
export function useRealce(ms = 2400): [Set<string>, (ids: string[]) => void] {
  const [ids, setIds] = useState<Set<string>>(() => new Set());
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const marcar = useCallback(
    (novos: string[]) => {
      if (!novos.length) return;
      setIds((prev: Set<string>) => new Set([...prev, ...novos]));
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setIds(new Set()), ms);
    },
    [ms],
  );
  return [ids, marcar];
}

/** Foca um campo pelo id depois do próximo render (ex.: após trocar de aba para mostrar o erro). */
export function focarDepois(id: string) {
  window.setTimeout(() => {
    const el = document.getElementById(id);
    if (el) {
      el.focus();
      if ('scrollIntoView' in el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, 30);
}
