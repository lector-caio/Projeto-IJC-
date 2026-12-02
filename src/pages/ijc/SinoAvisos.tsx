import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { acessarAviso } from './gerenciarAcesso';
import { marcarLida, useAvisos, type PerfilAviso } from './notificacoes';
import './notificacoes.css';

/** Sino de avisos da plataforma: lista curta, sem conteúdo sensível, com "Acessar". */
export function SinoAvisos({ perfil, className = '' }: { perfil: PerfilAviso; className?: string }) {
  const avisos = useAvisos(perfil);
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const novas = avisos.filter((a) => !a.lida).length;

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => !raiz.current?.contains(e.target as Node) && setAberto(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('keydown', esc);
    };
  }, [aberto]);

  return (
    <div className={`nt ${className}`} ref={raiz}>
      <button type="button" className="nt-btn" aria-label={`Notificações${novas ? `: ${novas} novas` : ''}`} aria-expanded={aberto} onClick={() => setAberto((o) => !o)}>
        <Bell size={19} aria-hidden="true" />
        {novas > 0 && <span className="nt-badge">{novas}</span>}
      </button>
      {aberto && (
        <div className="nt-pop" role="dialog" aria-label="Notificações">
          <header>
            <b>Notificações</b>
            <span>{novas ? `${novas} novas` : 'Tudo em dia'}</span>
          </header>
          {avisos.length === 0 ? (
            <p className="nt-vazio">Nenhum aviso por aqui.</p>
          ) : (
            <ul>
              {avisos.map((a) => (
                <li key={a.id} className={`${a.lida ? '' : 'is-nova'}${a.risco ? ' is-risco' : ''}`}>
                  <p>{a.texto}</p>
                  <small>{new Date(a.em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small>
                  <a
                    className="nt-acessar"
                    href={a.para === 'cuidador' ? a.href ?? '#' : '#'}
                    onClick={(e) => {
                      marcarLida(a.id);
                      setAberto(false);
                      if (a.para !== 'cuidador') {
                        e.preventDefault();
                        acessarAviso(a);
                      }
                    }}
                  >
                    Acessar
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
