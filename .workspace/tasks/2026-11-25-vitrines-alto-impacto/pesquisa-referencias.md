# Pesquisa de referências — vitrines institucionais de alto impacto

**Data:** 2026-11-25 · **Método:** navegação real no navegador do app + leitura dos estilos **computados**
(`getComputedStyle`) de todos os elementos visíveis, das variáveis CSS, das fontes carregadas
(`document.fonts`) e do código dos SVGs da marca. As cores abaixo são as encontradas no CSS e nos
arquivos SVG, não aproximações de captura de tela.

> Textos institucionais foram **resumidos com palavras nossas** (fatos, números e nomes de programas
> são do site). Fonte principal: ambiental.sc — páginas Institucional, Home, Serviços, ISO 14001,
> Governança e Ética, Projetos Socioambientais e Workshop Futuro Ambiental.

---

## 1. Ambiental (referência principal)

### 1.1 Paleta (valores exatos)

| Uso | Cor | Onde aparece |
|---|---|---|
| Fundo principal | `#FFFFFF` | seções de conteúdo |
| Fundo de seções alternadas | `#F7F7F7` | Governança e ética, ISO 14001 (`.bg-gray`) |
| Cabeçalho (barra do menu) | `#95C11F` | header fixo (sticky), 79 px |
| Verde da marca | `#95C11F` | logotipo, header, botão "Entre em contato" |
| Verde-limão (botões, bordas, destaques) | `#A8C950` | botões principais, bordas, faixas |
| Verde médio | `#63B869` | bordas e detalhes |
| Verde escuro (texto sobre o limão) | `#183D22` | rótulo dos botões |
| Verdes escuros de apoio | `#426318`, `#466711` | textos de destaque |
| Azul institucional | `#164194` | rodapé, selo ISO (`#164192`) |
| Azul escuro | `#003087` | botões de acessibilidade (Libras, recursos assistivos) |
| Azul de apoio | `#4969A8` | títulos h3 em caixa alta (Visão/Valores/Missão), sol do rodapé |
| Azul claro de apoio | `#7C91BB` | textos auxiliares |
| Amarelo do sol (logo) | `#FFC500` | símbolo do logotipo |
| Amarelo do menu ativo | `#F6CB39` | item ativo da navegação |
| Amarelos do selo | `#FAC000`, `#FDC300` | selo ISO 14001 |
| Texto principal | `#312D31` | h1, h2, parágrafos |
| Texto secundário / cinzas | `#9D9D9B`, `#808080`, `#BDBDBD` | legendas, divisórias |
| Sol decorativo do topo | `#F1F7F1` | `sol-header.svg` (verde quase branco) |
| Sobreposição escura | `#061846` a 68% | sobre fotos |
| Gradiente do selo ISO | `#164192 → #0098D6 → #37A73F` | `iso-14001.svg` |

**Cores da vitrine (painel Vitrine → Cores), derivadas da marca com contraste AA:**
fundo `#F7F9F4` · cartões `#FFFFFF` · bordas `#DCE5D2` · fonte `#312D31` · fonte secundária `#5A655C` ·
títulos `#164194` · destaque `#4A7E15` (verde da marca escurecido: texto branco em `#95C11F` teria
contraste 2,2:1; em `#4A7E15` passa de 5:1).

### 1.2 Logotipos (baixados de ambiental.sc, sem scripts)

| Arquivo no projeto | Versão | Cores | Uso |
|---|---|---|---|
| `public/images/ambiental/logo-ambiental-horizontal-negativo.svg` | horizontal, negativa (original `ambiental.svg`, 108×40) | branco + sol `#FFC500` | sobre verde ou azul |
| `public/images/ambiental/logo-ambiental-vertical-slogan.svg` | empilhada com o slogan "Cuidando da nossa cidade" (original `logo.svg`, 169×80) | verde `#95C11F`, branco, sol `#FFC500` | rodapé azul |
| `public/images/ambiental/logo-ambiental-horizontal-positivo.svg` | **derivada**: horizontal com o nome em verde `#95C11F` | verde + sol | fundos claros |
| `public/images/ambiental/logo-ambiental-vertical-slogan-positivo.svg` | **derivada**: empilhada com o slogan em azul `#164194` | verde, azul, sol | fundos claros |

O site também usa um ícone quadrado (favicon) da "versão horizontal negativa prioritária" em PNG
(32/180/192/270 px). Não há versão vertical sem slogan nem símbolo isolado publicados.

### 1.3 Tipografia

- **Poppins** (Google Fonts), pesos 300, 400, 500 e 700. O corpo do site é **300** (leve).
- h1 — Poppins 400, 40px / 48px, `#312D31`
- h2 — Poppins 500, 32px, `#312D31`, com o trecho final em **verde e negrito** ("…cuidar da **nossa cidade**.", "Governança e **ética**")
- h3 — Poppins 500, 16,4px, **caixa alta**, `#4969A8` (Visão, Valores, Missão)
- parágrafo — Poppins 300, 14px / 22,4px, `#312D31`; títulos de seção grandes em 300 e cinza
- botões — Poppins 300, 16px, raio 5px, padding 8×15px
- pontual: Lato 700 (2 usos), Arial (controles do carrossel)

### 1.4 Estilo visual

- **Fotografia documental, real e humana:** colaboradores sorrindo com uniformes laranja, verde-limão
  e azul; caminhões de coleta, praias, canteiros, painéis de operação. Luz natural, cores vivas.
- **Tratamento das imagens:** cantos com raio grande em lados alternados (formato de "folha"),
  bloco verde-claro deslocado atrás da imagem; miniaturas com raio de 5px; vídeo com botão central.
- **Ícones:** de linha, azul-marinho, 60px, ilustrativos (reciclagem, criança, livro, copo, papéis).
- **Sol (assinatura gráfica):** círculo com raios em cápsula — no topo, gigante e quase branco
  (`#F1F7F1`) atrás do título; no rodapé, meio-sol `#4969A8` saindo da borda direita. É o mesmo sol do
  símbolo do logotipo (amarelo `#FFC500`).
- **"Arabesco linear":** linhas finas e onduladas (verde e azul) como divisória entre seções.
- **Cartões e seções:** sem sombra, muito branco, seções alternadas em `#F7F7F7`; acordeão com linhas
  finas para Missão/Visão/Valores.
- **Movimento:** discreto — carrossel de fotos com pontos verdes; nenhuma animação CSS ativa
  (`document.getAnimations()` vazio).
- **Cabeçalho:** verde `#95C11F`, fixo, logotipo negativo, menu branco com o item ativo em amarelo.
- **Rodapé:** azul `#164194`; logotipo empilhado com o slogan; selo ISO; colunas *Institucional*,
  *Acesso rápido* e *Siga a gente* (Facebook, Instagram, LinkedIn); botão verde "Entre em contato" com
  WhatsApp; meio-sol azul-claro na borda; linha de copyright.
- **Tom de voz:** próximo, comunitário e orgulhoso do cuidado com a cidade ("Cuidando da nossa
  cidade"); inclusivo (recursos de acessibilidade e Libras sempre visíveis).

### 1.5 Conteúdo institucional (resumo)

- **História:** sede administrativa em Joinville (SC); atua em limpeza urbana desde **1999** e em
  saneamento desde **2003**; presente em **mais de 100 cidades catarinenses**.
- **Missão:** cuidar das cidades para preservar o meio ambiente.
- **Visão:** ser reconhecida como a melhor empresa brasileira de limpeza urbana e saneamento.
- **Valores:** Confiabilidade (confiança nas relações e atividades) · Valorização das pessoas
  (respeito, reconhecimento e desenvolvimento) · Qualidade (fazer bem feito para satisfazer o cliente).
- **Números:** +100 municípios · área com +3,4 milhões de pessoas · +4.000 colaboradores ·
  +582 mil toneladas de resíduos por ano · água e esgoto para +980 mil pessoas · cerca de 3 mil
  contratos de resíduos de saúde em SC · +18 tipos de serviço.
- **Áreas de atuação e serviços:**
  - *Limpeza urbana* — coleta de resíduos sólidos (comuns e recicláveis), serviços gerais de limpeza
    (vias, canteiros, praias), tratamento e disposição final em aterros sanitários.
  - *Saneamento* — sistemas de abastecimento de água e de esgotamento sanitário.
  - *Gestão de resíduos de serviços de saúde (RSS)* — grupos A, B e E, com autoclavagem.
- **Certificação:** ISO 14001 (sistema de gestão ambiental), concedida pela TNV Certification para as
  operações de tratamento e disposição final de resíduos sólidos urbanos.
- **Programas e projetos:** ReciclaBC (Balneário Camboriú) · ReciclaItajaí · Arborização Escolar ·
  Cidade Limpa, Criança Feliz (educação ambiental lúdica) · Visitas guiadas aos aterros · Parceria
  Verde (canteiros e cercas vivas em Joinville) · Workshop Futuro Ambiental (online, gratuito,
  quinzenal, 3 h; para professores, síndicos, acadêmicos e público geral) · apoio à Escola do Teatro
  Bolshoi e à Feira do Livro de Joinville · ações contra copos plásticos e desperdício de papel.
- **Dados de contexto usados no workshop:** 70% das pessoas não separam o lixo corretamente
  (Abrelpe 2023) · 80 milhões de toneladas de resíduos por ano no Brasil (Abrelpe 2022) · 66% dos
  brasileiros sabem pouco ou nada sobre coleta seletiva (Ibope 2018).
- **Governança e ética:** Código de Ética · Programa de Integridade · Canal de Comunicação e Denúncias ·
  relatórios semestrais de Transparência Salarial · Política do Meio Ambiente ·
  Relatório de Sustentabilidade 2025 (2ª edição, agenda ESG).

### 1.6 Como isso vira a vitrine

| Elemento da marca | Na vitrine |
|---|---|
| Sol com raios | seção HTML/CSS com sol animado (rotação lenta, respeita `prefers-reduced-motion`) |
| Arabesco linear | divisória HTML/CSS em SVG com ondas verde e azul |
| Imagem em "folha" + bloco deslocado | composição HTML/CSS da trajetória |
| Selo ISO | selo desenhado em CSS (sem copiar o arquivo do site) |
| Rodapé azul com meio-sol | seção HTML/CSS de rodapé institucional, com o logotipo empilhado |
| Fotos reais | capa e banner (imagens do projeto, geradas para a Ambiental) |

---

## 2. Demais referências (o que observar e como cada vitrine se inspira)

### Nubank — nubank.com.br
- **Cores:** roxo `#8D0DE3` (primária, botões e títulos), roxo profundo `#5D0599`, quase preto
  `#1E002F`, lavanda `#ECDFFF` / `#CBA5FD`, bege `#F3EFE6`, branco.
- **Tipografia:** nuSansDisplay 600 para títulos (63px, entrelinha 0,94, espaçamento −1,4px) e
  nuSansText. Equivalente livre usado: **Plus Jakarta Sans** (geométrica, pesos fortes).
- **Padrões:** ilustrações 3D, abas em pílula (controle segmentado) no herói, cartão branco de raio
  grande sobre a imagem, botões em pílula de 56px, seções bege e lavanda, muito espaço.

### Inter — inter.co
- **Cores:** laranja `#FF7A00` / `#EA7100` / `#FF8700`, grafite `#161616`, cinzas `#E6E4E4` / `#F5F6FA`.
- **Tipografia:** Citrina (títulos 70px, peso 500) + Inter (texto 24px). Equivalente: **Outfit** + Inter.
- **Padrões:** foto de céu em tela cheia com título branco centralizado, ícones flutuantes em vidro,
  "super app" (grade de serviços), botões em pílula grandes (56–80px).

### Bradesco — banco.bradesco
- **Cores:** vermelho `#CC092F`, magenta `#BA1C6A`, azul `#333B8F`, grafites `#3C3C3C` / `#222222`,
  cinza `#EBEBEB`.
- **Tipografia:** fonte própria "Bradesco" (400–700). Equivalente: **Montserrat**.
- **Padrões:** faixa superior vermelha, herói em gradiente vermelho→magenta com foto à direita, menu
  lateral em cartão branco com ícones, cartões de produto com raio 5px.

### Unimed — unimed.coop.br
- **Cores:** verde `#00995D`, verde-limão `#B1D34B` (botões com texto `#00401A`), petróleo `#004E4C`,
  cinzas `#5B5C65` / `#F4F4F4`.
- **Tipografia:** Unimed Sans + **Unimed Slab Bold** (serifa egípcia) nos títulos. Equivalente:
  **Merriweather** (títulos) com Lato.
- **Padrões:** campanha de saúde em faixa larga com foto e título em serifa, guia médico com busca,
  conteúdos "Viver Bem", selos e prêmios.

### Benner — benner.com.br
- **Cores:** azul elétrico `#2538FF`, vermelho `#E51E47`, grafite `#333333` / `#232E2F`, off-white
  `#F5F5F5` / `#F8F5F1`, apoios `#FBA747` e `#15BE7B`.
- **Tipografia:** "mundial" (400–700). Equivalente: **DM Sans**.
- **Padrões:** herói com gradiente líquido azul→vermelho e pessoa com notebook, linhas de produto
  (Gestão Cognitiva, Jurídica, RH, Saúde, Turismo, Logística), "há 30 anos", resultados em números,
  conteúdo para líderes, chamada "fale com um especialista".

**Regra para as cinco:** a inspiração é de linguagem visual e organização. Os conteúdos são de
aprendizagem corporativa (trilhas, treinamentos, documentos); só citamos fatos vistos nos sites
(ex.: linhas de produto da Benner) e não usamos logotipos dessas empresas (o nome aparece em texto).
