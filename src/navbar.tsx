/**
 * Página que renderiza SOMENTE a Topbar da vitrine — o mesmo componente React,
 * com mega menu, dropdown do usuário, busca e as telas de perfil/chat/
 * notificações/certificado.
 *
 * As telas estáticas (inscrição) embutem esta página num iframe fixo no topo,
 * em vez de reimplementar a barra. Como o mega menu e as telas ultrapassam a
 * altura da barra, medimos o conteúdo e avisamos o pai por `postMessage` para
 * ele redimensionar o iframe.
 */
import { StrictMode, Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Topbar, rotaDaTab } from './App';
import './index.css';

/** Navegação sempre acontece na janela inteira, nunca dentro do iframe. */
const navegar = (url: string) => {
  window.top!.location.href = url;
};

/** Explorar com as vitrines do admin (mesmo menu da vitrine principal, no modo aluno). */
const MegaMenuVitrines = lazy(() => import('./pages/admin/vitrine/MegaMenuEditor'));
const abrirVitrine = (id: string) => navegar(id === 'v1' ? '/' : `/?vitrine=${encodeURIComponent(id)}`);

/** Mesmo roteamento de abas da vitrine — Social e Minha Área são páginas próprias. */
const abrirTab = (tab: string) => navegar(rotaDaTab(tab) ?? '/');

const ALTURA_BARRA = 56;

/**
 * Mede quanto espaço a barra precisa e avisa o pai.
 *
 * Dois casos, porque `getBoundingClientRect` mede a geometria real de elementos
 * absolutos/estáticos mas recorta `position: fixed` na viewport do iframe:
 *
 * - mega menu e dropdown do usuário vivem dentro do `<header>` e crescem para
 *   baixo → dá para medir o `bottom` deles;
 * - as telas de perfil / chat / notificações / certificado são `fixed inset-0`
 *   fora do `<header>` → mediriam sempre 56px, então avisamos `telaCheia` e o
 *   pai estica o iframe para a janela inteira.
 */
function useReportarAltura() {
  useEffect(() => {
    let anterior = '';

    const medir = () => {
      const header = document.querySelector('header');
      let base = ALTURA_BARRA;
      let telaCheia = false;

      document.querySelectorAll<HTMLElement>('body *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        if (r.bottom > base) base = r.bottom;
        if (header && el !== header && !header.contains(el)) telaCheia = true;
      });

      const altura = Math.ceil(base);
      const chave = altura + '|' + telaCheia;
      if (chave !== anterior) {
        anterior = chave;
        window.parent.postMessage({ fonte: 'navbar-lector', altura, telaCheia }, '*');
      }
    };

    medir();
    const id = window.setInterval(medir, 100);
    window.addEventListener('resize', medir);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('resize', medir);
    };
  }, []);
}

function NavbarPage() {
  useReportarAltura();
  return (
    <Topbar
      onMenuToggle={() => navegar('/')}
      activeTab="Explorar"
      setActiveTab={abrirTab}
      renderMegaMenu={() => (
        <Suspense fallback={null}>
          <MegaMenuVitrines modo="aluno" onAbrir={abrirVitrine} onExemplo={abrirVitrine} />
        </Suspense>
      )}
    />
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

createRoot(rootElement).render(
  <StrictMode>
    <NavbarPage />
  </StrictMode>,
);
