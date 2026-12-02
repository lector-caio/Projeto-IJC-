import { useMemo, useState } from 'react';
import { ChevronLeft, Plus, Trash2 } from 'lucide-react';
import { CtSelect } from './conteudoUi';
import { useAdminToast } from './adminUi';
import { useFlagFormularios } from '../../lib/flags';
import ijcFormsSeed from '../../data/ijc/formulariosAdminSeed.json';
import { acessoDoFormulario, nomeAmigavel, type Perfil } from '../../data/ijc/jornada';
import type { Treinamento } from './conteudoData';

/**
 * Treinamentos › Conteúdos: o tipo de conteúdo “Formulário” (documento de implementações IJC).
 * O formulário vem da lista de Cadastros › Formulários; o conteúdo ganha as opções de progresso do treinamento
 * e uma permissão por perfil (quem vê e quem preenche). O Supervisor (administrador) sempre tem acesso total.
 */
const TIPOS = ['Aula Presencial', 'Webconferência', 'Vídeo', 'Tópico', 'SCORM / IMSCC', 'Entrega de atividade', 'Avaliação de Reação/Pesquisa', 'Formulário'];
const FORMS = (ijcFormsSeed as unknown as { id: string; nome: string; semana: number; ocorrencias?: number }[]).map((f) => ({
  id: f.id,
  nome: f.nome,
  semana: f.semana,
  titulo: `${nomeAmigavel(f.nome)}${f.ocorrencias && f.ocorrencias > 1 ? ` · Semana ${String(f.semana).padStart(2, '0')}` : ''}`,
}));

const PERFIS_CFG: { id: Perfil; rotulo: string }[] = [
  { id: 'familia', rotulo: 'Cuidador' },
  { id: 'multiplicadora', rotulo: 'Multiplicador' },
  { id: 'avaliador', rotulo: 'Avaliador' },
];

interface Permissao {
  ve: Perfil[];
  preenche: Perfil[];
}
interface Conteudo {
  id: string;
  tipo: string;
  nome: string;
  naoConsiderarProgresso: boolean;
  obrigatorio: boolean;
  progressoMinimo: number;
  obrigatorioCertificado: boolean;
  ocultar: boolean;
  permissao: Permissao;
}

const chaveLs = (id: string) => `lector-conteudos-${id}`;
const ler = (id: string): Conteudo[] => {
  try {
    return JSON.parse(localStorage.getItem(chaveLs(id)) ?? '[]');
  } catch {
    return [];
  }
};

const ABAS = ['Geral', 'Autores', 'Conteúdos', 'Turmas', 'Material complementar'];

export function AdminTreinamentoConteudos({ treinamento, onVoltar }: { treinamento: Treinamento; onVoltar: () => void }) {
  const toast = useAdminToast();
  const ativa = useFlagFormularios();
  const [lista, setLista] = useState<Conteudo[]>(() => ler(treinamento.id));
  const [novo, setNovo] = useState(false);
  const [tipo, setTipo] = useState('');
  const [formId, setFormId] = useState('');
  const [cfg, setCfg] = useState({ naoConsiderarProgresso: false, obrigatorio: false, progressoMinimo: 100, obrigatorioCertificado: false, ocultar: false });
  const [perm, setPerm] = useState<Permissao>({ ve: [], preenche: [] });

  const tiposDisponiveis = useMemo(() => TIPOS.filter((t) => t !== 'Formulário' || ativa), [ativa]);

  const escolherForm = (id: string) => {
    setFormId(id);
    const f = FORMS.find((x) => x.id === id);
    if (f) {
      const a = acessoDoFormulario(f.nome, f.semana);
      setPerm({ ve: a.ve.filter((p) => p !== 'supervisor'), preenche: a.preenche.filter((p) => p !== 'supervisor') });
      // Termos e formulários só da equipe: não contam no progresso do aluno.
      setCfg((c) => ({ ...c, naoConsiderarProgresso: !a.ve.includes('familia'), ocultar: !a.ve.includes('familia') }));
    }
  };

  const alterna = (campo: keyof Permissao, p: Perfil) =>
    setPerm((x) => ({ ...x, [campo]: x[campo].includes(p) ? x[campo].filter((y) => y !== p) : [...x[campo], p] }));

  const salvar = () => {
    const f = FORMS.find((x) => x.id === formId);
    if (tipo !== 'Formulário' || !f) return;
    const novoItem: Conteudo = { id: `${Date.now()}`, tipo, nome: f.titulo, ...cfg, permissao: perm };
    const prox = [...lista, novoItem];
    setLista(prox);
    try {
      localStorage.setItem(chaveLs(treinamento.id), JSON.stringify(prox));
    } catch {
      /* sem armazenamento */
    }
    setNovo(false);
    setTipo('');
    setFormId('');
    toast.push('Conteúdo do tipo Formulário adicionado ao treinamento.');
  };

  const remover = (id: string) => {
    const prox = lista.filter((c) => c.id !== id);
    setLista(prox);
    try {
      localStorage.setItem(chaveLs(treinamento.id), JSON.stringify(prox));
    } catch {
      /* ignore */
    }
  };

  const rotuloPerm = (ps: Perfil[]) => ['Supervisor', ...PERFIS_CFG.filter((p) => ps.includes(p.id)).map((p) => p.rotulo)].join(', ');

  return (
    <div className="adm-page">
      <div className="adm-breadcrumb">
        <button type="button" className="tc-voltar" onClick={onVoltar}>
          <ChevronLeft size={15} aria-hidden="true" /> Treinamentos
        </button>
        &nbsp;/&nbsp; <span>{treinamento.titulo}</span>
      </div>
      <section className="adm-panel">
        <nav className="tc-abas" aria-label="Abas do treinamento">
          {ABAS.map((a) => (
            <button key={a} type="button" aria-selected={a === 'Conteúdos'} disabled={a !== 'Conteúdos'} title={a !== 'Conteúdos' ? 'Fora do escopo deste protótipo' : undefined}>
              {a}
            </button>
          ))}
        </nav>

        <div className="tc-corpo">
          <button type="button" className="adm-ct-btn-main tc-novo" onClick={() => setNovo((n) => !n)}>
            <Plus size={16} aria-hidden="true" /> Novo conteúdo
          </button>

          {novo && (
            <div className="tc-form">
              <label>TIPO</label>
              <CtSelect label="Tipo de conteúdo" placeholder="Escolha um tipo" value={tipo} options={tiposDisponiveis.map((t) => ({ value: t, label: t }))} onChange={(v) => setTipo(v)} />

              {tipo === 'Formulário' && (
                <>
                  <label>NOME</label>
                  <CtSelect label="Formulário" placeholder="Escolha um formulário" value={formId} options={FORMS.map((f) => ({ value: f.id, label: f.titulo }))} onChange={escolherForm} />

                  {formId && (
                    <>
                      <div className="tc-grade">
                        <label className="tc-chk">
                          <input type="checkbox" checked={cfg.naoConsiderarProgresso} onChange={(e) => setCfg({ ...cfg, naoConsiderarProgresso: e.target.checked })} /> NÃO CONSIDERAR PROGRESSO DO CONTEÚDO
                        </label>
                        <label className="tc-chk">
                          <input type="checkbox" checked={cfg.obrigatorio} onChange={(e) => setCfg({ ...cfg, obrigatorio: e.target.checked })} /> OBRIGATÓRIO
                        </label>
                        <label className="tc-chk">
                          PROGRESSO MÍNIMO PARA LIBERAR PRÓXIMO CONTEÚDO
                          <input type="number" min={0} max={100} value={cfg.progressoMinimo} onChange={(e) => setCfg({ ...cfg, progressoMinimo: Number(e.target.value) })} />
                        </label>
                        <label className="tc-chk">
                          <input type="checkbox" checked={cfg.obrigatorioCertificado} onChange={(e) => setCfg({ ...cfg, obrigatorioCertificado: e.target.checked })} /> OBRIGATÓRIO PARA CERTIFICADO
                        </label>
                        <label className="tc-chk">
                          <input type="checkbox" checked={cfg.ocultar} onChange={(e) => setCfg({ ...cfg, ocultar: e.target.checked })} /> OCULTAR CONTEÚDO
                        </label>
                      </div>
                      <p className="tc-dica">Documento só para a equipe interna: marque “Não considerar progresso” e “Ocultar conteúdo”.</p>

                      <h4 className="tc-sub">Permissão por perfil</h4>
                      <table className="tc-perm">
                        <thead>
                          <tr>
                            <th>Perfil</th>
                            <th>Visualiza</th>
                            <th>Preenche</th>
                          </tr>
                        </thead>
                        <tbody>
                          {PERFIS_CFG.map((p) => (
                            <tr key={p.id}>
                              <td>{p.rotulo}</td>
                              <td>
                                <input type="checkbox" checked={perm.ve.includes(p.id) || perm.preenche.includes(p.id)} onChange={() => alterna('ve', p.id)} aria-label={`${p.rotulo} visualiza`} />
                              </td>
                              <td>
                                <input type="checkbox" checked={perm.preenche.includes(p.id)} onChange={() => alterna('preenche', p.id)} aria-label={`${p.rotulo} preenche`} />
                              </td>
                            </tr>
                          ))}
                          <tr className="tc-fixo">
                            <td>Supervisor (administrador)</td>
                            <td colSpan={2}>Acesso total, sempre</td>
                          </tr>
                        </tbody>
                      </table>
                      <button type="button" className="adm-ct-btn-main" onClick={salvar}>
                        Salvar conteúdo
                      </button>
                    </>
                  )}
                </>
              )}
              {tipo && tipo !== 'Formulário' && <p className="tc-dica">Este tipo de conteúdo já existe na Lector e fica fora do escopo deste protótipo.</p>}
            </div>
          )}

          <table className="adm-rc-table tc-lista" aria-label="Conteúdos do treinamento">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Nome</th>
                <th>Opções</th>
                <th>Quem acessa</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {lista.map((c) => (
                <tr key={c.id}>
                  <td>{c.tipo}</td>
                  <td>{c.nome}</td>
                  <td>{[c.obrigatorio && 'Obrigatório', c.naoConsiderarProgresso && 'Sem progresso', c.ocultar && 'Oculto', c.obrigatorioCertificado && 'Certificado'].filter(Boolean).join(' · ') || '—'}</td>
                  <td>Ver: {rotuloPerm(c.permissao.ve)} · Preenche: {rotuloPerm(c.permissao.preenche)}</td>
                  <td>
                    <button type="button" className="fc-olho" aria-label="Remover conteúdo" title="Remover" onClick={() => remover(c.id)}>
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
              {lista.length === 0 && (
                <tr>
                  <td colSpan={5} className="fc-vazio">
                    Nenhum conteúdo ainda. Use “Novo conteúdo”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
