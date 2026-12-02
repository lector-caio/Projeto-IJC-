/**
 * Seções HTML+CSS da vitrine "INOVATECH — Hub de Inovação e Tecnologia".
 * Estética inspirada no layout dark-orange editorial (fundo #050505, grade técnica,
 * iluminação radial âmbar/laranja #FF5A1F, vidro translúcido e arte SVG animada).
 * Todas as seções rodam em Shadow DOM isolado e passam por `htmlSeguro.ts`.
 */

const BASE_RESET = `
  :host, .vh-raiz {
    display: block;
    box-sizing: border-box;
    font-family: 'Outfit', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    color: #F4F4F6;
    background: #050505;
    -webkit-font-smoothing: antialiased;
  }
  *, *::before, *::after { box-sizing: border-box; }
  .wrap {
    width: 100%;
    max-width: none;
    margin: 0 auto;
    padding: 0 28px;
    position: relative;
    z-index: 2;
  }
  .orange { color: #FF5A1F; }
  .amber { color: #FF8C42; }
  .mono-tag {
    font-size: 12px;
    letter-spacing: 0.04em;
    color: rgba(255, 255, 255, 0.56);
    font-weight: 400;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes wingPulse {
    0%, 100% { transform: scale(1) rotate(-10deg); filter: drop-shadow(0 0 28px rgba(255, 90, 31, 0.45)); }
    50% { transform: scale(1.035) rotate(-8deg); filter: drop-shadow(0 0 46px rgba(255, 118, 48, 0.72)); }
  }
  @keyframes floatOrb {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  @keyframes scanTarget {
    0%, 100% { transform: scale(1); opacity: 0.85; }
    50% { transform: scale(1.07); opacity: 1; }
  }
  @keyframes scanLine {
    0% { transform: translateY(-28px); opacity: 0.2; }
    50% { transform: translateY(28px); opacity: 0.95; }
    100% { transform: translateY(-28px); opacity: 0.2; }
  }
  @keyframes emberFloat {
    0%, 100% { transform: translateY(0) scale(1); opacity: 0.4; }
    50% { transform: translateY(-14px) scale(1.25); opacity: 0.95; }
  }
  @keyframes arrowGlow {
    0%, 100% { opacity: 0.78; transform: translateX(0); }
    50% { opacity: 1; transform: translateX(4px); }
  }
  @media (max-width: 768px) {
    .wrap { padding: 0 18px; }
  }
`;

export const INOVA_HERO = {
  html: `
<section class="inova-top-shell">
  <div class="wrap">
    <!-- Cabeçalho superior com monograma e chamada -->
    <header class="top-brand-bar">
      <div class="monogram" aria-hidden="true">
        <svg viewBox="0 0 80 80" width="64" height="64">
          <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
          <circle cx="40" cy="40" r="28" fill="none" stroke="rgba(255,90,31,0.55)" stroke-width="1" stroke-dasharray="3 3"/>
          <text x="40" y="48" text-anchor="middle" fill="#FFFFFF" font-family="Georgia, serif" font-size="28" font-style="italic">IT</text>
        </svg>
      </div>
      <div class="top-brand-text">
        <p class="top-kicker">ECOSSISTEMA DE INOVAÇÃO</p>
        <p class="top-sub">Arquitetura, IA &amp; Engenharia Digital · Lector</p>
      </div>
    </header>

    <!-- 3 pills brancas arredondadas idênticas à referência -->
    <nav class="pills-row" aria-label="Pilares de tecnologia">
      <a href="#arquitetura" class="pill-white">inteligência artificial</a>
      <a href="#engenharia" class="pill-white">arquitetura cloud</a>
      <a href="#produto" class="pill-white">produto digital</a>
    </nav>

    <!-- Quadro Hero principal estilo MAKEDO -->
    <div class="hero-frame">
      <div class="hero-glow-right" aria-hidden="true"></div>
      <div class="hero-glow-center" aria-hidden="true"></div>
      <div class="tech-grid" aria-hidden="true"></div>

      <!-- Partículas âmbar flutuantes -->
      <div class="embers" aria-hidden="true">
        <span class="e e1"></span><span class="e e2"></span><span class="e e3"></span><span class="e e4"></span>
      </div>

      <!-- Borboleta cibernética + mão escultural em SVG -->
      <div class="hero-visual" aria-hidden="true">
        <svg viewBox="0 0 540 500" class="butterfly-svg">
          <defs>
            <radialGradient id="coreGlow" cx="52%" cy="42%" r="48%">
              <stop offset="0%" stop-color="#FFB347" stop-opacity="0.85"/>
              <stop offset="45%" stop-color="#FF5A1F" stop-opacity="0.42"/>
              <stop offset="100%" stop-color="#050505" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="wingGradA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFD180"/>
              <stop offset="45%" stop-color="#FF6B2C"/>
              <stop offset="100%" stop-color="#7A1C06"/>
            </linearGradient>
            <linearGradient id="wingGradB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#FFA73B"/>
              <stop offset="55%" stop-color="#FF4D12"/>
              <stop offset="100%" stop-color="#4A0F03"/>
            </linearGradient>
            <linearGradient id="handMetal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#3A3A40"/>
              <stop offset="48%" stop-color="#18181C"/>
              <stop offset="100%" stop-color="#0A0A0C"/>
            </linearGradient>
            <linearGradient id="handRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#FF7A33" stop-opacity="0.75"/>
              <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.1"/>
            </linearGradient>
          </defs>

          <circle cx="290" cy="190" r="195" fill="url(#coreGlow)"/>

          <!-- Mão escultural estilizada sustentando o núcleo -->
          <g class="hand-group">
            <path d="M185,495 C180,430 165,375 152,330 C142,296 154,268 172,272 C188,275 196,308 205,332 C210,302 204,242 216,222 C226,206 244,212 246,238 C248,266 244,300 248,318 C258,295 266,232 280,224 C294,216 306,232 302,262 C298,294 288,325 292,340 C306,320 326,272 342,278 C356,284 352,315 338,348 C326,378 308,425 304,495 Z" fill="url(#handMetal)" stroke="url(#handRim)" stroke-width="1.6"/>
            <path d="M170,315 C195,338 242,350 290,342" fill="none" stroke="rgba(255,120,50,0.45)" stroke-width="1.5"/>
          </g>

          <!-- Borboleta de circuitos e luz âmbar -->
          <g class="wing-group" transform="translate(275, 205) scale(0.84)">
            <!-- Asas superiores -->
            <path d="M0,0 C-42,-112 -175,-138 -195,-44 C-212,32 -95,72 0,20 Z" fill="url(#wingGradA)" opacity="0.92"/>
            <path d="M0,0 C42,-112 175,-138 195,-44 C212,32 95,72 0,20 Z" fill="url(#wingGradB)" opacity="0.94"/>
            <!-- Asas inferiores -->
            <path d="M0,18 C-34,64 -138,122 -112,158 C-86,194 -16,138 0,46 Z" fill="url(#wingGradA)" opacity="0.74"/>
            <path d="M0,18 C34,64 138,122 112,158 C86,194 16,138 0,46 Z" fill="url(#wingGradB)" opacity="0.80"/>

            <!-- Nervuras de circuito -->
            <path d="M-165,-48 L-88,-18 L-120,24 M-110,-78 L-52,-25 M165,-48 L88,-18 L120,24 M110,-78 L52,-25 M-85,104 L-32,58 M85,104 L32,58" stroke="#FFE1B8" stroke-width="1.8" stroke-opacity="0.78" fill="none"/>
            <circle cx="-165" cy="-48" r="3.5" fill="#FFF3DF"/>
            <circle cx="165" cy="-48" r="3.5" fill="#FFF3DF"/>
            <circle cx="-120" cy="24" r="3" fill="#FFAE63"/>
            <circle cx="120" cy="24" r="3" fill="#FFAE63"/>
            <circle cx="-85" cy="104" r="3" fill="#FFE1B8"/>
            <circle cx="85" cy="104" r="3" fill="#FFE1B8"/>

            <!-- Corpo central -->
            <rect x="-4" y="-42" width="8" height="104" rx="4" fill="#140D0A" stroke="#FF7A2F" stroke-width="1.4"/>
            <path d="M-2,-42 C-12,-68 -24,-76 -32,-76 M2,-42 C12,-68 24,-76 32,-76" stroke="#FF9B54" stroke-width="1.4" fill="none"/>
          </g>
        </svg>
      </div>

      <!-- Micro-tags espalhadas na grade (idêntico aos colchetes da referência) -->
      <span class="grid-tag t-1">[código]</span>
      <span class="grid-tag t-2">[ia aplicada]</span>
      <span class="grid-tag t-3">[arquitetura]</span>
      <span class="grid-tag t-4">[dados]</span>
      <span class="grid-tag t-5">[automação]</span>
      <span class="grid-tag t-6">[cloud]</span>
      <span class="grid-tag t-7">[produto]</span>
      <span class="grid-tag t-8">[observabilidade]</span>

      <!-- Título principal estilo MAKEDO -->
      <div class="hero-content">
        <div class="hero-title-row">
          <h1 class="hero-title">INOV<span class="orange">A</span>TECH</h1>
          <div class="hero-bracket-box">
            <span class="b-left">[</span>
            <p>laboratório de<br/>inovação e tecnologia</p>
            <span class="b-right">]</span>
          </div>
        </div>

        <p class="hero-desc">
          Unimos arquitetura, inteligência artificial e engenharia de produto para transformar complexidade técnica em resultado real para o negócio.
        </p>
      </div>
    </div>
  </div>
</section>
  `,
  css: `
${BASE_RESET}
.inova-top-shell {
  padding: 28px 0 36px;
  background: #050505;
}
.top-brand-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 22px;
  animation: fadeUp 0.6s ease both;
}
.monogram {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.top-kicker {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #FFFFFF;
}
.top-sub {
  margin: 2px 0 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.72);
}
.pills-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  margin: 0 0 24px;
  animation: fadeUp 0.7s ease 0.08s both;
}
.pill-white {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 210px;
  padding: 10px 24px;
  border-radius: 999px;
  background: #FFFFFF;
  color: #080808;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  letter-spacing: 0.01em;
  transition: transform 0.22s ease, background 0.22s ease, color 0.22s ease, box-shadow 0.22s ease;
}
.pill-white:hover {
  transform: translateY(-2px);
  background: #FF5A1F;
  color: #FFFFFF;
  box-shadow: 0 10px 26px rgba(255, 90, 31, 0.35);
}

.hero-frame {
  position: relative;
  min-height: 540px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: linear-gradient(135deg, #09090B 0%, #0D0A08 55%, #160A05 100%);
  overflow: hidden;
  padding: 44px 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.75);
}
.hero-glow-right {
  position: absolute;
  inset: -20% -15% auto auto;
  width: 68%;
  height: 120%;
  background: radial-gradient(circle at 65% 45%, rgba(255, 90, 31, 0.34) 0%, rgba(184, 50, 10, 0.14) 44%, transparent 72%);
  pointer-events: none;
}
.hero-glow-center {
  position: absolute;
  inset: 10% auto auto 16%;
  width: 55%;
  height: 80%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.07) 0%, transparent 65%);
  pointer-events: none;
}
.tech-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.065) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.065) 1px, transparent 1px);
  background-size: 20% 25%;
  pointer-events: none;
}
.embers { position: absolute; inset: 0; pointer-events: none; }
.e {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #FF8C42;
  box-shadow: 0 0 12px #FF5A1F;
  animation: emberFloat 4.6s ease-in-out infinite;
}
.e1 { top: 24%; left: 58%; animation-delay: 0s; }
.e2 { top: 64%; left: 78%; animation-delay: 1.2s; }
.e3 { top: 38%; left: 86%; animation-delay: 2.3s; }
.e4 { top: 76%; left: 48%; animation-delay: 0.7s; }

.hero-visual {
  position: absolute;
  right: 10%;
  top: 50%;
  transform: translateY(-50%);
  width: 470px;
  height: 440px;
  pointer-events: none;
  z-index: 1;
}
.butterfly-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.wing-group {
  transform-box: fill-box;
  transform-origin: center;
  animation: wingPulse 5.2s ease-in-out infinite;
}

.grid-tag {
  position: absolute;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.52);
  letter-spacing: 0.03em;
  z-index: 2;
  pointer-events: none;
}
.t-1 { top: 10%; left: 4.5%; }
.t-2 { top: 10%; left: 56%; }
.t-3 { top: 44%; left: 29%; }
.t-4 { top: 38%; right: 22%; }
.t-5 { top: 53%; left: 52%; }
.t-6 { top: 53%; right: 12%; }
.t-7 { bottom: 8%; left: 41%; }
.t-8 { bottom: 8%; right: 10%; }

.hero-content {
  position: relative;
  z-index: 3;
  animation: fadeUp 0.8s ease 0.15s both;
}
.hero-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  flex-wrap: wrap;
}
.hero-title {
  margin: 0;
  font-size: clamp(48px, 7.2vw, 96px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 0.94;
  color: #FFFFFF;
  text-shadow: 0 12px 40px rgba(0, 0, 0, 0.7);
}
.hero-bracket-box {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 12px 18px;
  background: rgba(12, 12, 14, 0.56);
  border: 1px solid rgba(255, 255, 255, 0.10);
  backdrop-filter: blur(8px);
}
.hero-bracket-box p {
  margin: 0;
  font-size: 15px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.84);
}
.b-left, .b-right {
  font-size: 40px;
  font-weight: 200;
  color: rgba(255, 90, 31, 0.65);
  line-height: 1;
}
.hero-desc {
  margin: 68px 0 0;
  max-width: 340px;
  font-size: 13.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.72);
}

@media (max-width: 900px) {
  .pills-row { flex-wrap: wrap; justify-content: center; }
  .hero-frame { padding: 36px 24px; min-height: 460px; }
  .hero-visual { width: 340px; height: 320px; right: -40px; opacity: 0.65; }
  .grid-tag { display: none; }
  .hero-desc { margin-top: 32px; }
}
`,
};

export const INOVA_PROBLEMS = {
  html: `
<section id="arquitetura" class="inova-section">
  <div class="wrap">
    <div class="frame-card">
      <div class="frame-glow" aria-hidden="true"></div>
      <div class="tech-grid" aria-hidden="true"></div>

      <div class="frame-topbar">
        <span class="mono-tag">[ laboratório de inovação ]</span>
        <span class="mono-tag">[ INOV<span class="orange">A</span>TECH ]</span>
      </div>

      <div class="prob-layout">
        <!-- Coluna visual esquerda: mão com núcleo + scanner verde/âmbar igual à imagem -->
        <div class="prob-visual">
          <svg viewBox="0 0 380 420" class="prob-svg" aria-hidden="true">
            <defs>
              <radialGradient id="probGlow" cx="38%" cy="75%" r="48%">
                <stop offset="0%" stop-color="#FF6B2C" stop-opacity="0.72"/>
                <stop offset="55%" stop-color="#8C2205" stop-opacity="0.22"/>
                <stop offset="100%" stop-color="#050505" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="darkHand" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#35353B"/>
                <stop offset="50%" stop-color="#17171B"/>
                <stop offset="100%" stop-color="#08080A"/>
              </linearGradient>
              <linearGradient id="amberGem" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FFD27D"/>
                <stop offset="50%" stop-color="#FF6B2C"/>
                <stop offset="100%" stop-color="#701804"/>
              </linearGradient>
            </defs>

            <circle cx="135" cy="315" r="145" fill="url(#probGlow)"/>

            <!-- Mão segurando o núcleo -->
            <path d="M128,390 C120,335 104,280 96,238 C88,200 102,165 120,170 C134,174 140,210 148,236 C152,200 148,136 160,118 C172,102 188,112 190,138 C192,168 188,202 194,218 C206,192 214,132 228,126 C242,120 250,136 246,166 C240,198 228,228 232,246 C246,226 266,184 280,190 C294,196 286,232 270,264 C254,296 238,342 232,390 Z" fill="url(#darkHand)" stroke="rgba(255,255,255,0.22)" stroke-width="1.3"/>

            <!-- Núcleo facetado escuro -->
            <g transform="translate(198, 122)">
              <polygon points="0,-44 36,-18 28,32 -28,32 -36,-18" fill="#18181D" stroke="rgba(255,255,255,0.34)" stroke-width="1.4"/>
              <polygon points="0,-44 18,-10 0,32 -18,-10" fill="rgba(255,255,255,0.08)"/>
              <circle cx="0" cy="-4" r="5" fill="#7CFFA0"/>
            </g>

            <!-- Retículo scanner verde idêntico à referência -->
            <g class="scanner-box" transform="translate(198, 120)">
              <rect x="-58" y="-58" width="116" height="116" fill="none" stroke="#5CFF7A" stroke-width="1.6" stroke-dasharray="18 82" stroke-dashoffset="9"/>
              <rect x="-58" y="-58" width="116" height="116" fill="rgba(92,255,122,0.04)" stroke="rgba(92,255,122,0.28)" stroke-width="1"/>
              <line class="scan-beam" x1="-54" y1="0" x2="54" y2="0" stroke="#5CFF7A" stroke-width="1.5"/>
            </g>

            <!-- Cristal âmbar brilhante na base esquerda -->
            <g class="gem-float" transform="translate(96, 332)">
              <polygon points="0,-34 32,-12 24,28 -24,28 -32,-12" fill="url(#amberGem)" stroke="#FFE0A3" stroke-width="1.2"/>
              <polygon points="0,-34 16,-6 0,28 -16,-6" fill="rgba(255,255,255,0.22)"/>
            </g>
          </svg>
        </div>

        <!-- Coluna direita: título + grid 2x2 de cards -->
        <div class="prob-content">
          <p class="eyebrow">Você já passou por isso?</p>
          <h2 class="sec-title">Sua equipe cria, mas <span class="orange">não escala?</span></h2>
          <p class="sec-sub">4 gargalos que travam 80% das áreas de tecnologia</p>

          <div class="prob-grid">
            <article class="glass-card">
              <h3>Sem arquitetura<br/>— só entregas isoladas</h3>
              <p>Provas de conceito, automações e scripts rodam desconectados. Sem visão sistêmica, a inovação não vira produto.</p>
            </article>
            <article class="glass-card">
              <h3>Sem telemetria<br/>— sem visão de impacto</h3>
              <p>Falta observabilidade real. Decisões técnicas são tomadas no escuro e o ROI das iniciativas nunca fica claro.</p>
            </article>
            <article class="glass-card">
              <h3>Stack fragmentada<br/>sem padronização</h3>
              <p>Ferramentas duplicadas e integrações manuais consomem o time. Falta uma base única para acelerar novas entregas.</p>
            </article>
            <article class="glass-card">
              <h3>Baixa adoção<br/>e gargalos operacionais</h3>
              <p>Soluções complexas chegam aos usuários sem jornada clara. O time gasta energia mantendo legado em vez de inovar.</p>
            </article>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
  `,
  css: `
${BASE_RESET}
.inova-section {
  padding: 18px 0;
  background: #050505;
}
.frame-card {
  position: relative;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: linear-gradient(125deg, #070709 0%, #0D0B0A 55%, #1E0D05 100%);
  overflow: hidden;
  padding: 24px 42px 44px;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.72);
}
.frame-glow {
  position: absolute;
  inset: -10% -10% auto auto;
  width: 58%;
  height: 115%;
  background: radial-gradient(circle at 75% 48%, rgba(255, 90, 31, 0.28) 0%, rgba(160, 44, 10, 0.12) 48%, transparent 74%);
  pointer-events: none;
}
.tech-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.055) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
  background-size: 20% 25%;
  pointer-events: none;
}
.frame-topbar {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 28px;
}
.prob-layout {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 32px;
  align-items: center;
}
.prob-visual {
  display: flex;
  align-items: center;
  justify-content: center;
}
.prob-svg {
  width: 100%;
  max-width: 360px;
  height: auto;
}
.scanner-box {
  transform-box: fill-box;
  transform-origin: center;
  animation: scanTarget 3.6s ease-in-out infinite;
}
.scan-beam {
  animation: scanLine 2.8s ease-in-out infinite;
}
.gem-float {
  animation: floatOrb 4.4s ease-in-out infinite;
}
.eyebrow {
  margin: 0 0 8px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.62);
}
.sec-title {
  margin: 0;
  font-size: clamp(28px, 3.6vw, 44px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.08;
  color: #FFFFFF;
}
.sec-sub {
  margin: 14px 0 24px;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.68);
}
.prob-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.glass-card {
  padding: 20px 22px;
  border-radius: 4px;
  background: rgba(24, 22, 22, 0.68);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(10px);
  transition: border-color 0.24s ease, transform 0.24s ease, background 0.24s ease;
}
.glass-card:hover {
  border-color: rgba(255, 90, 31, 0.55);
  background: rgba(34, 24, 20, 0.78);
  transform: translateY(-2px);
}
.glass-card h3 {
  margin: 0 0 10px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  color: #FFFFFF;
}
.glass-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.66);
}

@media (max-width: 960px) {
  .frame-card { padding: 20px 20px 30px; }
  .prob-layout { grid-template-columns: 1fr; }
  .prob-visual { max-width: 280px; margin: 0 auto; }
  .prob-grid { grid-template-columns: 1fr; }
}
`,
};

export const INOVA_SOLUTION = {
  html: `
<section id="engenharia" class="inova-section">
  <div class="wrap">
    <div class="frame-card sol-frame">
      <div class="sol-glow-orange" aria-hidden="true"></div>
      <div class="sol-glow-green" aria-hidden="true"></div>
      <div class="tech-grid" aria-hidden="true"></div>

      <div class="frame-topbar">
        <span class="mono-tag">[ engenharia de precisão ]</span>
        <span class="mono-tag">[ INOV<span class="orange">A</span>TECH ]</span>
      </div>

      <div class="sol-top">
        <div class="sol-heading">
          <h2 class="sec-title">Nossa solução —<br/>inovação <span class="orange">sem acasos</span></h2>
          <p class="sol-sub">Cálculo técnico e dados em vez de tentativas aleatórias</p>
        </div>

        <!-- Maçã/esfera cristalina âmbar no pedestal com flecha metálica -->
        <div class="sol-visual" aria-hidden="true">
          <svg viewBox="0 0 320 280" class="apple-svg">
            <defs>
              <radialGradient id="appleAmber" cx="42%" cy="38%" r="58%">
                <stop offset="0%" stop-color="#FFE082"/>
                <stop offset="42%" stop-color="#FF7A1F"/>
                <stop offset="85%" stop-color="#9A2A06"/>
                <stop offset="100%" stop-color="#3E0F02"/>
              </radialGradient>
              <linearGradient id="pedestalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0A0A0C"/>
                <stop offset="45%" stop-color="#27272C"/>
                <stop offset="100%" stop-color="#09090B"/>
              </linearGradient>
              <linearGradient id="arrowSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#7C838C"/>
                <stop offset="50%" stop-color="#FFFFFF"/>
                <stop offset="100%" stop-color="#9EA4AE"/>
              </linearGradient>
            </defs>

            <!-- Pedestal cilíndrico escuro -->
            <rect x="108" y="180" width="104" height="100" fill="url(#pedestalGrad)"/>
            <ellipse cx="160" cy="180" rx="52" ry="11" fill="#2A2A30" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>

            <!-- Folha tech verde -->
            <path d="M162,74 C166,52 188,44 204,50 C196,68 178,76 162,74 Z" fill="#47D16C" stroke="#8CFFA8" stroke-width="1"/>

            <!-- Maçã / núcleo facetado âmbar -->
            <g class="apple-float">
              <path d="M160,78 C128,74 106,98 108,132 C110,164 134,182 160,178 C186,182 210,164 212,132 C214,98 192,74 160,78 Z" fill="url(#appleAmber)" stroke="rgba(255,214,160,0.55)" stroke-width="1.2"/>
              <!-- Facetas geométricas -->
              <polygon points="160,82 132,108 144,154 160,174 176,154 188,108" fill="rgba(255,255,255,0.12)" stroke="rgba(255,220,180,0.25)" stroke-width="0.8"/>
              <line x1="114" y1="124" x2="206" y2="124" stroke="rgba(255,240,210,0.25)" stroke-width="0.8"/>
            </g>

            <!-- Flecha metálica atravessando -->
            <g class="arrow-anim">
              <line x1="28" y1="124" x2="112" y2="124" stroke="url(#arrowSteel)" stroke-width="2.6"/>
              <line x1="208" y1="124" x2="294" y2="124" stroke="url(#arrowSteel)" stroke-width="2.6"/>
              <polygon points="296,124 278,116 282,124 278,132" fill="#E8ECF2"/>
              <polygon points="28,124 44,116 38,124 44,132" fill="#9AA0A8"/>
            </g>
          </svg>
        </div>
      </div>

      <!-- 4 colunas numeradas 01..04 idênticas à referência -->
      <div class="steps-grid">
        <article class="step-card">
          <div class="step-head">
            <h3>Arquitetura<br/>antes do código</h3>
            <span class="step-num">01</span>
          </div>
          <p>Desenhamos o mapa de dados, APIs e agentes de IA com clareza. Cada sprint tem objetivo técnico e impacto mensurável.</p>
        </article>
        <article class="step-card">
          <div class="step-head">
            <h3>Telemetria e<br/>transparência</h3>
            <span class="step-num">02</span>
          </div>
          <p>Substituímos suposições por métricas reais: latência, adoção, custo por inferência e evolução contínua em tempo real.</p>
        </article>
        <article class="step-card">
          <div class="step-head">
            <h3>Plataforma única<br/>e escalável</h3>
            <span class="step-num">03</span>
          </div>
          <p>Unificamos design system, microserviços e modelos de IA em uma fundação sólida que reduz retrabalho e acelera entregas.</p>
        </article>
        <article class="step-card">
          <div class="step-head">
            <h3>Fluxo contínuo<br/>de inovação</h3>
            <span class="step-num">04</span>
          </div>
          <p>Automatizamos testes, deploys e governança para que sua equipe lance recursos estratégicos com segurança toda semana.</p>
        </article>
      </div>
    </div>
  </div>
</section>
  `,
  css: `
${BASE_RESET}
.inova-section {
  padding: 18px 0;
  background: #050505;
}
.sol-frame {
  position: relative;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: linear-gradient(135deg, #190B04 0%, #090808 45%, #070A07 100%);
  overflow: hidden;
  padding: 24px 42px 42px;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.72);
}
.sol-glow-orange {
  position: absolute;
  inset: -15% auto auto -10%;
  width: 52%;
  height: 95%;
  background: radial-gradient(circle at 25% 30%, rgba(255, 90, 31, 0.28) 0%, transparent 70%);
  pointer-events: none;
}
.sol-glow-green {
  position: absolute;
  inset: -15% -8% auto auto;
  width: 38%;
  height: 75%;
  background: radial-gradient(circle at 75% 25%, rgba(71, 209, 108, 0.22) 0%, transparent 70%);
  pointer-events: none;
}
.tech-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.055) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
  background-size: 25% 33.33%;
  pointer-events: none;
}
.frame-topbar {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 24px;
}
.sol-top {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
  align-items: center;
  margin-bottom: 28px;
}
.sec-title {
  margin: 0;
  font-size: clamp(28px, 3.6vw, 44px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: #FFFFFF;
}
.sol-sub {
  margin: 18px 0 0;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.7);
}
.sol-visual {
  display: flex;
  justify-content: center;
}
.apple-svg {
  width: 100%;
  max-width: 300px;
  height: auto;
}
.apple-float {
  animation: floatOrb 4.8s ease-in-out infinite;
}
.arrow-anim {
  animation: arrowGlow 3.2s ease-in-out infinite;
}

.steps-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(14, 14, 16, 0.72);
  backdrop-filter: blur(10px);
}
.step-card {
  padding: 22px 20px;
  border-right: 1px solid rgba(255, 255, 255, 0.10);
  transition: background 0.24s ease;
}
.step-card:last-child { border-right: none; }
.step-card:hover { background: rgba(255, 90, 31, 0.09); }
.step-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 24px;
}
.step-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  color: #FFFFFF;
}
.step-num {
  font-size: 26px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.22);
  line-height: 1;
}
.step-card p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.65);
}

@media (max-width: 960px) {
  .sol-frame { padding: 20px 20px 30px; }
  .sol-top { grid-template-columns: 1fr; }
  .steps-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .step-card { border-bottom: 1px solid rgba(255, 255, 255, 0.10); }
}
@media (max-width: 600px) {
  .steps-grid { grid-template-columns: 1fr; }
  .step-card { border-right: none; }
}
`,
};

export const INOVA_FOOTER = {
  html: `
<footer id="produto" class="inova-footer">
  <div class="wrap">
    <div class="footer-box">
      <div class="footer-glow" aria-hidden="true"></div>
      <div class="footer-top">
        <span class="mono-tag">[ pronto para escalar sua tecnologia? ]</span>
        <span class="mono-tag">[ LECTOR · INOVATECH ]</span>
      </div>
      <div class="footer-main">
        <h2 class="footer-title">INOV<span class="orange">A</span>ÇÃO SEM ACASOS.</h2>
        <div class="footer-actions">
          <a href="#arquitetura" class="btn-orange">Explorar trilhas</a>
          <a href="#engenharia" class="btn-outline">Ver arquitetura</a>
        </div>
      </div>
    </div>
  </div>
</footer>
  `,
  css: `
${BASE_RESET}
.inova-footer {
  padding: 20px 0 56px;
  background: #050505;
}
.footer-box {
  position: relative;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: linear-gradient(135deg, #0A0A0C 0%, #160A05 100%);
  padding: 28px 42px 38px;
  overflow: hidden;
}
.footer-glow {
  position: absolute;
  inset: auto -10% -30% auto;
  width: 50%;
  height: 150%;
  background: radial-gradient(circle, rgba(255, 90, 31, 0.24) 0%, transparent 70%);
  pointer-events: none;
}
.footer-top {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}
.footer-main {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.footer-title {
  margin: 0;
  font-size: clamp(24px, 3vw, 38px);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #FFFFFF;
}
.footer-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.btn-orange {
  display: inline-flex;
  align-items: center;
  padding: 11px 22px;
  border-radius: 999px;
  background: #FF5A1F;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.btn-orange:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(255, 90, 31, 0.42);
}
.btn-outline {
  display: inline-flex;
  align-items: center;
  padding: 11px 22px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.btn-outline:hover {
  border-color: #FF5A1F;
  background: rgba(255, 90, 31, 0.12);
}
@media (max-width: 768px) {
  .footer-box { padding: 22px 20px 28px; }
}
`,
};
