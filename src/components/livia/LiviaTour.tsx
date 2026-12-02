import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { Compass, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

/* ─── Tour step definitions ─────────────────────────────────── */

export interface TourStep {
  /** data-tour-id of the target element */
  target: string;
  /** Title shown in the tooltip */
  title: string;
  /** Body text */
  description: string;
  /** Optional: scroll the page so the element is visible */
  scrollTo?: boolean;
  /** Optional: direct URL to open */
  actionUrl?: string;
  actionLabel?: string;
  /** If true, dispatches livia-tour-open-user-menu so the Topbar opens the profile dropdown */
  openUserMenu?: boolean;
  /** If true, dispatches livia-tour-close-user-menu so the Topbar closes the profile dropdown */
  closeUserMenu?: boolean;
  /** If true, dispatches livia-tour-open-explorar-menu so the Topbar opens the Explorar dropdown */
  openExplorarMenu?: boolean;
  /** If true, dispatches livia-tour-close-explorar-menu so the Topbar closes the Explorar dropdown */
  closeExplorarMenu?: boolean;
  /** If true, the spotlight ring around the target element is hidden */
  noSpotlight?: boolean;
  /** If set, clicking Próximo navigates to this URL instead of advancing to the next step */
  navigateTo?: string;
  /** If true, renders as a centered welcome-style modal instead of pointing at the target */
  center?: boolean;
}

const TOUR_STEPS: TourStep[] = [
  // ── VITRINE ─────────────────────────────────────────────────
  {
    target: 'tour-hero',
    title: 'Bem-vindo à Vitrine',
    description:
      'Esta é a interface do usuário (aluno). O ambiente digital de aprendizagem da sua empresa, onde seus colaboradores encontram treinamentos, trilhas, conteúdos e experiências de desenvolvimento em um único espaço moderno, intuitivo e totalmente personalizado.',
    scrollTo: true,
    noSpotlight: true,
    center: true,
  },
  {
    target: 'tour-hero',
    title: 'Uma experiência personalizada',
    description:
      'A Vitrine pode ser totalmente personalizada e customizada de acordo com a identidade visual da sua empresa. Cores, imagens, organização e elementos da interface podem ser adaptados para criar uma experiência alinhada à sua marca.',
    scrollTo: true,
    noSpotlight: true,
    center: true,
  },
  {
    target: 'tour-topbar-explorar',
    title: 'Explore e encontre mais possibilidades',
    description:
      'A empresa pode criar e gerenciar diferentes vitrines, cada uma com conteúdos, categorias e experiências específicas para diferentes públicos. As permissões e regras de acesso permitem definir quem pode visualizar cada vitrine e seus conteúdos, garantindo uma experiência personalizada e adequada para cada perfil de usuário.',
    scrollTo: false,
    noSpotlight: true,
    openExplorarMenu: true,
    center: true,
  },
  {
    target: 'tour-hero',
    title: 'Banner personalizável',
    description:
      'Este é o banner principal da Vitrine: um carrossel totalmente customizável pela sua empresa, com múltiplas imagens ou campanhas, navegação automática e por setas — ideal para destacar comunicados, lançamentos de treinamentos e informações importantes para os colaboradores.',
    scrollTo: true,
    closeExplorarMenu: true,
  },
  {
    target: 'tour-search',
    title: 'Encontre o que você precisa',
    description:
      'Localize rapidamente treinamentos, trilhas, documentos, vídeos e outros conteúdos disponíveis na Vitrine. Utilize a busca para encontrar exatamente o que procura e acessar os conteúdos de forma simples e organizada.',
    scrollTo: true,
  },
  {
    target: 'tour-content-section',
    title: 'Carrossel de conteúdos',
    description:
      'Tenha acesso a treinamentos, trilhas e diferentes formatos de conteúdo organizados pela sua empresa. Navegue pelos carrosséis, conheça as opções disponíveis e encontre as experiências de aprendizagem mais relevantes para o seu desenvolvimento.',
    scrollTo: true,
    closeUserMenu: true,
  },

  // ── REDE SOCIAL ─────────────────────────────────────────────
  {
    target: 'tour-topbar-social',
    title: '🔗 Rede Social Corporativa',
    description:
      'Conecte pessoas. Centralize a comunicação. Fortaleça a cultura. No próximo passo, vamos explorar a Rede Social por dentro — clique em Próximo para continuar o tour lá.',
    scrollTo: false,
    closeUserMenu: true,
    navigateTo: '/social.html?livia-tour=1',
  },
];


const STORAGE_KEY = 'livia-tour-done';

/* ─── Placement engine ──────────────────────────────────────────
   Picks the side (top/bottom/left/right) with the most room around
   the target, positions the tooltip against it using its REAL
   measured size (never a guessed height), and returns the exact
   point where the connector arrow should sit on the tooltip's edge. */

type Side = 'top' | 'bottom' | 'left' | 'right';

const VIEWPORT_MARGIN = 16;
const TARGET_GAP = 18;
const ARROW_SIZE = 14;
const ARROW_INSET = 22; // keep the arrow clear of the card's rounded corners

interface Placement {
  top: number;
  left: number;
  side: Side;
  arrowTop: number;
  arrowLeft: number;
}

function computePlacement(rect: DOMRect, size: { w: number; h: number }, vw: number, vh: number): Placement {
  const spaceTop = rect.top - VIEWPORT_MARGIN;
  const spaceBottom = vh - rect.bottom - VIEWPORT_MARGIN;
  const spaceLeft = rect.left - VIEWPORT_MARGIN;
  const spaceRight = vw - rect.right - VIEWPORT_MARGIN;

  const candidates: { side: Side; space: number; need: number }[] = [
    { side: 'bottom', space: spaceBottom, need: size.h },
    { side: 'right', space: spaceRight, need: size.w },
    { side: 'top', space: spaceTop, need: size.h },
    { side: 'left', space: spaceLeft, need: size.w },
  ];

  let side: Side = candidates[0].side;
  let fallback = candidates[0];
  for (const c of candidates) {
    if (c.space >= c.need + TARGET_GAP) {
      side = c.side;
      fallback = c;
      break;
    }
    if (c.space > fallback.space) fallback = c;
  }
  if (!candidates.some((c) => c.space >= c.need + TARGET_GAP)) side = fallback.side;

  let top: number;
  let left: number;

  if (side === 'bottom' || side === 'top') {
    left = rect.left + rect.width / 2 - size.w / 2;
    left = Math.max(VIEWPORT_MARGIN, Math.min(vw - size.w - VIEWPORT_MARGIN, left));
    top = side === 'bottom' ? rect.bottom + TARGET_GAP : rect.top - size.h - TARGET_GAP;
    top = Math.max(VIEWPORT_MARGIN, Math.min(vh - size.h - VIEWPORT_MARGIN, top));
  } else {
    top = rect.top + rect.height / 2 - size.h / 2;
    top = Math.max(VIEWPORT_MARGIN, Math.min(vh - size.h - VIEWPORT_MARGIN, top));
    left = side === 'right' ? rect.right + TARGET_GAP : rect.left - size.w - TARGET_GAP;
    left = Math.max(VIEWPORT_MARGIN, Math.min(vw - size.w - VIEWPORT_MARGIN, left));
  }

  let arrowTop: number;
  let arrowLeft: number;

  if (side === 'bottom' || side === 'top') {
    const targetCenterX = rect.left + rect.width / 2;
    const offset = Math.max(ARROW_INSET, Math.min(size.w - ARROW_INSET, targetCenterX - left));
    arrowLeft = left + offset - ARROW_SIZE / 2;
    arrowTop = side === 'bottom' ? top - ARROW_SIZE / 2 : top + size.h - ARROW_SIZE / 2;
  } else {
    const targetCenterY = rect.top + rect.height / 2;
    const offset = Math.max(ARROW_INSET, Math.min(size.h - ARROW_INSET, targetCenterY - top));
    arrowTop = top + offset - ARROW_SIZE / 2;
    arrowLeft = side === 'right' ? left - ARROW_SIZE / 2 : left + size.w - ARROW_SIZE / 2;
  }

  return { top, left, side, arrowTop, arrowLeft };
}

/* ─── Component ─────────────────────────────────────────────── */

interface LiviaTourProps {
  /** Controlled: externally request start */
  active?: boolean;
  /** Callback when tour finishes or is skipped */
  onFinish?: () => void;
  /** If true, auto-start on first visit */
  autoStart?: boolean;
}

export const LiviaTour: React.FC<LiviaTourProps> = ({
  active = false,
  onFinish,
  autoStart = false,
}) => {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [spotlightRadius, setSpotlightRadius] = useState(14);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const navigatingRef = useRef(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const rafRef = useRef<number | null>(null);
  /** Timestamp (ms) since the current step's target stopped being found in
   * the DOM. Lets us give up and hide the spotlight instead of leaving it
   * stuck at the previous step's stale position forever. */
  const notFoundSinceRef = useRef<number | null>(null);
  /** Best-guess tooltip height for the *next* scroll, seeded from the last
   * card we actually measured (descriptions are similar lengths across
   * steps, so this is a good estimate before the new card has rendered). */
  const lastTooltipHeightRef = useRef(300);

  /* ── Check auto-start on mount ── */
  useEffect(() => {
    if (!autoStart) return;
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setRunning(true);
      }
    } catch (_) {}
  }, [autoStart]);

  /* ── External trigger ── */
  useEffect(() => {
    if (active) {
      setStep(0);
      setRunning(true);
    }
  }, [active]);

  /* ── Finish / Skip ── */
  const finish = useCallback(() => {
    setRunning(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch (_) {}
    window.dispatchEvent(new CustomEvent('livia-tour-close-user-menu'));
    window.dispatchEvent(new CustomEvent('livia-tour-close-explorar-menu'));
    onFinish?.();
  }, [onFinish]);

  /* ── Navigation ── */
  const goNext = useCallback(() => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    setTimeout(() => { navigatingRef.current = false; }, 400);

    const current = TOUR_STEPS[step];
    if (current?.navigateTo) {
      // Save progress so the destination page knows the tour is ongoing
      try { localStorage.setItem(STORAGE_KEY, 'navigating'); } catch (_) {}
      window.location.href = current.navigateTo;
      return;
    }
    if (step < TOUR_STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      finish();
    }
  }, [step, finish]);

  const goPrev = useCallback(() => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    setTimeout(() => { navigatingRef.current = false; }, 400);
    if (step > 0) setStep((s) => s - 1);
  }, [step]);

  /* ── Open/close user menu when a step requires it ── */
  useEffect(() => {
    if (!running) return;
    const current = TOUR_STEPS[step];
    if (!current) return;
    if (current.openUserMenu) {
      window.dispatchEvent(new CustomEvent('livia-tour-open-user-menu'));
    } else if (current.closeUserMenu) {
      window.dispatchEvent(new CustomEvent('livia-tour-close-user-menu'));
    }
    if (current.openExplorarMenu) {
      window.dispatchEvent(new CustomEvent('livia-tour-open-explorar-menu'));
    } else if (current.closeExplorarMenu) {
      window.dispatchEvent(new CustomEvent('livia-tour-close-explorar-menu'));
    }
  }, [running, step]);

  /* ── Follow element via requestAnimationFrame ── */
  useEffect(() => {
    if (!running) {
      setRect(null);
      return;
    }

    const current = TOUR_STEPS[step];
    if (!current) return;

    // Give the menu a moment to open before measuring the target
    const delay = current.openUserMenu ? 400 : 0;
    let rafId: number;
    let targetEl = document.querySelector(`[data-tour-id="${current.target}"]`);

    notFoundSinceRef.current = null;

    const start = () => {
      targetEl = document.querySelector(`[data-tour-id="${current.target}"]`);
      if (current.scrollTo && targetEl && !current.center) {
        // Reserve room for the tooltip card itself, not just the target —
        // a plain scrollIntoView({block:'center'}) only accounts for the
        // highlighted element, so a target near a viewport edge can leave
        // the card cramped against (or clipped by) the bottom/top.
        const r = targetEl.getBoundingClientRect();
        const vh = window.innerHeight;
        const estimatedTooltipHeight = lastTooltipHeightRef.current;
        const spaceBelow = vh - r.bottom;
        const spaceAbove = r.top;
        const goesBelow = spaceBelow >= spaceAbove;
        const needed = estimatedTooltipHeight + TARGET_GAP + VIEWPORT_MARGIN;
        let delta = 0;
        if (goesBelow && spaceBelow < needed) {
          delta = needed - spaceBelow;
          // Never scroll so far that the target's OWN top edge goes
          // off-screen — a target taller than the viewport can't fit
          // alongside the tooltip no matter what; keeping its top visible
          // matters more than its tail.
          delta = Math.min(delta, Math.max(0, r.top - VIEWPORT_MARGIN));
        } else if (!goesBelow && spaceAbove < needed) {
          delta = -(needed - spaceAbove);
          // Symmetric guard: don't push the target's bottom off-screen either.
          delta = Math.max(delta, -Math.max(0, vh - VIEWPORT_MARGIN - r.bottom));
        }
        if (delta !== 0) {
          window.scrollBy({ top: delta, behavior: 'smooth' });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      const updatePosition = () => {
        targetEl = document.querySelector(`[data-tour-id="${current.target}"]`);
        if (targetEl) {
          notFoundSinceRef.current = null;
          setRect(targetEl.getBoundingClientRect());
          const cr = parseFloat(getComputedStyle(targetEl).borderRadius);
          setSpotlightRadius(!Number.isNaN(cr) && cr > 40 ? 999 : 14);
        } else {
          // Target missing (mid menu-animation, page transition, tab was
          // backgrounded, ...). Give it a moment to show up — but if it
          // never does, stop chasing it and hide the spotlight instead of
          // leaving it frozen at the previous step's position forever.
          if (notFoundSinceRef.current === null) {
            notFoundSinceRef.current = performance.now();
          } else if (performance.now() - notFoundSinceRef.current > 900) {
            setRect(null);
          }
        }
        rafId = requestAnimationFrame(updatePosition);
      };

      rafId = requestAnimationFrame(updatePosition);
      rafRef.current = rafId;
    };

    const timer = setTimeout(start, delay);

    return () => {
      clearTimeout(timer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, step]);

  /* ── Measure the tooltip's real size whenever its content changes,
     so placement is computed from actual height — never a guess ── */
  useLayoutEffect(() => {
    setSize(null);
  }, [step]);

  useLayoutEffect(() => {
    if (size || !tooltipRef.current) return;
    const r = tooltipRef.current.getBoundingClientRect();
    if (r.width && r.height) {
      setSize({ w: r.width, h: r.height });
      lastTooltipHeightRef.current = r.height;
    }
  });

  useEffect(() => {
    if (!running) return;
    const onResize = () => setSize(null);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [running]);

  /* ── Keyboard navigation ── */
  useEffect(() => {
    if (!running) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      else if (e.key === 'ArrowRight' || e.key === 'Enter') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [running, goNext, goPrev, finish]);

  if (!running) return null;

  const current = TOUR_STEPS[step];
  if (!current) return null;

  const isCenter = !!current.center;
  const tooltipWidth = isCenter ? 520 : 360;

  /* ── Compute tooltip + arrow position ── */
  let tooltipStyle: React.CSSProperties;
  let arrowStyle: React.CSSProperties | null = null;
  let arrowSide: Side | null = null;

  if (isCenter) {
    tooltipStyle = {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: tooltipWidth,
      maxWidth: 'calc(100vw - 32px)',
    };
  } else if (rect && size) {
    const placement = computePlacement(rect, size, window.innerWidth, window.innerHeight);
    tooltipStyle = {
      top: placement.top,
      left: placement.left,
      width: tooltipWidth,
      maxWidth: 'calc(100vw - 32px)',
    };
    arrowStyle = { top: placement.arrowTop, left: placement.arrowLeft };
    arrowSide = placement.side;
  } else if (size) {
    // We know the tooltip's real size but have no usable target position
    // (target not found within the grace window). Fall back to a centered
    // placement so the card stays readable instead of parking off-screen.
    tooltipStyle = {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: tooltipWidth,
      maxWidth: 'calc(100vw - 32px)',
    };
  } else {
    // First paint of this step — still measuring real size off-screen.
    tooltipStyle = { top: -9999, left: -9999, width: tooltipWidth, maxWidth: 'calc(100vw - 32px)' };
  }

  const fastTransition = { duration: 0.01 };
  const spotlightTransition = reduceMotion
    ? fastTransition
    : { duration: 0.32, ease: [0.4, 0, 0.2, 1] as const };
  const tooltipTransition = reduceMotion
    ? fastTransition
    : { duration: 0.26, ease: [0.32, 0.9, 0.44, 1] as const };

  return (
    <>
      {/* Click barrier — omitido nos passos que abrem o menu Explorar */}
      <AnimatePresence>
        {!current.openExplorarMenu && (
          <motion.div
            key="barrier"
            className="livia-tour-barrier"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fastTransition}
          />
        )}
      </AnimatePresence>

      {/* Spotlight — glides smoothly between consecutive targets and fades
          in/out when appearing, disappearing, or lost (see notFoundSinceRef) */}
      <AnimatePresence>
        {rect && !current.noSpotlight && (
          <motion.div
            key="spotlight"
            className="livia-tour-spotlight"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              top: rect.top - 10,
              left: rect.left - 10,
              width: rect.width + 20,
              height: rect.height + 20,
              borderRadius: spotlightRadius,
            }}
            exit={{ opacity: 0 }}
            transition={spotlightTransition}
          />
        )}
      </AnimatePresence>

      {/* Connector arrow — points from the tooltip straight at the highlighted element */}
      <AnimatePresence>
        {arrowStyle && (
          <motion.div
            key="arrow"
            className={`livia-tour-arrow livia-tour-arrow-${arrowSide}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, top: arrowStyle.top, left: arrowStyle.left }}
            exit={{ opacity: 0 }}
            transition={spotlightTransition}
          />
        )}
      </AnimatePresence>

      {/* Tooltip — cross-fades between steps instead of hard-cutting, and
          only plays its entrance once it has a real, correct position. */}
      <AnimatePresence mode="sync">
        <motion.div
          ref={tooltipRef}
          className={`livia-tour-tooltip ${isCenter ? 'centered' : ''}`}
          style={tooltipStyle}
          key={step}
          /* Centered steps position themselves with a CSS
             `transform: translate(-50%, -50%)` in `tooltipStyle` — motion
             owns the `transform` attribute once x/y/scale are animated, so
             centered steps only fade (no y/scale) to avoid clobbering that
             centering transform. Positioned steps are free to slide+scale. */
          initial={isCenter ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
          animate={isCenter ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={isCenter ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
          transition={tooltipTransition}
        >
          <div className="livia-tour-tooltip-header">
            <div className="livia-tour-tooltip-step">
              <Compass size={14} />
              Tour com a Livia • Passo {step + 1} de {TOUR_STEPS.length}
            </div>
            <h3 className="livia-tour-tooltip-title">{current.title}</h3>
          </div>
          <p className="livia-tour-tooltip-desc">{current.description}</p>

          <div className="livia-tour-dots" role="presentation">
            {TOUR_STEPS.map((_, i) => (
              <span key={i} className={`livia-tour-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
            ))}
          </div>

          {/* Action Button for specific pages (Minha Área, Rede Social) */}
          {current.actionUrl && (
            <div className="livia-tour-tooltip-action">
              <a
                href={current.actionUrl}
                className="livia-tour-btn-action"
                onClick={() => {
                  try {
                    localStorage.setItem(STORAGE_KEY, 'true');
                  } catch (_) {}
                  finish();
                }}
              >
                <span>{current.actionLabel}</span>
                <ArrowRight size={15} />
              </a>
            </div>
          )}

          <div className="livia-tour-tooltip-footer">
            <button className="livia-tour-btn-skip" onClick={finish}>
              Pular tour
            </button>
            <div className="livia-tour-nav">
              {step > 0 && (
                <button className="livia-tour-btn-prev" onClick={goPrev}>
                  Anterior
                </button>
              )}
              <button className="livia-tour-btn-next" onClick={goNext}>
                {step === TOUR_STEPS.length - 1 && !current.navigateTo ? 'Concluir' : 'Próximo'}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
};

/** Reset tour so it can auto-start again */
export function resetTour() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (_) {}
}

export default LiviaTour;
