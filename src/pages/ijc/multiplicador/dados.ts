/**
 * Dados da área da equipe (turmas, famílias matriculadas e andamento dos formulários).
 * Protótipo: tudo vem da base fictícia única (`../base.ts`), a mesma que a jornada da família grava.
 * Os formulários em si são os reais da jornada.
 */
import { acessoDoFormulario, moduloDaSemana, nomeAmigavel, resumoDaSemana, SEMANAS, type Perfil } from '../../../data/ijc/jornada';
import { dataDoEnvio, familias, foiAssistido, statusDoFormulario, type Familia } from '../base';

export { ROTULO_STATUS, familias, type Familia, type StatusFamilia } from '../base';
export type StatusForm = 'enviado' | 'rascunho' | 'pendente';

export interface Turma {
  id: string;
  nome: string;
  inicio: string;
  vagas: number;
  local: string;
}

export const ULTIMA_SEMANA = SEMANAS[SEMANAS.length - 1].n;

export const TURMAS: Turma[] = [
  { id: 'manha', nome: 'Turma Manhã', inicio: '04/05/2026', vagas: 40, local: 'Matriz Lector Blumenau/SC e online' },
  { id: 'noite', nome: 'Turma Noite', inicio: '11/05/2026', vagas: 40, local: 'Online' },
];

export const ROTULO_FORM: Record<StatusForm, string> = {
  enviado: 'Entregue',
  rascunho: 'Preenchido',
  pendente: 'Não preenchido',
};

export const iniciais = (nome: string) =>
  nome
    .split(' ')
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

export interface ItemForm {
  id: string;
  nome: string;
  /** true quando quem preenche é a multiplicadora (e não a família). */
  voce: boolean;
  status: StatusForm;
}
export interface GrupoSemana {
  semana: number;
  tema: string;
  corModulo: string;
  itens: ItemForm[];
}

/** Status real do formulário para a família (o que foi preenchido e enviado na base). */
export function statusDoForm(f: Familia, formId: string): StatusForm {
  return statusDoFormulario(f.id, formId);
}

/** Formulários da família, da semana atual até a Semana 0, só os que a multiplicadora enxerga. */
export function formulariosDaFamilia(f: Familia): GrupoSemana[] {
  const grupos: GrupoSemana[] = [];
  for (let n = f.semana; n >= 0; n--) {
    const itens = resumoDaSemana(n)
      .formularios.filter((fm) => acessoDoFormulario(fm.nome, n).ve.includes('multiplicadora'))
      .map((fm): ItemForm => ({
        id: fm.id,
        nome: nomeAmigavel(fm.nome),
        voce: acessoDoFormulario(fm.nome, n).preenche.includes('multiplicadora'),
        status: statusDoForm(f, fm.id),
      }));
    if (itens.length) {
      grupos.push({ semana: n, tema: SEMANAS[n].tema, corModulo: moduloDaSemana(n).cor, itens });
    }
  }
  return grupos;
}

export type PerfilResp = 'Cuidador' | 'Multiplicador' | 'Avaliador' | 'Supervisor';

export interface FormDaSemana {
  id: string;
  nome: string;
  voce: boolean;
  /** Perfil responsável pelo preenchimento. */
  quem: PerfilResp;
  /** Cuidador e multiplicador podem preencher: dá para ter "preenchimento assistido". */
  assistivel: boolean;
  /** Termos de aceite aparecem como formulário do tipo Portal; os demais, como Treinamento. */
  tipo: 'Portal' | 'Treinamento';
}
export interface SemanaForms {
  semana: number;
  tema: string;
  corModulo: string;
  forms: FormDaSemana[];
}

/** Perfis da equipe (admin) e o perfil da jornada que cada um enxerga. */
export const PERFIL_JORNADA: Record<'multiplicador' | 'avaliador' | 'supervisor', Perfil> = {
  multiplicador: 'multiplicadora',
  avaliador: 'avaliador',
  supervisor: 'supervisor',
};

const QUEM: Record<string, PerfilResp> = { familia: 'Cuidador', multiplicadora: 'Multiplicador', avaliador: 'Avaliador', supervisor: 'Supervisor' };

/** Formulários de cada semana que o perfil enxerga (o supervisor vê todos; semanas sem formulário ficam de fora). */
export function formsPorSemana(perfil: Perfil): SemanaForms[] {
  return SEMANAS.flatMap((sm) => {
    const forms = resumoDaSemana(sm.n)
      .formularios.filter((fm) => acessoDoFormulario(fm.nome, sm.n).ve.includes(perfil))
      .map((fm): FormDaSemana => {
        const ac = acessoDoFormulario(fm.nome, sm.n);
        return {
          id: fm.id,
          nome: nomeAmigavel(fm.nome),
          voce: ac.preenche.includes(perfil),
          quem: QUEM[ac.preenche[0]] ?? 'Multiplicador',
          assistivel: ac.preenche.includes('familia') && ac.preenche.includes('multiplicadora'),
          tipo: /^(tcle|tale|termo de uso)/i.test(fm.nome) ? 'Portal' : 'Treinamento',
        };
      });
    // Semana 0 na ordem do documento de referência: TCLE, TALE, Termo de Imagem e Voz e depois a Ficha de Recepção.
    if (sm.n === 0) {
      const pos = (nome: string) => ['tcle', 'tale', 'termo de uso de imagem', 'ficha de recep'].findIndex((p) => nome.toLowerCase().startsWith(p));
      forms.sort((a, b) => pos(a.nome) - pos(b.nome));
    }
    return forms.length ? [{ semana: sm.n, tema: sm.tema, corModulo: moduloDaSemana(sm.n).cor, forms }] : [];
  });
}

/** Formulários que a multiplicadora enxerga. */
export const FORMS_POR_SEMANA: SemanaForms[] = formsPorSemana('multiplicadora');

/** Status por perfil (tabela do documento): Cuidador usa Não iniciado/Em preenchimento/Entregue; equipe usa Pendente/Preenchido. */
export function rotuloStatusPerfil(quem: PerfilResp, st: StatusForm, assistido = false): string {
  if (assistido && st === 'enviado') return 'Preenchimento assistido';
  if (quem === 'Cuidador') return { pendente: 'Não iniciado', rascunho: 'Em preenchimento', enviado: 'Entregue' }[st];
  return st === 'enviado' ? 'Preenchido' : 'Pendente';
}

/** O formulário da família foi preenchido pelo Multiplicador junto com ela (preenchimento assistido)? */
export const ehAssistido = (f: Familia, fm: FormDaSemana, st: StatusForm) => fm.assistivel && st === 'enviado' && foiAssistido(f.id, fm.id);

/** Linha dos relatórios de formulários (demonstração a partir das famílias da turma). */
export interface LinhaForm {
  id: string;
  /** Id do formulário e semana dele (para abrir o formulário na visualização). */
  formId: string;
  semana: number;
  formulario: string;
  trilha: string;
  treinamento: string;
  participante: string;
  perfil: PerfilResp;
  preenchidoPor: string;
  tipo: 'Próprio' | 'Assistido pelo Multiplicador' | '—';
  status: string;
  /** ISO, vazio se ainda não enviado. */
  enviadoEm: string;
  familiaId: string;
}

export function linhasFormularios(): LinhaForm[] {
  const out: LinhaForm[] = [];
  const todas = familias();
  for (const g of formsPorSemana('supervisor')) {
    for (const f of todas) {
      if (f.semana < g.semana) continue;
      g.forms.forEach((fm) => {
        const st = statusDoForm(f, fm.id);
        const assistido = ehAssistido(f, fm, st);
        out.push({
          id: `${f.id}-${fm.id}`,
          formId: fm.id,
          semana: g.semana,
          formulario: fm.nome,
          trilha: 'Jornada IJC',
          treinamento: `Semana ${g.semana} · ${g.tema}`,
          participante: f.nome,
          perfil: fm.quem,
          preenchidoPor: st !== 'enviado' ? '—' : fm.quem === 'Cuidador' ? (assistido ? 'Guilherme' : f.nome) : fm.quem === 'Avaliador' ? 'Lucas' : fm.quem === 'Supervisor' ? 'Alex' : 'Guilherme',
          tipo: st !== 'enviado' ? '—' : assistido ? 'Assistido pelo Multiplicador' : 'Próprio',
          status: rotuloStatusPerfil(fm.quem, st, assistido),
          enviadoEm: st === 'enviado' ? dataDoEnvio(f.id, fm.id) ?? '' : '',
          familiaId: f.id,
        });
      });
    }
  }
  return out;
}
