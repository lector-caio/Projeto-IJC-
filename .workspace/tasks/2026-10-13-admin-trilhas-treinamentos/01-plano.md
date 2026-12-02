# Plano — Telas de Trilhas e Treinamentos no admin (cópia do Lector Live)

Referência (mapeada no navegador pelo Orquestrador, viewport 1479px):
- https://hml.lector.live/lector_suporte/trails
- https://hml.lector.live/lector_suporte/courses

Objetivo: no admin (`admin.html`), os itens **Trilhas** e **Treinamentos** do sidebar (hoje só visuais) passam a abrir telas de listagem **idênticas** às da referência. O sidebar do admin já foi copiado do Lector Live (ver `.workspace/tasks/2026-10-13-sidebar-admin-identico/`).

**Fora do escopo** (decidido com o usuário): formulários de criar/editar. O botão "+", o lápis de editar e o clique no card mostram um aviso "Em breve" (toast `useAdminToast` de `adminUi.tsx`).

---

## 1. Roteamento e sidebar
- Novas seções no `AdminShell.tsx`: `trilhas` (breadcrumb "Trilhas") e `treinamentos` (breadcrumb "Treinamentos").
- Categoria selecionada vai no hash: `#trilhas` = todas; `#trilhas/<categoriaId>` = filtrada. O mesmo para `#treinamentos/<categoriaId>`. Ajuste o `readHash` do AdminShell para usar só a parte antes da `/` como id de seção, sem quebrar os hashes existentes.
- `AdminSidebar.tsx`: Trilhas (icon-trails) e Treinamentos (icon-courses) viram itens funcionais, com o mesmo comportamento dos itens com submenu (ativo = fundo `rgba(0,0,0,.25)` + barra laranja; submenu aberto quando a seção está ativa; seta `icon-tip`).
  - **Trilhas** → submenu **plano** (mesmo estilo do submenu de Configurações): lista de categorias de trilha. Categoria ativa = linha cinza-escura com texto azul `#003a75` 600.
  - **Treinamentos** → submenu em **árvore** (mesmo estilo da árvore de Relatórios): nó "⊖ Todos" (icon-minus/icon-plus) com as categorias como filhos.
  - Clicar no item de 1º nível = todas (sem categoria).

## 2. Estrutura da página (igual nas duas, diferenças marcadas)
```
section.breadcrumbs  → "Trilhas / Todos"  (ou "Trilhas / Todos / <Categoria>", último em laranja)  + botão expandir à direita
div.title-bar (sticky, fundo var(--light-gray) = rgb(236,236,236), gap 20px, itens com altura 42px):
   [form.multiselect] input "Pesquisar trilhas" | "Pesquisar treinamentos" (160px) + botão lupa (icon-spyglass, 42x42, borda à esquerda, raio 0 20px 20px 0)
   [lector-select] ordenação: "Nome A-Z" | "Nome Z-A" | "Mais antigas" | "Mais recentes"   (padrão: Trilhas = "Mais recentes"; Treinamentos = "Nome A-Z"). Escondido no modo Lista.
   [lector-select] exibição: "Cartões" | "Somente Capa" | "Miniaturas" | "Lista"  (padrão Cartões)
   (só Treinamentos) botão azul "Busca avançada" (fundo var(--main) #003a75, texto branco, ícone de filtros à esquerda, pílula)
   botão "+" (btn-icon icon-add: transparente, cor laranja #ff8738, ícone ~32px, 42x42)
(só Treinamentos, quando "Busca avançada" aberta) div.advanced-filters (fundo var(--gray-7)=rgb(215,215,215), borda 1px rgb(221,221,221), padding 20px, grid de colunas 160px, gap 20px, margin-bottom 20px):
   input "Cidade ou endereço..." + lupa | "Filtrar data" (date-range com ícone calendário) | select "Escolha uma função de treinamento" | select "Escolha um tipo de treinamento" | lector-select "Outros filtros" (checkboxes: "Interessado", "Aguardando vaga") | "Data presencial" (date-range)
div.contents.<MODO> (grid: repeat(auto-fill, minmax(220px,1fr)); gap 20px; SMALL_THUMBS usa minmax(170px,1fr))
   a.card × N   (40 por página)
div.paging-row → ul alinhada à direita; li 42px (altura e min-largura), fundo branco, borda 1px rgb(221,221,221) (sem borda esquerda exceto o primeiro), fonte 14px, ativo = fundo laranja #ff8738 texto branco
```
- Placeholder de carregamento não é necessário (dados locais).

### Selects (`lector-select`)
- Caixa: altura 42px, min-width 100px (≈160px), padding-left 10px, borda 1px rgb(221,221,221), raio 20px, fundo branco, texto 13px; à direita ícone `icon-pointer-down` numa área 42x40 com borda à esquerda e raio `0 20px 20px 0`.
- Menu aberto (`.ui-select-choices`): fundo branco, min-width 160px, raio 15px, sombra `0 0 50px rgba(0,0,0,.2)`, margem 5px 0; linhas com padding 10px, texto 13px cor `#888`; hover fundo rgb(221,221,221) com transição .5s. Fecha com clique fora/Esc. Acessível (role listbox/option, setas, Enter).

## 3. Cards — HTML de referência (mesma estrutura nos 3 modos de grade)
```html
<a class="card">
  <content-thumb>   <!-- div no React -->
    <i class="img-placeholder icon-trails|icon-courses"></i>      <!-- quando não há imagem -->
    <img class="bg-thumb" src="..."> <img src="...">               <!-- quando há imagem: fundo desfocado + imagem contain -->
  </content-thumb>
  <div class="card-items">
    <div class="between middle">
      <div class="flex1"><div class="card-percent">  <!-- só treinamentos com progresso -->
        <div class="prog"><div class="progress-container lector-bg-lgray"><div class="progress-bar" style="width:75%"></div></div></div>
        <div class="txt-white ml-10">75%</div></div></div>
      <div class="flex"><button class="btn-transparent round ctl" title="Alterar|Editar treinamento"><i class="icon-edit txt-white"></i></button></div>
    </div>
    <div><div class="card-title" title="…">Título</div><div class="card-description">Descrição</div><div class="card-price">&nbsp;</div></div>
  </div>
  <div class="card-overlay"><div class="ribbon ribbon-top-right"><span class="APPROVED">Aprovado</span></div></div>  <!-- só treinamentos com status -->
</a>
```
Variações reais vistas em Treinamentos: com imagem; sem imagem (placeholder); com barra de progresso (0–100%); faixa "Aprovado" (verde rgb(4,175,4)) ou "Reprovado" (vermelho rgb(190,0,0)). Trilhas: com/sem imagem, sem progresso nem faixa.

### CSS de referência (extraído de dist.min.css; vars: --default-radius 20px, --card-size 220px, --card-size-mini 170px, --card-title-font-size 18px, --accent #ff8738, --main #003a75, --font-color #101828, --showcase-alternative-font-color oklch(70.4% .04 256.788))
```css
.card { display:flex; place-content:center; width:100%; position:relative; border-radius:20px; overflow:hidden; }
:not(.SMALL_THUMBS) > .card::after { content:" "; background:rgba(0,0,0,.5); inset:0; position:absolute; z-index:2; border-radius:20px; }  /* escurece o card (por isso o placeholder fica cinza) */
content-thumb { display:block; position:relative; overflow:hidden; width:100%; height:100%; }
.COVER_ONLY content-thumb, .SMALL_THUMBS content-thumb, .THUMBNAILS content-thumb { aspect-ratio:1/1; }
.card .img-placeholder, .card img { z-index:2; position:absolute; top:0; width:100%; background-color:#fff; }
content-thumb .img-placeholder { display:flex; align-items:center; justify-content:center; width:100%; height:100%; aspect-ratio:1/1; font-size:calc(220px - 40px); color:var(--showcase-alternative-font-color); }
content-thumb img { width:100%; height:100%; object-fit:contain; position:absolute; top:0; left:0; background:transparent; }
content-thumb img.bg-thumb { width:110%; height:110%; object-fit:cover; top:-5%; left:-5%; filter:blur(10px); }
.card-items { width:100%; height:100%; display:flex; flex-direction:column; justify-content:space-between; position:absolute; top:0; left:0; z-index:5; padding:10px 20px 20px; }
.card-overlay { position:absolute; inset:0; display:flex; align-items:center; overflow:hidden; border-radius:20px; }
.card-description, .card-price, .card-title { text-shadow:0 0 4px #000; color:#fff; font-weight:600; }
.card-title { font-size:18px; white-space:nowrap; text-overflow:ellipsis; overflow:hidden; font-weight:700; letter-spacing:1.5px; }
.card-description { height:40px; display:-webkit-box; line-height:13px; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
.card .card-items .card-price { text-align:end; font-size:12px; }
.card-percent { display:flex; align-items:center; }  .progress-container { height:8px; margin:5px 0; border-radius:20px; background: lightgray }  .progress-bar { height:inherit; border-radius:20px; background:var(--accent); }
.ctl { transition:opacity .5s; opacity:0; margin-left:5px; } .card-items:hover .ctl { opacity:.5 } .card-items .ctl:hover { opacity:1 }
.ribbon { width:150px; height:150px; overflow:hidden; position:absolute; z-index:3; }
.ribbon::before,.ribbon::after { position:absolute; z-index:-1; content:""; display:block; border:5px solid var(--main); }
.ribbon span { position:absolute; display:block; width:225px; padding:10px 0; background:var(--main); box-shadow:0 5px 10px rgba(0,0,0,.1); color:#fff; font-size:14px; text-shadow:0 1px 1px rgba(0,0,0,.2); text-transform:uppercase; text-align:center; }
.ribbon span.APPROVED { background:rgb(4,175,4) } .ribbon span.DISAPPROVED { background:rgb(190,0,0) }
.ribbon-top-right { top:-10px; right:-10px } .ribbon-top-right::before,.ribbon-top-right::after { border-top-color:transparent; border-right-color:transparent }
.ribbon-top-right::before { top:0; left:0 } .ribbon-top-right::after { bottom:0; right:0 } .ribbon-top-right span { left:-25px; top:30px; transform:rotate(35deg) }
/* Somente Capa */
.COVER_ONLY .card-items, .COVER_ONLY .card::after { opacity:0; transition:opacity .3s ease-in-out; }
.COVER_ONLY .card:hover .card-items, .COVER_ONLY .card:hover::after { opacity:1; }
/* Miniaturas */
.contents.SMALL_THUMBS { grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); }
.SMALL_THUMBS content-thumb { margin-bottom:7rem; height:unset; border-radius:20px; }
.SMALL_THUMBS content-thumb i.img-placeholder { font-size:100px; margin-bottom:7rem; }
.SMALL_THUMBS .card .card-items { padding:5px 5px 10px; }
.SMALL_THUMBS .card .card-items::after { content:" "; opacity:0; background:rgba(0,0,0,.3); position:absolute; top:0; left:0; width:100%; z-index:-1; transition:opacity .3s; pointer-events:none; border-radius:20px; aspect-ratio:1/1; }
.SMALL_THUMBS .card:hover .card-items::after { opacity:1; }
.SMALL_THUMBS .card .card-items > :first-child { opacity:0; transition:opacity .3s; } .SMALL_THUMBS .card:hover .card-items > :first-child { opacity:1; }
.SMALL_THUMBS .card .card-title, .SMALL_THUMBS .card .card-description { letter-spacing:unset; font-size:14px; text-shadow:none; }
.SMALL_THUMBS .card .card-title, .SMALL_THUMBS .card .card-price { color:var(--accent); }
.SMALL_THUMBS .card .card-description { color:#101828; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; height:14px; }
.SMALL_THUMBS .card .card-overlay { height:calc(100% - 5em); }
```
Visual observado: **Cartões** = card cinza (overlay 50%) com ícone grande e título/descrição brancos embaixo; **Somente Capa** = card branco com o ícone/capa, título aparece no hover; **Miniaturas** = card branco menor (170px), título laranja e descrição escura abaixo da capa; lápis aparece no hover.
Fonte das telas: Inter (já usada no admin). Ícones: `public/lector-icons.css` (icon-trails, icon-courses, icon-edit, icon-add, icon-spyglass, icon-pointer-down, icon-calendar, icon-minus/plus já existem; confira).

## 4. Modo **Lista**
- Sem categoria selecionada, a referência mostra a área vazia. **Melhoria aceitável**: mostrar todas as trilhas/treinamentos na tabela (ou uma mensagem pedindo para escolher categoria — prefira mostrar todas, é mais útil; registre a escolha).
- Com lista: aparecem os **6 botões de exportação** laranja (configurar colunas, copiar, CSV, XLS, PDF, imprimir) e uma **tabela** — mesmo padrão já implementado nos relatórios do projeto: reutilize `src/pages/admin/relatorioUi.tsx` (ReportToolbar/botões, SortTh, ReportFooter, toCsv/toTsv/toXlsHtml/copyText, `adm-rc-table`).
- Colunas **Trilhas**: Nome | Categoria | Carga horária (hh:mm:ss) | Ações (lápis).
- Colunas **Treinamentos**: Nome | Categoria | Carga horária | Idioma | Tipo | Preço | Ações. (Na referência, nome e categoria em azul `#003a75` 700.)

## 5. Comportamento
- Busca filtra por título ao digitar (sem acento/caixa — `norm` de relatorioUi).
- Ordenação aplica nos modos de grade.
- Paginação 40 por página nos modos de grade.
- Busca avançada (Treinamentos): abre/fecha o painel; filtros visuais com efeito simples onde houver dado (tipo de treinamento, "Outros filtros"); datas podem ser só visuais. Registre o que é funcional.
- Categoria (hash) filtra a lista e entra no breadcrumb.
- Botão expandir do breadcrumb: igual ao dos relatórios (tela cheia), se for simples reutilizar `useReportChrome`.

## 6. Dados
- Crie um módulo de dados do admin (ex.: `src/pages/admin/conteudoData.ts`) com ~12–20 trilhas e ~20–30 treinamentos, partindo de `src/data/catalog.ts` (CATALOG_TRAILS / CATALOG_COURSES: títulos, durações) e completando com: categoria (5–8 categorias por tipo), descrição curta, data de criação (para ordenar), imagem opcional (use imagens já existentes em `src/assets/` / `public/images/` ou deixe sem imagem para mostrar o placeholder — tenha os dois casos), e para treinamentos: progresso (alguns), status Aprovado/Reprovado (alguns), idioma, tipo (EAD, Presencial, Webconferência, SCORM…), preço.
- Não alterar `catalog.ts` nem a vitrine.

## 7. Restrições
- Não mexer em telas existentes além de AdminShell (seções), AdminSidebar (itens Trilhas/Treinamentos) e admin.css (regras novas, escopadas — ex.: prefixo `.adm-ct-`). Não alterar relatorioUi.tsx de forma que mude os relatórios.
- Acessibilidade: cards focáveis, selects acessíveis por teclado, botões com aria-label, foco visível.
- Responsivo: abaixo de 768px a referência esconde a title-bar; aqui mantenha utilizável (quebra em linhas).

## Validação
- `npm run lint` sem erros novos (3 pré-existentes em App.tsx/ProfileScreen.tsx).
- `npx vite build --outDir <tmp> --emptyOutDir` OK.
- Registrar em `02-implementacao.md` o que ficou funcional vs. visual.
