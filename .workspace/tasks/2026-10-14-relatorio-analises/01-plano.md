# Plano — Relatório "Análises de provas" no admin

Escrito pelo Orquestrador (tarefa só de frontend).

## Objetivo
Novo item em **Relatórios** no admin: lista as análises da "Lector · Análise multifaixa" (as provas gravadas na Certificação Fundamentals e as demais enviadas ao analisador), no mesmo padrão visual dos relatórios existentes (Recompensas: `RelatorioResgates.tsx` + `relatorioUi.tsx`).

## Fonte de dados (somente leitura)
- `GET https://119.8.150.97.sslip.io/proof-analyzer/api/analises` — CORS `*`, **sem autenticação (intencional; não adicionar auth, não mudar isso)**.
- Permitir sobrescrever a base para teste: `window.__ANALISE_API_BASE_TESTE` (mesmo padrão do player em `public/assistir-treinamento/index.html`, que usa `ANALISE_API_BASE` e `ANALISE_APP_URL`).
- Link da análise na interface do analisador: `https://119.8.150.97.sslip.io/proof-analyzer/#/analise/<id>` (abrir em nova aba).
- Só GET. Nunca POST/DELETE/reanálise a partir desta tela (não consumir créditos de IA).
- O servidor hoje pode demorar ou não responder: usar `AbortController` com timeout (~20s), estado de carregando, estado de erro com "Tentar novamente", estado vazio, botão "Atualizar".

### Formato de cada item (Prisma, `AnaliseRepository.listar`, ordenado por `criadaEm` desc)
```
{ id, titulo, candidato|null, identificador|null,
  status: 'RECEBENDO'|'ENVIO_CONCLUIDO'|'MEDINDO'|'ANALISANDO'|'CONCLUIDA'|'FALHOU',
  iniciadaEm|null, erro|null,
  avaliacao: 'normal'|'needs_review'|'suspicious'|'inconclusive'|null,
  resumo|null, criadaEm, atualizadaEm,
  faixas: [{ id, papel: 'camera'|'tela'|'ambiente'|'detect', rotulo, duracaoSegundos, temAudio, tamanhoBytes, status: 'PENDENTE'|'ANALISANDO'|'CONCLUIDA'|'FALHOU', erro, ... }],
  _count: { eventos },
  eventos: [{ tipo, gravidade: 'low'|'medium'|'high', status: 'needs_review'|'confirmed'|'discarded'|'inconclusive' }] }
```
Tratar campos ausentes/nulos sem quebrar (o servidor falso pode mandar menos campos).

## Tela
- Registrar `rel-analises`, rótulo **"Análises de provas"**, em `AdminSidebar.tsx` (grupo Relatórios) e `AdminShell.tsx` (lista de itens + render).
- Toolbar no padrão `ReportToolbar`: busca (candidato, título, identificador), período (data de `criadaEm`, mesmo filtro de período dos outros relatórios), status, veredito, origem (**Todas** | **Certificação Lector** = `identificador` começando com `cert1-0-`), exportar CSV (`toCsv`), Atualizar.
- Indicadores no topo (se os relatórios existentes tiverem cards; senão, uma linha de resumo): total, concluídas, em andamento, com suspeita/revisar, falhas.
- Tabela ordenável (`SortTh`) + paginação (`ReportFooter`):
  - Data/hora (criadaEm, pt-BR)
  - Candidato (fallback "—")
  - Prova (titulo)
  - Faixas: papéis + duração total (ex.: "Câmera · Tela — 12 min")
  - Status em pt-BR: Recebendo, Envio concluído, Medindo, Analisando, Concluída, Falhou (badge colorida)
  - Veredito: normal→"Sem indícios", needs_review→"Revisar", suspicious→"Suspeita", inconclusive→"Inconclusiva", null→"—"
  - Alertas: total; destacar quantos `high` e quantos ainda `needs_review` (pendentes)
  - Ações: "Abrir análise" (nova aba, URL acima) e "Detalhes"
- **Detalhes** (modal ou painel no padrão do admin): resumo do modelo, erro (se FALHOU), faixas (papel, duração, áudio, tamanho, status), alertas agrupados por tipo e gravidade, identificador, link para abrir.

## Restrições
- Não mexer em `src/App.tsx`, `src/assets/*`, `public/inscricao/*`, `public/assistir-treinamento/*` (há alterações locais do usuário/orquestrador ainda não commitadas).
- Sem novas dependências.
- Seguir `relatorioUi.tsx` e `admin.css` (reaproveitar classes; CSS novo só se necessário, prefixado).
- Sem commit/push.

## Validação
- `npx tsc --noEmit -p .` sem erros novos nos arquivos tocados (há 2 erros antigos em `src/App.tsx` linhas ~1777/1787, ignorar).
- Servidor falso em `/private/tmp/claude-501/-Users-suportelector-0710---Tela-Recompensas-tela-recompensas/e34ffd80-a8b7-4fe1-9c9d-a43a1c25a59b/scratchpad/mock/` (criar `servidor-relatorio.cjs`, porta livre, CORS `*`) devolvendo ~8 análises variadas (todos os status e vereditos, com e sem candidato, cert e não cert, com eventos high/pending) + um modo lento/erro para testar timeout e erro.
- Registrar em `02-implementacao.md`: arquivos, decisões, testes e o que não foi validado (servidor real fora do ar).

---

# Rodada 3 — Auditoria dentro do admin (pedido do usuário, 2026-10-14)

O usuário mandou um print com o modal "Análise de Provas". Ao clicar em **"Revisar análise"**, o admin deve abrir esse modal, e não mais o analisador em nova aba. No modal, o auditor decide cada alerta.

## API (verificado no código do analisador)
- `GET {base}/analises/:id` → análise completa. Inclui:
  - `faixas[]`: `id`, `papel`, `rotulo`, `offsetSegundos`, `duracaoSegundos`, `derived`…
  - `eventos[]`, em ordem de `instanteSegundos`: `id`, `faixaId`, `instanteSegundos`, `duracaoSegundos`, `tipo`, `gravidade` (low|medium|high), `observacao`, `motivo`, `confianca`, `status`, `miniatura` (JPEG em data URL) e `origem`.
  - Também `resumo`, `avaliacao`, `status` e `progresso`.
- `PATCH {base}/eventos/:id` com body JSON `{ "status": "needs_review"|"confirmed"|"discarded"|"inconclusive" }` → devolve o evento.
  - Só grava no banco: não chama IA e não reanalisa.
  - Qualquer outro valor de status → 400 "Nada a atualizar.".
  - CORS: `app.use(cors())`, que aceita PATCH com preflight.
- `GET {base}/faixas/:faixaId/video` → vídeo da faixa, com suporte a Range.
  - Para ir ao instante do alerta: `video.currentTime = max(0, evento.instanteSegundos - faixa.offsetSegundos)`. É a mesma conta de `client/src/paginas/Mesa.tsx:116` do analisador.
- Sem autenticação (intencional, não mexer). Nunca usar `DELETE`, `POST /analisar`, `procurar-camera` nem `extrair-camera`.

## Modal "Análise de Provas" (seguir o print)
- **Cabeçalho:** título "Análise de Provas" e botão X.
- **Grade rótulo/valor:**
  - Aluno = `candidato`, ou "—".
  - Treinamento: se `identificador` começa com `cert1-0-` → "Certificação Fundamentals"; senão, `titulo`.
  - Turma: cert → "Turma única — com aprovação do gestor" (mesma turma de `public/inscricao/Inscricao Treinamento.html`, `CURSO_CERT`); senão "—".
  - Status de auditoria, nesta ordem de prioridade:
    1. `FALHOU` → "Falhou";
    2. análise não `CONCLUIDA` → "Em análise";
    3. algum evento `needs_review` → "Aguardando auditoria";
    4. tem eventos e nenhum pendente → "Auditada";
    5. sem eventos → "Sem alertas".
- **Lista de alertas**, com cabeçalho de colunas: (alerta) | **Motivo** | **Ação**. Cada linha tem:
  - **Miniatura:** `miniatura`, ou um placeholder neutro quando não houver.
    - Clicar abre um player com o vídeo da faixa (`/faixas/:faixaId/video`) no instante do alerta.
    - O player pode ser um painel dentro do modal ou um segundo modal pequeno; o `<video controls>` toca a partir do instante.
    - Se o vídeo não carregar, mostrar aviso e manter a miniatura.
  - **Título:** rótulo pt-BR do `tipo` (já existe o mapa copiado da interface do analisador).
  - **Chips:**
    - instante `mm:ss` (ou `h:mm:ss`) em pílula escura;
    - papel da faixa: Câmera, Tela, Ambiente;
    - gravidade: Alta, Média, Baixa;
    - status atual: Pendente, Procede, Não procede, Inconclusivo.
  - **Motivo:** o texto do alerta. Use `observacao` (o que foi visto) como texto principal e `motivo` como linha secundária menor, se for diferente. Confira na interface do analisador (`/Users/suportelector/Analise de provas/client/src`) como ele chama cada campo e siga o mesmo sentido.
  - **Ação:** select em pílula com borda, como no print. Opções e status gravado:

    | Opção | Status gravado |
    |---|---|
    | "Pendente" | `needs_review` |
    | "✓ Procede" | `confirmed` |
    | "✗ Não procede" | `discarded` |
    | "Inconclusivo" | `inconclusive` |

    - Ao mudar, grava na hora (`PATCH`) de forma otimista.
    - Enquanto grava, o select fica desabilitado com indicação de "salvando".
    - Erro → volta ao valor anterior e mostra a mensagem na linha.
    - Sucesso → atualiza o chip de status e o Status de auditoria do cabeçalho.
- **Rodapé:**
  - contador "N de M alertas auditados";
  - link discreto "Abrir no analisador ↗" (nova aba, `rel="noopener noreferrer"`);
  - botão Fechar.
- **Carregamento:** `GET /analises/:id`, com timeout de 20 s e abort ao fechar. Estados: carregando, erro com "Tentar novamente", e "Nenhum alerta nesta análise".
- **Ao fechar:** se houve alteração, recarregar a lista do relatório para os totais refletirem a auditoria.
- **Acessibilidade:** foco preso no modal, Esc fecha (e fecha o player primeiro, se estiver aberto), foco volta ao botão de origem.
- **Celular:** a linha empilha (miniatura e título em cima, motivo, ação embaixo).
- O clique na linha da tabela continua abrindo o modal "Detalhes" atual. O botão "Revisar análise" passa a abrir o modal de auditoria, e não mais a nova aba.

## Validação
- **Escrita só no servidor falso.** Estender `servidor-relatorio.cjs` com:
  - `GET /analises/:id` com eventos e miniaturas: gerar JPEG pequeno, ou data URL de um PNG 1×1;
  - `PATCH /eventos/:id` com OPTIONS/CORS, 400 para status inválido e um modo de erro;
  - `GET /faixas/:id/video`, servindo um webm/mp4 pequeno; pode reaproveitar os `.webm` de teste do scratchpad, se existirem, ou gerar com ffmpeg se estiver disponível.
- **No servidor real, só GET.** Abrir o modal da análise real e conferir miniaturas, textos e vídeo. **Não mudar a Ação de nenhum alerta real**: não fazer PATCH no servidor real.
- `tsc`, sem rolagem lateral em 1280/1440 e no celular, sem erros de console.
