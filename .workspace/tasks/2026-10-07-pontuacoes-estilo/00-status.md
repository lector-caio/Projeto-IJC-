# Status — pontuacoes-estilo

- **Pedido original:** Mudar o estilo da tela `admin.html#config-pontuacoes` (Configurações › Gamificação › Pontuações) com base nos ajustes já feitos em Recompensas e Loja de recompensas (padrão visual da plataforma Lector legada). Sem imagem de referência: as referências são as telas já entregues.
- **Classificação:** frontend
- **Etapa atual:** concluída (revisão do reviewer não executada — opcional)
- **Aguardando:** usuário
- **Rodada de revisão:** 0

## Decisões do Orquestrador
- O cabeçalho/abas ficam em `Gamificacao.tsx`, compartilhado por Pontuações, Emblemas e Resetar: o novo visual do cabeçalho e das abas vale para as três. O conteúdo de Emblemas e Resetar não muda nesta tarefa.
- Lógica (salvar, habilitar gamificação, validação, contagem de alterações) intacta.

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| frontend | src/pages/admin/Gamificacao.tsx, src/pages/admin/ConfigPontuacoes.tsx, src/pages/admin/admin.css (regras novas desta tela) |

## Histórico
- 2026-10-07 — tarefa criada; delegada ao frontend
- 2026-10-07 — frontend entregou; Orquestrador conferiu tsc, CSS do Tailwind e visual de Pontuações e Emblemas em 1600 px
