import { useMemo, useState } from 'react';
import { Eye, Info } from 'lucide-react';
import { PageShell } from './PageHeader';
import { CtSearch, CtSelect } from './conteudoUi';
import { Modal } from './adminUi';
import { norm } from './relatorioUi';
import { useFlagFormularios } from '../../lib/flags';
import ijcFormsSeed from '../../data/ijc/formulariosAdminSeed.json';
import { acessoDoFormulario, moduloDaSemana, nomeAmigavel, PERFIS } from '../../data/ijc/jornada';

/**
 * Cadastros › Formulários: só consulta. Os formulários são importados pela Lector; o usuário vê a lista
 * (título, tipo, ações) e abre o “Modo de consulta” pelo ícone de olho. Não há criar, editar nem excluir.
 */
interface Campo {
  id?: string;
  tipo: string;
  rotulo: string;
  texto?: string[];
  opcoes?: string[];
  curto?: boolean;
  obrigatorio?: boolean;
}
interface Secao {
  titulo: string;
  campos: Campo[];
}
interface Bruto {
  id: string;
  nome: string;
  titulo: string;
  semana: number;
  ocorrencias?: number;
  secoes: Secao[];
}

interface Linha {
  id: string;
  titulo: string;
  tipo: 'Treinamento' | 'Portal';
  tags: string;
  bruto: Bruto;
}

const LINHAS: Linha[] = (ijcFormsSeed as unknown as Bruto[]).map((b) => {
  const mod = moduloDaSemana(b.semana);
  const quem = acessoDoFormulario(b.nome, b.semana).preenche.map((p) => PERFIS.find((x) => x.id === p)?.curto ?? p).join(' ');
  const semTag = b.ocorrencias && b.ocorrencias > 1 ? ` · Semana ${String(b.semana).padStart(2, '0')}` : '';
  return {
    id: b.id,
    titulo: `${nomeAmigavel(b.nome)}${semTag}`,
    tipo: /^(tcle|tale|termo de uso)/i.test(b.nome) ? 'Portal' : 'Treinamento',
    tags: `semana ${b.semana} ${mod.rotulo} ${mod.nome} ${quem}`,
    bruto: b,
  };
});

type FiltroTipo = '' | 'Treinamento' | 'Portal';

function Visualizacao({ l, onClose }: { l: Linha; onClose: () => void }) {
  return (
    <Modal title="Visualização do formulário" subtitle={l.titulo} size="lg" onClose={onClose} footer={<span className="fc-rodape">Campos e opções apresentados apenas para consulta; não é possível preencher ou alterar.</span>}>
      <span className="fc-modo">
        <Info size={13} aria-hidden="true" /> MODO DE CONSULTA
      </span>
      <h3 className="fc-titulo">{l.titulo}</h3>
      <p className="fc-sub">Método IJC de Suporte Familiar para TEA</p>
      {l.bruto.secoes.map((s, i) => (
        <section key={i} className="fc-secao">
          <h4>{s.titulo}</h4>
          <div className="fc-campos">
            {s.campos.map((c, k) => {
              if (c.tipo === 'aviso') {
                return (
                  <div key={k} className="fc-aviso">
                    {c.rotulo && <b>{c.rotulo}</b>}
                    {(c.texto ?? []).map((t, j) => (
                      <p key={j}>{t}</p>
                    ))}
                  </div>
                );
              }
              if (c.tipo === 'titulo') return <h5 key={k}>{c.rotulo}</h5>;
              if (c.tipo === 'botao' || c.tipo === 'auto') return null;
              return (
                <div key={k} className={`fc-campo${c.curto ? ' is-curto' : ''}`}>
                  <label>
                    {c.rotulo}
                    {c.obrigatorio && ' *'}
                  </label>
                  {c.tipo === 'unica' || c.tipo === 'multipla' ? (
                    <ul className="fc-opcoes">
                      {(c.opcoes ?? []).map((o) => (
                        <li key={o}>
                          <input type={c.tipo === 'unica' ? 'radio' : 'checkbox'} disabled /> {o}
                        </li>
                      ))}
                    </ul>
                  ) : c.tipo === 'confirmacao' ? (
                    <div className="fc-input">
                      <input type="checkbox" disabled /> Li e concordo
                    </div>
                  ) : (
                    <div className="fc-input">{c.tipo === 'data' ? 'DD/MM/AAAA' : c.tipo === 'hora' ? 'HH:MM' : 'Campo aberto'}</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </Modal>
  );
}

export function AdminFormulariosConsulta() {
  const ativa = useFlagFormularios();
  const [nome, setNome] = useState('');
  const [tag, setTag] = useState('');
  const [tipo, setTipo] = useState<FiltroTipo>('');
  const [aberto, setAberto] = useState<Linha | null>(null);

  const linhas = useMemo(
    () => LINHAS.filter((l) => norm(l.titulo).includes(norm(nome)) && norm(l.tags).includes(norm(tag)) && (!tipo || l.tipo === tipo)),
    [nome, tag, tipo],
  );

  if (!ativa) {
    return (
      <PageShell group="Cadastros" section="Formulários" title="Formulários">
        <div className="adm-empty">
          <strong>A funcionalidade de formulários está desativada.</strong>
          <span>Ative em Configurações › Customizações › Formulários.</span>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell group="Cadastros" section="Formulários" title="Formulários">
      <div className="fc-filtros">
        <CtSearch placeholder="Nome" value={nome} onChange={setNome} />
        <CtSearch placeholder="Pesquisar tags" value={tag} onChange={setTag} />
        <CtSelect<FiltroTipo>
          label="Tipo"
          value={tipo}
          placeholder="Todos"
          options={[
            { value: '', label: 'Todos' },
            { value: 'Treinamento', label: 'Treinamento' },
            { value: 'Portal', label: 'Portal' },
          ]}
          onChange={setTipo}
        />
      </div>
      <div className="adm-rc-table-container">
        <table className="adm-rc-table" aria-label="Formulários">
          <thead>
            <tr>
              <th scope="col">Título</th>
              <th scope="col">Tipo</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <tr key={l.id}>
                <td>{l.titulo}</td>
                <td>{l.tipo}</td>
                <td>
                  <button type="button" className="fc-olho" title="Visualizar" aria-label={`Visualizar ${l.titulo}`} onClick={() => setAberto(l)}>
                    <Eye size={17} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
            {linhas.length === 0 && (
              <tr>
                <td colSpan={3} className="fc-vazio">
                  Nenhum formulário encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {aberto && <Visualizacao l={aberto} onClose={() => setAberto(null)} />}
    </PageShell>
  );
}
