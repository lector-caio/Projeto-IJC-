---
description: Implementa o plano de uma tarefa (ou aplica correções do reviewer) e gera o relatório. Uso - /implementar-plano .workspace/tasks/<pasta>
---

1. Leia `AGENTS.md` e, na pasta da tarefa informada, `00-status.md` e `01-plano.md`.
2. Verifique se existe `03-revisao*.md` mais recente com veredito REPROVADO. Se sim, o escopo desta execução são **apenas** os problemas listados nele; se não, é o plano completo.
3. Abra somente os arquivos listados no plano. Não explore o resto do repositório.
4. Implemente passo a passo, com mudanças pequenas e reversíveis, sem tocar em arquivos fora do plano e sem mexer em UI/UX.
5. Se encontrar algo que exija mudar escopo ou arquitetura, pare, registre em "Desvios / pedidos ao Orquestrador" no `02-implementacao.md` e avise o usuário.
6. Rode os testes/validações dos "Critérios de validação" do plano. Corrija falhas causadas por você.
7. Preencha `02-implementacao.md` a partir de `.workspace/templates/02-implementacao.md` (se for rodada de correção, acrescente uma seção "Rodada N" em vez de apagar a anterior).
8. Avise o usuário: "Implementação concluída — volte ao Claude para a revisão."
