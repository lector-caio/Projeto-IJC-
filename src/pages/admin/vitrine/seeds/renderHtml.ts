/**
 * Seções HTML+CSS da vitrine "RENDER/ — Programação Front-end".
 *
 * Conceito: a própria vitrine é uma interface sendo construída. Tudo começa num papel
 * milimetrado (blueprint), ganha estrutura, estilo e comportamento — e é publicado.
 * - 3D estrutural: a interface "explodida" em camadas (HTML, CSS, JS, Interface).
 * - Microinteração própria: passar o mouse num módulo mostra o overlay do DevTools
 *   (margem laranja, padding verde, conteúdo azul e a etiqueta com o seletor e o tamanho).
 *
 * Cada seção roda num Shadow DOM isolado e passa por `htmlSeguro.ts` (sem <script>, <style>,
 * <input>): toda animação é CSS ou SVG. A responsividade usa @container (a raiz é um contêiner),
 * então funciona também nas prévias do editor.
 */

const BASE = `
  :host, .vh-raiz {
    display: block;
    font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
    color: #0E0F1A;
    background: #EEEFF3;
    -webkit-font-smoothing: antialiased;
  }
  *, *::before, *::after { box-sizing: border-box; }
  .wrap { max-width: 1240px; margin: 0 auto; padding: 0 32px; position: relative; z-index: 2; }
  .mono { font-family: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace; }
  .blue { color: #2A1FFF; }
  .coral { color: #FF5A36; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 10px;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
    color: #2A1FFF;
  }
  .eyebrow::before { content: ''; width: 22px; height: 2px; background: currentColor; }
  .h2 {
    font-size: clamp(2.2rem, 5.2cqi, 4.4rem); font-weight: 800; letter-spacing: -0.045em;
    line-height: .95; margin: 18px 0 0;
  }
  .lead { font-size: clamp(1rem, 1.5cqi, 1.18rem); line-height: 1.6; color: #4A4D63; max-width: 560px; }
  .grid-paper {
    background-image:
      linear-gradient(rgba(42,31,255,.07) 1px, transparent 1px),
      linear-gradient(90deg, rgba(42,31,255,.07) 1px, transparent 1px),
      linear-gradient(rgba(42,31,255,.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(42,31,255,.035) 1px, transparent 1px);
    background-size: 120px 120px, 120px 120px, 24px 24px, 24px 24px;
  }
  @keyframes rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
  @keyframes blink { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  }
`;

/* ─────────────────────────────────────────────────────────────────────────── */
/* 1. HERO — "A interface explodida"                                          */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RENDER_HERO = {
  html: `
<section class="hero grid-paper">
  <div class="ruler ruler-x mono" aria-hidden="true"><span>0</span><span>120</span><span>240</span><span>360</span><span>480</span><span>600</span><span>720</span><span>840</span><span>960</span><span>1080</span><span>1200</span></div>
  <div class="ruler ruler-y" aria-hidden="true"></div>
  <div class="wrap hero-grid">
    <div class="copy">
      <div class="tagline mono"><span class="pulse"></span>trilha/front-end · v2026.1 · <b>build passing</b></div>
      <div class="logo-frame">
        <h1 class="logo">RENDER<span class="slash">/</span><span class="caret"></span></h1>
        <i class="hdl tl"></i><i class="hdl tr"></i><i class="hdl bl"></i><i class="hdl br"></i>
        <span class="dims mono">W 640 · H 168</span>
      </div>
      <p class="claim">Toda interface incrível já foi <span class="scribble">um rascunho</span>.<br>Aqui você aprende a dar vida a ela.</p>
      <p class="sub">HTML semântico, CSS moderno, JavaScript, React e TypeScript — do primeiro traço ao deploy, construindo projetos reais que vão para o seu portfólio.</p>
      <div class="ctas">
        <a class="btn" href="/minha-area.html#treinamentos"><span class="mono">&gt;_</span> Começar a construir</a>
        <a class="btn ghost" href="#curriculo">Inspecionar o currículo <span aria-hidden="true">↓</span></a>
      </div>
    </div>

    <div class="stage" aria-label="Uma interface separada em quatro camadas: HTML, CSS, JavaScript e a interface final">
      <div class="iso">
        <div class="shadow"></div>
        <div class="layer l0">
          <div class="wf-nav"></div>
          <div class="wf-row"><i></i><i></i><i></i></div>
          <div class="wf-block"><span class="mono">&lt;main&gt;</span></div>
        </div>
        <div class="layer l1">
          <i class="c-bar"></i><i class="c-circle"></i><i class="c-pill"></i><i class="c-grad"></i>
        </div>
        <div class="layer l2">
          <svg viewBox="0 0 340 240" class="wires" aria-hidden="true">
            <path d="M60 60 C 140 60, 140 170, 250 170" />
            <path d="M60 60 C 120 120, 220 40, 290 90" />
            <circle cx="60" cy="60" r="7" /><circle cx="250" cy="170" r="7" /><circle cx="290" cy="90" r="7" />
          </svg>
          <i class="ping"></i>
          <span class="toggle"><i></i></span>
        </div>
        <div class="layer l3">
          <div class="ui-card">
            <div class="ui-top"><i class="av"></i><div><b></b><s></s></div></div>
            <div class="ui-img"></div>
            <div class="ui-foot"><span class="ui-btn">Publicar</span><span class="ui-like">♥ 128</span></div>
          </div>
        </div>
      </div>
      <ol class="legend mono" aria-hidden="true">
        <li><i class="k3"></i>04 · Interface <em>experiência</em></li>
        <li><i class="k2"></i>03 · JavaScript <em>comportamento</em></li>
        <li><i class="k1"></i>02 · CSS <em>estilo</em></li>
        <li><i class="k0"></i>01 · HTML <em>estrutura</em></li>
      </ol>
      <svg class="cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="#0E0F1A" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>
    </div>
  </div>

  <div class="wrap">
    <ul class="stats">
      <li><b>12</b><span class="mono">módulos</span></li>
      <li><b>64h</b><span class="mono">de conteúdo</span></li>
      <li><b>9</b><span class="mono">projetos reais</span></li>
      <li><b>1</b><span class="mono">portfólio no ar</span></li>
    </ul>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.hero { position: relative; overflow: hidden; padding: 92px 0 56px; }
.ruler { position: absolute; z-index: 3; background: #F7F7FA; color: #7B7F99; }
.ruler-x {
  top: 0; left: 0; right: 0; height: 26px; display: flex; gap: 0; padding-left: 26px;
  font-size: 9px; border-bottom: 1px solid #D5D7E2;
  background-image:
    repeating-linear-gradient(90deg, #A5A9C0 0 1px, transparent 1px 12px),
    repeating-linear-gradient(90deg, #6D7190 0 1px, transparent 1px 120px);
  background-size: 100% 6px, 100% 12px; background-repeat: no-repeat; background-position: 26px 100%, 26px 100%;
}
.ruler-x span { flex: 0 0 120px; padding: 3px 0 0 4px; }
.ruler-y {
  top: 26px; bottom: 0; left: 0; width: 26px; border-right: 1px solid #D5D7E2;
  background-image:
    repeating-linear-gradient(180deg, #A5A9C0 0 1px, transparent 1px 12px),
    repeating-linear-gradient(180deg, #6D7190 0 1px, transparent 1px 120px);
  background-size: 6px 100%, 12px 100%; background-repeat: no-repeat; background-position: 100% 0, 100% 0;
}
.hero-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: 40px; align-items: center; }
.tagline {
  display: inline-flex; align-items: center; gap: 10px; font-size: 12px; color: #4A4D63;
  background: #fff; border: 1px solid #DADCE8; padding: 7px 14px; border-radius: 999px;
  animation: rise .8s both;
}
.tagline b { color: #0F9D58; font-weight: 600; }
.pulse { width: 8px; height: 8px; border-radius: 50%; background: #0F9D58; box-shadow: 0 0 0 0 rgba(15,157,88,.5); animation: ring 2s infinite; }
@keyframes ring { 70% { box-shadow: 0 0 0 10px rgba(15,157,88,0); } 100% { box-shadow: 0 0 0 0 rgba(15,157,88,0); } }

.logo-frame { position: relative; display: inline-block; margin: 34px 0 10px; padding: 6px 14px 0 4px; animation: rise .9s .1s both; }
.logo-frame::before {
  content: ''; position: absolute; inset: 0; border: 1.5px solid #2A1FFF; opacity: 0;
  animation: frameIn 1s 1.1s forwards;
}
@keyframes frameIn { to { opacity: 1; } }
.logo {
  margin: 0; font-size: clamp(4.2rem, 11.5cqi, 9.6rem); line-height: .86; font-weight: 800;
  letter-spacing: -0.065em; color: #0E0F1A; display: flex; align-items: flex-end;
}
.slash { color: #2A1FFF; margin-left: .02em; display: inline-block; animation: slashIn .7s 1.4s cubic-bezier(.3,1.6,.5,1) both; }
@keyframes slashIn { from { transform: translateY(-40%) rotate(-25deg); opacity: 0; } }
.caret { display: inline-block; width: .08em; height: .72em; background: #FF5A36; margin: 0 0 .1em .08em; animation: blink 1s steps(1) infinite; }
.hdl { position: absolute; width: 9px; height: 9px; background: #fff; border: 1.5px solid #2A1FFF; opacity: 0; animation: frameIn .4s 1.2s forwards; }
.tl { top: -4px; left: -4px; } .tr { top: -4px; right: -4px; } .bl { bottom: -4px; left: -4px; } .br { bottom: -4px; right: -4px; }
.dims {
  position: absolute; left: 50%; bottom: -26px; transform: translateX(-50%); font-size: 10px; color: #fff;
  background: #2A1FFF; padding: 2px 7px; border-radius: 3px; opacity: 0; animation: frameIn .4s 1.3s forwards; white-space: nowrap;
}
.claim { font-size: clamp(1.4rem, 2.6cqi, 2.05rem); font-weight: 700; letter-spacing: -0.03em; line-height: 1.15; margin: 44px 0 14px; animation: rise .9s .25s both; }
.scribble { position: relative; white-space: nowrap; color: #2A1FFF; }
.scribble::after {
  content: ''; position: absolute; left: -4%; right: -4%; bottom: -.18em; height: .42em;
  background: no-repeat center/100% 100% url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 20' preserveAspectRatio='none'%3E%3Cpath d='M2 14 C 40 4, 80 18, 120 9 S 180 6, 198 12' fill='none' stroke='%23FF5A36' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E");
  clip-path: inset(0 100% 0 0); animation: draw 1.1s 1.6s cubic-bezier(.6,0,.2,1) forwards;
}
@keyframes draw { to { clip-path: inset(0 0 0 0); } }
.sub { color: #4A4D63; font-size: 1.05rem; line-height: 1.65; max-width: 520px; margin: 0 0 30px; animation: rise .9s .35s both; }
.ctas { display: flex; flex-wrap: wrap; gap: 12px; animation: rise .9s .45s both; }
.btn {
  display: inline-flex; align-items: center; gap: 10px; padding: 15px 22px; border-radius: 12px;
  background: #2A1FFF; color: #fff; font-weight: 700; text-decoration: none; font-size: 15px;
  box-shadow: 0 1px 0 #1A10C9, 0 12px 30px -10px rgba(42,31,255,.6);
  transition: transform .25s cubic-bezier(.3,1.5,.5,1), box-shadow .25s;
}
.btn:hover { transform: translateY(-3px); box-shadow: 0 1px 0 #1A10C9, 0 18px 36px -10px rgba(42,31,255,.75); }
.btn.ghost { background: #fff; color: #0E0F1A; box-shadow: inset 0 0 0 1.5px #0E0F1A; }
.btn.ghost:hover { background: #0E0F1A; color: #fff; }

/* Palco 3D */
.stage { position: relative; height: 560px; perspective: 1800px; display: grid; place-items: center; animation: rise 1s .2s both; }
.iso {
  position: relative; width: 360px; height: 256px; margin-top: 70px; transform-style: preserve-3d;
  transform: rotateX(58deg) rotateZ(-38deg); animation: sway 14s ease-in-out infinite alternate;
}
@keyframes sway { to { transform: rotateX(54deg) rotateZ(-26deg); } }
.shadow { position: absolute; inset: 8%; background: radial-gradient(closest-side, rgba(14,15,26,.35), transparent); filter: blur(18px); transform: translateZ(-40px); }
.layer {
  position: absolute; inset: 0; border-radius: 16px; transform-style: preserve-3d;
  animation: explode 9s cubic-bezier(.75,0,.2,1) infinite;
}
.l0 { --i: 0; background: rgba(255,255,255,.92); border: 1.5px dashed #9EA2BD; }
.l1 { --i: 1; background: rgba(42,31,255,.05); border: 1.5px solid rgba(42,31,255,.35); }
.l2 { --i: 2; background: rgba(255,90,54,.05); border: 1.5px solid rgba(255,90,54,.4); }
.l3 { --i: 3; background: linear-gradient(135deg, rgba(255,255,255,.75), rgba(255,255,255,.35)); border: 1px solid rgba(255,255,255,.9); box-shadow: 0 30px 60px -20px rgba(14,15,26,.35); }
@keyframes explode {
  0%, 10% { transform: translateZ(calc(var(--i) * 4px)); }
  38%, 72% { transform: translateZ(calc(var(--i) * 78px)); }
  92%, 100% { transform: translateZ(calc(var(--i) * 4px)); }
}
.legend { position: absolute; right: 0; bottom: 34px; list-style: none; margin: 0; padding: 14px 16px; display: grid; gap: 8px; font-size: 11px; font-weight: 700;
  background: rgba(255,255,255,.85); backdrop-filter: blur(8px); border: 1px solid #DADCE8; border-radius: 12px; box-shadow: 0 14px 30px -18px rgba(14,15,26,.4); z-index: 4; }
.legend li { display: flex; align-items: center; gap: 9px; animation: legend 9s infinite; }
.legend em { font-style: normal; font-weight: 400; color: #7B7F99; }
.legend i { width: 18px; height: 10px; border-radius: 3px; }
.legend .k0 { border: 1.5px dashed #9EA2BD; background: #fff; } .legend .k1 { background: #2A1FFF; } .legend .k2 { background: #FF5A36; } .legend .k3 { background: linear-gradient(120deg, #2A1FFF, #FFB199); }
.legend li:nth-child(1) { animation-delay: .45s; } .legend li:nth-child(2) { animation-delay: .3s; } .legend li:nth-child(3) { animation-delay: .15s; }
@keyframes legend { 0%, 20% { opacity: .35; transform: translateX(8px); } 38%, 72% { opacity: 1; transform: none; } 92%, 100% { opacity: .35; transform: translateX(8px); } }
/* Camada HTML */
.wf-nav { position: absolute; left: 16px; right: 16px; top: 16px; height: 18px; border: 1.5px dashed #9EA2BD; border-radius: 6px; }
.wf-row { position: absolute; left: 16px; right: 16px; top: 46px; display: flex; gap: 10px; height: 82px; }
.wf-row i { flex: 1; border: 1.5px dashed #9EA2BD; border-radius: 8px; background: linear-gradient(to top right, transparent calc(50% - 1px), #C9CCDB calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)); }
.wf-block { position: absolute; left: 16px; right: 16px; bottom: 16px; height: 76px; border: 1.5px dashed #9EA2BD; border-radius: 8px; display: grid; place-items: center; color: #7B7F99; font-size: 12px; }
/* Camada CSS */
.c-bar { position: absolute; left: 16px; right: 16px; top: 16px; height: 18px; border-radius: 6px; background: #2A1FFF; }
.c-circle { position: absolute; left: 26px; top: 56px; width: 62px; height: 62px; border-radius: 50%; background: #FF5A36; }
.c-pill { position: absolute; right: 24px; top: 64px; width: 120px; height: 26px; border-radius: 99px; background: #0E0F1A; }
.c-grad { position: absolute; left: 16px; right: 16px; bottom: 16px; height: 76px; border-radius: 10px; background: linear-gradient(110deg, #2A1FFF, #8A7CFF 60%, #FFB199); opacity: .85; }
/* Camada JS */
.wires { position: absolute; inset: 0; width: 100%; height: 100%; }
.wires path { fill: none; stroke: #FF5A36; stroke-width: 2; stroke-dasharray: 6 6; animation: flow 1.2s linear infinite; }
.wires circle { fill: #fff; stroke: #FF5A36; stroke-width: 2.5; }
@keyframes flow { to { stroke-dashoffset: -24; } }
.ping { position: absolute; left: 53px; top: 53px; width: 14px; height: 14px; border-radius: 50%; border: 2px solid #FF5A36; animation: pingA 1.6s ease-out infinite; }
@keyframes pingA { from { transform: scale(1); opacity: 1; } to { transform: scale(3.6); opacity: 0; } }
.toggle { position: absolute; right: 26px; bottom: 26px; width: 50px; height: 28px; border-radius: 99px; background: #FF5A36; }
.toggle i { position: absolute; top: 4px; left: 4px; width: 20px; height: 20px; border-radius: 50%; background: #fff; animation: tog 3s cubic-bezier(.6,0,.3,1) infinite; }
@keyframes tog { 0%, 40% { transform: none; } 50%, 90% { transform: translateX(22px); } 100% { transform: none; } }
/* Camada Interface */
.ui-card { position: absolute; inset: 14px; border-radius: 12px; background: #fff; padding: 12px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 8px 20px -8px rgba(14,15,26,.2); }
.ui-top { display: flex; gap: 10px; align-items: center; }
.ui-top .av { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg, #FF5A36, #2A1FFF); }
.ui-top b { display: block; width: 92px; height: 8px; border-radius: 4px; background: #0E0F1A; }
.ui-top s { display: block; width: 60px; height: 6px; border-radius: 4px; background: #C9CCDB; margin-top: 5px; }
.ui-img { flex: 1; border-radius: 9px; background: radial-gradient(circle at 30% 30%, #FFB199, transparent 55%), linear-gradient(120deg, #2A1FFF, #8A7CFF); }
.ui-foot { display: flex; justify-content: space-between; align-items: center; }
.ui-btn { font-size: 10px; font-weight: 700; color: #fff; background: #2A1FFF; padding: 5px 12px; border-radius: 7px; }
.ui-like { font-size: 10px; font-weight: 700; color: #FF5A36; }
/* Cursor */
.cursor { position: absolute; width: 26px; height: 26px; left: 50%; top: 50%; filter: drop-shadow(0 4px 6px rgba(0,0,0,.25)); animation: cur 9s cubic-bezier(.6,0,.3,1) infinite; z-index: 5; }
@keyframes cur {
  0% { transform: translate(160px, 160px); }
  20% { transform: translate(40px, 60px); }
  24% { transform: translate(40px, 60px) scale(.82); }
  28% { transform: translate(40px, 60px); }
  55% { transform: translate(-120px, -90px); }
  60% { transform: translate(-120px, -90px) scale(.82); }
  64% { transform: translate(-120px, -90px); }
  100% { transform: translate(160px, 160px); }
}
.stats { list-style: none; margin: 30px 0 0; padding: 22px 0 0; display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1.5px solid #0E0F1A; }
.stats li { display: flex; align-items: baseline; gap: 10px; }
.stats b { font-size: clamp(2rem, 4cqi, 3.2rem); font-weight: 800; letter-spacing: -0.05em; }
.stats span { font-size: 12px; color: #4A4D63; text-transform: uppercase; letter-spacing: .06em; }

@container (max-width: 980px) {
  .hero-grid { grid-template-columns: 1fr; }
  .stage { height: 460px; margin-top: -10px; }
}
@container (max-width: 620px) {
  .hero { padding: 64px 0 40px; }
  .wrap { padding: 0 20px 0 36px; }
  .stage { height: 380px; }
  .iso { width: 230px; height: 166px; }
  .legend { bottom: 0; right: 0; font-size: 9.5px; padding: 10px 12px; gap: 6px; }
  .legend em { display: none; }
  .stats { grid-template-columns: repeat(2, 1fr); row-gap: 14px; }
  .dims { display: none; }
  .tagline { font-size: 10.5px; padding: 6px 11px; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 2. DO RASCUNHO AO PIXEL — o mesmo componente evolui em 4 fases              */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RENDER_COMPILE = {
  html: `
<section class="compile">
  <div class="wrap">
    <div class="head">
      <div>
        <span class="eyebrow">Do rascunho ao pixel</span>
        <h2 class="h2">Veja uma ideia <span class="blue">compilar</span><br>diante dos seus olhos.</h2>
      </div>
      <p class="lead">É assim que você vai aprender: cada módulo transforma a mesma ideia em algo mais vivo. Primeiro o traço, depois a estrutura, o estilo e, por fim, o comportamento.</p>
    </div>

    <div class="ide">
      <div class="code">
        <div class="tabs mono"><span class="on">card.tsx</span><span>card.css</span><span>ideia.md</span></div>
        <div class="snips mono">
          <pre class="snip s1"><span class="cm">// ideia.md</span>
<span class="cm">// "um card com foto, um título</span>
<span class="cm">//  e um botão de publicar"</span>

<span class="cm">// ✏️  rabiscar antes de codar</span></pre>
          <pre class="snip s2"><span class="tg">&lt;article</span> <span class="at">class</span>=<span class="st">"card"</span><span class="tg">&gt;</span>
  <span class="tg">&lt;img</span> <span class="at">src</span>=<span class="st">"capa.webp"</span> <span class="at">alt</span>=<span class="st">""</span><span class="tg">/&gt;</span>
  <span class="tg">&lt;h2&gt;</span>Olá, mundo.<span class="tg">&lt;/h2&gt;</span>
  <span class="tg">&lt;button&gt;</span>Publicar<span class="tg">&lt;/button&gt;</span>
<span class="tg">&lt;/article&gt;</span></pre>
          <pre class="snip s3"><span class="sl">.card</span> {
  <span class="at">display</span>: grid;
  <span class="at">gap</span>: <span class="nb">16px</span>;
  <span class="at">border-radius</span>: <span class="nb">24px</span>;
  <span class="at">background</span>: <span class="fn">linear-gradient</span>(…);
}</pre>
          <pre class="snip s4"><span class="kw">const</span> [<span class="vr">tema</span>, <span class="fn">setTema</span>] = <span class="fn">useState</span>(<span class="st">'noite'</span>);

<span class="kw">async function</span> <span class="fn">publicar</span>() {
  <span class="kw">await</span> <span class="fn">deploy</span>();
  <span class="fn">toast</span>(<span class="st">'✓ No ar!'</span>);
}</pre>
        </div>
        <div class="status mono"><span class="dot"></span><span class="st-txt"><i>ideia</i><i>html</i><i>css</i><i>js</i></span><span class="ln">Ln 6, Col 2 · UTF-8</span></div>
      </div>

      <div class="browser">
        <div class="bar"><i></i><i></i><i></i><span class="url mono">localhost:5173</span></div>
        <div class="view">
          <!-- fase 1: rascunho -->
          <div class="ph p1">
            <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <path class="sk" d="M62 38 C 150 33, 260 42, 340 36 C 344 110, 338 200, 342 262 C 250 266, 150 258, 60 264 C 56 190, 64 110, 62 38 Z"/>
              <path class="sk" d="M84 60 C 160 58, 250 62, 318 58 L 318 150 C 240 152, 160 148, 84 152 Z"/>
              <path class="sk thin" d="M84 60 L 318 150 M 318 60 L 84 152"/>
              <path class="sk" d="M86 180 C 150 176, 200 182, 250 178"/>
              <path class="sk thin" d="M86 200 C 140 198, 170 202, 200 199"/>
              <path class="sk" d="M86 222 C 120 220, 150 223, 182 221 L 184 246 C 150 248, 118 246, 86 247 Z"/>
              <text x="200" y="110" class="hand">foto bonita</text>
              <text x="236" y="236" class="hand">botão!!</text>
            </svg>
          </div>
          <!-- fase 2: estrutura -->
          <div class="ph p2">
            <div class="w-card">
              <div class="w-img"><span class="mono">&lt;img&gt;</span></div>
              <div class="w-h mono">&lt;h2&gt;</div>
              <div class="w-p"></div><div class="w-p short"></div>
              <div class="w-btn mono">&lt;button&gt;</div>
            </div>
          </div>
          <!-- fase 3: estilo -->
          <div class="ph p3">
            <div class="s-card">
              <div class="s-img"><i></i></div>
              <h3>Olá, mundo.</h3>
              <p>Meu primeiro componente com estilo de verdade.</p>
              <span class="s-btn">Publicar</span>
            </div>
          </div>
          <!-- fase 4: comportamento -->
          <div class="ph p4">
            <div class="s-card dark">
              <div class="s-img"><i></i></div>
              <h3>Olá, mundo.</h3>
              <p>Tema noite, estados e animação — agora ele responde.</p>
              <span class="s-btn">Publicar<i class="rip"></i></span>
              <span class="mode mono">☾ noite</span>
            </div>
            <div class="toast mono">✓ No ar! seu-portfolio.app</div>
          </div>
        </div>
      </div>
    </div>

    <ol class="steps">
      <li class="k1"><span class="mono">01</span><b>Rascunho</b><small>Pensar antes de codar</small><i></i></li>
      <li class="k2"><span class="mono">02</span><b>Estrutura</b><small>HTML semântico</small><i></i></li>
      <li class="k3"><span class="mono">03</span><b>Estilo</b><small>CSS moderno</small><i></i></li>
      <li class="k4"><span class="mono">04</span><b>Comportamento</b><small>JavaScript & React</small><i></i></li>
    </ol>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.compile { padding: 120px 0 110px; background: #fff; border-top: 1.5px solid #0E0F1A; }
.head { display: grid; grid-template-columns: 1.2fr 1fr; gap: 40px; align-items: end; margin-bottom: 56px; }
.ide { display: grid; grid-template-columns: .9fr 1.1fr; gap: 0; border-radius: 22px; overflow: hidden; border: 1.5px solid #0E0F1A; box-shadow: 14px 14px 0 #2A1FFF; }
/* Editor */
.code { background: #0E0F1A; color: #D7D9E8; display: flex; flex-direction: column; min-height: 420px; }
.tabs { display: flex; font-size: 12px; border-bottom: 1px solid #23253A; }
.tabs span { padding: 12px 16px; color: #6E7290; border-right: 1px solid #23253A; }
.tabs .on { color: #fff; background: #17182A; box-shadow: inset 0 2px 0 #FF5A36; }
.snips { position: relative; flex: 1; }
.snip {
  position: absolute; inset: 0; margin: 0; padding: 26px 26px; font-size: 13.5px; line-height: 1.75; white-space: pre-wrap;
  opacity: 0; animation: phase 16s infinite both; counter-reset: l;
}
.s1 { animation-delay: 0s; } .s2 { animation-delay: 4s; } .s3 { animation-delay: 8s; } .s4 { animation-delay: 12s; }
.snip { clip-path: inset(0 0 100% 0); }
@keyframes phase {
  0% { opacity: 0; clip-path: inset(0 0 100% 0); }
  2% { opacity: 1; }
  12% { clip-path: inset(0 0 0 0); }
  24% { opacity: 1; clip-path: inset(0 0 0 0); }
  26%, 100% { opacity: 0; clip-path: inset(0 0 0 0); }
}
.cm { color: #6E7290; font-style: italic; } .tg { color: #FF7A59; } .at { color: #9AA8FF; } .st { color: #B6F09C; }
.sl { color: #FFD166; } .nb { color: #FF9EC4; } .fn { color: #7FE3FF; } .kw { color: #C792EA; } .vr { color: #fff; }
.status { display: flex; align-items: center; gap: 10px; font-size: 11px; padding: 9px 16px; background: #2A1FFF; color: #fff; }
.status .dot { width: 7px; height: 7px; border-radius: 50%; background: #B6F09C; }
.st-txt { position: relative; width: 60px; height: 16px; }
.st-txt i { position: absolute; inset: 0; font-style: normal; opacity: 0; animation: phase2 16s infinite both; }
.st-txt i:nth-child(2) { animation-delay: 4s; } .st-txt i:nth-child(3) { animation-delay: 8s; } .st-txt i:nth-child(4) { animation-delay: 12s; }
@keyframes phase2 { 0% { opacity: 0; } 2%, 24% { opacity: 1; } 26%, 100% { opacity: 0; } }
.ln { margin-left: auto; opacity: .7; }
/* Navegador */
.browser { background: #EEEFF3; display: flex; flex-direction: column; border-left: 1.5px solid #0E0F1A; }
.bar { display: flex; align-items: center; gap: 7px; padding: 12px 16px; background: #fff; border-bottom: 1px solid #DADCE8; }
.bar i { width: 11px; height: 11px; border-radius: 50%; background: #FF5F57; }
.bar i:nth-child(2) { background: #FEBC2E; } .bar i:nth-child(3) { background: #28C840; }
.url { margin-left: 12px; flex: 1; font-size: 12px; color: #4A4D63; background: #F2F3F7; padding: 6px 12px; border-radius: 8px; }
.view { position: relative; flex: 1; min-height: 380px; overflow: hidden; }
.ph { position: absolute; inset: 0; display: grid; place-items: center; opacity: 0; animation: phase3 16s infinite both; }
.p1 { animation-delay: 0s; background: #FBFAF4 repeating-linear-gradient(#FBFAF4 0 27px, #E5E9F5 27px 28px); }
.p2 { animation-delay: 4s; background: #F4F5F9; }
.p3 { animation-delay: 8s; background: radial-gradient(circle at 80% 10%, #E4E1FF, transparent 50%), #F7F7FB; }
.p4 { animation-delay: 12s; background: radial-gradient(circle at 20% 90%, rgba(255,90,54,.25), transparent 50%), #101122; }
@keyframes phase3 {
  0% { opacity: 0; transform: scale(.96); filter: blur(6px); }
  3%, 23% { opacity: 1; transform: none; filter: none; }
  26%, 100% { opacity: 0; transform: scale(1.03); filter: blur(6px); }
}
.p1 svg { width: 84%; max-width: 420px; }
.sk { fill: none; stroke: #3A3D55; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1400; stroke-dashoffset: 1400; animation: sketch 16s infinite; }
.sk.thin { stroke-width: 1.4; stroke: #9EA2BD; }
@keyframes sketch { 0% { stroke-dashoffset: 1400; } 14%, 100% { stroke-dashoffset: 0; } }
.hand { font-family: 'Caveat', 'Bricolage Grotesque', cursive; font-size: 22px; fill: #2A1FFF; text-anchor: middle; }
.w-card { width: 260px; background: #fff; border: 1.5px dashed #9EA2BD; border-radius: 10px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.w-img { height: 120px; border: 1.5px dashed #9EA2BD; border-radius: 6px; display: grid; place-items: center; font-size: 11px; color: #7B7F99; background: repeating-linear-gradient(45deg, #F4F5F9 0 8px, #EBEDF3 8px 16px); }
.w-h { height: 22px; width: 60%; background: #DADCE8; border-radius: 4px; font-size: 10px; color: #7B7F99; padding: 4px 8px; }
.w-p { height: 9px; background: #E6E8EF; border-radius: 4px; } .w-p.short { width: 70%; }
.w-btn { align-self: flex-start; font-size: 10px; color: #7B7F99; border: 1.5px dashed #9EA2BD; padding: 6px 12px; border-radius: 6px; }
.s-card { position: relative; width: 280px; background: #fff; border-radius: 24px; padding: 14px 14px 18px; box-shadow: 0 30px 50px -24px rgba(42,31,255,.45), 0 0 0 1px rgba(14,15,26,.06); }
.s-img { height: 140px; border-radius: 16px; background: linear-gradient(120deg, #2A1FFF, #8A7CFF 55%, #FFB199); position: relative; overflow: hidden; }
.s-img i { position: absolute; width: 90px; height: 90px; border-radius: 50%; background: #FF5A36; right: -18px; bottom: -24px; mix-blend-mode: multiply; }
.s-card h3 { margin: 14px 4px 4px; font-size: 22px; letter-spacing: -0.03em; }
.s-card p { margin: 0 4px 14px; font-size: 13px; color: #4A4D63; line-height: 1.45; }
.s-btn { position: relative; overflow: hidden; margin-left: 4px; display: inline-block; font-size: 13px; font-weight: 700; color: #fff; background: #2A1FFF; padding: 9px 18px; border-radius: 11px; }
.s-card.dark { background: #1A1B33; box-shadow: 0 30px 60px -20px rgba(255,90,54,.5), 0 0 0 1px rgba(255,255,255,.08); }
.s-card.dark h3 { color: #fff; } .s-card.dark p { color: #A9ACC7; }
.s-card.dark .s-btn { background: #FF5A36; animation: press 4s 12s infinite; }
@keyframes press { 0%, 40% { transform: none; } 45% { transform: scale(.92); } 52%, 100% { transform: none; } }
.rip { position: absolute; left: 50%; top: 50%; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: rgba(255,255,255,.6); transform: scale(0); animation: rip 4s 12s infinite; }
@keyframes rip { 0%, 44% { transform: scale(0); opacity: 1; } 70% { transform: scale(14); opacity: 0; } 100% { opacity: 0; } }
.mode { position: absolute; top: 24px; right: 24px; font-size: 10px; color: #fff; background: rgba(0,0,0,.35); backdrop-filter: blur(6px); padding: 4px 9px; border-radius: 99px; }
.toast { position: absolute; left: 50%; bottom: 22px; transform: translate(-50%, 80px); font-size: 12px; color: #0E0F1A; background: #B6F09C; padding: 10px 16px; border-radius: 10px; box-shadow: 0 10px 30px -8px rgba(0,0,0,.5); animation: toast 16s 12s infinite both; white-space: nowrap; }
@keyframes toast { 0%, 8% { transform: translate(-50%, 80px); } 11%, 22% { transform: translate(-50%, 0); } 25%, 100% { transform: translate(-50%, 80px); } }
/* Etapas */
.steps { list-style: none; margin: 46px 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.steps li { position: relative; padding: 18px 0 0; display: grid; gap: 2px; }
.steps li::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: #DADCE8; border-radius: 3px; }
.steps li i { position: absolute; top: 0; left: 0; height: 3px; width: 0; background: #2A1FFF; border-radius: 3px; animation: fill 16s infinite; }
.k2 i { animation-delay: 4s !important; } .k3 i { animation-delay: 8s !important; } .k4 i { animation-delay: 12s !important; }
@keyframes fill { 0% { width: 0; } 25% { width: 100%; } 26%, 100% { width: 0; } }
.steps span { font-size: 11px; color: #2A1FFF; font-weight: 700; }
.steps b { font-size: 19px; letter-spacing: -0.02em; }
.steps small { color: #7B7F99; font-size: 13px; }
@container (max-width: 900px) {
  .head { grid-template-columns: 1fr; gap: 18px; }
  .ide { grid-template-columns: 1fr; box-shadow: 8px 8px 0 #2A1FFF; }
  .code { min-height: 250px; }
  .browser { border-left: 0; border-top: 1.5px solid #0E0F1A; }
  .view { min-height: 340px; }
}
@container (max-width: 620px) {
  .compile { padding: 80px 0; }
  .wrap { padding: 0 18px; }
  .snip { font-size: 12px; padding: 18px; }
  .tabs span:nth-child(3) { display: none; }
  .ln { display: none; }
  .steps { grid-template-columns: repeat(2, 1fr); }
  .s-card { width: 240px; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 3. INSPECIONE O CURRÍCULO — bento com overlay do DevTools                   */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RENDER_INSPECT = {
  html: `
<section class="inspect grid-paper" id="curriculo">
  <div class="wrap">
    <div class="head">
      <span class="eyebrow">Inspecionar elemento</span>
      <h2 class="h2">O currículo, aberto<br>como um <span class="blue">DevTools</span>.</h2>
      <p class="lead">Passe o cursor sobre cada módulo: você verá a margem, o padding e o seletor — do jeitinho que vai enxergar qualquer site depois desta trilha.</p>
    </div>

    <div class="bento">
      <article class="m m-html" data-tag="section.html  ·  484 × 300">
        <span class="n mono">M01</span>
        <div class="viz nest"><div><div><div><span class="mono">&lt;/&gt;</span></div></div></div></div>
        <h3>HTML semântico</h3>
        <p>Estrutura que o Google, o leitor de tela e o seu time entendem.</p>
        <span class="h mono">8h · 3 projetos</span>
      </article>

      <article class="m m-css" data-tag="section.css  ·  484 × 300">
        <span class="n mono">M02</span>
        <div class="viz flex"><i></i><i></i><i></i><i></i></div>
        <h3>CSS moderno</h3>
        <p>Flexbox, Grid, container queries, :has() e animações que encantam.</p>
        <span class="h mono">12h · 4 projetos</span>
      </article>

      <article class="m m-js tall" data-tag="section.js  ·  300 × 620">
        <span class="n mono">M03</span>
        <div class="viz loop">
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" class="trk"/><circle cx="60" cy="14" r="7" class="ball"><animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="3s" repeatCount="indefinite"/></circle></svg>
          <span class="mono q"><i>click</i><i>fetch</i><i>render</i></span>
        </div>
        <h3>JavaScript de verdade</h3>
        <p>Eventos, assincronismo, APIs, módulos e o event loop explicado sem mistério.</p>
        <ul class="mono"><li>DOM &amp; eventos</li><li>Promises &amp; async/await</li><li>Fetch &amp; APIs REST</li><li>Módulos ES</li></ul>
        <span class="h mono">14h · 3 projetos</span>
      </article>

      <article class="m m-react wide" data-tag="section.react  ·  712 × 300">
        <span class="n mono">M04</span>
        <div class="viz atom">
          <svg viewBox="-60 -60 120 120" aria-hidden="true">
            <g class="orb"><ellipse rx="54" ry="20"/><ellipse rx="54" ry="20" transform="rotate(60)"/><ellipse rx="54" ry="20" transform="rotate(120)"/>
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="16s" repeatCount="indefinite"/></g>
            <circle r="8" class="core"/>
          </svg>
        </div>
        <div class="txt">
          <h3>React &amp; componentes</h3>
          <p>Pense em peças: estado, props, hooks, rotas e composição. Construa interfaces que crescem sem quebrar.</p>
          <div class="tree mono"><span>&lt;App&gt;</span><span>&lt;Header/&gt;</span><span>&lt;Feed&gt;</span><span>&lt;Card/&gt; × 12</span></div>
        </div>
        <span class="h mono">12h · 2 projetos</span>
      </article>

      <article class="m m-ts" data-tag="section.ts  ·  300 × 300">
        <span class="n mono">M05</span>
        <div class="viz ts mono"><span class="kw">const</span> nota: <span class="ty">number</span> = <span class="bad">"dez"</span><span class="good">10</span>;</div>
        <h3>TypeScript</h3>
        <p>Erros pegos antes de chegarem ao usuário.</p>
        <span class="h mono">6h</span>
      </article>

      <article class="m m-a11y" data-tag="section.a11y  ·  484 × 300">
        <span class="n mono">M06</span>
        <div class="viz focus"><i></i><i></i><i></i></div>
        <h3>Acessibilidade</h3>
        <p>Foco visível, contraste AA e ARIA na medida certa.</p>
        <span class="h mono">4h · contraste 7.2:1 ✓</span>
      </article>

      <article class="m m-perf" data-tag="section.perf  ·  484 × 300">
        <span class="n mono">M07</span>
        <div class="viz rings">
          <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" class="v"/></svg>
          <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" class="v"/></svg>
          <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" class="v"/></svg>
          <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" class="v"/></svg>
          <span class="mono">100 · 100 · 100 · 100</span>
        </div>
        <h3>Performance web</h3>
        <p>Core Web Vitals, imagens, fontes e carregamento — rumo ao 100.</p>
        <span class="h mono">5h</span>
      </article>

      <article class="m m-motion" data-tag="section.motion  ·  484 × 300">
        <span class="n mono">M08</span>
        <div class="viz bez">
          <svg viewBox="0 0 200 80" aria-hidden="true"><path d="M6 74 C 80 74, 90 6, 194 6" class="curve"/><circle cx="6" cy="74" r="4" class="pt"/><circle cx="194" cy="6" r="4" class="pt"/></svg>
          <i class="ball"></i>
          <span class="mono">cubic-bezier(.7, 0, .2, 1)</span>
        </div>
        <h3>Motion &amp; microinterações</h3>
        <p>Transições, easing e animações com propósito — como as desta página.</p>
        <span class="h mono">3h · 1 projeto</span>
      </article>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.inspect { padding: 120px 0; border-top: 1.5px solid #0E0F1A; }
.head { margin-bottom: 56px; }
.head .lead { margin-top: 18px; }
.bento { display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: minmax(300px, auto); gap: 28px; }
.m {
  position: relative; background: #fff; border-radius: 20px; padding: 24px 24px 20px; display: flex; flex-direction: column;
  border: 1.5px solid #0E0F1A; transition: transform .35s cubic-bezier(.3,1.4,.5,1), box-shadow .35s;
  grid-column: span 2;
}
.m.tall { grid-column: span 1; grid-row: span 2; }
.m.wide { grid-column: span 3; flex-direction: row; flex-wrap: wrap; gap: 28px; align-items: center; }
.m-ts { grid-column: span 1; }
.m-a11y { grid-column: span 2; }
/* Overlay do DevTools: margem (laranja), padding (verde), conteúdo (azul) */
.m::before {
  content: ''; position: absolute; inset: -15px; border-radius: 26px; pointer-events: none; opacity: 0;
  background: rgba(246,178,107,.42); border: 1px dashed rgba(200,120,40,.6);
  -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  padding: 14px; transition: opacity .2s;
}
.m::after {
  content: attr(data-tag); position: absolute; left: -15px; top: -46px; font: 600 11px/1 'JetBrains Mono', ui-monospace, monospace;
  color: #fff; background: #0E0F1A; padding: 7px 10px; border-radius: 6px; white-space: nowrap; pointer-events: none;
  opacity: 0; transform: translateY(6px); transition: opacity .2s, transform .2s; z-index: 4;
}
.m:hover { transform: translateY(-4px); box-shadow: inset 0 0 0 22px rgba(147,196,125,.35), inset 0 0 0 9999px rgba(111,168,220,.14); }
.m:hover::before, .m:hover::after { opacity: 1; transform: none; }
.n { font-size: 11px; color: #7B7F99; font-weight: 600; }
.m h3 { margin: auto 0 6px; font-size: 1.5rem; letter-spacing: -0.035em; line-height: 1.05; font-weight: 800; }
.m p { margin: 0 0 12px; color: #4A4D63; font-size: .95rem; line-height: 1.5; }
.h { font-size: 11px; color: #2A1FFF; font-weight: 600; margin-top: auto; }
.viz { height: 110px; display: grid; place-items: center; position: relative; margin: 10px 0 14px; }
/* HTML: blocos aninhados */
.nest > div { width: 180px; height: 96px; border: 1.5px solid #2A1FFF; border-radius: 10px; padding: 9px; animation: nestP 3s ease-in-out infinite; }
.nest > div > div { height: 100%; border: 1.5px solid #8A7CFF; border-radius: 7px; padding: 8px; animation: nestP 3s .3s ease-in-out infinite; }
.nest > div > div > div { height: 100%; border-radius: 5px; background: #2A1FFF; color: #fff; display: grid; place-items: center; font-size: 13px; animation: nestP 3s .6s ease-in-out infinite; }
@keyframes nestP { 0%, 100% { transform: none; } 20% { transform: scale(1.04); } }
/* CSS: flex que reorganiza */
.flex { display: flex; gap: 8px; width: 200px; height: 100px; flex-wrap: wrap; align-content: center; justify-content: center; }
.flex i { width: 40px; height: 40px; border-radius: 10px; background: #FF5A36; animation: shuffle 6s cubic-bezier(.7,0,.2,1) infinite; }
.flex i:nth-child(2) { background: #2A1FFF; border-radius: 50%; animation-delay: -1.5s; }
.flex i:nth-child(3) { background: #0E0F1A; animation-delay: -3s; }
.flex i:nth-child(4) { background: #FFD166; border-radius: 50% 50% 10px 10px; animation-delay: -4.5s; }
@keyframes shuffle {
  0%, 20% { transform: translate(0, 0); }
  25%, 45% { transform: translate(48px, 0) rotate(90deg); }
  50%, 70% { transform: translate(48px, 24px) rotate(90deg) scale(.8); }
  75%, 95% { transform: translate(0, 24px) scale(1.1); }
  100% { transform: none; }
}
/* JS: event loop */
.loop svg { width: 120px; height: 120px; }
.trk { fill: none; stroke: #DADCE8; stroke-width: 2; stroke-dasharray: 4 6; }
.ball { fill: #FF5A36; }
.q { position: absolute; display: grid; gap: 4px; font-size: 10px; text-align: center; }
.q i { font-style: normal; padding: 2px 7px; border-radius: 4px; background: #F0EFFF; color: #2A1FFF; animation: qq 3s infinite; }
.q i:nth-child(2) { animation-delay: 1s; } .q i:nth-child(3) { animation-delay: 2s; }
@keyframes qq { 0%, 30% { background: #2A1FFF; color: #fff; } 34%, 100% { background: #F0EFFF; color: #2A1FFF; } }
.m-js .viz { height: 160px; }
.m-js ul { list-style: none; margin: 0 0 16px; padding: 0; display: grid; gap: 6px; font-size: 12px; }
.m-js li { padding: 8px 10px; border-radius: 8px; background: #F4F5F9; }
.m-js li::before { content: '→ '; color: #FF5A36; }
/* React */
.atom { width: 150px; height: 150px; margin: 0; }
.atom svg { width: 150px; height: 150px; overflow: visible; }
.orb ellipse { fill: none; stroke: #2A1FFF; stroke-width: 2.5; }
.core { fill: #FF5A36; }
.m-react .txt { flex: 1; min-width: 240px; display: flex; flex-direction: column; }
.m-react h3 { margin-top: 0; font-size: 2rem; }
.m-react .n { position: absolute; top: 24px; left: 24px; }
.m-react .h { position: absolute; right: 24px; bottom: 20px; }
.tree { display: flex; flex-wrap: wrap; gap: 6px; font-size: 11px; }
.tree span { padding: 5px 9px; border-radius: 6px; border: 1px solid #DADCE8; background: #FAFAFD; animation: rise .5s both; }
.tree span:nth-child(2) { margin-left: 8px; } .tree span:nth-child(3) { margin-left: 8px; } .tree span:nth-child(4) { background: #2A1FFF; color: #fff; border-color: #2A1FFF; }
/* TS */
.ts { font-size: 12px; background: #0E0F1A; color: #D7D9E8; padding: 14px; border-radius: 10px; width: 100%; height: auto; display: block; }
.ts .kw { color: #C792EA; } .ts .ty { color: #7FE3FF; }
.bad { color: #FF7A59; text-decoration: underline wavy #FF5A36; text-underline-offset: 3px; animation: badA 5s infinite; display: inline-block; }
.good { color: #B6F09C; display: inline-block; width: 0; overflow: hidden; vertical-align: bottom; animation: goodA 5s infinite; }
@keyframes badA { 0%, 50% { opacity: 1; width: auto; } 55%, 100% { opacity: 0; width: 0; } }
@keyframes goodA { 0%, 55% { width: 0; } 60%, 100% { width: 2ch; } }
/* Acessibilidade: anel de foco percorre os botões */
.focus { display: flex; gap: 10px; }
.focus i { width: 44px; height: 30px; border-radius: 8px; background: #0E0F1A; animation: foc 3s infinite; }
.focus i:nth-child(2) { animation-delay: 1s; } .focus i:nth-child(3) { animation-delay: 2s; }
@keyframes foc { 0%, 30% { box-shadow: 0 0 0 3px #fff, 0 0 0 6px #2A1FFF; } 34%, 100% { box-shadow: none; } }
/* Performance: anéis de Lighthouse */
.rings { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-content: center; }
.rings svg { width: 54px; height: 54px; transform: rotate(-90deg); }
.rings circle { fill: #E8F8EE; stroke: #D3F2DF; stroke-width: 4; }
.rings .v { fill: none; stroke: #0F9D58; stroke-linecap: round; stroke-dasharray: 113; stroke-dashoffset: 113; animation: ringF 4s cubic-bezier(.6,0,.2,1) infinite; }
.rings svg:nth-child(2) .v { animation-delay: .2s; } .rings svg:nth-child(3) .v { animation-delay: .4s; } .rings svg:nth-child(4) .v { animation-delay: .6s; }
@keyframes ringF { 0% { stroke-dashoffset: 113; } 50%, 90% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 113; } }
.rings > span { width: 100%; text-align: center; font-size: 11px; color: #0F9D58; font-weight: 700; }
/* Motion: bezier */
.bez { width: 100%; }
.bez svg { width: 220px; height: 88px; overflow: visible; }
.curve { fill: none; stroke: #2A1FFF; stroke-width: 3; stroke-linecap: round; }
.pt { fill: #fff; stroke: #2A1FFF; stroke-width: 2; }
.bez .ball { position: absolute; left: calc(50% - 110px); bottom: 2px; width: 16px; height: 16px; border-radius: 50%; background: #FF5A36; animation: ease 2.4s cubic-bezier(.7,0,.2,1) infinite alternate; }
@keyframes ease { to { transform: translateX(204px); } }
.bez > span { position: absolute; bottom: -8px; font-size: 10px; color: #7B7F99; }

@supports (animation-timeline: view()) {
  .m { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 45%; }
}
@media (hover: none) {
  .m::after { opacity: 1; transform: none; top: -30px; left: 0; font-size: 10px; padding: 5px 8px; }
  .bento { row-gap: 46px; }
}
@container (max-width: 980px) {
  .bento { grid-template-columns: repeat(2, 1fr); }
  .m, .m.wide { grid-column: span 2; }
  .m.tall { grid-column: span 1; grid-row: span 2; }
  .m-ts, .m-a11y { grid-column: span 1; }
}
@container (max-width: 620px) {
  .inspect { padding: 80px 0; }
  .wrap { padding: 0 18px; }
  .bento { grid-template-columns: 1fr; gap: 46px 0; }
  .m, .m.wide, .m.tall, .m-ts, .m-a11y { grid-column: span 1; grid-row: auto; }
  .m.wide { flex-direction: column; align-items: stretch; }
  .m-react .n, .m-react .h { position: static; }
  .m::after { font-size: 9.5px; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 4. O CAMINHO DO PIXEL — Parse › Style › Layout › Paint › Composite          */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RENDER_PIPELINE = {
  html: `
<section class="pipe">
  <div class="wrap">
    <div class="head">
      <span class="eyebrow">Critical rendering path</span>
      <h2 class="h2">O que acontece entre o<br>seu código e o <span class="coral">pixel</span>.</h2>
      <p class="lead">Quem entende o caminho que o navegador percorre escreve interfaces mais rápidas, leves e bonitas. Acompanhe o pixel em cada etapa.</p>
    </div>
    <div class="track">
      <div class="rail"><i class="px"></i></div>
      <div class="st t1">
        <span class="no mono">01</span>
        <div class="art dom"><i class="r"></i><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i></div>
        <b>Parse</b><small>HTML vira a árvore DOM</small>
      </div>
      <div class="st t2">
        <span class="no mono">02</span>
        <div class="art cssom"><i></i><i></i><i></i><i></i></div>
        <b>Style</b><small>CSS vira o CSSOM</small>
      </div>
      <div class="st t3">
        <span class="no mono">03</span>
        <div class="art lay"><i></i><i></i><i></i><span class="mono">320px</span></div>
        <b>Layout</b><small>Cada caixa ganha medida</small>
      </div>
      <div class="st t4">
        <span class="no mono">04</span>
        <div class="art paint"><i></i></div>
        <b>Paint</b><small>Cores, texto e sombras</small>
      </div>
      <div class="st t5">
        <span class="no mono">05</span>
        <div class="art comp"><i></i><i></i><i></i></div>
        <b>Composite</b><small>Camadas na GPU, 60 fps</small>
      </div>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE}
.pipe { background: #0E0F1A; color: #EEEFF3; padding: 120px 0; overflow: hidden; position: relative; }
.pipe::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,.08) 1px, transparent 1px); background-size: 22px 22px; }
.pipe .eyebrow { color: #8A7CFF; }
.pipe .lead { color: #A9ACC7; margin-top: 18px; }
.track { position: relative; margin-top: 70px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 18px; perspective: 1200px; }
.rail { position: absolute; left: 4%; right: 4%; top: 104px; height: 2px; background: repeating-linear-gradient(90deg, #3A3D5C 0 8px, transparent 8px 14px); }
.px { position: absolute; top: -7px; left: 0; width: 16px; height: 16px; background: #FF5A36; box-shadow: 0 0 0 4px rgba(255,90,54,.25), 0 0 30px #FF5A36; animation: travel 10s cubic-bezier(.65,0,.35,1) infinite; }
@keyframes travel { 0% { left: 0; } 90%, 100% { left: calc(100% - 16px); } }
.st {
  position: relative; z-index: 2; background: #17182A; border: 1px solid #2A2C45; border-radius: 18px; padding: 18px 18px 22px;
  transform: rotateY(-14deg) rotateX(4deg); transform-origin: left center; transition: transform .5s cubic-bezier(.3,1.3,.5,1), border-color .3s;
  animation: lit 10s infinite;
}
.st:hover { transform: none; border-color: #8A7CFF; }
.t2 { animation-delay: 2s; } .t3 { animation-delay: 4s; } .t4 { animation-delay: 6s; } .t5 { animation-delay: 8s; }
@keyframes lit { 0%, 8% { box-shadow: 0 0 0 1px #FF5A36, 0 20px 50px -10px rgba(255,90,54,.45); } 22%, 100% { box-shadow: 0 0 0 0 transparent; } }
.no { font-size: 11px; color: #8A7CFF; font-weight: 700; }
.st b { display: block; font-size: 1.45rem; letter-spacing: -0.03em; margin-top: 16px; }
.st small { color: #8E91AE; font-size: 13px; }
.art { height: 110px; margin-top: 10px; position: relative; border-radius: 12px; background: #0E0F1A; overflow: hidden; }
/* DOM */
.dom i { position: absolute; width: 16px; height: 16px; border-radius: 5px; background: #8A7CFF; animation: pop 10s infinite both; }
.dom .r { left: calc(50% - 8px); top: 14px; background: #FF5A36; }
.dom .a { left: 25%; top: 48px; animation-delay: .2s; } .dom .b { left: 65%; top: 48px; animation-delay: .4s; }
.dom .c { left: 15%; top: 82px; animation-delay: .6s; } .dom .d { left: 38%; top: 82px; animation-delay: .8s; }
.dom::before { content: ''; position: absolute; left: 25%; right: 33%; top: 30px; height: 18px; border: 1.5px solid #3A3D5C; border-bottom: 0; border-radius: 6px 6px 0 0; margin-left: 8px; }
@keyframes pop { 0% { transform: scale(0); } 4%, 100% { transform: scale(1); } }
/* CSSOM */
.cssom { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; padding: 14px; }
.cssom i { border-radius: 8px; background: #2A1FFF; animation: swatch 4s infinite; }
.cssom i:nth-child(2) { background: #FF5A36; animation-delay: -1s; } .cssom i:nth-child(3) { background: #FFD166; animation-delay: -2s; } .cssom i:nth-child(4) { background: #B6F09C; animation-delay: -3s; }
@keyframes swatch { 50% { filter: hue-rotate(60deg); transform: scale(.92); } }
/* Layout */
.lay { padding: 14px; display: grid; grid-template-columns: 2fr 1fr; grid-template-rows: 1fr 1fr; gap: 6px; }
.lay i { border: 1.5px dashed #8A7CFF; border-radius: 6px; animation: meas 5s infinite; }
.lay i:first-child { grid-row: span 2; }
.lay span { position: absolute; left: 14px; bottom: 4px; font-size: 9px; color: #FF5A36; }
@keyframes meas { 50% { background: rgba(138,124,255,.18); } }
/* Paint */
.paint i { position: absolute; inset: 0; background: linear-gradient(110deg, #2A1FFF, #8A7CFF 50%, #FF5A36); clip-path: inset(0 100% 0 0 round 12px); animation: brush 5s cubic-bezier(.7,0,.2,1) infinite; }
@keyframes brush { 0% { clip-path: inset(0 100% 0 0); } 50%, 85% { clip-path: inset(0 0 0 0); } 100% { clip-path: inset(0 0 0 100%); } }
/* Composite */
.comp { perspective: 400px; display: grid; place-items: center; }
.comp i { position: absolute; width: 70px; height: 50px; border-radius: 8px; border: 1.5px solid #fff; transform: rotateX(55deg) rotateZ(-30deg) translateZ(calc(var(--z) * 1px)); animation: stackZ 4s ease-in-out infinite alternate; }
.comp i:nth-child(1) { --z: -14; background: rgba(42,31,255,.6); }
.comp i:nth-child(2) { --z: 0; background: rgba(255,90,54,.6); animation-delay: .15s; }
.comp i:nth-child(3) { --z: 14; background: rgba(255,255,255,.35); animation-delay: .3s; }
@keyframes stackZ { to { transform: rotateX(55deg) rotateZ(-30deg) translateZ(calc(var(--z) * 2.6px)); } }
@container (max-width: 980px) {
  .track { grid-template-columns: repeat(2, 1fr); }
  .rail { display: none; }
  .st { transform: none; }
  .t5 { grid-column: span 2; }
}
@container (max-width: 560px) {
  .pipe { padding: 80px 0; }
  .wrap { padding: 0 18px; }
  .track { grid-template-columns: 1fr; }
  .t5 { grid-column: auto; }
}
  `.trim(),
};

/* ─────────────────────────────────────────────────────────────────────────── */
/* 5. DEPLOY — o build roda e o projeto vai para o ar                          */
/* ─────────────────────────────────────────────────────────────────────────── */
export const RENDER_DEPLOY = {
  html: `
<section class="deploy">
  <div class="wrap grid">
    <div class="term">
      <div class="tbar mono"><i></i><i></i><i></i><span>~/meu-portfolio — zsh</span></div>
      <div class="lines mono">
        <p class="l l1"><span class="pr">❯</span> git commit -m <span class="s">"meu primeiro portfólio"</span></p>
        <p class="l l2 dim">[main 4f2a9c1] 12 files changed, 846 insertions(+)</p>
        <p class="l l3"><span class="pr">❯</span> npm run build</p>
        <p class="l l4 dim">vite v6 building for production...</p>
        <p class="l l5"><span class="bar"><i></i></span> <span class="dim">transforming 128 modules</span></p>
        <p class="l l6"><span class="ok">✓</span> built in <b>1.21s</b> <span class="dim">· 42 kB gzip</span></p>
        <p class="l l7"><span class="pr">❯</span> npx deploy --prod</p>
        <p class="l l8"><span class="ok">✓</span> No ar em <u>meu-portfolio.app</u> <span class="party">🎉</span></p>
        <p class="l l9"><span class="pr">❯</span> <span class="cur"></span></p>
      </div>
    </div>

    <div class="cta">
      <span class="eyebrow">git push origin futuro</span>
      <h2 class="h2">Seu código,<br><span class="out">no ar</span>.<br><span class="blue">Hoje.</span></h2>
      <p class="lead">Ao final da trilha você publica um portfólio com 9 projetos — landing pages, dashboard, app React e o seu próprio design system. Certificado Lector incluso.</p>
      <div class="chips mono"><span>HTML</span><span>CSS</span><span>JavaScript</span><span>React</span><span>TypeScript</span><span>Git</span><span>A11y</span><span>Web Vitals</span></div>
      <a class="btn" href="/minha-area.html#treinamentos"><span class="mono">&gt;_</span> npm start minha-carreira</a>
    </div>
  </div>
  <div class="marquee" aria-hidden="true"><div class="mq"><span>RENDER/</span><span class="o">BUILD</span><span>SHIP/</span><span class="o">ITERATE</span><span>RENDER/</span><span class="o">BUILD</span><span>SHIP/</span><span class="o">ITERATE</span></div></div>
</section>
  `.trim(),
  css: `
${BASE}
.deploy { padding: 120px 0 0; background: #EEEFF3; border-top: 1.5px solid #0E0F1A; overflow: hidden; }
.grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: 64px; align-items: center; }
.term { background: #0E0F1A; border-radius: 18px; overflow: hidden; box-shadow: -14px 14px 0 #FF5A36; border: 1.5px solid #0E0F1A; }
.tbar { display: flex; align-items: center; gap: 7px; padding: 13px 16px; background: #17182A; font-size: 12px; color: #6E7290; }
.tbar i { width: 11px; height: 11px; border-radius: 50%; background: #FF5F57; }
.tbar i:nth-child(2) { background: #FEBC2E; } .tbar i:nth-child(3) { background: #28C840; }
.tbar span { margin-left: auto; margin-right: auto; }
.lines { padding: 22px 24px 28px; font-size: 13.5px; color: #D7D9E8; min-height: 360px; }
.l { margin: 0 0 9px; white-space: nowrap; overflow: hidden; animation: line .45s both; }
.l1 { animation-delay: .2s; } .l2 { animation-delay: .9s; } .l3 { animation-delay: 1.6s; } .l4 { animation-delay: 2.2s; }
.l5 { animation-delay: 2.7s; } .l6 { animation-delay: 4.6s; } .l7 { animation-delay: 5.3s; } .l8 { animation-delay: 6.4s; } .l9 { animation-delay: 7s; }
@keyframes line { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@supports (animation-timeline: view()) {
  .term { view-timeline: --term block; }
  .lines .l, .lines .bar i, .lines .party { animation-timeline: --term; animation-delay: 0s; animation-duration: auto; }
  .lines .l1 { animation-range: entry 40% entry 55%; } .lines .l2 { animation-range: entry 50% entry 65%; } .lines .l3 { animation-range: entry 60% entry 75%; }
  .lines .l4 { animation-range: entry 70% entry 85%; } .lines .l5 { animation-range: entry 78% entry 92%; } .lines .l6 { animation-range: entry 95% cover 30%; }
  .lines .l7 { animation-range: cover 30% cover 36%; } .lines .l8 { animation-range: cover 36% cover 42%; } .lines .l9 { animation-range: cover 42% cover 46%; }
  .lines .bar i { animation-range: entry 80% cover 28%; } .lines .party { animation-range: cover 38% cover 46%; }
}
.pr { color: #FF5A36; } .s { color: #B6F09C; } .dim { color: #6E7290; } .ok { color: #B6F09C; } .l8 u { color: #7FE3FF; text-underline-offset: 3px; }
.bar { display: inline-block; vertical-align: middle; width: 160px; height: 8px; border-radius: 9px; background: #23253A; overflow: hidden; }
.bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #2A1FFF, #8A7CFF); animation: prog 1.8s 2.8s cubic-bezier(.6,0,.3,1) both; }
@keyframes prog { from { width: 0; } to { width: 100%; } }
.party { display: inline-block; animation: party .8s 6.6s both; }
@keyframes party { 0% { transform: scale(0) rotate(-40deg); } 60% { transform: scale(1.4) rotate(10deg); } 100% { transform: none; } }
.cur { display: inline-block; width: 9px; height: 17px; background: #D7D9E8; vertical-align: middle; animation: blink 1s steps(1) infinite; }
.h2 { font-size: clamp(2.8rem, 7cqi, 6rem); }
.out { color: transparent; -webkit-text-stroke: 2px #0E0F1A; }
.lead { margin: 22px 0 22px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 30px; }
.chips span { font-size: 12px; padding: 7px 12px; border-radius: 8px; background: #fff; border: 1.5px solid #0E0F1A; transition: transform .25s, background .25s, color .25s; }
.chips span:hover { transform: translateY(-3px) rotate(-3deg); background: #2A1FFF; color: #fff; border-color: #2A1FFF; }
.btn {
  display: inline-flex; align-items: center; gap: 10px; padding: 16px 24px; border-radius: 12px; background: #0E0F1A; color: #fff;
  font-weight: 700; text-decoration: none; font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 14px;
  box-shadow: 6px 6px 0 #2A1FFF; transition: transform .2s, box-shadow .2s;
}
.btn:hover { transform: translate(-3px, -3px); box-shadow: 9px 9px 0 #2A1FFF; }
.marquee { margin-top: 110px; border-top: 1.5px solid #0E0F1A; padding: 20px 0 14px; overflow: hidden; background: #2A1FFF; }
.mq { display: flex; gap: 56px; width: max-content; animation: mq 26s linear infinite; }
.mq span { font-size: clamp(3rem, 9cqi, 8rem); font-weight: 800; letter-spacing: -0.05em; line-height: 1; color: #fff; }
.mq .o { color: transparent; -webkit-text-stroke: 2px #fff; }
@keyframes mq { to { transform: translateX(-50%); } }
@container (max-width: 900px) {
  .grid { grid-template-columns: 1fr; gap: 48px; }
  .cta { order: -1; }
}
@container (max-width: 560px) {
  .deploy { padding-top: 80px; }
  .wrap { padding: 0 18px; }
  .lines { font-size: 11.5px; padding: 18px; min-height: 300px; }
  .bar { width: 90px; }
  .term { box-shadow: -8px 8px 0 #FF5A36; }
}
  `.trim(),
};
