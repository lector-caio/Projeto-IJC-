import React from 'react';

/**
 * Peças visuais compartilhadas pela Loja de recompensas (catálogo e personalização).
 * Saíram de LojaCatalogo.tsx sem mudança de comportamento, para os arquivos novos
 * (LojaPersonalizar, LojaCarouselModal) não importarem de LojaCatalogo (import circular).
 */

export const TYPE_LABEL: Record<string, string> = { fisico: 'Físico', voucher: 'Voucher', trilha: 'Trilha / Curso', curso: 'Trilha / Curso' };
export const typeLabel = (t?: string) => (t ? TYPE_LABEL[t] ?? t : '—');

export const Icon: React.FC<{ d: React.ReactNode }> = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
export const EDIT = <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />;
export const SEARCH = (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>);
export const CHEVRON = <path d="m6 9 6 6 6-6" />;
export const CHEVRON_UP = <path d="m6 15 6-6 6 6" />;
export const PLUS = (<><path d="M12 6v12" /><path d="M6 12h12" /></>);
export const TRASH = (<><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" /></>);
export const IMAGE = (<><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></>);
/** Alça de arrastar (6 pontos). */
export const GRIP = (<><circle cx="9" cy="5" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="19" r="1" /></>);
export const ARROW_LEFT = <path d="m15 18-6-6 6-6" />;
export const ARROW_RIGHT = <path d="m9 18 6-6-6-6" />;

/**
 * Ordem das recompensas dentro de um carrossel (mesma regra de carousel.rewardOrder no módulo):
 * primeiro os itens que estão em `order`, na ordem dela; depois os demais, na ordem de `list`.
 * Ids de `order` que não estão em `list` são ignorados. Sem `order`, devolve a lista como está.
 */
export function orderByIds<T extends { id: string }>(list: T[], order?: string[]): T[] {
  if (!order || !order.length) return list.slice();
  const pos = new Map<string, number>();
  order.forEach((id, i) => { if (!pos.has(id)) pos.set(id, i); });
  const listed = list.filter((x) => pos.has(x.id)).sort((a, b) => pos.get(a.id)! - pos.get(b.id)!);
  return [...listed, ...list.filter((x) => !pos.has(x.id))];
}

/** Indicador de idioma do texto (decorativo). */
export const BrFlag: React.FC = () => (
  <span className="adm-lj-ed-flag" aria-hidden="true" title="Texto em Português">
    <svg viewBox="0 0 22 15"><rect width="22" height="15" rx="1.5" fill="#1f9d55" /><path d="M11 2.2 19.2 7.5 11 12.8 2.8 7.5z" fill="#ffd400" /><circle cx="11" cy="7.5" r="3.1" fill="#1f3c8f" /></svg>
  </span>
);

/** Proporção guardada como "16x9" → texto exibido "16:9" (montado em tempo de execução). */
export const ratioLabel = (r: string) => r.replace('x', ':');
/** "16x9" → [16, 9] (largura, altura). */
export const ratioParts = (r: string): [number, number] => {
  const [w, h] = r.split('x').map((n) => Number(n) || 1);
  return [w || 1, h || 1];
};
