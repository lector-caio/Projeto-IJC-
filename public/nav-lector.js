/* ==================================================================
 * nav-lector.js — cola de navegação entre as telas do protótipo
 *
 *   Vitrine  ─┬─► /inscricao/Inscricao Treinamento.html ─► /assistir-treinamento/
 *             └─► /inscricao/Inscricao Trilha.html      ─► /assistir-trilha/
 *
 * Arquivo único, sem build. Cada tela carrega com:
 *   <script src="/nav-lector.js"></script>
 * ================================================================== */
(function () {
  'use strict';

  var ROTAS = {
    vitrine: '/',
    inscricaoHub: '/inscricao/',
    inscricaoTreinamento: '/inscricao/Inscricao%20Treinamento.html',
    inscricaoTrilha: '/inscricao/Inscricao%20Trilha.html',
    aprovacaoTreinamento: '/inscricao/Aprovacao%20Treinamento.html',
    aprovacaoTrilha: '/inscricao/Aprovacao%20Trilha.html',
    assistirTreinamento: '/assistir-treinamento/',
    assistirTrilha: '/assistir-trilha/'
  };

  /* ---------- query string: id / title / from ---------- */
  function qs() {
    try { return new URLSearchParams(window.location.search); }
    catch (e) { return new URLSearchParams(''); }
  }

  function param(chave, padrao) {
    var v = qs().get(chave);
    return v && v.trim() ? v.trim() : (padrao === undefined ? '' : padrao);
  }

  /* Repassa id/title adiante para a próxima tela manter o contexto. */
  function comContexto(url, extras) {
    var p = new URLSearchParams();
    var id = param('id');
    var title = param('title');
    if (id) p.set('id', id);
    if (title) p.set('title', title);
    Object.keys(extras || {}).forEach(function (k) {
      if (extras[k]) p.set(k, extras[k]);
    });
    var s = p.toString();
    return s ? url + (url.indexOf('?') > -1 ? '&' : '?') + s : url;
  }

  function ir(url, extras) {
    window.location.href = comContexto(url, extras);
  }

  /* ---------- barra flutuante de navegação ---------- */
  var CSS = [
    '.navlector{position:fixed;top:10px;left:12px;z-index:99999;display:flex;',
    'align-items:center;gap:6px;font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif}',
    '.navlector a,.navlector button{display:inline-flex;align-items:center;gap:5px;',
    'font-size:12px;font-weight:600;line-height:1;padding:6px 12px;border-radius:999px;',
    'text-decoration:none;cursor:pointer;border:1px solid rgba(0,0,0,.10);',
    'background:rgba(255,255,255,.92);color:#444;backdrop-filter:blur(6px);',
    '-webkit-backdrop-filter:blur(6px);box-shadow:0 2px 8px rgba(0,0,0,.10);',
    'transition:color .15s,border-color .15s,transform .15s}',
    '.navlector a:hover,.navlector button:hover{color:#E87722;border-color:#E87722;transform:translateY(-1px)}',
    '.navlector .nl-ctx{max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
    'font-weight:500;color:#666;background:rgba(255,255,255,.75);box-shadow:none;cursor:default}',
    '.navlector .nl-ctx:hover{color:#666;border-color:rgba(0,0,0,.10);transform:none}',
    '.navlector.nl-bottom{top:auto;bottom:12px;left:12px}',
    '@media (max-width:900px){.navlector{top:auto;bottom:10px;left:10px}',
    '.navlector .nl-ctx{display:none}}'
  ].join('');

  function injetarCss() {
    if (document.getElementById('navlector-css')) return;
    var st = document.createElement('style');
    st.id = 'navlector-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /**
   * barra([{ label, href }, ...], { posicao: 'top' | 'bottom' })
   * Desenha a barra flutuante. O título vindo de ?title vira chip de contexto.
   */
  function barra(itens, opcoes) {
    opcoes = opcoes || {};
    /* Nunca desenhar dentro de iframe (leitores inline, SCORM, avaliacao). */
    try { if (window.self !== window.top) return; } catch (e) { return; }

    function montar() {
      if (document.querySelector('.navlector')) return;
      injetarCss();
      var box = document.createElement('div');
      box.className = 'navlector' + (opcoes.posicao === 'bottom' ? ' nl-bottom' : '');

      (itens || []).forEach(function (it) {
        var a = document.createElement('a');
        a.href = it.href;
        a.textContent = it.label;
        box.appendChild(a);
      });

      var titulo = param('title');
      if (titulo) {
        var chip = document.createElement('a');
        chip.className = 'nl-ctx';
        chip.href = 'javascript:void(0)';
        chip.textContent = titulo;
        chip.title = titulo;
        box.appendChild(chip);
      }

      document.body.appendChild(box);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', montar);
    } else {
      montar();
    }
  }

  /* ---------- navbar da vitrine ----------
   * Nao e uma copia: /navbar.html renderiza a MESMA Topbar React da vitrine
   * (mega menu, dropdown do usuario, busca, telas de perfil/chat/notificacoes).
   * Aqui so a embutimos num iframe fixo no topo e seguimos a altura que ela
   * reporta — o mega menu e as telas passam dos 56px da barra.
   * ---------------------------------------------------------------------- */
  var NAVBAR_CSS = [
    '#vitnav-frame{position:fixed;top:0;left:0;right:0;width:100%;height:56px;',
    'border:0;z-index:99990;display:block;background:transparent;',
    'transition:height .18s ease}',
    'body.vitnav-on{padding-top:56px !important}'
  ].join('');

  var ALTURA_BARRA = 56;

  /**
   * navbar() — coloca a Topbar da vitrine no topo da tela estatica.
   */
  function navbar() {
    try { if (window.self !== window.top) return; } catch (e) { return; }

    function montar() {
      if (document.getElementById('vitnav-frame')) return;

      if (!document.getElementById('vitnav-css')) {
        var st = document.createElement('style');
        st.id = 'vitnav-css';
        st.textContent = NAVBAR_CSS;
        (document.head || document.documentElement).appendChild(st);
      }

      var frame = document.createElement('iframe');
      frame.id = 'vitnav-frame';
      frame.title = 'Navegação Lector';
      frame.setAttribute('scrolling', 'no');
      frame.src = '/navbar.html';

      document.body.insertBefore(frame, document.body.firstChild);
      document.body.classList.add('vitnav-on');

      /* A barra avisa quanto espaco precisa (menu aberto, tela cheia, etc). */
      window.addEventListener('message', function (ev) {
        var d = ev.data;
        if (!d || d.fonte !== 'navbar-lector') return;
        if (ev.source !== frame.contentWindow) return;
        if (d.telaCheia) { frame.style.height = '100vh'; return; }
        var altura = Math.max(ALTURA_BARRA, Number(d.altura) || ALTURA_BARRA);
        frame.style.height = Math.min(altura, window.innerHeight) + 'px';
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', montar);
    } else {
      montar();
    }
  }

  /* ---------- Transição suave entre telas com spinner (Fundo Branco Oficial) ---------- */
  function criarOuPegarOverlay() {
    var overlay = document.getElementById('lector-page-transition-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'lector-page-transition-overlay';
      overlay.style.cssText = [
        'position:fixed;inset:0;z-index:9999999;',
        'background:#ffffff;',
        'display:flex;align-items:center;justify-content:center;',
        'opacity:0;transition:opacity 0.2s ease-out;pointer-events:all;'
      ].join('');
      overlay.innerHTML = [
        '<div class="lector-spinner" style="--size:56px;--blade-width:3.3px;position:relative;width:56px;height:56px;transform:rotateZ(45deg);perspective:1000px;">',
        '  <span class="ls-blade ls-blade-a"></span>',
        '  <span class="ls-blade ls-blade-b"></span>',
        '</div>',
        '<style>',
        '  .lector-spinner{--size:56px;--blade-width:calc(var(--size)*.06);position:relative;width:var(--size);height:var(--size);transform:rotateZ(45deg);perspective:1000px;}',
        '  .ls-blade{position:absolute;inset:0;border-radius:50%;animation:lsSpin 1s linear infinite;}',
        '  .ls-blade-a{color:#FF7A1A;transform:rotateX(70deg);}',
        '  .ls-blade-b{color:#00204D;transform:rotateY(70deg);animation-delay:.4s;}',
        '  @keyframes lsSpin{',
        '    0%,100%{box-shadow:var(--blade-width) 0 0 0 currentcolor;}',
        '    12%{box-shadow:var(--blade-width) var(--blade-width) 0 0 currentcolor;}',
        '    25%{box-shadow:0 var(--blade-width) 0 0 currentcolor;}',
        '    37%{box-shadow:calc(var(--blade-width) * -1) var(--blade-width) 0 0 currentcolor;}',
        '    50%{box-shadow:calc(var(--blade-width) * -1) 0 0 0 currentcolor;}',
        '    62%{box-shadow:calc(var(--blade-width) * -1) calc(var(--blade-width) * -1) 0 0 currentcolor;}',
        '    75%{box-shadow:0 calc(var(--blade-width) * -1) 0 0 currentcolor;}',
        '    87%{box-shadow:var(--blade-width) calc(var(--blade-width) * -1) 0 0 currentcolor;}',
        '  }',
        '</style>'
      ].join('');
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  function navegarSuave(href) {
    if (!href || href === '#' || href.startsWith('javascript:')) return;
    var overlay = criarOuPegarOverlay();
    requestAnimationFrame(function () {
      overlay.style.opacity = '1';
    });
    setTimeout(function () {
      window.location.href = href;
    }, 200);
  }

  // Intercepta cliques de navegação interna
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href) return;
    if (a.target === '_blank' || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    if (href.startsWith('/') || href.endsWith('.html')) {
      // Destino interno
      var urlAtual = window.location.pathname;
      if (href === urlAtual || (href === '/' && urlAtual === '/index.html')) return;
      e.preventDefault();
      navegarSuave(href);
    }
  }, true);

  function paraVitrine() {
    navegarSuave(ROTAS.vitrine);
  }

  function removerOverlayExistente() {
    var overlay = document.getElementById('lector-page-transition-overlay');
    if (overlay) {
      overlay.style.opacity = '0';
      setTimeout(function () {
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 250);
    }
  }
  if (document.readyState === 'complete') {
    removerOverlayExistente();
  } else {
    window.addEventListener('load', removerOverlayExistente);
    setTimeout(removerOverlayExistente, 800);
  }

  // Obter nome dinâmico do usuário logado
  function obterNomeUsuario() {
    try {
      var direct = localStorage.getItem('lector_user_name') || sessionStorage.getItem('welcomeUserName') || localStorage.getItem('usuario_nome') || localStorage.getItem('userName');
      if (direct && direct.trim() && direct.trim() !== 'Caio Gomes') return direct.trim();

      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.startsWith('sb-') || k.includes('auth-token'))) {
          var v = localStorage.getItem(k);
          if (v) {
            var p = JSON.parse(v);
            var u = p?.user || p?.currentSession?.user;
            var n = u?.user_metadata?.full_name || u?.user_metadata?.nome || u?.user_metadata?.name;
            if (n && n.trim()) {
              localStorage.setItem('lector_user_name', n.trim());
              return n.trim();
            }
            if (u?.email) {
              var prefix = u.email.split('@')[0];
              var derived = prefix.charAt(0).toUpperCase() + prefix.slice(1);
              localStorage.setItem('lector_user_name', derived);
              return derived;
            }
          }
        }
      }
    } catch(e) {}
    return 'Aluno';
  }

  function obterEmailUsuario() {
    try {
      var direct = localStorage.getItem('lector_user_email');
      if (direct && direct.trim()) return direct.trim();

      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.startsWith('sb-') || k.includes('auth-token'))) {
          var v = localStorage.getItem(k);
          if (v) {
            var p = JSON.parse(v);
            var u = p?.user || p?.currentSession?.user;
            if (u?.email) {
              localStorage.setItem('lector_user_email', u.email.toLowerCase().trim());
              return u.email.toLowerCase().trim();
            }
          }
        }
      }
    } catch(e) {}
    return 'aluno@empresa.com.br';
  }

  // Sincronização global do nome do usuário em todas as telas
  function sincronizarNomeUsuario() {
    try {
      var nome = obterNomeUsuario();
      var email = obterEmailUsuario();
      var avatarUrl = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(nome) + '&background=FF7A1A&color=fff&size=100';

      // 1. Substituir nos elementos específicos
      var textEls = document.querySelectorAll('.name, .ud-head .n, #cad-nome, .user-name, [data-user-name], .mp-identity .n, .cad-avatar-meta h3, #cad-nome-display');
      textEls.forEach(function(el) {
        if (el.textContent) {
          if (el.textContent.includes('Caio Gomes') || el.textContent.includes('Caio gomes') || el.classList.contains('name') || el.classList.contains('n') || el.tagName === 'H3' && el.closest('.cad-avatar-meta')) {
            el.textContent = nome;
          }
        }
      });

      // 2. Substituir emails em dropdowns e menus
      var emailEls = document.querySelectorAll('.ud-head .e, .mp-identity .e, #cad-email');
      emailEls.forEach(function(el) {
        if (el.tagName === 'INPUT') {
          if (!el.value || el.value.includes('suporte2@lectortec.com.br')) el.value = email;
        } else if (el.textContent) {
          el.textContent = email;
        }
      });

      // 3. Atualizar avatares
      var avatarImgs = document.querySelectorAll('.ma-user-btn img, #so-user-btn img, .mp-identity img, #cad-avatar-img, .ma-user-wrap img');
      avatarImgs.forEach(function(img) {
        img.src = avatarUrl;
        img.alt = nome;
      });

      // 4. Varredura de fallback para qualquer "Caio Gomes" residual
      var walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT, null, false);
      var node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && (node.nodeValue.includes('Caio Gomes') || node.nodeValue.includes('Caio gomes'))) {
          node.nodeValue = node.nodeValue.replace(/Caio [Gg]omes/g, nome);
        }
      }
    } catch(e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sincronizarNomeUsuario);
  } else {
    sincronizarNomeUsuario();
  }

  // Executar novamente após renderizações assíncronas
  setTimeout(sincronizarNomeUsuario, 300);
  setTimeout(sincronizarNomeUsuario, 1000);

  window.NavLector = {
    ROTAS: ROTAS,
    param: param,
    comContexto: comContexto,
    ir: function(url, extras) { navegarSuave(comContexto(url, extras)); },
    barra: barra,
    navbar: navbar,
    navegarSuave: navegarSuave,
    paraVitrine: paraVitrine,
    obterNomeUsuario: obterNomeUsuario,
    obterEmailUsuario: obterEmailUsuario,
    sincronizarNomeUsuario: sincronizarNomeUsuario,
    paraAssistirTreinamento: function () { navegarSuave(comContexto(ROTAS.assistirTreinamento, { origem: 'inscricao' })); },
    paraAssistirTrilha: function () { navegarSuave(comContexto(ROTAS.assistirTrilha, { origem: 'inscricao' })); }
  };
})();
