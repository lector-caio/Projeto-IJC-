/**
 * Seções "HTML e CSS" da vitrine Espectro (inteligência emocional, foco e evolução).
 * Conceito: toda luz branca carrega um espectro; ao passar por um prisma, se abre em cores. Cada pessoa
 * também: emoção (rosa/violeta), foco (âmbar/coral) e expansão (verde-água/azul).
 * Linguagem: tinta #07070C, vidro, feixes de luz, Plus Jakarta Sans forte + itálico Playfair Display.
 * Movimento só com CSS: entradas da capa no carregamento; o resto revela ao rolar (animation-timeline:
 * view(), com @supports: sem suporte, tudo aparece normalmente); tudo respeita prefers-reduced-motion.
 */

/** Paleta e utilitários repetidos em cada seção (cada uma é isolada no seu Shadow DOM). */
const BASE = `.vh-raiz {
  --tinta: #07070C; --grafite: #11111A; --vidro: rgba(255,255,255,.045); --fio: rgba(255,255,255,.09);
  --luz: #F4F2EE; --nevoa: #A9A8BC;
  --emo1: #B14BFF; --emo2: #FF4D8D; --foc1: #FF6A3D; --foc2: #FFB23F; --exp1: #2EE6B8; --exp2: #3B82F6; --violeta: #7C5CFF;
  --espectro: linear-gradient(90deg, #B14BFF, #FF4D8D 22%, #FF6A3D 40%, #FFB23F 56%, #2EE6B8 76%, #3B82F6);
  --serif: "Playfair Display", Georgia, serif;
  --suave: cubic-bezier(.2, .7, .1, 1);
}
em { font-family: var(--serif); font-style: italic; font-weight: 500; letter-spacing: -0.01em; }
.kicker { display: inline-flex; align-items: center; gap: 10px; margin: 0; color: var(--nevoa); font-size: 13px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
.kicker::before { content: ""; width: 26px; height: 2px; border-radius: 2px; background: var(--espectro); }
@supports (animation-timeline: view()) {
  .revela { animation: revelar linear both; animation-timeline: view(); animation-range: entry 4% cover 26%; }
}
@keyframes revelar { from { opacity: 0; transform: translateY(42px) scale(.98); filter: blur(8px); } to { opacity: 1; transform: none; filter: none; } }
@keyframes girar { to { transform: rotate(360deg); } }
@keyframes fluir { to { background-position: 200% 0; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }`;

const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// ── 1. Capa ────────────────────────────────────────────────────────────
export const ESP_CAPA = {
  html: `<section class="capa">
  <div class="fundo" aria-hidden="true">
    <img class="retrato" src="/images/espectro/retrato-prisma.jpg" alt="" />
    <span class="brilho b1"></span><span class="brilho b2"></span><span class="grao"></span>
  </div>
  <div class="conteudo">
    <p class="selo"><span class="ponto"></span>Coleção Espectro · Aprendizagem 2026</p>
    <h1><span class="l1">Toda luz carrega</span><span class="l2">um <em>espectro.</em></span></h1>
    <p class="sub">Inteligência emocional, foco e desenvolvimento pessoal para você enxergar — e usar — tudo o que pode ser.</p>
    <div class="acoes">
      <a class="btn" href="/minha-area.html#trilhas">Começar minha jornada <span aria-hidden="true">→</span></a>
      <a class="btn2" href="/minha-area.html#treinamentos">Ver os conteúdos</a>
    </div>
    <ul class="facetas">
      <li><i class="f1"></i>Emoção</li>
      <li><i class="f2"></i>Foco</li>
      <li><i class="f3"></i>Expansão</li>
    </ul>
  </div>
  <span class="rolar" aria-hidden="true"><span></span></span>
</section>`,
  css: `${BASE}
.capa { position: relative; display: flex; flex-direction: column; justify-content: center; min-height: max(660px, calc(100vh - 56px)); padding: clamp(96px, 11cqi, 150px) clamp(24px, 8cqi, 140px) 110px; overflow: hidden; isolation: isolate; background: var(--tinta); color: var(--luz); }
.fundo { position: absolute; inset: 0; z-index: -1; }
.retrato { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 70% 38%; transform: scale(1.04); animation: aproximar 22s var(--suave) both alternate infinite; }
.fundo::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(7,7,12,.97) 0%, rgba(7,7,12,.86) 30%, rgba(7,7,12,.32) 58%, rgba(7,7,12,.06) 100%), linear-gradient(0deg, rgba(7,7,12,.92), rgba(7,7,12,0) 34%); }
.brilho { position: absolute; z-index: 1; border-radius: 50%; filter: blur(90px); opacity: .5; mix-blend-mode: screen; animation: vagar 16s ease-in-out infinite alternate; }
.b1 { left: -180px; top: -160px; width: 560px; height: 560px; background: radial-gradient(circle, #7C5CFF, transparent 66%); }
.b2 { left: 26%; bottom: -240px; width: 460px; height: 460px; background: radial-gradient(circle, #FF4D8D, transparent 66%); animation-delay: -7s; }
.grao { position: absolute; inset: 0; z-index: 2; opacity: .09; mix-blend-mode: overlay; background-image: ${GRAO}; }
.conteudo { position: relative; max-width: 760px; }
.selo { display: inline-flex; align-items: center; gap: 10px; margin: 0; padding: 8px 16px 8px 10px; border-radius: 999px; background: rgba(255,255,255,.06); box-shadow: inset 0 0 0 1px rgba(255,255,255,.13); backdrop-filter: blur(14px); color: rgba(244,242,238,.88); font-size: 13px; font-weight: 600; letter-spacing: .03em; animation: entrar 1s .1s both var(--suave); }
.ponto { width: 10px; height: 10px; border-radius: 50%; background: conic-gradient(#B14BFF, #FF4D8D, #FFB23F, #2EE6B8, #3B82F6, #B14BFF); animation: girar 4s linear infinite; }
h1 { margin: 30px 0 0; font-size: clamp(52px, 8.6cqi, 132px); font-weight: 800; line-height: .9; letter-spacing: -0.048em; }
h1 > span { display: block; animation: entrar 1.1s both var(--suave); }
.l1 { animation-delay: .22s; }
.l2 { animation-delay: .36s; }
h1 em { padding-right: .08em; background: var(--espectro); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; font-weight: 500; animation: fluir 9s linear infinite; }
.sub { margin: 30px 0 0; max-width: 44ch; color: rgba(244,242,238,.8); font-size: clamp(17px, 1.55cqi, 21px); line-height: 1.6; animation: entrar 1s .5s both var(--suave); }
.acoes { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 40px; animation: entrar 1s .62s both var(--suave); }
.btn, .btn2 { display: inline-flex; align-items: center; gap: 10px; height: 60px; padding: 0 30px; border-radius: 999px; font-size: 17px; font-weight: 700; text-decoration: none; transition: transform .4s var(--suave), box-shadow .4s, background .3s; }
.btn { background: #fff; color: #07070C; box-shadow: 0 22px 54px -22px rgba(124,92,255,.9); }
.btn span { transition: transform .4s var(--suave); }
.btn:hover { transform: translateY(-3px); box-shadow: 0 0 0 5px rgba(255,255,255,.08), 0 26px 64px -20px rgba(255,77,141,.85); }
.btn:hover span { transform: translateX(5px); }
.btn2 { color: #fff; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.32); }
.btn2:hover { background: rgba(255,255,255,.08); box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.7); }
.facetas { display: flex; flex-wrap: wrap; gap: 24px; margin: 52px 0 0; padding: 0; list-style: none; animation: entrar 1s .78s both var(--suave); }
.facetas li { display: flex; align-items: center; gap: 10px; color: rgba(244,242,238,.85); font-size: 14px; font-weight: 600; letter-spacing: .02em; }
.facetas i { width: 30px; height: 3px; border-radius: 3px; }
.f1 { background: linear-gradient(90deg, #B14BFF, #FF4D8D); }
.f2 { background: linear-gradient(90deg, #FF6A3D, #FFB23F); }
.f3 { background: linear-gradient(90deg, #2EE6B8, #3B82F6); }
.rolar { position: absolute; left: 50%; bottom: 30px; width: 26px; height: 42px; margin-left: -13px; border-radius: 14px; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.35); }
.rolar span { position: absolute; left: 50%; top: 9px; width: 4px; height: 8px; margin-left: -2px; border-radius: 2px; background: #fff; animation: descer 1.8s ease-in-out infinite; }
@keyframes entrar { from { opacity: 0; transform: translateY(30px); filter: blur(10px); } to { opacity: 1; transform: none; filter: none; } }
@keyframes aproximar { to { transform: scale(1.12) translateX(-1.5%); } }
@keyframes vagar { to { transform: translate(60px, 40px) scale(1.12); } }
@keyframes descer { 0% { opacity: 0; transform: translateY(0); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(14px); } }
@container (max-width: 760px) {
  .capa { justify-content: flex-end; min-height: 760px; padding-top: 80px; }
  .retrato { object-position: 80% 22%; }
  .fundo::after { background: linear-gradient(0deg, rgba(7,7,12,.98) 34%, rgba(7,7,12,.5) 64%, rgba(7,7,12,.12)); }
  .rolar { display: none; }
}`,
};

// ── 2. Faixa de palavras em movimento ─────────────────────────────────
const palavras = (lista: string[]) => [...lista, ...lista].map((p) => `<span>${p}</span><b>✦</b>`).join('');
export const ESP_FAIXA = {
  html: `<div class="faixa" aria-hidden="true">
  <div class="trilho t1">${palavras(['respirar', 'priorizar', 'escutar', 'decidir', 'recomeçar', 'sentir'])}</div>
  <div class="trilho t2">${palavras(['foco', 'clareza', 'equilíbrio', 'coragem', 'presença', 'propósito'])}</div>
</div>`,
  css: `${BASE}
.faixa { padding: 40px 0; overflow: hidden; background: var(--tinta); box-shadow: inset 0 1px 0 rgba(255,255,255,.05), inset 0 -1px 0 rgba(255,255,255,.05); }
.trilho { display: flex; align-items: center; gap: 30px; width: max-content; white-space: nowrap; animation: correr 46s linear infinite; }
.t2 { margin-top: 12px; animation-direction: reverse; animation-duration: 58s; }
.faixa:hover .trilho { animation-play-state: paused; }
span { color: transparent; font-size: clamp(44px, 7.4cqi, 104px); font-weight: 800; line-height: 1.05; letter-spacing: -0.045em; -webkit-text-stroke: 1.4px rgba(244,242,238,.3); transition: -webkit-text-stroke-color .4s; }
span:nth-of-type(3n+1) { background: var(--espectro); -webkit-background-clip: text; background-clip: text; -webkit-text-stroke: 0; }
.t2 span { font-family: var(--serif); font-style: italic; font-weight: 500; letter-spacing: -0.02em; }
span:hover { -webkit-text-stroke-color: #fff; }
b { color: rgba(244,242,238,.35); font-size: 26px; font-weight: 400; }
@keyframes correr { to { transform: translateX(-50%); } }`,
};

// ── 3. Bento: as três facetas ─────────────────────────────────────────
export const ESP_BENTO = {
  html: `<section class="bento">
  <header class="cab revela">
    <p class="kicker">Três facetas, uma só luz</p>
    <h2>Aprender a se conhecer é o <em>primeiro passo</em> para ir mais longe.</h2>
  </header>
  <div class="grade">
    <a class="card emo revela" href="/minha-area.html#trilhas">
      <img src="/images/espectro/retrato-prisma.jpg" alt="" loading="lazy" />
      <div class="txt"><span class="num">01 · Inteligência emocional</span><h3>Sentir com <em>clareza</em></h3><p>Nomeie o que sente, regule a resposta e converse melhor — no trabalho e fora dele.</p><span class="chip">Explorar trilhas <i>→</i></span></div>
    </a>
    <a class="card foco revela" href="/minha-area.html#treinamentos">
      <img src="/images/espectro/prisma-caderno.jpg" alt="" loading="lazy" />
      <div class="txt"><span class="num">02 · Produtividade</span><h3>Fazer o que <em>importa</em></h3><p>Priorize sem culpa e proteja o seu tempo de foco.</p></div>
    </a>
    <div class="card respiro revela" role="img" aria-label="Exercício de respiração: inspire por 4 segundos, segure por 4 e solte por 6.">
      <div class="bola" aria-hidden="true"><span class="fase fi">Inspire</span><span class="fase fs">Segure</span><span class="fase fo">Solte</span></div>
      <p class="tit">Respire comigo</p>
      <p class="ritmo">4s · 4s · 6s</p>
    </div>
    <blockquote class="card frase revela">
      <p>“Clareza é uma habilidade — e toda habilidade se <em>treina</em>.”</p>
      <cite>Princípio da coleção</cite>
    </blockquote>
    <a class="card exp revela" href="/minha-area.html#trilhas">
      <img src="/images/espectro/caminho-luz.jpg" alt="" loading="lazy" />
      <div class="txt"><span class="num">03 · Desenvolvimento pessoal</span><h3>Crescer em todas as <em>direções</em></h3><p>Comunicação, liderança de si e novas habilidades, uma trilha de cada vez.</p></div>
    </a>
    <div class="card dado revela">
      <b>5<small>min</small></b>
      <p>por dia já mudam a sua semana.</p>
      <div class="barras" aria-hidden="true"><i style="--h:28%"></i><i style="--h:44%"></i><i style="--h:38%"></i><i style="--h:60%"></i><i style="--h:56%"></i><i style="--h:78%"></i><i style="--h:94%"></i></div>
    </div>
  </div>
</section>`,
  css: `${BASE}
.bento { padding: 24px 0; color: var(--luz); }
.cab { max-width: 860px; margin-bottom: 40px; }
h2 { margin: 18px 0 0; font-size: clamp(34px, 5cqi, 64px); font-weight: 800; line-height: 1.02; letter-spacing: -0.04em; text-wrap: balance; }
h2 em { background: var(--espectro); -webkit-background-clip: text; background-clip: text; color: transparent; font-weight: 500; }
.grade { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: minmax(250px, auto); gap: 16px; grid-template-areas: "emo emo foco foco" "emo emo resp frase" "exp exp exp dado"; }
.card { position: relative; display: flex; flex-direction: column; justify-content: flex-end; min-height: 250px; margin: 0; padding: 28px; overflow: hidden; border-radius: 30px; background: var(--grafite); box-shadow: inset 0 0 0 1px var(--fio); color: var(--luz); text-decoration: none; isolation: isolate; transition: transform .6s var(--suave), box-shadow .6s var(--suave); }
.card:hover { transform: translateY(-6px); }
.card img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; transition: transform 1.4s var(--suave), filter .8s; }
.card:hover img { transform: scale(1.07); }
.card::after { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(7,7,12,0) 30%, rgba(7,7,12,.92) 100%); }
.emo { grid-area: emo; min-height: 540px; }
.emo img { object-position: 72% 30%; }
.emo:hover { box-shadow: inset 0 0 0 1px rgba(255,77,141,.5), 0 40px 90px -50px #FF4D8D; }
.foco { grid-area: foco; }
.foco:hover { box-shadow: inset 0 0 0 1px rgba(255,178,63,.5), 0 40px 90px -50px #FFB23F; }
.exp { grid-area: exp; min-height: 320px; }
.exp:hover { box-shadow: inset 0 0 0 1px rgba(46,230,184,.5), 0 40px 90px -50px #2EE6B8; }
.num { color: rgba(244,242,238,.72); font-size: 12px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
h3 { margin: 10px 0 0; font-size: clamp(28px, 3.2cqi, 44px); font-weight: 800; line-height: 1; letter-spacing: -0.035em; }
.emo h3 em { color: #FF8FB6; }
.foco h3 em { color: #FFC970; }
.exp h3 em { color: #6FF0CF; }
.txt p { margin: 12px 0 0; max-width: 42ch; color: rgba(244,242,238,.78); font-size: 16px; line-height: 1.55; }
.chip { display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; margin-top: 22px; padding: 10px 18px; border-radius: 999px; background: rgba(255,255,255,.12); backdrop-filter: blur(12px); font-size: 14px; font-weight: 700; transition: background .3s; }
.chip i { font-style: normal; transition: transform .4s var(--suave); }
.emo:hover .chip { background: #FF4D8D; }
.emo:hover .chip i { transform: translateX(4px); }
.respiro { grid-area: resp; align-items: center; justify-content: center; text-align: center; background: radial-gradient(120% 90% at 50% 0%, #1B1430, var(--grafite)); }
.bola { position: relative; display: grid; place-items: center; width: 132px; height: 132px; margin-bottom: 18px; border-radius: 50%; background: conic-gradient(from 90deg, #B14BFF, #FF4D8D, #FFB23F, #2EE6B8, #3B82F6, #B14BFF); box-shadow: 0 0 60px -6px rgba(124,92,255,.8); animation: respirar 14s ease-in-out infinite; }
.bola::before { content: ""; position: absolute; inset: 6px; border-radius: 50%; background: rgba(7,7,12,.82); backdrop-filter: blur(6px); }
.fase { position: absolute; z-index: 1; font-size: 15px; font-weight: 700; letter-spacing: .02em; opacity: 0; animation: 14s linear infinite; }
.fi { animation-name: fase-in; }
.fs { animation-name: fase-segure; }
.fo { animation-name: fase-solte; }
.tit { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: -0.02em; }
.ritmo { margin: 4px 0 0; color: var(--nevoa); font-size: 13px; letter-spacing: .1em; }
.frase { grid-area: frase; justify-content: space-between; background: linear-gradient(160deg, #15151F, #0C0C13); }
.frase p { margin: 0; font-family: var(--serif); font-size: clamp(22px, 2.2cqi, 28px); font-style: italic; line-height: 1.25; }
.frase em { background: var(--espectro); -webkit-background-clip: text; background-clip: text; color: transparent; }
.frase cite { margin-top: 18px; color: var(--nevoa); font-size: 12px; font-style: normal; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
.dado { grid-area: dado; justify-content: space-between; background: linear-gradient(200deg, #121A2E, var(--grafite)); }
.dado b { font-size: 84px; font-weight: 800; line-height: .9; letter-spacing: -0.06em; background: var(--espectro); -webkit-background-clip: text; background-clip: text; color: transparent; }
.dado small { margin-left: 6px; font-size: 24px; letter-spacing: -0.02em; }
.dado p { margin: 6px 0 0; color: rgba(244,242,238,.8); font-size: 16px; line-height: 1.4; }
.barras { display: flex; align-items: flex-end; gap: 6px; height: 70px; margin-top: 18px; }
.barras i { flex: 1; height: var(--h); border-radius: 6px 6px 3px 3px; background: linear-gradient(180deg, #2EE6B8, #3B82F6); transform-origin: bottom; opacity: .9; }
.barras i:nth-child(n+5) { background: linear-gradient(180deg, #FFB23F, #FF4D8D); }
@supports (animation-timeline: view()) {
  .barras i { animation: crescer linear both; animation-timeline: view(); animation-range: entry 10% cover 40%; }
}
@keyframes crescer { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@keyframes respirar { 0% { transform: scale(.62); } 28.57% { transform: scale(1); } 57.14% { transform: scale(1); } 100% { transform: scale(.62); } }
@keyframes fase-in { 0%, 26% { opacity: 1; } 28.57%, 100% { opacity: 0; } }
@keyframes fase-segure { 0%, 27% { opacity: 0; } 29%, 55% { opacity: 1; } 57.14%, 100% { opacity: 0; } }
@keyframes fase-solte { 0%, 56% { opacity: 0; } 58%, 98% { opacity: 1; } 100% { opacity: 0; } }
@container (max-width: 940px) {
  .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: "emo emo" "foco foco" "resp frase" "exp exp" "dado dado"; }
  .emo { min-height: 460px; }
}
@container (max-width: 560px) {
  .grade { grid-template-columns: 1fr; grid-template-areas: "emo" "foco" "resp" "frase" "exp" "dado"; }
  .emo { min-height: 420px; }
  .card { padding: 24px; border-radius: 26px; }
}`,
};

// ── 4. Roda das emoções (interativa só com CSS) ──────────────────────
const EMOCOES: [string, string, string][] = [
  ['Alegria', '#FFB23F', 'Celebre e registre o que deu certo: é combustível para os próximos passos.'],
  ['Calma', '#2EE6B8', 'O seu melhor estado para decidir. Proteja os momentos que te trazem até aqui.'],
  ['Confiança', '#3B82F6', 'Use para assumir o próximo desafio — sem pular a preparação.'],
  ['Curiosidade', '#7C5CFF', 'Faça perguntas melhores. Aprender sempre começa aqui.'],
  ['Medo', '#B14BFF', 'Quer te proteger. Pergunte: qual é o menor passo seguro agora?'],
  ['Ansiedade', '#FF4D8D', 'Sinal de algo importante. Respire por um minuto e escolha uma única próxima ação.'],
  ['Frustração', '#FF6A3D', 'Mostra onde há um obstáculo. Separe o que depende de você do que não depende.'],
  ['Tristeza', '#6366F1', 'Pede pausa e acolhimento. Conversar com alguém de confiança ajuda.'],
];
export const ESP_RODA = {
  html: `<section class="emocoes">
  <div class="texto revela">
    <p class="kicker">Espectro emocional</p>
    <h2>Dar nome ao que você sente <em>muda o que você faz.</em></h2>
    <p>Quem reconhece as próprias emoções responde em vez de reagir. Passe o mouse — ou toque — numa emoção para ver o que ela pede de você.</p>
  </div>
  <div class="roda revela">
    <div class="anel" aria-hidden="true"></div>
    <div class="centro">
      <p class="msg padrao"><b>8 emoções</b>uma conversa interna</p>
      ${EMOCOES.map(([n, c, t], i) => `<p class="msg m${i + 1}" style="--c:${c}"><b>${n}</b>${t}</p>`).join('\n      ')}
    </div>
    <ul class="chips">
      ${EMOCOES.map(([n, c], i) => `<li style="--a:${i * 45 - 90}deg; --c:${c}"><button type="button" class="e${i + 1}">${n}</button></li>`).join('\n      ')}
    </ul>
  </div>
</section>`,
  css: `${BASE}
.emocoes { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); align-items: center; gap: clamp(32px, 6cqi, 96px); padding: 40px 0; color: var(--luz); }
h2 { margin: 18px 0 0; font-size: clamp(32px, 4.4cqi, 56px); font-weight: 800; line-height: 1.04; letter-spacing: -0.04em; text-wrap: balance; }
h2 em { background: var(--espectro); -webkit-background-clip: text; background-clip: text; color: transparent; font-weight: 500; }
.texto p:not(.kicker) { margin: 20px 0 0; max-width: 46ch; color: rgba(244,242,238,.74); font-size: 17px; line-height: 1.65; }
.roda { --tam: min(500px, 92cqi); position: relative; justify-self: center; width: var(--tam); aspect-ratio: 1; }
.anel { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from -22.5deg, #FFB23F 0 45deg, #2EE6B8 45deg 90deg, #3B82F6 90deg 135deg, #7C5CFF 135deg 180deg, #B14BFF 180deg 225deg, #FF4D8D 225deg 270deg, #FF6A3D 270deg 315deg, #6366F1 315deg 360deg); -webkit-mask: radial-gradient(circle, transparent 58%, #000 58.5%, #000 100%); mask: radial-gradient(circle, transparent 58%, #000 58.5%, #000 100%); filter: saturate(1.05); opacity: .9; animation: brilhar 6s ease-in-out infinite alternate; }
.anel::after { content: ""; position: absolute; inset: 0; border-radius: 50%; box-shadow: inset 0 0 60px rgba(7,7,12,.7); }
.roda::before { content: ""; position: absolute; inset: 10%; border-radius: 50%; background: radial-gradient(circle, rgba(124,92,255,.35), transparent 70%); filter: blur(30px); }
.centro { position: absolute; inset: 21%; display: grid; place-items: center; border-radius: 50%; background: radial-gradient(circle at 50% 30%, #1A1828, #0B0B12 70%); box-shadow: inset 0 0 0 1px var(--fio), 0 30px 60px -30px #000; text-align: center; }
.msg { grid-area: 1 / 1; display: flex; flex-direction: column; gap: 8px; max-width: 78%; margin: 0; color: rgba(244,242,238,.82); font-size: clamp(13px, 1.4cqi, 15.5px); line-height: 1.45; opacity: 0; transform: translateY(8px) scale(.98); transition: opacity .35s, transform .45s var(--suave); }
.msg b { color: var(--c, #fff); font-family: var(--serif); font-size: clamp(24px, 3cqi, 34px); font-style: italic; font-weight: 500; line-height: 1; }
.padrao { opacity: 1; transform: none; }
.padrao b { background: var(--espectro); -webkit-background-clip: text; background-clip: text; color: transparent; }
.chips { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; }
.chips li { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(var(--a)) translateX(calc(var(--tam) * .395)) rotate(calc(var(--a) * -1)); }
.chips button { padding: 9px 15px; border: 0; border-radius: 999px; background: rgba(7,7,12,.72); box-shadow: inset 0 0 0 1px rgba(255,255,255,.16); backdrop-filter: blur(10px); color: #fff; font: inherit; font-size: clamp(12px, 1.3cqi, 14px); font-weight: 700; cursor: pointer; transition: background .3s, transform .35s var(--suave), box-shadow .3s; }
.chips button:hover, .chips button:focus-visible { background: var(--c); color: #07070C; transform: scale(1.1); box-shadow: 0 10px 30px -8px var(--c); outline: none; }
.roda:has(.chips button:hover, .chips button:focus-visible) .padrao { opacity: 0; transform: translateY(-8px); }
${EMOCOES.map((_, i) => `.roda:has(.e${i + 1}:hover, .e${i + 1}:focus-visible) .m${i + 1}`).join(',\n')} { opacity: 1; transform: none; }
@keyframes brilhar { to { opacity: 1; filter: saturate(1.25) brightness(1.08); } }
@container (max-width: 820px) { .emocoes { grid-template-columns: 1fr; } .texto { text-align: center; } .texto p:not(.kicker) { margin-inline: auto; } .kicker { justify-content: center; } }
@container (max-width: 480px) { .chips button { padding: 7px 11px; } .centro { inset: 23%; } }`,
};

// ── 5. Ritual de 30 minutos ───────────────────────────────────────────
const PASSOS: [string, string, string, string, string][] = [
  ['Pausar', '1 min', 'Três respirações longas antes de abrir qualquer aba.', '#B14BFF', '#FF4D8D'],
  ['Nomear', '2 min', 'Escreva, em uma palavra, o que você está sentindo agora.', '#FF4D8D', '#FF6A3D'],
  ['Escolher', '2 min', 'Defina a única tarefa que, feita, deixa o dia melhor.', '#FF6A3D', '#FFB23F'],
  ['Focar', '25 min', 'Notificações fora. Só você e a tarefa escolhida.', '#FFB23F', '#2EE6B8'],
  ['Refletir', '2 min', 'O que funcionou? Registre e comemore o avanço.', '#2EE6B8', '#3B82F6'],
];
export const ESP_RITUAL = {
  html: `<section class="ritual">
  <div class="cab revela">
    <p class="kicker">Método Espectro</p>
    <h2>O ritual de <em>30 minutos</em> que troca ansiedade por foco.</h2>
  </div>
  <div class="linha" aria-hidden="true"></div>
  <ol class="passos">
    ${PASSOS.map(([t, d, p, c1, c2], i) => `<li class="revela" style="--c1:${c1}; --c2:${c2}"><span class="n">${i + 1}</span><h3>${t}</h3><p>${p}</p><span class="tempo">${d}</span></li>`).join('\n    ')}
  </ol>
</section>`,
  css: `${BASE}
.ritual { position: relative; padding: clamp(80px, 10cqi, 128px) clamp(24px, 8cqi, 140px); overflow: hidden; background: radial-gradient(90% 120% at 50% 0%, #1B1033 0%, #0B0814 45%, var(--tinta) 80%); color: var(--luz); }
.ritual::before { content: ""; position: absolute; inset: 0; opacity: .08; mix-blend-mode: overlay; background-image: ${GRAO}; pointer-events: none; }
.cab { position: relative; max-width: 820px; margin: 0 auto 56px; text-align: center; }
.kicker { justify-content: center; }
h2 { margin: 18px 0 0; font-size: clamp(34px, 5cqi, 64px); font-weight: 800; line-height: 1.02; letter-spacing: -0.04em; text-wrap: balance; }
h2 em { background: var(--espectro); -webkit-background-clip: text; background-clip: text; color: transparent; font-weight: 500; }
.linha { position: relative; height: 2px; margin: 0 6% 28px; border-radius: 2px; background: var(--espectro); transform-origin: left; box-shadow: 0 0 24px rgba(255,77,141,.6); }
@supports (animation-timeline: view()) { .linha { animation: tracar linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; } }
@keyframes tracar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.passos { position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none; }
.passos li { position: relative; display: flex; flex-direction: column; padding: 28px 24px 26px; border-radius: 26px; background: var(--vidro); box-shadow: inset 0 0 0 1px var(--fio); backdrop-filter: blur(10px); transition: transform .5s var(--suave), box-shadow .5s, background .5s; }
.passos li:hover { transform: translateY(-10px); background: rgba(255,255,255,.07); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c2) 60%, transparent), 0 34px 70px -36px var(--c2); }
.n { font-family: var(--serif); font-size: 64px; font-style: italic; font-weight: 500; line-height: .9; background: linear-gradient(135deg, var(--c1), var(--c2)); -webkit-background-clip: text; background-clip: text; color: transparent; }
h3 { margin: 18px 0 0; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
p { margin: 10px 0 0; color: rgba(244,242,238,.72); font-size: 15px; line-height: 1.55; }
.tempo { align-self: flex-start; margin-top: auto; padding: 6px 12px; border-radius: 999px; background: color-mix(in srgb, var(--c2) 18%, transparent); color: var(--c2); font-size: 13px; font-weight: 700; }
.passos li p { margin-bottom: 22px; }
@container (max-width: 1100px) { .passos { grid-template-columns: repeat(3, minmax(0, 1fr)); } .linha { display: none; } }
@container (max-width: 640px) {
  .passos { grid-template-columns: 1fr; padding-left: 26px; }
  .passos::before { content: ""; position: absolute; left: 8px; top: 12px; bottom: 12px; width: 2px; border-radius: 2px; background: linear-gradient(#B14BFF, #FF4D8D, #FFB23F, #2EE6B8, #3B82F6); }
  .passos li::before { content: ""; position: absolute; left: -24px; top: 34px; width: 14px; height: 14px; border-radius: 50%; background: var(--c2); box-shadow: 0 0 0 4px #0B0814; }
}`,
};

// ── 6. Níveis de evolução (anéis de progresso) ────────────────────────
const NIVEIS: [string, string, number, string][] = [
  ['Consciência', 'Perceber pensamentos, emoções e padrões do dia a dia.', 20, '#B14BFF'],
  ['Regulação', 'Escolher a resposta em vez de reagir no automático.', 40, '#FF4D8D'],
  ['Foco', 'Proteger a atenção para o que realmente importa.', 60, '#FFB23F'],
  ['Hábito', 'Transformar pequenas práticas em rotina consistente.', 80, '#2EE6B8'],
  ['Influência', 'Inspirar pessoas e times a partir do próprio exemplo.', 100, '#3B82F6'],
];
export const ESP_NIVEIS = {
  html: `<section class="niveis">
  <div class="cab revela">
    <p class="kicker">Sua evolução</p>
    <h2>Cinco níveis para <em>liderar a si mesmo.</em></h2>
  </div>
  <ul>
    ${NIVEIS.map(([t, d, p, c], i) => `<li class="revela" style="--p:${p}; --c:${c}">
      <div class="anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="base" cx="60" cy="60" r="52" /><circle class="arco" cx="60" cy="60" r="52" /></svg><span>${p}%</span></div>
      <b>Nível ${i + 1}</b><h3>${t}</h3><p>${d}</p>
    </li>`).join('\n    ')}
  </ul>
</section>`,
  css: `${BASE}
.niveis { padding: 40px 0; color: var(--luz); }
.cab { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 36px; }
h2 { margin: 16px 0 0; max-width: 16ch; font-size: clamp(32px, 4.6cqi, 58px); font-weight: 800; line-height: 1.02; letter-spacing: -0.04em; }
h2 em { background: var(--espectro); -webkit-background-clip: text; background-clip: text; color: transparent; font-weight: 500; }
ul { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; margin: 0; padding: 0; list-style: none; }
li { display: flex; flex-direction: column; padding: 26px; border-radius: 26px; background: var(--grafite); box-shadow: inset 0 0 0 1px var(--fio); transition: transform .5s var(--suave), box-shadow .5s; }
li:hover { transform: translateY(-6px); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 55%, transparent), 0 30px 60px -36px var(--c); }
.anel { position: relative; display: grid; place-items: center; width: 92px; height: 92px; margin-bottom: 20px; }
svg { position: absolute; inset: 0; transform: rotate(-90deg); }
circle { fill: none; stroke-width: 8; }
.base { stroke: rgba(255,255,255,.08); }
.arco { stroke: var(--c); stroke-linecap: round; stroke-dasharray: 326.73; stroke-dashoffset: calc(326.73 * (1 - var(--p) / 100)); filter: drop-shadow(0 0 6px var(--c)); }
@supports (animation-timeline: view()) { .arco { animation: encher linear both; animation-timeline: view(); animation-range: entry 10% cover 45%; } }
@keyframes encher { from { stroke-dashoffset: 326.73; } }
.anel span { font-size: 18px; font-weight: 800; letter-spacing: -0.02em; }
b { color: var(--c); font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
h3 { margin: 8px 0 0; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
p { margin: 8px 0 0; color: rgba(244,242,238,.7); font-size: 15px; line-height: 1.55; }
@container (max-width: 1100px) { ul { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@container (max-width: 700px) { ul { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 440px) { ul { grid-template-columns: 1fr; } }`,
};

// ── 7. Chamada com borda de luz ────────────────────────────────────────
export const ESP_CTA = {
  html: `<section class="cta revela">
  <span class="borda" aria-hidden="true"></span>
  <div class="miolo">
    <span class="halo" aria-hidden="true"></span>
    <p class="kicker">Comece hoje</p>
    <h2>Descubra <em>o seu</em> espectro.</h2>
    <p class="sub">Uma trilha curta por dia. Em uma semana, você já sente a diferença no foco e nas conversas.</p>
    <div class="acoes"><a class="btn" href="/minha-area.html#trilhas">Começar agora <span aria-hidden="true">→</span></a><a class="btn2" href="/minha-area.html#certificados">Ver meus certificados</a></div>
  </div>
</section>`,
  css: `${BASE}
.cta { position: relative; padding: 2px; overflow: hidden; border-radius: 40px; isolation: isolate; }
.borda { position: absolute; inset: -60%; z-index: -1; background: conic-gradient(from 0deg, #B14BFF, #FF4D8D, #FF6A3D, #FFB23F, #2EE6B8, #3B82F6, #B14BFF); animation: girar 9s linear infinite; }
.cta:hover .borda { animation-duration: 3.5s; }
.miolo { position: relative; overflow: hidden; padding: clamp(64px, 9cqi, 112px) clamp(24px, 6cqi, 96px); border-radius: 38px; background: radial-gradient(70% 100% at 50% 0%, #1D1236 0%, #09080F 70%); color: var(--luz); text-align: center; }
.halo { position: absolute; left: 50%; top: -40%; width: 70%; height: 90%; margin-left: -35%; border-radius: 50%; background: radial-gradient(circle, rgba(124,92,255,.55), transparent 70%); filter: blur(40px); animation: pulsar 6s ease-in-out infinite alternate; }
.kicker { justify-content: center; }
h2 { position: relative; margin: 18px 0 0; font-size: clamp(42px, 7cqi, 104px); font-weight: 800; line-height: .95; letter-spacing: -0.05em; }
h2 em { background: var(--espectro); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; font-weight: 500; animation: fluir 8s linear infinite; }
.sub { position: relative; margin: 22px auto 0; max-width: 48ch; color: rgba(244,242,238,.78); font-size: 18px; line-height: 1.6; }
.acoes { position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 38px; }
.btn, .btn2 { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 28px; border-radius: 999px; font-size: 17px; font-weight: 700; text-decoration: none; transition: transform .4s var(--suave), box-shadow .4s, background .3s; }
.btn { background: #fff; color: #07070C; }
.btn span { transition: transform .4s var(--suave); }
.btn:hover { transform: translateY(-3px); box-shadow: 0 24px 60px -20px rgba(124,92,255,.95); }
.btn:hover span { transform: translateX(5px); }
.btn2 { color: #fff; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.3); }
.btn2:hover { background: rgba(255,255,255,.08); }
@keyframes pulsar { to { opacity: .55; transform: scale(1.15); } }`,
};

// ── 8. Rodapé ──────────────────────────────────────────────────────────
export const ESP_RODAPE = {
  html: `<footer class="rodape">
  <span class="luz" aria-hidden="true"></span>
  <div class="topo">
    <p class="marca">Espectro<span>.</span></p>
    <p class="lema">Inteligência emocional, foco e evolução — uma coleção de aprendizagem Lector.</p>
  </div>
  <div class="cols">
    <nav aria-label="Aprender"><h3>Aprender</h3><a href="/minha-area.html#treinamentos">Meus treinamentos</a><a href="/minha-area.html#trilhas">Minhas trilhas</a><a href="/minha-area.html#certificados">Meus certificados</a></nav>
    <nav aria-label="Facetas"><h3>Facetas</h3><a href="/minha-area.html#trilhas">Emoção</a><a href="/minha-area.html#trilhas">Foco</a><a href="/minha-area.html#trilhas">Expansão</a></nav>
    <nav aria-label="Minha área"><h3>Minha área</h3><a href="/minha-area.html#calendario">Calendário</a><a href="/minha-area.html#pontuacoes">Pontuações</a><a href="/minha-area.html#cadastro">Meu cadastro</a></nav>
  </div>
  <div class="base"><span>© 2026 Lector · Coleção Espectro</span><span>Feita no editor de vitrines</span></div>
</footer>`,
  css: `${BASE}
.rodape { position: relative; padding: 80px clamp(24px, 8cqi, 140px) 0; overflow: hidden; background: var(--tinta); color: rgba(244,242,238,.72); }
.luz { position: absolute; left: 0; right: 0; top: 0; height: 2px; background: var(--espectro); background-size: 200% 100%; box-shadow: 0 0 30px rgba(255,77,141,.5); animation: fluir 10s linear infinite; }
.topo { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 18px 40px; }
.marca { margin: 0; color: transparent; font-size: clamp(64px, 13cqi, 200px); font-weight: 800; line-height: .82; letter-spacing: -0.06em; -webkit-text-stroke: 1.5px rgba(244,242,238,.28); transition: -webkit-text-stroke-color .6s; }
.marca span { -webkit-text-stroke: 0; color: #FF4D8D; }
.rodape:hover .marca { -webkit-text-stroke-color: rgba(244,242,238,.6); }
.lema { max-width: 34ch; margin: 0 0 14px; font-size: 16px; line-height: 1.6; }
.cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px; margin-top: 64px; }
h3 { margin: 0 0 14px; color: #fff; font-size: 12.5px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
nav { display: flex; flex-direction: column; gap: 10px; }
a { width: fit-content; color: inherit; font-size: 15px; text-decoration: none; background: linear-gradient(90deg, #FF4D8D, #FFB23F) left bottom / 0 1px no-repeat; transition: color .3s, background-size .4s var(--suave); }
a:hover { color: #fff; background-size: 100% 1px; }
.base { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px; margin-top: 64px; padding: 24px 0 28px; border-top: 1px solid var(--fio); font-size: 13px; color: rgba(244,242,238,.5); }
@container (max-width: 560px) { .cols { grid-template-columns: 1fr 1fr; } .cols nav:last-child { grid-column: 1 / -1; } }`,
};
