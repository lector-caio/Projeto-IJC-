import { lerPedidoGerenciar } from '../ijc/gerenciarAcesso';
import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { usePerfilAtivo } from '../../lib/perfilAtivo';
import { TrilhaMultiplicador } from '../ijc/multiplicador/MultiplicadorJornada';
import { PERFIL_JORNADA } from '../ijc/multiplicador/dados';
import { byText } from './relatorioUi';
import { ConteudoListagem, type CtColumn } from './conteudoUi';
import { TRILHAS, TRILHA_CATEGORIAS, type Trilha } from './conteudoData';

/** Trilhas: listagem no padrão de /lector_suporte/trails (ordenação padrão "Mais recentes"; categorias no submenu do sidebar). */

const CATEGORIA_NOME = new Map(TRILHA_CATEGORIAS.map((c) => [c.id, c.nome]));
const categoriaDe = (t: Trilha) => CATEGORIA_NOME.get(t.categoriaId) ?? '—';

const COLUNAS: CtColumn<Trilha>[] = [
  { field: 'titulo', label: 'Nome', sort: (a, b) => byText(a.titulo, b.titulo), cell: (r) => r.titulo, strong: true, wrap: true },
  { field: 'categoria', label: 'Categoria', sort: (a, b) => byText(categoriaDe(a), categoriaDe(b)), cell: categoriaDe, strong: true },
  { field: 'cargaHoraria', label: 'Carga horária', sort: (a, b) => a.cargaHoraria.localeCompare(b.cargaHoraria), cell: (r) => r.cargaHoraria },
];

/** A única trilha do Multiplicador: a Jornada IJC (a lista dele mostra só ela). */
const JORNADA_IJC: Trilha = {
  id: 'ijc-jornada',
  titulo: 'Jornada IJC · Método IJC de Suporte Familiar para TEA',
  descricao: '26 semanas de encontros, microaulas e formulários para cuidar de quem cuida.',
  categoriaId: 'gestao-e-lideranca',
  cargaHoraria: '60:00:00',
  criadoEm: '2026-11-27',
  imagem: '/images/ijc/capa-jornada.svg',
};
const SO_JORNADA = [JORNADA_IJC];

const VAZIO = {
  categoria: 'Nenhuma trilha nesta categoria.',
  busca: 'Nenhuma trilha encontrada.',
  verTodos: 'Ver todas as trilhas',
};

export const AdminTrilhas: React.FC<{ categoriaId?: string }> = ({ categoriaId }) => {
  const [perfil] = usePerfilAtivo();
  // Vindo do Meu painel (Abrir Gerenciar): abre a Jornada IJC já com o Gerenciar aberto.
  const [pedido] = useState(() => lerPedidoGerenciar());
  const abrirGer = pedido?.aba ?? null;
  const [aberta, setAberta] = useState<Trilha | null>(() => (abrirGer ? JORNADA_IJC : null));
  const equipeIjc = perfil === 'multiplicador' || perfil === 'avaliador' || perfil === 'supervisor';
  const multiplicador = equipeIjc;

  // O Multiplicador abre a trilha na tela com turma e Gerenciar (como no Lector).
  if (multiplicador && aberta) {
    return (
      <div className="mj mj-embutido">
        <button type="button" className="mj-crumb" onClick={() => setAberta(null)}>
          <ChevronLeft size={16} aria-hidden="true" />
          Trilhas
          <span>/</span>
          <strong>{aberta.titulo}</strong>
        </button>
        <TrilhaMultiplicador titulo={aberta.titulo} descricao={aberta.descricao} imagem={aberta.imagem} abrirGerenciar={!!abrirGer} abaInicial={pedido?.aba} foco={pedido?.foco} perfil={PERFIL_JORNADA[perfil as 'multiplicador' | 'avaliador' | 'supervisor']} />
      </div>
    );
  }

  return (
    <ConteudoListagem
      secao="trilhas"
      titulo="Trilhas"
      icone="icon-trails"
      termo="trilha"
      termoPlural="trilhas"
      placeholderBusca="Pesquisar trilhas"
      vazio={VAZIO}
      itens={multiplicador ? SO_JORNADA : TRILHAS}
      categorias={TRILHA_CATEGORIAS}
      categoriaId={multiplicador ? undefined : categoriaId}
      defaultSort="recentes"
      colunas={COLUNAS}
      fileBase="trilhas"
      editLabel="Alterar"
      novoLabel="Nova trilha"
      onAbrir={multiplicador ? setAberta : undefined}
    />
  );
};

export default AdminTrilhas;
