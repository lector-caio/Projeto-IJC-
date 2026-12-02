import React, { useEffect, useState } from 'react';
import { TREINAMENTO_CATEGORIAS, TRILHA_CATEGORIAS } from './conteudoData';
import { ehPerfilEquipe, usePerfilAtivo, type PerfilId } from '../../lib/perfilAtivo';

/**
 * Sidebar do admin — réplica do menu lateral do Lector Live (#sidenav em hml.lector.live, UI 2026):
 * 220px, itens de 1º nível com ícone lector-icons 24px + rótulo + seta (icon-tip), item ativo com fundo
 * rgba(0,0,0,.25), barra laranja à direita e lupa (icon-spyglass); submenu plano (Cadastros, Configurações)
 * e em árvore (Relatórios); rodapé "Lector Live © 2026 - v2.0" e botão laranja de recolher (só desktop).
 * Ícones: fonte lector-icons (public/lector-icons.css, carregada em admin.html). Estilos: `.adm-side` / `.adm-sb-*` em admin.css.
 *
 * Itens sem tela no protótipo são só visuais (aria-disabled). Funcionais: Vitrines, Trilhas, Treinamentos, Cadastros,
 * Configurações e Relatórios. Trilhas (submenu plano) e Treinamentos (árvore "Todos") listam as categorias
 * (#trilhas/<categoria>, #treinamentos/<categoria>); o item de 1º nível abre a seção sem categoria.
 */

interface SubLink {
  /** Hash da seção (#usuarios, #loja…). */
  id: string;
  label: string;
}

interface TreeGroup {
  key: string;
  label: string;
  /** Hash do próprio nó (ex.: "Todos" de Treinamentos): o rótulo vira link e só o +/− expande/recolhe. */
  href?: string;
  items: SubLink[];
}

interface MenuItem {
  key: string;
  label: string;
  /** Classe da fonte lector-icons. */
  icon: string;
  /** Submenu plano. */
  sub?: SubLink[];
  /** Submenu em árvore (grupos expansíveis). */
  tree?: TreeGroup[];
  /** Seção própria (Trilhas, Treinamentos, Vitrines): o item abre #<section> e o submenu (se houver) filtra por categoria
   *  (#<section>/<id>). Sem submenu, o item é só um link (ativo também nas sub-rotas, ex.: #vitrines/<id>). */
  section?: string;
}

/** Ordem e ícones exatos da referência. */
const MENU: MenuItem[] = [
  { key: 'minha-area', label: 'Minha área', icon: 'icon-dashboard' },
  { key: 'comunicados', label: 'Comunicados', icon: 'icon-bullhorn' },
  { key: 'vitrines', label: 'Vitrines', icon: 'icon-screen', section: 'vitrines' },
  {
    key: 'trilhas',
    label: 'Trilhas',
    icon: 'icon-trails',
    section: 'trilhas',
    sub: TRILHA_CATEGORIAS.map((c) => ({ id: `trilhas/${c.id}`, label: c.nome })),
  },
  {
    key: 'treinamentos',
    label: 'Treinamentos',
    icon: 'icon-courses',
    section: 'treinamentos',
    tree: [
      {
        key: 'treinamentos-todos',
        label: 'Todos',
        href: 'treinamentos',
        items: TREINAMENTO_CATEGORIAS.map((c) => ({ id: `treinamentos/${c.id}`, label: c.nome })),
      },
    ],
  },
  { key: 'gravacoes', label: 'Gravações', icon: 'icon-recordings' },
  { key: 'webconferencia', label: 'Webconferência', icon: 'icon-webconference' },
  { key: 'documentos', label: 'Documentos', icon: 'icon-documents' },
  { key: 'avaliacoes', label: 'Avaliações', icon: 'icon-evaluations' },
  { key: 'questoes', label: 'Questões', icon: 'icon-questions' },
  { key: 'produtos', label: 'Produtos', icon: 'icon-products' },
  {
    key: 'cadastros',
    label: 'Cadastros',
    icon: 'icon-profile',
    sub: [
      { id: 'usuarios', label: 'Usuários e Aprovações' },
      { id: 'formularios', label: 'Formulários' },
    ],
  },
  {
    key: 'configuracoes',
    label: 'Configurações',
    icon: 'icon-configurations',
    sub: [
      { id: 'config-customizacoes', label: 'Customizações' },
      { id: 'config-pontuacoes', label: 'Gamificação' },
      { id: 'loja', label: 'Loja de recompensas' },
      { id: 'termo-aceite', label: 'Termo de aceite' },
      { id: 'config-temas', label: 'Temas' },
    ],
  },
  {
    key: 'relatorios',
    label: 'Relatórios',
    icon: 'icon-reports',
    tree: [
      {
        key: 'gamificacao',
        label: 'Gamificação e Recompensas',
        items: [
          { id: 'rel-ranking', label: 'Ranking sintético' },
          { id: 'rel-alvos', label: 'Ranking analítico' },
          { id: 'rel-resets', label: 'Resets de Pontuações' },
          { id: 'rel-resgates', label: 'Recompensas' },
        ],
      },
      {
        key: 'certificacao',
        label: 'Certificação',
        items: [{ id: 'rel-analises', label: 'Análises de provas' }],
      },
      {
        key: 'formularios',
        label: 'Formulários',
        items: [
          { id: 'rel-form-trilhas', label: 'Trilhas' },
          { id: 'rel-form-treinamentos', label: 'Treinamentos' },
          { id: 'rel-form-global', label: 'Global' },
        ],
      },
      {
        key: 'logs',
        label: 'Logs',
        items: [{ id: 'rel-logs-formularios', label: 'Formulários' }],
      },
    ],
  },
];

/** As 3 abas de Gamificação ficam no mesmo item do submenu. */
const GAMIFICACAO_IDS = ['config-pontuacoes', 'config-emblemas', 'config-resetar'];

/** Menu de cada perfil: Minha área é o painel do perfil; Multiplicador e Avaliador só têm Minha área e Trilhas (a Jornada). */
function menuDoPerfil(perfil: PerfilId): MenuItem[] {
  if (perfil === 'multiplicador' || perfil === 'avaliador') {
    return MENU.filter((m) => m.key === 'minha-area' || m.key === 'trilhas').map((m) => (m.key === 'trilhas' ? { ...m, sub: undefined } : m));
  }
  return MENU;
}

const linksOf = (item: MenuItem): SubLink[] => item.sub ?? item.tree?.flatMap((g) => g.items) ?? [];

export interface AdminSidebarProps {
  /** Id (hash) da seção ativa; as 3 abas de gamificação contam como 'config-pontuacoes'. */
  activeId: string;
  /** Parte do hash depois da "/" (categoria de Trilhas/Treinamentos); vazia = nenhuma. */
  activeSub?: string;
  /** Gaveta aberta (mobile). */
  open: boolean;
}

const DESKTOP_QUERY = '(min-width: 1024px)';

function useIsDesktop() {
  const [is, setIs] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const on = () => setIs(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return is;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeId, activeSub = '', open }) => {
  const [perfilAtivo] = usePerfilAtivo();
  const menu = React.useMemo(() => menuDoPerfil(perfilAtivo), [perfilAtivo]);
  const [collapsedState, setCollapsed] = useState(false);
  const isDesktop = useIsDesktop();
  const equipe = ehPerfilEquipe(perfilAtivo);
  const collapsed = (equipe || collapsedState) && isDesktop; // equipe sempre encolhido no desktop; no mobile (gaveta) sempre expandido

  const active = GAMIFICACAO_IDS.includes(activeId) ? 'config-pontuacoes' : activeId;
  /** Link de categoria ativo (#trilhas/<id>); vazio quando a seção está sem categoria. */
  const activeSubLink = activeSub ? `${activeId}/${activeSub}` : '';
  const isOn = (id: string) => id === active || id === activeSubLink;
  const activeKey = menu.find((m) => m.section === active || linksOf(m).some((l) => l.id === active))?.key;

  // Submenu do item ativo: aberto por padrão; a seta alterna. Ao trocar de item ativo, volta a abrir.
  const [subState, setSubState] = useState<{ key?: string; open: boolean }>({ key: activeKey, open: true });
  const subOpen = subState.key === activeKey ? subState.open : true;
  const setSubOpen = (value: boolean) => setSubState({ key: activeKey, open: value });

  // Grupos da árvore (Relatórios): abertos por padrão.
  const [treeClosed, setTreeClosed] = useState<Record<string, boolean>>({});

  const renderSub = (item: MenuItem) => {
    const id = `adm-sb-sub-${item.key}`;
    if (item.sub) {
      return (
        <div className="adm-sb-sub" id={id} hidden={!subOpen}>
          <ul>
            {item.sub.map((link) => {
              const on = isOn(link.id);
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className={`adm-sb-sub-link${on ? ' is-active' : ''}`}
                    aria-current={on ? 'page' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.hash = link.id;
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      );
    }
    if (item.tree) {
      return (
        <div className="adm-sb-tree" id={id} hidden={!subOpen}>
          <ul className="adm-sb-tree-list">
            {item.tree.map((group) => {
              const groupOpen = !treeClosed[group.key];
              const groupId = `adm-sb-tree-${group.key}`;
              const toggleGroup = () => setTreeClosed((s) => ({ ...s, [group.key]: groupOpen }));
              const groupOn = !!group.href && group.href === active && !activeSubLink;
              return (
                <li key={group.key}>
                  {group.href ? (
                    <div className={`adm-sb-tnode is-split${groupOn ? ' is-active' : ''}`}>
                      <button
                        type="button"
                        className="adm-sb-texp-btn"
                        aria-expanded={groupOpen}
                        aria-controls={groupId}
                        aria-label={`${groupOpen ? 'Recolher' : 'Expandir'} ${group.label}`}
                        onClick={toggleGroup}
                      >
                        <i className={`adm-sb-texp ${groupOpen ? 'icon-minus' : 'icon-plus'}`} aria-hidden="true" />
                      </button>
                      <a href={`#${group.href}`} className="adm-sb-tlink" aria-current={groupOn ? 'page' : undefined}>
                        <span className="adm-sb-ttext">{group.label}</span>
                      </a>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="adm-sb-tnode"
                      aria-expanded={groupOpen}
                      aria-controls={groupId}
                      onClick={toggleGroup}
                    >
                      <i className={`adm-sb-texp ${groupOpen ? 'icon-minus' : 'icon-plus'}`} aria-hidden="true" />
                      <span className="adm-sb-ttext">{group.label}</span>
                    </button>
                  )}
                  <ul id={groupId} hidden={!groupOpen}>
                    {group.items.map((link) => {
                      const on = isOn(link.id);
                      return (
                        <li key={link.id}>
                          <a
                            href={`#${link.id}`}
                            className={`adm-sb-tnode is-child${on ? ' is-active' : ''}`}
                            aria-current={on ? 'page' : undefined}
                          >
                            <span className="adm-sb-ttext">{link.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      );
    }
    return null;
  };

  const renderItem = (item: MenuItem) => {
    const links = linksOf(item);
    const isActive = item.key === activeKey;
    const title = collapsed ? item.label : undefined;
    const content = (
      <>
        <i className={`adm-sb-ico ${item.icon}`} aria-hidden="true" />
        <span className="adm-sb-label adm-sb-hide">
          <span className="adm-sb-trunc">{item.label}</span>
        </span>
        {isActive && <i className="adm-sb-spy icon-spyglass adm-sb-hide" aria-hidden="true" />}
        <i className={`adm-sb-tip icon-tip adm-sb-hide${isActive && subOpen && links.length > 0 ? ' is-open' : ''}`} aria-hidden="true" />
      </>
    );

    // Seção sem submenu (Vitrines): link simples, ativo em todas as sub-rotas (#vitrines, #vitrines/nova, #vitrines/<id>).
    if (links.length === 0 && item.section) {
      return (
        <a
          className={`adm-sb-row${isActive ? ' is-active' : ''}`}
          href={`#${item.section}`}
          aria-label={item.label}
          aria-current={isActive ? 'page' : undefined}
          title={title}
        >
          {content}
        </a>
      );
    }

    // Sem tela no protótipo: só visual.
    if (links.length === 0) {
      return (
        <span className="adm-sb-row is-mock" aria-disabled="true" title={title}>
          {content}
        </span>
      );
    }

    // Item ativo: alterna o submenu (recolhido: expande a barra e mostra o submenu).
    // Seção com categoria escolhida (Trilhas/Treinamentos): volta para "todas" e mantém o submenu aberto.
    if (isActive) {
      return (
        <button
          type="button"
          className="adm-sb-row is-active"
          aria-label={item.label}
          title={title}
          aria-expanded={collapsed ? undefined : subOpen}
          aria-controls={collapsed ? undefined : `adm-sb-sub-${item.key}`}
          onClick={() => {
            if (equipe) {
              if (item.section) window.location.hash = item.section;
              return;
            }
            if (collapsed) {
              setCollapsed(false);
              setSubOpen(true);
            } else if (item.section && activeSubLink) {
              window.location.hash = item.section;
              setSubOpen(true);
            } else {
              setSubOpen(!subOpen);
            }
          }}
        >
          {content}
        </button>
      );
    }

    // Item funcional inativo: abre a própria seção (Trilhas, Treinamentos) ou a 1ª seção do submenu.
    return (
      <a className="adm-sb-row" href={`#${item.section ?? links[0].id}`} aria-label={item.label} title={title}>
        {content}
      </a>
    );
  };

  return (
    <aside id="adm-side" className={`adm-side${open ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`}>
      <nav aria-label="Menu do admin" className="adm-sb-nav">
        <ul>
          {menu.map((item) => (
            <li key={item.key} className="adm-sb-mi">
              {renderItem(item)}
              {item.key === activeKey && !collapsed && renderSub(item)}
            </li>
          ))}
        </ul>
      </nav>

      <div className="adm-sb-foot">
        <div className="adm-sb-foot-txt">Lector Live © 2026 - v2.0</div>
      </div>

      {!equipe && (
        <button
          type="button"
          className="adm-sb-pin"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
          title={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
          aria-expanded={!collapsed}
          aria-controls="adm-side"
        >
          <i className={collapsed ? 'icon-left-expand' : 'icon-left-collapse'} aria-hidden="true" />
        </button>
      )}
    </aside>
  );
};

export default AdminSidebar;
