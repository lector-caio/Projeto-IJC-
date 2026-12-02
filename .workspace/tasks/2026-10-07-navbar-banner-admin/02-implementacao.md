# Relatório de implementação — 2026-10-07-navbar-banner-admin

Executado por: agente `frontend` (Claude), não pelo Antigravity (tarefa só de frontend).

## Arquivos alterados
- `src/pages/admin/AdminTopbar.tsx`
- `src/pages/admin/AdminBanner.tsx`
- `src/pages/admin/AdminShell.tsx` (só a linha do banner: agora `<AdminBanner />` em todas as telas, inclusive Recompensas)
- `src/pages/admin/admin.css` (regras da topbar e do banner; mais 4 ajustes de deslocamento descritos em "Desvios")

## Alterações realizadas
**Topbar (todo o admin)**
- Faixa azul-marinho de 38px (`--adm-top-h: 2.375rem`), na largura toda, cor #0f294e tirada da referência. Continua `sticky` no topo.
- Saíram o logo, a busca e o detalhe decorativo azul do canto. As regras CSS correspondentes (`.adm-logo`, `.adm-top-search*`, `.adm-top-deco*`, `.adm-divider`, `.lg-only`) foram removidas.
- Ícones da fonte **lector-icons**, que já estava no projeto e carregada em `admin.html`. São exatamente os glifos da plataforma original.
- Itens à direita, na ordem da referência:
  1. LivIA (`icon-livia`, círculo laranja `--orange-600`): aviso "LivIA: em breve." O widget da LivIA não está carregado no admin.
  2. Globo (`icon-globe`): religado aos **portais**, abre o mesmo dropdown do usuário já com "Selecionar portal" expandido. Um segundo clique fecha. Tem `aria-haspopup`/`aria-expanded`/`aria-controls`.
  3. Livro (`icon-book`): religado ao **glossário**, mesmo aviso "Ver glossário…" do dropdown.
  4. Lista (`icon-reports`): sem função equivalente, aviso "Lista de tarefas: em breve."
  5. Sino (`icon-bell`) com bolinha branca: mesma função de hoje ("Abrindo notificações…").
  6. Idioma: pílula branca com `<select>` Português/English/Español e ícone de tradução depois de uma divisória. Trocar mostra "English: em breve." (ou Español) e o seletor continua em Português.
  7. Bloco do usuário: nome (`USER_NAME`) e "Administrador" em duas linhas brancas em negrito, alinhadas à direita, mais avatar cinza com silhueta. É um único botão que abre o **mesmo dropdown**, com conteúdo intacto.
  8. Medalha (`icon-award`) + "0 pts.": link para `/minha-area.html#pontuacoes` (Minhas Pontuações, já existente no dropdown).
- Todos os botões e links da barra têm `aria-label` e `title`. O nome acessível do botão do usuário inclui o texto visível ("Aluno Administrador, abrir menu do usuário").
- Dropdown: o comportamento foi mantido (Esc fecha, clique fora fecha, teclado abre). O foco volta para o botão que abriu o menu (usuário ou globo). Os gatilhos têm `data-adm-menu-trigger` para alternar sem conflito com o "clique fora".
- Foco visível: contorno branco de 2px nos itens da barra; a pílula de idioma usa `:focus-within`.
- Hambúrguer continua à esquerda, visível abaixo de 1024px.
- Celular (até 767px): hambúrguer, LivIA, sino e avatar. Globo, livro, lista, idioma, nome/perfil e pontos ficam ocultos; portais, idioma, glossário e Minhas Pontuações continuam acessíveis pelo dropdown.

**Banner (todo o admin, agora também em Recompensas)**
- Faixa de 148px no desktop com fundo azul-marinho bem escuro. As duas cores da referência (#061625 à esquerda e #06163e à direita) viraram um gradiente horizontal.
- À esquerda, quadrado branco de 106px com o logo empilhado: símbolo, "lector" e "tecnologia". É um link para "/", como era o logo da topbar.
- Não existe arquivo com "tecnologia". Montei o logo recortando `public/logo-lector.svg` em duas regiões (símbolo e palavra "lector", via `<svg viewBox>` com `<image>`), mais o texto "tecnologia" em cinza espaçado.
- Carrossel com os mesmos `SLIDES`, na altura da faixa e centralizado. As margens dos dois lados têm a largura do quadrado do logo, então o carrossel nunca passa por baixo dele.
- Bolinhas sobrepostas embaixo no centro, com 13px: ativa branca, inativa cinza #b8bec6.
- Acessibilidade mantida: região `aria-roledescription="carousel"`, pausa, bolinhas por teclado e `prefers-reduced-motion`. O botão de pausa ficou discreto, no canto inferior direito do carrossel, com ícone de 12px.
- Celular: até 768px a faixa tem 96px e o logo 72px; até 360px, 80px e 60px. No celular o carrossel usa todo o espaço à direita do logo, sem scroll horizontal.

## Testes executados
- `npx tsc --noEmit -p .`
- Compilação local do Tailwind com `@tailwindcss/node` + PostCSS: o CSS gerado é válido e não há propriedade arbitrária vinda do projeto.
- Varredura com grep nos arquivos tocados e em `.workspace/` atrás do padrão colchete com dois-pontos.
- Navegador: Chrome headless via DevTools Protocol, contra um Vite temporário meu em 127.0.0.1:3102 (encerrado ao final), em 1920, 1440, 1024, 768, 375 e 320px. Telas `#rel-resgates` e `#config-pontuacoes`.

## Resultado dos testes
- tsc: **0 erros** em AdminTopbar, AdminBanner e AdminShell. Os 7 antigos continuam: App.tsx (2), ProfileScreen.tsx (1), RelatorioRankingAnalitico.tsx (4).
- **Topbar:** 38px com fundo `rgb(15, 41, 78)` em todas as larguras. Fonte de ícones carregada.
  - Ordem dos itens: LivIA, Selecionar portal, Glossário, Lista de tarefas, Notificações, Idioma, usuário, Minhas pontuações.
  - Todos os botões e links da barra têm `aria-label` e `title`.
- **Dropdown:**
  - abre pelo bloco do usuário (`aria-expanded=true`);
  - Esc fecha e o foco volta ao botão;
  - clique fora fecha;
  - Enter abre;
  - o globo abre com "Selecionar portal" expandido e o segundo clique fecha.
- **Idioma:** trocar para English mostra "English: em breve." e o valor continua "pt". O livro, a lista e a LivIA mostram seus avisos.
- **Rolagem:** a base da topbar e o topo da sidebar ficam ambos em 38px, sem vão.
- **Banner:** 148px no desktop com o logo 106x106; 96px e logo 72x72 em 375; 80px e logo 60x60 em 320.
- **Largura:** `scrollWidth` do documento igual à largura da tela em todas as medições. Em 768 e 1024 a topbar cabe sem transbordar.
- **Celular (375 e 320):** aparecem hambúrguer, LivIA, sino e avatar. O hambúrguer abre a gaveta logo abaixo da barra (topo em 38px). O dropdown abre dentro da tela (56..312 em 320).
- **`#config-pontuacoes`:** banner presente e conteúdo da tela renderizando normalmente.

## Problemas encontrados
- Nenhum novo. O dev server do usuário em :3000 pode continuar com o erro antigo de CSS (500 no `src/index.css`, registrado na tarefa da tabela) até ser reiniciado. O código atual compila sem erro.

## Pontos que precisam de revisão
- **Rótulos que eu inferi:** "Glossário" para o livro, porque o dropdown já tem "Ver glossário" com ícone de livro. "Selecionar portal" para o globo. "Lista de tarefas" para o ícone de lista, que não tem função equivalente. Ajustar se a plataforma original usar outros nomes.
- **"0 pts." é fixo**, como na referência. Não há saldo de pontos do administrador no módulo da loja.
- **Laranja da LivIA:** `--orange-600` (#F2680D), muito próximo do #e0660b da referência. O ícone branco tem ~3,1:1 de contraste (ok para ícone).
- **Logo:** é uma composição do SVG horizontal com o texto "tecnologia" em HTML, não o arquivo oficial do logo empilhado. Se houver o arquivo oficial, a troca é simples.
- **Banner:** as imagens dos slides têm fundo próprio, então o bloco do slide aparece um pouco diferente do fundo da faixa, como na referência. A largura do slide depende da proporção da imagem; os atuais são mais estreitos que o da referência.

## Desvios / pedidos ao Orquestrador
- **Sidebar, backdrop e altura mínima do conteúdo** estavam fixos em 3.5rem, a altura da topbar antiga. Com a barra de 38px, a sidebar colaria 18px abaixo dela ao rolar e a gaveta no celular abriria com um vão. Troquei `3.5rem` por `var(--adm-top-h, 3.5rem)` em `.adm-side` (sticky e gaveta), `.adm-backdrop.is-open` e `.adm-main.is-gray`. A aparência e o conteúdo do menu não mudaram; só o deslocamento passou a seguir a topbar.
- Removi do `AdminTopbar.tsx` a constante `USER_INITIALS`, que deixou de ser usada porque o avatar agora é a silhueta. Acrescentei `USER_ROLE` e `LANGUAGES`.
