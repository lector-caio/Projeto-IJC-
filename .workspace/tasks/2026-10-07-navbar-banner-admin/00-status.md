# Status — navbar-banner-admin

- **Pedido original:** Deixar a barra do topo (navbar) e o banner do admin o mais parecidos possível com a plataforma Lector original (`referencia-plataforma.webp`). `referencia-atual-circulada.png` mostra a área pedida circulada.
- **Classificação:** frontend
- **Etapa atual:** concluída (revisão do reviewer não executada — opcional)
- **Aguardando:** usuário
- **Rodada de revisão:** 0

## Escopo decidido pelo Orquestrador
- Vale para todo o admin (AdminTopbar/AdminBanner são compartilhados), não só Recompensas.
- Área do aluno (App.tsx Topbar, minha-area) fora do escopo.
- Barra lateral direita (chat/avatares) e menu lateral esquerdo fora do escopo.

## Divisão de arquivos
| Agente | Arquivos/pastas |
|---|---|
| frontend | src/pages/admin/AdminTopbar.tsx, src/pages/admin/AdminBanner.tsx, src/pages/admin/AdminShell.tsx (só a linha do banner), src/pages/admin/admin.css (regras da topbar/banner) |

## Histórico
- 2026-10-07 — tarefa criada; delegada ao frontend
- 2026-10-07 — frontend entregou. Orquestrador aceitou a saída de escopo (4 offsets da sidebar/backdrop/min-height para var(--adm-top-h)), conferiu tsc, CSS do Tailwind válido e visual em 1920 e 375 px
