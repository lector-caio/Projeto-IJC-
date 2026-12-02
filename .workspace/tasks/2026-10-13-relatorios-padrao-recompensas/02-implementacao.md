# Relatório de implementação — relatorios-padrao-recompensas

Executado por: subagente `frontend`.

## Arquivos alterados
- `src/pages/admin/relatorioUi.tsx` (novo): peças compartilhadas extraídas de Resgates.
- `src/pages/admin/RelatorioResgates.tsx`: passa a importar as peças do módulo compartilhado. O markup gerado é idêntico.
- `src/pages/admin/RelatorioRankingSintetico.tsx`: reescrito no padrão de Recompensas.
- `src/pages/admin/RelatorioRankingAnalitico.tsx`: reescrito no padrão de Recompensas (corrige os 4 erros de TS que já existiam).
- `src/pages/admin/RelatorioResetsPontuacoes.tsx`: reescrito no padrão de Recompensas.
- `src/pages/admin/admin.css`: só um bloco novo, logo depois do `@media print` de Recompensas ("Relatórios no padrão de Recompensas"). Nenhuma regra existente foi alterada.

Não foram tocados: lojaStore, tipos, AdminShell, sidebar.

## Alterações realizadas
**Módulo compartilhado `relatorioUi.tsx`**, extraído de Resgates sem mudar o markup:
- Utilitários: `PAGE_SIZES`, `OutputFormat`, `DATE_RE`/`parseDate`/`formatDateTime`, `norm`, `byText`, `pageItems`, `downloadCsv`, `copyText`, `toTsv`/`toXlsHtml` (agora genéricos: recebem cabeçalhos e linhas).
  - Novos: `toCsv` (separador `;` e BOM UTF-8, o formato previsto no módulo da loja), `parseDay` (valida dd/mm/aaaa) e `stampDateTime`.
- `useReportChrome()`: tela cheia e `printAll` (beforeprint/afterprint), movidos de Resgates sem alteração.
- Componentes: `ReportCrumbBar`, `ReportToolbar`, `ReportFilterCard`, `ReportPeriodFilter`, `ReportTextFilter`, `ReportSelectFilter`, `FILTER_ICONS`, `SortTh`, `ReportEmpty`, `ReportFooter` e `ExportsModal`.
  - `ReportToolbar`: pílulas de registros/formato, botão navy, botão laranja "Relatórios exportados" e 6 botões redondos.
  - `ReportFilterCard`: "Limpar filtros" e "Aplicar filtros" (ou "Exportar CSV" quando o formato é CSV).
  - `ExportsModal`: agora genérico. Recebe `describe` e `subtitle`.
- `useReportController()`, usado só pelas 3 telas novas. Reproduz o comportamento de Resgates:
  - rascunho → aplicação dos filtros, formato Em tela/CSV, ordenação por coluna;
  - paginação com 50 por página, como em Resgates;
  - copiar/CSV/XLS/PDF/imprimir sobre todas as linhas filtradas;
  - histórico "Relatórios exportados" guardado em memória durante a sessão.

**Resgates**: só a troca dos blocos internos pelos componentes compartilhados. Os textos, ids (`adm-rc-filtros`, `fl-*`, `adm-rc-perpage`), atributos aria e classes continuam os mesmos.

**Telas novas**: mesmo cabeçalho, barra de controles, botões de exportação, card de filtros, tabela ordenável, rodapé com paginação, cores e modal de Resgates.
- **Ranking sintético**:
  - Filtro: Usuário ou e-mail.
  - Colunas: Posição, Nome do usuário, E-mail, Pontos totais. Posição foi acrescentada; empate divide a posição (1º, 2º, 2º, 4º).
  - Ordenação padrão: Posição crescente.
- **Ranking analítico**:
  - Filtros: Usuário ou e-mail, Tipo de ação.
  - Colunas: Nome do usuário, E-mail, Tipo, Pontos.
  - Ordenação padrão: Pontos decrescente.
  - O cruzamento de demonstração (usuários × atividades, aleatório) foi mantido.
- **Resets de Pontuações**:
  - Filtros: Período (como em Resgates), Usuário alvo, Responsável (Admin), Tipo/Escopo.
  - Colunas: Data - Hora, Responsável (Admin), Usuário afetado (e-mail em linha secundária), Escopo / Alvo (com "Reset geral"/"Reset por alvo" em linha secundária), Pts antes, Pts resetados, Saldo final, Motivo / Observação (com quebra de linha).
  - Os dados de exemplo usados quando não há logs foram mantidos.

**CSS**: o modificador `.adm-rc-table.is-data` desfaz as regras que só valem para as colunas de Resgates:
- quebra nas colunas 4 e 7;
- `width: 1%` na última coluna;
- na impressão, a última coluna (Ações) some; com `is-data` ela continua aparecendo, porque é coluna de dados.

Outras classes novas:
- `.adm-rc-field-cap`: largura máxima do campo único do ranking sintético.
- `.adm-rc-field-wide`: selects com opções longas.
- `td.is-wrap`: coluna Motivo.

## Estados cobertos
- **Erro**: módulo ausente → `ModuleError` (mesmo texto de Resgates). Falha ao ler os dados → `ModuleError` com mensagem própria da tela.
- **Vazio**: há dois casos.
  - Sem dados: título e texto explicativo, sem botão.
  - Filtro sem resultado: "Nenhum … encontrado." com "Limpar filtros", como em Resgates.
- **Sucesso**: tabela paginada e ordenável; toasts de sucesso para copiar/CSV/XLS.
- **Loading**: não há estado de carregamento, igual a Resgates. O módulo é síncrono; enquanto o script não carrega, aparece o `ModuleError`, como em Resgates.
- **Validação**: Período inválido (fora do formato ou data inexistente como 31/02) ou início maior que fim → mensagem `role="alert"` abaixo dos filtros.

## Testes executados
```
npm run lint
npx vite build --outDir <scratchpad>/dist --emptyOutDir   # build completo, sem sobrescrever o dist/ do repo
node <scratchpad>/ssr-snap.mjs   # renderiza as 4 telas (renderToStaticMarkup + ssrLoadModule do Vite) com API fake: com dados, vazio e sem módulo
diff before/snap-resgates-*.html after/snap-resgates-*.html   # Resgates antes × depois
node <scratchpad>/unit.mjs       # parseDay, toCsv, toTsv, pageItems, formatDateTime, stampDateTime
curl http://localhost:3001/src/pages/admin/<arquivo>.tsx  # transformação no dev server (200)
```

## Resultado dos testes
- `npm run lint`: **3 erros**, eram 7. Sobraram só os que já existiam em `src/App.tsx` (2) e `src/components/screens/ProfileScreen.tsx` (1). Os 4 de `RelatorioRankingAnalitico.tsx` foram corrigidos (array tipado).
- `vite build`: OK (`✓ built`). Só o aviso de chunk > 500 kB, que já existia.
- Resgates: HTML renderizado **byte a byte idêntico** antes e depois nos 3 estados (com dados, vazio, sem módulo).
- Telas novas: breadcrumb, toolbar, filtros, `aria-sort` na coluna padrão e contagem do rodapé conferidos. Exemplos: "Mostrando de 1 até 50 de 63 registros"; resets "1 até 3 de 3".
- Unitários dos utilitários: 8/8 PASS.
- Dev server (porta 3001): os 5 módulos transformam com HTTP 200.
- Não abri navegador; a verificação visual fica com o Orquestrador.

## Problemas encontrados
- **Resgates, filtro de Período (já existia, não corrigi para não mudar o comportamento)**: os campos aceitam texto dd/mm/aaaa, mas o filtro monta `new Date('dd/mm/aaaaT00:00:00')`, que é inválido. Na prática o período não filtra nada, e a validação de início maior que fim compara strings. Nas telas novas, o Período de Resets usa `parseDay` e funciona.
- **Resets (corrigido)**: a ordenação antiga fazia `new Date('20/09/2026 15:40')`, que é inválido, então não ordenava os logs reais do módulo. Agora a data é lida no formato do módulo ou em ISO.
- **Resgates, código morto (já existia)**: o componente `Icon` não é usado. Mantive para não ampliar o diff.

## Pontos que precisam de revisão
- Visual em http://localhost:3001/admin.html: #rel-ranking, #rel-alvos, #rel-resets comparados com #rel-resgates, em desktop e em largura mobile. A linha de filtros rola na horizontal, igual a Resgates.
- Cores: o padrão de Recompensas usa texto simples na tabela. Por isso saíram os destaques coloridos antigos: badge vermelho/azul de escopo, pontos verdes e pontos resetados vermelhos. "Geral"/"Alvo" continua visível como linha secundária.
- "Relatórios exportados" nas telas novas: o módulo da loja só tem histórico para resgates (`getExportHistory`), então o histórico é da sessão, em memória. Ele se perde ao recarregar a página. O subtítulo do modal informa isso.
- Pontos aparecem como em Resgates (`1.234pts`, sem espaço) e alinhados à esquerda.

## Desvios / pedidos ao Orquestrador
- Nenhuma mudança de escopo.
- Coluna "Posição" no Ranking sintético: opcional pelo plano, foi incluída.
- Texto descritivo de Resets ("Histórico completo de auditoria…"): removido para ficar igual a Resgates, que não tem esse texto.
- **Sugestão (fora do escopo, decide o Orquestrador)**: os campos de filtro (`.adm-rc-input`, `.adm-rc-select`, `.adm-rc-date-text-input`) têm `outline: none` e não mostram foco visível em nenhuma das 4 telas. Isso já acontecia em Resgates. Não adicionei foco porque mudaria o visual de Resgates. A correção recomendada vale para as 4 telas de uma vez: `.adm-rc-input-wrap:focus-within, .adm-rc-select-wrap:focus-within, .adm-rc-period-box:focus-within { outline: 2px solid var(--adm-rc-navy); outline-offset: 2px; }`.
