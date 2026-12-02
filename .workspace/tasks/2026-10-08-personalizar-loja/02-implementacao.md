# Relatório de implementação — personalizar-loja

> Fase 1 (camada de dados). A pedido do usuário, implementada pelo Orquestrador (Claude) no lugar do Antigravity, seguindo `.agent/workflows/implementar-plano.md` e `AGENTS.md`.

## Arquivos alterados
- `public/loja-recompensas.js`
- `src/types/loja-recompensas.d.ts`

## Alterações realizadas

**Constantes e helpers (`public/loja-recompensas.js`)**
- Constantes da personalização (D1), regex de cor e allowlists do rich text. Ficam no topo do módulo porque `loadState()` já as usa na carga inicial.
- Além do plano, mais dois limites: título de carrossel (80) e descrição de carrossel (200). Também saem em `getStoreConfigLimits()`.
- Helpers internos: `escapeHtmlText`, `escapeAttr`, `isCssSafeUrl`, `uniqueBlockId`, `syncCarouselBlocksOrder`, `safeHref`, `safeStyle`, `richTextHasVisibleText`, `validateStoreImage`, `defaultStoreTheme`, `defaultStoreCard`, `deriveDefaultStoreConfig` e `normalizeLoadedStoreConfig`.

**Gravação**
- `writeStorageRaw` agora retorna boolean e tem o gancho privado `failNextWrite`, usado só no teste. Os chamadores atuais não mudam.
- `commitState(next)` faz a gravação atômica: se o navegador recusar a escrita, devolve o espelho em memória ao estado anterior e retorna `false`.

**Estado salvo**
- `getSeedData()` passa a ter `storeConfig: null`.
- `loadState()` passa a incluir `merged.storeConfig = normalizeLoadedStoreConfig(...)`. A carga é tolerante: não lança erro, não grava e descarta blocos inválidos ou que apontam para carrossel inexistente.

**API pública**
- `getStoreConfig()`: sem personalização, devolve o padrão derivado (um bloco por carrossel); com personalização, devolve a configuração com `customized: true`.
- `saveStoreConfig(input)`:
  - valida na ordem: nome → idiomas → capa → cores → cartão padrão → blocos → tamanho total;
  - aplica sobre `clone(state)`, nesta sequência: rascunhos de carrossel (cria ou atualiza), membros, reordenação I2, `storeConfig` normalizado e `commitState`;
  - tudo ou nada.
- `resetStoreConfig()`, `sanitizeRichText(html)`, `isValidColor(value)` e `getStoreConfigLimits()`.
- `sanitizeRichText`:
  - lê o HTML com `DOMParser`, num documento inerte, e reconstrói a saída como string, por allowlist;
  - aceita `href` só para https, http, mailto, `/` e `#`; links http(s) ganham `target="_blank" rel="noopener noreferrer"`;
  - em `style`, mantém só `color`, `background-color` e `text-align`;
  - sem `DOMParser` (Node), devolve o texto escapado.

**Carrosséis existentes**
- `addCarousel`: com a loja personalizada, acrescenta um bloco carrossel no fim se houver espaço (I3).
- `deleteCarousel`: remove os blocos que apontam para o carrossel apagado (I1).
- `moveCarousel`: reordena os blocos carrossel junto com os carrosséis (I2).

**Autoteste e exportação**
- `_selfTest`: testes 10 a 17 do plano. `failNextWrite` é zerado no `finally`.
- Os 6 métodos novos foram exportados no `api`, e o comentário de cabeçalho foi atualizado.

**Tipos (`src/types/loja-recompensas.d.ts`)**
- Tipos novos: `LojaBannerRatio`, `LojaStoreTheme`, `LojaStoreDefaultCard`, `LojaStoreBlock`, `LojaStoreConfig`, `LojaStoreCarouselDraft`, `LojaStoreBlockInput`, `LojaStoreConfigInput` e `LojaStoreLimits`.
- Os 6 métodos entram como opcionais em `LojaRecompensasApi`. Os tipos existentes não mudaram.

## Testes executados
- `node --check public/loja-recompensas.js`
- `node --input-type=module -e "await import('./public/loja-recompensas.js'); const r = globalThis.LojaRecompensas._selfTest(); console.log(r.passedCount + '/' + r.total); process.exit(r.passed ? 0 : 1)"`
- `npm run lint` (tsc --noEmit)
- `npm run build`
- No navegador, em `http://localhost:3000/admin.html` (dev server :3000):
  - `LojaRecompensas._selfTest()`;
  - `sanitizeRichText` com os exemplos do plano;
  - conferência de que o localStorage real ficou igual antes e depois do teste.

## Resultado dos testes
- **Node:** 17/17 e saída 0. Os 9 testes antigos continuam passando com os mesmos números.
- **Navegador:** 17/17. O localStorage real ficou intacto e `getStoreConfig().customized` continua `false`.
  - `sanitizeRichText('<p onclick="x">a<script>b</script></p>')` → `<p>a</p>`.
  - `<img onerror>`, `href="javascript:..."` e `position: fixed` são removidos. O link https recebe `target`/`rel`, e `color` e `text-align` são mantidos.
- **`npm run lint`:** 7 erros, todos antigos e em outros arquivos (`App.tsx`, `ProfileScreen.tsx`, `RelatorioRankingAnalitico.tsx`). Nenhum em `src/types/loja-recompensas.d.ts`.
- **`npm run build`:** concluído (`✓ built in 3.15s`). O único aviso é o de tamanho de chunk, que já existia.
- **Regra do Tailwind:** nenhum colchete com dois-pontos dentro nos 2 arquivos (grep). O CSS do dev server continua respondendo 200.

## Problemas encontrados
- Nenhum bloqueante.
- No Node, o rich text é salvo como texto escapado, porque não há `DOMParser`. Se o mesmo HTML for salvo várias vezes no Node, o escape se acumula. Isso não acontece no navegador, onde a sanitização devolve HTML válido e estável.

## Pontos que precisam de revisão
- **Ordem das validações de bloco:** um id repetido é recusado; um id ausente é gerado depois da validação, para não colidir com ids informados mais adiante na lista.
- **Rascunho com `carouselId` inexistente:** é recusado com "carrossel não encontrado", em vez de criar um carrossel novo.
- **Idiomas:** lista vazia ou ausente vira `pt-BR`; qualquer outro idioma é recusado.
- **`isValidColor`:** aceita qualquer nome de 3 a 20 letras, inclusive `inherit` e `initial`. São inofensivos como valor de variável CSS. A loja do aluno ainda filtra com `CSS.supports` (Fase 3).
- **`normalizeLoadedStoreConfig`:** não re-sanitiza o rich text ao carregar. A sanitização obrigatória fica na saída, ou seja, na loja do aluno (Fase 3, D6).

## Desvios / pedidos ao Orquestrador
- **Quem implementou:** o Orquestrador, a pedido do usuário (no lugar do Antigravity).
- **Acréscimos à API:** `maxCarouselTitleChars` e `maxCarouselDescriptionChars` em `getStoreConfigLimits()` e em `LojaStoreLimits`, para a interface não duplicar esses números.
- **Tipo `LojaStoreBlockInput`:** o `id` ficou opcional também em banner e rich text, porque o módulo gera o id quando ele falta.

---

## Rodada 2 — correções do `03-revisao.md`

### Arquivos alterados
- `src/types/loja-recompensas.d.ts`
- `public/loja-recompensas.js`

### Alterações realizadas
- **Bloqueante:** `LojaStoreBlockInput` passa a declarar os três membros explicitamente: banner com `ratio` e `images`, richtext com `html` e carousel. Todos com `id?: string`. O `Omit` sobre a união, que apagava os campos, saiu.
- **Menor:** novo helper `isLoadableStoreImage`, que aplica `validateImageString(src, false)` e `isCssSafeUrl`. `normalizeLoadedStoreConfig` passa a usá-lo na capa e nas imagens de banner. A carga continua tolerante: não lança erro e não grava.

### Testes executados
- `npx tsc --noEmit --strict` num arquivo temporário (já removido) que monta os quatro formatos de `LojaStoreBlockInput`: banner, richtext, carrossel por referência e carrossel com rascunho. Ele também acessa `ratio`, `images` e `html` depois de checar `type`, e monta um `LojaStoreConfigInput` completo.
- Autoteste no Node (mesmo comando da rodada 1).
- Carga de um localStorage adulterado no Node: capa `javascript:alert(1)` e banner com `vbscript:x`, `data:text/html,abc` e `/images/ok.png`.
- `npm run lint`.

### Resultado dos testes
- `tsc --strict`: saída 0, sem erros.
- Autoteste: 17/17.
- Carga adulterada: a capa vira `""` e o banner fica só com `/images/ok.png`.
- `npm run lint`: os mesmos 7 erros antigos, em outros arquivos.

### Desvios / pedidos ao Orquestrador
- Nenhum.

---

## Fase 3 — loja do aluno (frontend)

### Arquivos alterados
- `minha-area.html` (só o bloco CSS `.lj-*` e o corpo de `initLoja()`; o hero `#lj-hero-banner` é alterado só via JS)

### Alterações realizadas

**CSS (logo depois de `.lj-clean-status.is-pending`)**
- `.lj-themed ...`: cores dos cartões, nome, descrição e títulos (`.lj-heading-main`, `.lj-cat-title`, `.lj-block-title`) via `--ljt-*`. Todo fallback repete o valor padrão. O hover do cartão continua laranja e o preço também.
- `.lj-themed.lj-has-bg`: fundo do painel com cantos arredondados e respiro interno.
- `.lj-themed .lj-clean-img-wrap.is-cover img`: imagem "Preencher" do cartão padrão.
- No celular (até 639px), só no modo personalizado, busca e filtro quebram linha. Sem isso o select passava da borda do painel colorido.
- `.lj-themed-hero` / `.has-cover`: hero com nome longo (altura automática) e capa (`background-size: cover`, 7,5rem no celular e 10rem a partir de 768px, véu escuro à esquerda e sombra no texto para o título branco continuar legível).
- `.lj-blocks`, `.lj-block*`: página inicial, título e descrição de carrossel e banner. O banner usa uma faixa com scroll-snap (sem JS). A largura de cada imagem é limitada para a altura não passar de 22rem (26rem a partir de 1024px). Com mais de uma imagem, a próxima aparece pela borda (88%). Uma imagem sozinha estreita fica centralizada.
- `.lj-richtext`: parágrafos, títulos h2 a h4, listas (com marcador explícito, porque o preflight do Tailwind zera), citação, links, `hr`.

**JS (dentro de `initLoja`)**
- `readStoreConfig(A)` devolve a config só quando `customized === true`; caso contrário, ou se `getStoreConfig` não existir ou lançar erro, devolve `null` = loja padrão.
- `applyStoreConfig(A, cfg, carousels)`, chamado em `render()` antes de `renderCatalog`:
  - `applyTheme`: cada cor passa em `A.isValidColor` **e** em `CSS.supports('color', v)` antes de virar variável em `#panel-loja`. Liga `lj-themed` e `lj-has-bg`. Sem personalização, remove as variáveis, as classes e o atributo `style` vazio.
  - `applyHero`: título = `cfg.name` ou "Loja de Recompensas" (via `textContent`). A capa só entra em `url("...")` depois de `safeImgUrl`: recusa aspas, parênteses, barra invertida, espaços, `<` e `>`, e aceita só `/`, `http(s)://` e `data:image/`. Sem capa, limpa o estilo inline e a classe.
  - `syncFilter`: no modo personalizado, recria as opções com `new Option` ("Página inicial", "Todos os brindes" e um item por carrossel). Na primeira vez abre em "Página inicial" e só recria quando a lista de carrosséis muda. Se a opção escolhida sumir, volta para "Página inicial". Fora do modo personalizado, restaura o HTML original das 4 opções e "Brindes Físicos", só se tiverem sido trocadas.
- `renderCatalog(..., cfg)`: com `home` e sem busca, chama `renderBlocks`. Com busca, `home` vira `all`. Os títulos no modo personalizado usam o nome do carrossel. Na visão "Todos", o título do grupo vira `.lj-block-title` (para receber a cor de títulos) só no modo personalizado. Sem `cfg`, o código e o HTML são os de antes.
- `renderBlocks`, na ordem de `cfg.blocks`:
  - **banner:** `section.lj-block--banner` com `aria-label="Banner"`. Cada imagem vai num `figure` com `aspect-ratio: W / H` (convertido de `16x9` em tempo de execução) e `img` com `src` escapado, `alt=""` e `loading="lazy"`. Com mais de uma imagem, a faixa recebe `tabindex="0"` e rótulo, para rolar pelo teclado.
  - **carousel:** é pulado se o carrossel não existir ou estiver vazio. Título (se marcado) com `aria-labelledby` e descrição (se marcada e existir).
  - **richtext:** sempre `A.sanitizeRichText(block.html)` na saída. Sem o sanitizador do módulo, o bloco não é exibido.
  - **Nenhum bloco visível:** `.lj-state` com "A página inicial ainda não tem itens. Use o filtro para ver todos os brindes."
- `cardHTML(r, user, orders, opts)`: `opts` só no modo personalizado. Esconde a descrição e liga `is-cover`. Sem `opts`, o HTML é idêntico ao de antes.

### Testes executados
Playwright (Chromium headless) contra o dev server em `http://localhost:3000/minha-area.html#loja`, em 1440 e 375px. O tour da Lívia foi marcado como visto só no navegador de teste. Os scripts ficaram no scratchpad, fora do projeto.
- **Sem personalização:** a versão do git (`HEAD`) e a atual foram servidas do mesmo jeito. Comparei os estilos computados de 393 elementos (hero e painel) e os pixels do screenshot, com o filtro padrão e com "Todos os brindes". Também comparei `outerHTML` do hero, atributos do painel, select, título e HTML do catálogo contra o baseline tirado antes da mudança.
- **Personalizado via `saveStoreConfig`** (item 3 do aceite, lado do aluno): nome "Loja Lector", capa PNG pequena, cores de cartão, borda, fonte, fonte secundária e títulos (com e sem cor de fundo), cartão padrão (descrição oculta e "Preencher"), banner 21x9 com 2 imagens, rich text com negrito, itálico, link, lista e citação, e os 3 carrosséis de `getStoreConfig().blocks` em ordem invertida.
- **Sincronização entre abas:** salvar numa aba e conferir a outra aba da loja sem recarregar.
- **Filtro e busca:** "Todos", um carrossel, "Página inicial" + busca, carrossel excluído na outra aba com a opção selecionada, e página inicial sem blocos.
- **XSS (item 7, parte do aluno):** injetei direto no localStorage e recarreguei:
  - rich text com `img onerror`, `script`, `href="javascript:"`, `onclick`, `position:fixed` e `svg onload`;
  - banner com `javascript:` e com `src` contendo aspas e `onerror`;
  - capa que tenta fechar o `url("...")`;
  - nome com HTML;
  - cores `red;background:url(...)` e `var(--x)`.
- **Proporções extremas** (6x1, 9x21 com 3 imagens, 1x1): medi tamanhos e overflow da página, e testei foco e seta para a direita na faixa.
- **Restaurar (item 10):** `resetStoreConfig()` na outra aba e comparação da aba do aluno com o baseline.
- `npm run build` e grep de colchete com dois-pontos nas linhas adicionadas.

### Resultado dos testes
- **Item 1 (sem personalização):** 0 diferenças de estilo computado e screenshots idênticos pixel a pixel, nas duas larguras e nas duas visões. Hero, painel, select, título e catálogo idênticos ao baseline.
- **Item 3:** sem recarregar, o hero mostra "Loja Lector" sobre a capa, o filtro abre em "Página inicial" e os blocos aparecem na ordem salva (banner, Cursos e Trilhas, rich text, Vouchers, Brindes Físicos), com as cores aplicadas. O filtro lista os carrosséis na nova ordem (I2).
- **Filtro e busca:**
  - "Todos" mostra 3 grupos, com título themável;
  - um carrossel mostra a grade com o nome do carrossel;
  - "Página inicial" + busca vira "Todos os brindes" (1 resultado para "caneca") e, ao limpar, volta aos blocos;
  - com o carrossel selecionado excluído, volta para "Página inicial" e a opção sai da lista;
  - sem blocos, aparece o estado vazio.
- **Item 7 (aluno):** nenhum alerta ou diálogo. O rich text saiu `<a>x</a><p style="color: red">ok</p>`, sem `img`, `script`, `svg`, `on*` nem `javascript:`. O banner ficou só com a imagem válida. A capa foi descartada (nenhum `style` no hero). O nome aparece como texto literal. As duas cores inválidas não viraram variável.
- **Proporções:** em 1440, 6x1 ficou 1344×224 e 1x1 ficou 416×416 centralizado. Em 375, a faixa 9x21 rola e a seta para a direita move 134px, com contorno de foco visível. A página não ganha overflow horizontal no modo personalizado.
- **Item 10:** depois do `resetStoreConfig()` na outra aba, a aba do aluno volta, sem recarregar, com o DOM idêntico ao original (hero, atributos do painel, select, título e catálogo).
- **`npm run build`:** concluído. O único aviso é o de tamanho de chunk, que já existia. Nenhum aviso de CSS.
- **Grep de colchete com dois-pontos:** nenhuma ocorrência no diff de `minha-area.html` nem nos `.md` da tarefa.

### Problemas encontrados
- **Já existia, fora do escopo, não corrigido:** `initLoja` chama `updateArrows`, que não existe, no `resize` e no `scroll` de `.lj-track`. Isso gera `ReferenceError` no console a cada redimensionamento. Apareceu em todos os testes, inclusive no baseline.
- **Já existia:** em 375px, sem personalização, a página tem overflow horizontal de cerca de 68px, porque busca (min-width 220px) e select ficam lado a lado. Corrigi só no modo personalizado (`.lj-themed`), para não mudar o visual padrão.

### Pontos que precisam de revisão
- **Imagens do banner com `alt=""`:** tratadas como decorativas, porque o editor não coleta texto alternativo. Se o banner levar informação (ex.: promoção com texto na imagem), vale pedir um alt por imagem no admin, numa fase futura.
- **Faixa de banner com várias imagens que cabem sem rolar** (ex.: 3 retratos 9x21 no desktop): continua com `tabindex="0"`, um ponto de tabulação sem rolagem. É inofensivo; evitar exigiria medir o layout em JS.
- **Re-render:** como no comportamento já existente, cada `render()` (resgate, outra aba) recria o catálogo e a rolagem horizontal dos carrosséis e banners volta ao início.
- **Imagem do cartão:** a área da imagem continua branca mesmo com cor de fundo de cartão, porque as fotos de produto têm fundo branco.
- **Links do rich text:** laranja escuro por padrão. Com "cor da fonte" definida, usam essa cor e mantêm o sublinhado laranja, para continuarem legíveis em fundos escuros.

### Desvios / pedidos ao Orquestrador
- **Classe do hero:** as regras do hero usam a classe `lj-themed-hero`, além de `has-cover`, para ficar dentro dos prefixos permitidos.
- **Busca e filtro no celular:** o ajuste de quebra de linha (só `.lj-themed`) não estava no plano. Foi necessário porque, com cor de fundo, o select vazava visivelmente do painel.
- Fora isso, nenhum.

---

## Fase 2 — admin (frontend)

### Arquivos alterados
- `src/pages/admin/LojaCatalogo.tsx`
- `src/pages/admin/adminUi.tsx`
- `src/pages/admin/admin.css`
- novos: `src/pages/admin/lojaUi.tsx`, `src/pages/admin/LojaCarouselModal.tsx`, `src/pages/admin/RichTextEditor.tsx` e `src/pages/admin/LojaPersonalizar.tsx`

Não foram tocados: `public/loja-recompensas.js`, `src/types/loja-recompensas.d.ts` e `minha-area.html`.

### Alterações realizadas

**`lojaUi.tsx` (passo 10)**
- Recebe de `LojaCatalogo.tsx`, sem mudar comportamento: `Icon`, `BrFlag`, `TYPE_LABEL`/`typeLabel`, `CHEVRON`, `CHEVRON_UP`, `EDIT` e `SEARCH`.
- Ícones compartilhados novos (`PLUS`, `TRASH`, `IMAGE`) e dois helpers de proporção: `ratioParts('16x9')` e `ratioLabel('16x9')`. O texto "16:9" é montado em tempo de execução.

**`adminUi.tsx` (passo 11)**
- `Modal` aceita `size="xl"` e a prop opcional `className`, que permite variar o visual sem mexer nos outros modais.
- No Esc, `Modal` ignora o evento quando o foco está dentro de `[data-modal-esc="local"]`. Assim, a lista aberta do combobox e o campo de link do rich text fecham sozinhos, sem fechar o modal.
- `prepareImage(file, maxSide, maxBytes = MAX_IMAGE_BYTES)`: a mensagem de erro cita o limite usado. As chamadas atuais não mudam.

**`LojaCarouselModal.tsx` (passo 12, ref-3)**
- Modal `xl` com o título "Criar Carrossel" ou "Editar Carrossel" em azul-marinho.
- Campos TÍTULO e DESCRIÇÃO em pílula cinza com a bandeira.
- **Faixa laranja-clara de seleção:**
  - select de tipo: Brinde físico, Voucher, Trilha / Curso ou Todos os tipos;
  - combobox ARIA com lista filtrada (setas, Enter e Esc);
  - botão "Adicionar".
- **Tabela TIPO / NOME / AÇÕES:**
  - estado vazio "Nenhuma recompensa adicionada";
  - nota "Será movida de “X”" quando a recompensa já está em outro carrossel.
- **`variant="direct"`:** usada na visão Carrosséis e no "+ › Novo carrossel". Mantém a mesma gravação imediata de antes e o "Excluir carrossel". Não mostra os checkboxes.
- **`variant="draft"`:** usada no editor. Mostra os checkboxes Título/Descrição, que vêm marcados num carrossel novo. Devolve o rascunho por `onSubmit` sem tocar no módulo.
  - Ao criar, se houver carrosséis fora da página inicial, aparece o select "Carrossel" ("Novo carrossel" ou um existente). Assim, um carrossel removido da página inicial pode voltar para ela.

**`RichTextEditor.tsx` (passo 13, ref-5)**
- `contentEditable` com `role="textbox"`, mais `execCommand`. A barra tem duas linhas, os grupos da ref-5 e só os botões que funcionam (decisão 1):
  - desfazer e refazer;
  - link (campo inline, nunca `prompt`) e remover link;
  - linha horizontal;
  - Código-Fonte;
  - negrito, itálico, tachado e remover formatação;
  - listas, recuos e citação;
  - os 4 alinhamentos;
  - "Formatação" (Parágrafo, Título 1/2/3 → h2/h3/h4);
  - cor do texto e cor de fundo.
- A barra é um `role="toolbar"` com roving tabindex: as setas e Home/End navegam, e os botões de alternar usam `aria-pressed`, com o estado lido da seleção.
- Todo HTML que entra no DOM do admin passa por `sanitize`: a carga inicial, o colar (que intercepta `text/html`) e a saída do Código-Fonte.
- **`styleWithCSS` por comando:** `true` só nas cores, que viram `span style`, um formato aceito pelo sanitizador. Nos demais comandos fica `false`, e o negrito vira `<b>`. Com `true` sempre, como dizia o plano, o Chrome gera `span style="font-weight"`, e o sanitizador apaga o negrito.
- **Listas:** o Chrome cria a lista dentro do `<p>` (`p > ol`). O editor tira a lista de dentro do parágrafo, volta a envolver o texto solto em `<p>` e devolve o cursor ao mesmo ponto do texto.
- Recuar e avançar só ficam ativos dentro de listas. Fora delas, o recuo vira `blockquote`, que o aluno veria como citação.

**`LojaPersonalizar.tsx` (passo 14, refs 2 a 5)**
- **Rascunho local:** é criado uma vez com `getStoreConfig()`. "Salvar" faz uma única chamada a `saveStoreConfig`.
- **Abas:** Geral e Permissões ("Em breve: defina quais perfis podem ver a loja."), com o mesmo teclado da edição de recompensa.
- **Grade de campos (ref-2):**
  - **capa:** quadrado cinza com moldura tracejada; Trocar e Remover; `prepareImage(f, 1280, 200 KB)`;
  - **LOJA:** pílula com a bandeira e o limite de caracteres do módulo;
  - **IDIOMAS:** Português (Brasil) fixo; English e Español aparecem desabilitados como "(em breve)";
  - **6 cores:**
    - o fundo da pílula é a própria cor, e o texto ganha contraste automático (WCAG);
    - o swatch abre `input type="color"`;
    - o placeholder mostra a cor padrão, ex.: "Padrão (#e2e8f0)";
    - o cadeado aparece só quando a cor está personalizada e volta ao padrão (decisão 5);
  - botão "Editar cartão padrão".
- **Validação de cor no blur e no Salvar:** usa `api.isValidColor` e também `CSS.supports('color')`. Um nome como "banana" passa no regex do módulo, mas seria ignorado na loja do aluno, por isso é recusado aqui.
- **"+" e lista "Página inicial":**
  - o "+" abre o menu Adicionar banner / carrossel / Rich Text, com o mesmo teclado do "+" da Loja;
  - contador "N de 20 itens"; no limite, o "+" fica desabilitado;
  - cada item mostra ícone, tipo, resumo e as ações mover, editar e remover com `aria-label`;
  - os banners têm miniaturas;
  - etiquetas "Novo" (bloco ainda não salvo) e "Alterado" (carrossel com rascunho);
  - remover não pede confirmação;
  - ao mover ou remover, o foco vai para um botão vizinho e a mudança é anunciada em `aria-live`;
  - estado vazio: "Nenhum item cadastrado".
- **Modal Editar Banner (`xl`, ref-4):**
  - `radiogroup` com as 9 proporções desenhadas no formato;
  - miniaturas na proporção escolhida, com mover e remover;
  - pílula "Arraste para cá ou **selecione** os arquivos" (clique ou arrastar) e área de soltar;
  - limite de 5 imagens, com mensagem para os arquivos excedentes;
  - Salvar exige ao menos 1 imagem.
- **Modal Editar Rich Text (ref-5):** traz o contador "X de 20.000 caracteres". Salvar exige texto visível.
- **Modal Cartão padrão:**
  - pré-visualização de um cartão real da loja, com as cores do rascunho;
  - "Mostrar descrição";
  - "Ajuste da imagem": Conter ou Preencher;
  - "Em breve: layout do cartão, texto e cor do botão."
- **Carrosséis:** cada recompensa fica em um carrossel só. Um rascunho que inclui uma recompensa a tira dos outros rascunhos. A contagem e os membros iniciais já consideram os rascunhos dos outros blocos.
- **Medidor de espaço** com `role="meter"`: "Espaço usado pela personalização: X KB de 1.536 KB". Fica laranja acima de 80% e vermelho acima do limite.
- **Rodapé:**
  - "Restaurar loja padrão", só quando a loja está personalizada. Abre um `ConfirmDialog` e depois chama `resetStoreConfig()`;
  - Salvar e Cancelar;
  - em caso de erro do módulo, aparecem `adm-alert` e toast;
  - em caso de sucesso, aparece o toast "Loja personalizada com sucesso!" e o editor fecha.

**`LojaCatalogo.tsx` (passo 15)**
- Botão "Personalizar Loja" depois do "+" (`.adm-lj-cz-open`, `data-lj-focus="customize"`), no visual da ref-1. No celular ele ocupa uma linha inteira.
- **Estado `customizing`:**
  - `LojaHeader` mostra "Personalizar loja" no breadcrumb e no h1;
  - `useEffect` de foco e rolagem com `[editing, customizing]`;
  - o foco volta ao botão ao sair.
- Com o rascunho alterado, o voltar do breadcrumb e o Cancelar abrem o mesmo `Dialog` `confirm-discard` ("Descartar alterações?"). O estado sujo chega por `onDirtyChange`.
- O `CarouselModal` interno foi trocado por `LojaCarouselModal variant="direct"`.
- Na visão Carrosséis, a etiqueta "Fora da página inicial" aparece quando a loja está personalizada e o carrossel não tem bloco.

**`admin.css` (passo 16)**
- `.adm-modal-panel.is-xl`, com largura de `min(1820px, 96vw)`.
- Bloco `.adm-lj-cz-*`, que inclui `.adm-lj-cz-rt-*` do rich text. Usa os tokens `--adm-rc-orange`, `--adm-rc-ink` e `--adm-rc-navy` e as pílulas `.adm-lj-ed-*`. Breakpoints: 1279, 1099, 860 e 640 px; também respeita `prefers-reduced-motion`.
- Os rótulos reservam 2 linhas e encostam na pílula, para as pílulas da mesma linha ficarem alinhadas mesmo com rótulo longo ou mensagem de erro.

**Estados cobertos**
- **Carregando:** "Processando…" na capa e nos banners, com `aria-live`.
- **Erro:**
  - módulo ausente: `ModuleError`;
  - cor inválida: erro no campo, mais alerta e toast no Salvar;
  - imagem inválida ou acima do limite: mensagem por arquivo;
  - recusa do `saveStoreConfig` (tamanho, cota ou validação): alerta e toast, sem gravar nada.
- **Vazio:** "Nenhum item cadastrado", "Nenhuma imagem cadastrada", "Nenhuma recompensa adicionada" e lista sem resultado no combobox.
- **Sucesso:** toasts e retorno do foco.

### Testes executados
- `npm run lint`
- `npm run build`
- Grep de colchete com dois-pontos dentro: com e sem espaço, nos 7 arquivos da fase e em `.workspace/tasks/2026-10-08-personalizar-loja/`.
- No navegador: Chromium headless (Playwright) contra o servidor de desenvolvimento do usuário, `http://localhost:3000/admin.html#loja`, sem reiniciá-lo. Cada execução usou um contexto novo, e o localStorage dele é descartado ao fechar. Foram conferidos:
  - 1440 px e 375 px para o aceite;
  - 1024 px e 820 px para os pontos de quebra.
- Roteiros: abrir o editor, os 4 modais, o rich text (comandos, link, Código-Fonte, colar), validação de cor, salvar, restaurar, visão Carrosséis, modal `direct` e teclado.

### Resultado dos testes
- **`npm run lint`:** os mesmos 7 erros antigos (`App.tsx` 2, `ProfileScreen.tsx` 1, `RelatorioRankingAnalitico.tsx` 4). Nenhum erro novo.
- **`npm run build`:** concluído; o único aviso é o de tamanho de chunk, que já existia. As classes `.adm-lj-cz-*` estão no CSS gerado do admin.
- **Grep do Tailwind:** nenhuma ocorrência.
- **Aceite (seção 7):**
  - **Item 2:** OK. O botão aparece depois do "+". No editor:
    - o breadcrumb mostra "Configurações / Loja de recompensas / Personalizar loja";
    - aparecem as abas Geral e Permissões ("em breve");
    - os 3 carrosséis atuais já vêm listados.
  - **Item 3 (parte do admin):** OK. Configurei nome "Loja Lector", capa, cores dos cartões, das bordas e dos títulos (`oklch`), um banner na proporção 21x9 com 2 imagens e um rich text com negrito e lista, reordenei e salvei. `getStoreConfig()` devolveu:
    - `customized: true`;
    - os blocos na ordem salva;
    - o HTML `<p><b>…</b></p><ul><li>…</li></ul>`.
  - **Item 4:** OK.
    - Criar um carrossel no editor e cancelar não cria nada; os carrosséis continuam `car_fisico`, `car_voucher` e `car_conteudo`.
    - Criar e salvar gera o carrossel novo com Caneca e Garrafa, referenciado por um bloco.
  - **Item 5:** OK. Ao remover o bloco Vouchers e salvar, o carrossel continua existindo e aparece na visão Carrosséis com "Fora da página inicial". Ele pode voltar pelo "Adicionar carrossel".
  - **Item 6:** OK. Mover "Cursos e Trilhas" para cima na visão Carrosséis muda a ordem dos blocos para `car_fisico`, `car_conteudo`, `car_voucher`.
  - **Item 8:** OK. `url(x)` mostra erro no campo; Salvar é recusado com alerta e toast, e `customized` continua `false`.
  - **Item 9:** OK.
    - Com 6 arquivos, entram 5 e aparece a mensagem sobre o arquivo que ficou de fora; o upload fica desabilitado.
    - Com 3 banners cheios, o medidor chega a 2.091 de 1.536 KB, em vermelho. O Salvar é recusado com a mensagem do módulo, e a configuração salva continua idêntica.
  - **Item 11:** OK.
    - O menu "+" navega com setas e Home e fecha com Esc, devolvendo o foco ao "+".
    - Nos modais: o primeiro Esc fecha a lista do combobox, e o segundo fecha o modal; Esc no campo de link não fecha o modal; o foco inicial é correto; e as setas mudam o radiogroup das proporções.
    - O foco volta ao "Personalizar Loja" depois de Salvar, Descartar, voltar pelo breadcrumb e Restaurar.
  - **Item 10 (só a parte do admin):** "Restaurar loja padrão" leva a `customized: false` e mostra o toast "Loja restaurada para o padrão."
- **XSS no admin:**
  - colei pelo Código-Fonte `<img src=x onerror=…>`, `<script>`, um link `javascript:` e `style` com `position` e `onclick`;
  - o editor ficou com `<p>ok</p><a>x</a><p style="color: red">b</p>`;
  - colar HTML com `<img onerror>` foi sanitizado;
  - 0 `alert` em todas as execuções.
- **Responsivo:** sem rolagem horizontal em 375, 820, 1024 e 1440 px.
- **Limpeza:** os testes rodaram em contextos isolados do navegador, e o localStorage deles é descartado ao fechar. Mesmo assim, os roteiros terminam com `resetStoreConfig()`. A loja e os carrosséis reais do usuário não foram alterados.

### Problemas encontrados
- **Listas no Chrome:** o `execCommand` cria `p > ol` e manda o cursor para o início. Foi corrigido no editor, como descrito acima.
- **`styleWithCSS` sempre ligado apagaria negrito, itálico e tachado no sanitizador.** Foi corrigido ligando-o só nas cores.

### Pontos que precisam de revisão
- **Spans de estilo do Chrome:** ao juntar ou mover blocos, o Chrome cria spans com `font-family: inherit`. No admin isso é inofensivo, e o sanitizador remove esses estilos ao salvar.
- **Estilo de digitação:** depois de Enter numa linha em negrito, o próximo item de lista continua em negrito, que é o comportamento padrão do Chrome.
- **"Alterado" num carrossel existente:** ao salvar um bloco carrossel existente pelo modal, mesmo sem mudança, ele vira rascunho. O editor fica marcado como alterado, e o carrossel é regravado no Salvar com os mesmos dados.
- **Recompensas sem tipo conhecido:** só aparecem no filtro "Todos os tipos" do modal de carrossel.

### Desvios / pedidos ao Orquestrador
- **Cancelar do editor:** em vez de um `ConfirmDialog` próprio no editor, ele usa o `confirm-discard` do `LojaCatalogo`, o mesmo do breadcrumb. É uma confirmação só, nos dois caminhos. O editor recebe `onClose`, `onCancel` e `onDirtyChange`.
- **`Modal`:** além do `size="xl"` previsto, ganhou `className` e o desvio de Esc por `data-modal-esc="local"`. As duas mudanças são opcionais e compatíveis com os usos atuais.
- **Extras que não estavam no plano:**
  - o select "Carrossel" no modal de criação, para trazer de volta um carrossel fora da página inicial. Sem ele, um carrossel removido da página inicial não teria caminho de volta pelo editor;
  - a validação extra com `CSS.supports`.
- **Diferenças visuais em relação às referências:**
  - a barra do rich text mostra só os botões que funcionam (decisão 1);
  - a lista de blocos ganhou o título "Página inicial" e o contador;
  - os rótulos longos quebram em 2 linhas em 1440 px. Na ref-2, a 1920 px, cabem em uma linha.

---

## Rodada 4 — menores do `03-revisao-3.md` (Orquestrador, direto)

### Arquivos alterados
- `src/pages/admin/RichTextEditor.tsx`
- `src/pages/admin/LojaPersonalizar.tsx`

### Alterações realizadas
- **Esc na linha de link:** o Esc agora é tratado no contêiner `.adm-lj-cz-rt-link`, e não só no campo de texto. Ele fecha a linha com o foco em qualquer controle dela (campo, Aplicar, Cancelar), e o modal continua aberto. O tratamento duplicado que existia no `input` foi removido.
- **Cores:** `colorProblem` recusa `inherit`, `initial`, `unset`, `revert` e `currentcolor`, com a mensagem "Escolha uma cor (ex.: #ff6600). Para usar a cor padrão, deixe o campo vazio."

### Testes executados e resultado
- `npx tsc --noEmit -p .`: os mesmos 7 erros antigos, nenhum nos arquivos alterados.
- No navegador (`localhost:3000/admin.html#loja`, sem salvar nada):
  - "inherit" em Cor de fundo, ao sair do campo, mostra a mensagem;
  - Esc com o foco em "Aplicar" fecha a linha de link e mantém o modal "Editar Rich Text" aberto;
  - `getStoreConfig().customized` continuou `false`.
- O CSS do dev server continua respondendo 200, e não há colchete com dois-pontos nos dois arquivos.

---

## Ajuste — prévia ao vivo no editor (frontend)

### Arquivos alterados
- `src/pages/admin/LojaPersonalizar.tsx`
- `src/pages/admin/admin.css` (só classes novas `.adm-lj-cz-pv-*` e `.adm-lj-cz-view*`)
- novo: `src/pages/admin/LojaPreview.tsx`

Não foram tocados: `minha-area.html`, `public/loja-recompensas.js`, `src/types/loja-recompensas.d.ts` e `RichTextEditor.tsx`. As 2 correções do Orquestrador continuam no lugar: o Esc tratado no contêiner da linha de link e o `colorProblem` que recusa `inherit`, `initial`, `unset`, `revert` e `currentcolor`.

### Alterações realizadas

**`LojaPreview.tsx` (componentes de apresentação, sem estado próprio)**
- **`PreviewStage`:** palco da prévia.
  - **Topo (hero):** igual ao `.lj-hero-*` do aluno. Sem capa, mostra o gradiente padrão. Com capa, mostra a imagem com o véu escuro à esquerda. O título é o nome do rascunho, ou "Loja de Recompensas" quando está vazio.
  - **Capa:** usa a mesma checagem `safeImgUrl` do aluno e entra como `<img>`, não em `url()`.
  - **Painel:** recebe a cor de fundo (`--ljt-bg`), como `.lj-themed.lj-has-bg`.
  - **Cores:** as 6 viram `--ljt-*` no palco. Só entra cor aprovada pela mesma regra das pílulas (`colorProblem`); cor recusada fica no padrão, como na loja do aluno.
- **`PreviewCarousel`** (imita `cardHTML` e `.lj-block--carousel`):
  - título e descrição seguem `showTitle`/`showDescription`;
  - faixa horizontal rolável com os cartões: imagem conforme `defaultCard.imageFit`, nome, descrição se `defaultCard.showDescription`, pontos em laranja e "Resgatar";
  - cores dos cartões, das bordas e das fontes vêm do rascunho;
  - sem recompensas, o bloco fica esmaecido com o aviso "Sem recompensas — não aparece na loja.";
  - se o carrossel referenciado foi excluído, aparece "Carrossel não encontrado — não aparece na loja.".
- **`PreviewBanner`:** as imagens ficam na proporção do bloco (`16x9` vira `aspect-ratio: 16 / 9` em tempo de execução), numa faixa horizontal. A largura é limitada pela altura máxima do aluno: 22rem, ou 26rem a partir de 1024px.
- **`PreviewRichText`:**
  - o HTML sempre passa por `api.sanitizeRichText`, dentro do próprio componente e com `useMemo`, antes de `dangerouslySetInnerHTML`;
  - o estilo é o de `.lj-richtext`;
  - os links da prévia saem da ordem de Tab.
- **`effectiveCarouselMembers(blocks, rewards)`:** aplica os rascunhos de carrossel com a regra do `saveStoreConfig`:
  - quem está num rascunho vai para ele e sai do carrossel antigo;
  - quem estava num carrossel com rascunho e não está em nenhum fica sem carrossel;
  - os demais ficam onde estão.
  - A ordem segue `getRewards()`, como na loja do aluno.
- `PreviewCarousel`, `PreviewBanner` e `PreviewRichText` usam `React.memo`. Assim, digitar o nome ou mudar uma cor não remonta os cartões nem as imagens; as cores chegam por variável CSS.

**`LojaPersonalizar.tsx`**
- **Membros efetivos:** `useMemo` com dependência de `[draft.blocks, rewards]`. O mesmo cálculo alimenta a contagem "N recompensas" da lista compacta, que deixou de ser recalculada por bloco.
- **Alternância "Prévia | Lista":** pílula com dois botões `aria-pressed`, ao lado do título "Página inicial". O padrão é "Prévia".
- **Modo Prévia:** o palco mostra os blocos na ordem do rascunho. Cada bloco tem:
  - uma barra fina, sempre visível, com ícone, tipo, "Novo"/"Alterado" e o resumo em texto;
  - na mesma barra, os botões de hoje (mover para cima e para baixo, editar e remover), com as mesmas chaves de foco (`data-cz-focus`) e os mesmos `aria-label`;
  - abaixo, a prévia do bloco. O clique nela abre a edição, como o lápis. Ela tem `aria-hidden`, porque a informação já está na barra e o caminho pelo teclado é o "Editar"; não há nada focável dentro. Links na prévia não navegam.
- **Modo Lista:** a lista compacta de antes, sem mudança visual. Os botões de ação viraram um helper (`blockActions`) usado nos dois modos.
- **Estado vazio:** "Nenhum item cadastrado" aparece dentro do palco, abaixo do topo.

**`admin.css`**
- Classes `.adm-lj-cz-view*` (alternância) e `.adm-lj-cz-pv-*` (palco, topo, painel, barra, cartão, faixas, banner, rich text e aviso).
- Copiam os valores e os fallbacks de `.lj-hero-*`, `.lj-clean-*`, `.lj-themed`, `.lj-block*` e `.lj-richtext` de `minha-area.html`.
- No celular (até 640px), a barra quebra em duas linhas, os cartões têm 13,5rem e rolam dentro do bloco, e o palco reduz o espaçamento interno.
- Também respeita `prefers-reduced-motion`.

**Estados cobertos**
- **Vazio:** sem itens; carrossel sem recompensas; banner sem imagens; Rich Text vazio.
- **Erro:** carrossel excluído; cor inválida, que é ignorada na prévia.
- **Sucesso:** a prévia atualiza ao vivo.
- **Carregando:** não se aplica; os dados são síncronos e a capa e os banners já têm o "Processando…" dos campos.

### Testes executados
- `npm run lint`
- `npm run build`
- Grep de colchete com dois-pontos dentro, com e sem espaço, em `src/` e `.workspace/`.
- **Navegador:** o servidor de desenvolvimento do usuário em `:3000` não estava respondendo (sem processo ouvindo a porta). Não mexi nele. Subi um Vite temporário em `127.0.0.1:3107` só para validar e o encerrei no fim. Usei o Chromium headless (Playwright) com contexto isolado, cujo localStorage é descartado, em 1440 e 375 px:
  - mudar cores;
  - nome e capa;
  - reordenar;
  - criar um carrossel em rascunho;
  - banner e rich text;
  - cartão padrão;
  - clicar na prévia;
  - alternar entre Prévia e Lista;
  - estado vazio;
  - Rich Text com XSS pelo Código-Fonte;
  - Cancelar e Descartar.

### Resultado dos testes
- **`npm run lint`:** os mesmos 7 erros antigos (`App.tsx` 2, `ProfileScreen.tsx` 1, `RelatorioRankingAnalitico.tsx` 4), nenhum novo.
- **`npm run build`:** concluído; o único aviso é o de tamanho de chunk, que já existia.
- **Grep:** nenhuma ocorrência.
- **Cores:**
  - o cartão passou de `rgb(255, 255, 255)` com borda `rgb(226, 232, 240)` para `rgb(255, 247, 237)` com borda `rgb(242, 104, 13)`;
  - o título do carrossel ficou com o `oklch` digitado;
  - a cor de fundo liga o painel colorido, e `url(x)` é ignorada (painel sem cor).
- **Topo:** mostra "Loja Lector" sobre a capa com o véu.
- **Reordenar:** a prévia muda na hora, e o foco fica no botão de mover.
- **Carrossel em rascunho "Destaques" com Caneca e Garrafa:**
  - a prévia mostra os 2 cartões no bloco novo;
  - "Brindes Físicos" passa de 5 para 3 cartões (Sacola, Caderno, Mochila).
  - Um carrossel em rascunho sem recompensas mostra "Sem recompensas — não aparece na loja.".
- **Banner na proporção 21x9 com 2 imagens:** a proporção medida é 2,333.
- **Rich Text:** aparece com h2, negrito e lista.
- **Código-Fonte com `<img onerror>`, `<script>` e `javascript:`:** a prévia sai `<p>ok <a … rel="noopener noreferrer" tabindex="-1">site</a></p><a tabindex="-1">x</a>`, com 0 `alert`. Clicar no link da prévia não abre aba e abre "Editar Rich Text".
- **Cartão padrão** com "Preencher" e sem descrição: a prévia some com as descrições e aplica `is-cover` às imagens.
- **Clique na prévia** de um carrossel abre "Editar Carrossel".
- **Lista:** 6 itens, e o palco sai do DOM; a volta para Prévia funciona.
- **Acessibilidade:** 0 elementos focáveis dentro de `aria-hidden`.
- **Estado vazio:** "Nenhum item cadastrado" dentro do palco.
- **375 px:** `scrollWidth` 375 (sem rolagem horizontal na página), e a faixa de cartões rola dentro do bloco.
- **Nada foi salvo:** depois de Descartar, `customized: false`, e os carrosséis continuam `car_fisico`, `car_voucher` e `car_conteudo`. Os dados reais do usuário, que ficam no navegador dele, não foram lidos nem alterados.

### Problemas encontrados
- O servidor de desenvolvimento do usuário em `:3000` estava fora do ar durante a validação. Usei um servidor temporário em outra porta, já encerrado.

### Pontos que precisam de revisão
- **Pontos dos cartões:** a prévia mostra o custo real (`fmt(cost)`). A loja do aluno ainda tem a tabela fixa `REWARD_DISPLAY_POINTS`, uma peculiaridade antiga e fora de escopo, que exibe outros números para 6 brindes. Ex.: a Caneca aparece com 700 pontos na prévia e 120 na loja.
- **Imagem dos cartões:** a prévia usa a imagem da recompensa. A loja do aluno ainda tem o fallback `REWARD_IMAGES` para quem não tem imagem; no admin, essas recompensas aparecem como "Sem imagem".
- **Avisos de bloco pulado:** a prévia mostra o aviso no lugar do bloco que a loja do aluno pula. No aluno, o bloco simplesmente não aparece.

### Desvios / pedidos ao Orquestrador
- **Validação no navegador:** feita num Vite temporário na porta 3107, porque o `:3000` estava fora do ar. Ele foi encerrado no fim.
- **Capa no topo da prévia:** entra como `<img>`, não como `background-image`, para não usar `url()`. O véu é uma camada por cima, com o mesmo gradiente do aluno.
- **Prévia com `aria-hidden`:** a barra de cada bloco tem o resumo em texto e os controles. O conteúdo visual não é repetido para o leitor de tela.
