# Status — vitrine-ijc

- **Pedido original:** criar uma vitrine com uma única trilha (Jornada IJC), em que cada semana do RAR "Lector - Semana 0 a 25" vira uma etapa com um treinamento cheio de formulários e materiais daquela semana, tudo na identidade visual do IJC (navbar, logo, cores), bem colorido e impactante. O usuário pediu o plano completo antes de qualquer código.
- **Classificação:** complexa (frontend + dados)
- **Etapa atual:** implementação concluída e validada (ver `02-implementacao.md`)
- **Aguardando:** usuário (revisar no navegador e decidir sobre o commit)
- **Rodada de revisão:** 0

## Divisão de arquivos (se houver trabalho em paralelo)
| Agente | Arquivos/pastas |
|---|---|
| Claude (sessão principal) | todos os listados na seção 11 do plano. Os subagentes `frontend`, `planejador` e `reviewer` não estão carregados nesta sessão, que foi aberta na pasta-mãe "Vitrine nova". |

## Histórico
- 2026-11-26 — tarefa criada. RAR extraído na pasta temporária da sessão (108 formulários ativos, 26 semanas). Identidade visual lida em ijc.org.br. Plano escrito em `01-plano.md`.
- 2026-11-26 — plano aprovado (com o download da logo). O usuário confirmou um único carrossel com a trilha, mantendo as seções visuais. Implementado, tsc e build passaram, telas testadas no navegador. Nada commitado.
