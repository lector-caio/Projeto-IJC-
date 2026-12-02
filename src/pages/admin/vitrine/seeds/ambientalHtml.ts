/**
 * Seções "HTML e CSS" da vitrine Ambiental (seed `vit-ambiental-sc`).
 * Identidade extraída de ambiental.sc (estilos computados e SVGs da marca — ver
 * .workspace/tasks/2026-11-25-vitrines-alto-impacto/pesquisa-referencias.md):
 * verde #95C11F, limão #A8C950, verde-escuro #183D22, azul #164194, azul de apoio #4969A8,
 * sol #FFC500, texto #312D31, Poppins. O sol com raios e o "arabesco" de ondas são a assinatura gráfica.
 * Textos institucionais resumidos com palavras nossas; números, programas e certificações são do site.
 */

/** Sol da marca: raios em cápsula ao redor de um círculo (mesmo desenho em vários tamanhos). */
const raios = (n: number, cx: number, r1: number, larg: number, comp: number) =>
  Array.from({ length: n }, (_, i) => `<rect x="${cx - larg / 2}" y="${cx - r1 - comp}" width="${larg}" height="${comp}" rx="${larg / 2}" transform="rotate(${(360 / n) * i} ${cx} ${cx})" />`).join('');

const SOL_MINI = `<svg class="sol-mini" viewBox="0 0 64 64" aria-hidden="true"><g class="sol-mini-raios">${raios(10, 32, 15, 4, 9)}</g><circle cx="32" cy="32" r="10" /></svg>`;

// ── 1. Arabesco: ondas finas verde e azul (divisória) ─────────────────
export const AMB_ONDAS = {
  html: `<div class="arabesco" aria-hidden="true">
  <svg viewBox="0 0 1440 64" preserveAspectRatio="none">
    <path class="l1" d="M0 34 C 150 8, 330 6, 500 30 S 820 60, 990 34 S 1290 8, 1440 28" />
    <path class="l2" d="M0 40 C 170 18, 350 16, 520 38 S 840 62, 1010 40 S 1300 16, 1440 34" />
    <path class="l3" d="M0 26 C 130 44, 300 48, 470 28 S 790 6, 960 24 S 1270 48, 1440 22" />
  </svg>
</div>`,
  css: `.arabesco { height: 64px; }
svg { display: block; width: 100%; height: 100%; }
path { fill: none; stroke-width: 1.6; stroke-linecap: round; stroke-dasharray: 1700; stroke-dashoffset: 1700; animation: desenhar 2.6s cubic-bezier(.3,.7,.2,1) forwards; }
.l1 { stroke: #95C11F; }
.l2 { stroke: #4969A8; opacity: .7; animation-delay: .15s; }
.l3 { stroke: #A8C950; opacity: .55; animation-delay: .3s; }
@keyframes desenhar { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { path { animation: none; stroke-dashoffset: 0; } }`,
};

// ── 2. Trajetória: foto em "folha" + marcos ────────────────────────────
export const AMB_TRAJETORIA = {
  html: `<section class="traj">
  <figure class="foto">
    <span class="bloco" aria-hidden="true"></span>
    <img src="/images/banner-ambiental.jpg" alt="Vista aérea de uma cidade litorânea de Santa Catarina, com mata e praia" loading="lazy" />
    <span class="carimbo">${SOL_MINI}<span><b>+100</b> cidades catarinenses</span></span>
  </figure>
  <div class="texto">
    <p class="selo">Nossa trajetória</p>
    <h2>Desde 1999, cuidando <strong>da nossa cidade.</strong></h2>
    <p class="intro">Da sede administrativa em Joinville, a Ambiental leva coleta, limpeza urbana e saneamento a mais de 100 cidades de Santa Catarina — com tecnologia e foco constante no meio ambiente e na qualidade de vida.</p>
    <ol class="marcos">
      <li><b>1999</b><span>Começa a atuação em limpeza urbana</span></li>
      <li><b>2003</b><span>Chegada ao saneamento: água e esgoto</span></li>
      <li><b>ISO 14001</b><span>Gestão ambiental certificada no tratamento de resíduos</span></li>
      <li><b>2025</b><span>2º Relatório de Sustentabilidade, com a agenda ESG</span></li>
    </ol>
  </div>
</section>`,
  css: `.traj { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); align-items: center; gap: clamp(32px, 6cqi, 88px); padding: 24px 0; }
.foto { position: relative; margin: 0; padding: 22px 22px 0 0; }
.bloco { position: absolute; inset: 0 0 22px 22px; border-radius: 140px 18px 140px 18px; background: #EEF5DE; }
.foto img { position: relative; display: block; width: 100%; aspect-ratio: 4 / 3.4; object-fit: cover; border-radius: 140px 18px 140px 18px; box-shadow: 0 30px 60px -30px rgba(22, 65, 148, .45); }
.carimbo { position: absolute; left: -14px; bottom: 34px; display: flex; align-items: center; gap: 12px; padding: 12px 18px 12px 12px; border-radius: 999px; background: #fff; color: #312D31; font-size: 14px; box-shadow: 0 18px 40px -18px rgba(24, 61, 34, .45); }
.carimbo b { color: #164194; font-size: 18px; }
.sol-mini { width: 40px; height: 40px; fill: #FFC500; }
.sol-mini-raios { transform-origin: 32px 32px; animation: girar 40s linear infinite; }
.selo { margin: 0; color: #4969A8; font-size: 13px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
h2 { margin: 12px 0 0; color: #312D31; font-size: clamp(30px, 4.4cqi, 48px); font-weight: 400; line-height: 1.12; letter-spacing: -0.015em; }
h2 strong { color: #4A7E15; font-weight: 700; }
.intro { margin: 18px 0 0; max-width: 54ch; color: #5A655C; font-size: 17px; font-weight: 300; line-height: 1.65; }
.marcos { position: relative; display: grid; gap: 4px; margin: 28px 0 0; padding: 0; list-style: none; }
.marcos::before { content: ""; position: absolute; top: 10px; bottom: 10px; left: 9px; width: 2px; border-radius: 2px; background: linear-gradient(#95C11F, #4969A8); }
.marcos li { position: relative; display: grid; grid-template-columns: 112px 1fr; align-items: baseline; gap: 12px; padding: 10px 0 10px 36px; }
.marcos li::before { content: ""; position: absolute; left: 3px; top: 15px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: inset 0 0 0 4px #95C11F; }
.marcos b { color: #164194; font-size: 17px; font-weight: 600; }
.marcos span { color: #312D31; font-size: 15.5px; font-weight: 300; }
@keyframes girar { to { transform: rotate(360deg); } }
@container (max-width: 760px) {
  .traj { grid-template-columns: 1fr; }
  .carimbo { left: 8px; }
  .marcos li { grid-template-columns: 1fr; gap: 2px; }
}
@media (prefers-reduced-motion: reduce) { .sol-mini-raios { animation: none; } }`,
};

// ── 3. Manifesto com o sol gigante ─────────────────────────────────────
export const AMB_SOL = {
  html: `<section class="manifesto">
  <svg class="sol-fundo" viewBox="0 0 520 520" aria-hidden="true"><g class="raios">${raios(12, 260, 130, 34, 96)}</g><circle cx="260" cy="260" r="110" /></svg>
  <div class="conteudo">
    ${SOL_MINI}
    <h2>Em cada rua, praia e praça,<br /><strong>tem cuidado da Ambiental.</strong></h2>
    <p>São mais de 18 tipos de serviço — da coleta ao tratamento da água — para transformar as cidades em lugares cada vez melhores para viver.</p>
    <ul class="selos">
      <li>Limpeza urbana</li>
      <li>Saneamento</li>
      <li>Resíduos de saúde</li>
    </ul>
  </div>
</section>`,
  css: `.manifesto { position: relative; overflow: hidden; padding: clamp(72px, 10cqi, 128px) clamp(24px, 8cqi, 140px); background: linear-gradient(180deg, #FFFFFF 0%, #F3F8EA 100%); }
.sol-fundo { position: absolute; top: 50%; left: -120px; width: 560px; height: 560px; margin-top: -280px; fill: #EAF3DA; }
.raios { transform-origin: 260px 260px; animation: girar 90s linear infinite; }
.conteudo { position: relative; max-width: 880px; margin-left: auto; text-align: right; }
.sol-mini { width: 56px; height: 56px; fill: #FFC500; }
.sol-mini-raios { transform-origin: 32px 32px; animation: girar 30s linear infinite reverse; }
h2 { margin: 18px 0 0; color: #312D31; font-size: clamp(32px, 4.6cqi, 56px); font-weight: 300; line-height: 1.1; letter-spacing: -0.02em; text-wrap: balance; }
h2 strong { color: #4A7E15; font-weight: 700; }
p { margin: 22px 0 0 auto; max-width: 52ch; color: #5A655C; font-size: 18px; font-weight: 300; line-height: 1.6; }
.selos { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin: 30px 0 0; padding: 0; list-style: none; }
.selos li { padding: 9px 18px; border-radius: 999px; background: #A8C950; color: #183D22; font-size: 14px; font-weight: 500; }
@keyframes girar { to { transform: rotate(360deg); } }
@container (max-width: 720px) {
  .sol-fundo { left: 50%; top: 0; width: 420px; height: 420px; margin: -210px 0 0 -210px; opacity: .8; }
  .conteudo { text-align: center; margin: 0 auto; }
  p { margin-inline: auto; }
  .selos { justify-content: center; }
}
@media (prefers-reduced-motion: reduce) { .raios, .sol-mini-raios { animation: none; } }`,
};

// ── 4. Áreas de atuação: cartões com ícones de linha ───────────────────
const icone = (d: string) => `<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24">${d}</svg></span>`;

export const AMB_AREAS = {
  html: `<section class="areas">
  <header>
    <p class="selo">Onde atuamos</p>
    <h2>Limpeza urbana, saneamento e <strong>saúde</strong></h2>
    <p>Mais de 18 tipos de serviço para manter as cidades limpas, abastecidas e seguras.</p>
  </header>
  <ul>
    <li>${icone('<path d="M2.5 6.5h11v9.5h-11z"/><path d="M13.5 9.5h4.2l3.3 3.6v2.9h-7.5"/><circle cx="6.5" cy="17.4" r="1.9"/><circle cx="17" cy="17.4" r="1.9"/>')}<h3>Coleta de resíduos</h3><p>Resíduos comuns e recicláveis recolhidos com tecnologia e destinação correta.</p></li>
    <li>${icone('<path d="M15.5 2.5 10 12"/><path d="M6.5 12h8l1.8 9.5H4.7z"/><path d="M8.6 16v5.5M12.4 16v5.5"/>')}<h3>Limpeza urbana</h3><p>Varrição, capina e limpeza de vias, canteiros, praças e praias.</p></li>
    <li>${icone('<path d="M12 3 21 8l-9 5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>')}<h3>Tratamento e destinação</h3><p>Aterros sanitários que reduzem impactos ambientais e riscos à saúde pública.</p></li>
    <li>${icone('<path d="M12 2.8c3.4 4.4 6 7.9 6 11.1a6 6 0 0 1-12 0c0-3.2 2.6-6.7 6-11.1z"/><path d="M9.2 14.6a2.9 2.9 0 0 0 2.8 2.6"/>')}<h3>Água tratada</h3><p>Captação, tratamento e abastecimento de água com qualidade.</p></li>
    <li>${icone('<path d="M3 7h9a4 4 0 0 1 4 4v10"/><path d="M3 11h7a2 2 0 0 1 2 2v8"/><path d="M17.5 4.5c1.2 1.4 2 2.5 2 3.5a2 2 0 0 1-4 0c0-1 .8-2.1 2-3.5z"/>')}<h3>Esgotamento sanitário</h3><p>Coleta e tratamento do esgoto para cidades mais saudáveis.</p></li>
    <li>${icone('<path d="M12 2.8 19 5.6v5.8c0 4.4-2.9 7.7-7 9.8-4.1-2.1-7-5.4-7-9.8V5.6z"/><path d="M12 8.6v6.2M8.9 11.7h6.2"/>')}<h3>Resíduos de saúde</h3><p>Grupos A, B e E tratados por autoclavagem, com máxima segurança.</p></li>
  </ul>
</section>`,
  css: `.areas { padding: 8px 0; }
header { max-width: 720px; margin: 0 auto 40px; text-align: center; }
.selo { margin: 0; color: #4969A8; font-size: 13px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
h2 { margin: 12px 0 0; color: #312D31; font-size: clamp(28px, 4cqi, 44px); font-weight: 400; line-height: 1.12; letter-spacing: -0.015em; text-wrap: balance; }
h2 strong { color: #4A7E15; font-weight: 700; }
header p { margin: 14px 0 0; color: #5A655C; font-size: 17px; font-weight: 300; }
ul { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin: 0; padding: 0; list-style: none; }
li { position: relative; padding: 30px 28px 32px; border-radius: 22px; background: #fff; box-shadow: 0 0 0 1px #E3EBD6; transition: transform .25s cubic-bezier(.3,.7,.2,1), box-shadow .25s; }
li:hover { transform: translateY(-4px); box-shadow: 0 0 0 1px #CFE0B4, 0 24px 44px -28px rgba(22, 65, 148, .35); }
li::after { content: ""; position: absolute; left: 28px; right: 28px; bottom: 0; height: 3px; border-radius: 3px 3px 0 0; background: #A8C950; transform: scaleX(0); transform-origin: left; transition: transform .3s; }
li:hover::after { transform: scaleX(1); }
.ico { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 18px; background: #F1F7E6; }
.ico svg { width: 30px; height: 30px; fill: none; stroke: #164194; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
h3 { margin: 20px 0 0; color: #164194; font-size: 19px; font-weight: 600; }
li p { margin: 8px 0 0; color: #5A655C; font-size: 15px; font-weight: 300; line-height: 1.6; }
@container (max-width: 900px) { ul { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 560px) { ul { grid-template-columns: 1fr; } }`,
};

// ── 5. Selo ISO 14001 + governança e ética ─────────────────────────────
export const AMB_GOVERNANCA = {
  html: `<section class="gov">
  <div class="selo-iso" role="img" aria-label="Certificação ISO 14001 — gestão ambiental">
    <svg class="sol" viewBox="0 0 120 64" aria-hidden="true"><g>${raios(9, 60, 18, 6, 14).replace(/<rect /g, '<rect class="r" ')}</g><circle cx="60" cy="60" r="16" /></svg>
    <span class="iso">ISO</span>
    <span class="num">14001</span>
    <span class="cert">Certificada</span>
    <span class="gestao">Gestão ambiental</span>
  </div>
  <div class="texto">
    <p class="kicker">Governança e ética</p>
    <h2>Ética e transparência <strong>em todas as relações.</strong></h2>
    <p>A certificação ISO 14001 comprova o sistema de gestão ambiental nas operações de tratamento e disposição final de resíduos. E a integridade é compromisso de todos: estes são os nossos documentos de referência.</p>
    <ul class="docs">
      <li>Código de Ética</li>
      <li>Programa de Integridade</li>
      <li>Canal de Comunicação e Denúncias</li>
      <li>Relatórios de Transparência Salarial</li>
      <li>Política do Meio Ambiente</li>
      <li>Relatório de Sustentabilidade 2025</li>
    </ul>
    <a class="botao" href="https://ambiental.sc/governanca-e-etica/" target="_blank" rel="noopener noreferrer">Conheça a governança da Ambiental</a>
  </div>
</section>`,
  css: `.gov { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: clamp(32px, 6cqi, 80px); padding: clamp(32px, 5cqi, 56px); border-radius: 32px; background: #F7F7F7; }
.selo-iso { position: relative; display: grid; justify-items: center; width: 230px; padding: 26px 18px 0; overflow: hidden; border-radius: 34px; background: #fff; box-shadow: inset 0 0 0 5px transparent, 0 26px 50px -30px rgba(22, 65, 146, .5); }
.selo-iso::before { content: ""; position: absolute; inset: 0; border-radius: 34px; padding: 5px; background: linear-gradient(160deg, #164192, #0098D6 50%, #37A73F); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
.sol { width: 120px; height: 64px; fill: #FDC300; }
.sol .r { fill: #FAC000; }
.iso { margin-top: 2px; color: #37A73F; font-size: 52px; font-weight: 700; line-height: .9; letter-spacing: .02em; }
.num { color: #37A73F; font-size: 40px; font-weight: 700; line-height: 1; }
.cert { margin-top: 6px; color: #95C11F; font-size: 13px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; }
.gestao { width: calc(100% + 36px); margin-top: 18px; padding: 14px 10px 16px; background: linear-gradient(90deg, #164192, #0098D6); color: #fff; font-size: 15px; font-weight: 600; letter-spacing: .12em; text-align: center; text-transform: uppercase; }
.kicker { margin: 0; color: #4969A8; font-size: 13px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
h2 { margin: 12px 0 0; color: #312D31; font-size: clamp(28px, 3.8cqi, 42px); font-weight: 400; line-height: 1.15; letter-spacing: -0.015em; }
h2 strong { color: #4A7E15; font-weight: 700; }
.texto > p:not(.kicker) { margin: 16px 0 0; max-width: 60ch; color: #5A655C; font-size: 16px; font-weight: 300; line-height: 1.65; }
.docs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 24px; margin: 24px 0 0; padding: 0; list-style: none; }
.docs li { position: relative; padding-left: 30px; color: #312D31; font-size: 15px; }
.docs li::before { content: ""; position: absolute; left: 0; top: 2px; width: 18px; height: 18px; border-radius: 50%; background: #A8C950 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23183D22' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center / 12px no-repeat; }
.botao { display: inline-flex; margin-top: 28px; padding: 12px 22px; border-radius: 6px; background: #A8C950; color: #183D22; font-size: 15.5px; font-weight: 500; text-decoration: none; transition: background .2s; }
.botao:hover { background: #95C11F; }
@container (max-width: 760px) {
  .gov { grid-template-columns: 1fr; justify-items: center; text-align: center; }
  .docs { grid-template-columns: 1fr; justify-items: start; text-align: left; }
}`,
};

// ── 6. Workshop Futuro Ambiental ───────────────────────────────────────
export const AMB_WORKSHOP = {
  html: `<section class="workshop">
  <svg class="meio-sol" viewBox="0 0 260 520" aria-hidden="true"><g class="raios">${raios(12, 260, 120, 30, 90)}</g><circle cx="260" cy="260" r="100" /></svg>
  <div class="topo">
    <div>
      <p class="kicker">Workshop Futuro Ambiental</p>
      <h2>Aprenda e multiplique a <strong>gestão de resíduos.</strong></h2>
      <p class="intro">Um programa gratuito e prático, 100% online, com turmas quinzenais, troca de experiências e materiais de apoio.</p>
    </div>
    <ul class="info">
      <li>Online e ao vivo</li>
      <li>Quinzenal</li>
      <li>3 horas</li>
      <li>Gratuito</li>
    </ul>
  </div>
  <ul class="dados">
    <li><b>70%</b><span>das pessoas não separam o lixo corretamente</span><small>Abrelpe, 2023</small></li>
    <li><b>80 mi t</b><span>de resíduos gerados por ano no Brasil</span><small>Abrelpe, 2022</small></li>
    <li><b>66%</b><span>dos brasileiros sabem pouco ou nada sobre coleta seletiva</span><small>Ibope, 2018</small></li>
  </ul>
  <div class="publico">
    <span class="rotulo">Para quem é</span>
    <ul>
      <li><b>Professores</b>Sustentabilidade na rotina da escola</li>
      <li><b>Síndicos</b>Gestão de resíduos no condomínio</li>
      <li><b>Acadêmicos</b>Práticas e tecnologias da área sanitária</li>
      <li><b>Público geral</b>Mudanças em casa e na comunidade</li>
    </ul>
    <a class="botao" href="https://ambiental.sc/workshop-futuro-ambiental/" target="_blank" rel="noopener noreferrer">Inscreva-se grátis</a>
  </div>
</section>`,
  css: `.workshop { position: relative; overflow: hidden; padding: clamp(64px, 9cqi, 112px) clamp(24px, 8cqi, 140px); background: #164194; color: #fff; }
.meio-sol { position: absolute; top: 50%; right: 0; width: 300px; height: 600px; margin-top: -300px; fill: #4969A8; opacity: .55; }
.raios { transform-origin: 260px 260px; animation: girar 120s linear infinite; }
.topo { position: relative; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 28px; }
.kicker { margin: 0; color: #FFC500; font-size: 13px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
h2 { margin: 12px 0 0; max-width: 18ch; font-size: clamp(32px, 4.6cqi, 54px); font-weight: 300; line-height: 1.08; letter-spacing: -0.02em; }
h2 strong { color: #A8C950; font-weight: 700; }
.intro { margin: 16px 0 0; max-width: 52ch; color: rgba(255, 255, 255, .78); font-size: 17px; font-weight: 300; line-height: 1.6; }
.info { display: flex; flex-wrap: wrap; gap: 10px; margin: 0; padding: 0; list-style: none; }
.info li { padding: 9px 16px; border-radius: 999px; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .35); font-size: 14px; }
.dados { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin: 48px 0 0; padding: 0; list-style: none; }
.dados li { display: flex; flex-direction: column; gap: 8px; padding: 28px; border-radius: 22px; background: rgba(255, 255, 255, .08); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .14); backdrop-filter: blur(6px); }
.dados b { color: #A8C950; font-size: clamp(40px, 5cqi, 60px); font-weight: 700; line-height: 1; letter-spacing: -0.02em; }
.dados span { font-size: 16px; font-weight: 300; line-height: 1.5; }
.dados small { color: rgba(255, 255, 255, .55); font-size: 12px; letter-spacing: .04em; }
.publico { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; margin-top: 40px; }
.rotulo { color: rgba(255, 255, 255, .7); font-size: 13px; letter-spacing: .12em; text-transform: uppercase; }
.publico ul { display: flex; flex-wrap: wrap; flex: 1; gap: 12px; margin: 0; padding: 0; list-style: none; }
.publico li { display: flex; flex-direction: column; min-width: 180px; padding: 12px 16px; border-radius: 14px; background: #fff; color: #5A655C; font-size: 13px; }
.publico li b { color: #164194; font-size: 15px; font-weight: 600; }
.botao { display: inline-flex; padding: 14px 24px; border-radius: 6px; background: #A8C950; color: #183D22; font-size: 16px; font-weight: 600; text-decoration: none; transition: background .2s, transform .2s; }
.botao:hover { background: #B8D66A; transform: translateY(-1px); }
@keyframes girar { to { transform: rotate(360deg); } }
@container (max-width: 820px) { .dados { grid-template-columns: 1fr; } .meio-sol { opacity: .3; } }
@media (prefers-reduced-motion: reduce) { .raios { animation: none; } }`,
};

// ── 7. Rodapé institucional ────────────────────────────────────────────
const social = (rotulo: string, href: string, d: string) =>
  `<a class="rede" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${rotulo}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></a>`;

export const AMB_RODAPE = {
  html: `<footer class="rodape">
  <svg class="meio-sol" viewBox="0 0 260 520" aria-hidden="true"><g>${raios(12, 260, 120, 30, 90)}</g><circle cx="260" cy="260" r="100" /></svg>
  <div class="grade">
    <div class="marca">
      <img src="/images/ambiental/logo-ambiental-vertical-slogan.svg" alt="Ambiental — Cuidando da nossa cidade" width="190" height="90" />
      <p>Sede administrativa em Joinville (SC). Limpeza urbana e saneamento em mais de 100 cidades catarinenses.</p>
      <span class="iso"><b>ISO 14001</b> Gestão ambiental certificada</span>
    </div>
    <nav aria-label="Institucional">
      <h3>Institucional</h3>
      <a href="https://ambiental.sc/institucional/" target="_blank" rel="noopener noreferrer">Sobre a Ambiental</a>
      <a href="https://ambiental.sc/servicos/" target="_blank" rel="noopener noreferrer">Serviços</a>
      <a href="https://ambiental.sc/projetos-socioambientais/" target="_blank" rel="noopener noreferrer">Projetos socioambientais</a>
      <a href="https://ambiental.sc/governanca-e-etica/" target="_blank" rel="noopener noreferrer">Governança e ética</a>
      <a href="https://ambiental.sc/relatorio-de-sutentabilidade/" target="_blank" rel="noopener noreferrer">Relatório de Sustentabilidade</a>
    </nav>
    <nav aria-label="Aprender">
      <h3>Aprender</h3>
      <a href="/minha-area.html#treinamentos">Meus treinamentos</a>
      <a href="/minha-area.html#trilhas">Minhas trilhas</a>
      <a href="/minha-area.html#certificados">Meus certificados</a>
      <a href="https://ambiental.sc/workshop-futuro-ambiental/" target="_blank" rel="noopener noreferrer">Workshop Futuro Ambiental</a>
    </nav>
    <nav aria-label="Acesso rápido">
      <h3>Acesso rápido</h3>
      <a href="https://ambiental.sc/cidades-atendidas/" target="_blank" rel="noopener noreferrer">Cidades atendidas</a>
      <a href="https://ambiental.pandape.infojobs.com.br/" target="_blank" rel="noopener noreferrer">Trabalhe conosco</a>
      <a href="https://ambiental.sc/contato/" target="_blank" rel="noopener noreferrer">Fale conosco</a>
    </nav>
    <div class="siga">
      <h3>Siga a gente</h3>
      <div class="redes">
        ${social('Facebook da Ambiental', 'https://www.facebook.com/AmbientalComVoce/', '<path d="M14 8.5V6.8c0-.8.5-1.3 1.3-1.3H17V2.6h-2.5C11.9 2.6 10.6 4.2 10.6 6.6v1.9H8.3v2.9h2.3v10h3.4v-10h2.6l.4-2.9z"/>')}
        ${social('Instagram da Ambiental', 'https://www.instagram.com/ambientalcomvoce/', '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3"/>')}
        ${social('LinkedIn da Ambiental', 'https://www.linkedin.com/company/ambientalcomvoce/', '<path d="M4.2 8.8h3.4v11H4.2zM5.9 3.3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9.8 8.8h3.2v1.5h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.4v5.9h-3.4v-5.2c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8v5.3H9.8z"/>')}
      </div>
      <a class="contato" href="https://ambiental.sc/contato/" target="_blank" rel="noopener noreferrer">Entre em contato</a>
    </div>
  </div>
  <div class="base">
    <span>© 2026 Ambiental · Todos os direitos reservados</span>
    <span>Vitrine de aprendizagem Lector</span>
  </div>
</footer>`,
  css: `.rodape { position: relative; overflow: hidden; padding: 72px clamp(24px, 8cqi, 140px) 0; background: #164194; color: rgba(255, 255, 255, .82); font-weight: 300; }
.meio-sol { position: absolute; top: 40px; right: 0; width: 230px; height: 460px; fill: #4969A8; opacity: .5; }
.grade { position: relative; display: grid; grid-template-columns: 1.5fr repeat(3, minmax(0, 1fr)) 1.1fr; gap: 36px; }
.marca img { display: block; width: 190px; height: auto; }
.marca p { margin: 18px 0 0; max-width: 34ch; font-size: 14px; line-height: 1.6; }
.iso { display: inline-flex; align-items: center; gap: 8px; margin-top: 18px; padding: 8px 12px; border-radius: 10px; background: rgba(255, 255, 255, .1); font-size: 12.5px; }
.iso b { color: #A8C950; font-weight: 600; white-space: nowrap; }
h3 { margin: 4px 0 14px; color: #fff; font-size: 13px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; }
nav { display: flex; flex-direction: column; gap: 10px; }
nav a { color: inherit; font-size: 14.5px; text-decoration: none; transition: color .2s; }
nav a:hover { color: #FFC500; }
.redes { display: flex; gap: 10px; }
.rede { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: rgba(255, 255, 255, .12); color: #fff; transition: background .2s; }
.rede:hover { background: #95C11F; }
.rede svg { width: 18px; height: 18px; fill: currentColor; }
.contato { display: inline-flex; margin-top: 18px; padding: 11px 18px; border-radius: 6px; background: #95C11F; color: #fff; font-size: 15px; font-weight: 500; text-decoration: none; }
.contato:hover { background: #A8C950; color: #183D22; }
.base { position: relative; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px; margin-top: 56px; padding: 22px 0 26px; border-top: 1px solid rgba(255, 255, 255, .16); font-size: 13px; color: rgba(255, 255, 255, .62); }
@container (max-width: 1100px) { .grade { grid-template-columns: repeat(3, minmax(0, 1fr)); } .marca { grid-column: 1 / -1; } .siga { grid-column: span 3; } }
@container (max-width: 640px) { .grade { grid-template-columns: 1fr 1fr; } .siga { grid-column: 1 / -1; } .meio-sol { opacity: .25; } }
@container (max-width: 420px) { .grade { grid-template-columns: 1fr; } }`,
};
