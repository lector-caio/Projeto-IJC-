# Status — relatorios-padrao-recompensas

- **Pedido original:** Deixar as telas #rel-resets, #rel-alvos e #rel-ranking iguais à tela de relatório de Recompensas (#rel-resgates): mesmo estilo de tabela, botões, cores e tela.
- **Classificação:** frontend
- **Etapa atual:** concluída
- **Aguardando:** usuário
- **Rodada de revisão:** 0

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| frontend | src/pages/admin/RelatorioRankingSintetico.tsx, RelatorioRankingAnalitico.tsx, RelatorioResetsPontuacoes.tsx, (opcional) novo componente compartilhado em src/pages/admin/, extração de partes de RelatorioResgates.tsx sem mudar seu visual/comportamento, admin.css (só regras de relatório) |

## Histórico
- 2026-10-13 — tarefa criada
- 2026-10-13 — frontend entregou (02-implementacao.md; novo src/pages/admin/relatorioUi.tsx). Orquestrador validou no navegador a 1280px: #rel-ranking, #rel-alvos e #rel-resets no mesmo padrão de #rel-resgates (breadcrumb, toolbar, 6 botões de export, filtros, tabela ordenável, paginação). Filtro (12→3 linhas) e ordenação testados em #rel-alvos. Módulos carregam 200; sem erros novos no console (500 vistos eram HMR durante a edição). Lint: 3 erros pré-existentes (App.tsx, ProfileScreen.tsx); build OK.
- Pendências levantadas: filtro de Período de Resgates não filtra (bug pré-existente); contorno de foco ausente nos campos de filtro das 4 telas.
