import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Download, FileText, Printer, ShieldCheck, UserRound, Users } from 'lucide-react';
import { Modal } from './adminUi';
import { baixarDocumento, gerarPdfTermo } from '../ijc/termos';
import { campoVisivel, secaoVisivel } from '../ijc/FormularioIJC';
import { carregarSemana, type Campo, type Formulario } from '../../data/ijc/jornada';
import type { LinhaForm } from '../ijc/multiplicador/dados';
import './visualizacao-formulario.css';

/**
 * Visualização de um formulário enviado (Relatórios › Formulários): resumo no topo, depois cada seção com
 * pergunta e resposta, no estilo do admin. Os dados do protótipo são de exemplo, gerados de forma estável por participante.
 */
const ENTRADAS = new Set(['texto', 'data', 'hora', 'unica', 'multipla', 'confirmacao']);

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

/** Resposta de exemplo estável para o campo (mesmo participante e campo, sempre a mesma). */
function respostaExemplo(c: Campo, semente: string, participante: string): string | string[] | boolean {
  const h = hash(`${semente}|${c.id}`);
  const r = c.rotulo.toLowerCase();
  if (c.tipo === 'unica') return (c.opcoes ?? [])[h % Math.max(1, (c.opcoes ?? []).length)] ?? '';
  if (c.tipo === 'multipla') return (c.opcoes ?? []).filter((_, i) => (h >> i) % 3 === 0).slice(0, 3);
  if (c.tipo === 'confirmacao') return true;
  if (c.tipo === 'data') return `${String(1 + (h % 27)).padStart(2, '0')}/${String(1 + (h % 11)).padStart(2, '0')}/2026`;
  if (c.tipo === 'hora') return `${String(8 + (h % 10)).padStart(2, '0')}:${h % 2 ? '30' : '00'}`;
  if (/nome/.test(r)) return participante;
  if (/telefone|celular/.test(r)) return '(47) 99999-0000';
  if (/e-?mail/.test(r)) return `${participante.split(' ')[0].toLowerCase()}@email.com`;
  if (/cpf|documento|rg/.test(r)) return '•••.456.789-••';
  return 'Resposta registrada pelo participante.';
}

function montarRespostas(form: Formulario, linha: LinhaForm) {
  const m: Record<string, string | string[] | boolean> = {};
  for (const s of form.secoes) for (const c of s.campos) if (ENTRADAS.has(c.tipo)) m[c.id] = respostaExemplo(c, linha.id, linha.participante);
  return m;
}

function pdfDaLinha(form: Formulario, linha: LinhaForm, respostas: Record<string, unknown>) {
  const dataUrl = gerarPdfTermo(form, respostas, linha.participante, (s) => secaoVisivel(s, linha.semana, respostas as never), (c) => campoVisivel(c, respostas as never), linha.formulario);
  baixarDocumento({ id: linha.id, nome: `${linha.formulario} - ${linha.participante}`, em: linha.enviadoEm, dataUrl });
}

/** Baixa direto o PDF do formulário enviado (ícone de download da tabela). */
export async function baixarPdfLinha(linha: LinhaForm) {
  const d = await carregarSemana(linha.semana);
  const form = d.formularios.find((f) => f.id === linha.formId);
  if (form) pdfDaLinha(form, linha, montarRespostas(form, linha));
}

const fmtResposta = (v: string | string[] | boolean) => (v === true ? 'Sim, de acordo' : Array.isArray(v) ? v.join(' · ') : v);

export function VisualizacaoFormulario({ linha, onClose }: { linha: LinhaForm; onClose: () => void }) {
  const [form, setForm] = useState<Formulario | null>(null);
  const [erro, setErro] = useState(false);
  const enviado = !!linha.enviadoEm;

  useEffect(() => {
    let vivo = true;
    carregarSemana(linha.semana)
      .then((d) => vivo && setForm(d.formularios.find((f) => f.id === linha.formId) ?? null))
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
    };
  }, [linha.semana, linha.formId]);

  // Respostas de exemplo do participante, só dos campos de entrada visíveis.
  const respostas = useMemo(() => {
    return form && enviado ? montarRespostas(form, linha) : {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, enviado, linha.id, linha.participante]);

  const secoes = useMemo(() => {
    if (!form) return [];
    return form.secoes
      .filter((s) => secaoVisivel(s, linha.semana, respostas as never))
      .map((s) => ({ s, campos: s.campos.filter((c) => campoVisivel(c, respostas as never) && (ENTRADAS.has(c.tipo) || c.tipo === 'titulo')) }))
      .filter((x) => x.campos.some((c) => ENTRADAS.has(c.tipo)));
  }, [form, linha.semana, respostas]);

  const baixar = () => {
    if (form) pdfDaLinha(form, linha, respostas);
  };

  const tom = /Entregue|Preenchido$/.test(linha.status) ? 'ok' : /assistido/i.test(linha.status) ? 'info' : /Em preenchimento/.test(linha.status) ? 'warn' : 'bad';
  const quando = enviado ? new Date(linha.enviadoEm).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' }) : 'Ainda não enviado';

  return (
    <Modal
      title={linha.formulario}
      subtitle={`${linha.trilha} · ${linha.treinamento}`}
      size="xl"
      className="vf-modal"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="vf-btn vf-btn--sec" onClick={() => window.print()} disabled={!enviado}>
            <Printer size={16} aria-hidden="true" /> Imprimir
          </button>
          <button type="button" className="vf-btn" onClick={baixar} disabled={!enviado || !form}>
            <Download size={16} aria-hidden="true" /> Baixar PDF
          </button>
        </>
      }
    >
      <section className="vf-resumo" aria-label="Resumo do envio">
        <div className="vf-card">
          <span className="vf-ic"><UserRound size={18} aria-hidden="true" /></span>
          <small>Participante</small>
          <b>{linha.participante}</b>
        </div>
        <div className="vf-card">
          <span className="vf-ic"><Users size={18} aria-hidden="true" /></span>
          <small>Preenchido por</small>
          <b>{linha.preenchidoPor}</b>
          <em>{linha.perfil}</em>
        </div>
        <div className="vf-card">
          <span className="vf-ic"><ShieldCheck size={18} aria-hidden="true" /></span>
          <small>Tipo de preenchimento</small>
          <b>{linha.tipo}</b>
        </div>
        <div className="vf-card">
          <span className="vf-ic"><CalendarDays size={18} aria-hidden="true" /></span>
          <small>Enviado em</small>
          <b>{quando}</b>
        </div>
        <div className="vf-status">
          <small>Status</small>
          <span className={`rf-pill rf-pill--${tom}`}>{linha.status}</span>
        </div>
      </section>

      {erro && <p className="vf-vazio">Não deu para carregar este formulário. Tente de novo.</p>}
      {!erro && !form && <p className="vf-vazio">Carregando…</p>}

      {form && !enviado && (
        <div className="vf-vazio vf-vazio--cartao">
          <FileText size={28} aria-hidden="true" />
          <b>Ainda não preenchido</b>
          <span>Quando {linha.perfil === 'Cuidador' ? 'o participante' : `o ${linha.perfil.toLowerCase()}`} enviar, as respostas aparecem aqui.</span>
        </div>
      )}

      {form && enviado && (
        <div className="vf-corpo">
          <nav className="vf-indice" aria-label="Seções do formulário">
            {secoes.map(({ s }, i) => (
              <a key={s.id} href={`#vf-${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`vf-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
                <span>{i + 1}</span>
                {s.titulo.replace(/^\d+\.\s*/, '')}
              </a>
            ))}
          </nav>
          <div className="vf-secoes">
            {secoes.map(({ s, campos }, i) => (
              <section key={s.id} id={`vf-${s.id}`} className="vf-secao">
                <h3>
                  <span>{i + 1}</span>
                  {s.titulo.replace(/^\d+\.\s*/, '')}
                </h3>
                <dl>
                  {campos.map((c, k) =>
                    c.tipo === 'titulo' ? (
                      <h4 key={k}>{c.rotulo}</h4>
                    ) : (
                      <div key={c.id} className={c.curto || c.tipo === 'data' || c.tipo === 'hora' ? '' : 'is-larga'}>
                        <dt>{c.rotulo}</dt>
                        <dd className={c.tipo === 'unica' || c.tipo === 'confirmacao' ? 'is-chip' : ''}>{fmtResposta(respostas[c.id] ?? '—')}</dd>
                      </div>
                    ),
                  )}
                </dl>
              </section>
            ))}
            <p className="vf-nota">Respostas de exemplo do protótipo: elas mostram como o documento fica depois de enviado.</p>
          </div>
        </div>
      )}
    </Modal>
  );
}
