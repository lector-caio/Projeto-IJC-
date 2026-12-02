import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Download, ShieldAlert } from 'lucide-react';
import { IjcShell, URL_JORNADA, useIjc } from './IjcShell';
import { FormularioIJC, campoVisivel, secaoVisivel } from './FormularioIJC';
import {
  TERMOS,
  baixarDocumento,
  gerarPdfTermo,
  gravarEstadoTermos,
  guardarDocumento,
  lerDocumentos,
  lerEstadoTermos,
  lerUsuario,
  proximoTermoPendente,
  registrarLog,
  sairDoUsuario,
  type DocumentoUsuario,
  type EstadoTermos,
} from './termos';
import { excluirFamilia, familia as lerFamilia, liberarProxima } from './base';
import { chaveDaFamilia, familiaAtual } from '../../lib/ijcContexto';
import { MODULOS, acessoDoFormulario, carregarSemana, type Campo, type Formulario } from '../../data/ijc/jornada';

type Valor = string | string[] | boolean | undefined;

/** Preenche os termos de aceite com respostas padrão de demonstração para agilizar o clique em Confirmar. */
function valoresDemoTermo(form: Formulario, cuidador: string, pessoa: string, parentesco: string, email: string): Record<string, Valor> {
  const v: Record<string, Valor> = {};
  const hoje = new Date().toISOString().slice(0, 10);
  const textoPorCampo = (c: Campo): string => {
    const id = c.id;
    if (id === 'contato-da-pesquisadora') return '(11) 5080-7000 · cepi@ijc.org.br';
    if (id === 'caae-e-parecer-do-cep') return 'CAAE 00000000.0.0000.0000 · Parecer aprovado';
    if (id === 'cep') return '04020-060';
    if (id === 'logradouro') return 'Rua Loefgren';
    if (id === 'numero') return '2109';
    if (id === 'complemento') return 'Apto 42';
    if (id === 'bairro') return 'Vila Clementino';
    if (id === 'municipio') return 'São Paulo';
    if (id === 'unidade-federativa') return 'SP';
    if (id === 'local') return 'São Paulo - SP';
    if (id === 'nome-de-quem-explicou') return 'Guilherme';
    if (/documento/.test(id)) return '42.345.678-9';
    if (/telefone/.test(id)) return '(11) 98765-4321';
    if (/e-mail/.test(id)) return email;
    if (/pessoa-autista|participante/.test(id) && /nome/.test(id)) return pessoa;
    if (/cuidador|responsavel/.test(id) && /nome/.test(id)) return cuidador;
    if (/vinculo/.test(id)) return parentesco;
    if (/idade/.test(id)) return '7 anos';
    return cuidador;
  };
  for (const s of form.secoes) {
    for (const c of s.campos) {
      if (c.tipo === 'confirmacao') {
        v[c.id] = true;
        if (c.carimbo) v[`${c.id}__em`] = new Date().toISOString();
      } else if (c.tipo === 'texto' || c.tipo === 'auto') {
        v[c.id] = textoPorCampo(c);
      } else if (c.tipo === 'data') {
        v[c.id] = /nascimento/.test(c.id) ? (/autista/.test(c.id) ? '2019-05-14' : '1988-04-12') : hoje;
      } else if (c.tipo === 'hora') {
        v[c.id] = '10:00';
      } else if (c.tipo === 'unica' && c.opcoes?.length) {
        if (c.id === 'voce-quer-perguntar-algo-antes-de-decidi') v[c.id] = c.opcoes.find((o) => /^n[ãa]o/i.test(o)) ?? c.opcoes[0];
        else if (c.id === 'vinculo-com-a-pessoa-autista' || c.id === 'vinculo-do-responsavel-legal-com-a-pesso') v[c.id] = c.opcoes.find((o) => o === parentesco) ?? c.opcoes[0];
        else v[c.id] = c.opcoes.find((o) => !/^(n[ãa]o\b|outro|preciso)/i.test(o)) ?? c.opcoes[0];
      } else if (c.tipo === 'multipla' && c.opcoes?.length) {
        if (c.id === 'como-a-pessoa-autista-mostrou-a-sua-deci') v[c.id] = [c.opcoes[0]];
        else if (c.id === 'formas-de-identificacao') v[c.id] = c.opcoes.filter((o) => !/apenas sem identifica/i.test(o));
        else v[c.id] = [...c.opcoes];
      }
    }
  }
  return v;
}

/** Os 3 termos da Semana 0, em sequência, logo depois do login e antes da matrícula. */
function Fluxo() {
  const { marcar } = useIjc();
  const usuario = lerUsuario();
  const [forms, setForms] = useState<Formulario[] | null>(null);
  const [erro, setErro] = useState(false);
  const [estado, setEstado] = useState<EstadoTermos>(() => lerEstadoTermos());
  const limpou = useRef(false);

  useEffect(() => {
    let vivo = true;
    carregarSemana(0)
      .then((d) => vivo && setForms(d.formularios))
      .catch(() => vivo && setErro(true));
    return () => {
      vivo = false;
    };
  }, []);

  // Começa os termos pendentes do zero (sem "já enviado" nem rascunho antigo, usando o preenchimento padrão).
  useEffect(() => {
    if (limpou.current) return;
    limpou.current = true;
    for (const t of TERMOS) {
      if (!lerEstadoTermos().itens[t.id]) {
        marcar(t.id, null);
        try {
          localStorage.removeItem(chaveDaFamilia.rascunho(t.id));
        } catch {
          /* sem armazenamento */
        }
      }
    }
  }, [marcar]);

  const atual = proximoTermoPendente(estado);
  const feitos = TERMOS.filter((t) => estado.itens[t.id]).length;

  const salvar = (e: EstadoTermos) => {
    gravarEstadoTermos(e);
    setEstado(e);
  };

  const terminou = estado.situacao === 'ativo' || (!atual && estado.situacao !== 'inativo');
  useEffect(() => {
    if (terminou && estado.situacao !== 'ativo') {
      salvar({ ...estado, situacao: 'ativo' });
      marcar('semana-0', 'enviado');
      liberarProxima(familiaAtual(), 0);
      registrarLog('Matrícula efetivada', 'Jornada IJC', 'Termos obrigatórios aceitos.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminou]);

  if (estado.situacao === 'inativo') {
    return (
      <div className="sw-solo__cartao sw-solo__cartao--centro">
        <span className="sw-solo__ic sw-solo__ic--aviso">
          <ShieldAlert size={30} aria-hidden="true" />
        </span>
        <h1>Participação encerrada</h1>
        <p>
          Sem o aceite do TCLE e do TALE não é possível participar da jornada. A sua decisão foi registrada e o seu usuário foi excluído, sem nenhum prejuízo ao
          atendimento da família no Instituto Jô Clemente.
        </p>
        <p className="sw-solo__peq">Se mudou de ideia, fale com a equipe do IJC para receber um novo convite.</p>
        <button
          type="button"
          className="sw-btn sw-btn--sec"
          onClick={() => {
            sairDoUsuario();
            window.location.href = '/login';
          }}
        >
          Voltar para o login
        </button>
      </div>
    );
  }

  if (terminou) {
    const docs = lerDocumentos().filter((d) => TERMOS.some((t) => t.id === d.id));
    return (
      <div className="sw-solo__cartao sw-solo__cartao--centro">
        <span className="sw-solo__ic">
          <Check size={30} strokeWidth={3} aria-hidden="true" />
        </span>
        <h1>Matrícula efetivada</h1>
        <p>Obrigado! Os termos foram registrados e a sua jornada está liberada. Você pode baixar a cópia de cada termo em PDF.</p>
        <ul className="sw-solo__docs">
          {docs.map((d: DocumentoUsuario) => (
            <li key={d.id}>
              <span>{d.nome}</span>
              <button type="button" className="sw-btn sw-btn--mini" onClick={() => baixarDocumento(d)}>
                <Download size={14} aria-hidden="true" /> PDF
              </button>
            </li>
          ))}
        </ul>
        <a className="sw-btn" href={URL_JORNADA}>
          Começar a jornada <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (erro) return <div className="sw-solo__cartao">Não deu para carregar os termos. Recarregue a página.</div>;
  if (!forms || !atual) return <p className="sw-carregando">Carregando…</p>;
  const form = forms.find((f) => f.id === atual.id);
  if (!form) return <div className="sw-solo__cartao">Termo não encontrado.</div>;
  const modulo = MODULOS[0];
  const fam = lerFamilia(familiaAtual());
  const iniciais = valoresDemoTermo(
    form,
    usuario?.nome ?? fam?.nome ?? 'Marcos Vinícius Teixeira',
    fam?.pessoa ?? 'Bento',
    fam?.parentesco ?? 'Pai',
    usuario?.login ?? fam?.email ?? 'familia@email.com',
  );

  return (
    <div className="sw-solo__fluxo">
      <div className="sw-solo__passos" role="group" aria-label="Termos de aceite">
        {TERMOS.map((t, i) => (
          <div key={t.id} className={`sw-solo__passo${estado.itens[t.id] ? ' ok' : t.id === atual.id ? ' at' : ''}`}>
            <span>{estado.itens[t.id] ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : i + 1}</span>
            {t.sigla}
            {!t.obrigatorio && <small>opcional</small>}
          </div>
        ))}
      </div>
      <p className="sw-solo__intro">
        Termo {feitos + 1} de {TERMOS.length}. {atual.obrigatorio ? 'Para participar, é preciso ler e aceitar este termo.' : 'Este termo é opcional: você pode autorizar algumas finalidades e recusar outras.'}
      </p>
      <FormularioIJC
        key={form.id}
        form={form}
        semana={0}
        modulo={modulo}
        acesso={acessoDoFormulario(form.nome, 0)}
        permitirRecusar
        avisoRecusa={atual.obrigatorio ? 'Cancelar este termo encerra a sua participação e exclui o seu usuário. Deseja mesmo cancelar?' : undefined}
        valoresIniciais={iniciais}
        onFechar={() => {
          window.location.href = '/login';
        }}
        onEnviado={({ recusa, vals }) => {
          const nome = atual.nome;
          const em = new Date().toISOString();
          const resultado = recusa ? 'recusado' : 'aceito';
          const pdf = gerarPdfTermo(form, vals, usuario?.nome ?? 'Participante', (s) => secaoVisivel(s, 0, vals as never), (c) => campoVisivel(c, vals as never), nome);
          guardarDocumento({ id: atual.id, nome, em, dataUrl: pdf });
          registrarLog(recusa ? 'Recusou o termo' : 'Aceitou o termo', nome, recusa ? 'Decisão de não participar registrada.' : 'Aceite registrado e PDF gerado.');
          const itens = { ...estado.itens, [atual.id]: { resultado, em } as const };
          // TCLE/TALE obrigatórios: recusa exclui o usuário. O termo de imagem e voz é opcional.
          const inativa = recusa && atual.obrigatorio;
          const prox = { ...estado, itens, situacao: inativa ? ('inativo' as const) : estado.situacao };
          if (inativa) {
            registrarLog('Usuário excluído', nome, 'Recusa de termo obrigatório.', 'Usuários');
            excluirFamilia(familiaAtual());
          }
          salvar(prox);
          return false;
        }}
      />
    </div>
  );
}

export default function AceiteTermos() {
  return (
    <IjcShell pagina="jornada" limpo semGate>
      <div className="sw sw-solo">
        <header className="sw-solo__topo">
          <img src="/images/ijc/logo-ijc.png" alt="Instituto Jô Clemente" />
        </header>
        <div className="sw-solo__corpo">
          <Fluxo />
        </div>
      </div>
    </IjcShell>
  );
}
