import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Leaf, Phone } from 'lucide-react';
import './ijc.css';
import { AutoPreencher } from './AutoPreencher';
import { liberarProxima } from './base';
import { familiaAtual } from '../../lib/ijcContexto';
import { lerEstadoTermos, lerUsuario, termosConcluidos } from './termos';
import {
  CHAVE_CALMO,
  CHAVE_PERFIL,
  PERFIS,
  lerProgresso,
  salvarProgresso,
  type Modulo,
  type Perfil,
  type Progresso,
} from '../../data/ijc/jornada';

export const URL_VITRINE = '/?vitrine=vit-ijc-jornada';
export const URL_JORNADA = '/ijc/semana/0';
export const urlSemana = (n: number) => `/ijc/semana/${n}`;

interface Ctx {
  perfil: Perfil;
  setPerfil: (p: Perfil) => void;
  calmo: boolean;
  setCalmo: (v: boolean) => void;
  progresso: Progresso;
  marcar: (id: string, status: 'rascunho' | 'enviado' | null) => void;
}

const IjcCtx = createContext<Ctx | null>(null);

export function useIjc(): Ctx {
  const c = useContext(IjcCtx);
  if (!c) throw new Error('useIjc fora do IjcShell');
  return c;
}

function ler<T extends string>(chave: string, padrao: T, validos: readonly string[]): T {
  try {
    const v = localStorage.getItem(chave);
    return v && validos.includes(v) ? (v as T) : padrao;
  } catch {
    return padrao;
  }
}

function grava(chave: string, valor: string) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    /* sem armazenamento */
  }
}

/** Variáveis de cor do módulo, para usar em `style`. */
export const corDoModulo = (m: Modulo) =>
  ({ '--cor': m.cor, '--tinta': m.tinta, '--claro': m.claro }) as React.CSSProperties;

export function Onda({ cor = 'var(--nevoa)', className = 'ijc-hero__onda' }: { cor?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 30 C 120 6, 240 6, 360 30 S 600 54, 720 30 S 960 6, 1080 30 S 1320 54, 1440 30 L1440 56 L0 56 Z"
        fill={cor}
      />
    </svg>
  );
}

/** Troca "[nome]" e "[nome da pessoa autista]" por um marcador visual. */
export function RotuloRico({ texto }: { texto: string }) {
  const partes = texto.split(/(\[[^\]]+\])/g);
  return (
    <>
      {partes.map((p, i) =>
        /^\[[^\]]+\]$/.test(p) ? (
          <span key={i} className="ijc-nome" title="Aqui entra o nome da pessoa autista">
            {p.slice(1, -1).replace(/^nome da pessoa autista$/i, 'nome')}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  );
}

function Topo({ pagina }: { pagina: 'jornada' | 'semana' }) {
  const { perfil, setPerfil, calmo, setCalmo } = useIjc();
  return (
    <header className="ijc-topo">
      <div className="ijc-wrap ijc-topo__in">
        <a className="ijc-topo__logo" href={URL_VITRINE} aria-label="Instituto Jô Clemente: voltar para a vitrine">
          <img src="/images/ijc/logo-ijc-horizontal-branco.png" alt="Instituto Jô Clemente" />
        </a>
        <nav className="ijc-topo__nav" aria-label="Navegação da jornada">
          <a href={URL_VITRINE}>Vitrine</a>
          <a href={URL_JORNADA} aria-current={pagina === 'jornada' ? 'page' : undefined}>
            Jornada
          </a>
          <a href="/login">
            Login
          </a>
        </nav>
        <div className="ijc-topo__dir">
          <label className="ijc-perfil">
            <span>Ver como</span>
            <select value={perfil} onChange={(e) => setPerfil(e.target.value as Perfil)} aria-label="Ver a jornada como">
              {PERFIS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.rotulo}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="ijc-calmo" aria-pressed={calmo} onClick={() => setCalmo(!calmo)} title="Desliga animações e suaviza as cores">
            <Leaf size={18} aria-hidden="true" />
            <span>Modo calmo</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function Rodape() {
  return (
    <footer className="ijc-rodape">
      <Onda cor="var(--nevoa)" className="ijc-rodape__onda" />
      <div className="ijc-wrap">
        <div className="ijc-rodape__in">
          <div>
            <div className="ijc-rodape__logo">
              <img src="/images/ijc/logo-ijc.png" alt="Instituto Jô Clemente" />
            </div>
            <p>
              Método IJC de Suporte Familiar para TEA. Uma jornada de 26 semanas para a família, com encontros semanais,
              microaulas, guias, manuais e prática na rotina.
            </p>
          </div>
          <div>
            <h4>Pesquisa</h4>
            <p>Avaliação do Método IJC de Suporte Familiar para TEA sobre a sobrecarga de cuidadores.</p>
            <p style={{ marginTop: 8 }}>Centro de Ensino, Pesquisa e Inovação (CEPI-IJC).</p>
          </div>
          <div>
            <h4>Precisa de ajuda agora?</h4>
            <ul>
              <li>
                <a href="tel:188">
                  <Phone size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                  188 · CVV · 24 horas
                </a>
              </li>
              <li>
                <a href="tel:192">
                  <Phone size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                  192 · SAMU · risco iminente
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="ijc-rodape__base">
          <span>Instituto Jô Clemente · cuidar de quem cuida, sem deixar ninguém para trás.</span>
          <span>Na plataforma Lector</span>
        </div>
      </div>
    </footer>
  );
}

/** Só entra na jornada quem fez login e, sendo cuidador, aceitou os termos obrigatórios; senão, volta ao login. */
export function useGateTermos(semGate = false): boolean {
  const [liberado, setLiberado] = useState(semGate);
  useEffect(() => {
    if (semGate) return;
    const u = lerUsuario();
    if (!u) {
      window.location.replace('/ijc/login');
      return;
    }
    if (u.perfil === 'cuidador' && !termosConcluidos()) {
      window.location.replace(lerEstadoTermos().situacao === 'inativo' ? '/ijc/login' : '/ijc/termos');
      return;
    }
    setLiberado(true);
  }, [semGate]);
  return liberado;
}

export function IjcShell({ pagina, children, limpo = false, semGate = false, perfilInicial }: { pagina: 'jornada' | 'semana'; children: React.ReactNode; limpo?: boolean; semGate?: boolean; perfilInicial?: Perfil }) {
  const [perfil, setPerfilSt] = useState<Perfil>(() => perfilInicial ?? ler<Perfil>(CHAVE_PERFIL, 'familia', PERFIS.map((p) => p.id)));
  const [calmo, setCalmoSt] = useState<boolean>(() => ler<'0' | '1'>(CHAVE_CALMO, '0', ['0', '1']) === '1');
  const [progresso, setProgresso] = useState<Progresso>(() => lerProgresso());

  const setPerfil = useCallback((p: Perfil) => {
    setPerfilSt(p);
    grava(CHAVE_PERFIL, p);
  }, []);
  const setCalmo = useCallback((v: boolean) => {
    setCalmoSt(v);
    grava(CHAVE_CALMO, v ? '1' : '0');
  }, []);
  const marcar = useCallback((id: string, status: 'rascunho' | 'enviado' | null) => {
    setProgresso((prev) => {
      const prox = { ...prev };
      if (status) prox[id] = status;
      else delete prox[id];
      salvarProgresso(prox);
      return prox;
    });
    // A família concluiu a semana: a próxima é liberada (é o que a equipe vê como "semana atual").
    const m = id.match(/^semana-(\d+)$/);
    if (m && status === 'enviado' && lerUsuario()?.perfil === 'cuidador') liberarProxima(familiaAtual(), Number(m[1]));
  }, []);

  useEffect(() => {
    const t = document.title;
    document.title = 'Jornada IJC · Instituto Jô Clemente';
    return () => {
      document.title = t;
    };
  }, []);

  const liberado = useGateTermos(semGate);

  const valor = useMemo(() => ({ perfil, setPerfil, calmo, setCalmo, progresso, marcar }), [perfil, setPerfil, calmo, setCalmo, progresso, marcar]);

  return (
    <IjcCtx.Provider value={valor}>
      {!liberado ? null : <div className="ijc" data-calmo={calmo ? '1' : '0'}>
        <a href="#conteudo" className="ijc-sr">
          Pular para o conteúdo
        </a>
        {!limpo && <Topo pagina={pagina} />}
        <main id="conteudo">{children}</main>
        {!limpo && <Rodape />}
        <AutoPreencher />
      </div>}
    </IjcCtx.Provider>
  );
}
