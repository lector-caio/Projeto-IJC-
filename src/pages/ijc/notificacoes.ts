import { useEffect, useState } from 'react';
import type { Formulario } from '../../data/ijc/jornada';
import { lerUsuario } from './termos';
import { familiaAtual } from '../../lib/ijcContexto';

/**
 * Avisos do sino da plataforma, conforme o documento de implementações:
 * só no sino (sem e-mail), um aviso por envio, e nunca com conteúdo sensível (sem resposta, resultado ou texto da família).
 */
export type PerfilAviso = 'cuidador' | 'multiplicador' | 'avaliador' | 'supervisor';
export interface Aviso {
  id: string;
  para: PerfilAviso;
  texto: string;
  em: string;
  lida: boolean;
  href?: string;
  risco?: boolean;
  /** Família de que o aviso trata (o Cuidador só vê os avisos da família dele). */
  familia?: string;
}

const K = 'ijc-avisos-v1';
const EVENTO = 'ijc-avisos-mudou';

const ler = (): Aviso[] => {
  try {
    return JSON.parse(localStorage.getItem(K) ?? '[]') as Aviso[];
  } catch {
    return [];
  }
};
const gravar = (a: Aviso[]) => {
  try {
    localStorage.setItem(K, JSON.stringify(a.slice(0, 100)));
  } catch {
    /* sem armazenamento */
  }
  window.dispatchEvent(new Event(EVENTO));
};

export function avisosDe(perfil: PerfilAviso): Aviso[] {
  const fam = perfil === 'cuidador' ? familiaAtual() : null;
  return ler()
    .filter((a) => a.para === perfil && (!fam || a.familia === fam))
    .sort((a, b) => b.em.localeCompare(a.em));
}

export function marcarLida(id: string) {
  gravar(ler().map((a) => (a.id === id ? { ...a, lida: true } : a)));
}

export function useAvisos(perfil: PerfilAviso): Aviso[] {
  const [v, setV] = useState(() => avisosDe(perfil));
  useEffect(() => {
    const f = () => setV(avisosDe(perfil));
    f();
    window.addEventListener(EVENTO, f);
    window.addEventListener('storage', f);
    return () => {
      window.removeEventListener(EVENTO, f);
      window.removeEventListener('storage', f);
    };
  }, [perfil]);
  return v;
}

/** Grava um aviso no sino (usado pelos envios e pela base de demonstração). */
export function novoAviso(o: { para: PerfilAviso; texto: string; familia?: string; href?: string; risco?: boolean; em?: string; lida?: boolean }) {
  gravar([{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, em: new Date().toISOString(), lida: false, ...o }, ...ler()]);
}
const novo = (para: PerfilAviso, texto: string, familia: string, href?: string, risco = false) => novoAviso({ para, texto, familia, href, risco });

const sem = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Há sinal de risco nas respostas? (Ficha da Rotina, Registro do Encontro e Instrumentos do Cuidador: PHQ-9 item 9.) */
export function temSinalDeRisco(form: Formulario, vals: Record<string, unknown>): boolean {
  const nome = sem(form.nome);
  for (const s of form.secoes) {
    for (const c of s.campos) {
      const v = vals[c.id];
      if (typeof v !== 'string') continue;
      const r = sem(c.rotulo);
      if (nome.startsWith('ficha de registro da rotina') && /situacao de risco, ou voce precisa de ajuda com urgencia/.test(r) && v === 'Sim') return true;
      if (nome.startsWith('ficha de registro do encontro') && sem(s.titulo).includes('sinalizacoes de risco') && c.tipo === 'unica' && v === 'Sim') return true;
      if (nome.startsWith('instrumentos do cuidador')) {
        if (/^9\./.test(r) && !/^0/.test(v)) return true;
        if (/relatou espontaneamente pensamento/.test(r) && v === 'Sim') return true;
      }
    }
  }
  return false;
}

const FAMILIA_ENVIA_PARA_MULT = /^(ficha de registro da rotina|anamnese - (a|c)\b|anamnese - b\. familia e gestacao_cuidador|mapa do cuidado|meu perfil|documentos da familia|envio do video)/;
const MULT_ENVIA_PARA_FAMILIA = /^(registro da analise do video familiar - cuidador|plano de comunicacao funcional - cuidador|plano familiar de seguranca - cuidador|plano de continuidade|devolutiva do multiplicador para)/;

/**
 * Chamada quando alguém envia um formulário. `autor`: quem enviou. Gera os avisos das regras do documento.
 * `nomeFamilia`: nome (ou código) da família do envio.
 */
export function avisarEnvio(o: { form: Formulario; vals: Record<string, unknown>; autor: 'cuidador' | 'multiplicador' | 'avaliador' | 'supervisor'; semana: number; familia: string; nomeFamilia?: string }) {
  const { form, vals, autor, semana, familia: fam } = o;
  const familia = o.nomeFamilia ?? lerUsuario()?.nome ?? 'da família';
  const nome = sem(form.nome);
  const rotulo = form.nome.replace(/_Cuidador$/, '').replace(/ - Cuidador$/, ' · Cuidador');
  const aqui = `/ijc/semana/${semana}?form=${form.id}&familia=${fam}`;

  if (autor === 'cuidador') {
    if (FAMILIA_ENVIA_PARA_MULT.test(nome)) novo('multiplicador', `A família ${familia} enviou ${rotulo}.`, fam, aqui);
    if (nome.startsWith('avaliacao de satisfacao')) novo('supervisor', `A família ${familia} enviou a avaliação de satisfação.`, fam, aqui);
  } else if (autor === 'multiplicador') {
    if (MULT_ENVIA_PARA_FAMILIA.test(nome)) novo('cuidador', `${rotulo} está pronto. Você já pode ler e imprimir.`, fam, `/ijc/semana/${semana}?form=${form.id}`);
    if (semana === 25 && nome.startsWith('carga horaria')) novo('supervisor', `A carga horária da família ${familia} está pronta para conferência.`, fam, aqui);
  }
  if (temSinalDeRisco(form, vals)) novo('supervisor', `Sinal de risco. Família ${familia}. Fale com o multiplicador ainda hoje.`, fam, aqui, true);
}
