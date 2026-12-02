import './ijc.css';
import { familia as lerFamilia } from './base';
import { TURMAS } from './multiplicador/dados';

/**
 * O e-mail de boas-vindas que a família recebe na matrícula (protótipo: o e-mail não é enviado de verdade,
 * esta página mostra como ele chega na caixa de entrada).
 */
export default function ConvitePage() {
  const id = new URLSearchParams(window.location.search).get('familia') ?? '';
  const f = lerFamilia(id);
  if (!f) return <p style={{ padding: 40 }}>Convite não encontrado.</p>;
  const turma = TURMAS.find((t) => t.id === f.turma);
  return (
    <div className="ijc-email-bg">
      <div className="ijc-email">
        <div className="ijc-email__cab">
          <span>De: <b>Instituto Jô Clemente</b> &lt;jornada@ijc.org.br&gt;</span>
          <span>Para: {f.email}</span>
          <span>Assunto: <b>Boas-vindas à Jornada IJC · seu acesso</b></span>
        </div>
        <div className="ijc-email__corpo">
          <img src="/images/ijc/logo-ijc.png" alt="Instituto Jô Clemente" />
          <h1>Olá, {f.nome.split(' ')[0]}!</h1>
          <p>
            Que bom ter você e o {f.pessoa} com a gente. A sua família foi matriculada na <b>Jornada IJC de Suporte Familiar para TEA</b>, na{' '}
            <b>{turma?.nome}</b>, com início em {turma?.inicio}.
          </p>
          <p>São 26 semanas de encontros com a sua multiplicadora, microaulas curtas, guias, manuais e pequenas práticas na rotina da casa.</p>
          <div className="ijc-email__acesso">
            <p>Seus dados de acesso</p>
            <dl>
              <dt>Endereço</dt>
              <dd>jornada.ijc.org.br</dd>
              <dt>Login</dt>
              <dd>{f.email}</dd>
              <dt>Senha provisória</dt>
              <dd>{f.senha}</dd>
            </dl>
          </div>
          <a className="ijc-email__btn" href="/ijc/login">
            Fazer o primeiro acesso
          </a>
          <p className="ijc-email__peq">
            No primeiro acesso você cria a sua própria senha e lê os termos de participação (TCLE, TALE e uso de imagem e voz). Dúvidas? Responda este e-mail ou
            fale com a equipe do IJC.
          </p>
        </div>
      </div>
      <p className="ijc-email__nota">Protótipo: este é o e-mail que a família recebe. Nenhuma mensagem é enviada de verdade.</p>
    </div>
  );
}
