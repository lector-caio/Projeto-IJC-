import type { ItemCarrossel } from '../contrato';
import { novoId } from '../contrato';
import type { Bloco, CorChamada, Tema } from '../vitrineStore';

/**
 * Vitrines prontas dos temas (Editar vitrine › Aparência › Tema). Ao escolher um tema, a vitrine ganha uma
 * página completa de alto impacto, voltada ao corporativo: capa com imagem, números, carrosséis, recursos,
 * banner, chamada e rodapé. Tudo é editável como qualquer outra seção. As imagens das capas ficam em
 * /public/images/temas/<id>.jpg (geradas para este projeto, sem texto nem logotipos).
 */

type Itens = (prefixo: string, refs: string[]) => ItemCarrossel[];

interface Modelo {
  selo: string;
  titulo: string;
  destaque: string;
  texto: string;
  botao: string;
  botao2: string;
  escurecer: number;
  numeros: [string, string][];
  carrossel1: { titulo: string; descricao: string; refs: string[] };
  recursos: { titulo: string; descricao: string; itens: [string, string, string][] };
  banner: { titulo: string; texto: string; ajuste: { x: number; y: number; zoom: number } };
  carrossel2: { titulo: string; descricao: string; refs: string[] };
  chamada: { titulo: string; texto: string; botao: string; cor: CorChamada };
  rodape: string;
}

const MODELOS: Record<string, Modelo> = {
  'lector-claro': {
    selo: 'Universidade corporativa',
    titulo: 'Pessoas que aprendem mais entregam mais.',
    destaque: 'entregam mais',
    texto: 'Trilhas, treinamentos e certificações desenhados para o seu negócio — com acompanhamento real de progresso em toda a empresa.',
    botao: 'Começar agora',
    botao2: 'Ver trilhas',
    escurecer: 52,
    numeros: [['+120', 'treinamentos ativos'], ['48', 'trilhas completas'], ['92%', 'taxa de conclusão'], ['4,9', 'avaliação média']],
    carrossel1: { titulo: 'Treinamentos em destaque', descricao: 'Os mais acessados pelos times neste mês.', refs: ['a1-0', 'a1-1', 'a1-3', 'a1-5', 'a1-9'] },
    recursos: {
      titulo: 'Por que aprender com a gente',
      descricao: 'Uma plataforma pensada para o dia a dia de quem trabalha.',
      itens: [['target', 'Trilhas sob medida', 'Jornadas com começo, meio e fim, alinhadas às metas de cada área.'], ['chart', 'Resultados mensuráveis', 'Progresso, aproveitamento e conclusão acompanhados em tempo real.'], ['award', 'Certificação reconhecida', 'Comprove o que aprendeu e leve a evolução para a carreira.']],
    },
    banner: { titulo: 'Desenvolvimento contínuo para todos os níveis', texto: 'Da integração à liderança: um caminho para cada fase da carreira.', ajuste: { x: 50, y: 40, zoom: 1.3 } },
    carrossel2: { titulo: 'Trilhas para a sua jornada', descricao: '', refs: ['t1-0', 't1-1', 't1-5', 't1-8'] },
    chamada: { titulo: 'Pronto para o próximo nível?', texto: 'Escolha uma trilha e comece hoje mesmo.', botao: 'Explorar trilhas', cor: 'navy' },
    rodape: 'Universidade corporativa',
  },
  'lector-noite': {
    selo: 'Liderança & gestão',
    titulo: 'Liderança que se constrói todos os dias.',
    destaque: 'se constrói',
    texto: 'Programas para formar gestores que decidem melhor, comunicam com clareza e desenvolvem times de alta performance.',
    botao: 'Conhecer os programas',
    botao2: 'Ver diagnósticos',
    escurecer: 40,
    numeros: [['+3 mil', 'líderes formados'], ['36', 'programas de gestão'], ['87%', 'recomendariam'], ['+22%', 'engajamento dos times']],
    carrossel1: { titulo: 'Programas de liderança', descricao: 'Do primeiro cargo de gestão à alta liderança.', refs: ['a1-0', 'a1-3', 'a1-1', 'a1-5', 'a1-9'] },
    recursos: {
      titulo: 'Como formamos líderes',
      descricao: '',
      itens: [['users', 'Gestão de pessoas', 'Feedback, delegação e conversas difíceis na prática.'], ['lightbulb', 'Decisão estratégica', 'Visão de negócio para decidir com dados e com clareza.'], ['trophy', 'Alta performance', 'Metas, cultura e acompanhamento que movem resultados.']],
    },
    banner: { titulo: 'Seu time performa o quanto o seu líder evolui', texto: 'Mapeie competências e monte um plano de desenvolvimento em minutos.', ajuste: { x: 50, y: 55, zoom: 1.35 } },
    carrossel2: { titulo: 'Trilhas para líderes', descricao: 'Jornadas completas com certificado.', refs: ['t1-0', 't1-1', 't1-5', 't1-8'] },
    chamada: { titulo: 'Quem lidera, aprende primeiro.', texto: 'Comece hoje o programa de liderança da sua empresa.', botao: 'Começar agora', cor: 'laranja' },
    rodape: 'Liderança & gestão',
  },
  'laranja-energia': {
    selo: 'Vendas & performance',
    titulo: 'Performance comercial em alta velocidade.',
    destaque: 'alta velocidade',
    texto: 'Técnicas de venda consultiva, negociação e atendimento que transformam conversas em contratos fechados.',
    botao: 'Acelerar meu time',
    botao2: 'Ver treinamentos',
    escurecer: 38,
    numeros: [['+35%', 'em conversão média'], ['18', 'playbooks de venda'], ['2,4x', 'ciclo mais curto'], ['500+', 'times treinados']],
    carrossel1: { titulo: 'Treinamentos de vendas', descricao: 'Prospecção, negociação e fechamento.', refs: ['a1-3', 'a1-1', 'a1-0', 'a1-5', 'a1-9'] },
    recursos: {
      titulo: 'O que o seu time vai dominar',
      descricao: '',
      itens: [['target', 'Venda consultiva', 'Entenda a dor do cliente e conduza a decisão de compra.'], ['message', 'Negociação', 'Argumentos, objeções e concessões sem perder margem.'], ['zap', 'Rotina de alta cadência', 'Funil, agenda e follow-up que não deixam oportunidade esfriar.']],
    },
    banner: { titulo: 'Meta batida é hábito, não sorte', texto: 'Simulações, cases reais e desafios semanais para o time comercial.', ajuste: { x: 55, y: 50, zoom: 1.3 } },
    carrossel2: { titulo: 'Trilhas comerciais', descricao: 'Do SDR ao gerente de contas.', refs: ['t1-0', 't1-1', 't1-5', 't1-8'] },
    chamada: { titulo: 'Seu próximo recorde começa aqui.', texto: 'Monte a trilha comercial do seu time em poucos cliques.', botao: 'Criar trilha', cor: 'laranja' },
    rodape: 'Vendas & performance',
  },
  grafite: {
    selo: 'Compliance & segurança',
    titulo: 'Segurança é uma decisão de todos.',
    destaque: 'decisão de todos',
    texto: 'LGPD, segurança da informação e conformidade em treinamentos objetivos, com registro e certificação para auditoria.',
    botao: 'Iniciar capacitação',
    botao2: 'Ver obrigatórios',
    escurecer: 50,
    numeros: [['100%', 'trilhas auditáveis'], ['24', 'normas cobertas'], ['98%', 'adesão aos obrigatórios'], ['-64%', 'incidentes por falha humana']],
    carrossel1: { titulo: 'Treinamentos obrigatórios', descricao: 'Conteúdos essenciais para segurança e conformidade.', refs: ['a1-0', 'a1-3', 'a1-1', 'a1-5', 'a1-9'] },
    recursos: {
      titulo: 'Conformidade sem complicação',
      descricao: '',
      itens: [['shield', 'Proteção de dados', 'LGPD na prática, do tratamento ao direito do titular.'], ['book', 'Políticas e normas', 'Códigos de conduta e procedimentos sempre atualizados.'], ['chart', 'Evidência para auditoria', 'Relatórios e certificados prontos para qualquer fiscalização.']],
    },
    banner: { titulo: 'Reduza riscos com conhecimento', texto: 'Campanhas de phishing, senhas e boas práticas para toda a organização.', ajuste: { x: 50, y: 45, zoom: 1.3 } },
    carrossel2: { titulo: 'Trilhas de compliance', descricao: '', refs: ['t1-0', 't1-1', 't1-5', 't1-8'] },
    chamada: { titulo: 'Conformidade começa pelo treinamento.', texto: 'Atribua as trilhas obrigatórias e acompanhe a adesão.', botao: 'Atribuir trilhas', cor: 'navy' },
    rodape: 'Compliance & segurança',
  },
  oceano: {
    selo: 'Inovação & tecnologia',
    titulo: 'Transformação digital começa nas pessoas.',
    destaque: 'nas pessoas',
    texto: 'IA, dados e novas formas de trabalhar: capacite sua empresa para liderar a próxima onda de inovação.',
    botao: 'Explorar o futuro',
    botao2: 'Ver trilhas de IA',
    escurecer: 42,
    numeros: [['+40', 'cursos de IA e dados'], ['12', 'trilhas de inovação'], ['3x', 'mais rápido para aplicar'], ['95%', 'aplicam no trabalho']],
    carrossel1: { titulo: 'Inteligência artificial no trabalho', descricao: 'Aplicações reais para ganhar tempo e qualidade.', refs: ['a1-0', 'a1-1', 'a1-2', 'a1-3', 'a1-5'] },
    recursos: {
      titulo: 'Preparado para o que vem',
      descricao: '',
      itens: [['sparkles', 'IA aplicada', 'Prompts, automações e agentes no dia a dia de cada área.'], ['chart', 'Cultura de dados', 'Leitura de indicadores e decisões baseadas em evidência.'], ['rocket', 'Novos modelos de trabalho', 'Agilidade, produto e colaboração em escala.']],
    },
    banner: { titulo: 'Inovar é aprender mais rápido que o mercado', texto: 'Trilhas curtas, atualizadas a cada trimestre com o que há de mais novo.', ajuste: { x: 50, y: 50, zoom: 1.3 } },
    carrossel2: { titulo: 'Trilhas de inovação', descricao: '', refs: ['t1-0', 't1-1', 't1-5', 't1-8'] },
    chamada: { titulo: 'O futuro do trabalho é agora.', texto: 'Comece pela trilha de IA e leve a inovação para o seu time.', botao: 'Começar trilha', cor: 'azul' },
    rodape: 'Inovação & tecnologia',
  },
  areia: {
    selo: 'Pessoas & cultura',
    titulo: 'Cultura forte nasce de pessoas bem cuidadas.',
    destaque: 'bem cuidadas',
    texto: 'Bem-estar, diversidade, comunicação e saúde mental: desenvolva o lado humano da sua empresa.',
    botao: 'Conhecer a jornada',
    botao2: 'Ver diagnósticos',
    escurecer: 44,
    numeros: [['+8 mil', 'colaboradores engajados'], ['20', 'programas de cultura'], ['4,8', 'clima organizacional'], ['-31%', 'turnover']],
    carrossel1: { titulo: 'Bem-estar e saúde mental', descricao: 'Conteúdos que cuidam de quem faz a empresa acontecer.', refs: ['a1-3', 'a1-0', 'a1-1', 'a1-5', 'a1-9'] },
    recursos: {
      titulo: 'O que sustenta uma boa cultura',
      descricao: '',
      itens: [['heart', 'Bem-estar', 'Equilíbrio, pausas e prevenção ao esgotamento.'], ['users', 'Diversidade e inclusão', 'Ambientes onde todas as pessoas podem contribuir.'], ['message', 'Comunicação', 'Escuta ativa e conversas que fortalecem relações.']],
    },
    banner: { titulo: 'Gente em primeiro lugar', texto: 'Programas de cultura que viram prática no dia a dia dos times.', ajuste: { x: 50, y: 50, zoom: 1.3 } },
    carrossel2: { titulo: 'Trilhas de cultura', descricao: '', refs: ['t1-0', 't1-1', 't1-5', 't1-8'] },
    chamada: { titulo: 'Comece por quem faz acontecer.', texto: 'Monte a jornada de cultura da sua empresa.', botao: 'Criar jornada', cor: 'verde' },
    rodape: 'Pessoas & cultura',
  },
};

/** Cada tema tem um modelo pronto. */
export const temModeloPronto = (temaId: string) => temaId in MODELOS;

/** Caminho da imagem de capa do tema (public/images/temas). */
export const imagemDoTema = (temaId: string) => `/images/temas/${temaId}.jpg`;

function rodape(tema: Tema, nome: string): Bloco {
  const c = tema.cores;
  return {
    id: novoId('blk'),
    tipo: 'html',
    largura: 'tela',
    html: `<footer class="rodape">
  <div class="grade">
    <div class="marca"><strong>${nome}</strong><p>Aprendizagem corporativa para pessoas e empresas que não param de evoluir.</p></div>
    <nav aria-label="Aprender"><h3>Aprender</h3><a href="/minha-area.html#treinamentos">Meus treinamentos</a><a href="/minha-area.html#trilhas">Minhas trilhas</a><a href="/minha-area.html#certificados">Certificados</a></nav>
    <nav aria-label="Empresa"><h3>Empresa</h3><a href="#">Sobre nós</a><a href="#">Políticas</a><a href="#">Fale conosco</a></nav>
    <nav aria-label="Ajuda"><h3>Ajuda</h3><a href="#">Central de ajuda</a><a href="#">Privacidade</a><a href="#">Termos de uso</a></nav>
  </div>
  <div class="base"><span>© ${nome}</span><span>Aprendizagem · Lector</span></div>
</footer>`,
    css: `.rodape { padding: 56px clamp(24px, 8cqi, 140px) 0; background: ${c.fundoCartao}; color: ${c.fonteSecundaria}; border-top: 1px solid ${c.bordaCartao}; }
.grade { display: grid; grid-template-columns: 1.6fr repeat(3, minmax(0, 1fr)); gap: 32px; }
.marca strong { color: ${c.fonteTitulos}; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
.marca p { margin: 12px 0 0; max-width: 34ch; font-size: 14.5px; line-height: 1.6; }
h3 { margin: 4px 0 14px; color: ${c.fonteTitulos}; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
nav { display: flex; flex-direction: column; gap: 10px; }
a { color: inherit; font-size: 14.5px; text-decoration: none; transition: color .2s; }
a:hover { color: #F66B0A; }
.base { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px; margin-top: 44px; padding: 20px 0 24px; border-top: 1px solid ${c.bordaCartao}; font-size: 13px; opacity: .85; }
@container (max-width: 820px) { .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); } .marca { grid-column: 1 / -1; } }
@container (max-width: 460px) { .grade { grid-template-columns: 1fr; } }`,
  };
}

/** Seções novas (ids novos) da vitrine pronta do tema. */
export function blocosDoTema(tema: Tema, itens: Itens): Bloco[] {
  const m = MODELOS[tema.id] ?? MODELOS['lector-claro'];
  const img = imagemDoTema(tema.id);
  const id = () => novoId('blk');
  const car = (c: Modelo['carrossel1'], estilo: 'avancado' | 'padrao'): Bloco => {
    const bid = id();
    return { id: bid, tipo: 'carrossel', titulo: c.titulo, mostrarTitulo: true, descricao: c.descricao, mostrarDescricao: !!c.descricao, estilo, itens: itens(`it-${bid}`, c.refs) };
  };
  return [
    { id: id(), tipo: 'hero', selo: m.selo, titulo: m.titulo, destaque: m.destaque, texto: m.texto, botao: m.botao, link: '', botao2: m.botao2, imagem: img, layout: 'fundo', alinhamento: 'esquerda', altura: 'alta', escurecer: m.escurecer },
    { id: id(), tipo: 'numeros', estilo: 'linha', itens: m.numeros.map(([valor, rotulo]) => ({ id: novoId('nm'), valor, rotulo })) },
    car(m.carrossel1, 'avancado'),
    { id: id(), tipo: 'recursos', titulo: m.recursos.titulo, mostrarTitulo: true, descricao: m.recursos.descricao, colunas: 3, estilo: 'cartoes', itens: m.recursos.itens.map(([icone, titulo, texto]) => ({ id: novoId('rc'), icone, titulo, texto })) },
    { id: id(), tipo: 'banner', altura: 'media', proporcao: '3:1', autoplay: false, slides: [{ id: novoId('sl'), imagem: img, ajuste: m.banner.ajuste, alt: m.banner.titulo, titulo: m.banner.titulo, texto: m.banner.texto }] },
    car(m.carrossel2, 'padrao'),
    { id: id(), tipo: 'pesquisa', titulo: 'Encontre o seu próximo passo', destaque: 'próximo passo', texto: 'Treinamentos e trilhas esperando por você.', placeholder: 'O que você quer aprender hoje?', botao: 'Buscar', fundo: 'tema' },
    { id: id(), tipo: 'chamada', titulo: m.chamada.titulo, texto: m.chamada.texto, botao: m.chamada.botao, link: '', cor: m.chamada.cor, alinhamento: 'centro' },
    rodape(tema, m.rodape),
  ];
}
