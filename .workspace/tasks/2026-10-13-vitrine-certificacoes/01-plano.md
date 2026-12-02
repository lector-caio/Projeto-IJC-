# Plano — Vitrine "Certificações" com o curso "Certificação Fundamentals"

## 1. Vitrine e categoria (src/App.tsx — só dados, seguir o padrão existente)
Hoje (≈ linhas 526–590): `VITRINES`, `CATEGORIA_COR`, `VITRINE_SECTIONS`, `CATEGORY_DATA` (alimenta o mega menu "Explorar": Corporativo, Produtos, Clientes, QA) e `SECTIONS` (carrosséis; ex. `qa1` ≈ linha 375).
- `VITRINES`: nova `{ id: 'v15', nome: 'Vitrine Certificações', descricao: 'Provas de certificação Lector', categoria: 'Certificações', cor: <cor que combine, ex. #059669> }`.
- `CATEGORIA_COR`: `Certificações: 'bg-emerald-50 text-emerald-700'` (ou equivalente).
- `CATEGORY_DATA`: nova categoria `cert: { label: 'Certificações', subs: [], vitrines: ['v15'] }` depois de `qa`; incluir `'v15'` em `all.vitrines`.
- `VITRINE_SECTIONS`: `v15: ['cert1']`.
- `SECTIONS`: nova seção `cert1` (título ex. "Certificações Lector", descrição curta, `variant: 'avancado-1'` como `qa1`) com **um único item**: `{ id: 'cert1-0', type: 'COURSE', thumb: <imagem de curso já importada no App.tsx>, authors: 'Lector', progress: 0, grade: 0, title: 'Certificação Fundamentals', description: 'Avaliação de certificação dos fundamentos da plataforma. Seja aprovado e receba seu certificado.', duration: '<ex. 30min>', price: '' }`.
- Hero: o padrão (HERO_SLIDES_DEFAULT), como as outras vitrines que não são QA.
- Verificar: mega menu mostra "Certificações" → "Vitrine Certificações"; breadcrumb da vitrine; seletor de vitrines; **carrossel com 1 item não quebra** (sem setas inúteis/layout estranho; se o componente exigir ≥2 itens, ajustar para 1 sem mudar as outras vitrines).

## 2. Do card até o player
Card → `/inscricao/Inscricao%20Treinamento.html?id=cert1-0&title=…&from=vitrine` → ao concluir inscrição → `/assistir-treinamento/`.
- Garantir que o `id` (ou um parâmetro equivalente) chegue ao player. Se a inscrição não repassa, ajustar só o redirecionamento para incluir `?id=<id>` (sem mudar o comportamento para os outros cursos).

## 3. Player — modo do curso de certificação (public/assistir-treinamento/index.html, HTML/JS estático)
Hoje o player é um curso fixo (PDF, SCORM 1, SCORM 2, Vídeo, Avaliação). Existe `openCertificateFlow()` (≈ linha 1260: modal "Aguarde… gerando certificado" → abre `uploads/Certificado.pdf`), mas **nenhum botão o chama**.
Quando `id=cert1-0`:
- Título do treinamento: "Certificação Fundamentals"; textos "Sobre o treinamento" adaptados (1 avaliação + certificado).
- Lista de conteúdos com **apenas 2 itens**, no mesmo visual dos cards de conteúdo existentes:
  1. **Avaliação — Certificação Fundamentals** → abre `avaliacao.html` inline, como o item de avaliação atual.
  2. **Certificado** → chama `openCertificateFlow()`. Bloqueado (cadeado/estado desabilitado + dica "Conclua a avaliação para liberar") até a avaliação ser concluída; se `avaliacao.html` já avisa o resultado ao pai (postMessage) use isso (liberar ao aprovar); senão, liberar ao concluir/fechar a avaliação. Registre a regra usada.
- Progresso/aproveitamento do curso coerentes com 2 itens.
- Navegação anterior/próximo (`navItems`) considera só os itens visíveis.
- Sem `id` (ou outro id): o player continua **exatamente** como hoje.

## Validação
- `npm run lint` sem erros novos (3 pré-existentes) e `npx vite build --outDir <tmp> --emptyOutDir`.
- Testar no navegador (http://localhost:3001): Explorar → Certificações → Vitrine Certificações → card → inscrição → player com 2 itens → avaliação → certificado. E o player sem id inalterado.
- Registrar em 02-implementacao.md.

---
## 4. Rodada 2 — Tela de inscrição do curso de certificação (pedido do usuário)
Arquivo: `public/inscricao/Inscricao Treinamento.html` (e `Aprovacao Treinamento.html` só se precisar manter os dois idênticos — hoje são iguais). Só quando `id=cert1-0`; para os outros cursos nada muda.
- **Turmas:** apenas UMA turma, com aprovação do gestor: ex. `{ title: 'Turma única — com aprovação do gestor', prazo: 'Indeterminado', price: 'Gratuito', rawPrice: 0, vagas: 'Ilimitadas', needsApproval: true, … }` (sem aula presencial/local, ou campos coerentes para uma prova online). Ela não pode ser removida pelo `filtrarTurmas` do modo direto.
- **Conteúdos (aba Conteúdos):** apenas 2 itens: "Avaliação — Certificação Fundamentals" (tipo Avaliação) e "Certificado de Conclusão — Certificação Fundamentals" (tipo Certificado), com os mesmos ícones/estilos já usados.
- **Fluxo:** "Fazer inscrição" → estado `pending` ("Aguardando aprovação do gestor"), sem acesso ao conteúdo. Para a demonstração continuar, mostrar um controle discreto de demo "Simular aprovação do gestor" (no padrão dos controles "Demo:" que já existem na tela para MODO_APROVACAO). Ao clicar → `enrolled` ("Inscrição aprovada") + botão "Acessar treinamento →" que abre `/assistir-treinamento/?id=cert1-0&title=…` (o player de 2 itens já pronto).
- **Dados do curso nesta tela:** descrição própria (avaliação de certificação dos fundamentos da plataforma; aprovado com 60%+ recebe o certificado), duração "30min", breadcrumb "Treinamentos / Certificações / Certificação Fundamentals"; aba Resumo coerente. Imagem: se der para usar a mesma do card da vitrine sem copiar arquivo pesado, use; senão mantenha a atual e registre.
- Mobile: a versão mobile da tela (abas turmas/conteúdo) deve refletir o mesmo.
- Validação: abrir `http://localhost:3001/inscricao/Inscricao%20Treinamento.html?id=cert1-0&title=Certifica%C3%A7%C3%A3o+Fundamentals&from=vitrine` e um outro id (ex. `a1-0`) para confirmar que o outro curso não mudou; `npm run lint` e build como antes. Atualizar 02-implementacao.md (seção Rodada 2).

---
## 5. Rodada 3 — Cadastro facial antes da avaliação (pedido do usuário)
Só no curso de certificação (`/assistir-treinamento/?id=cert1-0`). Nos outros cursos, "Iniciar avaliação" continua igual.

Onde: o botão "Iniciar avaliação" está em `public/assistir-treinamento/avaliacao.html` (`#startBtn`, ≈ linha 226), que o player `index.html` abre embutida. Os modais devem cobrir a **página inteira do player** (não só o quadro da avaliação): prefira a avaliação pedir ao player (postMessage, no mesmo padrão de comunicação já existente entre eles) para abrir o fluxo facial, e o player devolver "liberado" para a avaliação começar. Se a avaliação souber que está no modo certificação, use o mesmo sinal que o player já usa para o `cert1-0` (ex.: parâmetro na URL do iframe).

### Modal 1 — "Cadastre seu rosto"
- Texto curto: para garantir que é você quem faz a prova de certificação, vamos cadastrar seu rosto. + aviso de consentimento (LGPD): a imagem é usada só para identificar você nesta certificação.
- Checkbox "Concordo com o uso da minha imagem para identificação" (obrigatório para continuar).
- Visualização da câmera (getUserMedia, câmera frontal, espelhada) dentro de uma moldura oval/guia de rosto; dicas (rosto centralizado, boa iluminação, sem óculos escuros/boné).
- Botões: "Cancelar" e "Capturar" → congela a foto, com "Tirar outra" e "Cadastrar rosto".
- Sem câmera / permissão negada / sem suporte: mensagem clara e opção "Tentar novamente"; para a demonstração não travar, ofereça "Continuar sem câmera (demonstração)" usando um avatar/silhueta.
- Desligar a câmera (parar as tracks) ao fechar/avançar.

### Modal 2 — "Validando seu cadastro"
- Mostra a foto capturada; estado "Validando…" (spinner ~1,5–2s) → "Rosto cadastrado com sucesso" (check verde) com a foto, e botão "Iniciar avaliação" que inicia a prova de fato.
- Cancelar em qualquer ponto volta para a tela "Clique no botão abaixo…" sem iniciar a avaliação.

### Regras
- **Simulado**: nada é enviado nem salvo (nem servidor, nem localStorage); a imagem só vive na memória da página. Deixar isso claro no código (comentário) e no 02-implementacao.md.
- Depois de validado nesta página, "Responder novamente" não precisa repetir o cadastro (ok guardar só em memória).
- Visual: no padrão dos modais do player (ex. `.certificate-modal`: branco, raio 16px, título azul #003b79), botões no laranja da marca. Acessível: foco preso no modal, Esc = cancelar, rótulos e aria-live no "Validando…".
- Mobile: modal em tela cheia/ajustado.

### Validação
- `/assistir-treinamento/?id=cert1-0`: Iniciar avaliação → Modal 1 → capturar (ou fallback sem câmera) → Modal 2 → Iniciar avaliação → prova abre; cancelar volta sem iniciar.
- `/assistir-treinamento/?id=a1-0`: Iniciar avaliação abre direto como hoje.
- lint + build; atualizar 02-implementacao.md (seção Rodada 3).

---
## 6. Rodada 4 — Checagem de dispositivos (câmera + microfone) antes da prova
Só no `cert1-0`. Fluxo novo: Iniciar avaliação → Modal 1 (cadastre seu rosto) → Modal 2 (rosto cadastrado; o botão vira **"Continuar"**) → **Modal 3 "Checagem de dispositivos"** → "Continuar" → a prova começa. Cancelar em qualquer modal volta à tela inicial da avaliação sem iniciar. Depois de aprovado nesta página, refazer a prova não repete o fluxo (como já é com o cadastro).

### Layout (descrição enviada pelo usuário — seguir de perto, minimalista, sem enfeites/animações)
- Modal centralizado ~465px de largura, alto (quase a tela toda, com rolagem interna se precisar), fundo externo cinza com leve tom azulado, janela branca com cantos arredondados; blocos separados por linhas finas cinza-claro.
- **Cabeçalho:** "Checagem de dispositivos" centralizado, negrito, cinza-escuro; linha divisória embaixo.
- **Câmera:** rótulo "Câmera"; seletor (select) com os dispositivos de vídeo (nomes reais via enumerateDevices; trocar de câmera reinicia o vídeo); pré-visualização ao vivo com cantos arredondados e um contorno oval que fica **verde só quando um rosto é detectado** (cinza/neutro quando não); à direita do vídeo, lista de 3 verificações com ícone circular: **Resolução mínima**, **Posicionamento da face**, **Verificação do ambiente** (verde ✓ aprovado; cinza = verificando; vermelho/âmbar com dica curta quando falha).
- **Microfone:** rótulo "Microfone"; seletor com as entradas de áudio; instrução `Pronuncie em voz alta: "Testando..."`; medidor com uma fileira horizontal de barras verticais que reagem em tempo real (Web Audio AnalyserNode), escala "0 50 100" embaixo; status "Teste de funcionamento" com ícone verde quando aprovado (neutro antes).
- **Rodapé:** linha superior; dois botões discretos, sem preenchimento forte, dividindo a largura, separados por uma linha vertical: **Cancelar | Continuar**. Continuar desabilitado (visivelmente) até as regras passarem.
- Tipografia sem serifa do player; texto principal cinza-escuro, secundário cinza médio, confirmações verde suave.

### Lógica real (não maquiar)
- Pedir câmera + microfone juntos (getUserMedia). Listar dispositivos depois da permissão (para ter os nomes).
- **Resolução mínima:** `track.getSettings()` width×height ≥ 640×480.
- **Verificação do ambiente:** luminância média de quadros amostrados (canvas pequeno, ~2–4x/s) dentro de uma faixa aceitável (nem escuro demais, nem estourado); dica "Ambiente muito escuro" etc.
- **Posicionamento da face:** detecção real. Ordem: (1) `window.FaceDetector` nativo se existir; (2) senão, carregar sob demanda `@vladmandic/face-api` (versão fixa, via cdn.jsdelivr.net, tiny face detector com os pesos do próprio pacote no jsdelivr), só quando o Modal 3 abrir. Aprovar quando houver exatamente 1 rosto, razoavelmente centralizado e de tamanho adequado dentro do oval (dicas: "Nenhum rosto detectado", "Mais de um rosto", "Centralize o rosto"). Se nenhum detector carregar (offline/sem suporte): marcar como "Não foi possível verificar" (neutro, honesto) e **não** bloquear por isso.
- **Microfone:** aprovar quando o nível passar de um limiar por um tempo mínimo (ex. ~0,5s somado) — fala real, não ruído de fundo pontual.
- **Continuar habilitado** quando: câmera ao vivo + resolução OK + ambiente OK + face OK (ou "não verificável") + microfone aprovado.
- Falhas de permissão / sem dispositivo / sem suporte: mensagem clara + "Tentar novamente"; e, para a demonstração não travar, "Continuar sem verificação (demonstração)" claramente rotulado.
- Liberar recursos ao sair: parar tracks, fechar AudioContext, cancelar timers/rAF.
- Nada é gravado/enviado (áudio e vídeo só ao vivo na página).

### Regras de escopo
- Só `public/assistir-treinamento/index.html` (e `avaliacao.html` apenas se o protocolo de "liberado" precisar). Outros cursos e o player sem id: inalterados.
- Acessível: foco preso, Esc = Cancelar, rótulos nos selects, aria-live para os status, o medidor com role adequado (ex. meter/progressbar).
- Mobile: modal em tela cheia; vídeo e checklist podem empilhar.

### Validação
- Teste com dispositivos simulados (o Chromium headless permite fake media) cobrindo: tudo aprovado → prova; cancelar; sem permissão → demo; detector indisponível → "não verificável" sem bloquear. Registrar que câmera/microfone reais precisam de teste manual do usuário.
- lint + build; 02-implementacao.md (Rodada 4).

---
## 7. Rodada 6 — Gravar a prova e enviar para a "Análise multifaixa"
Pedido: quando a pessoa clicar em **Finalizar** a prova (curso `cert1-0`), enviar as gravações da **câmera, do áudio e da tela** para a Análise multifaixa (projeto local `/Users/suportelector/Analise de provas`, publicado em `https://119.8.150.97.sslip.io/proof-analyzer/#/`). **Só upload dos vídeos** (modo "faixas"; não usar o modo de quadros extraídos no navegador).

### API do analisador (verificada pelo Orquestrador)
- Base: `https://119.8.150.97.sslip.io/proof-analyzer/api` (GET `/saude` → 200). CORS `*`, sem autenticação.
- `POST /analises` — multipart: arquivos no campo **`faixas`** (até 6; `.webm`/`.mp4` aceitos), e para cada arquivo, na mesma ordem, um campo **`papeis`** com `camera` | `tela` | `ambiente`; campos opcionais `titulo`, `candidato`, `identificador`. O servidor converte para H.264, mede e **inicia a análise sozinho**; responde 201 com a análise (`id`).
- Link da análise na interface: `https://119.8.150.97.sslip.io/proof-analyzer/#/analise/<id>`.
- Deixe a base numa constante única no topo do script (`ANALISE_API_BASE`), fácil de trocar.

### Gravação (só `cert1-0`, só durante a prova)
- Começa quando a prova realmente começa (depois do compartilhamento de tela aprovado) e para no Finalizar.
- **Faixa `camera`**: câmera + microfone (os dispositivos escolhidos na checagem). Pode manter vivo o stream da checagem em vez de desligá-lo ao entrar na prova, ou reabrir com os mesmos deviceIds. MediaRecorder com vídeo+áudio.
- **Faixa `tela`**: o stream do getDisplayMedia já obtido (vídeo). Se não houver tela (celular/sem suporte), envia só a câmera.
- `MediaRecorder.isTypeSupported` para escolher `video/webm;codecs=vp8,opus` → `video/webm` → `video/mp4` (Safari); extensão do arquivo coerente. Bitrates moderados (câmera ~600 kbps, tela ~1 Mbps), `start(1000)` acumulando pedaços em memória.
- Indicador discreto e honesto no player durante a prova: "● Gravando câmera, áudio e tela" (transparência).
- Se a pessoa parar de compartilhar a tela no meio, a faixa de tela termina ali e o resto continua.
- Cada tentativa ("Responder novamente") gera uma gravação/análise nova.

### Finalizar → envio
- Detectar o fim da prova pelo mesmo mecanismo que o player já usa para ler o resultado (tela de resultado da `avaliacao.html` / `syncQuizNav`), ou um postMessage explícito da avaliação no `finish()` (preferível, se simples).
- Parar os gravadores, montar os Blobs e enviar com **XMLHttpRequest** (para ter progresso): `titulo` = "Certificação Fundamentals — <nome> — <data/hora>", `candidato` = nome do usuário salvo no navegador se houver (senão "Aluno"), `identificador` = `cert1-0-<timestamp>`.
- UI no player (não bloquear a tela de resultado): "Enviando gravações para análise… NN%" → "Gravações enviadas para análise" (com um link discreto "Abrir análise (demonstração)" para o `#/analise/<id>`) → ou erro "Não foi possível enviar as gravações" + "Tentar novamente" (manter os Blobs em memória para reenviar). Avisar se a pessoa tentar sair da página durante o envio (beforeunload).
- Depois do envio (ou ao sair): parar tracks, liberar Blobs.

### Consentimento (obrigatório atualizar)
Antes era "nada é gravado/enviado". Agora há gravação e envio, então:
- Modal 1: texto e checkbox passam a cobrir: cadastro do rosto **e** gravação da câmera, do áudio do microfone e da tela durante a prova, enviadas à Lector para análise de integridade da prova (LGPD). Ex. de rótulo: "Concordo com o cadastro do meu rosto e com a gravação da câmera, do áudio e da tela durante a prova para análise."
- Checagem de dispositivos: remover/ajustar qualquer texto/comentário que diga que nada é gravado (na checagem em si continua sem gravar — a gravação só começa na prova).
- A foto do cadastro facial continua **não** enviada (só local).

### Testes — NÃO enviar para o servidor real
- Não fazer POST no `119.8.150.97.sslip.io` em testes automatizados (cria análises reais e gasta IA). Use um servidor/endpoint local de mentira (ex.: um pequeno servidor Node na porta livre que responde 201 `{id:'teste'}` e loga os campos recebidos) apontando `ANALISE_API_BASE` para ele via um override só de teste (ex.: `window.__ANALISE_API_BASE_TESTE` ou parâmetro), sem deixar o override ativo por padrão.
- Validar: faixas chegam com `papeis` na ordem certa, `titulo/candidato/identificador`, tipos de arquivo; progresso; erro + reenviar; sem tela → só câmera; outro curso não grava nada.
- lint + build; 02-implementacao.md (Rodada 6). O teste real com o servidor fica para o usuário (uma prova de ponta a ponta).
