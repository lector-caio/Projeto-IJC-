# Status — resetar-tabela-usuarios

- **Pedido original:** Na aba Configurações › Gamificação › Resetar, trocar o formulário por uma tabela com todos os usuários, filtros de busca e coluna Ações com "Resetar"; ao clicar, abrir modal para informar o motivo e selecionar o alvo do reset. Manter "Restaurar valores padrão".
- **Classificação:** frontend
- **Etapa atual:** concluída
- **Aguardando:** usuário
- **Rodada de revisão:** 0

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| frontend | src/pages/admin/ConfigResetar.tsx, admin.css (só regras novas desta tela, se precisar) |

## Histórico
- 2026-10-13 — tarefa criada
- 2026-10-13 — frontend entregou (02-implementacao.md). Orquestrador validou no navegador (1280px): tabela com 4 usuários, filtro, botão Restaurar no topo, modal com alvo/motivo; motivo vazio bloqueia com erro inline; Esc fecha e devolve o foco; nenhum reset executado nos dados do usuário. Lint: 3 erros pré-existentes; build OK.
- Pendência: prévia de pontos por categoria para colaboradores usa os pontos do usuário principal (soma das categorias > saldo). Lógica pré-existente; aguarda decisão do usuário.
