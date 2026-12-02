import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { Familia } from './dados';
import { carregarSemana, resumoDaSemana } from '../../../data/ijc/jornada';
import { escoresDoInstrumento, respostaDe, type Escore } from '../base';
import '../../admin/painel-ijc.css';

const MARCOS = [
  { sigla: 'T0', semana: 2 },
  { sigla: 'T1', semana: 16 },
  { sigla: 'T2', semana: 23 },
];
const idInstrumento = (semana: number) => resumoDaSemana(semana).formularios.find((f) => /^instrumentos do cuidador/i.test(f.nome))?.id ?? '';

/** Resultado dos Instrumentos do Cuidador (T0, T1 e T2) de cada família: só o Supervisor vê. */
export function ResultadosInstrumentos({ familias, onAbrir }: { familias: Familia[]; onAbrir: (semana: number, formId: string, familia: string) => void }) {
  const [dados, setDados] = useState<Record<string, Record<number, Escore[]>> | null>(null);
  useEffect(() => {
    let vivo = true;
    Promise.all(MARCOS.map((m) => carregarSemana(m.semana))).then((sem) => {
      if (!vivo) return;
      const out: Record<string, Record<number, Escore[]>> = {};
      for (const f of familias) {
        out[f.id] = {};
        sem.forEach((d, k) => {
          const form = d.formularios.find((x) => /^instrumentos do cuidador/i.test(x.nome));
          if (!form) return;
          const vals = respostaDe(form, f.id, MARCOS[k].semana);
          if (vals) out[f.id][MARCOS[k].semana] = escoresDoInstrumento(form, vals);
        });
      }
      setDados(out);
    });
    return () => {
      vivo = false;
    };
  }, [familias]);
  const [busca, setBusca] = useState('');
  const com = familias.filter((f) => dados && Object.keys(dados[f.id] ?? {}).length && f.nome.toLowerCase().includes(busca.toLowerCase()));
  const tom = (faixa: string) => (/m[ií]nima|baixa/i.test(faixa) ? 'ok' : /leve/i.test(faixa) ? 'leve' : /moderad/i.test(faixa) ? 'mod' : 'alto');
  const cel = (m: number, f: Familia) => {
    const e = dados?.[f.id]?.[m];
    if (!e) return <span className="rs-vazio">—</span>;
    const itens: [string, Escore | undefined][] = [['PHQ-9', e.find((x) => x.escala.startsWith('PHQ'))], ['GAD-7', e.find((x) => x.escala.startsWith('GAD'))], ['Sobrecarga', e.find((x) => x.escala.startsWith('FBIS'))]];
    return (
      <button type="button" className="rs-cel" onClick={() => onAbrir(m, idInstrumento(m), f.id)} title="Ver o formulário preenchido">
        {itens.map(([nome, x]) => x && (
          <span key={nome} className={`rs-chip rs-chip--${tom(x.faixa)}`}>
            {nome} <b>{x.total}</b> · {x.faixa}
          </span>
        ))}
      </button>
    );
  };
  return (
    <>
      <p className="rs-nota">
        <ShieldAlert size={15} aria-hidden="true" /> Só o Supervisor vê os escores. O Avaliador e o Multiplicador veem apenas se a aplicação foi feita.
      </p>
      <div className="lt-filtros">
        <label className="lt-filtro">
          <span>Nome da família</span>
          <span className="lt-input">
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar..." />
          </span>
        </label>
      </div>
      {!dados ? (
        <p className="lt-vazio">Calculando…</p>
      ) : (
        <div className="lt-tabela-wrap">
          <table className="lt-tabela lt-tabela--grid rs-tabela">
            <thead>
              <tr>
                <th>Família</th>
                {MARCOS.map((m) => (
                  <th key={m.sigla}>{m.sigla} · Semana {m.semana}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {com.map((f) => (
                <tr key={f.id}>
                  <td className="lt-nome">{f.nome}</td>
                  {MARCOS.map((m) => (
                    <td key={m.sigla}>{cel(m.semana, f)}</td>
                  ))}
                </tr>
              ))}
              {com.length === 0 && (
                <tr>
                  <td colSpan={4} className="lt-vazio">Nenhuma aplicação encontrada</td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="lt-rodape">Mostrando {com.length} famílias</p>
        </div>
      )}
    </>
  );
}
