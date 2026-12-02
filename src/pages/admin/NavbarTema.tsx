import React, { Suspense, lazy } from 'react';
import { Topbar, rotaDaTab } from '../../App';
import { TEMAS, useTemaNavbar } from '../../lib/temaNavbar';

/** Altura da barra da vitrine (h-14). */
export const ALTURA_NAVBAR = '3.5rem';

const MegaMenuVitrines = lazy(() => import('./vitrine/MegaMenuEditor'));

/**
 * A Topbar da vitrine dentro do admin: só o usuário e o menu de perfil, com o tema escolhido em
 * Configurações > Temas. A barra é fixa; o espaçador reserva o lugar dela no fluxo da página.
 */
export const NavbarTema: React.FC<{ onMenuToggle: () => void }> = ({ onMenuToggle }) => {
  const [tema] = useTemaNavbar();
  const aparencia = TEMAS.find((t) => t.id === tema)?.aparencia;
  return (
    <>
      <div style={{ height: ALTURA_NAVBAR }} aria-hidden="true" />
      <Topbar
        somenteUsuario
        onMenuToggle={onMenuToggle}
        activeTab="Explorar"
        setActiveTab={(tab) => {
          window.location.href = rotaDaTab(tab) ?? '/';
        }}
        aparencia={aparencia}
        renderMegaMenu={() => (
          <Suspense fallback={null}>
            <MegaMenuVitrines modo="aluno" onAbrir={() => undefined} onExemplo={() => undefined} />
          </Suspense>
        )}
      />
    </>
  );
};

export default NavbarTema;
