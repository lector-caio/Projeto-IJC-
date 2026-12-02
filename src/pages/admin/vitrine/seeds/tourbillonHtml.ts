/**
 * Seções HTML+CSS da vitrine "TOURBILLON — A Alta Relojoaria do Tempo".
 *
 * Conceito: gestão do tempo e alta performance executiva tratadas como alta relojoaria.
 * O tempo é o único luxo que não se compra — então cada módulo é uma "complicação" de um calibre.
 * Identidade: verde-noite profundo, ouro champanhe e marfim; serifas finas e versaletes espaçados.
 * - 3D como protagonista: um movimento mecânico inclinado, com engrenagens em proporção real,
 *   balanço oscilando e reflexo de luz passando pelo mostrador guilhochê.
 * - Animações próprias: ponteiros, fase da lua, reserva de marcha, um calibre de 24h que
 *   percorre o dia e um selo de lacre que carimba o certificado.
 *
 * Shadow DOM isolado + `htmlSeguro.ts`: só HTML/SVG/CSS. Responsividade via @container.
 */

const BASE = `
  :host, .vh-raiz {
    display: block;
    font-family: 'Montserrat', 'Inter', system-ui, sans-serif;
    color: #F3EBDD;
    background: #0A1A16;
    -webkit-font-smoothing: antialiased;
  }
  *, *::before, *::after { box-sizing: border-box; }
  .wrap { max-width: 1200px; margin: 0 auto; padding: 0 32px; position: relative; z-index: 2; }
  .serif { font-family: 'Cormorant Garamond', 'Playfair Display', Georgia, serif; font-weight: 500; }
  .caps { font-size: 11px; letter-spacing: .38em; text-transform: uppercase; font-weight: 500; color: #C9A96E; }
  .gold { color: #D9BC82; }
  .gold-text { background: linear-gradient(100deg, #A88449 0%, #F2DFB0 30%, #C9A96E 50%, #F7E9C4 70%, #A88449 100%); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: sheen 8s linear infinite; }
  @keyframes sheen { to { background-position: -200% 0; } }
  .rule { display: flex; align-items: center; gap: 16px; justify-content: center; }
  .rule::before, .rule::after { content: ''; height: 1px; width: 60px; background: linear-gradient(90deg, transparent, #C9A96E); }
  .rule::after { transform: scaleX(-1); }
  @keyframes rise { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes spinR { to { transform: rotate(-360deg); } }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  }
`;

/* ─────────────────────────────────────────────────────────────────────────── */
/* 1. HERO — o movimento mecânico em 3D                                        */
/* ─────────────────────────────────────────────────────────────────────────── */
export const TOURBILLON_HERO = {
  html: `
<section class="hero">
  <div class="glow" aria-hidden="true"></div>
  <div class="wrap">
    <div class="top"><span class="caps">Calibre L-24</span><span class="caps">Edição Executiva · Nº 001/250</span></div>

    <div class="watch-stage" aria-label="Um movimento de relógio mecânico em funcionamento">
      <div class="watch">
        <div class="case"></div>
        <div class="dial">
          <div class="guilloche"></div>
          <svg class="movement" viewBox="-200 -200 400 400" aria-hidden="true">
            <!-- índices -->
            <g class="idx">
              <line x1="0" y1="-178" x2="0" y2="-150"/><line x1="0" y1="178" x2="0" y2="150"/><line x1="-178" y1="0" x2="-150" y2="0"/><line x1="178" y1="0" x2="150" y2="0"/>
              <g class="minor"><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(30)"/><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(60)"/><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(120)"/><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(150)"/><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(210)"/><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(240)"/><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(300)"/><line x1="0" y1="-178" x2="0" y2="-164" transform="rotate(330)"/></g>
            </g>
            <!-- engrenagens (dentes = traço tracejado) -->
            <g class="gear g1"><circle r="92" class="teeth"/><circle r="84" class="body"/><circle r="70" class="ring"/><path class="spk" d="M0 -70 V70 M-70 0 H70 M-49 -49 L49 49 M49 -49 L-49 49"/><circle r="14" class="hub"/></g>
            <g class="gear g2"><circle r="54" class="teeth"/><circle r="47" class="body"/><path class="spk" d="M0 -40 V40 M-40 0 H40"/><circle r="9" class="hub"/></g>
            <g class="gear g3"><circle r="40" class="teeth"/><circle r="34" class="body"/><path class="spk" d="M0 -28 V28 M-24 -14 L24 14 M24 -14 L-24 14"/><circle r="7" class="hub"/></g>
            <g class="gear g4"><circle r="30" class="teeth"/><circle r="25" class="body"/><circle r="6" class="hub"/></g>
            <!-- balanço -->
            <g class="balance"><circle r="40" class="bal"/><path class="spk" d="M-40 0 H40"/><circle r="5" class="ruby"/></g>
            <circle class="jewel" cx="-96" cy="-96" r="4"/><circle class="jewel" cx="110" cy="-60" r="4"/><circle class="jewel" cx="-30" cy="126" r="4"/>
            <!-- ponteiros -->
            <g class="hand h-hour"><path d="M-9 18 L-6 -60 L0 -104 L6 -60 L9 18 Z"/></g>
            <g class="hand h-min"><path d="M-6 22 L-4 -100 L0 -158 L4 -100 L6 22 Z"/></g>
            <g class="hand h-sec"><path d="M-1 30 L0 -166 L1 30 Z"/><circle r="5"/></g>
            <circle r="7" class="pin"/>
          </svg>
          <div class="glint"></div>
        </div>
        <div class="crown"></div>
      </div>
      <div class="floor"></div>
    </div>

    <div class="copy">
      <p class="caps rule">Gestão do tempo &amp; alta performance</p>
      <h1 class="title serif"><span class="gold-text">Tourbillon</span></h1>
      <p class="claim serif">O tempo é o único luxo que não se compra.<br><em>Aprenda a governá-lo.</em></p>
      <a class="btn" href="/minha-area.html#treinamentos"><span>Iniciar a minha edição</span><i aria-hidden="true"></i></a>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.hero { position: relative; overflow: hidden; padding: 36px 0 110px; background: radial-gradient(ellipse 80% 60% at 50% 38%, #163A31 0%, #0C221D 45%, #071310 100%); }
.glow { position: absolute; left: 50%; top: 36%; width: 900px; height: 900px; transform: translate(-50%, -50%); background: radial-gradient(closest-side, rgba(201,169,110,.18), transparent); pointer-events: none; }
.top { display: flex; justify-content: space-between; padding-bottom: 14px; border-bottom: 1px solid rgba(201,169,110,.25); }
.watch-stage { position: relative; height: 560px; perspective: 1500px; display: grid; place-items: center; margin-top: 24px; }
.watch { position: relative; width: 420px; height: 420px; transform-style: preserve-3d; animation: orbit 16s ease-in-out infinite alternate; }
@keyframes orbit { from { transform: rotateX(30deg) rotateY(-18deg) rotateZ(4deg); } to { transform: rotateX(18deg) rotateY(18deg) rotateZ(-3deg); } }
.case {
  position: absolute; inset: -22px; border-radius: 50%; transform: translateZ(-14px);
  background: conic-gradient(from 210deg, #8C6C3A, #F2DFB0, #A88449, #6B5229, #E8D2A0, #A88449, #8C6C3A);
  box-shadow: 0 0 0 2px #5B4423, 0 60px 90px -30px rgba(0,0,0,.85), inset 0 0 18px rgba(0,0,0,.5);
}
.case::after { content: ''; position: absolute; inset: 10px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(0,0,0,.25) 0 2deg, transparent 2deg 6deg); mask: radial-gradient(closest-side, transparent 92%, #000 93%); -webkit-mask: radial-gradient(closest-side, transparent 92%, #000 93%); }
.dial { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 40%, #1C4A3E, #0D2721 70%); box-shadow: inset 0 0 0 3px #3B2E18, inset 0 18px 40px rgba(0,0,0,.6); transform-style: preserve-3d; }
.guilloche { position: absolute; inset: 0; border-radius: 50%; opacity: .35; background:
  repeating-radial-gradient(circle at 50% 50%, transparent 0 5px, rgba(201,169,110,.25) 5px 6px),
  repeating-conic-gradient(from 0deg, rgba(255,255,255,.06) 0 3deg, transparent 3deg 6deg); }
.movement { position: absolute; inset: 0; width: 100%; height: 100%; }
.idx line { stroke: #E8D2A0; stroke-width: 6; stroke-linecap: round; }
.idx .minor line { stroke-width: 2.5; stroke: #C9A96E; }
.gear { transform-box: fill-box; transform-origin: center; }
.teeth { fill: none; stroke: #C9A96E; stroke-width: 12; stroke-dasharray: 6 4.5; }
.body { fill: rgba(201,169,110,.12); stroke: #A88449; stroke-width: 1.5; }
.ring { fill: none; stroke: rgba(232,210,160,.5); stroke-width: 1; }
.spk { stroke: #C9A96E; stroke-width: 5; stroke-linecap: round; fill: none; }
.hub { fill: #E8D2A0; stroke: #5B4423; stroke-width: 2; }
.g1 { transform: translate(-40px, 40px); animation: g1 24s linear infinite; }
.g2 { transform: translate(80px, -50px); animation: g2 14s linear infinite; }
.g3 { transform: translate(-100px, -70px); animation: g3 10.4s linear infinite; }
.g4 { transform: translate(40px, 110px); animation: g4 7.8s linear infinite; }
@keyframes g1 { to { transform: translate(-40px, 40px) rotate(360deg); } }
@keyframes g2 { to { transform: translate(80px, -50px) rotate(-360deg); } }
@keyframes g3 { to { transform: translate(-100px, -70px) rotate(-360deg); } }
@keyframes g4 { to { transform: translate(40px, 110px) rotate(360deg); } }
.balance { transform-box: fill-box; transform-origin: center; transform: translate(110px, 70px); animation: bal 1s ease-in-out infinite alternate; }
@keyframes bal { from { transform: translate(110px, 70px) rotate(-150deg); } to { transform: translate(110px, 70px) rotate(150deg); } }
.bal { fill: none; stroke: #E8D2A0; stroke-width: 4; }
.ruby, .jewel { fill: #C2183C; stroke: #F2A0B2; stroke-width: 1; }
.hand { transform-origin: 0 0; }
.hand { filter: drop-shadow(0 3px 3px rgba(0,0,0,.6)); }
.hand path { fill: #F7F0E2; stroke: #3B2E18; stroke-width: 1.5; stroke-linejoin: round; }
.h-hour path { fill: #F2DFB0; }
.h-hour { transform: rotate(300deg); animation: spin 43200s linear infinite; }
.h-min { transform: rotate(60deg); animation: spin 3600s linear infinite; }
.h-sec { animation: tick 60s steps(60) infinite; }
.h-sec path, .h-sec circle { fill: #E0284E; stroke: none; }
@keyframes tick { to { transform: rotate(360deg); } }
.h-hour { animation-name: hourA; } .h-min { animation-name: minA; }
@keyframes hourA { from { transform: rotate(300deg); } to { transform: rotate(660deg); } }
@keyframes minA { from { transform: rotate(60deg); } to { transform: rotate(420deg); } }
.pin { fill: #E8D2A0; stroke: #5B4423; stroke-width: 2; }
.glint { position: absolute; inset: 0; border-radius: 50%; background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.18) 45%, transparent 55%); background-size: 260% 260%; animation: glint 7s ease-in-out infinite; mix-blend-mode: screen; transform: translateZ(2px); }
@keyframes glint { 0% { background-position: 100% 100%; } 60%, 100% { background-position: 0% 0%; } }
.crown { position: absolute; right: -44px; top: calc(50% - 22px); width: 30px; height: 44px; border-radius: 6px; background: repeating-linear-gradient(90deg, #8C6C3A 0 3px, #E8D2A0 3px 6px); transform: translateZ(-10px); box-shadow: 0 10px 20px rgba(0,0,0,.5); }
.floor { position: absolute; bottom: 10px; left: 50%; width: 520px; height: 70px; transform: translateX(-50%); background: radial-gradient(closest-side, rgba(0,0,0,.6), transparent); filter: blur(10px); }
.copy { text-align: center; margin-top: -6px; }
.title { margin: 14px 0 6px; font-size: clamp(4rem, 13cqi, 10.5rem); line-height: .9; font-weight: 400; letter-spacing: .04em; font-style: italic; animation: rise 1.2s .2s both; }
.claim { font-size: clamp(1.4rem, 2.6cqi, 2.1rem); line-height: 1.25; color: #E2D7C3; margin: 10px 0 36px; animation: rise 1.2s .4s both; }
.claim em { color: #D9BC82; }
.btn { position: relative; display: inline-flex; align-items: center; gap: 18px; text-decoration: none; color: #0A1A16; padding: 18px 34px; border-radius: 2px; letter-spacing: .24em; text-transform: uppercase; font-size: 12px; font-weight: 600; background: linear-gradient(100deg, #A88449, #F2DFB0 45%, #C9A96E); background-size: 200% 100%; transition: background-position .8s, box-shadow .4s; box-shadow: 0 18px 40px -14px rgba(201,169,110,.65); animation: rise 1.2s .6s both; }
.btn i { width: 26px; height: 1px; background: currentColor; position: relative; transition: width .4s; }
.btn i::after { content: ''; position: absolute; right: 0; top: -3px; width: 7px; height: 7px; border-top: 1px solid; border-right: 1px solid; transform: rotate(45deg); }
.btn:hover { background-position: 100% 0; box-shadow: 0 24px 50px -14px rgba(201,169,110,.85); }
.btn:hover i { width: 42px; }
@container (max-width: 760px) {
  .watch-stage { height: 420px; }
  .watch { width: 300px; height: 300px; }
  .crown { right: -34px; width: 22px; height: 34px; }
  .floor { width: 360px; }
  .top .caps:last-child { display: none; }
}
@container (max-width: 480px) {
  .wrap { padding: 0 18px; }
  .watch-stage { height: 330px; }
  .watch { width: 236px; height: 236px; }
  .case { inset: -14px; }
  .crown { right: -26px; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 2. MANIFESTO — frase que se ilumina com a rolagem                           */
/* ─────────────────────────────────────────────────────────────────────────── */
export const TOURBILLON_MANIFESTO = {
  html: `
<section class="mani">
  <div class="wrap">
    <p class="caps rule">Manifesto</p>
    <p class="txt serif">
      <span>Você</span> <span>não</span> <span>precisa</span> <span>de</span> <span>mais</span> <span>horas.</span>
      <span class="g">Precisa</span> <span class="g">de</span> <span class="g">horas</span> <span class="g">com</span> <span class="g it">intenção.</span>
      <span>Como</span> <span>um</span> <span>relojoeiro,</span> <span>aprenda</span> <span>a</span> <span>ajustar</span> <span>cada</span> <span>engrenagem</span> <span>do</span> <span>seu</span> <span>dia</span> <span>—</span>
      <span>até</span> <span>que</span> <span>tudo</span> <span>funcione</span> <span class="g it">em</span> <span class="g it">silêncio.</span>
    </p>
    <div class="sig"><span class="caps">Precisão</span><i>✦</i><span class="caps">Ritmo</span><i>✦</i><span class="caps">Intenção</span></div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.mani { padding: 140px 0; background: #0A1A16; border-top: 1px solid rgba(201,169,110,.18); }
.txt { font-size: clamp(2rem, 4.8cqi, 4.1rem); line-height: 1.18; text-align: center; max-width: 1040px; margin: 40px auto 50px; color: #F3EBDD; }
.txt span { display: inline-block; opacity: .22; transition: opacity .6s; animation: lightW 12s infinite; }
.txt .g { color: #D9BC82; }
.txt .it { font-style: italic; }
.txt span:nth-child(1) { animation-delay: 0s; } .txt span:nth-child(2) { animation-delay: .15s; } .txt span:nth-child(3) { animation-delay: .3s; } .txt span:nth-child(4) { animation-delay: .45s; } .txt span:nth-child(5) { animation-delay: .6s; } .txt span:nth-child(6) { animation-delay: .75s; }
.txt span:nth-child(7) { animation-delay: 1.1s; } .txt span:nth-child(8) { animation-delay: 1.25s; } .txt span:nth-child(9) { animation-delay: 1.4s; } .txt span:nth-child(10) { animation-delay: 1.55s; } .txt span:nth-child(11) { animation-delay: 1.7s; }
.txt span:nth-child(12) { animation-delay: 2.1s; } .txt span:nth-child(13) { animation-delay: 2.25s; } .txt span:nth-child(14) { animation-delay: 2.4s; } .txt span:nth-child(15) { animation-delay: 2.55s; } .txt span:nth-child(16) { animation-delay: 2.7s; } .txt span:nth-child(17) { animation-delay: 2.85s; } .txt span:nth-child(18) { animation-delay: 3s; } .txt span:nth-child(19) { animation-delay: 3.15s; } .txt span:nth-child(20) { animation-delay: 3.3s; } .txt span:nth-child(21) { animation-delay: 3.45s; } .txt span:nth-child(22) { animation-delay: 3.6s; } .txt span:nth-child(23) { animation-delay: 3.75s; }
.txt span:nth-child(24) { animation-delay: 4s; } .txt span:nth-child(25) { animation-delay: 4.15s; } .txt span:nth-child(26) { animation-delay: 4.3s; } .txt span:nth-child(27) { animation-delay: 4.45s; } .txt span:nth-child(28) { animation-delay: 4.6s; } .txt span:nth-child(29) { animation-delay: 4.75s; }
@keyframes lightW { 0% { opacity: .22; } 4%, 80% { opacity: 1; } 92%, 100% { opacity: .22; } }
@supports (animation-timeline: view()) {
  .txt span { animation: lightS linear both; animation-timeline: view(); animation-delay: 0s !important; }
  .txt span:nth-child(-n+6) { animation-range: cover 10% cover 30%; }
  .txt span:nth-child(n+7):nth-child(-n+11) { animation-range: cover 22% cover 38%; }
  .txt span:nth-child(n+12):nth-child(-n+23) { animation-range: cover 30% cover 46%; }
  .txt span:nth-child(n+24) { animation-range: cover 38% cover 52%; }
  @keyframes lightS { from { opacity: .18; filter: blur(2px); } to { opacity: 1; filter: none; } }
}
.sig { display: flex; justify-content: center; align-items: center; gap: 22px; }
.sig i { color: #C9A96E; font-style: normal; font-size: 10px; }
@container (max-width: 520px) {
  .mani { padding: 90px 0; }
  .wrap { padding: 0 18px; }
  .sig { gap: 12px; }
  .sig .caps { letter-spacing: .22em; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 3. AS COMPLICAÇÕES — cada módulo é uma complicação de relógio               */
/* ─────────────────────────────────────────────────────────────────────────── */
export const TOURBILLON_COMPLICACOES = {
  html: `
<section class="comp">
  <div class="wrap">
    <div class="head">
      <p class="caps">Os módulos</p>
      <h2 class="h serif">Seis complicações.<br><em class="gold">Um só calibre.</em></h2>
      <p class="lead">Na relojoaria, “complicação” é qualquer função além das horas. Aqui, cada uma é uma competência que eleva o seu dia.</p>
    </div>
    <div class="grid">
      <article class="cx">
        <div class="sub">
          <svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" class="rim"/><g class="ticks"><path d="M0-44v6M0 44v-6M-44 0h6M44 0h-6"/></g><g class="hd chrono"><path d="M-1.2 8 L0 -40 L1.2 8Z"/></g><circle r="3" class="c"/></svg>
        </div>
        <span class="no serif">I</span><h3 class="serif">Cronógrafo</h3><b class="caps">Foco profundo</b>
        <p>Blocos de trabalho sem interrupção, a regra dos 90 minutos e o fim da multitarefa.</p>
      </article>
      <article class="cx">
        <div class="sub moon">
          <div class="sky"><i class="m"></i><i class="sh"></i><span>✦</span><span>✦</span></div>
        </div>
        <span class="no serif">II</span><h3 class="serif">Fase da lua</h3><b class="caps">Ritmo &amp; energia</b>
        <p>Cronobiologia aplicada: descubra seus picos e agende o que importa no momento certo.</p>
      </article>
      <article class="cx">
        <div class="sub">
          <svg viewBox="-50 -50 100 100" aria-hidden="true"><path class="arc" d="M-36 22 A 42 42 0 1 1 36 22"/><path class="arcv" d="M-36 22 A 42 42 0 1 1 36 22"/><g class="hd power"><path d="M-1.2 6 L0 -36 L1.2 6Z"/></g><circle r="3" class="c"/><text y="30" class="t">RESERVA</text></svg>
        </div>
        <span class="no serif">III</span><h3 class="serif">Reserva de marcha</h3><b class="caps">Gestão de energia</b>
        <p>Pausas estratégicas, sono e limites saudáveis para render muito, por muito tempo.</p>
      </article>
      <article class="cx">
        <div class="sub">
          <svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" class="rim"/><circle r="34" class="half"/><g class="hd gmt"><path d="M-1.4 6 L0 -40 L1.4 6Z"/><path d="M-5 -34 L0 -44 L5 -34Z"/></g><circle r="3" class="c"/></svg>
        </div>
        <span class="no serif">IV</span><h3 class="serif">GMT</h3><b class="caps">Agenda global</b>
        <p>Reuniões objetivas, times remotos em vários fusos e a arte de dizer “não” com elegância.</p>
      </article>
      <article class="cx">
        <div class="sub cal">
          <div class="win"><div class="roll serif"><span>24</span><span>25</span><span>26</span><span>27</span><span>28</span><span>24</span></div></div>
          <span class="caps mo">NOV</span>
        </div>
        <span class="no serif">V</span><h3 class="serif">Calendário perpétuo</h3><b class="caps">Planejamento</b>
        <p>Do ano ao dia: OKRs, revisão semanal e um sistema que se ajusta sozinho às mudanças.</p>
      </article>
      <article class="cx">
        <div class="sub rep">
          <svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" class="rim"/><circle r="10" class="bell b1"/><circle r="10" class="bell b2"/><path class="ham" d="M0 0 L-30 -26"/></svg>
        </div>
        <span class="no serif">VI</span><h3 class="serif">Repetição de minutos</h3><b class="caps">Rituais &amp; hábitos</b>
        <p>Rotinas de abertura e fechamento do dia que transformam disciplina em automatismo.</p>
      </article>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.comp { padding: 140px 0; background: linear-gradient(180deg, #0A1A16, #0E2620 50%, #0A1A16); }
.head { text-align: center; max-width: 760px; margin: 0 auto 80px; }
.h { font-size: clamp(2.6rem, 6cqi, 5rem); line-height: 1; margin: 16px 0 18px; font-weight: 400; }
.h em { font-style: italic; }
.lead { color: #B8B19F; line-height: 1.7; font-size: 1.02rem; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: rgba(201,169,110,.22); border: 1px solid rgba(201,169,110,.22); perspective: 1200px; }
.cx { position: relative; background: #0C211C; padding: 44px 36px 40px; transition: background .5s, transform .6s cubic-bezier(.2,1,.3,1); transform-style: preserve-3d; }
.cx:hover { background: #102C25; transform: translateZ(30px); z-index: 2; box-shadow: 0 30px 60px -20px rgba(0,0,0,.7), 0 0 0 1px #C9A96E; }
.sub { width: 128px; height: 128px; margin-bottom: 30px; border-radius: 50%; position: relative; background: radial-gradient(circle at 40% 35%, #183F35, #0A1C18); box-shadow: 0 0 0 1px #A88449, 0 0 0 6px #0C211C, 0 0 0 7px rgba(201,169,110,.45), inset 0 6px 14px rgba(0,0,0,.6); transition: transform .8s cubic-bezier(.2,1,.3,1); }
.cx:hover .sub { transform: rotate(-12deg) scale(1.06); }
.sub svg { width: 100%; height: 100%; }
.rim { fill: none; stroke: rgba(201,169,110,.35); stroke-width: 1; stroke-dasharray: 1 3.2; }
.ticks path { stroke: #E8D2A0; stroke-width: 2; }
.c { fill: #E8D2A0; }
.hd { transform-origin: 0 0; }
.hd path { fill: #E8D2A0; }
.chrono { animation: spin 6s linear infinite; } .chrono path { fill: #C2183C; }
.power { animation: power 8s ease-in-out infinite; }
@keyframes power { 0%, 100% { transform: rotate(-120deg); } 50% { transform: rotate(110deg); } }
.arc { fill: none; stroke: rgba(201,169,110,.25); stroke-width: 6; }
.arcv { fill: none; stroke: #C9A96E; stroke-width: 6; stroke-dasharray: 210; stroke-dashoffset: 210; animation: arcv 8s ease-in-out infinite; }
@keyframes arcv { 0%, 100% { stroke-dashoffset: 210; } 50% { stroke-dashoffset: 10; } }
.t { fill: #C9A96E; font: 500 7px 'Montserrat', sans-serif; letter-spacing: 1.5px; text-anchor: middle; }
.half { fill: none; stroke: #C9A96E; stroke-width: 10; stroke-dasharray: 107 107; opacity: .5; animation: spin 24s linear infinite; transform-origin: 0 0; }
.gmt { animation: spin 12s linear infinite; }
.gmt path:last-child { fill: #C2183C; }
/* Fase da lua */
.moon { overflow: hidden; display: grid; place-items: center; }
.sky { position: relative; width: 96px; height: 48px; border-radius: 48px 48px 0 0; overflow: hidden; background: linear-gradient(#0B2B4A, #123A5E); margin-top: -20px; box-shadow: inset 0 0 0 1px #A88449; }
.sky span { position: absolute; color: #F2DFB0; font-size: 8px; top: 8px; left: 14px; animation: twinkle 3s infinite; }
.sky span + span { left: 70px; top: 18px; animation-delay: 1.5s; }
@keyframes twinkle { 50% { opacity: .2; } }
.sky .m { position: absolute; width: 34px; height: 34px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFF4D0, #D9BC82); left: 31px; top: 14px; animation: moonA 10s linear infinite; }
.sky .sh { position: absolute; width: 34px; height: 34px; border-radius: 50%; background: #0F3354; top: 14px; left: 31px; animation: shadowA 10s linear infinite; }
@keyframes moonA { 0% { transform: translateX(-70px); } 100% { transform: translateX(70px); } }
@keyframes shadowA { 0% { transform: translateX(-30px); } 100% { transform: translateX(110px); } }
/* Calendário */
.cal { display: grid; place-items: center; }
.win { width: 56px; height: 46px; overflow: hidden; background: #F3EBDD; border-radius: 3px; box-shadow: inset 0 3px 6px rgba(0,0,0,.4), 0 0 0 2px #A88449; }
.roll { display: flex; flex-direction: column; animation: roll 10s cubic-bezier(.7,0,.2,1) infinite; }
.roll span { height: 46px; display: grid; place-items: center; font-size: 2rem; color: #0A1A16; font-weight: 600; }
@keyframes roll { 0%, 16% { transform: translateY(0); } 20%, 36% { transform: translateY(-46px); } 40%, 56% { transform: translateY(-92px); } 60%, 76% { transform: translateY(-138px); } 80%, 96% { transform: translateY(-184px); } 100% { transform: translateY(-230px); } }
.mo { position: absolute; bottom: 22px; font-size: 9px; }
/* Repetição de minutos */
.bell { fill: none; stroke: #C9A96E; stroke-width: 2; transform-box: fill-box; transform-origin: center; }
.b1 { transform: translate(18px, 14px); animation: chime 2.4s infinite; }
.b2 { transform: translate(-16px, 20px) scale(.8); animation: chime 2.4s 1.2s infinite; }
@keyframes chime { 0%, 8% { stroke: #F2DFB0; stroke-width: 4; } 20%, 100% { stroke: #C9A96E; stroke-width: 2; } }
.ham { stroke: #E8D2A0; stroke-width: 3; stroke-linecap: round; transform-origin: 0 0; animation: ham 1.2s ease-in-out infinite alternate; }
@keyframes ham { from { transform: rotate(-20deg); } to { transform: rotate(60deg); } }
.no { position: absolute; top: 36px; right: 36px; font-size: 1.6rem; color: rgba(201,169,110,.5); font-style: italic; }
.cx h3 { margin: 0 0 6px; font-size: 2rem; font-weight: 500; line-height: 1.05; }
.cx b { display: block; margin-bottom: 16px; font-size: 10px; }
.cx p { margin: 0; color: #B8B19F; line-height: 1.65; font-size: .95rem; }
@supports (animation-timeline: view()) {
  .cx { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
}
@container (max-width: 940px) { .grid { grid-template-columns: repeat(2, 1fr); } }
@container (max-width: 600px) {
  .comp { padding: 90px 0; }
  .wrap { padding: 0 18px; }
  .grid { grid-template-columns: 1fr; }
  .cx { padding: 34px 26px; }
  .cx:hover { transform: none; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 4. O CALIBRE DO SEU DIA — mostrador de 24 horas                              */
/* ─────────────────────────────────────────────────────────────────────────── */
export const TOURBILLON_DIA = {
  html: `
<section class="day">
  <div class="wrap grid">
    <div class="dial24" aria-label="Mostrador de 24 horas mostrando um dia de alta performance">
      <svg viewBox="-160 -160 320 320" aria-hidden="true">
        <circle r="150" class="o"/>
        <circle r="120" class="trk"/>
        <circle r="120" class="seg s1" transform="rotate(-90)"/>
        <circle r="120" class="seg s2" transform="rotate(-90)"/>
        <circle r="120" class="seg s3" transform="rotate(-90)"/>
        <circle r="120" class="seg s4" transform="rotate(-90)"/>
        <circle r="120" class="seg s5" transform="rotate(-90)"/>
        <g class="hrs">
          <text y="-132">00</text><text x="132" y="4">06</text><text y="140">12</text><text x="-132" y="4">18</text>
        </g>
        <g class="sweep"><path d="M0 0 L0 -142" /><circle cy="-120" r="7"/></g>
        <circle r="74" class="inner"/>
        <text y="-6" class="lbl">UM DIA</text>
        <text y="20" class="big">24h</text>
      </svg>
    </div>
    <div class="txt">
      <p class="caps">O calibre do seu dia</p>
      <h2 class="h serif">Cada hora com<br><em class="gold">uma função</em>.</h2>
      <ol>
        <li class="r1"><span class="tm">06:00</span><div><b>Ritual de abertura</b><small>Movimento, luz natural e as 3 prioridades do dia.</small></div></li>
        <li class="r2"><span class="tm">08:30</span><div><b>Trabalho profundo</b><small>O bloco mais nobre: notificações desligadas.</small></div></li>
        <li class="r3"><span class="tm">13:00</span><div><b>Colaboração</b><small>Reuniões curtas, decisões registradas.</small></div></li>
        <li class="r4"><span class="tm">16:30</span><div><b>Revisão &amp; fechamento</b><small>Inbox zero e o plano de amanhã pronto.</small></div></li>
        <li class="r5"><span class="tm">21:00</span><div><b>Recuperação</b><small>Desconectar também é estratégia.</small></div></li>
      </ol>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.day { padding: 140px 0; background: #F3EBDD; color: #0A1A16; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
.dial24 { perspective: 1200px; }
.dial24 svg { width: 100%; max-width: 480px; display: block; margin: 0 auto; transform: rotateX(16deg); filter: drop-shadow(0 40px 40px rgba(10,26,22,.25)); overflow: visible; }
.o { fill: #0A1A16; stroke: #C9A96E; stroke-width: 3; }
.trk { fill: none; stroke: #173A31; stroke-width: 22; }
.seg { fill: none; stroke-width: 22; stroke-dasharray: 0 754; animation: segIn 1.8s cubic-bezier(.3,0,.2,1) both; }
/* circunferência ≈ 754 · 1h ≈ 31.4 */
.s1 { stroke: #E8D2A0; --len: 47; --off: -188; stroke-dashoffset: var(--off); }
.s2 { stroke: #C9A96E; --len: 126; --off: -267; stroke-dashoffset: var(--off); animation-delay: .2s; }
.s3 { stroke: #8FB3A5; --len: 94; --off: -408; stroke-dashoffset: var(--off); animation-delay: .4s; }
.s4 { stroke: #A88449; --len: 63; --off: -518; stroke-dashoffset: var(--off); animation-delay: .6s; }
.s5 { stroke: #3F6E60; --len: 220; --off: -660; stroke-dashoffset: var(--off); animation-delay: .8s; }
@keyframes segIn { to { stroke-dasharray: var(--len) 754; } }
.hrs text { fill: #C9A96E; font: 500 11px 'Montserrat', sans-serif; letter-spacing: 2px; text-anchor: middle; }
.sweep { animation: spin 20s linear infinite; }
.sweep path { stroke: #C2183C; stroke-width: 2; }
.sweep circle { fill: #F3EBDD; stroke: #C2183C; stroke-width: 3; }
.inner { fill: #0E2620; stroke: rgba(201,169,110,.5); stroke-width: 1; }
.lbl { fill: #C9A96E; font: 500 9px 'Montserrat', sans-serif; letter-spacing: 4px; text-anchor: middle; }
.big { fill: #F3EBDD; font: italic 500 40px 'Cormorant Garamond', Georgia, serif; text-anchor: middle; }
.txt .caps { color: #8C6C3A; }
.h { font-size: clamp(2.6rem, 5.4cqi, 4.6rem); line-height: 1; font-weight: 400; margin: 16px 0 34px; }
.h em { font-style: italic; color: #8C6C3A; }
ol { list-style: none; margin: 0; padding: 0; }
li { display: grid; grid-template-columns: 76px 1fr; gap: 18px; padding: 18px 0; border-top: 1px solid rgba(10,26,22,.15); position: relative; animation: act 20s infinite; }
li::before { content: ''; position: absolute; left: -22px; top: 26px; width: 8px; height: 8px; border-radius: 50%; background: #C2183C; opacity: 0; animation: dot 20s infinite; }
.r1, .r1::before { animation-delay: -15s; } .r2, .r2::before { animation-delay: -13s; } .r3, .r3::before { animation-delay: -10s; } .r4, .r4::before { animation-delay: -7s; } .r5, .r5::before { animation-delay: -3.3s; }
@keyframes act { 0%, 12% { opacity: 1; } 16%, 100% { opacity: .45; } }
@keyframes dot { 0%, 12% { opacity: 1; } 16%, 100% { opacity: 0; } }
.tm { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.5rem; font-style: italic; color: #8C6C3A; }
li b { display: block; font-weight: 600; font-size: 1.02rem; letter-spacing: .01em; }
li small { color: #5A5F55; font-size: .93rem; line-height: 1.5; }
@container (max-width: 900px) {
  .grid { grid-template-columns: 1fr; gap: 50px; }
  li::before { display: none; }
}
@container (max-width: 520px) {
  .day { padding: 90px 0; }
  .wrap { padding: 0 18px; }
  li { grid-template-columns: 64px 1fr; gap: 12px; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 5. CERTIFICADO — lacre que carimba                                          */
/* ─────────────────────────────────────────────────────────────────────────── */
export const TOURBILLON_CERTIFICADO = {
  html: `
<section class="cert">
  <div class="wrap">
    <div class="doc">
      <div class="frame">
        <p class="caps">Certificado de autenticidade</p>
        <h2 class="h serif">Maestria do Tempo</h2>
        <p class="body serif">Atesta-se que o portador concluiu o calibre <em>Tourbillon</em> — seis complicações, 24 horas de formação e um plano de alta performance ajustado à mão.</p>
        <div class="meta">
          <div><span class="caps">Edição</span><b class="serif">Nº 001 / 250</b></div>
          <div><span class="caps">Carga horária</span><b class="serif">24 horas</b></div>
          <div><span class="caps">Emissão</span><b class="serif">Lector · 2026</b></div>
        </div>
        <svg class="sign" viewBox="0 0 260 70" aria-hidden="true"><path d="M8 50 C 30 10, 46 10, 44 40 C 42 64, 70 20, 82 30 C 94 40, 96 58, 112 36 C 124 18, 132 50, 146 42 C 160 34, 170 20, 190 34 C 206 46, 222 38, 252 26"/></svg>
        <span class="signer caps">Direção Acadêmica Lector</span>
      </div>
      <div class="seal" aria-hidden="true">
        <svg viewBox="-60 -60 120 120"><path class="wax" d="M0 -54 C 14 -56, 22 -46, 34 -42 C 48 -38, 52 -24, 54 -10 C 58 6, 50 18, 46 30 C 40 44, 26 50, 12 54 C -2 58, -16 54, -28 48 C -42 42, -50 30, -54 16 C -58 0, -52 -14, -46 -26 C -38 -40, -24 -48, 0 -54 Z"/><circle r="38" class="ring2"/><text y="12" class="ini">T</text></svg>
      </div>
    </div>
    <div class="cta">
      <a class="btn" href="/minha-area.html#treinamentos"><span>Reservar a minha edição</span><i aria-hidden="true"></i></a>
      <p class="caps">Vagas limitadas por turma · mentoria em grupo reduzido</p>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.cert { padding: 140px 0; background: radial-gradient(ellipse at 50% 30%, #163A31, #071310 75%); }
.doc {
  position: relative; max-width: 860px; margin: 0 auto; padding: 22px; color: #0A1A16; transform: rotate(-1deg);
  background: #F6EFE2 radial-gradient(circle at 20% 10%, rgba(255,255,255,.7), transparent 50%);
  box-shadow: 0 50px 80px -30px rgba(0,0,0,.8);
  animation: docIn 1.4s cubic-bezier(.2,1,.3,1) both;
}
@keyframes docIn { from { opacity: 0; transform: rotate(-6deg) translateY(60px) scale(.96); } }
.frame {
  position: relative; padding: 60px 64px 54px; text-align: center;
  border: 1px solid #C9A96E; outline: 6px double rgba(168,132,73,.6); outline-offset: -16px;
  background: repeating-radial-gradient(circle at 50% 120%, transparent 0 9px, rgba(201,169,110,.12) 9px 10px);
}
.frame .caps { color: #8C6C3A; }
.h { font-size: clamp(2.8rem, 6.6cqi, 5.4rem); font-style: italic; font-weight: 400; margin: 14px 0 18px; line-height: 1; }
.body { font-size: clamp(1.15rem, 2cqi, 1.45rem); line-height: 1.5; max-width: 600px; margin: 0 auto 34px; color: #2E3A34; }
.body em { color: #8C6C3A; }
.meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; border-top: 1px solid rgba(168,132,73,.5); border-bottom: 1px solid rgba(168,132,73,.5); padding: 18px 0; margin-bottom: 28px; }
.meta span { display: block; font-size: 9px; margin-bottom: 6px; }
.meta b { font-size: 1.35rem; font-weight: 500; }
.sign { width: 240px; height: 66px; display: block; margin: 0 auto -6px; }
.sign path { fill: none; stroke: #0E2B4A; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 520; stroke-dashoffset: 520; animation: signA 3s 1.2s ease-in-out forwards; }
@keyframes signA { to { stroke-dashoffset: 0; } }
.signer { display: inline-block; border-top: 1px solid #0A1A16; padding-top: 8px; font-size: 9px; color: #0A1A16 !important; }
.seal { position: absolute; right: -36px; bottom: -40px; width: 150px; height: 150px; animation: stamp 1.1s 2.6s cubic-bezier(.3,1.6,.5,1) both; filter: drop-shadow(0 12px 14px rgba(70,0,10,.45)); }
.seal::after { content: ''; position: absolute; inset: -10%; border-radius: 50%; border: 2px solid rgba(194,24,60,.6); opacity: 0; animation: shock .9s 3.1s ease-out both; }
@keyframes stamp { 0% { opacity: 0; transform: scale(2.6) rotate(-30deg) translateY(-40px); } 60% { opacity: 1; transform: scale(.92) rotate(6deg); } 100% { opacity: 1; transform: scale(1) rotate(8deg); } }
@keyframes shock { 0% { opacity: 1; transform: scale(.7); } 100% { opacity: 0; transform: scale(1.5); } }
.seal svg { width: 100%; height: 100%; }
.wax { fill: #9E1230; stroke: #7A0D24; stroke-width: 2; }
.ring2 { fill: none; stroke: #D04563; stroke-width: 2; stroke-dasharray: 2 3; }
.ini { fill: #E87D92; font: italic 600 46px 'Cormorant Garamond', Georgia, serif; text-anchor: middle; }
@supports (animation-timeline: view()) {
  .doc { animation-timeline: view(); animation-range: entry 0% cover 35%; animation-duration: auto; }
}
.cta { text-align: center; margin-top: 80px; }
.cta .caps { margin-top: 20px; font-size: 10px; color: #8E9A8F; }
.btn { position: relative; display: inline-flex; align-items: center; gap: 18px; text-decoration: none; color: #0A1A16; padding: 20px 38px; border-radius: 2px; letter-spacing: .24em; text-transform: uppercase; font-size: 12px; font-weight: 600; background: linear-gradient(100deg, #A88449, #F2DFB0 45%, #C9A96E); background-size: 200% 100%; transition: background-position .8s; box-shadow: 0 18px 40px -14px rgba(201,169,110,.65); }
.btn i { width: 26px; height: 1px; background: currentColor; position: relative; transition: width .4s; }
.btn i::after { content: ''; position: absolute; right: 0; top: -3px; width: 7px; height: 7px; border-top: 1px solid; border-right: 1px solid; transform: rotate(45deg); }
.btn:hover { background-position: 100% 0; }
.btn:hover i { width: 42px; }
@container (max-width: 700px) {
  .frame { padding: 44px 24px 40px; }
  .meta { grid-template-columns: 1fr; gap: 12px; }
  .seal { width: 110px; height: 110px; right: -10px; bottom: -50px; }
}
@container (max-width: 480px) {
  .cert { padding: 90px 0 110px; }
  .wrap { padding: 0 16px; }
  .doc { padding: 12px; }
  .btn { padding: 18px 24px; letter-spacing: .16em; }
}
  `.trim(),
};
