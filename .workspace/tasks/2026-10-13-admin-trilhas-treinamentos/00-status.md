# Status — admin-trilhas-treinamentos

- **Pedido original:** Copiar para o admin as telas de Trilhas (hml.lector.live/lector_suporte/trails) e Treinamentos (…/courses), "igualzinho, idêntico".
- **Escopo decidido com o usuário:** telas de LISTAGEM completas. "+", editar (lápis) e clique no card → aviso "em breve". Sem formulários de criar/editar.
- **Classificação:** frontend
- **Etapa atual:** concluída
- **Aguardando:** usuário
- **Rodada de revisão:** 0

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| frontend | novos: src/pages/admin/AdminTrilhas.tsx, AdminTreinamentos.tsx (+ módulo comum, ex. conteudoUi.tsx, e dados ex. conteudoData.ts); alterar: AdminShell.tsx (seções), AdminSidebar.tsx (itens Trilhas/Treinamentos funcionais + submenus), admin.css (regras novas escopadas) |

## Histórico
- 2026-10-13 — tarefa criada; referência mapeada pelo Orquestrador no navegador (01-plano.md)
- 2026-10-13 — frontend interrompido por limite de uso; trabalho parcial commitado pelo usuário (746056d). Agente retomado e concluído (02-implementacao.md).
- 2026-10-13 — Orquestrador comparou com a referência a 1479px: card 225×225 vs 226×226, gap 20, 5 por linha, título 18px/700/1.5px, busca/selects/"+" nas mesmas posições; Busca avançada (6 campos, fundo rgb(215,215,215), 84px); Lista com 7 colunas e 6 botões de exportação. Ajuste: breadcrumb em peso 600 (estava 700). Lint: 3 erros pré-existentes.
