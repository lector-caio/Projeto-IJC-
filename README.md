# Plataforma Lector — protótipo navegável

No ar: **https://lector-lms.vercel.app**
Repositório: https://github.com/eucaiogomes/lector-navegacao-completa

Todo push na `main` dispara um deploy de produção.


Junta em um único site as telas que antes viviam em pastas separadas
(`vitrine`, `tela-inscricao-treinamento-trilha`, `assitir-treinamentos`,
`assitir-trilha`), para percorrer o fluxo inteiro clicando.

## Rodar

```
npm install
npm run dev
```

Abre em `http://localhost:3300`.

## O fluxo

```
Vitrine  /                       (React + Vite, SPA)
   │
   ├─ card de TREINAMENTO ─► /inscricao/Inscricao Treinamento.html
   └─ card de TRILHA ──────► /inscricao/Inscricao Trilha.html
                                   │  só turmas gratuitas, sem aprovação
                                   │  "Fazer inscrição" abre o conteúdo na hora
                                   ▼
                             /assistir-treinamento/   ou   /assistir-trilha/
                                   │
                                   └─ botão laranja de voltar no topo ─► Vitrine
```

O clique do card leva `id` e `title` na query string, por isso a tela de
inscrição mostra o nome do curso escolhido na vitrine.

Os cenários que **não** liberam acesso imediato ficam em telas próprias, para não
poluir o caminho principal:

- `/inscricao/Aprovacao Treinamento.html`
- `/inscricao/Aprovacao Trilha.html`

Elas trazem aprovação do gestor, pagamento, campos personalizados e recusa, mais
a barra "Demo:" para saltar entre esses estados. Enquanto a matrícula depende do
gestor não há acesso ao conteúdo; depois de aprovada ou paga, aparece o botão
"Acessar treinamento/trilha".

`/inscricao/` é um hub com as quatro telas lado a lado.

## Como as telas se conectam

- **`public/nav-lector.js`** — a cola. Define `window.NavLector`: as rotas
  (`NavLector.ROTAS`), a leitura de `?id` / `?title` (`param`, `comContexto`),
  os atalhos `paraVitrine()` / `paraAssistirTreinamento()` /
  `paraAssistirTrilha()` e o encaixe da navbar (`navbar`). Cada tela estática
  carrega esse arquivo.
- **`navbar.html` + `src/navbar.tsx`** — página que renderiza **só** a `Topbar`
  da vitrine. É o mesmo componente React, não uma cópia: mega menu, dropdown do
  usuário, busca com sugestões e as telas de perfil / chat / notificações /
  certificado vêm junto.
- **`src/App.tsx`** — `goToInscricao(item)` manda o clique do card da vitrine
  para a tela de inscrição certa.
- **`vite.config.ts`** — `TELAS_ESTATICAS` impede que `/inscricao/*`,
  `/assistir-treinamento/*` e `/assistir-trilha/*` caiam no fallback da SPA;
  sem isso uma URL de diretório vira "Página não encontrada" do router.

### A navbar nas telas de inscrição

As telas de inscrição são HTML + React via Babel, sem Tailwind — reimplementar a
barra deixaria as duas versões divergindo. Em vez disso, `NavLector.navbar()`
embute `/navbar.html` num `<iframe>` fixo no topo, então **é literalmente a
Topbar da vitrine** rodando ali.

Dois detalhes que isso exige:

- **altura** — o mega menu e as telas ultrapassam os 56px da barra.
  `src/navbar.tsx` mede o conteúdo e manda `{ altura, telaCheia }` por
  `postMessage`; `nav-lector.js` redimensiona o iframe. `telaCheia` existe porque
  `position: fixed` é recortado pela viewport do iframe e não dá para medir.
- **navegação** — `<base target="_top">` tira os links do iframe, `rotaDaTab()`
  (exportada de `App.tsx`, a mesma que a vitrine usa) resolve Social e Minha Área,
  e `minha-area.html` / `social.html` se promovem à janela inteira caso caiam
  dentro do frame.

A volta para a vitrine é o botão circular laranja ao lado do breadcrumb — o mesmo
`btn-accent icon-undo` da topbar das telas de assistir, com a mesma fonte de
ícones (`public/inscricao/assets/lector-icons/`).

Nas telas de assistir, que ocupam a tela inteira com sidebar própria, a volta usa
o botão que já existia no topo (`#hideResource`).

## Estrutura

```
index.html, src/           vitrine (React)
minha-area.html
social.html
public/
  nav-lector.js            navegação entre as telas
  inscricao/               telas de inscrição (HTML + React via Babel)
  assistir-treinamento/    tela de assistir treinamento (HTML estático)
  assistir-trilha/         tela de assistir trilha (HTML estático)
```

## Modo de cada tela de inscrição

Os quatro arquivos de `public/inscricao/` compartilham o mesmo código; o que muda
é a constante no topo do script:

```js
const MODO_APROVACAO = false;  // Inscricao *.html  — só turmas livres
const MODO_APROVACAO = true;   // Aprovacao *.html  — só turmas com trava
```

`filtrarTurmas()` usa essa flag para escolher as turmas de `TURMAS_BASE`, a barra
"Demo:" só aparece no modo aprovação, e no modo direto a confirmação da matrícula
redireciona sozinha para o conteúdo.
