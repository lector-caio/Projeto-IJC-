# Status — ordem-e-setas-carrossel

- **Pedido original:** (1) No modal "Editar/Criar Carrossel" (admin › Loja de recompensas), poder **arrastar** as recompensas da tabela para mudar a ordem delas no carrossel (ref-1). (2) Os carrosséis da loja usam o **mesmo chevron lateral da vitrine** (faixas laterais com degradê escuro e seta branca, ref-2).
- **Classificação:** complexa (exige dado novo: ordem das recompensas dentro do carrossel)
- **Etapa atual:** revisão (Fases 1 e 2)
- **Aguardando:** reviewer
- **Rodada de revisão:** 0

## Contexto
- Continuação de `.workspace/tasks/2026-10-08-personalizar-loja/` (concluída e aprovada).
- Padrão da vitrine: `ContentSection` em `src/App.tsx` (~linhas 4442–4500).

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| Orquestrador (no lugar do Antigravity, autorizado pelo usuário) | public/loja-recompensas.js, src/types/loja-recompensas.d.ts |
| frontend | src/pages/admin/lojaUi.tsx, LojaCarouselModal.tsx, LojaPersonalizar.tsx, LojaPreview.tsx, LojaCatalogo.tsx, admin.css, minha-area.html |

## Histórico
- 2026-10-08 — tarefa criada; enviada ao planejador
- 2026-10-08 — 01-plano.md entregue. Pergunta 1 (padrão "Ordem da loja" no catálogo): seguida a recomendação. Pergunta 2 (pedidos legados, linha 580): CONFIRMADO pelo Orquestrador em Node — um resgate some após recarregar a página; fica fora do escopo, levado ao usuário como tarefa separada
- 2026-10-08 — Fase 1 (Orquestrador) e Fase 2 (frontend) iniciadas em paralelo
- 2026-10-08 — Fase 1 concluída pelo Orquestrador: self-test 22/22 (Node e navegador), lint só os 7 antigos; frontend avisado
- 2026-10-08 — Fase 2 concluída pelo frontend; Orquestrador conferiu lint (7 antigos), build, self-test 22/22, modal com alça/botões e setas no aluno (aparecem/somem nas pontas, rolam, sem erro updateArrows). Enviada ao reviewer
