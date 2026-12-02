import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check as CheckIcon,
  ChevronRight,
  File as FileIcon,
  FileArchive,
  FileImage,
  FilePlay,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  FileUp,
  LayoutGrid,
  List,
  Package,
  Plus,
  Presentation,
  Search,
  SearchX,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAdminToast } from '../../../adminUi';
import { byText, norm } from '../../../relatorioUi';
import {
  biblioteca,
  caminhoPasta,
  formatarBytes,
  formatoDoArquivo,
  nomeCaminho,
  nomeSemExtensao,
  useBiblioteca,
  type BibDocumento,
  type BibPasta,
  type FormatoDoc,
} from '../biblioteca';
import { useNivel, useRealce, useSujo } from '../pilha';
import { BotaoCancelar, Menu, Rodape, Segmentado, Selo, Tela, Vazio } from '../ui';

/**
 * Navegador de documentos (PDF: "Documentos / Pasta Raiz"): pastas, arquivos, busca em todas as pastas,
 * Nome A-Z/Z-A, Cartões/Lista e "+" (Nova pasta inline, Novo arquivo, Novo SCORM/IMSCC). Marca vários arquivos.
 */

const ICONE_FORMATO: Record<FormatoDoc, { Icone: LucideIcon; cor: string }> = {
  PDF: { Icone: FileText, cor: '#D92D20' },
  DOCX: { Icone: FileText, cor: '#1570EF' },
  XLSX: { Icone: FileSpreadsheet, cor: '#079455' },
  PPTX: { Icone: Presentation, cor: '#E04F16' },
  SCORM: { Icone: Package, cor: '#0E7490' },
  IMSCC: { Icone: FileArchive, cor: '#0E7490' },
  Imagem: { Icone: FileImage, cor: '#7C3AED' },
  Vídeo: { Icone: FilePlay, cor: '#E11D48' },
  Arquivo: { Icone: FileIcon, cor: '#475569' },
};

export function IconeFormato({ formato }: { formato: FormatoDoc }) {
  const f = ICONE_FORMATO[formato] ?? ICONE_FORMATO.Arquivo;
  const I = f.Icone;
  return (
    <span className="vf-doc-ico" style={{ '--vf-cor': f.cor } as React.CSSProperties} aria-hidden="true">
      <I />
    </span>
  );
}

export interface TelaDocumentosProps {
  jaIncluidos: string[];
  rotuloJa: string;
  /** "Adicionar" (padrão) ou "Selecionar". */
  acao?: string;
  titulo?: string;
  subtitulo?: string;
  onSelecionados: (docs: BibDocumento[]) => void;
}

export function TelaDocumentos({ jaIncluidos, rotuloJa, acao = 'Adicionar', titulo, subtitulo, onSelecionados }: TelaDocumentosProps) {
  const bib = useBiblioteca();
  const nivel = useNivel();
  const toast = useAdminToast();
  const [pasta, setPasta] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [ordem, setOrdem] = useState<'az' | 'za'>('az');
  const [modo, setModo] = useState<'cartoes' | 'lista'>('cartoes');
  const [sel, setSel] = useState<string[]>([]);
  const [novaPasta, setNovaPasta] = useState<string | null>(null);
  const [erroPasta, setErroPasta] = useState('');
  const [aviso, setAviso] = useState('');
  const [realce, realcar] = useRealce();
  const inputArquivos = useRef<HTMLInputElement>(null);
  const inputScorm = useRef<HTMLInputElement>(null);
  const inputPasta = useRef<HTMLInputElement>(null);
  const ja = useMemo(() => new Set(jaIncluidos), [jaIncluidos]);

  useSujo(sel.length > 0);

  useEffect(() => {
    if (novaPasta !== null) inputPasta.current?.focus();
  }, [novaPasta !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  const caminho = caminhoPasta(bib.pastas, pasta);
  const q = norm(busca.trim());
  const cmp = (a: string, b: string) => (ordem === 'az' ? byText(a, b) : byText(b, a));

  const subpastas = useMemo(
    () => (q ? [] : bib.pastas.filter((p) => p.paiId === pasta).sort((a, b) => cmp(a.nome, b.nome))),
    [bib.pastas, pasta, q, ordem], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const arquivos = useMemo(
    () =>
      bib.documentos
        .filter((d) => (q ? norm(`${d.nome} ${d.formato}`).includes(q) : d.pastaId === pasta))
        .sort((a, b) => cmp(a.nome, b.nome)),
    [bib.documentos, pasta, q, ordem], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const contarItens = (p: BibPasta) => bib.pastas.filter((x) => x.paiId === p.id).length + bib.documentos.filter((d) => d.pastaId === p.id).length;

  const abrirPasta = (id: string | null) => {
    setPasta(id);
    setBusca('');
    setNovaPasta(null);
    setErroPasta('');
  };

  const alternar = (id: string) => {
    setAviso('');
    setSel((s: string[]) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const criarPasta = () => {
    const nome = (novaPasta ?? '').replace(/\s+/g, ' ').trim();
    if (!nome) {
      setErroPasta('Dê um nome para a pasta.');
      inputPasta.current?.focus();
      return;
    }
    if (bib.pastas.some((p) => p.paiId === pasta && p.nome.toLowerCase() === nome.toLowerCase())) {
      setErroPasta('Já existe uma pasta com esse nome aqui.');
      inputPasta.current?.focus();
      return;
    }
    const p = biblioteca.criarPasta(nome, pasta);
    setNovaPasta(null);
    setErroPasta('');
    realcar([p.id]);
    toast.push(`Pasta “${nome}” criada`);
  };

  const enviar = (files: FileList | null, scorm: boolean) => {
    const lista = Array.from(files ?? []) as File[];
    if (!lista.length) return;
    if (scorm) {
      const invalido = lista.find((f) => !/\.(zip|imscc)$/i.test(f.name));
      if (invalido) {
        toast.push(`“${invalido.name}” não é um pacote .zip ou .imscc`, 'error');
        return;
      }
    }
    const novos = lista.map((f) =>
      biblioteca.criarDocumento({
        nome: nomeSemExtensao(f.name) || f.name,
        pastaId: pasta,
        formato: scorm ? (/\.imscc$/i.test(f.name) ? 'IMSCC' : 'SCORM') : formatoDoArquivo(f.name, f.type),
        tamanho: f.size,
      }),
    );
    setBusca('');
    setSel((s: string[]) => [...s, ...novos.map((d) => d.id)]);
    realcar(novos.map((d) => d.id));
    setAviso('');
    const onde = caminho.length ? `“${caminho[caminho.length - 1].nome}”` : 'a Pasta Raiz';
    toast.push(novos.length === 1 ? `“${novos[0].nome}” enviado para ${onde} e selecionado` : `${novos.length} arquivos enviados para ${onde} e selecionados`);
  };

  const confirmar = () => {
    if (!sel.length) {
      setAviso('Marque pelo menos um arquivo.');
      return;
    }
    const docs = bib.documentos.filter((d) => sel.includes(d.id));
    nivel.concluir(() => onSelecionados(docs));
  };

  const n = sel.length;
  const vazioPasta = !q && subpastas.length === 0 && arquivos.length === 0 && novaPasta === null;

  const barra = (
    <div className="vf-docs-barra">
      <nav className="vf-docs-trilha" aria-label="Pasta atual">
        <span className="vf-docs-raiz">Documentos</span>
        <ChevronRight aria-hidden="true" />
        {caminho.length === 0 && !q ? (
          <span aria-current="location">Pasta Raiz</span>
        ) : (
          <button type="button" className="vf-link" onClick={() => abrirPasta(null)}>
            Pasta Raiz
          </button>
        )}
        {!q &&
          caminho.map((p, i) => (
            <React.Fragment key={p.id}>
              <ChevronRight aria-hidden="true" />
              {i === caminho.length - 1 ? (
                <span aria-current="location">{p.nome}</span>
              ) : (
                <button type="button" className="vf-link" onClick={() => abrirPasta(p.id)}>
                  {p.nome}
                </button>
              )}
            </React.Fragment>
          ))}
        {q && (
          <>
            <ChevronRight aria-hidden="true" />
            <span aria-current="location">Resultados da busca</span>
          </>
        )}
      </nav>
      <div className="vf-filtros">
        <div className="vf-busca">
          <Search aria-hidden="true" />
          <input
            type="search"
            className="adm-input"
            placeholder="Pesquisar em todas as pastas"
            aria-label="Pesquisar documentos"
            value={busca}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBusca(e.target.value)}
          />
          {busca && (
            <button type="button" className="vf-busca-limpar" aria-label="Limpar busca" onClick={() => setBusca('')}>
              <X aria-hidden="true" />
            </button>
          )}
        </div>
        <label className="vf-filtro is-curto">
          <span className="adm-sr-only">Ordenar</span>
          <select className="adm-input" value={ordem} aria-label="Ordenar" onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setOrdem(e.target.value as 'az' | 'za')}>
            <option value="az">Nome A-Z</option>
            <option value="za">Nome Z-A</option>
          </select>
        </label>
        <Segmentado
          rotulo="Visualização"
          ocultarRotulo
          valor={modo}
          onChange={setModo}
          opcoes={[
            { valor: 'cartoes', rotulo: 'Cartões', Icone: LayoutGrid },
            { valor: 'lista', rotulo: 'Lista', Icone: List },
          ]}
        />
        <Menu
          rotulo="Novo"
          Icone={Plus}
          variante="primario"
          pequeno
          itens={[
            { id: 'pasta', rotulo: 'Nova pasta', Icone: FolderPlus, dica: 'Dentro da pasta atual', onSelect: () => { setBusca(''); setNovaPasta(''); setErroPasta(''); } },
            { id: 'arquivo', rotulo: 'Novo arquivo', Icone: FileUp, dica: 'PDF, Word, Excel, PowerPoint…', onSelect: () => inputArquivos.current?.click() },
            { id: 'scorm', rotulo: 'Novo SCORM/IMSCC', Icone: Package, dica: 'Pacote .zip ou .imscc', onSelect: () => inputScorm.current?.click() },
          ]}
        />
      </div>
      <input ref={inputArquivos} type="file" multiple className="adm-sr-only" tabIndex={-1} aria-hidden="true" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { enviar(e.target.files, false); e.target.value = ''; }} />
      <input ref={inputScorm} type="file" accept=".zip,.imscc,application/zip" className="adm-sr-only" tabIndex={-1} aria-hidden="true" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { enviar(e.target.files, true); e.target.value = ''; }} />
    </div>
  );

  const linhaNovaPasta = novaPasta !== null && (
    <div className={`vf-nova-pasta${modo === 'cartoes' ? ' is-cartao' : ''}`} data-modal-esc="local">
      <FolderPlus aria-hidden="true" />
      <div className="vf-nova-pasta-campo">
        <input
          ref={inputPasta}
          className="adm-input"
          value={novaPasta}
          placeholder="Nome da nova pasta"
          aria-label="Nome da nova pasta"
          aria-invalid={erroPasta ? true : undefined}
          aria-describedby={erroPasta ? 'vf-nova-pasta-erro' : undefined}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setNovaPasta(e.target.value);
            setErroPasta('');
          }}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              criarPasta();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              setNovaPasta(null);
              setErroPasta('');
            }
          }}
        />
        {erroPasta && (
          <span className="vf-erro" id="vf-nova-pasta-erro" role="alert">
            {erroPasta}
          </span>
        )}
      </div>
      <button type="button" className="adm-btn is-primary is-sm" onClick={criarPasta}>
        Criar
      </button>
      <button type="button" className="adm-btn is-ghost is-sm" onClick={() => { setNovaPasta(null); setErroPasta(''); }}>
        Cancelar
      </button>
    </div>
  );

  const rotuloAcao = n <= 1 ? `${acao} documento` : `${acao} ${n} documentos`;

  return (
    <Tela
      tipo="documento"
      titulo={titulo ?? 'Documentos'}
      subtitulo={subtitulo ?? 'Navegue pelas pastas e marque um ou mais arquivos.'}
      barra={barra}
      rodape={
        <Rodape
          aviso={aviso}
          info={
            <span className="vf-cont-sel">
              <strong>{n}</strong> {n === 1 ? 'selecionado' : 'selecionados'}
              {n > 0 && (
                <button type="button" className="vf-link" onClick={() => setSel([])}>
                  Limpar
                </button>
              )}
            </span>
          }
        >
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={confirmar}>
            {rotuloAcao}
          </button>
        </Rodape>
      }
    >
      {q && arquivos.length === 0 ? (
        <Vazio Icone={SearchX} titulo="Nenhum documento encontrado" texto={`Nada encontrado para “${busca.trim()}” em nenhuma pasta.`}>
          <button type="button" className="adm-btn is-ghost" onClick={() => setBusca('')}>
            Limpar busca
          </button>
        </Vazio>
      ) : vazioPasta ? (
        <Vazio Icone={FolderOpen} titulo="Esta pasta está vazia" texto="Crie uma subpasta ou envie arquivos para cá.">
          <button type="button" className="adm-btn is-ghost" onClick={() => { setNovaPasta(''); setErroPasta(''); }}>
            <FolderPlus aria-hidden="true" />
            Nova pasta
          </button>
          <button type="button" className="adm-btn is-outline" onClick={() => inputArquivos.current?.click()}>
            <FileUp aria-hidden="true" />
            Enviar arquivo
          </button>
        </Vazio>
      ) : (
        <div className={modo === 'cartoes' ? 'vf-docs-grade' : 'vf-docs-lista'} role="group" aria-label={q ? 'Resultados da busca' : `Conteúdo de ${caminho.length ? caminho[caminho.length - 1].nome : 'Pasta Raiz'}`}>
          {modo === 'lista' && (
            <div className="vf-docs-cab" aria-hidden="true">
              <span />
              <span />
              <span>Nome</span>
              <span>Tipo</span>
              <span>Tamanho</span>
            </div>
          )}
          {linhaNovaPasta}
          {subpastas.map((p) => (
            <button key={p.id} type="button" className={`vf-doc is-pasta${realce.has(p.id) ? ' is-realce' : ''}`} onClick={() => abrirPasta(p.id)} aria-label={`Abrir pasta ${p.nome}`}>
              <span className="vf-doc-marca" aria-hidden="true" />
              <span className="vf-doc-ico is-pasta" aria-hidden="true">
                <Folder />
              </span>
              <span className="vf-doc-nome">{p.nome}</span>
              <span className="vf-doc-tipo">Pasta</span>
              <span className="vf-doc-tam">
                {contarItens(p)} {contarItens(p) === 1 ? 'item' : 'itens'}
              </span>
            </button>
          ))}
          {arquivos.map((d) => {
            const bloqueado = ja.has(d.id);
            const marcado = bloqueado || sel.includes(d.id);
            return (
              <label key={d.id} className={`vf-doc${marcado && !bloqueado ? ' is-sel' : ''}${bloqueado ? ' is-off' : ''}${realce.has(d.id) ? ' is-realce' : ''}`} title={bloqueado ? rotuloJa : undefined}>
                <span className="vf-doc-marca">
                  <input type="checkbox" className="adm-check" checked={marcado} disabled={bloqueado} onChange={() => alternar(d.id)} />
                </span>
                <IconeFormato formato={d.formato} />
                <span className="vf-doc-nome">
                  {d.nome}
                  {q && <small>{nomeCaminho(bib.pastas, d.pastaId)}</small>}
                  {bloqueado && (
                    <Selo variante="ja" Icone={CheckIcon}>
                      {rotuloJa}
                    </Selo>
                  )}
                  {!bloqueado && d.exigirAceite && <small className="vf-doc-aceite">Exige aceite</small>}
                </span>
                <span className="vf-doc-tipo">{d.formato}</span>
                <span className="vf-doc-tam">{formatarBytes(d.tamanho)}</span>
              </label>
            );
          })}
        </div>
      )}
    </Tela>
  );
}
