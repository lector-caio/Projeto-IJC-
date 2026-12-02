import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Telas estáticas do protótipo, servidas de `public/` na raiz do site.
 * Elas NÃO devem cair no fallback da SPA — sem isso, uma URL de diretório
 * (`/assistir-treinamento/?id=…`) vira "Página não encontrada" do router.
 */
const TELAS_ESTATICAS = ['/inscricao', '/assistir-treinamento', '/assistir-trilha'];

/**
 * Em dev:
 * - /inscricao/*, /assistir-treinamento/*, /assistir-trilha/* → arquivos estáticos
 * - /treinamento/* e /trilha/* → SPA React (index.html)
 * - /minha-area.html e /social.html permanecem estáticos
 */
function spaTrainingFallback(): Plugin {
  return {
    name: 'spa-training-fallback',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split('?')[0] ?? '';

        // Telas estáticas: resolve a URL de diretório para o index.html da pasta.
        const estatica = TELAS_ESTATICAS.find(
          (p) => url === p || url.startsWith(`${p}/`),
        );
        if (estatica) {
          if (url === estatica || url.endsWith('/')) {
            const base = url === estatica ? `${url}/` : url;
            const query = req.url?.includes('?')
              ? req.url.slice(req.url.indexOf('?'))
              : '';
            req.url = `${base}index.html${query}`;
          }
          return next();
        }

        // Rota /admin → admin.html (Painel Administrativo de Aprovações)
        if (url.startsWith('/admin') && !url.includes('.')) {
          req.url = '/admin.html';
          return next();
        }

        if (
          url.startsWith('/treinamento') ||
          url.startsWith('/trilha') ||
          url.startsWith('/ijc') ||
          url.startsWith('/login') ||
          url === '/app.html'
        ) {
          if (url !== '/app.html' && !url.includes('.')) {
            req.url = '/index.html';
          }
        }
        next();
      });
    },
  };
}

/**
 * Em dev, serve as funções de api/ listadas abaixo (na Vercel elas rodam como
 * Functions). Carrega o .env.local em process.env para a chave do Gemini
 * ficar só no servidor.
 */
const DEV_API_ROUTES = ['livia-chat'];

function devApiRoutes(): Plugin {
  return {
    name: 'dev-api-routes',
    configureServer(server) {
      Object.assign(process.env, { ...loadEnv(server.config.mode, process.cwd(), ''), ...process.env });

      server.middlewares.use(async (req, res, next) => {
        const route = req.url?.split('?')[0].match(/^\/api\/([\w-]+)$/)?.[1];
        if (!route || !DEV_API_ROUTES.includes(route)) return next();

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const raw = Buffer.concat(chunks).toString('utf8');
          const vercelReq = Object.assign(req, { body: raw ? JSON.parse(raw) : {} });
          const vercelRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return vercelRes;
            },
            json(data: unknown) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
              return vercelRes;
            },
          });
          const mod = await server.ssrLoadModule(`/api/${route}.ts`);
          await mod.default(vercelReq, vercelRes);
        } catch (err) {
          server.config.logger.error(`[api/${route}] ${(err as Error).stack}`);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Erro interno' }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), spaTrainingFallback(), devApiRoutes()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin.html'),
        minhaArea: path.resolve(__dirname, 'minha-area.html'),
        social: path.resolve(__dirname, 'social.html'),
        app: path.resolve(__dirname, 'app.html'),
        navbar: path.resolve(__dirname, 'navbar.html'),
      },
    },
  },
});
