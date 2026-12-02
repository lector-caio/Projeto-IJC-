import React, { Suspense, lazy } from 'react';
import type { ItemCarrossel } from './contrato';
import { ESTILOS_CARTAO, type EstiloCartaoId } from './vitrineStore';

/**
 * O MESMO cartão da vitrine do aluno (src/App.tsx → ContentCard), usado nos carrosséis do editor
 * e na pré-visualização do modal do carrossel. Carregado sob demanda (vem no pedaço do App, já
 * baixado pela barra do aluno). No editor o clique fica neutralizado; para o aluno (`interativo`), abre a inscrição.
 */

const ContentCard = lazy(() => import('../../../App').then((m) => ({ default: m.ContentCard })));

/** Estilo do editor → variante do cartão do aluno. */
const VARIANTE: Record<string, string> = Object.fromEntries(ESTILOS_CARTAO.map((e) => [e.id, e.variante]));

const COR_TIPO: Record<string, [string, string]> = {
  treinamento: ['#0F294E', '#1F4FD1'],
  trilha: ['#0F294E', '#0E7490'],
  video: ['#3B0764', '#7C3AED'],
  documento: ['#14532D', '#16A34A'],
  gravacao: ['#7F1D1D', '#E11D48'],
  'minha-area': ['#0F294E', '#F66B0A'],
};

/** Capa padrão (SVG) para conteúdos sem imagem: gradiente da cor do tipo com a inicial. */
function capaPadrao(item: ItemCarrossel): string {
  const [a, b] = COR_TIPO[item.tipo] ?? COR_TIPO.treinamento;
  const letra = (item.titulo.trim()[0] || '?').toUpperCase().replace(/[<&>"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 288"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="560" height="288" fill="url(#g)"/><text x="280" y="176" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="120" font-weight="700" fill="rgba(255,255,255,.9)">${letra}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** "hh:mm:ss" → "01h30min" (formato do cartão do aluno). */
function duracao(hhmmss?: string): string | undefined {
  if (!hhmmss) return undefined;
  const [h = '0', m = '0'] = hhmmss.split(':');
  return `${String(Number(h) || 0).padStart(2, '0')}h${String(Number(m) || 0).padStart(2, '0')}min`;
}

const preco = (v?: number) => (v && v > 0 ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Gratuito');

export function paraCartaoAluno(item: ItemCarrossel) {
  return {
    id: item.uid,
    title: item.titulo,
    description: item.descricao ?? '',
    type: item.tipo === 'trilha' ? ('TRAIL' as const) : item.tipo === 'gravacao' ? ('RECORD' as const) : ('COURSE' as const),
    thumb: item.imagem || capaPadrao(item),
    duration: duracao(item.cargaHoraria),
    progress: 0,
    grade: 0,
    // Gratuito com "Esconder gratuito nas miniaturas": sem o selo de preço.
    price: !(item.preco && item.preco > 0) && item.esconderGratuito ? '' : preco(item.preco),
    authors: item.autor || 'Equipe Lector',
  };
}

export function CartaoAluno({ item, estilo, interativo }: { item: ItemCarrossel; estilo: EstiloCartaoId; key?: string; interativo?: boolean }) {
  return (
    <div
      className="vca"
      onClickCapture={
        interativo
          ? undefined
          : (e: React.MouseEvent) => {
              // No editor o cartão não abre a inscrição.
              e.preventDefault();
              e.stopPropagation();
            }
      }
    >
      <Suspense fallback={<div className="vca-ph" aria-hidden="true" />}>
        <ContentCard item={paraCartaoAluno(item)} variant={VARIANTE[estilo] ?? 'completo-5'} />
      </Suspense>
    </div>
  );
}

export default CartaoAluno;
