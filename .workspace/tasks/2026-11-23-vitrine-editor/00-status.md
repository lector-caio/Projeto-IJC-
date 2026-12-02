# Status — vitrine-editor

- **Pedido original:** Recriar no admin a tela de criação de vitrine do Lector Live (lector.live/lector_suporte/showcases, /edit/new/general, /edit/2107/general), permitindo criar tudo pela vitrine como no PDF "Criação de conteudos através da Vitrine" (Luiz Firmo, 03/11/2026). O design do PDF é só simulação: usar as cores da Lector, algo fluido e fácil de navegar. Complemento do usuário: a vitrine deve ser editada "igual a um PowerPoint", com experiência parecida com o Gamma (gamma.app), só que para criar vitrines.
- **Classificação:** frontend (protótipo, dados locais, sem backend)
- **Etapa atual:** validação no navegador (parcial)
- **Aguardando:** Orquestrador (terminar o roteiro de teste e mandar correções)
- **Rodada de revisão:** 0

## Divisão de arquivos (trabalho em paralelo)
| Agente | Arquivos/pastas |
|---|---|
| Orquestrador | `src/pages/admin/vitrine/contrato.ts` (contrato entre A e B — só o Orquestrador altera) |
| frontend A (editor) | novos: `src/pages/admin/vitrine/` (tudo, exceto `contrato.ts` e `fluxo/`); alterar: `src/pages/admin/AdminShell.tsx`, `src/pages/admin/AdminSidebar.tsx` |
| frontend B (painel de criação) | novos: `src/pages/admin/vitrine/fluxo/` (tudo) |

Ninguém altera `admin.css`, `conteudoData.ts`, `conteudoUi.tsx`, `adminUi.tsx`, `RichTextEditor.tsx` ou outras telas (só importam).

## Histórico
- 2026-11-23 — tarefa criada; referência mapeada pelo Orquestrador no navegador (Lector Live: listagem, Geral/Permissões, menu "+" com 7 blocos, modal de carrossel, seletor de estilo do cartão; Gamma: editor do documento do usuário). Contrato `vitrine/contrato.ts` escrito. Plano em `01-plano.md`.
- 2026-11-23 — subagent `frontend` não está registrado nesta sessão (aberta na pasta-mãe do repo); A e B disparados como agentes gerais com o papel de `.claude/agents/frontend.md`, em paralelo. Servidor de teste: `.claude/launch.json` da pasta-mãe, config `recompensas-admin` (vite na porta 3001).
- 2026-11-23 — A e B entregaram (`02-implementacao-A.md`, `02-implementacao-B.md`; lint só com os 3 erros antigos, build ok). Teste no navegador (1280×800):
  - OK: listagem em cartões; editor da PT-BR (seleção de bloco, mini-barra, barra de inserção, inspetor); Criar novo › Trilha › Etapas › Criar conteúdo › Treinamento › Conteúdos › Criar conteúdo › Avaliação › Questões › Criar questão (5 níveis, bordas de folha); cada salvar volta ao nível de cima com o item realçado e um toast; Gravação com validação; a trilha entrou no carrossel com o selo "Novo" e o status "Alterações não salvas"; Adicionar existente › Treinamentos abre a seleção com os 7 já no carrossel marcados.
  - Problema 1 (B): o toast do admin (canto inferior direito) cobre o botão primário do rodapé do painel. Um clique em "fechar aviso" caiu em "Salvar avaliação" quando o toast sumiu. Correção: deslocar o toast acima do rodapé enquanto `.vf-root` estiver aberto.
  - Falta testar: seleção com 2 itens → Adicionar; Salvar vitrine e conferir a listagem; desfazer/refazer; excluir/duplicar/arrastar blocos; temas e cartão padrão; nova vitrine por modelo; documentos (pastas); vídeo-link; importar etapas; 375px.
  - Observação: em emulação de 1440px as capturas do painel do navegador chegam atrasadas; 1280×800 funciona.
