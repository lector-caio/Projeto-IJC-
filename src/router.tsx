import {
  HeadContent,
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import './index.css';
import App from './App';
import TrainingPage from './pages/TrainingPage';
import TrilhaPage from './pages/TrilhaPage';
import TrilhaFinalizar2Page from './pages/TrilhaFinalizar2Page';
import SemanaIjcPage from './pages/ijc/SemanaPage';
import LoginPage from './pages/ijc/LoginPage';
import AceiteTermos from './pages/ijc/AceiteTermos';
import DocumentosIjcPage from './pages/ijc/DocumentosPage';
import ConviteIjcPage from './pages/ijc/ConvitePage';

import { AdminPage } from './pages/AdminPage';

const rootRoute = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Lector' },
    ],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F7F9FC] text-slate-700">
      <p className="font-semibold">Página não encontrada.</p>
      <div className="flex gap-4 text-sm font-medium">
        <a href="/" className="text-[#FF7A1A] hover:underline">
          Vitrine
        </a>
        <a href="/minha-area.html" className="text-[#FF7A1A] hover:underline">
          Minha Área
        </a>
      </div>
    </div>
  ),
  /**
   * A app monta como SPA dentro de `#root`, então a casca NÃO pode renderizar
   * `<html>` / `<head>` / `<body>`: um `<body>` aninhado numa `div` congela o
   * renderer assim que houver um campo de texto preenchido na página (a busca
   * da vitrine, por exemplo). Por isso devolvemos só `<HeadContent />` mais os
   * filhos. Qualquer coisa nova — um `<Toaster>`, um provider — entra no
   * componente da rota, não aqui.
   */
  component: () => (
    <>
      <HeadContent />
      <Outlet />
    </>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (!params.has('vitrine') && !params.has('tab')) {
        params.set('vitrine', 'vit-ijc-jornada');
        window.history.replaceState(window.history.state, '', `/?${params.toString()}${window.location.hash}`);
      }
    }
  },
  component: App,
});

const trainingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'treinamento/$id',
  component: TrainingPage,
});

const trilhaRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'trilha',
  component: TrilhaPage,
});

const trilhaFinalizar2Route = createRoute({
  getParentRoute: () => rootRoute,
  path: 'trilha/finalizar2',
  component: TrilhaFinalizar2Page,
});

const trilhaDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'trilha/$id',
  component: TrilhaPage,
});

// Vitrine IJC: o treinamento de cada semana da trilha "Jornada IJC" (26 etapas).
const ijcSemanaRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'ijc/semana/$n',
  component: SemanaIjcPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'admin',
  component: AdminPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'login',
  component: LoginPage,
});

const ijcLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'ijc/login',
  component: LoginPage,
});

const ijcTermosRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'ijc/termos',
  component: AceiteTermos,
});

const ijcDocumentosRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'ijc/documentos',
  component: DocumentosIjcPage,
});

const ijcConviteRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'ijc/convite',
  component: ConviteIjcPage,
});

const routeTree = rootRoute.addChildren([
  ijcConviteRoute,
  homeRoute,
  loginRoute,
  ijcLoginRoute,
  ijcTermosRoute,
  ijcDocumentosRoute,
  adminRoute,
  trainingRoute,
  trilhaRoute,
  trilhaFinalizar2Route,
  trilhaDetailRoute,
  ijcSemanaRoute,
]);

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
