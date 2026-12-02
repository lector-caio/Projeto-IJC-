# Relatório de implementação — 2026-10-13-resetar-tabela-usuarios

Executado por: agente `frontend` (Claude).

## Arquivos alterados
- `src/pages/admin/ConfigResetar.tsx`: tela reescrita (tabela de usuários e modal de reset)
- `src/pages/admin/admin.css`: só regras novas no fim do arquivo, escopadas em `.adm-rs` e `.adm-rs-modal` (cerca de 130 linhas). Nenhuma regra existente mudou.
- `relatorioUi.tsx` não foi alterado. Só importo dele `FILTER_ICONS`, `ReportTextFilter`, `ReportEmpty`, `ReportFooter`, `SortTh`, `byText` e `norm`.

## Alterações realizadas
**Topo**
- `SectionTitle` "Resetar pontos de usuário" com a descrição. À direita fica o botão outline laranja **Restaurar valores padrão** (`adm-btn is-outline`, com ícone RotateCcw).
- O botão abre o mesmo `ConfirmDialog` de antes, agora com um texto que deixa claro que a ação é global: "Isto restaura o ambiente inteiro, para todos os usuários…". O rótulo do botão de confirmação passou a ser "Restaurar tudo". A ação continua sendo `api.reset()`.
- O bloco separado "Restaurar ambiente demo" foi removido.

**Filtros**
- Card `adm-rc-card adm-rc-filter-card` com `ReportTextFilter` "Usuário ou e-mail".
- A busca filtra enquanto se digita, sem diferenciar acento nem maiúsculas (`norm` sobre nome + e-mail), e volta para a página 1.
- Há só o botão "Limpar filtros", desabilitado quando a busca está vazia. Não tem "Aplicar filtros", porque a busca já é ao vivo, nem barra de exportação.
- Usei a marcação do card em vez de `ReportFilterCard` porque esse componente sempre mostra o botão "Aplicar filtros".

**Tabela**
- Usa `adm-rc-table` com `SortTh` nas colunas Nome do usuário, E-mail e Saldo atual (`1.234pts`). Ordenação padrão: nome crescente, com desempate por nome.
- Coluna Ações com a pílula laranja `adm-rc-pill-btn` "Resetar", igual a "Aprovar" em Recompensas.
- Paginação com `ReportFooter` (10 por página por padrão, opções 10/25/50/100).
- A tabela e o rodapé ocupam a largura toda do painel, como em Pontuações. Fiz isso com `adm-gm-bleed` mais regras próprias, sem reaproveitar `adm-gm-table`: a regra dela para a 3ª coluna é específica de Pontuações e deixaria "Saldo atual" com 16rem.
- O wrapper usa `adm-rc-table-card` (sem `adm-rc-card`). Assim ele herda o anel de foco navy dos botões e o foco interno da paginação, sem herdar a borda de card dos relatórios.

**"Resetar" com saldo 0**
- O botão continua focável, mas com `aria-disabled="true"`, visual cinza e `title` "Saldo zerado: não há pontos para resetar.". O `aria-label` também cita o motivo.
- Escolhi `aria-disabled` em vez de `disabled` porque um botão `disabled` não recebe foco e, em alguns navegadores, nem mostra o `title`.
- O clique não faz nada.

**Modal "Resetar pontos"**
- Usa `Modal` com `className="adm-modal-refund adm-rs-modal"`, o mesmo visual de Aprovar/Recusar.
- Título "Resetar pontos — <Nome>" e subtítulo "<e-mail> · Saldo atual: Npts".
- Texto de aviso: o reset não pode ser desfeito e fica registrado no relatório de resets.
- **Alvo do reset**: select com "Reset geral" mais as categorias de `getScoresData()`. Cada opção mostra os pontos a deduzir para aquele usuário. Abaixo aparece o texto "Pontos a deduzir neste escopo: N" (`aria-live`).
- Quando o escopo dá 0 pontos, o texto muda para um aviso e "Executar reset" fica desabilitado.
- **Motivo / observação**: textarea obrigatória, mesma regra de antes. Se estiver vazia ao enviar, aparece o erro inline "Informe o motivo / observação.", o campo recebe `aria-invalid` e borda vermelha, e o foco vai para o campo.
- Botões "Executar reset" (laranja) e "Cancelar".
- O fluxo antigo usava `ConfirmDialog` como segunda confirmação. Ela saiu: o próprio modal já é a confirmação.
- Acessibilidade: o foco inicial cai no select (`data-autofocus`). Esc fecha. O foco volta ao "Resetar" da linha, que é o comportamento do `Modal`.

**Lógica mantida**
- Leituras: `getUsers()`/`getUser()` e `getScoresData()`.
- O cálculo de "pontos a deduzir" por escopo é o mesmo de antes, movido para `pointsFor(target, scope)`.
- `performUserReset(scope, reason, 'Administrador (você)', user)` e `api.reset()` seguem iguais.
- Em caso de sucesso, o modal fecha e aparece o toast "Reset executado com sucesso para X! -N pontos deduzidos.". A linha se atualiza pelo `version` do `useLoja`.

**Removido**
- O formulário antigo (select de usuário, select de escopo, input de motivo).
- O aviso inline `result`, substituído pelo toast (`useAdminToast`), como pede o plano.

## Estados cobertos
- **Erro:** se o módulo não carregar, aparece `ModuleError`, como antes. Se `performUserReset` falhar, um `adm-alert` (role=alert) aparece dentro do modal e o modal continua aberto (ver Desvios).
- **Vazio:** sem usuários, `EmptyState`. Busca sem resultado, `ReportEmpty` com "Limpar filtros". Escopo com 0 pontos, aviso no modal e botão desabilitado. Saldo 0, "Resetar" indisponível.
- **Sucesso:** toast, modal fechado e saldo atualizado na linha.
- **Loading:** não há estado próprio. O `lojaStore` não separa "carregando" de "falhou"; é o mesmo comportamento das outras telas.

## Testes executados
```
npm run lint
npx vite build --outDir <scratchpad>/build-rs --emptyOutDir
```
Também rodei uma checagem visual e de fluxo em Chromium headless (playwright-core instalado só no scratchpad, fora do projeto), em http://localhost:3001/admin.html#config-resetar, nas larguras 1440 e 390:
- busca sem acento ("alcantara" encontra "Bruno Alcântara");
- busca sem resultado mostra o estado vazio;
- foco inicial no select; enviar sem motivo mostra o erro e foca o campo; Esc devolve o foco à linha;
- reset por categoria do Luiz Felipe: -1.200, toast e saldo atualizado;
- reset geral da Mariana: saldo 0 e botão indisponível; clique forçado não abre o modal;
- Restaurar valores padrão: confirm, toast e saldos voltam ao original;
- `getResetLogs` registrou os resets.

## Resultado dos testes
- **lint:** 3 erros, todos já existentes (`src/App.tsx` 2x e `src/components/screens/ProfileScreen.tsx`). Nenhum erro novo.
- **build:** passou ("built in 2.88s"). Só o aviso de chunk grande que já existia.
- **Fluxo headless:** tudo passou. O único aviso no console é `fetchpriority`, que já existia e não vem desta tela.

## Problemas encontrados
- A prévia de pontos para colaboradores extras não bate com o módulo. Esse cálculo já existia e foi mantido como pede o plano. Para usuários que não são o principal e um escopo de categoria, a UI mostra `min(saldo, pontosTotais da categoria no scoresData do usuário principal)`. O módulo (`performUserReset`) deduz `min(500, saldo)`, porque `scoresData` só existe para o usuário principal. O valor mostrado em "Pontos a deduzir" pode, então, diferir do que é efetivamente deduzido. Para corrigir é preciso decidir a regra (UI ou módulo); fica fora do escopo de frontend.
- O filtro de texto e o select dos relatórios (`.adm-rc-input`/`.adm-rc-select`) não têm anel de foco visível. Nesta tela isso foi corrigido com uma regra escopada (`.adm-rs …:focus-within`). As telas de relatório continuam sem anel.

## Pontos que precisam de revisão
- No mobile (390px) a tabela rola na horizontal e "Saldo atual"/"Ações" ficam fora da tela inicial. É o mesmo comportamento das tabelas de relatório; mantive por consistência.
- O tamanho de página padrão é 10, e não 50 como nos relatórios, para a paginação ficar visível numa aba de configuração. Ajuste se preferir 50.
- A ordem dos botões no modal ("Executar reset" e depois "Cancelar") segue os modais de Recompensas, não o `ConfirmDialog`.

## Desvios / pedidos ao Orquestrador
- **Erro do `performUserReset`:** o plano pedia fechar o modal e mostrar um toast de erro. Implementei um alerta inline com o modal aberto, para o admin não perder o motivo digitado e poder trocar o alvo. O sucesso segue o plano (fecha e mostra o toast).
- **Mais nenhum desvio.** O `00-status.md` não foi alterado (é do Orquestrador).
