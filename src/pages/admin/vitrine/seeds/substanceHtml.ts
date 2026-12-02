/**
 * Seções HTML+CSS da vitrine "The Substance — Experiência Bio-Futurista".
 * Todas as seções rodam em Shadow DOM isolado e passam por `htmlSeguro.ts`
 * (sem <script>, <input>, <form> ou <style>).
 */

const BASE_RESET = `
  :host, .vh-raiz {
    display: block;
    box-sizing: border-box;
    font-family: 'Space Grotesk', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    color: #F4F7F2;
    background: #050705;
    -webkit-font-smoothing: antialiased;
  }
  *, *::before, *::after { box-sizing: border-box; }
  .wrap {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 28px;
    position: relative;
    z-index: 2;
  }
  .lime { color: #B8FF2C; }
  .condensed {
    font-family: 'Oswald', 'Anton', 'Space Grotesk', system-ui, sans-serif;
    text-transform: uppercase;
    letter-spacing: -0.02em;
    line-height: 0.92;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(22px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes dnaBreathe {
    0%, 100% { transform: scale(1) translateY(0); opacity: 0.72; }
    50% { transform: scale(1.04) translateY(-8px); opacity: 0.92; }
  }
  @keyframes floatDot {
    0%, 100% { transform: translateY(0) scale(1); opacity: 0.35; }
    50% { transform: translateY(-18px) scale(1.25); opacity: 0.9; }
  }
  @media (max-width: 768px) {
    .wrap { padding: 0 18px; }
  }
`;

export const SUB_HERO = {
  html: `
<section class="sub-hero">
  <div class="neon-frame" aria-hidden="true"></div>
  <div class="dna-bg" aria-hidden="true"></div>
  <div class="particles" aria-hidden="true">
    <span class="p p1"></span><span class="p p2"></span><span class="p p3"></span><span class="p p4"></span>
  </div>
  <div class="wrap">
    <div class="top-tag">
      <span class="dot"></span>
      <span>PROTOCOLO CELLULAR · EDIÇÃO LECTOR</span>
    </div>
    <h1 class="title condensed">THE SUBSTANCE</h1>
    <div class="hero-bar">
      <p class="subtitle">Have you ever dreamed of becoming the best version of yourself?</p>
      <div class="actions">
        <a class="btn-lime" href="#order">
          <span>Get the Substance</span>
          <span class="arr" aria-hidden="true">→</span>
        </a>
        <a class="btn-ghost" href="/minha-area.html#treinamentos">
          <span>Support service</span>
          <span class="arr" aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE_RESET}
.sub-hero {
  position: relative;
  overflow: hidden;
  padding: 64px 0 88px;
  border-top: 8px solid #B8FF2C;
  background: radial-gradient(circle at 60% 25%, rgba(184, 255, 44, 0.14), transparent 55%), #050705;
}
.neon-frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow: inset 0 0 90px rgba(184, 255, 44, 0.08);
  z-index: 1;
}
.dna-bg {
  position: absolute;
  inset: -5%;
  background: url('/images/substance/dna-helix-bg.jpg') center/cover no-repeat;
  opacity: 0.78;
  filter: contrast(1.08) saturate(1.15);
  animation: dnaBreathe 12s ease-in-out infinite;
  z-index: 0;
}
.sub-hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(5,7,5,0.45) 0%, rgba(5,7,5,0.25) 50%, #050705 100%);
  z-index: 1;
}
.particles { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.p {
  position: absolute;
  width: 6px; height: 6px;
  border-radius: 999px;
  background: #B8FF2C;
  box-shadow: 0 0 14px #B8FF2C;
  animation: floatDot 5.5s ease-in-out infinite;
}
.p1 { top: 22%; left: 14%; animation-delay: 0s; }
.p2 { top: 38%; right: 18%; width: 8px; height: 8px; animation-delay: 1.4s; }
.p3 { bottom: 26%; left: 32%; width: 5px; height: 5px; animation-delay: 2.7s; }
.p4 { top: 18%; right: 34%; width: 4px; height: 4px; animation-delay: 3.6s; }
.top-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(18, 24, 18, 0.72);
  border: 1px solid rgba(184, 255, 44, 0.28);
  backdrop-filter: blur(12px);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #B8FF2C;
  margin-bottom: 24px;
  animation: fadeUp 0.6s ease both;
}
.top-tag .dot {
  width: 7px; height: 7px;
  border-radius: 999px;
  background: #B8FF2C;
  box-shadow: 0 0 10px #B8FF2C;
}
.title {
  margin: 0 0 36px;
  font-size: clamp(3.4rem, 11.2vw, 9.2rem);
  font-weight: 800;
  color: #F4F7F2;
  text-shadow: 0 0 48px rgba(184, 255, 44, 0.22);
  animation: fadeUp 0.7s ease 0.08s both;
}
.hero-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  animation: fadeUp 0.8s ease 0.18s both;
}
.subtitle {
  margin: 0;
  max-width: 380px;
  font-size: 17px;
  line-height: 1.45;
  color: #DCE3D8;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}
.btn-lime, .btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 13px 24px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease, border-color 0.22s ease;
}
.btn-lime {
  background: #B8FF2C;
  color: #050705;
  box-shadow: 0 8px 28px rgba(184, 255, 44, 0.35);
}
.btn-lime:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 36px rgba(184, 255, 44, 0.55);
}
.btn-ghost {
  background: rgba(16, 20, 16, 0.72);
  color: #F4F7F2;
  border: 1px solid rgba(244, 247, 242, 0.28);
  backdrop-filter: blur(12px);
}
.btn-ghost:hover {
  border-color: #B8FF2C;
  color: #B8FF2C;
  transform: translateY(-2px);
}
.arr { transition: transform 0.22s ease; }
.btn-lime:hover .arr, .btn-ghost:hover .arr { transform: translateX(4px); }
@media (max-width: 640px) {
  .sub-hero { padding: 44px 0 60px; }
  .title { margin-bottom: 24px; }
  .actions { width: 100%; }
  .btn-lime, .btn-ghost { flex: 1 1 200px; justify-content: space-between; }
}
  `.trim(),
};

export const SUB_BALANCE = {
  html: `
<section class="sub-balance">
  <div class="wrap">
    <div class="balance-shell">
      <article class="week-card">
        <div class="week-head">
          <h3>1 regular week</h3>
          <span class="vial-ico" aria-hidden="true">
            <svg viewBox="0 0 28 28" width="26" height="26" fill="none">
              <rect x="10" y="3" width="8" height="3" rx="1" fill="#B8FF2C"/>
              <rect x="9" y="6" width="10" height="18" rx="4" stroke="#B8FF2C" stroke-width="1.6" fill="rgba(184,255,44,0.16)"/>
              <rect x="11" y="13" width="6" height="9" rx="2" fill="#B8FF2C"/>
            </svg>
          </span>
        </div>
        <p>Live your measured life, support the vital activity of your clone, follow 1 rule</p>
      </article>

      <div class="center-badge">
        <h2 class="condensed bal-title">
          <span>RESPECT</span>
          <span class="lime">THE BALANCE</span>
        </h2>
        <div class="seal" aria-hidden="true">
          <svg class="seal-ring" viewBox="0 0 110 110" width="94" height="94">
            <defs>
              <path id="sealCircle" d="M 55,55 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" />
            </defs>
            <circle cx="55" cy="55" r="46" fill="rgba(5,7,5,0.86)" stroke="rgba(184,255,44,0.35)" stroke-width="1"/>
            <text fill="#DCE3D8" font-size="9.5" font-weight="600" letter-spacing="2.2">
              <textPath href="#sealCircle">JUST FOLLOW 1 RULE • JUST FOLLOW 1 RULE •</textPath>
            </text>
          </svg>
          <span class="seal-arrow">↓</span>
        </div>
      </div>

      <article class="week-card">
        <div class="week-head">
          <h3>1 perfect week</h3>
          <span class="orb-ico" aria-hidden="true">
            <svg viewBox="0 0 28 28" width="26" height="26" fill="none">
              <circle cx="14" cy="14" r="9" stroke="#B8FF2C" stroke-width="1.6" fill="rgba(184,255,44,0.16)"/>
              <circle cx="14" cy="14" r="4.5" fill="#B8FF2C"/>
            </svg>
          </span>
        </div>
        <p>Live your perfect life, support the vital activity of your person, follow 1 rule</p>
      </article>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE_RESET}
@keyframes spinSlow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes arrowPulse {
  0%, 100% { transform: translateY(-2px); opacity: 0.75; }
  50% { transform: translateY(3px); opacity: 1; }
}
@keyframes glowPulse {
  0%, 100% { box-shadow: 0 0 14px rgba(184,255,44,0.22); }
  50% { box-shadow: 0 0 26px rgba(184,255,44,0.52); }
}
.sub-balance {
  padding: 20px 0 64px;
  background: radial-gradient(circle at 50% 50%, rgba(184, 255, 44, 0.08), transparent 65%), #050705;
}
.balance-shell {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 24px;
  padding: 28px;
  border-radius: 24px;
  background: rgba(20, 25, 20, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(20px);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.week-card {
  padding: 22px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: border-color 0.25s ease, transform 0.25s ease;
}
.week-card:hover {
  border-color: rgba(184, 255, 44, 0.45);
  transform: translateY(-3px);
}
.week-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.week-head h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #F4F7F2;
}
.vial-ico, .orb-ico {
  width: 40px; height: 40px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(184, 255, 44, 0.1);
  border: 1px solid rgba(184, 255, 44, 0.35);
  animation: glowPulse 3.5s ease-in-out infinite;
}
.week-card p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.55;
  color: #9BA698;
}
.center-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
  padding: 0 12px;
}
.bal-title {
  margin: 0;
  display: flex;
  flex-direction: column;
  font-size: clamp(2rem, 3.6vw, 3.1rem);
  font-weight: 800;
}
.seal {
  position: relative;
  width: 94px;
  height: 94px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.seal-ring {
  animation: spinSlow 16s linear infinite;
}
.seal-arrow {
  position: absolute;
  font-size: 20px;
  font-weight: 700;
  color: #B8FF2C;
  animation: arrowPulse 2s ease-in-out infinite;
}
@media (max-width: 900px) {
  .balance-shell { grid-template-columns: 1fr; padding: 20px; }
  .center-badge { order: -1; padding: 8px 0 12px; }
}
  `.trim(),
};

export const SUB_HOW_IT_WORKS = {
  html: `
<section class="sub-how">
  <div class="wrap">
    <div class="how-grid">
      <div class="how-left">
        <span class="kicker">01 · MECANISMO CELULAR</span>
        <h2 class="condensed how-title">HOW IT WORKS</h2>
        <div class="pulse-line" aria-hidden="true"><span></span></div>
      </div>
      <div class="how-card">
        <p>
          Our revolutionary substance divides your DNA and creates an identical clone. For one unique week,
          you and your clone coexist, sharing experiences and doubling your presence and potential. This allows
          you to explore life in a new way, enhancing productivity.
        </p>
        <p>
          Maintaining balance is key—only one can remain after the week ends. Once the seven days are up,
          the clone dissolves, leaving only the original. This process ensures safety and preserves the delicate
          balance of existence, making the experience profound yet temporary.
        </p>
      </div>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE_RESET}
@keyframes scanBeam {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(350%); }
}
.sub-how {
  padding: 36px 0 64px;
  background: #050705;
}
.how-grid {
  display: grid;
  grid-template-columns: minmax(220px, 340px) 1fr;
  align-items: center;
  gap: 32px;
}
.kicker {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: #B8FF2C;
  margin-bottom: 10px;
}
.how-title {
  margin: 0 0 18px;
  font-size: clamp(2.4rem, 4.8vw, 3.8rem);
  font-weight: 800;
  color: #F4F7F2;
}
.pulse-line {
  width: 140px;
  height: 2px;
  background: rgba(184, 255, 44, 0.2);
  overflow: hidden;
  border-radius: 99px;
}
.pulse-line span {
  display: block;
  width: 40%;
  height: 100%;
  background: #B8FF2C;
  box-shadow: 0 0 12px #B8FF2C;
  animation: scanBeam 2.8s ease-in-out infinite;
}
.how-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
  padding: 30px 32px;
  border-radius: 22px;
  background: rgba(20, 25, 20, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(18px);
  transition: border-color 0.25s ease;
}
.how-card:hover {
  border-color: rgba(184, 255, 44, 0.36);
}
.how-card p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: #C7D0C4;
}
@media (max-width: 860px) {
  .how-grid { grid-template-columns: 1fr; gap: 20px; }
  .how-card { grid-template-columns: 1fr; gap: 18px; padding: 22px; }
}
  `.trim(),
};

export const SUB_TRANSFORMATIONS = {
  html: `
<section class="sub-cases">
  <div class="wrap">
    <div class="cases-grid">
      <article class="case-featured">
        <div class="portrait-box">
          <img src="/images/substance/split-anna.jpg" alt="Anna split transformation portrait" />
          <span class="laser-line" aria-hidden="true"></span>
        </div>
        <div class="case-body">
          <div class="meta">
            <div class="meta-name">Name: Anna</div>
            <div class="meta-age">Age: 70 years old</div>
          </div>
          <p class="case-line"><strong>The problem:</strong> There was not enough time for personal hobbies</p>
          <p class="case-line"><strong>The result:</strong> I got a week for rest and self-reflection, returning to work with renewed energy.</p>
          <details class="more-det">
            <summary class="btn-more">
              <span>Read more</span>
              <span class="arr" aria-hidden="true">→</span>
            </summary>
            <p class="more-txt">
              Protocolo #019 concluído sem desvios. Alternância rigorosa de 7 dias manteve o equilíbrio celular e permitiu dedicação integral a novos aprendizados e projetos pessoais.
            </p>
          </details>
        </div>
      </article>

      <article class="case-side">
        <div class="portrait-box side-portrait">
          <img src="/images/substance/split-man.jpg" alt="Subject 042 split transformation portrait" />
          <span class="laser-line" aria-hidden="true"></span>
          <div class="side-badge">
            <span class="dot"></span>
            <span>SUBJECT #042 · BALANCE VERIFIED</span>
          </div>
        </div>
      </article>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE_RESET}
@keyframes laserPulse {
  0%, 100% { opacity: 0.72; box-shadow: 0 0 12px #B8FF2C, 0 0 28px rgba(184,255,44,0.6); }
  50% { opacity: 1; box-shadow: 0 0 20px #B8FF2C, 0 0 42px rgba(184,255,44,0.95); }
}
.sub-cases {
  padding: 20px 0 68px;
  background: radial-gradient(circle at 25% 50%, rgba(184, 255, 44, 0.08), transparent 55%), #050705;
}
.cases-grid {
  display: grid;
  grid-template-columns: 1.65fr 1fr;
  gap: 24px;
  align-items: stretch;
}
.case-featured, .case-side {
  border-radius: 22px;
  background: rgba(20, 25, 20, 0.76);
  border: 1px solid rgba(255, 255, 255, 0.11);
  backdrop-filter: blur(18px);
  padding: 22px;
  transition: border-color 0.25s ease, transform 0.25s ease;
}
.case-featured:hover, .case-side:hover {
  border-color: rgba(184, 255, 44, 0.42);
  transform: translateY(-3px);
}
.case-featured {
  display: grid;
  grid-template-columns: 230px 1fr;
  gap: 24px;
  align-items: center;
}
.portrait-box {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  aspect-ratio: 1 / 1;
  background: #080B07;
  border: 1px solid rgba(184, 255, 44, 0.25);
}
.side-portrait {
  height: 100%;
  min-height: 250px;
}
.portrait-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s ease;
}
.case-featured:hover .portrait-box img,
.case-side:hover .portrait-box img {
  transform: scale(1.04);
}
.laser-line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 2px;
  transform: translateX(-50%);
  background: #B8FF2C;
  animation: laserPulse 2.4s ease-in-out infinite;
  pointer-events: none;
}
.meta { margin-bottom: 14px; }
.meta-name { font-size: 22px; font-weight: 700; color: #F4F7F2; }
.meta-age { font-size: 16px; font-weight: 500; color: #DCE3D8; }
.case-line {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.5;
  color: #9BA698;
}
.case-line strong { color: #F4F7F2; font-weight: 600; }
.more-det { margin-top: 16px; }
.btn-more {
  list-style: none;
  display: inline-flex;
  align-items: center;
  gap: 16px;
  padding: 11px 22px;
  border-radius: 999px;
  background: #B8FF2C;
  color: #050705;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.btn-more::-webkit-details-marker { display: none; }
.btn-more:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(184, 255, 44, 0.42);
}
.more-txt {
  margin: 12px 0 0;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(184, 255, 44, 0.08);
  border: 1px solid rgba(184, 255, 44, 0.24);
  font-size: 13px;
  line-height: 1.55;
  color: #DCE3D8;
}
.side-badge {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(5, 7, 5, 0.8);
  border: 1px solid rgba(184, 255, 44, 0.3);
  backdrop-filter: blur(10px);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #B8FF2C;
}
.side-badge .dot {
  width: 6px; height: 6px;
  border-radius: 999px;
  background: #B8FF2C;
  box-shadow: 0 0 8px #B8FF2C;
}
@media (max-width: 960px) {
  .cases-grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .case-featured { grid-template-columns: 1fr; }
  .portrait-box { max-width: 260px; margin: 0 auto; width: 100%; }
}
  `.trim(),
};

export const SUB_ORDER_FOOTER = {
  html: `
<section id="order" class="sub-order">
  <div class="wrap">
    <div class="order-row">
      <h2 class="condensed order-title">PLACE AN ORDER</h2>
      <div class="order-pills">
        <a class="pill-field" href="/minha-area.html#cadastro">Your name</a>
        <a class="pill-field" href="/minha-area.html#cadastro">Your phone</a>
        <a class="pill-field" href="/minha-area.html#cadastro">Your e-mail</a>
        <a class="pill-cta" href="/minha-area.html#trilhas">
          <span>Get the Substance</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
    <div class="closing">
      <div class="condensed closing-text">TAKE CARE OF YOURSELF</div>
      <div class="credits">
        <span>INSPIRED BY THE SUBSTANCE · ARINA PROSTAKOVA</span>
        <span class="lime">LECTOR VITRINE EDITION</span>
      </div>
    </div>
  </div>
</section>
  `.trim(),
  css: `
${BASE_RESET}
.sub-order {
  padding: 56px 0 42px;
  background: radial-gradient(circle at 50% 100%, rgba(184, 255, 44, 0.14), transparent 60%), #050705;
  border-bottom: 8px solid #B8FF2C;
}
.order-row {
  display: grid;
  grid-template-columns: minmax(220px, 320px) 1fr;
  align-items: center;
  gap: 28px;
  padding-bottom: 56px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.order-title {
  margin: 0;
  font-size: clamp(2.2rem, 4.4vw, 3.4rem);
  font-weight: 800;
  color: #F4F7F2;
}
.order-pills {
  display: grid;
  grid-template-columns: repeat(2, minmax(180px, 1fr));
  gap: 14px;
}
.pill-field, .pill-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 22px;
  border-radius: 999px;
  font-size: 13.5px;
  text-decoration: none;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.pill-field {
  background: rgba(20, 25, 20, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #9BA698;
}
.pill-field:hover {
  border-color: #B8FF2C;
  color: #F4F7F2;
  transform: translateY(-1px);
}
.pill-cta {
  background: #B8FF2C;
  color: #050705;
  font-weight: 600;
  box-shadow: 0 8px 26px rgba(184, 255, 44, 0.35);
}
.pill-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 34px rgba(184, 255, 44, 0.52);
}
.closing {
  padding-top: 48px;
  text-align: center;
}
.closing-text {
  font-size: clamp(2.3rem, 6.2vw, 4.8rem);
  font-weight: 800;
  color: #F4F7F2;
  letter-spacing: -0.01em;
  text-shadow: 0 0 36px rgba(184, 255, 44, 0.2);
}
.credits {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #7D887A;
}
@media (max-width: 860px) {
  .order-row { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .order-pills { grid-template-columns: 1fr; }
}
  `.trim(),
};
