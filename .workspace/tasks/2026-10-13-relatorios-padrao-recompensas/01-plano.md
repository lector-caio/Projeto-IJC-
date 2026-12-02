# Plano — Relatórios Ranking sintético, Ranking analítico e Resets no padrão do relatório de Recompensas

## Referência visual
`src/pages/admin/RelatorioResgates.tsx` (#rel-resgates) é o PADRÃO. Ele NÃO deve mudar visualmente nem em comportamento.

Elementos do padrão a replicar nas 3 telas:
1. Cabeçalho da página: breadcrumb "Relatórios / <Nome>" (nome em laranja) + ícone expandir/reduzir à direita — igual ao de Resgates (mesmo componente/classe).
2. Barra de controles: select de registros por página (50), select "Em tela", botão navy "Mostrar/esconder filtros", botão laranja "Relatórios exportados" à direita.
3. Linha de botões circulares laranja de exportação (configurar colunas, copiar, CSV, XLS, PDF, imprimir) — mesmos ícones, cores e funções de Resgates, aplicados aos dados da tela.
4. Card de filtros em linha (labels em caixa alta pequenos, inputs com ícone, selects, "Limpar filtros") — mostrar/esconder pelo botão; filtros aplicam ao digitar/selecionar como em Resgates (sem botão "Aplicar filtros" separado, se Resgates não tiver).
5. Tabela: mesmo estilo de cabeçalho (caixa alta, setas de ordenação clicáveis), linhas, zebra/hover, cores, tipografia, espaçamentos; mesmos estados vazio/erro (EmptyState/ModuleError).
6. Rodapé com paginação idêntico.
7. Modal "Relatórios exportados" igual (se for genérico; caso dependa só de resgates, reaproveitar o mesmo componente com a lista de exportações da tela, ou mostrar o histórico existente).

## Conteúdo de cada tela (manter dados/lógica atuais)
- **Ranking sintético (#rel-ranking)**: filtro Usuário ou e-mail. Colunas: Nome do usuário, E-mail, Pontos totais (+ posição se fizer sentido, opcional).
- **Ranking analítico (#rel-alvos)**: filtros Usuário ou e-mail, Tipo de ação. Colunas: Nome do usuário, E-mail, Tipo, Pontos.
- **Resets de Pontuações (#rel-resets)**: filtros Usuário alvo, Responsável (Admin), Tipo/Escopo (+ Período se houver data, como em Resgates). Colunas: Data/Hora, Responsável (Admin), Usuário afetado, Escopo/Alvo, Pts antes, Pts resetados, Saldo final, Motivo/Observação.
- Título da breadcrumb: "Ranking sintético", "Ranking analítico", "Resets de Pontuações".

## Abordagem
- Preferir REUSO: extrair de RelatorioResgates.tsx as peças genéricas (cabeçalho, toolbar, botões de export, card de filtros, tabela ordenável, paginação, ExportsModal) para um módulo compartilhado (ex.: `src/pages/admin/relatorioUi.tsx`) e usá-lo nas 4 telas. Se a extração for arriscada, usar as MESMAS classes CSS/markup de Resgates nas 3 telas.
- Não alterar lojaStore, tipos, AdminShell, sidebar.
- Sem refatoração além do necessário para o reuso.

## Validação
- `npm run lint`: não introduzir erros novos (há 7 pré-existentes em App.tsx, ProfileScreen.tsx, RelatorioRankingAnalitico.tsx — se os desta última forem tocados pela reescrita, corrigir).
- `npx vite build` OK.
- Resgates continua idêntico.
