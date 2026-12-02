/**
 * Tipos globais de window.LojaRecompensas (public/loja-recompensas.js, do Forge).
 * Só o contrato já existente; cada lote seguinte do admin estende esta interface
 * quando o módulo ganhar as APIs novas (approveOrder, addReward, performUserReset…).
 */
export interface LojaUser {
  id: string;
  name: string;
  email: string;
  role?: string;
  avatar?: string;
  lifetimePoints: number;
  availableBalance: number;
  totalRedeemed: number;
  unlockedContents?: string[];
}

export type LojaRewardType = 'fisico' | 'voucher' | 'trilha' | string;

export interface LojaReward {
  id: string;
  name: string;
  description: string;
  cost: number;
  image?: string;
  type?: LojaRewardType;
  carouselId: string;
  stock?: number;
  requiresShipping?: boolean;
  discountPercent?: number;
}

export interface LojaCarousel {
  id: string;
  title: string;
  description?: string;
  /** Ordem das recompensas no carrossel (só a ordem; quem pertence é reward.carouselId). */
  rewardOrder?: string[];
}

export type LojaOrderStatus = 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'ESTORNADO';

export interface LojaOrder {
  id: string;
  date: string;
  rewardId: string;
  rewardName: string;
  costAtRedemption: number;
  status: LojaOrderStatus;
  voucherCode?: string | null;
  shippingData?: { address?: string; city?: string } | null;
  userName?: string;
  userEmail?: string;
  refundReason?: string;
}

export interface LojaActivity {
  id: string;
  category: string;
  name: string;
  points: number;
  icon?: string;
  description?: string;
}

export interface LojaLedgerEntry {
  id: string;
  date: string;
  type: 'CREDITO' | 'DEBITO';
  source: string;
  description: string;
  points: number;
  balanceAfter: number;
}

export interface LojaResult {
  success: boolean;
  message: string;
}

export interface LojaBadge {
  id: string;
  name: string;
  description: string;
  /** Pontuação mínima histórica (lifetimePoints) para desbloquear. */
  minPoints: number;
  /** Emoji ou data:image/… (upload). */
  icon: string;
}

export interface LojaScoreData {
  tipo: string;
  pontosTotais: number;
}

export interface LojaResetLog {
  id: string;
  date: string;
  adminName: string;
  targetUser: string;
  targetUserEmail?: string;
  resetScope: string;
  scopeType: 'GERAL' | 'ALVO' | string;
  pointsBefore: number;
  pointsReset: number;
  pointsAfter: number;
  reason: string;
}

export type LojaRewardInput = Partial<Omit<LojaReward, 'id'>>;

export interface LojaOrderFilters {
  dateFrom?: string;
  dateTo?: string;
  user?: string;
  reward?: string;
  category?: string;
  status?: string;
}

export interface LojaExportEntry {
  id: string;
  date: string;
  count: number;
  filters?: LojaOrderFilters | string;
  filename?: string;
  csv?: string;
}

// ── Personalização da loja (storeConfig) ──────────────────────────────
/** Proporção do banner guardada como "16x9" (exibida como "16:9"). */
export type LojaBannerRatio = '6x1' | '3x1' | '21x9' | '16x9' | '4x3' | '1x1' | '3x4' | '9x16' | '9x21';

export interface LojaStoreTheme {
  /** '' = cor padrão atual da loja */
  background: string;
  cardBackground: string;
  cardBorder: string;
  /** cor da fonte */
  text: string;
  /** cor da fonte secundária */
  textSecondary: string;
  /** cor da fonte de títulos */
  titles: string;
}

export interface LojaStoreDefaultCard {
  /** padrão true */
  showDescription: boolean;
  /** padrão 'contain' (visual atual) */
  imageFit: 'contain' | 'cover';
}

export type LojaStoreBlock =
  | { id: string; type: 'banner'; ratio: LojaBannerRatio; images: string[] }
  | { id: string; type: 'carousel'; carouselId: string; showTitle: boolean; showDescription: boolean }
  | { id: string; type: 'richtext'; html: string };

export interface LojaStoreConfig {
  /** false quando não há personalização salva (configuração derivada dos carrosséis). */
  customized: boolean;
  /** '' = "Loja de Recompensas" */
  name: string;
  /** por enquanto só 'pt-BR' */
  languages: string[];
  /** '' = gradiente atual do topo da loja */
  coverImage: string;
  /** Proporção do banner do topo no padrão vitrine ('16x9', '21x9', etc.) */
  bannerRatio?: LojaBannerRatio;
  /** Lista de imagens do banner do topo (slides do carrossel) */
  bannerImages?: string[];
  theme: LojaStoreTheme;
  defaultCard: LojaStoreDefaultCard;
  blocks: LojaStoreBlock[];
  /** ISO */
  updatedAt: string | null;
}

/** Rascunho de carrossel enviado junto do bloco, criado/atualizado na mesma transação do save. */
export interface LojaStoreCarouselDraft {
  title: string;
  description: string;
  rewardIds: string[];
}

/** Entrada do saveStoreConfig: o id é opcional (o módulo gera quando falta). */
export type LojaStoreBlockInput =
  | { id?: string; type: 'banner'; ratio: LojaBannerRatio; images: string[] }
  | { id?: string; type: 'richtext'; html: string }
  | { id?: string; type: 'carousel'; carouselId?: string; showTitle: boolean; showDescription: boolean; carousel?: LojaStoreCarouselDraft };

export interface LojaStoreConfigInput extends Omit<LojaStoreConfig, 'customized' | 'updatedAt' | 'blocks'> {
  blocks: LojaStoreBlockInput[];
}

export interface LojaStoreLimits {
  maxBlocks: number;
  maxBannerImages: number;
  maxImageChars: number;
  maxRichTextChars: number;
  maxConfigChars: number;
  maxNameChars: number;
  maxCarouselTitleChars: number;
  maxCarouselDescriptionChars: number;
  ratios: LojaBannerRatio[];
  languages: string[];
}

export interface LojaRecompensasApi {
  getUser(): LojaUser;
  getUsers?(): LojaUser[];
  getRewards(): LojaReward[];
  getRewardById(id: string): LojaReward | null;
  getCarousels(): LojaCarousel[];
  getOrders(): LojaOrder[];
  getOrderById(id: string): LojaOrder | null;
  getActivities(): LojaActivity[];
  getLedger(): LojaLedgerEntry[];
  addPoints(activityId: string): LojaResult & { pointsAdded?: number; newBalance?: number; newLifetime?: number };
  redeem(rewardId: string, shippingData?: object | null): LojaResult & { order?: LojaOrder; newBalance?: number };
  reset(): LojaResult;
  subscribe(listener: (snapshot?: unknown) => void): () => void;
  getScoresData?(): LojaScoreData[];
  // Admin — lote 3 (aprovação/estorno/exportação). Retornos conferidos contra o CONTRATO FINAL — LOTE 3.
  approveOrder?(orderId: string): LojaResult & { order?: LojaOrder };
  refundOrder?(orderId: string, reason?: string): LojaResult & { order?: LojaOrder };
  updateOrderStatus?(orderId: string, status: LojaOrderStatus): LojaResult & { order?: LojaOrder };
  getOrdersFiltered?(filters: LojaOrderFilters): LojaOrder[];
  exportOrdersCsv?(filters?: LojaOrderFilters): string | (LojaResult & { csv?: string; filename?: string; count?: number });
  getExportHistory?(): LojaExportEntry[];
  // Admin — lotes 2 e 4 (o módulo pode devolver success:false/"não implementado" até existir)
  addReward?(data: LojaRewardInput): LojaResult & { reward?: LojaReward };
  updateReward?(id: string, data: LojaRewardInput): LojaResult & { reward?: LojaReward };
  deleteReward?(id: string): LojaResult;
  /** `rewardIds` define membros e ordem do carrossel na mesma gravação (quem saiu fica sem carrossel). */
  addCarousel?(data: { title: string; description?: string; rewardIds?: string[] }): LojaResult & { carousel?: LojaCarousel };
  updateCarousel?(id: string, data: { title?: string; description?: string; rewardIds?: string[] }): LojaResult & { carousel?: LojaCarousel };
  /** Recompensas do carrossel na ordem de `rewardOrder` (as fora da lista vêm no fim). */
  getCarouselRewards?(carouselId: string): LojaReward[];
  deleteCarousel?(id: string): LojaResult;
  moveCarousel?(id: string, direction: 'up' | 'down'): LojaResult;
  updateActivityPoints?(activityId: string, points: number): LojaResult;
  setGamificationEnabled?(enabled: boolean): LojaResult & { enabled?: boolean };
  getGamificationEnabled?(): boolean | LojaResult;
  getBadges?(): LojaBadge[] | LojaResult;
  getBadgesWithStatus?(): unknown;
  addBadge?(data: { name: string; description: string; minPoints: number; icon: string }): LojaResult & { badge?: LojaBadge };
  updateBadge?(id: string, data: Partial<Omit<LojaBadge, 'id'>>): LojaResult & { badge?: LojaBadge };
  deleteBadge?(id: string): LojaResult;
  performUserReset?(scope: string, reason?: string, adminName?: string, targetUser?: string | LojaUser): LojaResult & { log?: LojaResetLog };
  getResetLogs?(): LojaResetLog[] | LojaResult;
  // Personalização da loja (uma única loja; null no estado = não personalizada)
  getStoreConfig?(): LojaStoreConfig;
  saveStoreConfig?(input: LojaStoreConfigInput): LojaResult & { config?: LojaStoreConfig };
  resetStoreConfig?(): LojaResult;
  sanitizeRichText?(html: string): string;
  isValidColor?(value: string): boolean;
  getStoreConfigLimits?(): LojaStoreLimits;
  _selfTest?: () => unknown;
}

declare global {
  interface Window {
    LojaRecompensas?: LojaRecompensasApi;
  }
}
