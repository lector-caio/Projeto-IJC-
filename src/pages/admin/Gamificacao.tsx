import React, { useEffect, useRef, useState } from 'react';
import { useAdminToast } from './adminUi';
import { ConfigEmblemas } from './ConfigEmblemas';
import { ConfigPontuacoes } from './ConfigPontuacoes';
import { ConfigResetar } from './ConfigResetar';

const TABS = [
  { id: 'config-pontuacoes', label: 'Pontuações' },
  { id: 'config-emblemas', label: 'Emblemas' },
  { id: 'config-resetar', label: 'Resetar' },
];

/**
 * Configurações › Gamificação: abas Pontuações / Emblemas / Resetar (cada uma com seu hash).
 * Cabeçalho no padrão de Recompensas/Loja (breadcrumb + tela cheia, h1 só para leitor de tela)
 * e abas pequenas coladas no topo de um painel branco reto.
 */
export const Gamificacao: React.FC<{ tabId: string }> = ({ tabId }) => {
  const toast = useAdminToast();
  const pageRef = useRef<HTMLDivElement>(null);
  const fsElRef = useRef<HTMLElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled === true;
  const activeId = TABS.some((t) => t.id === tabId) ? tabId : TABS[0].id;

  // Tela cheia na área de conteúdo do admin (que também contém o toast), como em Recompensas e na Loja.
  useEffect(() => {
    const sync = () => setIsFullscreen(!!fsElRef.current && document.fullscreenElement === fsElRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      if (fsElRef.current && document.fullscreenElement === fsElRef.current) document.exitFullscreen?.().catch(() => {});
    };
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    const target = pageRef.current?.parentElement ?? pageRef.current;
    if (!target?.requestFullscreen) return;
    fsElRef.current = target;
    target.requestFullscreen().catch(() => toast.push('Não foi possível abrir em tela cheia.', 'error'));
  };

  /** Abas como links de hash: setas esquerda/direita e Home/End trocam de aba e mantêm o foco nela. */
  const onTabKey = (e: React.KeyboardEvent<HTMLAnchorElement>) => {
    const i = TABS.findIndex((t) => t.id === activeId);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    window.location.hash = TABS[next].id;
    document.getElementById(`adm-gm-tab-${TABS[next].id}`)?.focus();
  };

  return (
    <div className="adm-gm-page" ref={pageRef}>
      <h1 className="adm-sr-only">Gamificação</h1>
      <div className="adm-rc-crumbbar">
        <nav className="adm-rc-breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>Configurações</li>
            <li aria-current="page">Gamificação</li>
          </ol>
        </nav>
        {canFullscreen && (
          <button
            type="button"
            className="adm-rc-fs-btn"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Expandir'}
            title={isFullscreen ? 'Sair da tela cheia' : 'Expandir'}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {isFullscreen
                ? (<><path d="m14 10 7-7" /><path d="M20 10h-6V4" /><path d="m3 21 7-7" /><path d="M4 14h6v6" /></>)
                : (<><path d="M15 3h6v6" /><path d="m21 3-7 7" /><path d="m3 21 7-7" /><path d="M9 21H3v-6" /></>)}
            </svg>
          </button>
        )}
      </div>

      <div className="adm-lj-tabs adm-gm-tabs" role="tablist" aria-label="Gamificação">
        {TABS.map((t) => (
          <a
            key={t.id}
            id={`adm-gm-tab-${t.id}`}
            href={`#${t.id}`}
            role="tab"
            className="adm-lj-tab"
            aria-selected={t.id === activeId}
            aria-controls="adm-gm-panel"
            tabIndex={t.id === activeId ? 0 : -1}
            onKeyDown={onTabKey}
          >
            {t.label}
          </a>
        ))}
      </div>
      {/* adm-panel mantém as regras que o conteúdo de Emblemas/Resetar já usa; adm-gm-panel dá o visual novo. */}
      <div className="adm-panel adm-gm-panel" role="tabpanel" id="adm-gm-panel" aria-labelledby={`adm-gm-tab-${activeId}`}>
        {activeId === 'config-emblemas' ? <ConfigEmblemas /> : activeId === 'config-resetar' ? <ConfigResetar /> : <ConfigPontuacoes />}
      </div>
    </div>
  );
};

export default Gamificacao;
