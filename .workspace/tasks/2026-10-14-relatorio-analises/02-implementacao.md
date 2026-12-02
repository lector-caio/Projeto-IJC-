# Relatório de implementação — relatorio-analises

Executado pelo agente **frontend** (tarefa só de frontend). Sem commit/push.

## Arquivos alterados
| Arquivo | Mudança |
|---|---|
| `src/pages/admin/RelatorioAnalises.tsx` | **novo** — tela Relatórios › Análises de provas |
| `src/pages/admin/AdminShell.tsx` | +3 linhas: import, seção `rel-analises` ("Análises de provas", grupo Relatórios) e render |
| `src/pages/admin/AdminSidebar.tsx` | +5 linhas: novo grupo da árvore de Relatórios **"Certificação" › "Análises de provas"** (`#rel-analises`) |
| `src/pages/admin/admin.css` | +~340 linhas **no fim do arquivo**, todas com prefixo `.adm-an-*` ou escopadas em `.adm-an-page` (nenhuma regra existente foi alterada) |

Não tocados: `src/App.tsx`, `src/assets/*`, `public/inscricao/*`, `public/assistir-treinamento/*`, `relatorioUi.tsx`. Sem dependências novas (ícones `ExternalLink`/`RefreshCw` do `lucide-react`, que já estava no projeto).

Rota: `http://localhost:3001/admin.html#rel-analises`.

## Alterações realizadas
- **Fonte de dados:** `GET {base}/analises`; `base = window.__ANALISE_API_BASE_TESTE || 'https://119.8.150.97.sslip.io/proof-analyzer/api'` (lida a cada carga, então a sobrescrita vale também para "Atualizar"). GET simples, sem headers customizados (não dispara preflight) e sem autenticação. Nenhum POST/DELETE/reanálise na tela.
- **Tempo-limite:** `AbortController` com 20 s. Requisições antigas são descartadas (nova carga ou saída da tela abortam a anterior).
- **Normalização defensiva:** cada item vira uma linha com valores neutros quando faltam campos ou vêm com tipo errado (`faixas`/`eventos`/`_count` nulos, `titulo` nulo, data inválida, status/veredito desconhecidos). Testado com um item mínimo e um item com campos inválidos.
- **Padrão visual:** mesmo layout das outras telas de relatório via `relatorioUi.tsx` (`ReportCrumbBar`, `ReportToolbar`, `ReportFilterCard`, `SortTh`, `ReportFooter`, `ExportsModal`, `useReportController`). Copiar/CSV (`toCsv`)/XLS/PDF/Imprimir e "Relatórios exportados" (histórico da sessão) funcionam como em Resets/Rankings.
- **Filtros:** Período (data de `criadaEm`, mesmo campo e validação dd/mm/aaaa dos outros relatórios), Busca (candidato, prova, identificador; sem diferenciar acentos), Status (Todos, **Em andamento** = as 4 etapas, e cada status), Veredito (Todos, os 4 vereditos, Sem veredito), Origem (Todas, **Certificação Lector** = `identificador` começando com `cert1-0-`, Outras origens).
- **Resumo + Atualizar** (os relatórios existentes não têm cards → uma faixa de resumo): Total, Concluídas, Em andamento, Suspeita ou revisar, Falhas — contados sobre os **filtros aplicados** (rótulo vira "Total (filtrado)"). À direita: "Atualizado às hh:mm:ss" + botão **Atualizar** (ícone gira e fica "Atualizando…" desabilitado durante a carga). O `ReportToolbar` compartilhado não tem espaço para um botão extra, por isso o Atualizar ficou nessa faixa (não mexi no componente compartilhado).
- **Tabela (ordenável, paginada):** Data - Hora · Candidato (com o identificador em fonte mono abaixo) · Prova ("Certificação Lector" abaixo quando for da certificação) · Faixas (papéis + duração abaixo) · Status (selo colorido; etapas em andamento com ponto pulsando) · Veredito (selo; "—" sem veredito) · Alertas (total; abaixo "N graves" em vermelho e "N pendentes" em âmbar) · Ações (**Detalhes** e **Abrir ↗**, nova aba, `rel="noopener noreferrer"`, `aria-label` "Abrir análise de X em nova aba").
- **Modal Detalhes** (`Modal` do admin, foco preso, Esc fecha e devolve o foco): prova, status, veredito, origem, identificador, criada/iniciada/atualizada em; aviso vermelho com o `erro` quando houver; resumo do modelo (ou texto explicando por que não há); faixas (papel, recorte, duração, áudio, tamanho, status, erro da faixa); alertas agrupados por tipo × gravidade (Alta/Média/Baixa) + pendentes, com linha-resumo graves · pendentes · confirmados · descartados. Rodapé: Fechar e "Abrir análise". Se a lista for atualizada com o modal aberto, ele mostra a versão nova.
- **Exportação:** as 7 colunas da tabela + Alertas graves, Alertas pendentes, Identificador, Origem, Resumo do modelo, Erro e Link da análise.

### Decisões (para conferência)
1. **Duração das faixas = maior duração**, não a soma (câmera e tela são gravadas em paralelo; somar dobraria a prova). Faixas `derived: true` (recortes PiP) não entram nos papéis nem na duração da tabela; aparecem no modal como "(recorte)".
2. **"Graves" = gravidade `high` não descartada** (`status !== 'discarded'`); um alerta alto já descartado pelo auditor não fica em vermelho. "Pendentes" = `status === 'needs_review'`.
3. Rótulos dos tipos de alerta copiados da interface do analisador (`client/src/tipos.ts`, só leitura); tipo desconhecido vira texto legível ("evento_novo" → "Evento novo"). Vereditos seguem o plano (Sem indícios / Revisar / Suspeita / Inconclusiva), não os rótulos do analisador.
4. Novo grupo "Certificação" na árvore de Relatórios em vez de pôr o item dentro de "Gamificação e Recompensas" (assunto diferente).
5. Ajustes de layout só nesta tela (CSS escopado): a linha de filtros **quebra** em vez de rolar (com 5 campos o "Aplicar filtros" ficava escondido à direita em 1440 px); no celular cada filtro ocupa a largura toda; respiro lateral das células um pouco menor para a tabela caber sem rolagem em 1440 px com o menu aberto (em 1280 px ou menos rola na horizontal, como as outras telas de relatório). O texto do link é "Abrir" + ícone (rótulo acessível completo) pelo mesmo motivo.
6. Acessibilidade: textos laranja sobre branco desta tela usam um laranja mais escuro (`--adm-an-orange-ink`, ≥ 4,5:1) no botão Atualizar e no link Abrir; animações desligadas com `prefers-reduced-motion`; `aria-busy` no card da tabela durante a carga; estados de erro com `role="alert"`.

## Estados cobertos
| Estado | Comportamento |
|---|---|
| Carregando (1ª vez) | Esqueleto (`LoadingState`) no card da tabela; resumo diz "Carregando análises do analisador…"; Atualizar desabilitado; exportações desabilitadas |
| Erro (1ª vez) | Card da tabela com "Não foi possível carregar as análises." + motivo (tempo-limite de 20 s / sem conexão / HTTP nnn + `erro` do servidor / resposta inesperada) + **Tentar novamente** |
| Erro ao atualizar (já com dados) | Mantém a tabela; aviso vermelho "Não foi possível atualizar. … Mostrando os dados carregados às hh:mm." |
| Vazio (servidor sem análises) | "Nenhuma análise registrada." |
| Vazio (filtros) | "Nenhuma análise encontrada." + Limpar filtros |
| Sucesso | Resumo, tabela, paginação, Detalhes, exportações |

## Testes executados
- `npx tsc --noEmit -p .`
- Servidor falso: `scratchpad/mock/servidor-relatorio.cjs` (porta **4781**, CORS `*`, só GET/OPTIONS; outros métodos → 405; `/_log` registra as chamadas). Bases: `/ok/api` (11 análises: todos os status e vereditos, com/sem candidato, cert e não cert, alertas high/pendentes, recorte PiP, item mínimo e item com campos inválidos), `/muitos/api` (120), `/vazio/api`, `/erro/api` (500 + `{erro}`), `/invalido/api` (HTML), `/lento5/api` (5 s), `/lento/api` (25 s).
- Teste de navegador (Playwright headless, contra o dev server do usuário em `:3001`, com `__ANALISE_API_BASE_TESTE` injetado): `scratchpad/teste-relatorio.cjs`; capturas em `scratchpad/shots/`.
  (scratchpad = `/private/tmp/claude-501/-Users-suportelector-0710---Tela-Recompensas-tela-recompensas/e34ffd80-a8b7-4fe1-9c9d-a43a1c25a59b/scratchpad/`)

## Resultado dos testes
- `tsc`: **nenhum erro nos arquivos tocados**. Saem 3 erros antigos e alheios: `src/App.tsx` 1777 e 1787 (já conhecidos) e `src/components/screens/ProfileScreen.tsx:242` (mesmo tipo de erro com `key`; arquivo sem alteração desde 05/10 — já existia, não estava na lista do plano).
- Playwright: **42/42 verificações OK** — linhas e ordem padrão; indicadores (11/5/4/2/1) e indicadores filtrados; item ativo no menu e breadcrumb; href/target/rel do link; item mínimo e item inválido renderizam; modal (resumo, 3 faixas com recorte, alertas agrupados "3 graves · 4 pendentes", erro de FALHOU, Esc devolve o foco, abre por teclado); filtros origem, status "Em andamento", busca sem acento, busca por identificador, "Sem veredito", período, data inválida, filtro sem resultado; ordenação por veredito; CSV com cabeçalho + 11 linhas; falha ao atualizar mantém os dados e Atualizar de novo limpa o aviso; mobile 390 px sem rolagem horizontal da página; erro 500 + Tentar novamente; resposta inválida; vazio (exportações desabilitadas); porta fechada ("Não foi possível conectar…"); carregando (esqueleto + botão desabilitado → sucesso); paginação 120 registros; **tempo-limite em 20,5 s** com a mensagem certa; sem erros de console vindos desta tela.
- Log do servidor falso: só `GET /…/analises` vindos do navegador, nenhum `OPTIONS` (sem preflight). O único `POST` registrado foi um `curl -X POST` manual meu para conferir o 405 do mock.
- Larguras medidas: tabela cabe sem rolagem em 1440 e 1920 px com o menu aberto; em 1280 px rola na horizontal dentro do card (igual às outras telas de relatório).

## Problemas encontrados
- Aviso antigo no console do admin: `Invalid DOM property fetchpriority` vindo de `AdminBanner.tsx:93` (fora do escopo, não mexi).
- Erro de `tsc` em `ProfileScreen.tsx:242` (antigo, ver acima).

## Não validado
- **Servidor real** (`https://119.8.150.97.sslip.io/proof-analyzer/api/analises`) estava fora do ar: não validei com dados reais nem o CORS real em produção (o plano diz CORS `*`). O formato foi conferido no código do analisador (`AnaliseRepository.listar`: array; erros 500 como `{ erro }`), só leitura.
- O link "Abrir análise" aponta para a interface real (`/proof-analyzer/#/analise/<id>`); com os ids falsos ele não abre nada útil — só conferi o `href`.
- Impressão/PDF: não abri o diálogo de impressão; a coluna Ações some pela regra de impressão já existente de `.adm-rc-page` (tabela sem `is-data`) e o botão Atualizar foi escondido na impressão.
- Safari/Firefox: testado só no Chromium.

## Pontos que precisam de revisão
- Decisões 1 e 2 (duração = maior faixa; "graves" exclui descartados).
- Se o produto preferir os rótulos de veredito do analisador ("Nada a apontar", "Requer revisão"…), basta trocar `VEREDITO_VIEW` em `RelatorioAnalises.tsx`.
- A lista do servidor não é paginada: com muitas análises a resposta inteira vem em uma chamada (paginação é feita na tela).

## Desvios / pedidos ao Orquestrador
- Botão **Atualizar** ficou na faixa de resumo, não dentro do `ReportToolbar` (componente compartilhado pelas outras 4 telas; preferi não alterar).
- CSS de layout escopado (`.adm-an-page`) que muda o comportamento da linha de filtros e o respiro das células **só nesta tela** (justificativa na decisão 5).
- Fora isso, nenhum.

## Validação com o servidor real (Orquestrador, 2026-10-14 09:32)
- O analisador voltou a responder (`GET /saude` 200 em 0,25 s).
- `admin.html#rel-analises` carregou **8 análises reais** só com GET (nenhuma análise criada, nenhum crédito de IA usado): 2 da Certificação Lector (`cert1-0-…`, incluindo a de hoje 14/10 08:06 e a de teste 13/10 19:41) e 6 sessões antigas enviadas pela interface do analisador.
- Status, veredito, faixas e contagem de alertas apareceram coerentes; resumo: 8 concluídas, 0 em andamento, 8 suspeita/revisar, 0 falhas.
- Console: só o aviso antigo de `fetchpriority` (`AdminBanner.tsx`), nenhum erro novo.

---

# Rodada 2 (correções do `03-revisao.md` + pedido novo do usuário)

## Arquivos alterados nesta rodada
| Arquivo | Mudança |
|---|---|
| `src/pages/admin/relatorioUi.tsx` | **fora do escopo original, autorizado pelo Orquestrador (opção a)**: +`noFormula` (4 linhas) usada em `csvField` (antes das aspas) e `toTsv`. `toXlsHtml` não foi alterado. |
| `src/pages/admin/RelatorioAnalises.tsx` | novas colunas da tabela; cor de "Alta" no modal; removido helper sem uso (`alertasTexto`) |
| `src/pages/admin/admin.css` | regras da tabela `.adm-an-*` trocadas pelas das novas colunas (removidas `.adm-an-mono`, `.adm-an-alert-total`, o respiro reduzido e a regra da 7ª coluna, que ficaram sem uso) |

## 1. Injeção de fórmula no CSV e no Copiar (item 1, importante) — corrigido
- Regra (comentada em uma linha): só `typeof c === 'string'` que comece com `=`, `+`, `-`, `@`, tab ou CR ganha `'` na frente; números e strings só numéricas (`/^[-+]?\d[\d.,]*$/`, ex.: "-50", "-1.234,56") não mudam. Vale no `csvField` (antes de pôr aspas) e no `toTsv`, então protege **todos** os relatórios que usam `toCsv`/`toTsv` (Análises, Resets, Rankings e o Copiar de Recompensas). O CSV de Recompensas é gerado pelo módulo da loja (`exportOrdersCsv`), não passa por aqui.
- Resultado no CSV adversarial: `"'=HYPERLINK(...)"`, `'@SUM(1+1)`, `'+SUM(1,2)`, `'-2+3`, `"'=1+1 <img …>"`; o link `https://…` e os números ficam iguais.

## 2. "Alta" no modal (item 2, menor) — corrigido
- O agrupamento por tipo ganhou `graves` (alto **não** descartado, mesma regra da decisão 2). A célula "Alta" só fica vermelha quando `graves > 0`; a contagem continua mostrando todos os altos do tipo (é a distribuição por gravidade). A ordem dos tipos passou a priorizar `graves`.

## 3. Pedido do usuário: colunas da tabela
- Tabela agora: **Nome do usuário** (candidato, "—" sem nome) · **Data - Hora** · **Prova** (só o título, coluna mais larga) · **Status** · **Ações** (Detalhes e Abrir). As 4 primeiras são ordenáveis; padrão continua Data - Hora, mais recente primeiro.
- Saíram da tabela: Faixas, Veredito, Alertas (continuam no modal Detalhes), o identificador embaixo do nome e a etiqueta de origem embaixo da prova.
- Mantidos sem mudança: filtros, faixa de indicadores, Copiar/CSV/XLS com **todas** as 14 colunas (mesma ordem e rótulos da rodada 1 — o cabeçalho do CSV continua "Candidato"; a tabela usa o rótulo "Nome do usuário").
- Implementação: a exportação usa `COLUMNS` (lista completa, como antes) e a tabela usa `TABLE_HEAD` (4 campos + rótulos); a ordenação continua vindo dos comparadores de `COLUMNS` pelo `field`.
- Larguras (CSS escopado): Nome quebra linha (`min-width 9rem`, ~22%), Prova quebra linha e fica com a sobra (`min-width 12rem`, ~40%), Data/Status/Ações em uma linha.

## Testes executados (rodada 2)
- `npx tsc --noEmit -p .` → só os 3 erros antigos (`App.tsx` 1777/1787, `ProfileScreen.tsx:242`); nada nos arquivos tocados.
- Teste adversarial do reviewer (`scratchpad/review-an/mock-adv.cjs` na 4791 + `test-adv.cjs`): **15/15 OK** (antes 14/15). CSV salvo em `scratchpad/review-an/adv-csv.txt`.
- `scratchpad/teste-r2-csv.cjs`: **6/6 OK** — Copiar (TSV) com dados adversariais sem célula iniciada por `= + - @` e com os `'`; Resets de Pontuações CSV e Copiar com `-200`, `-1400`, `-5800` **sem** `'`; Copiar de Recompensas sem `'`; CSV do Ranking sintético sem `'`.
- `scratchpad/teste-relatorio.cjs` (servidor falso 4781, atualizado para as novas colunas e com um alerta alto descartado na análise da Mariana): **48/48 OK** — inclui cabeçalho exato `NOME DO USUÁRIO|DATA - HORA|PROVA|STATUS|AÇÕES`, 4 colunas ordenáveis com padrão Data - Hora desc, células sem sub-linhas, ordenação por Status e por Nome, "Alta" sem vermelho com alto descartado e vermelho com alto pendente, CSV com cabeçalho + 11 linhas, todos os estados (carregando, erro, tempo-limite 20 s, vazio, falha ao atualizar).
- **Servidor real** (`scratchpad/teste-real.cjs`, sem sobrescrita): **22/22 OK** — 8 análises carregadas (= tamanho da resposta da API); indicadores batem com a API (8 total, 8 concluídas, 8 suspeita/revisar); modal abre com faixas e alertas reais (tipos traduzidos); Atualizar sem erro; **sem rolagem lateral da tabela em 1280, 1440 e 1920 px** com o menu aberto (1280: Nome 207 · Data 153 · **Prova 349** · Status 97 · Ações 188 = 994/994); Prova é a mais larga nas três; celular 390 px sem rolagem da página (a tabela rola dentro do card, como nos outros relatórios); sem erros de console; **só `GET …/api/analises`** registrados pelo navegador. Verificação manual extra: `curl` GET → HTTP 200, `access-control-allow-origin: *`.
- Capturas: `scratchpad/shots/r2-real-1280.png`, `r2-real-390.png`, `r2-real-detalhes.png`, `r2-real-detalhes-fim.png`.

## Pendências / revisão
- Celular: a tabela continua rolando na horizontal dentro do card (mesmo padrão dos outros relatórios); a página em si não rola.
- Com status longos ("Envio concluído", servidor falso) a coluna Status vai a 142 px; medido em 1280 px: ainda cabe (994/994; Prova 315 px, continua a mais larga).
- Sem commit.

## 4. Pedido do usuário (mesma rodada 2): Ações = um botão "Revisar análise"
Isto substitui os botões "Detalhes" e "Abrir" descritos no item 3.
- **Botão:** `<a class="adm-an-review-btn">Revisar análise</a>` é uma pílula laranja preenchida `#ea580c`, o mesmo laranja de "Aplicar filtros", com hover `#c2410c`. Texto branco, negrito, 0,75rem, altura 32 px, alinhado à esquerda na coluna. Abre a mesma URL de antes (`…/proof-analyzer/#/analise/<id>`) com `target="_blank"` e `rel="noopener noreferrer"`. O nome acessível é "Revisar análise de X (abre em nova aba)". `stopPropagation` no clique e no teclado impede que o modal abra.
- **Modal Detalhes:** abre clicando na linha (`tr` com `tabIndex=0`, `cursor: pointer`) ou com Enter/Espaço na linha focada. O Espaço não rola a página. O foco visível da linha é um contorno azul-marinho. A dica "Enter ou Espaço abre os detalhes da análise." vai para leitores de tela via `aria-describedby`. Ao fechar o modal, o foco volta para a linha.
- **CSS removido:** o estilo do antigo link "Abrir" (`.adm-an-pill-link`), que ficou sem uso.
- **Testes:**
  - `teste-relatorio.cjs` (servidor falso): **55/55 OK**. Inclui:
    - um único botão por linha, com o texto certo;
    - o clique abre nova aba com a URL certa e não abre o modal (aba interceptada, sem carregar o analisador);
    - Enter e Espaço na linha abrem o modal, e o Espaço não rola a página;
    - Tab leva ao botão, e Enter nele abre nova aba sem modal;
    - o foco volta para a linha depois do Esc;
    - cursor pointer na linha.
  - Cópia adaptada do teste do reviewer (`scratchpad/test-adv-r2.cjs`, que abre os detalhes pela linha e procura `a.adm-an-review-btn`; o arquivo do reviewer não foi alterado): **15/15 OK**, inclusive o CSV sem fórmulas.
  - **Servidor real** (`teste-real.cjs`): **26/26 OK**.
    - Colunas `NOME DO USUÁRIO|DATA - HORA|PROVA|STATUS|AÇÕES`; rodapé "Mostrando de 1 até 8 de 8 registros".
    - Botão medido: fundo `rgb(234, 88, 12)`, texto branco, peso 700, à esquerda. Abre a análise mais recente (`cd3bb349-…`) em nova aba sem abrir o modal. A aba foi interceptada, então a interface do analisador não foi carregada.
    - O modal abre pela linha.
    - Sem rolagem lateral em 1280, 1440 e 1920 px (1280: Nome 215 · Data 153 · **Prova 384** · Status 97 · Ações 145).
    - No celular (390 px) a página não rola.
    - Só `GET …/api/analises` e nenhum erro de console.
  - `tsc`: só os 3 erros antigos.
- **Para revisão:** branco sobre `#ea580c` dá cerca de 3,6:1 de contraste. Isso é abaixo de 4,5:1 (AA) para texto pequeno, mesmo em negrito. É o mesmo laranja de "Aplicar filtros", pedido explicitamente. Se quiserem AA, basta trocar o fundo de `.adm-an-review-btn` para `#c2410c`, que dá cerca de 5,2:1.

---

# Rodada 3: auditoria dentro do admin ("Revisar análise" → modal "Análise de Provas")

## Arquivos
| Arquivo | Mudança |
|---|---|
| `src/pages/admin/AuditoriaAnalise.tsx` | **novo**: o modal de auditoria |
| `src/pages/admin/analisesComum.tsx` | **novo**: peças comuns da lista, de Detalhes e da Auditoria, que antes ficavam só em `RelatorioAnalises.tsx`: base da API e sobrescrita de teste, `analiseUrl`, `isCert`, normalização, rótulos de papel e tipo, `Badge`. Mais `pedirJson` (fetch com tempo-limite de 20 s e mensagens pt-BR) |
| `src/pages/admin/RelatorioAnalises.tsx` | importa de `analisesComum`. "Revisar análise" virou `<button>` que abre a auditoria e, ao fechar com alterações, recarrega a lista. O clique na linha continua abrindo "Detalhes" |
| `src/pages/admin/admin.css` | botão `.adm-an-review-btn` ajustado para `<button>`; bloco novo `.adm-au-*` no fim do arquivo |

Sem dependências novas. Não toquei em `src/App.tsx`, `public/*` nem `src/assets/*`. Sem commit.

## O que o modal faz
- **API usada:**
  - `GET {base}/analises/:id`, com tempo-limite de 20 s; fechar o modal aborta a requisição.
  - `PATCH {base}/eventos/:id` com `{ status }`, só a partir do select "Ação".
  - `GET {base}/faixas/:faixaId/video`, pelo `<video>`, que pede os trechos por Range.
  - Nenhum DELETE, `POST /analisar`, `procurar-camera` ou `extrair-camera`.
- **Cabeçalho:** Aluno, Treinamento, Turma e Status de auditoria, nesta prioridade: Falhou › Em análise › Aguardando auditoria › Auditada › Sem alertas.
  - Na certificação (`cert1-0-`): Treinamento = "Certificação Fundamentals" e Turma = "Turma única — com aprovação do gestor".
  - Fora dela: Treinamento = título e Turma = "—".
- **Lista** (em ordem de instante, colunas "(alerta) | Motivo | Ação"):
  - **Miniatura:** é um botão "Ver vídeo" com ícone de play; sem imagem, mostra um placeholder neutro. Por segurança só aceito miniatura em `data:image/…;base64` (qualquer outra vira placeholder e nada é buscado fora). Se a faixa do alerta não existir, a miniatura aparece sem player.
  - **Título:** tipo traduzido.
  - **Chips:** instante (`mm:ss` ou `h:mm:ss`, pílula escura), papel da faixa, gravidade (Alta/Média/Baixa) e status (Pendente/Procede/Não procede/Inconclusivo).
  - **Motivo:** `observacao` como texto principal e `motivo` como "Por quê: …" menor, só quando diferente. É o mesmo sentido do `CartaoEvento.tsx` do analisador.
  - **Ação:** select em pílula com Pendente / ✓ Procede / ✗ Não procede / Inconclusivo, gravando `needs_review` / `confirmed` / `discarded` / `inconclusive`.
    - Ao mudar, grava na hora de forma otimista: o chip e o cabeçalho mudam já, e o select fica desabilitado com "Salvando…".
    - Erro: volta ao valor anterior e mostra a mensagem na linha (`role="alert"`).
- **Player:** um painel no topo do corpo do modal com `<video controls>` da faixa.
  - Ao carregar os metadados, vai para `max(0, instante − offsetSegundos)` (mesma conta de `Mesa.tsx`). Se o instante passar do fim do vídeo, vai para o fim. Depois tenta dar play.
  - Se o vídeo falhar (ex.: 409 "em processamento"), mostra um aviso e mantém a miniatura.
  - Esc com o player aberto fecha só o player (listener em `window` na fase de captura, que roda antes do Esc do modal) e devolve o foco à miniatura.
- **Rodapé:** "N de M alertas auditados" (auditado = status diferente de `needs_review`), link discreto "Abrir no analisador ↗" (nova aba, `noopener noreferrer`) e Fechar.
- **Estados:**
  - carregando (esqueleto);
  - erro, com "Tentar novamente";
  - "Nenhum alerta nesta análise", com a explicação extra quando a análise ainda está "Em análise".
- **Ao fechar:** se alguma decisão foi gravada (ou ainda está sendo), a lista do relatório é recarregada (GET). Fechar sem alterar não recarrega.
- **Acessibilidade:**
  - foco preso no modal, Esc fecha e o foco volta ao "Revisar análise" (vem do `Modal` existente);
  - selects com rótulo próprio ("Ação para o alerta X em mm:ss");
  - miniaturas com `aria-label`;
  - "Salvando…" com `role="status"`.
- **Celular (≤ 720 px):** a linha empilha (miniatura e título, depois motivo, depois ação) e a grade do cabeçalho vira uma coluna.

## Validação

### Servidor falso (a única onde houve escrita)
`scratchpad/mock/servidor-relatorio.cjs` foi estendido com:
- `GET /analises/:id`, com eventos completos e miniaturas JPEG geradas com ffmpeg;
- `PATCH /eventos/:id`, com preflight OPTIONS, 400 "Nada a atualizar." e o modo `erropatch` (500);
- `GET /faixas/:id/video`: um `video-teste.webm` de 60 s com Range, e 409 para a faixa `f5`;
- `/_reset`, e eventos hostis (HTML nos textos, miniatura `javascript:` ou `https://…`, faixa inexistente).

Resultados:
- `teste-r3.cjs`: **42/42 OK**. Cobre:
  - clique na linha → "Detalhes"; botão → "Análise de Provas" sem nova aba;
  - cabeçalho certo para certificação e para lote externo;
  - ordem por instante, chips, `1:02:05`, 5 miniaturas + 1 placeholder, "Por quê" só quando diferente;
  - opções da Ação; ao mudar, select desabilitado + "Salvando…" + chip já atualizado; **PATCH gravou no servidor falso**; contador atualizado;
  - erro 500 ao gravar desfaz o select, mostra a mensagem e o servidor não muda;
  - tudo decidido → "Auditada" e "6 de 6";
  - player: tela com offset de 2 s, alerta em 42 s → `currentTime 40,02` e `src` da faixa certa; instante além do fim → 60 s;
  - Esc fecha só o player e devolve o foco à miniatura; Esc de novo fecha o modal e o foco volta ao botão;
  - fechar com alteração recarrega a lista (e Detalhes passa a mostrar "0 pendentes de revisão"); fechar sem alteração não recarrega;
  - vídeo 409 → aviso + miniatura;
  - sem alertas → "Nenhum alerta nesta análise" + "Em análise";
  - erro 500 ao carregar + Tentar novamente; fechar durante carga lenta sem erro; tempo-limite em 20,4 s;
  - dados hostis aparecem como texto, nada executa e nenhuma imagem externa é pedida;
  - métodos: só GET/PATCH, com PATCH só em `/eventos/:id`;
  - sem erros de console;
  - celular: sem rolagem lateral e linha empilhada.
- Log do servidor falso: só GET, OPTIONS (preflight) e PATCH.
- Regressão:
  - `teste-relatorio.cjs`: **55/55 OK**. Atualizei os checks do botão para a auditoria: Enter no botão abre a auditoria, não "Detalhes".
  - cópia adaptada do teste adversarial do reviewer (`test-adv-r2.cjs`): **15/15 OK**.

### Servidor real (somente leitura)
Em `teste-r3-real.cjs`, toda requisição não-GET ao analisador era **bloqueada e registrada**, e nenhum select foi alterado.
- **18/18 OK.** Abri a auditoria da análise mais recente (`cd3bb349…`, certificação):
  - Aluno, Treinamento e Turma certos; "Auditada";
  - 7 itens = 7 alertas, 7 miniaturas reais, títulos traduzidos, motivos e "Por quê";
  - os selects mostram o status gravado; "7 de 7 alertas auditados";
  - **vídeo real da câmera tocou no instante do alerta** (`currentTime 10`, duração 63 s);
  - Esc fecha só o player;
  - uma análise fora da certificação mostra Treinamento = título e Turma = "—";
  - celular sem rolagem lateral; sem erros de console;
  - **0 requisições não-GET; métodos vistos: só GET.**
- `teste-real.cjs` (lista, 1280/1440/1920/390): **26/26 OK** com o botão abrindo a auditoria.
- Conferência depois dos testes: GET da lista real comparado com o retrato feito antes, hoje. **Nenhum status de alerta mudou** (8 análises, 0 diferenças).
- `tsc`: só os 3 erros antigos.

## Pontos para revisão / pendências
- **Não validado no real:**
  - a gravação (PATCH) no servidor real;
  - o CORS de PATCH em produção: o código do analisador usa `cors()`, que responde ao preflight, mas não testei para não mudar alertas reais;
  - a falha de vídeo (409) com dados reais.
- **O `GET /faixas/:id/video` pode ter efeito colateral:** em faixa derivada (recorte PiP) cujo arquivo ainda não existe, o analisador gera o recorte com ffmpeg ao servir o vídeo. Hoje todas as faixas reais já têm arquivo, então nada foi gerado nos testes. Se o produto preferir, dá para desligar o player nas faixas derivadas.
- O laranja do botão "Revisar análise" continua `#ea580c` (contraste cerca de 3,6:1; ver a rodada 2).
- As capturas `scratchpad/shots/r3-real-*.png` mostram a gravação real de um candidato. Estão só no scratchpad da sessão.

---

# Rodada 4: correções menores de `03-revisao-2.md`

**Estado encontrado ao retomar.** O usuário commitou tudo em `f7a39de` e `e671047`. O `e671047` (11:26) tirou da tela os indicadores e os filtros Veredito e Origem. **Mantive essa mudança.** Não mexi em `public/assistir-treinamento/*`, que o Orquestrador estava editando em paralelo.

## Arquivos
| Arquivo | Mudança |
|---|---|
| `src/pages/admin/AuditoriaAnalise.tsx` | fechar com gravação em andamento; foco do select |
| `src/pages/admin/RelatorioAnalises.tsx` | só o comentário da linha ~697 |
| `src/pages/admin/admin.css` | bloco pequeno no fim do arquivo: estado "fechando" e spinner do botão |

## 1. Fechar durante "Salvando…" (item 1)
- Cada PATCH fica guardado num ref (`pendentes`, uma Promise por alerta, que resolve `true` ou `false`).
- **Fechar sem gravação pendente** continua igual: fecha na hora.
- **Fechar com gravação pendente** (botão Fechar, X ou Esc):
  - o botão vira "Salvando…" com spinner e `aria-disabled`, e o X fica esmaecido;
  - aparece no rodapé "Salvando as decisões; o modal fecha quando terminar." (`role="status"`);
  - cliques e Esc repetidos são ignorados (`fechandoRef`), e decisões novas não começam;
  - quando as gravações terminam, `onClose(true)` é chamado e **só então** a lista recarrega.
- **Se alguma gravação falhar:** o modal **não fecha**. O erro aparece na linha, o select volta ao valor anterior, o botão volta a "Fechar", e o próximo clique fecha.
- O X é do `Modal` compartilhado (`adminUi.tsx`, que não alterei): o texto dele não muda; ele só fica esmaecido e sem efeito. O "Salvando…" é anunciado pelo botão Fechar e pela linha de status.

## 2. Foco do select (item 2)
- Ao mudar a Ação, guardo se o select tinha o foco. O navegador manda o foco para `<body>` quando o select é desabilitado.
- Quando o "Salvando…" termina, um `useLayoutEffect` devolve o foco ao select, mas só se o foco ainda estiver nele ou tiver caído no `<body>`. Não rouba o foco de outro elemento.

## 3. Comentário
O comentário de `RelatorioAnalises.tsx` agora diz que o botão "Revisar análise" abre o modal de auditoria (`AuditoriaAnalise.tsx`), e não a nova aba.

## Validação
**Servidor falso.** Novos modos: `lentopatch` (grava em 2,5 s) e `lentoerro` (500 em 2,5 s).

`teste-r4.cjs`: **15/15 OK**.
- **A, PATCH lento com sucesso, fechando na hora:**
  - Fechar mostra "Salvando…" com `aria-disabled` e o modal espera;
  - X, Fechar e Esc repetidos não fecham;
  - ordem medida: PATCH começa em 1300 ms e **termina em 3800 ms → GET da lista começa em 3800 ms**, uma vez só;
  - o valor ficou gravado e a lista recarregada já mostra "3 pendentes".
- **B, PATCH lento com erro, fechando com Esc:**
  - o modal fica aberto, com o erro na linha, o select revertido e o botão de volta a "Fechar";
  - nenhuma recarga enquanto estava aberto, e o servidor continua `needs_review`;
  - o próximo clique fecha, sem recarga.
- **C, sem gravação pendente:** fecha na hora (32 ms).
- **D, foco:**
  - pelo teclado (type-ahead "i"), o foco vai para `BODY` enquanto salva e **volta ao select** ao terminar;
  - se o usuário foi para outro elemento antes de terminar, o foco não é roubado.
- Sem erros de console. Métodos usados: só GET e PATCH.

**Regressão**, rodada com `rodar-suites.sh`, que invalida e repete a rodada se algum arquivo em `public/` ou `src/` (fora do admin) mudar durante o teste. Duas rodadas anteriores falharam em pontos diferentes porque o Orquestrador alterou `public/assistir-treinamento/index.html` às 13:05 e o Vite recarregou a página.
- `teste-r3.cjs`: **42/42 OK**.
- `test-adv-r2.cjs`: **15/15 OK**.
- `teste-relatorio.cjs`: **52/52 OK**. Ajustei a suíte à tela atual: saíram os 4 checks de indicadores e dos filtros Veredito e Origem, e entrou 1 check de que eles não voltaram.

**Servidor real, só GET** (`teste-r3-real.cjs`, com bloqueio e registro de qualquer método diferente de GET): **16/16 OK**.
- Abriu a análise mais recente, `61701da2`, uma prova nova de hoje: 5 alertas, 5 miniaturas, "Aguardando auditoria", "2 de 5". O vídeo foi para o instante 0 s, igual ao alerta, e não alterei nenhum select.
- Uma análise fora da certificação mostra Treinamento = título e Turma = "—".
- Celular sem rolagem lateral, sem erros de console.
- **0 requisições não-GET; métodos vistos: só GET.**

`tsc`: só os 3 erros antigos.

**Correção de registro.** Na rodada 3 escrevi "18/18" para o `teste-r3-real.cjs`. O teste tem 16 checks, e todos passaram, naquela rodada e nesta.

## Para o Orquestrador: o servidor real mudou desde hoje cedo (não fomos nós)
Comparando a lista real de agora com o retrato `real.json` das 09:38:
- **3 análises novas:** `99b32dc0` (11:05), `66ebe502` (11:05) e `61701da2` (11:55), todas da certificação.
- **`8188479c`:** 3 dos 7 alertas passaram de `needs_review` para `confirmed`. O `atualizadaEm` da análise não muda quando o status de um alerta muda.

Isso não veio dos nossos testes:
- os testes de leitura no real das rodadas 3 e 4 bloqueiam e registram qualquer método diferente de GET, e registraram zero;
- a comparação feita no fim da rodada 3 (~10:10) e a do reviewer davam 0 diferenças;
- `teste-real.cjs` não tem o bloqueio, mas nunca mexe nos selects.

Provavelmente alguém auditou pelo admin ou pelo analisador depois disso.
