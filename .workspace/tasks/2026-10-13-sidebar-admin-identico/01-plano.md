# Plano/Especificação — Sidebar do admin idêntico ao Lector Live (hml)

Referência: https://hml.lector.live/lector_suporte/home/dashboard (medido via getComputedStyle, viewport 1159px).
Escopo: SOMENTE o sidebar do admin (`src/pages/admin/AdminSidebar.tsx` + regras `.adm-side` / `.adm-sb-*` em `src/pages/admin/admin.css`).
Não mexer em topbar, banner, conteúdo, AdminShell (só props existentes: `activeId`, `open`). Manter gaveta mobile (`open`) e o recolher no desktop.

Ícones: fonte `lector-icons` JÁ existe no projeto (`public/lector-icons.css`, mesma versão ?94197160, carregada em admin.html). Usar `<i className="icon-xxx">`. Não usar SVG/lucide.

## Estrutura (DOM de referência, simplificado)
```
#sidenav (220px, padding-top 5px, border-right 1px solid #ddd, bg #fff, font Inter 13px, color #101828)
  [menuitem] (block, overflow hidden)
    a.sideitem (flex, align-items center, height 32px, font 600 13px/15px, border-right 5px solid transparent)
      i.icon-XXX       (font-size 24px; ::before 24x24 com margin 0 4.8px -> largura total ~33.6px; color #101828)
      div.label         (flex 1, margin-left 10px, align-items center)
      i.icon-spyglass   (26x26, radius 50%, font 20px, margin-right 4px, color #003a75) — SÓ visível no item ativo
      i.icon-tip        (15x15, font 8px, margin-right 15px, color #888; no ativo #003a75) — seta ▾ para abrir submenu
    [submenu quando aberto] (bg rgba(60,60,60,.25))
  ...
  footer (absoluto no fim do sidebar): texto "Lector Live © 2026 - v2.0" (Inter 300 10px, color #101828, padding 20px 40px)
  botão recolher (#sidenavPin): absoluto à direita do rodapé, 50x35, bg #ff8738, radius 10px 0 0 10px, padding 0 5px,
     ícone .icon-left-collapse (30px, branco). Encostado na borda direita do sidebar (left = 220-50).
```

## Item ativo (menu de 1º nível)
- `a.sideitem` bg `rgba(0,0,0,.25)`, `border-right: 5px solid #ff8738`.
- ícone + label + tip em `#003a75`; spyglass visível (só no ativo).
- Inativo: bg transparente, border-right 5px transparente, texto/ícone `#101828`, tip `#888`, sem spyglass.
- Transições: color .5s ease-in-out; sidebar width .4s ease-in-out.

## Itens de 1º nível (ordem e ícones EXATOS da referência)
| Label | classe do ícone |
|---|---|
| Minha área | icon-dashboard |
| Comunicados | icon-bullhorn |
| Vitrines | icon-screen |
| Trilhas | icon-trails |
| Treinamentos | icon-courses |
| Gravações | icon-recordings |
| Webconferência | icon-webconference |
| Documentos | icon-documents |
| Avaliações | icon-evaluations |
| Questões | icon-questions |
| Produtos | icon-products |
| Cadastros | icon-profile |
| Configurações | icon-configurations |
| Relatórios | icon-reports |
Todos com `icon-tip` (▾) à direita. Itens sem função no protótipo: visuais (aria-disabled, sem navegação), mas com o mesmo visual.

## Submenus funcionais (mapeamento para as seções existentes do admin)
- **Cadastros** → submenu plano: "Usuários e Aprovações" → `#usuarios`.
- **Configurações** → submenu plano: "Gamificação" → `#config-pontuacoes` (ativo também para config-emblemas/config-resetar); "Loja de recompensas" → `#loja`.
- **Relatórios** → submenu em árvore: grupo "Gamificação e Recompensas" (expansível) com filhos: "Ranking sintético" `#rel-ranking`, "Ranking analítico" `#rel-alvos`, "Resets de Pontuações" `#rel-resets`, "Recompensas" `#rel-resgates`.
- O item de 1º nível que contém a seção ativa fica no estado ativo (bg + barra laranja) e com o submenu aberto por padrão. A seta `icon-tip` alterna abrir/fechar (girar 180° quando aberto; transição .5s cubic-bezier(0,1.12,0,1)).

### Submenu plano (Configurações/Cadastros na referência)
- Container: bg `rgba(60,60,60,.25)`, padding-top 1px, margin-bottom 10px. `ul` sem bullets, sem padding.
- Linha: altura ~21.3px, `display:flex`, font 12px 400, color `#737373`, `white-space: nowrap; text-overflow: ellipsis`.
- Texto: padding `0 5px 0 25px`.
- Ativo: linha inteira (100% largura) bg `rgba(0,0,0,.25)`, color `#003a75`, font-weight 600.

### Submenu em árvore (Relatórios na referência — treeview)
- Container `ul.list-group`: bg `rgba(60,60,60,.25)`, padding-bottom 10px.
- `li` nó: flex, padding `6px 5px`, altura ~21.3px (contando padding? use height auto com line-height normal 12px → ~27px total? A referência mede 21.3px de altura com padding 6px 5px — trate como line-height compacto; aproxime visualmente ao print).
- Nó de grupo: ícone expand `icon-minus` (aberto) / `icon-plus` (fechado): largura 10px, font 13px, color #888, margin-right 4px; texto 12px #737373 (margin-left -6px no text-area).
- Filhos: indent de 10px+10px (margem), texto 12px #737373 começa em x≈43px.
- Filho selecionado: bg `rgba(0,0,0,.25)`, texto `#003a75` weight 600.
- (Ícone de editar à direita da referência NÃO é necessário.)

## Recolhido (desktop)
- Mesmo padrão da referência: sidebar estreita mostrando só os ícones 24px (labels/spyglass/tip/submenus ocultos = `.retract-hidden`), item ativo mantém bg + barra laranja. Botão laranja mostra `icon-left-expand` para expandir. Largura sugerida: ícone 33.6px + barra 5px + respiro → ~48px.

## Validação
- `npm run lint` (tsc) sem erros.
- Conferir visualmente em http://localhost:3001/admin.html (viewport ≥1024px) lado a lado com a referência.
- Navegar pelos hashes (#usuarios, #config-pontuacoes, #loja, #rel-ranking, #rel-alvos, #rel-resets, #rel-resgates) e ver item ativo correto.
- Gaveta mobile (<1024px) continua abrindo pelo hambúrguer.
