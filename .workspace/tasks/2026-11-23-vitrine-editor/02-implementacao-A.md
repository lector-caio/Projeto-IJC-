# Implementação — frontend A (listagem + editor visual de vitrines)

## Arquivos

**Criados** (`src/pages/admin/vitrine/`):
| Arquivo | Conteúdo |
|---|---|
| `vitrineStore.ts` | Tipos (`Vitrine`, `Bloco` como união discriminada por `tipo`, `EstiloCartaoId`, `CoresVitrine`…), `BLOCO_META`/`TIPOS_BLOCO` (os 7 blocos do Lector Live), `ESTILOS_CARTAO` (Simples ×5, Completo, Avançado), 6 `TEMAS`, `DIAGNOSTICOS` de exemplo, `MODELOS` (Institucional, Onboarding, Compliance NR-1, Desenvolvimento de líderes), 4 seeds com conteúdos reais de `conteudoData.ts`, fábricas (`novoBloco`, `duplicarBloco`, `novaVitrine`, `vitrineDoModelo`, `itemDeTreinamento/Trilha`), normalização dos dados lidos do `localStorage`, store `useVitrines()` + `vitrineStore` (salvar/excluir/duplicar/mover) na chave `lector_vitrines_v1` (try/catch, fallback em memória, sincroniza entre abas) e utilitários (`editadaHa`, `cargaCurta`, `moverNaLista`…). |
| `historico.ts` | `useHistorico`: desfazer/refazer (100 passos), junta digitação seguida no mesmo campo (janela de 1,2 s) e expõe `rev` para recarregar editores não controlados. |
| `vitrineUi.tsx` | `sanitizarHtml` (usa `getLojaApi()?.sanitizeRichText`; fallback local por lista de permissões com DOMParser), `InlineText` (texto editável na tela, só texto puro), `Switch`, `Segmentado`, `Chips`, `CampoCor` (seletor + hex com validação), `Popover` (posição fixa via portal dentro de `.adm-root`, vira para cima/esquerda quando falta espaço, setas/Home/End/Esc/Tab), `MenuItem`, `TipoIcone` (usa `TIPO_META`), `VtImg`, `contraste()` WCAG, `useMedia`. |
| `CartaoConteudo.tsx` | Cartão nos 7 estilos + `MiniEstilo` (ilustração para a galeria). |
| `VitrineCanvas.tsx` | `VitrineRender` (edição / pré-visualização / miniatura), os 5 renderizadores de bloco, chrome de edição (`BlocoFrame`: contorno, selo do tipo, alça ⋮⋮, mini-barra; `LinhaInserir` "+"), carrossel vazio com "Adicionar existente"/"Criar novo", cartão "+" no fim do trilho, vitrine vazia com a galeria dos 7 blocos, `MiniaturaVitrine` (renderização real reduzida). |
| `VitrineInspector.tsx` | Inspetor com abas Bloco / Vitrine (Geral, Permissões) / Estilos e os painéis de cada tipo de bloco. |
| `VitrineEditor.tsx` | Casca do editor (barra superior, Estrutura, tela central, barra de inserção, inspetor, pré-visualização, atalhos, salvar, proteção de saída) e a integração com `FluxoConteudo`. |
| `AdminVitrines.tsx` | Roteamento da seção (`#vitrines`, `#vitrines/nova`, `#vitrines/<id>`), listagem Cartões/Lista, seletor "Nova vitrine" e "Vitrine não encontrada". |
| `vitrine.css` | Tokens `--vt-*` do plano (em `.adm-root`) + tudo com prefixo `.vt-*`. Única regra fora do prefixo: `.adm-side a.adm-sb-row.is-active:hover` (mantém o visual de ativo no hover do item Vitrines, que é o único item ativo que é link). |

**Alterados:**
- `AdminShell.tsx` — seção `vitrines` em `SECTIONS`; listagem com `is-ct`; nas sub-rotas (`nova`, `<id>`) esconde o `AdminBanner` (modo foco) e põe `is-vt` no `main`; renderiza `<AdminVitrines sub={route.sub} />`.
- `AdminSidebar.tsx` — Vitrines ganha `section: 'vitrines'`; item com `section` e sem submenu vira link (`<a href="#vitrines">`), ativo nas três rotas, com `aria-current`. A seta (`icon-tip`) só gira quando há submenu. Trilhas/Treinamentos sem mudança de comportamento.

Não alterei `contrato.ts`, `fluxo/`, `admin.css` nem outros arquivos. Nada de commit/push.

## Decisões de design

- **Uma ousadia só: a tela central.** A vitrine aparece renderizada com o tema sobre um "palco" cinza pontilhado (vocabulário de editor tipo Gamma/Figma). Seleção em laranja Lector, mini-barra branca flutuante; o resto (barras, painéis) é branco e quieto.
- **Mini-barra por bloco:** Editar (rótulo visível), Estilo do cartão (só carrossel, popover com os 7 estilos + "Padrão da vitrine"), Duplicar, Subir, Descer, Excluir. Aparece no hover, no foco por teclado e na seleção; em telas de toque só na seleção.
- **Edição na tela:** títulos/descrição do carrossel, título dos diagnósticos e título/texto da pesquisa (`InlineText`: clique, Enter ou F2; Enter confirma, Esc desfaz; colar vira texto puro). O resto fica no inspetor.
- **Estrutura:** miniaturas numeradas com a cor de fundo do tema + ícone do tipo, título e contagem ("6 itens", "2 slides"). Arrastar (HTML5) ou Alt+↑/↓. Recolhida, vira uma faixa de 64 px que continua mostrando os números e ícones. **Aberta por padrão a partir de 1280 px** (o plano diz 1100; entre 1100 e 1280, com o sidebar do admin de 220 px, o palco ficaria com ~350 px). A escolha do usuário fica lembrada no navegador (`lector_vitrine_estrutura`).
- **Inspetor:** 340 px (320 px abaixo de 1440 px), recolhível ("Propriedades" reabre). As abas mudam com o contexto: com bloco selecionado aparecem Bloco / Vitrine / Estilos; sem seleção, Vitrine / Estilos. "Estilos" e "Configurações" da barra superior abrem essas abas.
- **Estilos:** 6 temas com prévia e faixa de paleta; trocar o tema sobrescreve as cores (dá para desfazer). Editar uma cor marca "Personalizado" e mostra "Restaurar do tema". Avisos de contraste: fonte × fundo do cartão < 4,5:1 e títulos × fundo < 3:1.
- **Cartão padrão** vale para os carrosséis em "Usar o padrão da vitrine"; cada carrossel pode ter estilo próprio (switch + galeria). Progresso/aproveitamento usam valores de exemplo estáveis por conteúdo, e o inspetor avisa isso.
- **Desfazer exclusão:** o `useAdminToast` não aceita botão de ação (e `adminUi.tsx` não pode mudar), então "Bloco excluído · Desfazer" é um aviso próprio do editor (`.vt-snack`, mesmo laranja do toast do admin), centralizado no palco, por 7 s. Ele reinsere o bloco na posição original, mesmo que outras edições tenham sido feitas depois. Os outros avisos usam `useAdminToast`.
- **Sair com alterações:** em vez de `ConfirmDialog` (2 botões), uso o `Modal` do admin com 3: "Continuar editando", "Sair sem salvar" e "Salvar e sair". Vale para ← Vitrines, para **qualquer link do sidebar/hash** (um listener de `hashchange` em captura roda antes do AdminShell, restaura a URL e pergunta) e para fechar/recarregar a aba (`beforeunload`).
- **Nova vitrine:** página "Nova vitrine" (modo foco), com "Em branco" + 4 modelos. As miniaturas são a renderização real de cada modelo. Escolher entra no editor com status "Rascunho". Ao salvar: `history.replaceState` para `#vitrines/<id>`.
- **Listagem:** Cartões (padrão; a escolha Cartões/Lista fica lembrada) com miniatura real ou a capa, nome, selo Vitrine/Categoria, blocos, conteúdos, idiomas, "Restrita" e "Editada há…"; menu ⋮ (Editar, Duplicar, Excluir com confirmação) e um cartão "Nova vitrine" no fim. A Lista é a tabela NOME | TIPO | TREINAMENTOS | TRILHAS | AÇÕES (editar, subir, descer, excluir), com 2 linhas por célula. Subir/descer ficam desabilitados durante a busca. No celular, a tabela vira cartões empilhados.
- **Pré-visualização:** tela cheia escura com a vitrine sem a interface de edição, Desktop/Celular e "Sair (Esc)". O foco fica preso nela e volta ao botão ao sair; o editor atrás fica `inert`. Blocos vazios (carrossel sem itens, banner sem slides etc.) não aparecem para o aluno.
- **Integração com B:** `<FluxoConteudo key=… inicio contexto="Carrossel “<título>”" existentes onAdicionar onFechar />`, renderizado fora da casca do editor. `onAdicionar` remove repetidos (`mesmoConteudo`), garante `uid` único, acrescenta os itens no fim, mostra o toast "N conteúdos adicionados ao carrossel" (citando os repetidos, se houver) e desmonta o painel 320 ms depois (o B chama `onAdicionar` depois da própria animação de saída). Se o foco se perder (o botão do carrossel vazio some), ele vai para o bloco. Atalhos do editor ficam desligados com o painel aberto.
- Ícones `lucide-react`; tipos de conteúdo sempre via `TIPO_META`.

## Estados cobertos
- **Vazio:** nenhuma vitrine (com CTA), vitrine sem blocos (galeria dos 7 tipos), carrossel sem itens (2 ações com os ícones dos tipos), banner sem slides, diagnósticos sem seleção, Rich Text vazio, lista de itens vazia no inspetor, Estrutura vazia, cartão da listagem "Vitrine vazia".
- **Erro:** nome obrigatório (campo vermelho + mensagem + foco + toast; vale também para Ctrl/Cmd+S e "Salvar e sair"), imagem inválida ou grande demais (`prepareImage`, mensagem no campo), hex inválido, link de slide inválido, gravação recusada pelo navegador (toast "salva só nesta sessão"), dados corrompidos no localStorage (normalizados ou trocados pelos exemplos), id inexistente ("Vitrine não encontrada" + voltar).
- **Avisos:** destaque fora do título, slide sem texto alternativo, sem idioma, restrita sem grupo/perfil, contraste baixo.
- **Sucesso:** toasts "Vitrine salva", "Bloco duplicado", "N conteúdos adicionados ao carrossel", "Vitrine duplicada", "Vitrine excluída"; selo Rascunho / Alterações não salvas / Salvo.
- **Carregamento:** os dados são locais e síncronos, então não há skeleton (era opcional). Imagens com `loading="lazy"` e fallback próprio.

## Teclado e acessibilidade
- Ctrl/Cmd+Z desfaz; Ctrl/Cmd+Shift+Z e Ctrl+Y refazem (fora de campos); Ctrl/Cmd+S salva; Delete/Backspace exclui, Ctrl/Cmd+D duplica e Alt+↑/↓ move o bloco selecionado (com foco na tela ou na Estrutura); Esc tira a seleção, sai da pré-visualização e fecha as gavetas no celular.
- Bloco focável (Enter seleciona; Enter de novo abre o inspetor no 1º campo); a alça aceita ↑/↓; a barra de inserção é `toolbar` com foco itinerante; abas com setas; segmentados e galerias como `radiogroup`; menus com setas/Home/End/Esc e foco devolvido à âncora.
- Foco laranja visível; alvos de 40 px em quase tudo (exceções: botões da lista de itens do inspetor, 32×36, e mini-barra 36 px); `prefers-reduced-motion` desliga transições e animações; transições ≤ 220 ms.

## Responsivo
- ≥ 1280 px: Estrutura aberta. Abaixo disso, faixa recolhida de 64 px.
- Barra superior: rótulos de Estilos/Configurações/Pré-visualizar somem quando o editor tem menos de 1120 px; o texto do status e "Vitrines" do botão de voltar, abaixo de 960 px (container query).
- < 768 px: inspetor vira gaveta inferior (abre pelo "Editar" da mini-barra ou pelo menu), barra de inserção vira o botão "+" flutuante, Estrutura vira gaveta lateral pelo menu "⋯" (que também tem Desfazer/Refazer, Estilos, Configurações, Pré-visualizar e Desktop/Celular). A prévia "Celular" encolhe a tela central para 390 px.
- A vitrine usa container queries (`vv`): padding, banner, busca, cartões e grades se ajustam à largura da tela central, não da janela.
- Os contêineres de query ficam só em `.vt-top` e `.vt-frame`, que não têm elementos `position: fixed` dentro. A contenção poderia virar bloco de contenção desses elementos (pré-visualização, modais, gavetas, painel do B), e os popovers vão por portal para `.adm-root`.
- Rolagem horizontal só dentro dos trilhos dos carrosséis. O editor ocupa a altura da janela, então a página não rola.

## Validações
- `npm run lint` (tsc): **só os 3 erros pré-existentes** (`src/App.tsx` 1777/1787, `ProfileScreen.tsx` 242).
- `npx vite build --outDir <scratchpad>/build-real`: **ok** (com o `fluxo/` real do B). `dist/` não foi tocado.
- Teste de fumaça SSR (esbuild + `react-dom/server`, scripts no scratchpad, fora do projeto), já com o módulo real do B: **35/35 sem erro**. Cobriu listagem, Nova vitrine, editor das 4 seeds, não encontrada, os 7 blocos vazios em edição e na prévia, vitrine vazia, os 7 estilos de cartão, as miniaturas dos 4 modelos e o inspetor de cada tipo de bloco + Geral, Permissões e Estilos (gaveta).
- Store testado no Node: salvar (com `trim` no nome), duplicar, mover, excluir, gravação em `lector_vitrines_v1` e normalização de dados corrompidos.
- **Não testei no navegador** (por instrução). Drag-and-drop, popovers, container queries e as gavetas ainda precisam de conferência visual.

## Pendências / pontos para revisão
1. Validação visual pelo Orquestrador. Roteiro sugerido: §7 do plano, mais (a) clicar num link do sidebar com alterações não salvas, (b) Delete num bloco e depois "Desfazer", (c) Ctrl+Z/Ctrl+Shift+Z, (d) Pré-visualizar e Esc, (e) 375 px: menu ⋯, "+", gaveta do inspetor.
2. A proteção de saída por hash depende de o listener de `hashchange` em captura rodar antes do listener do AdminShell (comportamento padrão dos navegadores atuais). Se algum navegador não respeitar, o pior caso é trocar de seção sem perguntar (o `beforeunload` continua valendo).
3. Firefox: a alça e os itens da Estrutura não usam `<button draggable>` (o Firefox não arrasta botões). Na lista de itens do inspetor, o arraste começa pelo texto/miniatura, não pelos botões.
4. Item Vitrines do sidebar: uma regra de hover em `vitrine.css` fora do prefixo `.vt-` (justificada acima).
5. As imagens das seeds vêm de `/images/banner-*.{webp,jpg}` (public) e de `conteudoData.ts`. Ao carregar, as imagens de asset (o hash muda a cada build) são atualizadas pela URL atual.
6. Integração com as listagens de Trilhas/Treinamentos continua fora do escopo, como diz o plano. "Busca avançada" do Lector Live não entrou (não estava no plano).
