import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, GalleryHorizontal, Image as ImageIcon, Search, Type, X } from 'lucide-react';
import { ConfigurarBanner, type ConfigBanner } from './ConfigurarBanner';

/**
 * Modal "Adicionar componente" do editor imersivo (aberto pelo "+" de uma seção).
 * Minimalista: uma lista curta; clicar num tipo já avança. Banner tem a etapa de configuração;
 * os demais ainda chamam `onProximo` (em breve). Fecha com Esc, X ou clicando fora.
 */

export type TipoComponente = 'banner' | 'carrossel' | 'richtext' | 'pesquisa';

const OPCOES: { id: TipoComponente; titulo: string; descricao: string; Icone: React.ElementType }[] = [
  { id: 'banner', titulo: 'Banner', descricao: 'Imagem de destaque', Icone: ImageIcon },
  { id: 'carrossel', titulo: 'Carrossel', descricao: 'Sequência de conteúdos', Icone: GalleryHorizontal },
  { id: 'richtext', titulo: 'Texto', descricao: 'Texto com formatação', Icone: Type },
  { id: 'pesquisa', titulo: 'Barra de pesquisa', descricao: 'Busca rápida', Icone: Search },
];

export function ModalAdicionar({
  onFechar,
  onProximo,
  onAdicionarBanner,
}: {
  onFechar: () => void;
  /** Tipos que ainda não têm a etapa de configuração. */
  onProximo: (tipo: TipoComponente) => void;
  onAdicionarBanner: (c: ConfigBanner) => void;
}) {
  const [etapa, setEtapa] = useState('tipo') as ['tipo' | 'banner', (e: 'tipo' | 'banner') => void];
  const refs = useRef([]) as { current: (HTMLButtonElement | null)[] };
  const caixaRef = useRef(null) as { current: HTMLDivElement | null };
  const anteriorRef = useRef(null) as { current: HTMLElement | null };

  useEffect(() => {
    anteriorRef.current = document.activeElement as HTMLElement | null;
    refs.current[0]?.focus();
    return () => anteriorRef.current?.focus?.();
  }, []);

  // Esc fecha mesmo quando o foco saiu do modal.
  const fecharRef = useRef(onFechar);
  fecharRef.current = onFechar;
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      fecharRef.current();
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, []);

  const escolher = (tipo: TipoComponente) => {
    if (tipo === 'banner') setEtapa('banner');
    else onProximo(tipo);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      // Foco preso no modal.
      const f = Array.from(caixaRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? []).filter((el) => el.tabIndex !== -1) as HTMLElement[];
      if (!f.length) return;
      const ativo = document.activeElement;
      if (e.shiftKey && ativo === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && ativo === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    }
  };

  return (
    <div className="ma" onKeyDown={onKeyDown}>
      <div className="ma-fundo" onClick={onFechar} />
      <div ref={caixaRef} className={`ma-caixa${etapa === 'banner' ? ' is-banner' : ''}`} role="dialog" aria-modal="true" aria-labelledby="ma-titulo">
        {etapa === 'banner' ? (
          <ConfigurarBanner
            onVoltar={() => {
              setEtapa('tipo');
              window.setTimeout(() => refs.current[0]?.focus(), 0);
            }}
            onFechar={onFechar}
            onAdicionar={onAdicionarBanner}
          />
        ) : (
          <>
            <header className="ma-head">
              <h2 id="ma-titulo" className="ma-titulo">Adicionar componente</h2>
              <button type="button" className="ma-x" onClick={onFechar} aria-label="Fechar">
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <ul className="ma-lista">
              {OPCOES.map(({ id, titulo, descricao, Icone }, i) => (
                <li key={id}>
                  <button
                    ref={(el: HTMLButtonElement | null) => {
                      refs.current[i] = el;
                    }}
                    type="button"
                    className="ma-item"
                    onClick={() => escolher(id)}
                    onKeyDown={(e: React.KeyboardEvent) => {
                      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                      e.preventDefault();
                      refs.current[(i + (e.key === 'ArrowDown' ? 1 : -1) + OPCOES.length) % OPCOES.length]?.focus();
                    }}
                  >
                    <span className="ma-item-ico" aria-hidden="true">
                      <Icone size={18} />
                    </span>
                    <span className="ma-item-txt">
                      <strong>{titulo}</strong>
                      <small>{descricao}</small>
                    </span>
                    <ChevronRight size={16} className="ma-item-seta" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default ModalAdicionar;
