# Implementação — vitrine-ijc

Implementado nesta sessão pelo Claude, conforme `01-plano.md` aprovado pelo usuário em 26/11/2026. O usuário confirmou: um único carrossel com a trilha, mantendo as seções visuais.

## Arquivos alterados
| Arquivo | O que mudou |
|---|---|
| `src/App.tsx` | Em `goToInscricao`, um cartão com uid `ijc-jornada…` abre `/ijc/jornada` (4 linhas). |
| `src/router.tsx` | Rotas `ijc/jornada` e `ijc/semana/$n`. |
| `src/index.css` | Carrega a fonte Bitter (1 linha). |
| `src/pages/admin/vitrine/vitrineStore.ts` | Registra a seed e o modelo "IJC". **Correção de um defeito que já existia:** `normalizarVitrine` descartava o campo `navbar` (cor e logo da barra superior), então nenhuma vitrine conseguia trocar a barra. Foi incluída a função `normalizarNavbar`, que aceita só cores hex e um caminho de logo. |

## Arquivos criados
| Arquivo | Conteúdo |
|---|---|
| `scripts/ijc/gerar-jornada.py` | Conversor dos .docx em JSON. Rodar com `python3 -I scripts/ijc/gerar-jornada.py <pasta-do-rar-extraído>`. |
| `scripts/ijc/relatorio-conversao.md` | O que o conversor não conseguiu resolver. |
| `src/data/ijc/indice.json` | Índice gerado (títulos e contagens). |
| `src/data/ijc/jornada.ts` | Paleta, módulos, 26 semanas, guias, manuais, perfis, regras de acesso, tipos e `carregarSemana()`. |
| `public/ijc/dados/semana-NN.json` | Formulários e quiz de cada semana, carregados sob demanda (1,1 MB no total). |
| `public/ijc/documentos/semana-NN/*.docx` | Cópia dos originais para o botão "Baixar original" (4,6 MB). |
| `public/images/ijc/` | Logo oficial baixada de ijc.org.br com autorização do usuário, mais as variações geradas a partir dela (branca, horizontal, só símbolo, completa) e `capa-jornada.svg`. |
| `src/pages/admin/vitrine/seeds/ijcJornada.ts` + `ijcJornadaHtml.ts` | A vitrine `vit-ijc-jornada`: navbar rosa, hero, faixa, como funciona, carrossel com 1 trilha, mapa, módulos, perfis, biblioteca, cuidar de quem cuida (188/192), busca e rodapé. |
| `src/pages/ijc/` | `IjcShell` (topo, rodapé, perfil, modo calmo), `JornadaPage`, `SemanaPage`, `FormularioIJC`, `QuestionarioIJC`, `Painel`, `semanaUtil`, `ijc.css`. |

## Números
- 26 semanas, 60 microaulas, 18 guias, 15 manuais.
- 89 formulários: os 88 do RAR mais a Ficha do Encontro Síncrono da S25, gerada a partir do modelo da S24 porque o original só existe em `Morto/`.
- 20 questionários com 9 questões cada.
- Lógica do conversor: 1 aviso não resolvido. Na Anamnese b, "apenas a Seção Encerramento" é um desvio de seção inteira e não foi aplicado, então os campos continuam visíveis. A lógica por código de item dos instrumentos ("A1a diferente de…") também não foi aplicada; esses itens aparecem sempre.

## Testes executados
- `npx tsc --noEmit`: sem erros.
- `npm run build`: passou. Ficaram só os avisos de tamanho de chunk, que já existiam.
- Navegador (Chrome headless contra o dev server `admin-dev`, porta 3001):
  - A vitrine abre em `/?vitrine=vit-ijc-jornada` com a navbar rosa e a logo branca, sem erros no console.
  - Semana 4, Ficha de Registro da Rotina: "Outro" mostra "Descreva o momento"; "Cansado" mostra o aviso (4); risco "Sim" mostra o aviso vermelho com "Ligar 188" e "Ligar 192"; "Enviar" vazio marca 7 obrigatórios.
  - Semana 1, quiz: corrige na hora e mostra a explicação.
  - Semana 0, TCLE: "Não aceito participar" troca o botão para "Registrar a decisão", mostra o encerramento e termina em "Decisão registrada".
  - Largura em 375px: vitrine, jornada e semanas 0, 4 e 25 sem rolagem horizontal.
- Prints em `prints/`.

## Desvios / pedidos ao Orquestrador
- **Modo calmo:** existe nas telas da jornada e da semana. Na vitrine não dá para ter o botão, porque o sanitizador das seções HTML proíbe `input` e `script`. Lá vale a preferência do sistema (`prefers-reduced-motion`).
- **Logo horizontal:** é uma recomposição da logo oficial (símbolo ao lado de "INSTITUTO Jô Clemente"), feita para caber na barra de 28px. Vale validar com o IJC.
- **Dados de preenchimento:** ficam só no navegador (localStorage), como protótipo.
- `conteudoData.ts` não foi alterado: o item da trilha é montado direto na seed.

## Pontos que precisam de revisão
- Títulos de semana propostos por mim: S0, S2, S16, S23 e S25.
- Microaulas, guias e manuais aparecem como "em produção", porque os arquivos não vieram no RAR.
- Nada foi commitado.
