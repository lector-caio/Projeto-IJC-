# Plano — vitrine-editor

## 1. Objetivo
No admin (`admin.html`, `#vitrines`), criar a gestão de Vitrines com:
1. **Listagem** de vitrines.
2. **Editor visual estilo Gamma/PowerPoint**: a vitrine aparece renderizada como o aluno vê, e o usuário edita clicando nos blocos.
3. **Painel de criação em camadas**: a partir de um carrossel, adicionar conteúdos existentes ou **criar** treinamento, trilha, vídeo-link, documento ou gravação sem sair da vitrine. Dentro deles também dá para criar avaliação, questão, documento, gravação e SCORM, como no PDF.

Protótipo navegável: dados de exemplo + `localStorage`, sem backend.

## 2. Referências (já mapeadas pelo Orquestrador)
**Lector Live hoje** (`/showcases`):
- Listagem: breadcrumb "Vitrines / Todos", busca "Pesquisar nome", "Busca avançada", "+", tabela NOME | TIPO (Vitrine/Categoria) | TREINAMENTOS | TRILHAS | AÇÕES (lápis, subir, descer).
- Edição (`/edit/new/general`): abas Geral | Permissões. Campos: Imagem de capa (página inicial), Nome da vitrine (com bandeira de tradução), Idiomas (multi), Categoria, Tema (Tema padrão), Cor de fundo, Cor de fundo dos cartões, Cor das bordas dos cartões, Cor da fonte, Cor da fonte secundária, Cor da fonte de títulos. Também tem o botão "Editar cartão padrão" e um "+" com 7 blocos: Adicionar banner, carrossel, carrossel de diagnósticos, carrossel de diagnósticos do conhecimento, carrossel de diagnósticos NR-1, Rich Text e pesquisa. Rodapé: Salvar / Cancelar.
- Na edição de uma vitrine existente (2107), os blocos aparecem renderizados: bloco de pesquisa ("Encontre seu conteúdo" + campo + Buscar), banner com slides, carrosséis de cards em fundo escuro, e ícones de ação ao lado de cada bloco.
- Modal "Criar Carrossel": Título e Descrição, cada um com checkbox de exibir; prévia do cartão; "Selecione o cartão…"; tipo + "Escolha uma trilha" + Adicionar; tabela TIPO | NOME | AÇÕES. O seletor de estilo "Escolher tema" tem 3 grupos: **Simples** (sem imagem: ícone + selo do tipo + título + autor; variações com carga horária, progresso/aproveitamento, círculo de %, preço), **Completo** (com imagem grande + título + autor + preço) e **Avançado** (imagem + título + autor + descrição + carga + selo + preço + barras de progresso/aproveitamento + círculo %). Exemplo de cartão: título "Lorem ipsum…", "por John Doe", descrição, "32h00m", selo "Treinamentos", "R$20,00", Progresso 70%, Aproveitamento 50%, círculo 70%.

**PDF** (`/Users/suportelector/Downloads/Criação de conteudos através da Vitrine.pdf`, 14 págs., as 7 primeiras bastam):
- No carrossel, "Como deseja montar o carrossel?" com 2 caminhos: **Adicionar Conteúdo** (existentes) e **Criar Conteúdo** (novo). Tipos em Adicionar: Treinamento, Trilha, Vídeo-Link, Documento, Gravações (+ Minha área; remover as opções de categoria). Tipos em Criar: Treinamento, Trilha, Vídeo-Link, Documento, Gravações.
- Adicionar → tela de busca (Categoria + Buscar + tabela com checkbox, miniatura, nome+descrição, selo de categoria, carga horária; rodapé "N selecionados" + Adicionar). Volta para o carrossel com a lista ORDEM | TIPO | NOME | AÇÕES (subir/descer/excluir) e a dica "Arraste as linhas ou utilize as setas para reordenar".
- Criar Trilha: abas Geral, Etapas, Turmas, Certificado, Avaliações, Vitrines, Permissões. Em Etapas: Nova etapa, Importar etapas de outra trilha, "Criar conteúdo ▾" (Treinamento, Avaliação, Documento, SCORM). Etapas em sanfona com TIPO, CONTEÚDO, TENTATIVAS, CARGA HORÁRIA, ATIVO, OBRIGATÓRIO, PESO, AÇÕES.
- Criar Treinamento: abas Geral, Autores, Conteúdos, Turmas, Material complementar, Campos personalizados, Permissões, Trilhas, Vitrines, Compartilhamento, Bloqueios de inscrição, Índice de aprendizado. Em Conteúdos: "Novo conteúdo" (usar existente) + "Criar conteúdo ▾" (Documento, Avaliação, Gravação). Cada conteúdo tem: Tipo, Nome, Peso, Carga horária (h/min), Não considerar progresso, Exigir aceite do usuário (documento), Obrigatório, Progresso mínimo para liberar o próximo, Obrigatório para certificado, Ocultar conteúdo.
- Adicionar documento: navegador de pastas ("Documentos / Pasta Raiz"), busca, "Nome A-Z", "Cartões", Busca avançada, "+" (Nova pasta, Novo arquivo, Novo SCORM/IMSCC), pastas e arquivos (nome, tipo, tamanho), "Selecionar documento".
- Adicionar avaliação: escolher "Avaliação" ou "Avaliação de reação/Pesquisa" → Avançar; depois aba Questões com Adicionar questões, Adicionar categoria, + Criar questão.
- Nova Questão: Nome, Enunciado (rich text), Tipo (Múltipla escolha…), Tipo de avaliação, Tags, Nível de dificuldade (Fácil/Médio/Difícil), Opções: Sortear ordem das alternativas, Considerar resultado parcial.
- Nova Gravação: Nome da gravação, Descrição → Confirmar.
- **O que NÃO copiar do PDF:** os modais empilhados um em cima do outro. Aqui vai um painel só, com trilha de navegação (ver §4.B).

**Gamma** (editor do documento do usuário): barra superior com título editável, "Estilos" e "Apresentar"; painel flutuante à esquerda com miniaturas numeradas dos cards + "+ Novo" (recolhível); barra vertical flutuante à direita para inserir blocos; mini-barra flutuante ao passar o mouse em cada card (menu ⋮, estilo, layout, excluir); gaveta "Estilos" à direita com Tema (fontes, faixa de paleta de cores), Elementos (logotipo, design de botão, imagens) e "Temas ▾ → usar um tema predefinido".

## 3. Arquivos envolvidos
| Arquivo | Ação | Responsável |
|---|---|---|
| `src/pages/admin/vitrine/contrato.ts` | já criado (só ler) | Orquestrador |
| `src/pages/admin/vitrine/*` (exceto `fluxo/` e `contrato.ts`) | criar | frontend A |
| `src/pages/admin/AdminShell.tsx` | alterar (seção `vitrines`) | frontend A |
| `src/pages/admin/AdminSidebar.tsx` | alterar (item Vitrines funcional) | frontend A |
| `src/pages/admin/vitrine/fluxo/*` | criar | frontend B |

Sugestão de arquivos (cada agente pode dividir diferente dentro da própria pasta):
- A: `vitrineStore.ts` (tipos da vitrine/blocos, seeds, temas, estilos de cartão, store com localStorage, desfazer/refazer), `AdminVitrines.tsx` (listagem + "Nova vitrine"), `VitrineEditor.tsx` (casca do editor), `VitrineCanvas.tsx` (renderização dos blocos), `VitrineInspector.tsx` (painel de propriedades), `CartaoConteudo.tsx` (cartão nos estilos Simples/Completo/Avançado), `vitrine.css`.
- B: `FluxoConteudo.tsx` (export nomeado `FluxoConteudo` com `FluxoConteudoProps` do contrato), `pilha.tsx` (contexto da pilha de telas), `biblioteca.ts` (biblioteca de conteúdos + localStorage), `telas/*.tsx`, `fluxo.css`.

## 4. Alterações necessárias

### Identidade visual (A e B)
- Cores Lector: navy `#041433` / `#0F294E` (barra do admin) / `#003A75` (main do Lector Live), laranja `#FF7A1A` (hover `#F2680D`), azul de apoio `#2563EB`. Neutros `--neutral-50/100/300/600/900` de `src/index.css`. Fonte Inter (já carregada), títulos podem usar `var(--font-display)` (Outfit).
- **A define os tokens** em `vitrine.css`, escopados em `.adm-root`: `--vt-navy:#0F294E; --vt-navy-900:#041433; --vt-main:#003A75; --vt-orange:#FF7A1A; --vt-orange-600:#F2680D; --vt-ink:#101828; --vt-muted:#5B6474; --vt-line:#E4E7EC; --vt-soft:#F5F7FB; --vt-radius:14px; --vt-shadow:0 10px 30px rgba(4,20,51,.12)`. **B usa os mesmos nomes sempre com fallback** (`var(--vt-orange, #FF7A1A)`), porque os arquivos são escritos ao mesmo tempo.
- Prefixos de classe: A `.vt-*`, B `.vf-*`. Cada um importa o próprio CSS no componente raiz. Não editar `admin.css` (reaproveitar `.adm-btn`, `.adm-input`, `.adm-check` etc. é permitido).
- Ícones: `lucide-react` (já instalado). Tipos de conteúdo: `TIPO_META` do contrato (rótulo, cor, ícone) — usar sempre, para editor e painel ficarem iguais.
- Estilo geral: superfícies brancas, cantos 12–16px, sombras suaves, foco visível laranja, alvos ≥ 40px, transições curtas (≤ 220ms) desligadas em `prefers-reduced-motion`. Nada de modais empilhados.
- Reaproveitar do admin: `useAdminToast` e `ConfirmDialog`/`Modal` (`adminUi.tsx`), `prepareImage`/`SafeImg` (`adminUi.tsx`), `RichTextEditor` (`RichTextEditor.tsx`, `sanitize` = `getLojaApi()?.sanitizeRichText` de `lojaStore.ts` com fallback que remove tags perigosas), `norm`/`byText` (`relatorioUi.tsx`), dados de `conteudoData.ts` (`TRILHAS`, `TREINAMENTOS`, `TRILHA_CATEGORIAS`, `TREINAMENTO_CATEGORIAS`, `formatPreco`). `ConfirmDialog` usa z-index 90: o painel do B fica abaixo disso (z 80).

### A. Editor (frontend A)

**Rotas (hash, em AdminShell):** `#vitrines` = listagem; `#vitrines/nova` = editor de nova vitrine (pode abrir antes o seletor de modelo); `#vitrines/<id>` = editor. Id inexistente mostra o estado "Vitrine não encontrada" com link para a lista. Na listagem, `main` usa o fundo cinza das telas de conteúdo (`is-ct`). No editor, esconder o `AdminBanner` para dar mais área (modo foco). O sidebar continua.

**Sidebar:** o item "Vitrines" (`icon-screen`) deixa de ser só visual e abre `#vitrines`, ficando ativo nas três rotas. Hoje itens sem `sub/tree` caem em `is-mock`; o ajuste precisa tratar `section` sem submenu como link funcional. Não quebrar Trilhas/Treinamentos.

**Listagem (`#vitrines`):**
- Breadcrumb "Vitrines / Todos", busca por nome e o botão "+ Nova vitrine" em laranja.
- Alternância **Cartões | Lista**:
  - Cartões (padrão): grade de miniaturas no estilo da home do Gamma. Cada uma mostra a capa ou uma mini-renderização com as cores do tema, o nome, o selo Vitrine/Categoria, o número de blocos e conteúdos, idiomas e "editada há X". Tem menu ⋮ com Editar, Duplicar, Excluir (com confirmação).
  - Lista: a tabela do Lector Live (NOME | TIPO | TREINAMENTOS | TRILHAS | AÇÕES: editar, subir, descer, excluir), com treinamentos e trilhas truncados em 2 linhas.
- Estados vazio e "nenhum resultado" (com Limpar busca).
- Seeds: 4 vitrines de exemplo, montadas com conteúdos reais de `conteudoData.ts`: "PT - BR" (pesquisa + banner + 2 carrosséis), "Onboarding 2026", "Compliance e NR-1" (com bloco de diagnósticos NR-1) e "Vitrine Comercial" (tipo Categoria).

**Nova vitrine:** abre um seletor rápido, como o "Novo" do Gamma: **Em branco** + 3–4 modelos (Institucional, Onboarding, Compliance NR-1, Desenvolvimento de líderes), cada um com miniatura e descrição de 1 linha. Escolher um modelo já entra no editor com blocos preenchidos.

**Casca do editor (layout tipo Gamma):**
- **Barra superior fixa** (branca, 56px):
  - ← "Vitrines"; nome editável inline ("Vitrine sem título" como placeholder; obrigatório para salvar; ícone de tradução/bandeira BR ao lado como no Lector Live); selo de status ("Rascunho" / "Alterações não salvas" / "Salvo").
  - Desfazer/Refazer (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z).
  - Alternância Desktop | Celular (a tela central encolhe para ~390px).
  - "Estilos" (abre a aba Estilos do inspetor), "Configurações" (abre Geral/Permissões no inspetor) e "Pré-visualizar" (tela cheia sem a interface de edição; Esc sai).
  - "Salvar" em laranja. Sair com alterações não salvas → `ConfirmDialog`.
- **Painel esquerdo "Estrutura"** (recolhível, ~200px): miniaturas numeradas dos blocos, com ícone do tipo, título e contagem de itens. Clicar seleciona o bloco e rola até ele. Arrastar para reordenar (HTML5 DnD), com alternativa por teclado (Alt+↑/↓ no bloco selecionado). No fim, "+ Adicionar bloco".
- **Tela central:** renderiza a vitrine com as cores do tema (fundo, cartões, bordas, fontes) e o cartão padrão:
  - Pesquisa: título destacado + texto + campo + botão "Buscar".
  - Banner: slides com bolinhas e setas.
  - Carrossel: título/descrição quando "exibir" estiver ligado, e cartões rolando na horizontal no estilo escolhido.
  - Diagnósticos: cartões de diagnóstico com selo.
  - Rich Text: o HTML sanitizado.
  - Comportamento de cada bloco:
    - Passar o mouse mostra o contorno, uma alça ⋮⋮ (arrastar) e uma **mini-barra flutuante** (Editar, Estilo do cartão (só carrossel), Duplicar, Subir, Descer, Excluir).
    - Clicar seleciona o bloco (contorno laranja) e o **inspetor** mostra as propriedades dele.
    - Título e descrição do carrossel e textos da pesquisa são editáveis direto na tela (inline).
    - Carrossel vazio mostra, dentro do próprio bloco, as duas ações "Adicionar existente" e "Criar novo", cada uma com os ícones dos tipos.
  - Entre blocos, ao passar o mouse, aparece uma linha "+" para inserir naquela posição.
  - Vitrine vazia: estado inicial convidativo com a galeria dos 7 tipos de bloco.
- **Barra vertical de inserção à direita** (como a do Gamma): um botão por tipo de bloco com tooltip. Clicar insere depois do bloco selecionado (ou no fim) e já seleciona o novo bloco. Os mesmos 7 tipos do Lector Live: Banner, Carrossel, Carrossel de diagnósticos, de diagnósticos do conhecimento, de diagnósticos NR-1, Rich Text e Pesquisa.
- **Inspetor à direita** (~340px, recolhível; no celular vira uma gaveta inferior). Abas conforme o contexto:
  - **Sem bloco selecionado**, aba **Vitrine**:
    - Geral: capa da página inicial (`prepareImage`), Tipo (Vitrine/Categoria), Categoria, Idiomas (chips: Português, Inglês, Espanhol), Tema.
    - Permissões: visibilidade Pública ou Restrita; quando restrita, grupos e perfis em chips (ex.: Colaboradores, Gestores, Parceiros, Clientes; ADMIN, CONFIG, SUPPORT).
  - **Estilos**:
    - Galeria de temas prontos, cada um com faixa de paleta, como no Gamma: Lector Claro (padrão), Lector Noite (fundo navy, como a vitrine 2107), Laranja Energia, Grafite, Oceano, Areia.
    - As 6 cores do Lector Live com seletor + campo hex, com prévia ao vivo.
    - "Cartão padrão": galeria Simples/Completo/Avançado. A tela central atualiza na hora.
  - **Carrossel selecionado:**
    - Título e Descrição com switches "Exibir na vitrine".
    - Estilo do cartão: "Usar o padrão da vitrine" ou um dos estilos.
    - Lista de itens: ordem, ícone/selo do tipo, miniatura, nome, subir/descer/remover, arrastar para reordenar e o texto "Arraste ou use as setas para reordenar".
    - Dois botões grandes: "Adicionar existente" e "Criar novo", que abrem um menu com os tipos de `TIPOS_ADICIONAR`/`TIPOS_CRIAR`. Escolher um tipo abre o `FluxoConteudo` do B com `inicio`, `contexto` = `Carrossel “<título>”`, `existentes` = os itens atuais e `onAdicionar` acrescentando os itens no fim (com toast "N conteúdos adicionados ao carrossel").
  - **Banner:** slides (imagem via `prepareImage`, texto alternativo, link opcional), reordenar/remover, altura (Baixa/Média/Alta) e troca automática.
  - **Rich Text:** `RichTextEditor` dentro do inspetor (ou num `Modal` grande, se não couber).
  - **Pesquisa:** título, destaque (a palavra sublinhada em laranja), texto de apoio, placeholder do campo e rótulo do botão.
  - **Diagnósticos (3 tipos):** título com switch de exibir e escolha dos diagnósticos (checkbox). Dados de exemplo locais: Diagnóstico de Liderança, de Comunicação, de Perfil Comportamental; Diagnóstico do Conhecimento em Excel, em LGPD; Diagnóstico NR-1 Riscos Psicossociais, NR-1 Clima e Bem-estar.
- **Atalhos:** Delete/Backspace no bloco selecionado (fora de campos de texto) exclui com toast "Bloco excluído" + botão Desfazer. Ctrl/Cmd+D duplica. Esc tira a seleção.
- **Salvar:** valida o nome (foco + erro no campo) → grava no store (`localStorage`, chave `lector_vitrines_v1`, sempre com try/catch e fallback em memória) → toast "Vitrine salva" → continua no editor, com selo "Salvo". Na listagem, a vitrine aparece com os dados novos. Nova vitrine: depois de salvar, troca o hash para `#vitrines/<id>` com `history.replaceState` (sem recarregar).
- **Estados:** vazio (sem blocos, carrossel sem itens, sem vitrines), erro (nome obrigatório, imagem inválida/grande demais), sucesso (toasts) e carregamento (skeleton breve opcional; os dados são locais).
- **Responsivo:**
  - < 1100px: painel Estrutura recolhido por padrão.
  - < 768px: inspetor vira gaveta inferior, barra de inserção vira botão "+" flutuante e a barra superior compacta ações num menu "⋯".
  - Nunca rolagem horizontal da página (só dentro dos carrosséis).

**Tipos da vitrine (definidos por A em `vitrineStore.ts`, usando `ItemCarrossel` do contrato):** `Vitrine { id, nome, tipo:'Vitrine'|'Categoria', categoria, idiomas: string[], temaId, cores:{fundo, fundoCartao, bordaCartao, fonte, fonteSecundaria, fonteTitulos}, estiloPadrao: EstiloCartaoId, capa?, permissoes:{publica:boolean, grupos:string[], perfis:string[]}, blocos: Bloco[], atualizadoEm: string }`. Os blocos formam uma união discriminada por `tipo`: `'banner'|'carrossel'|'diagnosticos'|'diagnosticos-conhecimento'|'diagnosticos-nr1'|'richtext'|'pesquisa'`. Carrossel: `{ titulo, mostrarTitulo, descricao, mostrarDescricao, estilo: EstiloCartaoId|'padrao', itens: ItemCarrossel[] }`.

### B. Painel de criação em camadas (frontend B)

**Componente público:** `export function FluxoConteudo(props: FluxoConteudoProps)` em `vitrine/fluxo/FluxoConteudo.tsx` (props no contrato). É renderizado por A dentro do `main` (já dentro do `AdminToastProvider`).

**A pilha (o diferencial em relação ao PDF):**
- **Painel lateral único**, ancorado à direita: largura `min(1120px, 100vw - 32px)`, altura total, cantos esquerdos 20px, fundo de backdrop navy translúcido com blur. No celular ocupa a tela inteira.
- **Cabeçalho do painel:**
  - Botão ← (volta um nível), **trilha de navegação** em chips com o ícone do tipo (ex.: `Carrossel “Destaques” › Nova trilha › Novo treinamento › Nova avaliação › Nova questão`). Clicar num chip anterior volta até ele. No celular, mostra só "← <nível anterior>" + o título atual.
  - X fecha tudo.
- Quando há mais de um nível, aparecem atrás do painel até 3 "bordas de folha" deslocadas, um indício visual sutil de profundidade.
- **Cada nível é uma tela:** cabeçalho com ícone colorido do tipo + título + subtítulo de 1 linha ("Cadastre uma nova trilha; ao salvar, ela entra no carrossel"), corpo com rolagem e rodapé fixo com as ações (primária laranja à direita, Cancelar/Voltar).
- Telas de baixo continuam montadas (escondidas), para não perder o que já foi digitado. A tela nova entra deslizando da direita.
- Quando um nível filho salva, ele **devolve o resultado para o pai, que já mostra o item adicionado** (com destaque/realce breve e toast "Treinamento criado e adicionado à etapa 1"), e a pilha volta um nível.
- **Proteção de dados:** voltar/fechar com campos alterados → `ConfirmDialog` "Descartar o que você preencheu em <nível>?".
- **Acessibilidade:**
  - `role="dialog"` + `aria-modal`, foco preso no painel e devolvido ao abridor ao fechar.
  - Esc volta um nível (no raiz, fecha), mas ignora Esc vindo de dentro de `[data-modal-esc="local"]` ou quando um `ConfirmDialog` está aberto.
  - Ao trocar de nível, o foco vai para o título da tela nova.

**Nível raiz conforme `inicio`:**
- `adicionar/treinamento` e `adicionar/trilha`: tela de seleção como no PDF.
  - Filtros: Categoria (select) + busca.
  - Lista/tabela com checkbox, miniatura, nome + descrição, selo da categoria e carga horária. Os itens que já estão em `existentes` aparecem com o selo "Já no carrossel" e desabilitados.
  - "Selecionar todos" filtrados; rodapé "N selecionados" + **Adicionar**.
  - Atalho "Não encontrou? Criar novo <tipo>" empurra a tela de criação daquele tipo, e o item criado volta já marcado.
- `adicionar/video`, `adicionar/gravacao`: a mesma tela de seleção, com os vídeos-link/gravações da biblioteca.
- `adicionar/documento`: o **navegador de documentos** do PDF. Tem pastas (Políticas Internas, Procedimentos, Manuais…) e arquivos (nome, tipo, tamanho), trilha "Documentos / Pasta Raiz / …", busca, ordenação Nome A-Z/Z-A e alternância Cartões/Lista. O "+" oferece Nova pasta (nome inline), Novo arquivo (input file: guarda nome/tamanho/tipo, sem upload real) e Novo SCORM/IMSCC. É possível marcar vários arquivos; o botão do rodapé é "Adicionar documento(s)".
- `adicionar/minha-area`: atalhos da Minha área (Meus treinamentos em andamento, Minhas trilhas, Meus certificados, Favoritos, Calendário) para escolher.
- `criar/treinamento`, `criar/trilha`, `criar/video`, `criar/documento`, `criar/gravacao`: as telas de criação abaixo.
- Ao concluir no raiz, chamar `onAdicionar(itens)` com `ItemCarrossel` preenchidos (`uid` via `novoId`, `criadoAgora: true` para os criados). A pilha fecha sozinha, e `onFechar` **não** é chamado nesse caso.

**Telas de criação:**
- **Treinamento:**
  - Abas visíveis: Geral, Conteúdos, Turmas, Permissões + um menu "Mais ▾" com as outras do PDF (Autores, Material complementar, Campos personalizados, Trilhas, Vitrines, Compartilhamento, Bloqueios de inscrição, Índice de aprendizado). Essas abas extras mostram um painel informativo: "Disponível depois de salvar, na tela de Treinamentos". Na aba Vitrines, mostrar que ele entrará no carrossel atual.
  - Geral: Nome*, Descrição, Categoria (`TREINAMENTO_CATEGORIAS`), Tipo (EAD/SCORM/Webconferência/Presencial/Híbrido), Idioma, Carga horária (h:min), Preço (0 = gratuito) e Capa (`prepareImage`).
  - Conteúdos:
    - "Adicionar existente ▾" (Documento, Avaliação, Gravação, Vídeo-link, SCORM) e "Criar conteúdo ▾" (Documento, Avaliação, Gravação, Vídeo-link), que empurram as telas filhas.
    - Tabela TIPO | NOME | OBRIGATÓRIO | OBRIG. P/ CERTIFICADO | OCULTO | PESO | AÇÕES. Cada linha expande inline com: Peso, Carga horária, Não considerar progresso, Exigir aceite do usuário (só documento), Obrigatório, Progresso mínimo para liberar o próximo (0–100), Obrigatório para certificado e Ocultar conteúdo.
    - Reordenar e remover linhas.
  - Turmas: uma turma padrão (nome, vagas, gratuita/preço, exige aprovação do gestor).
  - Permissões: pública/restrita.
- **Trilha:**
  - Abas Geral, Etapas, Turmas, Certificado, Permissões + "Mais ▾" (Avaliações, Vitrines).
  - Geral: Nome*, Descrição, Categoria (`TRILHA_CATEGORIAS`), Capa, Carga horária (calculada pela soma das etapas, editável).
  - Etapas:
    - Etapas em sanfona com nome editável inline e itens TIPO | CONTEÚDO | TENTATIVAS | CARGA HORÁRIA | ATIVO | OBRIGATÓRIO | PESO | AÇÕES.
    - "Nova etapa", "Importar etapas de outra trilha" (escolhe uma trilha da biblioteca e copia etapas de exemplo).
    - Por etapa: "Adicionar existente ▾" (Treinamento, Avaliação, Documento, SCORM) e "Criar conteúdo ▾" (Treinamento → empurra a tela **Treinamento** completa, aninhada; Avaliação; Documento; SCORM).
  - Certificado: emitir sim/não + modelo + nota mínima.
- **Vídeo-link:** Nome*, URL* (validar http/https; reconhecer YouTube/Vimeo e mostrar o selo do provedor), Descrição e Capa opcional.
- **Documento (criar):** escolher arquivo (input file) + nome + pasta de destino + "Exigir aceite do usuário". Ou abrir o navegador de documentos com o "+".
- **Gravação:** Nome da gravação*, Descrição, arquivo de vídeo opcional (nome/tamanho) → Confirmar.
- **SCORM:** Nome*, arquivo .zip (nome/tamanho), versão (SCORM 1.2 / 2004 / IMSCC).
- **Avaliação:**
  - Escolha em cartões-rádio: "Avaliação" ou "Avaliação de reação/Pesquisa".
  - Geral: Nome*, nota mínima (só avaliação), tentativas, tempo limite, embaralhar questões.
  - Questões: "Adicionar questões" (seleção do banco de questões), "+ Criar questão" (empurra a tela Questão), lista com reordenar/remover e contagem.
- **Questão:**
  - Nome*, Enunciado (`RichTextEditor`), Tipo (Múltipla escolha, Múltiplas respostas, Verdadeiro ou falso, Dissertativa), Tipo de avaliação (Todos/Avaliação/Pesquisa), Tags (chips) e Nível de dificuldade (Fácil/Médio/Difícil).
  - Alternativas: adicionar/remover, marcar a correta; com múltiplas respostas, várias corretas.
  - Opções: Sortear ordem das alternativas, Considerar resultado parcial.
  - Validação: pelo menos 2 alternativas e 1 correta quando aplicável.
- **Validação geral:** campo obrigatório vazio → erro no campo + foco + botão primário com aviso.

**Biblioteca (`fluxo/biblioteca.ts`):**
- Seeds:
  - treinamentos e trilhas de `conteudoData.ts` (só ler);
  - ~6 vídeos-link, ~6 gravações e ~10 documentos em 3–4 pastas;
  - ~4 avaliações e ~12 questões;
  - etapas de exemplo para "importar de outra trilha".
- Tudo o que for criado no painel entra na biblioteca (aparece nas seleções seguintes) e é persistido em `localStorage` (`lector_vitrine_biblioteca_v1`, try/catch, fallback em memória). Store com `useSyncExternalStore`.

## 5. Regras/impactos
- Protótipo: sem rede, sem backend. Upload de arquivos só lê nome/tamanho (imagens via `prepareImage`, ≤ 300 KB).
- Não mexer em: `admin.css`, `conteudoData.ts`, `conteudoUi.tsx`, `adminUi.tsx`, `RichTextEditor.tsx`, `lojaStore.ts`, `catalog.ts`, telas existentes. As listagens de Trilhas/Treinamentos continuam como estão (os conteúdos criados ficam na biblioteca da vitrine; integrar com elas é pendência futura).
- `contrato.ts` só muda pelo Orquestrador. Se precisar de algo novo, registre em `02-implementacao.md` e use um tipo local.
- HTML de Rich Text sempre sanitizado antes de ir ao DOM.
- Sem rolagem horizontal da página em 375px, 768px, 1280px e 1440px.
- Textos em pt-BR, no tom das telas existentes.

## 6. Plano de implementação
1. A e B trabalham em paralelo nas próprias pastas. A importa `FluxoConteudo` de `./fluxo/FluxoConteudo` desde o início. Se B ainda não tiver criado o arquivo quando A rodar o typecheck, A ignora só esse erro de módulo ausente.
2. Cada um roda `npm run lint` (tsc). A base tem 3 erros pré-existentes (`src/App.tsx` 1777 e 1787, `src/components/screens/ProfileScreen.tsx` 242), que não devem aumentar.
3. Cada um escreve um relatório: A em `02-implementacao-A.md`, B em `02-implementacao-B.md` (arquivos, decisões, estados cobertos, validações, pendências).
4. Orquestrador valida no navegador (servidor já rodando em http://localhost:3001/admin#vitrines) e decide se chama o reviewer.

## 7. Critérios de validação
- `npm run lint`: só os 3 erros pré-existentes.
- `npx vite build`: sem erro.
- Manual (Orquestrador, no navegador):
  1. Sidebar "Vitrines" abre a listagem.
  2. Nova vitrine com um modelo → abre o editor.
  3. Inserir um carrossel → "Criar novo › Trilha" → Etapas → "Criar conteúdo › Treinamento" → Conteúdos → "Criar conteúdo › Avaliação" → "Criar questão" → salvar cada nível. Cada item aparece no nível de cima, e no fim a trilha aparece no carrossel da tela central.
  4. "Adicionar existente › Treinamento" com 2 selecionados → aparecem no carrossel.
  5. Reordenar, duplicar e excluir blocos; desfazer.
  6. Trocar tema e cartão padrão → a tela central atualiza.
  7. Salvar → a listagem mostra os dados.
  8. Testar em 375px.
