# Modelagem — Visualização de Treinamento

Protótipos estáticos (HTML/CSS/JS puro, sem build) das telas de treinamento do
Suporte Lector.

## Telas

| Arquivo | Tela |
| --- | --- |
| `index.html` | Treinamento Skill Suporte Lector — tela de um conteúdo, com sidebar, leitor de PDF/vídeo/avaliação inline, fórum, chat com tutor, gráfico de desempenho e fluxo de certificado. É a tela de entrada (`/`). |
| `avaliacao.html` | Avaliação com 5 questões (única, múltipla, V/F, associativa e lacuna), cronômetro e tela de resultado. Abre como conteúdo inline dentro do treinamento, ou direto em `/avaliacao`. |
| `certificado.html` | Certificado de conclusão. |
| `uploads/scorm-boas-praticas/index.html` | Módulo SCORM de exemplo ("Rotina de atendimento na prática") — quatro telas, verificação rápida e tela de conclusão. Abre inline no treinamento e devolve progresso/nota para o card por `postMessage`. |

## Rodando localmente

Não há `package.json`, lint, build ou testes — é um site estático:

```bash
npx serve -p 3132 .
```

Depois abra <http://localhost:3132/>. Para validar mudanças, abra a
tela no navegador — não existe suíte automatizada.

## Deploy

Deploy contínuo na Vercel a partir da branch `main` deste repositório
(projeto `modelagem-visualizacao-treinamento-trilha`). `vercel.json` liga
`cleanUrls`, então as URLs em produção não têm `.html`
(ex.: `/avaliacao`, `/certificado`). O treinamento é a raiz, `/`.
