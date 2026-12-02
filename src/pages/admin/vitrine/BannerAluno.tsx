import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react';
import { useImagemEditavel } from './editor/blocos';
import { ImagemEnquadrada, useAjusteImagem } from './editor/AjusteImagem';
import type { AjusteImagem, BlocoBanner, SlideBanner } from './vitrineStore';

/** Chave do ajuste de recorte de um slide (a mesma na folha de Ajustes e no banner). */
export const chaveImagemSlide = (b: BlocoBanner, s: SlideBanner) => `slide-${b.id}-${s.id}`;

/**
 * Banner com o mesmo visual do Hero da vitrine do aluno (src/App.tsx → `Hero`):
 * largura total, fundo navy, troca com fade, setas redondas translúcidas e pontos com o ativo em laranja.
 * Diferença: os slides vêm do bloco da vitrine (imagens enviadas no editor), não da lista fixa do App.
 * Sem proporção escolhida, usa a mesma do aluno (16:4,2, entre 220px e 350px de altura).
 * Cada imagem aparece com o recorte e a posição salvos no slide (`ajuste`).
 * No editor (`onImagem`): arrastar um arquivo troca a imagem do slide à mostra; dois cliques abrem o
 * recorte (ou escolhem uma imagem, se o slide estiver vazio). A troca automática fica parada.
 */
export function BannerAluno({
  b,
  onImagem,
  onAjuste,
}: {
  b: BlocoBanner;
  onImagem?: (indice: number, url: string) => void;
  onAjuste?: (indice: number, ajuste: AjusteImagem | undefined) => void;
}) {
  const aj = useAjusteImagem();
  const [atual, setAtual] = useState(0) as [number, (v: number | ((p: number) => number)) => void];
  const n = b.slides.length;
  const idx = n ? atual % n : 0;
  const slide = n ? b.slides[idx] : undefined;
  const img = useImagemEditavel(onImagem ? (url) => onImagem(idx, url) : undefined, onAjuste && slide?.imagem ? () => aj.iniciar(chaveImagemSlide(b, slide)) : undefined);

  useEffect(() => {
    if (onImagem || !b.autoplay || n < 2) return;
    const t = window.setInterval(() => setAtual((p) => (p + 1) % n), 5000);
    return () => window.clearInterval(t);
  }, [b.autoplay, n, onImagem]);

  // Recorte aberto pela folha de Ajustes para um slide que não está à mostra: mostra esse slide.
  useEffect(() => {
    if (!onAjuste || !aj.ativo) return;
    const i = b.slides.findIndex((s) => chaveImagemSlide(b, s) === aj.ativo);
    if (i >= 0 && i !== idx) setAtual(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aj.ativo]);

  if (!slide) return null;
  const vazio = !slide.imagem && !slide.titulo && !slide.texto;

  const [pw, ph] = (b.proporcao ?? '').split(':').map(Number);
  const estilo: React.CSSProperties = b.proporcao
    ? { aspectRatio: `${pw} / ${ph}`, maxHeight: '640px' }
    : { aspectRatio: '16 / 4.2', minHeight: '220px', maxHeight: '350px' };

  return (
    <div
      className="relative w-full overflow-hidden bg-[#041837] group/hero select-none flex items-center justify-center"
      style={estilo}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Banner"
      title={onImagem ? (slide.imagem ? 'Clique duas vezes para recortar e posicionar · arraste outra imagem para trocar' : 'Clique duas vezes ou arraste uma imagem') : undefined}
      {...img.alvo}
    >
      {onImagem && vazio && (
        <span className="bx-banner-ph">
          <ImagePlus size={26} aria-hidden="true" />
          Arraste uma imagem ou clique duas vezes
        </span>
      )}
      {img.arrastando && <span className="bx-drop">Solte para usar esta imagem</span>}
      {img.input}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 w-full h-full flex items-center justify-center"
        >
          {/* Slide com link (só para o aluno): o slide inteiro leva ao link; setas e pontos ficam por cima. */}
          {slide.link && !onImagem && (
            <a
              className="absolute inset-0 z-[5]"
              href={slide.link}
              aria-label={slide.titulo || slide.alt || `Abrir o slide ${idx + 1}`}
              {...(/^https?:\/\//i.test(slide.link) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            />
          )}
          {slide.imagem ? (
            <ImagemEnquadrada
              className="w-full h-full"
              src={slide.imagem}
              alt={slide.alt}
              ajuste={slide.ajuste}
              chave={onAjuste ? chaveImagemSlide(b, slide) : undefined}
              onAjuste={onAjuste ? (a) => onAjuste(idx, a) : undefined}
              onTrocar={onImagem ? img.abrir : undefined}
            />
          ) : (
            <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-8 flex flex-col justify-center">
              {slide.titulo && (
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-white leading-[1.05] tracking-tight">{slide.titulo}</h1>
              )}
              {slide.texto && <p className="mt-3 text-sm lg:text-base text-white/80 leading-relaxed max-w-2xl">{slide.texto}</p>}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {n > 1 && (
        <>
          <button
            type="button"
            onClick={() => setAtual((p) => (p - 1 + n) % n)}
            aria-label="Slide anterior"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all duration-200 hover:scale-105 opacity-70 group-hover/hero:opacity-100 z-10 cursor-pointer shadow-lg"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setAtual((p) => (p + 1) % n)}
            aria-label="Próximo slide"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all duration-200 hover:scale-105 opacity-70 group-hover/hero:opacity-100 z-10 cursor-pointer shadow-lg"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
            {b.slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setAtual(i)}
                aria-label={`Ir para slide ${i + 1}`}
                aria-current={i === idx ? 'true' : undefined}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${i === idx ? 'w-8 bg-orange-500 shadow-md shadow-orange-500/50' : 'w-2 bg-white/40 hover:bg-white/70'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default BannerAluno;
