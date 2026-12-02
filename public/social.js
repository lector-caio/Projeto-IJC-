/**
 * Social — vanilla JS (espelha src/components/social/SocialView.tsx)
 */
(() => {
  'use strict';

  const POST_IMAGE_W = 1080;
  const POST_IMAGE_H = 1350;

  const FEEDS = [
    { id: 'geral', label: 'Geral' },
    { id: 'rh', label: 'Recursos Humanos' },
    { id: 'tecnologia', label: 'Tecnologia' },
    { id: 'lideranca', label: 'Liderança' },
    { id: 'comercial', label: 'Comercial' },
    { id: 'projetos', label: 'Projetos' },
    { id: 'inovacao', label: 'Inovação' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'financeiro', label: 'Financeiro' },
    { id: 'operacoes', label: 'Operações' },
    { id: 'qualidade', label: 'Qualidade' },
    { id: 'atendimento', label: 'Atendimento' },
    { id: 'dados', label: 'Dados e Analytics' },
    { id: 'juridico', label: 'Jurídico e Compliance' },
    { id: 'seguranca', label: 'Segurança' },
    { id: 'cultura', label: 'Cultura e Pessoas' },
    { id: 'produtos', label: 'Produtos' },
    { id: 'onboarding', label: 'Onboarding' },
    { id: 'bemestar', label: 'Saúde e Bem-estar' },
    { id: 'eventos', label: 'Eventos' },
  ];

  const BANNER_SLIDES = [
    { text: 'Bem-vindo à sua plataforma de aprendizagem', sub: 'Cresça junto com sua equipe todos os dias' },
    { text: 'Compartilhe conquistas e ideias', sub: 'Celebre cada avanço com quem importa' },
    { text: 'Desenvolva novas habilidades', sub: 'Seu próximo nível começa aqui' },
    { text: 'Conecte-se com sua organização', sub: 'Troca de conhecimento que transforma' },
  ];

  const MONTHS = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ];
  const MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const WEEKDAYS_FULL = [
    'domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
    'quinta-feira', 'sexta-feira', 'sábado',
  ];

  function getLoggedUserName() {
    try {
      if (window.NavLector && typeof window.NavLector.obterNomeUsuario === 'function') {
        return window.NavLector.obterNomeUsuario();
      }
      var direct = localStorage.getItem('lector_user_name') || sessionStorage.getItem('welcomeUserName');
      if (direct && direct.trim() && direct.trim() !== 'Caio Gomes') return direct.trim();
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.startsWith('sb-') || k.includes('auth-token'))) {
          var v = localStorage.getItem(k);
          if (v) {
            var p = JSON.parse(v);
            var u = p?.user || p?.currentSession?.user;
            var n = u?.user_metadata?.full_name || u?.user_metadata?.nome || u?.user_metadata?.name;
            if (n && n.trim()) return n.trim();
          }
        }
      }
    } catch(e) {}
    return 'Aluno';
  }

  const loggedName = getLoggedUserName();
  const CURRENT_USER = {
    id: 0,
    name: loggedName,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(loggedName)}&background=FF7A1A&color=fff`,
  };

  const USERS = [
    { id: 1, name: 'Lia do RH', role: 'Recursos Humanos', avatar: 'https://ui-avatars.com/api/?name=Lia+RH&background=F3E8FF&color=9333EA' },
    { id: 2, name: 'Patrick', role: 'Engenharia de Software', avatar: 'https://ui-avatars.com/api/?name=Patrick&background=DBEAFE&color=2563EB' },
    { id: 3, name: 'Carla', role: 'Marketing', avatar: 'https://ui-avatars.com/api/?name=Carla&background=FCE7F3&color=DB2777' },
    { id: 4, name: 'Serginho', role: 'Vendas', avatar: 'https://ui-avatars.com/api/?name=Serginho&background=FEF3C7&color=D97706' },
  ];

  const startOfToday = () => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  };
  const daysAgo = (n) => {
    const d = startOfToday();
    d.setDate(d.getDate() - n);
    return d;
  };
  const atTime = (base, h, m = 0) => {
    const d = new Date(base);
    d.setHours(h, m, 0, 0);
    return d;
  };
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  /** Publicação: quarta-feira, 2 de julho de 2026 às 16:04 */
  const formatPostDate = (d) => {
    const weekday = WEEKDAYS_FULL[d.getDay()];
    const day = d.getDate();
    const month = MONTHS[d.getMonth()];
    const year = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${weekday}, ${day} de ${month} de ${year} às ${hh}:${mm}`;
  };
  /** Comentários: 2 de julho de 2026 às 16:04 */
  const formatDate = (d) => {
    const day = d.getDate();
    const month = MONTHS[d.getMonth()];
    const year = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${day} de ${month} de ${year} às ${hh}:${mm}`;
  };
  const formatDateShort = (d) => {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
  };
  const normalizeUrl = (raw) => (/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  /** Converte data URL em Blob para download confiável no navegador. */
  const dataUrlToBlob = (dataUrl) => {
    const [header, data] = String(dataUrl).split(',');
    if (!data) throw new Error('data URL inválida');
    const mime = header.match(/data:([^;]+)/)?.[1] || 'application/octet-stream';
    const isBase64 = /;base64/i.test(header);
    if (isBase64) {
      const binary = atob(data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return new Blob([bytes], { type: mime });
    }
    return new Blob([decodeURIComponent(data)], { type: mime });
  };

  /** Dispara o download do documento anexado (mesmo arquivo do upload). */
  const downloadAttachedFile = (file) => {
    if (!file?.dataUrl) return;
    const filename = file.name || 'documento';
    try {
      const blob = dataUrlToBlob(file.dataUrl);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      const a = document.createElement('a');
      a.href = file.dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  const fileRowHtml = (file, { removable = false, postId = null } = {}) => {
    if (!file?.name) return '';
    const name = escapeHtml(file.name);
    const canDownload = Boolean(file.dataUrl);
    const dlAttr =
      postId != null
        ? ` data-file-post="${postId}"`
        : removable
          ? ' data-file-draft="1"'
          : '';
    const link = canDownload
      ? `<button type="button" class="so-file-link" data-file-dl${dlAttr} title="Baixar ${name}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/></svg>
          <span>${name}</span>
        </button>`
      : `<span>${name}</span>`;
    const rm = removable
      ? `<button type="button" class="so-btn-text muted" data-rm="file">✕</button>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:#9ca3af;flex-shrink:0" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>`;
    return `<div class="so-file-row" style="margin-top:0.5rem">${link}${rm}</div>`;
  };

  /**
   * Proporções aceitas para posts, alinhadas ao padrão consolidado por
   * Instagram/Facebook/LinkedIn/X: paisagem 1.91:1 até retrato 4:5,
   * com o quadrado 1:1 no meio.
   */
  const POST_RATIO_BUCKETS = [
    { key: 'landscape', w: 1080, h: 565 }, // 1.91:1
    { key: 'square', w: 1080, h: 1080 }, // 1:1
    { key: 'portrait', w: 1080, h: 1350 }, // 4:5
  ];

  function pickPostRatioBucket(srcW, srcH) {
    const srcRatio = srcW / srcH;
    let best = POST_RATIO_BUCKETS[1];
    let bestDiff = Infinity;
    for (const b of POST_RATIO_BUCKETS) {
      const diff = Math.abs(Math.log(srcRatio) - Math.log(b.w / b.h));
      if (diff < bestDiff) {
        bestDiff = diff;
        best = b;
      }
    }
    return best;
  }

  const processPostImage = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const bucket = pickPostRatioBucket(img.width, img.height);
          const canvas = document.createElement('canvas');
          canvas.width = bucket.w;
          canvas.height = bucket.h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ src: String(reader.result), ratio: `${bucket.w}/${bucket.h}` });
            return;
          }
          const targetRatio = bucket.w / bucket.h;
          const srcRatio = img.width / img.height;
          let sx = 0;
          let sy = 0;
          let sw = img.width;
          let sh = img.height;
          if (srcRatio > targetRatio) {
            sw = img.height * targetRatio;
            sx = (img.width - sw) / 2;
          } else {
            sh = img.width / targetRatio;
            sy = (img.height - sh) / 2;
          }
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, bucket.w, bucket.h);
          resolve({ src: canvas.toDataURL('image/jpeg', 0.92), ratio: `${bucket.w}/${bucket.h}` });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });

  /** Catálogo mock de vídeos Lector (busca no modal) */
  const LECTOR_VIDEOS = [
    {
      id: 'lv1',
      title: 'Liderança em Momentos Críticos',
      course: 'Liderança',
      duration: '18:40',
      thumb: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&h=225&q=80',
    },
    {
      id: 'lv2',
      title: 'Fundamentos de Inteligência Artificial',
      course: 'IA para Negócios',
      duration: '22:15',
      thumb: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=400&h=225&q=80',
    },
    {
      id: 'lv3',
      title: 'ChatGPT na Produtividade do Dia a Dia',
      course: 'Produtividade com IA',
      duration: '15:00',
      thumb: 'https://images.unsplash.com/photo-1676299080923-c42d6f3c0d0a?auto=format&fit=crop&w=400&h=225&q=80',
    },
    {
      id: 'lv4',
      title: 'Comunicação Assertiva em Equipes',
      course: 'Comunicação',
      duration: '12:30',
      thumb: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=400&h=225&q=80',
    },
    {
      id: 'lv5',
      title: 'Gestão de Tempo com Apoio de IA',
      course: 'Gestão do Tempo',
      duration: '20:05',
      thumb: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=400&h=225&q=80',
    },
    {
      id: 'lv6',
      title: 'Onboarding: Cultura e Valores Lector',
      course: 'Onboarding',
      duration: '09:50',
      thumb: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&h=225&q=80',
    },
  ];

  const parseYouTubeId = (raw) => {
    if (!raw) return null;
    const s = raw.trim();
    try {
      const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
      const host = u.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') {
        const id = u.pathname.split('/').filter(Boolean)[0];
        return id && id.length >= 6 ? id : null;
      }
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
        if (u.pathname === '/watch') return u.searchParams.get('v');
        const parts = u.pathname.split('/').filter(Boolean);
        if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
          return parts[1] || null;
        }
      }
    } catch {
      /* ignore */
    }
    // bare id
    if (/^[\w-]{6,}$/.test(s)) return s;
    return null;
  };

  const youtubeEmbedUrl = (id) => `https://www.youtube.com/embed/${id}`;
  const youtubeThumb = (id) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;

  const videoBlockHtml = (video, { removable = false } = {}) => {
    if (!video) return '';
    const rm = removable
      ? `<button type="button" class="so-remove-media" data-rm="video" title="Remover vídeo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>`
      : '';
    if (video.kind === 'youtube') {
      return `
        <div class="so-video-card" style="position:relative">
          <iframe
            src="${youtubeEmbedUrl(video.id)}"
            title="${escapeHtml(video.title || 'YouTube')}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            loading="lazy"
          ></iframe>
          ${rm}
        </div>`;
    }
    // Lector
    return `
      <div class="so-video-card so-video-lector" style="position:relative">
        <div class="thumb">
          <img src="${escapeHtml(video.thumb || '')}" alt="" />
          ${video.duration ? `<span class="duration">${escapeHtml(video.duration)}</span>` : ''}
          <div class="play" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>
          </div>
        </div>
        <div class="info">
          <span class="tag">Lector</span>
          <div class="txt">
            <strong>${escapeHtml(video.title || '')}</strong>
            <span>${escapeHtml(video.course || '')}</span>
          </div>
        </div>
        ${rm}
      </div>`;
  };

  /* ── State ── */
  let activeFeed = 'geral';
  let bannerIdx = 0;
  let dateRange = { from: null, to: null };
  let postSearchQuery = '';
  let draftFrom = null;
  let draftTo = null;
  const MAX_POST_IMAGES = 10;
  let draft = { text: '', images: [], imageRatio: null, imageLink: '', video: null, file: null };
  let openComments = new Set();
  let commentDrafts = {}; // postId -> text
  let replyDrafts = {}; // commentId -> text
  let openReplyTo = null; // commentId com o campo de resposta aberto
  let videoModalTab = 'lector';
  let videoSearch = '';
  let selectedLectorId = null;
  let youtubeDraftId = null;

  /** Conteúdo de exemplo por fórum — cada um com publicações próprias */
  let posts = [
    // Geral
    {
      id: 1,
      feed: 'geral',
      user: USERS[0],
      date: atTime(startOfToday(), 16, 4),
      content:
        'Não esqueça de preencher nossa pesquisa do GPTW! Sua opinião é fundamental para construirmos um ambiente cada vez melhor.',
      image:
        'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=1080&h=1350',
      imageLink: 'https://www.greatplacetowork.com.br/',
      likes: 45,
      liked: false,
      comments: [
        {
          id: 101,
          user: USERS[2],
          text: 'Já respondi a minha! 🚀',
          date: atTime(startOfToday(), 16, 45),
          replies: [],
        },
      ],
    },
    {
      id: 2,
      feed: 'geral',
      user: USERS[1],
      date: atTime(daysAgo(1), 9, 10),
      content: 'Bom dia, rede! Lembrete: a live de abertura do trimestre é amanhã às 10h no auditório virtual.',
      likes: 22,
      liked: false,
      comments: [],
    },
    // RH
    {
      id: 10,
      feed: 'rh',
      user: USERS[0],
      date: atTime(daysAgo(1), 11, 20),
      content:
        'Abrimos as inscrições para o programa de mentoria interna. Vagas limitadas para mentores e mentorados — link na intranet de RH.',
      likes: 67,
      liked: false,
      comments: [
        {
          id: 110,
          user: USERS[3],
          text: 'Já me inscrevi como mentorado!',
          date: atTime(daysAgo(1), 12, 5),
          replies: [],
        },
      ],
    },
    {
      id: 11,
      feed: 'rh',
      user: USERS[2],
      date: atTime(daysAgo(5), 15, 0),
      content: 'Política de férias atualizada: pedidos com 30 dias de antecedência. Dúvidas com o BP da sua área.',
      likes: 31,
      liked: false,
      comments: [],
    },
    // Tecnologia
    {
      id: 20,
      feed: 'tecnologia',
      user: USERS[1],
      date: atTime(daysAgo(2), 10, 22),
      content:
        'Acabamos de liberar a nova versão do aplicativo com foco em acessibilidade e melhorias no leitor de tela! 🎉 Confiram lá.',
      image:
        'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&q=80&w=1080&h=1350',
      imageLink: 'https://lector.com.br',
      likes: 128,
      liked: false,
      comments: [
        {
          id: 102,
          user: USERS[0],
          text: 'Ficou incrível, time! O pessoal aqui do RH amou a novidade.',
          date: atTime(daysAgo(1), 14, 10),
          replies: [
            {
              id: 201,
              user: USERS[1],
              text: 'Obrigado! Qualquer feedback é bem-vindo.',
              date: atTime(daysAgo(1), 15, 2),
            },
          ],
        },
      ],
    },
    {
      id: 21,
      feed: 'tecnologia',
      user: USERS[1],
      date: atTime(daysAgo(6), 17, 40),
      content: 'Janela de manutenção do ambiente de homologação: sábado, 22h–2h. Pipelines de deploy ficam pausados.',
      likes: 19,
      liked: false,
      comments: [],
    },
    // Liderança
    {
      id: 30,
      feed: 'lideranca',
      user: USERS[0],
      date: atTime(daysAgo(3), 8, 30),
      content:
        'Compartilhando o playbook de 1:1s que usamos no time de suporte. Feedbacks semanais mudaram o clima da equipe.',
      likes: 54,
      liked: false,
      comments: [],
    },
    {
      id: 31,
      feed: 'lideranca',
      user: USERS[2],
      date: atTime(daysAgo(8), 19, 0),
      content: 'Webinar interno: “Liderança em momentos de mudança” — gravação disponível na trilha de gestão.',
      likes: 41,
      liked: false,
      comments: [],
    },
    // Comercial
    {
      id: 40,
      feed: 'comercial',
      user: USERS[3],
      date: atTime(daysAgo(2), 14, 15),
      content:
        'Meta do trimestre batida com 12% acima do planejado! Parabéns a todos que tocaram as oportunidades em conjunto com CS.',
      likes: 96,
      liked: false,
      comments: [],
    },
    {
      id: 41,
      feed: 'comercial',
      user: USERS[3],
      date: atTime(daysAgo(40), 11, 48),
      content:
        'Compartilhando o material de onboarding da equipe comercial. Qualquer dúvida, estou à disposição!',
      image:
        'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=1080&h=1350',
      likes: 34,
      liked: false,
      comments: [],
    },
    // Projetos
    {
      id: 50,
      feed: 'projetos',
      user: USERS[1],
      date: atTime(daysAgo(4), 16, 20),
      content:
        'Kick-off do projeto “Portal do Colaborador” amanhã às 9h. Pauta e board já estão no Space de Projetos.',
      likes: 28,
      liked: false,
      comments: [],
    },
    {
      id: 51,
      feed: 'projetos',
      user: USERS[0],
      date: atTime(daysAgo(9), 11, 0),
      content: 'Retrospectiva da sprint 14: top 3 aprendizados documentados no Confluence. Vale a leitura rápida.',
      likes: 17,
      liked: false,
      comments: [],
    },
    // Inovação
    {
      id: 60,
      feed: 'inovacao',
      user: USERS[2],
      date: atTime(daysAgo(3), 13, 45),
      content:
        'Hackathon interno abriu inscrições! Tema: automação de processos com IA. Deadline de times: sexta-feira.',
      likes: 73,
      liked: false,
      comments: [],
    },
    {
      id: 61,
      feed: 'inovacao',
      user: USERS[1],
      date: atTime(daysAgo(14), 10, 0),
      content: 'Protótipo do assistente de dúvidas sobre treinamentos já está em beta fechado. Quem quiser testar, me chama.',
      likes: 39,
      liked: false,
      comments: [],
    },
    // Marketing
    {
      id: 70,
      feed: 'marketing',
      user: USERS[2],
      date: atTime(daysAgo(12), 9, 15),
      content:
        'A campanha de Marketing de Q3 foi um absoluto sucesso! Muito obrigada a todos os times envolvidos, principalmente ao pessoal de Dados por fornecer os insumos.',
      likes: 89,
      liked: false,
      comments: [],
    },
    {
      id: 71,
      feed: 'marketing',
      user: USERS[2],
      date: atTime(daysAgo(7), 18, 30),
      content: 'Calendário editorial de abril no Drive de Marketing. Revisem datas de webinars e posts de cases.',
      likes: 26,
      liked: false,
      comments: [],
    },
    // Financeiro
    {
      id: 80,
      feed: 'financeiro',
      user: USERS[0],
      date: atTime(daysAgo(5), 10, 0),
      content:
        'Lembrete: fechamento contábil do mês encerra na sexta às 17h. Enviem notas e reembolsos até quinta.',
      likes: 33,
      liked: false,
      comments: [],
    },
    {
      id: 81,
      feed: 'financeiro',
      user: USERS[3],
      date: atTime(daysAgo(11), 15, 20),
      content: 'Novo fluxo de aprovação de despesas no ERP. Treinamento gravado disponível na trilha Financeiro.',
      likes: 21,
      liked: false,
      comments: [],
    },
    // Operações
    {
      id: 90,
      feed: 'operacoes',
      user: USERS[1],
      date: atTime(daysAgo(2), 7, 50),
      content: 'Checklist diário de abertura de operação atualizado. Incluímos etapa de validação de filas no CRM.',
      likes: 18,
      liked: false,
      comments: [],
    },
    {
      id: 91,
      feed: 'operacoes',
      user: USERS[0],
      date: atTime(daysAgo(8), 12, 10),
      content: 'Indicador de SLA da semana: 97,4%. Bom trabalho, time de operações e suporte!',
      likes: 44,
      liked: false,
      comments: [],
    },
    // Qualidade
    {
      id: 100,
      feed: 'qualidade',
      user: USERS[1],
      date: atTime(daysAgo(3), 11, 5),
      content:
        'Publicamos o relatório de não conformidades do ciclo 12. Principiais de ação corretiva no board de Qualidade.',
      likes: 27,
      liked: false,
      comments: [],
    },
    {
      id: 101,
      feed: 'qualidade',
      user: USERS[2],
      date: atTime(daysAgo(15), 16, 40),
      content: 'Auditoria interna agendada para o dia 20. Preencha o checklist de evidências até sexta.',
      likes: 15,
      liked: false,
      comments: [],
    },
    // Atendimento
    {
      id: 110,
      feed: 'atendimento',
      user: USERS[0],
      date: atTime(daysAgo(1), 8, 15),
      content:
        'Novo script de acolhimento no chat entrou em vigor hoje. Treinamento rápido de 15 min disponível na trilha de suporte.',
      likes: 36,
      liked: false,
      comments: [],
    },
    {
      id: 111,
      feed: 'atendimento',
      user: USERS[3],
      date: atTime(daysAgo(6), 13, 0),
      content: 'CSAT da semana: 4,7 ⭐. Destaque para o time do turno da manhã. Continuem assim!',
      likes: 58,
      liked: false,
      comments: [],
    },
    // Dados e Analytics
    {
      id: 120,
      feed: 'dados',
      user: USERS[1],
      date: atTime(daysAgo(4), 9, 40),
      content:
        'Dashboard de engajamento em treinamentos foi atualizado com filtros por área e senioridade. Link no canal #dados.',
      likes: 47,
      liked: false,
      comments: [],
    },
    {
      id: 121,
      feed: 'dados',
      user: USERS[2],
      date: atTime(daysAgo(10), 17, 25),
      content: 'Workshop de SQL intermediário na quinta, 14h. Vagas abertas para quem analisa métricas de produto.',
      likes: 29,
      liked: false,
      comments: [],
    },
    // Jurídico e Compliance
    {
      id: 130,
      feed: 'juridico',
      user: USERS[0],
      date: atTime(daysAgo(5), 14, 0),
      content:
        'Treinamento obrigatório de LGPD e ética: prazo final dia 30. Quem não concluir fica com acesso restrito a sistemas internos.',
      likes: 62,
      liked: false,
      comments: [],
    },
    {
      id: 131,
      feed: 'juridico',
      user: USERS[1],
      date: atTime(daysAgo(13), 10, 30),
      content: 'Nova cláusula de confidencialidade nos contratos de fornecedores. Modelo na pasta Jurídico > Templates.',
      likes: 20,
      liked: false,
      comments: [],
    },
    // Segurança
    {
      id: 140,
      feed: 'seguranca',
      user: USERS[1],
      date: atTime(daysAgo(2), 8, 0),
      content:
        'Simulado de phishing nesta semana. Não cliquem em links suspeitos — reporte ao Security se receber algo estranho.',
      likes: 71,
      liked: false,
      comments: [],
    },
    {
      id: 141,
      feed: 'seguranca',
      user: USERS[0],
      date: atTime(daysAgo(9), 16, 50),
      content: 'MFA obrigatório em todas as contas corporativas a partir de segunda. Guia de ativação no portal de TI.',
      likes: 38,
      liked: false,
      comments: [],
    },
    // Cultura e Pessoas
    {
      id: 150,
      feed: 'cultura',
      user: USERS[2],
      date: atTime(daysAgo(3), 12, 0),
      content:
        'Semana da diversidade começa na segunda! Programação com lives, rodas de conversa e trilha especial de inclusão.',
      likes: 84,
      liked: false,
      comments: [],
    },
    {
      id: 151,
      feed: 'cultura',
      user: USERS[0],
      date: atTime(daysAgo(16), 11, 20),
      content: 'Valores Lector em ação: case do time de suporte que criou grupo de café virtual entre áreas. Inspira!',
      likes: 42,
      liked: false,
      comments: [],
    },
    // Produtos
    {
      id: 160,
      feed: 'produtos',
      user: USERS[1],
      date: atTime(daysAgo(4), 15, 10),
      content:
        'Release notes da versão 4.2 no ar: novos relatórios de progresso e filtros salvos na vitrine. Feedbacks bem-vindos.',
      likes: 53,
      liked: false,
      comments: [],
    },
    {
      id: 161,
      feed: 'produtos',
      user: USERS[3],
      date: atTime(daysAgo(11), 9, 0),
      content: 'Discovery com clientes do plano Enterprise na quarta. Quem quiser ouvir as gravações, avise o PM.',
      likes: 24,
      liked: false,
      comments: [],
    },
    // Onboarding
    {
      id: 170,
      feed: 'onboarding',
      user: USERS[0],
      date: atTime(daysAgo(1), 10, 0),
      content:
        'Bem-vindos aos 12 novos colaboradores desta semana! Completem a trilha de onboarding nos primeiros 7 dias.',
      likes: 55,
      liked: false,
      comments: [],
    },
    {
      id: 171,
      feed: 'onboarding',
      user: USERS[2],
      date: atTime(daysAgo(7), 14, 40),
      content: 'Checklist do primeiro mês revisado: agora inclui tour da plataforma Lector e meeting com o BP.',
      likes: 30,
      liked: false,
      comments: [],
    },
    // Saúde e Bem-estar
    {
      id: 180,
      feed: 'bemestar',
      user: USERS[2],
      date: atTime(daysAgo(2), 12, 30),
      content:
        'Sessão de yoga online toda terça às 12h30. Link no canal #bem-estar. Trazer tapete e disposição 🧘',
      likes: 49,
      liked: false,
      comments: [],
    },
    {
      id: 181,
      feed: 'bemestar',
      user: USERS[0],
      date: atTime(daysAgo(8), 8, 45),
      content: 'Dica da semana: técnica 20-20-20 para descanso visual. Cuidem da saúde no home office também!',
      likes: 37,
      liked: false,
      comments: [],
    },
    // Eventos
    {
      id: 190,
      feed: 'eventos',
      user: USERS[3],
      date: atTime(daysAgo(3), 17, 0),
      content:
        'Save the date: Encontro Anual Lector no dia 28. Programação com keynotes, feira de trilhas e networking.',
      likes: 102,
      liked: false,
      comments: [],
    },
    {
      id: 191,
      feed: 'eventos',
      user: USERS[1],
      date: atTime(daysAgo(12), 11, 15),
      content: 'Meetup de tecnologia na sexta, 18h, auditorório B. Tema: arquitetura de dados em produtos educacionais.',
      likes: 46,
      liked: false,
      comments: [],
    },
  ];

  const matchesDateRange = (date, range) => {
    if (!range.from && !range.to) return true;
    const day = startOfDay(date).getTime();
    if (range.from && day < startOfDay(range.from).getTime()) return false;
    if (range.to && day > startOfDay(range.to).getTime()) return false;
    return true;
  };

  const matchesFeed = (post, feedId) => {
    // Cada fórum mostra só o próprio conteúdo
    return (post.feed || 'geral') === feedId;
  };

  const matchesPostSearch = (post, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      post.content || '',
      post.user?.name || '',
      post.file?.name || post.fileName || '',
      post.video?.title || '',
      post.video?.course || '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  };

  /* ── Banner ── */
  function renderBanner() {
    const slidesEl = document.getElementById('so-banner-slides');
    const dotsEl = document.getElementById('so-banner-dots');
    slidesEl.innerHTML = BANNER_SLIDES.map(
      (s, i) => `
      <div class="so-banner-slide ${i === bannerIdx ? 'is-active' : ''}" data-i="${i}">
        <p>${escapeHtml(s.text)}</p>
        <p class="sub">${escapeHtml(s.sub)}</p>
      </div>`,
    ).join('');
    dotsEl.innerHTML = BANNER_SLIDES.map(
      (_, i) =>
        `<button type="button" class="${i === bannerIdx ? 'is-active' : ''}" data-i="${i}" aria-label="Slide ${i + 1}"></button>`,
    ).join('');
    dotsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        bannerIdx = Number(btn.dataset.i);
        renderBanner();
      });
    });
  }

  setInterval(() => {
    bannerIdx = (bannerIdx + 1) % BANNER_SLIDES.length;
    renderBanner();
  }, 4000);

  /* ── Feeds (pills com scroll horizontal em mobile e desktop) ── */
  function selectFeed(id) {
    activeFeed = id;
    openComments.clear();
    openReplyTo = null;
    renderFeeds();
    renderPosts();
  }

  function renderFeeds() {
    const el = document.getElementById('so-feeds-scroll');
    if (!el) return;
    el.innerHTML = FEEDS.map(
      (f) =>
        `<button type="button" class="so-feed-btn ${f.id === activeFeed ? 'is-active' : ''}" data-id="${f.id}">${escapeHtml(f.label)}</button>`,
    ).join('');
    el.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => selectFeed(btn.dataset.id));
    });
    // Mantém o fórum ativo visível na barra (útil no mobile com scroll)
    const activeBtn = el.querySelector('.so-feed-btn.is-active');
    activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  document.getElementById('so-feed-left')?.addEventListener('click', () => {
    document.getElementById('so-feeds-scroll')?.scrollBy({ left: -180, behavior: 'smooth' });
  });
  document.getElementById('so-feed-right')?.addEventListener('click', () => {
    document.getElementById('so-feeds-scroll')?.scrollBy({ left: 180, behavior: 'smooth' });
  });

  /* ── Compose ── */
  const meAvatar = document.getElementById('so-me-avatar');
  meAvatar.src = CURRENT_USER.avatar;

  const composeText = document.getElementById('so-compose-text');
  const composePreview = document.getElementById('so-compose-preview');
  const btnPublish = document.getElementById('so-btn-publish');
  const btnImage = document.getElementById('so-btn-image');
  const btnVideo = document.getElementById('so-btn-video');
  const btnFile = document.getElementById('so-btn-file');
  const inputImage = document.getElementById('so-input-image');
  const inputFile = document.getElementById('so-input-file');

  function updatePublishState() {
    const can = Boolean(draft.text.trim() || draft.images.length || draft.video || draft.file);
    btnPublish.disabled = !can;
    btnImage.classList.toggle('is-active', !!draft.images.length);
    btnVideo.classList.toggle('is-active', !!draft.video);
    btnFile.classList.toggle('is-active', !!draft.file);
  }

  function renderComposePreview() {
    if (!draft.images.length && !draft.video && !draft.file) {
      composePreview.classList.add('so-hidden');
      composePreview.innerHTML = '';
      updatePublishState();
      return;
    }
    composePreview.classList.remove('so-hidden');
    let html = '';
    if (draft.images.length === 1) {
      html += `
        <div class="so-preview-img-wrap">
          <div style="position:relative">
            <button type="button" class="so-post-img so-preview-img" disabled style="cursor:default;max-width:360px;aspect-ratio:${draft.imageRatio || '1080/1350'}">
              <img src="${draft.images[0]}" alt="Prévia" />
            </button>
            <button type="button" class="so-remove-media" data-rm-image="0" title="Remover imagem">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
          <div class="so-preview-linkbar">
            ${
              draft.imageLink
                ? `
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--theme-primary);flex-shrink:0"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
              <span class="link-txt" title="${escapeHtml(draft.imageLink)}">${escapeHtml(draft.imageLink)}</span>
              <button type="button" class="so-btn-text primary" data-link-edit>Editar</button>
              <button type="button" class="so-btn-text muted" data-link-rm>Remover</button>
            `
                : `
              <button type="button" class="so-btn-link" data-link-add>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                Adicionar link
              </button>
            `
            }
          </div>
        </div>`;
    } else if (draft.images.length > 1) {
      html += `
        <div class="so-compose-thumbs">
          ${draft.images
            .map(
              (src, i) => `
            <div class="so-compose-thumb">
              <img src="${src}" alt="" />
              <button type="button" class="so-thumb-rm" data-rm-image="${i}" title="Remover imagem">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>`,
            )
            .join('')}
          ${
            draft.images.length < MAX_POST_IMAGES
              ? `<button type="button" class="so-compose-thumb-add" id="so-thumb-add" title="Adicionar mais fotos">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            </button>`
              : ''
          }
        </div>`;
    }
    if (draft.video) {
      html += videoBlockHtml(draft.video, { removable: true });
    }
    if (draft.file) {
      html += fileRowHtml(draft.file, { removable: true });
    }
    composePreview.innerHTML = html;
    composePreview.querySelectorAll('[data-rm-image]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rmImage);
        draft.images.splice(idx, 1);
        if (draft.images.length !== 1) draft.imageLink = '';
        if (!draft.images.length) draft.imageRatio = null;
        renderComposePreview();
      });
    });
    composePreview.querySelector('#so-thumb-add')?.addEventListener('click', () => inputImage.click());
    composePreview.querySelector('[data-rm="video"]')?.addEventListener('click', () => {
      draft.video = null;
      renderComposePreview();
    });
    composePreview.querySelector('[data-rm="file"]')?.addEventListener('click', () => {
      draft.file = null;
      renderComposePreview();
    });
    composePreview.querySelector('[data-file-draft]')?.addEventListener('click', () => {
      if (draft.file) downloadAttachedFile(draft.file);
    });
    composePreview.querySelector('[data-link-add], [data-link-edit]')?.addEventListener('click', openLinkModal);
    composePreview.querySelector('[data-link-rm]')?.addEventListener('click', () => {
      draft.imageLink = '';
      renderComposePreview();
    });
    updatePublishState();
  }

  composeText.addEventListener('input', () => {
    draft.text = composeText.value;
    updatePublishState();
  });
  composeText.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      publish();
    }
  });

  btnImage.addEventListener('click', () => {
    closeVideoModal();
    inputImage.click();
  });
  btnVideo.addEventListener('click', () => {
    if (videoMenu?.classList.contains('is-open')) closeVideoModal();
    else openVideoModal();
  });
  btnFile.addEventListener('click', () => {
    closeVideoModal();
    inputFile.click();
  });

  inputImage.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_POST_IMAGES - draft.images.length);
    e.target.value = '';
    if (!files.length) return;
    const processed = await Promise.all(files.map((f) => processPostImage(f)));
    if (!draft.images.length && processed.length) draft.imageRatio = processed[0].ratio;
    draft.images.push(...processed.map((p) => p.src));
    if (draft.images.length !== 1) draft.imageLink = '';
    draft.video = null;
    renderComposePreview();
  });
  inputFile.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    draft.file = { name: file.name, dataUrl, type: file.type || '' };
    renderComposePreview();
  });

  function publish() {
    if (!draft.text.trim() && !draft.images.length && !draft.video && !draft.file) return;
    posts.unshift({
      id: Date.now(),
      feed: activeFeed,
      user: CURRENT_USER,
      date: new Date(),
      content: draft.text.trim(),
      images: draft.images.length ? draft.images.slice() : undefined,
      imageRatio: draft.images.length ? draft.imageRatio || '1080/1350' : undefined,
      imageLink: draft.images.length === 1 ? draft.imageLink || undefined : undefined,
      video: draft.video || undefined,
      file: draft.file || undefined,
      likes: 0,
      liked: false,
      comments: [],
    });
    draft = { text: '', images: [], imageRatio: null, imageLink: '', video: null, file: null };
    composeText.value = '';
    renderComposePreview();
    renderPosts();
  }
  btnPublish.addEventListener('click', publish);

  /* ── Menu de vídeo (desce no card: Lector | Vídeo) ── */
  const videoMenu = document.getElementById('so-video-menu');
  const videoConfirm = document.getElementById('so-video-confirm');
  const vmSearch = document.getElementById('so-vm-search');
  const vmList = document.getElementById('so-vm-list');
  let selectedVideoKey = null; // "lector:lv1" | "video:ytId"

  function setVideoTab(tab) {
    videoModalTab = tab === 'video' ? 'video' : 'lector';
    selectedVideoKey = null;
    videoMenu?.querySelectorAll('[data-vm-tab]').forEach((btn) => {
      const on = btn.dataset.vmTab === videoModalTab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    videoMenu?.querySelector('.so-vm-tabs')?.setAttribute('data-active', videoModalTab);
    if (vmSearch) {
      vmSearch.value = '';
      videoSearch = '';
      vmSearch.placeholder =
        videoModalTab === 'lector'
          ? 'Buscar vídeo da Lector...'
          : 'Cole o link do vídeo YouTube/Vimeo...';
      vmSearch.focus();
    }
    renderVideoResults();
    updateVideoConfirmState();
  }

  function filteredLectorVideos() {
    const q = videoSearch.trim().toLowerCase();
    // Só lista após digitar na busca
    if (!q) return [];
    return LECTOR_VIDEOS.filter(
      (v) => v.title.toLowerCase().includes(q) || v.course.toLowerCase().includes(q),
    );
  }

  /** Resultados de "Vídeo" (YouTube): mesma lista de texto, sem imagens */
  function filteredExternalVideos() {
    const q = videoSearch.trim();
    if (!q) return [];
    const ytId = parseYouTubeId(q);
    if (ytId) {
      return [
        {
          key: `video:${ytId}`,
          kind: 'youtube',
          id: ytId,
          title: 'Vídeo do YouTube',
          subtitle: `youtube.com · ${ytId}`,
        },
      ];
    }
    // Busca textual: sugere o termo como título genérico (sem API do YouTube)
    return [
      {
        key: `video:search:${q.toLowerCase()}`,
        kind: 'youtube',
        id: null,
        query: q,
        title: q,
        subtitle: 'Vídeo externo · confirme para usar como título',
        needsUrl: true,
      },
    ].filter(() => q.length >= 2);
  }

  function renderVideoResults() {
    if (!vmList) return;
    const isLector = videoModalTab === 'lector';
    const items = isLector
      ? filteredLectorVideos().map((v) => ({
          key: `lector:${v.id}`,
          kind: 'lector',
          id: v.id,
          title: v.title,
          subtitle: `${v.course} · ${v.duration}`,
          raw: v,
        }))
      : filteredExternalVideos();

    if (!items.length) {
      vmList.innerHTML = `<p class="so-vm-empty">${
        isLector
          ? videoSearch.trim()
            ? 'Nenhum vídeo encontrado na Lector'
            : 'Pesquise para ver vídeos da Lector'
          : videoSearch.trim()
            ? 'Link inválido. Cole o link de um vídeo YouTube/Vimeo.'
            : 'Cole o link do vídeo YouTube/Vimeo'
      }</p>`;
      return;
    }

    vmList.innerHTML = items
      .map(
        (item) => `
      <button type="button" class="so-vm-item ${selectedVideoKey === item.key ? 'is-selected' : ''}" data-video-key="${escapeHtml(item.key)}">
        <div class="meta">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.subtitle)}</span>
        </div>
        <span class="check" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>
        </span>
      </button>`,
      )
      .join('');

    vmList.querySelectorAll('[data-video-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedVideoKey = btn.dataset.videoKey;
        // se for youtube com id no key, guarda
        if (selectedVideoKey.startsWith('video:') && !selectedVideoKey.startsWith('video:search:')) {
          youtubeDraftId = selectedVideoKey.slice('video:'.length);
        } else {
          youtubeDraftId = null;
        }
        if (selectedVideoKey.startsWith('lector:')) {
          selectedLectorId = selectedVideoKey.slice('lector:'.length);
        } else {
          selectedLectorId = null;
        }
        renderVideoResults();
        updateVideoConfirmState();
      });
    });
  }

  function updateVideoConfirmState() {
    let ok = false;
    if (videoModalTab === 'lector') {
      ok = !!selectedLectorId;
    } else if (selectedVideoKey?.startsWith('video:') && !selectedVideoKey.startsWith('video:search:')) {
      ok = !!youtubeDraftId;
    } else if (selectedVideoKey?.startsWith('video:search:')) {
      // busca textual sem link válido: só confirma se o campo for um link YT
      ok = !!parseYouTubeId(videoSearch);
    } else {
      ok = !!parseYouTubeId(videoSearch);
    }
    if (videoConfirm) videoConfirm.disabled = !ok;
  }

  function openVideoModal() {
    videoModalTab = 'lector';
    videoSearch = '';
    selectedVideoKey = null;
    selectedLectorId = draft.video?.kind === 'lector' ? draft.video.id : null;
    youtubeDraftId = draft.video?.kind === 'youtube' ? draft.video.id : null;
    if (selectedLectorId) selectedVideoKey = `lector:${selectedLectorId}`;
    if (youtubeDraftId) selectedVideoKey = `video:${youtubeDraftId}`;
    if (vmSearch) {
      vmSearch.value = '';
      vmSearch.placeholder = 'Buscar vídeo da Lector...';
    }
    videoMenu?.querySelectorAll('[data-vm-tab]').forEach((btn) => {
      const on = btn.dataset.vmTab === 'lector';
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    videoMenu?.querySelector('.so-vm-tabs')?.setAttribute('data-active', 'lector');
    videoMenu?.classList.add('is-open');
    videoMenu?.setAttribute('aria-hidden', 'false');
    btnVideo?.classList.add('is-active');
    renderVideoResults();
    updateVideoConfirmState();
    setTimeout(() => vmSearch?.focus(), 180);
  }

  function closeVideoModal() {
    videoMenu?.classList.remove('is-open');
    videoMenu?.setAttribute('aria-hidden', 'true');
    if (!draft.video) btnVideo?.classList.remove('is-active');
    selectedVideoKey = null;
  }

  function confirmVideo() {
    if (videoModalTab === 'lector') {
      const id = selectedLectorId || (selectedVideoKey?.startsWith('lector:') ? selectedVideoKey.slice(7) : null);
      const v = LECTOR_VIDEOS.find((x) => x.id === id);
      if (!v) return;
      draft.video = {
        kind: 'lector',
        id: v.id,
        title: v.title,
        course: v.course,
        duration: v.duration,
        thumb: v.thumb,
      };
      draft.images = [];
      draft.imageRatio = null;
      draft.imageLink = '';
      closeVideoModal();
      renderComposePreview();
      return;
    }

    // Aba Vídeo (YouTube) — mesma estrutura de seleção
    let ytId = youtubeDraftId;
    if (!ytId && selectedVideoKey?.startsWith('video:') && !selectedVideoKey.startsWith('video:search:')) {
      ytId = selectedVideoKey.slice('video:'.length);
    }
    if (!ytId) ytId = parseYouTubeId(videoSearch);
    if (!ytId) return;

    draft.video = {
      kind: 'youtube',
      id: ytId,
      title: 'Vídeo do YouTube',
      thumb: youtubeThumb(ytId),
    };
    draft.images = [];
    draft.imageRatio = null;
    draft.imageLink = '';
    closeVideoModal();
    renderComposePreview();
  }

  document.getElementById('so-video-cancel')?.addEventListener('click', closeVideoModal);
  videoConfirm?.addEventListener('click', confirmVideo);
  videoMenu?.querySelectorAll('[data-vm-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setVideoTab(btn.dataset.vmTab));
  });
  vmSearch?.addEventListener('input', () => {
    videoSearch = vmSearch.value;
    // ao digitar link YT na aba vídeo, auto-seleciona o resultado
    if (videoModalTab === 'video') {
      const id = parseYouTubeId(videoSearch);
      if (id) {
        selectedVideoKey = `video:${id}`;
        youtubeDraftId = id;
        selectedLectorId = null;
      } else {
        selectedVideoKey = null;
        youtubeDraftId = null;
      }
    } else {
      selectedVideoKey = null;
      selectedLectorId = null;
    }
    renderVideoResults();
    updateVideoConfirmState();
  });
  vmSearch?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!videoConfirm?.disabled) confirmVideo();
    }
  });

  /* ── Link modal ── */
  const linkModal = document.getElementById('so-link-modal');
  const linkInput = document.getElementById('so-link-input');
  const linkThumb = document.getElementById('so-link-thumb');
  const linkConfirm = document.getElementById('so-link-confirm');
  const linkInputWrap = document.getElementById('so-link-input-wrap');
  const linkClearBtn = document.getElementById('so-link-clear');
  const linkHintMsg = document.getElementById('so-link-hint-msg');

  const isValidUrl = (raw) => {
    if (!raw) return false;
    try {
      const u = new URL(normalizeUrl(raw));
      return /\./.test(u.hostname);
    } catch {
      return false;
    }
  };

  function updateLinkValidation() {
    const raw = linkInput.value.trim();
    linkInputWrap.classList.remove('is-valid', 'is-invalid', 'has-value');
    if (!raw) {
      linkHintMsg.textContent = 'Cole ou digite uma URL completa, incluindo https://';
      linkConfirm.disabled = true;
      return;
    }
    linkInputWrap.classList.add('has-value');
    if (isValidUrl(raw)) {
      linkInputWrap.classList.add('is-valid');
      linkHintMsg.textContent = 'Link válido — pronto para salvar';
      linkConfirm.disabled = false;
    } else {
      linkInputWrap.classList.add('is-invalid');
      linkHintMsg.textContent = 'Isso não parece uma URL válida';
      linkConfirm.disabled = true;
    }
  }

  function openLinkModal() {
    if (draft.images.length !== 1) return;
    linkInput.value = draft.imageLink || '';
    linkThumb.classList.remove('so-hidden');
    linkThumb.innerHTML = `<img src="${draft.images[0]}" alt="" />`;
    updateLinkValidation();
    linkModal.classList.add('is-open');
    linkInput.focus();
    linkInput.select();
  }
  function closeLinkModal() {
    linkModal.classList.remove('is-open');
  }
  linkModal.addEventListener('click', closeLinkModal);
  document.getElementById('so-link-close').addEventListener('click', closeLinkModal);
  document.getElementById('so-link-cancel').addEventListener('click', closeLinkModal);
  linkInput.addEventListener('input', updateLinkValidation);
  linkInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyLink();
    }
  });
  linkClearBtn.addEventListener('click', () => {
    linkInput.value = '';
    updateLinkValidation();
    linkInput.focus();
  });
  function applyLink() {
    if (draft.images.length !== 1 || !isValidUrl(linkInput.value.trim())) return;
    draft.imageLink = normalizeUrl(linkInput.value.trim());
    closeLinkModal();
    renderComposePreview();
  }
  linkConfirm.addEventListener('click', applyLink);

  /* ── Date filter ── */
  const dateTrigger = document.getElementById('so-date-trigger');
  const datePanel = document.getElementById('so-date-panel');
  const dateLabel = document.getElementById('so-date-label');
  const fromBtn = document.getElementById('so-date-from-btn');
  const toBtn = document.getElementById('so-date-to-btn');
  const calFrom = document.getElementById('so-cal-from');
  const calTo = document.getElementById('so-cal-to');
  let activePicker = null;
  let calCursorFrom = startOfToday();
  let calCursorTo = startOfToday();

  function updateDateTriggerLabel() {
    const { from, to } = dateRange;
    if (from && to) dateLabel.textContent = `${formatDateShort(from)} – ${formatDateShort(to)}`;
    else if (from) dateLabel.textContent = `A partir de ${formatDateShort(from)}`;
    else if (to) dateLabel.textContent = `Até ${formatDateShort(to)}`;
    else dateLabel.textContent = 'Filtrar por data';
    dateTrigger.classList.toggle('is-active', Boolean(from || to));
  }

  function updateDraftButtons() {
    fromBtn.innerHTML = `<span>${draftFrom ? formatDateShort(draftFrom) : 'Selecionar'}</span>`;
    toBtn.innerHTML = `<span>${draftTo ? formatDateShort(draftTo) : 'Selecionar'}</span>`;
    fromBtn.classList.toggle('has-value', !!draftFrom);
    toBtn.classList.toggle('has-value', !!draftTo);
  }

  function renderMiniCal(container, cursor, selected, minDate, maxDate, onSelect) {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = startOfToday();
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

    container.innerHTML = `
      <div class="so-mini-cal-head">
        <button type="button" data-nav="-1" aria-label="Mês anterior">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <span>${MONTHS_SHORT[month]} ${year}</span>
        <button type="button" data-nav="1" aria-label="Próximo mês">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
      <div class="so-mini-cal-grid">
        ${WEEKDAYS.map((d, i) => `<div class="wd">${d}</div>`).join('')}
        ${cells
          .map((day) => {
            if (!day) return '<div></div>';
            const t = startOfDay(day).getTime();
            let disabled = false;
            if (minDate && t < startOfDay(minDate).getTime()) disabled = true;
            if (maxDate && t > startOfDay(maxDate).getTime()) disabled = true;
            const sel = selected && isSameDay(day, selected);
            const isToday = isSameDay(day, today);
            return `<button type="button" class="day ${sel ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}" data-iso="${day.toISOString()}" ${disabled ? 'disabled' : ''}>${day.getDate()}</button>`;
          })
          .join('')}
      </div>`;

    container.querySelector('[data-nav="-1"]').addEventListener('click', (e) => {
      e.stopPropagation();
      cursor.setMonth(cursor.getMonth() - 1);
      renderMiniCal(container, cursor, selected, minDate, maxDate, onSelect);
    });
    container.querySelector('[data-nav="1"]').addEventListener('click', (e) => {
      e.stopPropagation();
      cursor.setMonth(cursor.getMonth() + 1);
      renderMiniCal(container, cursor, selected, minDate, maxDate, onSelect);
    });
    container.querySelectorAll('.day[data-iso]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelect(new Date(btn.dataset.iso));
      });
    });
  }

  function openPicker(which) {
    activePicker = which;
    calFrom.classList.add('so-hidden');
    calTo.classList.add('so-hidden');
    fromBtn.classList.toggle('is-open', which === 'from');
    toBtn.classList.toggle('is-open', which === 'to');
    if (which === 'from') {
      calFrom.classList.remove('so-hidden');
      if (draftFrom) calCursorFrom = new Date(draftFrom.getFullYear(), draftFrom.getMonth(), 1);
      renderMiniCal(calFrom, calCursorFrom, draftFrom, null, draftTo, (d) => {
        draftFrom = d;
        activePicker = null;
        calFrom.classList.add('so-hidden');
        fromBtn.classList.remove('is-open');
        updateDraftButtons();
      });
    } else {
      calTo.classList.remove('so-hidden');
      if (draftTo) calCursorTo = new Date(draftTo.getFullYear(), draftTo.getMonth(), 1);
      renderMiniCal(calTo, calCursorTo, draftTo, draftFrom, null, (d) => {
        draftTo = d;
        activePicker = null;
        calTo.classList.add('so-hidden');
        toBtn.classList.remove('is-open');
        updateDraftButtons();
      });
    }
  }

  dateTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = datePanel.classList.toggle('is-open');
    dateTrigger.classList.toggle('is-open', open);
    if (open) {
      draftFrom = dateRange.from;
      draftTo = dateRange.to;
      updateDraftButtons();
      calFrom.classList.add('so-hidden');
      calTo.classList.add('so-hidden');
      activePicker = null;
      fromBtn.classList.remove('is-open');
      toBtn.classList.remove('is-open');
    }
  });
  fromBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activePicker === 'from') {
      activePicker = null;
      calFrom.classList.add('so-hidden');
      fromBtn.classList.remove('is-open');
    } else {
      openPicker('from');
    }
  });
  toBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activePicker === 'to') {
      activePicker = null;
      calTo.classList.add('so-hidden');
      toBtn.classList.remove('is-open');
    } else {
      openPicker('to');
    }
  });

  document.getElementById('so-date-cancel').addEventListener('click', () => {
    draftFrom = dateRange.from;
    draftTo = dateRange.to;
    datePanel.classList.remove('is-open');
    dateTrigger.classList.remove('is-open');
    calFrom.classList.add('so-hidden');
    calTo.classList.add('so-hidden');
  });
  document.getElementById('so-date-confirm').addEventListener('click', () => {
    let from = draftFrom;
    let to = draftTo;
    if (from && to && startOfDay(from).getTime() > startOfDay(to).getTime()) {
      [from, to] = [to, from];
    }
    dateRange = { from, to };
    updateDateTriggerLabel();
    datePanel.classList.remove('is-open');
    dateTrigger.classList.remove('is-open');
    calFrom.classList.add('so-hidden');
    calTo.classList.add('so-hidden');
    renderPosts();
  });

  document.addEventListener('mousedown', (e) => {
    const root = document.getElementById('so-date-filter');
    if (root && !root.contains(e.target)) {
      datePanel.classList.remove('is-open');
      dateTrigger.classList.remove('is-open');
      calFrom.classList.add('so-hidden');
      calTo.classList.add('so-hidden');
      activePicker = null;
    }
    // fecha menus ⋯ das publicações
    if (!(e.target instanceof Element) || !e.target.closest('.so-post-menu')) {
      document.querySelectorAll('.so-post-menu-drop.is-open').forEach((el) => el.classList.remove('is-open'));
      document.querySelectorAll('.so-post-menu-btn.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.setAttribute('aria-expanded', 'false');
      });
    }
    // fecha menus ⋯ dos comentários
    if (!(e.target instanceof Element) || !e.target.closest('.so-comment-menu')) {
      document.querySelectorAll('.so-comment-menu-drop.is-open').forEach((el) => el.classList.remove('is-open'));
      document.querySelectorAll('.so-comment-menu-btn.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* ── Posts ── */
  function getPostImages(post) {
    if (Array.isArray(post.images) && post.images.length) return post.images;
    if (post.image) return [post.image];
    return [];
  }

  function postImageHtml(src, postId, link, ratio) {
    const title = link ? 'Abrir link' : 'Ver em tela cheia';
    return `<button type="button" class="so-post-img${link ? ' has-link' : ''}" data-lightbox="${postId}" title="${title}" style="aspect-ratio:${ratio}"><img src="${src}" alt="" /></button>`;
  }

  function postCarouselHtml(images, postId, ratio) {
    const slides = images
      .map(
        (src, i) => `
      <div class="so-carousel-slide" data-idx="${i}">
        <img src="${src}" alt="" loading="${i === 0 ? 'eager' : 'lazy'}" />
      </div>`,
      )
      .join('');
    const dots = images
      .map(
        (_, i) => `<button type="button" class="so-carousel-dot ${i === 0 ? 'is-active' : ''}" data-carousel-dot="${i}" aria-label="Ver imagem ${i + 1}"></button>`,
      )
      .join('');
    return `
      <div class="so-post-carousel" data-carousel="${postId}">
        <div class="so-carousel-track" data-carousel-track="${postId}" tabindex="0" style="aspect-ratio:${ratio}">
          ${slides}
        </div>
        <button type="button" class="so-carousel-arrow prev" data-carousel-prev="${postId}" aria-label="Imagem anterior">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <button type="button" class="so-carousel-arrow next" data-carousel-next="${postId}" aria-label="Próxima imagem">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>
        </button>
        <span class="so-carousel-counter" data-carousel-counter="${postId}" aria-live="polite">1/${images.length}</span>
        <div class="so-carousel-dots" data-carousel-dots="${postId}">${dots}</div>
      </div>`;
  }

  function postMediaHtml(post) {
    const images = getPostImages(post);
    if (!images.length) return '';
    const ratio = post.imageRatio || '1080/1350';
    if (images.length === 1) return postImageHtml(images[0], post.id, post.imageLink, ratio);
    return postCarouselHtml(images, post.id, ratio);
  }

  function countComments(post) {
    return (post.comments || []).reduce(
      (n, c) => n + 1 + (c.replies?.length || 0),
      0,
    );
  }

  function commentMenuHtml(kind, postId, commentId, replyId) {
    const key = replyId ? `${postId}:${commentId}:${replyId}` : `${postId}:${commentId}`;
    return `
      <div class="so-comment-menu">
        <button type="button" class="so-comment-menu-btn" data-comment-menu="${key}" title="Mais opções" aria-haspopup="true" aria-expanded="false">⋯</button>
        <div class="so-comment-menu-drop" data-comment-menu-drop="${key}" role="menu">
          <button type="button" data-comment-delete="${key}" role="menuitem">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            Apagar
          </button>
        </div>
      </div>`;
  }

  function commentHtml(postId, c) {
    const replies = c.replies || [];
    const replyOpen = openReplyTo === c.id;
    return `
      <div class="so-comment" data-comment-id="${c.id}">
        <img class="so-avatar sm" src="${c.user.avatar}" alt="" />
        <div class="so-comment-main">
          <div class="so-comment-bubble">
            <div class="meta">
              <strong>${escapeHtml(c.user.name)}</strong>
              <div class="meta-right">
                <time>${formatDate(c.date)}</time>
                ${commentMenuHtml('comment', postId, c.id)}
              </div>
            </div>
            <p>${escapeHtml(c.text)}</p>
          </div>
          <div class="so-comment-actions">
            <button type="button" data-reply-toggle="${c.id}" data-post-for-reply="${postId}">Responder</button>
          </div>
          ${
            replies.length
              ? `<div class="so-comment-replies">
                  ${replies
                    .map(
                      (r) => `
                    <div class="so-comment">
                      <img class="so-avatar sm" src="${r.user.avatar}" alt="" />
                      <div class="so-comment-main">
                        <div class="so-comment-bubble">
                          <div class="meta">
                            <strong>${escapeHtml(r.user.name)}</strong>
                            <div class="meta-right">
                              <time>${formatDate(r.date)}</time>
                              ${commentMenuHtml('reply', postId, c.id, r.id)}
                            </div>
                          </div>
                          <p>${escapeHtml(r.text)}</p>
                        </div>
                      </div>
                    </div>`,
                    )
                    .join('')}
                </div>`
              : ''
          }
          <div class="so-comment-reply-compose ${replyOpen ? 'is-open' : ''}" data-reply-box="${c.id}">
            <img class="so-avatar sm" src="${CURRENT_USER.avatar}" alt="" />
            <div class="wrap">
              <input
                type="text"
                placeholder="Escreva uma resposta..."
                data-reply-input="${c.id}"
                data-post-for-reply="${postId}"
                value="${escapeHtml(replyDrafts[c.id] || '')}"
              />
              <button type="button" class="send" data-reply-send="${c.id}" data-post-for-reply="${postId}" title="Enviar resposta">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderPosts() {
    const list = document.getElementById('so-posts');
    const visible = posts.filter(
      (p) =>
        matchesFeed(p, activeFeed) &&
        matchesDateRange(p.date, dateRange) &&
        matchesPostSearch(p, postSearchQuery),
    );
    if (!visible.length) {
      const feedLabel = FEEDS.find((f) => f.id === activeFeed)?.label || 'este fórum';
      list.innerHTML = `
        <div class="so-empty">
          <p>${
            postSearchQuery.trim()
              ? 'Nenhuma publicação encontrada'
              : `Nenhuma publicação em ${escapeHtml(feedLabel)}`
          }</p>
          <p class="sub">${
            postSearchQuery.trim()
              ? 'Tente outro termo de busca'
              : 'Seja o primeiro a publicar neste fórum'
          }</p>
        </div>`;
      return;
    }
    list.innerHTML = visible
      .map((post) => {
        const commentsOpen = openComments.has(post.id);
        const totalComments = countComments(post);
        return `
        <article class="so-card" data-post="${post.id}">
          <div class="so-post-header">
            <div class="so-post-user">
              <img class="so-avatar" src="${post.user.avatar}" alt="${escapeHtml(post.user.name)}" />
              <div>
                <p class="name">${escapeHtml(post.user.name)}</p>
                <p class="date">${formatPostDate(post.date)}</p>
              </div>
            </div>
            <div class="so-post-menu">
              <button type="button" class="so-post-menu-btn" data-post-menu="${post.id}" title="Mais opções" aria-haspopup="true" aria-expanded="false">⋯</button>
              <div class="so-post-menu-drop" data-post-menu-drop="${post.id}" role="menu">
                <button type="button" data-post-delete="${post.id}" role="menuitem">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                  Apagar
                </button>
              </div>
            </div>
          </div>
          <div class="so-post-body">
            ${post.content ? `<p class="content">${escapeHtml(post.content)}</p>` : ''}
            ${postMediaHtml(post)}
            ${post.video ? videoBlockHtml(post.video) : ''}
            ${post.file ? fileRowHtml(post.file, { postId: post.id }) : ''}
          </div>
          <div class="so-post-actions">
            <button type="button" class="so-act ${post.liked ? 'is-on' : ''}" data-like="${post.id}">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="${post.liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              <span>${post.liked ? 'Curtido' : 'Curtir'}</span>
              <span class="count">· ${post.likes}</span>
            </button>
            <button type="button" class="so-act ${commentsOpen ? 'is-on' : ''}" data-comments="${post.id}">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
              Comentários
              <span class="count">· ${totalComments}</span>
            </button>
          </div>
          <div class="so-comments ${commentsOpen ? 'is-open' : ''}" data-comments-box="${post.id}">
            ${
              post.comments.length === 0
                ? '<p class="so-comment-empty">Seja o primeiro a comentar</p>'
                : post.comments.map((c) => commentHtml(post.id, c)).join('')
            }
            <div class="so-comment-compose">
              <img class="so-avatar sm" src="${CURRENT_USER.avatar}" alt="" />
              <div class="wrap">
                <input type="text" placeholder="Escreva um comentário..." data-comment-input="${post.id}" value="${escapeHtml(commentDrafts[post.id] || '')}" />
                <button type="button" class="send" data-comment-send="${post.id}" title="Enviar">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                </button>
              </div>
            </div>
          </div>
        </article>`;
      })
      .join('');

    list.querySelectorAll('[data-file-dl][data-file-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.filePost);
        const post = posts.find((p) => p.id === id);
        if (post?.file) downloadAttachedFile(post.file);
      });
    });

    list.querySelectorAll('[data-post-menu]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.postMenu;
        const drop = list.querySelector(`[data-post-menu-drop="${id}"]`);
        const wasOpen = drop?.classList.contains('is-open');
        // fecha outros menus
        list.querySelectorAll('.so-post-menu-drop.is-open').forEach((el) => el.classList.remove('is-open'));
        list.querySelectorAll('.so-post-menu-btn.is-open').forEach((el) => {
          el.classList.remove('is-open');
          el.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen && drop) {
          drop.classList.add('is-open');
          btn.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
    list.querySelectorAll('[data-post-delete]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.postDelete);
        posts = posts.filter((p) => p.id !== id);
        openComments.delete(id);
        renderPosts();
      });
    });
    list.querySelectorAll('[data-comment-menu]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.dataset.commentMenu;
        const drop = list.querySelector(`[data-comment-menu-drop="${key}"]`);
        const wasOpen = drop?.classList.contains('is-open');
        list.querySelectorAll('.so-comment-menu-drop.is-open').forEach((el) => el.classList.remove('is-open'));
        list.querySelectorAll('.so-comment-menu-btn.is-open').forEach((el) => {
          el.classList.remove('is-open');
          el.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen && drop) {
          drop.classList.add('is-open');
          btn.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
    list.querySelectorAll('[data-comment-delete]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const [postId, commentId, replyId] = btn.dataset.commentDelete.split(':').map(Number);
        const post = posts.find((p) => p.id === postId);
        if (!post) return;
        const comment = post.comments.find((c) => c.id === commentId);
        if (!comment) return;
        if (replyId) {
          comment.replies = (comment.replies || []).filter((r) => r.id !== replyId);
        } else {
          post.comments = post.comments.filter((c) => c.id !== commentId);
        }
        renderPosts();
      });
    });
    list.querySelectorAll('[data-like]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.like);
        const post = posts.find((p) => p.id === id);
        if (!post) return;
        post.liked = !post.liked;
        post.likes = Math.max(0, post.likes + (post.liked ? 1 : -1));
        renderPosts();
      });
    });
    list.querySelectorAll('[data-comments]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.comments);
        if (openComments.has(id)) {
          openComments.delete(id);
          openReplyTo = null;
        } else {
          openComments.add(id);
        }
        renderPosts();
      });
    });
    list.querySelectorAll('[data-comment-input]').forEach((input) => {
      const id = Number(input.dataset.commentInput);
      const sendBtn = list.querySelector(`[data-comment-send="${id}"]`);
      const sync = () => {
        commentDrafts[id] = input.value;
        sendBtn?.classList.toggle('is-ready', !!input.value.trim());
      };
      input.addEventListener('input', sync);
      sync();
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendComment(id);
        }
      });
      sendBtn?.addEventListener('click', () => sendComment(id));
    });

    // Responder a comentário
    list.querySelectorAll('[data-reply-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const commentId = Number(btn.dataset.replyToggle);
        const postId = Number(btn.dataset.postForReply);
        openComments.add(postId);
        openReplyTo = openReplyTo === commentId ? null : commentId;
        renderPosts();
        if (openReplyTo === commentId) {
          setTimeout(() => {
            document.querySelector(`[data-reply-input="${commentId}"]`)?.focus();
          }, 0);
        }
      });
    });
    list.querySelectorAll('[data-reply-input]').forEach((input) => {
      const commentId = Number(input.dataset.replyInput);
      const postId = Number(input.dataset.postForReply);
      const sendBtn = list.querySelector(`[data-reply-send="${commentId}"]`);
      const sync = () => {
        replyDrafts[commentId] = input.value;
        sendBtn?.classList.toggle('is-ready', !!input.value.trim());
      };
      input.addEventListener('input', sync);
      sync();
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendReply(postId, commentId);
        }
      });
      sendBtn?.addEventListener('click', () => sendReply(postId, commentId));
    });

    list.querySelectorAll('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.lightbox);
        const post = posts.find((p) => p.id === id);
        const images = post ? getPostImages(post) : [];
        if (!images.length) return;
        if (post.imageLink) {
          window.open(post.imageLink, '_blank', 'noopener,noreferrer');
          return;
        }
        openLightbox(images, 0, undefined, post.imageRatio);
      });
    });

    /* ── Carrossel de imagens do post ── */
    list.querySelectorAll('[data-carousel-track]').forEach((track) => {
      const postId = Number(track.dataset.carouselTrack);
      const post = posts.find((p) => p.id === postId);
      const images = post ? getPostImages(post) : [];
      const carousel = track.closest('.so-post-carousel');
      const counter = carousel?.querySelector('[data-carousel-counter]');
      const dots = carousel?.querySelectorAll('[data-carousel-dot]');

      const goTo = (idx, smooth = true) => {
        const clamped = Math.max(0, Math.min(images.length - 1, idx));
        track.scrollTo({ left: clamped * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
      };

      const syncActive = () => {
        const idx = Math.round(track.scrollLeft / (track.clientWidth || 1));
        if (counter) counter.textContent = `${idx + 1}/${images.length}`;
        dots?.forEach((d) => d.classList.toggle('is-active', Number(d.dataset.carouselDot) === idx));
      };

      let scrollRaf = null;
      track.addEventListener('scroll', () => {
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
        scrollRaf = requestAnimationFrame(syncActive);
      });

      carousel?.querySelector('[data-carousel-prev]')?.addEventListener('click', () => {
        goTo(Math.round(track.scrollLeft / (track.clientWidth || 1)) - 1);
      });
      carousel?.querySelector('[data-carousel-next]')?.addEventListener('click', () => {
        goTo(Math.round(track.scrollLeft / (track.clientWidth || 1)) + 1);
      });
      dots?.forEach((d) => {
        d.addEventListener('click', () => goTo(Number(d.dataset.carouselDot)));
      });
      track.querySelectorAll('[data-idx]').forEach((slide) => {
        slide.addEventListener('click', () => {
          const idx = Math.round(track.scrollLeft / (track.clientWidth || 1));
          openLightbox(images, idx, undefined, post?.imageRatio);
        });
      });
    });
  }

  function sendComment(postId) {
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    post.comments.push({
      id: Date.now(),
      user: CURRENT_USER,
      text,
      date: new Date(),
      replies: [],
    });
    commentDrafts[postId] = '';
    openComments.add(postId);
    renderPosts();
  }

  function sendReply(postId, commentId) {
    const text = (replyDrafts[commentId] || '').trim();
    if (!text) return;
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    const comment = post.comments.find((c) => c.id === commentId);
    if (!comment) return;
    if (!comment.replies) comment.replies = [];
    comment.replies.push({
      id: Date.now(),
      user: CURRENT_USER,
      text,
      date: new Date(),
    });
    replyDrafts[commentId] = '';
    openReplyTo = null;
    openComments.add(postId);
    renderPosts();
  }

  /* ── Lightbox ── */
  const lightbox = document.getElementById('so-lightbox');
  const lightboxImg = document.getElementById('so-lightbox-img');
  const lightboxLink = document.getElementById('so-lightbox-link');
  const lightboxPrev = document.getElementById('so-lightbox-prev');
  const lightboxNext = document.getElementById('so-lightbox-next');
  const lightboxCounter = document.getElementById('so-lightbox-counter');
  const lightboxDots = document.getElementById('so-lightbox-dots');
  let lightboxImages = [];
  let lightboxIndex = 0;
  let lightboxRatio = '1080/1350';

  function renderLightboxSlide() {
    lightboxImg.src = lightboxImages[lightboxIndex];
    lightboxImg.style.aspectRatio = lightboxRatio;
    const multi = lightboxImages.length > 1;
    lightboxPrev.classList.toggle('so-hidden', !multi);
    lightboxNext.classList.toggle('so-hidden', !multi);
    lightboxCounter.classList.toggle('so-hidden', !multi);
    lightboxDots.classList.toggle('so-hidden', !multi);
    if (multi) {
      lightboxCounter.textContent = `${lightboxIndex + 1}/${lightboxImages.length}`;
      lightboxDots.innerHTML = lightboxImages
        .map((_, i) => `<button type="button" class="${i === lightboxIndex ? 'is-active' : ''}" data-idx="${i}" aria-label="Ver imagem ${i + 1}"></button>`)
        .join('');
      lightboxDots.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => {
          lightboxIndex = Number(b.dataset.idx);
          renderLightboxSlide();
        });
      });
    }
  }
  function goToLightboxSlide(delta) {
    if (!lightboxImages.length) return;
    lightboxIndex = (lightboxIndex + delta + lightboxImages.length) % lightboxImages.length;
    renderLightboxSlide();
  }

  function openLightbox(images, startIndex, link, ratio) {
    lightboxImages = Array.isArray(images) ? images : [images];
    lightboxIndex = startIndex || 0;
    lightboxRatio = ratio || '1080/1350';
    renderLightboxSlide();
    if (link) {
      lightboxLink.href = link;
      lightboxLink.classList.remove('so-hidden');
    } else {
      lightboxLink.classList.add('so-hidden');
    }
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === document.getElementById('so-lightbox-close')) closeLightbox();
  });
  document.getElementById('so-lightbox-close').addEventListener('click', closeLightbox);
  lightboxImg.addEventListener('click', (e) => e.stopPropagation());
  lightboxLink.addEventListener('click', (e) => e.stopPropagation());
  lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    goToLightboxSlide(-1);
  });
  lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    goToLightboxSlide(1);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeLinkModal();
      closeVideoModal();
    }
    if (lightbox.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') goToLightboxSlide(-1);
      if (e.key === 'ArrowRight') goToLightboxSlide(1);
    }
  });

  /* ── Topbar user menu ── */
  const userBtn = document.getElementById('so-user-btn');
  const userDrop = document.getElementById('so-user-dropdown');
  const userWrap = document.getElementById('so-user-wrap');
  const areaToggle = document.getElementById('so-ud-minha-area');
  const areaSub = document.getElementById('so-ud-minha-area-sub');
  const perfilToggle = document.getElementById('so-ud-perfil');
  const perfilSub = document.getElementById('so-ud-perfil-sub');
  const portalToggle = document.getElementById('so-ud-portal-toggle');
  const portalSub = document.getElementById('so-ud-portal-sub');
  const roleLabel = document.getElementById('so-ud-role');
  const portalLabel = document.getElementById('so-ud-portal');

  function setSubOpen(toggle, sub, open) {
    sub?.classList.toggle('is-open', open);
    toggle?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeAllSubs() {
    setSubOpen(areaToggle, areaSub, false);
    setSubOpen(perfilToggle, perfilSub, false);
    setSubOpen(portalToggle, portalSub, false);
  }

  function closeUserMenu() {
    userDrop?.classList.remove('is-open');
    closeAllSubs();
  }

  function toggleDesktopUserMenu(e) {
    e.stopPropagation();
    const open = userDrop?.classList.toggle('is-open');
    userBtn?.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) closeAllSubs();
  }

  // Mobile: tela de perfil (igual Vitrine). Desktop: dropdown.
  if (window.MobileProfile) {
    MobileProfile.bindAvatar(userBtn, { onDesktopClick: toggleDesktopUserMenu });
  } else {
    userBtn?.addEventListener('click', toggleDesktopUserMenu);
  }

  areaToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !areaSub?.classList.contains('is-open');
    closeAllSubs();
    setSubOpen(areaToggle, areaSub, open);
  });

  perfilToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !perfilSub?.classList.contains('is-open');
    closeAllSubs();
    setSubOpen(perfilToggle, perfilSub, open);
  });

  portalToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !portalSub?.classList.contains('is-open');
    closeAllSubs();
    setSubOpen(portalToggle, portalSub, open);
  });

  // Perfis IJC no menu (Cuidador, Multiplicador, Supervisor e Avaliador) e o perfil ativo marcado
  if (window.LectorPerfil && perfilSub) {
    const modelo = perfilSub.querySelector('[data-perfil="aluno"]');
    window.LectorPerfil.PERFIS.forEach((pf) => {
      if (!modelo || perfilSub.querySelector('[data-perfil="' + pf.id + '"]')) return;
      const n = modelo.cloneNode(true);
      n.setAttribute('data-perfil', pf.id);
      n.setAttribute('data-perfil-label', pf.label);
      n.classList.remove('is-active');
      const l = n.querySelector('.lbl'), s2 = n.querySelector('.sub');
      if (l) l.textContent = pf.label;
      if (s2) s2.textContent = pf.sub;
      perfilSub.appendChild(n);
    });
    const ativoId = window.LectorPerfil.ler();
    perfilSub.querySelectorAll('[data-perfil]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-perfil') === ativoId));
    const pa = window.LectorPerfil.PERFIS.find((x) => x.id === ativoId);
    if (roleLabel && pa) roleLabel.textContent = pa.label;
  }

  perfilSub?.querySelectorAll('[data-perfil]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const label = btn.getAttribute('data-perfil-label') || 'Aluno';
      // Cada perfil vai para a sua tela (aluno fica aqui; cuidador vai à jornada; equipe e administrador, ao painel)
      if (window.LectorPerfil && window.LectorPerfil.selecionar(btn.getAttribute('data-perfil'))) return;
      perfilSub.querySelectorAll('[data-perfil]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (roleLabel) roleLabel.textContent = label;
      setSubOpen(perfilToggle, perfilSub, false);
    });
  });

  portalSub?.querySelectorAll('[data-portal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const label = btn.getAttribute('data-portal-label') || 'Portal Lector';
      portalSub.querySelectorAll('[data-portal]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (portalLabel) portalLabel.textContent = label;
      setSubOpen(portalToggle, portalSub, false);
    });
  });

  document.addEventListener('click', (e) => {
    if (userWrap && !userWrap.contains(e.target)) closeUserMenu();
  });
  document.getElementById('so-mobile-search-open')?.addEventListener('click', () => {
    document.getElementById('so-mobile-search')?.classList.add('is-open');
  });
  document.getElementById('so-mobile-search-close')?.addEventListener('click', () => {
    document.getElementById('so-mobile-search')?.classList.remove('is-open');
  });

  /* ── Busca de publicações ── */
  document.getElementById('so-post-search')?.addEventListener('input', (e) => {
    postSearchQuery = e.target.value;
    renderPosts();
  });

  /* ── Init ── */
  renderBanner();
  renderFeeds();
  updatePublishState();
  updateDateTriggerLabel();
  renderPosts();
})();
