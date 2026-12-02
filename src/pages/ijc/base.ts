/**
 * Base fictícia da Jornada IJC (protótipo, sem servidor).
 *
 * Uma única base para todas as telas: as famílias da turma, a matrícula, a senha, a semana liberada,
 * o progresso, as respostas, quem preencheu (próprio ou assistido), as datas de envio, os riscos e o certificado.
 * A jornada da família, o Gerenciar, os painéis de cada perfil e os relatórios leem e gravam aqui.
 * Tudo fica no navegador (localStorage). Na Lector, cada função vira uma chamada à API.
 */
import { jsPDF } from 'jspdf';
import {
  SEMANAS,
  acessoDoFormulario,
  lerProgresso,
  resumoDaSemana,
  salvarProgresso,
  type Campo,
  type Formulario,
  type Progresso,
} from '../../data/ijc/jornada';
import { chaveDaFamilia, FAMILIA_PADRAO } from '../../lib/ijcContexto';
import { TERMOS, gravarEstadoTermos, guardarDocumento, lerEstadoTermos, registrarLog } from './termos';
import { novoAviso } from './notificacoes';

/* ── Tipos ─────────────────────────────────────────────────────────── */
export type StatusFamilia = 'andamento' | 'atraso' | 'aceite' | 'concluido' | 'inativo';

/** O que fica gravado de cada família. */
interface RegistroFamilia {
  id: string;
  turma: string;
  /** Nome do cuidador principal. */
  nome: string;
  email: string;
  login: string;
  /** CPF já mascarado (protótipo). */
  cpf: string;
  admissao: string;
  /** Nome da pessoa autista. */
  pessoa: string;
  parentesco: string;
  codigo: string;
  senha: string;
  primeiroAcesso: boolean;
  /** Última semana liberada para a família (0 a 25). */
  liberada: number;
  certificadoEm?: string;
  matriculadaPor?: string;
}

/** Família como as telas usam (com a semana e a situação calculadas). */
export interface Familia extends RegistroFamilia {
  /** Semana em que a família está agora. */
  semana: number;
  status: StatusFamilia;
}

export const ROTULO_STATUS: Record<StatusFamilia, string> = {
  andamento: 'Em andamento',
  atraso: 'Em atraso',
  aceite: 'Aguardando aceite',
  concluido: 'Concluída',
  inativo: 'Inativada',
};

/* ── Armazenamento ─────────────────────────────────────────────────── */
const K_FAMILIAS = 'ijc-familias-v1';
const K_SEMENTE = 'ijc-base-semente-v4';
/** Famílias cujo Instrumentos do Cuidador do T0 (Semana 2) o avaliador ainda não aplicou (para a demonstração ter pendências). */
const T0_PENDENTE = new Set(['f1', 'f4', 'f6']);
const kEnvios = (f: string) => `ijc-env-${f}`;
const kAssistido = (f: string) => `ijc-assist-${f}`;
const kRisco = (f: string) => `ijc-risco-${f}`;

function ler<T>(k: string, padrao: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : padrao;
  } catch {
    return padrao;
  }
}
function gravar(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* sem armazenamento */
  }
  window.dispatchEvent(new Event('ijc-base-mudou'));
}

/* ── Famílias da turma (semente) ───────────────────────────────────── */
const SEMENTE: (Omit<RegistroFamilia, 'codigo' | 'senha' | 'primeiroAcesso' | 'liberada'> & { semana: number; perfil: 'andamento' | 'atraso' | 'aceite' | 'concluido' })[] = [
  { id: 'f1', turma: 'manha', nome: 'Ana Paula Ribeiro', email: 'ana.ribeiro@email.com', login: 'anaribeiro', cpf: '•••.137.253-••', admissao: '02/02/2026', pessoa: 'Davi', parentesco: 'Mãe', semana: 7, perfil: 'andamento' },
  { id: 'f2', turma: 'manha', nome: 'Carlos Eduardo Menezes', email: 'carlos.menezes@email.com', login: 'carlosmenezes', cpf: '•••.174.306-••', admissao: '03/03/2026', pessoa: 'Luíza', parentesco: 'Pai', semana: 9, perfil: 'andamento' },
  { id: 'f3', turma: 'manha', nome: 'Fernanda Lopes', email: 'fernanda.lopes@email.com', login: 'fernandalopes', cpf: '•••.211.359-••', admissao: '04/04/2026', pessoa: 'Theo', parentesco: 'Mãe', semana: 4, perfil: 'atraso' },
  { id: 'f4', turma: 'manha', nome: 'Juliana Prado', email: 'juliana.prado@email.com', login: 'julianaprado', cpf: '•••.248.412-••', admissao: '05/05/2026', pessoa: 'Miguel', parentesco: 'Mãe', semana: 7, perfil: 'andamento' },
  { id: 'f5', turma: 'manha', nome: 'Marcos Vinícius Teixeira', email: 'marcos.teixeira@email.com', login: 'marcosteixeira', cpf: '•••.285.465-••', admissao: '06/01/2026', pessoa: 'Bento', parentesco: 'Pai', semana: 0, perfil: 'aceite' },
  { id: 'f6', turma: 'manha', nome: 'Patrícia Souza', email: 'patricia.souza@email.com', login: 'patriciasouza', cpf: '•••.322.518-••', admissao: '07/02/2026', pessoa: 'Helena', parentesco: 'Avó', semana: 12, perfil: 'andamento' },
  { id: 'f7', turma: 'manha', nome: 'Roberto Andrade', email: 'roberto.andrade@email.com', login: 'robertoandrade', cpf: '•••.359.571-••', admissao: '08/03/2026', pessoa: 'Gael', parentesco: 'Pai', semana: 3, perfil: 'atraso' },
  { id: 'f8', turma: 'manha', nome: 'Camila Duarte', email: 'camila.duarte@email.com', login: 'camiladuarte', cpf: '•••.396.624-••', admissao: '09/04/2025', pessoa: 'Arthur', parentesco: 'Mãe', semana: 25, perfil: 'concluido' },
  { id: 'f9', turma: 'noite', nome: 'Luciana Barros', email: 'luciana.barros@email.com', login: 'lucianabarros', cpf: '•••.433.677-••', admissao: '10/05/2026', pessoa: 'Pedro', parentesco: 'Mãe', semana: 2, perfil: 'andamento' },
  { id: 'f10', turma: 'noite', nome: 'Thiago Moreira', email: 'thiago.moreira@email.com', login: 'thiagomoreira', cpf: '•••.470.730-••', admissao: '11/01/2026', pessoa: 'Laura', parentesco: 'Pai', semana: 5, perfil: 'andamento' },
  { id: 'f11', turma: 'noite', nome: 'Aline Cardoso', email: 'aline.cardoso@email.com', login: 'alinecardoso', cpf: '•••.507.783-••', admissao: '12/02/2026', pessoa: 'Benício', parentesco: 'Mãe', semana: 5, perfil: 'andamento' },
  { id: 'f12', turma: 'noite', nome: 'Renato Figueiredo', email: 'renato.figueiredo@email.com', login: 'renatofigueiredo', cpf: '•••.544.836-••', admissao: '13/03/2026', pessoa: 'Clara', parentesco: 'Pai', semana: 0, perfil: 'aceite' },
  { id: 'f13', turma: 'noite', nome: 'Débora Nogueira', email: 'debora.nogueira@email.com', login: 'deboranogueira', cpf: '•••.581.889-••', admissao: '14/04/2026', pessoa: 'Valentina', parentesco: 'Mãe', semana: 8, perfil: 'atraso' },
];

/** Senha de todas as contas da demonstração (as famílias novas recebem uma senha provisória própria). */
export const SENHA_DEMO = '123456';

const dataBr = (s: string) => {
  const [d, m, y] = s.split('/').map(Number);
  return new Date(y, m - 1, d, 9, 0);
};
const hojeBr = () => new Date().toLocaleDateString('pt-BR');

/** Formulários de uma semana com quem preenche cada um. */
const formsDa = (n: number) => resumoDaSemana(n).formularios.map((f) => ({ ...f, acesso: acessoDoFormulario(f.nome, n) }));
const ehTermo = (nome: string) => /^(tcle|tale|termo de uso)/i.test(nome);

/** Semana em que o participante não tem nada (2 e 16): a liberação passa direto por ela. */
function semAcaoParaFamilia(n: number) {
  const meta = SEMANAS.find((s) => s.n === n);
  const temForm = formsDa(n).some((f) => f.acesso.ve.includes('familia') || f.acesso.preenche.includes('familia'));
  return !temForm && !resumoDaSemana(n).quiz && !(meta && (meta.guias.length || meta.manuais.length));
}

function semear() {
  if (typeof window === 'undefined') return;
  try {
    if (localStorage.getItem(K_SEMENTE)) return;
  } catch {
    return;
  }
  const regs: RegistroFamilia[] = SEMENTE.map((s, i) => ({
    id: s.id,
    turma: s.turma,
    nome: s.nome,
    email: s.email,
    login: s.login,
    cpf: s.cpf,
    admissao: s.admissao,
    pessoa: s.pessoa,
    parentesco: s.parentesco,
    codigo: `F-${String(i + 1).padStart(2, '0')}`,
    senha: SENHA_DEMO,
    primeiroAcesso: false,
    liberada: s.semana,
    matriculadaPor: 'Alex',
  }));
  try {
    localStorage.setItem(K_FAMILIAS, JSON.stringify(regs));
  } catch {
    return;
  }

  for (const s of SEMENTE) {
    const prog: Progresso = {};
    const envios: Record<string, string> = {};
    const assist: Record<string, boolean> = {};
    const base = dataBr(s.admissao);
    const quando = (w: number, i: number) => {
      const d = new Date(base);
      d.setDate(d.getDate() + w * 7 + (i % 3));
      d.setHours(9 + (i % 8), (i * 7) % 60);
      return d.toISOString();
    };

    // Termos: quem ainda está na Semana 0 aguardando aceite não tem nada.
    if (s.perfil !== 'aceite') {
      const itens: Record<string, { resultado: 'aceito'; em: string }> = {};
      TERMOS.forEach((t, i) => {
        itens[t.id] = { resultado: 'aceito', em: quando(0, i) };
      });
      gravarEstadoTermos({ situacao: 'ativo', itens }, s.id);
    }

    const ate = s.perfil === 'concluido' ? 25 : s.semana;
    // Em atraso: a família deixou de entregar o que era dela na última semana que tinha algo para ela.
    let semanaAtraso = -1;
    if (s.perfil === 'atraso') for (let w = s.semana - 1; w >= 1 && semanaAtraso < 0; w--) if (formsDa(w).some((f) => f.acesso.preenche.includes('familia'))) semanaAtraso = w;
    for (let w = 0; w <= ate; w++) {
      if (s.perfil === 'aceite') break;
      const forms = formsDa(w);
      forms.forEach((f, i) => {
        let st: 'enviado' | 'rascunho' | undefined = 'enviado';
        if (w === s.semana && s.perfil !== 'concluido') {
          if (s.perfil === 'atraso') st = undefined;
          else st = i % 3 === 0 ? 'enviado' : i % 3 === 1 ? 'rascunho' : undefined;
        }
        if (w === semanaAtraso && f.acesso.preenche.includes('familia') && !ehTermo(f.nome)) st = undefined;
        // Semana 25 da família concluída: o supervisor ainda não fez a verificação.
        if (s.perfil === 'concluido' && w === 25 && /verificacao do supervisor/i.test(f.nome.normalize('NFD').replace(/[̀-ͯ]/g, ''))) st = undefined;
        if (w === 2 && T0_PENDENTE.has(s.id) && /^instrumentos do cuidador/i.test(f.nome)) st = undefined;
        if (!st) return;
        prog[f.id] = st;
        if (st === 'enviado') {
          envios[f.id] = quando(w, i);
          const assistivel = f.acesso.preenche.includes('familia') && f.acesso.preenche.includes('multiplicadora');
          if (assistivel && (s.id.length + i) % 3 === 0) assist[f.id] = true;
        }
      });
      const quiz = resumoDaSemana(w).quiz;
      if (quiz && (w < s.semana || s.perfil === 'concluido')) prog[quiz.id] = 'enviado';
      if ((w < s.semana && w !== semanaAtraso) || s.perfil === 'concluido') prog[`semana-${w}`] = 'enviado';
    }
    salvarProgresso(prog, s.id);
    gravar(kEnvios(s.id), envios);
    gravar(kAssistido(s.id), assist);
  }

  // Um caso de risco real: a Ficha de Registro do Encontro Síncrono da Semana 3 da família Fernanda Lopes.
  const encontro = formsDa(3).find((f) => /^ficha de registro do encontro/i.test(f.nome));
  if (encontro) {
    gravar(kRisco('f3'), { [encontro.id]: true });
    novoAviso({ para: 'supervisor', familia: 'f3', risco: true, texto: 'Sinal de risco. Família Fernanda Lopes. Fale com o multiplicador ainda hoje.', em: '2026-11-27T10:02:00', href: `/ijc/semana/3?form=${encontro.id}&familia=f3` });
  }
  // Avisos que já tinham chegado antes da demonstração.
  const rotina = (n: number) => formsDa(n).find((f) => /^ficha de registro da rotina/i.test(f.nome));
  const r7 = rotina(6);
  if (r7) novoAviso({ para: 'multiplicador', familia: 'f1', texto: 'A família Ana Paula Ribeiro enviou Ficha de Registro da Rotina.', em: '2026-11-27T09:12:00', href: `/ijc/semana/6?form=${r7.id}&familia=f1` });
  const mapa = SEMANAS.flatMap((s) => formsDa(s.n).map((f) => ({ f, n: s.n }))).find((x) => /^mapa do cuidado/i.test(x.f.nome));
  if (mapa) novoAviso({ para: 'multiplicador', familia: 'f8', lida: true, texto: 'A família Camila Duarte enviou Mapa do Cuidado.', em: '2026-11-26T16:40:00', href: `/ijc/semana/${mapa.n}?form=${mapa.f.id}&familia=f8` });
  const sat = formsDa(25).find((f) => /^avalia/i.test(f.nome) && !/verifica/i.test(f.nome.normalize('NFD').replace(/[̀-ͯ]/g, '')));
  if (sat) novoAviso({ para: 'supervisor', familia: 'f8', texto: 'A família Camila Duarte enviou a avaliação de satisfação.', em: '2026-11-25T11:30:00', href: `/ijc/semana/25?form=${sat.id}&familia=f8` });
  novoAviso({ para: 'supervisor', familia: 'f8', texto: 'A carga horária da família Camila Duarte está pronta para conferência.', em: '2026-11-25T15:10:00', href: '/admin.html#trilhas' });
  const plano = formsDa(5).concat(formsDa(4)).find((f) => /para o cuidador/i.test(f.nome));
  if (plano) novoAviso({ para: 'cuidador', familia: 'f1', texto: 'Devolutiva do Multiplicador para o Cuidador está pronta. Você já pode ler e imprimir.', em: '2026-11-26T14:05:00', href: `/ijc/semana/4?form=${plano.id}` });

  // Cópias dos termos aceitos, para a família de demonstração.
  for (const t of TERMOS) {
    guardarDocumento({ id: t.id, nome: `${t.sigla} · ${t.nome}`, em: '2026-02-02T10:00:00', dataUrl: pdfSimples(t.nome, ['Participante: Ana Paula Ribeiro', 'Resultado: aceito', 'Registrado em 02/02/2026 às 10:00', 'Cópia gerada pela plataforma no momento do aceite.']) }, FAMILIA_PADRAO);
  }
  try {
    localStorage.setItem(K_SEMENTE, '1');
  } catch {
    /* ignore */
  }
}

/* ── Leitura das famílias ──────────────────────────────────────────── */
const registros = (): RegistroFamilia[] => {
  semear();
  return ler<RegistroFamilia[]>(K_FAMILIAS, []);
};
const salvarRegistros = (r: RegistroFamilia[]) => gravar(K_FAMILIAS, r);

function situacao(r: RegistroFamilia): StatusFamilia {
  const termos = lerEstadoTermos(r.id);
  if (termos.situacao === 'inativo') return 'inativo';
  if (termos.situacao !== 'ativo') return 'aceite';
  if (r.certificadoEm) return 'concluido';
  const prog = lerProgresso(r.id);
  if (r.liberada >= 25 && prog['semana-25'] === 'enviado') return 'concluido';
  for (let w = 1; w < r.liberada; w++) {
    for (const f of formsDa(w)) if (f.acesso.preenche.includes('familia') && prog[f.id] !== 'enviado') return 'atraso';
  }
  return 'andamento';
}

const comCalculo = (r: RegistroFamilia): Familia => ({ ...r, semana: r.liberada, status: situacao(r) });

export function familias(turma?: string): Familia[] {
  return registros()
    .filter((r) => !turma || r.turma === turma)
    .map(comCalculo);
}
export function familia(id: string): Familia | undefined {
  const r = registros().find((x) => x.id === id);
  return r ? comCalculo(r) : undefined;
}
export const nomeDaFamilia = (id: string) => registros().find((x) => x.id === id)?.nome ?? 'Família';

function atualizar(id: string, f: (r: RegistroFamilia) => RegistroFamilia) {
  salvarRegistros(registros().map((r) => (r.id === id ? f(r) : r)));
}

/* ── Login, primeiro acesso e matrícula ────────────────────────────── */
/** Usuário de teste dos termos: toda vez que entra, volta para o aceite dos termos (e pode recusar). */
export const LOGIN_TESTE_TERMOS = 'termos@ijc.org.br';
function garantirUsuarioDeTermos() {
  const lista = registros();
  if (lista.some((x) => x.email === LOGIN_TESTE_TERMOS)) return;
  salvarRegistros([
    ...lista,
    {
      id: 'teste-termos',
      turma: 'noite',
      nome: 'Usuário de teste · Termos',
      email: LOGIN_TESTE_TERMOS,
      login: 'termos',
      cpf: '•••.000.000-••',
      admissao: hojeBr(),
      pessoa: 'Teste',
      parentesco: 'Mãe',
      codigo: 'F-TESTE',
      senha: SENHA_DEMO,
      primeiroAcesso: false,
      liberada: 0,
      matriculadaPor: 'Alex',
    },
  ]);
}

export function autenticarFamilia(login: string, senha: string): { ok: true; familia: Familia } | { ok: false; erro: string } | null {
  const l = login.trim().toLowerCase();
  if (l === LOGIN_TESTE_TERMOS || l === 'termos') garantirUsuarioDeTermos();
  const r = registros().find((x) => x.email.toLowerCase() === l || x.login.toLowerCase() === l);
  if (!r) return null;
  if (r.senha !== senha) return { ok: false, erro: 'Senha incorreta. Confira a senha que chegou no e-mail de boas-vindas.' };
  if (r.email === LOGIN_TESTE_TERMOS) reativarFamilia(r.id);
  return { ok: true, familia: comCalculo(r) };
}

export function definirSenha(id: string, senha: string) {
  atualizar(id, (r) => ({ ...r, senha, primeiroAcesso: false }));
  registrarLog('Criou a senha de acesso', 'Usuários', 'Primeiro acesso da família.', 'Usuários');
}

const gerarSenha = () => String(Math.floor(100000 + Math.random() * 900000));

export function matricularFamilia(d: { nome: string; email: string; pessoa: string; parentesco: string; turma: string; por: string }): Familia {
  const regs = registros();
  const id = `f${Date.now().toString(36)}`;
  const reg: RegistroFamilia = {
    id,
    turma: d.turma,
    nome: d.nome.trim(),
    email: d.email.trim().toLowerCase(),
    login: d.email.trim().toLowerCase(),
    cpf: '—',
    admissao: hojeBr(),
    pessoa: d.pessoa.trim(),
    parentesco: d.parentesco,
    codigo: `F-${String(regs.length + 1).padStart(2, '0')}`,
    senha: gerarSenha(),
    primeiroAcesso: true,
    liberada: 0,
    matriculadaPor: d.por,
  };
  salvarRegistros([...regs, reg]);
  registrarLog('Matriculou família', 'Jornada IJC', `${reg.nome} (${reg.codigo}) na turma ${d.turma === 'noite' ? 'Noite' : 'Manhã'}. Convite enviado para ${reg.email}.`, 'Usuários');
  return comCalculo(reg);
}

/** Recusou um termo obrigatório (TCLE ou TALE): o usuário é excluído da base. */
export function excluirFamilia(id: string) {
  const r = registros().find((x) => x.id === id);
  if (!r) return;
  salvarRegistros(registros().filter((x) => x.id !== id));
  registrarLog('Usuário excluído', 'Usuários', `${r.nome} (${r.codigo}) recusou um termo obrigatório.`, 'Usuários');
}

/** A equipe reativa uma família que recusou um termo obrigatório: ela volta a ver os termos no próximo acesso. */
export function reativarFamilia(id: string) {
  gravarEstadoTermos({ situacao: 'pendente', itens: {} }, id);
  for (const t of TERMOS) {
    const p = lerProgresso(id);
    delete p[t.id];
    salvarProgresso(p, id);
  }
  registrarLog('Reativou o acesso', 'Usuários', `${nomeDaFamilia(id)}: termos liberados para novo aceite.`, 'Usuários');
  window.dispatchEvent(new Event('ijc-base-mudou'));
}

/* ── Semanas liberadas ─────────────────────────────────────────────── */
/** Da Semana 4 em diante a jornada fica bloqueada: as semanas aparecem como não iniciadas e não são liberadas. */
export const ULTIMA_SEMANA_ABERTA = 3;
export const semanaLiberada = (id: string) => Math.min(ULTIMA_SEMANA_ABERTA, registros().find((r) => r.id === id)?.liberada ?? 0);

/** Concluir a semana N libera a seguinte (pula as semanas sem nada para a família). */
export function liberarProxima(id: string, n: number) {
  let prox = Math.min(25, n + 1);
  while (prox < 25 && semAcaoParaFamilia(prox)) prox++;
  if (prox > ULTIMA_SEMANA_ABERTA) return;
  atualizar(id, (r) => (r.liberada >= prox ? r : { ...r, liberada: prox }));
}

/* ── Envios: data, assistido e risco ───────────────────────────────── */
export const dataDoEnvio = (fam: string, formId: string): string | undefined => ler<Record<string, string>>(kEnvios(fam), {})[formId];
export const foiAssistido = (fam: string, formId: string) => !!ler<Record<string, boolean>>(kAssistido(fam), {})[formId];

export function registrarEnvio(fam: string, formId: string, assistido: boolean) {
  gravar(kEnvios(fam), { ...ler<Record<string, string>>(kEnvios(fam), {}), [formId]: new Date().toISOString() });
  const a = ler<Record<string, boolean>>(kAssistido(fam), {});
  if (assistido) a[formId] = true;
  else delete a[formId];
  gravar(kAssistido(fam), a);
}

/** Status de um formulário para uma família, a partir do que foi preenchido de verdade. */
export function statusDoFormulario(fam: string, formId: string): 'enviado' | 'rascunho' | 'pendente' {
  const p = lerProgresso(fam)[formId];
  return p === 'enviado' ? 'enviado' : p === 'rascunho' ? 'rascunho' : 'pendente';
}

/* ── Respostas fictícias (para o que a semente marcou como enviado) ── */
function semente(txt: string) {
  let h = 2166136261;
  for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const FRASES = [
  'Hoje no café da manhã ele pediu o pão apontando para o pote, e eu esperei antes de entregar.',
  'Usamos o quadro de rotina antes de sair para a escola e a transição foi mais tranquila.',
  'Ele ficou agitado com o barulho do liquidificador; avisamos antes e deu certo.',
  'Combinamos de oferecer duas opções na hora do banho e ele escolheu sozinho.',
  'A família está mais segura para esperar a resposta antes de ajudar.',
  'Na hora de dormir mantivemos a mesma sequência e ele dormiu mais cedo.',
  'Foi conversado sobre os sinais de cansaço e a importância das pausas do cuidador.',
  'Ele usou o cartão de "acabou" pela primeira vez sem ajuda.',
  'Vamos manter a meta e observar mais uma semana antes de mudar.',
  'Sem intercorrências nesta semana. A família participou de todo o encontro.',
];

const ROT_RISCO = /(risco|urg[eê]ncia|pensamento de|morte|se machucar|violenc)/i;

export function respostaFicticia(form: Formulario, fam: string, semana: number): Record<string, unknown> {
  const rnd = semente(`${fam}|${form.id}`);
  const reg = registros().find((r) => r.id === fam);
  const comRisco = !!ler<Record<string, boolean>>(kRisco(fam), {})[form.id];
  // Nos instrumentos, a sobrecarga cai do T0 (semana 2) para o T2 (semana 23).
  const peso = semana <= 2 ? 0.4 : semana <= 16 ? 0.28 : 0.16;
  const envio = dataDoEnvio(fam, form.id) ?? new Date().toISOString();
  const v: Record<string, unknown> = {};
  for (const s of form.secoes) {
    const secaoRisco = /sinaliza[cç][oõ]es de risco|^risco/i.test(s.titulo);
    for (const c of s.campos as Campo[]) {
      const r = c.rotulo;
      switch (c.tipo) {
        case 'texto':
          if (/avaliador/i.test(r)) v[c.id] = 'Lucas';
          else if (/multiplicador/i.test(r)) v[c.id] = 'Guilherme';
          else if (/cuidador|quem (est[aá] respondendo|preencheu)|respons[aá]vel/i.test(r)) v[c.id] = reg?.nome ?? 'Cuidador';
          else if (/nome/i.test(r)) v[c.id] = reg?.pessoa ?? 'Davi';
          else if (/canal/i.test(r)) v[c.id] = 'Videochamada';
          else if (/telefone|contato/i.test(r)) v[c.id] = '(11) 9 8765-4321';
          else v[c.id] = FRASES[Math.floor(rnd() * FRASES.length)];
          break;
        case 'data':
          v[c.id] = envio.slice(0, 10);
          break;
        case 'hora':
          v[c.id] = '14:00';
          break;
        case 'confirmacao':
          v[c.id] = true;
          break;
        case 'unica': {
          const ops = c.opcoes ?? [];
          if (!ops.length) break;
          const ehRisco = secaoRisco || ROT_RISCO.test(r) || /^9\./.test(r);
          if (ehRisco) {
            const sim = ops.find((o) => /^sim/i.test(o));
            const nao = ops.find((o) => /^n[aã]o|^0/i.test(o)) ?? ops[0];
            v[c.id] = comRisco && sim && c.tipo === 'unica' ? sim : comRisco && /^9\./.test(r) ? ops[2] ?? ops[ops.length - 1] : nao;
            break;
          }
          if (/^\d/.test(ops[0])) {
            const i = Math.min(ops.length - 1, Math.max(0, Math.round((ops.length - 1) * peso + (rnd() - 0.5) * 1.6)));
            v[c.id] = ops[i];
            break;
          }
          const boas = ops.filter((o) => !/n[aã]o (aceito|autorizo|quero)|recus/i.test(o));
          v[c.id] = (boas.length ? boas : ops)[Math.floor(rnd() * Math.min(2, (boas.length ? boas : ops).length))];
          break;
        }
        case 'multipla': {
          const ops = c.opcoes ?? [];
          if (ops.length) v[c.id] = ops.filter((_, i) => i === 0 || rnd() < 0.3).slice(0, 3);
          break;
        }
        default:
      }
    }
  }
  return v;
}

/* ── Escores dos Instrumentos do Cuidador ──────────────────────────── */
export interface Escore {
  escala: string;
  total: number;
  maximo: number;
  faixa: string;
}
const faixaGad = (t: number) => (t <= 4 ? 'Mínima' : t <= 9 ? 'Leve' : t <= 14 ? 'Moderada' : 'Grave');
const faixaPhq = (t: number) => (t <= 4 ? 'Mínima' : t <= 9 ? 'Leve' : t <= 14 ? 'Moderada' : t <= 19 ? 'Moderadamente grave' : 'Grave');

export function escoresDoInstrumento(form: Formulario, vals: Record<string, unknown>): Escore[] {
  const out: Escore[] = [];
  for (const s of form.secoes) {
    const escala = /^GAD-7/i.test(s.titulo) ? 'GAD-7 · ansiedade' : /^PHQ-9/i.test(s.titulo) ? 'PHQ-9 · humor' : /^FBIS/i.test(s.titulo) ? 'FBIS-BR · sobrecarga' : null;
    if (!escala) continue;
    let total = 0;
    let n = 0;
    let max = 0;
    for (const c of s.campos) {
      if (c.tipo !== 'unica' || !c.opcoes?.length || !/^\d/.test(c.opcoes[0])) continue;
      // GAD-7 e PHQ-9: só os itens numerados da escala (1 a 7 e 1 a 9).
      const item = Number(c.rotulo.match(/^(\d+)\./)?.[1] ?? 0);
      if (!escala.startsWith('FBIS') && (!item || item > (escala.startsWith('GAD') ? 7 : 9))) continue;
      const m = String(vals[c.id] ?? '').match(/^(\d)/);
      max += Number(c.opcoes[c.opcoes.length - 1].match(/^(\d)/)?.[1] ?? 0);
      if (m) {
        total += Number(m[1]);
        n++;
      }
    }
    if (!n) continue;
    if (escala.startsWith('FBIS')) {
      const media = total / n;
      out.push({ escala, total: Math.round(media * 10) / 10, maximo: 5, faixa: media < 2 ? 'Baixa' : media < 3 ? 'Moderada' : 'Alta' });
    } else out.push({ escala, total, maximo: max, faixa: escala.startsWith('GAD') ? faixaGad(total) : faixaPhq(total) });
  }
  return out;
}

/** Resposta gravada de um formulário de uma família, ou a fictícia quando a semente marcou como enviado. */
export function respostaDe(form: Formulario, fam: string, semana: number): Record<string, unknown> | null {
  try {
    const t = localStorage.getItem(chaveDaFamilia.resposta(form.id, fam));
    if (t) return (JSON.parse(t) as { vals: Record<string, unknown> }).vals;
  } catch {
    /* ignore */
  }
  return statusDoFormulario(fam, form.id) === 'enviado' ? respostaFicticia(form, fam, semana) : null;
}

/* ── Conferência e certificado ─────────────────────────────────────── */
export const certificadoEmitido = (id: string) => !!registros().find((r) => r.id === id)?.certificadoEm;

export function emitirCertificado(id: string, por: string) {
  const r = registros().find((x) => x.id === id);
  if (!r) return;
  const em = new Date().toISOString();
  atualizar(id, (x) => ({ ...x, certificadoEm: em }));
  guardarDocumento({ id: 'certificado-jornada', nome: 'Certificado · Jornada IJC de Suporte Familiar', em, dataUrl: pdfCertificado(r.nome, r.pessoa, em) }, id);
  novoAviso({ para: 'cuidador', familia: id, texto: 'Seu certificado da Jornada IJC está pronto. Você já pode baixar em Meus documentos.', href: '/ijc/documentos' });
  registrarLog('Conferiu a carga horária e emitiu o certificado', 'Jornada IJC', `${r.nome}: conferido por ${por}.`);
}

/* ── PDFs simples ──────────────────────────────────────────────────── */
function pdfSimples(titulo: string, linhas: string[]): string {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFillColor(230, 71, 131);
  doc.rect(0, 0, 210, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Instituto Jo Clemente - Metodo IJC de Suporte Familiar para TEA', 18, 9);
  doc.setTextColor(50, 0, 95);
  doc.setFontSize(16);
  doc.text(titulo, 18, 30);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  linhas.forEach((l, i) => doc.text(l, 18, 44 + i * 8));
  return doc.output('datauristring');
}

function pdfCertificado(nome: string, pessoa: string, em: string): string {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  const W = 297;
  doc.setFillColor(255, 243, 248);
  doc.rect(0, 0, W, 210, 'F');
  doc.setFillColor(230, 71, 131);
  doc.rect(0, 0, W, 18, 'F');
  doc.setFillColor(157, 29, 100);
  doc.rect(0, 192, W, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('INSTITUTO JO CLEMENTE', 20, 11);
  doc.setTextColor(50, 0, 95);
  doc.setFontSize(34);
  doc.text('Certificado de participacao', W / 2, 62, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.text('Certificamos que', W / 2, 84, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(157, 29, 100);
  doc.text(nome, W / 2, 102, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text(`cuidador(a) de ${pessoa}, concluiu a Jornada IJC de Suporte Familiar para TEA,`, W / 2, 120, { align: 'center' });
  doc.text('com 26 semanas de encontros, microaulas, guias, manuais e pratica na rotina.', W / 2, 129, { align: 'center' });
  doc.setFontSize(11);
  doc.text(`Emitido em ${new Date(em).toLocaleDateString('pt-BR')} - Carga horaria conferida pela supervisao tecnica.`, W / 2, 150, { align: 'center' });
  doc.setDrawColor(157, 29, 100);
  doc.line(W / 2 - 45, 172, W / 2 + 45, 172);
  doc.text('Supervisao tecnica - CEPI-IJC', W / 2, 179, { align: 'center' });
  return doc.output('datauristring');
}

/* ── Demonstração ──────────────────────────────────────────────────── */
/** Apaga tudo o que a demonstração gravou e recomeça da semente. */
export function reiniciarDemonstracao() {
  try {
    const apagar: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('ijc-') || k === 'lector_perfil_ativo')) apagar.push(k);
    }
    apagar.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
  semear();
}

semear();
