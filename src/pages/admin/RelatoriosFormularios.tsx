import { useMemo, useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { RelatorioGenerico, FILTER_ICONS, type RgColuna, type RgFiltro } from './RelatorioGenerico';
import { formatDateTime } from './relatorioUi';
import { linhasFormularios, type LinhaForm } from '../ijc/multiplicador/dados';
import { lerLogs, type RegistroLog } from '../ijc/termos';
import { VisualizacaoFormulario, baixarPdfLinha } from './VisualizacaoFormulario';

/** Relatórios › Formulários (Trilhas, Treinamentos, Global) e Logs › Formulários. Dados de demonstração das famílias da turma. */

const pill = (txt: string) => {
  const t = /Entregue|Preenchido$/.test(txt) ? 'ok' : /assistido/i.test(txt) ? 'info' : /Em preenchimento/.test(txt) ? 'warn' : 'bad';
  return <span className={`rf-pill rf-pill--${t}`}>{txt}</span>;
};

type Escopo = 'trilhas' | 'treinamentos' | 'global';
const TITULO: Record<Escopo, string> = { trilhas: 'Formulários por trilha', treinamentos: 'Formulários por treinamento', global: 'Formulários (global)' };

const unicos = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
const opcoes = (xs: string[]) => [{ value: '', label: 'Todos' }, ...unicos(xs).map((v) => ({ value: v, label: v }))];

export function RelatorioFormularios({ escopo }: { escopo: Escopo }) {
  const [ver, setVer] = useState<LinhaForm | null>(null);
  const linhas = useMemo(() => linhasFormularios(), []);

  const filtros: RgFiltro<LinhaForm>[] = [];
  if (escopo === 'trilhas') filtros.push({ id: 'trilha', tipo: 'select', label: 'TRILHA', icone: FILTER_ICONS.tag, opcoes: opcoes(linhas.map((l) => l.trilha)), valor: (r) => r.trilha });
  if (escopo === 'treinamentos') filtros.push({ id: 'trein', tipo: 'select', label: 'TREINAMENTO', icone: FILTER_ICONS.tag, opcoes: opcoes(linhas.map((l) => l.treinamento)), valor: (r) => r.treinamento });
  filtros.push(
    { id: 'form', tipo: 'select', label: 'FORMULÁRIO', icone: FILTER_ICONS.tag, opcoes: opcoes(linhas.map((l) => l.formulario)), valor: (r) => r.formulario },
    { id: 'part', tipo: 'texto', label: 'PARTICIPANTE', placeholder: 'Pesquisar por participante', icone: FILTER_ICONS.user, busca: (r) => r.participante },
    { id: 'perfil', tipo: 'select', label: 'PERFIL RESPONSÁVEL', icone: FILTER_ICONS.shield, opcoes: opcoes(['Cuidador', 'Multiplicador', 'Avaliador', 'Supervisor']), valor: (r) => r.perfil },
    { id: 'status', tipo: 'select', label: 'STATUS', icone: FILTER_ICONS.clock, opcoes: opcoes(linhas.map((l) => l.status)), valor: (r) => r.status },
    { id: 'tipo', tipo: 'select', label: 'TIPO DE PREENCHIMENTO', icone: FILTER_ICONS.zap, opcoes: opcoes(['Próprio', 'Assistido pelo Multiplicador']), valor: (r) => r.tipo },
  );

  const colunas: RgColuna<LinhaForm>[] = [
    { field: 'formulario', label: 'Formulário', texto: (r) => r.formulario },
    ...(escopo === 'treinamentos' ? [{ field: 'trein', label: 'Treinamento', texto: (r: LinhaForm) => r.treinamento }] : [{ field: 'trilha', label: 'Vinculação', texto: (r: LinhaForm) => r.trilha }]),
    { field: 'part', label: 'Participante', texto: (r) => r.participante },
    { field: 'perfil', label: 'Perfil responsável', texto: (r) => r.perfil },
    { field: 'por', label: 'Preenchido por', texto: (r) => r.preenchidoPor },
    { field: 'tipo', label: 'Tipo de preenchimento', texto: (r) => r.tipo },
    { field: 'status', label: 'Status', texto: (r) => r.status, cell: (r) => pill(r.status) },
    { field: 'data', label: 'Data de envio', texto: (r) => (r.enviadoEm ? formatDateTime(new Date(r.enviadoEm).toLocaleString('pt-BR')) : '—'), cell: (r) => (r.enviadoEm ? new Date(r.enviadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—') },
  ];

  return (
    <>
    <RelatorioGenerico
      titulo={TITULO[escopo]}
      periodo={{ data: (r) => r.enviadoEm }}
      filtros={filtros}
      colunas={colunas}
      linhas={linhas}
      chave={(r) => r.id}
      fileBase={`formularios-${escopo}`}
      acoes={(r) => (
        <span className="rf-acoes">
          <button type="button" title="Visualizar" aria-label={`Visualizar ${r.formulario} de ${r.participante}`} onClick={() => setVer(r)}>
            <Eye size={16} aria-hidden="true" />
          </button>
          {r.enviadoEm && (
            <button type="button" title="Baixar PDF" aria-label={`Baixar PDF de ${r.formulario}`} onClick={() => void baixarPdfLinha(r)}>
              <Download size={16} aria-hidden="true" />
            </button>
          )}
        </span>
      )}
    />
    {ver && <VisualizacaoFormulario linha={ver} onClose={() => setVer(null)} />}
    </>
  );
}

/* ── Logs › Formulários ─────────────────────────────────────────────── */
const DEMO_LOGS: RegistroLog[] = [
  { em: '2026-11-18T10:24:31', usuario: 'Ana Paula Souza', acao: 'Aceitou o termo', modulo: 'Formulários', objeto: 'Termo de Consentimento Livre e Esclarecido', detalhes: 'Aceite registrado e PDF gerado.' },
  { em: '2026-11-17T15:08:12', usuario: 'Carlos Henrique Silva', acao: 'Enviou formulário', modulo: 'Formulários', objeto: 'Ficha de Registro da Rotina', detalhes: 'Formulário finalizado e enviado.' },
  { em: '2026-11-16T09:41:07', usuario: 'Lucas', acao: 'Iniciou preenchimento', modulo: 'Formulários', objeto: 'Instrumentos do Cuidador', detalhes: 'Início do preenchimento do formulário.' },
  { em: '2026-11-14T11:20:55', usuario: 'Juliana Martins', acao: 'Aceitou o termo', modulo: 'Formulários', objeto: 'Termo de Uso de Imagem e Voz', detalhes: 'Aceite do termo de uso e consentimento.' },
  { em: '2026-11-13T16:52:10', usuario: 'Ricardo Almeida', acao: 'Acessou formulário', modulo: 'Formulários', objeto: 'Ficha de Acompanhamento da Jornada da Família', detalhes: 'Acesso ao formulário para preenchimento.' },
  { em: '2026-11-13T09:15:02', usuario: 'Ana Paula Souza', acao: 'Visualizou formulário', modulo: 'Formulários', objeto: 'Termo de Consentimento Livre e Esclarecido', detalhes: 'Visualização do formulário.' },
];

export function RelatorioLogsFormularios() {
  const linhas = useMemo(() => [...lerLogs(), ...DEMO_LOGS].sort((a, b) => b.em.localeCompare(a.em)), []);
  const filtros: RgFiltro<RegistroLog>[] = [
    { id: 'usu', tipo: 'texto', label: 'USUÁRIO', placeholder: 'Pesquisar por usuário', icone: FILTER_ICONS.user, busca: (r) => r.usuario },
    { id: 'acao', tipo: 'select', label: 'AÇÃO', icone: FILTER_ICONS.zap, opcoes: opcoes(linhas.map((l) => l.acao)), valor: (r) => r.acao },
    { id: 'mod', tipo: 'select', label: 'MÓDULO', icone: FILTER_ICONS.tag, opcoes: opcoes(linhas.map((l) => l.modulo)), valor: (r) => r.modulo },
    { id: 'obj', tipo: 'select', label: 'OBJETO', icone: FILTER_ICONS.tag, opcoes: opcoes(linhas.map((l) => l.objeto)), valor: (r) => r.objeto },
  ];
  const colunas: RgColuna<RegistroLog>[] = [
    { field: 'em', label: 'Data e hora', texto: (r) => r.em, cell: (r) => new Date(r.em).toLocaleString('pt-BR') },
    { field: 'usuario', label: 'Usuário', texto: (r) => r.usuario },
    { field: 'acao', label: 'Ação', texto: (r) => r.acao },
    { field: 'modulo', label: 'Módulo', texto: (r) => r.modulo },
    { field: 'objeto', label: 'Objeto', texto: (r) => r.objeto },
    { field: 'detalhes', label: 'Detalhes', texto: (r) => r.detalhes },
  ];
  return (
    <RelatorioGenerico
      titulo="Logs · Formulários"
      periodo={{ data: (r) => r.em }}
      filtros={filtros}
      colunas={colunas}
      linhas={linhas}
      chave={(r) => r.em + r.usuario + r.objeto + r.acao}
      fileBase="logs-formularios"
      ordemInicial={{ field: 'em', asc: false }}
    />
  );
}

