# Relatório de implementação — sidebar-admin-identico

Executado por: `frontend` (Claude). Data: 2026-10-13.

## Arquivos alterados
- `src/pages/admin/AdminSidebar.tsx`: reescrito.
- `src/pages/admin/admin.css`: só regras do sidebar.
  - Bloco `.adm-side` / `.adm-sb-*` (era a linha 175 em diante) substituído.
  - `.adm-side` ajustado na media query da gaveta (`max-width: 1023px`), mais um bloco novo `max-width: 767px`.
  - Removidas regras antigas que ficaram sem uso: `.adm-sb-gbtn.is-mock*`, `.adm-sb-item-ico`, `.adm-sb-gbtn.is-vitrines-active`.
  - O bloco de tokens `--adm-*` / `--adm-sb-*` em `.adm-root` continua igual, porque `--adm-sb-line-soft`, `--adm-navy` e `--adm-orange` são usados fora do sidebar. Só o comentário dele mudou.

Não foram alterados AdminShell, topbar, banner nem o conteúdo. A interface `AdminSidebarProps` (`activeId`, `open`) e o `id="adm-side"` usado pelo `aria-controls` do hambúrguer continuam iguais.

## Alterações realizadas
- **Estrutura igual à do `#sidenav`**:
  - 14 itens de 1º nível, na ordem e com os ícones lector-icons do plano.
  - Cada item tem ícone de 24px, rótulo com `margin-left` de 10px, `icon-spyglass` (aparece só no item ativo) e `icon-tip`.
  - Largura de 220px, `padding-top` de 5px, borda direita `1px #ddd`, fundo branco, fonte Inter 13px na cor `#101828`.
- **Item ativo**:
  - Fundo `rgba(0,0,0,.25)` com `border-right` de 5px em `#ff8738`.
  - Ícone, rótulo e seta em `#003a75`.
  - A seta fica girada 180° quando o submenu está fechado e volta a 0° quando ele abre (`.5s cubic-bezier(0,1.12,0,1)`).
  - Hover só na seta, com fundo `#ccc`.
- **Item inativo**:
  - Hover igual ao da referência: fundo `#ddd` com o efeito de gradiente `left/15000%`, transição de .8s e barra `#003a75`.
  - No `:active`, aplica `rgba(0,0,0,.25)` com a barra laranja.
- **Submenus funcionais**:
  - Cadastros: "Usuários e Aprovações" (`#usuarios`).
  - Configurações: "Gamificação" (`#config-pontuacoes`, que fica ativo também em emblemas e resetar) e "Loja de recompensas" (`#loja`).
  - Relatórios, em árvore: grupo "Gamificação e Recompensas" com ícone `icon-minus`/`icon-plus`, cor `#888`, 13px. Filhos: `#rel-ranking`, `#rel-alvos`, `#rel-resets` e `#rel-resgates`, com texto começando em x≈43px.
- **Visual dos submenus**:
  - Fundo `rgba(60,60,60,.25)`.
  - Submenu plano: `padding-top` 1px, `margin-bottom` 10px, linhas com 12px de fonte, peso 400, cor `#737373` e `padding 0 5px 0 25px`.
  - Árvore: `padding-bottom` 10px.
  - Hover: `#969696` com texto branco.
  - Item ativo/selecionado: `rgba(0,0,0,.25)`, `#003a75`, peso 600.
- **Abertura dos submenus**:
  - O item de 1º nível que contém a seção ativa fica ativo e com o submenu aberto por padrão.
  - Quando o item ativo muda (troca de hash), o submenu volta a abrir.
  - Item funcional inativo é um link para a 1ª seção do submenu.
- **Rodapé**:
  - Texto "Lector Live © 2026 - v2.0" em Inter 300 10px, com `padding 20px 40px`.
  - Fica sobre os itens com o degradê branco da referência (`box-shadow 0 0 10px 10px #fff`).
- **Botão de recolher**:
  - 50x35px, fundo `#ff8738`, `radius 10px 0 0 10px`, `padding 0 5px`.
  - Ícone `icon-left-collapse` de 30px em branco.
  - Fica encostado à direita e a 25px do fundo, como o `.nav-retract`.
- **Recolhido (desktop)**:
  - A largura passa a 50px (o `--sidenav-width` do estado RETRACTED da referência), com transição de .4s.
  - Rótulo, lupa, seta, submenus e rodapé ficam ocultos.
  - Cada item fica com `padding 10px` e centralizado.
  - O item ativo mantém o fundo e a barra laranja.
  - O botão fica sem raio e mostra `icon-left-expand`.
- **Gaveta mobile (<1024px)**: mantida (`open` controla a classe `is-open`). O botão de recolher fica oculto, porque recolher só existe no desktop.
- **Acessibilidade**:
  - `nav` com `aria-label`.
  - Item ativo é um `button` com `aria-expanded` e `aria-controls`; o grupo da árvore também tem `aria-expanded`.
  - `aria-current="page"` no subitem ativo.
  - Itens sem tela usam `aria-disabled`.
  - `aria-label`/`title` nos itens, para continuarem nomeados quando estão recolhidos.
  - Foco visível em `#003a75` com `outline-offset: -2px`, para o contorno não ser cortado pelo `overflow`.
  - Transições desligadas com `prefers-reduced-motion`.

Fonte das medidas: o `01-plano.md`. Também consultei o CSS público da referência (`hml.lector.live/dist/202610091111/dist.min.css`, regras `[sidenav]`, `.sideitem`, `[menuItem]`, `.sub-menu`, `.treeview`, `.footer`, `.nav-retract` e `#sidenavPin`) para confirmar hover, `:active`, estado recolhido, rodapé e botão. A UI 2026 só troca `--font-color` para `#101828`.

## Testes executados
```
npm run lint            # tsc --noEmit
npx vite build --outDir <scratchpad>/dist --emptyOutDir   # validar que o CSS compila e é minificado (saída descartada)
tsc --noEmit num worktree limpo do HEAD                   # confirmar que os erros do lint já existiam
```

## Resultado dos testes
- `npm run lint`: **falha (exit 2) com 7 erros, todos de antes desta tarefa e em outros arquivos**:
  - `src/App.tsx`: 2 erros (prop `key`).
  - `src/components/screens/ProfileScreen.tsx`: 1 erro (prop `key`).
  - `src/pages/admin/RelatorioRankingAnalitico.tsx`: 4 erros (tipo `never`).
  - O mesmo conjunto de 7 erros aparece no HEAD limpo (`286bbfe`).
  - **Nenhum erro em `AdminSidebar.tsx` nem em `AdminShell.tsx`.**
- `vite build`: passou (`✓ built`). As regras do sidebar estão no CSS gerado, incluindo o hover com `left / 15000%`.
- Não verifiquei visualmente: o Orquestrador vai conferir no navegador, conforme combinado.

## Problemas encontrados
- O sidebar é `sticky` logo abaixo do banner (148px no desktop). Com rodapé e botão em `position: absolute`, os dois ficariam abaixo da dobra até a página rolar 148px. Isso já acontecia com o rodapé antigo.
  - **Correção aplicada (só no CSS do sidebar, ≥1024px)**: rodapé e botão passaram a `position: fixed`, presos ao fim da janela em x=0, que é onde o sidebar sempre está.
  - Assim o botão laranja fica sempre visível, como no sidenav fixo da referência.
  - O botão anima o `left` junto com a largura ao recolher.

## Pontos que precisam de revisão
1. **Altura dos itens por largura de tela**: segui os breakpoints do CSS da referência em vez de fixar os 32px medidos em 1159px.
   - ≥1200px: item de 36px e linha de submenu de 28px.
   - 768–1199px: 32px e 21,3px. É o que foi medido.
   - <768px: 42px e 28px, com fonte de 16px no item.
   - Ao comparar com a referência, use a mesma largura de janela.
2. **Árvore de Relatórios**: o texto do grupo começa em x≈19px (ícone +/− de 10px mais 4px de margem), sem o `margin-left: -6px` do plano, que encavalaria o texto sobre o ícone. Os filhos ficam em x≈43px, como especificado. Vale conferir no print.
3. O hover dos subitens (`#969696` com texto branco) é o da referência e tem contraste baixo, mas é um estado transitório.

## Desvios / pedidos ao Orquestrador
- **Clique no item ativo**: na referência, a linha ativa tem `pointer-events: none` e só a seta abre e fecha. Aqui a linha inteira é um `button` que alterna o submenu (mais acessível e com área de clique maior); o hover da seta continua igual.
- **Recolhido**: clicar no ícone do item ativo expande a barra e abre o submenu. Não reproduzi o estado "OPEN" da referência (overlay ao passar o mouse com a barra recolhida), porque o plano não pede.
- **Itens sem tela**: sem hover e com cursor padrão, seguindo a convenção do projeto ("inertes"). A referência mostra hover em todos os itens.
- **Hover sobre o subitem já ativo**: não muda o visual. Na referência escurece e o texto azul fica com contraste ruim.
- **Gaveta mobile**: fechada, recebe `visibility: hidden`, então os links escondidos não entram mais no Tab. Aberta, o comportamento é o mesmo de antes.
- **Abaixo de 768px**, como na referência: gaveta com 80vw, itens de 42px/16px e rodapé oculto.
- **Botão de recolher**: no hover escurece um pouco o laranja (a referência não tem hover). Ele fica oculto abaixo de 1024px.
- Mudanças fora do escopo: nenhuma.
