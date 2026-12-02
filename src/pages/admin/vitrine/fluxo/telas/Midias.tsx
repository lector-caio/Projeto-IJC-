import React, { useId, useMemo, useState } from 'react';
import { CircleCheck, FileArchive, FilePlay, FileUp, FolderOpen, Link2 } from 'lucide-react';
import {
  biblioteca,
  detectarProvedor,
  formatoDoArquivo,
  nomeSemExtensao,
  urlValida,
  useBiblioteca,
  VERSOES_SCORM,
  type ArquivoInfo,
  type BibDocumento,
  type BibGravacao,
  type BibPasta,
  type BibScorm,
  type BibVideo,
  type VersaoScorm,
} from '../biblioteca';
import { focarDepois, useFluxo, useNivel, useSujo, type PadraoCriacao } from '../pilha';
import { Bloco, BotaoCancelar, Campo, CampoArquivo, CampoImagem, Check, Rodape, Segmentado, Selo, Tela, ariaCampo } from '../ui';

/** Telas de criação simples: Vídeo-link, Documento, Gravação e SCORM. */

interface CriacaoProps<R, E = never> {
  destino: string;
  onCriado: (r: R) => void;
  padrao?: PadraoCriacao;
  /** Editar: abre preenchido e o salvar grava por cima. */
  editar?: E;
}

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Primeiro erro → foco no campo; devolve true se pode salvar. */
function validarEFocar(erros: Record<string, string | undefined>, ids: Record<string, string>): boolean {
  const primeiro = Object.keys(erros).find((k) => erros[k]);
  if (primeiro) {
    focarDepois(ids[primeiro]);
    return false;
  }
  return true;
}

const destinoTxt = (destino: string, feminino = false) => `Ao salvar, ${feminino ? 'ela' : 'ele'} entra ${destino}.`;

// ── Vídeo-link ───────────────────────────────────────────────────────
const VIDEO_INICIAL = { titulo: '', url: '', descricao: '', imagem: '' };

export function TelaVideo({ destino, onCriado, editar }: CriacaoProps<BibVideo, BibVideo>) {
  const nivel = useNivel();
  const id = useId();
  const inicial = useMemo(() => (editar ? { titulo: editar.titulo, url: editar.url, descricao: editar.descricao, imagem: editar.imagem ?? '' } : VIDEO_INICIAL), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [f, setF] = useState(inicial);
  const [tentou, setTentou] = useState(false);
  useSujo(!igual(f, inicial));
  const set = (p: Partial<typeof f>) => setF((v: typeof f) => ({ ...v, ...p }));
  const provedor = detectarProvedor(f.url);
  const erros = {
    titulo: f.titulo.trim() ? undefined : 'Informe o nome do vídeo.',
    url: !f.url.trim() ? 'Informe o endereço do vídeo.' : !urlValida(f.url) ? 'Use um endereço completo começando com http:// ou https://.' : undefined,
  };
  const e: Partial<typeof erros> = tentou ? erros : {};
  const ids = { titulo: `${id}-nome`, url: `${id}-url` };

  const salvar = () => {
    setTentou(true);
    if (!validarEFocar(erros, ids)) return;
    const dados = {
      titulo: f.titulo.trim(),
      url: f.url.trim(),
      provedor: provedor ?? ('Link externo' as const),
      descricao: f.descricao.trim(),
      imagem: f.imagem || undefined,
    };
    const v = editar ? (biblioteca.atualizar('videos', { ...editar, ...dados }) as BibVideo) : biblioteca.criarVideo(dados);
    nivel.concluir(() => onCriado(v));
  };

  return (
    <Tela
      tipo="video"
      titulo={editar ? 'Editar vídeo-link' : 'Novo vídeo-link'}
      subtitulo="Cadastre um vídeo do YouTube, do Vimeo ou de outro endereço."
      rodape={
        <Rodape aviso={tentou && (erros.titulo || erros.url) ? 'Revise os campos destacados.' : ''} info={destinoTxt(destino)}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Salvar vídeo-link
          </button>
        </Rodape>
      }
    >
      <Bloco>
        <div className="vf-grade">
          <Campo id={ids.titulo} rotulo="Nome" obrigatorio erro={e.titulo} className="vf-span-2">
            <input {...ariaCampo(ids.titulo, e.titulo, false, true)} className="adm-input" value={f.titulo} maxLength={140} placeholder="Ex.: Boas-vindas do CEO" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => set({ titulo: ev.target.value })} />
          </Campo>
          <Campo
            id={ids.url}
            rotulo="Endereço (URL)"
            obrigatorio
            erro={e.url}
            className="vf-span-2"
            dica={
              provedor ? (
                <span className="vf-provedor">
                  <CircleCheck aria-hidden="true" />
                  {provedor === 'Link externo' ? 'Endereço válido (link externo)' : `${provedor} reconhecido`}
                </span>
              ) : (
                'Cole o link do YouTube, do Vimeo ou de outra página de vídeo.'
              )
            }
          >
            <div className="vf-input-ico">
              <Link2 aria-hidden="true" />
              <input
                {...ariaCampo(ids.url, e.url, true, true)}
                type="url"
                inputMode="url"
                className="adm-input"
                value={f.url}
                placeholder="https://www.youtube.com/watch?v=…"
                onChange={(ev: React.ChangeEvent<HTMLInputElement>) => set({ url: ev.target.value })}
              />
              {provedor && provedor !== 'Link externo' && (
                <span className={`vf-provedor-selo is-${provedor.toLowerCase()}`} aria-hidden="true">
                  {provedor}
                </span>
              )}
            </div>
          </Campo>
          <Campo id={`${id}-desc`} rotulo="Descrição" className="vf-span-2">
            <textarea id={`${id}-desc`} className="adm-input" rows={3} value={f.descricao} maxLength={600} placeholder="Sobre o que é o vídeo e para quem ele é indicado." onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => set({ descricao: ev.target.value })} />
          </Campo>
          <div className="vf-span-2">
            <CampoImagem id={`${id}-capa`} rotulo="Capa (opcional)" valor={f.imagem} onChange={(v) => set({ imagem: v })} />
          </div>
        </div>
      </Bloco>
    </Tela>
  );
}

// ── Documento ────────────────────────────────────────────────────────
/** Pastas em ordem de árvore, com o nível para recuar no <select>. */
function arvorePastas(pastas: BibPasta[]): { pasta: BibPasta; nivel: number }[] {
  const out: { pasta: BibPasta; nivel: number }[] = [];
  const visitar = (pai: string | null, nivel: number) => {
    pastas
      .filter((p) => p.paiId === pai)
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      .forEach((p) => {
        out.push({ pasta: p, nivel });
        if (nivel < 6) visitar(p.id, nivel + 1);
      });
  };
  visitar(null, 0);
  return out;
}

export function TelaDocumentoNovo({ destino, onCriado, padrao, editar }: CriacaoProps<BibDocumento[], BibDocumento>) {
  const bib = useBiblioteca();
  const fluxo = useFluxo();
  const nivel = useNivel();
  const id = useId();
  const inicial = useMemo(
    () =>
      editar
        ? { arquivo: { nome: editar.nome, tamanho: editar.tamanho, tipo: '' } as ArquivoInfo | undefined, nome: editar.nome, pastaId: editar.pastaId, exigirAceite: !!editar.exigirAceite }
        : { arquivo: undefined as ArquivoInfo | undefined, nome: '', pastaId: padrao?.pastaId ?? null, exigirAceite: false },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const [f, setF] = useState(inicial);
  const [tentou, setTentou] = useState(false);
  useSujo(!igual(f, inicial));
  const set = (p: Partial<typeof f>) => setF((v: typeof f) => ({ ...v, ...p }));
  const pastas = useMemo(() => arvorePastas(bib.pastas), [bib.pastas]);
  const erros = {
    arquivo: f.arquivo ? undefined : 'Escolha o arquivo do documento.',
    nome: f.nome.trim() ? undefined : 'Informe o nome do documento.',
  };
  const e: Partial<typeof erros> = tentou ? erros : {};
  const ids = { arquivo: `${id}-arq`, nome: `${id}-nome` };

  const salvar = () => {
    setTentou(true);
    if (!validarEFocar(erros, ids) || !f.arquivo) return;
    const dados = {
      nome: f.nome.trim(),
      pastaId: f.pastaId,
      formato: editar && f.arquivo === inicial.arquivo ? editar.formato : formatoDoArquivo(f.arquivo.nome, f.arquivo.tipo),
      tamanho: f.arquivo.tamanho,
      exigirAceite: f.exigirAceite,
    };
    const d = editar ? (biblioteca.atualizar('documentos', { ...editar, ...dados }) as BibDocumento) : biblioteca.criarDocumento(dados);
    nivel.concluir(() => onCriado([d]));
  };

  const abrirNavegador = () =>
    fluxo.documentos({
      jaIncluidos: [],
      rotuloJa: '',
      acao: 'Usar',
      titulo: 'Escolher no navegador de documentos',
      subtitulo: 'Marque arquivos que já existem ou use “Novo” para enviar e organizar em pastas.',
      onSelecionados: (docs) => nivel.concluir(() => onCriado(docs)),
    });

  return (
    <Tela
      tipo="documento"
      titulo={editar ? 'Editar documento' : 'Novo documento'}
      subtitulo={editar ? 'Troque o arquivo, o nome ou a pasta do documento.' : 'Envie um arquivo e escolha em que pasta ele fica guardado.'}
      rodape={
        <Rodape aviso={tentou && (erros.arquivo || erros.nome) ? 'Revise os campos destacados.' : ''} info={destinoTxt(destino)}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Salvar documento
          </button>
        </Rodape>
      }
    >
      <Bloco>
        <div className="vf-grade">
          <div className="vf-span-2">
            <CampoArquivo
              id={ids.arquivo}
              rotulo="Arquivo"
              obrigatorio
              valor={f.arquivo}
              erro={e.arquivo}
              dica="PDF, Word, Excel, PowerPoint ou imagem. No protótipo guardamos só o nome e o tamanho."
              onChange={(a) => setF((v: typeof f) => ({ ...v, arquivo: a, nome: a && (!v.nome.trim() || v.nome === nomeSemExtensao(v.arquivo?.nome ?? '')) ? nomeSemExtensao(a.nome) : v.nome }))}
            />
          </div>
          <Campo id={ids.nome} rotulo="Nome do documento" obrigatorio erro={e.nome}>
            <input {...ariaCampo(ids.nome, e.nome, false, true)} className="adm-input" value={f.nome} maxLength={140} placeholder="Ex.: Código de Conduta" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => set({ nome: ev.target.value })} />
          </Campo>
          <Campo id={`${id}-pasta`} rotulo="Pasta de destino">
            <select id={`${id}-pasta`} className="adm-input" value={f.pastaId ?? ''} onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => set({ pastaId: ev.target.value || null })}>
              <option value="">Pasta Raiz</option>
              {pastas.map(({ pasta, nivel: nv }) => (
                <option key={pasta.id} value={pasta.id}>
                  {`${'   '.repeat(nv + 1)}${pasta.nome}`}
                </option>
              ))}
            </select>
          </Campo>
          <div className="vf-span-2">
            <Check rotulo="Exigir aceite do usuário" descricao="O aluno precisa confirmar que leu o documento para concluir o conteúdo." checked={f.exigirAceite} onChange={(v) => set({ exigirAceite: v })} />
          </div>
        </div>
      </Bloco>
      {!editar && (
      <div className="vf-alternativa-acao">
        <FolderOpen aria-hidden="true" />
        <span>Prefere usar um arquivo que já existe ou organizar em pastas?</span>
        <button type="button" className="adm-btn is-ghost is-sm" onClick={abrirNavegador}>
          Abrir navegador de documentos
        </button>
      </div>
      )}
    </Tela>
  );
}

// ── Gravação ─────────────────────────────────────────────────────────
const GRAVACAO_INICIAL = { titulo: '', descricao: '', arquivo: undefined as ArquivoInfo | undefined };

export function TelaGravacao({ destino, onCriado, editar }: CriacaoProps<BibGravacao, BibGravacao>) {
  const nivel = useNivel();
  const id = useId();
  const inicial = useMemo(() => (editar ? { titulo: editar.titulo, descricao: editar.descricao, arquivo: editar.arquivo } : GRAVACAO_INICIAL), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [f, setF] = useState(inicial);
  const [tentou, setTentou] = useState(false);
  useSujo(!igual(f, inicial));
  const set = (p: Partial<typeof f>) => setF((v: typeof f) => ({ ...v, ...p }));
  const erros = { titulo: f.titulo.trim() ? undefined : 'Informe o nome da gravação.' };
  const e: Partial<typeof erros> = tentou ? erros : {};
  const ids = { titulo: `${id}-nome` };

  const salvar = () => {
    setTentou(true);
    if (!validarEFocar(erros, ids)) return;
    const dados = { titulo: f.titulo.trim(), descricao: f.descricao.trim(), arquivo: f.arquivo };
    const g = editar ? (biblioteca.atualizar('gravacoes', { ...editar, ...dados }) as BibGravacao) : biblioteca.criarGravacao(dados);
    nivel.concluir(() => onCriado(g));
  };

  return (
    <Tela
      tipo="gravacao"
      titulo={editar ? 'Editar gravação' : 'Nova gravação'}
      subtitulo="Registre a gravação de um encontro, live ou aula."
      rodape={
        <Rodape aviso={tentou && erros.titulo ? 'Revise os campos destacados.' : ''} info={destinoTxt(destino, true)}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Confirmar
          </button>
        </Rodape>
      }
    >
      <Bloco>
        <div className="vf-grade">
          <Campo id={ids.titulo} rotulo="Nome da gravação" obrigatorio erro={e.titulo} className="vf-span-2">
            <input {...ariaCampo(ids.titulo, e.titulo, false, true)} className="adm-input" value={f.titulo} maxLength={140} placeholder="Ex.: Live — Saúde mental no trabalho" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => set({ titulo: ev.target.value })} />
          </Campo>
          <Campo id={`${id}-desc`} rotulo="Descrição" className="vf-span-2">
            <textarea id={`${id}-desc`} className="adm-input" rows={3} value={f.descricao} maxLength={600} onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => set({ descricao: ev.target.value })} />
          </Campo>
          <div className="vf-span-2">
            <CampoArquivo
              id={`${id}-arq`}
              rotulo="Arquivo de vídeo (opcional)"
              accept="video/*"
              Icone={FilePlay}
              valor={f.arquivo}
              dica="MP4, MOV ou WebM. Você pode enviar depois, na tela de Gravações."
              validar={(file) => (file.type.startsWith('video/') || /\.(mp4|mov|webm|mkv|avi|m4v)$/i.test(file.name) ? null : 'Escolha um arquivo de vídeo (MP4, MOV ou WebM).')}
              onChange={(a) => set({ arquivo: a })}
            />
          </div>
        </div>
      </Bloco>
    </Tela>
  );
}

// ── SCORM ────────────────────────────────────────────────────────────
const SCORM_INICIAL = { nome: '', versao: 'SCORM 1.2' as VersaoScorm, arquivo: undefined as ArquivoInfo | undefined };

export function TelaScorm({ destino, onCriado }: CriacaoProps<BibScorm>) {
  const nivel = useNivel();
  const id = useId();
  const [f, setF] = useState(SCORM_INICIAL);
  const [tentou, setTentou] = useState(false);
  useSujo(!igual(f, SCORM_INICIAL));
  const set = (p: Partial<typeof f>) => setF((v: typeof f) => ({ ...v, ...p }));
  const erros = { nome: f.nome.trim() ? undefined : 'Informe o nome do SCORM.' };
  const e: Partial<typeof erros> = tentou ? erros : {};
  const ids = { nome: `${id}-nome` };

  const salvar = () => {
    setTentou(true);
    if (!validarEFocar(erros, ids)) return;
    const s = biblioteca.criarScorm({ nome: f.nome.trim(), versao: f.versao, arquivo: f.arquivo });
    nivel.concluir(() => onCriado(s));
  };

  return (
    <Tela
      tipo="scorm"
      titulo="Novo SCORM"
      subtitulo="Envie o pacote do curso interativo e informe a versão."
      rodape={
        <Rodape aviso={tentou && erros.nome ? 'Revise os campos destacados.' : ''} info={destinoTxt(destino)}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={salvar}>
            Salvar SCORM
          </button>
        </Rodape>
      }
    >
      <Bloco>
        <div className="vf-grade">
          <div className="vf-span-2">
            <CampoArquivo
              id={`${id}-arq`}
              rotulo="Pacote (.zip)"
              accept=".zip,.imscc,application/zip"
              Icone={FileArchive}
              valor={f.arquivo}
              dica="O arquivo .zip exportado pela ferramenta de autoria (ou .imscc)."
              validar={(file) => (/\.(zip|imscc)$/i.test(file.name) ? null : 'Envie um pacote .zip (ou .imscc).')}
              onChange={(a) =>
                setF((v: typeof f) => ({
                  ...v,
                  arquivo: a,
                  nome: a && !v.nome.trim() ? nomeSemExtensao(a.nome) : v.nome,
                  versao: a && /\.imscc$/i.test(a.nome) ? 'IMSCC' : v.versao,
                }))
              }
            />
          </div>
          <Campo id={ids.nome} rotulo="Nome" obrigatorio erro={e.nome} className="vf-span-2">
            <input {...ariaCampo(ids.nome, e.nome, false, true)} className="adm-input" value={f.nome} maxLength={140} placeholder="Ex.: Onboarding Interativo" onChange={(ev: React.ChangeEvent<HTMLInputElement>) => set({ nome: ev.target.value })} />
          </Campo>
          <Campo id={`${id}-ver`} rotulo="Versão" grupo className="vf-span-2">
            <Segmentado rotulo="Versão" rotuloId={`${id}-ver-rot`} valor={f.versao} onChange={(v) => set({ versao: v })} opcoes={VERSOES_SCORM.map((v) => ({ valor: v, rotulo: v }))} />
          </Campo>
          {!f.arquivo && (
            <div className="vf-span-2">
              <Selo variante="info" Icone={FileUp}>
                Sem pacote, o SCORM fica salvo como rascunho até o envio do .zip.
              </Selo>
            </div>
          )}
        </div>
      </Bloco>
    </Tela>
  );
}
