import { Download, FileText } from 'lucide-react';
import { IjcShell, URL_JORNADA } from './IjcShell';
import { baixarDocumento, lerDocumentos } from './termos';

/** Documentos do cuidador (cópias em PDF dos termos aceitos). Na Lector, é a aba Documentos da carteirinha. */
export default function DocumentosPage() {
  const docs = lerDocumentos();
  return (
    <IjcShell pagina="jornada" limpo>
      <div className="sw sw-solo">
        <header className="sw-solo__topo">
          <img src="/images/ijc/logo-ijc.png" alt="Instituto Jô Clemente" />
          <a href={URL_JORNADA} className="sw-solo__link">
            Voltar para a jornada
          </a>
        </header>
        <div className="sw-solo__corpo">
          <div className="sw-solo__cartao">
            <h1>Meus documentos</h1>
            <p>Cópias em PDF dos termos que você aceitou e do seu certificado.</p>
            {docs.length === 0 ? (
              <p className="sw-solo__peq">Nenhum documento ainda.</p>
            ) : (
              <ul className="sw-solo__docs">
                {docs.map((d) => (
                  <li key={d.id}>
                    <FileText size={18} aria-hidden="true" />
                    <span>
                      {d.nome}
                      <small>{new Date(d.em).toLocaleString('pt-BR')}</small>
                    </span>
                    <button type="button" className="sw-btn sw-btn--mini" onClick={() => baixarDocumento(d)}>
                      <Download size={14} aria-hidden="true" /> Baixar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </IjcShell>
  );
}
