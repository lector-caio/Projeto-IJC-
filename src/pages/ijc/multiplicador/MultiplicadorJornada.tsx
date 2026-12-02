import { useEffect, useState } from 'react';
import '../../admin/admin.css';
import '../../admin/admin-polish.css';
import { AdminBanner } from '../../admin/AdminBanner';
import { AdminSidebar } from '../../admin/AdminSidebar';
import { NavbarTema, ALTURA_NAVBAR } from '../../admin/NavbarTema';
import { AdminToastProvider } from '../../admin/adminUi';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import { MODULOS, SEMANAS, type Perfil } from '../../../data/ijc/jornada';
import { GerenciarMatriculas, type AbaGerenciar } from './GerenciarMatriculas';
import type { FocoGerenciar } from '../gerenciarAcesso';
import './multiplicador.css';

const URL_VITRINE = '/?vitrine=vit-ijc-jornada';
const urlSemana = (n: number) => `/ijc/semana/${n}`;

/** Cada semana é uma etapa da trilha (sem agrupar em módulos). */
const ETAPAS = SEMANAS.map((s, i) => ({
  numero: i + 1,
  nome: s.tema,
  rotulo: `Semana ${s.n}`,
  semanas: [s],
}));

/** Tela da trilha no padrão do Lector (/trails/:id/stages): capa, turma, etapas e Gerenciar. Usada na vitrine e no admin. */
export function TrilhaMultiplicador({
  titulo = 'Jornada IJC',
  descricao = '26 semanas de encontros, microaulas e formulários para cuidar de quem cuida.',
  imagem,
  perfil = 'multiplicadora',
  abrirGerenciar = false,
  abaInicial,
  foco,
}: {
  titulo?: string;
  descricao?: string;
  imagem?: string;
  perfil?: Perfil;
  abrirGerenciar?: boolean;
  abaInicial?: AbaGerenciar;
  foco?: FocoGerenciar;
}) {
  const [gerenciando, setGerenciando] = useState(abrirGerenciar);
  const [fechadas, setFechadas] = useState<Record<number, boolean>>({});

  return (
    <div className="lt">
      {gerenciando && <GerenciarMatriculas turma="Turma Manhã" perfil={perfil} abaInicial={abaInicial} foco={foco} onFechar={() => setGerenciando(false)} />}
      <section className="lt-topo">
        <div className="lt-capa">
          <div className="lt-capa__img">
            {imagem ? <img src={imagem} alt="" /> : <i className="icon-trails" aria-hidden="true" />}
          </div>
          <p className="lt-capa__carga">Carga horária: {SEMANAS.length} semanas</p>
        </div>

        <div className="lt-info">
          <h1 className="lt-titulo">{titulo}</h1>
          <p className="lt-desc">{descricao}</p>
          <h2 className="lt-turmas">Turmas</h2>
          <p className="lt-turma-nome">turma</p>
          <p className="lt-periodo">Período: Indeterminado</p>
          <div className="lt-acoes">
            <button type="button" className="lt-btn" onClick={() => setGerenciando(true)}>
              <i className="icon-settings" aria-hidden="true" />
              Gerenciar
            </button>
          </div>
        </div>
      </section>

      <button type="button" className="lt-aba-desc">Descrição</button>

      <div className="lt-etapas">
        {ETAPAS.map((e) => {
          const fechada = !!fechadas[e.numero];
          return (
            <section key={e.numero} className="lt-etapa">
              <button
                type="button"
                className="lt-etapa__barra"
                aria-expanded={!fechada}
                onClick={() => setFechadas((f) => ({ ...f, [e.numero]: !fechada }))}
              >
                <span className="lt-etapa__nome">Semana {e.semanas[0].n}</span>
                <span className="lt-etapa__carga">
                  {e.nome}
                </span>
                <ChevronDown size={20} aria-hidden="true" />
              </button>
              {!fechada && (
                <div className="lt-tabela-wrap">
                  <table className="lt-tabela">
                    <thead>
                      <tr>
                        <th>Nome</th>
                        <th>Tipo</th>
                        <th>Conteúdo</th>
                        <th>Status</th>
                        <th>Progresso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {e.semanas.map((s) => (
                        <tr key={s.n}>
                          <td className="lt-nome">Semana {s.n}</td>
                          <td>Treinamento</td>
                          <td>{s.tema}</td>
                          <td />
                          <td>
                            <span className="lt-prog">
                              <span className="lt-prog__barra"><span style={{ width: '0%' }} /></span>
                              0.00%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Tela da trilha aberta pela vitrine: mesma estrutura do admin (barra, banner e menu lateral). */
export default function MultiplicadorJornada() {
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    const t = document.title;
    document.title = 'Jornada IJC · Multiplicador';
    // Ícones da barra e do menu do admin (o admin.html carrega esta folha; a SPA não).
    const icones = document.createElement('link');
    icones.rel = 'stylesheet';
    icones.href = '/lector-icons.css';
    document.head.appendChild(icones);
    return () => {
      document.title = t;
      icones.remove();
    };
  }, []);

  return (
    <div className="adm-root" style={{ ['--adm-top-h' as string]: ALTURA_NAVBAR }}>
      <NavbarTema onMenuToggle={() => setMenuAberto((o) => !o)} />
      <AdminBanner />
      <div className="adm-body">
        <AdminSidebar activeId="trilhas" activeSub="" open={menuAberto} />
        <button type="button" className={`adm-backdrop${menuAberto ? ' is-open' : ''}`} aria-label="Fechar menu" tabIndex={-1} onClick={() => setMenuAberto(false)} />
        <main className="adm-main is-gray">
          <AdminToastProvider>
            <div className="mj mj-embutido">
              <a href={URL_VITRINE} className="mj-crumb">
                <ChevronLeft size={16} aria-hidden="true" />
                Trilhas
                <span>/</span>
                <strong>Jornada IJC</strong>
              </a>
              <TrilhaMultiplicador imagem="/images/ijc/capa-jornada.svg" />
            </div>
          </AdminToastProvider>
        </main>
      </div>
    </div>
  );
}
