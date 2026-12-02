# Relatório de implementação — 2026-10-07-pontuacoes-estilo

Executado por: agente `frontend` (Claude), não pelo Antigravity (tarefa só de frontend).

## Arquivos alterados
- `src/pages/admin/Gamificacao.tsx`: cabeçalho, abas e painel; vale para as 3 abas.
- `src/pages/admin/ConfigPontuacoes.tsx`: só a marcação e uma ordenação opcional; a lógica não mudou.
- `src/pages/admin/admin.css`: só regras novas `.adm-gm-*`, num bloco no fim do arquivo. Nenhuma regra existente mudou.

`ConfigEmblemas.tsx`, `ConfigResetar.tsx`, `PageHeader.tsx`/`PageShell`, a API da loja e as outras telas não foram tocados.

## Alterações realizadas
**Cabeçalho e abas (`Gamificacao.tsx`)**
- Sem `PageShell`. Breadcrumb "Configurações / Gamificação" (o segundo em laranja) e botão de tela cheia à direita, reaproveitando as classes de Recompensas (`.adm-rc-crumbbar`, `.adm-rc-breadcrumb`, `.adm-rc-fs-btn`).
- A tela cheia usa a mesma lógica de Recompensas e da Loja: Fullscreen API no pai da página (`.adm-main`, que contém o toast), encerrada ao sair da tela.
- `<h1>` "Gamificação" só para leitor de tela.
- **Abas:** Pontuações/Emblemas/Resetar com as abas pequenas da edição da Loja (`.adm-lj-tabs`/`.adm-lj-tab`).
  - Continuam sendo **links com hash** (`href="#config-…"`), como o `AdminShell` exige, com `role="tab"`, `aria-selected` correto, `aria-controls` e foco itinerante.
  - Setas esquerda/direita, Home e End trocam o hash e mantêm o foco na aba.
  - Quebram linha se faltar espaço.
- **Painel:** branco, borda #dcdcdc de 1px, cantos de 2px, sem sombra, com as abas coladas no topo.
  - Mantém também a classe `adm-panel`, para que o conteúdo de Emblemas e Resetar continue com as regras que já usava (tabelas internas, primeira seção sem margem, padding no celular).
  - O conteúdo dessas duas abas ficou visualmente igual ao de antes (conferido com capturas antes e depois).

**Pontuações (`ConfigPontuacoes.tsx`)**
- **Seções GERAL e REGRAS DE PONTUAÇÃO:** rótulo `<h2>` pequeno em caixa alta, azul-marinho e negrito (classe `.adm-lj-ed-label` da Loja).
  - O checkbox "Habilitar gamificação" ficou com `accent-color` no laranja da marca (`--orange-600`), com o texto de ajuda logo abaixo (mesmo `aria-describedby`).
  - A dica das regras virou parágrafo cinza.
- **Tabela:** classes da tabela de Recompensas (`.adm-rc-table` dentro de `.adm-rc-table-container`), na largura toda do painel.
  - Cabeçalhos em caixa alta, negrito e escuros; linhas em texto simples com separador fino.
  - Sem chip na categoria (texto) e sem o emoji antes do nome.
  - A descrição pode quebrar linha; o resto fica em uma linha.
- **Pontos:** o campo numérico em pílula com setinhas da edição da Loja (`.adm-lj-ed-num`), seguido de "pts".
  - As setinhas somam e subtraem 5 (o mesmo `step` do campo) com mínimo 0. Elas são `tabIndex=-1`; pelo teclado valem as setas nativas do campo.
  - Rótulo acessível mantido ("Pontos para <ação>", via `<label for>` oculto).
  - Campo alterado e não salvo: borda laranja. Campo inválido: borda vermelha e `aria-invalid`, como antes.
- **Ordenação simples** em Ação, Categoria e Pontos, no padrão de Recompensas: botão no `<th>`, chevron laranja e `aria-sort` só na coluna ativa.
  - Sem clique, mantém a ordem do módulo.
  - Pontos ordena pelo valor **salvo**, para a linha não mudar de lugar enquanto se digita.
- **Rodapé:** à esquerda, a contagem em texto pequeno ("10 atividades" / "N alterações não salvas", com `aria-live="polite"`); à direita, "Salvar alterações" em pílula laranja (`.adm-lj-ed-btn.is-orange`).
  - A regra de desabilitado é a de antes: salvando, sem alterações ou com valor inválido.
  - O estilo de desabilitado (opacidade) foi acrescentado só nesta tela.
- **Lógica intacta:** salvar (`updateActivityPoints` por item, mensagens de erro), toggle (`setGamificationEnabled`, toasts), validação (inteiro maior ou igual a 0), contagem de alterações, `EmptyState` "Nenhuma atividade cadastrada" e `ModuleError`.

## Testes executados
- `npx tsc --noEmit -p .`
- Validação do CSS: `admin.css` passa no parser do PostCSS, e o CSS gerado pelo Tailwind (`@tailwindcss/node`) é válido, sem propriedade arbitrária.
- grep do padrão colchete com dois-pontos nos arquivos tocados e em `.workspace/`.
- Chrome headless via DevTools Protocol contra um Vite temporário meu em 127.0.0.1:3104 (encerrado ao final; o :3000 do usuário não foi usado). Larguras 1600 e 375, com capturas das 3 abas antes e depois.

## Resultado dos testes
- tsc: **0 erros** em Gamificacao.tsx e ConfigPontuacoes.tsx. Os 7 antigos continuam: App.tsx (2), ProfileScreen.tsx (1), RelatorioRankingAnalitico.tsx (4).
- **Em 1600 e 375 (resultados idênticos):**
  - h1 só para leitor de tela, breadcrumb "Configurações / Gamificação" e "Expandir".
  - Abas com o hash certo, `aria-selected` e `tabIndex` 0/-1.
  - Cabeçalhos: Ação / recurso, Categoria e Pontos por ação ordenáveis; Descrição da regra fixa. Sem chip e sem emoji.
  - Rótulo do campo: "Pontos para Curtidas na rede social".
  - **Alterar pontos** (digitando 15 e pela setinha de 25 para 30): 2 campos com borda laranja, "2 alterações não salvas" e Salvar habilitado.
  - Valor -5: borda vermelha, `aria-invalid=true` e Salvar desabilitado. Voltar ao valor original remove esse campo da contagem.
  - **Salvar:** toast "Pontuações salvas com sucesso!", contagem volta a "10 atividades", Salvar desabilitado e valores mantidos.
  - **Ordenação:** pontos crescente e decrescente (com `aria-sort`), ação A-Z e categoria A-Z conferidos.
  - **Gamificação:** desligar mostra "Gamificação desativada no sistema." e ligar mostra "Gamificação ativada com sucesso!"; o checkbox fica laranja (`rgb(242, 104, 13)`).
  - **Abas:** clique em Emblemas leva a `#config-emblemas` com o conteúdo de Emblemas. Seta para a direita vai a `#config-resetar` com o foco na aba; nova seta volta a Pontuações; End e Home funcionam.
  - Largura: o documento tem a largura da tela (1600/375). No celular a tabela rola dentro do painel (735/341) e a linha de abas cabe (343/343).

## Problemas encontrados
- **Corrigido durante o trabalho:** em 375px a página ganhava scroll horizontal (595px). Os rótulos `.adm-sr-only` dos campos são `position: absolute`, e como o contêiner de rolagem da tabela não era posicionado, eles escapavam do recorte e alargavam a página. Corrigi com `position: relative` no contêiner da tabela desta tela (`.adm-rc-table-container.adm-gm-bleed`).
- O mesmo risco existe em qualquer tabela com rolagem horizontal que tenha `.adm-sr-only` dentro de um contêiner não posicionado. Recompensas e Loja não têm esse caso hoje.

## Pontos que precisam de revisão
- **Abas da Gamificação:** usam o tamanho das abas da Loja (0,75rem). Ficaram bem menores que as abas antigas desta tela.
- **Pontos:** o valor agora aparece em texto escuro normal dentro da pílula. Antes era laranja e negrito; o laranja ficou para o destaque de campo alterado.
- **Setinhas sem foco de teclado:** são só para mouse/toque (como na Loja); o teclado usa as setas nativas do campo numérico.

## Desvios / pedidos ao Orquestrador
- Nenhum. O painel mantém a classe `adm-panel` (além de `adm-gm-panel`) de propósito, para não alterar o conteúdo de Emblemas e Resetar.
