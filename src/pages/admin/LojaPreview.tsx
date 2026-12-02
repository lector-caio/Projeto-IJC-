import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NoImage, SafeImg, fmt, isSafeImageSrc } from './adminUi';
import { ARROW_LEFT, ARROW_RIGHT, Icon, orderByIds, ratioParts } from './lojaUi';
import type { LojaCarousel, LojaReward, LojaStoreDefaultCard, LojaStoreTheme } from '../../types/loja-recompensas';

/**
 * Prévia ao vivo da página inicial da loja do aluno, montada a partir do RASCUNHO do editor
 * "Personalizar loja" (nada é salvo). Reproduz em classes .adm-lj-cz-pv-* o visual de
 * minha-area.html (.lj-hero-*, .lj-clean-*, .lj-themed, .lj-block*, .lj-richtext), com as
 * mesmas variáveis de tema (--ljt-*) e os mesmos valores padrão.
 */

const THEME_VARS: Record<keyof LojaStoreTheme, string> = {
  background: '--ljt-bg',
  cardBackground: '--ljt-card-bg',
  cardBorder: '--ljt-card-border',
  text: '--ljt-text',
  textSecondary: '--ljt-text-2',
  titles: '--ljt-title',
};
const HERO_DEFAULT_TITLE = 'Loja de Recompensas';

/** Mesma regra de safeImgUrl da loja do aluno: caminho absoluto, http(s) ou data:image, sem aspas/parênteses/espaços. */
export function safeCoverUrl(v: unknown): string {
  if (typeof v !== 'string') return '';
  const s = v.trim();
  if (!s || /["'()\\\s<>]/.test(s)) return '';
  return /^(\/|https?:\/\/|data:image\/)/i.test(s) ? s : '';
}

/** Referência mínima de um bloco para calcular os membros dos carrosséis. */
export interface PreviewBlockRef {
  uid: string;
  type: 'banner' | 'carousel' | 'richtext';
  carouselId?: string;
  draft?: { rewardIds: string[] };
}

/**
 * Recompensas de cada bloco carrossel depois de aplicar os rascunhos do editor, com a regra
 * do módulo (saveStoreConfig): quem está num rascunho vai para ele (e sai do carrossel antigo);
 * quem estava num carrossel com rascunho e não está em nenhum fica sem carrossel; o resto fica
 * onde está. Ordem, como na loja do aluno: bloco com rascunho segue draft.rewardIds; os outros
 * seguem carousel.rewardOrder (fora da lista, no fim, na ordem de getRewards()). Chave = uid do bloco.
 */
export function effectiveCarouselMembers(blocks: PreviewBlockRef[], rewards: LojaReward[], carousels: LojaCarousel[]): Map<string, LojaReward[]> {
  const keyOf = (b: PreviewBlockRef) => b.carouselId || `novo:${b.uid}`;
  const owner = new Map<string, string>();
  const drafted = new Set<string>();
  blocks.forEach((b) => {
    if (b.type !== 'carousel' || !b.draft) return;
    if (b.carouselId) drafted.add(b.carouselId);
    b.draft.rewardIds.forEach((id) => owner.set(id, keyOf(b)));
  });
  const byKey = new Map<string, LojaReward[]>();
  rewards.forEach((r) => {
    let k = owner.get(r.id);
    if (!k && r.carouselId && !drafted.has(r.carouselId)) k = r.carouselId;
    if (!k) return;
    const list = byKey.get(k);
    if (list) list.push(r);
    else byKey.set(k, [r]);
  });
  const out = new Map<string, LojaReward[]>();
  blocks.forEach((b) => {
    if (b.type !== 'carousel') return;
    const order = b.draft ? b.draft.rewardIds : carousels.find((c) => c.id === b.carouselId)?.rewardOrder;
    out.set(b.uid, orderByIds(byKey.get(keyOf(b)) ?? [], order));
  });
  return out;
}

// ── Palco: topo (hero) + painel com a cor de fundo ────────────────────
export const PreviewStage: React.FC<{
  theme: LojaStoreTheme;
  name: string;
  coverImage: string;
  /** Cor aceita (mesma validação do editor); cor recusada fica no padrão, como no aluno. */
  colorOk: (v: string) => boolean;
  children: React.ReactNode;
}> = ({ theme, name, coverImage, colorOk, children }) => {
  const vars: Record<string, string> = {};
  let hasBg = false;
  (Object.keys(THEME_VARS) as (keyof LojaStoreTheme)[]).forEach((k) => {
    const v = (theme[k] ?? '').trim();
    if (v && colorOk(v)) {
      vars[THEME_VARS[k]] = v;
      if (k === 'background') hasBg = true;
    }
  });
  const cover = safeCoverUrl(coverImage) || '/images/banner-plataforma-lector.jpg';
  const title = name.trim() || HERO_DEFAULT_TITLE;
  return (
    <div className={`adm-lj-cz-pv${hasBg ? ' has-bg' : ''}`} style={vars as React.CSSProperties}>
      <div className={`adm-lj-cz-pv-hero${cover ? ' has-cover' : ''}`} aria-hidden="true">
        {cover && <img className="adm-lj-cz-pv-hero-img" src={cover} alt="" />}
        <div className="adm-lj-cz-pv-hero-text">
          <span className="adm-lj-cz-pv-hero-title">{title}</span>
          <span className="adm-lj-cz-pv-hero-sub">Troque seus pontos por brindes e vouchers.</span>
        </div>
      </div>
      <div className="adm-lj-cz-pv-panel">{children}</div>
    </div>
  );
};

/** Aviso discreto para blocos que a loja do aluno pula. */
const SkipNote: React.FC<{ text: string }> = ({ text }) => <p className="adm-lj-cz-pv-note">{text}</p>;

// ── Cartão (cardHTML do aluno) ────────────────────────────────────────
const PreviewCard: React.FC<{ reward: LojaReward; card: LojaStoreDefaultCard }> = ({ reward: r, card }) => (
  <div className="adm-lj-cz-pv-card">
    <div className={`adm-lj-cz-pv-card-img${card.imageFit === 'cover' ? ' is-cover' : ''}`}>
      {isSafeImageSrc(r.image) ? <SafeImg src={r.image} alt="" fit={card.imageFit} /> : <NoImage small />}
    </div>
    <span className="adm-lj-cz-pv-card-name">{r.name}</span>
    {card.showDescription && r.description && <span className="adm-lj-cz-pv-card-desc">{r.description}</span>}
    <span className="adm-lj-cz-pv-card-price">{fmt(r.cost)} pontos</span>
    <span className="adm-lj-cz-pv-card-btn">Resgatar</span>
  </div>
);

/**
 * Faixa de cartões com as setas laterais da vitrine (as mesmas da loja do aluno): aparecem no
 * hover, somem na ponta em que não há mais o que rolar e não existem sem hover (toque).
 * Fora da ordem de Tab; o clique não abre a edição do bloco (o corpo da prévia abre).
 */
const PreviewTrack: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const measure = useCallback(() => {
    const t = ref.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const prev = max > 1 && t.scrollLeft > 1;
    const next = max > 1 && t.scrollLeft < max - 1;
    setEdges((e) => (e.prev === prev && e.next === next ? e : { prev, next }));
  }, []);
  // A cada render (cartões entram/saem) e quando a largura da faixa muda.
  useEffect(() => { measure(); });
  useEffect(() => {
    const t = ref.current;
    if (!t || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => measure());
    ro.observe(t);
    return () => ro.disconnect();
  }, [measure]);
  const go = (e: React.MouseEvent, dir: 1 | -1) => {
    e.stopPropagation();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollBy({ left: dir * 400, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <div className="adm-lj-cz-pv-car">
      <button type="button" className="adm-lj-cz-pv-arrow is-prev" tabIndex={-1} aria-hidden="true" hidden={!edges.prev} onClick={(e) => go(e, -1)}>
        <Icon d={ARROW_LEFT} />
      </button>
      <div className="adm-lj-cz-pv-track" ref={ref} tabIndex={-1} onScroll={measure}>
        {children}
      </div>
      <button type="button" className="adm-lj-cz-pv-arrow is-next" tabIndex={-1} aria-hidden="true" hidden={!edges.next} onClick={(e) => go(e, 1)}>
        <Icon d={ARROW_RIGHT} />
      </button>
    </div>
  );
};

// ── Blocos ────────────────────────────────────────────────────────────
export const PreviewCarousel = React.memo<{
  title: string;
  description: string;
  showTitle: boolean;
  showDescription: boolean;
  items: LojaReward[];
  card: LojaStoreDefaultCard;
  /** O carrossel referenciado não existe mais. */
  missing?: boolean;
}>(({ title, description, showTitle, showDescription, items, card, missing }) => {
  if (missing) return <SkipNote text="Carrossel não encontrado — não aparece na loja." />;
  const t = showTitle && title ? title : '';
  const d = showDescription && description ? description : '';
  return (
    <div className={`adm-lj-cz-pv-block is-carousel${items.length ? '' : ' is-skipped'}`}>
      {t && <span className="adm-lj-cz-pv-block-title">{t}</span>}
      {d && <span className="adm-lj-cz-pv-block-desc">{d}</span>}
      {items.length > 0 ? (
        <PreviewTrack>
          {items.map((r) => <PreviewCard key={r.id} reward={r} card={card} />)}
        </PreviewTrack>
      ) : (
        <SkipNote text="Sem recompensas — não aparece na loja." />
      )}
    </div>
  );
});
PreviewCarousel.displayName = 'PreviewCarousel';

export const PreviewBanner = React.memo<{ ratio: string; images: string[] }>(({ ratio, images }) => {
  const imgs = images.filter((s) => isSafeImageSrc(s));
  if (!imgs.length) return <SkipNote text="Banner sem imagens — não aparece na loja." />;
  const [w, h] = ratioParts(ratio);
  const ar = (w / h).toFixed(4);
  const multi = imgs.length > 1;
  return (
    <div className="adm-lj-cz-pv-block is-banner">
      <div className={`adm-lj-cz-pv-btrack${multi ? ' is-multi' : ''}`} tabIndex={-1}>
        {imgs.map((src, i) => (
          <figure
            key={`${i}-${src.length}`}
            className="adm-lj-cz-pv-slide"
            // Proporção do bloco (16x9 → 16 / 9) e largura limitada pela altura máxima, como no aluno
            style={{ aspectRatio: `${w} / ${h}`, width: `min(${multi ? '88%' : '100%'}, calc(var(--adm-lj-cz-pv-banner-h) * ${ar}))` }}
          >
            <img src={src} alt="" loading="lazy" />
          </figure>
        ))}
      </div>
    </div>
  );
});
PreviewBanner.displayName = 'PreviewBanner';

export const PreviewRichText = React.memo<{ html: string; sanitize: (html: string) => string }>(({ html, sanitize }) => {
  // Sempre sanitizado aqui, antes de entrar no DOM (mesmo que o rascunho já venha do editor).
  const clean = useMemo(() => sanitize(html || ''), [html, sanitize]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Links da prévia não entram na ordem de Tab (o bloco é editado pela barra de controles).
    ref.current?.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
  }, [clean]);
  if (!clean.trim()) return <SkipNote text="Rich Text vazio — não aparece na loja." />;
  return <div ref={ref} className="adm-lj-cz-pv-block adm-lj-cz-pv-rt" dangerouslySetInnerHTML={{ __html: clean }} />;
});
PreviewRichText.displayName = 'PreviewRichText';
