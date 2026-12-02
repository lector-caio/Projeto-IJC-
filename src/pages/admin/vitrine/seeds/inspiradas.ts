import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';

/**
 * Vitrines de demonstração inspiradas nos sites de Nubank, Inter, Bradesco, Unimed e Benner
 * (cores, tipografia e padrões de layout lidos dos estilos computados de cada site — ver
 * .workspace/tasks/2026-11-25-vitrines-alto-impacto/pesquisa-referencias.md).
 * São vitrines de aprendizagem: os conteúdos vêm da biblioteca; não usamos logotipos dessas empresas
 * e só citamos fatos vistos nos sites. As capas, ilustrações e rodapés são seções "HTML e CSS".
 */

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];
const DATA = '2026-11-25T06:20:00.000Z';
const PUBLICA = { publica: true, grupos: [], perfis: [] };

// ── Ícones de linha (24×24) ───────────────────────────────────────────
const ICONES: Record<string, string> = {
  trilha: '<path d="M4 19c4 0 4-6 8-6s4 6 8 6"/><circle cx="4" cy="19" r="1.6"/><circle cx="20" cy="19" r="1.6"/><path d="M12 13V4l5 2.5L12 9"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.2v5.6l4.6-2.8z"/>',
  certificado: '<circle cx="12" cy="9" r="5"/><path d="M9 13.3 7.6 21 12 18.6 16.4 21 15 13.3"/>',
  grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pessoas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><circle cx="17" cy="9" r="2.6"/><path d="M15.8 13.7c2.4.2 4.3 2 4.8 4.9"/>',
  livro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  escudo: '<path d="M12 3 19 5.8v5.8c0 4.4-2.9 7.7-7 9.4-4.1-1.7-7-5-7-9.4V5.8z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
  coracao: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
  pulso: '<path d="M3 12h4l2.2-5 3.6 10 2.4-5H21"/>',
  cadeado: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7"/>',
  raio: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  bussola: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  brilho: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  maleta: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18"/>',
  globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z"/>',
  fone: '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4.5" height="6.5" rx="2"/><rect x="16.5" y="13" width="4.5" height="6.5" rx="2"/>',
  estetoscopio: '<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2.5a4.5 4.5 0 0 0 9 0V14"/><circle cx="20" cy="12" r="2"/>',
  balanca: '<path d="M12 4v16M7 20h10M5 8h14"/><path d="m7 8-3 6a3 3 0 0 0 6 0zM17 8l-3 6a3 3 0 0 0 6 0z"/>',
  aviao: '<path d="M21 4 3 11l7 2 2 7z"/><path d="m10 13 4-4"/>',
  caminhao: '<path d="M2.5 6.5h11v9.5h-11z"/><path d="M13.5 9.5h4.2l3.3 3.6v2.9h-7.5"/><circle cx="6.5" cy="17.4" r="1.9"/><circle cx="17" cy="17.4" r="1.9"/>',
  cerebro: '<path d="M9 4.5a3 3 0 0 0-5 2.6A3 3 0 0 0 4 13a3 3 0 0 0 5 3.5V4.5zM15 4.5a3 3 0 0 1 5 2.6A3 3 0 0 1 20 13a3 3 0 0 1-5 3.5V4.5z"/><path d="M9 16.5V20M15 16.5V20"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
};
const ic = (nome: string, classe = 'ic') => `<svg class="${classe}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nome] ?? ICONES.brilho}</svg>`;
const CSS_ICONE = `.ic { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }`;

// ── Rodapé reaproveitado (cores da marca) ─────────────────────────────
interface CoresRodape {
  fundo: string;
  texto: string;
  titulo: string;
  realce: string;
  linha: string;
  fonteTitulo?: string;
}
function rodape(marca: string, frase: string, cores: CoresRodape, colunas: { titulo: string; links: [string, string][] }[]) {
  return {
    html: `<footer class="rodape">
  <div class="grade">
    <div class="marca"><strong>${marca}</strong><p>${frase}</p></div>
    ${colunas.map((c) => `<nav aria-label="${c.titulo}"><h3>${c.titulo}</h3>${c.links.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>`).join('\n    ')}
  </div>
  <div class="base"><span>Vitrine de demonstração inspirada em ${marca}</span><span>Aprendizagem · Lector</span></div>
</footer>`,
    css: `.rodape { padding: 64px clamp(24px, 8cqi, 140px) 0; background: ${cores.fundo}; color: ${cores.texto}; }
.grade { display: grid; grid-template-columns: 1.6fr repeat(${colunas.length}, minmax(0, 1fr)); gap: 32px; }
.marca strong { color: ${cores.titulo}; font-size: 28px; font-weight: 800; letter-spacing: -0.02em; ${cores.fonteTitulo ? `font-family: ${cores.fonteTitulo};` : ''} }
.marca p { margin: 12px 0 0; max-width: 34ch; font-size: 15px; line-height: 1.6; }
h3 { margin: 4px 0 14px; color: ${cores.titulo}; font-size: 12.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
nav { display: flex; flex-direction: column; gap: 10px; }
a { color: inherit; font-size: 15px; text-decoration: none; transition: color .2s; }
a:hover { color: ${cores.realce}; }
.base { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px; margin-top: 52px; padding: 22px 0 26px; border-top: 1px solid ${cores.linha}; font-size: 13px; opacity: .8; }
@container (max-width: 820px) { .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); } .marca { grid-column: 1 / -1; } }
@container (max-width: 460px) { .grade { grid-template-columns: 1fr; } }`,
  };
}

const APRENDER: [string, string][] = [
  ['Meus treinamentos', '/minha-area.html#treinamentos'],
  ['Minhas trilhas', '/minha-area.html#trilhas'],
  ['Meus certificados', '/minha-area.html#certificados'],
];
const html = (id: string, largura: 'tela' | 'conteudo', p: { html: string; css: string }): Bloco => ({ id, tipo: 'html', largura, html: p.html, css: p.css });
const carrossel = (itens: Itens, id: string, titulo: string, descricao: string, refs: string[], estilo: 'padrao' | 'completo' | 'avancado' | 'simples-progresso' = 'padrao'): Bloco => ({
  id,
  tipo: 'carrossel',
  titulo,
  mostrarTitulo: true,
  descricao,
  mostrarDescricao: !!descricao,
  estilo,
  itens: itens(`it-${id}`, refs),
});

// ═════════════════════════════════════════════════════════════════════
// Nubank — roxo #8D0DE3, profundo #5D0599, lavanda #ECDFFF, bege #F3EFE6
// ═════════════════════════════════════════════════════════════════════
const NU_HERO = {
  html: `<section class="hero">
  <div class="texto">
    <div class="abas" aria-hidden="true"><span class="on">Para você</span><span>Para líderes</span><span>Para times</span></div>
    <h1>Aprender pode ser simples.</h1>
    <p>Trilhas e treinamentos sem complicação, no seu ritmo — do primeiro dia à liderança.</p>
    <div class="acoes"><a class="btn" href="/minha-area.html#treinamentos">Começar agora</a><a class="btn2" href="/minha-area.html#trilhas">Ver minhas trilhas</a></div>
  </div>
  <div class="arte" aria-hidden="true">
    <span class="bolha b1"></span><span class="bolha b2"></span>
    <div class="cartao">
      <span class="tag">Sua trilha</span>
      <strong>IA no dia a dia</strong>
      <div class="barra"><i></i></div>
      <small>68% concluído · 3 de 5 módulos</small>
      <div class="linha"><span>Próxima aula</span><b>Prompts que funcionam</b></div>
    </div>
    <div class="selo"><b>+12</b> novos conteúdos</div>
  </div>
</section>`,
  css: `.hero { position: relative; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); align-items: center; gap: 40px; min-height: 560px; padding: clamp(56px, 8cqi, 104px) clamp(24px, 8cqi, 140px); overflow: hidden; background: radial-gradient(120% 90% at 85% 10%, #A63BF0 0%, #8D0DE3 38%, #5D0599 100%); color: #fff; }
.abas { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; background: rgba(255, 255, 255, .14); }
.abas span { padding: 9px 18px; border-radius: 999px; font-size: 14px; font-weight: 600; color: rgba(255, 255, 255, .85); white-space: nowrap; }
.abas .on { background: #fff; color: #5D0599; }
h1 { margin: 28px 0 0; font-size: clamp(44px, 6.4cqi, 76px); font-weight: 800; line-height: .98; letter-spacing: -0.04em; }
.texto p { margin: 20px 0 0; max-width: 34ch; font-size: 20px; line-height: 1.5; color: rgba(255, 255, 255, .86); }
.acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
.btn, .btn2 { display: inline-flex; align-items: center; height: 56px; padding: 0 28px; border-radius: 999px; font-size: 17px; font-weight: 700; text-decoration: none; transition: transform .2s; }
.btn { background: #fff; color: #8D0DE3; }
.btn2 { box-shadow: inset 0 0 0 2px rgba(255, 255, 255, .6); color: #fff; }
.btn:hover, .btn2:hover { transform: translateY(-2px); }
.arte { position: relative; height: 420px; }
.bolha { position: absolute; border-radius: 50%; filter: blur(2px); }
.b1 { top: 10px; right: 4%; width: 260px; height: 260px; background: radial-gradient(circle at 30% 30%, #ECDFFF, #CBA5FD 60%, rgba(203,165,253,0) 72%); opacity: .55; }
.b2 { bottom: 0; left: 6%; width: 160px; height: 160px; background: radial-gradient(circle at 30% 30%, #F3EFE6, rgba(243,239,230,0) 70%); opacity: .5; }
.cartao { position: absolute; top: 60px; left: 50%; width: min(380px, 92%); padding: 26px; border-radius: 28px; background: #fff; color: #1E002F; box-shadow: 0 40px 80px -30px rgba(30, 0, 47, .6); transform: translateX(-50%) rotate(-3deg); animation: flutuar 7s ease-in-out infinite; }
.tag { display: inline-block; padding: 6px 12px; border-radius: 999px; background: #ECDFFF; color: #5D0599; font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
.cartao strong { display: block; margin-top: 14px; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; }
.barra { height: 10px; margin-top: 18px; border-radius: 999px; background: #F2EAFB; overflow: hidden; }
.barra i { display: block; width: 68%; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #8D0DE3, #B65CFF); }
.cartao small { display: block; margin-top: 10px; color: #714F8F; font-size: 13px; }
.linha { display: flex; justify-content: space-between; gap: 12px; margin-top: 18px; padding-top: 16px; border-top: 1px solid #F2EAFB; font-size: 14px; }
.linha span { color: #714F8F; }
.selo { position: absolute; right: 6%; bottom: 30px; padding: 16px 20px; border-radius: 20px; background: #F3EFE6; color: #1E002F; font-size: 14px; box-shadow: 0 24px 50px -24px rgba(30, 0, 47, .5); animation: flutuar 7s ease-in-out infinite reverse; }
.selo b { display: block; color: #8D0DE3; font-size: 26px; }
@keyframes flutuar { 50% { translate: 0 -10px; } }
@container (max-width: 820px) { .hero { grid-template-columns: 1fr; } .arte { height: 360px; } }
@container (max-width: 440px) { .abas span { padding: 8px 12px; font-size: 13px; } }
@media (prefers-reduced-motion: reduce) { .cartao, .selo { animation: none; } }`,
};

const NU_MOMENTOS = {
  html: `<section class="momentos">
  <h2>Para cada momento,<br />um jeito de aprender</h2>
  <div class="cards">
    <a class="card c1" href="/minha-area.html#trilhas"><span class="num">01</span><h3>Quando você está chegando</h3><p>Integração, cultura e as ferramentas do dia a dia, em trilhas curtas.</p><span class="mais">Começar a integração →</span></a>
    <a class="card c2" href="/minha-area.html#treinamentos"><span class="num">02</span><h3>Quando quer ir além</h3><p>IA, dados e produtividade para fazer mais com menos esforço.</p><span class="mais">Ver treinamentos →</span></a>
    <a class="card c3" href="/minha-area.html#trilhas"><span class="num">03</span><h3>Quando vai liderar</h3><p>Feedback, conversas difíceis e gestão de times de alta performance.</p><span class="mais">Trilha de liderança →</span></a>
  </div>
</section>`,
  css: `.momentos { padding: 8px 0; }
h2 { margin: 0 0 32px; color: #8D0DE3; font-size: clamp(32px, 4.8cqi, 56px); font-weight: 800; line-height: 1; letter-spacing: -0.035em; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.card { display: flex; flex-direction: column; min-height: 300px; padding: 30px; border-radius: 32px; color: #1E002F; text-decoration: none; transition: transform .25s cubic-bezier(.3,.7,.2,1); }
.card:hover { transform: translateY(-6px); }
.c1 { background: #ECDFFF; }
.c2 { background: #F3EFE6; }
.c3 { background: #8D0DE3; color: #fff; }
.num { font-size: 14px; font-weight: 700; opacity: .6; }
h3 { margin: auto 0 0; font-size: 26px; font-weight: 800; line-height: 1.1; letter-spacing: -0.02em; }
p { margin: 12px 0 0; font-size: 16px; line-height: 1.5; opacity: .85; }
.mais { margin-top: 22px; font-size: 15px; font-weight: 700; }
.c1 .mais, .c2 .mais { color: #8D0DE3; }
@container (max-width: 820px) { .cards { grid-template-columns: 1fr; } .card { min-height: 220px; } }`,
};

export function vitrineNubank(itens: Itens): Vitrine {
  return {
    id: 'vit-inspirada-nubank',
    nome: 'Nubank — vitrine inspirada',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'plus-jakarta-sans',
    cores: { fundo: '#FFFFFF', fundoCartao: '#FFFFFF', bordaCartao: '#ECDFFF', fonte: '#1E002F', fonteSecundaria: '#5B4A6B', fonteTitulos: '#1E002F' },
    destaque: '#8D0DE3',
    estiloPadrao: 'completo',
    permissoes: PUBLICA,
    paiId: 'vit-cat-institucionais',
    atualizadoEm: DATA,
    blocos: [
      html('blk-nu-hero', 'tela', NU_HERO),
      { id: 'blk-nu-num', tipo: 'numeros', estilo: 'linha', itens: [{ id: 'nm-nu-1', valor: '120+', rotulo: 'treinamentos' }, { id: 'nm-nu-2', valor: '48', rotulo: 'trilhas' }, { id: 'nm-nu-3', valor: '4,9', rotulo: 'avaliação média' }, { id: 'nm-nu-4', valor: '24h', rotulo: 'acesso todos os dias' }] },
      carrossel(itens, 'blk-nu-c1', 'Comece por aqui', 'Os conteúdos mais procurados para quem quer evoluir rápido.', ['a1-0', 'a1-1', 'a1-3', 't1-0', 'a1-7']),
      html('blk-nu-momentos', 'conteudo', NU_MOMENTOS),
      carrossel(itens, 'blk-nu-c2', 'Trilhas em destaque', '', ['tr-novos-lideres', 't1-8', 't1-6', 't1-5', 't1-10'], 'avancado'),
      {
        id: 'blk-nu-rec',
        tipo: 'recursos',
        titulo: 'Simples, transparente e seu',
        mostrarTitulo: true,
        descricao: 'Aprender sem burocracia, com clareza sobre o que vem a seguir.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-nu-1', icone: 'zap', titulo: 'Sem burocracia', texto: 'Entre, escolha e comece. Nada de cadastro extra nem passo desnecessário.' },
          { id: 'rc-nu-2', icone: 'target', titulo: 'Feito para você', texto: 'Recomendações a partir do seu momento, do seu time e dos seus objetivos.' },
          { id: 'rc-nu-3', icone: 'clock', titulo: 'No seu ritmo', texto: 'Aulas curtas para encaixar na agenda e retomar de onde parou.' },
        ],
      },
      carrossel(itens, 'blk-nu-c3', 'Dados e produtividade', 'Planilhas, painéis e automações para o dia a dia.', ['tn-excel', 'tn-powerbi', 'a1-5', 'a1-9', 'a1-2']),
      { id: 'blk-nu-cta', tipo: 'chamada', titulo: 'Seu próximo passo começa agora', texto: 'Escolha uma trilha, aprenda no seu ritmo e conquiste o seu certificado.', botao: 'Explorar trilhas', link: '/minha-area.html#trilhas', cor: 'roxo', alinhamento: 'centro' },
      html('blk-nu-rodape', 'tela', rodape('Nubank', 'Aprendizagem simples, no seu ritmo, para cada momento da carreira.', { fundo: '#1E002F', texto: 'rgba(255,255,255,.78)', titulo: '#FFFFFF', realce: '#CBA5FD', linha: 'rgba(255,255,255,.14)' }, [
        { titulo: 'Aprender', links: APRENDER },
        { titulo: 'Trilhas', links: [['Integração', '/minha-area.html#trilhas'], ['Liderança', '/minha-area.html#trilhas'], ['IA e dados', '/minha-area.html#trilhas']] },
        { titulo: 'Ajuda', links: [['Central de ajuda', '/minha-area.html#cadastro'], ['Meu cadastro', '/minha-area.html#cadastro']] },
      ])),
    ],
  };
}

// ═════════════════════════════════════════════════════════════════════
// Inter — laranja #FF7A00 / #EA7100, grafite #161616, cinza #F5F6FA
// ═════════════════════════════════════════════════════════════════════
const INTER_HERO = {
  html: `<section class="hero">
  <span class="vidro v1">${ic('trilha')}</span>
  <span class="vidro v2">${ic('certificado')}</span>
  <span class="vidro v3">${ic('play')}</span>
  <span class="vidro v4">${ic('grafico')}</span>
  <div class="texto">
    <p class="kicker">Tudo num só lugar</p>
    <h1>O super app do seu <strong>desenvolvimento</strong></h1>
    <p class="sub">Trilhas, treinamentos, vídeos, certificados e agenda — fácil, rápido e no seu ritmo.</p>
    <a class="btn" href="/minha-area.html#treinamentos">Começar agora</a>
  </div>
</section>`,
  css: `${CSS_ICONE}
.hero { position: relative; display: grid; place-items: center; min-height: 600px; padding: 96px 24px; overflow: hidden; background: linear-gradient(180deg, #8CCBF1 0%, #CFEAFB 45%, #FFF1E3 100%); text-align: center; }
.texto { position: relative; max-width: 900px; }
.kicker { margin: 0; color: #EA7100; font-size: 15px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 16px 0 0; color: #161616; font-size: clamp(44px, 6.6cqi, 84px); font-weight: 600; line-height: 1; letter-spacing: -0.035em; }
h1 strong { color: #FF7A00; font-weight: 700; }
.sub { margin: 22px auto 0; max-width: 46ch; color: #3C3331; font-size: 20px; line-height: 1.5; }
.btn { display: inline-flex; align-items: center; height: 64px; margin-top: 34px; padding: 0 36px; border-radius: 999px; background: #FF7A00; color: #fff; font-size: 19px; font-weight: 700; text-decoration: none; box-shadow: 0 20px 40px -18px #EA7100; transition: transform .2s, background .2s; }
.btn:hover { background: #EA7100; transform: translateY(-2px); }
.vidro { position: absolute; display: grid; place-items: center; width: 88px; height: 88px; border-radius: 26px; background: rgba(255, 255, 255, .45); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .8), 0 24px 50px -24px rgba(22, 22, 22, .35); color: #FF7A00; backdrop-filter: blur(14px) saturate(1.6); animation: boiar 6s ease-in-out infinite; }
.vidro .ic { width: 38px; height: 38px; }
.v1 { top: 14%; left: 9%; }
.v2 { top: 20%; right: 10%; animation-delay: -1.5s; }
.v3 { bottom: 16%; left: 14%; animation-delay: -3s; }
.v4 { bottom: 12%; right: 15%; animation-delay: -4.5s; }
@keyframes boiar { 50% { transform: translateY(-14px) rotate(-4deg); } }
@container (max-width: 760px) { .vidro { width: 60px; height: 60px; border-radius: 18px; } .vidro .ic { width: 26px; height: 26px; } .v1, .v3 { left: 4%; } .v2, .v4 { right: 4%; } }
@media (prefers-reduced-motion: reduce) { .vidro { animation: none; } }`,
};

const INTER_SUPERAPP = {
  html: `<section class="app">
  <div class="cab"><h2>Fácil, rápido e<br />no seu ritmo</h2><p>Os atalhos que você mais usa, a um toque.</p></div>
  <ul class="grade">
    ${[['trilha', 'Trilhas'], ['livro', 'Treinamentos'], ['play', 'Vídeos'], ['certificado', 'Certificados'], ['agenda', 'Agenda'], ['pessoas', 'Comunidade'], ['chat', 'Tira-dúvidas'], ['globo', 'Idiomas']].map(([i, t]) => `<li><a href="/minha-area.html#treinamentos"><span class="bola">${ic(i)}</span>${t}</a></li>`).join('\n    ')}
  </ul>
</section>`,
  css: `${CSS_ICONE}
.app { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); align-items: center; gap: 48px; padding: clamp(32px, 5cqi, 56px); border-radius: 36px; background: #F5F6FA; }
h2 { margin: 0; color: #161616; font-size: clamp(32px, 4.4cqi, 52px); font-weight: 700; line-height: 1.02; letter-spacing: -0.03em; }
.cab p { margin: 14px 0 0; color: #6A6A6A; font-size: 18px; }
.grade { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin: 0; padding: 0; list-style: none; }
.grade a { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 22px 10px; border-radius: 24px; background: #fff; color: #161616; font-size: 15px; font-weight: 600; text-decoration: none; transition: transform .2s, box-shadow .2s; }
.grade a:hover { transform: translateY(-4px); box-shadow: 0 20px 40px -26px rgba(22,22,22,.4); }
.bola { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 18px; background: #FFF1E3; color: #FF7A00; }
@container (max-width: 860px) { .app { grid-template-columns: 1fr; } }
@container (max-width: 520px) { .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); } }`,
};

export function vitrineInter(itens: Itens): Vitrine {
  return {
    id: 'vit-inspirada-inter',
    nome: 'Inter — vitrine inspirada',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'outfit',
    cores: { fundo: '#FFFFFF', fundoCartao: '#FFFFFF', bordaCartao: '#ECEAE8', fonte: '#161616', fonteSecundaria: '#5F5856', fonteTitulos: '#161616' },
    destaque: '#EA7100',
    estiloPadrao: 'completo',
    permissoes: PUBLICA,
    paiId: 'vit-cat-institucionais',
    atualizadoEm: DATA,
    blocos: [
      html('blk-in-hero', 'tela', INTER_HERO),
      html('blk-in-app', 'conteudo', INTER_SUPERAPP),
      carrossel(itens, 'blk-in-c1', 'Mais acessados da semana', 'O que o seu time está aprendendo agora.', ['a1-1', 'tn-excel', 'a1-0', 'tn-oratoria', 'a1-6']),
      { id: 'blk-in-num', tipo: 'numeros', estilo: 'cartoes', itens: [{ id: 'nm-in-1', valor: '8', rotulo: 'atalhos no app' }, { id: 'nm-in-2', valor: '120+', rotulo: 'treinamentos' }, { id: 'nm-in-3', valor: '2', rotulo: 'idiomas' }, { id: 'nm-in-4', valor: '100%', rotulo: 'online' }] },
      carrossel(itens, 'blk-in-c2', 'Para o seu negócio', 'Vendas, negociação e atendimento que encantam.', ['tr-vendas', 'tn-negociacao', 'tn-oratoria', 't1-9', 'tn-humanizado'], 'avancado'),
      {
        id: 'blk-in-rec',
        tipo: 'recursos',
        titulo: 'Sua vida profissional é global',
        mostrarTitulo: true,
        descricao: 'Idiomas, ferramentas digitais e IA para trabalhar com qualquer pessoa, de qualquer lugar.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-in-1', icone: 'globe', titulo: 'Idiomas', texto: 'Inglês para reuniões e espanhol para atendimento, com prática guiada.' },
          { id: 'rc-in-2', icone: 'sparkles', titulo: 'IA no trabalho', texto: 'Prompts, automações e assistentes para ganhar tempo toda semana.' },
          { id: 'rc-in-3', icone: 'chart', titulo: 'Dados', texto: 'Excel, Power BI e relatórios que ajudam a decidir melhor.' },
        ],
      },
      carrossel(itens, 'blk-in-c3', 'Idiomas', '', ['tn-ingles', 'tn-espanol', 'a1-8']),
      { id: 'blk-in-cta', tipo: 'chamada', titulo: 'Abra o app e comece hoje', texto: 'Tudo o que você precisa para evoluir, num só lugar.', botao: 'Começar agora', link: '/minha-area.html#treinamentos', cor: 'laranja', alinhamento: 'centro' },
      html('blk-in-rodape', 'tela', rodape('Inter', 'O super app do seu desenvolvimento: fácil, rápido e no seu ritmo.', { fundo: '#161616', texto: 'rgba(255,255,255,.74)', titulo: '#FFFFFF', realce: '#FF7A00', linha: 'rgba(255,255,255,.14)' }, [
        { titulo: 'Aprender', links: APRENDER },
        { titulo: 'No app', links: [['Agenda', '/minha-area.html#calendario'], ['Pontuações', '/minha-area.html#pontuacoes'], ['Loja', '/minha-area.html#loja']] },
        { titulo: 'Conta', links: [['Meu cadastro', '/minha-area.html#cadastro'], ['Minhas compras', '/minha-area.html#compras']] },
      ])),
    ],
  };
}

// ═════════════════════════════════════════════════════════════════════
// Bradesco — vermelho #CC092F, magenta #BA1C6A, azul #333B8F
// ═════════════════════════════════════════════════════════════════════
const BRA_HERO = {
  html: `<section class="hero">
  <svg class="curva" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true"><path d="M600 0H330C420 120 440 260 360 380 300 470 180 540 0 600h600z" /></svg>
  <div class="texto">
    <p class="kicker">Aprendizagem corporativa</p>
    <h1>Seu desenvolvimento em primeiro lugar.</h1>
    <p class="sub">Trilhas, certificações e conteúdos para quem cuida de pessoas e de negócios todos os dias.</p>
    <a class="btn" href="/minha-area.html#trilhas">Ver minhas trilhas</a>
  </div>
  <nav class="menu" aria-label="Acesso rápido">
    <p>Acesso rápido</p>
    <a href="/minha-area.html#trilhas">${ic('trilha')}<span>Minhas trilhas</span></a>
    <a href="/minha-area.html#treinamentos">${ic('escudo')}<span>Obrigatórios</span></a>
    <a href="/minha-area.html#certificados">${ic('certificado')}<span>Certificados</span></a>
    <a href="/minha-area.html#calendario">${ic('agenda')}<span>Agenda</span></a>
  </nav>
</section>`,
  css: `${CSS_ICONE}
.hero { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 340px; align-items: center; gap: 48px; min-height: 520px; padding: clamp(56px, 8cqi, 96px) clamp(24px, 8cqi, 140px); overflow: hidden; background: linear-gradient(115deg, #CC092F 0%, #B8124A 55%, #BA1C6A 100%); color: #fff; }
.curva { position: absolute; inset: 0 0 0 auto; width: 46%; height: 100%; fill: rgba(255, 255, 255, .08); }
.texto { position: relative; }
.kicker { margin: 0; font-size: 14px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; opacity: .85; }
h1 { margin: 14px 0 0; max-width: 15ch; font-size: clamp(40px, 5.6cqi, 68px); font-weight: 700; line-height: 1.02; letter-spacing: -0.03em; }
.sub { margin: 20px 0 0; max-width: 46ch; font-size: 19px; line-height: 1.5; opacity: .9; }
.btn { display: inline-flex; align-items: center; height: 54px; margin-top: 30px; padding: 0 28px; border-radius: 999px; background: #fff; color: #CC092F; font-size: 17px; font-weight: 700; text-decoration: none; transition: transform .2s; }
.btn:hover { transform: translateY(-2px); }
.menu { position: relative; display: grid; gap: 4px; padding: 20px; border-radius: 20px; background: #fff; color: #222; box-shadow: 0 40px 80px -30px rgba(80, 0, 20, .6); }
.menu p { margin: 0 0 8px; padding: 0 10px; color: #CC092F; font-size: 13px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.menu a { display: flex; align-items: center; gap: 14px; padding: 12px 10px; border-radius: 12px; color: #3C3C3C; font-size: 16px; font-weight: 600; text-decoration: none; transition: background .15s; }
.menu a:hover { background: #FBEFF2; }
.menu .ic { flex: none; color: #CC092F; }
@container (max-width: 860px) { .hero { grid-template-columns: 1fr; } .menu { max-width: 420px; } }`,
};

const BRA_PRODUTOS = {
  html: `<section class="produtos">
  <h2>Separamos para você</h2>
  <div class="cards">
    <a class="card" href="/minha-area.html#treinamentos"><span class="ico">${ic('escudo')}</span><h3>Segurança e conformidade</h3><p>NR-1, LGPD e prevenção: o essencial para trabalhar com tranquilidade.</p><span class="mais">Conhecer</span></a>
    <a class="card" href="/minha-area.html#treinamentos"><span class="ico">${ic('fone')}</span><h3>Atendimento de excelência</h3><p>Escuta ativa, empatia e resolução no primeiro contato.</p><span class="mais">Conhecer</span></a>
    <a class="card" href="/minha-area.html#trilhas"><span class="ico">${ic('pessoas')}</span><h3>Liderança que inspira</h3><p>Feedback, metas e desenvolvimento do time, com prática.</p><span class="mais">Conhecer</span></a>
  </div>
</section>`,
  css: `${CSS_ICONE}
h2 { margin: 0 0 28px; color: #222; font-size: clamp(28px, 3.8cqi, 40px); font-weight: 700; letter-spacing: -0.02em; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.card { display: flex; flex-direction: column; padding: 28px; border-radius: 12px; background: #fff; color: #3C3C3C; text-decoration: none; box-shadow: 0 1px 2px rgba(0,0,0,.06), 0 0 0 1px #ECECEF; transition: box-shadow .2s, transform .2s; }
.card:hover { transform: translateY(-3px); box-shadow: 0 24px 40px -26px rgba(204, 9, 47, .45), 0 0 0 1px #F3C9D2; }
.ico { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 14px; background: #FBEFF2; color: #CC092F; }
h3 { margin: 20px 0 0; color: #222; font-size: 20px; font-weight: 700; }
p { margin: 10px 0 0; font-size: 15px; line-height: 1.55; }
.mais { margin-top: auto; padding-top: 22px; color: #CC092F; font-size: 15px; font-weight: 700; }
@container (max-width: 820px) { .cards { grid-template-columns: 1fr; } }`,
};

export function vitrineBradesco(itens: Itens): Vitrine {
  return {
    id: 'vit-inspirada-bradesco',
    nome: 'Bradesco — vitrine inspirada',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'montserrat',
    cores: { fundo: '#F4F4F6', fundoCartao: '#FFFFFF', bordaCartao: '#E6E6EA', fonte: '#222222', fonteSecundaria: '#5C5C66', fonteTitulos: '#222222' },
    destaque: '#CC092F',
    estiloPadrao: 'completo',
    permissoes: PUBLICA,
    paiId: 'vit-cat-institucionais',
    atualizadoEm: DATA,
    blocos: [
      html('blk-br-hero', 'tela', BRA_HERO),
      html('blk-br-prod', 'conteudo', BRA_PRODUTOS),
      carrossel(itens, 'blk-br-c1', 'Obrigatórios do ano', 'Conclua até 15/12 para manter a conformidade.', ['tn-nr1', 'tn-lgpd', 'tn-brigada', 'tn-socorros']),
      { id: 'blk-br-num', tipo: 'numeros', estilo: 'cartoes', itens: [{ id: 'nm-br-1', valor: '4', rotulo: 'obrigatórios' }, { id: 'nm-br-2', valor: '15/12', rotulo: 'prazo de conclusão' }, { id: 'nm-br-3', valor: '1 clique', rotulo: 'para o certificado' }] },
      carrossel(itens, 'blk-br-c2', 'Atendimento de excelência', '', ['tn-humanizado', 't1-9', 'a1-8', 'tn-espanol'], 'avancado'),
      {
        id: 'blk-br-rec',
        tipo: 'recursos',
        titulo: 'Segurança em primeiro lugar',
        mostrarTitulo: true,
        descricao: 'Boas práticas que protegem clientes, colegas e a empresa.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-br-1', icone: 'shield', titulo: 'Dados protegidos', texto: 'LGPD aplicada ao dia a dia: o que pode, o que não pode e como agir.' },
          { id: 'rc-br-2', icone: 'heart', titulo: 'Saúde e bem-estar', texto: 'Riscos psicossociais, pausas e apoio para cuidar de quem cuida.' },
          { id: 'rc-br-3', icone: 'award', titulo: 'Conformidade', texto: 'Normas e políticas explicadas de forma prática, com certificado.' },
        ],
      },
      carrossel(itens, 'blk-br-c3', 'Liderança', 'Para quem forma e desenvolve times.', ['tr-novos-lideres', 't1-8', 'tn-feedback', 't1-5'], 'avancado'),
      { id: 'blk-br-cta', tipo: 'chamada', titulo: 'Seu certificado está a uma trilha de distância', texto: 'Complete os obrigatórios do ano e baixe o certificado na sua área.', botao: 'Ir para minhas trilhas', link: '/minha-area.html#trilhas', cor: 'navy', alinhamento: 'centro' },
      html('blk-br-rodape', 'tela', rodape('Bradesco', 'Desenvolvimento em primeiro lugar, para pessoas e negócios.', { fundo: '#2A2A2E', texto: 'rgba(255,255,255,.74)', titulo: '#FFFFFF', realce: '#FF5C7A', linha: 'rgba(255,255,255,.14)' }, [
        { titulo: 'Aprender', links: APRENDER },
        { titulo: 'Conformidade', links: [['Obrigatórios', '/minha-area.html#treinamentos'], ['Prazos', '/minha-area.html#calendario']] },
        { titulo: 'Conta', links: [['Meu cadastro', '/minha-area.html#cadastro'], ['Pontuações', '/minha-area.html#pontuacoes']] },
      ])),
    ],
  };
}

// ═════════════════════════════════════════════════════════════════════
// Unimed — verde #00995D, limão #B1D34B (texto #00401A), petróleo #004E4C
// ═════════════════════════════════════════════════════════════════════
const UNI_HERO = {
  html: `<section class="hero">
  <div class="texto">
    <p class="kicker">Saúde, bem-estar e cuidado</p>
    <h1>Cuidar de quem <em>cuida.</em></h1>
    <p class="sub">Trilhas de bem-estar, atendimento humanizado e segurança para quem está todos os dias ao lado das pessoas.</p>
    <div class="acoes"><a class="btn" href="/minha-area.html#trilhas">Ver trilhas de saúde</a><a class="btn2" href="/minha-area.html#treinamentos">Meus treinamentos</a></div>
  </div>
  <div class="arte" aria-hidden="true">
    <span class="anel a1"></span><span class="anel a2"></span>
    <svg class="coracao" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/></svg>
    <svg class="pulso" viewBox="0 0 300 60" preserveAspectRatio="none"><path d="M0 30h90l14-22 22 44 18-34 12 12h144"/></svg>
  </div>
</section>`,
  css: `.hero { position: relative; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); align-items: center; gap: 40px; min-height: 540px; padding: clamp(56px, 8cqi, 100px) clamp(24px, 8cqi, 140px); overflow: hidden; background: radial-gradient(90% 120% at 100% 0%, #00B36D 0%, #00995D 45%, #004E4C 100%); color: #fff; }
.kicker { margin: 0; color: #B1D34B; font-size: 14px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 16px 0 0; font-family: "Merriweather", Georgia, serif; font-size: clamp(42px, 6cqi, 76px); font-weight: 700; line-height: 1.02; letter-spacing: -0.02em; }
h1 em { color: #B1D34B; font-style: normal; }
.sub { margin: 22px 0 0; max-width: 44ch; font-size: 19px; line-height: 1.55; opacity: .92; }
.acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
.btn, .btn2 { display: inline-flex; align-items: center; height: 52px; padding: 0 26px; border-radius: 6px; font-size: 16px; font-weight: 700; text-decoration: none; }
.btn { background: #B1D34B; color: #00401A; }
.btn2 { box-shadow: inset 0 0 0 2px rgba(255,255,255,.7); color: #fff; }
.arte { position: relative; height: 380px; }
.anel { position: absolute; top: 50%; left: 50%; border-radius: 50%; transform: translate(-50%, -50%); }
.a1 { width: 330px; height: 330px; box-shadow: inset 0 0 0 2px rgba(177, 211, 75, .5); animation: pulsar 3.2s ease-out infinite; }
.a2 { width: 230px; height: 230px; background: rgba(255,255,255,.08); }
.coracao { position: absolute; top: 50%; left: 50%; width: 150px; height: 150px; margin: -75px 0 0 -75px; fill: #fff; filter: drop-shadow(0 20px 30px rgba(0, 64, 26, .4)); animation: bater 1.6s ease-in-out infinite; }
.pulso { position: absolute; left: 0; right: 0; top: 50%; width: 100%; height: 60px; margin-top: -30px; fill: none; stroke: #B1D34B; stroke-width: 3; stroke-linejoin: round; opacity: .9; }
@keyframes bater { 15%, 45% { transform: scale(1.08); } 30% { transform: scale(.98); } }
@keyframes pulsar { from { opacity: 1; transform: translate(-50%, -50%) scale(.85); } to { opacity: 0; transform: translate(-50%, -50%) scale(1.15); } }
@container (max-width: 820px) { .hero { grid-template-columns: 1fr; } .arte { height: 300px; } }
@media (prefers-reduced-motion: reduce) { .coracao, .a1 { animation: none; } }`,
};

const UNI_CAMPANHA = {
  html: `<section class="campanha">
  <div class="fita" aria-hidden="true"><svg viewBox="0 0 64 96"><path d="M32 4c11 0 16 9 16 19 0 14-12 28-16 34-4-6-16-20-16-34C16 13 21 4 32 4z"/><path d="M22 52 8 92h14l10-22M42 52l14 40H42L32 70"/></svg></div>
  <div class="texto">
    <p class="kicker">Campanha do mês · Novembro Azul</p>
    <h2>Cuidar de si também é cuidar de quem você ama.</h2>
    <p>Prevenção, check-up e conversa aberta sobre saúde do homem. Uma trilha curta para você e para multiplicar no time.</p>
  </div>
  <a class="btn" href="/minha-area.html#trilhas">Fazer a trilha</a>
</section>`,
  css: `.campanha { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 32px; padding: 36px 44px; border-radius: 24px; background: linear-gradient(110deg, #0B3D91, #1E6FD9); color: #fff; }
.fita svg { width: 64px; height: 96px; fill: none; stroke: #9CC8FF; stroke-width: 5; stroke-linejoin: round; }
.kicker { margin: 0; color: #9CC8FF; font-size: 13px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
h2 { margin: 10px 0 0; font-family: "Merriweather", Georgia, serif; font-size: clamp(24px, 3.2cqi, 34px); font-weight: 700; line-height: 1.2; }
.texto p:not(.kicker) { margin: 10px 0 0; max-width: 62ch; font-size: 16px; line-height: 1.55; opacity: .9; }
.btn { display: inline-flex; align-items: center; height: 50px; padding: 0 24px; border-radius: 6px; background: #fff; color: #0B3D91; font-size: 16px; font-weight: 700; text-decoration: none; white-space: nowrap; }
@container (max-width: 820px) { .campanha { grid-template-columns: 1fr; text-align: left; } }`,
};

const UNI_GUIA = {
  html: `<section class="guia">
  <h2>Guia de trilhas</h2>
  <p class="sub">Encontre a trilha certa para o seu dia a dia.</p>
  <div class="cats">
    <a href="/minha-area.html#trilhas"><span class="ico">${ic('coracao')}</span><b>Bem-estar</b><small>Saúde mental e pausas</small></a>
    <a href="/minha-area.html#trilhas"><span class="ico">${ic('estetoscopio')}</span><b>Atendimento</b><small>Acolhimento e escuta</small></a>
    <a href="/minha-area.html#trilhas"><span class="ico">${ic('escudo')}</span><b>Segurança</b><small>Prevenção e protocolos</small></a>
    <a href="/minha-area.html#trilhas"><span class="ico">${ic('pessoas')}</span><b>Liderança</b><small>Times que cuidam bem</small></a>
  </div>
</section>`,
  css: `${CSS_ICONE}
h2 { margin: 0; color: #00995D; font-family: "Merriweather", Georgia, serif; font-size: clamp(28px, 3.8cqi, 40px); font-weight: 700; }
.sub { margin: 8px 0 26px; color: #5B5C65; font-size: 17px; }
.cats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.cats a { display: flex; flex-direction: column; gap: 6px; padding: 24px; border-radius: 16px; background: #fff; color: #5B5C65; text-decoration: none; box-shadow: 0 0 0 1px #DCEBE3; transition: transform .2s, box-shadow .2s; }
.cats a:hover { transform: translateY(-3px); box-shadow: 0 0 0 2px #00995D; }
.ico { display: grid; place-items: center; width: 52px; height: 52px; margin-bottom: 8px; border-radius: 50%; background: #E6F5EE; color: #00995D; }
b { color: #004E4C; font-size: 18px; }
small { font-size: 14px; }
@container (max-width: 860px) { .cats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 480px) { .cats { grid-template-columns: 1fr; } }`,
};

export function vitrineUnimed(itens: Itens): Vitrine {
  return {
    id: 'vit-inspirada-unimed',
    nome: 'Unimed — vitrine inspirada',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'lato',
    cores: { fundo: '#F7FAF8', fundoCartao: '#FFFFFF', bordaCartao: '#DCEBE3', fonte: '#272833', fonteSecundaria: '#5B5C65', fonteTitulos: '#004E4C' },
    destaque: '#00995D',
    estiloPadrao: 'completo',
    permissoes: PUBLICA,
    paiId: 'vit-cat-institucionais',
    atualizadoEm: DATA,
    blocos: [
      html('blk-un-hero', 'tela', UNI_HERO),
      html('blk-un-guia', 'conteudo', UNI_GUIA),
      carrossel(itens, 'blk-un-c1', 'Bem-estar e saúde mental', 'Cuidar de si para cuidar melhor dos outros.', ['tr-nr1', 'tn-nr1', 'tn-feedback', 'a1-10']),
      html('blk-un-campanha', 'conteudo', UNI_CAMPANHA),
      { id: 'blk-un-num', tipo: 'numeros', estilo: 'linha', itens: [{ id: 'nm-un-1', valor: '4', rotulo: 'trilhas de cuidado' }, { id: 'nm-un-2', valor: '12', rotulo: 'treinamentos' }, { id: 'nm-un-3', valor: '24h', rotulo: 'acesso todos os dias' }] },
      carrossel(itens, 'blk-un-c2', 'Atendimento humanizado', '', ['tn-humanizado', 't1-9', 't1-1', 'tn-espanol'], 'avancado'),
      {
        id: 'blk-un-rec',
        tipo: 'recursos',
        titulo: 'Viver bem',
        mostrarTitulo: true,
        descricao: 'Pequenos hábitos que fazem diferença na saúde e no trabalho.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-un-1', icone: 'heart', titulo: 'Saúde emocional', texto: 'Reconheça sinais de estresse e saiba onde buscar apoio.' },
          { id: 'rc-un-2', icone: 'clock', titulo: 'Pausas e rotina', texto: 'Organize a agenda para trabalhar bem sem se esgotar.' },
          { id: 'rc-un-3', icone: 'users', titulo: 'Rede de apoio', texto: 'Conversas abertas no time fortalecem o cuidado de todos.' },
        ],
      },
      carrossel(itens, 'blk-un-c3', 'Segurança no trabalho', 'Prevenção e primeiros socorros para agir na hora certa.', ['tn-socorros', 'tn-brigada', 'tn-lgpd']),
      { id: 'blk-un-cta', tipo: 'chamada', titulo: 'Seu cuidado começa por uma trilha', texto: 'Escolha um tema e aprenda no seu tempo, com certificado.', botao: 'Ver trilhas de saúde', link: '/minha-area.html#trilhas', cor: 'verde', alinhamento: 'centro' },
      html('blk-un-rodape', 'tela', rodape('Unimed', 'Aprendizagem para quem cuida de pessoas todos os dias.', { fundo: '#004E4C', texto: 'rgba(255,255,255,.8)', titulo: '#FFFFFF', realce: '#B1D34B', linha: 'rgba(255,255,255,.16)', fonteTitulo: '"Merriweather", Georgia, serif' }, [
        { titulo: 'Aprender', links: APRENDER },
        { titulo: 'Cuidado', links: [['Bem-estar', '/minha-area.html#trilhas'], ['Atendimento', '/minha-area.html#trilhas'], ['Segurança', '/minha-area.html#trilhas']] },
        { titulo: 'Conta', links: [['Meu cadastro', '/minha-area.html#cadastro'], ['Agenda', '/minha-area.html#calendario']] },
      ])),
    ],
  };
}

// ═════════════════════════════════════════════════════════════════════
// Benner — azul #2538FF, vermelho #E51E47, grafite #232E2F, off-white #F8F5F1
// ═════════════════════════════════════════════════════════════════════
const BEN_HERO = {
  html: `<section class="hero">
  <span class="mancha m1"></span><span class="mancha m2"></span><span class="mancha m3"></span>
  <div class="texto">
    <p class="kicker">Aprendizagem para quem lidera</p>
    <h1>A gestão que move grandes empresas começa pelas pessoas.</h1>
    <p class="sub">Trilhas de liderança, dados e inteligência artificial para transformar a forma de gerir.</p>
    <div class="acoes"><a class="btn" href="/minha-area.html#trilhas">Começar uma trilha</a><a class="btn2" href="/minha-area.html#treinamentos">Ver treinamentos</a></div>
  </div>
</section>`,
  css: `.hero { position: relative; display: flex; align-items: center; min-height: 560px; padding: clamp(56px, 8cqi, 104px) clamp(24px, 8cqi, 140px); overflow: hidden; background: #0E1240; color: #fff; isolation: isolate; }
.mancha { position: absolute; z-index: -1; border-radius: 50%; filter: blur(70px); opacity: .9; animation: mover 14s ease-in-out infinite alternate; }
.m1 { top: -20%; right: -5%; width: 60%; height: 120%; background: radial-gradient(circle, #2538FF, rgba(37,56,255,0) 65%); }
.m2 { bottom: -30%; right: 20%; width: 50%; height: 90%; background: radial-gradient(circle, #E51E47, rgba(229,30,71,0) 65%); animation-delay: -5s; }
.m3 { top: 10%; right: 30%; width: 26%; height: 50%; background: radial-gradient(circle, #FBA747, rgba(251,167,71,0) 65%); opacity: .6; animation-delay: -9s; }
.texto { max-width: 760px; }
.kicker { display: inline-block; margin: 0; padding: 8px 14px; border-radius: 999px; background: rgba(255,255,255,.1); font-size: 13px; font-weight: 600; letter-spacing: .04em; }
h1 { margin: 22px 0 0; font-size: clamp(38px, 5.4cqi, 66px); font-weight: 500; line-height: 1.05; letter-spacing: -0.03em; }
.sub { margin: 20px 0 0; max-width: 50ch; font-size: 19px; line-height: 1.55; color: rgba(255,255,255,.82); }
.acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
.btn, .btn2 { display: inline-flex; align-items: center; height: 50px; padding: 0 24px; border-radius: 4px; font-size: 14px; font-weight: 600; letter-spacing: .06em; text-decoration: none; text-transform: uppercase; }
.btn { background: #E51E47; color: #fff; }
.btn2 { background: #2538FF; color: #fff; }
@keyframes mover { to { transform: translate(-6%, 6%) scale(1.08); } }
@media (prefers-reduced-motion: reduce) { .mancha { animation: none; } }`,
};

const BEN_SOLUCOES = {
  html: `<section class="solucoes">
  <div class="cab"><p class="kicker">Há 30 anos transformando a gestão no Brasil</p><h2>Uma trilha para cada desafio de gestão.</h2></div>
  <div class="cards">
    ${[
      ['cerebro', 'Gestão Cognitiva', 'IA aplicada a decisões, processos e atendimento.'],
      ['balanca', 'Gestão Jurídica', 'Contratos, prazos e conformidade com previsibilidade.'],
      ['pessoas', 'Gestão de RH', 'Do recrutamento ao desenvolvimento de pessoas.'],
      ['estetoscopio', 'Gestão da Saúde', 'Operação, qualidade e cuidado com o paciente.'],
      ['aviao', 'Gestão de Turismo', 'Viagens corporativas com controle de ponta a ponta.'],
      ['caminhao', 'Gestão Logística', 'Fluxos, estoques e entregas com indicadores.'],
    ]
      .map(([i, t, d], k) => `<a class="card${k === 0 ? ' destaque' : ''}" href="/minha-area.html#trilhas"><span class="ico">${ic(i)}</span><h3>${t}</h3><p>${d}</p><span class="mais">Ver trilha →</span></a>`)
      .join('\n    ')}
  </div>
</section>`,
  css: `${CSS_ICONE}
.cab { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
.kicker { margin: 0; color: #E51E47; font-size: 13px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
h2 { margin: 8px 0 0; max-width: 20ch; color: #232E2F; font-size: clamp(30px, 4cqi, 46px); font-weight: 500; line-height: 1.08; letter-spacing: -0.025em; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.card { display: flex; flex-direction: column; padding: 28px; border-radius: 8px; background: #fff; color: #333; text-decoration: none; box-shadow: 0 0 0 1px #E7E2DA; transition: transform .2s, box-shadow .2s; }
.card:hover { transform: translateY(-3px); box-shadow: 0 0 0 1px #2538FF, 0 20px 40px -26px rgba(37,56,255,.5); }
.destaque { background: #2538FF; color: #fff; box-shadow: none; }
.ico { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 10px; background: #EEF0FF; color: #2538FF; }
.destaque .ico { background: rgba(255,255,255,.16); color: #fff; }
h3 { margin: 18px 0 0; font-size: 20px; font-weight: 600; color: inherit; }
p { margin: 8px 0 0; font-size: 15px; line-height: 1.55; opacity: .85; }
.mais { margin-top: auto; padding-top: 20px; color: #2538FF; font-size: 14px; font-weight: 700; }
.destaque .mais { color: #fff; }
@container (max-width: 860px) { .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 520px) { .cards { grid-template-columns: 1fr; } }`,
};

const BEN_CONTEUDO = {
  html: `<section class="conteudo">
  <h2>Conteúdo para quem lidera com inteligência</h2>
  <div class="posts">
    <a href="/minha-area.html#treinamentos"><span class="tag t1">Liderança</span><h3>Feedback que desenvolve: um roteiro para conversas difíceis</h3><span class="meta">Leitura de 6 min</span></a>
    <a href="/minha-area.html#treinamentos"><span class="tag t2">Dados</span><h3>Indicadores que importam: do painel à decisão</h3><span class="meta">Leitura de 8 min</span></a>
    <a href="/minha-area.html#treinamentos"><span class="tag t3">IA</span><h3>IA na gestão: por onde começar com segurança</h3><span class="meta">Leitura de 5 min</span></a>
  </div>
</section>`,
  css: `h2 { margin: 0 0 24px; color: #232E2F; font-size: clamp(26px, 3.4cqi, 36px); font-weight: 500; letter-spacing: -0.02em; }
.posts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.posts a { display: flex; flex-direction: column; gap: 14px; min-height: 220px; padding: 26px; border-radius: 8px; background: #F8F5F1; color: #232E2F; text-decoration: none; transition: background .2s; }
.posts a:hover { background: #F1ECE4; }
.tag { align-self: flex-start; padding: 5px 10px; border-radius: 4px; color: #fff; font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.t1 { background: #E51E47; } .t2 { background: #2538FF; } .t3 { background: #15BE7B; }
h3 { margin: 0; font-size: 20px; font-weight: 600; line-height: 1.3; }
.meta { margin-top: auto; color: #5E6566; font-size: 14px; }
@container (max-width: 820px) { .posts { grid-template-columns: 1fr; } .posts a { min-height: 0; } }`,
};

export function vitrineBenner(itens: Itens): Vitrine {
  return {
    id: 'vit-inspirada-benner',
    nome: 'Benner — vitrine inspirada',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'dm-sans',
    cores: { fundo: '#F8F5F1', fundoCartao: '#FFFFFF', bordaCartao: '#E7E2DA', fonte: '#232E2F', fonteSecundaria: '#5E6566', fonteTitulos: '#232E2F' },
    destaque: '#2538FF',
    estiloPadrao: 'completo',
    permissoes: PUBLICA,
    paiId: 'vit-cat-institucionais',
    atualizadoEm: DATA,
    blocos: [
      html('blk-be-hero', 'tela', BEN_HERO),
      { id: 'blk-be-num', tipo: 'numeros', estilo: 'linha', itens: [{ id: 'nm-be-1', valor: '30 anos', rotulo: 'de gestão no Brasil' }, { id: 'nm-be-2', valor: '6', rotulo: 'linhas de gestão' }, { id: 'nm-be-3', valor: '120+', rotulo: 'treinamentos' }] },
      html('blk-be-sol', 'conteudo', BEN_SOLUCOES),
      carrossel(itens, 'blk-be-c1', 'Gestão e liderança', 'Para quem planeja, executa e desenvolve times.', ['tr-novos-lideres', 't1-6', 't1-8', 't1-3', 't1-7'], 'avancado'),
      carrossel(itens, 'blk-be-c2', 'Dados e inteligência artificial', '', ['a1-0', 'a1-2', 'a1-9', 'tn-powerbi', 'a1-7']),
      {
        id: 'blk-be-rec',
        tipo: 'recursos',
        titulo: 'Resultados que geram confiança',
        mostrarTitulo: true,
        descricao: 'Aprendizagem conectada à estratégia: menos retrabalho, decisões mais rápidas.',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-be-1', icone: 'chart', titulo: 'Indicadores claros', texto: 'Painéis e métricas para acompanhar o que importa.' },
          { id: 'rc-be-2', icone: 'trophy', titulo: 'Times de alta performance', texto: 'Metas, feedback e reconhecimento na rotina.' },
          { id: 'rc-be-3', icone: 'shield', titulo: 'Conformidade', texto: 'Processos seguros, auditáveis e bem documentados.' },
        ],
      },
      html('blk-be-conteudo', 'conteudo', BEN_CONTEUDO),
      { id: 'blk-be-cta', tipo: 'chamada', titulo: 'Transforme a forma de gerir', texto: 'Comece hoje uma trilha de liderança, dados ou IA.', botao: 'Começar uma trilha', link: '/minha-area.html#trilhas', cor: 'azul', alinhamento: 'centro' },
      html('blk-be-rodape', 'tela', rodape('Benner', 'Aprendizagem para quem lidera a gestão de grandes empresas.', { fundo: '#232E2F', texto: 'rgba(255,255,255,.74)', titulo: '#FFFFFF', realce: '#FBA747', linha: 'rgba(255,255,255,.14)' }, [
        { titulo: 'Aprender', links: APRENDER },
        { titulo: 'Trilhas', links: [['Liderança', '/minha-area.html#trilhas'], ['Dados e IA', '/minha-area.html#trilhas'], ['Processos', '/minha-area.html#trilhas']] },
        { titulo: 'Conta', links: [['Meu cadastro', '/minha-area.html#cadastro'], ['Agenda', '/minha-area.html#calendario']] },
      ])),
    ],
  };
}

/** Categoria do Explorar que reúne as vitrines institucionais (vitrine vazia = categoria). */
export function categoriaInstitucionais(): Vitrine {
  return {
    id: 'vit-cat-institucionais',
    nome: 'Vitrines institucionais',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'inter',
    cores: { fundo: '#F5F7FB', fundoCartao: '#FFFFFF', bordaCartao: '#E4E7EC', fonte: '#101828', fonteSecundaria: '#5B6474', fonteTitulos: '#0F294E' },
    estiloPadrao: 'completo',
    permissoes: PUBLICA,
    paiId: 'explorar-raiz',
    atualizadoEm: DATA,
    blocos: [],
  };
}
