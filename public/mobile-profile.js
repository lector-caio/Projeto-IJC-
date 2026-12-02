/**
 * Menu de perfil mobile — mesmo fluxo da ProfileScreen da Vitrine.
 * Uso: MobileProfile.bindAvatar('#ma-user-btn') ou MobileProfile.open()
 */
(function () {
  const BREAKPOINT = 1024;
  const AREA_LINKS = [
    { href: '/minha-area.html#treinamentos', label: 'Meus Treinamentos', icon: 'play' },
    { href: '/minha-area.html#trilhas', label: 'Minhas Trilhas', icon: 'compass' },
    { href: '/minha-area.html#habilidades', label: 'Minhas Habilidades', icon: 'star' },
    { href: '/minha-area.html#certificados', label: 'Meus Certificados', icon: 'award' },
    { href: '/minha-area.html#pontuacoes', label: 'Minhas Pontuações', icon: 'trophy' },
    { href: '/minha-area.html#loja', label: 'Loja de Recompensas', icon: 'gift' },
    { href: '/minha-area.html#calendario', label: 'Meu Calendário', icon: 'calendar' },
    { href: '/minha-area.html#compras', label: 'Minhas Compras', icon: 'bag' },
    { href: '/minha-area.html#cadastro', label: 'Meu Cadastro', icon: 'user' },
  ];
  const PROFILES = [
    { id: 'aluno', label: 'Aluno', sub: 'Lector' },
    { id: 'administrador', label: 'Administrador', sub: 'Lector' },
    { id: 'cuidador', label: 'Cuidador', sub: 'IJC · Jornada TEA' },
    { id: 'multiplicador', label: 'Multiplicador', sub: 'IJC · Jornada TEA' },
    { id: 'supervisor', label: 'Supervisor', sub: 'IJC · Jornada TEA' },
    { id: 'avaliador', label: 'Avaliador', sub: 'IJC · Jornada TEA' },
  ];
  const PORTALS = [
    { id: 'lector', nome: 'Portal Lector', sigla: 'PL', cls: 'is-ls' },
    { id: 'esmp', nome: 'Portal Corporativo', sigla: 'PC', cls: 'is-es' },
    { id: 'cigam', nome: 'Portal Conecta', sigla: 'CN', cls: 'is-cg' },
    { id: 'unimed', nome: 'Portal Evoluir', sigla: 'EV', cls: 'is-uv' },
    { id: 'sicoob', nome: 'Portal Saber', sigla: 'SB', cls: 'is-si' },
    { id: 'digicon', nome: 'Portal Integra', sigla: 'IN', cls: 'is-gd' },
  ];
  const IDIOMAS = [
    { id: 'pt-br', label: 'Português', country: 'Brasil', locale: 'Português do Brasil' },
    { id: 'en', label: 'English', country: 'Estados Unidos', locale: 'English (US)' },
    { id: 'es', label: 'Español', country: 'España', locale: 'Español de España' },
  ];

  const ICONS = {
    back: '<path d="m15 18-6-6 6-6"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
    dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    play: '<path d="M8 5.14v14l11-7-11-7z" fill="currentColor" stroke="none"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2 6.3-6.4 2.1 2-6.3z"/>',
    star: '<path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.2 21 12 17.27 5.8 21 7 14.14l-5-4.87 7.1-1.01z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    access: '<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/>',
    download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    logout: '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    awardMedal: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5"/>',
  };

  function svg(name, size = 18) {
    const d = ICONS[name] || ICONS.user;
    const fill = name === 'play' ? '' : ' fill="none"';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"${fill} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  }

  let state = {
    perfil: (window.LectorPerfil && window.LectorPerfil.ler()) || 'aluno',
    portal: 'lector',
    idioma: 'pt-br',
    openSection: null, // 'area' | 'perfil' | 'portal' | 'idioma' | null
  };
  let root = null;
  let swipeStartX = 0;
  let mounted = false;

  function isMobile() {
    return window.innerWidth < BREAKPOINT;
  }

  function injectStyles() {
    if (document.getElementById('mp-styles')) return;
    const style = document.createElement('style');
    style.id = 'mp-styles';
    style.textContent = `
      .mp-screen {
        position: fixed; inset: 0; z-index: 90;
        display: flex; flex-direction: column; overflow: hidden;
        background: #F2F2F7;
        transform: translateX(100%);
        visibility: hidden; pointer-events: none;
        transition: transform 0.32s cubic-bezier(0.16,1,0.3,1), visibility 0.32s;
      }
      .mp-screen.is-open {
        transform: translateX(0);
        visibility: visible; pointer-events: auto;
      }
      @media (min-width: 1024px) {
        .mp-screen { display: none !important; }
      }
      .mp-header {
        flex-shrink: 0; position: relative;
        display: flex; align-items: center; justify-content: center;
        height: 2.75rem; background: #fff; border-bottom: 1px solid #e5e7eb;
      }
      .mp-header .mp-back {
        position: absolute; left: 0.5rem; top: 0; bottom: 0;
        display: inline-flex; align-items: center; gap: 0.15rem;
        border: none; background: none; color: var(--theme-primary, #FF7A1A);
        font-size: 1.0625rem; font-family: inherit; cursor: pointer; padding: 0 0.5rem;
      }
      .mp-header .mp-title {
        font-size: 1.0625rem; font-weight: 600; color: #111827;
      }
      .mp-body {
        flex: 1; overflow-y: auto; padding: 1.5rem 0 2rem;
        -webkit-overflow-scrolling: touch;
      }
      .mp-card {
        background: #fff; border-radius: 1rem; margin: 0 1rem 0.75rem;
        overflow: hidden;
      }
      .mp-identity {
        display: flex; align-items: center; gap: 0.75rem;
        padding: 1rem; margin-bottom: 1.5rem;
      }
      .mp-identity img {
        width: 3.5rem; height: 3.5rem; border-radius: 999px; object-fit: cover; flex-shrink: 0;
      }
      .mp-identity .n { font-size: 1.0625rem; font-weight: 600; color: #111827; line-height: 1.3; }
      .mp-identity .e { font-size: 0.8125rem; color: #6b7280; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mp-identity .role { font-size: 0.8125rem; font-weight: 600; color: var(--theme-primary, #FF7A1A); margin-top: 0.1rem; }
      .mp-identity .pts {
        display: flex; flex-direction: column; align-items: center; gap: 0.1rem; flex-shrink: 0;
        font-size: 0.75rem; font-weight: 600; color: #374151;
      }
      .mp-identity .pts svg { color: #fbbf24; width: 1.25rem; height: 1.25rem; }
      .mp-row {
        width: 100%; display: flex; align-items: center; gap: 0.75rem;
        min-height: 3.25rem; padding: 0 1rem; border: none; background: #fff;
        font-family: inherit; font-size: 0.9375rem; color: #111827;
        text-align: left; cursor: pointer; transition: background 0.12s;
      }
      .mp-row:active { background: #f3f4f6; }
      .mp-row.strong { font-weight: 600; }
      .mp-row.danger { color: #ef4444; }
      .mp-row.danger svg { color: #f87171; }
      .mp-row > svg:first-child { color: #9ca3af; flex-shrink: 0; }
      .mp-row .mp-label { flex: 1; min-width: 0; }
      .mp-row .mp-chevron { color: #C7C7CC; flex-shrink: 0; transition: transform 0.18s; }
      .mp-row.is-open .mp-chevron { transform: rotate(90deg); color: var(--theme-primary, #FF7A1A); }
      .mp-row.is-open .mp-label { color: var(--theme-primary, #FF7A1A); }
      .mp-row .mp-badge {
        min-width: 1.125rem; height: 1.125rem; padding: 0 0.25rem; border-radius: 999px;
        background: var(--theme-primary, #FF7A1A); color: #fff;
        font-size: 0.6875rem; font-weight: 600;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .mp-sep { height: 1px; background: #f3f4f6; margin-left: 2.875rem; }
      .mp-sub { display: none; border-top: 1px solid #f3f4f6; }
      .mp-sub.is-open { display: block; }
      .mp-sub-item {
        width: 100%; display: flex; align-items: center; gap: 0.75rem;
        min-height: 3.125rem; padding: 0 1rem; border: none; border-bottom: 1px solid #f3f4f6;
        background: #fff; font-family: inherit; text-align: left; cursor: pointer;
      }
      .mp-sub-item:last-child { border-bottom: none; }
      .mp-sub-item:active { background: #f3f4f6; }
      .mp-sub-item.is-active { background: rgba(255,122,26,0.04); }
      .mp-sub-item .mp-ico {
        width: 2rem; height: 2rem; border-radius: 999px;
        display: inline-flex; align-items: center; justify-content: center;
        background: #f3f4f6; color: #9ca3af; flex-shrink: 0;
      }
      .mp-sub-item.is-active .mp-ico {
        background: rgba(255,122,26,0.1); color: var(--theme-primary, #FF7A1A);
      }
      .mp-sub-item .mp-ico.sq { border-radius: 0.5rem; font-size: 0.625rem; font-weight: 700; }
      .mp-sub-item .mp-ico.is-ls { background: #fff7ed; color: #ea580c; }
      .mp-sub-item .mp-ico.is-es { background: #eff6ff; color: #2563eb; }
      .mp-sub-item .mp-ico.is-cg { background: #f5f3ff; color: #7c3aed; }
      .mp-sub-item .mp-ico.is-uv { background: #ecfdf5; color: #059669; }
      .mp-sub-item .mp-ico.is-si { background: #f0fdfa; color: #0d9488; }
      .mp-sub-item .mp-ico.is-gd { background: #f1f5f9; color: #475569; }
      .mp-sub-item .t { flex: 1; min-width: 0; }
      .mp-sub-item .t .l { display: block; font-size: 0.9375rem; font-weight: 500; color: #1f2937; }
      .mp-sub-item.is-active .t .l { color: var(--theme-primary, #FF7A1A); font-weight: 600; }
      .mp-sub-item .t .s { display: block; font-size: 0.75rem; color: #9ca3af; margin-top: 0.1rem; }
      .mp-sub-item .mp-check { color: var(--theme-primary, #FF7A1A); opacity: 0; flex-shrink: 0; }
      .mp-sub-item.is-active .mp-check { opacity: 1; }
      .mp-lang-row .mp-lang-meta {
        display: block; font-size: 0.75rem; color: #9ca3af; margin-top: 0.15rem;
      }
      .mp-spacer { height: 2rem; }
      body.mp-open { overflow: hidden; }
    `;
    document.head.appendChild(style);
  }

  function buildHTML() {
    const userName = (window.NavLector && typeof window.NavLector.obterNomeUsuario === 'function')
      ? window.NavLector.obterNomeUsuario()
      : (localStorage.getItem('lector_user_name') || sessionStorage.getItem('welcomeUserName') || 'Aluno');
    const userEmail = (window.NavLector && typeof window.NavLector.obterEmailUsuario === 'function')
      ? window.NavLector.obterEmailUsuario()
      : (localStorage.getItem('lector_user_email') || 'aluno@empresa.com.br');
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=FF7A1A&color=fff&size=100`;

    const areaRows = AREA_LINKS.map((item, i) => `
      <button type="button" class="mp-row" data-href="${item.href}">
        ${svg(item.icon, 18)}
        <span class="mp-label">${item.label}</span>
        <span class="mp-chevron">${svg('chevron', 16)}</span>
      </button>
      ${i < AREA_LINKS.length - 1 ? '<div class="mp-sep"></div>' : ''}
    `).join('');

    return `
      <div class="mp-screen" id="mp-screen" role="dialog" aria-modal="true" aria-label="Menu do usuário" aria-hidden="true">
        <div class="mp-header">
          <button type="button" class="mp-back" id="mp-back" aria-label="Voltar">
            ${svg('back', 20)}
            <span>Voltar</span>
          </button>
          <span class="mp-title">Perfil</span>
        </div>
        <div class="mp-body">
          <div class="mp-card mp-identity">
            <img src="${avatarUrl}" alt="${userName}" />
            <div class="min-w-0" style="flex:1;min-width:0">
              <div class="n">${userName}</div>
              <div class="e">${userEmail}</div>
              <div class="role" id="mp-role-label">Aluno</div>
            </div>
            <div class="pts">
              ${svg('awardMedal', 20)}
              <span>1.324 pts</span>
            </div>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong" data-href="/social.html">
              ${svg('share', 18)}
              <span class="mp-label">Social</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong" data-mp-toggle="area" id="mp-toggle-area">
              ${svg('dashboard', 18)}
              <span class="mp-label">Minha Área</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
            <div class="mp-sub" id="mp-sub-area" data-mp-sub="area">
              ${areaRows}
            </div>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong" data-mp-toggle="perfil" id="mp-toggle-perfil">
              ${svg('users', 18)}
              <span class="mp-label">Selecionar perfil</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
            <div class="mp-sub" id="mp-sub-perfil" data-mp-sub="perfil"></div>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong" data-mp-toggle="portal" id="mp-toggle-portal">
              ${svg('grid', 18)}
              <span class="mp-label">Selecionar portal</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
            <div class="mp-sub" id="mp-sub-portal" data-mp-sub="portal"></div>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong" data-mp-action="notif">
              ${svg('bell', 18)}
              <span class="mp-label">Notificações</span>
              <span class="mp-badge">3</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
            <div class="mp-sep"></div>
            <button type="button" class="mp-row strong" data-mp-action="chat">
              ${svg('chat', 18)}
              <span class="mp-label">Chat</span>
              <span class="mp-badge">2</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong mp-lang-row" data-mp-toggle="idioma" id="mp-toggle-idioma">
              ${svg('globe', 18)}
              <span class="mp-label">
                Idioma
                <span class="mp-lang-meta" id="mp-idioma-meta">Português · Brasil</span>
              </span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
            <div class="mp-sub" id="mp-sub-idioma" data-mp-sub="idioma"></div>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong" data-mp-action="acessibilidade">
              ${svg('access', 18)}
              <span class="mp-label">Acessibilidade</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
          </div>

          <div class="mp-card">
            <button type="button" class="mp-row strong" data-mp-action="instalar">
              ${svg('download', 18)}
              <span class="mp-label">Instalar app</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
            <div class="mp-sep"></div>
            <button type="button" class="mp-row strong" data-mp-action="certificado">
              ${svg('checkCircle', 18)}
              <span class="mp-label">Validar certificado</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
            <div class="mp-sep"></div>
            <button type="button" class="mp-row strong" data-mp-action="glossario">
              ${svg('book', 18)}
              <span class="mp-label">Ver glossário</span>
              <span class="mp-chevron">${svg('chevron', 16)}</span>
            </button>
          </div>

          <div class="mp-card" style="margin-top:0.75rem">
            <button type="button" class="mp-row strong danger" data-mp-action="sair">
              ${svg('logout', 18)}
              <span class="mp-label">Sair</span>
            </button>
          </div>
          <div class="mp-spacer"></div>
        </div>
      </div>
    `;
  }

  function toast(msg) {
    if (typeof window.toast === 'function') {
      window.toast(msg);
      return;
    }
    let el = document.getElementById('mp-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mp-toast';
      el.style.cssText = 'position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);z-index:100;background:#111827;color:#fff;padding:0.6rem 1rem;border-radius:999px;font-size:0.8125rem;font-weight:600;opacity:0;transition:opacity 0.2s;pointer-events:none;max-width:90vw;text-align:center';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 2000);
  }

  function renderPerfilSub() {
    const el = root.querySelector('#mp-sub-perfil');
    if (!el) return;
    el.innerHTML = PROFILES.map(p => {
      const active = state.perfil === p.id;
      return `
        <button type="button" class="mp-sub-item ${active ? 'is-active' : ''}" data-perfil="${p.id}">
          <span class="mp-ico">${svg('user', 16)}</span>
          <span class="t"><span class="l">${p.label}</span><span class="s">${p.sub}</span></span>
          <span class="mp-check">${svg('check', 16)}</span>
        </button>`;
    }).join('');
    el.querySelectorAll('[data-perfil]').forEach(btn => {
      btn.addEventListener('click', () => {
        // Cada perfil vai para a sua tela (aluno fica aqui; cuidador vai à jornada; equipe e administrador, ao painel)
        if (window.LectorPerfil && window.LectorPerfil.selecionar(btn.getAttribute('data-perfil'))) return;
        state.perfil = btn.getAttribute('data-perfil');
        const p = PROFILES.find(x => x.id === state.perfil);
        const roleEl = root.querySelector('#mp-role-label');
        if (roleEl && p) roleEl.textContent = p.label;
        // sync desktop dropdown labels if present
        document.querySelectorAll('#ma-ud-role, #so-ud-role').forEach(n => {
          if (p) n.textContent = p.label;
        });
        document.querySelectorAll('[data-perfil]').forEach(b => {
          b.classList.toggle('is-active', b.getAttribute('data-perfil') === state.perfil);
        });
        setOpenSection(null);
        toast(`Perfil alterado para ${p?.label || ''}`);
        renderPerfilSub();
      });
    });
  }

  function renderPortalSub() {
    const el = root.querySelector('#mp-sub-portal');
    if (!el) return;
    el.innerHTML = PORTALS.map(p => {
      const active = state.portal === p.id;
      return `
        <button type="button" class="mp-sub-item ${active ? 'is-active' : ''}" data-portal="${p.id}">
          <span class="mp-ico sq ${p.cls}">${p.sigla}</span>
          <span class="t"><span class="l">${p.nome}</span></span>
          <span class="mp-check">${svg('check', 16)}</span>
        </button>`;
    }).join('');
    el.querySelectorAll('[data-portal]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.portal = btn.getAttribute('data-portal');
        const p = PORTALS.find(x => x.id === state.portal);
        document.querySelectorAll('#ma-ud-portal, #so-ud-portal').forEach(n => {
          if (p) n.textContent = p.nome;
        });
        setOpenSection(null);
        toast(`Portal alterado para ${p?.nome || ''}`);
        renderPortalSub();
      });
    });
  }

  function renderIdiomaSub() {
    const el = root.querySelector('#mp-sub-idioma');
    if (!el) return;
    el.innerHTML = IDIOMAS.map(lang => {
      const active = state.idioma === lang.id;
      return `
        <button type="button" class="mp-sub-item ${active ? 'is-active' : ''}" data-idioma="${lang.id}">
          <span class="mp-ico" style="opacity:0"></span>
          <span class="t">
            <span class="l">${lang.label}</span>
            <span class="s">${lang.country} · ${lang.locale}</span>
          </span>
          <span class="mp-check">${svg('check', 16)}</span>
        </button>`;
    }).join('');
    el.querySelectorAll('[data-idioma]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.idioma = btn.getAttribute('data-idioma');
        const lang = IDIOMAS.find(x => x.id === state.idioma);
        const meta = root.querySelector('#mp-idioma-meta');
        if (meta && lang) meta.textContent = `${lang.label} · ${lang.country}`;
        setOpenSection(null);
        toast(`Idioma: ${lang?.label || ''}`);
        renderIdiomaSub();
      });
    });
  }

  function setOpenSection(id) {
    state.openSection = state.openSection === id ? null : id;
    ['area', 'perfil', 'portal', 'idioma'].forEach(key => {
      const toggle = root.querySelector(`[data-mp-toggle="${key}"]`);
      const sub = root.querySelector(`[data-mp-sub="${key}"]`);
      const open = state.openSection === key;
      toggle?.classList.toggle('is-open', open);
      sub?.classList.toggle('is-open', open);
    });
  }

  function bindEvents() {
    root.querySelector('#mp-back')?.addEventListener('click', close);

    root.querySelectorAll('[data-mp-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        setOpenSection(btn.getAttribute('data-mp-toggle'));
      });
    });

    root.querySelectorAll('[data-href]').forEach(btn => {
      btn.addEventListener('click', () => {
        const href = btn.getAttribute('data-href');
        if (href) window.location.href = href;
      });
    });

    root.querySelectorAll('[data-mp-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-mp-action');
        const messages = {
          notif: 'Abrindo notificações…',
          chat: 'Abrindo chat…',
          acessibilidade: 'Acessibilidade…',
          instalar: 'Instalar app…',
          certificado: 'Validar certificado…',
          glossario: 'Ver glossário…',
          sair: 'Saindo…',
        };
        toast(messages[action] || action);
        if (action === 'sair') close();
      });
    });

    // swipe right to close
    root.addEventListener('touchstart', (e) => {
      swipeStartX = e.touches[0].clientX;
    }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (e.changedTouches[0].clientX - swipeStartX > 60) close();
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root?.classList.contains('is-open')) close();
    });
  }

  function mount() {
    if (mounted) return;
    injectStyles();
    const wrap = document.createElement('div');
    wrap.innerHTML = buildHTML().trim();
    root = wrap.firstElementChild;
    document.body.appendChild(root);
    bindEvents();
    renderPerfilSub();
    renderPortalSub();
    renderIdiomaSub();
    mounted = true;
  }

  function open() {
    if (!isMobile()) return false;
    mount();
    void root.offsetWidth;
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('mp-open');
    return true;
  }

  function close() {
    if (!root) return;
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('mp-open');
  }

  /**
   * Bind avatar button: mobile → full screen profile; desktop → callback (dropdown)
   */
  function bindAvatar(btn, { onDesktopClick } = {}) {
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      if (isMobile()) {
        e.preventDefault();
        e.stopPropagation();
        // close any open desktop dropdown
        document.querySelectorAll('.ma-user-dropdown.is-open').forEach(d => d.classList.remove('is-open'));
        open();
      } else if (typeof onDesktopClick === 'function') {
        onDesktopClick(e);
      }
    });
  }

  window.MobileProfile = { open, close, bindAvatar, isMobile };
})();
