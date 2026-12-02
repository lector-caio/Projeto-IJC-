import { PageShell, SectionTitle } from './PageHeader';
import { gravarFlagFormularios, useFlagFormularios } from '../../lib/flags';
import { useAdminToast } from './adminUi';

/** Configurações › Customizações: as flags de funcionalidade da plataforma. Aqui, a flag dos Formulários. */
export function AdminCustomizacoes() {
  const toast = useAdminToast();
  const formularios = useFlagFormularios();

  return (
    <PageShell group="Configurações" section="Customizações" title="Customizações">
      <SectionTitle title="Questionários" hint="Opções das abas Avaliações e Questões." />
      <ul className="cz-lista">
        <li>
          <span>Permitir uso das abas de Avaliações e Questões</span>
          <label className="cz-chave">
            <input type="checkbox" defaultChecked /> Ativado
          </label>
        </li>
        <li>
          <span>Mostrar feedback em todas as tentativas</span>
          <label className="cz-chave">
            <input type="checkbox" /> Ativado
          </label>
        </li>
      </ul>

      <SectionTitle title="Formulários" hint="Os formulários são importados pela Lector; aqui o administrador liga ou desliga o uso deles." />
      <ul className="cz-lista">
        <li>
          <span>
            Habilitar a funcionalidade de formulários
            <small>Liga o menu Cadastros › Formulários e o tipo de conteúdo “Formulário” nos treinamentos e trilhas.</small>
          </span>
          <label className="cz-chave">
            <input
              type="checkbox"
              checked={formularios}
              onChange={(e) => {
                gravarFlagFormularios(e.target.checked);
                toast.push(e.target.checked ? 'Funcionalidade de formulários ativada.' : 'Funcionalidade de formulários desativada.');
              }}
            />{' '}
            Ativado
          </label>
        </li>
      </ul>
    </PageShell>
  );
}
