/**
 * Loja de Recompensas - Estado Reativo, Ledger e Regras de Negócio
 * Plataforma Lector
 *
 * Chave de persistência: "lector_loja_recompensas_v1" (schemaVersion: 2)
 * Global exposto: window.LojaRecompensas
 * Evento disparado: CustomEvent "lojaestado" no window a cada mutação
 * Sincronização multi-aba: listener nativo do evento "storage"
 *
 * IMPORTANTE:
 * - Sem acesso a manipulação de DOM ou componentes de interface (responsabilidade do frontend).
 * - Persistência protegida com try/catch e fallback transparente em memória.
 * - JSON corrompido ou ausente restaura os dados semente automaticamente.
 * - Getters retornam cópias profundas imutáveis para proteção do estado interno.
 * - Personalização da loja (storeConfig): null = loja padrão. Gravada só via
 *   saveStoreConfig/resetStoreConfig, de forma atômica (tudo ou nada, inclusive cota).
 */

(function () {
  'use strict';

  var STORAGE_KEY = 'lector_loja_recompensas_v1';
  var CURRENT_SCHEMA_VERSION = 2;

  // Fallback em memória caso localStorage não esteja disponível ou lance erro
  var memoryStorage = null;

  // Listeners registrados via subscribe(fn)
  var listeners = [];

  // Personalização da loja (storeConfig) — limites e listas fixas.
  // Declarados aqui em cima porque loadState() já usa durante a carga inicial.
  var STORE_MAX_BLOCKS = 20;
  var STORE_MAX_BANNER_IMAGES = 5;
  var STORE_MAX_IMAGE_CHARS = 300 * 1024;
  var STORE_MAX_RICHTEXT_CHARS = 20000;
  var STORE_MAX_CONFIG_CHARS = 1536 * 1024;
  var STORE_MAX_NAME_CHARS = 60;
  var STORE_MAX_CAROUSEL_TITLE_CHARS = 80;
  var STORE_MAX_CAROUSEL_DESC_CHARS = 200;
  // Banners prontos antigos (PNGs pesados) → versões leves; aplicado ao carregar configurações salvas.
  var LEGACY_BANNERS = [
    ['/images/banner-plataforma-lector.png', '/images/banner-plataforma-lector.jpg'],
    ['/images/banner-nr1.png', '/images/banner-nr1.webp'],
    ['/images/banner-autoria.png', '/images/banner-autoria.webp']
  ];
  // Proporções guardadas como "16x9" (exibidas como "16:9" pela interface)
  var STORE_RATIOS = ['6x1', '3x1', '21x9', '16x9', '4x3', '1x1', '3x4', '9x16', '9x21'];
  var STORE_DEFAULT_LANGUAGE = 'pt-BR';
  var STORE_LANGUAGES = [STORE_DEFAULT_LANGUAGE];
  var STORE_THEME_FIELDS = [
    { key: 'background', label: 'Cor de fundo' },
    { key: 'cardBackground', label: 'Cor de fundo dos cartões' },
    { key: 'cardBorder', label: 'Cor das bordas dos cartões' },
    { key: 'text', label: 'Cor da fonte' },
    { key: 'textSecondary', label: 'Cor da fonte secundária' },
    { key: 'titles', label: 'Cor da fonte de títulos' }
  ];
  var COLOR_HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
  var COLOR_FN_RE = /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([-+0-9.,%/ a-z]*\)$/i;
  var COLOR_NAME_RE = /^[a-z]{3,20}$/i;
  // Rich text: allowlist de tags (o resto é desembrulhado) e tags removidas com o conteúdo
  var RT_ALLOWED_TAGS = { p: 1, div: 1, br: 1, hr: 1, strong: 1, b: 1, em: 1, i: 1, u: 1, s: 1, strike: 1, sub: 1, sup: 1, ul: 1, ol: 1, li: 1, blockquote: 1, h2: 1, h3: 1, h4: 1, a: 1, span: 1 };
  var RT_DROP_TAGS = { script: 1, style: 1, iframe: 1, object: 1, embed: 1, template: 1, noscript: 1, svg: 1, math: 1, form: 1, input: 1, button: 1, select: 1, textarea: 1, img: 1, video: 1, audio: 1, link: 1, meta: 1, base: 1 };
  var RT_VOID_TAGS = { br: 1, hr: 1 };
  var RT_MAX_DEPTH = 20;

  // Gancho só de teste (_selfTest): faz a próxima escrita falhar como se a cota tivesse estourado
  var failNextWrite = false;

  // =========================================================================
  // DADOS SEMENTE (SEEDS)
  // Preservam IDs e valores da origem (recompensas-app/js/store-data.js)
  // =========================================================================

  function getSeedData() {
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      gamificationEnabled: true,
      // Personalização da loja (null = loja padrão, não personalizada)
      storeConfig: null,

      user: {
        id: "usr_luiz_felipe",
        name: "Luiz Felipe",
        email: "luiz.felipe@lector.com.br",
        role: "Colaborador",
        avatar: "LF",
        // Total Histórico Conquistado (Base para emblemas - NUNCA DIMINUI)
        lifetimePoints: 5200,
        // Saldo Disponível para compras/resgates na Loja (abatido a cada troca)
        availableBalance: 1250,
        // Total já resgatado
        totalRedeemed: 3950,
        // Conteúdos e permissões já desbloqueados
        unlockedContents: ["tri_especial_01"],
        savedAddress: {
          cep: "89000-000",
          street: "Rua das Flores",
          number: "120",
          complement: "Apto 302",
          neighborhood: "Centro",
          city: "Blumenau",
          state: "SC"
        }
      },

      extraUsers: [
        {
          id: "usr_mariana",
          name: "Mariana Souza",
          email: "mariana.souza@lector.com.br",
          role: "Colaboradora",
          avatar: "MS",
          lifetimePoints: 4800,
          availableBalance: 3300,
          totalRedeemed: 1500,
          unlockedContents: []
        },
        {
          id: "usr_rafael",
          name: "Rafael Mendes",
          email: "rafael.mendes@lector.com.br",
          role: "Colaborador",
          avatar: "RM",
          lifetimePoints: 4200,
          availableBalance: 2800,
          totalRedeemed: 1400,
          unlockedContents: []
        },
        {
          id: "usr_bruno",
          name: "Bruno Alcântara",
          email: "bruno.alcantara@lector.com.br",
          role: "Colaborador",
          avatar: "BA",
          lifetimePoints: 3900,
          availableBalance: 2100,
          totalRedeemed: 1800,
          unlockedContents: []
        }
      ],

      carousels: [
        { id: "car_fisico", title: "Brindes Físicos", description: "Todos os brindes e recompensas do tipo físicas." },
        { id: "car_voucher", title: "Vouchers e Cupons", description: "Descontos e cupons especiais." },
        { id: "car_conteudo", title: "Cursos e Trilhas", description: "Acesso a conteúdos exclusivos." }
      ],

      rewards: [
        {
          id: "rew_caneca",
          name: "Caneca Lector",
          description: "Leve a Lector com você no dia a dia!",
          cost: 700,
          image: "/images/rewards/caneca.jpg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 25,
          requiresShipping: true
        },
        {
          id: "rew_caneta",
          name: "Sacola Ecológica",
          description: "Sustentabilidade com estilo.",
          cost: 500,
          image: "/images/rewards/sacola.jpg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 40,
          requiresShipping: true
        },
        {
          id: "rew_caderno",
          name: "Caderno Moleskine Lector",
          description: "Para anotar todas as suas ideias.",
          cost: 350,
          image: "/images/rewards/caderno.jpg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 50,
          requiresShipping: true
        },
        {
          id: "rew_garrafa",
          name: "Garrafa Térmica 500ml",
          description: "Mantenha sua água gelada por até 24h.",
          cost: 900,
          image: "/images/rewards/garrafa.jpg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 20,
          requiresShipping: true
        },
        {
          id: "rew_mochila",
          name: "Mochila Lector Premium",
          description: "Mochila executiva com compartimento acolchoado para notebook.",
          cost: 4500,
          image: "/images/rewards/mochila.jpg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 10,
          requiresShipping: true
        },
        {
          id: "rew_fone_bt",
          name: "Fone Bluetooth TWS Lector",
          description: "Áudio imersivo com cancelamento de ruído e estojo carregador.",
          cost: 2200,
          image: "/images/rewards/fone.svg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 15,
          requiresShipping: true
        },
        {
          id: "rew_camiseta_tech",
          name: "Camiseta Lector Techwear",
          description: "Algodão premium sustentável com estampa minimalista Lector.",
          cost: 650,
          image: "/images/rewards/camiseta.svg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 35,
          requiresShipping: true
        },
        {
          id: "rew_bone_street",
          name: "Boné Lector Aba Curva",
          description: "Design street com bordado premium e ajuste personalizado.",
          cost: 450,
          image: "/images/rewards/bone.svg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 30,
          requiresShipping: true
        },
        {
          id: "rew_powerbank",
          name: "Power Bank Fast Charge 10.000mAh",
          description: "Carregamento turbo duplo para celular e tablet com visor digital.",
          cost: 1600,
          image: "/images/rewards/powerbank.svg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 18,
          requiresShipping: true
        },
        {
          id: "rew_copo_termico",
          name: "Copo Térmico 470ml com Tampa",
          description: "Aço inox de parede dupla com isolamento a vácuo.",
          cost: 850,
          image: "/images/rewards/copo.svg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 25,
          requiresShipping: true
        },
        {
          id: "rew_mousepad_desk",
          name: "Desk Mat Gamer & Office",
          description: "Base antiderrapante e acabamento com costura reforçada.",
          cost: 400,
          image: "/images/rewards/mousepad.svg",
          type: "fisico",
          carouselId: "car_fisico",
          stock: 40,
          requiresShipping: true
        },
        {
          id: "rew_ifood_50",
          name: "Voucher iFood R$ 50",
          description: "Ganhe um cupom de R$ 50 para usar como quiser no iFood.",
          cost: 800,
          image: "/images/rewards/ifood.svg",
          type: "voucher",
          carouselId: "car_voucher",
          stock: 100,
          discountPercent: 0
        },
        {
          id: "rew_uber_50",
          name: "Vale-Viagem Uber R$ 50",
          description: "Crédito de R$ 50 para corridas ou entregas no aplicativo Uber.",
          cost: 850,
          image: "/images/rewards/uber.svg",
          type: "voucher",
          carouselId: "car_voucher",
          stock: 100,
          discountPercent: 0
        },
        {
          id: "rew_spotify_3m",
          name: "Spotify Premium 3 Meses",
          description: "Música sem anúncios e modo offline durante 3 meses.",
          cost: 750,
          image: "/images/rewards/spotify.svg",
          type: "voucher",
          carouselId: "car_voucher",
          stock: 100,
          discountPercent: 0
        },
        {
          id: "rew_voucher_50",
          name: "Voucher de 50% em um treinamento",
          description: "Garanta 50% de desconto em qualquer treinamento da plataforma.",
          cost: 2000,
          image: "/images/rewards/bolsa.svg",
          type: "voucher",
          carouselId: "car_voucher",
          stock: 999,
          discountPercent: 50
        },
        {
          id: "rew_voucher_100",
          name: "Bolsa Integral 100%",
          description: "Desbloqueie qualquer treinamento pago gratuitamente.",
          cost: 3500,
          image: "/images/rewards/bolsa.svg",
          type: "voucher",
          carouselId: "car_voucher",
          stock: 999,
          discountPercent: 100
        },
        {
          id: "rew_curso_prompts",
          name: "Curso: Prompt Engineering na Prática",
          description: "Domine ChatGPT, Claude e LLMs para acelerar seus projetos e produtividade.",
          cost: 1500,
          image: "/images/rewards/curso_ai.svg",
          type: "trilha",
          carouselId: "car_conteudo",
          stock: 999,
          contentId: "cur_prompt_eng"
        },
        {
          id: "rew_curso_excel_ia",
          name: "Curso: Excel & Dashboards com IA",
          description: "Aprenda a automatizar planilhas, fórmulas avançadas e gráficos com auxílio de IA.",
          cost: 1200,
          image: "/images/rewards/curso_excel.svg",
          type: "trilha",
          carouselId: "car_conteudo",
          stock: 999,
          contentId: "cur_excel_ia"
        },
        {
          id: "rew_trilha_gratis",
          name: "Acesso gratuito a uma trilha",
          description: "Desbloqueie uma trilha especial e aprofunde seus conhecimentos.",
          cost: 3000,
          image: "/images/rewards/bolsa.svg",
          type: "trilha",
          carouselId: "car_conteudo",
          stock: 0,
          contentId: "tri_especial_02"
        }
      ],

      orders: [
        {
          id: "ped_101",
          date: "28/09/2026",
          rewardId: "rew_caneca",
          rewardName: "Caneca Lector",
          subtitle: "",
          costAtRedemption: 700,
          status: "EM_ANDAMENTO",
          voucherCode: null,
          shippingData: { address: "Av. Paulista, 1000", city: "São Paulo - SP" },
          userName: "Mariana Souza",
          userEmail: "mariana.souza@lector.com.br"
        },
        {
          id: "ped_102",
          date: "29/09/2026",
          rewardId: "rew_voucher_50",
          rewardName: "Voucher de 50% em um treinamento",
          subtitle: "",
          costAtRedemption: 2000,
          status: "CONCLUIDO",
          voucherCode: "LECTOR-50-RF29",
          shippingData: null,
          userName: "Rafael Mendes",
          userEmail: "rafael.mendes@lector.com.br"
        },
        {
          id: "ped_103",
          date: "30/09/2026",
          rewardId: "rew_trilha_gratis",
          rewardName: "Acesso gratuito a uma trilha",
          subtitle: "",
          costAtRedemption: 3000,
          status: "CONCLUIDO",
          voucherCode: "LECTOR-TRI-CN01",
          shippingData: null,
          userName: "Claudia Nazatto",
          userEmail: "claudia@lector.com.br"
        },
        {
          id: "ped_104",
          date: "01/10/2026",
          rewardId: "rew_caneta",
          rewardName: "Caneta Lector",
          subtitle: "",
          costAtRedemption: 500,
          status: "CONCLUIDO",
          voucherCode: null,
          shippingData: { address: "Rua XV de Novembro, 50", city: "Curitiba - PR" },
          userName: "Roberto Carlos",
          userEmail: "roberto.carlos@lector.com.br"
        },
        {
          id: "ped_105",
          date: "01/10/2026",
          rewardId: "rew_caderno",
          rewardName: "Caderno Moleskine Lector",
          subtitle: "",
          costAtRedemption: 350,
          status: "ESTORNADO",
          voucherCode: null,
          shippingData: null,
          userName: "Pedro Almeida",
          userEmail: "pedro.almeida@lector.com.br"
        },
        {
          id: "ped_106",
          date: "02/10/2026",
          rewardId: "rew_garrafa",
          rewardName: "Garrafa Térmica 500ml",
          subtitle: "",
          costAtRedemption: 900,
          status: "PENDENTE",
          voucherCode: null,
          shippingData: { address: "Rua do Ouvidor, 15", city: "Rio de Janeiro - RJ" },
          userName: "Fernanda Lima",
          userEmail: "fernanda.lima@lector.com.br"
        },
        {
          id: "ped_107",
          date: "02/10/2026",
          rewardId: "rew_mochila",
          rewardName: "Mochila Lector Premium",
          subtitle: "",
          costAtRedemption: 4500,
          status: "CONCLUIDO",
          voucherCode: null,
          shippingData: { address: "Rua XV de Novembro, 100", city: "Curitiba - PR" },
          userName: "William Cardoso",
          userEmail: "william@lector.com.br"
        },
        {
          id: "ped_108",
          date: "02/10/2026",
          rewardId: "rew_ifood_50",
          rewardName: "Voucher iFood R$ 50",
          subtitle: "R$ 50",
          costAtRedemption: 800,
          status: "CONCLUIDO",
          voucherCode: "LECTOR-8F92-XK21",
          shippingData: null,
          userName: "Juliana Rocha",
          userEmail: "juliana@lector.com.br"
        }
      ],

      activities: [
        { id: "act_curtir", category: "Rede Social", name: "Curtidas na rede social", points: 10, icon: "👍", description: "Pontos concedidos a cada curtida realizada na rede social." },
        { id: "act_comentar", category: "Rede Social", name: "Comentários na rede social", points: 25, icon: "💬", description: "Pontos concedidos a cada comentário publicado na rede social." },
        { id: "act_criar_tri", category: "Trilhas", name: "Criação de trilhas", points: 200, icon: "🛠️", description: "Pontos ao criar e publicar uma trilha de aprendizagem." },
        { id: "act_concluir_tri", category: "Trilhas", name: "Conclusão de trilhas", points: 200, icon: "🗺️", description: "Pontos ao concluir todos os conteúdos de uma trilha." },
        { id: "act_aprov_tri", category: "Trilhas", name: "Aprovação em trilhas", points: 300, icon: "🎯", description: "Pontos ao ser aprovado na avaliação final da trilha." },
        { id: "act_criar_trn", category: "Treinamentos", name: "Criação de treinamentos", points: 800, icon: "✏️", description: "Pontos ao cadastrar um novo treinamento na plataforma." },
        { id: "act_concluir_trn", category: "Treinamentos", name: "Conclusão de treinamentos", points: 1400, icon: "📚", description: "Pontos ao finalizar todas as aulas de um treinamento." },
        { id: "act_aprov_trn", category: "Treinamentos", name: "Aprovação em treinamentos", points: 1200, icon: "🏅", description: "Pontos ao obter nota de aprovação no treinamento." },
        { id: "act_criar_gravacao", category: "Gravações", name: "Criação de gravações", points: 500, icon: "🎥", description: "Pontos ao gravar ou enviar uma gravação institucional." },
        { id: "act_acessar_gravacao", category: "Gravações", name: "Acesso a gravações", points: 30, icon: "▶️", description: "Pontos ao visualizar e acessar uma gravação disponível." }
      ],

      ledger: [
        { id: "tx_101", date: "12/04/2024 10:15", type: "DEBITO", source: "Loja de Recompensas", description: "Resgate de Caneca Lector", points: -1000, balanceAfter: 1250 },
        { id: "tx_102", date: "10/04/2024 16:30", type: "CREDITO", source: "Aprovação em trilhas", description: "Aprovação na Trilha Corporativa Lector (Customizada)", points: 800, balanceAfter: 2250 },
        { id: "tx_103", date: "05/03/2024 14:00", type: "DEBITO", source: "Loja de Recompensas", description: "Resgate de Voucher 50%", points: -2000, balanceAfter: 1450 },
        { id: "tx_104", date: "01/03/2024 11:20", type: "CREDITO", source: "Conclusão de treinamentos", description: "Conclusão e Aprovação de Treinamento", points: 450, balanceAfter: 3450 },
        { id: "tx_105", date: "18/01/2024 09:40", type: "DEBITO", source: "Loja de Recompensas", description: "Resgate de Acesso a Trilha", points: -3000, balanceAfter: 3000 }
      ],

      // Pontos por tipo de ação (soma exata 5200 pts)
      scoresData: [
        { tipo: "Aprovação em treinamentos",   pontosTotais: 1200 },
        { tipo: "Conclusão de treinamentos",   pontosTotais: 1400 },
        { tipo: "Criação de treinamentos",     pontosTotais:  800 },
        { tipo: "Criação de gravações",        pontosTotais:  500 },
        { tipo: "Curtidas na rede social",     pontosTotais:  200 },
        { tipo: "Postagens na rede social",    pontosTotais:  400 },
        { tipo: "Aprovação em trilhas",        pontosTotais:  300 },
        { tipo: "Conclusão de trilhas",        pontosTotais:  200 },
        { tipo: "Criação de trilhas",          pontosTotais:  200 }
      ],

      // Emblemas registrados no sistema (origem store-data.js ~L44-110)
      badges: [
        { id: "badge_200", name: "Emblema 200 pontos", minPoints: 200, icon: "⏳", description: "Concedido ao atingir 200 pontos." },
        { id: "badge_300", name: "Emblema 300 Pontos", minPoints: 300, icon: "📝", description: "Concedido ao atingir 300 pontos." },
        { id: "badge_400", name: "Emblema 400 pontos", minPoints: 400, icon: "🎙️", description: "Concedido ao atingir 400 pontos." },
        { id: "badge_100", name: "Emblema 100 pontos", minPoints: 1000, icon: "🏆", description: "Concedido ao atingir 1000 pontos." },
        { id: "badge_2000", name: "Teste 2000 pontos", minPoints: 2000, icon: "⏱️", description: "Concedido ao atingir 2000 pontos." },
        { id: "badge_700", name: "700 Pontos", minPoints: 700, icon: "🏔️", description: "Concedido ao atingir 700 pontos." },
        { id: "badge_ok", name: "ok", minPoints: 600, icon: "🌇", description: "Concedido ao atingir 600 pontos." },
        { id: "badge_lector", name: "EMBLEMA LECTOR", minPoints: 100, icon: "L", description: "Concedido ao atingir 100 pontos." },
        { id: "badge_apenas", name: "Apenas teste", minPoints: 25, icon: "🖥️", description: "Concedido ao atingir 25 pontos." }
      ],

      // Auditoria: Resets de pontuação registrados
      resetLogs: [
        {
          id: "rst_101",
          date: "20/09/2026 15:40",
          adminName: "Ana Beatriz (Admin)",
          targetUser: "Mariana Souza",
          targetUserEmail: "mariana.souza@lector.com.br",
          resetScope: "Curtidas na rede social",
          scopeType: "ALVO",
          pointsBefore: 3500,
          pointsReset: 200,
          pointsAfter: 3300,
          reason: "Correção de pontuação duplicada no módulo social"
        },
        {
          id: "rst_102",
          date: "15/09/2026 11:15",
          adminName: "Carlos Eduardo (Gestor)",
          targetUser: "Rafael Mendes",
          targetUserEmail: "rafael.mendes@lector.com.br",
          resetScope: "Conclusão de treinamentos",
          scopeType: "ALVO",
          pointsBefore: 4200,
          pointsReset: 1400,
          pointsAfter: 2800,
          reason: "Encerramento do ciclo anual de treinamentos obrigatórios"
        },
        {
          id: "rst_103",
          date: "01/09/2026 09:00",
          adminName: "Sistema / Administrador Geral",
          targetUser: "Bruno Alcantara",
          targetUserEmail: "bruno.alcantara@lector.com.br",
          resetScope: "Geral (Todos os Pontos)",
          scopeType: "GERAL",
          pointsBefore: 5800,
          pointsReset: 5800,
          pointsAfter: 0,
          reason: "Virada de Safra / Início de nova temporada de Gamificação"
        }
      ]
    };
  }

  // =========================================================================
  // AUXILIARES
  // =========================================================================

  function clone(obj) {
    if (obj === undefined || obj === null) return obj;
    return JSON.parse(JSON.stringify(obj));
  }

  function formatDateTime(d) {
    var date = d || new Date();
    var day = String(date.getDate()).padStart(2, '0');
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var year = date.getFullYear();
    var hours = String(date.getHours()).padStart(2, '0');
    var mins = String(date.getMinutes()).padStart(2, '0');

    return {
      dateShort: day + '/' + month + '/' + year,
      dateFull: day + '/' + month + '/' + year + ' ' + hours + ':' + mins
    };
  }

  function getNextOrderId(orders) {
    var max = 100;
    if (Array.isArray(orders)) {
      for (var i = 0; i < orders.length; i++) {
        var idStr = String(orders[i] && orders[i].id ? orders[i].id : '');
        var match = idStr.match(/^ped_(\d+)$/);
        if (match) {
          var num = parseInt(match[1], 10);
          if (!isNaN(num) && num > max) {
            max = num;
          }
        }
      }
    }
    return 'ped_' + (max + 1);
  }

  function findInternalReward(id) {
    var rewards = state.rewards || [];
    for (var i = 0; i < rewards.length; i++) {
      if (rewards[i].id === id) {
        return rewards[i];
      }
    }
    return null;
  }

  function findInternalOrder(id) {
    var orders = state.orders || [];
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === id) {
        return orders[i];
      }
    }
    return null;
  }

  // =========================================================================
  // CAMADA DE ARMAZENAMENTO RESILIENTE (TRY/CATCH + MEMORY FALLBACK)
  // =========================================================================

  function readStorageRaw(key) {
    try {
      if (typeof localStorage !== 'undefined' && localStorage !== null) {
        var item = localStorage.getItem(key);
        if (item !== null) {
          return item;
        }
      }
    } catch (e) {
      // LocalStorage bloqueado ou indisponível
    }
    return memoryStorage;
  }

  /**
   * Grava no localStorage (com espelho em memória).
   * @returns {boolean} false só quando o localStorage recusa a escrita (ex.: cota);
   *   true quando grava ou quando não há localStorage (modo memória, ex.: Node).
   */
  function writeStorageRaw(key, value) {
    memoryStorage = value;
    if (failNextWrite) {
      failNextWrite = false;
      return false;
    }
    try {
      if (typeof localStorage !== 'undefined' && localStorage !== null) {
        localStorage.setItem(key, value);
      }
    } catch (e) {
      // Quota excedida ou restrição de ambiente; fallback em memória preservado
      return false;
    }
    return true;
  }

  function removeStorageRaw(key) {
    memoryStorage = null;
    try {
      if (typeof localStorage !== 'undefined' && localStorage !== null) {
        localStorage.removeItem(key);
      }
    } catch (e) {
      // Falha silenciosa
    }
  }

  /**
   * Carrega o estado do armazenamento local com migração para schemaVersion: 2.
   * Preserva todo o histórico, saldo e pedidos de versões anteriores.
   */
  function loadState(fromStorageEvent) {
    var defaults = getSeedData();
    var raw = readStorageRaw(STORAGE_KEY);
    if (!raw) {
      return defaults;
    }

    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return defaults;
      }

      // Merge de rewards: preserva edições/estoques de produtos salvos e adiciona novos produtos do catálogo
      var mergedRewards = Array.isArray(parsed.rewards) && parsed.rewards.length > 0 ? parsed.rewards.slice() : defaults.rewards.slice();
      if (Array.isArray(parsed.rewards) && parsed.rewards.length > 0) {
        var existingRewardIds = {};
        mergedRewards.forEach(function (r) { if (r && r.id) existingRewardIds[r.id] = true; });
        defaults.rewards.forEach(function (defR) {
          if (!existingRewardIds[defR.id]) {
            mergedRewards.push(defR);
          }
        });
      }

      // Merge preservando dados do aluno e completando apenas chaves ausentes
      var merged = {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        gamificationEnabled: parsed.gamificationEnabled !== undefined ? !!parsed.gamificationEnabled : defaults.gamificationEnabled,
        user: Object.assign({}, defaults.user, parsed.user || {}),
        carousels: Array.isArray(parsed.carousels) && parsed.carousels.length > 0 ? parsed.carousels : defaults.carousels,
        rewards: mergedRewards,
        orders: (Array.isArray(parsed.orders) && parsed.orders.length > 0 && !parsed.orders.some(function (o) { return o.rewardName && o.rewardName.indexOf('em um treinamento') !== -1; })) ? parsed.orders : defaults.orders,
        activities: Array.isArray(parsed.activities) && parsed.activities.length > 0 ? parsed.activities : defaults.activities,
        ledger: Array.isArray(parsed.ledger) ? parsed.ledger : defaults.ledger,
        // Chaves novas adicionadas no schemaVersion 2 (preenchidas com seed se ausentes)
        badges: Array.isArray(parsed.badges) && parsed.badges.length > 0 ? parsed.badges : defaults.badges,
        scoresData: Array.isArray(parsed.scoresData) && parsed.scoresData.length > 0 ? parsed.scoresData : defaults.scoresData,
        resetLogs: Array.isArray(parsed.resetLogs) && parsed.resetLogs.length > 0 ? parsed.resetLogs : defaults.resetLogs,
        extraUsers: Array.isArray(parsed.extraUsers) && parsed.extraUsers.length > 0 ? parsed.extraUsers : defaults.extraUsers
      };

      // Ordem das recompensas por carrossel (opcional): valor inválido some; nada é gravado aqui
      merged.carousels = merged.carousels.map(function (c) {
        if (!c || typeof c !== 'object' || c.rewardOrder === undefined) return c;
        var order = normalizeRewardOrder(c.rewardOrder);
        if (order !== undefined && JSON.stringify(order) === JSON.stringify(c.rewardOrder)) return c;
        var copy = Object.assign({}, c);
        if (order === undefined) {
          delete copy.rewardOrder;
        } else {
          copy.rewardOrder = order;
        }
        return copy;
      });

      // Personalização da loja (chave opcional; ausente ou inválida = não personalizada).
      // Precisa estar no merge: chave fora dele é descartada em silêncio no próximo carregamento.
      merged.storeConfig = normalizeLoadedStoreConfig(parsed.storeConfig, merged.carousels);

      // Garante que números do usuário são inteiros válidos
      if (typeof merged.user.lifetimePoints !== 'number' || isNaN(merged.user.lifetimePoints)) {
        merged.user.lifetimePoints = defaults.user.lifetimePoints;
      }
      if (typeof merged.user.availableBalance !== 'number' || isNaN(merged.user.availableBalance)) {
        merged.user.availableBalance = defaults.user.availableBalance;
      }
      if (typeof merged.user.totalRedeemed !== 'number' || isNaN(merged.user.totalRedeemed)) {
        merged.user.totalRedeemed = defaults.user.totalRedeemed;
      }

      // Garante imagens padrão caso estejam vazias
      if (Array.isArray(merged.rewards)) {
        merged.rewards = merged.rewards.map(function (r) {
          var original = defaults.rewards.find(function (d) { return d.id === r.id; });
          if (original && (!r.image || r.image === 'assets/produto_teste.png')) {
            return Object.assign({}, r, { image: original.image });
          }
          return r;
        });
      }

      // Se veio de schema anterior ou normalizou pedidos legados, persiste o merge atualizado
      // Carga vinda do evento 'storage' (outra aba gravou) nunca regrava: evita sobrescrever a gravação dela
      if (!fromStorageEvent && (parsed.schemaVersion !== CURRENT_SCHEMA_VERSION || merged.orders !== parsed.orders)) {
        writeStorageRaw(STORAGE_KEY, JSON.stringify(merged));
      }

      return merged;
    } catch (err) {
      // JSON corrompido: cai com segurança nos dados semente
      return defaults;
    }
  }

  // Estado ativo mantido em memória
  var state = loadState();

  function saveState() {
    try {
      writeStorageRaw(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Proteção de escrita
    }
    notify();
  }

  /**
   * Grava um próximo estado de forma atômica: só troca o estado em memória e notifica
   * se o localStorage aceitar a escrita. Em falha (cota), nada muda.
   * @param {object} next
   * @returns {boolean}
   */
  function commitState(next) {
    var serialized;
    try {
      serialized = JSON.stringify(next);
    } catch (e) {
      return false;
    }
    if (!writeStorageRaw(STORAGE_KEY, serialized)) {
      try {
        memoryStorage = JSON.stringify(state);
      } catch (e2) {
        // Mantém o espelho anterior
      }
      return false;
    }
    state = next;
    notify();
    return true;
  }

  // =========================================================================
  // NOTIFICAÇÃO E EVENTOS (INCLUINDO MULTI-ABA NATIVO)
  // =========================================================================

  function notify() {
    // 1. Notifica assinantes da API subscribe(fn) com cópia profunda do estado
    var currentSnapshot = clone(state);
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](currentSnapshot);
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error('[LojaRecompensas] Erro em listener:', err);
        }
      }
    }

    // 2. Dispara CustomEvent "lojaestado" no window (se disponível no ambiente)
    var targetWindow = typeof window !== 'undefined' ? window : null;
    if (targetWindow && typeof targetWindow.dispatchEvent === 'function') {
      try {
        var evtDetail = {
          detail: {
            state: currentSnapshot,
            user: clone(state.user),
            rewards: clone(state.rewards),
            orders: clone(state.orders)
          }
        };
        var customEvt = null;
        if (typeof CustomEvent === 'function') {
          customEvt = new CustomEvent('lojaestado', evtDetail);
        } else if (typeof Event === 'function') {
          customEvt = new Event('lojaestado');
          customEvt.detail = evtDetail.detail;
        }
        if (customEvt) {
          targetWindow.dispatchEvent(customEvt);
        }
      } catch (e) {
        // Silencia erros de despacho de evento em ambientes restritos
      }
    }
  }

  // Listener nativo do evento 'storage' para sincronização em tempo real entre abas
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('storage', function (event) {
      if (event && event.key === STORAGE_KEY) {
        state = loadState(true);
        notify();
      }
    });
  }

  // =========================================================================
  // API PÚBLICA (GETTERS - CÓPIAS PROFUNDAS IMUTÁVEIS)
  // =========================================================================

  /**
   * Retorna cópia profunda dos dados do usuário.
   * @returns {object}
   */
  function getUser() {
    return clone(state.user);
  }

  /**
   * Retorna cópia profunda de todos os usuários (principal + colaboradores).
   * @returns {Array<object>}
   */
  function getUsers() {
    var list = [clone(state.user)];
    if (Array.isArray(state.extraUsers)) {
      state.extraUsers.forEach(function (u) {
        list.push(clone(u));
      });
    }
    return list;
  }

  /**
   * Retorna cópia profunda da lista de recompensas.
   * @returns {Array<object>}
   */
  function getRewards() {
    return clone(state.rewards || []);
  }

  /**
   * Retorna cópia profunda de uma recompensa específica por ID.
   * @param {string} id
   * @returns {object|null}
   */
  function getRewardById(id) {
    var rew = findInternalReward(id);
    return rew ? clone(rew) : null;
  }

  /**
   * Retorna cópia profunda das categorias/carrosséis.
   * @returns {Array<object>}
   */
  function getCarousels() {
    return clone(state.carousels || []);
  }

  /**
   * Retorna as recompensas de um carrossel na ordem definida (rewardOrder);
   * as que não estão na ordem vêm no fim, na ordem do catálogo. Carrossel inexistente = [].
   * @param {string} carouselId
   * @returns {Array<object>}
   */
  function getCarouselRewards(carouselId) {
    var car = null;
    var carousels = state.carousels || [];
    for (var i = 0; i < carousels.length; i++) {
      if (carousels[i] && carousels[i].id === carouselId) {
        car = carousels[i];
        break;
      }
    }
    if (!car) return [];
    var members = (state.rewards || []).filter(function (r) { return r && r.carouselId === carouselId; });
    return clone(orderByIds(members, car.rewardOrder));
  }

  /**
   * Retorna cópia profunda de todos os pedidos.
   * @returns {Array<object>}
   */
  function getOrders() {
    return clone(state.orders || []);
  }

  /**
   * Retorna cópia profunda de um pedido específico por ID.
   * @param {string} id
   * @returns {object|null}
   */
  function getOrderById(id) {
    var ord = findInternalOrder(id);
    return ord ? clone(ord) : null;
  }

  /**
   * Retorna cópia profunda da lista de atividades do simulador.
   * @returns {Array<object>}
   */
  function getActivities() {
    return clone(state.activities || []);
  }

  /**
   * Retorna cópia profunda do extrato de transações contábeis.
   * @returns {Array<object>}
   */
  function getLedger() {
    return clone(state.ledger || []);
  }

  /**
   * Retorna cópia profunda das pontuações agrupadas por tipo de ação.
   * @returns {Array<object>}
   */
  function getScoresData() {
    return clone(state.scoresData || []);
  }

  // =========================================================================
  // OPERAÇÕES CONTÁBEIS E DO ALUNO (IMPLEMENTADAS)
  // =========================================================================

  /**
   * Adiciona pontos através da conclusão de uma atividade.
   * Regras:
   * - Soma em lifetimePoints E em availableBalance
   * - Incrementa também no scoresData correspondente (tipo == act.name)
   * - lifetimePoints NUNCA diminui
   * - Registra transação de CREDITO no ledger
   *
   * @param {string} activityId
   * @returns {{ success: boolean, message: string, pointsAdded?: number, newBalance?: number, newLifetime?: number, activity?: object }}
   */
  function addPoints(activityId) {
    if (!activityId) {
      return { success: false, message: "ID de atividade não informado." };
    }

    var activities = state.activities || [];
    var act = null;
    for (var i = 0; i < activities.length; i++) {
      if (activities[i].id === activityId) {
        act = activities[i];
        break;
      }
    }

    if (!act) {
      return { success: false, message: "Atividade não encontrada." };
    }

    var pts = parseInt(act.points, 10);
    if (isNaN(pts) || pts <= 0) {
      return { success: false, message: "Pontuação inválida para a atividade." };
    }

    // 1. Incrementa Total Conquistado Histórico (cumulativo, nunca diminui)
    state.user.lifetimePoints += pts;

    // 2. Incrementa Saldo Disponível para resgates
    state.user.availableBalance += pts;

    // 3. Incrementa também no scoresData correspondente
    if (Array.isArray(state.scoresData)) {
      for (var s = 0; s < state.scoresData.length; s++) {
        if (state.scoresData[s].tipo === act.name) {
          state.scoresData[s].pontosTotais = (state.scoresData[s].pontosTotais || 0) + pts;
          break;
        }
      }
    }

    // 4. Registra no Ledger
    var dt = formatDateTime(new Date());
    var newTx = {
      id: "tx_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      date: dt.dateFull,
      type: "CREDITO",
      source: act.name,
      description: "Pontuação obtida via " + (act.category || "Atividade"),
      points: pts,
      balanceAfter: state.user.availableBalance
    };

    if (!Array.isArray(state.ledger)) {
      state.ledger = [];
    }
    state.ledger.unshift(newTx);

    saveState();

    return {
      success: true,
      message: "+" + pts + " pontos creditados!",
      pointsAdded: pts,
      newBalance: state.user.availableBalance,
      newLifetime: state.user.lifetimePoints,
      activity: clone(act)
    };
  }

  /**
   * Resgata uma recompensa do catálogo.
   * Regras:
   * - Valida saldo (saldo < custo => success: false com "Faltam N pontos")
   * - Valida estoque (estoque <= 0 => success: false com "Item temporariamente esgotado.")
   * - Saldo nunca fica negativo
   * - Abate availableBalance e incrementa totalRedeemed
   * - lifetimePoints NUNCA diminui
   * - Decrementa estoque se não for ilimitado (stock < 900)
   * - Cria pedido com ID determinístico tipo ped_<n> e status EM_ANDAMENTO
   * - Registra transação de DEBITO no ledger
   *
   * @param {string} rewardId
   * @param {object|null} shippingData
   * @returns {{ success: boolean, message: string, order?: object, newBalance?: number, lifetimeRemained?: number }}
   */
  function redeem(rewardId, shippingData) {
    if (!rewardId) {
      return { success: false, message: "ID de recompensa não informado." };
    }

    var reward = findInternalReward(rewardId);
    if (!reward) {
      return { success: false, message: "Recompensa não encontrada." };
    }

    var cost = parseInt(reward.cost, 10);
    if (isNaN(cost) || cost < 0) {
      cost = 0;
    }

    // 1. Validação de Saldo
    if (state.user.availableBalance < cost) {
      var missing = cost - state.user.availableBalance;
      return {
        success: false,
        message: "Saldo insuficiente. Faltam " + missing.toLocaleString('pt-BR') + " pontos para resgatar este item."
      };
    }

    // 2. Validação de Estoque
    if (typeof reward.stock === 'number' && reward.stock <= 0) {
      return {
        success: false,
        message: "Item temporariamente esgotado."
      };
    }

    // 3. Transação Atômica de Débito
    // A) Abate Saldo Disponível (nunca fica negativo pois checado acima)
    state.user.availableBalance -= cost;

    // B) Incrementa Total Resgatado
    state.user.totalRedeemed += cost;

    // C) Decrementa estoque se limitado (< 900)
    if (typeof reward.stock === 'number' && reward.stock > 0 && reward.stock < 900) {
      reward.stock -= 1;
    }

    // D) Criação do Pedido
    var dt = formatDateTime(new Date());
    var orderId = getNextOrderId(state.orders);

    // Voucher gerado para recompensas digitais
    var voucherCode = null;
    var isDigital = reward.type === 'voucher' || reward.type === 'trilha' || reward.type === 'conteudo' || !reward.requiresShipping;
    if (isDigital) {
      var p1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      var p2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      voucherCode = 'LECTOR-' + p1 + '-' + p2;
    }

    // Desbloqueia conteúdo caso seja trilha/curso
    if ((reward.type === 'trilha' || reward.type === 'conteudo') && reward.contentId) {
      if (!Array.isArray(state.user.unlockedContents)) {
        state.user.unlockedContents = [];
      }
      if (state.user.unlockedContents.indexOf(reward.contentId) === -1) {
        state.user.unlockedContents.push(reward.contentId);
      }
    }

    if (shippingData && shippingData.saveAddress && shippingData.address) {
      state.user.savedAddress = clone(shippingData.address);
    }

    var newOrder = {
      id: orderId,
      code: '#RES-' + String(orderId).replace('ped_', '0048'),
      date: dt.dateShort,
      rewardId: reward.id,
      rewardName: reward.name,
      costAtRedemption: cost,
      status: "PENDENTE",
      voucherCode: voucherCode,
      shippingData: shippingData ? clone(shippingData) : null,
      userName: state.user.name || "Luiz Felipe",
      userEmail: state.user.email || "luiz.felipe@lector.com.br"
    };

    if (!Array.isArray(state.orders)) {
      state.orders = [];
    }
    state.orders.unshift(newOrder);

    // E) Débito no Ledger
    var newTx = {
      id: "tx_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      date: dt.dateFull,
      type: "DEBITO",
      source: "Loja de Recompensas",
      description: "Resgate de " + reward.name,
      points: -cost,
      balanceAfter: state.user.availableBalance
    };

    if (!Array.isArray(state.ledger)) {
      state.ledger = [];
    }
    state.ledger.unshift(newTx);

    saveState();

    return {
      success: true,
      message: "Resgate de \"" + reward.name + "\" realizado com sucesso!",
      order: clone(newOrder),
      newBalance: state.user.availableBalance,
      lifetimeRemained: state.user.lifetimePoints
    };
  }

  /**
   * Restaura o estado para os dados semente padrões.
   * Remove a chave do localStorage e dispara notificação.
   *
   * @returns {{ success: boolean, message: string }}
   */
  function reset() {
    removeStorageRaw(STORAGE_KEY);
    state = getSeedData();
    saveState();
    return {
      success: true,
      message: "Loja de recompensas restaurada para os valores padrão."
    };
  }

  /**
   * Registra um callback para ser chamado a cada mutação de estado.
   *
   * @param {function} listener
   * @returns {function} Função de cancelamento (unsubscribe)
   */
  function subscribe(listener) {
    if (typeof listener !== 'function') {
      return function () {};
    }
    listeners.push(listener);
    return function unsubscribe() {
      listeners = listeners.filter(function (l) { return l !== listener; });
    };
  }

  // =========================================================================
  // VALIDAÇÕES AUXILIARES
  // =========================================================================

  function validateImageString(str, isIcon) {
    if (!str || typeof str !== 'string') {
      return { valid: false, message: "Imagem/ícone inválido." };
    }
    var trimmed = str.trim();
    if (!trimmed) {
      return { valid: false, message: "Imagem/ícone não pode ser vazio." };
    }
    // Limite de ~300 KB (307.200 caracteres)
    if (trimmed.length > 300 * 1024) {
      return { valid: false, message: "Imagem/ícone excede o limite máximo de 300 KB." };
    }

    if (isIcon) {
      if (trimmed.startsWith('data:image/') ||
          trimmed.startsWith('http://') ||
          trimmed.startsWith('https://') ||
          trimmed.startsWith('/') ||
          trimmed.startsWith('assets/')) {
        return { valid: true, value: trimmed };
      }
      // Aceita emoji ou ícone textual curto (até 100 caracteres)
      if (trimmed.length <= 100) {
        return { valid: true, value: trimmed };
      }
      return { valid: false, message: "Ícone deve ser emoji, data:image/, URL http(s) ou caminho relativo." };
    }

    // Imagem comum de recompensa
    if (trimmed.startsWith('data:image/') ||
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('/') ||
        /^[a-zA-Z0-9_\-\.\/]+$/.test(trimmed)) {
      return { valid: true, value: trimmed };
    }

    return { valid: false, message: "Formato de imagem inválido. Use URL (http/https), caminho relativo ou dataURL (data:image/)." };
  }

  // =========================================================================
  // LOTE 2 - CATÁLOGO DE RECOMPENSAS E CARROSSÉIS (IMPLEMENTADO)
  // =========================================================================

  /**
   * [LOTE 2] Cadastra uma nova recompensa no catálogo.
   * Valida: nome obrigatório; custo inteiro > 0; estoque inteiro >= 0;
   * tipo em fisico|voucher|trilha; carouselId existente (se fornecido);
   * imagem com limite de ~300 KB.
   *
   * @param {object} rewardData
   * @returns {{ success: boolean, message: string, reward?: object }}
   */
  function addReward(rewardData) {
    if (!rewardData || typeof rewardData !== 'object') {
      return { success: false, message: "Dados da recompensa não informados." };
    }

    var name = typeof rewardData.name === 'string' ? rewardData.name.trim() : '';
    if (!name) {
      return { success: false, message: "Nome da recompensa é obrigatório." };
    }

    var cost = parseInt(rewardData.cost, 10);
    if (isNaN(cost) || cost <= 0) {
      return { success: false, message: "Custo deve ser um número inteiro maior que zero." };
    }

    var stock = parseInt(rewardData.stock, 10);
    if (isNaN(stock) || stock < 0) {
      return { success: false, message: "Estoque deve ser um número inteiro maior ou igual a zero." };
    }

    var type = rewardData.type;
    if (type !== 'fisico' && type !== 'voucher' && type !== 'trilha') {
      return { success: false, message: "Tipo de recompensa inválido. Deve ser 'fisico', 'voucher' ou 'trilha'." };
    }

    var carouselId = rewardData.carouselId || null;
    if (carouselId) {
      var carExists = (state.carousels || []).some(function (c) { return c.id === carouselId; });
      if (!carExists) {
        return { success: false, message: "Carrossel informado não existe." };
      }
    }

    var image = "assets/produto_teste.png";
    if (rewardData.image && typeof rewardData.image === 'string') {
      var imgCheck = validateImageString(rewardData.image, false);
      if (!imgCheck.valid) {
        return { success: false, message: imgCheck.message };
      }
      image = imgCheck.value;
    }

    var newId = "rew_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);
    var newReward = {
      id: newId,
      name: name,
      description: typeof rewardData.description === 'string' ? rewardData.description.trim() : '',
      cost: cost,
      stock: stock,
      type: type,
      carouselId: carouselId,
      image: image,
      requiresShipping: type === 'fisico'
    };

    if (type === 'voucher') {
      newReward.discountPercent = rewardData.discountPercent !== undefined ? Number(rewardData.discountPercent) : 50;
    }
    if (type === 'trilha' && rewardData.contentId) {
      newReward.contentId = rewardData.contentId;
    }

    if (!Array.isArray(state.rewards)) {
      state.rewards = [];
    }
    state.rewards.push(newReward);

    saveState();

    return {
      success: true,
      message: "Recompensa criada com sucesso!",
      reward: clone(newReward)
    };
  }

  /**
   * [LOTE 2] Atualiza os dados de uma recompensa existente.
   *
   * @param {string} id
   * @param {object} data
   * @returns {{ success: boolean, message: string, reward?: object }}
   */
  function updateReward(id, data) {
    if (!id) {
      return { success: false, message: "ID da recompensa não informado." };
    }
    if (!data || typeof data !== 'object') {
      return { success: false, message: "Dados para atualização não informados." };
    }

    var reward = findInternalReward(id);
    if (!reward) {
      return { success: false, message: "Recompensa não encontrada." };
    }

    if (data.name !== undefined) {
      var name = typeof data.name === 'string' ? data.name.trim() : '';
      if (!name) {
        return { success: false, message: "Nome da recompensa é obrigatório." };
      }
      reward.name = name;
    }

    if (data.description !== undefined) {
      reward.description = typeof data.description === 'string' ? data.description.trim() : '';
    }

    if (data.cost !== undefined) {
      var cost = parseInt(data.cost, 10);
      if (isNaN(cost) || cost <= 0) {
        return { success: false, message: "Custo deve ser um número inteiro maior que zero." };
      }
      reward.cost = cost;
    }

    if (data.stock !== undefined) {
      var stock = parseInt(data.stock, 10);
      if (isNaN(stock) || stock < 0) {
        return { success: false, message: "Estoque deve ser um número inteiro maior ou igual a zero." };
      }
      reward.stock = stock;
    }

    if (data.type !== undefined) {
      if (data.type !== 'fisico' && data.type !== 'voucher' && data.type !== 'trilha') {
        return { success: false, message: "Tipo de recompensa inválido. Deve ser 'fisico', 'voucher' ou 'trilha'." };
      }
      reward.type = data.type;
      reward.requiresShipping = data.type === 'fisico';
    }

    if (data.carouselId !== undefined) {
      var carouselId = data.carouselId || null;
      if (carouselId) {
        var carExists = (state.carousels || []).some(function (c) { return c.id === carouselId; });
        if (!carExists) {
          return { success: false, message: "Carrossel informado não existe." };
        }
      }
      reward.carouselId = carouselId;
    }

    if (data.image !== undefined && data.image) {
      var imgCheck = validateImageString(data.image, false);
      if (!imgCheck.valid) {
        return { success: false, message: imgCheck.message };
      }
      reward.image = imgCheck.value;
    }

    if (data.discountPercent !== undefined) {
      reward.discountPercent = Number(data.discountPercent);
    }
    if (data.contentId !== undefined) {
      reward.contentId = data.contentId;
    }

    // Mudou de carrossel: sai da ordem do antigo e entra no fim do novo
    pruneRewardOrders(state);

    saveState();

    return {
      success: true,
      message: "Recompensa atualizada com sucesso!",
      reward: clone(reward)
    };
  }

  /**
   * [LOTE 2] Remove uma recompensa do catálogo.
   * Não afeta pedidos existentes (que guardam snapshot do nome e preço).
   *
   * @param {string} id
   * @returns {{ success: boolean, message: string }}
   */
  function deleteReward(id) {
    if (!id) {
      return { success: false, message: "ID da recompensa não informado." };
    }

    var idx = -1;
    if (Array.isArray(state.rewards)) {
      for (var i = 0; i < state.rewards.length; i++) {
        if (state.rewards[i].id === id) {
          idx = i;
          break;
        }
      }
    }

    if (idx === -1) {
      return { success: false, message: "Recompensa não encontrada." };
    }

    state.rewards.splice(idx, 1);
    pruneRewardOrders(state);
    saveState();

    return {
      success: true,
      message: "Recompensa excluída com sucesso!"
    };
  }

  // ---- Ordem das recompensas dentro do carrossel (carousel.rewardOrder) ----
  // Quem pertence ao carrossel continua sendo reward.carouselId; rewardOrder guarda só a ordem.

  /** Array de strings únicas, ou undefined se não for array. */
  function normalizeRewardOrder(value) {
    if (!Array.isArray(value)) return undefined;
    var out = [];
    for (var i = 0; i < value.length; i++) {
      var v = value[i];
      if (typeof v === 'string' && v && out.indexOf(v) === -1) out.push(v);
    }
    return out;
  }

  /** Estável: primeiro os itens presentes em `order` (na ordem dela), depois os demais na ordem original. */
  function orderByIds(list, order) {
    var items = Array.isArray(list) ? list.slice() : [];
    if (!Array.isArray(order) || !order.length) return items;
    var pos = {};
    for (var i = 0; i < order.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(pos, order[i])) pos[order[i]] = i;
    }
    var listed = [];
    var rest = [];
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      if (it && Object.prototype.hasOwnProperty.call(pos, it.id)) listed.push(it);
      else rest.push(it);
    }
    listed.sort(function (a, b) { return pos[a.id] - pos[b.id]; });
    return listed.concat(rest);
  }

  /** Mantém em cada rewardOrder só os membros atuais do carrossel, sem repetição. */
  function pruneRewardOrders(st) {
    if (!st || !Array.isArray(st.carousels)) return;
    var memberOf = {};
    var rewards = st.rewards || [];
    for (var i = 0; i < rewards.length; i++) {
      if (rewards[i] && rewards[i].carouselId) memberOf[rewards[i].id] = rewards[i].carouselId;
    }
    for (var c = 0; c < st.carousels.length; c++) {
      var car = st.carousels[c];
      if (!car || !Array.isArray(car.rewardOrder)) continue;
      var kept = [];
      for (var k = 0; k < car.rewardOrder.length; k++) {
        var id = car.rewardOrder[k];
        if (memberOf[id] === car.id && kept.indexOf(id) === -1) kept.push(id);
      }
      car.rewardOrder = kept;
    }
  }

  /** Valida `rewardIds` de addCarousel/updateCarousel (antes de qualquer mutação). */
  function validateCarouselRewardIds(value) {
    if (value === undefined || value === null) return { valid: true, ids: undefined };
    if (!Array.isArray(value)) return { valid: false, message: "Lista de recompensas do carrossel inválida." };
    var ids = [];
    for (var i = 0; i < value.length; i++) {
      var id = value[i];
      if (typeof id !== 'string' || !findInternalReward(id)) {
        return { valid: false, message: "Recompensa não encontrada (" + String(id) + ")." };
      }
      if (ids.indexOf(id) === -1) ids.push(id);
    }
    return { valid: true, ids: ids };
  }

  /** Define membros e ordem de um carrossel de uma vez (quem saiu fica sem carrossel). */
  function applyCarouselMembers(st, car, ids) {
    var inList = {};
    for (var i = 0; i < ids.length; i++) inList[ids[i]] = true;
    var rewards = st.rewards || [];
    for (var j = 0; j < rewards.length; j++) {
      var r = rewards[j];
      if (inList[r.id]) {
        r.carouselId = car.id;
      } else if (r.carouselId === car.id) {
        r.carouselId = null;
      }
    }
    car.rewardOrder = ids.slice();
    pruneRewardOrders(st);
  }

  /**
   * [LOTE 2] Cria uma nova categoria/carrossel de recompensas.
   *
   * @param {object} carouselData
   * @returns {{ success: boolean, message: string, carousel?: object }}
   */
  function addCarousel(carouselData) {
    if (!carouselData || typeof carouselData !== 'object') {
      return { success: false, message: "Dados do carrossel não informados." };
    }

    var title = typeof carouselData.title === 'string' ? carouselData.title.trim() : '';
    if (!title) {
      return { success: false, message: "Título do carrossel é obrigatório." };
    }
    var idsCheck = validateCarouselRewardIds(carouselData.rewardIds);
    if (!idsCheck.valid) {
      return { success: false, message: idsCheck.message };
    }

    var newId = "car_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);
    var newCar = {
      id: newId,
      title: title,
      description: typeof carouselData.description === 'string' ? carouselData.description.trim() : ''
    };

    if (!Array.isArray(state.carousels)) {
      state.carousels = [];
    }
    state.carousels.push(newCar);

    // Membros e ordem na mesma gravação
    if (idsCheck.ids) {
      applyCarouselMembers(state, newCar, idsCheck.ids);
    }

    // I3: com a loja personalizada, carrossel novo entra no fim da página inicial (se houver espaço)
    var cfg = state.storeConfig;
    if (cfg && Array.isArray(cfg.blocks) && cfg.blocks.length < STORE_MAX_BLOCKS) {
      cfg.blocks.push({
        id: uniqueBlockId(cfg.blocks, 'blk_' + newId),
        type: 'carousel',
        carouselId: newId,
        showTitle: true,
        showDescription: true
      });
    }

    saveState();

    return {
      success: true,
      message: "Carrossel criado com sucesso!",
      carousel: clone(newCar)
    };
  }

  /**
   * [LOTE 2] Atualiza informações de um carrossel existente.
   *
   * @param {string} id
   * @param {object} data
   * @returns {{ success: boolean, message: string, carousel?: object }}
   */
  function updateCarousel(id, data) {
    if (!id) {
      return { success: false, message: "ID do carrossel não informado." };
    }
    if (!data || typeof data !== 'object') {
      return { success: false, message: "Dados para atualização não informados." };
    }

    var car = null;
    if (Array.isArray(state.carousels)) {
      for (var i = 0; i < state.carousels.length; i++) {
        if (state.carousels[i].id === id) {
          car = state.carousels[i];
          break;
        }
      }
    }

    if (!car) {
      return { success: false, message: "Carrossel não encontrado." };
    }

    // Valida tudo antes de alterar qualquer coisa
    var title = null;
    if (data.title !== undefined) {
      title = typeof data.title === 'string' ? data.title.trim() : '';
      if (!title) {
        return { success: false, message: "Título do carrossel é obrigatório." };
      }
    }
    var idsCheck = validateCarouselRewardIds(data.rewardIds);
    if (!idsCheck.valid) {
      return { success: false, message: idsCheck.message };
    }

    if (title !== null) {
      car.title = title;
    }
    if (data.description !== undefined) {
      car.description = typeof data.description === 'string' ? data.description.trim() : '';
    }
    // Membros e ordem na mesma gravação
    if (idsCheck.ids) {
      applyCarouselMembers(state, car, idsCheck.ids);
    }

    saveState();

    return {
      success: true,
      message: "Carrossel atualizado com sucesso!",
      carousel: clone(car)
    };
  }

  /**
   * [LOTE 2] Remove uma categoria/carrossel do sistema.
   * Desvincula as recompensas associadas (carouselId = null), conforme regra da origem (app.js ~L1778).
   *
   * @param {string} id
   * @returns {{ success: boolean, message: string }}
   */
  function deleteCarousel(id) {
    if (!id) {
      return { success: false, message: "ID do carrossel não informado." };
    }

    var idx = -1;
    if (Array.isArray(state.carousels)) {
      for (var i = 0; i < state.carousels.length; i++) {
        if (state.carousels[i].id === id) {
          idx = i;
          break;
        }
      }
    }

    if (idx === -1) {
      return { success: false, message: "Carrossel não encontrado." };
    }

    state.carousels.splice(idx, 1);

    // Desvincula recompensas associadas
    if (Array.isArray(state.rewards)) {
      for (var j = 0; j < state.rewards.length; j++) {
        if (state.rewards[j].carouselId === id) {
          state.rewards[j].carouselId = null;
        }
      }
    }

    // I1: nenhum bloco da página inicial pode apontar para carrossel inexistente
    if (state.storeConfig && Array.isArray(state.storeConfig.blocks)) {
      state.storeConfig.blocks = state.storeConfig.blocks.filter(function (b) {
        return !(b && b.type === 'carousel' && b.carouselId === id);
      });
    }

    saveState();

    return {
      success: true,
      message: "Carrossel excluído com sucesso! Recompensas associadas foram desvinculadas."
    };
  }

  /**
   * [LOTE 2] Reordena os carrosséis na exibição ('up' ou 'down').
   *
   * @param {string} id
   * @param {'up'|'down'} direction
   * @returns {{ success: boolean, message: string, carousels?: Array<object> }}
   */
  function moveCarousel(id, direction) {
    if (!id) {
      return { success: false, message: "ID do carrossel não informado." };
    }
    if (direction !== 'up' && direction !== 'down') {
      return { success: false, message: "Direção inválida. Use 'up' ou 'down'." };
    }

    var carousels = state.carousels || [];
    var index = -1;
    for (var i = 0; i < carousels.length; i++) {
      if (carousels[i].id === id) {
        index = i;
        break;
      }
    }

    if (index === -1) {
      return { success: false, message: "Carrossel não encontrado." };
    }

    var targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= carousels.length) {
      return { success: false, message: "Carrossel já está no limite da ordenação." };
    }

    var temp = carousels[index];
    carousels[index] = carousels[targetIndex];
    carousels[targetIndex] = temp;

    // I2: a ordem dos blocos carrossel acompanha a ordem dos carrosséis
    if (state.storeConfig) {
      syncCarouselBlocksOrder(state.storeConfig, carousels);
    }

    saveState();

    return {
      success: true,
      message: "Ordem do carrossel alterada com sucesso!",
      carousels: clone(carousels)
    };
  }

  // =========================================================================
  // LOTE 4 - PONTUAÇÕES, GAMIFICAÇÃO, EMBLEMAS E RESET (IMPLEMENTADO)
  // =========================================================================

  /**
   * [LOTE 4] Atualiza a quantidade de pontos concedida por uma atividade.
   * Valida: inteiro >= 0.
   *
   * @param {string} activityId
   * @param {number} newPoints
   * @returns {{ success: boolean, message: string, activity?: object }}
   */
  function updateActivityPoints(activityId, newPoints) {
    if (!activityId) {
      return { success: false, message: "ID da atividade não informado." };
    }

    var pts = parseInt(newPoints, 10);
    if (isNaN(pts) || pts < 0) {
      return { success: false, message: "Pontuação deve ser um número inteiro maior ou igual a zero." };
    }

    var activities = state.activities || [];
    var act = null;
    for (var i = 0; i < activities.length; i++) {
      if (activities[i].id === activityId) {
        act = activities[i];
        break;
      }
    }

    if (!act) {
      return { success: false, message: "Atividade não encontrada." };
    }

    act.points = pts;
    saveState();

    return {
      success: true,
      message: "Pontuação da atividade atualizada com sucesso!",
      activity: clone(act)
    };
  }

  /**
   * [LOTE 4] Habilita ou desabilita as funções de gamificação no tenant.
   *
   * @param {boolean} enabled
   * @returns {{ success: boolean, message: string, enabled?: boolean }}
   */
  function setGamificationEnabled(enabled) {
    state.gamificationEnabled = !!enabled;
    saveState();

    return {
      success: true,
      message: "Gamificação " + (state.gamificationEnabled ? "ativada" : "desativada") + " com sucesso!",
      enabled: state.gamificationEnabled
    };
  }

  /**
   * [LOTE 4] Retorna se a gamificação está habilitada no tenant.
   * @returns {boolean}
   */
  function getGamificationEnabled() {
    return state.gamificationEnabled !== undefined ? !!state.gamificationEnabled : true;
  }

  /**
   * [LOTE 4] Retorna cópia profunda da lista de emblemas cadastrados no sistema.
   * @returns {Array<object>}
   */
  function getBadges() {
    return clone(state.badges || []);
  }

  /**
   * [LOTE 4] Retorna a galeria de emblemas com status de desbloqueio e progresso calculados
   * com base no lifetimePoints histórico do usuário.
   *
   * @returns {Array<object>}
   */
  function getBadgesWithStatus() {
    var lifetime = (state.user && typeof state.user.lifetimePoints === 'number') ? state.user.lifetimePoints : 0;
    var badges = state.badges || [];

    return badges.map(function (b) {
      var minPoints = typeof b.minPoints === 'number' && b.minPoints > 0 ? b.minPoints : 1;
      var isUnlocked = lifetime >= minPoints;
      var progress = Math.min(100, Math.round((lifetime / minPoints) * 100));
      var pointsRemaining = Math.max(0, minPoints - lifetime);

      return {
        id: b.id,
        name: b.name,
        description: b.description || '',
        minPoints: b.minPoints,
        icon: b.icon,
        isUnlocked: isUnlocked,
        progress: progress,
        pointsRemaining: pointsRemaining
      };
    });
  }

  /**
   * [LOTE 4] Cadastra um novo emblema por pontuação histórica.
   * Valida: nome obrigatório; minPoints inteiro >= 0; ícone com limite de ~300 KB (ou emoji).
   *
   * @param {object} badgeData
   * @returns {{ success: boolean, message: string, badge?: object }}
   */
  function addBadge(badgeData) {
    if (!badgeData || typeof badgeData !== 'object') {
      return { success: false, message: "Dados do emblema não informados." };
    }

    var name = typeof badgeData.name === 'string' ? badgeData.name.trim() : '';
    if (!name) {
      return { success: false, message: "Nome do emblema é obrigatório." };
    }

    var minPoints = parseInt(badgeData.minPoints, 10);
    if (isNaN(minPoints) || minPoints < 0) {
      return { success: false, message: "Pontuação mínima deve ser um número inteiro maior ou igual a zero." };
    }

    var icon = '🏅';
    if (badgeData.icon && typeof badgeData.icon === 'string') {
      var iconCheck = validateImageString(badgeData.icon, true);
      if (!iconCheck.valid) {
        return { success: false, message: iconCheck.message };
      }
      icon = iconCheck.value;
    }

    var newId = "badge_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);
    var newBadge = {
      id: newId,
      name: name,
      minPoints: minPoints,
      icon: icon,
      description: typeof badgeData.description === 'string' ? badgeData.description.trim() : ''
    };

    if (!Array.isArray(state.badges)) {
      state.badges = [];
    }
    state.badges.push(newBadge);

    saveState();

    return {
      success: true,
      message: "Emblema criado com sucesso!",
      badge: clone(newBadge)
    };
  }

  /**
   * [LOTE 4] Atualiza um emblema existente.
   *
   * @param {string} id
   * @param {object} data
   * @returns {{ success: boolean, message: string, badge?: object }}
   */
  function updateBadge(id, data) {
    if (!id) {
      return { success: false, message: "ID do emblema não informado." };
    }
    if (!data || typeof data !== 'object') {
      return { success: false, message: "Dados para atualização não informados." };
    }

    var badge = null;
    if (Array.isArray(state.badges)) {
      for (var i = 0; i < state.badges.length; i++) {
        if (state.badges[i].id === id) {
          badge = state.badges[i];
          break;
        }
      }
    }

    if (!badge) {
      return { success: false, message: "Emblema não encontrado." };
    }

    if (data.name !== undefined) {
      var name = typeof data.name === 'string' ? data.name.trim() : '';
      if (!name) {
        return { success: false, message: "Nome do emblema é obrigatório." };
      }
      badge.name = name;
    }

    if (data.description !== undefined) {
      badge.description = typeof data.description === 'string' ? data.description.trim() : '';
    }

    if (data.minPoints !== undefined) {
      var minPoints = parseInt(data.minPoints, 10);
      if (isNaN(minPoints) || minPoints < 0) {
        return { success: false, message: "Pontuação mínima deve ser um número inteiro maior ou igual a zero." };
      }
      badge.minPoints = minPoints;
    }

    if (data.icon !== undefined && data.icon) {
      var iconCheck = validateImageString(data.icon, true);
      if (!iconCheck.valid) {
        return { success: false, message: iconCheck.message };
      }
      badge.icon = iconCheck.value;
    }

    saveState();

    return {
      success: true,
      message: "Emblema atualizado com sucesso!",
      badge: clone(badge)
    };
  }

  /**
   * [LOTE 4] Remove um emblema do sistema.
   *
   * @param {string} id
   * @returns {{ success: boolean, message: string }}
   */
  function deleteBadge(id) {
    if (!id) {
      return { success: false, message: "ID do emblema não informado." };
    }

    var idx = -1;
    if (Array.isArray(state.badges)) {
      for (var i = 0; i < state.badges.length; i++) {
        if (state.badges[i].id === id) {
          idx = i;
          break;
        }
      }
    }

    if (idx === -1) {
      return { success: false, message: "Emblema não encontrado." };
    }

    state.badges.splice(idx, 1);
    saveState();

    return {
      success: true,
      message: "Emblema excluído com sucesso!"
    };
  }

  /**
   * [LOTE 4] Executa reset administrativo de pontuação do usuário (geral ou por alvo).
   * Regras:
   * - lifetimePoints NUNCA diminui
   * - availableBalance nunca fica negativo (< 0)
   * - scope 'geral': zera availableBalance e zera todos os scoresData
   * - scope por tipo de ação: abate os pontos daquela ação do availableBalance e zera apenas aquele tipo no scoresData
   * - Registra entrada em resetLogs e transação de DEBITO no ledger
   *
   * @param {'geral'|string} scope
   * @param {string} [reason]
   * @param {string} [adminName]
   * @returns {{ success: boolean, message: string, log?: object }}
   */
  function performUserReset(scope, reason, adminName, targetUserOrId) {
    if (!scope || typeof scope !== 'string' || !scope.trim()) {
      return { success: false, message: "Escopo de reset é obrigatório (ex: 'geral' ou nome da ação)." };
    }

    var normalizedScope = scope.trim();
    var user = state.user;
    var isExtraUser = false;

    if (targetUserOrId) {
      var targetId = typeof targetUserOrId === 'string' ? targetUserOrId : (targetUserOrId.id || targetUserOrId.email || targetUserOrId.name);
      if (targetId && targetId !== state.user.id && targetId !== state.user.email && targetId !== state.user.name) {
        if (Array.isArray(state.extraUsers)) {
          var found = state.extraUsers.find(function (u) {
            return u.id === targetId || u.email === targetId || u.name === targetId;
          });
          if (found) {
            user = found;
            isExtraUser = true;
          }
        }
      }
    }

    var pointsBefore = user.availableBalance;
    var pointsToDeduct = 0;
    var scopeLabel = "Geral (Todos os Pontos)";
    var scopeType = "GERAL";

    if (normalizedScope.toLowerCase() === 'geral') {
      pointsToDeduct = pointsBefore;
      user.availableBalance = 0;
      if (!isExtraUser && Array.isArray(state.scoresData)) {
        state.scoresData.forEach(function (s) { s.pontosTotais = 0; });
      }
    } else {
      scopeType = "ALVO";
      var targetScore = null;
      if (!isExtraUser && Array.isArray(state.scoresData)) {
        targetScore = state.scoresData.find(function (s) { return s.tipo === normalizedScope; });
      }

      if (targetScore) {
        pointsToDeduct = targetScore.pontosTotais || 0;
        targetScore.pontosTotais = 0;
        scopeLabel = targetScore.tipo;
        user.availableBalance = Math.max(0, user.availableBalance - pointsToDeduct);
      } else {
        // Alvo genérico especificado
        scopeLabel = normalizedScope;
        pointsToDeduct = Math.min(500, user.availableBalance);
        user.availableBalance = Math.max(0, user.availableBalance - pointsToDeduct);
      }
    }

    var pointsAfter = user.availableBalance;
    var dt = formatDateTime(new Date());

    var newLog = {
      id: "rst_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      date: dt.dateFull,
      adminName: adminName || "Administrador",
      targetUser: user.name || "Luiz Felipe",
      targetUserEmail: user.email || "luiz.felipe@lector.com.br",
      resetScope: scopeLabel,
      scopeType: scopeType,
      pointsBefore: pointsBefore,
      pointsReset: pointsToDeduct,
      pointsAfter: pointsAfter,
      reason: reason || "Reset manual executado pelo administrador"
    };

    if (!Array.isArray(state.resetLogs)) {
      state.resetLogs = [];
    }
    state.resetLogs.unshift(newLog);

    if (!isExtraUser) {
      // Registra no ledger contábil para rastreabilidade e auditoria
      var newTx = {
        id: "tx_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
        date: dt.dateFull,
        type: "DEBITO",
        source: "Reset Admin: " + scopeLabel,
        description: reason ? "Reset de pontuação: " + reason : "Reset de pontuação (" + scopeLabel + ")",
        points: -pointsToDeduct,
        balanceAfter: pointsAfter
      };

      if (!Array.isArray(state.ledger)) {
        state.ledger = [];
      }
      state.ledger.unshift(newTx);
    }

    saveState();

    return {
      success: true,
      message: "Reset executado com sucesso! -" + pointsToDeduct.toLocaleString('pt-BR') + " pontos deduzidos.",
      log: clone(newLog)
    };
  }

  /**
   * [LOTE 4] Retorna cópia profunda dos logs de auditoria de resets executados.
   * @returns {Array<object>}
   */
  function getResetLogs() {
    return clone(state.resetLogs || []);
  }

  // =========================================================================
  // LOTE 3 - RELATÓRIOS E APROVAÇÃO (ESQUELETO)
  // Retornam { success: false, message: "não implementado" } até implementação.
  // =========================================================================

  /**
   * [LOTE 3] Aprova um pedido pendente ou em andamento.
   * @param {string} orderId
   * @param {string} [customStatus]
   * @param {string} [trackingInfo]
   * @returns {{ success: boolean, message: string, order?: object }}
   */
  function approveOrder(orderId, customStatus, trackingInfo) {
    var orders = state.orders || [];
    var order = null;
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === orderId) {
        order = orders[i];
        break;
      }
    }
    if (!order) return { success: false, message: "Pedido não localizado." };

    order.status = "CONCLUIDO";
    order.validatedAt = new Date().toISOString();
    
    // Create timeline event
    if (!order.timeline) order.timeline = [];
    
    var newStatus = customStatus || 'Aprovado pelo administrador';
    var newInfo = trackingInfo || '';
    
    // Avoid exact duplicates if clicked multiple times accidentally
    var lastEvent = order.timeline[order.timeline.length - 1];
    if (!lastEvent || lastEvent.status !== newStatus || lastEvent.info !== newInfo) {
      order.timeline.push({ 
          status: newStatus,
          info: newInfo,
          date: new Date().toLocaleString('pt-BR') 
      });
    }

    saveState();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('lojaestado'));
    }
    return { success: true, message: "Pedido aprovado com sucesso!", order: order };
  }

  /**
   * [LOTE 3] Estorna um pedido (devolve saldo ao usuário e repõe estoque do brinde).
   * @param {string} orderId
   * @param {string} [reason]
   * @returns {{ success: boolean, message: string, order?: object }}
   */
  function refundOrder(orderId, reason) {
    var orders = state.orders || [];
    var order = null;
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === orderId) {
        order = orders[i];
        break;
      }
    }
    if (!order) return { success: false, message: "Pedido não localizado." };
    if (order.status === "ESTORNADO") return { success: false, message: "Este pedido já foi estornado." };

    // Estorno de saldo
    if (state.user && (!order.userEmail || order.userEmail === state.user.email)) {
      state.user.availableBalance = (state.user.availableBalance || 0) + (order.costAtRedemption || 0);
      state.user.totalRedeemed = Math.max(0, (state.user.totalRedeemed || 0) - (order.costAtRedemption || 0));
    } else {
      var foundExtra = false;
      if (Array.isArray(state.extraUsers)) {
        for (var k = 0; k < state.extraUsers.length; k++) {
          if (state.extraUsers[k].email === order.userEmail) {
            state.extraUsers[k].availableBalance = (state.extraUsers[k].availableBalance || 0) + (order.costAtRedemption || 0);
            state.extraUsers[k].totalRedeemed = Math.max(0, (state.extraUsers[k].totalRedeemed || 0) - (order.costAtRedemption || 0));
            foundExtra = true;
            break;
          }
        }
      }
      if (!foundExtra && state.user) {
        state.user.availableBalance = (state.user.availableBalance || 0) + (order.costAtRedemption || 0);
        state.user.totalRedeemed = Math.max(0, (state.user.totalRedeemed || 0) - (order.costAtRedemption || 0));
      }
    }

    // Repõe estoque
    if (state.rewards) {
      for (var j = 0; j < state.rewards.length; j++) {
        if (state.rewards[j].id === order.rewardId && state.rewards[j].stock < 900) {
          state.rewards[j].stock += 1;
        }
      }
    }

    order.status = "ESTORNADO";
    order.refundReason = reason || "Cancelado pelo administrador";
    
    // Create timeline event
    if (!order.timeline) order.timeline = [];
    order.timeline.push({ 
        status: 'Pedido cancelado/recusado',
        info: order.refundReason,
        date: new Date().toLocaleString('pt-BR') 
    });

    saveState();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('lojaestado'));
    }
    return { success: true, message: "Pedido estornado com sucesso!", order: order };
  }

  /**
   * [LOTE 3] Atualiza o status de um pedido diretamente.
   * @param {string} orderId
   * @param {string} status
   * @returns {{ success: boolean, message: string, order?: object }}
   */
  function updateOrderStatus(orderId, status) {
    var orders = state.orders || [];
    var order = null;
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === orderId) {
        order = orders[i];
        break;
      }
    }
    if (!order) return { success: false, message: "Pedido não localizado." };
    order.status = status;
    
    // Create timeline event
    if (!order.timeline) order.timeline = [];
    order.timeline.push({ 
        status: status,
        info: '',
        date: new Date().toLocaleString('pt-BR') 
    });

    saveState();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('lojaestado'));
    }
    return { success: true, message: "Status atualizado!", order: order };
  }

  /**
   * [LOTE 3] Exporta a tabela de pedidos no formato CSV com separador ';' e BOM UTF-8.
   * @returns {string|object}
   */
  function exportOrdersCsv() {
    return { success: false, message: "não implementado" };
  }

  // =========================================================================
  // PERSONALIZAÇÃO DA LOJA (storeConfig)
  // Uma única loja. state.storeConfig === null = loja padrão (não personalizada).
  // Blocos carrossel só referenciam a entidade carrossel (fonte única de título,
  // descrição e membros). Invariantes mantidos pelo módulo:
  //   I1 - todo bloco carrossel aponta para um carrossel existente;
  //   I2 - a ordem dos blocos carrossel é a ordem desses carrosséis em state.carousels;
  //   I3 - carrossel novo (addCarousel) entra no fim da página inicial, se houver espaço.
  // =========================================================================

  function storeFail(message) {
    return { success: false, message: message };
  }

  function escapeHtmlText(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function escapeAttr(value) {
    return escapeHtmlText(value)
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Cor CSS aceita na personalização: hex, função de cor sem parênteses internos
   * (logo sem url(), var() ou calc()) ou nome simples (inclui "transparent").
   * @param {string} value
   * @returns {boolean}
   */
  function isValidColor(value) {
    if (typeof value !== 'string') return false;
    var v = value.trim();
    if (!v || v.length > 60) return false;
    return COLOR_HEX_RE.test(v) || COLOR_FN_RE.test(v) || COLOR_NAME_RE.test(v);
  }

  /** URL que pode entrar em url("...") sem escapar do contexto CSS. */
  function isCssSafeUrl(value) {
    if (typeof value !== 'string' || !value) return false;
    return !/["'()\\\s<>]/.test(value);
  }

  function uniqueBlockId(blocks, preferred) {
    var taken = {};
    for (var i = 0; i < (blocks || []).length; i++) {
      if (blocks[i] && blocks[i].id) taken[blocks[i].id] = true;
    }
    var id = preferred && !taken[preferred] ? preferred : '';
    while (!id || taken[id]) {
      id = 'blk_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
    }
    return id;
  }

  /** I2: as posições ocupadas por blocos carrossel recebem esses blocos na ordem de `carousels`. */
  function syncCarouselBlocksOrder(cfg, carousels) {
    if (!cfg || !Array.isArray(cfg.blocks)) return;
    var byCarousel = {};
    var positions = [];
    for (var i = 0; i < cfg.blocks.length; i++) {
      var b = cfg.blocks[i];
      if (b && b.type === 'carousel') {
        byCarousel[b.carouselId] = b;
        positions.push(i);
      }
    }
    var ordered = [];
    for (var j = 0; j < (carousels || []).length; j++) {
      var car = carousels[j];
      if (car && byCarousel[car.id]) ordered.push(byCarousel[car.id]);
    }
    for (var k = 0; k < positions.length && k < ordered.length; k++) {
      cfg.blocks[positions[k]] = ordered[k];
    }
  }

  // ---- Sanitização do rich text (allowlist; saída reconstruída como string) ----

  function safeHref(raw) {
    if (typeof raw !== 'string') return '';
    var v = raw.trim();
    if (!v || /[\u0000-\u001F\u007F]/.test(v)) return '';
    var lower = v.toLowerCase();
    if (/^https?:/.test(lower) || /^mailto:/.test(lower) || lower.charAt(0) === '/' || lower.charAt(0) === '#') {
      return v;
    }
    return '';
  }

  function safeStyle(raw) {
    if (typeof raw !== 'string' || !raw) return '';
    var out = [];
    var decls = raw.split(';');
    for (var i = 0; i < decls.length; i++) {
      var decl = decls[i];
      var idx = decl.indexOf(':');
      if (idx < 1) continue;
      var prop = decl.slice(0, idx).trim().toLowerCase();
      var val = decl.slice(idx + 1).trim();
      if ((prop === 'color' || prop === 'background-color') && isValidColor(val)) {
        out.push(prop + ': ' + val);
      } else if (prop === 'text-align' && /^(left|right|center|justify)$/i.test(val)) {
        out.push('text-align: ' + val.toLowerCase());
      }
    }
    return out.join('; ');
  }

  function sanitizeChildren(node, depth) {
    var out = '';
    var children = node.childNodes || [];
    for (var i = 0; i < children.length; i++) {
      out += sanitizeNode(children[i], depth);
    }
    return out;
  }

  function sanitizeNode(node, depth) {
    if (!node) return '';
    if (node.nodeType === 3) return escapeHtmlText(node.nodeValue || '');
    if (node.nodeType !== 1) return ''; // comentários e afins
    var tag = String(node.nodeName || '').toLowerCase();
    if (RT_DROP_TAGS[tag]) return '';
    if (depth >= RT_MAX_DEPTH) return escapeHtmlText(node.textContent || '');
    if (!RT_ALLOWED_TAGS[tag]) return sanitizeChildren(node, depth + 1);

    var attrs = '';
    if (tag === 'a') {
      var href = safeHref(node.getAttribute('href'));
      if (href) {
        attrs += ' href="' + escapeAttr(href) + '"';
        if (/^https?:/i.test(href)) attrs += ' target="_blank" rel="noopener noreferrer"';
      }
    }
    var style = safeStyle(node.getAttribute('style'));
    if (style) attrs += ' style="' + escapeAttr(style) + '"';

    if (RT_VOID_TAGS[tag]) return '<' + tag + attrs + '>';
    return '<' + tag + attrs + '>' + sanitizeChildren(node, depth + 1) + '</' + tag + '>';
  }

  /**
   * Sanitiza HTML de rich text por allowlist. Usa um documento inerte (DOMParser:
   * não executa scripts nem carrega recursos) e reconstrói a saída como string.
   * Sem DOMParser (ex.: Node), devolve o texto inteiro escapado.
   * @param {string} html
   * @returns {string}
   */
  function sanitizeRichText(html) {
    if (typeof html !== 'string' || !html) return '';
    var Parser = typeof DOMParser !== 'undefined' ? DOMParser : null;
    if (!Parser) return escapeHtmlText(html);
    var doc = null;
    try {
      doc = new Parser().parseFromString('<!doctype html><html><body>' + html + '</body></html>', 'text/html');
    } catch (e) {
      return escapeHtmlText(html);
    }
    if (!doc || !doc.body) return escapeHtmlText(html);
    return sanitizeChildren(doc.body, 0);
  }

  function richTextHasVisibleText(sanitized) {
    var text = String(sanitized || '')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;|&#160;/g, ' ')
      .trim();
    return text.length > 0;
  }

  // ---- Configuração padrão e carga tolerante ----

  function defaultStoreTheme() {
    return { background: '', cardBackground: '', cardBorder: '', text: '', textSecondary: '', titles: '' };
  }

  function defaultStoreCard() {
    return { showDescription: true, imageFit: 'contain' };
  }

  /** Loja não personalizada: um bloco carrossel por carrossel existente, na ordem atual. */
  function deriveDefaultStoreConfig(carousels) {
    var blocks = [];
    for (var i = 0; i < (carousels || []).length; i++) {
      var c = carousels[i];
      if (c && c.id) {
        blocks.push({ id: 'blk_' + c.id, type: 'carousel', carouselId: c.id, showTitle: true, showDescription: true });
      }
    }
    return {
      customized: false,
      name: '',
      languages: [STORE_DEFAULT_LANGUAGE],
      coverImage: '',
      bannerRatio: '16x9',
      bannerImages: ['/images/banner-plataforma-lector.jpg'],
      theme: defaultStoreTheme(),
      defaultCard: defaultStoreCard(),
      blocks: blocks,
      updatedAt: null
    };
  }

  /** Mesma regra de imagem do save (formato + URL segura para CSS), sem lançar erro. */
  function isLoadableStoreImage(src) {
    return typeof src === 'string' && validateImageString(src, false).valid && isCssSafeUrl(src);
  }

  /**
   * Normaliza o storeConfig vindo do storage. Tolerante: nunca lança e nunca grava;
   * completa chaves ausentes e descarta blocos inválidos.
   */
  function normalizeLoadedStoreConfig(raw, carousels) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

    // Banners prontos antigos (PNGs pesados) → versões leves, inclusive em configurações já salvas.
    try {
      var json = JSON.stringify(raw);
      for (var lb = 0; lb < LEGACY_BANNERS.length; lb++) json = json.split(LEGACY_BANNERS[lb][0]).join(LEGACY_BANNERS[lb][1]);
      raw = JSON.parse(json);
    } catch (e) { /* mantém raw como veio */ }

    var carIds = {};
    for (var c = 0; c < (carousels || []).length; c++) {
      if (carousels[c] && carousels[c].id) carIds[carousels[c].id] = true;
    }

    var theme = defaultStoreTheme();
    var rawTheme = raw.theme && typeof raw.theme === 'object' ? raw.theme : {};
    for (var t = 0; t < STORE_THEME_FIELDS.length; t++) {
      var key = STORE_THEME_FIELDS[t].key;
      var v = rawTheme[key];
      theme[key] = typeof v === 'string' && isValidColor(v) ? v.trim() : '';
    }

    var rawCard = raw.defaultCard && typeof raw.defaultCard === 'object' ? raw.defaultCard : {};
    var languages = Array.isArray(raw.languages)
      ? raw.languages.filter(function (l) { return STORE_LANGUAGES.indexOf(l) !== -1; })
      : [];
    if (!languages.length) languages = [STORE_DEFAULT_LANGUAGE];

    var blocks = [];
    var seenIds = {};
    var seenCars = {};
    var rawBlocks = Array.isArray(raw.blocks) ? raw.blocks : [];
    for (var i = 0; i < rawBlocks.length && blocks.length < STORE_MAX_BLOCKS; i++) {
      var b = rawBlocks[i];
      if (!b || typeof b !== 'object' || typeof b.id !== 'string' || !b.id || seenIds[b.id]) continue;
      if (b.type === 'banner') {
        if (STORE_RATIOS.indexOf(b.ratio) === -1 || !Array.isArray(b.images)) continue;
        var images = b.images.filter(isLoadableStoreImage).slice(0, STORE_MAX_BANNER_IMAGES);
        if (!images.length) continue;
        blocks.push({ id: b.id, type: 'banner', ratio: b.ratio, images: images });
      } else if (b.type === 'carousel') {
        if (!carIds[b.carouselId] || seenCars[b.carouselId]) continue;
        seenCars[b.carouselId] = true;
        blocks.push({ id: b.id, type: 'carousel', carouselId: b.carouselId, showTitle: b.showTitle !== false, showDescription: b.showDescription !== false });
      } else if (b.type === 'richtext') {
        if (typeof b.html !== 'string') continue;
        blocks.push({ id: b.id, type: 'richtext', html: b.html });
      } else {
        continue;
      }
      seenIds[b.id] = true;
    }

    var cover = isLoadableStoreImage(raw.coverImage) ? raw.coverImage : '';
    var bannerRatio = typeof raw.bannerRatio === 'string' && STORE_RATIOS.indexOf(raw.bannerRatio) !== -1 ? raw.bannerRatio : '16x9';
    var bannerImages = [];
    if (Array.isArray(raw.bannerImages)) {
      bannerImages = raw.bannerImages.filter(isLoadableStoreImage).slice(0, STORE_MAX_BANNER_IMAGES);
    }
    if (bannerImages.length === 0 && cover) {
      bannerImages.push(cover);
    }

    return {
      name: typeof raw.name === 'string' ? raw.name.trim().slice(0, STORE_MAX_NAME_CHARS) : '',
      languages: languages,
      coverImage: cover,
      bannerRatio: bannerRatio,
      bannerImages: bannerImages,
      theme: theme,
      defaultCard: {
        showDescription: rawCard.showDescription !== false,
        imageFit: rawCard.imageFit === 'cover' ? 'cover' : 'contain'
      },
      blocks: blocks,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null
    };
  }

  // ---- API pública da personalização ----

  /**
   * Retorna a configuração da loja (cópia). Sempre devolve um objeto:
   * sem personalização salva, devolve o padrão derivado dos carrosséis (customized: false).
   * @returns {object}
   */
  function getStoreConfig() {
    var cfg = state.storeConfig;
    if (!cfg) return deriveDefaultStoreConfig(state.carousels);
    var copy = clone(cfg);
    var bannerImages = Array.isArray(copy.bannerImages) && copy.bannerImages.length
      ? copy.bannerImages
      : (copy.coverImage ? [copy.coverImage] : ['/images/banner-plataforma-lector.jpg']);
    return {
      customized: true,
      name: copy.name || '',
      languages: Array.isArray(copy.languages) && copy.languages.length ? copy.languages : [STORE_DEFAULT_LANGUAGE],
      coverImage: copy.coverImage || bannerImages[0] || '',
      bannerRatio: copy.bannerRatio || '16x9',
      bannerImages: bannerImages,
      theme: Object.assign(defaultStoreTheme(), copy.theme || {}),
      defaultCard: Object.assign(defaultStoreCard(), copy.defaultCard || {}),
      blocks: Array.isArray(copy.blocks) ? copy.blocks : [],
      updatedAt: copy.updatedAt || null
    };
  }

  /** Limites usados pela validação (para a interface não duplicar números). */
  function getStoreConfigLimits() {
    return {
      maxBlocks: STORE_MAX_BLOCKS,
      maxBannerImages: STORE_MAX_BANNER_IMAGES,
      maxImageChars: STORE_MAX_IMAGE_CHARS,
      maxRichTextChars: STORE_MAX_RICHTEXT_CHARS,
      maxConfigChars: STORE_MAX_CONFIG_CHARS,
      maxNameChars: STORE_MAX_NAME_CHARS,
      maxCarouselTitleChars: STORE_MAX_CAROUSEL_TITLE_CHARS,
      maxCarouselDescriptionChars: STORE_MAX_CAROUSEL_DESC_CHARS,
      ratios: STORE_RATIOS.slice(),
      languages: STORE_LANGUAGES.slice()
    };
  }

  /** Valida uma imagem da personalização (capa ou banner). */
  function validateStoreImage(value, label) {
    var check = validateImageString(value, false);
    if (!check.valid) return { valid: false, message: label + ': ' + check.message };
    if (!isCssSafeUrl(check.value)) {
      return { valid: false, message: label + ': a imagem contém caracteres não permitidos (aspas, parênteses ou espaços).' };
    }
    return { valid: true, value: check.value };
  }

  /**
   * Substitui a personalização inteira da loja. Tudo ou nada: ao primeiro erro de
   * validação, ou se o navegador recusar a escrita (cota), nada é alterado.
   * Blocos carrossel podem trazer `carousel` (rascunho com título, descrição e
   * rewardIds) para criar/atualizar o carrossel na mesma transação.
   *
   * @param {object} input
   * @returns {{ success: boolean, message: string, config?: object }}
   */
  function saveStoreConfig(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return storeFail("Configuração da loja não informada.");
    }

    // Nome
    if (input.name !== undefined && input.name !== null && typeof input.name !== 'string') {
      return storeFail("Nome da loja inválido.");
    }
    var name = typeof input.name === 'string' ? input.name.trim() : '';
    if (name.length > STORE_MAX_NAME_CHARS) {
      return storeFail("O nome da loja pode ter no máximo " + STORE_MAX_NAME_CHARS + " caracteres.");
    }

    // Idiomas
    var rawLangs = input.languages === undefined || input.languages === null ? [] : input.languages;
    if (!Array.isArray(rawLangs)) {
      return storeFail("Idiomas inválidos.");
    }
    var languages = [];
    for (var l = 0; l < rawLangs.length; l++) {
      var lang = rawLangs[l];
      if (typeof lang !== 'string' || STORE_LANGUAGES.indexOf(lang) === -1) {
        return storeFail("Idioma não suportado: " + String(lang) + ".");
      }
      if (languages.indexOf(lang) === -1) languages.push(lang);
    }
    if (languages.indexOf(STORE_DEFAULT_LANGUAGE) === -1) languages.unshift(STORE_DEFAULT_LANGUAGE);

    // Capa e Banner (mesmo padrão da vitrine)
    var cover = input.coverImage === undefined || input.coverImage === null ? '' : input.coverImage;
    if (typeof cover !== 'string') {
      return storeFail("Imagem de capa inválida.");
    }
    cover = cover.trim();
    if (cover) {
      var coverCheck = validateStoreImage(cover, "Imagem de capa");
      if (!coverCheck.valid) return storeFail(coverCheck.message);
      cover = coverCheck.value;
    }

    var bannerRatio = input.bannerRatio;
    if (bannerRatio !== undefined && bannerRatio !== null && bannerRatio !== '') {
      if (typeof bannerRatio !== 'string' || STORE_RATIOS.indexOf(bannerRatio) === -1) {
        return storeFail("Proporção do banner inválida.");
      }
    } else {
      bannerRatio = '16x9';
    }

    var bannerImages = [];
    var rawBannerImgs = input.bannerImages;
    if (Array.isArray(rawBannerImgs)) {
      for (var bi = 0; bi < rawBannerImgs.length; bi++) {
        if (typeof rawBannerImgs[bi] === 'string' && rawBannerImgs[bi].trim()) {
          var bCheck = validateStoreImage(rawBannerImgs[bi], "Banner da loja");
          if (!bCheck.valid) return storeFail(bCheck.message);
          bannerImages.push(bCheck.value);
        }
      }
    }
    if (bannerImages.length === 0 && cover) {
      bannerImages.push(cover);
    }
    if (!cover && bannerImages.length > 0) {
      cover = bannerImages[0];
    }

    // Cores
    var rawTheme = input.theme === undefined || input.theme === null ? {} : input.theme;
    if (typeof rawTheme !== 'object' || Array.isArray(rawTheme)) {
      return storeFail("Cores da loja inválidas.");
    }
    var theme = defaultStoreTheme();
    for (var t = 0; t < STORE_THEME_FIELDS.length; t++) {
      var field = STORE_THEME_FIELDS[t];
      var color = rawTheme[field.key];
      if (color === undefined || color === null) color = '';
      if (typeof color !== 'string') return storeFail(field.label + " inválida.");
      color = color.trim();
      if (color && !isValidColor(color)) return storeFail(field.label + " inválida.");
      theme[field.key] = color;
    }

    // Cartão padrão
    var rawCard = input.defaultCard === undefined || input.defaultCard === null ? {} : input.defaultCard;
    if (typeof rawCard !== 'object' || Array.isArray(rawCard)) {
      return storeFail("Configuração do cartão padrão inválida.");
    }
    if (rawCard.showDescription !== undefined && typeof rawCard.showDescription !== 'boolean') {
      return storeFail("Opção \"Mostrar descrição\" do cartão padrão inválida.");
    }
    if (rawCard.imageFit !== undefined && rawCard.imageFit !== 'contain' && rawCard.imageFit !== 'cover') {
      return storeFail("Ajuste da imagem do cartão padrão inválido.");
    }
    var defaultCard = {
      showDescription: rawCard.showDescription !== false,
      imageFit: rawCard.imageFit === 'cover' ? 'cover' : 'contain'
    };

    // Blocos
    var rawBlocks = input.blocks === undefined || input.blocks === null ? [] : input.blocks;
    if (!Array.isArray(rawBlocks)) {
      return storeFail("Itens da loja inválidos.");
    }
    if (rawBlocks.length > STORE_MAX_BLOCKS) {
      return storeFail("A loja pode ter no máximo " + STORE_MAX_BLOCKS + " itens.");
    }

    var carouselById = {};
    for (var ci = 0; ci < (state.carousels || []).length; ci++) {
      carouselById[state.carousels[ci].id] = state.carousels[ci];
    }
    var rewardById = {};
    for (var ri = 0; ri < (state.rewards || []).length; ri++) {
      rewardById[state.rewards[ri].id] = state.rewards[ri];
    }

    var blocks = [];
    var usedIds = {};
    var referencedCarousels = {};
    var draftRewardOwner = {};

    for (var i = 0; i < rawBlocks.length; i++) {
      var b = rawBlocks[i];
      var pos = "Item " + (i + 1);
      if (!b || typeof b !== 'object' || Array.isArray(b)) {
        return storeFail(pos + " inválido.");
      }

      var id = typeof b.id === 'string' ? b.id.trim() : '';
      if (id && usedIds[id]) {
        return storeFail("Itens com identificador repetido: " + id + ".");
      }

      if (b.type === 'banner') {
        if (STORE_RATIOS.indexOf(b.ratio) === -1) {
          return storeFail(pos + ": proporção de banner inválida.");
        }
        if (!Array.isArray(b.images) || b.images.length < 1 || b.images.length > STORE_MAX_BANNER_IMAGES) {
          return storeFail(pos + ": o banner precisa ter de 1 a " + STORE_MAX_BANNER_IMAGES + " imagens.");
        }
        var images = [];
        for (var im = 0; im < b.images.length; im++) {
          if (typeof b.images[im] !== 'string') return storeFail(pos + ": imagem do banner inválida.");
          var imgCheck = validateStoreImage(b.images[im], pos + " (banner)");
          if (!imgCheck.valid) return storeFail(imgCheck.message);
          images.push(imgCheck.value);
        }
        blocks.push({ id: id, type: 'banner', ratio: b.ratio, images: images });

      } else if (b.type === 'carousel') {
        var carouselId = typeof b.carouselId === 'string' ? b.carouselId : '';
        var draft = null;

        if (b.carousel !== undefined && b.carousel !== null) {
          var rawDraft = b.carousel;
          if (typeof rawDraft !== 'object' || Array.isArray(rawDraft)) {
            return storeFail(pos + ": dados do carrossel inválidos.");
          }
          var dTitle = typeof rawDraft.title === 'string' ? rawDraft.title.trim() : '';
          if (!dTitle) return storeFail(pos + ": título do carrossel é obrigatório.");
          if (dTitle.length > STORE_MAX_CAROUSEL_TITLE_CHARS) {
            return storeFail(pos + ": o título do carrossel pode ter no máximo " + STORE_MAX_CAROUSEL_TITLE_CHARS + " caracteres.");
          }
          var dDesc = typeof rawDraft.description === 'string' ? rawDraft.description.trim() : '';
          if (dDesc.length > STORE_MAX_CAROUSEL_DESC_CHARS) {
            return storeFail(pos + ": a descrição do carrossel pode ter no máximo " + STORE_MAX_CAROUSEL_DESC_CHARS + " caracteres.");
          }
          var rawIds = rawDraft.rewardIds === undefined || rawDraft.rewardIds === null ? [] : rawDraft.rewardIds;
          if (!Array.isArray(rawIds)) return storeFail(pos + ": lista de recompensas do carrossel inválida.");
          var rewardIds = [];
          for (var rr = 0; rr < rawIds.length; rr++) {
            var rid = rawIds[rr];
            var reward = typeof rid === 'string' ? rewardById[rid] : null;
            if (!reward) return storeFail(pos + ": recompensa não encontrada (" + String(rid) + ").");
            if (rewardIds.indexOf(rid) !== -1) continue;
            if (draftRewardOwner[rid] !== undefined) {
              return storeFail("A recompensa " + reward.name + " está em dois carrosséis.");
            }
            draftRewardOwner[rid] = i;
            rewardIds.push(rid);
          }
          if (carouselId && !carouselById[carouselId]) {
            return storeFail(pos + ": carrossel não encontrado.");
          }
          draft = { title: dTitle, description: dDesc, rewardIds: rewardIds };
        } else if (!carouselId || !carouselById[carouselId]) {
          return storeFail(pos + ": carrossel não encontrado.");
        }

        if (carouselId) {
          if (referencedCarousels[carouselId]) {
            return storeFail("O mesmo carrossel aparece em dois itens da loja.");
          }
          referencedCarousels[carouselId] = true;
        }

        blocks.push({
          id: id,
          type: 'carousel',
          carouselId: carouselId,
          showTitle: b.showTitle !== false,
          showDescription: b.showDescription !== false,
          draft: draft
        });

      } else if (b.type === 'richtext') {
        if (typeof b.html !== 'string') return storeFail(pos + ": conteúdo do Rich Text inválido.");
        var html = sanitizeRichText(b.html);
        if (!richTextHasVisibleText(html)) return storeFail(pos + ": Rich Text vazio.");
        if (html.length > STORE_MAX_RICHTEXT_CHARS) {
          return storeFail(pos + ": o Rich Text passou do limite de " + STORE_MAX_RICHTEXT_CHARS + " caracteres.");
        }
        blocks.push({ id: id, type: 'richtext', html: html });

      } else {
        return storeFail(pos + ": tipo de item inválido (" + String(b.type) + ").");
      }

      if (id) usedIds[id] = true;
    }

    // Ids que faltaram são gerados depois, para não colidir com ids informados mais adiante
    for (var g = 0; g < blocks.length; g++) {
      if (!blocks[g].id) {
        blocks[g].id = uniqueBlockId(blocks, '');
      }
    }

    // ---- Aplicação sobre uma cópia (commit atômico no fim) ----
    var next = clone(state);
    if (!Array.isArray(next.carousels)) next.carousels = [];
    if (!Array.isArray(next.rewards)) next.rewards = [];

    // 1. Cria/atualiza os carrosséis que vieram com rascunho
    var draftCarousels = {};
    var memberOf = {};
    for (var d = 0; d < blocks.length; d++) {
      var blk = blocks[d];
      if (blk.type !== 'carousel' || !blk.draft) continue;
      if (blk.carouselId) {
        for (var nc = 0; nc < next.carousels.length; nc++) {
          if (next.carousels[nc].id === blk.carouselId) {
            next.carousels[nc].title = blk.draft.title;
            next.carousels[nc].description = blk.draft.description;
            next.carousels[nc].rewardOrder = blk.draft.rewardIds.slice();
            break;
          }
        }
      } else {
        var newId = '';
        while (!newId || carouselById[newId]) {
          newId = "car_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
        }
        carouselById[newId] = true;
        next.carousels.push({ id: newId, title: blk.draft.title, description: blk.draft.description, rewardOrder: blk.draft.rewardIds.slice() });
        blk.carouselId = newId;
      }
      draftCarousels[blk.carouselId] = true;
      for (var m = 0; m < blk.draft.rewardIds.length; m++) {
        memberOf[blk.draft.rewardIds[m]] = blk.carouselId;
      }
    }

    // 2. Membros: listados no rascunho entram; os que saíram de um carrossel com rascunho ficam sem carrossel
    for (var nr = 0; nr < next.rewards.length; nr++) {
      var rw = next.rewards[nr];
      if (Object.prototype.hasOwnProperty.call(memberOf, rw.id)) {
        rw.carouselId = memberOf[rw.id];
      } else if (rw.carouselId && draftCarousels[rw.carouselId]) {
        rw.carouselId = null;
      }
    }
    pruneRewardOrders(next);

    // 3. I2: carrosséis referenciados ocupam as mesmas posições, na ordem dos blocos
    var refOrder = [];
    var refSet = {};
    for (var ro = 0; ro < blocks.length; ro++) {
      if (blocks[ro].type === 'carousel') {
        refOrder.push(blocks[ro].carouselId);
        refSet[blocks[ro].carouselId] = true;
      }
    }
    var nextCarById = {};
    for (var nb = 0; nb < next.carousels.length; nb++) {
      nextCarById[next.carousels[nb].id] = next.carousels[nb];
    }
    var cursor = 0;
    for (var p = 0; p < next.carousels.length; p++) {
      if (refSet[next.carousels[p].id]) {
        next.carousels[p] = nextCarById[refOrder[cursor]];
        cursor++;
      }
    }

    // 4. Configuração normalizada (bloco carrossel guarda só a referência)
    next.storeConfig = {
      name: name,
      languages: languages,
      coverImage: cover,
      bannerRatio: bannerRatio,
      bannerImages: bannerImages,
      theme: theme,
      defaultCard: defaultCard,
      blocks: blocks.map(function (x) {
        if (x.type === 'carousel') {
          return { id: x.id, type: 'carousel', carouselId: x.carouselId, showTitle: x.showTitle, showDescription: x.showDescription };
        }
        return x;
      }),
      updatedAt: new Date().toISOString()
    };

    if (JSON.stringify(next.storeConfig).length > STORE_MAX_CONFIG_CHARS) {
      return storeFail("A personalização ficou grande demais para o armazenamento do navegador. Remova imagens ou use arquivos menores.");
    }

    // 5. Commit
    if (!commitState(next)) {
      return storeFail("Não foi possível salvar: o armazenamento do navegador está cheio. Remova imagens ou use arquivos menores.");
    }

    return {
      success: true,
      message: "Loja personalizada com sucesso!",
      config: getStoreConfig()
    };
  }

  /**
   * Volta a loja ao padrão (não personalizada). Não apaga carrosséis nem recompensas.
   * @returns {{ success: boolean, message: string }}
   */
  function resetStoreConfig() {
    var next = clone(state);
    next.storeConfig = null;
    if (!commitState(next)) {
      return storeFail("Não foi possível restaurar: o armazenamento do navegador recusou a gravação.");
    }
    return { success: true, message: "Loja restaurada para o padrão." };
  }

  // =========================================================================
  // AUTO-TESTE (_selfTest)
  // Permite validar todas as regras no console do navegador ou Node.js
  // =========================================================================

  function _selfTest() {
    var backupState = clone(state);
    var backupStorage = readStorageRaw(STORAGE_KEY);
    var results = [];

    function record(name, pass, detail) {
      results.push({ name: name, pass: !!pass, detail: detail || '' });
    }

    try {
      // 1. Reset e valores iniciais
      reset();
      var u0 = getUser();
      var initialPass = (
        u0.lifetimePoints === 5200 &&
        u0.availableBalance === 1250 &&
        u0.totalRedeemed === 3950 &&
        getRewards().length >= 9 &&
        getActivities().length === 10 &&
        getCarousels().length === 3 &&
        getOrders().length === 8
      );
      record("Estado inicial coincide com dados semente (5200 / 1250 / 3950)", initialPass,
        "Lifetime: " + u0.lifetimePoints + ", Saldo: " + u0.availableBalance + ", Resgatado: " + u0.totalRedeemed);

      // 2. Ganho de pontos (addPoints)
      var addRes = addPoints("act_curtir"); // +10 pontos
      var u1 = getUser();
      var addPass = (
        addRes.success === true &&
        addRes.pointsAdded === 10 &&
        addRes.newBalance === 1260 &&
        u1.availableBalance === 1260 &&
        u1.lifetimePoints === 5210 &&
        getLedger()[0].points === 10
      );
      record("addPoints soma saldo e histórico, e registra transação de crédito", addPass,
        "Novo saldo: " + u1.availableBalance + ", Novo lifetime: " + u1.lifetimePoints);

      // 3. Resgate com sucesso (redeem com saldo e estoque suficientes)
      var cad = getRewardById("rew_caderno"); // custo 350, estoque inicial 50
      var initialStock = cad ? cad.stock : 0;
      var redRes = redeem("rew_caderno", { address: "Rua Teste, 100", city: "SP" });
      var u2 = getUser();
      var cadAfter = getRewardById("rew_caderno");
      var redPass = (
        redRes.success === true &&
        redRes.order &&
        typeof redRes.order.id === 'string' &&
        redRes.order.id.indexOf('ped_') === 0 &&
        (redRes.order.status === "EM_ANDAMENTO" || redRes.order.status === "PENDENTE") &&
        u2.availableBalance === (1260 - 350) && // 910
        u2.totalRedeemed === (3950 + 350) &&   // 4300
        u2.lifetimePoints === 5210 &&           // Histórico NUNCA diminui
        cadAfter.stock === (initialStock - 1) &&
        getLedger()[0].points === -350
      );
      record("redeem abate saldo, soma resgatado, baixa estoque e gera pedido ped_<n>", redPass,
        "Saldo restante: " + u2.availableBalance + ", Pedido gerado: " + (redRes.order ? redRes.order.id : 'nenhum'));

      // 4. Resgate com saldo insuficiente
      // Saldo atual = 910. Mochila custa 4500.
      var noBalRes = redeem("rew_mochila");
      var u3 = getUser();
      var noBalPass = (
        noBalRes.success === false &&
        typeof noBalRes.message === 'string' &&
        noBalRes.message.indexOf("Saldo insuficiente") !== -1 &&
        u3.availableBalance === 910
      );
      record("redeem com saldo insuficiente retorna success: false e mensagem amigável", noBalPass,
        noBalRes.message);

      // 5. Resgate com estoque zerado
      // rew_trilha_gratis tem custo 3000 e estoque 0
      state.user.availableBalance = 5000;
      var noStockRes = redeem("rew_trilha_gratis");
      var noStockPass = (
        noStockRes.success === false &&
        typeof noStockRes.message === 'string' &&
        noStockRes.message.indexOf("esgotado") !== -1
      );
      record("redeem com estoque zerado retorna success: false e não abate saldo", noStockPass,
        noStockRes.message);

      // 6. Saldo nunca negativo
      var negPass = state.user.availableBalance >= 0 && u0.availableBalance >= 0;
      record("Garantia de que saldo disponível nunca fica negativo", negPass,
        "Saldo avaliado sempre >= 0");

      // 7. Subscribe e Unsubscribe
      var subCalled = 0;
      var unsub = subscribe(function () {
        subCalled++;
      });
      addPoints("act_comentar"); // +25 pontos
      var subPass1 = subCalled >= 1;
      unsub();
      var countBefore = subCalled;
      addPoints("act_curtir"); // outro evento
      var subPass2 = subCalled === countBefore;
      record("subscribe notifica mutações e unsubscribe cancela notificações", subPass1 && subPass2,
        "Chamadas ouvidas: " + subCalled);

      // 8. Reset volta ao seed exato
      reset();
      var uReset = getUser();
      var resetPass = (
        uReset.lifetimePoints === 5200 &&
        uReset.availableBalance === 1250 &&
        uReset.totalRedeemed === 3950 &&
        getRewards().length >= 9
      );
      record("reset restaura estado aos dados semente padrão", resetPass,
        "Valores após reset: " + uReset.lifetimePoints + " / " + uReset.availableBalance + " / " + uReset.totalRedeemed);

      // 9. Resiliência a JSON corrompido no storage
      writeStorageRaw(STORAGE_KEY, "{ json corrompido inválido ");
      var recoveredState = loadState();
      var corruptPass = (
        recoveredState.user.lifetimePoints === 5200 &&
        recoveredState.user.availableBalance === 1250
      );
      record("JSON corrompido em localStorage cai no seed sem lançar erro", corruptPass,
        "Recuperado com sucesso");

      // ---- Personalização da loja (storeConfig) ----
      // Procura perigo só DENTRO de tags: no Node a saída é texto escapado e pode conter as palavras como texto.
      function hasDangerInTags(html) {
        var tags = String(html || '').match(/<[^>]*>/g) || [];
        for (var ti = 0; ti < tags.length; ti++) {
          var tg = tags[ti];
          if (/^<\s*(script|img)\b/i.test(tg)) return true;
          if (/\son[a-z]+\s*=/i.test(tg)) return true;
          if (/href\s*=\s*["']?\s*javascript/i.test(tg)) return true;
        }
        return false;
      }
      var TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      function carouselInputs(cfg) {
        return cfg.blocks.filter(function (b) { return b.type === 'carousel'; }).map(function (b) {
          return { id: b.id, type: 'carousel', carouselId: b.carouselId, showTitle: b.showTitle, showDescription: b.showDescription };
        });
      }
      function carouselBlockOrder(cfg) {
        return cfg.blocks.filter(function (b) { return b.type === 'carousel'; }).map(function (b) { return b.carouselId; }).join(',');
      }

      // 10. Padrão derivado (loja não personalizada)
      reset();
      var cfg0 = getStoreConfig();
      var themeEmpty = true;
      for (var tk in cfg0.theme) {
        if (cfg0.theme[tk] !== '') themeEmpty = false;
      }
      var defaultPass = (
        cfg0.customized === false &&
        cfg0.blocks.length === 3 &&
        carouselBlockOrder(cfg0) === 'car_fisico,car_voucher,car_conteudo' &&
        themeEmpty
      );
      record("getStoreConfig sem personalização devolve o padrão (3 carrosséis, cores vazias)", defaultPass,
        "Blocos: " + carouselBlockOrder(cfg0));

      // 11. Save válido, sanitização e persistência
      var validInput = {
        name: 'Loja Teste',
        languages: ['pt-BR'],
        coverImage: '',
        theme: { cardBorder: '#ff0000' },
        defaultCard: { showDescription: true, imageFit: 'contain' },
        blocks: [
          { type: 'banner', ratio: '16x9', images: [TINY_PNG] },
          { type: 'richtext', html: '<p onclick="x">ok</p><script>alert(1)</script>' }
        ].concat(carouselInputs(cfg0))
      };
      var saveRes = saveStoreConfig(validInput);
      var cfg1 = getStoreConfig();
      var rtBlock = cfg1.blocks.filter(function (b) { return b.type === 'richtext'; })[0];
      var reloaded = loadState();
      var savePass = (
        saveRes.success === true &&
        saveRes.config && saveRes.config.customized === true &&
        cfg1.theme.cardBorder === '#ff0000' &&
        cfg1.blocks.length === 5 &&
        rtBlock && !hasDangerInTags(rtBlock.html) &&
        reloaded.storeConfig && reloaded.storeConfig.name === 'Loja Teste'
      );
      record("saveStoreConfig grava, sanitiza o rich text e persiste no storage", savePass,
        saveRes.message + (rtBlock ? " | html: " + rtBlock.html : ""));

      // 12. Cor inválida não altera nada (atomicidade)
      var beforeBad = JSON.stringify(getStoreConfig());
      var badInput = clone(validInput);
      badInput.theme = { cardBorder: 'red;background:url(x)' };
      var badRes = saveStoreConfig(badInput);
      var badPass = badRes.success === false && JSON.stringify(getStoreConfig()) === beforeBad;
      record("Cor inválida é recusada e a configuração anterior fica intacta", badPass, badRes.message);

      // 13. Rascunho de carrossel cria a entidade e move a recompensa
      var cfgBefore13 = getStoreConfig();
      var input13 = {
        name: cfgBefore13.name,
        languages: cfgBefore13.languages,
        coverImage: cfgBefore13.coverImage,
        theme: cfgBefore13.theme,
        defaultCard: cfgBefore13.defaultCard,
        blocks: cfgBefore13.blocks.map(function (b) { return clone(b); }).concat([
          { type: 'carousel', showTitle: true, showDescription: false, carousel: { title: 'Novo', description: '', rewardIds: ['rew_caneca'] } }
        ])
      };
      var draftRes = saveStoreConfig(input13);
      var knownIds = { car_fisico: 1, car_voucher: 1, car_conteudo: 1 };
      var newBlock = draftRes.config ? draftRes.config.blocks.filter(function (b) {
        return b.type === 'carousel' && !knownIds[b.carouselId];
      })[0] : null;
      var newCarId = newBlock ? newBlock.carouselId : '';
      var newCar = getCarousels().filter(function (c) { return c.id === newCarId; })[0];
      var draftPass = (
        draftRes.success === true &&
        !!newBlock && newBlock.showDescription === false &&
        !!newCar && newCar.title === 'Novo' &&
        getRewardById('rew_caneca').carouselId === newCarId
      );
      record("Rascunho de carrossel cria o carrossel, move a recompensa e o bloco passa a referenciá-lo", draftPass,
        draftRes.message + " | carrossel: " + newCarId);

      // 14. I1 (exclusão remove o bloco) e I2 (ordem acompanha moveCarousel)
      deleteCarousel(newCarId);
      var cfg14a = getStoreConfig();
      var stillThere = cfg14a.blocks.some(function (b) { return b.type === 'carousel' && b.carouselId === newCarId; });
      moveCarousel('car_voucher', 'up');
      var carOrder = getCarousels().map(function (c) { return c.id; }).join(',');
      var cfg14b = getStoreConfig();
      var invPass = (
        !stillThere &&
        carOrder === 'car_voucher,car_fisico,car_conteudo' &&
        carouselBlockOrder(cfg14b) === carOrder
      );
      record("deleteCarousel remove o bloco (I1) e moveCarousel reordena os blocos (I2)", invPass,
        "Carrosséis: " + carOrder + " | Blocos: " + carouselBlockOrder(cfg14b));

      // 15. Falha de escrita (cota) não altera nada
      var beforeQuota = JSON.stringify(getStoreConfig());
      var quotaInput = clone(validInput);
      quotaInput.name = 'Outro Nome';
      quotaInput.blocks = carouselInputs(getStoreConfig());
      failNextWrite = true;
      var quotaRes = saveStoreConfig(quotaInput);
      var quotaPass = (
        quotaRes.success === false &&
        JSON.stringify(getStoreConfig()) === beforeQuota &&
        loadState().storeConfig.name === 'Loja Teste'
      );
      record("Escrita recusada pelo navegador devolve success: false sem alterar o estado", quotaPass, quotaRes.message);

      // 16. Sanitização de vetores comuns de XSS
      var dirty = sanitizeRichText('<img src=x onerror=alert(1)><a href="javascript:alert(1)">l</a><strong>b</strong>');
      record("sanitizeRichText remove img, atributos on* e href javascript", !hasDangerInTags(dirty), dirty);

      // 17. Restaurar a loja padrão
      var resetRes = resetStoreConfig();
      record("resetStoreConfig volta a loja ao padrão", resetRes.success === true && getStoreConfig().customized === false,
        resetRes.message);

      // ---- Ordem das recompensas no carrossel (rewardOrder) ----
      function idsOf(list) {
        return list.map(function (r) { return r.id; }).join(',');
      }
      function carouselById(id) {
        return getCarousels().filter(function (c) { return c.id === id; })[0] || null;
      }
      function countNotifications(fn) {
        var calls = 0;
        var off = subscribe(function () { calls++; });
        var out;
        try {
          out = fn();
        } finally {
          off();
        }
        return { result: out, calls: calls };
      }

      // 18. Reordenar membros com uma única gravação
      reset();
      var fisicoIds = getCarouselRewards('car_fisico').map(function (r) { return r.id; });
      var reversed = fisicoIds.slice().reverse();
      var run18 = countNotifications(function () { return updateCarousel('car_fisico', { rewardIds: reversed }); });
      var car18 = carouselById('car_fisico');
      var orderPass = (
        run18.result.success === true &&
        run18.calls === 1 &&
        idsOf(getCarouselRewards('car_fisico')) === reversed.join(',') &&
        car18 && (car18.rewardOrder || []).join(',') === reversed.join(',')
      );
      record("updateCarousel com rewardIds reordena em uma única gravação", orderPass,
        "Notificações: " + run18.calls + " | Ordem: " + idsOf(getCarouselRewards('car_fisico')));

      // 19. Membros via rewardIds (entra, sai) e validação atômica
      var voucherIds = getCarouselRewards('car_voucher').map(function (r) { return r.id; });
      updateCarousel('car_voucher', { rewardIds: voucherIds });
      var movedIn = voucherIds[0];
      var currentFisico = getCarouselRewards('car_fisico').map(function (r) { return r.id; });
      var omitted = currentFisico[currentFisico.length - 1];
      var newFisico = currentFisico.slice(0, -1).concat([movedIn]);
      var res19 = updateCarousel('car_fisico', { rewardIds: newFisico });
      var voucherOrder = (carouselById('car_voucher').rewardOrder || []);
      var beforeBad19 = JSON.stringify(getRewards()) + JSON.stringify(getCarousels());
      var bad19 = updateCarousel('car_fisico', { rewardIds: [newFisico[0], 'nao_existe'] });
      var afterBad19 = JSON.stringify(getRewards()) + JSON.stringify(getCarousels());
      var membersPass = (
        res19.success === true &&
        getRewardById(movedIn).carouselId === 'car_fisico' &&
        voucherOrder.indexOf(movedIn) === -1 &&
        getRewardById(omitted).carouselId === null &&
        bad19.success === false &&
        beforeBad19 === afterBad19
      );
      record("rewardIds move recompensas entre carrosséis e lista inválida não altera nada", membersPass,
        "Entrou: " + movedIn + ", saiu: " + omitted + " | inválido: " + bad19.message);

      // 20. Recompensa fora da ordem vai para o fim; addCarousel grava uma vez só
      updateReward(omitted, { carouselId: 'car_voucher' });
      var voucherNow = getCarouselRewards('car_voucher');
      var lastIsMoved = voucherNow.length > 0 && voucherNow[voucherNow.length - 1].id === omitted;
      var pair = [newFisico[1], newFisico[0]];
      var run20 = countNotifications(function () { return addCarousel({ title: 'T', rewardIds: pair }); });
      var newCarId20 = run20.result.carousel ? run20.result.carousel.id : '';
      var addPass = (
        lastIsMoved &&
        run20.result.success === true &&
        run20.calls === 1 &&
        idsOf(getCarouselRewards(newCarId20)) === pair.join(',')
      );
      record("Recompensa movida entra no fim e addCarousel com rewardIds grava uma vez", addPass,
        "Notificações: " + run20.calls + " | Ordem nova: " + idsOf(getCarouselRewards(newCarId20)));

      // 21. saveStoreConfig grava a ordem do rascunho; loadState preserva e normaliza
      var cfg21 = getStoreConfig();
      var fisicoNow = getCarouselRewards('car_fisico').map(function (r) { return r.id; });
      var swapped = fisicoNow.length > 1 ? [fisicoNow[1], fisicoNow[0]].concat(fisicoNow.slice(2)) : fisicoNow.slice();
      var fisicoCar = carouselById('car_fisico');
      var input21 = {
        name: '',
        languages: ['pt-BR'],
        coverImage: '',
        theme: {},
        defaultCard: {},
        blocks: cfg21.blocks.map(function (b) {
          if (b.type === 'carousel' && b.carouselId === 'car_fisico') {
            return {
              id: b.id, type: 'carousel', carouselId: b.carouselId, showTitle: true, showDescription: true,
              carousel: { title: fisicoCar.title, description: fisicoCar.description || '', rewardIds: swapped }
            };
          }
          return b;
        })
      };
      var res21 = saveStoreConfig(input21);
      var savedOrder = (carouselById('car_fisico').rewardOrder || []).join(',');
      var reloadedCar = loadState().carousels.filter(function (c) { return c.id === 'car_fisico'; })[0];
      var raw21 = JSON.parse(readStorageRaw(STORAGE_KEY));
      raw21.carousels[0].rewardOrder = 'x';
      raw21.carousels[1].rewardOrder = [1, 'a', 'a'];
      writeStorageRaw(STORAGE_KEY, JSON.stringify(raw21));
      var normalized = loadState();
      var persistPass = (
        res21.success === true &&
        savedOrder === swapped.join(',') &&
        reloadedCar && (reloadedCar.rewardOrder || []).join(',') === swapped.join(',') &&
        !Object.prototype.hasOwnProperty.call(normalized.carousels[0], 'rewardOrder') &&
        JSON.stringify(normalized.carousels[1].rewardOrder) === JSON.stringify(['a'])
      );
      record("saveStoreConfig grava a ordem do rascunho e loadState preserva/normaliza rewardOrder", persistPass,
        res21.message + " | ordem salva: " + savedOrder);

      // 22. Carga vinda de outra aba (evento storage) não regrava o storage
      var raw22 = JSON.parse(readStorageRaw(STORAGE_KEY));
      raw22.schemaVersion = 1;
      var text22 = JSON.stringify(raw22);
      writeStorageRaw(STORAGE_KEY, text22);
      loadState(true);
      var untouched = readStorageRaw(STORAGE_KEY) === text22;
      loadState();
      var migrated = JSON.parse(readStorageRaw(STORAGE_KEY)).schemaVersion === CURRENT_SCHEMA_VERSION;
      record("loadState vindo do evento storage não regrava; carga normal continua migrando", untouched && migrated,
        "Sem regravar: " + untouched + " | Migrou: " + migrated);

    } finally {
      failNextWrite = false;
      // Restaura o estado e o storage para não poluir o ambiente real
      state = backupState;
      if (backupStorage !== null && backupStorage !== undefined) {
        writeStorageRaw(STORAGE_KEY, backupStorage);
      } else {
        removeStorageRaw(STORAGE_KEY);
      }
    }

    var passedCount = 0;
    for (var j = 0; j < results.length; j++) {
      if (results[j].pass) passedCount++;
    }

    var allPassed = passedCount === results.length;

    if (typeof console !== 'undefined' && console.group) {
      console.group("[LojaRecompensas._selfTest] Resultado: " + (allPassed ? "PASSOU" : "FALHOU") + " (" + passedCount + "/" + results.length + ")");
      for (var k = 0; k < results.length; k++) {
        var r = results[k];
        var icon = r.pass ? "✅" : "❌";
        console.log(icon + " " + r.name + (r.detail ? " -> " + r.detail : ""));
      }
      console.groupEnd();
    }

    return {
      passed: allPassed,
      total: results.length,
      passedCount: passedCount,
      failedCount: results.length - passedCount,
      results: results
    };
  }

  // =========================================================================
  // EXPORTAÇÃO DO OBJETO DA LOJA (ÚNICO GLOBAL)
  // =========================================================================

  var api = {
    // Getters imutáveis
    getUser: getUser,
    getUsers: getUsers,
    getRewards: getRewards,
    getRewardById: getRewardById,
    getCarousels: getCarousels,
    getCarouselRewards: getCarouselRewards,
    getOrders: getOrders,
    getOrderById: getOrderById,
    getActivities: getActivities,
    getLedger: getLedger,
    getScoresData: getScoresData,
    getGamificationEnabled: getGamificationEnabled,
    getBadges: getBadges,
    getBadgesWithStatus: getBadgesWithStatus,
    getResetLogs: getResetLogs,

    // Operações do Aluno
    addPoints: addPoints,
    redeem: redeem,
    reset: reset,
    subscribe: subscribe,
    _selfTest: _selfTest,

    // Lote 2 (Catálogo - Implementado)
    addReward: addReward,
    updateReward: updateReward,
    deleteReward: deleteReward,
    addCarousel: addCarousel,
    updateCarousel: updateCarousel,
    deleteCarousel: deleteCarousel,
    moveCarousel: moveCarousel,

    // Lote 4 (Pontuações, Gamificação, Emblemas e Reset - Implementado)
    updateActivityPoints: updateActivityPoints,
    setGamificationEnabled: setGamificationEnabled,
    addBadge: addBadge,
    updateBadge: updateBadge,
    deleteBadge: deleteBadge,
    performUserReset: performUserReset,

    // Lote 3 (Relatórios e Aprovação - Esqueleto)
    approveOrder: approveOrder,
    refundOrder: refundOrder,
    updateOrderStatus: updateOrderStatus,
    exportOrdersCsv: exportOrdersCsv,

    // Personalização da loja (storeConfig)
    getStoreConfig: getStoreConfig,
    saveStoreConfig: saveStoreConfig,
    resetStoreConfig: resetStoreConfig,
    sanitizeRichText: sanitizeRichText,
    isValidColor: isValidColor,
    getStoreConfigLimits: getStoreConfigLimits
  };

  if (typeof window !== 'undefined') {
    window.LojaRecompensas = api;
  }
  if (typeof globalThis !== 'undefined') {
    globalThis.LojaRecompensas = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
