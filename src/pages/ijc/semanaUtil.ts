import {
  QUIZ_ACESSO,
  SEMANAS,
  acessoDoFormulario,
  microaulasDaSemana,
  resumoDaSemana,
  type Acesso,
  type Perfil,
  type Progresso,
  type ResumoFormulario,
} from '../../data/ijc/jornada';

export interface ItemFormulario extends ResumoFormulario {
  acesso: Acesso;
}

/** Ordem de leitura dentro da semana (termos primeiro, depois registros da família, depois a equipe). */
const ORDEM = [
  'tcle', 'tale', 'termo de uso', 'ficha de recepcao', 'anamnese - a', 'anamnese - b. familia e gestacao_cuidador', 'anamnese - c',
  'ficha de registro da rotina', 'mapa do cuidado', 'meu perfil', 'documentos da familia', 'avaliacao de satisfacao da familia',
  'devolutiva do multiplicador para', 'registro da analise do video familiar - cuidador', 'plano de comunicacao funcional - cuidador',
  'plano familiar de seguranca - cuidador', 'plano de continuidade', 'carga horaria',
  'ficha de acompanhamento', 'anamnese - b. familia e gestacao_multiplicador', 'formulario de metas', 'ficha de registro do encontro',
  'devolutiva do multiplicador', 'registro da analise', 'plano de comunicacao', 'plano familiar', 'devolutiva final',
  'registro de encaminhamentos', 'registro de ausencia', 'instrumentos', 'avaliacao de satisfacao',
];

const chave = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const posicao = (nome: string) => {
  const k = chave(nome);
  const i = ORDEM.findIndex((o) => k.startsWith(o));
  return i < 0 ? 999 : i;
};

export function formulariosDaSemana(n: number): ItemFormulario[] {
  return resumoDaSemana(n)
    .formularios.map((f) => ({ ...f, acesso: acessoDoFormulario(f.nome, n) }))
    .sort((a, b) => posicao(a.nome) - posicao(b.nome));
}

export const visivelPara = (a: Acesso, p: Perfil) => a.ve.includes(p) || a.preenche.includes(p);

/**
 * Formulários que o perfil enxerga na semana, conforme o documento "0. Jornada TI" de cada semana.
 * O participante só recebe um documento da equipe (devolutiva, plano, carga horária) depois que a equipe o envia.
 */
export function formulariosVisiveis(n: number, perfil: Perfil, progresso: Progresso): ItemFormulario[] {
  return formulariosDaSemana(n).filter((f) => {
    if (!visivelPara(f.acesso, perfil)) return false;
    if (perfil === 'familia' && !f.acesso.preenche.includes('familia') && progresso[f.id] !== 'enviado') return false;
    return true;
  });
}

/** Questões e materiais (microaulas, guias, manuais) são só do participante. */
export const temQuestoes = (n: number, perfil: Perfil) => perfil === 'familia' && !!resumoDaSemana(n).quiz && visivelPara(QUIZ_ACESSO, perfil);
export function temMateriais(n: number, perfil: Perfil) {
  if (perfil !== 'familia') return false;
  const meta = SEMANAS.find((s) => s.n === n);
  return microaulasDaSemana(n).length + (meta?.guias.length ?? 0) + (meta?.manuais.length ?? 0) > 0;
}

/** "Sem ação nesta semana": nada para este perfil fazer ou ler (ex.: o participante nas semanas 2 e 16). */
export const semAcaoNaSemana = (n: number, perfil: Perfil, progresso: Progresso) =>
  formulariosVisiveis(n, perfil, progresso).length === 0 && !temQuestoes(n, perfil) && !temMateriais(n, perfil);

export function contagemDaSemana(n: number, perfil: Perfil, progresso: Progresso = {}) {
  const forms = formulariosDaSemana(n);
  const visiveis = formulariosVisiveis(n, perfil, progresso);
  return {
    formularios: forms.length,
    visiveis: visiveis.length,
    quiz: temQuestoes(n, perfil),
    microaulas: microaulasDaSemana(n).length,
  };
}

export type StatusSemana = 'nao' | 'andamento' | 'concluida' | 'semacao';

export function statusDaSemana(n: number, perfil: Perfil, progresso: Progresso): StatusSemana {
  if (semAcaoNaSemana(n, perfil, progresso)) return 'semacao';
  if (progresso[`semana-${n}`] === 'enviado') return 'concluida';
  const ids = formulariosVisiveis(n, perfil, progresso).map((f) => f.id);
  const quiz = resumoDaSemana(n).quiz;
  if (quiz && temQuestoes(n, perfil)) ids.push(quiz.id);
  if (!ids.length) return 'nao';
  const enviados = ids.filter((id) => progresso[id] === 'enviado').length;
  if (enviados === ids.length) return 'concluida';
  if (enviados > 0 || ids.some((id) => progresso[id] === 'rascunho')) return 'andamento';
  return 'nao';
}

export const ROTULO_STATUS: Record<StatusSemana, string> = {
  semacao: 'Sem ação',
  nao: 'Não iniciada',
  andamento: 'Em andamento',
  concluida: 'Concluída',
};

/** Tempo estimado de preenchimento, em minutos (cerca de 25 s por campo). */
export const minutosEstimados = (campos: number) => Math.max(2, Math.round((campos * 25) / 60));
