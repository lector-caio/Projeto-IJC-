import { AdminTreinamentoConteudos } from './AdminTreinamentoConteudos';
import React, { useCallback, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { byText, norm } from './relatorioUi';
import {
  ConteudoListagem,
  CtCheckSelect,
  CtDateRange,
  CtSearch,
  CtSelect,
  PERIODO_VAZIO,
  noPeriodo,
  type CtColumn,
  type CtOption,
  type Periodo,
} from './conteudoUi';
import {
  FUNCOES_TREINAMENTO,
  TIPOS_TREINAMENTO,
  TREINAMENTOS,
  TREINAMENTO_CATEGORIAS,
  formatPreco,
  type Treinamento,
} from './conteudoData';

/**
 * Treinamentos: listagem no padrão de /lector_suporte/courses (ordenação padrão "Nome A-Z"; categorias em árvore no sidebar),
 * com "Busca avançada": cidade, data de criação, função, tipo, "Outros filtros" e data presencial (todos filtram a lista).
 */

const CATEGORIA_NOME = new Map(TREINAMENTO_CATEGORIAS.map((c) => [c.id, c.nome]));
const categoriaDe = (t: Treinamento) => CATEGORIA_NOME.get(t.categoriaId) ?? '—';

const COLUNAS: CtColumn<Treinamento>[] = [
  { field: 'titulo', label: 'Nome', sort: (a, b) => byText(a.titulo, b.titulo), cell: (r) => r.titulo, strong: true, wrap: true },
  { field: 'categoria', label: 'Categoria', sort: (a, b) => byText(categoriaDe(a), categoriaDe(b)), cell: categoriaDe, strong: true },
  { field: 'cargaHoraria', label: 'Carga horária', sort: (a, b) => a.cargaHoraria.localeCompare(b.cargaHoraria), cell: (r) => r.cargaHoraria },
  { field: 'idioma', label: 'Idioma', sort: (a, b) => byText(a.idioma, b.idioma), cell: (r) => r.idioma },
  { field: 'tipo', label: 'Tipo', sort: (a, b) => byText(a.tipo, b.tipo), cell: (r) => r.tipo },
  { field: 'preco', label: 'Preço', sort: (a, b) => a.preco - b.preco, cell: (r) => formatPreco(r.preco) },
];

const VAZIO = {
  categoria: 'Nenhum treinamento nesta categoria.',
  busca: 'Nenhum treinamento encontrado.',
  verTodos: 'Ver todos os treinamentos',
};

const FUNCAO_OPTIONS: CtOption[] = [{ value: '', label: 'Todas as funções' }, ...FUNCOES_TREINAMENTO.map((f) => ({ value: f, label: f }))];
const TIPO_OPTIONS: CtOption[] = [{ value: '', label: 'Todos os tipos' }, ...TIPOS_TREINAMENTO.map((t) => ({ value: t, label: t }))];
const OUTROS_OPTIONS: CtOption[] = [
  { value: 'interessado', label: 'Interessado' },
  { value: 'aguardando', label: 'Aguardando vaga' },
];

interface Avancado {
  cidade: string;
  /** Data de criação. */
  data: Periodo;
  funcao: string;
  tipo: string;
  /** "interessado" | "aguardando" (qualquer um marcado basta). */
  outros: string[];
  dataPresencial: Periodo;
}

const AVANCADO_VAZIO: Avancado = { cidade: '', data: PERIODO_VAZIO, funcao: '', tipo: '', outros: [], dataPresencial: PERIODO_VAZIO };

const periodoAtivo = (p: Periodo) => !!(p.de || p.ate);
const avancadoAtivo = (a: Avancado) =>
  !!a.cidade.trim() || periodoAtivo(a.data) || !!a.funcao || !!a.tipo || a.outros.length > 0 || periodoAtivo(a.dataPresencial);

const matchAvancado = (t: Treinamento, a: Avancado) => {
  const cidade = norm(a.cidade.trim());
  return (
    (!cidade || norm(t.cidade).includes(cidade)) &&
    noPeriodo(t.criadoEm, a.data) &&
    (!a.funcao || t.funcao === a.funcao) &&
    (!a.tipo || t.tipo === a.tipo) &&
    (a.outros.length === 0 || (a.outros.includes('interessado') && !!t.interessado) || (a.outros.includes('aguardando') && !!t.aguardandoVaga)) &&
    noPeriodo(t.dataPresencial, a.dataPresencial)
  );
};

const cardInfo = (t: Treinamento) => ({ progresso: t.progresso, status: t.status });

const PAINEL_ID = 'adm-ct-busca-avancada';

export const AdminTreinamentos: React.FC<{ categoriaId?: string }> = ({ categoriaId }) => {
  const [editando, setEditando] = useState<Treinamento | null>(null);
  const [aberto, setAberto] = useState(false);
  const [av, setAv] = useState<Avancado>(AVANCADO_VAZIO);
  const set = <K extends keyof Avancado>(k: K, v: Avancado[K]) => setAv((a) => ({ ...a, [k]: v }));
  const extraMatch = useCallback((t: Treinamento) => matchAvancado(t, av), [av]);
  const ativo = avancadoAtivo(av);

  if (editando) return <AdminTreinamentoConteudos treinamento={editando} onVoltar={() => setEditando(null)} />;

  return (
    <ConteudoListagem
      secao="treinamentos"
      titulo="Treinamentos"
      icone="icon-courses"
      termo="treinamento"
      termoPlural="treinamentos"
      placeholderBusca="Pesquisar treinamentos"
      vazio={VAZIO}
      itens={TREINAMENTOS}
      categorias={TREINAMENTO_CATEGORIAS}
      categoriaId={categoriaId}
      defaultSort="az"
      colunas={COLUNAS}
      fileBase="treinamentos"
      editLabel="Editar treinamento"
      novoLabel="Novo treinamento"
      cardInfo={cardInfo}
      onAbrir={setEditando}
      extraMatch={extraMatch}
      extraAtivo={ativo}
      onLimparExtra={() => setAv(AVANCADO_VAZIO)}
      titleBarExtra={
        <button
          type="button"
          className="adm-ct-btn-main adm-ct-adv-btn"
          aria-expanded={aberto}
          aria-controls={PAINEL_ID}
          onClick={() => setAberto((o) => !o)}
        >
          <SlidersHorizontal size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>Busca avançada</span>
          {ativo && !aberto && (
            <>
              <span className="adm-ct-adv-dot" aria-hidden="true" />
              <span className="adm-sr-only"> (filtros ativos)</span>
            </>
          )}
        </button>
      }
      painel={
        <div id={PAINEL_ID} className="adm-ct-advanced" role="group" aria-label="Busca avançada" hidden={!aberto}>
          <CtSearch placeholder="Cidade ou endereço..." value={av.cidade} onChange={(v) => set('cidade', v)} />
          <CtDateRange label="Filtrar data" value={av.data} onChange={(v) => set('data', v)} />
          <CtSelect
            label="Função de treinamento"
            placeholder="Escolha uma função de treinamento"
            value={av.funcao}
            options={FUNCAO_OPTIONS}
            onChange={(v) => set('funcao', v)}
          />
          <CtSelect
            label="Tipo de treinamento"
            placeholder="Escolha um tipo de treinamento"
            value={av.tipo}
            options={TIPO_OPTIONS}
            onChange={(v) => set('tipo', v)}
          />
          <CtCheckSelect label="Outros filtros" options={OUTROS_OPTIONS} values={av.outros} onChange={(v) => set('outros', v)} />
          <CtDateRange label="Data presencial" value={av.dataPresencial} onChange={(v) => set('dataPresencial', v)} />
        </div>
      }
    />
  );
};

export default AdminTreinamentos;
