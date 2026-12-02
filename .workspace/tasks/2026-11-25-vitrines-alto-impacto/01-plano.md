# Plano — vitrines institucionais de alto impacto + seção "HTML e CSS"

**Regra de ouro (do usuário):** não mudar nem remover nada do editor atual; só **adicionar**.
Tudo novo segue a linguagem Apple já validada (kit `editor/ApUi.tsx` + `ap.css`).

## 1. Evolução do editor: seção "HTML e CSS"

**Por quê:** os blocos atuais não fazem sol animado, ondas, selos, linhas do tempo nem rodapés
institucionais. Uma seção de código cobre tudo isso sem criar dez blocos novos.

| Decisão | Como |
|---|---|
| Onde adicionar | Novo item **"HTML e CSS"** no "+" (último da grade), como qualquer seção |
| Dado salvo | `BlocoHtml { tipo: 'html', html, css, largura: 'tela' \| 'conteudo' }` no mesmo JSON da vitrine (localStorage `lector_vitrines_v1` + seeds) |
| Isolamento | renderiza dentro de **Shadow DOM**: o CSS da seção não vaza para a página e o CSS do sistema não entra; `:host` do código vira a raiz interna; o hospedeiro tem `contain: paint` (nada sai da caixa, nem `position: fixed`) |
| Segurança | sanitização por lista de permissões (DOMParser): sem `script`, `iframe`, `object`, `form`, `link`, `meta`, eventos `on*`, `javascript:`; SVG permitido (formas, gradientes, filtros, animação SMIL sem trocar `href`); CSS sem `@import`, `expression()`, `behavior`, `url(javascript:)`. Sanitiza ao salvar **e** ao exibir |
| Tema | o código usa as variáveis da vitrine (`--vv-accent`, `--vv-bg`, `--vv-title`, `--vv-ink`, `--vv-ink-2`, `--vv-card`, `--vv-border`) e a fonte da vitrine |
| Responsivo | a raiz é um *container* (`container-type: inline-size`): `@container (max-width: …)` funciona dentro da seção; prévia em Computador / Tablet / Celular |
| Edição "tipo CKEditor" | **dois cliques num texto** da seção editam aquele texto ali mesmo (como em todo o editor); o código completo abre em **Ajustes → Editar HTML e CSS** (folha grande com HTML \| CSS, prévia ao vivo e larguras de tela) |
| Ao inserir | entra com um exemplo bonito e abre o editor de código (como o carrossel abre os conteúdos) |
| Aluno | mesmo componente, sem edição |

## 2. Vitrines

Todas como **seeds** em `src/pages/admin/vitrine/seeds/` (um arquivo por vitrine), registradas em
`seeds()` do `vitrineStore.ts` e colocadas no **Explorar** dentro de uma categoria
"Vitrines institucionais" (vitrine vazia = categoria). A vitrine Lector Premium (hoje só no
localStorage deste navegador) também vira seed, no primeiro nível do Explorar.

### 2.1 Ambiental (evolui a seed existente `vit-ambiental-sc`, sem perder o que ela tem)
Capa (foto, "desde 1999") · ondas · números (5) · trajetória (HTML: 1999 → 2003 → ISO 14001 → 2025) ·
Missão/Visão/Valores · sol animado com frase-manifesto (HTML) · áreas de atuação (6) · banner aéreo ·
sustentabilidade em prática (programas reais) · treinamentos obrigatórios · selo ISO + governança
(HTML) · trilhas · Workshop Futuro Ambiental (HTML: dados + públicos) · documentos e políticas ·
sobre a Ambiental · busca · chamada · rodapé institucional (HTML com meio-sol e logotipo).

### 2.2 Inspiradas (≈ 10 seções cada; conteúdo de aprendizagem, sem logotipos de terceiros)
- **Nubank:** herói roxo com abas em pílula e cartão flutuante · números · pilares · carrosséis · faixa bege · chamada · rodapé.
- **Inter:** herói laranja "super app" com ícones em vidro · grade de serviços de aprendizagem · carrosséis · chamada · rodapé.
- **Bradesco:** herói vermelho→magenta com menu em cartão · cartões de produto · carrosséis · chamada · rodapé.
- **Unimed:** campanha de saúde com título em serifa · guia de trilhas · "Viver bem" · carrosséis · rodapé.
- **Benner:** gradiente líquido azul→vermelho · linhas de produto reais · "há 30 anos" · números · conteúdo para líderes · chamada · rodapé.

## 3. Persistência
- Seeds com `atualizadoEm` novo: o `carregar()` atual já troca seeds mais antigas no localStorage e
  acrescenta as que faltam; o que o usuário salvar depois (data mais nova) é preservado.
- `normalizarBloco` passa a conhecer `html` (senão o bloco seria descartado ao recarregar).

## 4. Testes
`tsc` (sem erros novos) · `vite build` · navegador: editor e aluno em 1440, 1280, 768 e 375 px ·
salvar → recarregar → abrir como aluno pelo Explorar · console sem erros · tentativa de XSS no
bloco HTML (script, `onerror`, `javascript:`) não executa.

## 5. Entrega
Commits claros na branch atual `develop` e push para `origin/develop`
(`lector-caio/criacao-de-conteudos-a-partir-da-vitrine`), sem arquivos sensíveis.
