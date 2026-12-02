import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_DIR = path.resolve('docs/prints');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const TELAS = [
  // Painel Admin
  { id: 'admin-usuarios', url: 'http://localhost:3333/admin.html#usuarios', nome: 'Admin - Usuários e Aprovações', seletor: '.adm-root' },
  { id: 'admin-config-pontuacoes', url: 'http://localhost:3333/admin.html#config-pontuacoes', nome: 'Admin - Configurações de Pontuações', seletor: '.adm-root' },
  { id: 'admin-config-emblemas', url: 'http://localhost:3333/admin.html#config-emblemas', nome: 'Admin - Configurações de Emblemas', seletor: '.adm-root' },
  { id: 'admin-config-resetar', url: 'http://localhost:3333/admin.html#config-resetar', nome: 'Admin - Resetar Pontuações', seletor: '.adm-root' },
  { id: 'admin-loja-catalogo', url: 'http://localhost:3333/admin.html#loja', nome: 'Admin - Catálogo da Loja de Recompensas', seletor: '.adm-root' },
  { id: 'admin-loja-personalizar', url: 'http://localhost:3333/admin.html#loja-personalizar', nome: 'Admin - Personalizar Loja de Recompensas', seletor: '.adm-root' },
  { id: 'admin-rel-resgates', url: 'http://localhost:3333/admin.html#rel-resgates', nome: 'Admin - Relatório de Resgates', seletor: '.adm-root' },
  { id: 'admin-rel-ranking-sintetico', url: 'http://localhost:3333/admin.html#rel-ranking-sintetico', nome: 'Admin - Relatório de Ranking Sintético', seletor: '.adm-root' },
  { id: 'admin-rel-ranking-analitico', url: 'http://localhost:3333/admin.html#rel-ranking-analitico', nome: 'Admin - Relatório de Ranking Analítico', seletor: '.adm-root' },
  { id: 'admin-rel-resets', url: 'http://localhost:3333/admin.html#rel-resets', nome: 'Admin - Relatório de Histórico de Resets', seletor: '.adm-root' },
  { id: 'admin-rel-analises', url: 'http://localhost:3333/admin.html#rel-analises', nome: 'Admin - Análises de Provas Multifaixa', seletor: '.adm-root' },
  { id: 'admin-trilhas', url: 'http://localhost:3333/admin.html#trilhas', nome: 'Admin - Gestão de Trilhas', seletor: '.adm-root' },
  { id: 'admin-treinamentos', url: 'http://localhost:3333/admin.html#treinamentos', nome: 'Admin - Gestão de Treinamentos', seletor: '.adm-root' },
  { id: 'admin-vitrines-lista', url: 'http://localhost:3333/admin.html#vitrines', nome: 'Admin - Listagem de Vitrines', seletor: '.adm-root' },
  { id: 'admin-vitrine-editor', url: 'http://localhost:3333/admin.html#vitrines/nova', nome: 'Admin - Editor Visual de Vitrine', seletor: '.adm-root' },

  // Telas do Aluno
  { id: 'aluno-vitrine-home', url: 'http://localhost:3333/index.html', nome: 'Aluno - Vitrine Principal / Catálogo', seletor: 'body' },
  { id: 'aluno-minha-area', url: 'http://localhost:3333/minha-area.html', nome: 'Aluno - Minha Área de Estudos', seletor: 'body' },
  { id: 'aluno-social', url: 'http://localhost:3333/social.html', nome: 'Aluno - Comunidade e Feed Social', seletor: 'body' },
  { id: 'aluno-treinamento-player', url: 'http://localhost:3333/app.html#/treinamentos/t01-time', nome: 'Aluno - Player de Treinamento', seletor: 'body' },
  { id: 'aluno-trilha-view', url: 'http://localhost:3333/app.html#/trilhas/trilha-ia', nome: 'Aluno - Visão da Trilha de Aprendizagem', seletor: 'body' }
];

async function main() {
  console.log('Iniciando navegador Chromium...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });

  for (const tela of TELAS) {
    try {
      console.log(`Capturando: ${tela.nome} (${tela.url})`);
      await page.goto(tela.url, { waitUntil: 'networkidle0', timeout: 15000 });
      await new Promise(r => setTimeout(r, 1200)); // Aguarda render do React e animações

      const filePath = path.join(OUT_DIR, `${tela.id}.png`);
      await page.screenshot({ path: filePath, fullPage: false });
      console.log(`✓ Salvo em ${filePath}`);
    } catch (err) {
      console.error(`Erro ao capturar ${tela.id}:`, err.message);
    }
  }

  // Capturar também telas específicas com interações:
  // 1. Editor de Vitrine com aba "Estilos" e Tipografia aberta
  try {
    console.log('Capturando: Editor de Vitrine - Aba Estilos & Tipografia');
    await page.goto('http://localhost:3333/admin.html#vitrines/nova', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    // Clica no botão "Estilos"
    const tabs = await page.$$('.vt-tabs button, [role="tab"], .adm-btn');
    for (const tab of tabs) {
      const text = await page.evaluate(el => el.textContent, tab);
      if (text && text.includes('Estilos')) {
        await tab.click();
        break;
      }
    }
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUT_DIR, 'admin-vitrine-estilos-tipografia.png') });
    console.log('✓ Salvo admin-vitrine-estilos-tipografia.png');
  } catch (err) {
    console.error('Erro ao capturar aba estilos:', err.message);
  }

  // 2. Editor de Vitrine - Modal de Adicionar Conteúdo (Biblioteca)
  try {
    console.log('Capturando: Editor de Vitrine - Modal de Adicionar Conteúdo');
    const addBtns = await page.$$('.vt-add-btn, .vt-blk-add, button');
    for (const btn of addBtns) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && (text.includes('Adicionar bloco') || text.includes('Adicionar conteúdo'))) {
        await btn.click();
        break;
      }
    }
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUT_DIR, 'admin-vitrine-fluxo-conteudo.png') });
    console.log('✓ Salvo admin-vitrine-fluxo-conteudo.png');
  } catch (err) {
    console.error('Erro ao capturar modal de adicionar conteúdo:', err.message);
  }

  // 3. Menu lateral (Sidebar) expandido com submenu aberto
  try {
    console.log('Capturando: Sidebar expandido com submenus');
    await page.goto('http://localhost:3333/admin.html#usuarios', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    // Clica para expandir Configurações ou Relatórios
    const subRows = await page.$$('.adm-sb-row');
    for (const row of subRows) {
      const text = await page.evaluate(el => el.textContent, row);
      if (text && (text.includes('Configurações') || text.includes('Relatórios'))) {
        await row.click();
        break;
      }
    }
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: path.join(OUT_DIR, 'admin-sidebar-menu-aberto.png') });
    console.log('✓ Salvo admin-sidebar-menu-aberto.png');
  } catch (err) {
    console.error('Erro ao capturar sidebar expandido:', err.message);
  }

  await browser.close();
  console.log('Captura de telas finalizada com sucesso!');
}

main().catch(console.error);
