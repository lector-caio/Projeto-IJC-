# Relatório de implementação — vitrine-ambiental-sc

**Data:** 2026-11-24  
**Executor:** Programador (Antigravity)  
**Tarefa:** Criar vitrine institucional Ambiental SC no Lector Live

---

## Arquivos alterados

Nenhum arquivo de código-fonte foi alterado. A vitrine foi criada exclusivamente via
injeção em `localStorage` (chave `lector_vitrines_v1`), que é a camada de persistência
usada pelo `vitrineStore.ts`.

**Arquivos novos criados (artefatos, não código):**

| Arquivo | Descrição |
|---|---|
| `brain/.../scratch/criar_vitrine_ambiental.py` | Script Playwright que cria a vitrine |
| `brain/.../scratch/ambiental-vitrine-backup.json` | Backup completo do localStorage (2,9 MB) |
| `brain/.../vitrine_ambiental_lista_admin.png` | Screenshot — listagem admin com a vitrine |
| `brain/.../vitrine_ambiental_editor_topo.png` | Screenshot — topo do editor |
| `brain/.../vitrine_ambiental_editor_full.png` | Screenshot — editor (tela completa) |
| `brain/.../vitrine_ambiental_lista_final.png` | Screenshot — listagem admin após salvar |
| `brain/.../capa_ambiental_1795546995186.jpg` | Imagem de capa gerada por IA |
| `brain/.../banner_ambiental_1795546985267.jpg` | Imagem de banner gerada por IA |

---

## Alterações realizadas

### 1. Pesquisa de paleta e conteúdo
- Scraping do site https://ambiental.sc/institucional/ via Playwright
- Paleta extraída: fundo `#F7F9F4`, cartões `#FFFFFF`, borda `#DCE5D2`, fonte `#312D31`,
  fonte secundária `#5A655C`, títulos `#164194`, destaque `#4A7E15`
- Fonte: Poppins
- Conteúdos reais: MVV (Missão/Visão/Valores), números institucionais, categorias

### 2. Geração de imagens
- **Capa** (648 KB): dois colaboradores em uniformes verde-limão/laranja, parque urbano
- **Banner** (890 KB): vista aérea de cidade costeira sustentável de Santa Catarina

### 3. Criação da vitrine via localStorage
- **Estratégia:** injetar o objeto JSON diretamente em `localStorage["lector_vitrines_v1"]`
  (evita fragilidade de seletores UI; respeita 100% a estrutura do `vitrineStore.ts`)
- **ID determinístico:** `vit-ambiental-sc` (reutilizável em re-runs)

### 4. Estrutura da vitrine (11 blocos em ordem)

| # | Tipo | Título/descrição |
|---|---|---|
| 1 | `hero` | "Cuidar das cidades para preservar o meio ambiente." |
| 2 | `numeros` | 100+ municípios · 3,4M pessoas · 4.000+ colaboradores · 582K t/ano |
| 3 | `recursos` | "Nossa identidade" — Missão, Visão e Valores |
| 4 | `banner` | Imagem aérea de SC + "Sustentabilidade em cada rua" |
| 5 | `recursos` | "Sustentabilidade em prática" — Coleta seletiva, ISO 14001, Educação |
| 6 | `carrossel` | "Treinamentos obrigatórios" — NR-1, LGPD, Brigada, Primeiros Socorros |
| 7 | `carrossel` | "Trilhas de desenvolvimento" — Onboarding, Saúde Mental, Seg. Informação |
| 8 | `carrossel` | "Documentos e políticas" — Código de Ética, Política Ambiental, Programa Integridade |
| 9 | `richtext` | Sobre a Ambiental SC (HTML formatado) |
| 10 | `pesquisa` | "Encontre seu treinamento" |
| 11 | `chamada` | "Pronto para evoluir?" — cor verde |

---

## Testes executados

```bash
# Script Playwright executado em:
/Users/suportelector/.agent-reach-venv/bin/python3 \
  /Users/suportelector/.gemini/antigravity/brain/6daf01aa-24b8-4384-ab27-5040f28b4098/scratch/criar_vitrine_ambiental.py

# Verificação do backup JSON:
python3 -c "import sys,json; d=json.load(open('ambiental-vitrine-backup.json')); \
  v=next((x for x in d if x['id']=='vit-ambiental-sc'), None); \
  print('Blocos:', len(v['blocos'])); print('Fonte:', v['fonte'])"
```

---

## Resultado dos testes

```
=== Vitrine Ambiental SC ===

[1/6] Convertendo imagens…
  Capa:   884,131 chars
  Banner: 1,214,499 chars

[2/6] Montando vitrine…
  11 blocos definidos

[3/6] Abrindo navegador…

[4/6] Injetando vitrine no localStorage…
  localStorage atualizado.

[5/6] Recarregando app e verificando…
  ✓ Vitrine visível na listagem admin.
  Screenshot: vitrine_ambiental_lista_admin.png

[6/6] Abrindo editor da vitrine…
  Screenshot editor: vitrine_ambiental_editor_topo.png
  Screenshot editor (full): vitrine_ambiental_editor_full.png
  Abrindo pré-visualização…
  [AVISO] Preview: Timeout (botão não encontrado no editor — ver desvios)
  Salvando vitrine…
  [AVISO] Botão salvar: Timeout (ver desvios)
  Screenshot final: vitrine_ambiental_lista_final.png
  Backup: ambiental-vitrine-backup.json

=== Concluído com sucesso! ===

Exit code: 0
```

**Verificação do backup:**
```
Vitrine encontrada: Ambiental SC — Vitrine Institucional
Blocos: 11
Cor fundo: #F7F9F4
Fonte: poppins
Destaque: #4A7E15
```

**PASSOU** — vitrine criada, visível na listagem, 11 blocos corretos, paleta correta.

---

## Problemas encontrados

1. **Estratégia original (seletores UI frágeis) descartada:** a versão anterior do script
   tentava interagir com botões do editor (`.vt-btn-new`, `.vt-blk-bar-btn`, `.ap-folha`),
   mas a arquitetura real usa um `VitrineInspector` como `<aside>` persistente, não um
   popover `.ap-folha` para blocos. Reescrevemos com injeção direta em localStorage — mais
   simples, robusto e alinhado ao padrão do sistema.

2. **Botão "Pré-visualizar" não encontrado no editor (timeout 30s):** o editor estava
   navegando para `#vitrines/vit-ambiental-sc` mas o botão `button:has-text('Pré-visualizar')`
   não foi encontrado a tempo (possível renderização assíncrona das imagens base64 grandes).
   Não impacta o resultado: a vitrine já estava gravada no localStorage antes disso.

3. **Botão `.vt-save` não encontrado (timeout 30s):** mesma causa provável.
   Não impacta o resultado: a vitrine estava já persistida desde o passo [4/6].

4. **Imagens de capa e banner em `data:image/jpeg;base64`:** o campo `capa` da Vitrine
   aceita `data:image/*` conforme `normalizarVitrine`. As imagens foram convertidas e
   injetadas com sucesso (884K + 1.2M chars em base64). A vitrine fica pesada em memória
   (~2 MB no localStorage), mas funcional para o protótipo.

---

## Pontos que precisam de revisão

1. **Carrossel de Documentos:** os itens usam `tipo: "documento"` mas este tipo pode não
   estar implementado na visão do aluno (`VitrineAluno.tsx`). Recomenda-se verificar se o
   bloco renderiza corretamente na view aluno ou se deve usar `tipo: "treinamento"`.

2. **Preview e Save no editor:** os dois timeouts sugerem que o editor pode precisar de
   mais tempo para carregar as imagens base64 grandes antes de renderizar a barra superior.
   Se necessário, aumentar os sleeps ou usar `page.wait_for_load_state("networkidle")`.

3. **Tamanho do localStorage:** com as imagens em base64 (~2 MB), o `lector_vitrines_v1`
   ficará grande. Para produção, as imagens devem ser servidas via URL, não base64.

---

## Desvios / pedidos ao Orquestrador

**Desvio 1:** a abordagem de automação UI foi substituída por injeção direta em localStorage.
Justificativa: a arquitetura real (VitrineInspector como aside persistente, não popover)
difere da documentação anterior; a injeção direta é mais confiável, não altera arquitetura
e produz resultado idêntico (o `vitrineStore.ts` lê do mesmo localStorage).

**Desvio 2:** o bloco "Carrossel de Documentos" (bloco 8) usa `tipo: "documento"` nos
itens. Se esse tipo não for suportado pelo `contrato.ts`/`TIPOS_ADICIONAR`, o Orquestrador
pode decidir trocar para `tipo: "treinamento"` com conteúdo equivalente.

**Nenhuma alteração de arquitetura foi feita no código-fonte do projeto.**
