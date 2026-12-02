# Revisão — relatorio-analises (rodada 3: auditoria dentro do admin)

**Veredito:** APROVADO. Não há problemas bloqueantes nem importantes. Ficam 2 problemas menores, que podem ser corrigidos agora ou depois, a critério do Orquestrador. O item 1 é o mais relevante.

**Escopo respeitado?** Sim.
- Nesta rodada mudaram só `AuditoriaAnalise.tsx` (novo), `analisesComum.tsx` (novo), `RelatorioAnalises.tsx` e `admin.css`, como diz o `02-implementacao.md`.
- `AdminShell.tsx`, `AdminSidebar.tsx` e `relatorioUi.tsx` não foram tocados: os horários de modificação (09:24 e 09:37) são anteriores ao plano da rodada 3 (09:53).
- O `git diff` do `admin.css` é um único bloco adicionado (`@@ -5887,0 +5888,700`), sem nenhuma linha removida ou alterada.
- As classes `.adm-au-*` e `.adm-an-review-btn` só aparecem em `AuditoriaAnalise.tsx`, `RelatorioAnalises.tsx` e `admin.css`.
- Não há dependências novas. `src/App.tsx`, `public/inscricao/*` e `src/assets/*` foram ignorados, como pedido.

**Testes rodados pelo reviewer** (scratchpad = `/private/tmp/claude-501/-Users-suportelector-0710---Tela-Recompensas-tela-recompensas/e34ffd80-a8b7-4fe1-9c9d-a43a1c25a59b/scratchpad/`):
- `npx tsc --noEmit -p .`: só os 3 erros antigos (`src/App.tsx:1777`, `src/App.tsx:1787` e `src/components/screens/ProfileScreen.tsx:242`). Nenhum erro nos arquivos da tarefa.
- `teste-r3.cjs` (cópia em `review-r3/`, com as capturas desviadas para lá), contra o servidor falso 4781: **42/42 OK**.
- `teste-relatorio.cjs` (cópia, regressão da lista): **55/55 OK**.
- `test-adv-r2.cjs` (XSS, CSV, corridas da lista): **15/15 OK**.
- Testes adversariais próprios, com o servidor falso do reviewer na porta 4797 (`review-r3/mock-r3.cjs`) e os scripts `adv-r3.cjs`, `foco-r3.cjs`, `t2-latencia.cjs` e `largura-r3.cjs`. Nenhum pedido foi ao servidor real (contado pelo navegador: 0). Resultados:
  - **Concorrência entre selects:** com A lento (2 s) e falhando e B rápido gravando, A volta e mostra o erro, B fica gravado, e servidor e contador batem ("1 de 5"). OK.
  - **Mesmo select:** digitação rápida ("i", "p", "c") gera 1 PATCH só, e tela = servidor. Uma resposta antiga não pode sobrescrever uma decisão nova, porque o select fica desabilitado até a resposta chegar e cada linha usa atualização funcional por id. OK.
  - **ids com `/ ? # ..`:** o GET do detalhe, o PATCH (`/eventos/ev%2F..%2F..%2Fanalises%2Frv-1%3Fx%23y`), o `src` do vídeo e o link "Abrir no analisador" saem codificados. O corpo do PATCH é só `{"status":"confirmed"}`. OK.
  - **Miniaturas:** `data:image/svg+xml`, data URL com aspas e `http://…` viram placeholder. Só `data:image/png|jpeg…;base64` é exibida. Nada externo é buscado e nenhum script executa. OK.
  - **Player:** alerta antes do offset → 0 s. Trocar de alerta com o player aberto → 25 s (tela, offset 5) e 40 s (câmera). Esc com o foco num select e o player aberto fecha só o player, e o segundo Esc fecha o modal. OK.
  - **Largura:** sem rolagem lateral do modal em 1280, 1440, 768 e 390 px. OK.
- **Servidor real, só GET (curl):** a lista atual foi comparada com o retrato `real.json`, feito às 09:38, antes da rodada 3. Resultado: 8 análises, **0 diferenças** em status, gravidade, `atualizadaEm` e veredito dos alertas. A análise mais recente tem 7 miniaturas, todas `data:image/jpeg;base64` e aceitas pela regra, e nenhum evento em faixa derivada.

**Conferido no código e sem problema:**
- **Rotas:** só existem 3 `fetch`: `GET /analises`, `GET /analises/:id` e `PATCH /eventos/:id`. O vídeo vai por `<video src>`. Não há DELETE, `/analisar`, `procurar-camera` nem `extrair-camera`.
- **Valores do PATCH:** o select só oferece os 4 valores de `ACOES`, e a opção vazia "—" é `disabled`. O mesmo conjunto é o que o analisador aceita (`atualizarEvento`, `permitidos`).
- **Carga:** o GET do detalhe tem tempo-limite de 20 s e é abortado ao desmontar. A resposta de uma carga substituída é ignorada (`cargaRef.current !== ctrl`).
- **Segurança:** não há `dangerouslySetInnerHTML`.
- **Esc:** o listener do player fica em `window`, na fase de captura, e roda antes do listener do `Modal`, que fica em `document`, também na captura.
- **Instante:** a conta é igual à de `Mesa.tsx:116` do analisador.
- **CSS:** todos os seletores do bloco novo, da linha 6240 até o fim, têm `.adm-au-*`. O único `@keyframes` usado é o `admAnSpin`, que já existia. Não há vazamento para outras telas.

## Problemas

### 1. Fechar o modal durante "Salvando…": a lista recarrega antes do PATCH e uma falha posterior não é avisada
- **Problema:** `fechar` chama `onClose(true)` quando ainda há gravação em curso, e o pai chama `reload()` na hora. Nada espera o PATCH terminar.
  - Se o fechamento vem antes de o PATCH chegar ao servidor (o PATCH com `Content-Type: application/json` passa antes por um preflight `OPTIONS`), o `GET /analises` sai primeiro e a lista volta com o estado antigo.
  - Se o PATCH falhar depois de o modal fechar, `vivo.current` já é `false`. O erro é descartado e não há aviso em lugar nenhum.
- **Arquivo:**
  - `src/pages/admin/AuditoriaAnalise.tsx:177` (`fechar`) e `:196-197` (catch com `if (!vivo.current) return;`);
  - `src/pages/admin/RelatorioAnalises.tsx:761-765` (`onClose` → `reload()` imediato).
- **Evidência** (servidor falso do reviewer, `review-r3/adv-r3.cjs` e `t2-latencia.cjs`):
  - Preflight de 1,5 s, decidir e fechar logo em seguida. Ordem no servidor: `OPTIONS /eventos/ev-a` → **`GET /analises`** → `PATCH /eventos/ev-a`. Depois, o "Detalhes" da linha mostra **5 pendentes**, mas o servidor já tem 4.
  - Com a latência medida do servidor real (cerca de 80 ms por ida e volta), o mesmo erro aparece quando o fechamento vem até cerca de 80 ms depois da escolha. Fechando 100 ms ou 300 ms depois, a ordem fica certa.
  - PATCH que falha 1,5 s depois de fechar: o servidor continua `needs_review` e a tela não tem nenhum `role="alert"` (`avisos na tela: []`).
- **Impacto:**
  - Com o servidor saudável, a janela é pequena. O efeito é a contagem de pendentes, confirmados e descartados do "Detalhes" (e do CSV) ficar desatualizada até o próximo "Atualizar".
  - Com o servidor lento, que já aconteceu hoje, o "Salvando…" pode durar até 20 s, e é natural o auditor fechar nesse meio-tempo. Se a gravação então falhar, a decisão se perde sem aviso. Exemplo: trocar "Procede" por "Não procede" deixa gravado "Procede".
- **Correção necessária:** ao fechar com gravações em curso, esperar que elas terminem antes de recarregar, ou impedir o fechamento enquanto houver "Salvando…" (por exemplo, desabilitar Fechar, X e Esc, ou pedir confirmação). Se uma gravação falhar depois de o modal fechar, avisar na tela do relatório. Uma forma simples é guardar as promessas dos PATCH num ref e chamar `onClose` só depois de `Promise.allSettled`, informando se houve falha.
- **Severidade:** menor (janela curta com o servidor saudável; perda silenciosa só com falha durante a gravação)

### 2. O foco do teclado cai para `<body>` quando o select é desabilitado durante "Salvando…"
- **Problema:** ao mudar a Ação pelo teclado, o select recebe `disabled`. O Chromium tira o foco dele e manda para `<body>`, e o foco não volta ao select depois da gravação.
- **Arquivo:** `src/pages/admin/AuditoriaAnalise.tsx:399` (`disabled={saving}`)
- **Evidência** (`review-r3/foco-r3.cjs`, depois de focar o select e digitar "i"):
  ```
  depois de "i": inconclusive {"tag":"BODY","dis":null,"inModal":false}
  ```
  O Tab seguinte vai para o próximo elemento do modal, porque o Chromium guarda o ponto de partida da navegação. O foco preso continua valendo nesse navegador, mas o leitor de tela perde o contexto a cada decisão.
- **Impacto:** acessibilidade. O auditor que usa teclado ou leitor de tela perde a posição a cada uma das N decisões, e o plano pede foco preso no modal.
- **Correção necessária:** devolver o foco ao select ao terminar a gravação quando `document.activeElement` for `body`. Outra opção é trocar `disabled` por `aria-disabled="true"` e ignorar mudanças enquanto `salvando[ev.id]`.
- **Severidade:** menor

## Observações (não são defeitos desta entrega)
- **PATCH que passa do tempo-limite de 20 s, mas o servidor grava:** a tela volta ao valor anterior e diz "não respondeu em 20 segundos", enquanto o servidor fica com o valor novo. Ao fechar, a lista não recarrega. Reproduzido (`adv-r3.cjs 5`). É um efeito do tempo-limite no cliente, e o auditor pode repetir a decisão sem prejuízo, porque a gravação é idempotente. O item 1 resolveria parte disso.
- **Efeito colateral do vídeo, já apontado no relatório:** em faixa derivada sem arquivo, `GET /faixas/:id/video` faz o analisador gerar o recorte com ffmpeg e atualizar `caminho` (`analiseController.ts:519-538`). Isso não gasta créditos de IA, e hoje nenhum evento real está em faixa derivada.
- **Comentário desatualizado:** `RelatorioAnalises.tsx:697` ainda diz que "Revisar análise" abre o analisador em nova aba. O código abre a auditoria.

## Contagem
- Bloqueante: 0
- Importante: 0
- Menor: 2

## Itens das rodadas anteriores
- **Item 1 de `03-revisao.md` (injeção de fórmula no CSV e no Copiar):** continua resolvido. `test-adv-r2.cjs` deu 15/15, e o check "CSV sem células iniciadas por = + - @" passou.
- **Item 2 de `03-revisao.md` ("Alta" em vermelho com alto descartado):** continua resolvido. `RelatorioAnalises.tsx:531` usa `g.graves`, e o check de `teste-relatorio.cjs` passou (55/55).
- **Regressão da rodada 3 na lista:** nenhuma. O clique na linha continua abrindo "Detalhes", e o botão abre a auditoria sem abrir nova aba.
