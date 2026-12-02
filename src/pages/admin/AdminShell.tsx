import React, { useEffect, useState } from 'react';
import './admin.css';
import './admin-polish.css';
import { UsuariosSection } from './UsuariosSection';
import { NavbarTema, ALTURA_NAVBAR } from './NavbarTema';
import { AdminTemas } from './AdminTemas';
import { AdminBanner } from './AdminBanner';
import { AdminToastProvider } from './adminUi';
import { Gamificacao } from './Gamificacao';
import { PageShell, SectionTitle } from './PageHeader';
import { LojaCatalogo } from './LojaCatalogo';
import { RelatorioResgates } from './RelatorioResgates';
import { RelatorioRankingSintetico } from './RelatorioRankingSintetico';
import { RelatorioRankingAnalitico } from './RelatorioRankingAnalitico';
import { RelatorioResetsPontuacoes } from './RelatorioResetsPontuacoes';
import { RelatorioAnalises } from './RelatorioAnalises';
import { AdminSidebar } from './AdminSidebar';
import { AdminTrilhas } from './AdminTrilhas';
import { AdminTreinamentos } from './AdminTreinamentos';
import { AdminVitrines } from './vitrine/AdminVitrines';
import { AdminTermoAceite } from './AdminTermoAceite';
import { ehPerfilEquipe, lerPerfilAtivo } from '../../lib/perfilAtivo';
import { AdminFormulariosConsulta } from './AdminFormulariosConsulta';
import { AdminCustomizacoes } from './AdminCustomizacoes';
import { RelatorioFormularios, RelatorioLogsFormularios } from './RelatoriosFormularios';
import { useLoja } from './lojaStore';

interface AdminSection {
  id: string;
  label: string;
  /** Breadcrumb "Grupo / Seção" (padrão da origem). */
  group?: string;
  /** Texto do placeholder (seções ainda não implementadas). */
  soon?: string;
}

/** Hashes válidos (#usuarios, #loja…). As 3 abas de Gamificação compartilham o item do menu.
 *  Trilhas e Treinamentos aceitam a categoria depois da barra: #trilhas/<categoria>, #treinamentos/<categoria>.
 *  Vitrines: sempre o editor — #vitrines abre a vitrine Espectro; #vitrines/<id> abre aquela vitrine. */
const SECTIONS: AdminSection[] = [
  { id: 'usuarios', label: 'Usuários e Aprovações' },
  { id: 'formularios', label: 'Formulários', group: 'Cadastros' },
  { id: 'config-customizacoes', label: 'Customizações', group: 'Configurações' },
  { id: 'config-temas', label: 'Temas', group: 'Configurações' },
  { id: 'config-pontuacoes', label: 'Pontuações', group: 'Configurações', soon: 'Edição dos pontos por atividade e chave de gamificação.' },
  { id: 'config-emblemas', label: 'Emblemas', group: 'Configurações', soon: 'Cadastro e edição dos emblemas por pontuação.' },
  { id: 'config-resetar', label: 'Resetar', group: 'Configurações', soon: 'Reset de pontos por escopo, com motivo e confirmação.' },
  { id: 'loja', label: 'Loja de recompensas', group: 'Configurações', soon: 'Catálogo: recompensas e carrosséis exibidos na loja do aluno.' },
  { id: 'termo-aceite', label: 'Termo de aceite', group: 'Configurações' },
  { id: 'termos-aceite', label: 'Termo de aceite', group: 'Configurações' },
  { id: 'termos', label: 'Termo de aceite', group: 'Configurações' },
  { id: 'termo', label: 'Termo de aceite', group: 'Configurações' },
  { id: 'rel-resgates', label: 'Recompensas', group: 'Relatórios', soon: 'Resgates com filtros, aprovação, estorno e exportação CSV.' },
  { id: 'rel-ranking', label: 'Ranking sintético', group: 'Relatórios', soon: 'Ranking de pontuação (dados de exemplo, sem multiusuário no protótipo).' },
  { id: 'rel-alvos', label: 'Ranking analítico', group: 'Relatórios', soon: 'Ranking analítico (dados de exemplo, sem multiusuário no protótipo).' },
  { id: 'rel-resets', label: 'Reset Pontuação', group: 'Relatórios', soon: 'Histórico dos resets de pontos.' },
  { id: 'rel-analises', label: 'Análises de provas', group: 'Relatórios', soon: 'Análises do analisador multifaixa (provas da Certificação Lector).' },
  { id: 'rel-form-trilhas', label: 'Formulários por trilha', group: 'Relatórios' },
  { id: 'rel-form-treinamentos', label: 'Formulários por treinamento', group: 'Relatórios' },
  { id: 'rel-form-global', label: 'Formulários (global)', group: 'Relatórios' },
  { id: 'rel-logs-formularios', label: 'Logs · Formulários', group: 'Relatórios' },
  { id: 'trilhas', label: 'Trilhas' },
  { id: 'treinamentos', label: 'Treinamentos' },
  { id: 'vitrines', label: 'Vitrines' },
];

/** Seções de conteúdo (listagens no padrão do Lector Live, fundo cinza da referência). */
const CONTEUDO_IDS = ['trilhas', 'treinamentos'];

// Seção padrão (sem hash ou hash inválido): Vitrines.
const DEFAULT_ID = 'vitrines';
/** Perfis da equipe IJC entram direto em Trilhas. */
const idPadrao = () => (ehPerfilEquipe(lerPerfilAtivo()) ? 'trilhas' : DEFAULT_ID);
interface Route {
  /** Id da seção (parte do hash antes da "/"). */
  id: string;
  /** Resto do hash depois da "/" (categoria de Trilhas/Treinamentos); vazio = nenhuma. */
  sub: string;
}
const readRoute = (): Route => {
  const raw = window.location.hash.replace('#', '');
  const clean = raw.split('?')[0];
  const slash = clean.indexOf('/');
  const id = slash < 0 ? clean : clean.slice(0, slash);
  if (!SECTIONS.some((s) => s.id === id)) return { id: idPadrao(), sub: '' };
  let sub = slash < 0 ? '' : clean.slice(slash + 1);
  try {
    sub = decodeURIComponent(sub);
  } catch {
    /* hash malformado: usa como veio */
  }
  return { id, sub };
};

const EmConstrucao: React.FC<{ section: AdminSection }> = ({ section }) => {
  const { error } = useLoja();
  return (
    <PageShell group={section.group ?? 'Relatórios'} section={section.label} title={section.label}>
      <SectionTitle title="Em construção" hint={section.soon} />
      <div className="adm-empty">
        <strong>Esta seção chega nos próximos lotes do admin de recompensas.</strong>
      </div>
      {error && <div className="adm-alert" role="alert">{error}</div>}
    </PageShell>
  );
};

export const AdminShell: React.FC = () => {
  const [route, setRoute] = useState<Route>(readRoute);
  const activeId = route.id;
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const syncDefaultHash = () => {
      const raw = window.location.hash.replace('#', '');
      const clean = raw.split('?')[0];
      const id = clean.split('/')[0];
      if (!SECTIONS.some((s) => s.id === id)) {
        window.history.replaceState(window.history.state, '', `#${idPadrao()}`);
      }
    };
    syncDefaultHash();
    const onHash = () => {
      syncDefaultHash();
      setRoute(readRoute());
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const active = SECTIONS.find((s) => s.id === activeId) ?? SECTIONS[0];
  /** Vitrines é sempre o editor: modo foco, sem o banner. */
  const vitrineFoco = active.id === 'vitrines';
  const conteudo = CONTEUDO_IDS.includes(active.id) || (active.id === 'vitrines' && !vitrineFoco);

  return (
    <div className="adm-root" style={{ ['--adm-top-h' as string]: ALTURA_NAVBAR }}>
      <NavbarTema onMenuToggle={() => setMenuOpen((o) => !o)} />

      {!vitrineFoco && <AdminBanner />}

      <div className="adm-body">
        <AdminSidebar activeId={activeId} activeSub={route.sub} open={menuOpen} />
        <button
          type="button"
          className={`adm-backdrop${menuOpen ? ' is-open' : ''}`}
          aria-label="Fechar menu"
          tabIndex={-1}
          onClick={() => setMenuOpen(false)}
        />
        <main className={`adm-main${active.id === 'usuarios' ? '' : ' is-gray'}${conteudo ? ' is-ct' : ''}${vitrineFoco ? ' is-vt' : ''}`}>
          <AdminToastProvider>
            {active.id === 'usuarios' ? <UsuariosSection />
              : active.id === 'formularios' ? <AdminFormulariosConsulta />
              : active.id === 'config-customizacoes' ? <AdminCustomizacoes />
              : active.id === 'rel-form-trilhas' ? <RelatorioFormularios escopo="trilhas" />
              : active.id === 'rel-form-treinamentos' ? <RelatorioFormularios escopo="treinamentos" />
              : active.id === 'rel-form-global' ? <RelatorioFormularios escopo="global" />
              : active.id === 'rel-logs-formularios' ? <RelatorioLogsFormularios />
              : active.id === 'config-temas' ? <AdminTemas />
              : active.id.startsWith('config-') ? <Gamificacao tabId={active.id} />
              : active.id === 'loja' ? <LojaCatalogo />
              : (active.id === 'termo-aceite' || active.id === 'termos-aceite' || active.id === 'termos' || active.id === 'termo') ? <AdminTermoAceite />
              : active.id === 'rel-resgates' ? <RelatorioResgates />
              : active.id === 'rel-ranking' ? <RelatorioRankingSintetico />
              : active.id === 'rel-alvos' ? <RelatorioRankingAnalitico />
              : active.id === 'rel-resets' ? <RelatorioResetsPontuacoes />
              : active.id === 'rel-analises' ? <RelatorioAnalises />
              : active.id === 'trilhas' ? <AdminTrilhas categoriaId={route.sub || undefined} />
              : active.id === 'treinamentos' ? <AdminTreinamentos categoriaId={route.sub || undefined} />
              : active.id === 'vitrines' ? <AdminVitrines sub={route.sub} />
              : <EmConstrucao section={active} />}
          </AdminToastProvider>
        </main>
      </div>
    </div>
  );
};

export default AdminShell;
