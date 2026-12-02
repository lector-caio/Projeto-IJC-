# Plano — Aba "Resetar" como tabela de usuários + modal de reset

Tela: http://localhost:3001/admin.html#config-resetar — arquivo `src/pages/admin/ConfigResetar.tsx`.
Hoje: formulário (select Usuário alvo, select Escopo, input Motivo, botão "Executar reset de pontos") + bloco "Restaurar ambiente demo" (botão "Restaurar valores padrão").

## Manter
- O cabeçalho "Configurações / Gamificação" e as abas Pontuações | Emblemas | Resetar (fora deste componente; não mexer).
- Toda a lógica atual de dados e de reset: `api.getUsers()` / `api.getUser()`, `api.getScoresData()`, cálculo de "pontos a deduzir" por escopo, `api.performUserReset(scope, reason, 'Administrador (você)', user)`, `api.reset()` e os ConfirmDialog/toast/ModuleError existentes. Reaproveite as funções já existentes no arquivo.

## Nova tela
1. Título de seção como hoje ("RESETAR PONTOS DE USUÁRIO" + descrição) e, alinhado à direita no topo, o botão outline laranja **"Restaurar valores padrão"** (mesma ação/ConfirmDialog de hoje — é global: restaura o ambiente inteiro; deixe isso claro no texto do confirm). Remova o bloco separado "Restaurar ambiente demo" (o botão sobe para o topo).
2. **Filtros** no mesmo estilo do card de filtros dos relatórios (`ReportFilterCard` / `ReportTextFilter` de `src/pages/admin/relatorioUi.tsx`, ou as mesmas classes `adm-rc-*`): campo "Usuário ou e-mail" (busca ao digitar, sem acento/caixa — use `norm`). Pode haver "Limpar filtros". Não precisa da barra de exportação nem de "Relatórios exportados".
3. **Tabela** no mesmo estilo das tabelas de relatório (`adm-rc-table`, cabeçalho em caixa alta com ordenação `SortTh`, paginação `ReportFooter`/`pageItems`):
   - Colunas: Nome do usuário | E-mail | Saldo atual (`1.234pts`, como nos relatórios) | Ações.
   - Ações: botão "Resetar" (mesmo estilo do botão de ação da tabela de Recompensas, ex.: "Aprovar"). Desabilitado com title explicativo quando saldo = 0.
   - Estados vazio/erro iguais aos relatórios (EmptyState / filtro sem resultado com "Limpar filtros").
4. **Modal "Resetar pontos"** (use `Modal` de `adminUi.tsx`, mesmo visual dos modais de Recompensas — ApproveDialog/RefundDialog em RelatorioResgates.tsx são a referência):
   - Título: "Resetar pontos — <Nome>"; subtítulo com e-mail e saldo atual.
   - Campo **Alvo do reset** (select com as mesmas opções de escopo de hoje: Reset geral + categorias) e o texto "Pontos a deduzir neste escopo: N" atualizado ao trocar.
   - Campo **Motivo / observação** (textarea; obrigatório — botão desabilitado ou erro inline se vazio, mantendo a regra atual se já for obrigatório).
   - Botões: "Cancelar" e "Executar reset" (laranja). Desabilitar se pontos a deduzir = 0.
   - Ao confirmar: chama `performUserReset`, fecha o modal, toast de sucesso/erro como hoje; a linha mostra o novo saldo (os dados vêm do store via `useLoja` version).
   - Acessibilidade: foco inicial no select, Esc fecha, foco volta ao botão "Resetar" da linha.
5. Remover o formulário antigo (select de usuário etc.).

## Validação
- `npm run lint` sem erros novos (3 pré-existentes em App.tsx/ProfileScreen.tsx).
- `npx vite build` OK (outDir temporário).
- Registrar em 02-implementacao.md.
