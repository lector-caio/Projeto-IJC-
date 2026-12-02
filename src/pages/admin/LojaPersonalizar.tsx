import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ConfirmDialog, Modal, SafeImg, fmt, isSafeImageSrc, prepareImage, useAdminToast } from './adminUi';
import { EmptyState, ModuleError } from './PageHeader';
import { asArray, useLoja } from './lojaStore';
import { BrFlag, CHEVRON, CHEVRON_UP, EDIT, IMAGE, Icon, PLUS, TRASH, orderByIds, ratioLabel, ratioParts } from './lojaUi';
import { LojaCarouselModal, type CarouselDraftResult } from './LojaCarouselModal';
import { RichTextEditor } from './RichTextEditor';
import { PreviewBanner, PreviewCarousel, PreviewRichText, PreviewStage, effectiveCarouselMembers } from './LojaPreview';
import type {
  LojaBannerRatio,
  LojaCarousel,
  LojaReward,
  LojaStoreBlockInput,
  LojaStoreCarouselDraft,
  LojaStoreConfig,
  LojaStoreConfigInput,
  LojaStoreDefaultCard,
  LojaStoreLimits,
  LojaStoreTheme,
} from '../../types/loja-recompensas';

/**
 * Editor "Personalizar loja" (Configurações › Loja de recompensas), visual das refs 2 a 5.
 * Tudo fica num rascunho local; só o Salvar grava, numa única chamada a saveStoreConfig
 * (tudo ou nada). Cancelar descarta, inclusive carrosséis criados aqui.
 */

// ── Rascunho ──────────────────────────────────────────────────────────
type DraftBlock =
  | { uid: string; id?: string; type: 'banner'; ratio: LojaBannerRatio; images: string[] }
  | { uid: string; id?: string; type: 'richtext'; html: string }
  | { uid: string; id?: string; type: 'carousel'; carouselId?: string; showTitle: boolean; showDescription: boolean; draft?: LojaStoreCarouselDraft };
type CarouselBlock = Extract<DraftBlock, { type: 'carousel' }>;

interface Draft {
  name: string;
  languages: string[];
  coverImage: string;
  bannerRatio: LojaBannerRatio;
  bannerImages: string[];
  theme: LojaStoreTheme;
  defaultCard: LojaStoreDefaultCard;
  blocks: DraftBlock[];
}

const EMPTY_THEME: LojaStoreTheme = { background: '', cardBackground: '', cardBorder: '', text: '', textSecondary: '', titles: '' };
const FALLBACK_LIMITS: LojaStoreLimits = {
  maxBlocks: 20,
  maxBannerImages: 5,
  maxImageChars: 300 * 1024,
  maxRichTextChars: 20000,
  maxConfigChars: 1536 * 1024,
  maxNameChars: 60,
  maxCarouselTitleChars: 80,
  maxCarouselDescriptionChars: 200,
  ratios: ['6x1', '3x1', '21x9', '16x9', '4x3', '1x1', '3x4', '9x16', '9x21'],
  languages: ['pt-BR'],
};
/** Imagens da personalização: menores que o limite do módulo (300 × 1024 caracteres). */
const STORE_IMAGE_BYTES = 200 * 1024;

/** As 6 cores, na ordem da ref-2. "fallback" = cor atual da loja do aluno (sem personalização). */
const THEME_FIELDS: { key: keyof LojaStoreTheme; label: string; fallback: string; placeholder: string }[] = [
  { key: 'background', label: 'Cor de fundo', fallback: '', placeholder: 'Padrão (sem cor)' },
  { key: 'cardBackground', label: 'Cor de fundo dos cartões', fallback: '#ffffff', placeholder: 'Padrão (#ffffff)' },
  { key: 'cardBorder', label: 'Cor das bordas dos cartões', fallback: '#e2e8f0', placeholder: 'Padrão (#e2e8f0)' },
  { key: 'text', label: 'Cor da fonte', fallback: '#0f172a', placeholder: 'Padrão (#0f172a)' },
  { key: 'textSecondary', label: 'Cor da fonte secundária', fallback: '#64748b', placeholder: 'Padrão (#64748b)' },
  { key: 'titles', label: 'Cor da fonte de títulos', fallback: '#0f172a', placeholder: 'Padrão (#0f172a)' },
];

const newUid = () => `nb_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function toDraft(cfg: LojaStoreConfig): Draft {
  const bannerImages = (cfg as any).bannerImages?.length
    ? [...(cfg as any).bannerImages]
    : cfg.coverImage
    ? [cfg.coverImage]
    : ['/images/banner-plataforma-lector.jpg'];
  const bannerRatio = ((cfg as any).bannerRatio || '16x9') as LojaBannerRatio;
  return {
    name: cfg.name ?? '',
    languages: cfg.languages?.length ? [...cfg.languages] : ['pt-BR'],
    coverImage: cfg.coverImage || bannerImages[0] || '/images/banner-plataforma-lector.jpg',
    bannerRatio,
    bannerImages,
    theme: { ...EMPTY_THEME, ...cfg.theme },
    defaultCard: { showDescription: cfg.defaultCard?.showDescription !== false, imageFit: cfg.defaultCard?.imageFit === 'cover' ? 'cover' : 'contain' },
    blocks: asArray<LojaStoreConfig['blocks'][number]>(cfg.blocks).map((b): DraftBlock => {
      if (b.type === 'banner') return { uid: b.id, id: b.id, type: 'banner', ratio: b.ratio, images: [...b.images] };
      if (b.type === 'richtext') return { uid: b.id, id: b.id, type: 'richtext', html: b.html };
      return { uid: b.id, id: b.id, type: 'carousel', carouselId: b.carouselId, showTitle: b.showTitle, showDescription: b.showDescription };
    }),
  };
}

function toInput(d: Draft): LojaStoreConfigInput {
  const theme = { ...EMPTY_THEME };
  THEME_FIELDS.forEach(({ key }) => { theme[key] = (d.theme[key] ?? '').trim(); });
  const bannerImgs = d.bannerImages?.length ? d.bannerImages : (d.coverImage ? [d.coverImage] : ['/images/banner-plataforma-lector.jpg']);
  return {
    name: d.name.trim(),
    languages: d.languages,
    coverImage: bannerImgs[0] || d.coverImage || '/images/banner-plataforma-lector.jpg',
    bannerRatio: d.bannerRatio || '16x9',
    bannerImages: bannerImgs,
    theme,
    defaultCard: d.defaultCard,
    blocks: d.blocks.map((b): LojaStoreBlockInput => {
      if (b.type === 'banner') return { id: b.id, type: 'banner', ratio: b.ratio, images: b.images };
      if (b.type === 'richtext') return { id: b.id, type: 'richtext', html: b.html };
      return { id: b.id, type: 'carousel', carouselId: b.carouselId, showTitle: b.showTitle, showDescription: b.showDescription, ...(b.draft ? { carousel: b.draft } : {}) };
    }),
  };
}

// ── Cores ─────────────────────────────────────────────────────────────
let probeCtx: CanvasRenderingContext2D | null | undefined;
const cssSupportsColor = (v: string) => typeof CSS === 'undefined' || !CSS.supports || CSS.supports('color', v);
/** Cor → RGBA em sRGB (pinta 1 pixel num canvas; funciona também para oklch, hsl, nomes…). */
function colorToRgba(color: string): number[] | null {
  const v = color.trim();
  if (!v || typeof document === 'undefined' || !cssSupportsColor(v)) return null;
  if (probeCtx === undefined) {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    probeCtx = c.getContext('2d', { willReadFrequently: true });
  }
  if (!probeCtx) return null;
  probeCtx.clearRect(0, 0, 1, 1);
  probeCtx.fillStyle = '#000000';
  probeCtx.fillStyle = v;
  probeCtx.fillRect(0, 0, 1, 1);
  return Array.from(probeCtx.getImageData(0, 0, 1, 1).data);
}
const toHex = (rgba: number[] | null, fallback: string) =>
  rgba ? `#${rgba.slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('')}` : fallback;
/** Texto legível sobre a cor (branco ou tinta), pelo maior contraste WCAG. */
function readableOn(rgba: number[] | null): string | undefined {
  if (!rgba || rgba[3] < 128) return undefined;
  const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin(rgba[0]) + 0.7152 * lin(rgba[1]) + 0.0722 * lin(rgba[2]);
  const vsWhite = 1.05 / (L + 0.05);
  const vsInk = (L + 0.05) / 0.0603;
  return vsWhite >= vsInk ? '#ffffff' : '#0f172a';
}

// ── Texto do rich text (para o resumo) ────────────────────────────────
function plainText(html: string): string {
  if (!html) return '';
  try {
    // Documento inerte (não executa nem carrega nada); o html já veio sanitizado.
    // Espaço depois de cada bloco/quebra para as linhas não grudarem no resumo.
    const spaced = html.replace(/<\/(p|div|li|h2|h3|h4|blockquote)>|<br\s*\/?>/gi, '$& ');
    const doc = new DOMParser().parseFromString(spaced, 'text/html');
    return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
  } catch {
    return '';
  }
}

const kb = (chars: number) => Math.ceil(chars / 1024);
/** Lista vazia estável (não quebra o memo da prévia). */
const NO_REWARDS: LojaReward[] = [];

// ── Ícones locais ─────────────────────────────────────────────────────
const LOCK_OPEN = (<><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></>);
const GALLERY = (<><path d="M2 3v18" /><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M22 3v18" /></>);
const TEXT_T = (<><path d="M12 4v16" /><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /><path d="M9 20h6" /></>);
const ARROW_L = <path d="m15 18-6-6 6-6" />;
const ARROW_R = <path d="m9 18 6-6-6-6" />;

// ── Campo de cor ──────────────────────────────────────────────────────
const ColorField: React.FC<{
  id: string; label: string; value: string; placeholder: string; fallback: string; error?: string;
  onChange: (v: string) => void; onBlur: () => void; onReset: () => void;
}> = ({ id, label, value, placeholder, fallback, error, onChange, onBlur, onReset }) => {
  const rgba = useMemo(() => colorToRgba(value), [value]);
  const fg = readableOn(rgba);
  const custom = value.trim() !== '';
  const pillStyle: React.CSSProperties | undefined = rgba && !error ? { background: value.trim(), color: fg } : undefined;
  const lower = label.charAt(0).toLowerCase() + label.slice(1);
  return (
    <div className="adm-lj-cz-field is-color">
      <label className="adm-lj-ed-label" htmlFor={id}>{label}</label>
      <div className="adm-lj-cz-color-row">
        <div className={`adm-lj-ed-pill adm-lj-cz-color${error ? ' is-invalid' : ''}${fg === '#ffffff' ? ' is-dark' : ''}`} style={pillStyle}>
          <input
            type="color"
            className="adm-lj-cz-swatch"
            value={toHex(rgba, fallback || '#ffffff')}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`Escolher ${lower} na paleta`}
            title="Escolher na paleta"
          />
          <input
            id={id}
            type="text"
            value={value}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-e` : undefined}
          />
        </div>
        {custom ? (
          <button
            type="button"
            className="adm-lj-cz-lock"
            onClick={() => { onReset(); document.getElementById(id)?.focus(); }}
            aria-label={`Voltar ${lower} ao padrão`}
            title="Voltar ao padrão"
          >
            <Icon d={LOCK_OPEN} />
          </button>
        ) : <span className="adm-lj-cz-lock-slot" aria-hidden="true" />}
      </div>
      {error && <span className="adm-error" id={`${id}-e`}>{error}</span>}
    </div>
  );
};

// ── Modal: Editar Banner (ref-4) ──────────────────────────────────────
const BannerModal: React.FC<{
  initial?: { ratio: LojaBannerRatio; images: string[] };
  limits: LojaStoreLimits;
  onSubmit: (v: { ratio: LojaBannerRatio; images: string[] }) => void;
  onClose: () => void;
}> = ({ initial, limits, onSubmit, onClose }) => {
  const uid = useId();
  const ratios = (limits.ratios?.length ? limits.ratios : FALLBACK_LIMITS.ratios) as LojaBannerRatio[];
  const [ratio, setRatio] = useState<LojaBannerRatio>(initial?.ratio ?? '16x9');
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const max = limits.maxBannerImages || 5;
  const [rw, rh] = ratioParts(ratio);
  // Miniatura cabe numa caixa de 16rem × 10rem, na proporção escolhida.
  const thumbW = Math.min(256, (160 * rw) / rh);

  const addFiles = async (list: FileList | File[]) => {
    const files = Array.from(list);
    if (!files.length) return;
    const slots = max - images.length;
    const errs: string[] = [];
    if (slots <= 0) {
      setErrors([`Limite de ${max} imagens por banner. Remova uma imagem para adicionar outra.`]);
      return;
    }
    if (files.length > slots) errs.push(`Limite de ${max} imagens por banner: ${files.length - slots} arquivo(s) não foram adicionados.`);
    setBusy(true);
    setStatus('Processando imagens…');
    const added: string[] = [];
    for (const f of files.slice(0, slots)) {
      try {
        added.push(await prepareImage(f, 1600, STORE_IMAGE_BYTES));
      } catch (err) {
        errs.push(`${f.name}: ${err instanceof Error ? err.message : 'não foi possível carregar a imagem.'}`);
      }
    }
    setImages((cur) => [...cur, ...added].slice(0, max));
    setErrors(errs);
    setBusy(false);
    setStatus(added.length ? `${added.length} ${added.length === 1 ? 'imagem adicionada' : 'imagens adicionadas'}.` : '');
  };

  const moveImg = (i: number, d: -1 | 1) => setImages((cur) => {
    const j = i + d;
    if (j < 0 || j >= cur.length) return cur;
    const next = [...cur];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });

  const onRatioKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = ratios.indexOf(ratio);
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % ratios.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + ratios.length) % ratios.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = ratios.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setRatio(ratios[n]);
    groupRef.current?.querySelector<HTMLButtonElement>(`[data-ratio="${ratios[n]}"]`)?.focus();
  };

  const dropProps = {
    onDragOver: (e: React.DragEvent) => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); setDrag(true); } },
    onDragLeave: () => setDrag(false),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); setDrag(false); if (e.dataTransfer?.files?.length) void addFiles(e.dataTransfer.files); },
  };

  const save = () => {
    if (!images.length) {
      setErrors(['Adicione ao menos uma imagem ao banner.']);
      return;
    }
    onSubmit({ ratio, images });
  };

  return (
    <Modal
      title="Editar Banner"
      size="xl"
      className="adm-lj-cz-modal"
      onClose={onClose}
      footer={(
        <>
          <button
            type="button"
            className={`adm-lj-cz-upload adm-lj-cz-foot-left${drag ? ' is-drag' : ''}`}
            onClick={() => fileRef.current?.click()}
            disabled={busy || images.length >= max}
            aria-describedby={`${uid}-h`}
            {...dropProps}
          >
            {busy ? 'Processando…' : <>Arraste para cá ou <strong>selecione</strong> os arquivos</>}
          </button>
          <button type="button" className="adm-lj-ed-btn is-orange" onClick={save} disabled={busy}>Salvar</button>
          <button type="button" className="adm-lj-ed-btn is-light" onClick={onClose}>Cancelar</button>
        </>
      )}
    >
      <div className="adm-lj-cz-banner">
        <span className="adm-lj-ed-label" id={`${uid}-r`}>Proporções do banner</span>
        <div className="adm-lj-cz-ratios" role="radiogroup" aria-labelledby={`${uid}-r`} ref={groupRef} onKeyDown={onRatioKey}>
          {ratios.map((r) => {
            const [w, h] = ratioParts(r);
            const s = 46 / Math.max(w, h);
            const on = r === ratio;
            return (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                data-ratio={r}
                data-autofocus={on ? '' : undefined}
                className={`adm-lj-cz-ratio${on ? ' is-on' : ''}`}
                onClick={() => setRatio(r)}
              >
                <span className="adm-lj-cz-ratio-shape" style={{ width: `${Math.max(20, Math.round(w * s))}px`, height: `${Math.max(16, Math.round(h * s))}px` }}>
                  {ratioLabel(r)}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', margin: '0.75rem 0' }}>
          <span className="adm-hint" style={{ fontWeight: 600 }}>Modelos da plataforma:</span>
          {[
            { label: 'Plataforma Lector', src: '/images/banner-plataforma-lector.jpg' },
            { label: 'Treinamento NR-1', src: '/images/banner-nr1.webp' },
            { label: 'Autoria & Cursos', src: '/images/banner-autoria.webp' },
          ].map((p) => (
            <button
              key={p.src}
              type="button"
              className="adm-btn is-outline is-xs"
              onClick={() => {
                if (images.length >= max) {
                  setErrors([`Limite de ${max} imagens por banner atingido.`]);
                  return;
                }
                setImages((cur) => [...cur, p.src]);
                setErrors([]);
              }}
            >
              + {p.label}
            </button>
          ))}
        </div>

        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/gif,image/webp"
          className="adm-sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => { const f = e.target.files; if (f) void addFiles(f); e.target.value = ''; }}
        />

        <div className={`adm-lj-cz-images${drag ? ' is-drag' : ''}`} {...dropProps}>
          {images.length === 0 ? (
            <p className="adm-lj-cz-images-empty">Nenhuma imagem cadastrada</p>
          ) : (
            <ul className="adm-lj-cz-thumbs" aria-label="Imagens do banner">
              {images.map((src, i) => (
                <li key={`${i}-${src.length}-${src.slice(-24)}`} className="adm-lj-cz-thumb" style={{ width: `${thumbW}px`, aspectRatio: `${rw} / ${rh}` }}>
                  {isSafeImageSrc(src) ? <img src={src} alt={`Imagem ${i + 1} do banner`} /> : <span className="adm-lj-cz-thumb-bad">Imagem inválida</span>}
                  <span className="adm-lj-cz-thumb-n" aria-hidden="true">{i + 1}</span>
                  <span className="adm-lj-cz-thumb-actions">
                    <button type="button" onClick={() => moveImg(i, -1)} disabled={i === 0} aria-label={`Mover imagem ${i + 1} para a esquerda`} title="Mover para a esquerda"><Icon d={ARROW_L} /></button>
                    <button type="button" onClick={() => moveImg(i, 1)} disabled={i === images.length - 1} aria-label={`Mover imagem ${i + 1} para a direita`} title="Mover para a direita"><Icon d={ARROW_R} /></button>
                    <button type="button" className="is-danger" onClick={() => { setImages((cur) => cur.filter((_, k) => k !== i)); setErrors([]); }} aria-label={`Remover imagem ${i + 1}`} title="Remover"><Icon d={TRASH} /></button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className="adm-hint" id={`${uid}-h`}>
          {images.length} de {max} imagens. PNG, JPG, GIF ou WebP; reduzimos cada uma para até {kb(STORE_IMAGE_BYTES)} KB. Na loja, as imagens aparecem lado a lado, com rolagem.
        </span>
        <p className="adm-sr-only" role="status" aria-live="polite">{status}</p>
        {errors.length > 0 && (
          <div className="adm-alert" role="alert">
            {errors.length === 1 ? errors[0] : <ul className="adm-lj-cz-errlist">{errors.map((m) => <li key={m}>{m}</li>)}</ul>}
          </div>
        )}
      </div>
    </Modal>
  );
};

// ── Modal: Editar Rich Text (ref-5) ───────────────────────────────────
const RichTextModal: React.FC<{
  initial?: string;
  maxChars: number;
  sanitize: (html: string) => string;
  onSubmit: (html: string) => void;
  onClose: () => void;
}> = ({ initial, maxChars, sanitize, onSubmit, onClose }) => {
  const [html, setHtml] = useState(initial ?? '');
  const [error, setError] = useState('');
  const clean = useMemo(() => sanitize(html), [html, sanitize]);
  const over = clean.length > maxChars;

  const save = () => {
    if (!plainText(clean)) { setError('Escreva algum conteúdo antes de salvar.'); return; }
    if (over) { setError(`O conteúdo passou do limite de ${fmt(maxChars)} caracteres.`); return; }
    onSubmit(clean);
  };

  return (
    <Modal
      title="Editar Rich Text"
      size="lg"
      className="adm-lj-cz-modal is-rt"
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="adm-lj-ed-btn is-orange" onClick={save}>Salvar</button>
          <button type="button" className="adm-lj-ed-btn is-light" onClick={onClose}>Cancelar</button>
        </>
      )}
    >
      <RichTextEditor value={initial ?? ''} onChange={(v) => { setHtml(v); if (error) setError(''); }} sanitize={sanitize} autoFocus />
      <p className={`adm-lj-cz-rt-count${over ? ' is-over' : ''}`}>
        {fmt(clean.length)} de {fmt(maxChars)} caracteres
      </p>
      {error && <div className="adm-alert" role="alert">{error}</div>}
    </Modal>
  );
};

// ── Modal: Cartão padrão ──────────────────────────────────────────────
const DefaultCardModal: React.FC<{
  initial: LojaStoreDefaultCard;
  theme: LojaStoreTheme;
  sample?: LojaReward;
  onSubmit: (v: LojaStoreDefaultCard) => void;
  onClose: () => void;
}> = ({ initial, theme, sample, onSubmit, onClose }) => {
  const uid = useId();
  const [card, setCard] = useState<LojaStoreDefaultCard>(initial);
  const c = (k: keyof LojaStoreTheme, fb: string) => (colorToRgba(theme[k] ?? '') ? theme[k].trim() : fb);
  const bg = colorToRgba(theme.background ?? '') ? theme.background.trim() : undefined;
  const name = sample?.name ?? 'Caneca Lector';
  const desc = sample?.description ?? 'Caneca de porcelana com o logotipo da Lector.';

  return (
    <Modal
      title="Cartão padrão"
      subtitle="Como cada recompensa aparece na loja do aluno."
      size="md"
      className="adm-lj-cz-modal"
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="adm-lj-ed-btn is-orange" onClick={() => onSubmit(card)}>Salvar</button>
          <button type="button" className="adm-lj-ed-btn is-light" onClick={onClose}>Cancelar</button>
        </>
      )}
    >
      <div className="adm-lj-cz-cardcfg">
        <div className="adm-lj-cz-preview" style={{ background: bg }} aria-label="Pré-visualização do cartão com as cores escolhidas" role="img">
          <span className="adm-lj-cz-pv-title" style={{ color: c('titles', '#0f172a') }} aria-hidden="true">Brindes Físicos</span>
          <div className="adm-lj-cz-pcard" style={{ background: c('cardBackground', '#ffffff'), borderColor: c('cardBorder', '#e2e8f0') }} aria-hidden="true">
            <div className={`adm-lj-cz-pcard-img${card.imageFit === 'cover' ? ' is-cover' : ''}`}>
              <SafeImg src={sample?.image} alt="" fit={card.imageFit} />
            </div>
            <span className="adm-lj-cz-pcard-name" style={{ color: c('text', '#0f172a') }}>{name}</span>
            {card.showDescription && <span className="adm-lj-cz-pcard-desc" style={{ color: c('textSecondary', '#64748b') }}>{desc}</span>}
            <span className="adm-lj-cz-pcard-price">{fmt(sample?.cost ?? 700)} pontos</span>
            <span className="adm-lj-cz-pcard-btn">Resgatar</span>
          </div>
        </div>
        <div className="adm-lj-cz-cardcfg-opts">
          <label className="adm-check-row">
            <input type="checkbox" className="adm-check" checked={card.showDescription} onChange={(e) => setCard({ ...card, showDescription: e.target.checked })} data-autofocus />
            Mostrar descrição
          </label>
          <fieldset className="adm-lj-cz-fieldset">
            <legend className="adm-lj-ed-label">Ajuste da imagem</legend>
            <label className="adm-check-row">
              <input type="radio" className="adm-check" name={`${uid}-fit`} checked={card.imageFit === 'contain'} onChange={() => setCard({ ...card, imageFit: 'contain' })} />
              Conter <span className="adm-lj-cz-muted">(imagem inteira)</span>
            </label>
            <label className="adm-check-row">
              <input type="radio" className="adm-check" name={`${uid}-fit`} checked={card.imageFit === 'cover'} onChange={() => setCard({ ...card, imageFit: 'cover' })} />
              Preencher <span className="adm-lj-cz-muted">(corta as bordas)</span>
            </label>
          </fieldset>
          <p className="adm-hint">Em breve: layout do cartão, texto e cor do botão.</p>
        </div>
      </div>
    </Modal>
  );
};

// ── Editor ────────────────────────────────────────────────────────────
type Sub =
  | { kind: 'banner'; uid?: string; isHero?: boolean }
  | { kind: 'richtext'; uid?: string }
  | { kind: 'carousel'; uid?: string }
  | { kind: 'card' }
  | { kind: 'confirm-restore' }
  | null;

export interface LojaPersonalizarProps {
  /** Fecha o editor sem perguntar (depois de salvar ou restaurar). */
  onClose: () => void;
  /** Pede para sair (Cancelar); quem abriu confirma se houver alterações. */
  onCancel: () => void;
  /** Avisa quando o rascunho fica diferente do que está salvo. */
  onDirtyChange?: (dirty: boolean) => void;
}

const TABS = ['geral', 'permissoes'] as const;
type Tab = (typeof TABS)[number];

export const LojaPersonalizar: React.FC<LojaPersonalizarProps> = ({ onClose, onCancel, onDirtyChange }) => {
  const { api, version } = useLoja();
  const toast = useAdminToast();
  const uid = useId();
  const supported = !!(api?.getStoreConfig && api.saveStoreConfig);
  const [initial] = useState<Draft | null>(() => (supported ? toDraft(api!.getStoreConfig!()) : null));
  const [draft, setDraft] = useState<Draft | null>(initial);
  const [tab, setTab] = useState<Tab>('geral');
  const [sub, setSub] = useState<Sub>(null);
  const [colorErr, setColorErr] = useState<Partial<Record<keyof LojaStoreTheme, string>>>({});
  const [formError, setFormError] = useState('');
  const [coverErr, setCoverErr] = useState('');
  const [coverBusy, setCoverBusy] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [announce, setAnnounce] = useState('');
  /** "Página inicial" como prévia da loja do aluno (padrão) ou lista compacta. */
  const addRef = useRef<HTMLDivElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Seletor do elemento que recebe o foco depois do próximo render (mover/remover/adicionar). */
  const pendingFocus = useRef<string | null>(null);

  const limits = useMemo<LojaStoreLimits>(() => ({ ...FALLBACK_LIMITS, ...(api?.getStoreConfigLimits?.() ?? {}) }), [api]);
  const sanitize = useMemo(() => (html: string) => (api?.sanitizeRichText ? api.sanitizeRichText(html) : ''), [api]);

  const data = useMemo(() => {
    if (!api) return { rewards: [] as LojaReward[], carousels: [] as LojaCarousel[], customized: false };
    try {
      return {
        rewards: asArray<LojaReward>(api.getRewards()),
        carousels: asArray<LojaCarousel>(api.getCarousels()),
        customized: !!api.getStoreConfig?.().customized,
      };
    } catch {
      return { rewards: [] as LojaReward[], carousels: [] as LojaCarousel[], customized: false };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, version]);
  const { rewards, carousels } = data;

  // Membros efetivos de cada bloco carrossel (rascunhos aplicados), só quando blocos ou recompensas mudam.
  const draftBlocks = draft?.blocks;
  const members = useMemo(() => effectiveCarouselMembers(draftBlocks ?? [], rewards, carousels), [draftBlocks, rewards, carousels]);

  const initialSig = useMemo(() => (initial ? JSON.stringify(toInput(initial)) : ''), [initial]);
  const sig = useMemo(() => (draft ? JSON.stringify(toInput(draft)) : ''), [draft]);
  const dirty = !!draft && sig !== initialSig;

  useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);

  useEffect(() => {
    const sel = pendingFocus.current;
    if (!sel) return;
    pendingFocus.current = null;
    panelRef.current?.querySelector<HTMLElement>(sel)?.focus();
  });

  // Menu do "+": mesmo comportamento do menu da Loja (foco no 1º item, Esc devolve o foco, clique fora fecha).
  useEffect(() => {
    if (!addOpen) return undefined;
    addRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) setAddOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAddOpen(false);
        addBtnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [addOpen]);

  if (!api || !supported || !draft) {
    return (
      <div className="adm-lj-editor">
        <ModuleError message={api ? 'A personalização da loja não está disponível no módulo carregado. Recarregue a página.' : 'O módulo da loja não foi carregado. Recarregue a página.'} />
      </div>
    );
  }

  const update = (fn: (d: Draft) => Draft) => setDraft((d) => (d ? fn(d) : d));
  const blocks = draft.blocks;
  const full = blocks.length >= limits.maxBlocks;

  // ── Carrosséis: dono efetivo de cada recompensa, considerando os rascunhos ──
  const draftsExcept = (excludeUid?: string) =>
    blocks.filter((b): b is CarouselBlock => b.type === 'carousel' && !!b.draft && b.uid !== excludeUid);
  /** Membros de um carrossel existente (na ordem dele), tirando os que outros rascunhos levaram. */
  const membersOf = (carouselId: string, excludeUid?: string) => {
    const others = draftsExcept(excludeUid);
    const own = rewards.filter((r) => r.carouselId === carouselId && !others.some((b) => b.draft!.rewardIds.includes(r.id)));
    return orderByIds(own, carousels.find((c) => c.id === carouselId)?.rewardOrder).map((r) => r.id);
  };
  const ownerLabelFor = (excludeUid?: string) => (rewardId: string, ownCarouselId?: string): string | null => {
    const others = draftsExcept(excludeUid);
    const inDraft = others.find((b) => b.draft!.rewardIds.includes(rewardId));
    if (inDraft) return inDraft.draft!.title;
    const r = rewards.find((x) => x.id === rewardId);
    if (!r?.carouselId || r.carouselId === ownCarouselId) return null;
    // O carrossel de origem também está em rascunho (sem esta recompensa): ela já sai dele.
    if (others.some((b) => b.carouselId === r.carouselId)) return null;
    return carousels.find((c) => c.id === r.carouselId)?.title ?? null;
  };
  const carouselTitle = (b: CarouselBlock) => b.draft?.title ?? carousels.find((c) => c.id === b.carouselId)?.title ?? '';
  const carouselCount = (b: CarouselBlock) => members.get(b.uid)?.length ?? 0;
  const reusable = carousels.filter((c) => !blocks.some((b) => b.type === 'carousel' && b.carouselId === c.id));

  // ── Ações dos blocos ──
  const focusLater = (sel: string) => { pendingFocus.current = sel; };
  const typeName = (b: DraftBlock) => (b.type === 'banner' ? 'Banner' : b.type === 'carousel' ? 'Carrossel' : 'Rich Text');
  /** Resumo em texto do bloco (lista compacta e barra da prévia) e aviso de carrossel excluído. */
  const blockInfo = (b: DraftBlock): { summary: string; warn: string } => {
    if (b.type === 'banner') return { summary: `${ratioLabel(b.ratio)} · ${b.images.length} ${b.images.length === 1 ? 'imagem' : 'imagens'}`, warn: '' };
    if (b.type === 'carousel') {
      const t = carouselTitle(b);
      const n = carouselCount(b);
      const flags = [!b.showTitle && 'título oculto', !b.showDescription && 'descrição oculta'].filter(Boolean).join(', ');
      return {
        summary: `${t || 'Carrossel removido'} · ${n} ${n === 1 ? 'recompensa' : 'recompensas'}${flags ? ` · ${flags}` : ''}`,
        warn: t ? '' : 'Carrossel não encontrado (foi excluído). Remova este item.',
      };
    }
    const txt = plainText(b.html);
    return { summary: txt ? (txt.length > 80 ? `${txt.slice(0, 80)}…` : txt) : '(sem texto)', warn: '' };
  };
  /** Mesma regra das pílulas de cor (cor recusada não entra na prévia, fica o padrão). */
  const colorOk = (v: string) => !!v.trim() && !colorProblem(v);
  /** Mover, editar e remover (mesmas chaves de foco nos dois modos; só um modo existe no DOM por vez). */
  const blockActions = (b: DraftBlock, i: number, label: string) => (
    <span className="adm-lj-cz-item-actions">
      <button type="button" className="adm-icon-btn" data-cz-focus={`up-${b.uid}`} onClick={() => moveBlock(b, -1)} disabled={i === 0} aria-label={`Mover ${label} para cima`} title="Mover para cima"><Icon d={CHEVRON_UP} /></button>
      <button type="button" className="adm-icon-btn" data-cz-focus={`down-${b.uid}`} onClick={() => moveBlock(b, 1)} disabled={i === blocks.length - 1} aria-label={`Mover ${label} para baixo`} title="Mover para baixo"><Icon d={CHEVRON} /></button>
      <button type="button" className="adm-icon-btn" data-cz-focus={`edit-${b.uid}`} aria-haspopup="dialog" onClick={() => setSub({ kind: b.type, uid: b.uid })} aria-label={`Editar ${label}`} title="Editar"><Icon d={EDIT} /></button>
      <button type="button" className="adm-icon-btn is-danger-text" data-cz-focus={`remove-${b.uid}`} onClick={() => removeBlock(b)} aria-label={`Remover ${label}${b.type === 'carousel' ? ' da página inicial' : ''}`} title={b.type === 'carousel' ? 'Remover da página inicial (não exclui o carrossel)' : 'Remover'}><Icon d={TRASH} /></button>
    </span>
  );

  const moveBlock = (b: DraftBlock, d: -1 | 1) => {
    const i = blocks.findIndex((x) => x.uid === b.uid);
    const j = i + d;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    update((cur) => {
      const next = [...cur.blocks];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...cur, blocks: next };
    });
    const atEdge = j === 0 || j === blocks.length - 1;
    const dirKey = d < 0 ? 'up' : 'down';
    const otherKey = d < 0 ? 'down' : 'up';
    const focusKey = atEdge ? otherKey : dirKey;
    focusLater(`[data-cz-focus="${focusKey}-${CSS.escape(b.uid)}"]`);
    setAnnounce(`${typeName(b)} movido para a posição ${j + 1} de ${blocks.length}.`);
  };

  const removeBlock = (b: DraftBlock) => {
    const i = blocks.findIndex((x) => x.uid === b.uid);
    const neighbor = blocks[i + 1] ?? blocks[i - 1];
    update((cur) => ({ ...cur, blocks: cur.blocks.filter((x) => x.uid !== b.uid) }));
    focusLater(neighbor ? `[data-cz-focus="remove-${CSS.escape(neighbor.uid)}"]` : '[data-cz-focus="add"]');
    setAnnounce(b.type === 'carousel'
      ? `${typeName(b)} removido da página inicial. O carrossel continua existindo.`
      : `${typeName(b)} removido.`);
  };

  /** Cria (targetUid novo) ou substitui um bloco; o foco vai para o "Editar" dele depois do render. */
  const upsertBlock = (targetUid: string, isNew: boolean, make: (prev?: DraftBlock) => DraftBlock, extra?: (bs: DraftBlock[]) => DraftBlock[]) => {
    update((cur) => {
      const bs = extra ? extra(cur.blocks) : cur.blocks;
      return { ...cur, blocks: isNew ? [...bs, make()] : bs.map((x) => (x.uid === targetUid ? make(x) : x)) };
    });
    setSub(null);
    focusLater(`[data-cz-focus="edit-${CSS.escape(targetUid)}"]`);
  };

  const submitBanner = (editUid: string | undefined, v: { ratio: LojaBannerRatio; images: string[] }) => {
    const target = editUid ?? newUid();
    upsertBlock(target, !editUid, (prev) => ({ uid: target, id: prev?.id, type: 'banner', ratio: v.ratio, images: v.images }));
    setAnnounce(editUid ? 'Banner atualizado.' : 'Banner adicionado ao fim da lista.');
  };
  const submitRichText = (editUid: string | undefined, html: string) => {
    const target = editUid ?? newUid();
    upsertBlock(target, !editUid, (prev) => ({ uid: target, id: prev?.id, type: 'richtext', html }));
    setAnnounce(editUid ? 'Rich Text atualizado.' : 'Rich Text adicionado ao fim da lista.');
  };
  const submitCarousel = (editUid: string | undefined, d: CarouselDraftResult) => {
    const target = editUid ?? newUid();
    upsertBlock(
      target,
      !editUid,
      (prev) => ({
        uid: target,
        id: prev?.id,
        type: 'carousel',
        carouselId: d.carouselId,
        showTitle: d.showTitle,
        showDescription: d.showDescription,
        draft: { title: d.title, description: d.description, rewardIds: d.rewardIds },
      }),
      // Uma recompensa fica em um carrossel só: sai dos outros rascunhos.
      (bs) => bs.map((x) => {
        if (x.uid === target || x.type !== 'carousel' || !x.draft) return x;
        const keep = x.draft.rewardIds.filter((id) => !d.rewardIds.includes(id));
        return keep.length === x.draft.rewardIds.length ? x : { ...x, draft: { ...x.draft, rewardIds: keep } };
      }),
    );
    setAnnounce(editUid ? 'Carrossel atualizado.' : 'Carrossel adicionado ao fim da lista.');
  };

  const pickAdd = (kind: 'banner' | 'carousel' | 'richtext') => {
    setAddOpen(false);
    // O "+" vira o abridor do modal (o item do menu some ao fechar o menu), então o foco volta para ele.
    addBtnRef.current?.focus();
    setSub({ kind });
  };
  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll('[role="menuitem"]') as ArrayLike<HTMLButtonElement>);
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const edge = e.key === 'Home' ? 0 : items.length - 1;
      items[edge]?.focus();
    } else if (e.key === 'Tab') {
      setAddOpen(false);
    }
  };

  // ── Cores ──
  const colorProblem = (v: string) => {
    const t = v.trim();
    if (!t) return '';
    if (api.isValidColor && !api.isValidColor(t)) return 'Cor inválida. Use #ff6600, rgb(), hsl(), oklch() ou um nome de cor.';
    // Palavras-chave que não são uma cor própria (herdam ou zeram); na loja do aluno viram a cor padrão
    if (/^(inherit|initial|unset|revert|currentcolor)$/i.test(t)) return 'Escolha uma cor (ex.: #ff6600). Para usar a cor padrão, deixe o campo vazio.';
    if (!cssSupportsColor(t)) return 'Cor não reconhecida pelo navegador.';
    return '';
  };
  const setColor = (k: keyof LojaStoreTheme, v: string) => {
    update((d) => ({ ...d, theme: { ...d.theme, [k]: v } }));
    if (colorErr[k]) setColorErr((e) => ({ ...e, [k]: colorProblem(v) }));
  };

  // ── Capa ──
  const pickCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setCoverBusy(true);
    setCoverErr('');
    try {
      const img = await prepareImage(f, 1280, STORE_IMAGE_BYTES);
      update((d) => ({ ...d, coverImage: img }));
    } catch (err) {
      setCoverErr(err instanceof Error ? err.message : 'Falha ao carregar a imagem.');
    } finally {
      setCoverBusy(false);
    }
  };

  // ── Salvar / restaurar ──
  const save = (e?: React.FormEvent) => {
    e?.preventDefault();
    setFormError('');
    const errs: Partial<Record<keyof LojaStoreTheme, string>> = {};
    THEME_FIELDS.forEach(({ key }) => { const p = colorProblem(draft.theme[key] ?? ''); if (p) errs[key] = p; });
    setColorErr(errs);
    const firstBad = THEME_FIELDS.find(({ key }) => errs[key]);
    if (firstBad) {
      const msg = 'Revise as cores destacadas antes de salvar.';
      setFormError(msg);
      toast.push(msg, 'error');
      document.getElementById(`${uid}-c-${firstBad.key}`)?.focus();
      return;
    }
    const res = api.saveStoreConfig!(toInput(draft));
    if (!res.success) {
      setFormError(res.message);
      toast.push(res.message, 'error');
      return;
    }
    toast.push(res.message || 'Loja personalizada com sucesso!');
    onClose();
  };

  const restore = () => {
    const res = api.resetStoreConfig?.() ?? { success: false, message: 'Recurso indisponível no módulo da loja.' };
    setSub(null);
    if (!res.success) {
      setFormError(res.message);
      toast.push(res.message, 'error');
      return;
    }
    toast.push(res.message || 'Loja restaurada para o padrão.');
    onClose();
  };

  /** Abas: setas esquerda/direita, Home/End (ativação automática), como na edição de recompensa. */
  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.indexOf(tab);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next]);
    document.getElementById(`adm-lj-cz-tab-${TABS[next]}`)?.focus();
  };

  const usedChars = sig.length;
  const overLimit = usedChars > limits.maxConfigChars;
  const pct = Math.min(100, (usedChars / limits.maxConfigChars) * 100);
  const sample = rewards.find((r) => isSafeImageSrc(r.image)) ?? rewards[0];
  const editing = sub && 'uid' in sub && sub.uid ? blocks.find((b) => b.uid === sub.uid) : undefined;
  const [heroRw, heroRh] = ratioParts(draft.bannerRatio || '16x9');
  const heroImgs = draft.bannerImages?.length ? draft.bannerImages : (draft.coverImage ? [draft.coverImage] : ['/images/banner-plataforma-lector.jpg']);
  const activeHeroImg = heroImgs[0] || '/images/banner-plataforma-lector.jpg';
  const hasCustomHero = heroImgs[0] !== '/images/banner-plataforma-lector.jpg' || heroImgs.length > 1 || (draft.bannerRatio && draft.bannerRatio !== '16x9');

  return (
    <div className="adm-lj-editor adm-lj-cz" ref={panelRef}>
      <div className="adm-lj-tabs" role="tablist" aria-label="Seções da personalização">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`adm-lj-cz-tab-${t}`}
            className="adm-lj-tab"
            aria-selected={tab === t}
            aria-controls={`adm-lj-cz-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={onTabKey}
          >
            {t === 'geral' ? 'Geral' : 'Permissões'}
          </button>
        ))}
      </div>

      <div className="adm-lj-ed-panel adm-lj-cz-panel" role="tabpanel" id="adm-lj-cz-panel-geral" aria-labelledby="adm-lj-cz-tab-geral" hidden={tab !== 'geral'}>
        <form onSubmit={save} noValidate className="adm-lj-ed-form">
          {/* ════════ BANNER DA LOJA (PADRÃO VITRINE) ════════ */}
          <div className="adm-lj-cz-banner-card">
            <div className="adm-lj-cz-banner-head">
              <div>
                <span className="adm-lj-ed-label" style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#0f294e' }}>
                  Banner da Loja (Padrão Vitrine)
                </span>
                <span className="adm-hint" style={{ marginTop: '2px', display: 'block' }}>
                  Carrossel visual do topo da loja, com proporções e rotação automática iguais às vitrines da plataforma.
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="adm-lj-ed-btn is-orange"
                  onClick={() => setSub({ kind: 'banner', isHero: true })}
                >
                  <Icon d={EDIT} /> Alterar Banner
                </button>
                <input ref={coverRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="adm-sr-only" tabIndex={-1} aria-hidden="true" onChange={pickCover} />
                <button
                  type="button"
                  className="adm-btn is-outline is-sm"
                  onClick={() => coverRef.current?.click()}
                  disabled={coverBusy}
                >
                  <Icon d={IMAGE} /> {coverBusy ? 'Carregando…' : 'Enviar Imagem'}
                </button>
              </div>
            </div>

            <div
              className="adm-lj-cz-banner-preview-box"
              style={{ aspectRatio: `${heroRw} / ${heroRh}` }}
              onClick={() => setSub({ kind: 'banner', isHero: true })}
              title="Clique para alterar proporção e adicionar múltiplos slides"
            >
              <img src={activeHeroImg} alt="Banner da loja" />
              <div className="adm-lj-cz-banner-badges">
                <span className="adm-lj-cz-banner-chip">Proporção {ratioLabel(draft.bannerRatio || '16x9')}</span>
                <span className="adm-lj-cz-banner-chip">{heroImgs.length} {heroImgs.length === 1 ? 'slide' : 'slides'}</span>
              </div>
            </div>

            <div className="adm-lj-cz-banner-foot">
              <div className="adm-lj-cz-banner-presets">
                <span className="adm-hint" style={{ fontWeight: 600 }}>Modelos da plataforma:</span>
                {[
                  { label: 'Plataforma Lector', src: '/images/banner-plataforma-lector.jpg' },
                  { label: 'Treinamento NR-1', src: '/images/banner-nr1.webp' },
                  { label: 'Autoria & Cursos', src: '/images/banner-autoria.webp' },
                ].map((p) => (
                  <button
                    key={p.src}
                    type="button"
                    className={`adm-btn is-outline is-xs${activeHeroImg === p.src ? ' is-active' : ''}`}
                    onClick={() => {
                      update((d) => ({ ...d, coverImage: p.src, bannerImages: [p.src] }));
                      setAnnounce(`Banner alterado para ${p.label}.`);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {hasCustomHero && (
                <button
                  type="button"
                  className="adm-lj-cz-linkbtn is-danger"
                  style={{ fontSize: '12px' }}
                  onClick={() => {
                    update((d) => ({
                      ...d,
                      coverImage: '/images/banner-plataforma-lector.jpg',
                      bannerImages: ['/images/banner-plataforma-lector.jpg'],
                      bannerRatio: '16x9',
                    }));
                    setCoverErr('');
                  }}
                >
                  Restaurar Banner Padrão
                </button>
              )}
            </div>
            {coverErr && <span className="adm-error" role="alert">{coverErr}</span>}
          </div>

          <div className="adm-lj-cz-top">
            {/* Campos */}
            <div className="adm-lj-cz-fields is-fullwidth">
              <div className="adm-lj-cz-field is-name">
                <label className="adm-lj-ed-label" htmlFor={`${uid}-name`}>Loja</label>
                <div className="adm-lj-ed-pill">
                  <input
                    id={`${uid}-name`}
                    value={draft.name}
                    maxLength={limits.maxNameChars}
                    placeholder="Nome (padrão: Loja de Recompensas)"
                    onChange={(e) => { const v = e.target.value; update((d) => ({ ...d, name: v })); }}
                  />
                  <BrFlag />
                </div>
              </div>

              <div className="adm-lj-cz-field is-lang">
                <label className="adm-lj-ed-label" htmlFor={`${uid}-lang`}>Idiomas</label>
                <div className="adm-lj-ed-pill adm-lj-ed-select">
                  <select
                    id={`${uid}-lang`}
                    value={draft.languages[0] ?? 'pt-BR'}
                    onChange={(e) => { const v = e.target.value; if (limits.languages.includes(v)) update((d) => ({ ...d, languages: [v] })); }}
                  >
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="en" disabled>English (em breve)</option>
                    <option value="es" disabled>Español (em breve)</option>
                  </select>
                  <span className="adm-lj-ed-select-arrow" aria-hidden="true"><Icon d={CHEVRON} /></span>
                </div>
              </div>

              {THEME_FIELDS.map((f) => (
                <ColorField
                  key={f.key}
                  id={`${uid}-c-${f.key}`}
                  label={f.label}
                  value={draft.theme[f.key] ?? ''}
                  placeholder={f.placeholder}
                  fallback={f.fallback}
                  error={colorErr[f.key]}
                  onChange={(v) => setColor(f.key, v)}
                  onBlur={() => setColorErr((e) => ({ ...e, [f.key]: colorProblem(draft.theme[f.key] ?? '') }))}
                  onReset={() => { setColor(f.key, ''); setColorErr((e) => ({ ...e, [f.key]: '' })); }}
                />
              ))}

              <div className="adm-lj-cz-field is-action">
                <span className="adm-lj-ed-label" aria-hidden="true">&nbsp;</span>
                <button type="button" className="adm-lj-ed-btn is-orange" aria-haspopup="dialog" onClick={() => setSub({ kind: 'card' })}>
                  Editar cartão padrão
                </button>
              </div>
            </div>
          </div>

          {/* Itens da página inicial */}
          <section className="adm-lj-cz-blocks" aria-labelledby={`${uid}-blocks`}>
            <div className="adm-lj-cz-blocks-head">
              <div className="adm-lj-add" ref={addRef}>
                <button
                  ref={addBtnRef}
                  type="button"
                  data-cz-focus="add"
                  className="adm-lj-add-btn adm-lj-cz-add"
                  aria-label="Adicionar item à página inicial"
                  title={full ? `Limite de ${limits.maxBlocks} itens atingido` : 'Adicionar'}
                  aria-haspopup="menu"
                  aria-expanded={addOpen}
                  aria-controls={`${uid}-add-menu`}
                  disabled={full}
                  onClick={() => setAddOpen((o) => !o)}
                >
                  <Icon d={PLUS} />
                </button>
                {addOpen && (
                  <div className="adm-lj-add-menu adm-lj-cz-add-menu" id={`${uid}-add-menu`} role="menu" aria-label="Adicionar" onKeyDown={onMenuKey}>
                    <button type="button" role="menuitem" onClick={() => pickAdd('banner')}>Adicionar banner</button>
                    <button type="button" role="menuitem" onClick={() => pickAdd('carousel')}>Adicionar carrossel</button>
                    <button type="button" role="menuitem" onClick={() => pickAdd('richtext')}>Adicionar Rich Text</button>
                  </div>
                )}
              </div>
              <h2 className="adm-lj-ed-label adm-lj-cz-blocks-title" id={`${uid}-blocks`}>Página inicial</h2>
              <span className="adm-lj-cz-blocks-count">{blocks.length} de {limits.maxBlocks} itens{full ? ' (limite atingido)' : ''}</span>
            </div>

              <PreviewStage theme={draft.theme} name={draft.name} coverImage={activeHeroImg} colorOk={colorOk}>
                {blocks.length === 0 ? (
                  <div className="adm-lj-cz-empty adm-lj-cz-pv-empty">
                    <strong>Nenhum item cadastrado</strong>
                    <span>Use o botão + para adicionar banner, carrossel ou Rich Text.</span>
                  </div>
                ) : (
                  <ol className="adm-lj-cz-pv-list" aria-label="Itens da página inicial, como aparecem na loja do aluno">
                    {blocks.map((b, i) => {
                      const name = typeName(b);
                      const { summary, warn } = blockInfo(b);
                      const label = `${name} ${i + 1}`;
                      const car = b.type === 'carousel' ? carousels.find((c) => c.id === b.carouselId) : undefined;
                      return (
                        <li key={b.uid} className={`adm-lj-cz-pv-item is-${b.type}`}>
                          <div className="adm-lj-cz-pv-bar">
                            <span className="adm-lj-cz-pv-bar-info">
                              <span className="adm-lj-cz-pv-bar-icon" aria-hidden="true">
                                <Icon d={b.type === 'banner' ? IMAGE : b.type === 'carousel' ? GALLERY : TEXT_T} />
                              </span>
                              <span className="adm-lj-cz-item-type">
                                {name}
                                {!b.id && <span className="adm-lj-cz-chip">Novo</span>}
                                {b.type === 'carousel' && b.draft && b.id && <span className="adm-lj-cz-chip">Alterado</span>}
                              </span>
                              <span className="adm-lj-cz-pv-bar-sum">{summary}</span>
                            </span>
                            {blockActions(b, i, label)}
                          </div>
                          {warn && <span className="adm-error adm-lj-cz-pv-warn">{warn}</span>}
                          {/* Clique na prévia = lápis (pelo teclado, use o "Editar" da barra). Links da prévia não navegam. */}
                          <div
                            className="adm-lj-cz-pv-body"
                            aria-hidden="true"
                            title={`Clique para editar ${label}`}
                            onClick={(e) => { e.preventDefault(); setSub({ kind: b.type, uid: b.uid }); }}
                          >
                            {b.type === 'carousel' ? (
                              <PreviewCarousel
                                title={carouselTitle(b)}
                                description={b.draft ? b.draft.description : car?.description ?? ''}
                                showTitle={b.showTitle}
                                showDescription={b.showDescription}
                                items={members.get(b.uid) ?? NO_REWARDS}
                                card={draft.defaultCard}
                                missing={!b.draft && !car}
                              />
                            ) : b.type === 'banner' ? (
                              <PreviewBanner ratio={b.ratio} images={b.images} />
                            ) : (
                              <PreviewRichText html={b.html} sanitize={sanitize} />
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </PreviewStage>

            <div className={`adm-lj-cz-meter${overLimit ? ' is-over' : pct > 80 ? ' is-warn' : ''}`}>
              <span id={`${uid}-meter`}>Espaço usado pela personalização: {fmt(kb(usedChars))} KB de {fmt(kb(limits.maxConfigChars))} KB</span>
              <div
                className="adm-lj-cz-meter-bar"
                role="meter"
                aria-labelledby={`${uid}-meter`}
                aria-valuemin={0}
                aria-valuemax={kb(limits.maxConfigChars)}
                aria-valuenow={Math.min(kb(usedChars), kb(limits.maxConfigChars))}
              >
                <span style={{ width: `${pct}%` }} />
              </div>
              {overLimit && <span className="adm-error">Acima do limite: remova imagens ou use arquivos menores para conseguir salvar.</span>}
            </div>
            <p className="adm-sr-only" role="status" aria-live="polite">{announce}</p>
          </section>

          {formError && <div className="adm-alert" role="alert">{formError}</div>}

          <div className="adm-lj-ed-foot">
            {data.customized && (
              <button type="button" className="adm-lj-ed-btn is-light adm-lj-cz-restore" aria-haspopup="dialog" onClick={() => setSub({ kind: 'confirm-restore' })}>
                Restaurar loja padrão
              </button>
            )}
            <div className="adm-lj-ed-foot-r">
              <button type="submit" className="adm-lj-ed-btn is-orange">Salvar</button>
              <button type="button" className="adm-lj-ed-btn is-light" onClick={onCancel}>Cancelar</button>
            </div>
          </div>
        </form>
      </div>

      <div className="adm-lj-ed-panel" role="tabpanel" id="adm-lj-cz-panel-permissoes" aria-labelledby="adm-lj-cz-tab-permissoes" hidden={tab !== 'permissoes'}>
        <EmptyState title="Permissões" text="Em breve: defina quais perfis podem ver a loja." />
      </div>

      {sub?.kind === 'banner' && (
        <BannerModal
          initial={
            sub.isHero
              ? {
                  ratio: draft.bannerRatio || '16x9',
                  images: draft.bannerImages?.length ? draft.bannerImages : (draft.coverImage ? [draft.coverImage] : ['/images/banner-plataforma-lector.jpg']),
                }
              : editing?.type === 'banner'
              ? { ratio: editing.ratio, images: editing.images }
              : undefined
          }
          limits={limits}
          onSubmit={(v) => {
            if (sub.isHero) {
              update((d) => ({
                ...d,
                bannerRatio: v.ratio,
                bannerImages: v.images,
                coverImage: v.images[0] || '',
              }));
              setSub(null);
              setAnnounce('Banner da loja atualizado.');
            } else {
              submitBanner(sub.uid, v);
            }
          }}
          onClose={() => setSub(null)}
        />
      )}
      {sub?.kind === 'richtext' && (
        <RichTextModal
          initial={editing?.type === 'richtext' ? editing.html : ''}
          maxChars={limits.maxRichTextChars}
          sanitize={sanitize}
          onSubmit={(html) => submitRichText(sub.uid, html)}
          onClose={() => setSub(null)}
        />
      )}
      {sub?.kind === 'carousel' && (
        <LojaCarouselModal
          variant="draft"
          rewards={rewards}
          carousels={carousels}
          initial={editing?.type === 'carousel' ? {
            carouselId: editing.carouselId,
            title: carouselTitle(editing),
            description: editing.draft?.description ?? carousels.find((c) => c.id === editing.carouselId)?.description ?? '',
            rewardIds: editing.draft ? editing.draft.rewardIds : editing.carouselId ? membersOf(editing.carouselId, editing.uid) : [],
            showTitle: editing.showTitle,
            showDescription: editing.showDescription,
          } : undefined}
          reusable={reusable}
          membersOf={(id) => membersOf(id, sub.uid)}
          ownerLabel={ownerLabelFor(sub.uid)}
          onSubmit={(d) => submitCarousel(sub.uid, d)}
          onClose={() => setSub(null)}
        />
      )}
      {sub?.kind === 'card' && (
        <DefaultCardModal
          initial={draft.defaultCard}
          theme={draft.theme}
          sample={sample}
          onSubmit={(v) => { update((d) => ({ ...d, defaultCard: v })); setSub(null); }}
          onClose={() => setSub(null)}
        />
      )}
      {sub?.kind === 'confirm-restore' && (
        <ConfirmDialog
          title="Restaurar loja padrão"
          message="A loja do aluno volta ao visual original: sem capa, nome, cores, banners e Rich Text, e com os carrosséis na ordem atual. Carrosséis e recompensas não são apagados. Esta ação não pode ser desfeita."
          confirmLabel="Restaurar"
          danger
          onCancel={() => setSub(null)}
          onConfirm={restore}
        />
      )}
    </div>
  );
};

export default LojaPersonalizar;
