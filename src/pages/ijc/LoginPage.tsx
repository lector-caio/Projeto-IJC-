import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ArrowRight, KeyRound, RotateCcw } from 'lucide-react';
import './ijc.css';
import { CHAVE_PERFIL } from '../../data/ijc/jornada';
import { NOME_DO_PERFIL, gravarPerfilAtivo } from '../../lib/perfilAtivo';
import { gravarUsuario, lerEstadoTermos, registrarLog, type Usuario } from './termos';
import { SENHA_DEMO, autenticarFamilia, definirSenha, reiniciarDemonstracao, type Familia } from './base';

/** Contas da demonstração: uma família no meio da jornada, uma que acabou de chegar e a equipe. */
const CONTAS = [
  { rotulo: 'Família · Ana Paula Ribeiro', sub: 'Mãe do Davi · Semana 7', login: 'ana.ribeiro@email.com' },
  { rotulo: 'Família · Marcos Teixeira', sub: 'Pai do Bento · chegando (termos)', login: 'marcos.teixeira@email.com' },
  { rotulo: 'Usuário de teste · Termos', sub: 'Sempre cai nos termos (aceitar ou recusar)', login: 'termos@ijc.org.br' },
  { rotulo: 'Multiplicador · Guilherme', sub: 'Conduz os encontros', login: 'multiplicador@ijc.org.br' },
  { rotulo: 'Avaliador · Lucas', sub: 'Aplica T0, T1 e T2', login: 'avaliador@ijc.org.br' },
  { rotulo: 'Supervisor · Alex', sub: 'Acompanha tudo', login: 'supervisor@ijc.org.br' },
];

const INATIVO = 'Este usuário foi excluído porque um termo obrigatório não foi aceito. Fale com a equipe do IJC para receber um novo convite.';

export function LoginPage() {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  /** Primeiro acesso de uma família: cria a própria senha antes de seguir para os termos. */
  const [primeiro, setPrimeiro] = useState<Familia | null>(null);
  const [nova, setNova] = useState('');
  const [confirma, setConfirma] = useState('');

  const perfilDaEquipe = (login: string): Usuario['perfil'] | null => {
    const l = login.toLowerCase();
    if (l.includes('multiplicador')) return 'multiplicador';
    if (l.includes('avaliador')) return 'avaliador';
    if (l.includes('supervisor')) return 'supervisor';
    return null;
  };

  const entrarComoFamilia = (f: Familia) => {
    gravarUsuario({ login: f.email, nome: f.nome, perfil: 'cuidador', familia: f.id });
    gravarPerfilAtivo('cuidador');
    try {
      localStorage.setItem(CHAVE_PERFIL, 'familia');
    } catch {
      /* ignore */
    }
    registrarLog('Fez login', 'Plataforma', `Família ${f.codigo}.`, 'Usuários');
    const estado = lerEstadoTermos(f.id);
    if (estado.situacao === 'inativo') {
      setAviso(INATIVO);
      return;
    }
    window.location.href = estado.situacao === 'ativo' ? `/ijc/semana/${f.semana}` : '/ijc/termos';
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAviso(null);
    const equipe = perfilDaEquipe(usuario);
    if (equipe) {
      gravarUsuario({ login: usuario, nome: NOME_DO_PERFIL[equipe] ?? equipe, perfil: equipe });
      gravarPerfilAtivo(equipe);
      try {
        localStorage.setItem(CHAVE_PERFIL, { multiplicador: 'multiplicadora', avaliador: 'avaliador', supervisor: 'supervisor', cuidador: 'familia' }[equipe]);
      } catch {
        /* ignore */
      }
      registrarLog('Fez login', 'Plataforma', `Perfil: ${equipe}.`, 'Usuários');
      window.location.href = '/admin.html#trilhas';
      return;
    }
    const r = autenticarFamilia(usuario, senha);
    if (!r) {
      setAviso('Não encontramos este e-mail. Use o e-mail que recebeu o convite da equipe do IJC.');
      return;
    }
    if (!r.ok) {
      setAviso(r.erro);
      return;
    }
    if (r.familia.primeiroAcesso) {
      setPrimeiro(r.familia);
      return;
    }
    entrarComoFamilia(r.familia);
  };

  const criarSenha = (e: React.FormEvent) => {
    e.preventDefault();
    if (nova.length < 6) return setAviso('A senha precisa ter pelo menos 6 caracteres.');
    if (nova !== confirma) return setAviso('As duas senhas não são iguais.');
    if (!primeiro) return;
    definirSenha(primeiro.id, nova);
    entrarComoFamilia({ ...primeiro, primeiroAcesso: false, senha: nova });
  };

  return (
    <div className="ijc-apple-login-bg">
      <div className="ijc-apple-login-card">
        <div className="ijc-apple-login-logo">
          <img src="/images/ijc/logo-ijc.png" alt="Instituto Jô Clemente" />
        </div>

        {primeiro ? (
          <>
            <h1 className="ijc-apple-login-title">Boas-vindas, {primeiro.nome.split(' ')[0]}!</h1>
            <p className="ijc-apple-login-sub">Este é o seu primeiro acesso. Crie uma senha só sua para entrar nas próximas vezes.</p>
            {aviso && <div className="ijc-apple-alert-box">{aviso}</div>}
            <form onSubmit={criarSenha} className="ijc-apple-form">
              <div className="ijc-apple-field">
                <div className="ijc-apple-input-box">
                  <KeyRound size={17} className="ijc-apple-input-icon" />
                  <input type="password" required placeholder="Nova senha (mínimo 6 caracteres)" value={nova} onChange={(e) => setNova(e.target.value)} />
                </div>
              </div>
              <div className="ijc-apple-field">
                <div className="ijc-apple-input-box">
                  <KeyRound size={17} className="ijc-apple-input-icon" />
                  <input type="password" required placeholder="Repita a nova senha" value={confirma} onChange={(e) => setConfirma(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="ijc-apple-btn-submit">
                <span>Criar senha e continuar</span>
                <ArrowRight size={17} />
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="ijc-apple-login-title">Entrar</h1>
            <p className="ijc-apple-login-sub">Método IJC de Suporte Familiar para TEA</p>

            {aviso && <div className="ijc-apple-alert-box">{aviso}</div>}

            <form onSubmit={handleLogin} className="ijc-apple-form">
              <div className="ijc-apple-field">
                <div className="ijc-apple-input-box">
                  <Mail size={17} className="ijc-apple-input-icon" />
                  <input type="text" required placeholder="E-mail" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
                </div>
              </div>

              <div className="ijc-apple-field">
                <div className="ijc-apple-input-box">
                  <Lock size={17} className="ijc-apple-input-icon" />
                  <input type={mostrarSenha ? 'text' : 'password'} required placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} />
                  <button type="button" className="ijc-apple-pw-toggle" onClick={() => setMostrarSenha(!mostrarSenha)} title={mostrarSenha ? 'Ocultar' : 'Exibir'}>
                    {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="ijc-apple-btn-submit">
                <span>Acessar</span>
                <ArrowRight size={17} />
              </button>
            </form>

            <div className="ijc-demo">
              <p>
                Demonstração · senha <b>{SENHA_DEMO}</b> para as contas abaixo
              </p>
              <ul>
                {CONTAS.map((c) => (
                  <li key={c.login}>
                    <button
                      type="button"
                      onClick={() => {
                        setUsuario(c.login);
                        setSenha(SENHA_DEMO);
                        setAviso(null);
                      }}
                    >
                      <b>{c.rotulo}</b>
                      <small>{c.sub}</small>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="ijc-demo__reset"
                onClick={() => {
                  reiniciarDemonstracao();
                  setAviso('Demonstração reiniciada: tudo voltou ao início.');
                }}
              >
                <RotateCcw size={13} aria-hidden="true" /> Reiniciar demonstração
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
