import React, { useRef, useState } from 'react';
import { ChevronRight, CodeXml, Crop, ImagePlus, Plus, TextAlignCenter, TextAlignStart, Trash2 } from 'lucide-react';
import { chaveImagemSlide } from '../BannerAluno';
import { MiniEstilo } from '../CartaoConteudo';
import { novoId } from '../contrato';
import {
  DIAGNOSTICOS,
  ESTILOS_CARTAO,
  GRUPOS_ESTILO,
  diagnosticosDoTipo,
  estiloPorId,
  isDiagnostico,
  type Bloco,
  type BlocoBanner,
  type CorChamada,
  type EstiloCartaoId,
  type ProporcaoBanner,
  type TipoDiagnostico,
  type Vitrine,
} from '../vitrineStore';
import { Amostras, Botao, Campo, Grupo, Linha, LinhaChave, LinhaCor, Segmento, Deslizante, normalizarCor } from './ApUi';
import { useAjusteImagem } from './AjusteImagem';
import { chaveImagemCapa, useImagemEditavel } from './blocos';

/**
 * Conteúdo da folha "Ajustes" de uma seção: só as opções daquele tipo, em grupos curtos.
 * Textos continuam sendo editados na própria vitrine (dois cliques); aqui ficam layout, cores e itens.
 */

type Set = (patch: Partial<Bloco>, chave?: string) => void;

const ALINHAMENTO = [
  { valor: 'esquerda' as const, rotulo: 'À esquerda', Icone: TextAlignStart, soIcone: true },
  { valor: 'centro' as const, rotulo: 'Centralizado', Icone: TextAlignCenter, soIcone: true },
];

const CORES_CHAMADA: { valor: CorChamada; nome: string; fundo: string }[] = [
  { valor: 'laranja', nome: 'Laranja', fundo: 'linear-gradient(135deg,#ff8a2a,#c2410c)' },
  { valor: 'azul', nome: 'Azul', fundo: 'linear-gradient(135deg,#3b82f6,#1e3a8a)' },
  { valor: 'navy', nome: 'Azul-marinho', fundo: 'linear-gradient(135deg,#1b3d6e,#041433)' },
  { valor: 'roxo', nome: 'Roxo', fundo: 'linear-gradient(135deg,#a78bfa,#4c1d95)' },
  { valor: 'verde', nome: 'Verde', fundo: 'linear-gradient(135deg,#34d399,#065f46)' },
];

const PROPORCOES: { valor: 'padrao' | ProporcaoBanner; rotulo: string }[] = [
  { valor: 'padrao', rotulo: 'Padrão' },
  { valor: '6:1', rotulo: '6:1' },
  { valor: '3:1', rotulo: '3:1' },
  { valor: '21:9', rotulo: '21:9' },
  { valor: '16:9', rotulo: '16:9' },
];

const TIPOS_DIAG: { valor: TipoDiagnostico; rotulo: string }[] = [
  { valor: 'diagnosticos', rotulo: 'Gerais' },
  { valor: 'diagnosticos-conhecimento', rotulo: 'Conhecimento' },
  { valor: 'diagnosticos-nr1', rotulo: 'NR-1' },
];

/** Linha que abre o recorte da imagem (fecha a folha e entra no modo de ajuste na vitrine). */
function LinhaRecortar({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="ap-linha ap-linha-bt" onClick={onClick}>
      <span className="ap-linha-bt-r">
        <Crop size={15} aria-hidden="true" />
        Recortar e posicionar
      </span>
      <ChevronRight size={15} aria-hidden="true" />
    </button>
  );
}

function AjustesBanner({ b, set }: { b: BlocoBanner; set: Set }) {
  const aj = useAjusteImagem();
  const alvo = useRef('novo') as { current: number | 'novo' };
  const img = useImagemEditavel((url) => {
    const i = alvo.current;
    if (i === 'novo') {
      const vazio = b.slides.length === 1 && !b.slides[0].imagem && !b.slides[0].titulo && !b.slides[0].texto;
      const novo = { id: novoId('sl'), imagem: url, alt: '' };
      set({ slides: vazio ? [{ ...b.slides[0], imagem: url, ajuste: undefined }] : [...b.slides, novo] } as Partial<Bloco>);
    } else {
      set({ slides: b.slides.map((s, k) => (k === i ? { ...s, imagem: url, ajuste: undefined } : s)) } as Partial<Bloco>);
    }
  });
  const escolher = (i: number | 'novo') => {
    alvo.current = i;
    img.abrir();
  };
  return (
    <>
      <Grupo titulo="Slides" rodape="Com link, o aluno clica no slide para abrir. Arraste uma imagem para cima do banner para trocá-la; dois cliques nela abrem o recorte.">
        {b.slides.map((s, i) => (
          <div key={s.id} className="ap-slide">
            <button type="button" className="ap-slide-img" aria-label={`Trocar a imagem do slide ${i + 1}`} title="Trocar imagem" onClick={() => escolher(i)}>
              {s.imagem ? <img src={s.imagem} alt="" /> : <ImagePlus size={16} aria-hidden="true" />}
            </button>
            <Campo valor={s.link ?? ''} rotulo={`Link do slide ${i + 1}`} placeholder="Link: https://… ou /trilhas" onChange={(v) => set({ slides: b.slides.map((x, k) => (k === i ? { ...x, link: v } : x)) } as Partial<Bloco>, `sl-link-${s.id}`)} />
            <button type="button" className="ap-icobt" aria-label={`Recortar e posicionar a imagem do slide ${i + 1}`} title="Recortar e posicionar" disabled={!s.imagem} onClick={() => aj.iniciar(chaveImagemSlide(b, s))}>
              <Crop size={15} aria-hidden="true" />
            </button>
            <button type="button" className="ap-icobt is-perigo" aria-label={`Remover o slide ${i + 1}`} title="Remover" disabled={b.slides.length === 1} onClick={() => set({ slides: b.slides.filter((x) => x.id !== s.id) } as Partial<Bloco>)}>
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        ))}
        <div className="ap-linha">
          <Botao variante="texto" Icone={Plus} onClick={() => escolher('novo')}>
            Adicionar slide
          </Botao>
        </div>
      </Grupo>
      <Grupo titulo="Formato">
        <Linha rotulo="Proporção" coluna>
          <Segmento largo rotulo="Proporção" valor={b.proporcao ?? 'padrao'} opcoes={PROPORCOES} onChange={(v) => set({ proporcao: v === 'padrao' ? undefined : v } as Partial<Bloco>)} />
        </Linha>
        <LinhaChave rotulo="Troca automática" ligado={b.autoplay} onChange={(v) => set({ autoplay: v } as Partial<Bloco>)} />
      </Grupo>
      {img.input}
    </>
  );
}

export function Ajustes({ b, vitrine, set, onEditarCodigo }: { b: Bloco; vitrine: Vitrine; set: Set; onEditarCodigo?: () => void }) {
  const aj = useAjusteImagem();
  const [corCartao, setCorCartao] = useState(null) as ['fundo' | 'borda' | null, (v: 'fundo' | 'borda' | null) => void];
  const imgCapa = useImagemEditavel(b.tipo === 'hero' ? (url) => set({ imagem: url, ajusteImagem: undefined } as Partial<Bloco>) : undefined);

  if (b.tipo === 'hero') {
    return (
      <>
        <Grupo titulo="Imagem">
          <div className="ap-linha is-coluna">
            <button type="button" className="ap-capa" onClick={imgCapa.abrir} aria-label="Trocar imagem">
              {b.imagem ? <img src={b.imagem} alt="" /> : <ImagePlus size={20} aria-hidden="true" />}
              <span>{b.imagem ? 'Trocar imagem' : 'Escolher imagem'}</span>
            </button>
          </div>
          {b.imagem && <LinhaRecortar onClick={() => aj.iniciar(chaveImagemCapa(b))} />}
          <Linha rotulo="Posição">
            <Segmento rotulo="Posição da imagem" valor={b.layout} opcoes={[{ valor: 'lado', rotulo: 'Ao lado' }, { valor: 'fundo', rotulo: 'De fundo' }]} onChange={(v) => set({ layout: v } as Partial<Bloco>)} />
          </Linha>
          {b.layout === 'fundo' && (
            <Linha rotulo="Escurecer" coluna>
              <Deslizante rotulo="Escurecer a imagem" valor={b.escurecer} min={0} max={85} sufixo="%" onChange={(v) => set({ escurecer: v } as Partial<Bloco>, 'escurecer')} />
            </Linha>
          )}
          {b.imagem && (
            <div className="ap-linha">
              <Botao variante="perigo" onClick={() => set({ imagem: undefined, ajusteImagem: undefined } as Partial<Bloco>)}>
                Remover imagem
              </Botao>
            </div>
          )}
        </Grupo>
        <Grupo titulo="Layout">
          <Linha rotulo="Alinhamento">
            <Segmento rotulo="Alinhamento" valor={b.alinhamento} opcoes={ALINHAMENTO} onChange={(v) => set({ alinhamento: v } as Partial<Bloco>)} />
          </Linha>
          <Linha rotulo="Altura">
            <Segmento rotulo="Altura" valor={b.altura} opcoes={[{ valor: 'media', rotulo: 'Média' }, { valor: 'alta', rotulo: 'Alta' }, { valor: 'tela', rotulo: 'Tela' }]} onChange={(v) => set({ altura: v } as Partial<Bloco>)} />
          </Linha>
        </Grupo>
        <Grupo titulo="Elementos" rodape="Selecione uma palavra do título para destacá-la com outra cor (ou degradê).">
          <LinhaChave rotulo="Selo" ligado={!!b.selo} onChange={(v) => set({ selo: v ? 'Novo' : '' } as Partial<Bloco>)} />
          <LinhaChave rotulo="Botão" ligado={!!b.botao} onChange={(v) => set({ botao: v ? 'Começar agora' : '' } as Partial<Bloco>)} />
          {!!b.botao && (
            <Linha rotulo="Link do botão" coluna>
              <Campo valor={b.link} rotulo="Link do botão" placeholder="https://… ou /trilhas" onChange={(v) => set({ link: v } as Partial<Bloco>, 'link')} />
            </Linha>
          )}
          <LinhaChave rotulo="Link secundário" ligado={!!b.botao2} onChange={(v) => set({ botao2: v ? 'Saiba mais' : '' } as Partial<Bloco>)} />
        </Grupo>
        {imgCapa.input}
      </>
    );
  }

  if (b.tipo === 'banner') return <AjustesBanner b={b} set={set} />;

  if (b.tipo === 'html') {
    return (
      <>
        <Grupo rodape="Dois cliques num texto da seção editam ali mesmo. Scripts e eventos não são aceitos.">
          <button type="button" className="ap-linha ap-linha-bt" onClick={onEditarCodigo}>
            <span className="ap-linha-bt-r">
              <CodeXml size={15} aria-hidden="true" />
              Editar HTML e CSS
            </span>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </Grupo>
        <Grupo>
          <Linha rotulo="Largura">
            <Segmento rotulo="Largura da seção" valor={b.largura} opcoes={[{ valor: 'conteudo', rotulo: 'Conteúdo' }, { valor: 'tela', rotulo: 'Tela inteira' }]} onChange={(v) => set({ largura: v } as Partial<Bloco>)} />
          </Linha>
        </Grupo>
      </>
    );
  }

  if (b.tipo === 'carrossel') {
    const padrao = estiloPorId(vitrine.estiloPadrao);
    // Fundo atual: o escolhido, ou o que o primeiro cartão tem hoje.
    const raizCartao = typeof document !== 'undefined' ? document.querySelector(`[data-bloco="${b.id}"] .vca > *`) : null;
    const csCartao = raizCartao ? getComputedStyle(raizCartao) : null;
    const bordaCartoes = b.estilos?.cartoes?.borda || (csCartao ? normalizarCor(csCartao.borderTopColor) : null) || '#E2E8F0';
    const setCartoes = (patch: { fundo?: string; borda?: string }, chave?: string) => set({ estilos: { ...b.estilos, cartoes: { ...b.estilos?.cartoes, ...patch } } } as Partial<Bloco>, chave);
    const fundoCartoes = b.estilos?.cartoes?.fundo || (raizCartao && getComputedStyle(raizCartao).backgroundColor !== 'rgba(0, 0, 0, 0)' ? normalizarCor(getComputedStyle(raizCartao).backgroundColor) : null) || '#FFFFFF';
    const opcao = (valor: EstiloCartaoId | 'padrao', nome: string, estilo: EstiloCartaoId) => {
      const on = b.estilo === valor;
      return (
        <button key={valor} type="button" role="radio" aria-checked={on} className={`ap-estilo${on ? ' is-on' : ''}`} onClick={() => set({ estilo: valor } as Partial<Bloco>)}>
          <span className="ap-estilo-mini" aria-hidden="true">
            <MiniEstilo estilo={estilo} />
          </span>
          <span className="ap-estilo-n">{nome}</span>
        </button>
      );
    };
    return (
      <>
        <div className="ap-car-topo">
        <Grupo titulo="Mostrar" rodape="Dois cliques no título ou na descrição editam o texto. Arraste os cartões para mudar a ordem.">
          <LinhaChave rotulo="Título" ligado={b.mostrarTitulo} onChange={(v) => set({ mostrarTitulo: v } as Partial<Bloco>)} />
          <LinhaChave rotulo="Descrição" ligado={b.mostrarDescricao} onChange={(v) => set({ mostrarDescricao: v, descricao: v && !b.descricao.trim() ? 'Uma frase sobre os conteúdos deste carrossel.' : b.descricao } as Partial<Bloco>)} />
        </Grupo>
        <Grupo titulo="Cor dos cartões">
          <LinhaCor rotulo="Fundo" valor={fundoCartoes} aberto={corCartao === 'fundo'} onAlternar={() => setCorCartao(corCartao === 'fundo' ? null : 'fundo')} onChange={(hex) => setCartoes({ fundo: hex }, 'cartoes-fundo')} />
          <LinhaCor rotulo="Borda" valor={bordaCartoes} aberto={corCartao === 'borda'} onAlternar={() => setCorCartao(corCartao === 'borda' ? null : 'borda')} onChange={(hex) => setCartoes({ borda: hex }, 'cartoes-borda')} />
          {(b.estilos?.cartoes?.fundo || b.estilos?.cartoes?.borda) && (
            <button
              type="button"
              className="ap-linha ap-linha-acao"
              onClick={() => {
                setCorCartao(null);
                setCartoes({ fundo: undefined, borda: undefined });
              }}
            >
              Restaurar as cores originais
            </button>
          )}
        </Grupo>
        </div>
        <Grupo titulo="Cartões">
          <div className="ap-estilos" role="radiogroup" aria-label="Estilo dos cartões">
            {opcao('padrao', `Padrão (${padrao.grupo} · ${padrao.nome})`, vitrine.estiloPadrao)}
            {GRUPOS_ESTILO.map((g) => (
              <React.Fragment key={g}>
                <span className="ap-estilos-t">{g}</span>
                {ESTILOS_CARTAO.filter((e) => e.grupo === g).map((e) => opcao(e.id, e.nome, e.id))}
              </React.Fragment>
            ))}
          </div>
        </Grupo>
      </>
    );
  }

  if (isDiagnostico(b)) {
    const lista = diagnosticosDoTipo(b.tipo);
    return (
      <>
        <Grupo titulo="Tipo">
          <div className="ap-linha is-coluna">
            <Segmento
              largo
              rotulo="Tipo de diagnóstico"
              valor={b.tipo}
              opcoes={TIPOS_DIAG}
              onChange={(t) => set({ tipo: t, selecionados: diagnosticosDoTipo(t).map((d) => d.id) } as Partial<Bloco>)}
            />
          </div>
        </Grupo>
        <Grupo titulo="Diagnósticos">
          {lista.map((d) => (
            <LinhaChave
              key={d.id}
              rotulo={d.titulo}
              ligado={b.selecionados.includes(d.id)}
              onChange={(v) => set({ selecionados: v ? DIAGNOSTICOS.filter((x) => x.tipo === b.tipo && (b.selecionados.includes(x.id) || x.id === d.id)).map((x) => x.id) : b.selecionados.filter((x) => x !== d.id) } as Partial<Bloco>)}
            />
          ))}
        </Grupo>
        <Grupo>
          <LinhaChave rotulo="Mostrar título" ligado={b.mostrarTitulo} onChange={(v) => set({ mostrarTitulo: v } as Partial<Bloco>)} />
        </Grupo>
      </>
    );
  }

  if (b.tipo === 'pesquisa') {
    return (
      <>
        <Grupo rodape="Dois cliques editam os textos. Selecione uma palavra do título para destacá-la com outra cor.">
          <Linha rotulo="Fundo">
            <Segmento rotulo="Fundo" valor={b.fundo ?? 'claro'} opcoes={[{ valor: 'claro', rotulo: 'Claro' }, { valor: 'tema', rotulo: 'Da vitrine' }]} onChange={(v) => set({ fundo: v } as Partial<Bloco>)} />
          </Linha>
        </Grupo>
      </>
    );
  }

  if (b.tipo === 'richtext') {
    return (
      <Grupo rodape="Dois cliques no texto para escrever e formatar.">
        <Linha rotulo="Alinhamento">
          <Segmento rotulo="Alinhamento" valor={b.alinhamento ?? 'esquerda'} opcoes={ALINHAMENTO} onChange={(v) => set({ alinhamento: v } as Partial<Bloco>)} />
        </Linha>
        <Linha rotulo="Largura">
          <Segmento rotulo="Largura" valor={b.largura ?? 'estreita'} opcoes={[{ valor: 'estreita', rotulo: 'Estreita' }, { valor: 'larga', rotulo: 'Larga' }]} onChange={(v) => set({ largura: v } as Partial<Bloco>)} />
        </Linha>
        <Linha rotulo="Fundo">
          <Segmento rotulo="Fundo" valor={b.fundo ?? 'nenhum'} opcoes={[{ valor: 'nenhum', rotulo: 'Nenhum' }, { valor: 'cartao', rotulo: 'Cartão' }]} onChange={(v) => set({ fundo: v } as Partial<Bloco>)} />
        </Linha>
      </Grupo>
    );
  }

  if (b.tipo === 'recursos') {
    return (
      <>
        <Grupo>
          <Linha rotulo="Colunas">
            <Segmento rotulo="Colunas" valor={b.colunas} opcoes={[{ valor: 2, rotulo: '2' }, { valor: 3, rotulo: '3' }, { valor: 4, rotulo: '4' }]} onChange={(v) => set({ colunas: v } as Partial<Bloco>)} />
          </Linha>
          <Linha rotulo="Estilo">
            <Segmento rotulo="Estilo" valor={b.estilo} opcoes={[{ valor: 'cartoes', rotulo: 'Cartões' }, { valor: 'simples', rotulo: 'Simples' }]} onChange={(v) => set({ estilo: v } as Partial<Bloco>)} />
          </Linha>
        </Grupo>
        <Grupo rodape="Clique num ícone para trocá-lo. Dois cliques editam os textos.">
          <LinhaChave rotulo="Título" ligado={b.mostrarTitulo} onChange={(v) => set({ mostrarTitulo: v } as Partial<Bloco>)} />
          <LinhaChave rotulo="Subtítulo" ligado={!!b.descricao} onChange={(v) => set({ descricao: v ? 'Uma frase curta que complementa o título.' : '', mostrarTitulo: v || b.mostrarTitulo } as Partial<Bloco>)} />
        </Grupo>
      </>
    );
  }

  if (b.tipo === 'numeros') {
    return (
      <Grupo rodape="Dois cliques num número ou na descrição para editar.">
        <Linha rotulo="Estilo">
          <Segmento rotulo="Estilo" valor={b.estilo} opcoes={[{ valor: 'linha', rotulo: 'Em linha' }, { valor: 'cartoes', rotulo: 'Cartões' }]} onChange={(v) => set({ estilo: v } as Partial<Bloco>)} />
        </Linha>
      </Grupo>
    );
  }

  if (b.tipo === 'chamada') {
    return (
      <>
        <Grupo titulo="Cor">
          <div className="ap-linha is-coluna">
            <Amostras rotulo="Cor da chamada" cores={CORES_CHAMADA} valor={b.cor} onChange={(v) => set({ cor: v as CorChamada } as Partial<Bloco>)} />
          </div>
        </Grupo>
        <Grupo>
          <Linha rotulo="Alinhamento">
            <Segmento rotulo="Alinhamento" valor={b.alinhamento} opcoes={ALINHAMENTO} onChange={(v) => set({ alinhamento: v } as Partial<Bloco>)} />
          </Linha>
          <LinhaChave rotulo="Botão" ligado={!!b.botao} onChange={(v) => set({ botao: v ? 'Saiba mais' : '' } as Partial<Bloco>)} />
          {!!b.botao && (
            <Linha rotulo="Link do botão" coluna>
              <Campo valor={b.link} rotulo="Link do botão" placeholder="https://… ou /trilhas" onChange={(v) => set({ link: v } as Partial<Bloco>, 'link')} />
            </Linha>
          )}
        </Grupo>
      </>
    );
  }

  return null;
}

export default Ajustes;
