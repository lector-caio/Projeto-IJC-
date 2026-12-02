import React, { useRef, useState } from 'react';
import { ChevronLeft, ImagePlus, X } from 'lucide-react';
import { prepareImage } from '../adminUi';
import type { ProporcaoBanner } from './vitrineStore';

/**
 * Etapa "Banner" do modal Adicionar componente (minimalista):
 * a proporção é escolhida numa fileira de chips e a própria área da imagem mostra
 * o formato escolhido — ela é ao mesmo tempo o envio e a pré-visualização.
 */

export interface ConfigBanner {
  proporcao: ProporcaoBanner;
  imagem: string;
  alt: string;
}

const DIMENSOES: { id: ProporcaoBanner; nome: string }[] = [
  { id: '6:1', nome: 'Ultra-wide' },
  { id: '3:1', nome: 'Panorâmico' },
  { id: '21:9', nome: 'Cinematográfico' },
  { id: '16:9', nome: 'Widescreen' },
  { id: '4:3', nome: 'Clássico' },
  { id: '1:1', nome: 'Quadrado' },
  { id: '3:4', nome: 'Retrato' },
  { id: '9:16', nome: 'Vertical' },
  { id: '9:21', nome: 'Ultra-vertical' },
];

const TIPOS_ACEITOS = /^image\/(png|jpe?g|webp)$/i;
const TAMANHO_MAX = 20 * 1024 * 1024;
/** Altura máxima da área de imagem no modal. */
const ALTURA_AREA = 240;

const razao = (p: ProporcaoBanner) => {
  const [w, h] = p.split(':').map(Number);
  return w / h;
};

export function ConfigurarBanner({ onVoltar, onFechar, onAdicionar }: { onVoltar: () => void; onFechar: () => void; onAdicionar: (c: ConfigBanner) => void }) {
  const [proporcao, setProporcao] = useState('3:1') as [ProporcaoBanner, (p: ProporcaoBanner) => void];
  const [imagem, setImagem] = useState('') as [string, (s: string) => void];
  const [nomeArquivo, setNomeArquivo] = useState('') as [string, (s: string) => void];
  const [erro, setErro] = useState('') as [string, (s: string) => void];
  const [ocupado, setOcupado] = useState(false) as [boolean, (b: boolean) => void];
  const [arrastando, setArrastando] = useState(false) as [boolean, (b: boolean) => void];
  const inputRef = useRef(null) as { current: HTMLInputElement | null };
  const refs = useRef([]) as { current: (HTMLButtonElement | null)[] };

  const carregar = async (f: File | undefined) => {
    if (!f) return;
    setErro('');
    if (!TIPOS_ACEITOS.test(f.type)) {
      setErro('Use uma imagem PNG, JPG ou WEBP.');
      return;
    }
    if (f.size > TAMANHO_MAX) {
      setErro('A imagem passa de 20MB.');
      return;
    }
    setOcupado(true);
    try {
      // Reduz para caber no armazenamento da vitrine sem perda visível.
      setImagem(await prepareImage(f, 2400, 900 * 1024));
      setNomeArquivo(f.name);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível carregar a imagem.');
    } finally {
      setOcupado(false);
    }
  };

  const moverSel = (i: number, dir: number) => {
    const n = (i + dir + DIMENSOES.length) % DIMENSOES.length;
    setProporcao(DIMENSOES[n].id);
    refs.current[n]?.focus();
  };

  const r = razao(proporcao);
  const nome = DIMENSOES.find((d) => d.id === proporcao)?.nome;

  return (
    <>
      <header className="ma-head">
        <button type="button" className="ma-x" onClick={onVoltar} aria-label="Voltar para os componentes">
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <h2 id="ma-titulo" className="ma-titulo">Banner</h2>
        <button type="button" className="ma-x" onClick={onFechar} aria-label="Fechar">
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="cb-corpo">
        <div className="cb-linha">
          <span className="cb-rotulo" id="cb-dim">Proporção</span>
          <span className="cb-nome">{nome}</span>
        </div>
        <div className="cb-chips" role="radiogroup" aria-labelledby="cb-dim">
          {DIMENSOES.map((d, i) => {
            const on = d.id === proporcao;
            return (
              <button
                key={d.id}
                ref={(el: HTMLButtonElement | null) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`${d.id} ${d.nome}`}
                title={d.nome}
                tabIndex={on ? 0 : -1}
                className={`cb-chip${on ? ' is-on' : ''}`}
                onClick={() => setProporcao(d.id)}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    moverSel(i, 1);
                  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    moverSel(i, -1);
                  }
                }}
              >
                {d.id}
              </button>
            );
          })}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="adm-sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            carregar(f);
          }}
        />
        <div className="cb-palco">
          <button
            type="button"
            className={`cb-area${arrastando ? ' is-over' : ''}${imagem ? ' has-img' : ''}`}
            style={{ aspectRatio: `${r}`, width: `min(100%, ${Math.round(ALTURA_AREA * r)}px)` }}
            onClick={() => inputRef.current?.click()}
            disabled={ocupado}
            aria-label={imagem ? `Trocar imagem (${nomeArquivo})` : 'Escolher imagem do banner'}
            onDragOver={(e: React.DragEvent) => {
              e.preventDefault();
              setArrastando(true);
            }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e: React.DragEvent) => {
              e.preventDefault();
              setArrastando(false);
              carregar(e.dataTransfer.files?.[0]);
            }}
          >
            {imagem ? (
              <>
                <img src={imagem} alt="" />
                <span className="cb-trocar">Trocar imagem</span>
              </>
            ) : (
              <span className="cb-vazio">
                <ImagePlus size={20} aria-hidden="true" />
                <span>{ocupado ? 'Carregando…' : 'Arraste ou clique para enviar'}</span>
              </span>
            )}
          </button>
        </div>
        {erro && (
          <p className="cb-erro" role="alert">
            {erro}
          </p>
        )}
      </div>

      <footer className="cb-rodape">
        <span className="cb-dica">PNG, JPG ou WEBP · até 20MB</span>
        <span className="cb-botoes">
          <button type="button" className="cb-btn is-ghost" onClick={onFechar}>
            Cancelar
          </button>
          <button
            type="button"
            className="cb-btn is-primary"
            disabled={!imagem || ocupado}
            onClick={() => onAdicionar({ proporcao, imagem, alt: nomeArquivo.replace(/\.[^.]+$/, '') })}
          >
            Adicionar
          </button>
        </span>
      </footer>
    </>
  );
}

export default ConfigurarBanner;
