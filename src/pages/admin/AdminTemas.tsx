import React from 'react';
import { Check } from 'lucide-react';
import { PageShell, SectionTitle } from './PageHeader';
import { TEMAS, useTemaNavbar } from '../../lib/temaNavbar';
import logoLector from '../../assets/logo-lector.svg';
import './temas.css';

/** Configurações > Temas: marca qual barra superior (a da vitrine) o admin e a tela do Multiplicador usam. */
export const AdminTemas: React.FC = () => {
  const [atual, setAtual] = useTemaNavbar();
  return (
    <PageShell group="Configurações" section="Temas" title="Temas">
      <SectionTitle title="Barra superior" hint="Marque a barra que você quer ver. A escolha vale para o admin e para a tela do Multiplicador." />
      <ul className="adm-temas">
        {TEMAS.map((t) => {
          const marcado = t.id === atual;
          return (
            <li key={t.id}>
              <label className={`adm-tema${marcado ? ' is-on' : ''}`}>
                <input type="checkbox" checked={marcado} onChange={() => setAtual(t.id)} />
                <span className="adm-tema__caixa" aria-hidden="true">{marcado && <Check size={14} strokeWidth={3} />}</span>
                <span className="adm-tema__previa" style={{ background: t.aparencia?.fundo ?? '#fff' }}>
                  <img src={t.aparencia?.logo ?? logoLector} alt="" />
                  <i style={{ background: t.aparencia?.texto ?? '#9ca3af' }} />
                </span>
                <span className="adm-tema__txt">
                  <strong>{t.nome}</strong>
                  <span>{t.descricao}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
};

export default AdminTemas;
