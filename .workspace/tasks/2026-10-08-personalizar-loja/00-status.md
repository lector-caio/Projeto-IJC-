# Status — personalizar-loja

- **Pedido original:** Na tela Configurações › Loja de recompensas, criar o botão "Personalizar Loja" (só existe UMA loja) que abre um editor da loja igual às referências (ref-1 a ref-5): capa, nome, idiomas, cores, cartão padrão e blocos de banner / carrossel / rich text, com os modais de cada bloco. As edições precisam refletir de verdade na loja do aluno.
- **Classificação:** complexa
- **Etapa atual:** concluída (prévia ao vivo entregue)
- **Aguardando:** usuário
- **Rodada de revisão:** 3

## Referências
- ref-1: grade atual da Loja com o botão "Personalizar Loja" desenhado pelo usuário (proposta; ainda não existe no código)
- ref-2: editor (padrão "Vitrines / Novo" da plataforma legada) com o menu do "+"
- ref-3: modal "Criar Carrossel"
- ref-4: modal "Editar Banner"
- ref-5: modal "Editar Rich Text"

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| Orquestrador no lugar do Antigravity (Fase 1, a pedido do usuário) | public/loja-recompensas.js, src/types/loja-recompensas.d.ts |
| frontend (Fase 2, admin) | src/pages/admin/LojaCatalogo.tsx, adminUi.tsx, admin.css + novos LojaPersonalizar.tsx, LojaCarouselModal.tsx, RichTextEditor.tsx, lojaUi.tsx |
| frontend (Fase 3, aluno) | minha-area.html (só initLoja e CSS da loja) |

## Histórico
- 2026-10-08 — tarefa criada; enviada ao planejador
- 2026-10-08 — 01-plano.md entregue pelo planejador; Fase 1 enviada ao Antigravity
- 2026-10-08 — Fase 1 implementada pelo Orquestrador a pedido do usuário; self-test 17/17 (Node e navegador), build ok; 02-implementacao.md escrito
- 2026-10-08 — reviewer REPROVOU a Fase 1 (1 bloqueante no .d.ts, 1 menor na carga de imagens); correções aplicadas (Rodada 2 em 02-implementacao.md); enviada ao reviewer para 03-revisao-2.md
- 2026-10-08 — reviewer APROVOU a Fase 1 (03-revisao-2.md)
- 2026-10-08 — Fases 2 e 3 iniciadas em paralelo por dois agentes frontend (arquivos disjuntos, ver divisão). Perguntas em aberto do plano seguem a opção recomendada (usuário não respondeu): 1) barra do rich text só com botões funcionais; 2) aluno abre em "Página inicial" após o 1º Salvar; 3) remover bloco carrossel não exclui o carrossel; 4) incluir "Restaurar loja padrão"; 5) cadeado = voltar à cor padrão
- 2026-10-08 — Fase 3 concluída pelo frontend (seção no 02-implementacao.md); sem personalização a loja do aluno ficou idêntica (comparação pixel a pixel). Aguardando Fase 2 para o reviewer revisar 2+3 juntas
- 2026-10-08 — Fase 2 concluída pelo frontend; Orquestrador conferiu lint (só os 7 antigos), build e o editor no navegador (1600 px). Decisões extras da Fase 2 aceitas pelo Orquestrador. Enviada ao reviewer junto com a Fase 3
- 2026-10-08 — reviewer APROVOU Fases 2 e 3 (03-revisao-3.md) com 2 menores; menores corrigidos pelo Orquestrador (Rodada 4 em 02-implementacao.md). Tarefa concluída. Pendência fora do escopo registrada como tarefa separada: aba que carrega o estado regrava o storage (loadState) e pode sobrescrever gravação do admin feita em duas etapas
- 2026-10-08 — pedido do usuário (ref-6): a lista "Página inicial" do editor deve mostrar a prévia de cada bloco como ficará na loja do aluno (carrossel com cartões, banner, rich text), montando ao vivo. Só UI: LojaPersonalizar.tsx + admin.css (.adm-lj-cz-*)
- 2026-10-08 — prévia ao vivo entregue pelo frontend (LojaPreview.tsx novo); Orquestrador conferiu lint (só os 7 antigos) e a prévia no navegador (1600 px). Achado pré-existente: loja do aluno mostra pontos da tabela fixa REWARD_DISPLAY_POINTS em vez do custo real
