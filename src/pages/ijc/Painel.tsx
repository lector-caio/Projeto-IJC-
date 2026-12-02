import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { corDoModulo } from './IjcShell';
import type { Modulo } from '../../data/ijc/jornada';

/** Painel (aberto dentro da área principal da semana) usado pelo formulário e pelo quiz. */
export function Painel({
  modulo,
  rotulo,
  titulo,
  descricao,
  progresso,
  extraCab,
  rodape,
  onFechar,
  children,
}: {
  modulo: Modulo;
  rotulo?: string;
  titulo: string;
  descricao?: React.ReactNode;
  progresso?: number;
  extraCab?: React.ReactNode;
  rodape?: React.ReactNode;
  onFechar: () => void;
  children: React.ReactNode;
}) {
  const fechar = useRef<HTMLButtonElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
    };
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
    };
  }, [onFechar]);

  return (
    <div className="ijc-painel-fundo">
      <div className="ijc-painel" role="dialog" aria-modal="true" aria-label={titulo} style={corDoModulo(modulo)}>
        <div className="ijc-painel__cab">
          {rotulo && <small>{rotulo}</small>}
          <h2>{titulo}</h2>
          {descricao && <p>{descricao}</p>}
          {extraCab}
          {typeof progresso === 'number' && (
            <div className="ijc-painel__barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso} aria-label="Preenchimento">
              <i style={{ width: `${progresso}%` }} />
            </div>
          )}
          <button ref={fechar} type="button" className="ijc-painel__fechar" onClick={onFechar} aria-label="Fechar">
            <X size={22} />
          </button>
        </div>
        <div className="ijc-painel__corpo" ref={corpo} data-painel-corpo="">
          {children}
        </div>
        {rodape && <div className="ijc-painel__pe">{rodape}</div>}
      </div>
    </div>
  );
}

export function Confete() {
  return null;
}
