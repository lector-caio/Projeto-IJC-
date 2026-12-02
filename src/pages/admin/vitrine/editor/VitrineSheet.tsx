import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, Search, Users, X } from 'lucide-react';
import { TIPO_META } from '../contrato';
import { GRUPOS, IDIOMAS, PERFIS, TEMAS, itensSeed, temaPorId, vitrineStore, type BlocoCarrossel, type Vitrine } from '../vitrineStore';
import { blocosDoTema } from '../seeds/temasProntos';
import { Botao, Campo, Grupo, LinhaCor, Segmento } from './ApUi';

/** Lugar no Explorar (vem no mesmo pedaço carregado do menu). */
const LugarExplorar = lazy(() => import('../MegaMenuEditor').then((m) => ({ default: m.LugarExplorar })));

/**
 * Folha "Editar vitrine" (aberta pelo lápis no menu Explorar), no mesmo formato da folha de conteúdos:
 * - Geral: nome, lugar no Explorar e idiomas.
 * - Permissões: quem pode ver a vitrine (grupos e perfis). Sem ninguém, todos os alunos veem.
 * - Conteúdos: o que está na vitrine, agrupado por carrossel (a ordem e a edição ficam no próprio carrossel).
 * Grava direto na vitrine ao salvar.
 */

type Aba = 'geral' | 'aparencia' | 'permissoes' | 'conteudos';
type Permissao = { tipo: 'grupo' | 'perfil'; nome: string };

const TODAS: Permissao[] = [...GRUPOS.map((nome) => ({ tipo: 'grupo' as const, nome })), ...PERFIS.map((nome) => ({ tipo: 'perfil' as const, nome }))];
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function VitrineSheet({ vitrine, onSalvo, onFechar }: { vitrine: Vitrine; onSalvo: (v: Vitrine, persistido: boolean) => void; onFechar: () => void }) {
  const [aba, setAba] = useState('geral') as [Aba, (a: Aba) => void];
  const [corAberta, setCorAberta] = useState<string | null>(null);
  const [rascunho, setRascunho] = useState(vitrine) as [Vitrine, (v: Vitrine | ((p: Vitrine) => Vitrine)) => void];
  const [busca, setBusca] = useState('') as [string, (s: string) => void];
  const anterior = useRef(null) as { current: HTMLElement | null };

  const r = rascunho;
  const mudou = r !== vitrine;
  const set = (patch: Partial<Vitrine>) => setRascunho((p) => ({ ...p, ...patch }));

  useEffect(() => {
    anterior.current = document.activeElement as HTMLElement | null;
    return () => anterior.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('.ap-ramo-menu, .adm-modal')) return;
      e.preventDefault();
      onFechar();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onFechar]);

  // ── Permissões ──
  const atuais: Permissao[] = [...r.permissoes.grupos.map((nome) => ({ tipo: 'grupo' as const, nome })), ...r.permissoes.perfis.map((nome) => ({ tipo: 'perfil' as const, nome }))];
  const tem = (p: Permissao) => atuais.some((a) => a.tipo === p.tipo && a.nome === p.nome);
  const mudarPermissao = (p: Permissao, incluir: boolean) => {
    const campo = p.tipo === 'grupo' ? 'grupos' : 'perfis';
    const lista = r.permissoes[campo].filter((n) => n !== p.nome);
    const nova = { ...r.permissoes, [campo]: incluir ? [...lista, p.nome] : lista };
    set({ permissoes: { ...nova, publica: nova.grupos.length + nova.perfis.length === 0 } });
  };
  const termo = norm(busca.trim());
  const resultados = termo ? TODAS.filter((p) => !tem(p) && norm(p.nome).includes(termo)) : [];

  // ── Conteúdos ──
  const carrosseis = r.blocos.filter((b): b is BlocoCarrossel => b.tipo === 'carrossel');

  const salvar = () => {
    // Se paiId vazio → cai automaticamente no primeiro nível do Explorar
    const paiId = r.paiId || 'explorar-raiz';
    const res = vitrineStore.salvar({ ...r, paiId, nome: r.nome.trim() || 'Nova vitrine' });
    onSalvo(res.vitrine, res.persistido);
    onFechar();
  };

  const nome = vitrine.nome.trim() || 'Vitrine sem título';

  return (
    <div className="ap ap-sheet-raiz">
      <div className="ap-sheet-fundo" onClick={onFechar} />
      <div className="ap-sheet is-vitrine" role="dialog" aria-modal="true" aria-labelledby="ap-vs-t">
        <header className="ap-sheet-cab">
          <h2 id="ap-vs-t">
            Editar vitrine
            <small>{nome}</small>
          </h2>
          <button type="button" className="ap-fechar" onClick={onFechar} aria-label="Fechar">
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="ap-sheet-ferr">
          <Segmento
            rotulo="Seção"
            largo
            valor={aba}
            opcoes={[
              { valor: 'geral', rotulo: 'Geral' },
              { valor: 'aparencia', rotulo: 'Aparência' },
              { valor: 'permissoes', rotulo: 'Permissões' },
              { valor: 'conteudos', rotulo: 'Conteúdos' },
            ]}
            onChange={(a) => setAba(a)}
          />
        </div>

        <div className="ap-sheet-corpo">
          {aba === 'geral' && (
            <>
              <Grupo titulo="Nome">
                <div className="ap-linha is-coluna">
                  <Campo valor={r.nome} rotulo="Nome da vitrine" placeholder="Vitrine sem título" onChange={(n) => set({ nome: n })} />
                </div>
              </Grupo>
              <Grupo titulo="Categoria" rodape="Onde o aluno encontra esta vitrine no menu Explorar.">
                <div className="ap-linha ap-vs-lugar">
                  <Suspense fallback={<span className="ap-carregando">Carregando…</span>}>
                    <LugarExplorar vitrineId={r.id} valor={r.paiId ?? ''} onChange={(paiId) => set({ paiId: paiId || undefined })} />
                  </Suspense>
                </div>
              </Grupo>
              <Grupo titulo="Idioma">
                {IDIOMAS.map((idioma) => {
                  const on = r.idiomas.includes(idioma);
                  return (
                    <button
                      key={idioma}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      className="ap-linha ap-vs-opcao"
                      onClick={() => set({ idiomas: on ? r.idiomas.filter((x) => x !== idioma) : [...r.idiomas, idioma] })}
                    >
                      <span className="ap-linha-r">{idioma}</span>
                      {on && <Check size={15} strokeWidth={2.5} className="ap-vs-check" aria-hidden="true" />}
                    </button>
                  );
                })}
              </Grupo>
            </>
          )}

          {aba === 'aparencia' && (
            <>
              {/* ── Tema ── */}
              <Grupo titulo="Tema" rodape="Cada tema traz uma vitrine pronta — capa, carrosséis, banner e rodapé — que você edita como quiser. Ela substitui as seções atuais ao salvar; feche sem salvar para manter a vitrine como está.">
                <div className="ap-vs-temas">
                  {TEMAS.map((t) => {
                    const ativo = r.temaId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`ap-vs-tema${ativo ? ' is-ativo' : ''}`}
                        onClick={() => {
                          const tema = temaPorId(t.id);
                          // O tema traz uma vitrine pronta (capa, carrosséis, banner, rodapé…); só vale ao salvar.
                          set({ temaId: t.id, cores: { ...tema.cores }, blocos: blocosDoTema(tema, itensSeed) });
                        }}
                        title={t.descricao}
                      >
                        <span
                          className="ap-vs-tema-chip"
                          style={{ background: t.cores.fundo }}
                          aria-hidden="true"
                        >
                          <span style={{ background: t.cores.fundoCartao }} />
                          <span style={{ background: t.cores.fonteTitulos }} />
                        </span>
                        <span className="ap-vs-tema-nome">{t.nome}</span>
                        {ativo && <Check size={13} strokeWidth={2.5} className="ap-vs-check" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </Grupo>

              {/* ── Cor de fundo ── */}
              <Grupo titulo="Cor de fundo" rodape="Personaliza apenas o fundo, independente do tema: uma cor sólida ou um degradê de cima para baixo.">
                <LinhaCor
                  rotulo="Fundo"
                  valor={r.cores.fundo}
                  gradiente
                  anguloPadrao={180}
                  aberto={corAberta === 'fundo'}
                  onAlternar={() => setCorAberta(corAberta === 'fundo' ? null : 'fundo')}
                  onChange={(hex) => set({ cores: { ...r.cores, fundo: hex } })}
                />
              </Grupo>
            </>
          )}

          {aba === 'permissoes' && (
            <>
              <label className="ap-busca ap-vs-busca">
                <Search size={15} aria-hidden="true" />
                <input
                  className="ap-campo"
                  type="search"
                  value={busca}
                  placeholder="Buscar grupos ou perfis"
                  aria-label="Buscar grupos ou perfis"
                  autoFocus
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusca(e.target.value)}
                />
              </label>

              {termo && (
                <Grupo titulo="Resultados">
                  {resultados.length ? (
                    resultados.map((p) => (
                      <button key={`${p.tipo}:${p.nome}`} type="button" className="ap-linha ap-vs-opcao" aria-label={`Adicionar ${p.nome}`} onClick={() => { mudarPermissao(p, true); setBusca(''); }}>
                        <span className="ap-vs-pessoa">
                          <span className="ap-linha-r">{p.nome}</span>
                          <small>{p.tipo === 'grupo' ? 'Grupo' : 'Perfil'}</small>
                        </span>
                        <span className="ap-vs-acao is-add" aria-hidden="true">
                          <Plus size={13} strokeWidth={3} aria-hidden="true" />
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="ap-linha ap-vs-nada">Nada encontrado para “{busca.trim()}”.</p>
                  )}
                </Grupo>
              )}

              <Grupo titulo="Quem pode ver" rodape={atuais.length ? 'Só quem está nesta lista vê a vitrine.' : 'Sem permissões, todos os alunos veem a vitrine.'}>
                {atuais.length ? (
                  atuais.map((p) => (
                    <div key={`${p.tipo}:${p.nome}`} className="ap-linha">
                      <span className="ap-vs-pessoa">
                        <span className="ap-linha-r">{p.nome}</span>
                        <small>{p.tipo === 'grupo' ? 'Grupo' : 'Perfil'}</small>
                      </span>
                      <button type="button" className="ap-vs-acao is-remover" aria-label={`Remover ${p.nome}`} onClick={() => mudarPermissao(p, false)}>
                        <Minus size={13} strokeWidth={3} aria-hidden="true" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="ap-linha">
                    <span className="ap-vs-pessoa is-todos">
                      <Users size={15} aria-hidden="true" />
                      <span className="ap-linha-r">Todos os alunos</span>
                    </span>
                  </div>
                )}
              </Grupo>
            </>
          )}

          {aba === 'conteudos' &&
            (carrosseis.length ? (
              carrosseis.map((c) => (
                <React.Fragment key={c.id}>
                <Grupo titulo={`${c.titulo.trim() || 'Carrossel sem título'} · ${c.itens.length}`}>
                  {c.itens.length ? (
                    c.itens.map((it) => {
                      const meta = TIPO_META[it.tipo];
                      const Icone = meta.Icone;
                      return (
                        <div key={it.uid} className="ap-linha ap-vs-item">
                          <span className="ap-vs-mini" aria-hidden="true">
                            {it.imagem ? <img src={it.imagem} alt="" loading="lazy" /> : <Icone size={15} />}
                          </span>
                          <span className="ap-vs-pessoa">
                            <span className="ap-linha-r">{it.titulo}</span>
                            <small>{meta.rotulo}</small>
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <p className="ap-linha ap-vs-nada">Carrossel vazio.</p>
                  )}
                </Grupo>
                </React.Fragment>
              ))
            ) : (
              <p className="ap-vazio">Esta vitrine ainda não tem carrosséis.</p>
            ))}
        </div>

        <footer className="ap-sheet-rodape">
          <span />
          <Botao variante="primario" disabled={!mudou} onClick={salvar}>
            Salvar
          </Botao>
        </footer>
      </div>
    </div>
  );
}

export default VitrineSheet;
