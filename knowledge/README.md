# Base de conhecimento da Lívia (RAG)

A Lívia responde quem chega pelo anúncio buscando a resposta no FAQ comercial,
na base institucional e nos manuais antes de chamar o Gemini — e continua
respondendo (sem inventar) quando o Gemini está fora do ar ou sem cota.

```
pergunta ─▶ /api/livia-chat ─┬─ FAQ comercial (casamento por palavras) ─┐
                             ├─ busca híbrida (vetor + BM25) no índice ──┼─▶ Gemini ─▶ resposta
                             │                                            │
                             └─ Gemini lento/fora do ar ─▶ motor sem API (FAQ + base) ─▶ resposta
```

Cadeia no navegador (`src/lib/rag/ragEngine.ts`): rota do servidor → Gemini
direto → motor sem API no próprio navegador.

## Arquivos que você edita

| Arquivo | O que é |
| --- | --- |
| `knowledge/faq-comercial.json` | **Respostas oficiais** para prospects. Cada item: `perguntas` (jeitos de perguntar), `resposta`, `acao` (botão), `fonte`. Itens com `padrao` (regex) cobrem conversa curta: obrigado, ok, tchau. Só escreva fatos que estão na base ou nos manuais. |
| `src/lib/rag/lectorKnowledge.ts` | Base institucional/comercial. |
| `knowledge/manuais/*.md` | Manuais de clientes convertidos dos .docx. |
| `knowledge/faq-variacoes.json` | ~2.900 formas de perguntar cada item, geradas pelo Gemini (`npm run rag:variacoes`). Revisável. Usadas pelo modo sem API como perguntas de exemplo independentes. |
| `api/_rag/persona.js` | Personalidade da Lívia e regras (não inventar, não prometer atendimento humano...). |
| `api/_rag/retrieve.js` → `SYNONYM_GROUPS` | Dicionário de conceitos: jeitos do cliente falar a mesma coisa. |
| `src/lib/rag/onboardingScript.ts` | Roteiro de boas-vindas e textos das soluções. |

## Depois de editar

```bash
npm run rag:index      # regenera os índices (use -- --offline se o Gemini estiver sem cota)
npm run rag:teste      # 115 perguntas comerciais, modo sem API (rápido, grátis)
npm run rag:teste -- offline --validacao   # 30 perguntas NÃO usadas para ajustar
npm run rag:teste -- offline --arquivo perguntas-sem-api.json   # 96 perguntas variadas (gírias, erros, frases longas)
npm run rag:teste -- offline --arquivo perguntas-usuarios.json  # 30 mensagens de usuário (emoji, contexto, reclamação)
npm run rag:teste -- offline --arquivo perguntas-usuarios-2.json  # +30 mensagens (franquias, parceiros, lembretes, escala)
npm run rag:teste -- offline --arquivo perguntas-usuarios-3.json  # +30 (uma palavra, erros de digitação, inglês, desconfiança)
npm run rag:teste -- offline --arquivo perguntas-cegas-4.json   # 15 perguntas SÓ para medir (cegas 1–3 já foram usadas)
npm run rag:teste -- offline --arquivo perguntas-funil.json       # 30 mensagens de topo/meio de funil (dores, ROI, benefícios)
npm run rag:teste -- offline --arquivo perguntas-cegas-funil.json # 15 de funil SÓ para medir
npm run rag:teste -- busca                 # a busca traz a fonte certa?
npm run rag:teste -- completo              # respostas reais do Gemini (lento, gasta cota)
```

Relatórios em `scripts/rag/teste-comercial/resultados/` (não versionados).

## Como melhorar quando a Lívia errar

1. Anote a pergunta real em `scripts/rag/teste-comercial/perguntas.json`
   (com `deve_conter` e, se ela inventou algo, `nao_deve_conter`).
2. Rode `npm run rag:teste` e veja por que errou:
   - **não sabe** → falta item no FAQ, variação de pergunta ou sinônimo;
   - **respondeu outra coisa** → termo ambíguo nos sinônimos ou variação parecida demais em outro item;
   - **inventou (com Gemini)** → regra em `persona.js` e caso com `nao_deve_conter`.
3. Corrija, rode o teste **e a validação** — se só a suíte principal melhora, é decoreba.
4. Quando o modo sem API não tem certeza, ele sugere até 3 assuntos (botões com o
   `titulo` do item). "+N com o assunto certo nas sugestões" no relatório conta esses casos.
5. Depois de usar a leva cega para diagnosticar erros, escreva uma nova leva cega.
6. Erros de digitação: termos fora da base são corrigidos para o único termo a 1 letra
   de distância (`fixTypos` em `api/_rag/offline.js`).
7. Item novo no FAQ? Rode `npm run rag:variacoes` (gera só o que falta) e depois
   `npm run rag:index -- --offline`. O modo sem API decide primeiro pelo item
   inteiro e, se não tiver certeza, pela variação de pergunta mais parecida.
8. Levas cegas 1–12 já foram usadas. Para medir de novo, escreva uma leva nova
   antes de mexer em qualquer coisa, e compare com a versão publicada
   (`git show HEAD:api/_rag/...`) nas MESMAS perguntas inéditas.

## Onde o modo sem API chegou (set/2026)

Em levas inéditas: 80–90% de respostas diretas, 1–2 erradas a cada 30–40
(quase sempre perguntas fora do escopo, como "quanto é 2+2?") e 1–2 sem saída
(mensagens longas sem palavra do produto). As últimas rodadas de ajuste não
mudaram esse número em perguntas inéditas — é o teto da busca por palavras.
Um modelo local de significado (e5-small) cortou erros pela metade, mas foi
descartado pelo custo em produção (~180 MB e demora no início a frio).

## Atualizar os manuais

```bash
npm run rag:convert -- "/caminho/para/Manuais"   # só manuais para clientes
npm run rag:index
```

## Quando migrar para um banco vetorial

O índice fica em memória na função (≈1,4 MB). Passe para **Supabase pgvector**
quando precisar atualizar conteúdo sem deploy, filtrar por cliente ou o índice
passar de ~20 MB.
