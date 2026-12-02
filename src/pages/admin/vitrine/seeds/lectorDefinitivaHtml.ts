/**
 * Seções "HTML e CSS" da vitrine definitiva da Lector (`vit-lector-definitiva`).
 *
 * Identidade visual fiel ao logotipo oficial (src/assets/logo-lector.svg) e tokens da plataforma:
 * - Navy profundo: #00204D, #030F28, #041433, #08204D
 * - Laranja oficial Lector: #F66B0A, #FF7A1A
 * - Azul de apoio: #2563EB, #60A5FA
 * - Neutros de contraste (seção Lector Claro): #F7F9FC, #FFFFFF, #CBD5E1
 *
 * Recursos do editor explorados:
 * - Tudo-em-CSS (Zero <script>/<input>, 100% compatível com Shadow DOM + htmlSeguro.ts)
 * - Container queries (@container) em todas as seções para desktop, tablet e celular
 * - Interatividade pura com `:has()`, `:hover`, `:focus-visible` e `<details><summary>`
 * - Animações com propósito (@keyframes, orbital glow, @supports animation-timeline: view())
 * - Respeito integral a `prefers-reduced-motion: reduce`
 */

const BASE = `.vh-raiz {
  --ln-deep: #020A1C;
  --ln-bg: #030F28;
  --ln-navy: #00204D;
  --ln-card: #081C44;
  --ln-card-2: #0C2454;
  --ln-line: rgba(96, 165, 250, 0.18);
  --ln-ink: #F8FAFC;
  --ln-ink-2: #C2D1E8;
  --ln-muted: #93A9C9;
  --ln-orange: #F66B0A;
  --ln-orange-br: #FF7A1A;
  --ln-orange-ink: #B8430A;
  --ln-blue: #2563EB;
  --ln-sky: #60A5FA;
  --ln-grad: linear-gradient(110deg, #F66B0A 0%, #FF8B2E 52%, #FFB36B 100%);
  --ln-spectrum: linear-gradient(90deg, #2563EB 0%, #60A5FA 35%, #F66B0A 72%, #FF9E4F 100%);
  --ln-display: "Outfit", "Plus Jakarta Sans", "Inter", sans-serif;
  --ln-suave: cubic-bezier(0.2, 0.72, 0.12, 1);
}
.kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  color: #FF9E4F;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}
.kicker::before {
  content: "";
  width: 24px;
  height: 2px;
  border-radius: 999px;
  background: var(--ln-spectrum);
}
h1, h2, h3 { font-family: var(--ln-display); }
@supports (animation-timeline: view()) {
  .revela {
    animation: lnRevelar linear both;
    animation-timeline: view();
    animation-range: entry 4% cover 24%;
  }
}
@keyframes lnRevelar {
  from { opacity: 0; transform: translateY(34px) scale(0.985); }
  to { opacity: 1; transform: none; }
}
@keyframes lnGirar { to { transform: rotate(360deg); } }
@keyframes lnFluir { to { background-position: 200% 0; } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}`;

const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// ── 1. Capa Orbital Fullscreen ──────────────────────────────────────────
export const LEC_CAPA = {
  html: `<section class="capa">
  <div class="fundo" aria-hidden="true">
    <img class="arte" src="/images/lector-nova/hero-lector-orbital.jpg" alt="" />
    <span class="grade"></span>
    <span class="halo h1"></span>
    <span class="halo h2"></span>
    <span class="grao"></span>
  </div>

  <div class="palco">
    <div class="conteudo">
      <div class="marca-row">
        <img class="logo" src="/logo-lector-branco.svg" alt="Lector" width="132" height="26" />
        <span class="selo"><span class="ponto"></span>Plataforma Tudo-em-Um · IA Nativa</span>
      </div>

      <h1>
        <span class="l1">Educação corporativa</span>
        <span class="l2">em uma única <em>órbita.</em></span>
      </h1>

      <p class="sub">LMS, Webconferência, Autoria, IA Privada, Rede Social, Gestão de Talentos e Documentos no mesmo login — com a identidade visual e a escala da sua empresa.</p>

      <div class="acoes">
        <a class="btn" href="/minha-area.html#trilhas">Explorar trilhas & cursos <span aria-hidden="true">→</span></a>
        <a class="btn2" href="/minha-area.html#treinamentos">Acessar catálogo Lector</a>
      </div>

      <ul class="provas">
        <li><strong>+20 anos</strong> de mercado</li>
        <li><strong>+1,5M</strong> usuários ativos</li>
        <li><strong>7 ferramentas</strong> em 1 login</li>
        <li><strong>Microsoft</strong> Parceiro LATAM</li>
      </ul>
    </div>

    <aside class="hud" aria-label="Resumo operacional da plataforma Lector">
      <div class="hud-top">
        <img src="/images/lector-nova/simbolo-lector-branco.svg" alt="" width="34" height="30" />
        <div>
          <strong>Ecossistema Lector Live</strong>
          <span>IA Privada · LGPD · SLA 99,9%</span>
        </div>
        <i class="status" title="Operacional"></i>
      </div>
      <div class="hud-chips">
        <span>LMS & SCORM</span>
        <span>Webconferência</span>
        <span>IA Copiloto Lívia</span>
        <span>Rede & Gamificação</span>
        <span>Matriz PDI & NR-1</span>
        <span>Documentos</span>
      </div>
      <div class="hud-metric">
        <div>
          <small>Tempo médio para criar cursos com IA</small>
          <b>&lt; 30 min</b>
        </div>
        <div class="bar-mini" aria-hidden="true"><span style="--w:88%"></span></div>
      </div>
    </aside>
  </div>

  <span class="rolar" aria-hidden="true"><span></span></span>
</section>`,
  css: `${BASE}
.capa {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: max(650px, calc(100vh - 56px));
  padding: clamp(64px, 7cqi, 108px) clamp(24px, 7cqi, 128px) 92px;
  overflow: hidden;
  isolation: isolate;
  background: var(--ln-deep);
  color: var(--ln-ink);
}
.fundo { position: absolute; inset: 0; z-index: -1; }
.arte {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 72% 50%;
  transform: scale(1.03);
  animation: lnZoom 22s var(--ln-suave) infinite alternate;
}
.fundo::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(92deg, rgba(2, 10, 28, 0.98) 0%, rgba(3, 15, 40, 0.90) 38%, rgba(4, 20, 51, 0.42) 68%, rgba(4, 20, 51, 0.14) 100%),
    linear-gradient(0deg, rgba(3, 15, 40, 0.96) 0%, rgba(3, 15, 40, 0) 34%);
}
.grade {
  position: absolute;
  inset: 0;
  opacity: 0.25;
  background-image:
    linear-gradient(rgba(96, 165, 250, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(96, 165, 250, 0.08) 1px, transparent 1px);
  background-size: 64px 64px;
  -webkit-mask-image: radial-gradient(75% 75% at 32% 45%, #000, transparent 100%);
  mask-image: radial-gradient(75% 75% at 32% 45%, #000, transparent 100%);
}
.halo { position: absolute; border-radius: 50%; filter: blur(95px); pointer-events: none; mix-blend-mode: screen; }
.h1 { left: -140px; top: -140px; width: 520px; height: 520px; opacity: 0.42; background: radial-gradient(circle, #2563EB, transparent 68%); animation: lnFlutuar 16s ease-in-out infinite alternate; }
.h2 { right: 8%; bottom: -180px; width: 460px; height: 460px; opacity: 0.34; background: radial-gradient(circle, #F66B0A, transparent 68%); animation: lnFlutuar 18s ease-in-out infinite alternate-reverse; }
.grao { position: absolute; inset: 0; opacity: 0.07; mix-blend-mode: overlay; background-image: ${GRAO}; }

.palco {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(290px, 390px);
  align-items: end;
  gap: clamp(32px, 5cqi, 72px);
  width: 100%;
  max-width: 1380px;
  margin: 0 auto;
}
.conteudo { max-width: 780px; }
.marca-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 20px;
  animation: lnEntrar 0.85s 0.06s both var(--ln-suave);
}
.logo { display: block; height: 28px; width: auto; }
.selo {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(8, 32, 77, 0.72);
  box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.42), 0 8px 24px -10px rgba(246, 107, 10, 0.35);
  backdrop-filter: blur(12px);
  color: #FFD2AE;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
}
.ponto {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #FF7A1A;
  box-shadow: 0 0 0 0 rgba(246, 107, 10, 0.7);
  animation: lnPulso 2s ease-out infinite;
}

h1 {
  margin: 28px 0 0;
  font-size: clamp(44px, 6.8cqi, 96px);
  font-weight: 800;
  line-height: 0.94;
  letter-spacing: -0.045em;
  color: #FFFFFF;
}
h1 > span { display: block; animation: lnEntrar 0.95s both var(--ln-suave); }
.l1 { animation-delay: 0.16s; }
.l2 { animation-delay: 0.28s; }
h1 em {
  font-style: normal;
  background: linear-gradient(95deg, #F66B0A 0%, #FF8B2E 42%, #FFB870 72%, #F66B0A 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: lnFluir 7s linear infinite;
}

.sub {
  margin: 26px 0 0;
  max-width: 50ch;
  color: var(--ln-ink-2);
  font-size: clamp(16.5px, 1.45cqi, 20px);
  line-height: 1.62;
  animation: lnEntrar 0.95s 0.4s both var(--ln-suave);
}
.acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 34px;
  animation: lnEntrar 0.95s 0.52s both var(--ln-suave);
}
.btn, .btn2 {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 56px;
  padding: 0 28px;
  border-radius: 999px;
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.35s var(--ln-suave), box-shadow 0.35s, background 0.25s, filter 0.25s;
}
.btn {
  background: linear-gradient(135deg, #FF7A1A 0%, #DF5504 100%);
  color: #FFFFFF;
  box-shadow: 0 18px 44px -14px rgba(246, 107, 10, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.28);
}
.btn span { transition: transform 0.35s var(--ln-suave); }
.btn:hover { transform: translateY(-2px); filter: brightness(1.07); box-shadow: 0 24px 56px -14px rgba(246, 107, 10, 0.95); }
.btn:hover span { transform: translateX(4px); }
.btn2 {
  background: rgba(8, 32, 77, 0.55);
  color: #FFFFFF;
  box-shadow: inset 0 0 0 1.5px rgba(147, 197, 253, 0.35);
  backdrop-filter: blur(10px);
}
.btn2:hover { background: rgba(37, 99, 235, 0.24); box-shadow: inset 0 0 0 1.5px rgba(147, 197, 253, 0.72); transform: translateY(-2px); }

.provas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 26px;
  margin: 44px 0 0;
  padding: 20px 0 0;
  border-top: 1px solid rgba(96, 165, 250, 0.18);
  list-style: none;
  animation: lnEntrar 0.95s 0.64s both var(--ln-suave);
}
.provas li {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-size: 13.5px;
  color: var(--ln-muted);
}
.provas strong {
  color: #FFFFFF;
  font-weight: 700;
}

/* HUD Lateral Lector Live */
.hud {
  padding: 22px;
  border-radius: 24px;
  background: linear-gradient(165deg, rgba(8, 32, 77, 0.78) 0%, rgba(3, 15, 40, 0.88) 100%);
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.24), 0 32px 68px -28px rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(18px);
  animation: lnEntrar 1s 0.58s both var(--ln-suave);
  transition: transform 0.5s var(--ln-suave), box-shadow 0.5s;
}
.hud:hover {
  transform: translateY(-4px);
  box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.48), 0 38px 76px -28px rgba(246, 107, 10, 0.35);
}
.hud-top {
  display: flex;
  align-items: center;
  gap: 12px;
}
.hud-top div { display: flex; flex-direction: column; min-width: 0; }
.hud-top strong { font-size: 14.5px; font-weight: 700; color: #fff; }
.hud-top span { font-size: 12px; color: var(--ln-muted); }
.status {
  margin-left: auto;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #22C55E;
  box-shadow: 0 0 12px #22C55E;
}
.hud-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 18px;
}
.hud-chips span {
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.11);
  font-size: 11.5px;
  font-weight: 600;
  color: #E2EAF6;
}
.hud-chips span:nth-child(3) {
  background: rgba(246, 107, 10, 0.18);
  box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.48);
  color: #FFC394;
}
.hud-metric {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid rgba(96, 165, 250, 0.16);
}
.hud-metric > div:first-child {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.hud-metric small { font-size: 12px; color: var(--ln-muted); }
.hud-metric b { font-family: var(--ln-display); font-size: 22px; color: #FF9E4F; }
.bar-mini {
  height: 6px;
  margin-top: 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  overflow: hidden;
}
.bar-mini span {
  display: block;
  width: var(--w);
  height: 100%;
  border-radius: 999px;
  background: var(--ln-spectrum);
}

.rolar {
  position: absolute;
  left: 50%;
  bottom: 24px;
  width: 24px;
  height: 40px;
  margin-left: -12px;
  border-radius: 12px;
  box-shadow: inset 0 0 0 1.5px rgba(147, 197, 253, 0.36);
}
.rolar span {
  position: absolute;
  left: 50%;
  top: 8px;
  width: 4px;
  height: 8px;
  margin-left: -2px;
  border-radius: 2px;
  background: #FF7A1A;
  animation: lnDescer 1.8s ease-in-out infinite;
}

@keyframes lnEntrar { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
@keyframes lnZoom { to { transform: scale(1.1) translateX(-1%); } }
@keyframes lnFlutuar { to { transform: translate(45px, 30px) scale(1.08); } }
@keyframes lnPulso { 0% { box-shadow: 0 0 0 0 rgba(246, 107, 10, 0.7); } 75%, 100% { box-shadow: 0 0 0 10px rgba(246, 107, 10, 0); } }
@keyframes lnDescer { 0% { opacity: 0; transform: translateY(0); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(13px); } }

@container (max-width: 980px) {
  .palco { grid-template-columns: 1fr; }
  .hud { max-width: 460px; }
}
@container (max-width: 680px) {
  .capa { min-height: 700px; padding-top: 44px; padding-bottom: 64px; }
  .arte { object-position: 78% 18%; opacity: 0.72; }
  .fundo::after {
    background: linear-gradient(0deg, rgba(2, 10, 28, 0.99) 34%, rgba(3, 15, 40, 0.78) 68%, rgba(3, 15, 40, 0.45) 100%);
  }
  .rolar { display: none; }
}`,
};

// ── 2. Faixa Cinética das 7 Ferramentas & Capacidades ───────────────────
const itensFaixa = (lista: string[]) => [...lista, ...lista].map((t) => `<span>${t}</span><b>◆</b>`).join('');
export const LEC_FAIXA = {
  html: `<div class="faixa" aria-hidden="true">
  <div class="trilho t1">${itensFaixa(['LMS Corporativo', 'IA Lector Privada', 'Webconferência Nativa', 'Autoria em Minutos', 'Rede Social', 'Gestão de Talentos', 'Documentos'])}</div>
  <div class="trilho t2">${itensFaixa(['Certificados QR Code', 'White Label Completo', 'Copiloto de Vendas', 'Conformidade NR-1', 'Gamificação & Loja', 'PWA Mobile'])}</div>
</div>`,
  css: `${BASE}
.faixa {
  padding: 34px 0;
  overflow: hidden;
  background: var(--ln-deep);
  box-shadow: inset 0 1px 0 var(--ln-line), inset 0 -1px 0 var(--ln-line);
}
.trilho {
  display: flex;
  align-items: center;
  gap: 28px;
  width: max-content;
  white-space: nowrap;
  animation: lnCorrer 44s linear infinite;
}
.t2 { margin-top: 10px; animation-direction: reverse; animation-duration: 54s; }
.faixa:hover .trilho { animation-play-state: paused; }
span {
  font-family: var(--ln-display);
  font-size: clamp(32px, 5.4cqi, 72px);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.035em;
  color: transparent;
  -webkit-text-stroke: 1.25px rgba(194, 209, 232, 0.34);
  transition: -webkit-text-stroke-color 0.3s, color 0.3s;
}
span:nth-of-type(3n+1) {
  background: var(--ln-grad);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-stroke: 0;
}
span:hover { -webkit-text-stroke-color: #FFFFFF; }
b { color: rgba(246, 107, 10, 0.62); font-size: 18px; }
@keyframes lnCorrer { to { transform: translateX(-50%); } }`,
};

// ── 3. Bento Grid Editorial: Potencial da Plataforma ────────────────────
export const LEC_BENTO = {
  html: `<section class="bento">
  <header class="cab revela">
    <p class="kicker">Ecossistema Lector</p>
    <h2>Todo o potencial do aprendizado corporativo em <em>camadas integradas.</em></h2>
    <p class="lead">Elimine até 5 ferramentas isoladas. Na Lector, criação com IA, aulas ao vivo, certificações e performance falam a mesma língua.</p>
  </header>

  <div class="grade">
    <!-- 01. IA Lector -->
    <a class="card ia revela" href="/minha-area.html#treinamentos">
      <img src="/images/lector-nova/studio-ia-autoria.jpg" alt="" loading="lazy" />
      <div class="ia-ui" aria-hidden="true">
        <div class="ia-badge"><i>✦</i> IA Lector · 100% Privada</div>
        <div class="ia-fluxo">
          <span>Manual_NR1.pdf</span>
          <b>→</b>
          <strong>6 Módulos + Quiz Comentado</strong>
        </div>
      </div>
      <div class="txt">
        <span class="num">01 · IA Nativa & Lívia</span>
        <h3>Do documento ao curso pronto <em>em minutos</em></h3>
        <p>Gere módulos didáticos, quizzes com gabarito e resumos objetivos sem expor dados da sua empresa a modelos públicos.</p>
        <span class="chip">Ver cursos gerados <i>→</i></span>
      </div>
    </a>

    <!-- 02. Autoria & Microlearning -->
    <a class="card auto revela" href="/minha-area.html#treinamentos">
      <div class="auto-preview" aria-hidden="true">
        <span>Vídeo HD</span>
        <span>SCORM 1.2 / 2004</span>
        <span>PDF Interativo</span>
        <span>Avaliação Ponderada</span>
      </div>
      <div class="txt">
        <span class="num">02 · Autoria Própria</span>
        <h3>Estúdio ágil e <em>microlearning</em></h3>
        <p>Monte pílulas de 3 a 5 minutos com banco de questões e publicação instantânea nas vitrines.</p>
      </div>
    </a>

    <!-- 03. Certificados QR Code -->
    <div class="card cert revela">
      <div class="selo-qr" aria-hidden="true">
        <svg viewBox="0 0 110 110">
          <circle cx="55" cy="55" r="46" class="ring-bg" />
          <circle cx="55" cy="55" r="46" class="ring-fg" />
        </svg>
        <div class="qr-grid">
          <i></i><i></i><i class="o"></i><i></i>
          <i></i><i class="o"></i><i></i><i></i>
          <i class="o"></i><i></i><i class="o"></i><i></i>
          <i></i><i></i><i></i><i class="o"></i>
        </div>
      </div>
      <span class="num">03 · Compliance</span>
      <h3>Certificados <em>QR Code</em></h3>
      <p>Emissão instantânea com validação criptográfica para auditorias.</p>
    </div>

    <!-- 04. TCO & 1 Login -->
    <div class="card tco revela">
      <div class="tco-num"><b>1</b><span>único<br/>login</span></div>
      <p>Substitua LMS legado, Zoom externo, intranet e formulários soltos em <strong>um só contrato</strong>.</p>
    </div>

    <!-- 05. Webconferência Nativa -->
    <a class="card conf revela" href="/minha-area.html#treinamentos">
      <img src="/images/lector-nova/conexao-webconf.jpg" alt="" loading="lazy" />
      <div class="live-pill" aria-hidden="true">
        <span class="rec"></span>Sala Nativa no Navegador · Presença Automática
      </div>
      <div class="txt">
        <span class="num">04 · Aulas Síncronas</span>
        <h3>Webconferência própria sem <em>plugins externos</em></h3>
        <p>Lista de presença pelo tempo exato de permanência, enquetes ao vivo e gravação automática direto para o catálogo do aluno.</p>
      </div>
    </a>

    <!-- 06. Engajamento & Microlearning -->
    <div class="card eng revela">
      <b>3–5<small>min</small></b>
      <p>por aula em pílulas focadas no ritmo do colaborador.</p>
      <div class="barras" aria-hidden="true">
        <i style="--h:34%"></i><i style="--h:52%"></i><i style="--h:46%"></i>
        <i style="--h:72%"></i><i style="--h:68%"></i><i style="--h:88%"></i><i style="--h:98%"></i>
      </div>
    </div>
  </div>
</section>`,
  css: `${BASE}
.bento { padding: 20px 0 12px; color: var(--ln-ink); }
.cab { max-width: 820px; margin-bottom: 36px; }
h2 {
  margin: 16px 0 0;
  font-size: clamp(32px, 4.6cqi, 56px);
  font-weight: 800;
  line-height: 1.03;
  letter-spacing: -0.04em;
  color: #FFFFFF;
}
h2 em {
  font-style: normal;
  background: var(--ln-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.lead { margin: 16px 0 0; max-width: 58ch; color: var(--ln-ink-2); font-size: 17px; line-height: 1.6; }

.grade {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: minmax(250px, auto);
  gap: 18px;
  grid-template-areas:
    "ia ia auto auto"
    "ia ia cert tco"
    "conf conf conf eng";
}
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 250px;
  padding: 28px;
  overflow: hidden;
  border-radius: 28px;
  background: var(--ln-card);
  box-shadow: inset 0 0 0 1px var(--ln-line), 0 20px 50px -30px rgba(0, 0, 0, 0.7);
  color: var(--ln-ink);
  text-decoration: none;
  isolation: isolate;
  transition: transform 0.45s var(--ln-suave), box-shadow 0.45s var(--ln-suave);
}
.card:hover { transform: translateY(-5px); }
.card img {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1.2s var(--ln-suave);
}
.card:hover img { transform: scale(1.06); }
.card::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, rgba(3, 15, 40, 0.14) 0%, rgba(3, 15, 40, 0.94) 88%);
}

.num {
  color: #93C5FD;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
h3 {
  margin: 8px 0 0;
  font-size: clamp(24px, 2.8cqi, 36px);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.03em;
  color: #FFFFFF;
}
h3 em { font-style: normal; color: #FF9E4F; }
.card p { margin: 10px 0 0; max-width: 46ch; color: var(--ln-ink-2); font-size: 15px; line-height: 1.55; }

/* Card 1: IA */
.ia { grid-area: ia; min-height: 520px; justify-content: space-between; }
.ia:hover { box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.55), 0 36px 80px -36px rgba(246, 107, 10, 0.45); }
.ia-ui {
  align-self: flex-start;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 16px;
  background: rgba(3, 15, 40, 0.74);
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.25);
  backdrop-filter: blur(12px);
}
.ia-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #FFB37A; }
.ia-badge i { font-style: normal; color: #FF7A1A; }
.ia-fluxo { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; }
.ia-fluxo span { padding: 4px 8px; border-radius: 8px; background: rgba(37, 99, 235, 0.28); color: #BFDBFE; font-family: monospace; }
.ia-fluxo b { color: #FF7A1A; }
.ia-fluxo strong { color: #FFFFFF; font-weight: 600; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  margin-top: 18px;
  padding: 10px 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(10px);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  transition: background 0.3s;
}
.chip i { font-style: normal; transition: transform 0.3s var(--ln-suave); }
.ia:hover .chip { background: #F66B0A; }
.ia:hover .chip i { transform: translateX(4px); }

/* Card 2: Autoria */
.auto {
  grid-area: auto;
  justify-content: space-between;
  background: linear-gradient(155deg, #0B2353 0%, #061639 100%);
}
.auto::after { display: none; }
.auto:hover { box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.55), 0 32px 64px -36px rgba(37, 99, 235, 0.55); }
.auto-preview { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.auto-preview span {
  padding: 7px 12px;
  border-radius: 10px;
  background: rgba(37, 99, 235, 0.18);
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.32);
  color: #DBEAFE;
  font-size: 12.5px;
  font-weight: 600;
  transition: transform 0.3s var(--ln-suave), background 0.3s;
}
.auto:hover .auto-preview span:nth-child(even) {
  background: rgba(246, 107, 10, 0.22);
  box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.5);
  color: #FFD2AE;
}

/* Card 3: Certificado QR */
.cert {
  grid-area: cert;
  align-items: flex-start;
  justify-content: flex-end;
  background: radial-gradient(110% 90% at 50% 0%, #102D69 0%, #07193D 100%);
}
.cert::after { display: none; }
.cert:hover { box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.5), 0 28px 60px -34px rgba(246, 107, 10, 0.4); }
.selo-qr {
  position: relative;
  display: grid;
  place-items: center;
  width: 92px;
  height: 92px;
  margin-bottom: 14px;
}
.selo-qr svg { position: absolute; inset: 0; animation: lnGirar 18s linear infinite; }
.ring-bg { fill: none; stroke: rgba(96, 165, 250, 0.2); stroke-width: 2; }
.ring-fg { fill: none; stroke: #F66B0A; stroke-width: 2.5; stroke-dasharray: 48 22; stroke-linecap: round; }
.qr-grid { display: grid; grid-template-columns: repeat(4, 9px); gap: 3px; }
.qr-grid i { width: 9px; height: 9px; border-radius: 2px; background: rgba(255, 255, 255, 0.85); }
.qr-grid i.o { background: #F66B0A; }
.cert h3 { font-size: 24px; }

/* Card 4: TCO 1 login */
.tco {
  grid-area: tco;
  justify-content: space-between;
  background: linear-gradient(155deg, #0D2963 0%, #071739 100%);
}
.tco::after { display: none; }
.tco:hover { box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.55); }
.tco-num { display: flex; align-items: center; gap: 12px; }
.tco-num b {
  font-family: var(--ln-display);
  font-size: 76px;
  font-weight: 800;
  line-height: 0.85;
  letter-spacing: -0.05em;
  background: var(--ln-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.tco-num span { font-size: 16px; font-weight: 700; line-height: 1.2; color: #FFFFFF; }
.tco strong { color: #FF9E4F; }

/* Card 5: Webconf */
.conf { grid-area: conf; min-height: 310px; justify-content: space-between; }
.conf img { object-position: 50% 42%; }
.conf:hover { box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.55), 0 36px 80px -38px rgba(37, 99, 235, 0.5); }
.live-pill {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(3, 15, 40, 0.78);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
  font-size: 12px;
  font-weight: 600;
  color: #E2EAF6;
}
.rec { width: 8px; height: 8px; border-radius: 50%; background: #EF4444; box-shadow: 0 0 10px #EF4444; }

/* Card 6: Engajamento / Microlearning */
.eng {
  grid-area: eng;
  justify-content: space-between;
  background: linear-gradient(195deg, #0D275C 0%, #061433 100%);
}
.eng::after { display: none; }
.eng:hover { box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.5); }
.eng b {
  font-family: var(--ln-display);
  font-size: 64px;
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: -0.05em;
  background: var(--ln-spectrum);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.eng small { margin-left: 4px; font-size: 22px; }
.barras { display: flex; align-items: flex-end; gap: 6px; height: 72px; margin-top: 16px; }
.barras i {
  flex: 1;
  height: var(--h);
  border-radius: 6px 6px 3px 3px;
  background: linear-gradient(180deg, #60A5FA 0%, #2563EB 100%);
  transform-origin: bottom;
}
.barras i:nth-child(n+5) { background: linear-gradient(180deg, #FFB36B 0%, #F66B0A 100%); }
@supports (animation-timeline: view()) {
  .barras i { animation: lnCrescer linear both; animation-timeline: view(); animation-range: entry 8% cover 38%; }
}
@keyframes lnCrescer { from { transform: scaleY(0); } to { transform: scaleY(1); } }

@container (max-width: 940px) {
  .grade {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "ia ia"
      "auto auto"
      "cert tco"
      "conf conf"
      "eng eng";
  }
  .ia { min-height: 440px; }
}
@container (max-width: 560px) {
  .grade {
    grid-template-columns: 1fr;
    grid-template-areas: "ia" "auto" "cert" "tco" "conf" "eng";
  }
  .ia { min-height: 400px; }
  .card { padding: 22px; border-radius: 22px; }
}`,
};

// ── 4. Hub Interativo das 7 Ferramentas da Lector (Pure CSS :has()) ──────
const FERRAMENTAS: [string, string, string, string, string][] = [
  ['LMS & Trilhas', 'Trilhas com Pré-requisitos', 'Jornadas sequenciais ou modulares por cargo e área, player HD multiformato (vídeo, SCORM 1.2/2004, PDF e avaliações) com certificados QR Code e recertificação automática.', 'Trilhas & Certificações', '#F66B0A'],
  ['Webconferência', 'Aulas ao Vivo sem Plugins', 'Salas virtuais direto no navegador com 1 clique. Lista de presença automática pelo tempo de permanência, chat, enquetes interativas e gravação na nuvem direto para o LMS.', 'Síncrono Integrado', '#3B82F6'],
  ['Autoria Própria', 'Estúdio de Cursos & Quizzes', 'Crie aulas interativas e pílulas de microlearning a partir de manuais e PDFs. Banco de questões configurável com pesos, tentativas limitadas e nota de corte.', 'Estúdio Criativo', '#FF8B2E'],
  ['IA Lector', 'Copiloto Privado Corporativo', 'IA nativa treinada exclusivamente no conhecimento da sua organização. Cria cursos, avaliações comentadas e responde aos colaboradores com total sigilo LGPD.', 'IA Generativa Segura', '#F66B0A'],
  ['Rede Social', 'Comunidades & Gamificação', 'Feed de conquistas, canais temáticos por área, curtidas, menções (@), pontos, emblemas (badges), ranking entre equipes e troca de pontos na Loja de Recompensas.', 'Cultura & Engajamento', '#60A5FA'],
  ['Talentos & PDI', 'Matriz de Competências', 'Mapeie Hard e Soft Skills, identifique gaps antes que afetem resultados, aplique diagnósticos (Liderança, Perfil, NR-1) e gere Planos de Desenvolvimento Individual.', 'Performance RH', '#FF9E4F'],
  ['Documentos', 'Governança & Políticas', 'Repositório centralizado com controle granular de permissões por cargo, histórico de versões, busca indexada instantânea e registro auditável de ciência de leitura.', 'Base Central', '#38BDF8'],
];

export const LEC_ORBIT = {
  html: `<section class="orbita-sec">
  <div class="orb-wrap">
    <div class="texto revela">
      <p class="kicker">7 Ferramentas · 1 Único Login</p>
      <h2>Tudo que uma empresa moderna precisa — <em>conectado ao centro.</em></h2>
      <p>Em vez de colar sistemas diferentes que não conversam, a Lector reúne sete módulos nativos ao redor da mesma experiência. <strong>Passe o mouse ou toque em cada ferramenta</strong> para inspecionar o módulo.</p>

      <div class="lista-pills" aria-label="Selecionar ferramenta Lector">
        ${FERRAMENTAS.map(([curto, , , , cor], i) => `<button type="button" class="pill f${i + 1}" style="--c:${cor}"><span>0${i + 1}</span>${curto}</button>`).join('\n        ')}
      </div>
    </div>

    <div class="visor revela">
      <div class="anel-ext" aria-hidden="true"></div>
      <div class="anel-int" aria-hidden="true"></div>

      <div class="nucleo">
        <div class="card-center c-padrao">
          <img src="/images/lector-nova/simbolo-lector-branco.svg" alt="Símbolo Lector" width="64" height="57" />
          <strong>Ecossistema Lector</strong>
          <p>Passe o mouse ou toque em qualquer uma das 7 ferramentas para ver o que ela entrega na prática.</p>
          <span class="tag-base">7 módulos · Zero integrações improvisadas</span>
        </div>
        ${FERRAMENTAS.map(([curto, titulo, desc, badge, cor], i) => `
        <div class="card-center c${i + 1}" style="--c:${cor}">
          <span class="tag-mod">0${i + 1} · ${badge}</span>
          <strong>${curto}: ${titulo}</strong>
          <p>${desc}</p>
        </div>`).join('')}
      </div>

      <ul class="satelites" aria-hidden="true">
        ${FERRAMENTAS.map(([curto, , , , cor], i) => {
          const ang = -90 + (360 / FERRAMENTAS.length) * i;
          return `<li style="--a:${ang}deg; --c:${cor}"><button type="button" class="sat f${i + 1}" tabindex="-1">${curto}</button></li>`;
        }).join('\n        ')}
      </ul>
    </div>
  </div>
</section>`,
  css: `${BASE}
.orbita-sec {
  position: relative;
  padding: clamp(64px, 8cqi, 108px) clamp(24px, 7cqi, 128px);
  overflow: hidden;
  background: radial-gradient(85% 95% at 75% 50%, #09204F 0%, #030F28 60%, #020A1C 100%);
  color: var(--ln-ink);
  box-shadow: inset 0 1px 0 var(--ln-line), inset 0 -1px 0 var(--ln-line);
}
.orb-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 520px);
  align-items: center;
  gap: clamp(32px, 5cqi, 84px);
  max-width: 1380px;
  margin: 0 auto;
}
h2 {
  margin: 16px 0 0;
  font-size: clamp(32px, 4.4cqi, 54px);
  font-weight: 800;
  line-height: 1.03;
  letter-spacing: -0.04em;
  color: #FFFFFF;
}
h2 em {
  font-style: normal;
  background: var(--ln-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.texto > p:not(.kicker) {
  margin: 18px 0 0;
  max-width: 50ch;
  color: var(--ln-ink-2);
  font-size: 16.5px;
  line-height: 1.62;
}
.texto strong { color: #FFFFFF; }

.lista-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 0;
  border-radius: 999px;
  background: rgba(8, 32, 77, 0.72);
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.24);
  color: #E2EAF6;
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.25s var(--ln-suave), background 0.25s, box-shadow 0.25s, color 0.25s;
}
.pill span { font-size: 11px; font-weight: 800; color: var(--c); }
.pill:hover, .pill:focus-visible {
  background: var(--c);
  color: #030F28;
  transform: translateY(-2px);
  box-shadow: 0 12px 28px -8px var(--c);
  outline: none;
}
.pill:hover span, .pill:focus-visible span { color: #030F28; opacity: 0.75; }

.visor {
  --tam: min(500px, 92cqi);
  position: relative;
  justify-self: center;
  width: var(--tam);
  aspect-ratio: 1;
}
.anel-ext {
  position: absolute;
  inset: 14px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, rgba(37, 99, 235, 0.5), rgba(246, 107, 10, 0.8), rgba(96, 165, 250, 0.35), rgba(37, 99, 235, 0.5));
  -webkit-mask: radial-gradient(circle, transparent 67%, #000 67.4%, #000 69%, transparent 69.4%);
  mask: radial-gradient(circle, transparent 67%, #000 67.4%, #000 69%, transparent 69.4%);
  animation: lnGirar 28s linear infinite;
}
.anel-int {
  position: absolute;
  inset: 42px;
  border-radius: 50%;
  border: 1px dashed rgba(96, 165, 250, 0.22);
}
.nucleo {
  position: absolute;
  inset: 20%;
  display: grid;
  place-items: center;
  padding: 22px;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 25%, #112D66 0%, #051433 76%);
  box-shadow: inset 0 0 0 1.5px rgba(96, 165, 250, 0.28), 0 32px 72px -24px rgba(0, 0, 0, 0.9);
  text-align: center;
}
.card-center {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  opacity: 0;
  transform: translateY(8px) scale(0.96);
  transition: opacity 0.3s, transform 0.35s var(--ln-suave);
  pointer-events: none;
}
.c-padrao { opacity: 1; transform: none; }
.card-center strong {
  font-family: var(--ln-display);
  font-size: clamp(16px, 1.8cqi, 21px);
  line-height: 1.18;
  color: #FFFFFF;
}
.card-center p {
  margin: 0;
  max-width: 28ch;
  color: var(--ln-ink-2);
  font-size: clamp(11.5px, 1.2cqi, 13.5px);
  line-height: 1.48;
}
.tag-base, .tag-mod {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.tag-base { background: rgba(246, 107, 10, 0.16); color: #FF9E4F; }
.tag-mod { background: color-mix(in srgb, var(--c) 22%, transparent); color: var(--c); border: 1px solid color-mix(in srgb, var(--c) 45%, transparent); }

.satelites { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; }
.satelites li {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%) rotate(var(--a)) translateX(calc(var(--tam) * 0.435)) rotate(calc(var(--a) * -1));
}
.sat {
  padding: 8px 13px;
  border: 0;
  border-radius: 999px;
  background: rgba(4, 20, 51, 0.88);
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.35), 0 8px 20px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  color: #FFFFFF;
  font: inherit;
  font-size: clamp(11px, 1.15cqi, 12.5px);
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 0.3s var(--ln-suave), background 0.25s, color 0.25s, box-shadow 0.25s;
}
.sat:hover {
  background: var(--c);
  color: #030F28;
  transform: scale(1.1);
  box-shadow: 0 10px 26px -6px var(--c);
}

/* Conexão pura CSS :has() entre pills da esquerda OU satélites da roda -> miolo central */
.orb-wrap:has(.f1:hover, .f1:focus-visible) .c-padrao,
.orb-wrap:has(.f2:hover, .f2:focus-visible) .c-padrao,
.orb-wrap:has(.f3:hover, .f3:focus-visible) .c-padrao,
.orb-wrap:has(.f4:hover, .f4:focus-visible) .c-padrao,
.orb-wrap:has(.f5:hover, .f5:focus-visible) .c-padrao,
.orb-wrap:has(.f6:hover, .f6:focus-visible) .c-padrao,
.orb-wrap:has(.f7:hover, .f7:focus-visible) .c-padrao { opacity: 0; transform: translateY(-6px) scale(0.96); }

${FERRAMENTAS.map((_, i) => `.orb-wrap:has(.f${i + 1}:hover, .f${i + 1}:focus-visible) .c${i + 1},
.orb-wrap:has(.f${i + 1}:hover, .f${i + 1}:focus-visible) .sat.f${i + 1}`).join(',\n')} {
  opacity: 1;
  transform: none;
}
${FERRAMENTAS.map(([, , , , cor], i) => `.orb-wrap:has(.f${i + 1}:hover, .f${i + 1}:focus-visible) .sat.f${i + 1} {
  background: ${cor};
  color: #030F28;
  box-shadow: 0 0 24px ${cor};
}`).join('\n')}

@container (max-width: 960px) {
  .orb-wrap { grid-template-columns: 1fr; }
  .texto { text-align: center; }
  .texto > p:not(.kicker) { margin-inline: auto; }
  .kicker, .lista-pills { justify-content: center; }
}
@container (max-width: 520px) {
  .satelites { display: none; }
  .visor { --tam: min(360px, 100cqi); }
  .nucleo { inset: 8%; }
  .anel-ext { inset: 0; }
}`,
};

// ── 5. Seção Contraste Lector Claro: White Label, PWA & Recompensas ─────
export const LEC_WHITE_LABEL = {
  html: `<section class="wl">
  <div class="wl-in">
    <div class="wl-txt revela">
      <div class="wl-brand">
        <img src="/logo-lector.svg" alt="Lector" width="128" height="25" />
        <span>White Label & Experiência do Aluno</span>
      </div>
      <h2>A nossa arquitetura com a <em>identidade da sua marca.</em></h2>
      <p class="wl-p">Configure cores, logotipo, domínio exclusivo, permissões por cargo e múltiplas vitrines. Do desktop ao <strong>PWA instalado direto no celular</strong> sem precisar de App Store.</p>

      <ul class="wl-lista">
        <li>
          <b>Personalização White Label</b>
          <span>Domínio próprio SSL, paleta corporativa e árvores no menu Explorar.</span>
        </li>
        <li>
          <b>Aplicativo Mobile PWA Instantâneo</b>
          <span>Instalável com 1 toque em iOS e Android direto pelo navegador, sem barreiras de TI.</span>
        </li>
        <li>
          <b>E-commerce & Gateways Nativos</b>
          <span>Venda cursos com Pix, boleto e cartão via Banco do Brasil, Sicredi e PagSeguro com aprovação de gestor.</span>
        </li>
      </ul>
    </div>

    <div class="wl-stage revela">
      <div class="browser">
        <div class="b-bar" aria-hidden="true">
          <i></i><i></i><i></i>
          <span>universidade.suaempresa.com.br</span>
        </div>
        <div class="b-body">
          <div class="b-hero">
            <img src="/logo-lector-branco.svg" alt="" width="86" height="17" />
            <strong>Portal de Conhecimento & Loja de Recompensas</strong>
            <span>Troque pontos conquistados nos cursos por prêmios reais.</span>
          </div>
          <div class="b-rewards">
            <div class="rew">
              <img src="/images/rewards/mochila.jpg" alt="Mochila Corporativa Lector" loading="lazy" />
              <div><strong>Mochila Executiva</strong><span>1.200 pts</span></div>
            </div>
            <div class="rew">
              <img src="/images/rewards/caderno.jpg" alt="Caderno Personalizado Lector" loading="lazy" />
              <div><strong>Caderno Capa Dura</strong><span>450 pts</span></div>
            </div>
            <div class="rew">
              <img src="/images/rewards/garrafa.jpg" alt="Garrafa Térmica Lector" loading="lazy" />
              <div><strong>Garrafa Térmica</strong><span>600 pts</span></div>
            </div>
          </div>
        </div>
      </div>

      <div class="phone" aria-hidden="true">
        <div class="p-notch"></div>
        <div class="p-screen">
          <div class="p-head">
            <img src="/images/lector-nova/simbolo-lector.svg" alt="" width="24" height="21" />
            <span>PWA Mobile</span>
          </div>
          <div class="p-card">
            <small>Em andamento · 75%</small>
            <strong>IA para Produtividade</strong>
            <div class="p-bar"><span></span></div>
          </div>
          <div class="p-pills">
            <span>Trilhas</span>
            <span>Social</span>
            <span>Certificados</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`,
  css: `${BASE}
.wl {
  padding: clamp(68px, 9cqi, 112px) clamp(24px, 7cqi, 128px);
  background: linear-gradient(180deg, #F7F9FC 0%, #EEF3FA 100%);
  color: #041433;
}
.wl-in {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 1.05fr);
  align-items: center;
  gap: clamp(36px, 6cqi, 88px);
  max-width: 1380px;
  margin: 0 auto;
}
.wl-brand {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
}
.wl-brand img { display: block; height: 26px; width: auto; }
.wl-brand span {
  padding: 5px 12px;
  border-radius: 999px;
  background: #FFF1E6;
  box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.28);
  color: var(--ln-orange-ink);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
h2 {
  margin: 20px 0 0;
  font-size: clamp(32px, 4.4cqi, 52px);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.04em;
  color: #00204D;
}
h2 em { font-style: normal; color: #F66B0A; }
.wl-p { margin: 16px 0 0; max-width: 52ch; color: #475569; font-size: 16.5px; line-height: 1.62; }
.wl-lista {
  display: grid;
  gap: 14px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}
.wl-lista li {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 16px 20px;
  border-radius: 16px;
  background: #FFFFFF;
  box-shadow: 0 0 0 1px #DCE4F0, 0 8px 24px -16px rgba(0, 32, 77, 0.16);
  transition: transform 0.3s var(--ln-suave), box-shadow 0.3s;
}
.wl-lista li:hover {
  transform: translateX(4px);
  box-shadow: 0 0 0 1.5px #F66B0A, 0 14px 32px -16px rgba(246, 107, 10, 0.22);
}
.wl-lista b { font-size: 15px; color: #00204D; }
.wl-lista span { font-size: 14px; color: #475569; line-height: 1.5; }

/* Palco Mockup Browser + PWA Phone */
.wl-stage {
  position: relative;
  padding: 0 36px 28px 0;
}
.browser {
  border-radius: 24px;
  overflow: hidden;
  background: #FFFFFF;
  box-shadow: 0 0 0 1px #CBD5E1, 0 36px 80px -28px rgba(0, 32, 77, 0.26);
}
.b-bar {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 12px 16px;
  background: #F1F5F9;
  border-bottom: 1px solid #E2E8F0;
}
.b-bar i { width: 9px; height: 9px; border-radius: 50%; background: #CBD5E1; }
.b-bar i:first-child { background: #F66B0A; }
.b-bar span {
  margin-left: 10px;
  padding: 4px 12px;
  border-radius: 999px;
  background: #FFFFFF;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  box-shadow: 0 0 0 1px #E2E8F0;
}
.b-body { padding: 20px; }
.b-hero {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 22px;
  border-radius: 18px;
  background: linear-gradient(135deg, #00204D 0%, #08204D 62%, #0F2D6B 100%);
  color: #FFFFFF;
}
.b-hero img { width: 86px; height: auto; opacity: 0.95; }
.b-hero strong { margin-top: 8px; font-family: var(--ln-display); font-size: 19px; line-height: 1.2; }
.b-hero span { font-size: 13px; color: #C2D1E8; }

.b-rewards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}
.rew {
  overflow: hidden;
  border-radius: 14px;
  background: #F8FAFC;
  box-shadow: 0 0 0 1px #E2E8F0;
  transition: transform 0.35s var(--ln-suave);
}
.rew:hover { transform: translateY(-4px); }
.rew img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; background: #fff; }
.rew div { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; }
.rew strong { font-size: 12.5px; color: #00204D; line-height: 1.25; }
.rew span { font-size: 12px; font-weight: 700; color: var(--ln-orange-ink); }

.phone {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 210px;
  padding: 10px;
  border-radius: 28px;
  background: #041433;
  box-shadow: 0 28px 56px -14px rgba(0, 32, 77, 0.45), inset 0 0 0 2px #1E3A6E;
  transition: transform 0.45s var(--ln-suave);
}
.wl-stage:hover .phone { transform: translateY(-6px); }
.p-notch { width: 62px; height: 6px; margin: 2px auto 10px; border-radius: 999px; background: #1E3A6E; }
.p-screen {
  padding: 14px;
  border-radius: 20px;
  background: #F7F9FC;
  color: #041433;
}
.p-head { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; color: #00204D; }
.p-card {
  margin-top: 12px;
  padding: 12px;
  border-radius: 14px;
  background: #FFFFFF;
  box-shadow: 0 0 0 1px #E2E8F0;
}
.p-card small { font-size: 10.5px; font-weight: 700; color: var(--ln-orange-ink); }
.p-card strong { display: block; margin-top: 4px; font-size: 13px; color: #00204D; }
.p-bar { height: 5px; margin-top: 8px; border-radius: 999px; background: #E2E8F0; overflow: hidden; }
.p-bar span { display: block; width: 75%; height: 100%; border-radius: 999px; background: var(--ln-grad); }
.p-pills { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 12px; }
.p-pills span { padding: 4px 8px; border-radius: 999px; background: #E8F0FB; color: #00204D; font-size: 10.5px; font-weight: 700; }

@container (max-width: 960px) {
  .wl-in { grid-template-columns: 1fr; }
}
@container (max-width: 560px) {
  .wl-stage { padding: 0; }
  .phone { display: none; }
  .b-rewards { grid-template-columns: 1fr; }
}`,
};

// ── 6. Soluções Especializadas, Jornada de 4 Etapas & FAQ <details> ─────
const ETAPAS: [string, string, string][] = [
  ['Diagnóstico de Gaps', 'Mapeamos lacunas de conhecimento e desenhamos a árvore de escolas corporativas e NR-1.', 'Semana 1'],
  ['White Label & Migração', 'Configuramos domínio, identidade visual, perfis RBAC e migramos seus conteúdos atuais sem fricção.', 'Semana 2'],
  ['Autoria & IA Lector', 'A IA transforma seus manuais e POPs em cursos e quizzes; criamos conteúdos sob demanda quando precisar.', 'Semana 3'],
  ['Engajamento & ROI', 'Ativamos rede social, gamificação, NPS automático e painéis estratégicos para gestores.', 'Contínuo'],
];

export const LEC_SOLUCOES = {
  html: `<section class="solucoes">
  <div class="sol-grid revela">
    <article class="sol-card">
      <span class="sol-tag">Solução Comercial</span>
      <h3>Copiloto de Vendas</h3>
      <p>Diagnóstico de técnica de vendas com IA, roleplays de objeções e trilhas para acelerar o ramp-up comercial.</p>
    </article>
    <article class="sol-card">
      <span class="sol-tag is-blue">Estúdio Editorial</span>
      <h3>Conteúdo sob Demanda</h3>
      <p>Videoaulas em estúdio, motion graphics, tutoriais e design instrucional com cronograma previsível.</p>
    </article>
    <article class="sol-card">
      <span class="sol-tag">Conformidade & NR-1</span>
      <h3>Universidades & Segurança</h3>
      <p>Trilhas auditáveis, evidência de presença em aulas ao vivo e infraestrutura LGPD com TLS 1.3 e AES-256.</p>
    </article>
  </div>

  <div class="jornada revela">
    <div class="j-head">
      <p class="kicker">Implantação Assistida</p>
      <h2>Do primeiro login ao impacto mensurável.</h2>
    </div>
    <ol class="etapas">
      ${ETAPAS.map(([tit, desc, prazo], i) => `<li><span class="num-e">0${i + 1}</span><h3>${tit}</h3><p>${desc}</p><span class="prazo">${prazo}</span></li>`).join('\n      ')}
    </ol>
  </div>

  <div class="faq revela">
    <div class="faq-info">
      <p class="kicker">Segurança & Confiança</p>
      <h3>Infraestrutura enterprise pronta para auditoria.</h3>
      <p>LGPD nativa, criptografia de ponta a ponta e suporte humanizado B2B usado por empresas como Microsoft, Philips, Unimed, Sicoob, SESI/SENAI e ESMSP.</p>
    </div>
    <div class="faq-list">
      <details open>
        <summary>Os dados da minha empresa treinam IAs públicas na IA Lector?</summary>
        <p>Não. A IA Lector opera isoladamente sobre os conteúdos da sua organização, sem compartilhar documentos ou dados sensíveis com modelos externos públicos.</p>
      </details>
      <details>
        <summary>Como funciona o controle de presença na Webconferência nativa?</summary>
        <p>Não exigimos instalação de aplicativos. O participante entra pelo navegador e a plataforma registra os minutos exatos de permanência para evidências e auditorias.</p>
      </details>
      <details>
        <summary>É possível vender cursos e exigir aprovação do gestor?</summary>
        <p>Sim. A Lector integra gateways como Banco do Brasil, Sicredi e PagSeguro (Pix, boleto e cartão), além de fluxos de aprovação de matrícula por gestor.</p>
      </details>
    </div>
  </div>
</section>`,
  css: `${BASE}
.solucoes { display: flex; flex-direction: column; gap: 56px; padding: 12px 0; color: var(--ln-ink); }
.sol-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.sol-card {
  padding: 28px;
  border-radius: 24px;
  background: var(--ln-card);
  box-shadow: inset 0 0 0 1px var(--ln-line);
  transition: transform 0.35s var(--ln-suave), box-shadow 0.35s;
}
.sol-card:hover { transform: translateY(-4px); box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.55); }
.sol-tag {
  display: inline-block;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(246, 107, 10, 0.16);
  color: #FF9E4F;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.sol-tag.is-blue { background: rgba(37, 99, 235, 0.22); color: #93C5FD; }
.sol-card h3 { margin: 14px 0 0; font-size: 23px; font-weight: 800; color: #FFFFFF; }
.sol-card p { margin: 10px 0 0; font-size: 15px; line-height: 1.58; color: var(--ln-ink-2); }

.jornada {
  padding: clamp(28px, 4.5cqi, 48px);
  border-radius: 30px;
  background: linear-gradient(145deg, #09204F 0%, #051332 100%);
  box-shadow: inset 0 0 0 1px var(--ln-line);
}
.j-head h2 { margin: 14px 0 0; font-size: clamp(26px, 3.6cqi, 40px); font-weight: 800; line-height: 1.08; letter-spacing: -0.03em; color: #FFFFFF; }
.etapas {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin: 34px 0 0;
  padding: 0;
  list-style: none;
}
.etapas li {
  display: flex;
  flex-direction: column;
  padding: 22px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.04);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09);
  transition: transform 0.35s var(--ln-suave), box-shadow 0.35s;
}
.etapas li:hover { transform: translateY(-4px); box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.45); }
.num-e {
  font-family: var(--ln-display);
  font-size: 38px;
  font-weight: 800;
  line-height: 1;
  background: var(--ln-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.etapas h3 { margin: 14px 0 0; font-size: 19px; color: #FFFFFF; }
.etapas p { margin: 8px 0 18px; font-size: 14px; line-height: 1.55; color: var(--ln-ink-2); }
.prazo {
  align-self: flex-start;
  margin-top: auto;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.22);
  color: #93C5FD;
  font-size: 12px;
  font-weight: 700;
}

.faq {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 32px 48px;
  align-items: start;
}
.faq-info h3 { margin: 14px 0 0; font-size: clamp(24px, 3cqi, 34px); line-height: 1.1; color: #FFFFFF; }
.faq-info > p:not(.kicker) { margin: 14px 0 0; color: var(--ln-ink-2); font-size: 15.5px; line-height: 1.6; }
.faq-list { display: grid; gap: 12px; }
details {
  border-radius: 18px;
  background: var(--ln-card);
  box-shadow: inset 0 0 0 1px var(--ln-line);
  transition: box-shadow 0.25s;
}
details[open] { box-shadow: inset 0 0 0 1px rgba(246, 107, 10, 0.48); }
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  list-style: none;
  font-size: 15.5px;
  font-weight: 700;
  color: #FFFFFF;
  cursor: pointer;
}
summary::after { content: "+"; font-size: 20px; font-weight: 500; color: #FF9E4F; transition: transform 0.25s; }
details[open] summary::after { transform: rotate(45deg); }
details p { margin: 0; padding: 0 22px 18px; color: var(--ln-ink-2); font-size: 14.5px; line-height: 1.6; }

@container (max-width: 920px) {
  .sol-grid { grid-template-columns: 1fr; }
  .etapas { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .faq { grid-template-columns: 1fr; }
}
@container (max-width: 560px) {
  .etapas { grid-template-columns: 1fr; }
}`,
};

// ── 7. Chamada Final Orbital com Borda Animada Lector ───────────────────
export const LEC_CTA = {
  html: `<section class="cta revela">
  <span class="borda" aria-hidden="true"></span>
  <div class="miolo">
    <span class="halo" aria-hidden="true"></span>
    <img class="emblema" src="/images/lector-nova/simbolo-lector-branco.svg" alt="" width="54" height="48" />
    <p class="kicker">Pronto para evoluir</p>
    <h2>Transforme o conhecimento da sua empresa em <em>resultado real.</em></h2>
    <p class="sub">Uma experiência completa de treinamento, engajamento e IA corporativa em um único lugar.</p>
    <div class="acoes">
      <a class="btn" href="/minha-area.html#trilhas">Iniciar minha jornada <span aria-hidden="true">→</span></a>
      <a class="btn2" href="https://www.lector.com.br/pages/plataforma-lector/index.dc.html" target="_blank" rel="noopener noreferrer">Conhecer o site oficial</a>
    </div>
  </div>
</section>`,
  css: `${BASE}
.cta { position: relative; padding: 2px; overflow: hidden; border-radius: 36px; isolation: isolate; }
.borda {
  position: absolute;
  inset: -65%;
  z-index: -1;
  background: conic-gradient(from 0deg, #00204D, #2563EB, #60A5FA, #F66B0A, #FF9E4F, #00204D);
  animation: lnGirar 10s linear infinite;
}
.cta:hover .borda { animation-duration: 4s; }
.miolo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  padding: clamp(54px, 8cqi, 96px) clamp(24px, 6cqi, 84px);
  border-radius: 34px;
  background: radial-gradient(75% 110% at 50% 0%, #0D2963 0%, #030F28 74%);
  color: var(--ln-ink);
  text-align: center;
}
.halo {
  position: absolute;
  left: 50%;
  top: -36%;
  width: 68%;
  height: 85%;
  margin-left: -34%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(246, 107, 10, 0.34), rgba(37, 99, 235, 0.22) 55%, transparent 72%);
  filter: blur(42px);
}
.emblema { position: relative; margin-bottom: 14px; opacity: 0.96; }
.kicker { position: relative; justify-content: center; }
h2 {
  position: relative;
  max-width: 19ch;
  margin: 16px 0 0;
  font-size: clamp(34px, 5.2cqi, 64px);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.045em;
  color: #FFFFFF;
}
h2 em {
  font-style: normal;
  background: var(--ln-grad);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: lnFluir 7s linear infinite;
}
.sub { position: relative; margin: 18px auto 0; max-width: 48ch; color: var(--ln-ink-2); font-size: 17px; line-height: 1.6; }
.acoes { position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 32px; }
.btn, .btn2 {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 56px;
  padding: 0 28px;
  border-radius: 999px;
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.35s var(--ln-suave), box-shadow 0.35s, background 0.25s;
}
.btn { background: linear-gradient(135deg, #FF7A1A 0%, #DF5504 100%); color: #FFFFFF; box-shadow: 0 18px 46px -14px rgba(246, 107, 10, 0.85); }
.btn span { transition: transform 0.35s var(--ln-suave); }
.btn:hover { transform: translateY(-2px); box-shadow: 0 24px 58px -12px rgba(246, 107, 10, 0.95); }
.btn:hover span { transform: translateX(4px); }
.btn2 { color: #FFFFFF; box-shadow: inset 0 0 0 1.5px rgba(147, 197, 253, 0.38); }
.btn2:hover { background: rgba(37, 99, 235, 0.22); }`,
};

// ── 8. Rodapé Institucional Oficial Lector ──────────────────────────────
export const LEC_RODAPE = {
  html: `<footer class="rodape">
  <span class="luz" aria-hidden="true"></span>
  <div class="topo">
    <div>
      <img class="logo" src="/logo-lector-branco.svg" alt="Lector" width="164" height="32" />
      <p class="lema">Plataforma brasileira de educação corporativa e performance com IA nativa. Crie, ensine, engaje e meça em um só login.</p>
    </div>
    <span class="parceiro">Parceiro Estratégico Microsoft LATAM</span>
  </div>
  <div class="cols">
    <nav aria-label="Plataforma">
      <h3>Plataforma</h3>
      <a href="/minha-area.html#treinamentos">Treinamentos</a>
      <a href="/minha-area.html#trilhas">Trilhas de Aprendizagem</a>
      <a href="/minha-area.html#certificados">Certificados QR Code</a>
      <a href="/social.html">Rede Social Corporativa</a>
    </nav>
    <nav aria-label="Soluções Lector">
      <h3>Soluções</h3>
      <a href="https://www.lector.com.br/pages/plataforma-lector/index.dc.html" target="_blank" rel="noopener noreferrer">7 Ferramentas Lector</a>
      <a href="https://www.lector.com.br/pages/copiloto-vendas/index.dc.html" target="_blank" rel="noopener noreferrer">Copiloto de Vendas</a>
      <a href="https://www.lector.com.br/pages/diagnostico-gaps/index.dc.html" target="_blank" rel="noopener noreferrer">Diagnóstico de Gaps</a>
    </nav>
    <nav aria-label="Institucional">
      <h3>Institucional</h3>
      <a href="https://www.lector.com.br/pages/sobre/index.dc.html" target="_blank" rel="noopener noreferrer">Sobre a Lector</a>
      <a href="https://www.lector.com.br/pages/blog/index.dc.html" target="_blank" rel="noopener noreferrer">Blog & Conteúdos</a>
      <a href="https://www.lector.com.br/pages/contato/index.dc.html" target="_blank" rel="noopener noreferrer">Fale com Especialista</a>
    </nav>
  </div>
  <div class="base">
    <span>© 2026 Lector Tecnologia · Experiência criada no Editor de Vitrines</span>
    <span>LGPD · TLS 1.3 · SLA 99,9%</span>
  </div>
</footer>`,
  css: `${BASE}
.rodape {
  position: relative;
  padding: 68px clamp(24px, 7cqi, 128px) 0;
  overflow: hidden;
  background: var(--ln-deep);
  color: var(--ln-ink-2);
}
.luz {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2.5px;
  background: var(--ln-spectrum);
  background-size: 200% 100%;
  box-shadow: 0 0 28px rgba(246, 107, 10, 0.55);
  animation: lnFluir 10s linear infinite;
}
.topo { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 24px 40px; }
.logo { display: block; height: 34px; width: auto; }
.lema { max-width: 46ch; margin: 14px 0 0; font-size: 14.5px; line-height: 1.6; color: var(--ln-muted); }
.parceiro {
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(8, 32, 77, 0.72);
  box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.25);
  color: #DBEAFE;
  font-size: 12.5px;
  font-weight: 700;
}
.cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px; margin-top: 48px; }
h3 { margin: 0 0 14px; color: #FFFFFF; font-size: 12px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
nav { display: flex; flex-direction: column; gap: 10px; }
a {
  width: fit-content;
  color: inherit;
  font-size: 14.5px;
  text-decoration: none;
  background: linear-gradient(90deg, #F66B0A, #FF9E4F) left bottom / 0 1.5px no-repeat;
  transition: color 0.25s, background-size 0.35s var(--ln-suave);
}
a:hover { color: #FFFFFF; background-size: 100% 1.5px; }
.base {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  margin-top: 52px;
  padding: 22px 0 28px;
  border-top: 1px solid var(--ln-line);
  font-size: 12.5px;
  color: var(--ln-muted);
}
@container (max-width: 560px) {
  .cols { grid-template-columns: 1fr 1fr; }
  .cols nav:last-child { grid-column: 1 / -1; }
}`,
};
