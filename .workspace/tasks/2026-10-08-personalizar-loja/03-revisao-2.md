# Revisão — personalizar-loja (rodada 2, Fase 1: camada de dados)

**Veredito:** APROVADO

Os dois problemas da rodada 1 foram resolvidos e não houve regressão. A Fase 2 pode começar.

**Escopo respeitado?** Sim. A rodada 2 toca só `src/types/loja-recompensas.d.ts` e `public/loja-recompensas.js`, conforme a seção "Rodada 2" de `02-implementacao.md`. As mudanças se limitam ao tipo `LojaStoreBlockInput` e ao novo helper `isLoadableStoreImage`, com seus dois usos em `normalizeLoadedStoreConfig`. O Orquestrador confirmou que `vite.config.ts` e `.claude/launch.json` são de um pedido anterior e ficam fora desta tarefa.

**Testes rodados pelo reviewer:**
- `node --check public/loja-recompensas.js` → ok.
- Autoteste no Node (comando do plano) → `17/17`, saída 0.
- Autoteste no Chromium headless (perfil temporário) → `17/17 passed=true`. A bateria de 34 vetores de XSS da rodada 1 deu 0 vetores com problema e 0 `alert`.
- `tsc --noEmit --strict` num arquivo de uso no scratchpad → saída 0. O arquivo cobre:
  - **Casos válidos:** banner, richtext, carrossel por referência, carrossel com rascunho e bloco com `id`. Também testa o acesso a `ratio`, `images` e `html` depois de checar `type`, um `LojaStoreConfigInput` montado a partir de `getStoreConfig()` e um com os quatro literais.
  - **Casos de erro, com `@ts-expect-error` (todos acusados):** proporção inválida, banner sem `images`, richtext sem `html`, richtext com `ratio` e `type` desconhecido.
- localStorage adulterado no Node (shim), refazendo o teste da rodada 1 e ampliando-o:
  - Na entrada:
    - capa: `javascript:alert` seguida de `1` entre crases;
    - banner 1 com 8 imagens:
      - `vbscript:msgbox`;
      - `data:text/html` (com e sem base64);
      - um caminho com espaço no início;
      - `/img/ok.png`;
      - um PNG em data URL;
      - uma URL https com parênteses;
      - uma string de 300 × 1024 + 1 caracteres;
    - banner 2 só com `javascript:x`;
    - carrossel existente e carrossel inexistente.
  - Resultado:
    - capa vazia;
    - banner 1 só com `/img/ok.png` e o PNG;
    - banner 2 descartado, porque ficou sem imagens;
    - carrossel inexistente descartado (I1);
    - nenhuma exceção.
  - Uma capa e um banner válidos (data URL PNG e https) são preservados na carga.
  - Salvar de volta exatamente a configuração carregada dá `success: true`. O editor não abre mais uma configuração que não consegue salvar.
- `npm run lint` → os mesmos 7 erros antigos (`App.tsx` 2, `ProfileScreen.tsx` 1, `RelatorioRankingAnalitico.tsx` 4), nenhum nos arquivos da fase.
- Regra do Tailwind → nenhum colchete com dois-pontos dentro nas linhas adicionadas dos 2 arquivos.

## Problemas
Nenhum.

## Itens da rodada anterior
1. **`LojaStoreBlockInput` perde `ratio`, `images` e `html`:** resolvido. Os três membros agora estão declarados explicitamente com `id?: string` (`src/types/loja-recompensas.d.ts:181-184`). Os casos válidos compilam e os inválidos são recusados com `--strict`.
2. **Carga tolerante não aplicava `validateImageString` à capa e aos banners:** resolvido.
   - `isLoadableStoreImage` (`public/loja-recompensas.js:2258-2260`) aplica `validateImageString(src, false)` e `isCssSafeUrl`.
   - É usado nos banners (`:2297`) e na capa (`:2313`).
   - O limite de tamanho continua valendo pelo `validateImageString`, porque `isCssSafeUrl` recusa espaços e assim o valor sem trim é igual ao valor com trim.
   - A carga continua sem lançar erro e sem gravar.

As observações sem ação obrigatória da rodada 1 continuam valendo como estão (limite de profundidade, envoltório do parser, autotestes 11 e 16 triviais no Node, `saveState` ignorando cota).
