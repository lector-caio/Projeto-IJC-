import React, { Suspense, lazy, useState } from 'react';
import { Check } from 'lucide-react';
import { CORES_DESTAQUE, DESTAQUE_PADRAO, ESTILOS_CARTAO, FONTES_DISPONIVEIS, TEMAS, mesmasCores, temaPorId, type CoresVitrine, type EstiloCartaoId, type Vitrine } from '../vitrineStore';
import { Amostras, Campo, Escolha, Grupo, Linha, LinhaCor } from './ApUi';

/** Lugar no Explorar (usa as categorias do App; vem no mesmo pedaço carregado do menu). */
const LugarExplorar = lazy(() => import('../MegaMenuEditor').then((m) => ({ default: m.LugarExplorar })));

/** As cores da vitrine, na ordem do Lector Live ("Cor da fonte" ≠ "Fonte", a tipografia, mais abaixo). */
const CORES_PAINEL: { chave: keyof CoresVitrine; rotulo: string }[] = [
  { chave: 'fundo', rotulo: 'Cor de fundo' },
  { chave: 'fundoCartao', rotulo: 'Cor de fundo dos cartões' },
  { chave: 'bordaCartao', rotulo: 'Cor das bordas dos cartões' },
  { chave: 'fonte', rotulo: 'Cor da fonte' },
  { chave: 'fonteSecundaria', rotulo: 'Cor da fonte secundária' },
  { chave: 'fonteTitulos', rotulo: 'Cor dos títulos' },
];

/**
 * Folha da vitrine (aberta pelo nome, na cápsula de ações): nome, lugar no Explorar, tema, cores,
 * cor de destaque, fonte e estilo padrão dos cartões. Tudo muda na hora e entra no desfazer.
 * Um tema aplica as 6 cores de uma vez; cada cor ainda pode ser ajustada no seletor (com conta-gotas).
 */
export function PainelVitrine({ v, set }: { v: Vitrine; set: (patch: Partial<Vitrine>, chave?: string) => void }) {
  const [corAberta, setCorAberta] = useState(null) as [keyof CoresVitrine | 'destaque' | null, (c: keyof CoresVitrine | 'destaque' | null) => void];
  const tema = temaPorId(v.temaId);
  const personalizadas = !mesmasCores(v.cores, tema.cores);
  return (
    <>
      <Grupo titulo="Nome">
        <div className="ap-linha is-coluna">
          <Campo valor={v.nome} rotulo="Nome da vitrine" placeholder="Vitrine sem título" onChange={(nome) => set({ nome }, 'nome')} />
        </div>
      </Grupo>

      <Grupo titulo="Categoria" rodape="Onde o aluno encontra esta vitrine no menu Explorar. Vale depois de salvar.">
        <Linha rotulo="Lugar">
          <Suspense fallback={<span className="ap-carregando">Carregando…</span>}>
            <LugarExplorar vitrineId={v.id} valor={v.paiId ?? ''} onChange={(paiId) => set({ paiId: paiId || undefined })} />
          </Suspense>
        </Linha>
      </Grupo>

      <Grupo titulo="Tema">
        <div className="ap-temas" role="radiogroup" aria-label="Tema">
          {TEMAS.map((t) => {
            const on = v.temaId === t.id && !personalizadas;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={`ap-tema${on ? ' is-on' : ''}`}
                onClick={() => {
                  setCorAberta(null);
                  set({ temaId: t.id, cores: { ...t.cores } });
                }}
              >
                <span className="ap-tema-mini" style={{ background: t.cores.fundo }} aria-hidden="true">
                  <i style={{ background: t.cores.fonteTitulos }} />
                  <b style={{ background: t.cores.fundoCartao, boxShadow: `inset 0 0 0 1px ${t.cores.bordaCartao}` }} />
                  <b style={{ background: t.cores.fundoCartao, boxShadow: `inset 0 0 0 1px ${t.cores.bordaCartao}` }} />
                  {on && (
                    <span className="ap-tema-ok">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span className="ap-tema-n">{t.nome}</span>
              </button>
            );
          })}
        </div>
      </Grupo>

      <Grupo titulo="Cores" rodape={personalizadas ? `Cores personalizadas a partir do tema ${tema.nome}.` : 'Valem para toda a vitrine, inclusive os cartões dos carrosséis.'}>
        {CORES_PAINEL.map(({ chave, rotulo }) => (
          <LinhaCor
            key={chave}
            rotulo={rotulo}
            valor={v.cores[chave]}
            aberto={corAberta === chave}
            onAlternar={() => setCorAberta(corAberta === chave ? null : chave)}
            onChange={(hex) => set({ cores: { ...v.cores, [chave]: hex } }, `cor-${chave}`)}
          />
        ))}
        {personalizadas && (
          <button
            type="button"
            className="ap-linha ap-linha-acao"
            onClick={() => {
              setCorAberta(null);
              set({ cores: { ...tema.cores } });
            }}
          >
            Restaurar as cores do tema
          </button>
        )}
      </Grupo>

      <Grupo titulo="Cor de destaque" rodape="Botões, palavras em destaque e ícones usam esta cor.">
        <div className="ap-linha is-coluna">
          <Amostras rotulo="Cor de destaque" cores={CORES_DESTAQUE} valor={v.destaque || DESTAQUE_PADRAO} onChange={(destaque) => set({ destaque }, 'destaque')} />
        </div>
        <LinhaCor
          rotulo="Cor personalizada"
          valor={v.destaque || DESTAQUE_PADRAO}
          aberto={corAberta === 'destaque'}
          onAlternar={() => setCorAberta(corAberta === 'destaque' ? null : 'destaque')}
          onChange={(destaque) => set({ destaque }, 'destaque')}
        />
        {v.destaque && v.destaque.toUpperCase() !== DESTAQUE_PADRAO.toUpperCase() && (
          <button
            type="button"
            className="ap-linha ap-linha-acao"
            onClick={() => {
              if (corAberta === 'destaque') setCorAberta(null);
              set({ destaque: DESTAQUE_PADRAO });
            }}
          >
            Restaurar cor de destaque padrão
          </button>
        )}
      </Grupo>

      <Grupo titulo="Texto e cartões">
        <Linha rotulo="Fonte">
          <Escolha rotulo="Fonte" valor={v.fonte || 'inter'} opcoes={FONTES_DISPONIVEIS.map((f) => ({ valor: f.id, rotulo: f.nome.replace(' (Padrão)', '') }))} onChange={(fonte) => set({ fonte })} />
        </Linha>
        <Linha rotulo="Cartões">
          <Escolha rotulo="Estilo padrão dos cartões" valor={v.estiloPadrao} opcoes={ESTILOS_CARTAO.map((e) => ({ valor: e.id, rotulo: e.nome }))} onChange={(estiloPadrao) => set({ estiloPadrao: estiloPadrao as EstiloCartaoId })} />
        </Linha>
      </Grupo>
    </>
  );
}

export default PainelVitrine;
