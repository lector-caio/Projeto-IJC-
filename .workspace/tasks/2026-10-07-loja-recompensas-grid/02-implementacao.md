# Relatório de implementação — 2026-10-07-loja-recompensas-grid

Executado por: agente `frontend` (Claude), não pelo Antigravity (tarefa só de frontend). Inclui a ampliação "tela de edição de recompensa".

## Arquivos alterados
- `src/pages/admin/LojaCatalogo.tsx`
- `src/pages/admin/admin.css`: só regras novas `.adm-lj-*`, em dois blocos no fim do arquivo. Nenhuma regra de Recompensas, topbar, banner ou sidebar foi alterada.

`PageHeader.tsx`/`PageShell`, `adminUi.tsx` (Modal, ConfirmDialog, ImageField, SafeImg), `CarouselModal` e a API da loja não foram tocados.

## Alterações realizadas
**Grade (visão padrão "Cartões")**
- Sem `PageShell` nem painel branco: os cartões ficam direto no fundo da página.
- Breadcrumb "Configurações / Loja de recompensas", reaproveitando as classes de Recompensas (`.adm-rc-crumbbar`, `.adm-rc-breadcrumb`, `.adm-rc-fs-btn`). Os tokens que essas classes usam foram redefinidos em `.adm-lj-page`, sem mexer nas regras de Recompensas.
- `<h1>` "Loja de recompensas" só para leitor de tela.
- Botão de tela cheia igual ao de Recompensas: Fullscreen API no pai da página (`.adm-main`, que também contém o toast), encerrado ao sair da tela.
- **Barra de ferramentas:**
  - busca em pílula "Pesquisar produto…" com botão de lupa após uma divisória; filtra por nome enquanto digita, sem diferenciar acento nem caixa;
  - ordenação Nome A-Z (padrão), Nome Z-A, Menor pontuação, Maior pontuação;
  - exibição Cartões/Carrosséis. Os dois selects reaproveitam `.adm-rc-pill-select`;
  - botão "+" circular com contorno laranja. Abre um menu (`role="menu"`) com "Nova recompensa" e "Novo carrossel": o foco vai para o primeiro item, setas/Home/End navegam, Esc fecha e devolve o foco ao "+", clique fora fecha e Tab fecha.
  - Uma região `role="status"` anuncia "N produtos encontrados" durante a busca.
- **Cartões:**
  - `<li>` com um `<button>` de cartão inteiro, quadrado (`aspect-ratio: 1`), raio de 14px, imagem `SafeImg` com `fit="cover"` e degradê escuro embaixo.
  - Nome em branco, negrito, com espaçamento entre letras, uma linha com reticências.
  - Pontos em laranja, caixa alta, com `fmt` pt-BR ("2.500 PONTOS").
  - Lápis no canto superior direito: aparece no hover e no foco, e fica sempre visível em `hover: none` (telas de toque). Tem um fundo escuro translúcido para ser legível sobre fotos claras.
  - `aria-label` "Editar <nome>, <N> pontos" (mais ", esgotado" quando for o caso) e `title` com o nome completo.
  - `stock <= 0`: selo "Esgotado" e imagem apagada.
  - Grade `repeat(auto-fill, minmax(12.5rem, 1fr))` com gap de 1rem; no celular, 2 colunas.
- **Visão "Carrosséis":** os mesmos cartões em grade, agrupados por carrossel, com as ferramentas de hoje (+ Recompensa, editar carrossel, mover para cima/baixo) e a seção "Sem carrossel". Busca e ordenação valem aqui também; durante a busca, carrosséis sem resultado ficam ocultos.
- **Estados:**
  - busca sem resultado: "Nenhum produto encontrado" com botão "Limpar busca", que limpa e devolve o foco ao campo;
  - vazio geral do módulo (mantido);
  - sem recompensas na visão Cartões;
  - erro do módulo, com o mesmo cabeçalho.

**Tela de edição/criação de recompensa (substitui o `RewardModal`, que foi removido)**
- **Navegação por estado** dentro do `LojaCatalogo`, sem hash. Abre por:
  - clique no cartão ou no lápis (o lápis faz parte do botão do cartão);
  - "Nova recompensa" no menu do "+";
  - "+ Recompensa" da visão Carrosséis, já com o carrossel preenchido.
- Ao abrir: rola para o topo e põe o foco no `<h1>` ("Editar recompensa: <nome>" ou "Nova recompensa"). A barra de ferramentas e a grade dão lugar à tela de edição.
- Ao Salvar, Cancelar ou clicar em "Loja de recompensas" no breadcrumb, volta à grade com busca, ordenação e visão intactas, e o foco volta ao elemento de origem: o cartão, o "+" ou o "+ Recompensa" do carrossel. Se o cartão não existir mais (excluído), o foco vai para o "+".
- **Breadcrumb:** "Configurações / Loja de recompensas / <nome>". "Loja de recompensas" é um botão que volta à grade; o último item fica em laranja ("Nova recompensa" ao criar). A tela cheia continua à direita.
- **Abas "Geral" e "Permissões":** `role="tablist"`/`tab`/`tabpanel`, `aria-selected`, `aria-controls`, foco itinerante, setas esquerda/direita e Home/End com ativação automática. O formulário continua montado ao trocar de aba, então os valores não se perdem. "Permissões" mostra o estado vazio "Em breve: defina quais perfis podem ver e resgatar esta recompensa."
- **Aba Geral:** painel branco com o layout da imagem.
  - Imagem num quadrado de 168px com cantos arredondados. É o `ImageField` atual sem alteração (clique/teclado no quadrado, "Alterar imagem", "Remover", mesmas validações e texto de ajuda), estilizado só por CSS com escopo.
  - NOME DA RECOMPENSA: pílula na largura toda com a bandeira do Brasil (`aria-hidden`, `title="Texto em Português"`).
  - CATEGORIA: select pílula com placeholder "Escolha uma categoria", os carrosséis e "Sem carrossel (não aparece na loja)". As duas últimas opções salvam `carouselId` vazio, como antes.
  - TIPO DE RECOMPENSA: select pílula com os 3 tipos de hoje.
  - DESCRIÇÃO: textarea grande com a bandeira.
  - PONTUAÇÃO NECESSÁRIA (`cost`) e ESTOQUE (`stock`, com o texto de ajuda atual): campos numéricos em pílula com setas para cima e para baixo. As setas da tela são `tabIndex=-1`; pelo teclado valem as setas nativas do campo.
  - Rótulos em caixa alta, azul-marinho (`--navy-700`), negrito e pequenos.
  - Rodapé: "Excluir produto" (pílula laranja com lixeira, só ao editar), "Salvar" (pílula laranja) e "Cancelar" (pílula cinza clara).
- **Lógica:** reaproveitada do `RewardModal` sem mudar as regras:
  - mesmo estado inicial e mesma validação, com as mesmas mensagens por campo;
  - `formError`, mesma chamada `updateReward`/`addReward`, `requiresShipping: true` para físico e os mesmos toasts.
  - Campos inválidos também ganham borda vermelha.
- **Excluir:** abre o `ConfirmDialog` atual. Cancelar volta à edição, com o foco no "Excluir produto" pelo próprio Modal. Confirmar exclui, volta à grade e mostra o toast.
- **Celular:** imagem em cima, campos empilhados, os dois numéricos lado a lado, "Excluir produto" em linha inteira e Salvar/Cancelar dividindo a linha de baixo.

## Testes executados
- `npx tsc --noEmit -p .`
- Validação do CSS: `admin.css` passa no parser do PostCSS, e o CSS gerado pelo Tailwind (via `@tailwindcss/node`) é válido, sem propriedade arbitrária.
- grep do padrão colchete com dois-pontos nos arquivos tocados e em `.workspace/`.
- Chrome headless via DevTools Protocol contra um Vite temporário meu em 127.0.0.1:3103 (encerrado ao final; o :3000 do usuário não foi tocado). Larguras 1920, 1440, 375 e 320; telas `#loja` e `#rel-resgates` (regressão).

## Resultado dos testes
- tsc: **0 erros em `LojaCatalogo.tsx`**. Os 7 antigos continuam: App.tsx (2), ProfileScreen.tsx (1), RelatorioRankingAnalitico.tsx (4).
- **Grade:**
  - 9 cartões quadrados (221x221 em 1440), raio de 14px, imagem com `cover`;
  - 7 colunas em 1920, 5 em 1440 e 2 em 375/320;
  - sem scroll horizontal da página; a barra de ferramentas não transborda em 375/320.
- **Busca:** "caneca" encontra 1; "GARRAFA termica" encontra "Garrafa Térmica 500ml"; "zzzz" mostra "Nenhum produto encontrado"; "Limpar busca" restaura os 9 e foca o campo.
- **Ordenação:** as 4 opções conferidas (pontos crescente e decrescente com separador pt-BR; nomes A-Z e Z-A).
- **Menu "+":**
  - abre com o foco em "Nova recompensa"; seta para baixo vai a "Novo carrossel";
  - Esc fecha e devolve o foco ao "+"; Enter abre; clique fora fecha;
  - "Novo carrossel" abre o `CarouselModal`.
- **Lápis:** oculto em repouso; visível no foco por teclado, no hover e com emulação de toque (`hover: none`).
- **Visão Carrosséis:**
  - 3 grupos; editar carrossel abre o `CarouselModal` preenchido;
  - mover para baixo e para cima reordena;
  - busca filtra por grupo.
- **Edição, em 1440 e em 375, com resultados idênticos:**
  - **Abrir pelo cartão:** rola ao topo (`scrollY=0`), foco no h1, breadcrumb "Configurações / Loja de recompensas / Caneca Lector", campos preenchidos, 2 bandeiras e o texto de ajuda do estoque.
  - **Abas pelo teclado:** seta para a direita seleciona e foca "Permissões" e mostra o estado vazio; seta para a esquerda volta a "Geral" com o nome preservado.
  - **Campo numérico:** a seta da tela soma 1 (700 para 701).
  - **Trocar a imagem:** o upload de um PNG gera a prévia (data URL) e aparecem "Alterar imagem"/"Remover".
  - **Editar e salvar** (nome, custo e imagem): toast "Recompensa atualizada!", a grade mostra "777 PONTOS" com a nova imagem e o foco volta ao cartão.
  - **Cancelar:** descarta a alteração e o foco volta ao cartão. O botão "Loja de recompensas" do breadcrumb também volta e devolve o foco.
  - **Nova recompensa:** breadcrumb "…/ Nova recompensa", sem "Excluir produto", categoria no placeholder. Salvar vazio mostra os 3 erros de campo com borda vermelha.
  - **Criar:** toast "Recompensa criada com sucesso!", o cartão aparece com "1.250 PONTOS" e o foco volta ao "+".
  - **Excluir:**
    - o `ConfirmDialog` abre;
    - Cancelar volta à edição com o foco em "Excluir produto";
    - Excluir volta à grade com o toast "Recompensa excluída com sucesso!", o cartão some e o foco vai para o "+".
  - **"+ Recompensa" na visão Carrosséis:** já vem com o carrossel certo; ao cancelar, a visão continua "Carrosséis" e o foco volta ao botão.
- **Regressão em `#rel-resgates`:** breadcrumb e pílulas iguais a antes (160x42), 8 linhas.

## Problemas encontrados
- Nenhum bloqueante.

## Pontos que precisam de revisão
- **Tipo editável:** a regra atual (do `RewardModal`) é que o tipo é sempre editável, então ele continua habilitado. A referência mostra o campo desabilitado em cinza; o estilo de desabilitado já está pronto no CSS, caso a regra mude.
- **Categoria:** "Escolha uma categoria" é placeholder (não selecionável). "Sem carrossel" é uma opção explícita. As duas salvam `carouselId` vazio, como o antigo "Nenhum (não distribuído)".
- **ImageField reaproveitado:** o texto de ajuda e os botões "Alterar imagem"/"Remover" aparecem abaixo do quadrado, então a coluna da imagem fica mais alta que na referência.
- **Busca mais larga:** 12rem, para o placeholder caber; na referência fica cortado.
- **Fundo da página:** segue #fbfbfb (escolha do usuário), e não o #ececec da imagem.
- **Laranja:** o da marca (`--orange-600`); nos pontos dos cartões, `--orange-500`, para contraste sobre o degradê escuro.
- **Lápis:** tem um círculo escuro translúcido para não sumir sobre fotos claras; na referência é só o traço.
- **Celular:** o breadcrumb da edição quebra em duas linhas.
- **Saída sem aviso:** sair da edição por Cancelar ou pelo breadcrumb descarta alterações não salvas sem perguntar, como o modal fazia.

## Desvios / pedidos ao Orquestrador
- O `RewardModal` foi removido (substituído pela tela de edição, conforme a ampliação). O `ConfirmDialog` de exclusão agora, ao cancelar, só fecha o diálogo; a tela de edição continua aberta por baixo.
- Sem outros desvios.
