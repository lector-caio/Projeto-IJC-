# Relatório de implementação — vitrine-certificacoes

Feito pelo agente `frontend`. Nenhum commit.

## Arquivos alterados
- `src/App.tsx`
- `public/assistir-treinamento/index.html`
- `public/inscricao/Inscricao Treinamento.html`: **sem alteração**. A inscrição já repassa `id` e `title` ao player (`NavLector.paraAssistirTreinamento()` → `comContexto`). O player recebe `/assistir-treinamento/?id=cert1-0&title=Certifica%C3%A7%C3%A3o+Fundamentals&origem=inscricao`.

## Alterações realizadas

### 1. Vitrine e categoria (`src/App.tsx`)
- `VITRINES`: nova `v15` "Vitrine Certificações" ("Provas de certificação Lector", categoria `Certificações`, cor `#059669`).
- `CATEGORIA_COR`: `'Certificações': 'bg-emerald-50 text-emerald-700'`.
- `CATEGORY_DATA`: nova categoria `cert` ("Certificações", sem subcategorias, `vitrines: ['v15']`), logo depois de `qa`. `'v15'` também entrou em `all.vitrines`.
- `VITRINE_SECTIONS`: `v15: ['cert1']`.
- `SECTIONS`: nova seção `cert1`, "Certificações Lector", `variant: 'avancado-1'`, com um único item `cert1-0` "Certificação Fundamentals" (thumb `course01`, autor "Lector", duração 30min, sem preço).
- Hero: a vitrine usa o padrão `HERO_SLIDES_DEFAULT`, sem mudança de código.
- **Carrossel de 1 item** (`ContentSection`): as setas laterais (degradê que aparece no hover) e o "Ver tudo" só são exibidos quando a seção tem 2 ou mais itens (`temVarios`). Com 1 item não há o que rolar e o "Ver tudo" levaria a uma grade com o mesmo card e o texto "1 itens". Todas as outras seções têm 11 itens, então nada muda nelas.

### 2. Player — curso de certificação (`public/assistir-treinamento/index.html`)
O modo é ativado quando `?id=cert1-0`. Sem id, ou com qualquer outro id, nada desse bloco é aplicado.
- **Estrutura**: no início do script principal, antes de `navItems` e dos cliques serem montados, a lista de conteúdos, a "Descrição" e o "Resumo" são trocados pelo conteúdo de três `<template>` (inertes no modo padrão). Os títulos (h1, topbar, card de resumo e `document.title`) passam a ser "Certificação Fundamentals". Os KPIs ficam "Aproveitamento requerido 60%" e "Carga horária 00H30M".
- **2 conteúdos**, no mesmo visual dos cards existentes:
  1. `1. AVALIAÇÃO — Certificação Fundamentals` (`data-open-avaliacao="avaliacao.html"`): abre a avaliação inline, como antes.
  2. `2. CERTIFICADO — Certificação Fundamentals` (`data-open-certificado`): chama o `openCertificateFlow()` que já existia. Começa `.locked` (classe e CSS que já existiam), com `aria-disabled="true"`, cadeado e o texto "Conclua a avaliação para liberar".
- **Regra de liberação**: o certificado é liberado quando a avaliação termina **aprovada**, usando o veredito da própria avaliação (≥ 60%).
  - A `avaliacao.html` não envia o resultado por `postMessage`. Ela só chama `window.parent.syncQuizNav()` quando muda de estado.
  - No modo certificação o player troca `window.syncQuizNav` por um wrapper. O wrapper lê o estado na tela da avaliação (mesma origem): `#quiz` visível = respondendo; `#resultStage` visível = terminou, com a nota em `#resultPct` e a aprovação em `#resultIco.ok`. Depois disso ele chama o `updateNavButtons()` original.
  - Depois de aprovado, o certificado continua liberado mesmo que a pessoa responda de novo, e vale a melhor nota.
  - Reprovado: o cadeado continua e a dica muda para "Seja aprovado na avaliação para liberar".
- **Estados mostrados**:
  - Avaliação: Não iniciado → Em andamento → Aprovado / Reprovado (ao responder de novo volta para "Em andamento"). Os gráficos P/A são atualizados e o card ganha o check verde quando aprovado.
  - Certificado: bloqueado → "Liberado — clique para emitir" (cadeado aberto, teal) → "Emitido" (check verde). Só conta como emitido quando o leitor do certificado abre de fato (um `MutationObserver` observa `body.certificate-reader`), porque a pessoa pode fechar o "Aguarde…" antes.
- **Progresso e aproveitamento**: o progresso do curso é a média dos 2 itens (0 → 50% com a avaliação concluída → 100% com o certificado emitido). O aproveitamento é a nota da avaliação. Os KPIs mostram a nota atual e o status NÃO INICIADO / EM ANDAMENTO / CONCLUÍDO. O gráfico de Desempenho mostra só a avaliação (`CONTENT_VALUES = [0]`), já que o certificado não tem nota.
- **Navegação anterior/próximo**: `navItems` passa a incluir `[data-open-certificado]`. Um item `.locked` não abre e não é destino do "próximo" (`updateNavButtons`). Ao terminar a avaliação aprovado, a seta "próximo" (desktop) ou o botão inferior (mobile) leva direto ao certificado.
- Os cards `[data-cert]` ficam fora do "marcar como visto" manual (`.conteudo:not(.locked):not([data-cert])`), para que o check reflita aprovação e emissão de verdade.
- CSS novo só para esse modo: `.cc-status.com-icone` (status com ícone) e `:focus-visible` nos cards `[data-cert]`.
- **Mudanças no código comum do player**: seletor de `navItems`, seletor dos cliques, guarda `.locked` e ramo do certificado em `openContentByIndex`, `nextLocked` em `updateNavButtons`, `CONTENT_VALUES` condicional e o seletor do "marcar como visto". Sem certificado nem item bloqueado na lista, nenhuma delas tem efeito, e o teste de equivalência abaixo confirma isso.

### Estados cobertos
- Loading: o "Aguarde… gerando certificado" e o page-loader já existentes.
- Erro: avaliação reprovada (status "Reprovado" e certificado continua bloqueado, com a dica).
- Vazio: estado inicial (Não iniciado, 0%, certificado bloqueado).
- Sucesso: Aprovado → Liberado → Emitido / CONCLUÍDO 100%.

## Testes executados
```
npm run lint
npx vite build --outDir <scratchpad>/build-cert --emptyOutDir
```
Testes no navegador (Playwright headless, Chromium) contra o dev server em http://localhost:3001:
1. Player sem id comparado com o original (`git show HEAD:…/index.html` servido como cópia temporária, já apagada). Comparação do `outerHTML` de `.app`, das classes do body, das setas e dos rótulos: depois do init, a cada "próximo" pelos 5 conteúdos, depois de clicar em cada card e no gráfico de Desempenho.
2. Player com `?id=a1-0&title=…` (outro curso): mesma estrutura de 5 conteúdos.
3. Player com `?id=cert1-0`:
   - Estado inicial.
   - Clique e Enter no certificado bloqueado.
   - Início da avaliação.
   - Respostas 100% corretas → aprovado → "próximo" → modal "Aguarde" → leitor com `uploads/Certificado.pdf` → voltar → "Emitido".
   - Gráfico de Desempenho.
4. Player com `?id=cert1-0`, cenário reprovado: respostas erradas → "Reprovado" e certificado continua bloqueado → "Responder novamente" ("Em andamento") → aprovado → liberado.
5. Player com `?id=cert1-0` no mobile (390×844): a avaliação abre em tela cheia com a navegação inferior desabilitada e a lista mostra os 2 itens.
6. Vitrine:
   - Mega menu Explorar (desktop) com a nova categoria.
   - Sidebar no mobile (390px): Certificações → Vitrine Certificações.
   - Breadcrumb, seção e card.
   - Setas e "Ver tudo" na seção de 1 item e na vitrine padrão.
   - Card → inscrição → "Fazer inscrição" → player.

## Resultado dos testes
- `npm run lint`: **passou sem erros novos**. Os 3 erros que aparecem são os pré-existentes (2 `key` em `VitrineBtn` em `App.tsx` e 1 em `ProfileScreen.tsx`); com `git stash` a contagem também é 3.
- `vite build`: **passou** (`✓ built in 2.86s`). Só o aviso de chunk > 500 kB, que já existia.
- Player sem id: **DOM idêntico ao original** em todos os passos, sem erros de JS.
- Curso de certificação:

  | Estado | Avaliação | Certificado | Progresso / Aproveitamento | Status | "Próximo" |
  |---|---|---|---|---|---|
  | Início | Não iniciado | bloqueado + aria-disabled | 0% / 0% | — | desabilitado |
  | Aprovado (100%) | Aprovado ✓ | Liberado | 50% / 100% | — | habilitado → abre o certificado |
  | Certificado emitido | Aprovado ✓ | Emitido ✓ | 100% / 100% | CONCLUÍDO | — |
  | Reprovado (0%) | Reprovado | bloqueado, "Seja aprovado…" | 50% / 0% | — | desabilitado |

  - Clique e Enter no certificado bloqueado: nada abre.
  - Gráfico de Desempenho: 1 barra.
  - Sem erros de JS.
- Vitrine:
  - O mega menu lista Corporativo, Produtos, Clientes, QA e **Certificações**; no hover mostra **Vitrine Certificações**.
  - Pela sidebar (mobile): breadcrumb "Certificações › Vitrine Certificações", 1 seção "Certificações Lector" com 1 card, 0 "Ver tudo", 0 setas.
  - Vitrine padrão continua com 2 "Ver tudo" e 4 setas.
  - Card → `/inscricao/Inscricao%20Treinamento.html?id=cert1-0&title=…&from=vitrine` → "Fazer inscrição" → `/assistir-treinamento/?id=cert1-0&title=…&origem=inscricao`, com os 2 conteúdos.

## Problemas encontrados
- **Pré-existente: no desktop, clicar numa vitrine do mega menu "Explorar" não troca a vitrine.** Vale para todas, inclusive "Vitrine QA". Os botões do `MegaMenu` só chamam `setActiveTab('Explorar')`, e o `Topbar` não recebe `setActiveVitrineId`. O mega menu **mostra** Certificações → Vitrine Certificações, mas o clique mantém "Corporativo › Vitrine Padrão". Pela sidebar (largura < 1024px, menu hambúrguer) a troca funciona. Não corrigi porque está fora do escopo ("só dados").
- A tela de inscrição mostra o título "Certificação Fundamentals" (via `?title=`), mas a descrição, o breadcrumb, a duração (3h 20min) e a lista de conteúdos (6 itens: PDF, SCORM, vídeo, avaliação e certificado) continuam genéricos, como em todos os cursos. Fora do escopo (a inscrição era só para repassar o id).

## Pontos que precisam de revisão
- A regra de liberação depende de ids internos da `avaliacao.html` (`#quiz`, `#resultStage`, `#resultPct`, `#resultIco.ok`), lidos pelo pai na mesma origem. Se a avaliação mudar esses ids, o certificado não libera. O comentário no código documenta isso. Alternativa mais robusta, fora do escopo: a avaliação enviar `postMessage({source:'avaliacao', nota, aprovado})`.
- O estado (aprovado/emitido) vive só na página. Ao recarregar ou voltar da vitrine, o curso recomeça bloqueado. Achei aceitável para o protótipo e deixa o teste repetível.
- O texto "Tentativa 1/2" do card da avaliação é estático, como nos outros cursos.
- O mínimo de 60% aparece em dois textos (KPI e Resumo). A decisão usa o veredito da própria avaliação.

## Desvios / pedidos ao Orquestrador
- Nenhum desvio de escopo. A inscrição não precisou de alteração.
- **Pedido de decisão (bloqueia o roteiro de validação no desktop)**: para o caminho "Explorar → Certificações → Vitrine Certificações" funcionar no desktop, o mega menu precisa trocar a vitrine. Proposta mínima em `src/App.tsx` (afeta todas as vitrines do mega menu, por isso não apliquei):
  - `Topbar` ganha a prop opcional `onSelectVitrine?: (id: string) => void` e repassa ao `<MegaMenu>`.
  - Nos botões de vitrine do `MegaMenu`: `onClick={() => { onSelectVitrine?.(vitrine.id); setActiveTab('Explorar'); }}`. São 3 lugares: vitrines diretas, vitrines sem subcategoria e a coluna 3.
  - Em `App`: `<Topbar … onSelectVitrine={handleVitrineChange} />`.
  - Fora da vitrine (`navbar.html`, nas telas estáticas) a prop não é passada e nada muda.
  - Enquanto isso, para testar no navegador: largura < 1024px → menu hambúrguer → Certificações → Vitrine Certificações.

---

# Rodada 2 — Tela de inscrição do curso de certificação

Contexto: o Orquestrador já aplicou e commitou (e39abc9) a rodada 1 e a correção do mega menu (`onSelectVitrine`). O pedido da rodada 1 ficou resolvido. Nenhum commit nesta rodada.

## Arquivos alterados
- `public/inscricao/Inscricao Treinamento.html`
- `public/inscricao/uploads/cert-fundamentals.jpg` (**novo**, 18 KB): cópia de `src/assets/lector/courses/c01-ai-business.jpg`, a mesma imagem do card na vitrine. Não dá para usar a imagem de `src/assets` direto: no build o Vite gera um caminho com hash, então uma página estática precisa da cópia. O arquivo é leve.
- `public/inscricao/Aprovacao Treinamento.html`: **sem alteração**. O hub (`/inscricao/index.html`) abre essa tela sem `id`, então o modo de certificação nunca seria ativado lá. A partir desta rodada as duas telas deixam de ser idênticas.

## Alterações realizadas
Tudo depende de `CURSO_CERT`, que só existe com `?id=cert1-0`. Nos outros casos é `null` e a tela continua igual.
- **Dados do curso** (objeto `CURSO_CERT`, logo depois de `MODO_APROVACAO`):
  - Título "Certificação Fundamentals" e categoria "Certificações".
  - Descrição: "Avaliação de certificação dos fundamentos da plataforma Lector. Quem for aprovado com 60% ou mais de aproveitamento recebe o certificado…".
  - Duração "30min" e capa `uploads/cert-fundamentals.jpg`.
  - Resumo coerente: prova online em 2 etapas, avaliação e depois certificado com 60% ou mais.
- **Turma**: uma só, "Turma única — com aprovação do gestor".
  - Gratuita, prazo indeterminado, vagas ilimitadas, `needsApproval: true`.
  - Campos coerentes com uma prova online: aula presencial "Não se aplica — prova online", instrutores "Equipe Lector", local "Online — Lector Live".
  - Observação: a inscrição precisa da aprovação do gestor.
  - `turmas = CURSO_CERT ? CURSO_CERT.turmas : filtrarTurmas(TURMAS_BASE)`, assim o filtro do modo direto não remove essa turma.
- **Conteúdos**: só "Avaliação — Certificação Fundamentals" (tipo Avaliação) e "Certificado de Conclusão — Certificação Fundamentals" (tipo Certificado), com os ícones de `CONTENT_TYPES` que já existiam. O mesmo vale para a aba Conteúdos no desktop e para a seção Conteúdos no mobile.
- **Textos da tela**:
  - Breadcrumb: "Treinamentos / Certificações / Certificação Fundamentals".
  - Título (topbar mobile, hero mobile e h1 desktop), descrição (desktop e mobile), badge de duração, capa (sidebar desktop e hero mobile) e Resumo (aba desktop e seção mobile).
  - "Sobre o autor" ficou genérico, como nos outros cursos; não estava no pedido.
- **Fluxo**:
  1. "Fazer inscrição" leva ao estado `pending` pelo `handleMainAction` que já existia (a turma é gratuita e tem `needsApproval`). Não há acesso ao conteúdo.
     - Desktop: o card da turma mostra "Aguardando aprovação do gestor".
     - Mobile: a faixa do card (que já existia) e a barra inferior, que passa a mostrar um status "Aguardando aprovação do gestor" no lugar dos botões.
  2. Controle de demo flutuante com "Demo: [Simular aprovação do gestor]", no mesmo visual do controle "Demo:" do `MODO_APROVACAO`.
     - Aparece só em `pending`.
     - Fica em `bottom: 24` no desktop e em `bottom: 72` no mobile, acima da barra inferior.
     - No mobile o botão tem área de toque maior.
  3. O clique leva a `enrolled`.
     - Desktop: "Inscrição aprovada" + "Acessar treinamento →".
     - Mobile: faixa "Inscrição aprovada pelo gestor" + "Acessar treinamento →" na barra inferior.
     - No curso de certificação o `useEffect` de inscrição direta **não redireciona sozinho** (`if (MODO_APROVACAO || CURSO_CERT || …) return`).
  4. "Acessar treinamento →" chama `NavLector.paraAssistirTreinamento()`, que leva a `/assistir-treinamento/?id=cert1-0&title=Certifica%C3%A7%C3%A3o+Fundamentals&origem=inscricao` (o player de 2 itens).

### Estados cobertos
- Padrão (turma única já selecionada).
- Aguardando aprovação (desktop e mobile).
- Aprovado com acesso.
- Erro e vazio não se aplicam: turma gratuita, sem pagamento nem campos personalizados.

## Testes executados
```
npm run lint
npx vite build --outDir <scratchpad>/build-cert2 --emptyOutDir
```
Testes no navegador (Playwright headless, Chromium), dev server em http://localhost:3001:
1. **Outro curso** (`?id=a1-0&title=…&from=vitrine`) comparado com o original (`git show HEAD:…` servido como cópia temporária, já apagada). Comparação do `#root.innerHTML` em desktop (1440px) e mobile (390px): carga inicial e depois da aba Resumo (desktop) ou da aba Conteúdo (mobile).
2. **Curso de certificação no desktop**: estado inicial → Resumo → "Fazer inscrição" → "Simular aprovação do gestor" → "Acessar treinamento →" → player.
3. **Curso de certificação no mobile (390px)**: aba Turmas → "Fazer inscrição" (barra inferior) → simular → aba Conteúdo → "Acessar treinamento →" → player.

## Resultado dos testes
- `npm run lint`: **3 erros, os mesmos pré-existentes**. Nenhum novo; o lint não cobre o HTML estático.
- Build: **passou** (`✓ built in 2.98s`), com `inscricao/uploads/cert-fundamentals.jpg` no output.
- Outro curso: **DOM idêntico ao original** no desktop e no mobile.
- Certificação no desktop:
  - Breadcrumb "Treinamentos / Certificações / Certificação Fundamentals".
  - 1 turma; nenhuma das outras turmas aparece.
  - Conteúdos: só Avaliação e Certificado; nenhum PDF ou SCORM.
  - Badge "30min" (sem "3h 20min"), descrição própria, Resumo próprio, capa `uploads/cert-fundamentals.jpg`.
  - Depois de "Fazer inscrição": "Aguardando aprovação do gestor", o botão de demo aparece, não há "Acessar" e a URL não muda.
  - Depois de simular: "Inscrição aprovada", o demo some e aparece "Acessar treinamento →". O botão leva a `/assistir-treinamento/?id=cert1-0&title=Certifica%C3%A7%C3%A3o+Fundamentals&origem=inscricao`, com os cards "1. AVALIAÇÃO…" e "2. CERTIFICADO…".
- Certificação no mobile:
  - Título e capa certos.
  - Pendente: a barra inferior mostra "Aguardando aprovação do gestor" e o demo aparece.
  - Aprovado: a barra mostra "Acessar treinamento →" e a faixa "Inscrição aprovada pelo gestor".
  - A aba Conteúdo mostra os 2 itens e o Resumo próprio.
  - O botão leva ao player com `id=cert1-0`.
- Nenhum erro de JavaScript.
- Screenshots conferidos (desktop inicial, pendente e aprovado; mobile pendente e aprovado).

## Pontos que precisam de revisão
- No desktop o nome da turma aparece cortado na linha recolhida ("Turma única — com aprov…"), como acontece com outros nomes longos. Em `default` o nome completo aparece no detalhe expandido; em pendente ou aprovado só a linha recolhida fica visível.
- O link "Ler descrição completa" aparece mesmo quando a descrição cabe em 2 linhas. É o comportamento que já existia.
- O estado da inscrição não é salvo: ao recarregar volta para "Fazer inscrição", como nos outros cursos.

## Desvios / pedidos ao Orquestrador
- Nenhum. O único arquivo novo é a imagem de 18 KB, permitida pelo plano ("se der para usar a mesma do card da vitrine sem copiar arquivo pesado").

---

# Rodada 3 — Cadastro facial antes da avaliação (curso de certificação)

Contexto: a rodada 2 foi commitada pelo Orquestrador (0d028cf). Nenhum commit nesta rodada.

> **SIMULADO.** A foto existe só na memória da página do player (variável `fotoRosto` e os `<img>` dos modais) e é descartada quando os modais fecham. Nada é enviado a servidor nem gravado (nem localStorage, nem sessionStorage). A "validação" é só um temporizador de 1,8 s. A câmera só liga depois da concordância e é desligada (tracks paradas) ao capturar, cancelar, avançar, desmarcar a concordância ou sair da página. O mesmo aviso está em comentário no código.

## Arquivos alterados
- `public/assistir-treinamento/avaliacao.html`: o "Iniciar avaliação" passa a pedir o cadastro facial **só** quando a avaliação está embutida num iframe marcado com `data-cadastro-facial`.
- `public/assistir-treinamento/index.html`: CSS e markup dos 2 modais, a marcação do iframe no curso de certificação e a lógica do fluxo.

## Alterações realizadas
- **Como a avaliação sabe que está no modo certificação**:
  - No bloco de estrutura do `?id=cert1-0`, o player marca `#inlineAvaliacaoFrame` com `data-cadastro-facial`.
  - A avaliação lê `window.frameElement.hasAttribute('data-cadastro-facial')`. É o mesmo critério que ela já usava para saber se está embutida (o id do iframe).
  - Na primeira tentativa usei `avaliacao.html#certificacao` no src. Isso **quebrava**: reabrir a avaliação (por exemplo, voltando do certificado) era tratado como navegação só de fragmento e o iframe ficava em branco. Troquei pelo atributo no iframe, que não mexe na URL e também não depende do "clean URLs".
- **Comunicação** (postMessage, no padrão já usado pelo SCORM):
  - O "Iniciar avaliação" envia `{source:'avaliacao', tipo:'pedir-cadastro-facial'}` ao player.
  - O player responde `{source:'player-treinamento', tipo:'cadastro-facial-ok' | 'cadastro-facial-cancelado'}`.
  - Os dois lados validam `event.source` (o player aceita só o próprio iframe; a avaliação aceita só `window.parent`). `targetOrigin` é `'/'` (mesma origem).
  - A avaliação começa a prova com `iniciarAvaliacao()`, o mesmo código de antes, extraído para uma função. A guarda `quiz.hidden && resultStage.hidden` evita iniciar duas vezes.
- **Modal 1 "Cadastre seu rosto"** (cobre a página inteira do player; `z-index: 180`, acima da avaliação em tela cheia no mobile):
  - Texto de finalidade, aviso LGPD e o checkbox "Concordo com o uso da minha imagem para identificação".
  - **A câmera só liga depois de marcar a concordância.** Desmarcar desliga a câmera e descarta a foto.
  - Câmera frontal (`facingMode:'user'`), espelhada, com guia oval (borda tracejada e o fundo fora do oval escurecido) e a dica "Posicione o rosto dentro da moldura".
  - Dicas: rosto centralizado, boa iluminação, sem óculos escuros ou boné.
  - Botões por estado:

    | Estado | Botões |
    |---|---|
    | Aguardando / abrindo / ao vivo | Cancelar + Capturar (habilitado só ao vivo e com concordância) |
    | Capturado | Tirar outra + Cadastrar rosto |
    | Erro | Cancelar + **Tentar novamente** (principal) + "Continuar sem câmera (demonstração)" |
    | Demonstração | Tentar novamente + Cadastrar rosto |

  - Captura: desenha o quadro num canvas, espelhado igual à prévia, gera um `toDataURL('image/jpeg')` que fica só em memória e para a câmera.
  - Erros com mensagem clara:
    - Permissão negada (`NotAllowedError`/`SecurityError`).
    - Nenhuma câmera (`NotFoundError`/`OverconstrainedError`).
    - Câmera em uso (`NotReadableError`).
    - Navegador sem `getUserMedia` (ex.: http fora de localhost).
    - Genérico.
  - Demonstração sem câmera: uma silhueta em SVG inline substitui a foto.
- **Modal 2 "Validando seu cadastro"**:
  - Mostra a foto num oval, com o spinner e "Validando…" (`role=status`, `aria-live=polite`) por cerca de 1,8 s.
  - Depois: borda verde, selo de check, "Rosto cadastrado com sucesso" e o botão "Iniciar avaliação", que fecha o modal e começa a prova de fato.
- **Cancelar**:
  - Pelo botão, pelo X ou por Esc, em qualquer ponto (inclusive durante a validação, quando o temporizador é cancelado).
  - Fecha o modal, desliga a câmera, descarta a foto e responde "cancelado". A avaliação continua na tela "Clique no botão abaixo…" com o foco no "Iniciar avaliação".
- **Depois de validado nesta página** (`rostoCadastrado`, só em memória):
  - "Responder novamente" não passa pelo cadastro (já não passava pelo botão de início).
  - Reabrir a avaliação e clicar em "Iniciar avaliação" começa a prova direto.
- **Acessibilidade**:
  - `role=dialog`, `aria-modal`, `aria-labelledby`/`aria-describedby`.
  - Foco preso no modal visível (Tab e Shift+Tab circulam), com o fundo (`.app` e o botão do menu) `inert`.
  - Foco inicial no checkbox; no Modal 2, foco no título e depois no "Iniciar avaliação". Ao fechar, o foco volta para a avaliação.
  - `:focus-visible` nos botões, no X e no checkbox.
  - Mensagens da câmera em `aria-live`. O spinner fica mais lento com `prefers-reduced-motion`.
- **Visual**:
  - No padrão do `.certificate-modal`: branco, raio 16 px, título #003b79.
  - Botões em pílula: o principal no laranja da marca (o mesmo `var(--orange)` do "Iniciar avaliação"), o secundário branco com borda.
  - Mobile (≤ 520 px): o modal ocupa a tela inteira, os botões ficam no rodapé e o resultado fica centralizado.
- **Outros cursos**: o iframe não é marcado, então o "Iniciar avaliação" começa a prova na hora, como antes. A avaliação aberta direto (fora do player) também não muda.

### Estados cobertos
- Carregando: "Abrindo a câmera…" e "Validando…".
- Erro: sem câmera, permissão negada, câmera em uso ou sem suporte, sempre com "Tentar novamente" e a demonstração.
- Vazio: aguardando a concordância.
- Sucesso: "Rosto cadastrado com sucesso" e depois a prova iniciada.

## Testes executados
```
npm run lint
npx vite build --outDir <scratchpad>/build-cert3 --emptyOutDir
```
Testes no navegador (Playwright headless, Chromium), dev server em http://localhost:3001:
- **Câmera simulada** (`--use-fake-device-for-media-stream`, permissão concedida):
  1. Iniciar → Modal 1 → Esc.
  2. Iniciar → concordar → ao vivo → Tab ×8 (foco preso).
  3. Capturar → Tirar outra → Capturar → Cadastrar rosto.
  4. Validando → sucesso → Iniciar avaliação.
  5. Responder tudo → "Responder novamente".
  6. Reabrir a avaliação → Iniciar.
- Cenário de cancelamento: cancelar pelo X durante "Validando…"; depois concordar e desmarcar.
- Mobile (390×844), com câmera simulada: fluxo completo.
- **Sem câmera** (Chromium sem dispositivo): concordar → erro → "Continuar sem câmera (demonstração)" → Cadastrar → Iniciar.
- **Outro curso** (`?id=a1-0`): abrir a avaliação → Iniciar.
- Player sem id comparado com o HEAD (cópia temporária, já apagada): mesmo teste de equivalência das rodadas anteriores.
- Durante todos os fluxos: monitoramento de requisições que não sejam GET e de localStorage/sessionStorage.

## Resultado dos testes
- `npm run lint`: **3 erros, os mesmos pré-existentes**.
- Build: **passou** (`✓ built in 2.84s`). O `index.html` e o `avaliacao.html` gerados contêm o fluxo.
- Câmera simulada:
  - Modal abre com o foco no checkbox, Capturar desabilitado, fundo `inert` e a prova sem iniciar.
  - Esc: modal fecha, prova não inicia, foco no `startBtn` da avaliação.
  - Concordar: track `live` e Capturar habilitado.
  - Tab circula entre checkbox → Cancelar → Capturar → X.
  - Capturar: foto `data:image/jpeg` e câmera parada (`streamCamera = null`).
  - Tirar outra: volta ao vivo.
  - Cadastrar: "Validando…" com o foco no título; depois "Rosto cadastrado com sucesso" com o foco em "Iniciar avaliação".
  - Iniciar: modal fecha, **a prova começa**, a foto é descartada e não há imagem no storage.
  - "Responder novamente" e reabrir a avaliação começam a prova sem o modal.
- Cancelar durante a validação: prova não inicia e `rostoCadastrado` continua `false`. Desmarcar a concordância desliga a câmera e volta para "aguardando".
- Mobile: tela cheia, prova começa no fim.
- Sem câmera: "Nenhuma câmera foi encontrada neste dispositivo." com "Tentar novamente" (principal), "Cancelar" e "Continuar sem câmera (demonstração)". A silhueta aparece, e o cadastro e a prova seguem.
- **Outro curso: "Iniciar avaliação" começa a prova direto, sem modal.** Player sem id: **DOM idêntico ao HEAD**.
- **Nenhuma requisição além de GET e nenhum erro de JavaScript** em todos os fluxos.
- Screenshots conferidos: desktop ao vivo, sucesso e erro; mobile ao vivo e sucesso.

## Pontos que precisam de revisão
- Testado com a câmera simulada do Chromium. A câmera real, o diálogo de permissão do navegador e o caso de permissão negada (`NotAllowedError`) precisam de verificação manual. Em http fora de localhost (ex.: IP da rede) o `getUserMedia` não existe; aparece "Este navegador não permite usar a câmera nesta página" e a demonstração continua possível.
- A concordância LGPD liga a câmera (a câmera não abre antes). Se o produto preferir abrir a prévia antes do aceite, basta ajustar o handler do checkbox.
- Contraste: o branco sobre `var(--orange)` (#E87722) dá cerca de 3:1. É o mesmo padrão do "Iniciar avaliação" e dos botões da marca no player; fica abaixo do AA para texto pequeno. Se quiserem AA, o token `--orange-dark` (#C4611A) dá cerca de 4,1:1.
- O cadastro vale só enquanto a página estiver aberta. Ao recarregar, ele é pedido de novo, como previsto ("ok guardar só em memória").

## Desvios / pedidos ao Orquestrador
- Nenhum desvio de escopo. Mudança de abordagem registrada: o sinal para a avaliação é o atributo `data-cadastro-facial` no iframe, e não um parâmetro ou hash na URL. Com o hash na URL, reabrir a avaliação deixava o iframe em branco.

---

# Rodada 4 — Checagem de dispositivos (câmera + microfone) antes da prova

Contexto: a rodada 3 foi commitada pelo Orquestrador (36a3eea). Nenhum commit nesta rodada.

> **Nada é gravado nem enviado.** Câmera e microfone só passam ao vivo pela página: o áudio vai para um `AnalyserNode` e não é ligado à saída; os quadros de vídeo só são lidos num canvas 64×48 para medir a luz e pelo detector de rosto, na memória. As únicas requisições externas novas são o download (GET) do `@vladmandic/face-api` e do modelo tiny-face-detector no jsDelivr. Elas só acontecem quando o `FaceDetector` nativo não existe. Ao sair do modal as tracks são paradas, o `AudioContext` é fechado e timers e `requestAnimationFrame` são cancelados.

## Arquivos alterados
- `public/assistir-treinamento/index.html`: Modal 3 (CSS, markup e lógica). No Modal 2 o botão virou "Continuar". O comentário que ainda citava `#certificacao` (sobra da rodada 3) foi corrigido. `NotSupportedError` ganhou mensagem própria nos Modais 1 e 3.
- `public/assistir-treinamento/avaliacao.html`: **sem alteração**. O protocolo "pedir-cadastro-facial" / "cadastro-facial-ok" continua o mesmo.

## Alterações realizadas
- **Fluxo**: Iniciar avaliação → Modal 1 (cadastre seu rosto) → Modal 2 (rosto cadastrado → **Continuar**) → **Modal 3 "Checagem de dispositivos"** → Continuar → a prova começa.
  - Cancelar (botão Cancelar ou Esc) em qualquer modal volta à tela inicial da avaliação sem iniciar.
  - Estado em memória:
    - `rostoCadastrado` sem `dispositivosOk`: o próximo "Iniciar avaliação" abre **direto o Modal 3**.
    - Os dois aprovados: "Responder novamente" e reabrir a avaliação começam a prova sem modal.
- **Layout** (seguindo a descrição do usuário, minimalista e sem animações decorativas):
  - Modal com largura `min(465px, 100%)` e altura `min(880px, 100vh − 32px)`; o corpo rola por dentro.
  - Fundo externo cinza-azulado (`rgba(71,85,105,.55)`, só neste modal); janela branca com raio de 12 px; blocos separados por linhas finas `#e5e7eb`.
  - Cabeçalho "Checagem de dispositivos" centralizado, em negrito, cinza-escuro, com linha embaixo. Sem X: a saída é Cancelar ou Esc, como descrito.
  - **Câmera**:
    - Rótulo e select com as câmeras reais (`enumerateDevices` depois da permissão, para vir com os nomes). Trocar a câmera reinicia o vídeo e as verificações.
    - Prévia ao vivo espelhada, com cantos arredondados e oval cinza que fica **verde só com exatamente 1 rosto detectado**.
    - À direita, a lista Resolução mínima / Posicionamento da face / Verificação do ambiente com ícone circular:

      | Estado | Ícone e texto |
      |---|---|
      | Verificando | anel cinza |
      | Aprovado | verde ✓ |
      | Falha | âmbar "!" com dica curta |
      | Não verificável | anel com traço |

  - **Microfone**:
    - Rótulo e select com as entradas de áudio. Trocar o microfone reinicia o teste.
    - Instrução `Pronuncie em voz alta: "Testando..."`.
    - Medidor com 24 barras verticais em tempo real (`role="meter"`, `aria-valuenow`) e escala "0 50 100".
    - Status "Teste de funcionamento": ícone neutro antes, verde quando aprovado.
  - **Rodapé**:
    - Linha em cima; **Cancelar | Continuar** dividindo a largura, separados por uma linha vertical, sem preenchimento.
    - Continuar fica cinza e desabilitado até as regras passarem; depois fica no laranja-escuro da marca.
  - **Mobile (≤ 520px)**: tela cheia, com vídeo e checklist empilhados.
- **Lógica real**:
  - Câmera e microfone são pedidos **juntos** (`getUserMedia`, vídeo com ideal de 1280×720 para medir a capacidade real). Se o pedido conjunto falha, cada um é pedido em separado para dizer qual falta.
  - **Resolução mínima**: `track.getSettings()` com `max(w,h) ≥ 640` e `min(w,h) ≥ 480` (vale também em retrato no celular). Mostra a resolução medida, ou "Abaixo de 640×480 (320×240)".
  - **Verificação do ambiente**: cerca de 3 vezes por segundo, o quadro é desenhado num canvas 64×48 para calcular a luminância média (BT.709) e a fração de pixels estourados (≥ 250), com média das últimas 4 amostras.
    - Média < 40: "Ambiente muito escuro".
    - Média > 215 ou mais de 35% estourado: "Luz forte demais".
  - **Posicionamento da face**:
    1. `window.FaceDetector` nativo, se existir **e** funcionar nesta plataforma (é testado com um `detect` real).
    2. Senão, `@vladmandic/face-api@1.7.15` carregado **sob demanda**, só quando o Modal 3 abre.
       - Script: `https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js`, com SRI `sha384-M5nePoB6/w/a9JhtegEibSLGiJy/+QMZZMfvcxjWVCQW/HPwrQ7i21V/Px/8AyVA` e `crossorigin="anonymous"`.
       - Modelo: `tinyFaceDetector` (pesos em `…@1.7.15/model`), `inputSize: 224`, `scoreThreshold: 0.5`.
       - Leitura a cada cerca de 250 ms.
    - Aprova com exatamente 1 rosto, centro a até 15% (horizontal) / 18% (vertical) do centro da área visível e altura do rosto entre 22% e 80% do quadro. A conta usa a mesma região 4:3 mostrada na prévia (`object-fit: cover`).
    - Dicas: "Nenhum rosto detectado", "Mais de um rosto", "Centralize o rosto", "Aproxime-se da câmera", "Afaste-se um pouco".
    - Para não piscar, aprova com 2 das últimas 3 leituras.
    - Sem detector (offline, CDN bloqueado, timeout de 20 s ou 5 erros seguidos): "Não foi possível verificar", neutro e **sem bloquear**. Numa próxima abertura o carregamento é tentado de novo.
  - **Microfone**: `AnalyserNode` (fftSize 1024) → RMS → dBFS → nível 0–100 (−60 dBFS = 0, 0 dBFS = 100). Aprova quando o nível fica ≥ 40 (cerca de −36 dBFS) por **500 ms somados**, para que só fala conte e um estalo pontual não. O medidor sobe na hora e desce cerca de 150 pontos por segundo. O `AudioContext` é criado dentro do clique; se nascer suspenso, qualquer toque no modal o retoma.
  - **Continuar** só fica habilitado com câmera ao vivo + resolução OK + ambiente OK + rosto OK (ou "não verificável") + microfone aprovado. Rosto e ambiente são medidos ao vivo; se a pessoa sai do enquadramento, Continuar volta a ficar desabilitado.
  - **Falhas** (permissão negada, sem dispositivo, em uso, sem suporte): um alerta (`role="alert"`) explica o que faltou, por dispositivo, e oferece "Tentar novamente" e **"Continuar sem verificação (demonstração)"**, rotulado como demonstração. Os itens afetados ficam em falha ("Sem acesso à câmera") e os selects ficam desabilitados.
- **Acessibilidade**: `role="dialog"` com `aria-modal` e título; foco preso no modal (incluindo os selects); Esc cancela; `label for` nos selects; checklist e status do microfone com `aria-live="polite"` (o DOM só muda quando o estado muda, para não repetir anúncios); medidor com `role="meter"`.

### Estados cobertos
- Carregando: "Abrindo a câmera e o microfone…" e "Carregando detector de rosto…".
- Verificando: anéis cinza.
- Erro: alerta com Tentar novamente e a demonstração; itens em falha com dica.
- Não verificável: o detector não carregou.
- Sucesso: todos verdes e Continuar liberado.

## Testes executados
```
npm run lint
npx vite build --outDir <scratchpad>/build-cert4 --emptyOutDir
```
Playwright headless (Chromium) contra http://localhost:3001, com **mídia simulada**:
- Vídeo: Y4M 640×480 gerado da foto `src/assets/hero-young-professional.jpg` (rosto real; brilho +60%, porque a foto original de estúdio tem luminância média 43), além de variantes escura, 320×240 e com dois rostos.
- Áudio: tom de 300 Hz e um WAV de silêncio.
- Um script de inicialização registrou todas as tracks e `AudioContext`s para conferir a liberação, além de todas as requisições.

Cenários:
1. Fluxo completo Modal 1 → 2 → 3 com rosto e tom → Continuar → prova. Depois, reabrir a avaliação.
2. Esc no Modal 3; Iniciar de novo; botão Cancelar.
3. CDN do jsDelivr bloqueado + vídeo padrão (sem rosto) + tom.
4. Escuro + silêncio; 320×240; dois rostos.
5. Sem dispositivos e sem permissão → "Continuar sem verificação (demonstração)".
6. Mobile 390×844 com rosto e tom.
7. Com `--enable-experimental-web-platform-features` (`FaceDetector` nativo).
8. Regressões: teste da rodada 3 adaptado ao botão "Continuar"; player sem id comparado com o HEAD; outro curso (`a1-0`).

## Resultado dos testes
- `npm run lint`: **3 erros, os mesmos pré-existentes**. Build: **passou** (`✓ built in 3.15s`).
- Resultados por cenário:

  | # | Cenário | Resultado |
  |---|---|---|
  | 1 | Tudo aprovado | O botão do Modal 2 é "Continuar". Continuar do Modal 3 liberou em **3,0 s** (face-api baixado e rosto detectado): resolução 640×480 ✓, face ✓ com oval verde, ambiente ✓, microfone ✓. Continuar → **prova iniciada**, 0 tracks vivas (de 3) e 0 `AudioContext` aberto (de 1). Reabrir → prova direto, sem modal. |
  | 2 | Cancelar | Esc → prova não inicia; tracks e áudio liberados. "Iniciar" de novo → **abre direto o Modal 3**. Botão Cancelar → mesmo resultado (0 tracks vivas de 5, 0 contextos abertos de 2). |
  | 3 | Detector indisponível | Rosto em "**Não foi possível verificar**" (neutro); Continuar **liberado** em 0,8 s com os outros itens ✓. |
  | 4a | Escuro + silêncio | "Ambiente muito escuro"; microfone continua verificando (medidor 0); Continuar desabilitado. |
  | 4b | Baixa resolução | "Abaixo de 640×480 (320×240)"; Continuar desabilitado. |
  | 4c | Dois rostos | "Mais de um rosto"; oval não fica verde; Continuar desabilitado. (O "muito escuro" desse cenário vem das faixas pretas da imagem de teste.) |
  | 5 | Sem dispositivo | O headless sem dispositivos gera `NotSupportedError`, que agora tem mensagem própria. Alerta com Tentar novamente e Continuar sem verificação (demonstração); a demonstração → prova iniciada. |
  | 6 | Mobile | Tela cheia com checklist empilhado; liberou em 3,5 s; prova iniciada. |
  | 7 | Detector nativo | `FaceDetector` existe e funciona (Vision do macOS): face ✓ em 0,8 s **sem baixar o face-api**. |
  | 8 | Regressões | Rodada 3 OK (Esc, cancelar na validação, refazer, reabrir, sem câmera → silhueta). O botão "Continuar" do Modal 2 abre o Modal 3. Player sem id idêntico ao HEAD. Outro curso começa a prova direto. |

- **Nenhuma requisição além de GET.** Requisições externas: só `face-api.js`, `tiny_face_detector_model-weights_manifest.json` e `tiny_face_detector_model.bin` (jsDelivr), além das fontes do Google que já existiam. Nenhum erro de JavaScript.
- Screenshots conferidos: aprovado, escuro, erro/demonstração e mobile.

## Pontos que precisam de revisão
- **Câmera e microfone reais precisam de teste manual do usuário.** Tudo foi validado com dispositivos simulados do Chromium; os limiares (luz 40–215, microfone ≥ 40 por 0,5 s, tamanho e centralização do rosto) podem precisar de ajuste fino com hardware real. Estão todos em `CHK` e em `avaliarRostos`.
- O face-api tem cerca de 1,3 MB (inclui o TensorFlow.js) mais 190 KB de modelo, baixados só quando não há `FaceDetector` nativo, que é o caso na maioria dos navegadores hoje. Em rede lenta, o item mostra "Carregando detector de rosto…" por alguns segundos; o limite é 20 s, depois disso fica "Não foi possível verificar" e não bloqueia.
- Dependência externa nova (jsDelivr). Ela tem SRI e versão fixa; se for preciso funcionar offline, os arquivos podem ser servidos de `public/`.
- O nome da câmera no select é o que o navegador informa (no teste aparece o caminho do arquivo da câmera simulada).
- Continuar segue as condições ao vivo de rosto e ambiente: se a pessoa sai do quadro, o botão volta a ficar desabilitado. É o comportamento pedido ("só libera com as regras"); o microfone, depois de aprovado, continua aprovado.

## Desvios / pedidos ao Orquestrador
- Nenhum desvio de escopo. Só `index.html` mudou. A rodada 4 não exigiu mudança no `avaliacao.html`.

---
# Rodada 7 — Retomada: gravação e envio para a Análise multifaixa

## O que foi encontrado no código local
- `git status` limpo; `HEAD` = `origin/main` = `8e6db5a`; sem stash nem outros worktrees. Todo o fluxo das rodadas 3–6 já estava no código e no Git.
- Artefatos de teste no scratchpad da sessão: `mock/servidor.cjs` (servidor falso v1) e `mock/recebido.json`.
- Já implementado e correto (conferido no código): cadastro facial → checagem de dispositivos → compartilhamento de tela (getDisplayMedia) → prova; gravação com MediaRecorder de `camera` (câmera + microfone dos dispositivos da checagem) e `tela` (stream do getDisplayMedia) do início da prova até a tela de resultado ("Enviar respostas"); arquivos concluídos (espera do evento `stop` de cada gravador) antes do envio; XHR multipart para `POST {base}/analises` com `faixas` + `papeis` na mesma ordem, `titulo`, `candidato`, `identificador`; painel com progresso, erro e "Tentar novamente" com os Blobs guardados; liberação de câmera/microfone/tela ao fim da tentativa e ao sair da página; "Responder novamente" passando pelo player (nova tela, nova gravação).

## O que foi corrigido
1. **Análise duplicada no reenvio.** O analisador só responde depois de converter os vídeos (ffmpeg); se a resposta se perde (tempo-limite do proxy, queda de rede) a análise já existe e o "Tentar novamente" criaria outra. Agora:
   - o `identificador` da tentativa é estável (`identificadorDe`);
   - logo após qualquer falha, e antes de qualquer reenvio, o player consulta `GET {base}/analises` e procura esse identificador (`analiseJaRecebida`); se achar, marca como enviado com o id encontrado, sem novo POST;
   - novo estado do painel: "Conferindo se as gravações chegaram ao servidor…".
   - Contrato conferido no código do analisador (`AnaliseRepository.listar` devolve todos os campos escalares) e por leitura na API publicada (o campo `identificador` existe em todas as análises; a de teste foi achada por ele).
2. **Falhas de rede sem saída.** O XHR agora trata `timeout` e `abort` além de `error`, todos pelo mesmo caminho (verificação + erro com "Tentar novamente").
3. Clique duplo em "Tentar novamente" não gera dois envios (guarda `enviandoAnalise` cobre também a fase de verificação).

Arquivo alterado: `public/assistir-treinamento/index.html` (só o bloco "Gravação da prova → Análise multifaixa"). Cópia do arquivo antes da edição: `scratchpad/index.antes-idempotencia.html`. **Sem commit/push** (pedido do usuário).

## Testes executados (servidor falso — nenhum envio ao servidor publicado nesta rodada)
Servidor falso v2 (`scratchpad/mock/servidor2.cjs`, porta 4502): guarda as análises, responde a `GET /analises` e simula resposta perdida no prefixo `/perde-resposta` (cria a análise e responde 504). Player em `localhost:3001/assistir-treinamento/?id=cert1-0`, câmera/microfone/tela simulados por canvas/oscilador, `window.__ANALISE_API_BASE_TESTE` apontando para o falso.

| Cenário | POSTs | Análises | Painel | Tracks após |
|---|---|---|---|---|
| A — normal | 1 | 1 | enviado (`teste-1`) | todas encerradas |
| B — resposta perdida (504 com análise criada) | +1 | +1 (sem duplicata) | verificando → enviado (`teste-2`, achada pelo identificador) | todas encerradas |
| C — servidor fora (porta sem serviço) | +0 | +0 | erro + "Tentar novamente" | — |
| C — servidor de volta, "Tentar novamente" com clique duplo | +1 | +1 | enviado (`teste-3`) | todas encerradas |

Conteúdo recebido em cada tentativa: `camera.webm` (video/webm, com áudio) e `tela.webm`, `papeis` = `camera`,`tela`, identificadores únicos. Durante a prova estavam ativas: tela, vídeo da câmera e microfone. Pedidos de compartilhamento de tela: 1 por tentativa (3). Sintaxe dos scripts conferida com `node` (`new Function`).

## Validação contra o servidor publicado
- Feita **uma vez, antes desta rodada** (código do commit 8e6db5a), com autorização do usuário: análise `065c2d59-954c-4dda-9505-336068d9b789` criada e analisada (status `CONCLUIDA`). Usou dispositivos simulados.
- O código desta rodada (anti-duplicata, timeout/abort) foi validado **apenas com o servidor falso**. Contra o publicado só foi feita leitura (`GET /saude`, `GET /analises`), sem criar análise.

## Teste manual de ponta a ponta (com dispositivos reais) — roteiro
Pré-requisito: Chrome ou Edge de desktop; câmera e microfone; abrir por `http://localhost:3001` ou pela URL da Vercel (https). Por IP de rede em http o navegador bloqueia câmera e tela.
1. Vitrine → Explorar → Certificações → Vitrine Certificações → card "Certificação Fundamentals" → Fazer inscrição → Demo: Simular aprovação do gestor → Acessar treinamento.
2. Iniciar avaliação → marcar a concordância → permitir a câmera → Capturar → Cadastrar rosto → aguardar "Rosto cadastrado com sucesso" → Continuar.
3. Checagem: escolher câmera e microfone; conferir os 3 itens verdes (resolução, rosto, ambiente) e falar "Testando..." até "Teste de funcionamento" ficar verde → Continuar.
4. No diálogo do navegador, compartilhar a **tela inteira** → a prova começa (sem aviso de gravação, por decisão de produto).
5. Responder durante 1–2 minutos (mexer em outras janelas, falar, sair do quadro por alguns segundos, para a análise ter o que mostrar) → "Enviar respostas".
6. Esperado: painel "Enviando gravações para análise… NN%" → "Gravações enviadas para análise." → clicar em "Abrir análise (demonstração)".
7. No proof-analyzer: a análise "Certificação Fundamentals — <nome> — <data/hora>" com as faixas **Câmera** (com áudio) e **Tela**, status saindo de ANALISANDO para concluída, e eventos na linha do tempo.
8. Reenvio (opcional): repetir com a rede desligada no momento do "Enviar respostas" → erro → religar → "Tentar novamente" → enviado; conferir no proof-analyzer que **não** há análise duplicada.
9. Liberação: depois do envio, o ícone de câmera do navegador apaga e a barra "compartilhando a tela" some.

## O que ainda depende de teste manual
- Câmera, microfone e diálogo de compartilhamento **reais** (todas as validações automáticas usaram dispositivos simulados).
- Tamanho real dos arquivos e tempo de envio numa prova longa (o limite do proxy à frente do analisador não foi verificado; o analisador aceita até 4096 MB).
- Comportamento em Safari (gravação em mp4) e em celular (sem compartilhamento de tela: só a faixa da câmera é enviada).

## Rodada 8 — Câmera no canto e envio mais rápido (2026-10-14, Orquestrador)

Pedidos do usuário: "durante a prova a câmera fica aparecendo no canto da tela" e "o tempo para enviar o vídeo tá demorando muito".

### Diagnóstico da demora (dados reais, só GET)
- Prova de 14/10 (análise `61701da2`): ~3 min 50 s gravados, e a análise só foi criada ~18 min depois do fim da prova.
- O analisador só responde ao `POST /analises` depois de normalizar cada vídeo (`VideoService.normalizarParaWeb`).
  - WebM/VP8 (o que gravávamos) → transcode completo para H.264 (`libx264 veryfast crf 23`), uma faixa por vez em paralelo, num servidor modesto.
  - MP4 H.264 + AAC → "fast path": só copia (`-c copy +faststart`).
- Medido localmente com os mesmos comandos do analisador: MP4 gravado pelo Chrome → `isWebReady=true`, cópia em 0,04 s; WebM → transcode.

### Mudanças em `public/assistir-treinamento/index.html`
- **Formato:** `tipoGravacao` prefere `video/mp4;codecs=avc1.42E01E,mp4a.40.2` (câmera) e `video/mp4;codecs=avc1.42E01E` (tela). Chrome e Safari gravam assim. Sem suporte (Firefox), cai no WebM como antes.
- **Tamanho:**

  | Faixa | Taxa | Áudio | Resolução e quadros |
  |---|---|---|---|
  | Câmera | 450 kbps | 64 kbps | 640×480, até 15 quadros/s |
  | Tela | 800 kbps | — | até 10 quadros/s (constraint no `getDisplayMedia`) |

- **Câmera no canto:** `<video id="cameraPip">` fixo no canto inferior direito.
  - Tamanho: 240×180, ou 112 px de largura no celular.
  - Espelhado, sem cliques (`pointer-events:none`), usando o mesmo stream da gravação.
  - Aparece quando a gravação da câmera começa e some em `encerrarGravacao`.
- **Painel de envio:** novo estado `processando` ("Gravações enviadas. Aguardando o analisador confirmar o recebimento…") quando o upload chega a 100% e falta a resposta.

### Testes (servidor falso :4502, Chromium com dispositivos simulados)
- `pip/testar.py`, fluxo completo de cadastro → checagem → tela → prova → envio:
  - câmera no canto escondida antes, visível e tocando durante (640 px, caixa 240×180, `pointer-events:none`) e escondida depois;
  - estados do painel: enviando → processando → enviado; sem erros de console.
- Arquivos recebidos pelo servidor falso, conferidos com ffprobe:

  | Arquivo | Vídeo | Áudio | Resolução | Quadros/s | Pronto para cópia |
  |---|---|---|---|---|---|
  | `camera.mp4` | H.264 | AAC | 640×480 | ~15 | **sim** |
  | `tela.mp4` | H.264 | — | 1440×810 | ~10 | **sim** |

- Nenhuma análise criada no servidor real.

### Ponto de atenção (decisão do produto)
O analisador detecta sozinho uma "webcam PiP" dentro da gravação de tela (`analiseService.ts`, "1.1 Detecção Automática de Webcam Picture-in-Picture") e cria uma faixa derivada "Webcam PiP". Com a câmera no canto, ela aparece na gravação da tela. Isso pode gerar:
- uma faixa extra analisada;
- alertas repetidos da câmera;
- um recorte com ffmpeg.

Correção sugerida, no repositório do analisador (fora deste projeto): pular a detecção de PiP quando a análise já tem uma faixa de câmera própria (não derivada).

### Não validado
- Upload real de uma prova longa com o novo formato: depende de uma prova de verdade.
- Safari com câmera e tela reais.

## Rodada 9 — Servidor do analisador fora do ar: reenvio automático (2026-10-14, Orquestrador)

O usuário fez uma prova de 5 min 27 s e recebeu "Não foi possível enviar as gravações. Sem conexão com o servidor de análise."

### Diagnóstico
Por volta das 14h29 (horário de Brasília), o servidor estava fora do ar:
- `119.8.150.97` recusa a conexão na porta 443, e a porta 80 está fechada;
- `GET /saude` não responde;
- conferido de novo depois: continua recusando.

Nenhuma versão do player conseguiria enviar. Quem cuida do analisador precisa religar o servidor.

### Fragilidades do player (corrigidas)
- **Perda silenciosa:** depois da falha, o aviso ao fechar a página não valia mais (`beforeunload` só olhava `enviandoAnalise || gravacao`). O aluno podia fechar e perder as gravações sem aviso.
- **Reenvio manual:** só acontecia se o aluno clicasse em "Tentar novamente".
- **"Conferindo…" sem fim:** `analiseJaRecebida` não tinha tempo-limite e podia prender o painel se o servidor aceitasse a conexão sem responder.

### Mudanças em `public/assistir-treinamento/index.html`
- **Reenvio automático:**
  - Espera 15 s, depois 30 s, depois 60 s entre tentativas, com contagem no aviso: "… Tentando de novo em N s. Não feche esta página."
  - Fechar o aviso não para as tentativas.
  - "Tentar novamente" cancela a contagem e tenta na hora.
  - Cada tentativa confere antes, por `GET`, se a análise já chegou; reenvio sem duplicar.
- **Quando reenvia sozinho:** só para falhas que podem melhorar, que são rede, tempo-limite, 5xx, 408 e 429. Um 4xx de validação mostra o erro sem repetir.
- **Aviso ao fechar:** `beforeunload` também avisa com envio pendente (`envioPendente`).
- **Tempo-limite de 15 s** no `GET /analises` da conferência.

### Teste (servidor falso)
`pip/testar-reenvio.py`:
1. Base inicial numa porta fechada (servidor fora do ar): erro com contagem automática.
2. O fechamento da página disparou o `beforeunload`.
3. Base trocada para o falso :4502 ("servidor voltou"): o reenvio automático concluiu com "Gravações enviadas para análise.", um único POST novo e sem erros de console.

### Limite que continua
As gravações ficam na memória da página. Se o aluno fechar a página mesmo com o aviso, elas se perdem. Para sobreviver a isso, seria preciso guardá-las no navegador (IndexedDB) e reenviar na próxima visita.

## Rodada 10 — Compartilhar todas as telas antes da prova (2026-10-21, Orquestrador)

Pedido do usuário: no compartilhamento de tela, identificar todas as telas do computador e só liberar a prova com todas compartilhadas; no envio para análise, mandar o vídeo de cada tela. Referência: protótipo `every-screen-movie-maker` (fluxo: conta os monitores e abre o diálogo do navegador uma vez por tela). Sem modal próprio: o fluxo normal continua, só o diálogo do navegador abre de novo para cada tela.

### Mudanças em `public/assistir-treinamento/index.html`
- **Contagem das telas:** `screen.isExtended` (não pede permissão). Com mais de uma tela, `getScreenDetails()` dá o número exato; o navegador pede uma vez a permissão "Gerenciamento de janelas". Se ela for recusada, a prova não começa e o aviso explica onde liberar. Navegador sem essas APIs (Firefox, Safari): 1 tela. Sem `getDisplayMedia` (celular): segue sem a etapa, como antes.
- **Um diálogo por tela:** "Continuar" abre `getDisplayMedia` seguidamente até ter todas as telas. O pedido usa `displaySurface: 'monitor'`, que já abre o diálogo na aba "Tela inteira".
  - Janela ou aba é recusada: "Escolha a tela inteira, não uma janela ou aba."
  - A mesma tela duas vezes (`deviceId`/`label`) também: "Essa tela já foi compartilhada. Escolha a outra tela."
- **Aviso na checagem** (`#checagemAvisoTela`), com contagem: "Detectamos 2 telas: compartilhe todas para iniciar a prova (1 de 2). Clique em Continuar para escolher a próxima." O próximo "Continuar" pede só as telas que faltam.
- **Clique duplo:** não abre dois pedidos (`pedidoTelas`).
- **Reentrada** ("Responder novamente" ou tela parada): pede todas as telas de novo. Se faltar alguma, a checagem reabre com o motivo, em vez de cancelar em silêncio.
- **Cancelar na checagem:** encerra as telas já compartilhadas.
- **Gravação:** uma faixa `tela` por tela (800 kbps cada). Arquivos `tela.mp4` com uma tela, `tela-1.mp4`, `tela-2.mp4`… com mais. Papéis enviados: `camera`, `tela`, `tela`…; o analisador já aceita várias faixas por análise. Fim da tentativa e `pagehide` encerram todas as telas.
- **Textos:** consentimento LGPD (Modal 1) passa a citar "todas as suas telas (cada monitor conectado)".

### Testes (Chromium/Playwright, servidor estático local :4610, POST interceptado — nada chega ao analisador real)
`testar_telas.py` (telas, `getScreenDetails` e `getDisplayMedia` simulados; câmera/microfone falsos do Chromium) — **passou, 9 cenários**:
1. 2 telas → 2 diálogos, prova começa, 3 faixas gravando; envio com `camera.mp4, tela-1.mp4, tela-2.mp4` e papéis `camera, tela, tela`; telas encerradas no fim; sem erros de console.
2. "Responder novamente" → pede as 2 telas; 2º diálogo fechado → checagem reabre com "(1 de 2)"; "Continuar" pede só a que falta e a nova tentativa grava as 3 faixas.
3. 2º diálogo fechado na primeira vez → aviso "(1 de 2)", checagem aberta; "Continuar" completa.
4. Mesma tela duas vezes / janela no lugar da tela → avisos próprios, prova não começa; "Cancelar" libera a tela já compartilhada.
5. 1 tela (`isExtended` falso) → sem `getScreenDetails`, 1 diálogo; envio `camera.mp4, tela.mp4`.
6. 1 tela, diálogo fechado / janela → avisos.
7. Permissão de "Gerenciamento de janelas" negada → aviso, nenhum diálogo.
8. Clique duplo em "Continuar" → 2 diálogos, não 4.
9. Outro curso (a1-0) → nada pedido.

`testar_real.py` (getDisplayMedia real do Chromium, 1 tela): tela `monitor` 1440×810 a 10 quadros/s, prova iniciada, faixas MP4 (H.264), sem erros.

### Não validado
- Dois monitores físicos de verdade: precisa de teste manual no Chrome/Edge com 2 telas.
  - Ver o pedido de "Gerenciamento de janelas" e os 2 diálogos.
  - Se o Chrome exigir um novo clique para abrir o 2º diálogo (ativação do usuário expirada), o aviso pede "Continuar" e ele abre a tela que falta.
- Monitor conectado no meio da prova não é detectado (a contagem é feita ao iniciar).

## Rodada 11 — Câmera sem imagem na gravação (2026-10-21, Orquestrador)

O usuário relatou: "a câmera parou de funcionar, não está gravando".

### Diagnóstico (análise 9df98fc6…, prova de 21/10 14:10, 2 telas)
- **`camera.mp4`:** 52 s, `temAudio: true`, `largura/altura 0×0`, `quadrosLidos 0`, status FALHOU. Os 831 KB correspondem a AAC a 128 kbps por 52 s, ou seja, só áudio, nenhum quadro de vídeo.
- **Telas:** `tela-1.mp4` (1366×768) e `tela-2.mp4` (1920×1080) chegaram certas.
- **Câmera no canto:** o analisador não a viu em nenhuma das telas ("não há webcam visível"). Indício de que a câmera não entregou imagem; não foi só o vídeo que se perdeu no arquivo.
- **Hipótese descartada por teste:** vídeo que começa atrasado não faz o MP4 sair só com áudio. O Chrome (151 e 155) espera o primeiro quadro antes de montar o arquivo.
- **Causa provável:** a checagem desligava a câmera recém-aprovada e a gravação a religava em seguida, no mesmo instante em que as telas começavam a gravar (agora 2). Nesse notebook a câmera religada ficou sem imagem a prova inteira. Não reproduz no Mac.

### Mudanças em `public/assistir-treinamento/index.html`
- **`tomarDispositivosDaChecagem()`:** a câmera e o microfone ao vivo da checagem passam direto para a gravação, sem desligar e religar. Sem os dois ao vivo (caminho de demonstração), a gravação abre os seus como antes.
- **`gravarCamera()`:** a câmera só começa a ser gravada quando o vídeo do canto já tem imagem (`loadeddata`).
  - Sem imagem em 4 s, ela é religada, até 2 vezes; na última tentativa, sem exigir o mesmo aparelho.
  - Se ainda não vier imagem, grava o que houver.
  - A prova não espera por isso.
- **`abrirCameraParaGravar(semIdExato)`:** reúso na religação.
- **Efeito colateral:** a câmera gravada passa a ter a resolução da checagem (ideal 1280×720, antes 640×480). O tamanho do arquivo continua limitado por 450 kbps.

### Testes
`testar_telas.py` — **passou, 12 cenários**:
- Os 9 anteriores, com 2 conferências novas no cenário 1: nenhum `getUserMedia` além do da checagem, e a câmera aparece no canto com imagem.
- **10.** Câmera da checagem sem imagem → 1 religação; a nova câmera tem imagem e é enviada.
- **11.** Câmera que nunca dá imagem → 2 religações; a prova começa sem esperar, e câmera e tela são gravadas.
- **12.** Prova termina enquanto a câmera espera imagem → câmera desligada e escondida, sem faixa órfã.

`reproduzir_camera.py` (câmera + 2 telas, ffprobe dos arquivos enviados), no Chromium 151 e no Chrome 155:
- `camera.mp4`: H.264 1280×720 + AAC;
- `tela-1.mp4`: 1366×768;
- `tela-2.mp4`: 1920×1080.

### Não validado
- A máquina onde a falha aconteceu (provavelmente um notebook Windows com monitor externo): precisa de nova prova real.
- Travamento da câmera no meio da prova, depois de já ter dado imagem: não é detectado.
