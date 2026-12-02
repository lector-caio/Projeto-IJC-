# Status — vitrines-alto-impacto

- **Pedido:** pesquisar Ambiental (a fundo) e Nubank, Inter, Bradesco, Unimed, Benner; criar uma vitrine
  inspirada em cada site (Ambiental como principal), adicionar ao editor uma seção de HTML e CSS
  (parecida com um CKEditor), garantir persistência e visão do aluno, testar em 4 resoluções e enviar
  ao GitHub. Regra de ouro: não mudar nem remover nada do editor, só adicionar. Estilo Apple.
- **Classificação:** complexa (frontend + dados). Executor: Orquestrador (Claude), direto — os agentes
  `planejador`/`frontend`/`reviewer` não estão registrados nesta sessão.
- **Etapa atual:** concluída (commit e push em `develop`)
- **Aguardando:** —

## Arquivos (quem mexe)
| Parte | Arquivos |
|---|---|
| Seção HTML e CSS | novos `editor/BlocoHtml.tsx`, `editor/htmlSeguro.ts`; acréscimos em `vitrineStore.ts`, `VitrineCanvas.tsx`, `VitrineImersiva.tsx`, `VitrineAluno.tsx`, `editor/Ajustes.tsx`, `editor/EscolherBloco.tsx`, `editor/ap.css`, `editor/blocos.css` |
| Vitrines | novos `seeds/*.ts`; acréscimo em `seeds()` |
| Pesquisa | `pesquisa-referencias.md` (esta pasta) e `public/images/ambiental/` (logotipos) |

## Histórico
- 2026-11-25 — verificados no navegador o recorte de imagem e o seletor de cores (tarefa anterior).
- 2026-11-25 — pesquisa concluída (estilos computados, logotipos, conteúdo). Plano em `01-plano.md`.
- 2026-11-25 — seção "HTML e CSS" implementada e testada (Shadow DOM, higienização, edição no lugar, editor de código).
- 2026-11-25 — Ambiental (18 seções) e 5 vitrines inspiradas como seeds, categoria no Explorar, Premium como seed.
- 2026-11-25 — validação: tsc 0 erros, build ok, testes 15/15, navegador em 4 larguras, persistência e XSS. Relatório em `02-implementacao.md`.
- 2026-11-25 — pastas na aba Documentos de "Adicionar ao carrossel" (navegação, caminho, seleção entre pastas, novo documento na pasta aberta).
