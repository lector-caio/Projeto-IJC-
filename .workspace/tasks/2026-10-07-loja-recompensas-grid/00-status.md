# Status — loja-recompensas-grid

- **Pedido original:** Deixar a tela Configurações › Loja de recompensas (`#loja`, LojaCatalogo.tsx) igual à `referencia.webp` (grade de cartões quadrados escuros com nome e pontos, barra com busca, ordenação, modo de exibição e botão +).
- **Classificação:** frontend
- **Etapa atual:** concluída (revisão do reviewer não executada — opcional)
- **Aguardando:** usuário
- **Rodada de revisão:** 0

## Decisões do Orquestrador
- Visão padrão = grade plana da referência ("Cartões"). A gestão de carrosséis (criar/editar/reordenar/excluir) não pode sumir: fica numa segunda opção do seletor de exibição ("Carrosséis"), e o botão + oferece "Nova recompensa" / "Novo carrossel".
- Modais de recompensa/carrossel e a API da loja não mudam.
- `PageShell`/`PageHeader.tsx` (usado por outras telas) não muda.

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| frontend | src/pages/admin/LojaCatalogo.tsx, src/pages/admin/admin.css (regras novas desta tela) |

## Histórico
- 2026-10-07 — tarefa criada; delegada ao frontend
- 2026-10-07 — escopo ampliado pelo usuário: editar/criar recompensa vira tela de edição (não modal) igual a `referencia-edicao.png`. Enviado ao frontend no meio da implementação (mesmo arquivo).
- 2026-10-07 — frontend entregou grade + tela de edição; Orquestrador conferiu tsc, CSS do Tailwind e visual (1600 e 375 px)
- 2026-10-07 — selo "Esgotado" trocado por faixa diagonal no canto (padrão Lector, a pedido do usuário); lápis vai para o canto esquerdo nos esgotados (Orquestrador, direto)
