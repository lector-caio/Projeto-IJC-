/**
 * Termos de aceite da Jornada IJC (Semana 0): estado do usuário, log de ações e PDF.
 * Protótipo: tudo fica no navegador. Na Lector, isso vira cadastro do usuário, Documentos da carteirinha e Logs.
 */
import { jsPDF } from 'jspdf';
import type { Campo, Formulario, Secao } from '../../data/ijc/jornada';
import { chaveDaFamilia } from '../../lib/ijcContexto';

export interface TermoDef {
  id: string;
  sigla: string;
  nome: string;
  /** Sem aceitar, o usuário é inativado e não inicia a matrícula. */
  obrigatorio: boolean;
}

export const TERMOS: TermoDef[] = [
  { id: 's00-tcle', sigla: 'TCLE', nome: 'Termo de Consentimento Livre e Esclarecido', obrigatorio: true },
  { id: 's00-tale', sigla: 'TALE', nome: 'Termo de Assentimento Livre e Esclarecido', obrigatorio: true },
  { id: 's00-termo-de-uso-de-imagem-e-voz', sigla: 'Imagem e Voz', nome: 'Termo de Uso de Imagem e Voz', obrigatorio: false },
];

export type Resultado = 'aceito' | 'recusado';
export interface Registro {
  resultado: Resultado;
  em: string;
}
export interface EstadoTermos {
  /** pendente: ainda não terminou; ativo: matrícula efetivada; inativo: recusou um termo obrigatório. */
  situacao: 'pendente' | 'ativo' | 'inativo';
  itens: Record<string, Registro>;
}
export interface Usuario {
  login: string;
  nome: string;
  perfil: 'cuidador' | 'multiplicador' | 'avaliador' | 'supervisor';
  /** Id da família (só para o Cuidador). */
  familia?: string;
}
export interface DocumentoUsuario {
  id: string;
  nome: string;
  em: string;
  dataUrl: string;
}
export interface RegistroLog {
  em: string;
  usuario: string;
  acao: string;
  modulo: string;
  objeto: string;
  detalhes: string;
}

const K_USUARIO = 'ijc-usuario-v1';
const K_LOGS = 'ijc-logs-v1';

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
}

export const lerUsuario = (): Usuario | null => ler<Usuario | null>(K_USUARIO, null);
export const gravarUsuario = (u: Usuario) => gravar(K_USUARIO, u);
export const sairDoUsuario = () => {
  try {
    localStorage.removeItem(K_USUARIO);
  } catch {
    /* ignore */
  }
};

export const lerEstadoTermos = (familia?: string): EstadoTermos => ler<EstadoTermos>(chaveDaFamilia.termos(familia), { situacao: 'pendente', itens: {} });
export const gravarEstadoTermos = (e: EstadoTermos, familia?: string) => gravar(chaveDaFamilia.termos(familia), e);
export const termosConcluidos = (familia?: string) => lerEstadoTermos(familia).situacao === 'ativo';
export const proximoTermoPendente = (e: EstadoTermos) => TERMOS.find((t) => !e.itens[t.id]);

export const lerDocumentos = (familia?: string): DocumentoUsuario[] => ler<DocumentoUsuario[]>(chaveDaFamilia.documentos(familia), []);
export function guardarDocumento(d: DocumentoUsuario, familia?: string) {
  gravar(chaveDaFamilia.documentos(familia), [d, ...lerDocumentos(familia).filter((x) => x.id !== d.id)]);
}

export const lerLogs = (): RegistroLog[] => ler<RegistroLog[]>(K_LOGS, []);
export function registrarLog(acao: string, objeto: string, detalhes: string, modulo = 'Formulários') {
  const u = lerUsuario();
  gravar(K_LOGS, [{ em: new Date().toISOString(), usuario: u?.nome ?? 'Visitante', acao, modulo, objeto, detalhes }, ...lerLogs()].slice(0, 500));
}

/* ── PDF do termo preenchido ─────────────────────────────────────────── */
const ROSA: [number, number, number] = [230, 71, 131];
const PROFUNDO: [number, number, number] = [50, 0, 95];
const limpa = (t: string) => t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/[•·]/g, '-').replace(/…/g, '...');
const ENTRADAS = new Set(['texto', 'data', 'hora', 'unica', 'multipla', 'confirmacao']);

function resposta(v: unknown): string {
  if (Array.isArray(v)) return v.join('; ');
  if (v === true) return 'Sim (marcado)';
  if (v === undefined || v === '' || v === false) return '-';
  return String(v);
}

/** Gera o PDF do termo com o texto fixo e as respostas, e devolve como data URL. */
export function gerarPdfTermo(
  form: Formulario,
  vals: Record<string, unknown>,
  usuario: string,
  secaoVisivel: (s: Secao) => boolean,
  campoVisivel: (c: Campo) => boolean,
  nomeLegivel: string,
): string {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 18;
  const largura = W - M * 2;
  let y = 0;

  const topo = () => {
    doc.setFillColor(...ROSA);
    doc.rect(0, 0, W, 14, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Instituto Jô Clemente · Método IJC de Suporte Familiar para TEA', M, 9);
    y = 26;
  };
  const garante = (h: number) => {
    if (y + h > H - 18) {
      doc.addPage();
      topo();
    }
  };
  const paragrafo = (txt: string, tam = 10, negrito = false, cor: [number, number, number] = [40, 40, 40]) => {
    doc.setFont('helvetica', negrito ? 'bold' : 'normal');
    doc.setFontSize(tam);
    doc.setTextColor(...cor);
    for (const l of doc.splitTextToSize(limpa(txt), largura) as string[]) {
      garante(tam * 0.5);
      doc.text(l, M, y);
      y += tam * 0.48;
    }
    y += 1.6;
  };

  topo();
  paragrafo(nomeLegivel, 17, true, PROFUNDO);
  paragrafo(`Participante: ${usuario}`, 10, false, [90, 90, 90]);
  paragrafo(`Registrado em ${new Date().toLocaleString('pt-BR')}`, 10, false, [90, 90, 90]);
  y += 3;

  for (const s of form.secoes) {
    if (!secaoVisivel(s)) continue;
    const campos = s.campos.filter(campoVisivel);
    if (!campos.length) continue;
    y += 3;
    garante(14);
    paragrafo(s.titulo, 12, true, ROSA);
    for (const c of campos) {
      if (c.tipo === 'aviso') {
        if (c.rotulo) paragrafo(c.rotulo, 10, true);
        for (const t of c.texto ?? []) paragrafo(t, 10);
      } else if (c.tipo === 'titulo') {
        paragrafo(c.rotulo, 11, true, PROFUNDO);
      } else if (ENTRADAS.has(c.tipo)) {
        paragrafo(c.rotulo, 10, true);
        paragrafo(resposta(vals[c.id]), 10, false, [20, 20, 20]);
      }
    }
  }
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);
    doc.text(`${nomeLegivel} · página ${p} de ${n}`, M, H - 8);
  }
  return doc.output('datauristring');
}

export function baixarDocumento(d: DocumentoUsuario) {
  const a = document.createElement('a');
  a.href = d.dataUrl;
  a.download = `${d.nome}.pdf`;
  a.click();
}
