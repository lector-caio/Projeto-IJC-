import {
  Award,
  ClipboardCheck,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Link2,
  Package,
  Route,
  Video,
  type LucideIcon,
} from 'lucide-react';

/**
 * Contrato entre o editor de vitrines (vitrine/*) e o painel de criação em camadas (vitrine/fluxo/*).
 * As duas frentes importam daqui; mudar um tipo exige avisar o Orquestrador (ver
 * .workspace/tasks/2026-11-23-vitrine-editor/01-plano.md).
 */

// ── Conteúdos que entram num carrossel ──────────────────────────────
export type TipoConteudo = 'treinamento' | 'trilha' | 'video' | 'documento' | 'gravacao' | 'minha-area';

/** Conteúdos que só existem dentro de treinamentos/trilhas (não vão direto para o carrossel). */
export type TipoSubconteudo = 'avaliacao' | 'scorm' | 'questao' | 'certificado';

export type TipoQualquer = TipoConteudo | TipoSubconteudo;

/** Item exibido num carrossel. Guarda um retrato do conteúdo para a vitrine renderizar sem consultar a biblioteca. */
export interface ItemCarrossel {
  /** Único dentro do carrossel (o mesmo conteúdo não entra duas vezes: compare por tipo + refId). */
  uid: string;
  tipo: TipoConteudo;
  /** Id do conteúdo na biblioteca (conteudoData.ts ou criado pelo painel). */
  refId: string;
  titulo: string;
  descricao?: string;
  /** data:image/*, caminho absoluto ou import de asset. */
  imagem?: string;
  /** Nome da categoria (texto pronto para exibir). */
  categoria?: string;
  /** hh:mm:ss */
  cargaHoraria?: string;
  autor?: string;
  /** Em reais; 0 ou ausente = gratuito. */
  preco?: number;
  /** Gratuito sem o selo "Gratuito" no cartão (opção "Esconder gratuito nas miniaturas" da turma). */
  esconderGratuito?: boolean;
  /** true quando o conteúdo foi criado pelo painel nesta vitrine (selo "Novo"). */
  criadoAgora?: boolean;
}

// ── Painel de criação em camadas (implementado em vitrine/fluxo/FluxoConteudo.tsx) ──
/** Por onde o painel começa: escolher conteúdos existentes ou criar um novo, de um tipo. */
export interface InicioFluxo {
  modo: 'adicionar' | 'criar' | 'editar';
  tipo: TipoConteudo;
  /** Editar: o conteúdo (criado pelo painel) que abre já preenchido. */
  refId?: string;
  /** Criar documento: pasta sugerida (a que estava aberta). Ausente = Pasta Raiz, como antes. */
  pastaId?: string | null;
}

export interface FluxoConteudoProps {
  inicio: InicioFluxo;
  /** Rótulo do nível raiz da trilha de navegação, ex.: 'Carrossel “Destaques”'. */
  contexto: string;
  /** Itens já no carrossel: aparecem marcados como “Já no carrossel” e não podem ser escolhidos de novo. */
  existentes: ItemCarrossel[];
  /** Chamado com os itens escolhidos/criados; o painel fecha logo depois (o editor não precisa fechar). */
  onAdicionar: (itens: ItemCarrossel[]) => void;
  /** Fechar sem adicionar (X, Esc no nível raiz, Cancelar). */
  onFechar: () => void;
}

// ── Aparência por tipo (mesma cor e ícone no editor e no painel) ────
export interface TipoMeta {
  rotulo: string;
  plural: string;
  /** Cor do ícone/selo do tipo. */
  cor: string;
  Icone: LucideIcon;
}

export const TIPO_META: Record<TipoQualquer, TipoMeta> = {
  treinamento: { rotulo: 'Treinamento', plural: 'Treinamentos', cor: '#F2680D', Icone: GraduationCap },
  trilha: { rotulo: 'Trilha', plural: 'Trilhas', cor: '#2563EB', Icone: Route },
  video: { rotulo: 'Vídeo-link', plural: 'Vídeos-link', cor: '#7C3AED', Icone: Link2 },
  documento: { rotulo: 'Documento', plural: 'Documentos', cor: '#15803D', Icone: FileText },
  gravacao: { rotulo: 'Gravação', plural: 'Gravações', cor: '#E11D48', Icone: Video },
  'minha-area': { rotulo: 'Minha área', plural: 'Minha área', cor: '#0F294E', Icone: LayoutDashboard },
  avaliacao: { rotulo: 'Avaliação', plural: 'Avaliações', cor: '#B45309', Icone: ClipboardCheck },
  scorm: { rotulo: 'SCORM', plural: 'SCORMs', cor: '#0E7490', Icone: Package },
  questao: { rotulo: 'Questão', plural: 'Questões', cor: '#475569', Icone: HelpCircle },
  certificado: { rotulo: 'Certificado', plural: 'Certificados', cor: '#B45309', Icone: Award },
};

/** Ordem dos tipos em “Adicionar existente” (a lista do PDF: Trilha, Treinamentos, Vídeo-link, Documento, Gravações e Minha área). */
export const TIPOS_ADICIONAR: TipoConteudo[] = ['treinamento', 'trilha', 'video', 'documento', 'gravacao', 'minha-area'];
/** Ordem dos tipos em “Criar novo” (Minha área não se cria). */
export const TIPOS_CRIAR: TipoConteudo[] = ['treinamento', 'trilha', 'video', 'documento', 'gravacao'];

/** Mesmo conteúdo = mesmo tipo + refId. */
export const mesmoConteudo = (a: Pick<ItemCarrossel, 'tipo' | 'refId'>, b: Pick<ItemCarrossel, 'tipo' | 'refId'>) =>
  a.tipo === b.tipo && a.refId === b.refId;

/** Id curto para itens, blocos e conteúdos criados no protótipo. */
export const novoId = (prefixo: string) => `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
