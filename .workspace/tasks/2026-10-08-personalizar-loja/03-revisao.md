# Revisão — personalizar-loja (rodada 1, Fase 1: camada de dados)

**Veredito:** REPROVADO (correções necessárias)

O código de runtime está correto. Confirmei atomicidade, I1, I2, I3, sanitização, `loadState` e compatibilidade. O que reprova é o tipo de entrada `LojaStoreBlockInput`: do jeito que está, a Fase 2 não consegue montar blocos banner e rich text sem erro de TypeScript. Como o frontend não pode editar este arquivo (divisão em `00-status.md`), o problema trava a próxima fase. A correção é de uma linha.

**Escopo respeitado?** Sim. O diff desta fase toca só `public/loja-recompensas.js` e `src/types/loja-recompensas.d.ts`, como diz o relatório.
- Observação: o working tree também tem `vite.config.ts` (a raiz `/` redireciona para `/admin.html` no dev) e `.claude/launch.json`. Os dois estão fora do plano e não aparecem no relatório. Pelos horários de modificação (08:11–08:12, antes da pasta da tarefa, criada às 08:30), são anteriores a esta tarefa. O Orquestrador deve decidir se ficam fora do commit desta tarefa.

**Testes rodados pelo reviewer:**
- `node --check public/loja-recompensas.js` → ok.
- Autoteste no Node (comando do plano) → `17/17`, saída 0. Os 9 testes antigos dão os mesmos números (5200 / 1250 / 3950, saldo 1260/910, ped_109).
- Autoteste no Chromium headless (perfil temporário, página `file://` no scratchpad) → `17/17 passed=true`.
- Sanitizador no Chromium com 34 vetores:
  - os vetores: `onerror`, `javascript:` com espaços, maiúsculas, entidades e tab, mXSS com `noscript`, `svg` + `style`, `math`/`mglyph`/`form`, `xmp`, `noembed`, `title`, `textarea`, `plaintext`, `template`, `iframe srcdoc`, `base`, `object`/`embed`, `</body><body onload>`, `style` com `url()`/`expression()`/escape CSS, e aninhamento de 30 níveis;
  - para cada saída: injetada via `innerHTML`, contagem de elementos e atributos fora da allowlist e teste de idempotência;
  - resultado: 0 elementos perigosos, 0 atributos fora da allowlist, 34/34 idempotentes, 0 `alert` disparado.
- Cota real no Chromium:
  - enchi o localStorage até `QuotaExceededError` e chamei `saveStoreConfig` com um banner de 5 × 280 mil caracteres → `success: false` com a mensagem de armazenamento cheio;
  - a configuração em memória e o valor no localStorage ficaram idênticos, e nenhum `notify`;
  - depois disso, `updateCarousel` persistiu o storeConfig anterior corretamente;
  - depois de liberar espaço, o mesmo save → sucesso (1,41 milhão de caracteres);
  - com 2 banners, cai em `MAX_CONFIG_CHARS` → mensagem "grande demais".
- Evento `storage` simulado no Chromium (outra aba muda `storeConfig.name`) → o nome novo é carregado e `customized` continua `true` (sem perda silenciosa).
- Script de invariantes no Node:
  - I2 no save com um carrossel não referenciado: `car_conteudo,car_voucher,car_fisico`;
  - `moveCarousel` de um carrossel sem bloco não mexe nos blocos; com bloco, reordena;
  - I3 acrescenta no fim e respeita o limite de 20; com `storeConfig` nulo, não cria bloco;
  - I1 remove o bloco do carrossel excluído;
  - rascunho de carrossel existente: as recompensas que saem ficam com `carouselId` nulo;
  - erros de id repetido, carrossel repetido, recompensa em dois rascunhos, idioma, proporção, aspas na capa e `carouselId` inexistente;
  - ids gerados sem colisão; isolamento da cópia em `getStoreConfig`;
  - `isValidColor` com 13 casos, incluindo `url(x)`, `var()`, `calc()`, `;` e comentário.
- `npm run lint` → 7 erros, todos antigos (`App.tsx` 2, `ProfileScreen.tsx` 1, `RelatorioRankingAnalitico.tsx` 4). Nenhum nos arquivos da fase.
- `vite build --outDir <scratchpad>` → concluído. O único aviso é o de tamanho de chunk, que já existia; nenhum aviso de CSS do Tailwind. O working tree ficou igual.
- Regra do Tailwind: um grep por colchete com dois-pontos dentro, nas linhas adicionadas dos 2 arquivos e nos `.md` da tarefa, não encontrou nada.
- Tipos: compilei um arquivo de uso no scratchpad com `tsc --strict` (ver problema 1).

## Problemas

### 1. `LojaStoreBlockInput` perde `ratio`, `images` e `html` (Omit não distribui sobre união)
- **Problema:** o `Omit` do TypeScript não é distributivo. Ao aplicar `Omit<Banner | RichText, 'id'>`, sobram só as chaves comuns (`type`). Por isso o membro não-carrossel de `LojaStoreBlockInput` vira `{ type: 'banner' | 'richtext'; id?: string }`, sem `ratio`, `images` nem `html`.
- **Arquivo:** `src/types/loja-recompensas.d.ts:181`
- **Evidência:** `tsc --strict` num arquivo de uso:
  ```
  const a: LojaStoreBlockInput = { type: 'banner', ratio: '16x9', images: ['x'] };
  → TS2353: 'ratio' does not exist in type 'Omit<...> & { id?: string }'
  const b: LojaStoreBlockInput = { type: 'richtext', html: '<p>x</p>' };
  → TS2353: 'html' does not exist ...
  if (x.type === 'banner') x.ratio / x.images; if (x.type === 'richtext') x.html
  → TS2339 (3 vezes)
  ```
  O `npm run lint` atual não pega o erro porque ainda não há consumidor.
- **Impacto:** a Fase 2 (`LojaPersonalizar.tsx`) monta exatamente esses literais para chamar `saveStoreConfig`, e o `npm run lint` dela vai falhar. As saídas seriam `as`/`any`, que tiram a checagem do contrato, ou editar o `.d.ts`, que pela divisão de arquivos não é do frontend. O desvio declarado no relatório ("id opcional também em banner e rich text") é o que introduziu o erro. A versão do plano (`Exclude<...>` sem `Omit`) funcionava.
- **Correção necessária:** declarar os membros explicitamente, mantendo o `id` opcional:
  ```ts
  export type LojaStoreBlockInput =
    | { id?: string; type: 'banner'; ratio: LojaBannerRatio; images: string[] }
    | { id?: string; type: 'richtext'; html: string }
    | { id?: string; type: 'carousel'; carouselId?: string; showTitle: boolean; showDescription: boolean; carousel?: LojaStoreCarouselDraft };
  ```
  Outra opção é um helper distributivo (`T extends unknown ? Omit<T, 'id'> & { id?: string } : never`). Depois, rodar `npm run lint`.
- **Severidade:** bloqueante (para iniciar a Fase 2)

### 2. Carga tolerante não aplica `validateImageString` à capa e aos banners
- **Problema:** `normalizeLoadedStoreConfig` filtra as imagens só por `isCssSafeUrl` e pelo tamanho. Não confere o esquema com `validateImageString`, como o save faz e como a D4 pede ("cada string passa em `validateImageString` e em `isCssSafeUrl`"). Um localStorage adulterado entrega à UI valores que o save recusaria.
- **Arquivo:** `public/loja-recompensas.js:2292-2295` (banners) e `public/loja-recompensas.js:2310` (capa)
- **Evidência:** gravei no localStorage (shim no Node) uma configuração com a capa `javascript:alert` seguida de `1` entre crases, e um banner cujas imagens são `vbscript:msgbox` e `data:text/html;base64,PHNjcmlwdD4=`.
  - `getStoreConfig()` devolve essa capa como está e os dois valores do banner (`customized: true`).
  - Já `saveStoreConfig` com o mesmo `data:text/html` é recusado ("Formato de imagem inválido").
  - O bloco carrossel com `carouselId` inexistente foi descartado corretamente (I1 ok).
- **Impacto:** baixo hoje. Nos sinks previstos (`img src` escapado e `url("...")`), os navegadores atuais não executam `javascript:` nem `data:text/html`. Mas a defesa em profundidade prometida pelo plano depende só de a Fase 3 nunca usar esses valores em outro sink. Além disso, o editor (Fase 2) pode abrir uma configuração que não consegue salvar sem alteração.
- **Correção necessária:** na carga, filtrar com `validateImageString(src, false).valid && isCssSafeUrl(...)` (ou com `validateStoreImage`) e descartar o que falhar, sem lançar erro e sem gravar, mantendo a carga tolerante.
- **Severidade:** menor

## Observações (sem ação obrigatória)
- **`public/loja-recompensas.js:2179`:** acima de 20 níveis de profundidade, a saída é o `textContent` escapado, que inclui o texto de `<script>`/`<style>` descendentes. No vetor de 30 níveis, saiu `deepalert(1)` como texto. É seguro (texto escapado), só cosmético.
- **Envoltório `<!doctype html><html><body>`:** com `<plaintext>`, o `</body></html>` do envoltório aparece como texto. É seguro e cosmético.
- **Autotestes 11 e 16 no Node:** passam de forma trivial, porque a saída é texto escapado, sem tags. A sanitização real só é exercitada no navegador. O plano aceita isso, e confirmei 17/17 no Chromium.
- **Mais personalização, mais risco de cota:** `addCarousel`/`deleteCarousel`/`moveCarousel` (e as demais mutações) continuam usando `saveState`, que ignora falha de cota. Com uma personalização de até 1,5 MB no mesmo item, a chance de cota cheia aumenta. O comportamento é o mesmo de antes, e o plano o manteve de propósito. Fica registrado como risco para os testes de aceite.

## Itens da rodada anterior
Primeira rodada; não há itens anteriores.
