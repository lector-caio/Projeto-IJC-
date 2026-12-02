# Plano — personalizar-loja

> Regra do projeto (Tailwind v4 varre `.workspace/`): este arquivo e o código novo NÃO podem conter colchete com dois-pontos dentro (o formato de "propriedade arbitrária" do Tailwind). Vale também para código: não escreva listas literais de strings com dois-pontos entre colchetes. Por isso as proporções de banner são guardadas como `16x9` (e exibidas como "16:9").

## 1. Objetivo

Na tela admin **Configurações › Loja de recompensas** (`LojaCatalogo.tsx`), criar o botão **"Personalizar Loja"**. Ele abre um editor da loja única (por estado, como a edição de recompensa), igual às referências `ref-1` a `ref-5` desta pasta:

- **Aba Geral:**
  - imagem de capa;
  - nome;
  - idiomas;
  - 6 cores;
  - "Editar cartão padrão";
  - lista de blocos (banner / carrossel / rich text), com o menu "+", os modais de cada bloco e os botões Salvar/Cancelar.
- **Aba Permissões:** "em breve".

O que for salvo fica persistido em `window.LojaRecompensas` (localStorage) e aparece de verdade na loja do aluno (`minha-area.html`), inclusive em outra aba aberta. **Enquanto ninguém salvar uma personalização, a loja do aluno continua idêntica à atual.**

## 2. Diagnóstico

**Camada de dados — `public/loja-recompensas.js`**
- O estado inteiro mora numa única chave, `lector_loja_recompensas_v1` (schemaVersion 2).
- `loadState()` (linhas ~511–573) monta o objeto `merged` **chave por chave**. Qualquer chave nova que não for adicionada ali **é descartada em silêncio** no próximo carregamento, inclusive no evento `storage` de outra aba.
- `writeStorageRaw()` (linhas ~485–494) engole o erro de cota e grava só em memória. Como a loja do aluno é **outra página**, um "salvo" que só ficou em memória nunca chega ao aluno. Hoje não existe nenhum retorno que avise essa falha.
- **Carrosséis:**
  - `state.carousels` guarda id, título e descrição.
  - A ordem vem da posição no array (`moveCarousel`).
  - O vínculo com as recompensas fica em `reward.carouselId`: cada recompensa está em no máximo 1 carrossel.
  - `deleteCarousel` desvincula as recompensas.
- `validateImageString` limita a imagem a 300 × 1024 **caracteres** de string. Já `prepareImage` (`adminUi.tsx`) limita a 300 KB de **bytes** decodificados, o que dá cerca de 400 mil caracteres em base64. Ou seja, uma imagem aceita pelo `ImageField` pode ser recusada pelo módulo. O editor novo precisa gerar imagens menores (ver D4).
- `_selfTest` (linhas ~1954–2114) faz backup e restaura o estado no `finally`. Os testes novos entram dentro desse `try`.

**Admin — `src/pages/admin/LojaCatalogo.tsx`**
- A edição de recompensa é controlada pelo estado `editing` e reaproveita `LojaHeader` com `editingLabel` (breadcrumb de 3 níveis).
- O `useEffect` em `[editing]` cuida do scroll, do foco no h1 e da devolução de foco via `data-lj-focus`.
- `CarouselModal` (linhas ~251–354) já faz criar/editar carrossel com título, descrição, membros e a tabela de recompensas, gravando direto (`addCarousel`/`updateCarousel`/`updateReward`).
- A visão "Carrosséis" (linhas ~725–757) usa `moveCarousel`.
- O componente `Modal` (`adminUi.tsx`) só tem os tamanhos `sm | md | lg`. As referências 3 e 4 pedem um modal mais largo.

**Loja do aluno — `minha-area.html`**
- **Hero:** `#lj-hero-banner` (linhas ~3783–3790) fica fora de `#panel-loja`. Tem gradiente fixo e título fixo "Loja de Recompensas".
- **Filtro:** o select `#lj-cat-filter` (linhas ~4348–4353) tem opções fixas no HTML, e o padrão é `car_fisico`.
- **`renderCatalog`** (linhas ~8700–8763) mostra:
  - uma grade filtrada por categoria;
  - ou, com o filtro "Todos os brindes", os grupos por carrossel na ordem de `getCarousels()`.
- **`render()`** (linhas ~8765–8790) é chamado por `subscribe`. O módulo já recarrega o estado no evento `storage` e notifica, então uma mudança salva no admin chega sozinha à aba do aluno.
- Os estilos ficam no bloco `.lj-*` (linhas ~2466–2810). Cartão = `.lj-clean-card`; carrossel horizontal = `.lj-products-carousel`.

## 3. Arquivos envolvidos

| Arquivo | Ação | Responsável |
|---|---|---|
| `public/loja-recompensas.js` | alterar | Antigravity |
| `src/types/loja-recompensas.d.ts` | alterar | Antigravity |
| `src/pages/admin/LojaCatalogo.tsx` | alterar | → agente frontend |
| `src/pages/admin/LojaPersonalizar.tsx` | criar (editor, lista de blocos, modais de banner e de cartão padrão) | → agente frontend |
| `src/pages/admin/LojaCarouselModal.tsx` | criar (o `CarouselModal` sai de `LojaCatalogo.tsx`, refeito no visual da ref-3) | → agente frontend |
| `src/pages/admin/RichTextEditor.tsx` | criar (editor de rich text sem dependência) | → agente frontend |
| `src/pages/admin/lojaUi.tsx` | criar (move `Icon`, `BrFlag`, `TYPE_LABEL`/`typeLabel`, `CHEVRON` de `LojaCatalogo.tsx`, sem mudar comportamento) | → agente frontend |
| `src/pages/admin/adminUi.tsx` | alterar (`Modal` ganha o tamanho `xl`; `prepareImage` ganha o parâmetro opcional `maxBytes`) | → agente frontend |
| `src/pages/admin/admin.css` | alterar (classes novas `.adm-lj-cz-*` e `.adm-modal-panel.is-xl`) | → agente frontend |
| `minha-area.html` | alterar (CSS `.lj-themed`/`.lj-block*` e JS dentro de `initLoja`) | → agente frontend |

**Não tocar:**
- `src/pages/admin/lojaStore.ts`: não precisa de mudança, porque o `version` já reage a `lojaestado` e a `storage`.
- Demais telas do admin.
- `admin.html`.
- Lógica de resgate/pedidos em `minha-area.html`.

**Justificativa dos arquivos novos:** `LojaCatalogo.tsx` já tem ~800 linhas. Além disso, o editor precisa do `CarouselModal`, de `Icon` e de `BrFlag`. Importá-los de `LojaCatalogo.tsx` dentro de um arquivo que o próprio `LojaCatalogo.tsx` importa criaria import circular. O movimento é mínimo e não altera comportamento.

## 4. Alterações necessárias (decisões)

### D1. Modelo de dados e API nova (Antigravity)

Nova chave opcional `state.storeConfig`:
- `null` = loja **não personalizada**. É o valor da semente e o de quem já tem dados salvos.
- **Sem bump de schema:** a chave ausente é tratada como `null`, então não há migração a gravar.

Tipos, a adicionar em `src/types/loja-recompensas.d.ts`:

```ts
export type LojaBannerRatio = '6x1' | '3x1' | '21x9' | '16x9' | '4x3' | '1x1' | '3x4' | '9x16' | '9x21';

export interface LojaStoreTheme {
  background: string;      // '' = padrão atual
  cardBackground: string;
  cardBorder: string;
  text: string;            // cor da fonte
  textSecondary: string;   // cor da fonte secundária
  titles: string;          // cor da fonte de títulos
}

export interface LojaStoreDefaultCard {
  showDescription: boolean;          // padrão true
  imageFit: 'contain' | 'cover';     // padrão 'contain' (visual atual)
}

export type LojaStoreBlock =
  | { id: string; type: 'banner'; ratio: LojaBannerRatio; images: string[] }
  | { id: string; type: 'carousel'; carouselId: string; showTitle: boolean; showDescription: boolean }
  | { id: string; type: 'richtext'; html: string };

export interface LojaStoreConfig {
  customized: boolean;          // derivado: false quando state.storeConfig === null
  name: string;                 // '' = "Loja de Recompensas"
  languages: string[];          // por enquanto só 'pt-BR'
  coverImage: string;           // '' = gradiente atual do hero
  theme: LojaStoreTheme;
  defaultCard: LojaStoreDefaultCard;
  blocks: LojaStoreBlock[];
  updatedAt: string | null;     // ISO
}

/** Entrada de saveStoreConfig: um bloco carrossel pode trazer "carousel" para criar/atualizar a entidade na mesma transação. */
export interface LojaStoreCarouselDraft { title: string; description: string; rewardIds: string[] }
export type LojaStoreBlockInput =
  | Exclude<LojaStoreBlock, { type: 'carousel' }>
  | { id?: string; type: 'carousel'; carouselId?: string; showTitle: boolean; showDescription: boolean; carousel?: LojaStoreCarouselDraft };
export interface LojaStoreConfigInput extends Omit<LojaStoreConfig, 'customized' | 'updatedAt' | 'blocks'> {
  blocks: LojaStoreBlockInput[];
}

export interface LojaStoreLimits {
  maxBlocks: number; maxBannerImages: number; maxImageChars: number;
  maxRichTextChars: number; maxConfigChars: number; maxNameChars: number;
  ratios: LojaBannerRatio[]; languages: string[];
}
```

Métodos novos (todos opcionais na interface `LojaRecompensasApi`, no padrão do arquivo):

| Método | Comportamento |
|---|---|
| `getStoreConfig(): LojaStoreConfig` | Sempre devolve um objeto. Se `state.storeConfig === null`, devolve o **padrão derivado**: `customized: false`, `name: ''`, `languages` só com pt-BR, `coverImage: ''`, todas as cores `''`, `defaultCard` padrão e `blocks` = um bloco carrossel por carrossel existente, na ordem de `state.carousels` (`id: 'blk_' + carousel.id`, `showTitle: true`, `showDescription: true`). Assim o editor já abre com os carrosséis atuais listados. |
| `saveStoreConfig(input): LojaResult & { config?: LojaStoreConfig }` | Substitui a configuração inteira. **Tudo ou nada** (ver abaixo). |
| `resetStoreConfig(): LojaResult` | `state.storeConfig = null`, salva e notifica. Não apaga carrosséis nem recompensas. |
| `sanitizeRichText(html: string): string` | Sanitizador por allowlist (ver D3). Usado no save e também pela loja do aluno, na hora de renderizar. |
| `isValidColor(value: string): boolean` | Mesma regra usada no save, para o editor validar no blur. |
| `getStoreConfigLimits(): LojaStoreLimits` | Expõe as constantes, para a UI não duplicar números. |

Constantes:
- `MAX_BLOCKS = 20`
- `MAX_BANNER_IMAGES = 5`
- `MAX_IMAGE_CHARS = 300 * 1024` (o mesmo limite de `validateImageString`)
- `MAX_RICHTEXT_CHARS = 20000` (contado depois de sanitizar)
- `MAX_CONFIG_CHARS = 1536 * 1024` (tamanho do `JSON.stringify` de `storeConfig`)
- `MAX_NAME_CHARS = 60`
- Título de carrossel até 80 caracteres; descrição até 200
- `RATIOS` = 6x1, 3x1, 21x9, 16x9, 4x3, 1x1, 3x4, 9x16, 9x21
- `LANGUAGES` = só pt-BR

**Validação em `saveStoreConfig`.** Mensagens em pt-BR, no padrão `{ success: false, message }`. Ao primeiro erro, retorna sem alterar nada.
- `input` precisa ser objeto.
- **`name`:** string com trim, até 60 caracteres. Vazio é permitido.
- **`languages`:** array não vazio. Todo item precisa estar em `LANGUAGES`; se faltar, assume pt-BR. Item desconhecido gera "Idioma não suportado: X".
- **`coverImage`:**
  - pode ser `''`;
  - ou passar em `validateImageString(v, false)` **e** em `isCssSafeUrl(v)`. Esse helper interno recusa aspas, parênteses, barra invertida, espaços, `<` e `>`, para a URL poder entrar em `url("...")` sem escapar do contexto CSS.
- **`theme`:** só as 6 chaves conhecidas; o resto é ignorado. Cada valor é `''` ou passa em `isValidColor`. A mensagem cita o campo, ex.: "Cor das bordas dos cartões inválida."
- **`defaultCard`:** `showDescription` booleano (padrão true); `imageFit` em `contain|cover` (padrão `contain`).
- **`blocks`:** array com até `MAX_BLOCKS` itens.
  - Os ids precisam ser únicos. Se faltar id, gera `'blk_' + Date.now().toString(36) + aleatório`, no padrão do arquivo.
  - `type` precisa estar em `banner|carousel|richtext`.
- **Bloco banner:**
  - `ratio` precisa estar em `RATIOS`;
  - `images` precisa ter de 1 a `MAX_BANNER_IMAGES` itens, cada um válido em `validateImageString` e em `isCssSafeUrl`.
- **Bloco carrossel:**
  - Se tiver `carousel` (rascunho): `title` obrigatório (até 80), `description` até 200, `rewardIds` únicos e existentes. Uma recompensa em dois rascunhos gera "A recompensa X está em dois carrosséis".
  - Se não tiver: o `carouselId` precisa existir.
  - O mesmo `carouselId` em dois blocos gera erro.
- **Bloco richtext:** `html` passa por `sanitizeRichText`. O resultado precisa ter texto visível (senão "Rich Text vazio") e no máximo `MAX_RICHTEXT_CHARS` caracteres.
- **Tamanho total:** se o `JSON.stringify` da configuração normalizada passar de `MAX_CONFIG_CHARS`, a mensagem é "A personalização ficou grande demais para o armazenamento do navegador. Remova imagens ou use arquivos menores."

**Aplicação.** Tudo é feito sobre `next = clone(state)`:
1. Cria ou atualiza as entidades de carrossel que vieram com rascunho. As criadas recebem `car_…` e vão para o fim de `next.carousels`.
2. Aplica os membros:
   - recompensa listada no rascunho de C recebe `carouselId = C`;
   - recompensa que estava em C e não está em nenhum rascunho recebe `carouselId = null`;
   - as demais ficam como estão.
3. Reordena `next.carousels` (invariante I2, em D2).
4. Grava `next.storeConfig` normalizado. Blocos carrossel guardam só `id, type, carouselId, showTitle, showDescription`. `updatedAt` recebe a data ISO atual.
5. **Commit:** `commitState(next)` (ver abaixo). Em caso de sucesso, devolve `{ success: true, message: 'Loja personalizada com sucesso!', config: getStoreConfig() }`.

**Infraestrutura no módulo:**
- `writeStorageRaw` passa a **retornar boolean**:
  - `false` só quando `localStorage.setItem` lança exceção (cota);
  - `true` quando grava, ou quando `localStorage` não existe (modo memória, ex.: Node).
  - Os chamadores atuais ignoram o retorno, então nada muda para eles.
- Novo `commitState(next)`:
  - `serialized = JSON.stringify(next)`;
  - se `writeStorageRaw` falhar, restaura `memoryStorage = JSON.stringify(state)` e retorna `false`;
  - se não, faz `state = next; notify();` e retorna `true`.
  - `saveStoreConfig` e `resetStoreConfig` usam `commitState`. Se falhar, a mensagem é "Não foi possível salvar: o armazenamento do navegador está cheio. Remova imagens ou use arquivos menores."
- Gancho só de teste: uma variável privada `failNextWrite` (não exportada) faz o próximo `writeStorageRaw` retornar `false`. É usada pelo `_selfTest` para simular cota cheia e é zerada no `finally`.
- `getSeedData()` ganha `storeConfig: null`.
- **`loadState()`, ponto crítico:**
  - adicionar `storeConfig: normalizeLoadedStoreConfig(parsed.storeConfig, merged.carousels)` ao `merged`;
  - a normalização é **tolerante**: se não for objeto, devolve `null`; completa as chaves que faltarem com os padrões; descarta blocos inválidos e blocos carrossel cujo `carouselId` não exista;
  - **não** lança erro e não grava.
- `isValidColor(v)`: string com trim, até 60 caracteres, e que case com **um** destes padrões (flag `i`):
  - hex: `^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$`
  - função: `^(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([-+0-9.,%/ a-z]*\)$` (sem parênteses internos, logo sem `url(`, `var(` ou `calc(`)
  - nome: `^[a-z]{3,20}$` (inclui `transparent`)
- Comentário de cabeçalho e objeto `api`: documentar e exportar os 6 métodos novos.

### D2. Blocos "carrossel" × carrosséis existentes (uma fonte de verdade)

- **A entidade carrossel continua sendo a única fonte** de título, descrição e membros (`reward.carouselId`). O bloco carrossel só **referencia** a entidade (`carouselId`) e guarda as opções de exibição na página inicial (`showTitle`, `showDescription`). Não existe lista de recompensas dentro do bloco.
- **Invariantes mantidos pelo módulo:**
  - **I1:** todo bloco carrossel aponta para um carrossel existente. `deleteCarousel(id)` remove os blocos que o referenciam.
  - **I2:** a ordem relativa dos blocos carrossel é igual à ordem desses carrosséis em `state.carousels`.
    - `saveStoreConfig` preenche as posições de `next.carousels` ocupadas por carrosséis referenciados com esses mesmos carrosséis, **na ordem dos blocos**. Os não referenciados ficam onde estão.
    - `moveCarousel`, quando `storeConfig !== null`, depois da troca reordena os blocos carrossel: as posições ocupadas por blocos carrossel são preenchidas na nova ordem de `state.carousels`. Banners e rich texts não se mexem.
  - **I3:** carrossel sem bloco continua existindo e aparece no filtro do aluno, mas fica fora da página inicial. `addCarousel`, quando `storeConfig !== null` e há espaço (`< MAX_BLOCKS`), acrescenta um bloco carrossel no fim (`showTitle`/`showDescription` true). Assim, um carrossel criado pela visão "Carrosséis" também aparece na loja personalizada.
- **Remover um bloco carrossel no editor** tira o carrossel só da página inicial; **não exclui a entidade**. A exclusão continua sendo feita pela visão "Carrosséis".
- **Migração / padrão:** não há gravação de migração. Enquanto `storeConfig === null`:
  - a loja do aluno usa exatamente o render atual;
  - o editor abre com o padrão derivado (um bloco por carrossel).
  - A loja só muda depois do primeiro "Salvar" no editor.
- **Criar/editar carrossel dentro do editor:** o modal "Criar Carrossel" **não grava na hora**. Ele devolve um rascunho `{ title, description, rewardIds, showTitle, showDescription }`, que vai para o bloco no estado do editor. Tudo é gravado junto no "Salvar" do editor, via `saveStoreConfig` (transação única). "Cancelar" o editor descarta tudo, sem deixar carrossel órfão.
- **Visão "Carrosséis" e `CarouselModal` atuais** (→ frontend):
  - O `CarouselModal` sai para `LojaCarouselModal.tsx`, com o visual da ref-3, e ganha a prop `variant: 'direct' | 'draft'`:
    - **`direct`:** usado pela visão "Carrosséis" e pelo "+ › Novo carrossel" da barra. Mantém a lógica atual de gravação imediata (`addCarousel`/`updateCarousel`/`updateReward`) e o botão "Excluir carrossel". Esconde os checkboxes Título/Descrição, que só fazem sentido na página inicial.
    - **`draft`:** usado no editor. Mostra os checkboxes e chama `onSubmit(draft)` sem tocar no módulo.
  - Na visão "Carrosséis", se `getStoreConfig().customized` for true e o carrossel não tiver bloco, mostrar no `hint` a etiqueta discreta "Fora da página inicial". As setas de ordem continuam funcionando (o módulo sincroniza os blocos pelo I2).
- **Semântica dos checkboxes da ref-3:** "Título" = exibir o título no topo do carrossel na loja; "Descrição" = exibir a descrição. O campo Título continua **obrigatório**, porque identifica o carrossel no admin e no filtro do aluno. O fundo cinza das pílulas é só o estilo da referência, não um estado desabilitado. Para carrossel novo, os dois checkboxes já vêm marcados.

### D3. Rich text sem dependência pesada + sanitização (XSS)

**Editor** (`RichTextEditor.tsx`, → frontend):
- `div contentEditable` com `role="textbox"`, `aria-multiline="true"` e `aria-label="Conteúdo do Rich Text"`.
- Barra de ferramentas própria com `document.execCommand`. Está obsoleto, mas é suportado por todos os navegadores atuais e evita trazer CKEditor/TipTap (centenas de KB) para um protótipo.
- Ao focar, chamar `execCommand('styleWithCSS', false, 'true')`, para que as cores virem `span style` em vez de `font`.
- Os botões usam `onMouseDown` com `preventDefault`, para não perder a seleção.

Ferramentas funcionais, mantendo o visual de duas linhas e os grupos da ref-5:
- desfazer, refazer;
- negrito, itálico, tachado, remover formatação;
- lista numerada, lista com marcadores, diminuir recuo, aumentar recuo, citação;
- alinhar à esquerda, ao centro, à direita, justificar;
- link (com campo inline para a URL; nada de `window.prompt`), remover link;
- linha horizontal;
- select "Formatação" (Parágrafo, Título 1/2/3 → `h2/h3/h4`);
- cor do texto e cor de fundo (`input type="color"`);
- botão "Código-Fonte", que alterna para um `textarea` com o HTML.

**Ficam fora (em breve), não exibidos:**
- recortar, copiar, colar (restrição da API de clipboard);
- ortografia, âncora, imagem, tabela, caracteres especiais;
- Estilo, Fonte, Tamanho;
- tela cheia, ajuda.

**Sanitização em camadas:**
1. **No admin:** ao carregar HTML no editor e ao sair do modo Código-Fonte, usar `editor.innerHTML = api.sanitizeRichText(html)`. Isso evita executar `<img onerror>` digitado no código-fonte dentro do próprio admin.
2. **No save do modal:** `html = api.sanitizeRichText(editor.innerHTML)`.
3. **No módulo:** `saveStoreConfig` sanitiza de novo.
4. **Na loja do aluno (o ponto de saída, obrigatório):** `A.sanitizeRichText(block.html)` antes de inserir. O localStorage pode ser adulterado por qualquer script ou aba da mesma origem.

**`sanitizeRichText`, no módulo:**
- Quando `DOMParser` existe, faz `parseFromString(html, 'text/html')`. O documento é inerte: não executa scripts nem carrega recursos.
- Percorre os nós e **reconstrói a saída como string**, escapando texto e valores de atributos. Não devolve o `innerHTML` do documento parseado (evita mXSS).
- Profundidade máxima de 20.
- Sem `DOMParser` (Node), devolve o texto inteiro escapado. É seguro e mantém o self-test rodando no Node.
- Isso não fere a regra "sem manipulação de DOM" do módulo: é só parsing num documento separado, sem tocar na página.

Allowlist:
- **Tags mantidas:** `p, div, br, hr, strong, b, em, i, u, s, strike, sub, sup, ul, ol, li, blockquote, h2, h3, h4, a, span`.
- **Removidas com o conteúdo:** `script, style, iframe, object, embed, template, noscript, svg, math, form, input, button, select, textarea, img, video, audio, link, meta, base`.
- **Outras tags:** desembrulhadas (mantém só os filhos).
- **Comentários:** removidos.
- **Atributos:** só `href` em `a` e `style` em qualquer tag permitida. O resto é descartado, inclusive todo `on*`, `class` e `id`.
- **`href`:** aceito só se começar por `https?:`, `mailto:`, `/` ou `#` (depois de trim e minúsculas, e sem caracteres de controle). Links `http(s)` recebem `target="_blank" rel="noopener noreferrer"`.
- **`style`:** só `color` e `background-color` (valor aprovado em `isValidColor`) e `text-align` (`left|right|center|justify`). As demais declarações são descartadas.

### D4. Imagens em localStorage (capa e banners)

- **Por imagem:** cada string passa em `validateImageString` (até 300 × 1024 caracteres) e em `isCssSafeUrl`.
- **No admin**, para caber nesse limite, o editor chama `prepareImage(file, maxSide, 200 * 1024)`:
  - novo 3º parâmetro opcional `maxBytes`, com padrão `MAX_IMAGE_BYTES` (as chamadas atuais não mudam);
  - 200 KB de bytes ≈ 273 mil caracteres, abaixo do limite;
  - `maxSide`: 1280 para a capa e 1600 para banners.
- **Por bloco:** até 5 imagens por banner e até 20 blocos.
- **Total:** a configuração serializada fica limitada a 1,5 MB de caracteres (`MAX_CONFIG_CHARS`). A cota de ~5 MB por origem, que varia por navegador (no Safari pode ser menor), é dividida com o resto do estado, inclusive as imagens das recompensas.
- **Cota real estourada:** `commitState` detecta e devolve `success: false`, com o estado e a memória intactos. Assim nunca há "salvo" que o aluno não vê.
- **UI (recomendado):** abaixo da lista de blocos, mostrar "Espaço usado pela personalização: X KB de 1.536 KB", calculado no rascunho com `JSON.stringify(draft).length` e `getStoreConfigLimits().maxConfigChars`.

### D5. "Idiomas" e "Editar cartão padrão" (protótipo só pt-BR)

**Idiomas:**
- Select em pílula, igual à ref-2, com "Português (Brasil)" marcado e fixo. "English" e "Español" aparecem desabilitados com o sufixo "(em breve)".
- Grava `languages` contendo apenas pt-BR.
- **Efeito na loja do aluno:** nenhum. A bandeira ao lado do nome usa o `BrFlag` que já existe; é decorativa ("texto em Português").
- **Em breve:** traduzir nome, títulos e rich text por idioma.

**Editar cartão padrão:**
- O botão laranja abre o modal "Cartão padrão" (tamanho `md`), com:
  - pré-visualização de um cartão da loja do aluno, usando as cores do rascunho;
  - "Mostrar descrição" (checkbox, padrão marcado);
  - "Ajuste da imagem": Conter (padrão, visual atual) ou Preencher.
- **Efeito no aluno**, só em modo personalizado: esconde `.lj-clean-desc` e/ou aplica `object-fit: cover` na imagem.
- **Em breve:** layout do cartão, texto e cor do botão.

**Permissões (aba):** `EmptyState` com o texto "Em breve: defina quais perfis podem ver a loja."

**Cadeado ao lado das cores (ref-2):** interpretado como "voltar ao padrão". O ícone aparece só quando a cor está personalizada e, ao clicar, grava `''`.

### D6. Como `minha-area.html` aplica a personalização (→ frontend)

Tudo fica dentro de `initLoja()`, chamado a cada `render()`. Envolver em `try`; se `A.getStoreConfig` não existir, tratar como não personalizado.

1. **`applyStoreConfig(cfg)`:**
   - **Tema:**
     - Para cada cor não vazia que passe em `CSS.supports('color', v)`, define em `#panel-loja` as variáveis `--ljt-bg`, `--ljt-card-bg`, `--ljt-card-border`, `--ljt-text`, `--ljt-text-2` e `--ljt-title`.
     - Liga a classe `lj-themed` (e `lj-has-bg` quando houver cor de fundo).
     - Quando `!cfg.customized`, **remove** as variáveis e as classes. Um "Restaurar" volta ao visual original sem recarregar a página.
   - **Hero** (`#lj-hero-banner .lj-hero-banner-inner`):
     - `.lj-hero-title` recebe `cfg.name`, ou "Loja de Recompensas" quando vazio ou não personalizado.
     - Com `coverImage`, aplica `background-image` = gradiente escuro translúcido + `url("…")`, com `background-size: cover`, e liga a classe `has-cover` (o título continua legível em branco).
     - Sem capa, limpa o estilo inline. A altura pode subir para até 10rem com capa; a decisão é do frontend.
2. **Filtro** (só em modo personalizado):
   - recria as opções de `#lj-cat-filter`: "Página inicial" (`home`), "Todos os brindes" (`all`) e um item por `getCarousels()`;
   - na primeira vez seleciona `home`;
   - se o valor escolhido sumir, volta para `home`.
   - Fora do modo personalizado, restaura as 4 opções originais e o `car_fisico`, só se tiverem sido trocadas.
3. **`renderCatalog`:** com o filtro em `home` e sem busca, renderiza os blocos. Com busca, `home` se comporta como `all`. Os demais caminhos ficam inalterados. O título `#lj-cat-heading` vira "Página inicial".
4. **`renderBlocks(cfg, …)`**, na ordem de `cfg.blocks`:
   - **banner:** `section.lj-block.lj-block--banner` com uma faixa de rolagem horizontal (scroll-snap, sem JS). Cada imagem vai num `figure` com `style="aspect-ratio: W / H"`, derivado de `16x9`, e `<img src="${esc(src)}" alt="" loading="lazy">`. A seção recebe `aria-label="Banner"`.
   - **carousel:**
     - Se o carrossel não existir ou não tiver recompensas, o bloco é pulado.
     - Se houver: `h3.lj-block-title` (se `showTitle`), `p.lj-block-desc` (se `showDescription` e houver descrição) e `.lj-products-carousel` com `cardHTML`.
   - **richtext:** `div.lj-richtext` com `A.sanitizeRichText(block.html)`.
   - **Nenhum bloco visível:** `.lj-state` com "A página inicial ainda não tem itens. Use o filtro para ver todos os brindes."
5. **`cardHTML(r, user, orders, opts)`:** o novo `opts` é opcional e só é passado em modo personalizado (`defaultCard`). Sem `opts`, o HTML gerado é idêntico ao de hoje.
6. **CSS novo**, só com seletores escopados e fallback igual ao valor atual. Sem `lj-themed`, nada muda.
   - Exemplos:
     - `.lj-themed .lj-clean-card { background: var(--ljt-card-bg, #fff); border-color: var(--ljt-card-border, #e2e8f0) }`
     - `.lj-themed .lj-clean-name { color: var(--ljt-text, #0f172a) }`
     - `.lj-themed .lj-clean-desc { color: var(--ljt-text-2, #64748b) }`
     - `.lj-themed :is(.lj-cat-title, .lj-block-title) { color: var(--ljt-title, #0f172a) }`
     - `#panel-loja.lj-has-bg { background: var(--ljt-bg); border-radius: 1rem; padding: 1.25rem }`
   - Estilos de `.lj-block`, do banner, de `.lj-richtext` (listas, citação, links) e de `.lj-clean-img-wrap.is-cover img`.
   - O preço continua laranja (marca).

## 5. Regras/impactos

- **Compatibilidade:**
  - Sem `storeConfig`, a loja do aluno e todas as telas do admin ficam visualmente idênticas às de hoje.
  - `_selfTest` mantém os 9 testes atuais com os mesmos números (a semente não muda, além de `storeConfig: null`).
  - `reset()` volta a loja ao padrão.
- **Riscos:**
  1. **`loadState` descartar `storeConfig`** se a chave não entrar no `merged`. Seria perda silenciosa, inclusive na sincronização entre abas. Coberto por um self-test de persistência.
  2. **Cota do localStorage**, já que todo o estado fica numa chave só. Mitigado com limites e `commitState`.
  3. **XSS:** rich text sanitizado em 4 pontos; cores validadas por regex e por `CSS.supports`; URLs de imagem sem caracteres que quebrem o `url("…")`; banners via `img src` escapado.
  4. **Duas ordens de carrossel:** resolvido pelo I2.
  5. **`execCommand` obsoleto:** aceitável para o protótipo, e a troca futura fica isolada em `RichTextEditor.tsx`.
  6. **`minha-area.html` tem mais de 9 mil linhas:** editar só o bloco CSS `.lj-*` e o corpo de `initLoja`, e preservar a lógica de resgate, pedidos e modais.
  7. **Tailwind:** nenhum colchete com dois-pontos dentro, nem neste plano nem no código novo.
- **Não tocar:**
  - `lojaStore.ts`;
  - `REWARD_DISPLAY_POINTS` e `REWARD_IMAGES` (peculiaridades atuais, fora de escopo);
  - fluxo de resgate;
  - outras abas de `minha-area.html`;
  - outras telas do admin;
  - CSS fora dos prefixos `.adm-lj-cz-*` / `.lj-themed` / `.lj-block*` / `.lj-richtext` / `.adm-modal-panel.is-xl`.
- **Divisão de arquivos:** o Antigravity mexe só em `public/loja-recompensas.js` e `src/types/loja-recompensas.d.ts`. O frontend mexe só nos demais arquivos da tabela. Ninguém edita arquivo do outro.

## 6. Plano de implementação

### Fase 1 — Antigravity (pré-requisito de tudo)

1. **Em `public/loja-recompensas.js`:**
   - adicionar as constantes (D1) e os helpers internos `isValidColor`, `isCssSafeUrl`, `escapeHtmlText`, `escapeAttr`;
   - adicionar `sanitizeRichText` (D3).
   - *Verificar:* `sanitizeRichText('<p onclick="x">a<script>b</script></p>')` no console do navegador devolve `<p>a</p>`.
2. Fazer `writeStorageRaw` retornar boolean, com o gancho `failNextWrite`, e criar `commitState(next)` (D1).
   - *Verificar:* os 9 testes atuais do `_selfTest` continuam passando.
3. Adicionar `storeConfig: null` em `getSeedData()` e `normalizeLoadedStoreConfig` no `merged` de `loadState()`.
4. Implementar `getStoreConfig` (com o padrão derivado), `getStoreConfigLimits`, `saveStoreConfig` (validação completa → `clone` → upsert de carrosséis → membros → reordenação I2 → `commitState`) e `resetStoreConfig`.
5. Ajustar `addCarousel` (I3), `deleteCarousel` (I1) e `moveCarousel` (I2), sempre condicionado a `state.storeConfig !== null`.
6. Exportar os 6 métodos novos no `api` e atualizar o comentário de cabeçalho.
7. **Self-tests novos** dentro do `try` do `_selfTest`. Para cada um, `record(...)` com nome em pt-BR. Onde o teste olha HTML sanitizado, usar regex aplicada **só dentro de tags** (ex.: procurar `on…=` apenas entre `<` e `>`), porque no Node a saída é texto escapado e pode conter as palavras como texto.
   - **10.** Depois do `reset()`, `getStoreConfig()` tem `customized === false`, 3 blocos carrossel na ordem `car_fisico, car_voucher, car_conteudo` e todas as cores `''`.
   - **11.** `saveStoreConfig` válido (nome "Loja Teste", `cardBorder` `#ff0000`, banner `16x9` com um data URL PNG pequeno, richtext `<p onclick="x">ok</p><script>alert(1)</script>`, os 3 blocos carrossel):
     - devolve `success` e `customized: true`;
     - o html salvo não tem tag `<script` nem atributo `on…` dentro de tag;
     - `loadState().storeConfig.name === 'Loja Teste'` (persistência).
   - **12.** Cor inválida (`red;background:url(x)`) devolve `success: false`, com a configuração anterior intacta (atomicidade).
   - **13.** Bloco carrossel sem `carouselId` e com `carousel` = título "Novo", `rewardIds` com `rew_caneca`: cria a entidade, `getRewardById('rew_caneca').carouselId` passa a ser o id novo e o bloco salvo o referencia.
   - **14.** `deleteCarousel` desse carrossel remove o bloco (I1). Em seguida, `moveCarousel('car_voucher','up')` deixa os blocos carrossel na nova ordem de `getCarousels()` (I2).
   - **15.** Com `failNextWrite = true`, `saveStoreConfig` devolve `success: false` e `getStoreConfig()` continua igual ao anterior.
   - **16.** `sanitizeRichText('<img src=x onerror=alert(1)><a href="javascript:alert(1)">l</a><strong>b</strong>')` não contém tag `<img`, nem atributo `on…` dentro de tag, nem `href` com `javascript` dentro de tag.
   - **17.** `resetStoreConfig()` volta a `customized === false`.
   - Garantir que o `finally` zera `failNextWrite`.
8. **Em `src/types/loja-recompensas.d.ts`:**
   - adicionar os tipos de D1 e os 6 métodos opcionais em `LojaRecompensasApi`;
   - **não** mudar os tipos existentes.
   - *Verificar:* `npm run lint`.
9. Rodar os critérios da Fase 1 (seção 7) e preencher `02-implementacao.md`.

→ **Checkpoint:** o reviewer revisa a Fase 1 antes da Fase 2 (recomendado, porque o contrato da API é a base da UI).

### Fase 2 — agente frontend, admin (depois da Fase 1)

10. Criar `lojaUi.tsx` movendo `Icon`, `BrFlag`, `TYPE_LABEL`/`typeLabel` e `CHEVRON` de `LojaCatalogo.tsx`, e ajustar os imports.
    - *Verificar:* `npm run lint`; a tela da Loja funciona igual.
11. Em `adminUi.tsx`:
    - `Modal` aceita `size="xl"` (`.adm-modal-panel.is-xl` em `admin.css`, ~min(1820px, 96vw));
    - `prepareImage(file, maxSide, maxBytes = MAX_IMAGE_BYTES)`.
12. Criar `LojaCarouselModal.tsx` (visual da ref-3, `variant` direct/draft, D2):
    - **Cabeçalho:** "Criar Carrossel" / "Editar Carrossel" em azul-marinho.
    - **Campos:** checkbox + rótulo "TÍTULO" + pílula cinza com `BrFlag`; o mesmo para "DESCRIÇÃO".
    - **Faixa de seleção** (fundo laranja-claro):
      - select de tipo (Brinde físico / Voucher / Trilha / Curso), filtrando as recompensas;
      - campo de busca com lupa e placeholder "Escolha um(a) …" conforme o tipo. Pode ser um combobox simples com lista filtrada (padrão ARIA combobox) ou input + datalist casando pelo nome exato; o frontend escolhe;
      - botão laranja "Adicionar".
    - **Tabela:** colunas TIPO / NOME / AÇÕES (remover). Estado vazio: "Nenhuma recompensa adicionada". Se a recompensa estiver em outro carrossel, mostrar a nota "Será movida de 'X'".
    - **Rodapé:** pílulas Salvar (laranja) / Cancelar (cinza).
    - **Em `LojaCatalogo.tsx`:** trocar o `CarouselModal` interno pelo novo com `variant="direct"` (mesma lógica de gravação de hoje). *Verificar:* criar e editar carrossel pela visão "Carrosséis" continua funcionando.
13. Criar `RichTextEditor.tsx` (D3): props `value` (html), `onChange`, `sanitize`.
14. Criar `LojaPersonalizar.tsx` (`onClose`, `onDirtyChange`):
    - **Rascunho:** inicializado uma vez com `api.getStoreConfig()`; blocos carrossel de referência guardam só a referência até serem editados.
    - **Abas:** Geral / Permissões, reaproveitando `.adm-lj-tabs`/`.adm-lj-tab` e a navegação por teclado do `RewardEditor`.
    - **Grade de campos** (ref-2):
      - capa: área quadrada tracejada "Imagem de capa", com upload, trocar e remover (`prepareImage(f, 1280, 200 * 1024)`);
      - "LOJA": pílula com `BrFlag`, placeholder "Nome";
      - "IDIOMAS" (D5);
      - 6 campos de cor em pílula. O fundo da pílula é a própria cor, com texto em contraste automático. Aceitam texto livre (hex, rgb, oklch, transparent) e um swatch que abre `input type="color"`. Validação no blur com `api.isValidColor`. Placeholder com o padrão atual, ex.: "Padrão (#e2e8f0)". Cadeado = voltar ao padrão (D5);
      - botão laranja "Editar cartão padrão" → modal do cartão padrão (D5).
    - **Botão "+"** circular laranja (abaixo da capa), com o menu "Adicionar banner / Adicionar carrossel / Adicionar Rich Text". Mesmo comportamento de teclado do menu "+" da Loja.
    - **Lista de blocos:**
      - estado vazio "Nenhum item cadastrado", centralizado;
      - cada item mostra o tipo, um resumo ("Banner · 16:9 · 2 imagens" / "Carrossel · Brindes Físicos · 5 recompensas" / "Rich Text · primeiros 80 caracteres do texto") e as ações Mover para cima, Mover para baixo, Editar e Remover (botões com `aria-label`);
      - remover não pede confirmação, porque é rascunho: o Cancelar desfaz.
    - **Modal "Editar Banner"** (ref-4, `size="xl"`):
      - "PROPORÇÕES DO BANNER": 9 botões desenhados no formato da proporção, num `role="radiogroup"`; o selecionado fica com borda laranja;
      - área de imagens com "Nenhuma imagem cadastrada" ou miniaturas na proporção escolhida, com remover e mover;
      - pílula "Arraste para cá ou **selecione** os arquivos" (input `multiple` + drag and drop; `prepareImage(f, 1600, 200 * 1024)`; até 5 imagens; erros inline);
      - Salvar exige ao menos 1 imagem.
    - **Modal "Editar Rich Text"** (ref-5, `size="lg"`): `RichTextEditor` + Salvar/Cancelar.
    - **Rodapé do editor:**
      - à esquerda, "Restaurar loja padrão" (só se `customized`; abre `ConfirmDialog`; depois chama `api.resetStoreConfig()` e fecha);
      - à direita, Salvar e Cancelar (`.adm-lj-ed-btn is-orange/is-light`).
    - **Salvar:** chama `api.saveStoreConfig(input)`.
      - Erro: `adm-alert` + toast.
      - Sucesso: toast "Loja personalizada com sucesso!" + `onClose()`.
    - **Cancelar com rascunho alterado:** `ConfirmDialog` "Descartar alterações?".
    - **Medidor de espaço** (D4).
15. Em `LojaCatalogo.tsx`:
    - na barra, depois do `.adm-lj-add`, o botão "Personalizar Loja" (`data-lj-focus="customize"`, classe `.adm-lj-cz-open`, pílula clara com borda, como na ref-1);
    - estado `customizing`;
    - quando aberto, renderizar `LojaHeader` com `editingLabel="Personalizar loja"` e `heading="Personalizar loja"`, mais `<LojaPersonalizar/>`;
    - incluir `customizing` nas dependências do `useEffect` de foco/scroll;
    - o voltar do breadcrumb com rascunho alterado abre o mesmo `ConfirmDialog` (novo `Dialog` kind `confirm-discard`, com dirty informado por `onDirtyChange`);
    - etiqueta "Fora da página inicial" na visão "Carrosséis" (D2).
16. Em `admin.css`, adicionar as classes `.adm-lj-cz-*`, seguindo os tokens `--adm-rc-orange`/`--adm-rc-ink` e as pílulas `.adm-lj-ed-*`.
    - *Verificar:* `npm run lint` e `npm run build`.

### Fase 3 — agente frontend, loja do aluno

Pode rodar em paralelo à Fase 2 depois da Fase 1, porque os arquivos são distintos. Se rodar em paralelo, o Orquestrador registra a divisão em `00-status.md`.

17. Em `minha-area.html`, adicionar o CSS de D6 (item 6) logo depois do bloco `.lj-clean-*`.
18. Dentro de `initLoja`: implementar `applyStoreConfig`, a sincronização do filtro, o ramo `home` em `renderCatalog`, `renderBlocks` e o `opts` em `cardHTML` (D6, itens 1 a 5). Chamar `applyStoreConfig(cfg)` em `render()` antes de `renderCatalog`.
    - *Verificar:* sem personalização, um screenshot da aba Loja fica idêntico ao anterior à mudança.

### Fase 4 — reviewer

19. Revisar o diff das Fases 1 a 3 contra este plano: invariantes I1–I3, sanitização nos 4 pontos, nenhuma mudança visual sem personalização, regra do Tailwind.

## 7. Critérios de validação

**Comandos (na raiz do projeto):**
- `npm run lint`: sem erros.
- `npm run build`: build concluído, sem erro ou aviso de CSS do Tailwind.
- Self-test no Node:
  `node --input-type=module -e "await import('./public/loja-recompensas.js'); const r = globalThis.LojaRecompensas._selfTest(); console.log(r.passedCount + '/' + r.total); process.exit(r.passed ? 0 : 1)"`
  → imprime `17/17` e sai com código 0.
- Self-test no navegador: em `http://localhost:3000/admin.html` (`npm run dev`), rodar `LojaRecompensas._selfTest()` no console → `passed: true`, 17/17. Depois do teste, o estado real continua o mesmo de antes.

**Aceite manual** (registrar no `02-implementacao.md` de cada fase o que foi conferido):
1. Sem personalização, `minha-area.html` › Loja fica idêntica à de hoje: hero com gradiente e "Loja de Recompensas", filtro "Brindes Físicos" por padrão, cartões com as mesmas cores.
2. Admin › Loja: o botão "Personalizar Loja" aparece depois do "+". Ao abrir, aparecem:
   - o breadcrumb "Configurações / Loja de recompensas / Personalizar loja";
   - as abas Geral e Permissões (com "em breve");
   - os 3 carrosséis atuais já listados como blocos.
3. Definir nome "Loja Lector", capa, cor dos cartões, cor das bordas, cor de títulos, um banner 21:9 com 2 imagens, um rich text com negrito e lista, e reordenar os blocos → Salvar. Na aba de `minha-area.html` já aberta, **sem recarregar**:
   - o hero mostra "Loja Lector" sobre a capa;
   - o filtro mostra "Página inicial";
   - os blocos aparecem na ordem salva;
   - as cores foram aplicadas.
4. "Criar Carrossel" no editor (título, descrição, 2 recompensas) → Cancelar o editor: nenhum carrossel novo existe na visão "Carrosséis". Repetir e Salvar: o carrossel existe, as 2 recompensas estão nele e ele aparece na loja do aluno.
5. Remover um bloco carrossel e salvar: o carrossel continua na visão "Carrosséis", com a etiqueta "Fora da página inicial", e continua no filtro do aluno, mas sai da página inicial.
6. Na visão "Carrosséis", mover um carrossel para cima: a ordem desses carrosséis na página inicial do aluno muda igual.
7. **XSS:**
   - no modo Código-Fonte, colar `<img src=x onerror=alert(1)><script>alert(2)</script><a href="javascript:alert(3)">x</a>` → nenhum alerta no admin nem no aluno;
   - injetar o mesmo HTML direto no localStorage (via console, editando `storeConfig.blocks` do JSON) e recarregar o aluno → nenhum alerta.
8. Cor inválida (ex.: `url(x)`) mostra erro no campo e o save é recusado, com mensagem.
9. Encher o banner até passar do limite: aparece mensagem clara e nada é salvo pela metade.
10. "Restaurar loja padrão" → a loja do aluno volta exatamente ao item 1, sem recarregar.
11. Teclado: o menu "+" navega com setas e fecha com Esc; os modais prendem o foco e fecham com Esc; o foco volta ao "Personalizar Loja" ao sair do editor.

## Perguntas em aberto

Nenhuma bloqueia; o plano segue com a opção recomendada em cada uma.

1. **Barra do rich text:** mostrar só os botões que funcionam (recomendado) ou copiar todos os botões do CKEditor da ref-5, deixando os sem função desabilitados com "em breve"?
2. **Visão padrão do aluno:** depois do primeiro "Salvar", a loja do aluno abre em "Página inicial" (blocos) em vez de "Brindes Físicos". Confirmar.
3. **Remover bloco carrossel:** tira o carrossel só da página inicial, sem excluí-lo. Confirmar.
4. **"Restaurar loja padrão":** não está nas referências, mas é recomendado para reversibilidade. Manter?
5. **Cadeado ao lado das cores:** interpretado como "voltar ao padrão". Se no legado ele tiver outro significado (ex.: herdar do tema da plataforma), avisar.
