import React from 'react';
import { Clock } from 'lucide-react';
import { formatPreco } from '../conteudoData';
import { TIPO_META, type ItemCarrossel } from './contrato';
import { cargaCurta, estiloPorId, progressoExemplo, type EstiloCartaoId } from './vitrineStore';
import { TipoIcone, VtImg } from './vitrineUi';

/**
 * Cartão de conteúdo da vitrine nos estilos do Lector Live:
 * - Simples (sem imagem): ícone + selo do tipo + título + autor, com variações de carga horária,
 *   progresso/aproveitamento, círculo de % e preço;
 * - Completo: imagem grande + título + autor + preço;
 * - Avançado: imagem + título + autor + descrição + carga + selo + preço + barras + círculo.
 * Cores vêm das variáveis do tema (--vv-*), definidas no contêiner da vitrine.
 * Progresso e aproveitamento são valores de exemplo (estáveis por conteúdo): o aluno vê os dele.
 */

export interface CartaoConteudoProps {
  item: ItemCarrossel;
  estilo: EstiloCartaoId;
  key?: string;
}

function Barra({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className="vt-card-bar">
      <div className="vt-card-bar-top">
        <span>{rotulo}</span>
        <strong>{valor}%</strong>
      </div>
      <div className="vt-card-bar-track" role="presentation">
        <span style={{ width: `${valor}%` }} />
      </div>
    </div>
  );
}

function Circulo({ valor }: { valor: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <span className="vt-card-ring" role="img" aria-label={`${valor}% concluído`}>
      <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
        <circle cx="22" cy="22" r={r} className="vt-card-ring-bg" />
        <circle cx="22" cy="22" r={r} className="vt-card-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - valor / 100)} />
      </svg>
      <span>{valor}%</span>
    </span>
  );
}

function Selo({ item, sobreImagem }: { item: ItemCarrossel; sobreImagem?: boolean }) {
  const meta = TIPO_META[item.tipo];
  return (
    <span className={`vt-card-selo${sobreImagem ? ' is-on-img' : ''}`} style={{ '--vt-tipo': meta.cor } as React.CSSProperties}>
      {sobreImagem && <TipoIcone tipo={item.tipo} size={12} />}
      {meta.plural}
    </span>
  );
}

function Midia({ item }: { item: ItemCarrossel }) {
  const meta = TIPO_META[item.tipo];
  const Icone = meta.Icone;
  return (
    <div className="vt-card-media" style={{ '--vt-tipo': meta.cor } as React.CSSProperties}>
      <VtImg
        src={item.imagem}
        alt=""
        className="vt-card-img"
        fallback={(
          <span className="vt-card-ph" aria-hidden="true">
            <Icone size={30} strokeWidth={1.6} />
          </span>
        )}
      />
    </div>
  );
}

export function CartaoConteudo({ item, estilo }: CartaoConteudoProps) {
  const def = estiloPorId(estilo);
  const pt = def.partes;
  const simples = def.grupo === 'Simples';
  const avancado = def.grupo === 'Avançado';
  const base = simples ? 'simples' : avancado ? 'avancado' : 'completo';
  const comImagem = !simples;
  const { progresso, aproveitamento } = progressoExemplo(item.refId);
  const carga = cargaCurta(item.cargaHoraria);
  const preco = formatPreco(item.preco ?? 0);
  const mostraCarga = !!pt.carga && !!carga;
  const mostraBarras = !!pt.barras;
  const mostraCirculo = !!pt.circulo;
  const mostraPreco = !!pt.preco && !(!item.preco && item.esconderGratuito);

  return (
    <article className={`vt-card is-${base} is-${estilo}`} aria-label={`${TIPO_META[item.tipo].rotulo}: ${item.titulo}`}>
      {comImagem && (
        <div className="vt-card-head">
          <Midia item={item} />
          {avancado && <Selo item={item} sobreImagem />}
          {item.criadoAgora && <span className="vt-card-new">Novo</span>}
        </div>
      )}
      <div className="vt-card-body">
        {simples && (
          <div className="vt-card-top">
            <TipoIcone tipo={item.tipo} size={18} comFundo />
            <Selo item={item} />
            {item.criadoAgora && <span className="vt-card-new is-inline">Novo</span>}
          </div>
        )}
        <h4 className="vt-card-title">{item.titulo}</h4>
        <p className="vt-card-autor">por {item.autor || 'Equipe Lector'}</p>
        {pt.descricao && item.descricao && <p className="vt-card-desc">{item.descricao}</p>}
        {(mostraCarga || (mostraPreco && !mostraBarras)) && (
          <div className="vt-card-meta">
            {mostraCarga && (
              <span className="vt-card-carga">
                <Clock size={14} strokeWidth={2} aria-hidden="true" />
                {carga}
              </span>
            )}
            {mostraPreco && !mostraBarras && <span className={`vt-card-preco${item.preco ? '' : ' is-free'}`}>{preco}</span>}
          </div>
        )}
        {(mostraBarras || mostraCirculo) && (
          <div className={`vt-card-prog${mostraBarras && mostraCirculo ? ' is-both' : ''}`}>
            {mostraBarras && (
              <div className="vt-card-bars">
                <Barra rotulo="Progresso" valor={progresso} />
                <Barra rotulo="Aproveitamento" valor={aproveitamento} />
              </div>
            )}
            {mostraCirculo && <Circulo valor={progresso} />}
          </div>
        )}
        {avancado && (
          <div className="vt-card-meta is-end">
            {!(!item.preco && item.esconderGratuito) && <span className={`vt-card-preco${item.preco ? '' : ' is-free'}`}>{preco}</span>}
          </div>
        )}
      </div>
    </article>
  );
}

/** Miniatura ilustrativa de um estilo (galeria "Cartão padrão"). */
export function MiniEstilo({ estilo }: { estilo: EstiloCartaoId }) {
  const def = estiloPorId(estilo);
  const pt = def.partes;
  const simples = def.grupo === 'Simples';
  if (pt.poster) {
    return (
      <span className="vt-mini-est is-poster" aria-hidden="true">
        <span className="vt-mini-est-l is-title" />
        <span className="vt-mini-est-l is-short" />
        <span className="vt-mini-est-price" />
      </span>
    );
  }
  return (
    <span className={`vt-mini-est is-${simples ? 'simples' : def.grupo === 'Avançado' ? 'avancado' : 'completo'}`} aria-hidden="true">
      {!simples && <span className="vt-mini-est-img" />}
      {simples && (
        <span className="vt-mini-est-top">
          <i />
          <b />
        </span>
      )}
      <span className="vt-mini-est-l is-title" />
      <span className="vt-mini-est-l is-short" />
      {pt.descricao && <span className="vt-mini-est-l is-desc" />}
      {pt.carga && <span className="vt-mini-est-l is-meta" />}
      {pt.barras && (
        <span className="vt-mini-est-bars">
          <span />
          <span />
        </span>
      )}
      {pt.circulo && <span className="vt-mini-est-ring" />}
      {pt.preco && <span className="vt-mini-est-price" />}
    </span>
  );
}
