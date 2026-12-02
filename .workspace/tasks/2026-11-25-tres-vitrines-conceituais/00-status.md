# Status — tres-vitrines-conceituais

- **Pedido:** criar 3 vitrines de altíssimo padrão, totalmente diferentes entre si, no editor (HTML+CSS):
  Programação Front-end, Comunicação & Persuasão e uma terceira de grande valor (tema livre).
- **Classificação:** frontend (seeds novas + fontes). Executor: Orquestrador (Claude), direto.
- **Etapa atual:** concluída (sem commit)
- **Aguardando:** usuário (revisão visual e decisão de commit/push)

## Vitrines
| id | Conceito | 3D | Animações exclusivas |
|---|---|---|---|
| `vit-render` — RENDER/ | Papel milimetrado, azul Klein + coral: a vitrine é uma interface sendo construída | Interface "explodida" em 4 camadas (HTML/CSS/JS/Interface) | Rascunho→estrutura→estilo→comportamento sincronizado com o código; overlay de DevTools no hover; pixel percorrendo o rendering path; terminal de deploy guiado pela rolagem |
| `vit-ressoa` — RESSOA | Cartaz editorial carmim/creme/tinta: palavras como objetos físicos | Letras extrudadas, cartazes que giram, túnel de frases em Z | Ondas de som; caneta vermelha editando a frase ao vivo; post-its que caem e grudam; medidor VU de 5 níveis; letreiro NO AR |
| `vit-tourbillon` — TOURBILLON | Gestão do tempo como alta relojoaria: verde-noite, ouro, marfim | Movimento mecânico inclinado com engrenagens, balanço e reflexo | Complicações animadas (cronógrafo, fase da lua, reserva, GMT, calendário, repetição); calibre de 24h; manifesto que acende com a rolagem; lacre que carimba o certificado |

## Arquivos
- novos: `src/pages/admin/vitrine/seeds/{render,renderHtml,ressoa,ressoaHtml,tourbillon,tourbillonHtml}.ts`,
  `public/images/{render,ressoa,tourbillon}/capa-*.svg`
- acréscimos: `vitrineStore.ts` (imports, 3 modelos em "Nova vitrine", 3 seeds), `src/index.css` (1 @import de fontes:
  Bricolage Grotesque, JetBrains Mono, Instrument Serif, Anton, Caveat, Cormorant Garamond)

## Validação (2026-11-25)
- `tsc --noEmit` 0 erros; `vite build` ok.
- Navegador: as 3 vitrines na visão do aluno em 1440px e 390px, seção por seção; hover (DevTools, cartazes 3D)
  e abertura no editor imersivo (`admin.html#vitrines/vit-ressoa`).
- Correções feitas após a revisão visual: legenda plana no lugar dos rótulos 3D ilegíveis; célula vazia no bento;
  terminal com sequência única guiada pela rolagem; marcas da caneta presas às palavras; frases do túnel longe do
  título; ponteiros do relógio mais legíveis; selo do RESSOA menor no celular.
- Erros de console vistos são anteriores (cartão Nubank na listagem do admin).
- Não verificado: Safari/Firefox (sem `animation-timeline`, caem no fallback por tempo); tablet 768px só por inferência dos @container.
