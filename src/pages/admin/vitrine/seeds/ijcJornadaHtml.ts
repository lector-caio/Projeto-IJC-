/**
 * Seções HTML+CSS da vitrine "Jornada IJC" (Instituto Jô Clemente).
 * Identidade do IJC: rosa #E64783 (navbar), laranja #FF8035 (botões), ameixa #9D1D64, roxo profundo #32005F,
 * gradiente institucional #35387E → #704493, títulos em Bitter (substituta da Jubilat), texto em Poppins e
 * acento manuscrito em Caveat. Cada seção roda em Shadow DOM e passa por `htmlSeguro.ts`: sem script nem
 * input, então a interação é só CSS (:hover, :focus-visible, <details>).
 * Os dados (semanas, módulos, microaulas, guias, manuais, formulários) vêm de `src/data/ijc/jornada.ts`.
 */
import {
  GUIAS,
  MANUAIS,
  MICROAULAS,
  MODULOS,
  NUMEROS,
  SEMANAS,
  moduloDaSemana,
  nomeAmigavel,
  resumoDaSemana,
  type Modulo,
} from '../../../../data/ijc/jornada';

type Secao = { html: string; css: string };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n: number) => String(n).padStart(2, '0');
const semana = (n: number) => `/ijc/semana/${n}`;

/** Versão de texto (AA sobre branco) de cada cor da marca. */
const TEXTO_SOBRE_BRANCO: Record<string, string> = {
  '#E64783': '#C42A66',
  '#FF8035': '#B4470C',
  '#F39324': '#9A5200',
  '#9D1D64': '#9D1D64',
  '#704493': '#704493',
  '#35387E': '#35387E',
  '#32005F': '#32005F',
};
const tx = (cor: string) => TEXTO_SOBRE_BRANCO[cor] ?? cor;
const vars = (m: Modulo) => `--c:${m.cor};--t:${m.tinta};--ct:${tx(m.cor)};--cl:${m.claro}`;
const T1 = MODULOS.find((m) => m.id === 't1')!;

const ICONES = {
  coracao: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  prancheta: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  livro: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  seta: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  bandeira: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  telefone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
};
const ic = (nome: keyof typeof ICONES, tam = 24) =>
  `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome]}</svg>`;

const ONDA = (cor: string, cls = 'onda') =>
  `<svg class="${cls}" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 38 C 160 8, 320 8, 480 38 S 800 68, 960 38 S 1280 8, 1440 38 L1440 70 L0 70 Z" fill="${cor}"/></svg>`;

const SUBLINHADO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='14' viewBox='0 0 60 14'%3E%3Cpath d='M0 8 C 10 2, 20 2, 30 8 S 50 14, 60 8' fill='none' stroke='%23FF8035' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E")`;

const BASE = `
  :host, .r { display: block; box-sizing: border-box; font-family: 'Poppins', system-ui, -apple-system, sans-serif; color: #3C3C3C; -webkit-font-smoothing: antialiased; line-height: 1.6; }
  *, *::before, *::after { box-sizing: border-box; }
  .wrap { width: 100%; max-width: 1240px; margin: 0 auto; padding: 0 24px; position: relative; z-index: 2; }
  h1, h2, h3, h4 { font-family: 'Bitter', Georgia, serif; color: #32005F; margin: 0; line-height: 1.1; letter-spacing: -0.01em; }
  p { margin: 0; }
  a { color: inherit; }
  .mao { font-family: 'Caveat', cursive; font-weight: 700; letter-spacing: 0; }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; font: 700 17px 'Poppins', sans-serif; padding: 15px 28px; border-radius: 999px; text-decoration: none; min-height: 52px; transition: transform .2s ease, box-shadow .2s ease, background .2s ease, color .2s ease; }
  .btn svg { transition: transform .2s ease; }
  .btn:hover svg { transform: translateX(3px); }
  .pri { background: #FF8035; color: #32005F; box-shadow: 0 14px 28px -14px rgba(255,128,53,.95); }
  .pri:hover { transform: translateY(-2px); box-shadow: 0 20px 34px -14px rgba(255,128,53,1); }
  .sec { background: #FFFFFF; color: #32005F; box-shadow: inset 0 0 0 2px #32005F; }
  .sec:hover { background: #32005F; color: #FFFFFF; }
  .tit { text-align: center; max-width: 760px; margin: 0 auto 44px; }
  .tit .kick { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; letter-spacing: .08em; text-transform: uppercase; color: #9D1D64; }
  .tit .kick i { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
  .tit .kick i:nth-child(1) { background: #9D1D64; } .tit .kick i:nth-child(2) { background: #E64783; } .tit .kick i:nth-child(3) { background: #FF8035; }
  .tit h2 { font-size: clamp(32px, 4.2vw, 50px); font-weight: 800; margin-top: 12px; }
  .tit h2 .mao { color: #E64783; font-size: 1.15em; }
  .tit p { font-size: 18px; color: #5E4E59; margin-top: 14px; }
  a:focus-visible, summary:focus-visible { outline: 3px solid #32005F; outline-offset: 3px; border-radius: 12px; }
  @media (max-width: 640px) { .wrap { padding: 0 16px; } .btn { width: 100%; } }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
`;

// ── 1. Hero ─────────────────────────────────────────────────────────────
const NUMS: [number, string, string][] = [
  [NUMEROS.semanas, 'semanas', '#E64783'],
  [NUMEROS.microaulas, 'microaulas', '#704493'],
  [NUMEROS.guias, 'guias', '#9D1D64'],
  [NUMEROS.manuais, 'manuais', '#FF8035'],
  [NUMEROS.formularios, 'formulários', '#35387E'],
];

const flutuante = (cls: string, n: number, tema: string) => {
  const m = moduloDaSemana(n);
  return `<div class="flt ${cls}" style="${vars(m)}"><b>${pad(n)}</b><span>Semana ${n}</span><small>${esc(tema)}</small></div>`;
};

export const IJC_HERO: Secao = {
  html: `
<section class="hero">
  <div class="bolhas" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
  <div class="wrap grade">
    <div class="txt">
      <span class="kicker"><i></i><i></i><i></i>Método IJC de Suporte Familiar para TEA</span>
      <h1>Uma jornada de <span class="n26">26 semanas</span> para <span class="sub">cuidar de quem cuida</span></h1>
      <p class="mao assin">é da gente!</p>
      <p class="lead">Encontros semanais com a multiplicadora, microaulas curtas, guias, manuais e formulários que acompanham a família do acolhimento ao certificado.</p>
      <div class="acoes">
        <a class="btn pri" href="/ijc/semana/0">Começar a jornada ${ic('seta', 20)}</a>
        <a class="btn sec" href="/ijc/semana/0">Ver as 26 semanas</a>
      </div>
      <ul class="nums" aria-label="A jornada em números">
        ${NUMS.map(([v, r, c]) => `<li style="--c:${c};--ct:${tx(c)}"><b>${v}</b><span>${r}</span></li>`).join('')}
      </ul>
    </div>
    <div class="arte" aria-hidden="true">
      <div class="disco"></div>
      <div class="anel"></div>
      <div class="ponto p1"></div><div class="ponto p2"></div><div class="ponto p3"></div>
      <div class="logo"><img src="/images/ijc/logo-ijc.png" alt=""></div>
      ${flutuante('f1', 1, 'Acolhimento e anamnese')}
      ${flutuante('f2', 5, 'Comunicação funcional')}
      ${flutuante('f3', 17, 'Cuidar de quem cuida')}
      <div class="coracao">${ic('coracao', 34)}</div>
    </div>
  </div>
  ${ONDA('#FFFFFF')}
</section>`,
  css: `${BASE}
  .hero { position: relative; overflow: hidden; background: #FFF3F8; padding: 76px 0 130px; }
  .bolhas i { position: absolute; border-radius: 50%; filter: blur(70px); pointer-events: none; }
  .b1 { width: 560px; height: 560px; background: #F2B8E0; left: -180px; top: -220px; opacity: .7; }
  .b2 { width: 460px; height: 460px; background: #FFD3B0; right: -120px; top: 10px; opacity: .65; }
  .b3 { width: 340px; height: 340px; background: #E64783; right: 34%; bottom: -170px; opacity: .2; }
  .grade { display: grid; grid-template-columns: minmax(0, 1.18fr) minmax(0, .82fr); gap: 48px; align-items: center; }
  .kicker { display: inline-flex; gap: 8px; align-items: center; background: #FFFFFF; border-radius: 999px; padding: 9px 18px 9px 14px; font-weight: 700; font-size: 14px; color: #9D1D64; box-shadow: 0 10px 24px -16px rgba(157,29,100,.7); animation: sobe .7s ease both; }
  .kicker i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
  .kicker i:nth-child(1) { background: #9D1D64; } .kicker i:nth-child(2) { background: #E64783; } .kicker i:nth-child(3) { background: #FF8035; margin-right: 4px; }
  h1 { font-size: clamp(38px, 4.6vw, 64px); font-weight: 800; margin-top: 24px; animation: sobe .7s .08s ease both; }
  .sub { white-space: nowrap; }
  .n26 { color: #D1336F; }
  .sub { background-image: ${SUBLINHADO}; background-repeat: repeat-x; background-position: 0 100%; background-size: 60px 14px; padding-bottom: 12px; }
  .assin { font-size: clamp(40px, 4vw, 54px); color: #E64783; transform: rotate(-4deg); display: inline-block; margin: 4px 0 0 6px; line-height: 1; animation: sobe .7s .16s ease both; }
  .lead { font-size: 19px; max-width: 580px; margin-top: 16px; color: #4B3A45; animation: sobe .7s .22s ease both; }
  .acoes { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 32px; animation: sobe .7s .3s ease both; }
  .nums { list-style: none; padding: 0; margin: 36px 0 0; display: flex; gap: 8px; flex-wrap: wrap; animation: sobe .7s .38s ease both; }
  .nums li { background: #FFFFFF; border-radius: 18px; padding: 9px 13px; display: flex; align-items: baseline; gap: 8px; box-shadow: 0 12px 26px -20px rgba(157,29,100,.8); border-bottom: 5px solid var(--c); }
  .nums b { font: 800 26px 'Bitter', Georgia, serif; color: var(--ct); line-height: 1; }
  .nums span { font-weight: 600; font-size: 13px; color: #4B3A45; }
  .arte { position: relative; width: 100%; max-width: 540px; aspect-ratio: 1 / 1; justify-self: center; }
  .disco { position: absolute; inset: 9%; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #F57DAE 0%, #E64783 52%, #C42A66 100%); box-shadow: 0 40px 80px -40px rgba(196,42,102,.9); }
  .anel { position: absolute; inset: 2%; border-radius: 50%; border: 3px dashed rgba(230,71,131,.4); animation: gira 60s linear infinite; }
  .ponto { position: absolute; border-radius: 50%; }
  .p1 { width: 16%; height: 16%; background: #FF8035; right: 6%; bottom: 20%; animation: flutua 7s ease-in-out infinite; }
  .p2 { width: 10%; height: 10%; background: #9D1D64; left: 12%; top: 8%; animation: flutua 6s -2s ease-in-out infinite; }
  .p3 { width: 7%; height: 7%; background: #F39324; left: 40%; bottom: 2%; animation: flutua 8s -4s ease-in-out infinite; }
  .logo { position: absolute; left: 50%; top: 50%; width: 52%; transform: translate(-50%, -50%) rotate(-3deg); background: #FFFFFF; border-radius: 34px; padding: 22px 24px; box-shadow: 0 34px 60px -30px rgba(50,0,95,.6); }
  .logo img { width: 100%; display: block; }
  .flt { position: absolute; background: #FFFFFF; border-radius: 20px; padding: 10px 16px 10px 10px; display: grid; grid-template-columns: auto 1fr; column-gap: 12px; align-items: center; box-shadow: 0 22px 40px -24px rgba(50,0,95,.55); animation: flutua 6s ease-in-out infinite; min-width: 210px; }
  .flt b { grid-row: span 2; width: 48px; height: 48px; border-radius: 15px; background: var(--c); color: var(--t); display: grid; place-items: center; font: 800 19px 'Bitter', Georgia, serif; }
  .flt span { font-weight: 700; color: #32005F; font-size: 15px; line-height: 1.2; }
  .flt small { font-size: 12px; color: #6B5B66; line-height: 1.3; }
  .f1 { left: -6%; top: 10%; }
  .f2 { right: -8%; top: 40%; animation-delay: -2s; }
  .f3 { left: -2%; bottom: 8%; animation-delay: -4s; }
  .coracao { position: absolute; right: 8%; top: 2%; width: 76px; height: 76px; background: #FF8035; color: #FFFFFF; border-radius: 26px; display: grid; place-items: center; transform: rotate(10deg); box-shadow: 0 18px 30px -16px rgba(255,128,53,1); animation: bate 2.8s ease-in-out infinite; }
  .coracao svg { fill: #FFFFFF; }
  .onda { position: absolute; left: 0; bottom: -1px; width: 100%; height: 70px; display: block; z-index: 1; }
  @keyframes sobe { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
  @keyframes flutua { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
  @keyframes gira { to { transform: rotate(360deg); } }
  @keyframes bate { 0%, 100% { transform: rotate(10deg) scale(1); } 50% { transform: rotate(6deg) scale(1.08); } }
  @media (max-width: 960px) { .grade { grid-template-columns: 1fr; } .arte { max-width: 420px; margin-top: 10px; } }
  @media (max-width: 420px) { .sub { white-space: normal; } }
  @media (max-width: 560px) { .hero { padding: 44px 0 100px; } .flt { min-width: 0; } .flt small { display: none; } .f2 { display: none; } .f1 { left: 0; } }
`,
};

// ── 2. Faixa de temas ───────────────────────────────────────────────────
const TEMAS_FAIXA = ['Acolhimento', 'Comunicação', 'Comportamento', 'Autonomia', 'Cuidar de quem cuida', 'Rede de apoio', 'Escola parceira', 'Direitos', 'Futuro possível'];
const CORES_PONTO = ['#FFD3B0', '#FF8035', '#F2B8E0', '#F39324'];
const itensFaixa = TEMAS_FAIXA.map((t, i) => `<span>${t}</span><i style="background:${CORES_PONTO[i % CORES_PONTO.length]}"></i>`).join('');

export const IJC_FAIXA: Secao = {
  html: `
<section class="faixa">
  <p class="sr">${TEMAS_FAIXA.join(', ')}</p>
  <div class="trilho" aria-hidden="true">${itensFaixa}${itensFaixa}</div>
</section>`,
  css: `${BASE}
  .faixa { background: linear-gradient(90deg, #E64783 0%, #C42A66 40%, #9D1D64 70%, #704493 100%); overflow: hidden; padding: 22px 0; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .trilho { display: flex; align-items: center; gap: 34px; width: max-content; animation: corre 46s linear infinite; }
  .faixa:hover .trilho { animation-play-state: paused; }
  .trilho span { font: 700 clamp(24px, 2.6vw, 32px) 'Bitter', Georgia, serif; color: #FFFFFF; white-space: nowrap; }
  .trilho i { width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0; }
  @keyframes corre { to { transform: translateX(-50%); } }
`,
};

// ── 3. Como funciona cada semana ────────────────────────────────────────
const COMO: { n: string; titulo: string; meta: string; texto: string; icone: keyof typeof ICONES; c: string; t: string }[] = [
  { n: '01', titulo: 'Encontro com a multiplicadora', meta: '1 hora por semana', texto: 'Ao vivo ou a distância, para conversar sobre a rotina, tirar dúvidas e combinar o próximo passo com a família.', icone: 'pessoas', c: '#FF8035', t: '#32005F' },
  { n: '02', titulo: 'Microaulas curtas', meta: '3 por semana · 10 min', texto: 'Aulas gravadas sobre TEA, comunicação, comportamento e direitos, com questões da semana para fixar o que foi visto.', icone: 'play', c: '#704493', t: '#FFFFFF' },
  { n: '03', titulo: 'Guias, manuais e prática', meta: '18 guias · 15 manuais', texto: 'Leitura de apoio e atividades na rotina da casa, registradas na Ficha de Registro da Rotina e devolvidas pela multiplicadora.', icone: 'livro', c: '#9D1D64', t: '#FFFFFF' },
];

export const IJC_COMO: Secao = {
  html: `
<section class="como">
  <div class="wrap">
    <div class="tit">
      <span class="kick"><i></i><i></i><i></i>Como funciona</span>
      <h2>Toda semana, três jeitos de caminhar <span class="mao">juntos</span></h2>
      <p>O Método IJC organiza o cuidado em três componentes semanais, do acolhimento ao certificado.</p>
    </div>
    <div class="cards">
      ${COMO.map(
        (c) => `<article class="card" style="--c:${c.c};--t:${c.t}">
        <span class="num" aria-hidden="true">${c.n}</span>
        <span class="ico">${ic(c.icone, 28)}</span>
        <p class="meta">${c.meta}</p>
        <h3>${c.titulo}</h3>
        <p class="txt">${c.texto}</p>
      </article>`,
      ).join('')}
    </div>
    <p class="extra">${ic('prancheta', 20)} E em cada etapa, os formulários da semana: do TCLE ao certificado, para a família e para a equipe.</p>
  </div>
</section>`,
  css: `${BASE}
  .como { background: #FFFFFF; padding: 72px 0 88px; }
  .cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
  .card { position: relative; overflow: hidden; background: var(--c); color: var(--t); border-radius: 30px; padding: 30px 28px 32px; min-height: 330px; display: flex; flex-direction: column; transition: transform .3s ease, box-shadow .3s ease; box-shadow: 0 26px 50px -34px rgba(50,0,95,.7); }
  .card:hover { transform: translateY(-6px) rotate(-.4deg); }
  .card::before { content: ''; position: absolute; right: -70px; top: -70px; width: 220px; height: 220px; border-radius: 50%; background: rgba(255,255,255,.16); }
  .card::after { content: ''; position: absolute; left: -40px; bottom: -60px; width: 150px; height: 150px; border-radius: 50%; background: rgba(255,255,255,.1); }
  .num { position: absolute; right: 26px; top: 22px; font: 800 64px 'Bitter', Georgia, serif; opacity: .3; line-height: 1; z-index: 1; }
  .ico { width: 60px; height: 60px; border-radius: 20px; background: #FFFFFF; color: #32005F; display: grid; place-items: center; position: relative; z-index: 1; }
  .meta { margin-top: 26px; font-weight: 700; font-size: 14px; letter-spacing: .06em; text-transform: uppercase; opacity: .92; position: relative; z-index: 1; }
  .card h3 { color: var(--t); font-size: 27px; margin-top: 6px; position: relative; z-index: 1; }
  .txt { margin-top: 12px; font-size: 16px; position: relative; z-index: 1; opacity: .96; }
  .extra { margin: 34px auto 0; max-width: 760px; text-align: center; font-weight: 600; color: #32005F; display: flex; gap: 10px; align-items: center; justify-content: center; background: #FFF3F8; border-radius: 999px; padding: 14px 22px; }
  .extra svg { flex-shrink: 0; color: #E64783; }
  @media (max-width: 900px) { .cards { grid-template-columns: 1fr; } .card { min-height: 0; } .extra { border-radius: 20px; text-align: left; } }
`,
};

// ── 5. Mapa da jornada ──────────────────────────────────────────────────
const LINHAS = [7, 7, 6, 6];
const Y = [13, 38, 63, 88];
const X0 = 6;
const X1 = 94;

function posicoes() {
  const out: { n: number; x: number; y: number; linha: number }[] = [];
  let n = 0;
  LINHAS.forEach((qtd, li) => {
    for (let k = 0; k < qtd; k++) {
      const t = qtd === 1 ? 0 : k / (qtd - 1);
      const x = li % 2 === 0 ? X0 + (X1 - X0) * t : X1 - (X1 - X0) * t;
      out.push({ n, x, y: Y[li], linha: li });
      n++;
    }
  });
  return out;
}

function caminho(pos: ReturnType<typeof posicoes>) {
  // viewBox 1000 x 600 (a área do mapa tem proporção 5:3)
  const px = (x: number) => (x / 100) * 1000;
  const py = (y: number) => (y / 100) * 600;
  let d = `M ${px(pos[0].x) - 40} ${py(pos[0].y)} L ${px(pos[0].x)} ${py(pos[0].y)}`;
  for (let i = 1; i < pos.length; i++) {
    const a = pos[i - 1];
    const b = pos[i];
    if (a.linha === b.linha) {
      const mx = (px(a.x) + px(b.x)) / 2;
      const onda = (i % 2 ? -1 : 1) * 14;
      d += ` Q ${mx} ${py(a.y) + onda} ${px(b.x)} ${py(b.y)}`;
    } else {
      const dir = a.x > 50 ? 1 : -1;
      const cx = px(a.x) + dir * 70;
      d += ` C ${cx} ${py(a.y)} ${cx} ${py(b.y)} ${px(b.x)} ${py(b.y)}`;
    }
  }
  const ult = pos[pos.length - 1];
  d += ` L ${px(ult.x) + 40} ${py(ult.y)}`;
  return d;
}

function mapaHtml() {
  const pos = posicoes();
  const paradas = pos
    .map(({ n, x, y, linha }) => {
      const s = SEMANAS[n];
      const m = s.marco ? T1 : moduloDaSemana(n);
      const mod = moduloDaSemana(n);
      const cls = ['st', s.marco ? 'marco' : '', n === 25 ? 'fim' : '', linha === 0 ? 'baixo' : '', x < 18 ? 'esq' : x > 82 ? 'dir' : ''].filter(Boolean).join(' ');
      const selo = s.marco ? `<span class="selo">${ic('bandeira', 12)}${s.marco}</span>` : n === 25 ? `<span class="selo">${ic('trofeu', 12)}Certificado</span>` : '';
      return `<a class="${cls}" href="${semana(n)}" style="--x:${x.toFixed(2)}%;--y:${y}%;${vars(m)}">
        <span class="bola">${n === 25 ? ic('trofeu', 26) : n}</span>${selo}
        <span class="lbl">Semana ${n}</span>
        <span class="tip"><small>${esc(s.marco ? `${mod.rotulo} · Avaliação ${s.marco}` : mod.rotulo)}</small><b>Semana ${n}</b><span>${esc(s.tema)}</span><em>Abrir a semana ${ic('seta', 14)}</em></span>
      </a>`;
    })
    .join('');
  return { paradas, d: caminho(pos) };
}

const MAPA = mapaHtml();

export const IJC_MAPA: Secao = {
  html: `
<section class="mapa-sec">
  <div class="wrap">
    <div class="tit">
      <span class="kick"><i></i><i></i><i></i>O mapa da jornada</span>
      <h2>Do acolhimento ao certificado, <span class="mao">26 paradas</span></h2>
      <p>Cada parada é uma semana, com o seu treinamento. Passe o mouse ou toque para ver o tema e abrir.</p>
    </div>
    <ul class="legenda" aria-label="Módulos">
      ${MODULOS.map((m) => `<li style="${vars(m)}"><i></i>${m.rotulo}${m.id.startsWith('m') ? `: ${esc(m.nome)}` : ''}</li>`).join('')}
    </ul>
    <nav class="mapa" aria-label="As 26 semanas da jornada">
      <svg class="via" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="gv" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#E64783"/><stop offset=".3" stop-color="#FF8035"/><stop offset=".55" stop-color="#704493"/><stop offset=".78" stop-color="#F39324"/><stop offset="1" stop-color="#35387E"/>
          </linearGradient>
        </defs>
        <path d="${MAPA.d}" fill="none" stroke="url(#gv)" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity=".22"/>
        <path d="${MAPA.d}" fill="none" stroke="url(#gv)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="tracos" d="${MAPA.d}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 16"/>
      </svg>
      ${MAPA.paradas}
    </nav>
    <div class="cta"><a class="btn pri" href="/ijc/semana/0">Abrir a jornada completa ${ic('seta', 20)}</a></div>
  </div>
</section>`,
  css: `${BASE}
  .mapa-sec { background: linear-gradient(180deg, #FFFFFF 0%, #FFF3F8 100%); padding: 40px 0 96px; }
  .legenda { list-style: none; padding: 0; margin: -18px 0 34px; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .legenda li { display: inline-flex; align-items: center; gap: 8px; background: #FFFFFF; border-radius: 999px; padding: 6px 14px 6px 8px; font-size: 13px; font-weight: 600; color: #32005F; box-shadow: 0 6px 16px -12px rgba(50,0,95,.6); }
  .legenda i { width: 16px; height: 16px; border-radius: 50%; background: var(--c); }
  .mapa { position: relative; aspect-ratio: 5 / 3; margin: 0 auto; max-width: 1140px; }
  .via { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .tracos { animation: anda 30s linear infinite; }
  @keyframes anda { to { stroke-dashoffset: -540; } }
  .st { position: absolute; left: var(--x); top: var(--y); transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; text-decoration: none; z-index: 2; }
  .st:hover, .st:focus-visible { z-index: 5; }
  .bola { width: 54px; height: 54px; border-radius: 50%; background: var(--c); color: var(--t); display: grid; place-items: center; font: 800 21px 'Bitter', Georgia, serif; border: 4px solid #FFFFFF; box-shadow: 0 12px 22px -10px rgba(50,0,95,.6); transition: transform .25s cubic-bezier(.2,1.4,.4,1); }
  .st:hover .bola, .st:focus-visible .bola { transform: scale(1.18); }
  .marco .bola { box-shadow: 0 0 0 5px rgba(50,0,95,.14), 0 12px 22px -10px rgba(50,0,95,.6); }
  .fim .bola { width: 70px; height: 70px; background: linear-gradient(135deg, #E64783, #FF8035); color: #FFFFFF; }
  .selo { position: absolute; top: -26px; display: inline-flex; gap: 4px; align-items: center; background: #32005F; color: #FFFFFF; font: 700 11px 'Poppins', sans-serif; padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
  .fim .selo { background: #FF8035; color: #32005F; top: -28px; }
  .lbl { margin-top: 6px; font-size: 12px; font-weight: 700; color: #4B3A45; background: rgba(255,255,255,.85); padding: 1px 8px; border-radius: 999px; white-space: nowrap; }
  .tip { position: absolute; bottom: calc(100% + 14px); left: 50%; width: 250px; transform: translate(-50%, 8px); background: #FFFFFF; border-radius: 18px; padding: 14px 16px; box-shadow: 0 24px 44px -20px rgba(50,0,95,.55); border-top: 6px solid var(--c); opacity: 0; pointer-events: none; transition: opacity .2s ease, transform .2s ease; text-align: left; }
  .baixo .tip { bottom: auto; top: calc(100% + 10px); }
  .esq .tip { left: 0; transform: translate(-12%, 8px); }
  .dir .tip { left: auto; right: 0; transform: translate(12%, 8px); }
  .st:hover .tip, .st:focus-visible .tip { opacity: 1; transform: translate(-50%, 0); }
  .esq:hover .tip, .esq:focus-visible .tip { transform: translate(-12%, 0); }
  .dir:hover .tip, .dir:focus-visible .tip { transform: translate(12%, 0); }
  .tip small { display: block; font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--ct); }
  .tip b { display: block; font: 800 18px 'Bitter', Georgia, serif; color: #32005F; margin-top: 2px; }
  .tip span { display: block; font-size: 13px; color: #4B3A45; line-height: 1.45; margin-top: 4px; }
  .tip em { display: inline-flex; align-items: center; gap: 4px; font-style: normal; font-weight: 700; font-size: 13px; color: #32005F; margin-top: 8px; }
  .cta { text-align: center; margin-top: 30px; }
  @media (max-width: 860px) {
    .mapa { aspect-ratio: auto; display: flex; flex-direction: column; gap: 4px; padding-left: 4px; }
    .mapa::before { content: ''; position: absolute; left: 30px; top: 20px; bottom: 20px; width: 6px; border-radius: 6px; background: linear-gradient(180deg, #E64783, #FF8035, #704493, #9D1D64, #F39324, #35387E, #E64783); }
    .via { display: none; }
    .st { position: relative; left: auto; top: auto; transform: none; display: grid; grid-template-columns: 54px 1fr; gap: 14px; align-items: center; padding: 8px 0; }
    .fim .bola { width: 54px; height: 54px; }
    .selo { position: static; grid-column: 2; grid-row: 1; justify-self: start; margin-bottom: -6px; }
    .lbl { display: none; }
    .tip, .baixo .tip, .esq .tip, .dir .tip { position: static; opacity: 1; transform: none !important; width: auto; box-shadow: 0 10px 24px -18px rgba(50,0,95,.6); pointer-events: auto; padding: 10px 14px; border-top: 0; border-left: 5px solid var(--c); border-radius: 0 14px 14px 0; grid-column: 2; }
    .marco .tip, .fim .tip { grid-row: 2; }
    .marco, .fim { grid-template-rows: auto auto; }
    .marco .bola, .fim .bola { grid-row: 1 / span 2; }
    .tip em { display: none; }
  }
`,
};

// ── 6. Módulos (bento) ──────────────────────────────────────────────────
function contaModulo(m: Modulo) {
  let aulas = 0;
  let forms = 0;
  for (let n = m.semanas[0]; n <= m.semanas[1]; n++) {
    aulas += MICROAULAS.filter((a) => a.semana === n).length;
    forms += resumoDaSemana(n).formularios.length;
  }
  return { aulas, forms };
}

const BENTO: { id: string; span: number }[] = [
  { id: 'm1', span: 2 },
  { id: 'm2', span: 1 },
  { id: 'acolhimento', span: 1 },
  { id: 'marcos', span: 1 },
  { id: 'm3', span: 2 },
  { id: 'm4', span: 1 },
  { id: 'm5', span: 2 },
  { id: 'encerramento', span: 2 },
];

function cartaoModulo(id: string, span: number) {
  if (id === 'marcos') {
    return `<a class="mod marcos" href="${semana(2)}" style="${vars(T1)};grid-column:span ${span}">
      <small>Avaliação</small>
      <h3>Marcos T0, T1 e T2</h3>
      <ul><li>Semana 2 · linha de base</li><li>Semana 16 · intermediária</li><li>Semana 23 · final</li></ul>
      <span class="pe">Instrumentos do Cuidador ${ic('seta', 16)}</span>
    </a>`;
  }
  const m = MODULOS.find((x) => x.id === id)!;
  const { aulas, forms } = contaModulo(m);
  const faixa = m.semanas[0] === m.semanas[1] ? `Semana ${m.semanas[0]}` : `Semanas ${m.semanas[0]} a ${m.semanas[1]}`;
  return `<a class="mod" href="${semana(m.semanas[0])}" style="${vars(m)};grid-column:span ${span}">
    <span class="bolhinha" aria-hidden="true"></span>
    <small>${m.rotulo} · ${faixa}</small>
    <h3>${esc(m.nome)}</h3>
    <ul>${m.temas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <span class="pe">${aulas ? `${aulas} microaulas · ` : ''}${forms} formulários ${ic('seta', 16)}</span>
  </a>`;
}

export const IJC_MODULOS: Secao = {
  html: `
<section class="mods">
  <div class="wrap">
    <div class="tit">
      <span class="kick"><i></i><i></i><i></i>Módulos</span>
      <h2>Cinco módulos, um <span class="mao">cuidado inteiro</span></h2>
      <p>Do entendimento do TEA à rede de apoio e aos direitos, com marcos de avaliação no começo, no meio e no fim.</p>
    </div>
    <div class="bento">${BENTO.map((b) => cartaoModulo(b.id, b.span)).join('')}</div>
  </div>
</section>`,
  css: `${BASE}
  .mods { background: #FFF3F8; padding: 80px 0 90px; }
  .bento { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
  .mod { position: relative; overflow: hidden; background: var(--c); color: var(--t); border-radius: 28px; padding: 26px 26px 22px; text-decoration: none; display: flex; flex-direction: column; min-height: 250px; transition: transform .3s ease, box-shadow .3s ease; box-shadow: 0 24px 46px -32px rgba(50,0,95,.8); }
  .mod:hover { transform: translateY(-6px); box-shadow: 0 34px 56px -30px rgba(50,0,95,.85); }
  .mod::before { content: ''; position: absolute; right: -60px; bottom: -80px; width: 230px; height: 230px; border-radius: 50%; background: rgba(255,255,255,.14); transition: transform .5s ease; }
  .mod:hover::before { transform: scale(1.15); }
  .bolhinha { position: absolute; right: 24px; top: 24px; width: 18px; height: 18px; border-radius: 50%; background: rgba(255,255,255,.75); box-shadow: -26px 10px 0 -3px rgba(255,255,255,.45), -12px 34px 0 -6px rgba(255,255,255,.35); }
  .mod small { font-weight: 700; font-size: 13px; letter-spacing: .07em; text-transform: uppercase; opacity: .9; position: relative; }
  .mod h3 { color: var(--t); font-size: clamp(22px, 2.2vw, 30px); margin-top: 8px; position: relative; max-width: 92%; }
  .mod ul { list-style: none; padding: 0; margin: 14px 0 18px; display: flex; flex-wrap: wrap; gap: 6px; position: relative; }
  .mod li { font-size: 13px; font-weight: 600; background: rgba(255,255,255,.2); padding: 5px 11px; border-radius: 999px; }
  .mod .pe { margin-top: auto; display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; position: relative; }
  .marcos { background: linear-gradient(150deg, #32005F, #704493); }
  @media (max-width: 980px) { .bento { grid-template-columns: repeat(2, minmax(0, 1fr)); } .mod { grid-column: span 1 !important; } }
  @media (max-width: 600px) { .bento { grid-template-columns: 1fr; } .mod { min-height: 0; } }
`,
};

// ── 7. Perfis ───────────────────────────────────────────────────────────
const PERFIS_CARDS: { nome: string; icone: keyof typeof ICONES; c: string; t: string; texto: string; exemplos: string[]; quando: string }[] = [
  { nome: 'Família', icone: 'coracao', c: '#E64783', t: '#FFFFFF', texto: 'O cuidador principal lê os termos, registra a rotina, responde às questões e recebe as devolutivas da multiplicadora.', exemplos: ['TCLE e TALE', 'Ficha de Registro da Rotina', 'Mapa do Cuidado da Família'], quando: 'Age em quase toda semana' },
  { nome: 'Multiplicadora', icone: 'pessoas', c: '#FF8035', t: '#32005F', texto: 'Conduz o encontro semanal, escreve as devolutivas e monta com a família as metas e os planos.', exemplos: ['Ficha do Encontro Síncrono', 'Devolutiva do Multiplicador', 'Plano Familiar de Segurança'], quando: 'Age nas semanas 0 a 25' },
  { nome: 'Supervisor técnico', icone: 'escudo', c: '#704493', t: '#FFFFFF', texto: 'Acompanha a equipe, recebe os avisos de risco e é o único que vê os resultados dos instrumentos.', exemplos: ['Instrumentos T0, T1 e T2', 'Verificação da Satisfação', 'Avisos de risco em até 24 h'], quando: 'Acompanha toda a jornada' },
  { nome: 'Avaliador', icone: 'prancheta', c: '#35387E', t: '#FFFFFF', texto: 'Aplica os Instrumentos do Cuidador na linha de base, no meio e no fim do percurso.', exemplos: ['GAD-7 e outros rastreios', 'Gastos do cuidado', 'Comparação entre o início e o agora'], quando: 'Age nas semanas 2, 16 e 23' },
];

export const IJC_PERFIS: Secao = {
  html: `
<section class="perfis">
  <div class="wrap">
    <div class="tit">
      <span class="kick"><i></i><i></i><i></i>Perfis</span>
      <h2>Cada pessoa vê <span class="mao">o que precisa</span></h2>
      <p>A família, a multiplicadora, o supervisor e o avaliador entram na mesma jornada, cada um com os seus formulários.</p>
    </div>
    <div class="grade">
      ${PERFIS_CARDS.map(
        (p) => `<article class="p" style="--c:${p.c};--t:${p.t};--ct:${tx(p.c)}">
        <span class="ico">${ic(p.icone, 28)}</span>
        <h3>${p.nome}</h3>
        <p class="txt">${p.texto}</p>
        <ul>${p.exemplos.map((e) => `<li>${e}</li>`).join('')}</ul>
        <p class="quando">${p.quando}</p>
      </article>`,
      ).join('')}
    </div>
  </div>
</section>`,
  css: `${BASE}
  .perfis { background: #FFFFFF; padding: 84px 0 90px; }
  .grade { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
  .p { background: #FFFFFF; border-radius: 26px; padding: 26px 24px; box-shadow: 0 24px 50px -36px rgba(50,0,95,.7), 0 0 0 1px #F6DDE8; display: flex; flex-direction: column; position: relative; overflow: hidden; transition: transform .3s ease; }
  .p:hover { transform: translateY(-5px); }
  .p::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 8px; background: var(--c); }
  .ico { width: 62px; height: 62px; border-radius: 20px; background: var(--c); color: var(--t); display: grid; place-items: center; margin-top: 6px; }
  .p h3 { font-size: 24px; margin-top: 18px; }
  .txt { font-size: 15px; color: #4B3A45; margin-top: 8px; }
  .p ul { list-style: none; padding: 0; margin: 16px 0; display: grid; gap: 8px; }
  .p li { font-size: 14px; font-weight: 600; color: #32005F; display: flex; gap: 8px; align-items: flex-start; }
  .p li::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: var(--c); margin-top: 7px; flex-shrink: 0; }
  .quando { margin-top: auto; font-size: 13px; font-weight: 700; color: var(--ct); background: #FFF3F8; border-radius: 999px; padding: 6px 12px; align-self: flex-start; }
  @media (max-width: 1020px) { .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 600px) { .grade { grid-template-columns: 1fr; } }
`,
};

// ── 8. Biblioteca ───────────────────────────────────────────────────────
const semanasDoGuia = (n: number) => SEMANAS.filter((s) => s.guias.some((g) => g.n === n)).map((s) => s.n);
const semanasDoManual = (n: number) => SEMANAS.filter((s) => s.manuais.some((g) => g.n === n)).map((s) => s.n);
const listaSemanas = (ns: number[]) => (ns.length ? ns.map((n) => `<a href="${semana(n)}">S${n}</a>`).join('') : '<span class="cinza">consulta livre</span>');

function tiposDeFormulario() {
  const mapa = new Map<string, number[]>();
  SEMANAS.forEach((s) => {
    resumoDaSemana(s.n).formularios.forEach((f) => {
      const nome = nomeAmigavel(f.nome);
      mapa.set(nome, [...(mapa.get(nome) ?? []), s.n]);
    });
  });
  return [...mapa.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'pt-BR'));
}
const TIPOS = tiposDeFormulario();

export const IJC_BIBLIOTECA: Secao = {
  html: `
<section class="bib">
  <div class="wrap">
    <div class="tit">
      <span class="kick"><i></i><i></i><i></i>Biblioteca da jornada</span>
      <h2>Tudo o que a família <span class="mao">vai encontrar</span></h2>
      <p>Microaulas, guias, manuais e formulários, com a semana em que cada um aparece.</p>
    </div>
    <details class="d" style="--c:#704493">
      <summary><span class="ico">${ic('play', 22)}</span><b>Microaulas</b><span class="qt">${NUMEROS.microaulas}</span></summary>
      <ol class="aulas">${MICROAULAS.map((a) => `<li><span class="n">${pad(a.n)}</span><span class="t">${esc(a.titulo)}</span><a href="${semana(a.semana)}">S${a.semana}</a></li>`).join('')}</ol>
    </details>
    <details class="d" style="--c:#9D1D64">
      <summary><span class="ico">${ic('livro', 22)}</span><b>Guias</b><span class="qt">${NUMEROS.guias}</span></summary>
      <ol class="mat">${Object.entries(GUIAS).map(([n, t]) => `<li><span class="n">${pad(Number(n))}</span><span class="t">${esc(t)}</span><span class="ss">${listaSemanas(semanasDoGuia(Number(n)))}</span></li>`).join('')}</ol>
    </details>
    <details class="d" style="--c:#FF8035">
      <summary><span class="ico">${ic('livro', 22)}</span><b>Manuais</b><span class="qt">${NUMEROS.manuais}</span></summary>
      <ol class="mat">${Object.entries(MANUAIS).map(([n, t]) => `<li><span class="n">${pad(Number(n))}</span><span class="t">${esc(t)}</span><span class="ss">${listaSemanas(semanasDoManual(Number(n)))}</span></li>`).join('')}</ol>
    </details>
    <details class="d" style="--c:#35387E">
      <summary><span class="ico">${ic('prancheta', 22)}</span><b>Formulários</b><span class="qt">${TIPOS.length} tipos · ${NUMEROS.formularios} no total</span></summary>
      <ol class="mat">${TIPOS.map(([nome, ss]) => `<li><span class="n">${ss.length}×</span><span class="t">${esc(nome)}</span><span class="ss">${listaSemanas(ss)}</span></li>`).join('')}</ol>
    </details>
  </div>
</section>`,
  css: `${BASE}
  .bib { background: #FFF3F8; padding: 84px 0 90px; }
  .bib .wrap { max-width: 1040px; }
  .d { background: #FFFFFF; border-radius: 24px; margin-bottom: 14px; box-shadow: 0 20px 44px -36px rgba(50,0,95,.8); overflow: hidden; }
  summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 16px; padding: 18px 22px; }
  summary::-webkit-details-marker { display: none; }
  summary::after { content: ''; margin-left: 12px; width: 12px; height: 12px; border-right: 3px solid #32005F; border-bottom: 3px solid #32005F; transform: rotate(45deg); transition: transform .25s ease; }
  .d[open] summary::after { transform: rotate(225deg); }
  .ico { width: 50px; height: 50px; border-radius: 16px; background: var(--c); color: #FFFFFF; display: grid; place-items: center; flex-shrink: 0; }
  summary b { font: 800 24px 'Bitter', Georgia, serif; color: #32005F; }
  .qt { margin-left: auto; font-weight: 700; font-size: 14px; color: #32005F; background: #FFF3F8; border-radius: 999px; padding: 6px 14px; }
  ol { list-style: none; margin: 0; padding: 4px 22px 22px; display: grid; gap: 6px 22px; }
  .aulas { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  li { display: grid; grid-template-columns: 40px 1fr auto; gap: 10px; align-items: center; padding: 9px 0; border-bottom: 1px dashed #F1D7E3; font-size: 14px; }
  .n { font: 800 15px 'Bitter', Georgia, serif; color: #9D1D64; }
  .t { color: #3C3C3C; font-weight: 500; }
  li a { text-decoration: none; font-weight: 700; font-size: 12px; color: #32005F; background: #F4ECF8; border-radius: 999px; padding: 3px 9px; }
  li a:hover { background: #32005F; color: #FFFFFF; }
  .ss { display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end; max-width: 300px; }
  .cinza { font-size: 12px; color: #6B5B66; }
  @media (max-width: 760px) { .aulas { grid-template-columns: 1fr; } li { grid-template-columns: 34px 1fr; } .ss, li > a { grid-column: 2; justify-content: flex-start; justify-self: start; } .qt { display: none; } }
`,
};

// ── 9. Cuidar de quem cuida ─────────────────────────────────────────────
export const IJC_CUIDADO: Secao = {
  html: `
<section class="cuid">
  <div class="bolhas" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
  <div class="wrap grade">
    <div>
      <p class="kick">O princípio do método</p>
      <blockquote>Cuidar de <span class="mao">quem cuida</span>, sem deixar ninguém para trás.</blockquote>
      <p class="txt">O bem-estar do cuidador faz parte do cuidado da pessoa autista. Por isso a jornada pergunta como a família está e tem um caminho claro para quando a situação aperta.</p>
    </div>
    <aside class="ajuda" aria-label="Ajuda imediata">
      <span class="ico">${ic('telefone', 26)}</span>
      <h3>Precisa de ajuda agora?</h3>
      <p>Você não precisa esperar o encontro. Em emergência, ligue:</p>
      <a href="tel:188"><b>188</b><span>CVV · apoio emocional, 24 horas</span></a>
      <a href="tel:192"><b>192</b><span>SAMU · risco iminente</span></a>
    </aside>
  </div>
</section>`,
  css: `${BASE}
  .cuid { position: relative; overflow: hidden; background: linear-gradient(120deg, #35387E 0%, #4A3C85 35%, #704493 100%); color: #FFFFFF; padding: 96px 0; }
  .bolhas i { position: absolute; border-radius: 50%; }
  .b1 { width: 420px; height: 420px; background: rgba(230,71,131,.35); right: -120px; top: -160px; filter: blur(30px); }
  .b2 { width: 200px; height: 200px; background: rgba(255,128,53,.55); left: 8%; bottom: -100px; filter: blur(10px); }
  .b3 { width: 90px; height: 90px; background: #E64783; right: 4%; bottom: 10%; opacity: .7; animation: flutua 7s ease-in-out infinite; }
  .grade { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 56px; align-items: center; }
  .kick { font-weight: 700; letter-spacing: .1em; text-transform: uppercase; font-size: 14px; color: #FFD3B0; }
  blockquote { margin: 14px 0 0; font: 800 clamp(34px, 4.6vw, 58px)/1.1 'Bitter', Georgia, serif; color: #FFFFFF; }
  blockquote .mao { color: #FFD3B0; font-size: 1.15em; }
  .txt { margin-top: 20px; font-size: 18px; max-width: 600px; color: rgba(255,255,255,.92); }
  .ajuda { background: #FFFFFF; color: #32005F; border-radius: 30px; padding: 28px; box-shadow: 0 40px 70px -40px rgba(0,0,0,.6); }
  .ajuda .ico { width: 56px; height: 56px; border-radius: 18px; background: #E64783; color: #FFFFFF; display: grid; place-items: center; }
  .ajuda h3 { font-size: 26px; margin-top: 16px; }
  .ajuda p { color: #4B3A45; font-size: 15px; margin: 6px 0 16px; }
  .ajuda a { display: flex; align-items: center; gap: 14px; text-decoration: none; background: #FFF3F8; border-radius: 18px; padding: 12px 16px; margin-top: 10px; transition: transform .2s ease, background .2s ease; }
  .ajuda a:hover { transform: translateX(4px); background: #FDE7F0; }
  .ajuda b { font: 800 34px 'Bitter', Georgia, serif; color: #C42A66; line-height: 1; }
  .ajuda span { font-size: 14px; font-weight: 600; color: #32005F; }
  @keyframes flutua { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
  @media (max-width: 900px) { .grade { grid-template-columns: 1fr; } .cuid { padding: 72px 0; } }
`,
};

// ── 11. Rodapé ──────────────────────────────────────────────────────────
export const IJC_RODAPE: Secao = {
  html: `
<footer class="rod">
  ${ONDA('#32005F', 'onda-topo')}
  <div class="wrap">
    <div class="grade">
      <div>
        <span class="logo"><img src="/images/ijc/logo-ijc.png" alt="Instituto Jô Clemente"></span>
        <p>Método IJC de Suporte Familiar para TEA. Uma jornada de 26 semanas para a família, com encontros, microaulas, guias, manuais e prática na rotina.</p>
      </div>
      <div>
        <h4>Pesquisa</h4>
        <p>Avaliação do Método IJC de Suporte Familiar para TEA sobre a sobrecarga de cuidadores.</p>
        <p class="m">Centro de Ensino, Pesquisa e Inovação (CEPI-IJC).</p>
      </div>
      <div>
        <h4>Atalhos</h4>
        <ul>
          <li><a href="/ijc/semana/0">A jornada completa</a></li>
          <li><a href="${semana(0)}">Semana 0 · Acolhimento</a></li>
          <li><a href="${semana(25)}">Semana 25 · Certificado</a></li>
        </ul>
      </div>
    </div>
    <div class="base"><span>Instituto Jô Clemente · cuidar de quem cuida, sem deixar ninguém para trás.</span><span>Na plataforma Lector</span></div>
  </div>
</footer>`,
  css: `${BASE}
  .rod { position: relative; background: #32005F; color: rgba(255,255,255,.88); padding: 40px 0 34px; margin-top: 70px; }
  .onda-topo { position: absolute; left: 0; top: -69px; width: 100%; height: 70px; display: block; }
  .grade { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 44px; }
  .logo { display: inline-block; background: #FFFFFF; border-radius: 22px; padding: 14px 20px; margin-bottom: 16px; }
  .logo img { height: 70px; display: block; }
  h4 { color: #FFFFFF; font-size: 17px; margin-bottom: 10px; }
  p { font-size: 14px; }
  .m { margin-top: 8px; }
  ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; font-size: 14px; }
  ul a { text-decoration: none; }
  ul a:hover { text-decoration: underline; color: #FFD3B0; }
  .base { border-top: 1px solid rgba(255,255,255,.16); margin-top: 36px; padding-top: 20px; font-size: 13px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  @media (max-width: 860px) { .grade { grid-template-columns: 1fr; gap: 28px; } }
`,
};
