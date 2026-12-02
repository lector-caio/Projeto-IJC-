# Plano — vitrine-ijc (Jornada IJC · Método IJC de Suporte Familiar para TEA)

> Status: **aguardando aprovação do usuário**. Nada foi codado ainda.
> Fonte do conteúdo: `Lector - Semana 0 a 25 - alterados (1).rar` (Downloads).
> Fonte da identidade visual: https://ijc.org.br (home e /ijc-e-da-gente), lida no navegador em 26/11/2026.

---

## 1. Objetivo

Criar no protótipo Lector (`Fluxo Vitrine`) uma vitrine nova, com a identidade do Instituto Jô Clemente (IJC):

- **1 vitrine** com **1 trilha**: "Jornada IJC — Método IJC de Suporte Familiar para TEA".
- A trilha tem **26 etapas**, uma por semana (**Semana 0 a Semana 25**).
- **Cada etapa tem 1 treinamento**, que reúne tudo daquela semana: os **formulários** (interativos, montados a partir dos .docx), as **questões da semana** (quiz), as **microaulas**, os **guias** e os **manuais**.
- Visual colorido, acolhedor e marcante, fiel ao IJC: navbar rosa, logo, cores, tipografia e elementos gráficos do site.

---

## 2. Diagnóstico — o que tem no RAR

### 2.1 Números

| Item | Quantidade | Origem |
|---|---|---|
| Semanas / etapas | 26 (0 a 25) | pastas `Semana N` |
| Formulários ativos | **108** (88 formulários + 20 questionários "Questões da semana") | .docx fora de `Morto/` |
| Tipos diferentes de formulário | 32 | — |
| Microaulas | 60 (títulos reais tirados das questões de cada semana) | "Questões da semana N" |
| Guias | 18 | "0. Jornada TI – Semana N" |
| Manuais | 15 | "0. Jornada TI – Semana N" |
| Marcos de avaliação | 3: T0 (S2), T1 (S16), T2 (S23) | "Instrumentos do Cuidador" |

**Ignorados:** arquivos `~$…` (travas temporárias do Word, 0 conteúdo) e as pastas `Morto/` (versões descartadas).
**Semana 23:** usar `0. CORREÇÃO Jornada TI - Semana 23` (é a versão nova: acrescenta a regra do aviso de risco para a multiplicadora).

### 2.2 Como os documentos são escritos

- **`0. Jornada TI – Semana N`** = o roteiro da semana: o que cada perfil vê (família/participante, equipe de pesquisa = multiplicadora + supervisor, avaliador) e a lista de materiais.
- **Os formulários** são especificações para a TI, todas no mesmo formato: `Seção: X` + tabela `Campo | Resposta | Obrigatório | Observação`. A coluna Observação traz a lógica (resposta única/múltipla, "esse campo aparece quando…", mensagem fixa, gravar data e hora…). **Por isso dá para gerar formulários de verdade, preenchíveis, com as condições funcionando.**
- **"Questões da semana"** = tabela `Questão | Aula | Enunciado | Alternativas | Correta | Explicação` → vira um quiz com correção e explicação.
- O conteúdo é sensível (TEA, sobrecarga do cuidador, situações de risco). Os próprios formulários trazem avisos como *"Em emergência, ligue agora: 188 · CVV · 24 horas, ou 192 · SAMU"*. A vitrine vai respeitar esse tom.

### 2.3 Perfis (quem preenche e quem vê)

| Perfil | Na vitrine | O que faz |
|---|---|---|
| **Família / Cuidador** (participante) | "Família" | Termos, anamnese, registro da rotina, questões, mapa do cuidado, meu perfil, documentos, avaliação de satisfação. Recebe as devolutivas. |
| **Multiplicadora** | "Multiplicadora" | Ficha do encontro síncrono, devolutivas, metas, planos (comunicação, segurança, continuidade), encaminhamentos, carga horária. |
| **Supervisor técnico** | "Supervisor" | Vê o mesmo que a multiplicadora e mais: os instrumentos T0/T1/T2 e a verificação da satisfação. |
| **Avaliador** | "Avaliador" | Só age nas semanas 2, 16 e 23 (Instrumentos do Cuidador). |

Regras de visibilidade que serão mostradas nos cartões, conforme os documentos:
- "Devolutiva do Multiplicador para o Cuidador", "Plano … – Cuidador", "Análise do Vídeo – Cuidador", "Plano de Continuidade", "Carga horária e certificado" → **aparecem para a família depois que a multiplicadora preenche**.
- Instrumentos do Cuidador → **só o supervisor vê o resultado**. Na S23 a multiplicadora recebe apenas um aviso de risco, sem escores.
- Avaliação de Satisfação → **a multiplicadora não vê**.

### 2.4 Módulos (montados a partir das fichas de encontro, que citam "Revisão do Módulo N")

| Bloco | Semanas | Tema | Cor |
|---|---|---|---|
| Acolhimento | 0 | Boas-vindas, termos e recepção da família | Rosa IJC |
| Módulo 1 | 1–4 | Conhecer o TEA e a família | Laranja |
| Módulo 2 | 5–9 | Comunicação | Roxo |
| Módulo 3 | 10–15 | Comportamento, segurança e autonomia | Ameixa |
| Pausa · Marco T1 | 16 | Avaliação intermediária | Roxo profundo |
| Módulo 4 | 17–21 | Cuidar de quem cuida e rede de apoio | Âmbar |
| Módulo 5 | 22–24 | Direitos, rede e futuro possível | Índigo |
| Encerramento | 25 | Encaminhamentos, satisfação e certificado | Gradiente rosa → laranja |

Os marcos T0 (S2) e T2 (S23) ficam dentro dos módulos 1 e 5, com o selo "Avaliação".

---

## 3. Identidade visual do IJC (extraída do site)

### 3.1 Cores medidas no site e na logo

| Nome no projeto | Hex | Onde aparece no IJC | Uso na vitrine |
|---|---|---|---|
| **Rosa IJC** | `#E64783` | Navbar, títulos, bordas | Navbar, títulos de destaque, ondas, Acolhimento |
| Rosa IJC escuro (acessível) | `#D1336F` | — (derivado) | Texto branco pequeno sobre rosa (contraste AA 4,7:1) |
| **Laranja IJC** | `#FF8035` | Botões ("Quero doar", "Como ser atendido") | Botão principal, Módulo 1 |
| Âmbar da logo | `#F39324` | Ponto laranja da logo | Módulo 4, detalhes |
| **Ameixa IJC** | `#9D1D64` | Ponto vinho da logo, textos | Módulo 3, textos de apoio |
| **Roxo profundo** | `#32005F` | Faixas escuras | Títulos grandes, marcos T0/T1/T2, faixa "cuidar de quem cuida" |
| Roxo do gradiente | `#704493` | Gradiente institucional | Módulo 2 |
| Índigo do gradiente | `#35387E` | Gradiente institucional | Módulo 5 |
| Cinza fundo | `#F0F0F0` | Fundo das seções | Fundos neutros |
| Texto | `#3C3C3C` | Corpo de texto | Corpo de texto |
| Cinza da logo | `#849090` | "INSTITUTO Jô Clemente" | Legendas |
| Rosa névoa (derivado) | `#FFF3F8` | — | Fundo geral da vitrine |
| Lilás onda (derivado) | `#F2B8E0` | Ondas da campanha "é da gente" | Ondas e divisores |

**Gradiente institucional** do site: `linear-gradient(90deg, #35387E, #704493)`. Na vitrine ele aparece nas faixas escuras, ao lado de um gradiente quente próprio da vitrine: `#E64783 → #FF8035`.

### 3.2 Tipografia

| Papel | IJC usa | Vitrine usa | Por quê |
|---|---|---|---|
| Títulos | **Jubilat** (serifada slab, Adobe Fonts, licença paga) | **Bitter** 600–800 (Google Fonts) | É a slab gratuita mais próxima da Jubilat em peso e calor. Licenciar a Jubilat não cabe no protótipo. |
| Texto e interface | **Poppins** | **Poppins** 400–700 | Igual ao site (já carregada no projeto). |
| Acento manuscrito | Script "gente" da campanha | **Caveat** 700 | Para palavras-chave como "é da gente" e "cuidar de quem cuida" (já carregada). |

Escala: H1 56/60 (mobile 36/40) · H2 40/46 (mobile 28/34) · H3 24/30 · corpo 17/28 · legenda 14/20. Números grandes (26 · 60 · 108) em Bitter 800.

### 3.3 Elementos gráficos do IJC que serão usados

- **Os três pontos da logo** (rosa, laranja, ameixa) como motivo recorrente: marcadores, bolinhas do mapa da jornada, confete.
- **Ondas** (traço ondulado rosa e lilás da campanha "é da gente") como divisores entre seções.
- **Mãos e corações** (mascote "O IJC precisa de você!"). Vou desenhar versões em SVG próprias, sem copiar as ilustrações do site.
- Cantos bem arredondados (cartões 24px, botões em pílula), sombras suaves com tom rosado.
- Ícones de traço arredondado (lucide, que o projeto já usa).
- **Não usar** quebra-cabeça (símbolo rejeitado por boa parte da comunidade autista e ausente da marca IJC) nem fotos de pessoas reais.

### 3.4 Tom de voz

Acolhedor, direto, sem jargão. Expressões da casa: *"é da gente"*, *"cuidar de quem cuida, sem deixar ninguém para trás"*, *"a família como parceira"*. Os textos da vitrine saem do próprio material (aulas, termos e avisos), sem prometer resultado clínico.

---

## 4. Direção visual — "Jornada colorida e acolhedora"

**Conceito:** a jornada como um **caminho colorido de 26 paradas**, em que cada módulo tem uma cor da marca. O fundo é claro e rosado, há muito respiro, e cores vivas em blocos grandes. O resultado deve ser alegre e impactante, mas calmo de usar.

1. **Cor por módulo.** Cada semana herda a cor do seu módulo (capa, número, chips, barra de progresso). Ao rolar, a vitrine vai mudando de cor.
2. **Alternância claro / vivo / escuro.** Hero claro, faixa viva, seção clara, faixa roxa profunda, seção clara e rodapé roxo. Isso cria ritmo e impacto sem cansar a vista.
3. **O mapa da jornada é a peça principal.** É um caminho em SVG que serpenteia pela tela com as 26 paradas coloridas, bandeiras nos marcos T0/T1/T2 e um troféu (certificado) na S25.
4. **Movimento suave.** Entradas com fade e subida de 16px, ondas que se movem devagar, cartões que sobem 4px no hover. Nada pisca nem gira rápido. Tudo respeita `prefers-reduced-motion`.
5. **Botão "Modo calmo"** na vitrine e nas telas da jornada. Ele desliga as animações e baixa a saturação das cores. O público inclui famílias e pessoas autistas, que podem ter sensibilidade sensorial, e o IJC tem selo de acessibilidade digital.
6. **Acessibilidade AA.** Contraste mínimo de 4,5:1 nos textos, foco visível (anel de 3px), alvos de toque com 44px ou mais, `alt` nas imagens, formulários com rótulos de verdade e navegação por teclado.

**Botão principal:** laranja `#FF8035` com texto roxo profundo `#32005F` em negrito (contraste 6,5:1). O site do IJC usa texto branco no laranja, que dá só 2,6:1 e reprova no AA. *(Decisão a confirmar na seção 12.)*

**Navbar:** rosa `#E64783` exato, texto branco, destaque laranja e **logo IJC em versão branca**, já que a logo colorida some no rosa. A logo colorida aparece no hero e no rodapé.

---

## 5. Arquitetura

### 5.1 Onde entra

No projeto existente `Fluxo Vitrine`, seguindo o mesmo padrão das vitrines INOVATECH, Render e Ressoa:
- A vitrine é uma **seed** do editor (`vit-ijc-jornada`). Ela aparece na lista de vitrines do admin, abre no editor e pode ser editada pelo painel.
- A trilha, as semanas e os formulários são **telas novas em React**, no tema IJC. As telas genéricas `assistir-trilha` e `TrilhaView` mostram um mock fixo ("Trilha Completa Automação") no visual Lector, por isso não servem aqui.

### 5.2 Fluxo de telas

```
Vitrine IJC           /?vitrine=vit-ijc-jornada        (seed no editor de vitrines)
   │  cartão da trilha · botão "Começar a jornada" · paradas do mapa
   ▼
Jornada (trilha)      /ijc/jornada                     26 etapas agrupadas por módulo
   │  "Abrir treinamento" da etapa
   ▼
Semana (treinamento)  /ijc/semana/4                    conteúdos + formulários + questões
   │  abrir um formulário ou as questões
   ▼
Formulário / Quiz     /ijc/semana/4?form=ficha-registro-rotina   painel lateral (tela cheia no celular)
```

O cartão da trilha na vitrine vai **direto** para `/ijc/jornada`, sem passar pela tela de inscrição. *(Decisão a confirmar na seção 12.)*

### 5.3 Dados

- `scripts/ijc/gerar-jornada.py`: lê a pasta extraída do RAR e gera `src/data/ijc/jornada.json`. Em Python puro, sem dependências; é rodado uma vez e o JSON vai para o repositório.
- `src/data/ijc/jornada.ts`: tipos, módulos, cores, títulos de guias e manuais, e o mapa "formulário → quem preenche / quem vê", tirado dos documentos "Jornada TI".
- O que a pessoa preencher fica salvo **só no navegador** (localStorage), como protótipo. Não vai para o Supabase.

---

## 6. Tela 1 — A vitrine (seções, de cima para baixo)

Cada seção visual é um bloco "HTML e CSS" do editor (Shadow DOM, como na INOVATECH). Os blocos nativos ficam para o carrossel e a busca.

| # | Seção | Tipo | Conteúdo e visual |
|---|---|---|---|
| 0 | **Navbar** | config `navbar` | Rosa `#E64783`, logo IJC branca, texto branco, destaque laranja |
| 1 | **Hero** | HTML, largura total | Fundo rosa névoa com bolhas grandes das três cores da logo, desfocadas. Sobretítulo "Método IJC de Suporte Familiar para TEA". H1 em Bitter: **"Uma jornada de 26 semanas para cuidar de quem cuida"**, com "é da gente" em Caveat rosa e um sublinhado em onda. Subtítulo curto. Botões **Começar a jornada** (laranja) e **Ver as 26 semanas** (contorno roxo). Fila de números: 26 semanas · 60 microaulas · 18 guias · 15 manuais · 108 formulários. À direita, uma composição ilustrada: o caminho de pontos coloridos subindo, três cartões de semana flutuando, mãos segurando um coração. Onda rosa e lilás na base. |
| 2 | **Faixa de temas** | HTML | Faixa no gradiente rosa → laranja com letreiro lento: Acolhimento · Comunicação · Comportamento · Autonomia · Cuidar de quem cuida · Rede de apoio · Direitos. Para no modo calmo. |
| 3 | **Como funciona cada semana** | HTML | "Toda semana, três jeitos de caminhar juntos." Três cartões grandes e coloridos: 1) **Encontro com a multiplicadora** (1 h por semana); 2) **Microaulas** (3 por semana, cerca de 10 min cada); 3) **Guias, manuais e prática na rotina**. Os três componentes vêm da Aula 01. |
| 4 | **Sua trilha** | carrossel nativo, estilo avançado | O cartão da trilha "Jornada IJC" com a capa SVG colorida, carga horária e descrição. É a parte "vitrine Lector" de verdade e leva para `/ijc/jornada`. |
| 5 | **O mapa da jornada** (seção principal) | HTML | Caminho SVG serpenteando pela largura toda, com 26 paradas numeradas nas cores dos módulos. Bandeiras roxas nos marcos T0, T1 e T2, troféu na S25 e nomes dos módulos ao longo do caminho. Passar o mouse ou tocar numa parada mostra um balão com o tema, por exemplo "Semana 5 · Comunicação funcional e funções da comunicação", e o link "Abrir". No celular vira uma linha do tempo vertical. |
| 6 | **Módulos** | HTML | Grade bento com 7 cartões (Acolhimento, M1–M5, Encerramento), cada um na sua cor, com intervalo de semanas, 3 ou 4 temas e quantas microaulas tem. Cartões de tamanhos diferentes para dar ritmo. |
| 7 | **Cada pessoa vê o que precisa** | HTML | Quatro cartões de perfil (Família, Multiplicadora, Supervisor, Avaliador), com ícone, o que faz e exemplos de formulários. Explica a lógica de visibilidade em linguagem simples. |
| 8 | **Biblioteca da jornada** | HTML | Abas Microaulas (60) / Guias (18) / Manuais (15) / Formulários (32 tipos), com listas pesquisáveis e a semana de cada item. |
| 9 | **Cuidar de quem cuida** | HTML | Faixa no gradiente roxo institucional `#35387E → #704493`. Frase grande em Bitter: *"Cuidar de quem cuida, sem deixar ninguém para trás."* Cartão "Precisa de ajuda agora?" com **188 · CVV (24 h)** e **192 · SAMU**, os mesmos avisos dos formulários. |
| 10 | **Busca** | bloco nativo `pesquisa` | "Procure um tema, uma semana ou um formulário". |
| 11 | **Rodapé** | HTML | Logo IJC colorida, "Centro de Ensino, Pesquisa e Inovação (CEPI-IJC)", nome da pesquisa ("Avaliação do Método IJC de Suporte Familiar para TEA sobre a sobrecarga de cuidadores") e a linha "na plataforma Lector". Onda no topo. |

Cores da vitrine no editor: fundo `#FFF3F8`, cartão `#FFFFFF`, borda `#F6D3E1`, texto `#3C3C3C`, texto secundário `#6B5B66`, títulos `#32005F`, destaque `#E64783`. Fonte: Poppins.

---

## 7. Tela 2 — Jornada (a trilha) · `/ijc/jornada`

- **Topo:** a mesma navbar rosa. Logo abaixo, uma faixa com a trilha de navegação "Vitrine IJC › Jornada", o título, um anel de progresso geral (%) e o botão **Continuar de onde parei**.
- **Seletor de perfil** fixo: Família · Multiplicadora · Supervisor · Avaliador. Ele muda quais formulários aparecem e fica salvo no navegador. É o jeito de demonstrar as quatro visões que os documentos descrevem.
- **Filtro por módulo:** chips nas cores dos módulos.
- **Lista das 26 etapas**, agrupadas por módulo, cada grupo com um cabeçalho colorido. Cada etapa é um cartão com:
  - número grande numa bolha da cor do módulo e título ("Semana 4");
  - tema ("Desenvolvimento, rotina, observação e metas");
  - chips com o que tem: "3 microaulas · 1 guia · 1 manual · 4 formulários · questões";
  - status: não iniciada, em andamento ou concluída;
  - botão **Abrir treinamento**.
  - Os marcos T0, T1 e T2 têm visual próprio: roxo profundo, selo "Avaliação" e a nota "só o avaliador age nesta semana".
- **Lateral** (no desktop): "Sua semana atual", "Próximo encontro", certificado (o progresso conta como na "Carga horária e certificado": 1 h por encontro, 10 min por microaula, 1 h por semana de prática) e o cartão de ajuda 188/192.

## 8. Tela 3 — Semana (o treinamento) · `/ijc/semana/:n`

- **Hero da semana** na cor do módulo: "Semana 4 · Módulo 1", título, tema, setas para a semana anterior e a próxima, e a capa SVG da semana.
- **Abas:**
  1. **Conteúdo da semana:** microaulas (cartões com miniatura SVG, título real e "≈10 min"), guias e manuais (cartões de livro coloridos). Os arquivos de vídeo e PDF **não estão no RAR**, então esses cartões ficam em estado "material em produção". Se vocês enviarem os arquivos, eles entram aqui.
  2. **Formulários**, agrupados em "Para a família", "Para a equipe (multiplicadora e supervisor)" e "Para o avaliador". Cada cartão mostra nome, quem preenche, quem vê (por exemplo, "aparece para a família depois que a multiplicadora preencher"), número de campos, tempo estimado e status. O grupo do perfil escolhido vem primeiro e destacado.
  3. **Questões da semana:** o quiz da semana (quando existe).
- Rodapé da tela: "Concluir semana" e "Próxima semana →".

## 9. Tela 4 — Formulário e quiz

**Formulário** (painel lateral de 720px no desktop, tela cheia no celular):
- Cabeçalho na cor do módulo, com nome, semana, "Quem preenche" e barra de progresso por seção.
- Seções numeradas, como no documento ("1. A situação", "2. Comportamento e rotina"…).
- Tipos de campo gerados pelo conversor:

| No .docx | Vira |
|---|---|
| `Campo aberto` | caixa de texto (linha única para nome, data e telefone; caixa grande para "Descreva…", "Conte…", "O que…") |
| `dd/mm/aa` | seletor de data |
| `hh:mm` | seletor de hora |
| `(   ) A / (   ) B` | opções de resposta única (botões grandes em pílula) |
| `☐ A / ☐ B` | caixas de várias respostas |
| `☐` sozinho | confirmação ("Li e entendi esta parte", com data e hora registradas) |
| Observação "Mensagem fixa…" | aviso não editável: caixa lilás com ícone |
| `Botão` "Adicionar nova …" | repete o grupo de campos |
| Observação "Esse campo aparece quando a resposta "X" é marcada no campo "Y"" | **condição funcionando**: o campo surge com animação suave |
| Obrigatório = Sim | asterisco e validação ao enviar |

- Os avisos de risco (por exemplo, "Aconteceu alguma situação de risco…" respondido "Sim") aparecem num cartão vermelho-rosado com **188 · CVV** e **192 · SAMU** em destaque.
- Botões **Salvar rascunho** (no navegador) e **Enviar** (simulado). Depois de enviar, aparece uma tela de confirmação com confete nas três cores da logo (sem confete no modo calmo).
- Link **Baixar documento original (.docx)**.

**Quiz "Questões da semana":** uma pergunta por vez, com o nome da microaula, alternativas em cartões e retorno na hora (certo ou errado) com a **explicação** do documento. No fim, mostra a nota, as respostas e o botão "Refazer".

**TCLE e TALE (Semana 0):** os 13 blocos em formato de leitura, com um "Li e entendi" por bloco e o aceite no final. Se a pessoa escolher "Não aceito participar", aparece a mensagem de encerramento, como diz a Jornada S0.

---

## 10. Mapa das 26 semanas

F = Família · E = Equipe (multiplicadora + supervisor) · A = Avaliador · (→F) = a família vê depois que a multiplicadora preenche

| Sem. | Bloco | Tema | Microaulas | Guias / Manuais | Formulários |
|---|---|---|---|---|---|
| 0 | Acolhimento | Boas-vindas, termos e recepção da família¹ | — | — | F: TCLE, TALE, Termo de Uso de Imagem e Voz · E: Ficha de Recepção e Plano Territorial de Segurança |
| 1 | M1 | Acolhimento e Ficha de Acompanhamento da Jornada da Família | 01–03 | G01 · M01 | F: Anamnese a, b (Cuidador), c · Questões S1 · E: Ficha de Acompanhamento da Jornada da Família, Anamnese b (Multiplicador), Encontro Síncrono S1 |
| 2 | M1 · **T0** | Avaliação inicial (linha de base)¹ | — | — | A: Instrumentos do Cuidador (resultado só para o supervisor) |
| 3 | M1 | Conferência da anamnese, TEA, neurodiversidade e heterogeneidade dos perfis | 04–06 | G01 · M02 | F: Questões S3 · E: Encontro S3 |
| 4 | M1 | Desenvolvimento, rotina, observação e metas | 07–09 | G02 · M03 | F: Registro da Rotina, Questões · E: Metas, Encontro, Devolutiva, Devolutiva p/ Cuidador (→F) |
| 5 | M2 | Comunicação funcional e funções da comunicação | 10–12 | G03 · M04 | F: Rotina, Questões · E: Encontro, Devolutivas (→F) |
| 6 | M2 | Estratégias de interação e responsividade | 13–15 | G03 · M04 | F: Rotina, Questões, **envio do vídeo familiar (opcional)** · E: Encontro, Devolutivas (→F) |
| 7 | M2 | Discussão da gravação, CAA e oportunidades de comunicação | 16–18 | G04 · M05 | F: Rotina, Questões · E: Análise do Vídeo Familiar (Mult. + Cuidador →F), Encontro, Devolutivas (→F) |
| 8 | M2 | Comunicação em momentos difíceis, transições e apoios visuais | 19–21 | G04 · M06 | F: Rotina, Questões · E: Encontro, Devolutivas (→F) |
| 9 | M2 | Revisão do Módulo 2 e plano de comunicação funcional | — | G03, G04 · M06 | E: Plano de Comunicação Funcional (Mult. + Cuidador →F), Encontro |
| 10 | M3 | Introdução à avaliação funcional e registro ABC | 22–24 | G05, G13² · M07 | F: Rotina, Questões · E: Encontro, Devolutivas (→F) |
| 11 | M3 | Prevenção, ajuste do ambiente e reforçamento positivo | 25–27 | G07, G10 · M07 | F: Rotina, Questões · E: Encontro, Devolutivas (→F) |
| 12 | M3 | Ensino de respostas alternativas e reforçamento diferencial | 28–30 | G08, G11, G12 · M08 | F: Rotina, Questões · E: Encontro, Devolutivas (→F) |
| 13 | M3 | Segurança, plano familiar e limites da atuação da família | 31–33 | G06, G09 · M09 | F: Questões · E: Plano Familiar de Segurança (Mult. + Cuidador →F), Encontro |
| 14 | M3 | Rotinas, autonomia e retirada gradual de ajuda | 34–36 | M10 | F: Rotina, Questões · E: Encontro, Devolutivas (→F) |
| 15 | M3 | Sono, alimentação, higiene e parceria técnica | 37–39 | G02, G07 · M11 | F: Rotina, Questões · E: Encontro, Devolutivas (→F) |
| 16 | **T1** | Avaliação intermediária¹ | — | — | A: Instrumentos do Cuidador (resultado só para o supervisor) |
| 17 | M4 | Revisão do Módulo 3, cuidar de quem cuida, sinais de sobrecarga e pausas | 40–42 | M12 | F: Mapa do Cuidado, Questões · E: Metas, Plano Familiar de Segurança (Mult. + Cuidador →F), Encontro |
| 18 | M4 | Coparentalidade, família extensa e irmãos | 43–45 | M13 | F: Mapa do Cuidado, Questões · E: Encontro |
| 19 | M4 | Rede ampliada, ficha de cuidado e plano de crise compartilhado | 46–48 | G14 · M13 | F: Meu Perfil, Mapa do Cuidado, Questões · E: Encontro |
| 20 | M4 | Escola parceira, adaptações razoáveis e pauta de reunião | 49–51 | G15, G16 · M14 | F: Mapa do Cuidado, Questões · E: Encontro |
| 21 | M4 | Participação social, plano de bem-estar e revisão do Módulo 4 | 52–54 | G14, G15 · M14 | F: Mapa do Cuidado, Questões · E: Encontro |
| 22 | M5 | Direitos, organização documental e advocacy familiar | 55–57 | G16, G17 · M15 | F: Documentos da Família, Questões · E: Encontro |
| 23 | M5 · **T2** | Serviços e rede intersetorial; comparação entre o início e o agora¹ | 58–60 | G13², G18 · M15 | F: Questões · A: Instrumentos do Cuidador (supervisor vê; a multiplicadora recebe só um aviso de risco) |
| 24 | M5 | Rede intersetorial, revisão integrada do percurso e plano de continuidade | — | G14–G18 · M15 | E: Metas, Encontro, Plano de Continuidade (→F), Devolutiva Final |
| 25 | Encerramento | Encaminhamentos, satisfação e certificado¹ | — | G01–G18 · M15 | F: Avaliação de Satisfação da Família · E: Registro de Encaminhamentos, Encontro S25³, Registro de Ausência e Reposição, Carga horária e certificado (→F), Verificação da Satisfação (só supervisor) |

¹ Título proposto por mim. A semana não traz o tema escrito nos documentos.
² O "Guia 13" tem dois nomes: "Avaliação funcional antes do manejo" (S10) e "Do registro ao plano" (S23). Ver a seção 12.
³ A Jornada S25 pede a "Ficha de Registro do Encontro Síncrono – Semana 25", mas esse arquivo só existe em `Morto/`. Ver a seção 12.

**Guias:** 01 Entendendo o TEA · 02 Comorbidades no TEA · 03 Comunicação verbal no TEA · 04 Comunicação Aumentativa e Alternativa · 05 Análise Funcional do Comportamento · 06 Diferenciando birra, crise e comportamento disruptivo · 07 Antecedentes (sono, fome, dor, demandas, transições e ambiente) · 08 O que vem depois do comportamento e a aprendizagem · 09 Como dizer "não" sem escalar conflito · 10 Reforçamento positivo na rotina familiar · 11 Menos pressão, mais colaboração · 12 Comunicação antes da exigência · 13 (ver nota 2) · 14 Como construir redes de apoio · 15 Como pedir o Atendimento Educacional Especializado na escola · 16 Direitos e legislação para famílias de pessoas autistas · 17 Como acessar o Benefício de Prestação Continuada · 18 Como acessar o diagnóstico de autismo pelo SUS.

**Manuais:** 01 Cozinha em família · 02 Descobrindo o jeito de aprender · 03 Plano de apoio da família · 04 Escutar de todos os jeitos · 05 Criando pontes de interação · 06 Comunicação para participar da vida · 07 Entendendo o comportamento como mensagem · 08 Preparando o ambiente antes da tempestade · 09 Plano de calma e recomeço · 10 Pequenos passos de autonomia na rotina · 11 Ensinar sem fazer pela pessoa · 12 Cuidar de quem cuida · 13 Dividir para sustentar o cuidado · 14 Participar da casa, da escola e da comunidade · 15 Rede de apoio, direitos e futuro possível.

---

## 11. Arquivos envolvidos

| Arquivo | Ação | Responsável |
|---|---|---|
| `scripts/ijc/gerar-jornada.py` | criar: conversor .docx → JSON (formulários, quizzes, semanas) + relatório do que não reconheceu | Claude |
| `src/data/ijc/jornada.json` | criar (gerado) | script |
| `src/data/ijc/jornada.ts` | criar: tipos, módulos, cores, perfis, guias, manuais, visibilidade | Claude |
| `src/pages/admin/vitrine/seeds/ijcJornada.ts` | criar: a vitrine (blocos, cores, navbar) | Claude |
| `src/pages/admin/vitrine/seeds/ijcJornadaHtml.ts` | criar: HTML e CSS das seções 1, 2, 3, 5, 6, 7, 8, 9 e 11 | Claude |
| `src/pages/admin/vitrine/vitrineStore.ts` | alterar: registrar em `seeds()` e nos modelos (2 inserções pequenas, como a INOVATECH) | Claude |
| `src/pages/admin/conteudoData.ts` | alterar: incluir a trilha "Jornada IJC" na biblioteca (1 item), para o carrossel nativo | Claude |
| `src/pages/ijc/JornadaPage.tsx` | criar: tela 2 | Claude |
| `src/pages/ijc/SemanaPage.tsx` | criar: tela 3 | Claude |
| `src/pages/ijc/FormularioIJC.tsx` | criar: motor de formulário (tipos, condições, repetição, validação, rascunho) | Claude |
| `src/pages/ijc/QuestionarioIJC.tsx` | criar: quiz | Claude |
| `src/pages/ijc/ijc.css` | criar: tokens (cores, fontes, raios, sombras), modo calmo | Claude |
| `src/router.tsx` | alterar: rotas `/ijc/jornada` e `/ijc/semana/$n` | Claude |
| `src/App.tsx` | alterar: em `goToInscricao`, a trilha IJC abre `/ijc/jornada` (cerca de 3 linhas) | Claude |
| `src/index.css` | alterar: carregar a fonte Bitter (1 linha) | Claude |
| `public/images/ijc/` | criar: logo colorida, logo branca, capa da trilha, 26 capas de semana (SVG geradas), ilustrações SVG | Claude |
| `public/ijc/documentos/semana-NN/*.docx` | criar: cópia dos 108 .docx originais, para o botão "Baixar original" (cerca de 5 MB) | script |

**Não será tocado:** as outras vitrines, o editor (só a lista de seeds), as telas `assistir-trilha`, `assistir-treinamento` e `inscricao`, o admin e o Supabase.

---

## 12. Decisões que preciso de vocês (com a minha recomendação)

| # | Pergunta | O que vou fazer se não disserem nada |
|---|---|---|
| 1 | **Baixar a logo oficial** `ijc.org.br/SiteAssets/Logo2024.png` (PNG 4329×4072) e gerar a versão branca para a navbar? | Preciso do seu **sim** para baixar. Sem ele, desenho uma marca provisória "ijc" com os três pontos. |
| 2 | Botão laranja com **texto roxo** (acessível) ou **branco** (igual ao site)? | Texto roxo `#32005F`. |
| 3 | O cartão da trilha abre a jornada **direto** ou passa pela **tela de inscrição** da Lector? | Direto. |
| 4 | Microaulas, guias e manuais não estão no RAR. Existem vídeos ou PDFs para incluir? | Cartões "material em produção". |
| 5 | Nome do Guia 13: "Avaliação funcional antes do manejo" ou "Do registro ao plano"? | Mostro o nome que aparece em cada semana. |
| 6 | Encontro Síncrono S25: o arquivo só existe em `Morto/`. Uso ele assim mesmo? | Uso o modelo da S24, com "Semana 25". |
| 7 | Os títulos que propus para as semanas 0, 2, 16, 23 e 25 estão bons? | Uso os da tabela. |

---

## 13. Ordem de execução (depois da aprovação)

1. **Dados:** escrever o conversor, gerar `jornada.json`, revisar o relatório do que ele não reconheceu e corrigir as regras até todos os 108 formulários ficarem limpos.
2. **Tokens e assets:** `ijc.css`, a fonte Bitter, a logo (se aprovada), as ilustrações SVG e as 26 capas de semana.
3. **Motor de formulário e quiz:** `FormularioIJC` e `QuestionarioIJC`, testados com os formulários mais complexos (Ficha de Registro da Rotina, TCLE, Instrumentos do Cuidador).
4. **Telas Semana e Jornada**, com o seletor de perfil e as regras de visibilidade.
5. **Vitrine:** a seed com as 11 seções, a navbar, o registro no editor e a ligação com a jornada.
6. **Polimento visual:** animações, modo calmo, responsivo (375px, 768px, 1440px), contraste e foco.
7. **Validação** (seção 14) e relatório final em `02-implementacao.md`.

## 14. Critérios de validação

- `npm run lint` (tsc) sem erros e `npm run build` passando.
- No navegador (`admin-dev`, porta 3001):
  - A vitrine aparece na lista do admin, abre no editor e no modo aluno (`/?vitrine=vit-ijc-jornada`), com a navbar rosa e a logo.
  - Todas as 26 paradas do mapa levam à semana certa, e o cartão da trilha abre a jornada.
  - Semana 4: a Ficha de Registro da Rotina mostra e esconde os campos conforme as respostas ("Outro", "Cansado/Frustrado/Preocupado", "situação de risco = Sim").
  - Semana 1: o quiz corrige e mostra as explicações.
  - Semana 0: "Não aceito participar" no TCLE encerra o fluxo.
  - O seletor de perfil muda os formulários listados.
- Console sem erros. Layout sem rolagem horizontal em 375px. `prefers-reduced-motion` e o modo calmo desligam as animações.
- Contraste AA nos textos (conferido com script na página).
- Print de cada tela para vocês.
