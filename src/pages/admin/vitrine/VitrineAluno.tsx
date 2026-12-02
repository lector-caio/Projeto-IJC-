import React, { useEffect } from 'react';
import { BannerAluno } from './BannerAluno';
import { CartaoAluno } from './CartaoAluno';
import { caminhoExplorar } from './MegaMenuEditor';
import { EstilosCartoes } from './editor/estiloTexto';
import { CabecalhoBloco, Trilho, VitrineRender, blocoVisivel } from './VitrineCanvas';
import { HeroBloco, PesquisaBloco } from './editor/blocos';
import { HtmlBloco } from './editor/BlocoHtml';
import { useVitrines, type Bloco, type BlocoCarrossel, type EstiloCartaoId, type Vitrine } from './vitrineStore';
import './vitrine.css';

/**
 * Vitrine do admin vista pelo aluno (página principal, src/App.tsx), aberta pelo menu Explorar.
 * É a mesma renderização do editor imersivo, sem nenhum controle de edição:
 * capa, banner e busca de ponta a ponta, carrosséis com os cartões do aluno (clicáveis) e as demais seções.
 */

function CarrosselAluno({ b, estiloPadrao }: { b: BlocoCarrossel; estiloPadrao: EstiloCartaoId }) {
  const estilo = b.estilo === 'padrao' ? estiloPadrao : b.estilo;
  return (
    <div className="vt-car">
      <EstilosCartoes blocoId={b.id} estilos={b.estilos} />
      <CabecalhoBloco b={b} campoTitulo="Título do carrossel" campoDesc="Descrição do carrossel" />
      <Trilho rotulo={b.titulo || 'Carrossel'}>
        {b.itens.map((it) => (
          <CartaoAluno key={it.uid} item={it} estilo={estilo} interativo />
        ))}
      </Trilho>
    </div>
  );
}

export function VitrineAluno({ id, onVoltar, onAparencia }: { id: string; onVoltar: () => void; onAparencia?: (a: Vitrine['navbar']) => void }) {
  const lista = useVitrines();
  const v = lista.find((x) => x.id === id);
  const nav = v?.navbar;
  // A barra superior do aluno usa a cor e a logo desta vitrine enquanto ela está aberta.
  useEffect(() => {
    onAparencia?.(nav);
    return () => onAparencia?.(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav?.fundo, nav?.texto, nav?.destaque, nav?.logo]);

  if (!v) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#041433]">Vitrine não encontrada</h1>
        <p className="mt-2 text-slate-500">Ela pode ter sido removida do Explorar.</p>
        <button type="button" onClick={onVoltar} className="mt-6 px-5 py-2.5 rounded-full bg-brand-primary text-white text-sm font-semibold">
          Voltar para a vitrine principal
        </button>
      </div>
    );
  }

  const trilha = caminhoExplorar(lista, v);
  const trocar = (b: Bloco) => {
    if (!blocoVisivel(b)) return undefined;
    if (b.tipo === 'hero') return { largo: true, conteudo: <HeroBloco b={b} /> };
    if (b.tipo === 'pesquisa') return { largo: true, conteudo: <PesquisaBloco b={b} /> };
    if (b.tipo === 'banner') return { largo: true, conteudo: <BannerAluno b={b} /> };
    if (b.tipo === 'carrossel') return { conteudo: <CarrosselAluno b={b} estiloPadrao={v.estiloPadrao} /> };
    if (b.tipo === 'html') return { largo: b.largura === 'tela', conteudo: <HtmlBloco b={b} /> };
    return undefined;
  };
  return (
    <>
      <div className="bg-white border-b border-slate-200/70">
        <div className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-3">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
            {trilha.map((t, i) => (
              <React.Fragment key={`${t}-${i}`}>
                {i > 0 && <span className="text-slate-400">›</span>}
                <span className={`text-sm ${i === trilha.length - 1 ? 'font-semibold text-brand-primary' : 'text-slate-500'}`}>{t}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      <div className="va">
        <VitrineRender vitrine={v} trocarBloco={trocar} />
      </div>
    </>
  );
}

export default VitrineAluno;
