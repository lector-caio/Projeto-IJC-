import { resumoDaSemana } from '../../data/ijc/jornada';
import type { Aviso } from './notificacoes';

/**
 * A equipe (multiplicador, avaliador, supervisor) nunca abre a tela como aluno: tudo o que ela precisa
 * fazer por uma família (ler, preencher, conferir) acontece no modal "Gerenciar" da trilha.
 */
export type AbaGerenciar = 'familias' | 'formularios' | 'termos' | 'resultados';
export interface FocoGerenciar {
  semana: number;
  formId: string;
  familia: string;
}

const CHAVE = 'ijc-abrir-gerenciar';

/** Leva à tela de Trilhas já com o Gerenciar aberto (e, se vier `foco`, já no formulário daquela família). */
export function abrirGerenciar(aba: AbaGerenciar = 'formularios', foco?: FocoGerenciar) {
  try {
    sessionStorage.setItem(CHAVE, foco ? [aba, foco.semana, foco.formId, foco.familia].join('|') : aba);
  } catch {
    /* sem armazenamento */
  }
  if (!/admin/.test(window.location.pathname)) window.location.href = '/admin.html#trilhas';
  else if (window.location.hash === '#trilhas') window.location.reload();
  else window.location.hash = '#trilhas';
}

/** Lê (e apaga) o pedido guardado por `abrirGerenciar`. */
export function lerPedidoGerenciar(): { aba: AbaGerenciar; foco?: FocoGerenciar } | null {
  try {
    const v = sessionStorage.getItem(CHAVE);
    if (!v) return null;
    sessionStorage.removeItem(CHAVE);
    const [aba, semana, formId, familia] = v.split('|');
    const a: AbaGerenciar = aba === 'familias' || aba === 'termos' || aba === 'resultados' ? aba : 'formularios';
    return { aba: a, foco: formId && familia ? { semana: Number(semana), formId, familia } : undefined };
  } catch {
    return null;
  }
}

export const idCargaHoraria = () => resumoDaSemana(25).formularios.find((f) => /^carga hor/i.test(f.nome))?.id ?? '';

/** Um aviso da equipe aponta para uma família e um formulário? (o link antigo é a tela do aluno) */
function focoDoAviso(a: Aviso): FocoGerenciar | undefined {
  const m = a.href?.match(/\/ijc\/semana\/(\d+)\?form=([^&]+)&familia=([^&]+)/);
  if (m) return { semana: Number(m[1]), formId: m[2], familia: m[3] };
  if (a.familia && /carga hor/i.test(a.texto)) return { semana: 25, formId: idCargaHoraria(), familia: a.familia };
  return undefined;
}

/** "Acessar" de um aviso: o Cuidador vai para a tela dele; a equipe abre o Gerenciar. */
export function acessarAviso(a: Aviso) {
  if (a.para === 'cuidador') {
    window.location.href = a.href ?? '#';
    return;
  }
  abrirGerenciar('formularios', focoDoAviso(a));
}
