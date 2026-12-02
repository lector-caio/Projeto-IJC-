import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { CartaoAluno } from './CartaoAluno';
import { CabecalhoBloco, Trilho, type EditarTexto } from './VitrineCanvas';
import type { BlocoCarrossel, EstiloCartaoId } from './vitrineStore';
import { useImagemEditavel } from './editor/blocos';
import type { ItemCarrossel } from './contrato';
import { CHAVE_CARTAO, EstilosCartoes, caminhoNoCartao, useEstiloTexto } from './editor/estiloTexto';

/**
 * Carrossel no editor imersivo, com os MESMOS cartões da vitrine do aluno e tudo editável no lugar:
 * dois cliques no título/descrição editam o texto, arrastar um cartão muda a ordem, o "×" remove e o
 * último cartão abre a escolha de conteúdos. Dois cliques na imagem de um cartão (ou soltar um arquivo
 * em cima dele) trocam a imagem só neste carrossel.
 */

export interface EdCarrossel {
  mover: (de: number, para: number) => void;
  remover: (uid: string) => void;
  adicionar: () => void;
  /** Troca a imagem do cartão (só neste carrossel). */
  imagem: (uid: string, url: string) => void;
}

/** Imagem do cartão: dois cliques na imagem abrem o arquivo; soltar uma imagem em cima troca. */
function ImagemDoCartao({ item, ed, children }: { key?: string; item: ItemCarrossel; ed: EdCarrossel; children: (p: { alvo: Record<string, unknown>; arrastando: boolean }) => React.ReactNode }) {
  const img = useImagemEditavel((url) => ed.imagem(item.uid, url));
  const alvo = img.alvo as { onDoubleClick?: (e: React.MouseEvent) => void; onDragOver?: (e: React.DragEvent) => void; onDragLeave?: (e: React.DragEvent) => void; onDrop?: (e: React.DragEvent) => void };
  return (
    <>
      {children({
        arrastando: img.arrastando,
        alvo: {
          ...alvo,
          onDoubleClick: (e: React.MouseEvent) => {
            // A imagem fica sob camadas (degradê, selos): vale o clique dentro da área dela.
            const foto = (e.currentTarget as HTMLElement).querySelector('.vca img');
            const r = foto?.getBoundingClientRect();
            if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
              e.preventDefault();
              alvo.onDoubleClick?.(e);
            }
          },
        },
      })}
      {img.input}
    </>
  );
}

export function CarrosselEditor({ b, estiloPadrao, editarTexto, ed }: { b: BlocoCarrossel; estiloPadrao: EstiloCartaoId; editarTexto?: EditarTexto; ed: EdCarrossel }) {
  const estilo = b.estilo === 'padrao' ? estiloPadrao : b.estilo;
  const [arrasto, setArrasto] = useState(null) as [{ de: number; para: number } | null, (a: { de: number; para: number } | null) => void];
  const ctx = useEstiloTexto();
  /** Um clique num texto do cartão o seleciona: o estilo vale para o mesmo texto em todos os cartões. */
  const selecionarNoCartao = (e: React.MouseEvent) => {
    if (!ctx?.selecionar) return;
    const alvo = e.target as Element;
    const cartao = alvo.closest('.vca');
    if (!cartao) return;
    let el: Element | null = alvo;
    while (el && el !== cartao && !Array.from(el.childNodes).some((n) => n.nodeType === 3 && !!n.textContent?.trim())) el = el.parentElement;
    if (!el || el === cartao) return;
    const caminho = caminhoNoCartao(el, cartao);
    if (caminho) ctx.selecionar(CHAVE_CARTAO + caminho, el as HTMLElement);
  };

  return (
    <div className="vt-car" onClickCapture={selecionarNoCartao}>
      <EstilosCartoes blocoId={b.id} estilos={b.estilos} />
      <CabecalhoBloco b={b} editarTexto={editarTexto} campoTitulo="Título do carrossel" campoDesc="Descrição do carrossel" />
      <Trilho rotulo={b.titulo || 'Carrossel'}>
        {b.itens.map((it, i) => {
          const alvoAntes = !!arrasto && arrasto.de !== i && arrasto.para === i;
          const alvoDepois = !!arrasto && arrasto.para === i + 1 && i === b.itens.length - 1 && arrasto.de !== i;
          return (
            <ImagemDoCartao key={it.uid} item={it} ed={ed}>
            {({ alvo, arrastando }) => {
              const arq = alvo as { onDoubleClick: (e: React.MouseEvent) => void; onDragOver: (e: React.DragEvent) => void; onDragLeave: (e: React.DragEvent) => void; onDrop: (e: React.DragEvent) => void };
              return (
            <div
              className={`ed-cartao ed-item${arrasto?.de === i ? ' is-arrastando' : ''}${alvoAntes ? ' is-antes' : ''}${alvoDepois ? ' is-depois' : ''}${arrastando ? ' is-soltar' : ''}`}
              draggable
              title="Arraste para mudar a ordem · dois cliques na imagem para trocar"
              onDoubleClick={arq.onDoubleClick}
              onDragLeave={arq.onDragLeave}
              onDragStart={(e: React.DragEvent) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', it.uid);
                setArrasto({ de: i, para: i });
              }}
              onDragOver={(e: React.DragEvent) => {
                if (!arrasto) return arq.onDragOver(e);
                e.preventDefault();
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                const para = e.clientX < r.left + r.width / 2 ? i : i + 1;
                if (para !== arrasto.para) setArrasto({ ...arrasto, para });
              }}
              onDrop={(e: React.DragEvent) => {
                if (!arrasto && e.dataTransfer.files?.length) return arq.onDrop(e);
                e.preventDefault();
                if (arrasto) {
                  const para = arrasto.para > arrasto.de ? arrasto.para - 1 : arrasto.para;
                  if (para !== arrasto.de) ed.mover(arrasto.de, para);
                }
                setArrasto(null);
              }}
              onDragEnd={() => setArrasto(null)}
            >
              <CartaoAluno item={it} estilo={estilo} />
              <button type="button" className="ed-x" aria-label={`Remover ${it.titulo} do carrossel`} title="Remover do carrossel" onClick={() => ed.remover(it.uid)}>
                <X size={14} aria-hidden="true" />
              </button>
            </div>
              );
            }}
            </ImagemDoCartao>
          );
        })}
        <button type="button" className="vt-card-add is-aluno" aria-haspopup="dialog" onClick={ed.adicionar}>
          <span className="vt-card-add-ico" aria-hidden="true">
            <Plus size={22} />
          </span>
          <span>{b.itens.length ? 'Adicionar conteúdo' : 'Escolher conteúdos'}</span>
        </button>
      </Trilho>
    </div>
  );
}

export default CarrosselEditor;
