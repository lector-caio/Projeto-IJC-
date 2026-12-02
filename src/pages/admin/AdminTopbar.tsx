import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PERFIS_PLATAFORMA, URL_VITRINE_IJC, ehPerfilIjc, gravarPerfilAtivo, usePerfilAtivo, type PerfilId } from '../../lib/perfilAtivo';
import { SinoAvisos } from '../ijc/SinoAvisos';
import type { PerfilAviso } from '../ijc/notificacoes';

const perfilAviso = (p: PerfilId): PerfilAviso => (p === 'administrador' ? 'supervisor' : ehPerfilIjc(p) ? p : 'cuidador');

/**
 * Topbar do admin no padrão da plataforma Lector: faixa azul-marinho fina com tudo à direita
 * (portais, glossário, lista, notificações, idioma, usuário, avatar e pontos). A LivIA foi retirada.
 * Ícones da fonte lector-icons (public/lector-icons.css, carregada em admin.html).
 * O dropdown do usuário mantém o mesmo conteúdo e comportamento; o perfil ativo é Administrador.
 */

const USER_NAME = 'Aluno';
const USER_EMAIL = 'aluno@empresa.com.br';
const USER_ROLE = 'Administrador';

const LANGUAGES = [
  { id: 'pt', label: 'Português' },
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' },
];

type SubId = 'area' | 'perfil' | 'portal';

const AREA_LINKS: { hash: string; label: string; icon: React.ReactNode }[] = [
  { hash: 'treinamentos', label: 'Meus Treinamentos', icon: <path d="M8 5.14v14l11-7-11-7z" fill="currentColor" stroke="none" /> },
  { hash: 'trilhas', label: 'Minhas Trilhas', icon: (<><circle cx="12" cy="12" r="10" /><path d="m16.2 7.8-2 6.3-6.4 2.1 2-6.3z" /></>) },
  { hash: 'habilidades', label: 'Minhas Habilidades', icon: (<><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" /></>) },
  { hash: 'certificados', label: 'Meus Certificados', icon: (<><path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" /><circle cx="12" cy="8" r="6" /></>) },
  { hash: 'pontuacoes', label: 'Minhas Pontuações', icon: (<><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>) },
  { hash: 'loja', label: 'Loja de Recompensas', icon: (<><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" /></>) },
  { hash: 'calendario', label: 'Meu Calendário', icon: (<><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></>) },
  { hash: 'compras', label: 'Minhas Compras', icon: (<><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>) },
  { hash: 'cadastro', label: 'Meu Cadastro', icon: (<><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>) },
];

// Aluno e Administrador (Lector) + os perfis da vitrine IJC.
const PROFILES = PERFIS_PLATAFORMA;

const PORTALS = [
  { id: 'lector', label: 'Portal Lector', badge: 'PL', cls: 'is-ls' },
  { id: 'esmp', label: 'Portal Corporativo', badge: 'PC', cls: 'is-es' },
  { id: 'cigam', label: 'Portal Conecta', badge: 'CN', cls: 'is-cg' },
];

const Svg: React.FC<{ className?: string; sw?: number; children: React.ReactNode }> = ({ className, sw = 2, children }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const Chevron = () => <Svg className="adm-ud-chevron"><path d="m6 9 6 6 6-6" /></Svg>;
const Check = () => <Svg className="adm-ud-check" sw={2.5}><path d="M20 6 9 17l-5-5" /></Svg>;

export interface AdminTopbarProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({ menuOpen, onToggleMenu }) => {
  const [perfilAtivo] = usePerfilAtivo();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<SubId | null>(null);
  const [portal, setPortal] = useState(PORTALS[0]);
  const [toastMsg, setToastMsg] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  /** Botão que abriu o menu (usuário ou globo/portais): recebe o foco de volta no Esc. */
  const triggerRef = useRef<HTMLElement | null>(null);
  const toastTimer = useRef<number>();

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    setSub(null);
    if (returnFocus) (triggerRef.current ?? btnRef.current)?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Element | null;
      // Os gatilhos alternam o menu no próprio clique; aqui só fecha clique fora.
      if (target?.closest?.('[data-adm-menu-trigger]')) return;
      if (wrapRef.current && !wrapRef.current.contains(target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const toast = (msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2200);
  };
  const stub = (msg: string) => () => {
    close();
    toast(msg);
  };
  const toggleSub = (id: SubId) => setSub((s) => (s === id ? null : id));
  /** Abre/fecha o dropdown do usuário; `subId` já abre um submenu (ex.: portais pelo globo). */
  const toggleMenu = (e: React.MouseEvent<HTMLElement>, subId: SubId | null = null) => {
    triggerRef.current = e.currentTarget;
    if (open && sub === subId) {
      close();
      return;
    }
    setOpen(true);
    setSub(subId);
  };
  const soon = (label: string) => () => toast(`${label}: em breve.`);
  const pickLanguage = (id: string) => {
    if (id === 'pt') return;
    // Só português por enquanto: avisa e mantém o seletor em Português.
    toast(`${LANGUAGES.find((l) => l.id === id)?.label ?? 'Idioma'}: em breve.`);
  };

  const pickProfile = (id: string) => {
    if (id === 'aluno') {
      gravarPerfilAtivo('aluno');
      window.location.href = '/?vitrine=vit-espectro';
      return;
    }
    if (ehPerfilIjc(id)) {
      gravarPerfilAtivo(id);
      window.location.href = URL_VITRINE_IJC;
      return;
    }
    setSub(null);
  };

  const renderToggle = (id: SubId, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      role="menuitem"
      className={`adm-ud-toggle${sub === id ? ' is-open' : ''}`}
      aria-expanded={sub === id}
      aria-controls={`adm-ud-sub-${id}`}
      onClick={() => toggleSub(id)}
    >
      <Svg>{icon}</Svg>
      {label}
      <Chevron />
    </button>
  );

  return (
    <header className="adm-top">
      <div className="adm-top-inner">
        <button
          type="button"
          className="adm-tb-btn adm-burger"
          aria-label="Abrir menu do admin"
          title="Menu"
          aria-expanded={menuOpen}
          aria-controls="adm-side"
          onClick={onToggleMenu}
        >
          <Svg><path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" /></Svg>
        </button>

        <div className="adm-top-right">
          <button
            type="button"
            className="adm-tb-btn adm-tb-desk"
            aria-label="Selecionar portal"
            title="Selecionar portal"
            aria-haspopup="true"
            aria-expanded={open && sub === 'portal'}
            aria-controls="adm-user-dropdown"
            data-adm-menu-trigger=""
            onClick={(e) => toggleMenu(e, 'portal')}
          >
            <i className="icon-globe" aria-hidden="true" />
          </button>
          <button type="button" className="adm-tb-btn adm-tb-desk" aria-label="Glossário" title="Glossário" onClick={() => toast('Ver glossário…')}>
            <i className="icon-book" aria-hidden="true" />
          </button>
          <button type="button" className="adm-tb-btn adm-tb-desk" aria-label="Lista de tarefas" title="Lista de tarefas" onClick={soon('Lista de tarefas')}>
            <i className="icon-reports" aria-hidden="true" />
          </button>
          <SinoAvisos className="adm-tb-sino" perfil={perfilAviso(perfilAtivo)} />

          <label className="adm-tb-lang adm-tb-desk" title="Idioma">
            <span className="adm-sr-only">Idioma</span>
            <select value="pt" onChange={(e) => pickLanguage(e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
            <span className="adm-tb-lang-ico" aria-hidden="true"><i className="icon-translate" /></span>
          </label>

          <div className="adm-user-wrap" ref={wrapRef}>
            <button
              ref={btnRef}
              type="button"
              className="adm-user-btn"
              title="Menu do usuário"
              aria-haspopup="true"
              aria-expanded={open}
              aria-controls="adm-user-dropdown"
              data-adm-menu-trigger=""
              onClick={(e) => toggleMenu(e)}
            >
              <span className="adm-user-text">
                <span className="adm-user-name">{USER_NAME}</span>
                <span className="adm-user-role">{USER_ROLE}</span>
              </span>
              <span className="adm-sr-only">, abrir menu do usuário</span>
              <span className="adm-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="9" r="4.2" /><path d="M4.5 20.2c.9-3.6 4-5.7 7.5-5.7s6.6 2.1 7.5 5.7a1 1 0 0 1-1 1.3h-13a1 1 0 0 1-1-1.3z" /></svg>
              </span>
            </button>
            <div className={`adm-user-dropdown${open ? ' is-open' : ''}`} id="adm-user-dropdown" role="menu" aria-label="Menu do usuário">
              <div className="adm-ud-head">
                <div className="n">{USER_NAME}</div>
                <div className="e">{USER_EMAIL}</div>
                <div className="role">Administrador</div>
                <div className="portal">{portal.label}</div>
              </div>

              {renderToggle('area', 'Minha Área', (<><rect width="18" height="7" x="3" y="3" rx="1" /><rect width="9" height="7" x="3" y="14" rx="1" /><rect width="5" height="7" x="16" y="14" rx="1" /></>))}
              <div className={`adm-ud-sub${sub === 'area' ? ' is-open' : ''}`} id="adm-ud-sub-area" role="group" aria-label="Minha Área">
                {AREA_LINKS.map((l) => (
                  <a key={l.hash} role="menuitem" href={`/minha-area.html#${l.hash}`}>
                    <Svg>{l.icon}</Svg>
                    {l.label}
                  </a>
                ))}
              </div>

              {renderToggle('perfil', 'Selecionar perfil', (<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>))}
              <div className={`adm-ud-sub${sub === 'perfil' ? ' is-open' : ''}`} id="adm-ud-sub-perfil" role="group" aria-label="Perfis disponíveis">
                {PROFILES.map((p) => (
                  <button key={p.id} type="button" role="menuitemradio" aria-checked={p.id === perfilAtivo} className={`adm-ud-item${p.id === perfilAtivo ? ' is-active' : ''}`} onClick={() => pickProfile(p.id)}>
                    <span className="adm-ud-avatar" aria-hidden="true">
                      <Svg><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Svg>
                    </span>
                    <span className="adm-ud-text"><span className="lbl">{p.label}</span><span className="sub">{p.sub}</span></span>
                    <Check />
                  </button>
                ))}
              </div>

              {renderToggle('portal', 'Selecionar portal', (<><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></>))}
              <div className={`adm-ud-sub${sub === 'portal' ? ' is-open' : ''}`} id="adm-ud-sub-portal" role="group" aria-label="Portais disponíveis">
                {PORTALS.map((p) => (
                  <button key={p.id} type="button" role="menuitemradio" aria-checked={p.id === portal.id} className={`adm-ud-item${p.id === portal.id ? ' is-active' : ''}`} onClick={() => { setPortal(p); setSub(null); toast(`Portal alterado para ${p.label}`); }}>
                    <span className={`adm-ud-badge ${p.cls}`} aria-hidden="true">{p.badge}</span>
                    <span className="adm-ud-text"><span className="lbl">{p.label}</span></span>
                    <Check />
                  </button>
                ))}
              </div>

              <button type="button" role="menuitem" className="adm-ud-action" onClick={stub('Alterar idioma…')}>
                <Svg><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></Svg>
                Alterar idioma
              </button>
              <button type="button" role="menuitem" className="adm-ud-action" onClick={stub('Instalar…')}>
                <Svg><path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /></Svg>
                Instalar
              </button>
              <button type="button" role="menuitem" className="adm-ud-action" onClick={stub('Validar certificado…')}>
                <Svg><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="m9 11 3 3L22 4" /></Svg>
                Validar certificado
              </button>
              <button type="button" role="menuitem" className="adm-ud-action" onClick={stub('Ver glossário…')}>
                <Svg><path d="M12 7v14" /><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" /></Svg>
                Ver glossário
              </button>
            </div>
          </div>

          <a href="/minha-area.html#pontuacoes" className="adm-tb-pts" aria-label="Minhas pontuações: 0 pts." title="Minhas pontuações">
            <i className="icon-award" aria-hidden="true" />
            <span>0 pts.</span>
          </a>
        </div>
      </div>
      <div className={`adm-toast${toastMsg ? ' is-show' : ''}`} role="status" aria-live="polite">{toastMsg}</div>
    </header>
  );
};

export default AdminTopbar;
