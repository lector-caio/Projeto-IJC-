import { useEffect, useMemo, useState } from 'react';
import { IjcShell } from '../IjcShell';
import { FormularioIJC } from '../FormularioIJC';
import { formulariosDaSemana } from '../semanaUtil';
import { carregarSemana, moduloDaSemana, nomeAmigavel, type DadosSemana, type Perfil } from '../../../data/ijc/jornada';
import { registrarEnvio, familia as lerFamilia } from '../base';
import { avisarEnvio } from '../notificacoes';
import { registrarLog } from '../termos';
import { definirFamiliaContexto, familiaAtual } from '../../../lib/ijcContexto';
import './verformulario.css';

/**
 * Modal grande para a equipe ver o formulário exatamente como a família preencheu (somente leitura).
 * Abre por cima do Gerenciar, sem sair para a tela da trilha.
 */
export function VerFormulario({ semana, formId, familia, perfil, editar = false, onFechar }: { semana: number; formId: string; familia: string; perfil: Perfil; editar?: boolean; onFechar: () => void }) {
  // A família escolhida passa a ser o contexto enquanto o modal está aberto; ao fechar, volta a que estava.
  const [anterior] = useState(() => familiaAtual());
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    definirFamiliaContexto(familia);
    setPronto(true);
    return () => {
      definirFamiliaContexto(anterior);
      setPronto(false);
    };
  }, [familia, anterior]);

  const [dados, setDados] = useState<DadosSemana | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let vivo = true;
    carregarSemana(semana)
      .then((d) => vivo && setDados(d))
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
    };
  }, [semana]);

  const form = dados?.formularios.find((f) => f.id === formId);
  const item = useMemo(() => formulariosDaSemana(semana).find((f) => f.id === formId), [semana, formId]);

  // Enquanto o modal está aberto, o X do Gerenciar (atrás dele) fica escondido: só existe o X do modal.
  useEffect(() => {
    document.body.classList.add('vf-aberto');
    return () => document.body.classList.remove('vf-aberto');
  }, []);

  useEffect(() => {
    const t = (e: KeyboardEvent) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', t);
    return () => window.removeEventListener('keydown', t);
  }, [onFechar]);

  if (!pronto) return null;
  return (
    <div className="vf-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="vf-modal" role="dialog" aria-modal="true" aria-label="Formulário preenchido">
        <IjcShell pagina="semana" limpo semGate perfilInicial={perfil}>
          {form && item ? (
            <FormularioIJC key={`${familia}-${form.id}`} form={form} semana={semana} modulo={moduloDaSemana(semana)} acesso={item.acesso} onFechar={onFechar} somenteLeitura={!editar} paginaUnica onEnviado={({ vals, form: fm }) => {
              // Mesmo registro de quando se preenche pela tela da trilha: envio, aviso para quem precisa saber e histórico.
              registrarEnvio(familia, fm.id, perfil === 'multiplicadora' && item.acesso.preenche.includes('familia'));
              avisarEnvio({ form: fm, vals, autor: perfil === 'familia' ? 'cuidador' : perfil === 'multiplicadora' ? 'multiplicador' : perfil, semana, familia, nomeFamilia: lerFamilia(familia)?.nome });
              registrarLog('Enviou formulário', nomeAmigavel(fm.nome), `Semana ${semana}: formulário finalizado e enviado.`);
              onFechar();
              return false;
            }} />
          ) : (
            <p className="vf-msg">{erro ? 'Não deu para carregar este formulário.' : 'Carregando…'}</p>
          )}
        </IjcShell>
      </div>
    </div>
  );
}
