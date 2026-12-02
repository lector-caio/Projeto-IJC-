# Plano — ordem-e-setas-carrossel

## 1. Objetivo
1. No modal de carrossel do admin (modos `direct` e `draft`), definir a **ordem das recompensas** arrastando as linhas da tabela, com alternativa pelo teclado. A ordem vale na loja do aluno (filtro por carrossel, "Todos os brindes" e blocos da "Página inicial"), na prévia do editor e no catálogo do admin.
2. Os carrosséis de cartões da loja do aluno e da prévia ganham o **chevron lateral da vitrine** (`ContentSection`, `src/App.tsx` ~4442–4500) e escondem a barra de rolagem.

## 2. Diagnóstico
- **Ordem não existe nos dados.** O vínculo é `reward.carouselId` (`public/loja-recompensas.js`). A ordem exibida é a do array `state.rewards`, filtrado em cada tela:
  - aluno (`minha-area.html`): ~8892 (grade de um carrossel), ~8911–8923 ("Todos", agrupado) e ~9095 (bloco);
  - prévia: `effectiveCarouselMembers` (`LojaPreview.tsx:45`);
  - admin: modal (`LojaCarouselModal.tsx:80`), `membersOf` (`LojaPersonalizar.tsx:616`) e catálogo (`LojaCatalogo.tsx:650`). O catálogo ainda reordena tudo pelo seletor, que tem padrão "Nome A-Z" (`LojaCatalogo.tsx:238` e `:453`).
- **Modo `direct` grava em várias etapas.** `submitDirect` (`LojaCarouselModal.tsx:184`) chama `updateCarousel`/`addCarousel` e depois um `updateReward` por recompensa. Cada chamada faz um `saveState`.
- **Bug do `loadState` (linha 617).** O seed tem o pedido `ped_102` com "Voucher de 50% em um treinamento", e a heurística de pedido legado (linha 580) sempre casa. Por isso toda carga regrava o storage. Na aba do aluno, o listener `storage` (linha ~713) chama `loadState()`, que regrava um estado velho por cima da 2ª gravação do admin (achado em `2026-10-08-personalizar-loja/03-revisao-3.md`).
- **Código morto em `minha-area.html`.** A ação `scroll` (~9676) procura `.lj-track` no pai do botão e rola. Os listeners de `scroll` (~9719) e `resize` (~9726) chamam `updateArrows`, que não existe. Hoje não quebra porque nada renderiza `.lj-track`.
- **Setas da vitrine** (referência ref-2):
  - faixas absolutas com 4rem de largura, de `top: 0` até o fim dos cartões (`bottom` igual ao padding inferior da faixa);
  - degradê de `#041433` a 40% (`rgba(4, 20, 51, 0.4)`) para transparente;
  - chevron branco de 28px com traço 3;
  - opacidade 0, que vai para 1 no hover do contêiner, com transição de 300ms;
  - `scrollBy` de 400px com `behavior: 'smooth'`;
  - barra de rolagem oculta.

## 3. Arquivos envolvidos
| Arquivo | Ação | Responsável |
|---|---|---|
| `public/loja-recompensas.js` | alterar | Orquestrador (autorizado pelo usuário, no lugar do Antigravity) |
| `src/types/loja-recompensas.d.ts` | alterar | Orquestrador |
| `src/pages/admin/lojaUi.tsx` | alterar (helper de ordem + ícone de alça) | → agente frontend |
| `src/pages/admin/LojaCarouselModal.tsx` | alterar | → agente frontend |
| `src/pages/admin/LojaPersonalizar.tsx` | alterar (2 pontos) | → agente frontend |
| `src/pages/admin/LojaPreview.tsx` | alterar | → agente frontend |
| `src/pages/admin/LojaCatalogo.tsx` | alterar | → agente frontend |
| `src/pages/admin/admin.css` | alterar (classes `.adm-lj-cz-*`) | → agente frontend |
| `minha-area.html` (raiz; não editar `dist/`) | alterar | → agente frontend |

Atenção: `LojaPersonalizar.tsx`, `admin.css` e `LojaPreview.tsx` têm mudanças não commitadas da tarefa anterior (prévia ao vivo). Elas devem ser preservadas.

## 4. Alterações necessárias

### 4.1 Contrato (fixo; permite as duas frentes em paralelo)
- **D1 — `LojaCarousel.rewardOrder?: string[]`.**
  - É só a ordem. Quem pertence ao carrossel continua sendo definido por `reward.carouselId`.
  - Regra de leitura, igual em todo lugar:
    1. membros que estão na lista, na ordem da lista;
    2. depois, os membros fora da lista, na ordem de `state.rewards`.
  - Ids da lista que não são membros são ignorados.
  - Sem `rewardOrder` (seed e dados antigos), o resultado é idêntico ao de hoje.
- **D2 — `addCarousel(data)` e `updateCarousel(id, data)` aceitam `rewardIds?: string[]`.**
  - O campo define membros e ordem na **mesma gravação**.
  - Efeito:
    - quem está na lista recebe `carouselId` = este carrossel;
    - quem estava nele e saiu fica com `carouselId: null`;
    - `rewardOrder` passa a ser a lista.
  - Validação **antes de qualquer mutação**: array de strings, todas ids de recompensa existentes; duplicados são descartados. Se falhar, devolve `success: false` e nada muda.
  - Sem `rewardIds`, o comportamento atual se mantém.
  - Ajuste à proposta inicial: `rewardIds` em vez de `rewardOrder`. O modo `direct` precisa mudar membros e ordem juntos; assim fica uma gravação por operação, com a mesma semântica de `carousel.rewardIds` no `saveStoreConfig`.
- **D3 — `getCarouselRewards(carouselId): LojaReward[]`** (novo, cópia profunda). Devolve os membros ordenados por D1. Carrossel inexistente devolve lista vazia.
- **D4 — Limpeza.** O helper interno `pruneRewardOrders(st)` mantém em cada `rewardOrder` só os membros atuais, sem repetição. É chamado nas gravações que mudam membros: `updateReward`, `addCarousel`/`updateCarousel` com `rewardIds` e `saveStoreConfig`. Recompensa nova ou movida entra **no fim** do carrossel de destino. Se voltar ao carrossel antigo, também vai para o fim, e não para a posição de antes.
- **D5 — Correção do `loadState`, pequena e no escopo.** A assinatura passa a ser `loadState(fromStorageEvent)`.
  - Com `true`, não regrava o storage.
  - O listener `storage` passa a chamar `loadState(true)`.
  - Uma aba que só reage à gravação de outra nunca escreve de volta, e isso elimina a corrida. A carga inicial da página continua regravando como hoje.

### 4.2 Camada de dados — `public/loja-recompensas.js` e `.d.ts` (Orquestrador)
- Helpers internos:
  - `orderByIds(list, order)`: estável, aplica a regra D1;
  - `normalizeRewardOrder(v)`: devolve um array de strings únicas, ou `undefined` se `v` não for array;
  - `pruneRewardOrders(st)`.
- `loadState`:
  - normaliza `rewardOrder` de cada item de `merged.carousels`. Valor inválido some, e o carrossel é copiado só quando mudar. Isso não grava nada;
  - a condição da linha 617 ganha `!fromStorageEvent &&`;
  - listener `storage`: `state = loadState(true)`.
- `getCarouselRewards`: filtra por `carouselId`, aplica `orderByIds(…, car.rewardOrder)` e devolve `clone`.
- `addCarousel` e `updateCarousel` (D2):
  - mover toda a validação (título e `rewardIds`) para antes das mutações;
  - aplicar membros e `rewardOrder`, chamar `pruneRewardOrders(state)` e fazer **um único** `saveState()`;
  - o I3 do `addCarousel` (bloco na página inicial) não muda.
- `updateReward`: `pruneRewardOrders(state)` logo antes do `saveState()` final.
- `saveStoreConfig`:
  - no passo 1 (~2601–2617), todo carrossel com rascunho recebe `rewardOrder = blk.draft.rewardIds.slice()`, seja existente ou novo (no `push` do novo);
  - depois do passo 2 (membros), `pruneRewardOrders(next)`;
  - continua com um único `commitState`.
- Exportar `getCarouselRewards` no objeto `api`.
- `.d.ts`:
  - `rewardOrder?: string[]` em `LojaCarousel`;
  - `rewardIds?: string[]` nos parâmetros de `addCarousel`/`updateCarousel`;
  - `getCarouselRewards?(carouselId: string): LojaReward[]`.
- `_selfTest`: os 17 atuais ficam intactos. Entram mais 5:
  - **18.** `updateCarousel('car_fisico', { rewardIds: membros invertidos })`:
    - `success`;
    - **exatamente 1** notificação (contador via `subscribe`, com `unsubscribe` no fim);
    - `getCarouselRewards` na ordem invertida;
    - `getCarousels()` com o `rewardOrder` correspondente.
  - **19.** Membros via `rewardIds`:
    - um voucher incluído passa para `car_fisico` e sai do `rewardOrder` de `car_voucher` (definido antes no teste);
    - um físico omitido fica com `carouselId === null`;
    - `rewardIds` com `'nao_existe'` devolve `success: false`, com `getRewards()` e `getCarousels()` iguais aos de antes (JSON).
  - **20.** Fora da lista vai para o fim, e `addCarousel` grava uma vez só:
    - com a ordem de `car_voucher` definida, `updateReward(x, { carouselId: 'car_voucher' })` deixa `x` em último;
    - `addCarousel({ title: 'T', rewardIds: dois ids })` gera 1 notificação e devolve os dois na ordem dada.
  - **21.** `saveStoreConfig` e persistência:
    - um bloco com rascunho de carrossel existente e `rewardIds` em ordem trocada grava o `rewardOrder`, e `loadState().carousels` o preserva;
    - storage cru com `rewardOrder: 'x'` num carrossel e `rewardOrder` com número, string e a mesma string repetida em outro: `loadState()` remove o primeiro e deixa só a string no segundo.
  - **22.** `loadState(true)` não grava:
    - com o storage cru em `schemaVersion: 1`, `loadState(true)` deixa o texto do storage igual;
    - `loadState()` passa a gravar `schemaVersion` atual.

### 4.3 Admin (→ agente frontend)
- **`lojaUi.tsx`:**
  - helper puro `orderByIds<T extends { id: string }>(list: T[], order?: string[]): T[]`, com a mesma regra de D1. É a única cópia da regra no TS;
  - ícone `GRIP` (alça de 6 pontos).
- **`LojaCarouselModal.tsx`:**
  - Membros iniciais no `direct`: `orderByIds(rewards.filter(…), directCarousel.rewardOrder)`.
  - `submitDirect`: **uma** chamada, `updateCarousel(id, { title, description, rewardIds: members })` ou `addCarousel({ title, description, rewardIds: members })`. O laço de `updateReward` sai.
  - `draft` não muda: `rewardIds: members` já leva a ordem.
  - Tabela:
    - nova 1ª coluna com o ícone `GRIP` (`aria-hidden`), cujo cabeçalho tem o texto só para leitor de tela "Reordenar";
    - na coluna Ações, botões "Mover {nome} para cima" e "Mover {nome} para baixo" (`CHEVRON_UP`/`CHEVRON`) antes da lixeira, desabilitados nas pontas.
  - Dica abaixo da tabela: "Arraste as linhas ou use as setas para definir a ordem no carrossel."
  - **Arraste com pointer events**, sem dependência nova. O HTML5 drag-and-drop não funciona em toque e gera imagem fantasma ruim em `tr`.
    - Início:
      - com mouse, `pointerdown` em qualquer ponto da linha, exceto `button` e `input`;
      - com toque ou caneta, só pela alça, que tem `touch-action: none`.
    - Limiar de 4px antes de começar o arraste.
    - Durante o arraste:
      - `pointermove`, `pointerup` e `keydown` ficam **em `window`**. Não usar `setPointerCapture`, porque o React move o nó da linha ao reordenar;
      - a cada movimento, comparar `clientY` com o meio das linhas (`getBoundingClientRect`) e reordenar `members` ao vivo, com o índice num ref;
      - a linha arrastada ganha `.is-dragging`, e o arraste aplica `user-select: none`.
    - Esc cancela e restaura a ordem anterior, **sem fechar o modal**: listener em captura com `stopPropagation`, ou o mecanismo `data-modal-esc` já usado no combobox.
    - Ao soltar, anunciar no `announce` existente: "{nome} movida para a posição N de M."
  - Teclado: depois de subir ou descer, o foco fica no mesmo botão da linha movida. Se o botão ficar desabilitado, vai para o botão oposto. Anúncio igual ao do arraste.
- **`LojaPersonalizar.tsx`:**
  - `membersOf` (~616) devolve os ids ordenados por `orderByIds(…, carousel.rewardOrder)`;
  - a chamada da linha ~562 passa `carousels`.
- **`LojaPreview.tsx`:**
  - `effectiveCarouselMembers(blocks, rewards, carousels)`: bloco com rascunho segue a ordem de `draft.rewardIds`; os outros seguem `carousel.rewardOrder`. Atualizar o comentário ("A ordem é a de getRewards()" deixa de valer).
  - `PreviewCarousel`: setas conforme 4.5, com o contêiner `.adm-lj-cz-pv-car` em volta de `.adm-lj-cz-pv-track`.
    - visibilidade nas pontas por estado: `onScroll` mais um `ResizeObserver`;
    - os botões chamam `stopPropagation`, se o bloco tiver clique próprio.
- **`LojaCatalogo.tsx`:**
  - nova opção de ordenação `store`, "Ordem da loja", como **padrão**;
  - na visão Carrosséis: `orderByIds(visible.filter(car), car.rewardOrder)`;
  - na visão Cartões: carrosséis na ordem atual, cada um na sua ordem, e depois os sem carrossel;
  - as outras opções continuam como hoje.
- **`admin.css`:** estilos de alça, `.is-dragging`, botões de mover e setas da prévia, todos com prefixo `.adm-lj-cz-`. A barra de `.adm-lj-cz-pv-track` passa a ficar oculta (substitui as regras de ~3864–3872).

### 4.4 Loja do aluno — `minha-area.html` (→ agente frontend)
- **Ordem.** Helper local `carItems(id)`: usa `A.getCarouselRewards(id)` se a função existir; senão, cai em `rewards.filter(r => r.carouselId === id)`. Aplicar em:
  - grade filtrada por carrossel (~8891): ordenar a lista quando `catVal` é um carrossel;
  - "Todos os brindes" (~8911): `carItems(c.id).filter(busca)` por carrossel, no lugar do agrupamento;
  - bloco da Página inicial (~9095).
- **Setas: aproveitar o código morto** em vez de removê-lo.
  - Marcação nos 2 pontos (~8922 e ~9105):
    - `div.lj-car` envolvendo `button.lj-car-arrow.is-prev`, depois `div.lj-products-carousel.lj-track` com `data-car` = id e por fim `button.lj-car-arrow.is-next`;
    - nos botões: `type="button"`, `data-lj-action="scroll"`, `data-dir="-1"` ou `"1"`, `tabindex="-1"`, `aria-hidden="true"`, `hidden` e o SVG do chevron;
    - o handler `scroll` existente já acha o `.lj-track` no pai.
  - `updateArrows(track)` (nova, no escopo de `initLoja`): `max = scrollWidth - clientWidth`.
    - `is-prev.hidden = scrollLeft <= 1`;
    - `is-next.hidden = scrollLeft >= max - 1`;
    - sem overflow, as duas ficam ocultas.
  - Chamar `updateArrows` no fim de `render()`, num `requestAnimationFrame`, em `catalogEl.querySelectorAll('.lj-track[data-car]')`. Os listeners de scroll e resize (~9719 e ~9726) passam a funcionar sem mudança.
  - Passo de rolagem (~9679): `Number(el.dataset.dir) * 400`, mantendo a regra de `prefers-reduced-motion`.
- **CSS:**
  - `.lj-products-carousel`: `scrollbar-width: none` e `::-webkit-scrollbar` com `display: none`, no lugar das regras de ~2730–2733. O `padding-bottom: 1rem` fica;
  - o `margin-bottom: 2rem` passa da faixa para `.lj-car`, e a regra da linha ~2883 vira `.lj-block--carousel .lj-car { margin-bottom: 0; }`. O espaçamento final tem de ficar idêntico.

### 4.5 Setas — especificação comum (aluno e prévia)
- **Contêiner:** `position: relative`.
- **Botão:**
  - `position: absolute; top: 0; bottom:` padding inferior da faixa (aluno 1rem, prévia 0.75rem); `width: 4rem`; `z-index: 2`; `border: 0`; `padding: 0`; `cursor: pointer`; `display: flex; align-items: center`;
  - `.is-prev`: `left: 0`, `justify-content: flex-start`, `linear-gradient(to right, rgba(4, 20, 51, 0.4), transparent)`, cantos esquerdos com raio de 12px;
  - `.is-next`: espelhado (`right: 0`, `to left`, cantos direitos).
- **Ícone:** SVG de 28px, `stroke: #fff`, `stroke-width: 3`, `fill: none`, pontas arredondadas, margem de 0.5rem da borda. Caminhos do lucide: esquerda `m15 18-6-6 6-6`, direita `m9 18 6-6-6-6`.
- **Exibição:**
  - `opacity: 0; transition: opacity .3s`;
  - fica com opacidade 1 no hover do contêiner;
  - `[hidden]` precisa de `display: none` explícito;
  - com `prefers-reduced-motion`, sem transição.
- **Toque (sem hover):** `@media (hover: none)` com as setas em `display: none`. Rolagem por deslizar, nativa, com snap mantido. O cartão cortado na borda indica que há mais. Isso também evita o "hover grudado" do iOS.
- **Acessibilidade:** setas fora da ordem de Tab e ocultas para leitor de tela. No aluno, os cartões já são focáveis (`tabindex="0"`), e o foco rola a faixa sozinho.

## 5. Regras/impactos
- Compatível com dados existentes: sem `rewardOrder`, a ordem é a atual. O seed não muda, e os 17 self-tests seguem iguais.
- O modo `direct` passa a 1 gravação por operação (D2), e a corrida entre abas some (D5). As duas coisas protegem a ordem.
- Mudanças visuais intencionais:
  - setas e barra oculta nos carrosséis de cartões do aluno e da prévia;
  - coluna e botões novos no modal;
  - padrão "Ordem da loja" no catálogo.
- Não tocar:
  - banner (`.lj-block-track`) e outras faixas do `minha-area.html`, como `.lt-*` e as abas de ~6208 e ~8616;
  - `src/App.tsx`, só usado como referência;
  - `dist/`;
  - a heurística de pedidos legados da linha 580 (ver Perguntas em aberto).
- Tailwind v4 varre o projeto: nada de colchete com dois-pontos dentro em código ou comentários novos.
- Riscos:
  1. React move a linha durante o arraste. Mitigado com listeners em `window`.
  2. Esc do arraste fechar o modal. Mitigado conforme 4.3.
  3. `updateArrows` antes do layout. Mitigado com `requestAnimationFrame` e com os listeners de resize e scroll.

## 6. Plano de implementação
**Sequência e paralelismo:** os arquivos das duas frentes são disjuntos e o contrato de 4.1 é fixo, então podem rodar em paralelo. O frontend começa pelas setas (passos 9 e 10), que não dependem de dados. Os passos 11 a 15 usam o contrato novo, e o lint e o build finais do frontend só valem depois da Fase 1. No fim, uma revisão única pelo `reviewer`.

**Fase 1 — dados (Orquestrador)**
1. Criar os helpers `orderByIds`, `normalizeRewardOrder` e `pruneRewardOrders`.
2. Aplicar D5 (`loadState(fromStorageEvent)` e o listener) e a normalização de `rewardOrder` no `loadState`. *Verificar:* 17/17.
3. Implementar `getCarouselRewards` e exportá-la.
4. Implementar D2 em `addCarousel`/`updateCarousel` (validar antes, um único `saveState`) e o prune em `updateReward`.
5. Incluir `rewardOrder` e o prune no `saveStoreConfig`.
6. Atualizar o `.d.ts`.
7. Criar os self-tests de 18 a 22. *Verificar:* 22/22.

**Fase 2 — interface (frontend)**

8. `lojaUi.tsx`: `orderByIds` e `GRIP`.
9. `minha-area.html`: CSS, marcação de `.lj-car`, `updateArrows`, chamada no `render()` e passo de 400.
10. `LojaPreview.tsx` e `admin.css`: setas e barra oculta da prévia.
11. `minha-area.html`: ordem via `carItems`, nos 3 pontos.
12. `LojaPreview.tsx` e `LojaPersonalizar.tsx`: ordem em `effectiveCarouselMembers` e em `membersOf`.
13. `LojaCarouselModal.tsx`: membros iniciais ordenados e `submitDirect` com uma chamada.
14. `LojaCarouselModal.tsx` e `admin.css`: alça, botões de mover, arraste, Esc e anúncios.
15. `LojaCatalogo.tsx`: opção "Ordem da loja" como padrão.

## 7. Critérios de validação
- **Comandos:**
  - `node --check public/loja-recompensas.js`;
  - `node --input-type=module -e "await import('./public/loja-recompensas.js'); const r = globalThis.LojaRecompensas._selfTest(); console.log(r.passedCount + '/' + r.total); process.exit(r.passed ? 0 : 1)"`;
  - `npm run lint`;
  - `npm run build`;
  - grep de colchete com dois-pontos nas linhas adicionadas.
- **Resultado esperado dos comandos:**
  - self-test 22/22;
  - lint só com os 7 erros antigos (`App.tsx`, `ProfileScreen.tsx`, `RelatorioRankingAnalitico.tsx`);
  - build concluído, só com o aviso de tamanho de chunk que já existia;
  - grep sem ocorrências.
- **No navegador (admin a 1600px; aluno em desktop e em emulação de toque):**
  1. Visão Carrosséis, "Brindes Físicos": arrastar a Mochila para o topo e salvar. A Mochila aparece primeiro:
     - no catálogo, com "Ordem da loja";
     - no aluno, no filtro "Brindes Físicos" e em "Todos";
     - no bloco e na prévia, com a loja personalizada.
  2. Só teclado: Tab até "Mover para cima" da 4ª linha e Enter 3 vezes. A linha chega ao topo, o foco é mantido (passa para "para baixo" no topo) e o anúncio é lido.
  3. Esc no meio do arraste restaura a ordem e o modal continua aberto.
  4. Personalizar loja: reordenar no modal `draft`. A prévia muda ao vivo, o editor fica marcado como "alterado" e, depois do Salvar, o aluno reflete a ordem.
  5. Aluno aberto em outra aba: reordenar e mover membros no modal `direct`. A aba do aluno atualiza, e depois de F5 nas duas abas a ordem e os membros continuam.
  6. Setas no desktop:
     - aparecem no hover, com degradê, e rolam cerca de 400px em movimento suave;
     - sem seta esquerda no início nem direita no fim;
     - carrossel sem overflow não mostra setas;
     - redimensionar a janela atualiza as setas;
     - sem barra de rolagem.
  7. Toque: sem setas, e deslizar rola com snap.
  8. Loja sem personalização: além das setas e da barra oculta, o espaçamento fica igual ao de antes, conferido em captura de tela.

## Perguntas em aberto
1. **Padrão do catálogo do admin.** "Ordem da loja" passa a ser o padrão no lugar de "Nome A-Z". Recomendado, porque senão a visão Carrosséis não mostra a ordem definida. Se o usuário preferir manter A-Z como padrão, a opção nova fica só disponível no seletor.
2. **Achado fora do escopo, grave e anterior a esta tarefa.** Pela leitura do código: como a heurística da linha 580 sempre casa com o seed (`ped_102`), toda carga troca `orders` pelos pedidos do seed. Resgates do aluno e aprovações ou estornos do admin se perderiam ao recarregar a página. Não confirmei executando. Proposta: tarefa separada, com confirmação do formato legado real antes de mexer na heurística. Este plano não toca na linha 580.
