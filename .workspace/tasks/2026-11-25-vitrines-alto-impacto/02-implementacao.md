# Relatório de implementação — vitrines-alto-impacto

**Data:** 2026-11-25 · **Executor:** Orquestrador (Claude), direto

## O que foi adicionado (nada do editor foi removido nem mudou de comportamento)

### Editor: seção "HTML e CSS"
| Arquivo | O quê |
|---|---|
| `editor/htmlSeguro.ts` (novo) | higienização por lista de permissões (HTML + SVG) e do CSS; `:host` vira a raiz interna |
| `editor/BlocoHtml.tsx` (novo) | `HtmlBloco` (Shadow DOM; dois cliques editam um texto no lugar; links não navegam no editor) e `EditorHtml` (folha HTML \| CSS, prévia ao vivo em Computador/Tablet/Celular, largura Conteúdo/Tela inteira, 6 modelos) |
| `vitrineStore.ts` | tipo `BlocoHtml`, `'html'` em `TIPOS_BLOCO`/`BLOCO_META`, exemplo inicial, `tituloBloco`, `normalizarBloco` |
| `VitrineCanvas.tsx`, `VitrineAluno.tsx` | renderização para aluno e miniaturas (tela inteira quando `largura: 'tela'`) |
| `VitrineImersiva.tsx` | seção editável; ao inserir abre o editor de código; `Ajustes → Editar HTML e CSS` |
| `editor/Ajustes.tsx`, `editor/EscolherBloco.tsx` | opções da seção e o item "HTML e CSS" no "+" |
| `editor/ap.css`, `editor/blocos.css` | estilos da folha de código (kit Apple) e do hospedeiro (`contain: paint`) |

Ajuste pequeno no recorte de imagem (tarefa anterior): a cápsula de ações some enquanto se recorta.

### Vitrines (seeds, `src/pages/admin/vitrine/seeds/`)
- **Ambiental** (`vit-ambiental-sc`, evolução da seed existente, 11 → 18 seções; nada removido):
  ondas, trajetória, sol-manifesto, áreas de atuação, workshop Futuro Ambiental, selo ISO + governança e
  rodapé institucional em HTML/CSS (`seeds/ambientalHtml.ts`); +1 número, +3 programas reais, capa e texto
  "Sobre" só com fatos do site; capas próprias de trilhas e documentos (`public/images/ambiental/capas/`).
- **Inspiradas** (`seeds/inspiradas.ts`): Nubank, Inter, Bradesco, Unimed e Benner — capa, seção-assinatura e
  rodapé em HTML/CSS + números, recursos, carrosséis da biblioteca e chamada.
- **Explorar:** categoria "Vitrines institucionais" (`vit-cat-institucionais`) com as 6; a
  **Vitrine Lector Premium** virou seed (`seeds/premium.ts`, mesmos ids e data) no primeiro nível.
- **Logotipos:** `public/images/ambiental/` (2 originais do site + 2 versões para fundo claro derivadas).
- `src/index.css`: Poppins 300 (peso leve usado pela Ambiental) no import do Google Fonts.

## Testes executados
- `npx tsc --noEmit` → 0 erros · `npx vite build` → ok · `node tests/loja-recompensas.test.js` → 15/15.
- Navegador (vite :3001):
  - seção HTML: inserir pelo "+", modelos, prévia em 390 px (rodapé vira 1 coluna), Concluído, dois cliques
    num texto → Enter salva, ⌘Z desfaz, Delete durante a edição não exclui a seção;
  - segurança: `<script>`, `onerror`, `javascript:` (inclusive com espaços/maiúsculas), `<animate>` em href,
    `<use>` externo, iframe, form, object, `data:text/html`, `@import`, `expression()` → removidos;
    nada executou (`window.__xss` continuou 0);
  - persistência: vitrine de teste com seção HTML → Salvar → recarregar → editor e aluno mostram a seção →
    removida e salva de novo (vitrine voltou aos 3 blocos originais);
  - aluno: Explorar › Vitrines institucionais lista as 6; cada uma abre com o caminho no topo;
  - responsivo: Ambiental em 1440, 1280, 768 e 390 px sem rolagem lateral nem texto cortado (só os sóis
    decorativos passam da borda, de propósito); Nubank e Benner em 390 px;
  - console sem erros.

## Observações
- Seeds novas usam `atualizadoEm` de 25/11: o `carregar()` atual substitui as cópias antigas das seeds no
  localStorage e preserva o que o usuário salvar depois.
- Os dados continuam no localStorage de cada navegador + seeds no código (arquitetura atual; não há backend).
