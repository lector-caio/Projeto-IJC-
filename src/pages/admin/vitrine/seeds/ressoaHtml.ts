/**
 * Seções HTML+CSS da vitrine "RESSOA — Comunicação & Persuasão de Alto Impacto".
 *
 * Conceito: palavras são objetos físicos. Elas têm peso, volume, eco e deixam marca.
 * Identidade de cartaz editorial: vermelho carmim, creme de papel e tinta preta.
 * - 3D tipográfico: letras extrudadas, cartazes que giram e um túnel de frases em profundidade (Z).
 * - Animações próprias: ondas de som, a caneta vermelha que edita uma frase fraca ao vivo,
 *   post-its que caem e grudam na página, um medidor de volume (VU) que sobe de nível.
 *
 * Shadow DOM isolado + `htmlSeguro.ts`: só HTML/SVG/CSS (sem script). Responsividade via @container.
 */

const BASE = `
  :host, .vh-raiz {
    display: block;
    font-family: 'Inter', 'Plus Jakarta Sans', system-ui, sans-serif;
    color: #15110F;
    background: #F4ECDF;
    -webkit-font-smoothing: antialiased;
  }
  *, *::before, *::after { box-sizing: border-box; }
  .wrap { max-width: 1240px; margin: 0 auto; padding: 0 32px; position: relative; z-index: 2; }
  .serif { font-family: 'Instrument Serif', 'Playfair Display', Georgia, serif; font-weight: 400; }
  .poster { font-family: 'Anton', 'Oswald', 'Montserrat', Impact, sans-serif; font-weight: 400; text-transform: uppercase; letter-spacing: -0.01em; line-height: .86; }
  .red { color: #D7192A; }
  .kicker { font-size: 12px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; display: inline-flex; gap: 12px; align-items: center; }
  .kicker::before { content: '●'; color: #D7192A; font-size: 10px; }
  .paper {
    background-color: #F4ECDF;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  @keyframes rise { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  }
`;

/* ─────────────────────────────────────────────────────────────────────────── */
/* 1. HERO — a palavra que ecoa                                                */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RESSOA_HERO = {
  html: `
<section class="hero paper">
  <div class="ripples" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
  <div class="wrap">
    <header class="top">
      <span class="kicker">Edição nº 01 · Comunicação &amp; Persuasão</span>
      <span class="issue">Lector Originals — 2026</span>
    </header>

    <div class="title-wrap">
      <h1 class="word poster" aria-label="Ressoa">
        <span style="--i:0">R</span><span style="--i:1">E</span><span style="--i:2">S</span><span style="--i:3">S</span><span style="--i:4">O</span><span style="--i:5">A</span>
      </h1>
      <svg class="badge" viewBox="0 0 200 200" aria-hidden="true">
        <defs><path id="rsCircle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
        <circle cx="100" cy="100" r="98" fill="#15110F"/>
        <text><textPath href="#rsCircle">ETHOS · PATHOS · LOGOS · ETHOS · PATHOS · LOGOS · </textPath></text>
        <g class="mic"><rect x="88" y="62" width="24" height="44" rx="12"/><path d="M78 96 a22 22 0 0 0 44 0 M100 118 v18 M86 138 h28"/></g>
      </svg>
    </div>

    <div class="bottom">
      <p class="claim serif">Quem comunica bem não fala mais alto.<br><em>Fala para ficar.</em></p>
      <div class="side">
        <p>Oratória, storytelling, negociação e influência ética — a trilha que transforma o que você pensa no que os outros <b>lembram</b>.</p>
        <a class="btn" href="/minha-area.html#treinamentos">Encontrar minha voz <span aria-hidden="true">→</span></a>
      </div>
    </div>

    <div class="wave" aria-hidden="true">
      <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.hero { position: relative; overflow: hidden; padding: 40px 0 50px; min-height: 760px; }
.ripples { position: absolute; left: 50%; top: 46%; width: 0; height: 0; z-index: 1; }
.ripples i { position: absolute; left: -60px; top: -60px; width: 120px; height: 120px; border-radius: 50%; border: 1.5px solid rgba(215,25,42,.55); animation: ripple 7.5s cubic-bezier(.2,.6,.3,1) infinite; }
.ripples i:nth-child(2) { animation-delay: 1.5s; } .ripples i:nth-child(3) { animation-delay: 3s; } .ripples i:nth-child(4) { animation-delay: 4.5s; } .ripples i:nth-child(5) { animation-delay: 6s; }
@keyframes ripple { from { transform: scale(.4); opacity: 1; } to { transform: scale(14); opacity: 0; } }
.top { display: flex; justify-content: space-between; align-items: center; padding-bottom: 16px; border-bottom: 2px solid #15110F; font-size: 12px; }
.issue { font-weight: 600; letter-spacing: .08em; text-transform: uppercase; }
.title-wrap { position: relative; perspective: 1400px; margin: 34px 0 6px; }
.word {
  margin: 0; display: flex; justify-content: center; gap: .01em;
  font-size: clamp(6rem, 25cqi, 22rem); color: #D7192A; transform-style: preserve-3d;
  animation: tilt 10s ease-in-out infinite alternate;
}
@keyframes tilt { from { transform: rotateX(14deg) rotateY(-12deg); } to { transform: rotateX(4deg) rotateY(12deg); } }
.word span {
  display: inline-block;
  text-shadow: 1px 1px 0 #A9101E, 2px 2px 0 #A9101E, 3px 3px 0 #A9101E, 4px 4px 0 #A9101E, 5px 5px 0 #9A0E1B, 6px 6px 0 #8E0E18, 7px 7px 0 #8E0E18, 8px 8px 0 #7E0C15, 9px 9px 0 #700B13, 10px 10px 0 #650A11, 14px 24px 30px rgba(21,17,15,.35);
  animation: letterIn 1s calc(var(--i) * .08s) cubic-bezier(.2,1.4,.4,1) both, bob 4s calc(var(--i) * .25s) ease-in-out infinite;
}
@keyframes letterIn { from { opacity: 0; transform: translateY(40%) rotateX(-80deg); } }
@keyframes bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -2.2%; } }
.badge { position: absolute; right: 2%; top: -12%; width: clamp(110px, 15cqi, 190px); animation: spin 22s linear infinite; z-index: 3; filter: drop-shadow(0 10px 20px rgba(0,0,0,.25)); }
.badge text { fill: #F4ECDF; font: 700 15px 'Inter', sans-serif; letter-spacing: 4px; }
.badge .mic { animation: spin 22s linear infinite reverse; transform-origin: 100px 100px; }
.badge .mic rect { fill: #D7192A; }
.badge .mic path { fill: none; stroke: #F4ECDF; stroke-width: 5; stroke-linecap: round; }
@keyframes spin { to { transform: rotate(360deg); } }
.bottom { display: grid; grid-template-columns: 1.3fr 1fr; gap: 40px; align-items: end; margin-top: 22px; }
.claim { font-size: clamp(2rem, 4.4cqi, 3.7rem); line-height: 1.02; margin: 0; letter-spacing: -0.01em; animation: rise 1s .7s both; }
.claim em { color: #D7192A; }
.side { animation: rise 1s .9s both; }
.side p { margin: 0 0 22px; font-size: 1.05rem; line-height: 1.6; color: #4D433D; }
.side b { color: #15110F; background: linear-gradient(transparent 60%, rgba(215,25,42,.25) 60%); }
.btn {
  display: inline-flex; align-items: center; gap: 14px; text-decoration: none; color: #F4ECDF; background: #15110F;
  padding: 17px 26px; border-radius: 99px; font-weight: 700; font-size: 15px; transition: gap .3s, background .3s;
}
.btn:hover { gap: 24px; background: #D7192A; }
.wave { display: flex; align-items: center; gap: 4px; height: 70px; margin-top: 48px; }
.wave i { flex: 1; height: 100%; background: #15110F; border-radius: 3px; transform-origin: center; animation: eq 1.3s ease-in-out infinite alternate; }
.wave i:nth-child(3n) { animation-duration: .9s; background: #D7192A; }
.wave i:nth-child(4n) { animation-duration: 1.7s; }
.wave i:nth-child(5n+1) { animation-delay: -.6s; }
.wave i:nth-child(7n) { animation-delay: -1.1s; }
@keyframes eq { from { transform: scaleY(.08); } to { transform: scaleY(1); } }
@container (max-width: 820px) {
  .hero { min-height: 0; }
  .bottom { grid-template-columns: 1fr; gap: 24px; }
  .issue { display: none; }
  .badge { top: -30%; }
}
@container (max-width: 520px) {
  .wrap { padding: 0 18px; }
  .word span { text-shadow: 1px 1px 0 #A9101E, 2px 2px 0 #A9101E, 3px 3px 0 #8E0E18, 4px 4px 0 #8E0E18, 5px 5px 0 #700B13, 8px 14px 18px rgba(21,17,15,.3); }
  .badge { width: 74px; top: -46%; right: -6px; }
  .title-wrap { margin-top: 46px; }
  .w2::before { display: none; }
  .wave { height: 44px; gap: 3px; }
  .wave i:nth-child(n+30) { display: none; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 2. A EDIÇÃO QUE PERSUADE — caneta vermelha + post-its                        */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RESSOA_EDICAO = {
  html: `
<section class="edit">
  <div class="wrap grid">
    <div class="intro">
      <span class="kicker">A edição que persuade</span>
      <h2 class="h serif">Toda frase forte<br>já foi uma frase <em>fraca</em>.</h2>
      <p>Observe a caneta trabalhar. Persuadir não é enfeitar: é cortar a dúvida, trocar o vago pelo concreto e colocar quem escuta no centro da mensagem.</p>
      <ul class="rules">
        <li><b>01</b> Corte o “eu acho”.</li>
        <li><b>02</b> Troque adjetivos por números.</li>
        <li><b>03</b> Fale do benefício, não do recurso.</li>
      </ul>
    </div>

    <div class="desk">
      <div class="sheet paper">
        <span class="ln">rascunho_v1 · apresentação de segunda</span>
        <p class="weak">
          <span class="w1">Eu acho que talvez</span> a nova proposta
          <span class="w2">seja bem interessante</span> e
          <span class="w3">possa ajudar um pouco</span> a equipe.
        </p>
        <p class="strong serif">A nova proposta corta <mark>30% do retrabalho</mark> da equipe já no primeiro mês.</p>
      </div>
      <div class="postit p-a"><span>Regra de ouro</span>A primeira frase decide se vão ouvir a segunda.</div>
      <div class="postit p-b"><span>lembrete</span>Pausa também é argumento.</div>
      <i class="tape" aria-hidden="true"></i>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.edit { background: #15110F; color: #F4ECDF; padding: 130px 0; overflow: hidden; }
.grid { display: grid; grid-template-columns: .85fr 1.15fr; gap: 64px; align-items: center; }
.h { font-size: clamp(2.6rem, 5.6cqi, 4.8rem); line-height: .98; margin: 20px 0 22px; letter-spacing: -0.01em; }
.h em { color: #D7192A; }
.intro p { color: #B9ADA2; line-height: 1.65; font-size: 1.04rem; max-width: 460px; }
.rules { list-style: none; padding: 0; margin: 30px 0 0; display: grid; gap: 0; }
.rules li { padding: 16px 0; border-top: 1px solid #3A322D; font-size: 1.15rem; display: flex; gap: 18px; align-items: baseline; }
.rules b { color: #D7192A; font-size: 12px; letter-spacing: .1em; }
.desk { position: relative; padding: 40px 30px 70px; }
.sheet {
  position: relative; color: #15110F; border-radius: 4px; padding: 40px 44px 46px; transform: rotate(-1.6deg);
  box-shadow: 0 1px 0 #DCCFBC, 0 3px 0 #E8DCCA, 0 4px 0 #CDBFA9, 0 40px 60px -20px rgba(0,0,0,.7);
}
.ln { display: block; font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: #9A8B7E; margin-bottom: 22px; }
.weak { position: relative; z-index: 1; font-size: clamp(1.25rem, 2.4cqi, 1.75rem); line-height: 2.2; margin: 12px 0 0; color: #5D524B; }
.w1, .w2, .w3 { position: relative; display: inline-block; white-space: nowrap; }
.w1, .w3 {
  background: linear-gradient(#D7192A, #D7192A) no-repeat 0 58% / 0% 3px;
  animation: strike 12s infinite;
}
.w3 { animation-delay: 1.6s; }
@keyframes strike { 0% { background-size: 0% 3px; color: #5D524B; } 8%, 88% { background-size: 100% 3px; color: #A69A90; } 96%, 100% { background-size: 100% 3px; color: #5D524B; opacity: .8; } }
.w2::after {
  content: ''; position: absolute; left: -10px; right: -10px; top: -6px; bottom: -6px; pointer-events: none;
  background: no-repeat center/100% 100% url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 60' preserveAspectRatio='none'%3E%3Cpath d='M30 8 C 80 0, 170 2, 192 22 C 206 40, 150 56, 96 56 C 40 56, 2 48, 6 30 C 9 16, 40 8, 70 6' fill='none' stroke='%23D7192A' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E");
  clip-path: inset(0 100% 0 0); animation: circ 12s .8s infinite;
}
@keyframes circ { 0% { clip-path: inset(0 100% 0 0); } 8%, 88% { clip-path: inset(0 0 0 0); } 96%, 100% { clip-path: inset(0 0 0 0); opacity: 0; } }
.w1::before, .w2::before {
  position: absolute; left: 30%; bottom: 100%; white-space: nowrap; font-family: 'Caveat', 'Instrument Serif', cursive; color: #D7192A;
  font-size: 1.45rem; line-height: 1; transform: rotate(-5deg); opacity: 0; animation: noteIn 12s infinite;
}
.w1::before { content: 'corta a dúvida!'; animation-delay: .6s; }
.w2::before { content: '← vago? use número'; left: calc(100% + 2.4em); bottom: auto; top: 18%; transform: rotate(-3deg); animation-delay: 2.2s; }
@keyframes noteIn { 0% { opacity: 0; translate: 0 6px; } 6%, 88% { opacity: 1; translate: 0 0; } 96%, 100% { opacity: 0; } }
.strong { margin: 34px 0 0; font-size: clamp(1.7rem, 3.4cqi, 2.6rem); line-height: 1.1; color: #15110F; clip-path: inset(0 100% 0 0); animation: reveal 12s infinite; }
.strong mark { background: none; color: #D7192A; background-image: linear-gradient(transparent 62%, rgba(215,25,42,.2) 62%); }
@keyframes reveal { 0%, 30% { clip-path: inset(0 100% 0 0); } 46%, 90% { clip-path: inset(0 0 0 0); } 98%, 100% { clip-path: inset(0 0 0 0); opacity: 0; } }
/* Post-its que caem e grudam */
.postit {
  position: absolute; width: 210px; padding: 22px 20px 26px; font-family: 'Caveat', 'Instrument Serif', cursive; font-size: 1.55rem; line-height: 1.12;
  color: #2A1F12; background: linear-gradient(170deg, #FFF3A0, #FFE45C 70%, #F6D63D);
  box-shadow: 0 2px 2px rgba(0,0,0,.15), 0 18px 24px -10px rgba(0,0,0,.45);
  clip-path: polygon(0 0, 100% 0, 100% 86%, 88% 100%, 0 100%);
  z-index: 4; transform-origin: 50% 0%;
}
.postit::after { content: ''; position: absolute; right: 0; bottom: 0; width: 12%; height: 14%; background: linear-gradient(135deg, #E9C82A 50%, transparent 50%); filter: brightness(.9); }
.postit span { display: block; font-family: 'Inter', sans-serif; font-size: 10px; letter-spacing: .18em; text-transform: uppercase; font-weight: 700; color: #8A6C12; margin-bottom: 8px; }
.p-a { right: -6px; bottom: -6px; --r: 4deg; animation: stick 1.4s .2s cubic-bezier(.2,.8,.3,1) both; }
.p-b { left: -14px; top: -6px; width: 170px; font-size: 1.35rem; background: linear-gradient(170deg, #FFD3D7, #FFB5BC 70%, #FF9EA7); --r: -7deg; animation: stick 1.4s .5s cubic-bezier(.2,.8,.3,1) both; }
.p-b::after { background: linear-gradient(135deg, #F08791 50%, transparent 50%); }
@keyframes stick {
  0% { opacity: 0; transform: translate(60px, -160px) rotate(calc(var(--r) + 24deg)) scale(1.25); box-shadow: 0 60px 60px -10px rgba(0,0,0,.25); }
  60% { opacity: 1; transform: translate(0, 4px) rotate(calc(var(--r) - 2deg)) scale(1); }
  75% { transform: translate(0, 0) rotate(calc(var(--r) + 1deg)) scaleY(.97); }
  100% { opacity: 1; transform: rotate(var(--r)); }
}
@supports (animation-timeline: view()) {
  .p-a, .p-b { animation-timeline: view(); animation-range: entry 30% cover 45%; animation-delay: 0s; animation-duration: auto; }
}
.postit:hover { animation: none; opacity: 1; transform: rotate(0deg) translateY(-6px) scale(1.04); transition: transform .3s; }
.tape { position: absolute; left: 46%; top: 20px; width: 110px; height: 30px; background: rgba(255,255,255,.35); transform: rotate(-4deg); backdrop-filter: blur(1px); z-index: 3; box-shadow: 0 1px 2px rgba(0,0,0,.1); }
@container (max-width: 940px) {
  .grid { grid-template-columns: 1fr; gap: 30px; }
}
@container (max-width: 560px) {
  .edit { padding: 80px 0; }
  .wrap { padding: 0 18px; }
  .desk { padding: 46px 0 120px; }
  .sheet { padding: 30px 22px 34px; }
  .p-a { right: 4px; bottom: 0; width: 180px; font-size: 1.3rem; }
  .p-b { left: 4px; top: -6px; width: 150px; font-size: 1.15rem; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 3. ETHOS · PATHOS · LOGOS — três cartazes que giram em 3D                   */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RESSOA_TRIADE = {
  html: `
<section class="triad paper">
  <div class="wrap">
    <div class="head">
      <span class="kicker">Os três pilares · 2.400 anos depois</span>
      <h2 class="h poster">Credibilidade.<br><span class="red">Emoção.</span> Lógica.</h2>
      <p>Passe o cursor (ou toque) em cada cartaz e descubra o módulo por trás de cada pilar da persuasão.</p>
    </div>
    <div class="cards">
      <article class="card c1" tabindex="0">
        <div class="in">
          <div class="face front">
            <span class="num">I</span>
            <svg viewBox="0 0 120 140" class="glyph" aria-hidden="true"><path d="M60 8 L108 26 V70 C108 104 86 124 60 134 C34 124 12 104 12 70 V26 Z"/><path class="tk" d="M38 70 l16 16 l30 -34"/></svg>
            <h3 class="poster">ETHOS</h3>
            <p class="serif">quem fala</p>
          </div>
          <div class="face back">
            <span class="mod">Módulo 01 · 6h</span>
            <h4 class="serif">Presença &amp; Credibilidade</h4>
            <ul><li>Postura, voz e silêncio</li><li>Autoridade sem arrogância</li><li>Primeira impressão em 7 segundos</li><li>Coerência entre fala e gesto</li></ul>
          </div>
        </div>
      </article>
      <article class="card c2" tabindex="0">
        <div class="in">
          <div class="face front">
            <span class="num">II</span>
            <svg viewBox="0 0 120 140" class="glyph" aria-hidden="true"><path d="M60 124 C 20 96, 6 70, 10 46 C 14 22, 44 14, 60 38 C 76 14, 106 22, 110 46 C 114 70, 100 96, 60 124 Z"/><path class="tk" d="M18 70 H44 L52 52 L64 92 L74 64 L80 70 H104"/></svg>
            <h3 class="poster">PATHOS</h3>
            <p class="serif">quem ouve</p>
          </div>
          <div class="face back">
            <span class="mod">Módulo 02 · 8h</span>
            <h4 class="serif">Storytelling &amp; Emoção</h4>
            <ul><li>A estrutura de uma boa história</li><li>Empatia e escuta ativa</li><li>Metáforas que ficam</li><li>Ética da influência</li></ul>
          </div>
        </div>
      </article>
      <article class="card c3" tabindex="0">
        <div class="in">
          <div class="face front">
            <span class="num">III</span>
            <svg viewBox="0 0 120 140" class="glyph" aria-hidden="true"><path d="M60 10 L110 100 H10 Z"/><circle class="tk" cx="60" cy="72" r="18"/></svg>
            <h3 class="poster">LOGOS</h3>
            <p class="serif">o que se diz</p>
          </div>
          <div class="face back">
            <span class="mod">Módulo 03 · 7h</span>
            <h4 class="serif">Argumentação &amp; Negociação</h4>
            <ul><li>Pirâmide de Minto: conclusão primeiro</li><li>Dados que contam histórias</li><li>Responder objeções</li><li>Fechamento ganha-ganha</li></ul>
          </div>
        </div>
      </article>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.triad { padding: 130px 0; }
.head { display: grid; grid-template-columns: 1.4fr 1fr; gap: 40px; align-items: end; margin-bottom: 64px; }
.head .kicker { grid-column: 1 / -1; }
.h { margin: 0; font-size: clamp(3.2rem, 8.4cqi, 7.4rem); line-height: .94; }
.head p { margin: 0; color: #4D433D; line-height: 1.6; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; perspective: 1600px; }
.card { height: 520px; outline: none; }
.in { position: relative; height: 100%; transform-style: preserve-3d; transition: transform 1s cubic-bezier(.3,1.2,.4,1); }
.card:hover .in, .card:focus .in, .card:focus-within .in { transform: rotateY(180deg); }
.c2 .in { transition-delay: .05s; }
.face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border-radius: 6px; padding: 30px; display: flex; flex-direction: column; overflow: hidden; }
.front { background: #D7192A; color: #F4ECDF; box-shadow: 0 30px 50px -24px rgba(110,10,18,.7); }
.c2 .front { background: #15110F; }
.c3 .front { background: #F4ECDF; color: #15110F; box-shadow: inset 0 0 0 2px #15110F, 0 30px 50px -24px rgba(21,17,15,.5); }
.front::before { content: ''; position: absolute; inset: 14px; border: 1px solid currentColor; opacity: .35; border-radius: 3px; pointer-events: none; }
.num { font-family: 'Instrument Serif', Georgia, serif; font-size: 1.6rem; }
.glyph { width: 46%; margin: auto auto 10px; overflow: visible; animation: float 5s ease-in-out infinite; }
.c2 .glyph { animation-delay: -1.6s; } .c3 .glyph { animation-delay: -3.2s; }
@keyframes float { 50% { transform: translateY(-10px) rotate(-3deg); } }
.glyph path, .glyph circle { fill: none; stroke: currentColor; stroke-width: 3; stroke-linejoin: round; }
.glyph .tk { stroke: #FFD166; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 200; stroke-dashoffset: 200; animation: tick 4s infinite; }
.c3 .glyph .tk { stroke: #D7192A; }
@keyframes tick { 30%, 80% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -200; } }
.front h3 { margin: auto 0 0; font-size: clamp(3.4rem, 7cqi, 6rem); }
.front p { margin: 2px 0 0; font-size: 1.6rem; font-style: italic; opacity: .8; }
.back { transform: rotateY(180deg); background: #F4ECDF; color: #15110F; box-shadow: inset 0 0 0 2px #15110F; }
.c1 .back { background: #FFE9E3; } .c2 .back { background: #EFE6D8; } .c3 .back { background: #FFF6D6; }
.mod { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; font-weight: 700; color: #D7192A; }
.back h4 { font-size: 2.4rem; line-height: 1; margin: 16px 0 20px; }
.back ul { list-style: none; padding: 0; margin: auto 0 0; }
.back li { padding: 13px 0; border-top: 1px solid rgba(21,17,15,.2); font-size: 1rem; }
.back li::before { content: '→ '; color: #D7192A; font-weight: 700; }
@media (hover: none) {
  .in { animation: autoFlip 9s cubic-bezier(.6,0,.3,1) infinite; }
  .c2 .in { animation-delay: 3s; } .c3 .in { animation-delay: 6s; }
  @keyframes autoFlip { 0%, 40% { transform: none; } 50%, 90% { transform: rotateY(180deg); } 100% { transform: rotateY(360deg); } }
}
@container (max-width: 900px) {
  .head { grid-template-columns: 1fr; gap: 18px; }
  .cards { grid-template-columns: 1fr; max-width: 440px; margin: 0 auto; }
  .card { height: 440px; }
}
@container (max-width: 520px) {
  .triad { padding: 80px 0; }
  .wrap { padding: 0 18px; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 4. TÚNEL DE FRASES — palavras que vêm da profundidade até você              */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RESSOA_TUNEL = {
  html: `
<section class="tunnel">
  <div class="rings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <div class="space" aria-hidden="true">
    <span class="f f1 poster">Clareza é gentileza.</span>
    <span class="f f2 serif">Quem pergunta, conduz.</span>
    <span class="f f3 poster">História vence estatística.</span>
    <span class="f f4 serif">Silêncio também comunica.</span>
    <span class="f f5 poster">Menos slides. Mais você.</span>
    <span class="f f6 serif">Escute para ser ouvido.</span>
  </div>
  <div class="wrap center">
    <span class="kicker">Frases para levar no bolso</span>
    <p class="big serif">Palavras certas atravessam<br>a sala — e o <em>tempo</em>.</p>
    <p class="small">Seis princípios que guiam todos os módulos da trilha.</p>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.tunnel { position: relative; overflow: hidden; height: 720px; background: radial-gradient(ellipse at center, #E0283A 0%, #B3121F 45%, #5E0910 100%); color: #F4ECDF; display: grid; place-items: center; perspective: 900px; }
.rings { position: absolute; inset: 0; display: grid; place-items: center; transform-style: preserve-3d; }
.rings i { position: absolute; width: 360px; height: 220px; border: 1px solid rgba(244,236,223,.28); border-radius: 8px; animation: zoom 9s linear infinite; }
.rings i:nth-child(2) { animation-delay: -1.5s; } .rings i:nth-child(3) { animation-delay: -3s; } .rings i:nth-child(4) { animation-delay: -4.5s; } .rings i:nth-child(5) { animation-delay: -6s; } .rings i:nth-child(6) { animation-delay: -7.5s; }
@keyframes zoom { from { transform: translateZ(-1600px); opacity: 0; } 20% { opacity: 1; } to { transform: translateZ(700px); opacity: 0; } }
.space { position: absolute; inset: 0; transform-style: preserve-3d; }
.f { position: absolute; left: 50%; top: 50%; white-space: nowrap; font-size: clamp(2rem, 5cqi, 4.2rem); opacity: 0; animation: fly 18s cubic-bezier(.4,0,.8,1) infinite; text-shadow: 0 10px 30px rgba(60,0,6,.5); }
.f.serif { font-style: italic; }
.f1 { --x: -135%; --y: -520%; animation-delay: 0s; }
.f2 { --x: 30%; --y: 430%; animation-delay: -3s; }
.f3 { --x: -170%; --y: 330%; animation-delay: -6s; }
.f4 { --x: 40%; --y: -560%; animation-delay: -9s; }
.f5 { --x: -60%; --y: 600%; animation-delay: -12s; }
.f6 { --x: 70%; --y: -330%; animation-delay: -15s; }
@keyframes fly {
  0% { transform: translate(var(--x), var(--y)) translateZ(-2400px); opacity: 0; }
  25% { opacity: .75; }
  75% { opacity: .9; }
  100% { transform: translate(var(--x), var(--y)) translateZ(520px); opacity: 0; }
}
.tunnel::after { content: ''; position: absolute; left: 50%; top: 50%; width: min(980px, 92%); height: 340px; transform: translate(-50%, -50%); background: radial-gradient(closest-side, rgba(110,8,16,.75), transparent); z-index: 4; pointer-events: none; }
.center { text-align: center; z-index: 6; transform: translateZ(0); }
.center .kicker::before { color: #FFD166; }
.big { font-size: clamp(2.4rem, 6cqi, 5.4rem); line-height: 1; margin: 22px 0 16px; text-shadow: 0 8px 40px rgba(60,0,6,.6); }
.big em { color: #FFD166; }
.small { opacity: .8; margin: 0; }
@container (max-width: 620px) {
  .tunnel { height: 560px; }
  .rings i { width: 220px; height: 150px; }
  .f { font-size: 1.6rem; }
  .f3 { --x: -90%; } .f1 { --x: -60%; } .f2 { --x: -20%; } .f4 { --x: -30%; } .f6 { --x: -10%; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 5. A ESCALA DA VOZ — medidor de volume com 5 níveis                         */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RESSOA_ESCALA = {
  html: `
<section class="scale paper">
  <div class="wrap">
    <div class="head">
      <span class="kicker">A escala da voz</span>
      <h2 class="h serif">Do sussurro<br>ao <em>palco</em>.</h2>
      <p>Cinco níveis, uma jornada. Cada nível destrava o seguinte — e o seu volume de influência sobe junto.</p>
    </div>
    <div class="meter">
      <div class="lv v1"><div class="col"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="db">-40 dB</span><b>Clareza</b><small>Organizar ideias e falar sem rodeios.</small></div>
      <div class="lv v2"><div class="col"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="db">-24 dB</span><b>Presença</b><small>Voz, corpo e olhar a seu favor.</small></div>
      <div class="lv v3"><div class="col"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="db">-12 dB</span><b>Narrativa</b><small>Histórias que fazem lembrar.</small></div>
      <div class="lv v4"><div class="col"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="db">-6 dB</span><b>Influência</b><small>Negociar e conduzir decisões.</small></div>
      <div class="lv v5"><div class="col"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="db">0 dB</span><b>Liderança</b><small>Inspirar times e auditórios.</small></div>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.scale { padding: 130px 0; border-top: 2px solid #15110F; }
.head { display: grid; grid-template-columns: auto 1fr; gap: 10px 60px; align-items: end; margin-bottom: 60px; }
.head .kicker { grid-column: 1 / -1; }
.h { font-size: clamp(3rem, 7cqi, 6rem); line-height: .92; margin: 0; }
.h em { color: #D7192A; }
.head p { color: #4D433D; max-width: 420px; margin: 0; line-height: 1.6; justify-self: end; }
.meter { display: grid; grid-template-columns: repeat(5, 1fr); gap: 18px; align-items: end; }
.lv { display: flex; flex-direction: column; gap: 6px; }
.col { display: flex; flex-direction: column-reverse; gap: 5px; height: 300px; justify-content: flex-start; }
.col i { height: 24px; border-radius: 3px; background: rgba(21,17,15,.06); --on: #15110F; transition: background .3s; }
.col i:nth-child(n+7) { --on: #E8A33B; } .col i:nth-child(n+9) { --on: #D7192A; }
.v1 .col i:nth-child(-n+2), .v2 .col i:nth-child(-n+4), .v3 .col i:nth-child(-n+6), .v4 .col i:nth-child(-n+8), .v5 .col i { background: var(--on); }
.v1 .col i:nth-child(2), .v2 .col i:nth-child(4), .v3 .col i:nth-child(6), .v4 .col i:nth-child(8), .v5 .col i:nth-child(10) { animation: peak 1.1s ease-in-out infinite alternate; }
.v1 .col i:nth-child(3), .v2 .col i:nth-child(5), .v3 .col i:nth-child(7), .v4 .col i:nth-child(9) { animation: ghost 1.1s ease-in-out infinite alternate; }
@keyframes peak { from { opacity: 1; } to { opacity: .35; } }
@keyframes ghost { from { background: rgba(21,17,15,.06); } to { background: color-mix(in srgb, var(--on) 35%, transparent); } }
.lv:hover .col i { background: var(--on); transition: background .2s; }
.db { font-size: 11px; font-weight: 700; letter-spacing: .1em; color: #9A8B7E; margin-top: 10px; }
.lv b { font-family: 'Anton', 'Oswald', Impact, sans-serif; font-weight: 400; text-transform: uppercase; font-size: clamp(1.4rem, 2.6cqi, 2.2rem); line-height: 1; }
.v5 b { color: #D7192A; }
.lv small { color: #4D433D; font-size: .92rem; line-height: 1.45; }
@supports (animation-timeline: view()) {
  .lv { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% cover 35%; }
  .v2 { animation-range: entry 18% cover 40%; } .v3 { animation-range: entry 26% cover 45%; } .v4 { animation-range: entry 34% cover 50%; } .v5 { animation-range: entry 42% cover 55%; }
}
@container (max-width: 860px) {
  .head { grid-template-columns: 1fr; }
  .head p { justify-self: start; }
  .meter { grid-template-columns: 1fr; gap: 22px; }
  .lv { display: grid; grid-template-columns: 1fr; }
  .col { flex-direction: row; height: 26px; }
  .col i { flex: 1; height: 100%; }
}
@container (max-width: 520px) {
  .scale { padding: 80px 0; }
  .wrap { padding: 0 18px; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 6. NO AR — fechamento                                                       */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RESSOA_NOAR = {
  html: `
<section class="onair">
  <div class="marq poster" aria-hidden="true">
    <div class="row r1"><span>INFLUENCIE</span><span class="o">INSPIRE</span><span>CONVENÇA</span><span class="o">CONECTE</span><span>INFLUENCIE</span><span class="o">INSPIRE</span><span>CONVENÇA</span><span class="o">CONECTE</span></div>
  </div>
  <div class="wrap center">
    <div class="sign poster"><i></i>NO AR</div>
    <h2 class="h serif">O microfone<br>é <em>seu</em>.</h2>
    <p>21 horas de trilha · 3 módulos · laboratórios práticos com gravação e feedback · certificado Lector.</p>
    <a class="btn" href="/minha-area.html#treinamentos">Subir ao palco <span aria-hidden="true">→</span></a>
  </div>
  <div class="marq poster" aria-hidden="true">
    <div class="row r2"><span class="o">PRESENÇA</span><span>NARRATIVA</span><span class="o">ARGUMENTO</span><span>VOZ</span><span class="o">PRESENÇA</span><span>NARRATIVA</span><span class="o">ARGUMENTO</span><span>VOZ</span></div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.onair { background: #15110F; color: #F4ECDF; padding: 40px 0; overflow: hidden; }
.marq { overflow: hidden; padding: 10px 0; }
.row { display: flex; gap: 50px; width: max-content; animation: slide 30s linear infinite; }
.r2 { animation-direction: reverse; }
.row span { font-size: clamp(3rem, 9cqi, 8rem); color: #D7192A; }
.row .o { color: transparent; -webkit-text-stroke: 1.5px #F4ECDF; }
@keyframes slide { to { transform: translateX(-50%); } }
.center { text-align: center; padding: 90px 32px; }
.sign {
  display: inline-flex; align-items: center; gap: 14px; font-size: 2rem; letter-spacing: .08em; padding: 12px 26px; border-radius: 10px;
  border: 2px solid #FF3B4E; color: #FF6B78; text-shadow: 0 0 12px #FF3B4E, 0 0 32px #FF3B4E;
  box-shadow: 0 0 22px rgba(255,59,78,.6), inset 0 0 22px rgba(255,59,78,.35); animation: flick 5s infinite;
}
.sign i { width: 14px; height: 14px; border-radius: 50%; background: #FF3B4E; box-shadow: 0 0 14px #FF3B4E; animation: rec 1.2s steps(1) infinite; }
@keyframes rec { 50% { opacity: .2; } }
@keyframes flick { 0%, 6%, 9%, 100% { opacity: 1; } 7%, 8.5% { opacity: .35; } 52% { opacity: 1; } 53% { opacity: .6; } 54% { opacity: 1; } }
.h { font-size: clamp(3.4rem, 9cqi, 8rem); line-height: .9; margin: 34px 0 20px; }
.h em { color: #D7192A; }
.center p { color: #B9ADA2; max-width: 560px; margin: 0 auto 32px; line-height: 1.6; }
.btn { display: inline-flex; gap: 14px; align-items: center; background: #D7192A; color: #F4ECDF; text-decoration: none; padding: 18px 30px; border-radius: 99px; font-weight: 700; font-size: 16px; transition: gap .3s, transform .3s; box-shadow: 0 16px 40px -12px rgba(215,25,42,.8); }
.btn:hover { gap: 26px; transform: scale(1.04); }
@container (max-width: 520px) {
  .center { padding: 60px 18px; }
  .sign { font-size: 1.4rem; }
}
  `.trim(),
};
