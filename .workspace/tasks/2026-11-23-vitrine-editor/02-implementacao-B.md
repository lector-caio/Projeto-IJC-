# Implementação B — Painel de criação em camadas (`vitrine/fluxo/`)

## Arquivos (todos novos, só em `src/pages/admin/vitrine/fluxo/`)
| Arquivo | Papel |
|---|---|
| `FluxoConteudo.tsx` | Componente público `FluxoConteudo(props)` do contrato. Casca do painel: fundo, bordas de folha, cabeçalho com ← / trilha de chips / X, pilha de níveis, foco, Esc, confirmação de descarte, saída animada. Também implementa o registro de telas (`criar` / `selecionar` / `documentos`) que as telas usam via contexto. |
| `pilha.tsx` | Contextos `FluxoCtx` (abrir telas) e `NivelCtx` (o nível atual: `concluir`, `voltar`, `marcarSujo`), tipos `MapaCriacao`, `OpcoesSelecao` etc., hooks `useSujo`, `useRealce`, `focarDepois`. |
| `biblioteca.ts` | Biblioteca de conteúdos: tipos, seeds, store `useSyncExternalStore` com `localStorage` (`lector_vitrine_biblioteca_v1`, try/catch, fallback em memória, sincroniza entre abas), utilitários (carga horária, bytes, URL/provedor, pastas) e conversão para `ItemCarrossel`. |
| `ui.tsx` | Peças compartilhadas `.vf-*`: `Tela`, `Rodape`, `Abas` (+ "Mais ▾"), `Menu` suspenso, `Campo`, `CampoCarga`, `CampoImagem` (`prepareImage`/`SafeImg`), `CampoArquivo`, `CampoTags`, `Segmentado`, `Interruptor`, `Check`, selos, `Vazio`, `InfoAba`, seções Turma/Permissões e o sanitizador de Rich Text. |
| `telas/Selecao.tsx` | Seleção de existentes (treinamento, trilha, vídeo-link, gravação, avaliação, questão, SCORM). |
| `telas/Documentos.tsx` | Navegador de documentos (pastas, busca, A-Z/Z-A, Cartões/Lista, "+ Novo"). |
| `telas/MinhaArea.tsx` | Atalhos da Minha área. |
| `telas/Treinamento.tsx` | Novo treinamento. |
| `telas/Trilha.tsx` | Nova trilha (etapas em sanfona). |
| `telas/Avaliacao.tsx` | Nova avaliação ou pesquisa. |
| `telas/Questao.tsx` | Nova questão. |
| `telas/Midias.tsx` | Novo vídeo-link, documento, gravação e SCORM. |
| `fluxo.css` | Estilos `.vf-*`, importado no `FluxoConteudo.tsx`. |

Não alterei nenhum arquivo fora de `fluxo/`. `contrato.ts`, `admin.css`, `adminUi.tsx`, `RichTextEditor.tsx`, `lojaStore.ts`, `conteudoData.ts` e `relatorioUi.tsx` só foram importados.

## Como funciona a pilha
- **Um painel só**, ancorado à direita: largura `min(1120px, 100vw - 32px)`, cantos esquerdos de 20px, fundo navy translúcido com blur e z-index 80 (o `ConfirmDialog` fica em 90). Em telas de até 640px ele ocupa a tela inteira.
- **Cabeçalho:** ← (volta um nível), a trilha em chips com o ícone e a cor de `TIPO_META` (`Carrossel “X” › Nova trilha › Novo treinamento › Nova avaliação › Nova questão`) e o X. Clicar num chip anterior volta até ele. O chip do contexto fecha o painel. A trilha rola até o fim sozinha. No celular aparece só "← nível anterior › título atual".
- **Bordas de folha:** com mais de um nível, até 3 folhas deslocadas aparecem atrás do painel.
- **Cada nível é montado uma vez:** os de baixo continuam montados, com `inert`, `aria-hidden` e escondidos, então nada do que foi digitado se perde.
  - A tela nova entra deslizando da direita.
  - Ao voltar, a tela de baixo volta deslizando da esquerda.
- **Volta do resultado:** o filho entrega o resultado ao pai por callback e chama `nivel.concluir()`, que tira o filho da pilha. O pai usa `setState` funcional (ele não desmontou), mostra o item com realce laranja breve, troca para a aba certa e mostra o toast. Exemplo: "Treinamento criado e adicionado à etapa 1".
- **Sem importação circular:** as telas não se importam entre si. Elas pedem `useFluxo().criar('treinamento' | …)`, `selecionar(...)` e `documentos(...)`, e o `FluxoConteudo` monta o elemento.
- **Conclusão no raiz:** `finalizar` remove itens repetidos (com `mesmoConteudo`, comparando com `existentes`), anima a saída por 200ms, chama `onAdicionar(itens)` e passa a renderizar `null`. Nesse caso, `onFechar` não é chamado.
  - X, Esc no raiz, Cancelar e clique no fundo: animam a saída e chamam `onFechar`.
  - Isso é compatível com o que A fez: `key` por abertura e desmontagem 320ms depois.
- **Proteção de dados:** cada tela informa se está "suja" (`useSujo`), comparando o estado com o inicial. Numa seleção, conta ter algo marcado.
  - Voltar, clicar num chip, fechar, Esc ou clicar no fundo com níveis sujos abre `ConfirmDialog` "Descartar o que você preencheu em “Nova trilha” e “Novo treinamento”?".
  - Salvar (`concluir`) não pede confirmação.

## Acessibilidade
- O painel tem `role="dialog"` e `aria-modal`.
  - **Foco preso:** Tab e Shift+Tab dão a volta dentro do painel, e um `focusin` traz de volta o foco que escapa. O toast continua clicável.
  - **Foco ao trocar de nível:** vai para o título (`h2`, `tabIndex=-1`) da tela nova. Ao voltar, vai para o botão que abriu o nível que saiu.
  - **Foco ao fechar:** volta para quem abriu o painel.
- **Esc:** volta um nível (no raiz, fecha).
  - É ignorado dentro de `[data-modal-esc="local"]`: menus abertos, campo "Nova pasta" e a linha de link do Rich Text.
  - É ignorado quando há um `.adm-modal` (ConfirmDialog) aberto.
- **Teclado isolado do editor:** o `keydown` do painel não propaga, para que os atalhos do editor (Delete, Ctrl+Z, Ctrl+D) não disparem por baixo. A também já ignora atalhos com o fluxo aberto.
- **Menus:** `aria-haspopup` e `aria-expanded`; setas, Home, End, Esc e Tab; o foco volta ao botão.
- **Abas:** `role=tablist/tab/tabpanel`, setas, Home e End, com um ponto vermelho na aba que tem erro.
- **Campos e botões:**
  - Campos com `label`, `aria-invalid`, `aria-describedby` (erro ou dica) e `aria-required`.
  - Checkboxes das tabelas com `aria-label` que inclui o nome do conteúdo.
  - Botões de ícone com `aria-label`.
- **Alvos e foco visível:** alvos de 40–44px e foco visível laranja.
- **Movimento:** todas as transições e animações ficam em até 220ms e são desligadas em `prefers-reduced-motion`. Nesse modo o fechamento também é imediato.

## Telas (o que cada uma cobre)
- **Seleção** (raiz `adicionar/treinamento|trilha|video|gravacao` e aninhada):
  - Filtro (Categoria, Provedor, Tipo, Dificuldade ou Versão, conforme o tipo), busca sem acento e contagem de resultados.
  - Lista com checkbox, miniatura (`SafeImg`) ou bloco colorido do tipo, nome + descrição (2 linhas), selo de categoria e carga horária.
  - Itens já incluídos ficam desabilitados com o selo "Já no carrossel" / "Já no treinamento" / "Já na trilha" / "Já na avaliação". Os criados no painel têm o selo "Novo".
  - "Selecionar todos (N filtrados)", com estado indeterminado.
  - Rodapé: "N selecionados · Limpar" + "Adicionar (N)".
  - "Não encontrou? Criar novo…" empurra a tela de criação, e o item criado volta marcado e realçado.
  - Também tem modo de escolha única (rádio), usado em "Importar etapas".
- **Documentos** (raiz `adicionar/documento`; Adicionar existente › Documento):
  - Trilha "Documentos › Pasta Raiz › …" e busca em todas as pastas (mostra o caminho de cada arquivo).
  - Nome A-Z/Z-A e alternância Cartões/Lista.
  - "+ Novo": Nova pasta (campo inline com Enter/Esc, valida vazio e nome repetido), Novo arquivo (vários de uma vez, guarda nome/tamanho/formato) e Novo SCORM/IMSCC (valida .zip/.imscc). Os arquivos enviados entram já marcados.
  - Marca vários arquivos; o botão é "Adicionar documento" / "Adicionar N documentos" (ou "Selecionar…" quando aninhado).
- **Minha área:** 5 atalhos em cartões com checkbox.
- **Treinamento:**
  - Abas Geral, Conteúdos (com contador), Turmas e Permissões, mais "Mais ▾" com as 8 abas do PDF, que são informativas.
  - A aba Vitrines mostra onde ele vai entrar, com uma prévia do cartão.
  - Geral: Nome*, Descrição, Categoria, Tipo, Idioma, Preço (com prévia "Gratuito" / R$), Carga horária (h + min, com "Usar a soma" dos conteúdos) e Capa.
  - Conteúdos: "Adicionar existente ▾" (Documento, Avaliação, Gravação, Vídeo-link, SCORM) e "Criar conteúdo ▾" (Documento, Avaliação, Gravação, Vídeo-link).
    - Tabela TIPO | NOME | OBRIGATÓRIO | OBRIG. P/ CERTIFICADO | OCULTO | PESO | AÇÕES.
    - Cada linha expande com: peso, carga, progresso mínimo, não considerar progresso, exigir aceite (só documento), obrigatório, obrigatório para certificado e ocultar.
    - Linhas podem subir, descer e ser removidas.
- **Trilha:**
  - Abas Geral, Etapas, Turmas, Certificado e Permissões, mais "Mais ▾" (Avaliações, Vitrines).
  - Carga horária calculada pela soma das etapas, editável, com "Voltar a calcular".
  - Etapas em sanfona: nome editável inline, mover etapa, excluir (com `ConfirmDialog` quando tem conteúdos) e a tabela TIPO | CONTEÚDO | TENTATIVAS | CARGA HORÁRIA | ATIVO | OBRIGATÓRIO | PESO | AÇÕES.
  - Cada etapa tem "Adicionar existente ▾" e "Criar conteúdo ▾" (Treinamento, Avaliação, Documento, SCORM). Treinamento abre a tela completa, aninhada.
  - "Nova etapa" e "Importar etapas de outra trilha" (escolha única). Copia as etapas reais de uma trilha criada no painel ou gera etapas de exemplo coerentes. Substitui a "Etapa 1" se ela estiver vazia.
  - Certificado: emitir, modelo, nota mínima e uma prévia.
- **Avaliação:**
  - Primeiro, cartões-rádio "Avaliação" / "Avaliação de reação/Pesquisa" → Avançar.
  - Depois, abas Geral (Nome*, nota mínima só na avaliação, tentativas, tempo limite, embaralhar, "Alterar tipo") e Questões ("Adicionar questões" do banco, "Criar questão", lista numerada com subir/descer/remover).
  - Exige pelo menos 1 questão.
- **Questão:**
  - Campos: Nome*, Enunciado (`RichTextEditor` + `sanitize`), Tipo (4), Tipo de avaliação, Tags (chips com sugestões) e Dificuldade (segmentado).
  - Alternativas: rádio ou checkbox de correta; em V/F são fixas; dissertativa não tem; pesquisa não tem correta.
  - Opções: sortear ordem e resultado parcial (só múltiplas respostas).
  - Validação: pelo menos 2 alternativas e 1 correta quando aplicável.
- **Vídeo-link:** Nome* e URL* (só http/https). Reconhece YouTube/Vimeo e mostra o selo do provedor no campo, mais "YouTube reconhecido". Descrição e Capa opcional.
- **Documento (criar):**
  - Arquivo* (arrastar e soltar ou clicar), Nome* (preenchido pelo nome do arquivo), Pasta de destino (árvore) e "Exigir aceite do usuário".
  - Ou "Abrir navegador de documentos": o que for escolhido lá sobe direto, fechando os dois níveis.
- **Gravação:** Nome*, Descrição e vídeo opcional (valida o tipo) → "Confirmar".
- **SCORM:** pacote .zip/.imscc (validado; sugere nome e versão), Nome* e Versão (1.2 / 2004 / IMSCC).

**Validação geral:** ao salvar com erro, aparece a mensagem no campo e o foco vai para ele, trocando para a aba certa quando preciso. A aba ganha um ponto vermelho, e o rodapé mostra um aviso (`role="alert"`) ao lado do botão primário. Os erros só aparecem depois da primeira tentativa de salvar e se atualizam enquanto a pessoa digita.

## Biblioteca (seeds)
- **Treinamentos e trilhas:** os de `conteudoData.ts` (só leitura).
- **Vídeos-link e gravações:** 6 de cada.
- **Documentos:** 4 pastas (Políticas Internas › Recursos Humanos, Procedimentos, Manuais) e 12 documentos (PDF, DOCX, XLSX, PPTX e SCORM; 2 na raiz).
- **Avaliações:** 4, sendo 1 pesquisa.
- **Questões:** 12, cobrindo os 4 tipos.
- **SCORMs:** 3.
- **Minha área:** 5 atalhos.
- **Etapas de exemplo:** gerador determinístico por trilha.

**O que é gravado:** só os itens criados vão para `localStorage`; os seeds ficam no código. Se o navegador recusar gravar (cota cheia por causa de capas, ou modo privado), aparece uma faixa avisando que os itens ficam só nesta aba.

**`criadoAgora: true`:** vai para os itens criados desde que a página abriu.

## Estados cobertos
- **Vazio:**
  - Biblioteca sem itens do tipo: convite para criar o primeiro.
  - Busca ou filtro sem resultado: "Limpar filtros" + "Criar novo".
  - Pasta vazia: "Nova pasta" / "Enviar arquivo".
  - Treinamento sem conteúdos, etapa sem conteúdos, trilha sem etapas e avaliação sem questões.
- **Erro:**
  - Campos obrigatórios, URL inválida, preço inválido e turma paga sem preço.
  - Alternativas insuficientes ou sem correta.
  - Pasta sem nome ou repetida e arquivo de tipo errado (SCORM, gravação).
  - Imagem inválida ou grande demais (`prepareImage`).
  - Falha ao gravar no navegador.
- **Sucesso:** toasts ao criar/adicionar em cada nível, realce da linha nova, selos "Novo" e "Já no …", e a seleção mantida ao voltar.
- **Carregamento:** os dados são locais. A única espera real é a leitura da imagem ("Processando…").

## Validações executadas
- `npm run lint` (tsc): **só os 3 erros pré-existentes** (`src/App.tsx` 1777 e 1787, `ProfileScreen.tsx` 242). Os arquivos de A também passaram.
- `npx vite build --outDir <scratchpad>`: **ok** (só o aviso de tamanho de chunk, que já existia). `dist/` não foi tocado.
- **Teste de renderização no servidor** (script temporário no scratchpad, fora do projeto, com SSR do Vite + `react-dom/server`): **41/41 ok**.
  - Renderiza o `FluxoConteudo` nos 11 modos de `inicio` e as 17 telas aninhadas, conferindo os textos-chave.
  - Testa os utilitários: carga, URL/provedor, bytes, caminho de pasta e importação de etapas.
- **Não abri navegador nem servidor**, como pedido. Interação, animação e 375px ainda precisam do teste visual do Orquestrador.

## Decisões e desvios
1. **`key` nas props:** o `FluxoConteudo` aceita `key?` no tipo das props (`FluxoConteudoProps & { key?: string | number }`). O projeto não tem `@types/react`, e o `<FluxoConteudo key=…>` de A dava erro TS2322 (o mesmo padrão dos 3 erros antigos). O contrato não mudou.
2. **Sem container queries:** elas aplicam contenção, que tornaria o nível um bloco de contenção para `position: fixed` e quebraria os menus e o `ConfirmDialog` dentro das telas. O responsivo usa media queries, e a largura do painel é função do viewport.
   - Tabelas viram cartões a partir de 960px.
   - Até 640px o painel ocupa a tela inteira.
   - Pelo mesmo motivo, o nível ativo fica com `transform: none`, nunca `translateX(0)`.
3. **Menus suspensos** em `position: fixed`, calculados pelo botão e abrindo para cima quando falta espaço. Assim não são cortados pela rolagem nem pela faixa de abas, que rola na horizontal no celular.
4. **Clique no fundo** fecha o painel, com confirmação se houver dados.
5. **Toast no raiz:** não mostro toast ao concluir no raiz, porque A já mostra "N conteúdos adicionados ao carrossel". Nos níveis internos o toast é meu.
6. **Avaliação criada dentro de treinamento ou etapa** começa marcada como "Obrigatório para certificado"; pesquisa não.

## Pendências / pontos para revisão
- **Contraste:** o botão primário laranja (`.adm-btn.is-primary`, texto branco sobre #FF7A1A) é o padrão do admin, mas fica abaixo de AA para texto de 14px. Mantive por consistência com o resto do admin. Textos e links laranja do painel usam um tom mais escuro (`--vt-orange-ink`).
- **Teste visual (Orquestrador):**
  - O roteiro do item 7.3 do plano.
  - Larguras 375, 768, 1280 e 1440, com atenção às tabelas de Conteúdos e Etapas, ao rodapé no celular e aos menus perto da borda.
  - Foco/Tab e Esc com o menu aberto.
  - O `RichTextEditor` dentro do painel.
- **Abridor perdido:** se o editor abrir o painel a partir de um item de menu que some, o foco não tem para onde voltar ao fechar. Sugestão para A: focar o botão "Adicionar existente" / "Criar novo" depois de `onFechar` / `onAdicionar`.
- **Biblioteca separada:** os conteúdos criados ficam só na biblioteca da vitrine. Integrar com as listagens de Trilhas e Treinamentos é pendência futura, como diz o plano.
