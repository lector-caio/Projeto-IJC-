import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { Check, ChevronDown, ChevronRight, Pencil, Plus } from 'lucide-react';
import { CATEGORY_DATA, VITRINES } from '../../../App';
import { ehCategoria, useVitrines, vitrineStore, type Vitrine } from './vitrineStore';
import { Escolha } from './editor/ApUi';

/**
 * Mega menu "Explorar": o MESMO menu do aluno (src/App.tsx → MegaMenu, mesmas categorias,
 * subcategorias, vitrines e estilo), acrescido das vitrines do admin colocadas na árvore (`paiId`).
 * - modo "editor" (editor imersivo): "Adicionar +" no fim de cada nível cria uma vitrine naquele ramo;
 *   clicar numa vitrine do admin abre ela no editor.
 * - modo "aluno" (vitrine do aluno): sem "Adicionar"; ramos vazios ficam escondidos; clicar abre a vitrine.
 * Vitrine do admin vazia (ou com ramos) se comporta como categoria: passar o mouse abre o próximo nível.
 */

/** `paiId` das vitrines colocadas no primeiro nível do menu. */
export const RAIZ = 'explorar-raiz';

interface No {
  id: string;
  nome: string;
  /** Abre o próximo nível ao passar o mouse. */
  categoria: boolean;
  /** Linha de vitrine (texto mais leve) ou de categoria (com seta). */
  estilo: 'categoria' | 'vitrine';
  /** Vitrine do admin. */
  admin?: Vitrine;
}

type DadosCategoria = { label: string; subs: { id: string; label: string; vitriIds: string[] }[]; vitrines: string[] };
const CATEGORIAS = Object.entries(CATEGORY_DATA as unknown as Record<string, DadosCategoria>).filter(([k]) => k !== 'all');
const SUBS = new Map(CATEGORIAS.flatMap(([, d]) => d.subs.map((s) => [s.id, s] as const)));
const vitrinesAluno = (ids: string[]): No[] =>
  VITRINES.filter((v) => ids.includes(v.id)).map((v) => ({ id: v.id, nome: v.nome, categoria: false, estilo: 'vitrine' as const }));

const nomeDe = (v: Vitrine) => v.nome.trim() || 'Vitrine sem título';

function filhos(lista: Vitrine[], paiId: string): No[] {
  const doAdmin: No[] = lista
    .filter((v) => v.paiId === paiId)
    .map((v) => {
      const cat = ehCategoria(v, lista);
      return { id: v.id, nome: nomeDe(v), categoria: cat, estilo: cat ? 'categoria' : 'vitrine', admin: v };
    });
  if (paiId === RAIZ) {
    return [...CATEGORIAS.map(([k, d]) => ({ id: k, nome: d.label, categoria: true, estilo: 'categoria' as const })), ...doAdmin];
  }
  const cat = CATEGORIAS.find(([k]) => k === paiId)?.[1];
  if (cat) {
    // Igual ao menu do aluno: subcategorias primeiro, depois as vitrines da categoria.
    const subs = cat.subs.map((s) => ({ id: s.id, nome: s.label, categoria: true, estilo: 'categoria' as const }));
    return [...subs, ...vitrinesAluno(cat.vitrines), ...doAdmin];
  }
  const sub = SUBS.get(paiId);
  if (sub) return [...vitrinesAluno(sub.vitriIds), ...doAdmin];
  return doAdmin;
}

/** Para o aluno: um ramo do admin só aparece se tiver alguma vitrine com conteúdo dentro dele. */
function temConteudo(no: No, lista: Vitrine[], vistos = new Set<string>()): boolean {
  if (!no.admin) return true;
  if (vistos.has(no.id)) return false;
  vistos.add(no.id);
  if (!no.categoria) return no.admin.blocos.length > 0;
  return no.admin.blocos.length > 0 || filhos(lista, no.id).some((f) => temConteudo(f, lista, vistos));
}

function Adicionar({ paiId, nivel, onCriada }: { paiId: string; nivel: number; onCriada: (v: Vitrine, persistido: boolean) => void }) {
  const [aberto, setAberto] = useState(false) as [boolean, (b: boolean) => void];
  const [nome, setNome] = useState('') as [string, (s: string) => void];
  const inputRef = useRef(null) as { current: HTMLInputElement | null };

  useEffect(() => {
    if (aberto) inputRef.current?.focus();
  }, [aberto]);

  const criar = () => {
    const n = nome.trim();
    setNome('');
    setAberto(false);
    if (!n) return;
    const r = vitrineStore.criarRamo(n, paiId);
    onCriada(r.vitrine, r.persistido);
  };

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="group mt-1.5 w-full text-left px-4 py-2 rounded-lg transition-colors duration-200 text-sm font-semibold flex items-center justify-between text-[#E85F02] bg-[#F66B0A]/[0.07] hover:bg-[#F66B0A]/[0.13]"
      >
        <span>Adicionar</span>
        <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#F66B0A] text-white transition-transform duration-200 group-hover:scale-110">
          <Plus className="w-3 h-3" strokeWidth={3} />
        </span>
      </button>
    );
  }
  return (
    <form
      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100"
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault();
        criar();
      }}
    >
      <input
        ref={inputRef}
        value={nome}
        maxLength={80}
        placeholder="Nome da vitrine"
        aria-label="Nome da nova vitrine"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNome(e.target.value)}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            setNome('');
            setAberto(false);
          }
        }}
        onBlur={criar}
        className={`w-full min-w-0 bg-transparent text-sm ${nivel === 0 ? 'font-medium ' : ''}text-gray-800 placeholder:text-gray-400 outline-none`}
      />
      <Plus className="w-4 h-4 flex-shrink-0 text-gray-400" />
    </form>
  );
}

export function MegaMenuEditor({
  modo = 'editor',
  atualId,
  onAbrir,
  onCriada,
  onExemplo,
  onEditar,
}: {
  modo?: 'editor' | 'aluno';
  /** Vitrine aberta agora (fica destacada no modo aluno). */
  atualId?: string;
  /** Clique numa vitrine do admin. */
  onAbrir: (id: string) => void;
  onCriada?: (v: Vitrine, persistido: boolean) => void;
  /** Clique numa vitrine de exemplo do aluno (as fixas do protótipo). */
  onExemplo: (id: string, nome: string) => void;
  /** Lápis ao lado de cada vitrine do admin (só no editor): abre a folha "Editar vitrine". */
  onEditar?: (v: Vitrine) => void;
}) {
  const lista = useVitrines();
  const aluno = modo === 'aluno';
  /** Ids sob o mouse em cada nível (o caminho aberto do menu). */
  const [caminho, setCaminho] = useState([]) as [string[], (c: string[]) => void];
  const menuRef = useRef<HTMLDivElement>(null);
  const [leftOffset, setLeftOffset] = useState(136);

  useLayoutEffect(() => {
    const updateOffset = () => {
      const parent = menuRef.current?.parentElement;
      if (!parent) return;
      const left = Math.round(parent.getBoundingClientRect().left);
      if (left > 0) setLeftOffset(left);
    };
    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, []);

  const nivel = (paiId: string) => {
    const l = filhos(lista, paiId);
    return aluno ? l.filter((no) => temConteudo(no, lista)) : l;
  };
  const colunas: { paiId: string; itens: No[] }[] = [{ paiId: RAIZ, itens: nivel(RAIZ) }];
  for (const id of caminho) {
    const no = colunas[colunas.length - 1].itens.find((x) => x.id === id);
    if (!no || !no.categoria) break;
    colunas.push({ paiId: id, itens: nivel(id) });
  }

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
      className="fixed top-14 left-0 right-0 bg-white border-b border-gray-200 shadow-xl z-50"
    >
      <div className="w-full py-6 pr-6" style={{ paddingLeft: `${leftOffset}px` }}>
        <div className="flex gap-10" onMouseLeave={() => setCaminho([])}>
          {colunas.map((col, n) =>
            aluno && n > 0 && col.itens.length === 0 ? null : (
              <div key={col.paiId} className={n === 0 ? 'w-64 flex-shrink-0' : n === 1 ? 'w-64 flex-shrink-0' : 'w-64 flex-shrink-0'}>
                <ul className="space-y-0.5">
                  {col.itens.map((no) => {
                    const aberto = caminho[n] === no.id;
                    const ativo = aluno && no.id === atualId;
                    const entrar = () => setCaminho([...caminho.slice(0, n), no.id]);
                    const classe =
                      no.estilo === 'categoria'
                        ? `w-full text-left px-4 py-2 rounded-lg transition-all duration-200 text-sm ${n === 0 ? 'font-medium ' : ''}flex items-center justify-between gap-2 ${
                            aberto ? 'bg-brand-primary/15 text-brand-primary font-medium shadow-sm' : 'text-gray-700 hover:bg-gray-100'
                          }`
                        : `w-full text-left px-4 py-2 rounded-lg transition-all duration-200 text-sm hover:bg-gray-100 hover:text-brand-primary ${ativo ? 'text-brand-primary font-medium' : n === 0 ? 'text-gray-700 font-medium' : 'text-gray-600'}`;
                    const lapis = !aluno && onEditar && no.admin;
                    return (
                      <li key={no.id} className={lapis ? 'mm-linha relative' : undefined}>
                        <button
                          type="button"
                          onMouseEnter={entrar}
                          onFocus={entrar}
                          title={no.nome}
                          aria-current={ativo ? 'page' : undefined}
                          onClick={() => {
                            // Categoria do admin com conteúdo próprio também abre (ex.: vitrine que ganhou ramos).
                            if (no.admin && (!no.categoria || no.admin.blocos.length > 0 || !aluno)) onAbrir(no.admin.id);
                            else if (!no.admin && no.estilo === 'vitrine') onExemplo(no.id, no.nome);
                          }}
                          className={`${classe}${lapis ? (no.estilo === 'categoria' ? ' pr-16' : ' pr-10') : ''}`}
                        >
                          <span className="block truncate min-w-0">{no.nome}</span>
                          {no.estilo === 'categoria' && <ChevronRight className="w-4 h-4 flex-shrink-0" />}
                        </button>
                        {lapis && (
                          <button
                            type="button"
                            className={`mm-editar${no.estilo === 'categoria' ? ' is-cat' : ''}`}
                            aria-label={`Editar ${no.nome}`}
                            title="Editar vitrine"
                            onClick={() => onEditar!(no.admin!)}
                          >
                            <Pencil size={14} aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {!aluno && onCriada && (
                  <ul className="space-y-0.5 mt-0.5">
                    <li>
                      <Adicionar paiId={col.paiId} nivel={n} onCriada={onCriada} />
                    </li>
                  </ul>
                )}
              </div>
            ),
          )}
        </div>
      </div>
    </motion.div>
  );
}

/** Caminho da vitrine no Explorar, para a trilha de navegação ("Corporativo › RH › Minha vitrine"). */
export function caminhoExplorar(lista: Vitrine[], v: Vitrine): string[] {
  const out = [nomeDe(v)];
  const vistos = new Set<string>([v.id]);
  let atual: Vitrine = v;
  while (atual.paiId && atual.paiId !== RAIZ) {
    const paiId = atual.paiId;
    const pai = lista.find((x) => x.id === paiId);
    if (pai && !vistos.has(pai.id)) {
      out.unshift(nomeDe(pai));
      vistos.add(pai.id);
      atual = pai;
      continue;
    }
    const cat = CATEGORIAS.find(([k]) => k === paiId);
    if (cat) out.unshift(cat[1].label);
    else {
      const dono = CATEGORIAS.find(([, d]) => d.subs.some((s) => s.id === paiId));
      const sub = SUBS.get(paiId);
      if (dono && sub) out.unshift(dono[1].label, sub.label);
    }
    break;
  }
  return atual.paiId === RAIZ ? ['Explorar', ...out] : out;
}

/** Ids da vitrine e de todos os ramos abaixo dela (não pode ir para dentro de si mesma). */
function descendentes(lista: Vitrine[], id: string): Set<string> {
  const ids = new Set<string>([id]);
  let mudou = true;
  while (mudou) {
    mudou = false;
    lista.forEach((v) => {
      if (v.paiId && ids.has(v.paiId) && !ids.has(v.id)) {
        ids.add(v.id);
        mudou = true;
      }
    });
  }
  return ids;
}

interface NoLugar {
  valor: string;
  rotulo: string;
  filhos?: NoLugar[];
}

function encontrarLugar(lista: NoLugar[], valor: string): NoLugar[] {
  for (const item of lista) {
    if (item.valor === valor) return [item];
    if (item.filhos) {
      const sub = encontrarLugar(item.filhos, valor);
      if (sub.length > 0) return [item, ...sub];
    }
  }
  return [];
}

/**
 * Onde a vitrine aparece no menu Explorar (usado no painel da vitrine, no editor):
 * fora do Explorar, no primeiro nível, dentro de uma categoria/subcategoria do aluno ou de um ramo do admin, em ramos.
 */
export function LugarExplorar({ vitrineId, valor, onChange }: { vitrineId: string; valor: string; onChange: (paiId: string) => void }) {
  const lista = useVitrines();
  const proibidos = descendentes(lista, vitrineId);
  const nomes = new Map(lista.map((v) => [v.id, nomeDe(v)] as const));
  const ramos = lista.filter((v) => !proibidos.has(v.id) && v.paiId && ehCategoria(v, lista) && v.blocos.length === 0);

  const filhosRamos = (paiId: string, vistos = new Set<string>()): NoLugar[] =>
    ramos
      .filter((r) => r.paiId === paiId && !vistos.has(r.id))
      .map((r) => {
        const proxVistos = new Set(vistos);
        proxVistos.add(r.id);
        return {
          valor: r.id,
          rotulo: nomeDe(r),
          filhos: filhosRamos(r.id, proxVistos),
        };
      });

  const arvore: NoLugar[] = [
    ...CATEGORIAS.map(([k, d]) => ({
      valor: k,
      rotulo: d.label,
      filhos: [
        ...d.subs.map((s) => ({
          valor: s.id,
          rotulo: s.label,
          filhos: filhosRamos(s.id),
        })),
        ...filhosRamos(k),
      ],
    })),
    ...filhosRamos(RAIZ),
  ];

  const [aberto, setAberto] = useState(false);
  const [abertos, setAbertos] = useState<Record<string, boolean>>(() => {
    const ini: Record<string, boolean> = {};
    arvore.forEach((n) => {
      if (n.filhos?.length) ini[n.valor] = true;
    });
    return ini;
  });
  const [pos, setPos] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 240 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const atualizarPos = () => {
    const r = triggerRef.current?.getBoundingClientRect();
    if (!r) return;
    const width = Math.max(250, Math.min(310, window.innerWidth - 24));
    const left = Math.max(12, Math.min(r.right - width, window.innerWidth - width - 12));
    const maxTop = window.innerHeight - 290;
    const top = r.bottom + 6 > maxTop ? Math.max(12, r.top - 290) : r.bottom + 6;
    setPos({ top, left, width });
  };

  useEffect(() => {
    if (!aberto) return;
    atualizarPos();
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wrapRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setAberto(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', atualizarPos);
    window.addEventListener('scroll', atualizarPos, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', atualizarPos);
      window.removeEventListener('scroll', atualizarPos, true);
    };
  }, [aberto]);

  useEffect(() => {
    if (!valor || valor === RAIZ) return;
    const caminho = encontrarLugar(arvore, valor);
    if (caminho.length > 1) {
      setAbertos((prev) => {
        const next = { ...prev };
        caminho.slice(0, -1).forEach((c) => { next[c.valor] = true; });
        return next;
      });
    }
  }, [valor]);

  const caminhoAtual = valor && valor !== RAIZ ? encontrarLugar(arvore, valor) : [];
  const rotuloAtual =
    valor === '' || valor === RAIZ
      ? ''
      : caminhoAtual.length > 0
        ? caminhoAtual.map((c) => c.rotulo).join(' › ')
        : nomes.get(valor) ?? 'Lugar removido';

  const alternar = (id: string, ev: React.MouseEvent) => {
    ev.stopPropagation();
    setAbertos((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderRamos = (itens: NoLugar[], nivel: number) =>
    itens.map((item) => {
      const temFilhos = Boolean(item.filhos && item.filhos.length > 0);
      const expandido = Boolean(abertos[item.valor]);
      const ativo = valor === item.valor;
      return (
        <div key={item.valor} className={nivel > 0 ? 'ap-ramo' : undefined}>
          <div className={`ap-ramo-row${ativo ? ' is-active' : ''}`}>
            {temFilhos ? (
              <button
                type="button"
                className={`ap-ramo-toggle${expandido ? ' is-open' : ''}`}
                aria-label={expandido ? `Recolher ${item.rotulo}` : `Expandir ${item.rotulo}`}
                aria-expanded={expandido}
                onClick={(ev) => alternar(item.valor, ev)}
              >
                <ChevronRight size={13} />
              </button>
            ) : (
              <span className="ap-ramo-dot" aria-hidden="true" />
            )}
            <button
              type="button"
              role="option"
              aria-selected={ativo}
              title={item.rotulo}
              className="ap-ramo-opt"
              onClick={() => {
                onChange(item.valor);
                setAberto(false);
              }}
            >
              <span className="ap-ramo-txt">{item.rotulo}</span>
              {ativo && <Check size={13} className="ap-ramo-check" aria-hidden="true" />}
            </button>
          </div>
          {temFilhos && expandido && (
            <div className="ap-ramo-filhos">{renderRamos(item.filhos!, nivel + 1)}</div>
          )}
        </div>
      );
    });

  const orfao = valor && valor !== RAIZ && caminhoAtual.length === 0 ? nomes.get(valor) ?? 'Lugar removido' : null;

  return (
    <div ref={wrapRef} className="ap-ramo-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="ap-ramo-trigger"
        aria-label="Lugar no Explorar"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        title={rotuloAtual || 'Selecionar categoria'}
        onClick={() => setAberto((v) => !v)}
      >
        <span className={`ap-ramo-trigger-txt${!rotuloAtual ? ' is-placeholder' : ''}`}>
          {rotuloAtual || 'Selecionar categoria (opcional)'}
        </span>
        <ChevronDown size={14} className={`ap-ramo-chev${aberto ? ' is-open' : ''}`} aria-hidden="true" />
      </button>
      {aberto &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            className="ap-ramo-menu"
            role="listbox"
            aria-label="Lugar no Explorar"
            style={{ top: pos.top, left: pos.left, width: pos.width }}
          >
            {renderRamos(arvore, 0)}
            {orfao && (
              <button
                type="button"
                role="option"
                aria-selected
                title={orfao}
                className="ap-ramo-fixa is-active"
                onClick={() => setAberto(false)}
              >
                <span className="ap-ramo-txt">{orfao}</span>
                <Check size={13} className="ap-ramo-check" aria-hidden="true" />
              </button>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}

export default MegaMenuEditor;
