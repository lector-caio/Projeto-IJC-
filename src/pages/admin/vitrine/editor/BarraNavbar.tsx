import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import type { Vitrine } from '../vitrineStore';
import { SeletorCor } from './ApUi';

type Navbar = NonNullable<Vitrine['navbar']>;

/**
 * Barra de estilo da navbar do aluno (aberta com um clique na barra ou na logo, no editor):
 * cor de fundo, cor do texto e cor de destaque. Fica logo abaixo da navbar, no mesmo formato da barra de estilo.
 */
export function BarraNavbar({ navbar, onChange }: { navbar?: Navbar; onChange: (patch: Partial<Navbar>, chave: string) => void }) {
  const [cor, setCor] = useState(null) as ['fundo' | 'texto' | 'destaque' | null, (c: 'fundo' | 'texto' | 'destaque' | null) => void];
  const fundo = navbar?.fundo || '#FFFFFF';
  const texto = navbar?.texto || '#6B7280';
  const destaque = navbar?.destaque || '#FF7A1A';
  const semFoco = (e: React.MouseEvent) => e.preventDefault();

  return createPortal(
    <div className="ap ap-eb ap-eb-nav" role="toolbar" aria-label="Estilo da barra superior" >
      <button type="button" className={`ed-bt ap-eb-cor is-fundo${cor === 'fundo' ? ' is-on' : ''}`} aria-label="Cor da barra" aria-expanded={cor === 'fundo'} data-tip="Cor da barra" onMouseDown={semFoco} onClick={() => setCor(cor === 'fundo' ? null : 'fundo')}>
        <span style={{ background: fundo }} aria-hidden="true" />
      </button>
      <button type="button" className={`ed-bt ap-eb-cor${cor === 'texto' ? ' is-on' : ''}`} aria-label="Cor do texto" aria-expanded={cor === 'texto'} data-tip="Cor do texto" onMouseDown={semFoco} onClick={() => setCor(cor === 'texto' ? null : 'texto')}>
        <span style={{ background: texto }} aria-hidden="true" />
      </button>
      <button type="button" className={`ed-bt ap-eb-cor is-linha${cor === 'destaque' ? ' is-on' : ''}`} aria-label="Cor de destaque" aria-expanded={cor === 'destaque'} data-tip="Cor de destaque (aba ativa)" onMouseDown={semFoco} onClick={() => setCor(cor === 'destaque' ? null : 'destaque')}>
        <span style={{ background: destaque }} aria-hidden="true" />
      </button>
      {cor && (
        <div className="ap-eb-pop" style={{ left: 0, right: 'auto' }}>
          {cor === 'fundo' ? (
            <React.Fragment key="fundo">
              <SeletorCor valor={fundo} rotulo="Cor da barra" onChange={(hex) => onChange({ fundo: hex }, 'fundo')} />
            </React.Fragment>
          ) : cor === 'destaque' ? (
            <React.Fragment key="destaque">
              <SeletorCor valor={destaque} rotulo="Cor de destaque" onChange={(hex) => onChange({ destaque: hex }, 'destaque')} />
            </React.Fragment>
          ) : (
            <React.Fragment key="texto">
              <SeletorCor valor={texto} rotulo="Cor do texto" onChange={(hex) => onChange({ texto: hex }, 'texto')} />
            </React.Fragment>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
}
