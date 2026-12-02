import nodemailer from 'nodemailer';

export default async function handler(req: any, res: any) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { email, fullName, accessDays } = body || {};

    if (!email) {
      return res.status(400).json({ error: 'E-mail do usuário é obrigatório' });
    }

    const name = fullName ? fullName.trim() : 'Aluno';
    const days = accessDays || 7;
    const loginUrl = 'https://lector-lms-lector.vercel.app/login';

    const user = process.env.EMAIL_USER || 'sitelector@gmail.com';
    const pass = process.env.EMAIL_PASS || 'qtyz kgcv wjdx xkwa';

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: user.trim(),
        pass: pass.trim().replace(/\s+/g, ' '), // garante formato app password
      },
    });

    const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Acesso Liberado • Lector Tecnologia</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #334155;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%;
      background-color: #f1f5f9;
      padding: 40px 15px;
      box-sizing: border-box;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01);
      border: 1px solid #e2e8f0;
    }
    .header {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      padding: 32px 30px;
      text-align: center;
      border-bottom: 3px solid #FF7A1A;
    }
    .brand-title {
      color: #ffffff;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.5px;
      margin: 0;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .brand-accent {
      color: #FF7A1A;
    }
    .content {
      padding: 36px 32px 30px;
    }
    .badge {
      display: inline-block;
      background-color: #FEF3C7;
      color: #B45309;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 6px 14px;
      border-radius: 20px;
      margin-bottom: 20px;
      border: 1px solid #FDE68A;
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 14px;
      line-height: 1.35;
    }
    p {
      font-size: 15px;
      line-height: 1.65;
      color: #475569;
      margin: 0 0 20px;
    }
    .info-card {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #FF7A1A;
      border-radius: 10px;
      padding: 20px;
      margin: 24px 0 28px;
    }
    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 7px 0;
      border-bottom: 1px dashed #e2e8f0;
      font-size: 14px;
    }
    .info-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .info-label {
      color: #64748b;
      font-weight: 500;
    }
    .info-value {
      color: #0f172a;
      font-weight: 700;
    }
    .btn-container {
      text-align: center;
      margin: 32px 0 24px;
    }
    .btn {
      display: inline-block;
      background: linear-gradient(135deg, #FF7A1A 0%, #EA580C 100%);
      color: #ffffff !important;
      font-size: 16px;
      font-weight: 700;
      text-decoration: none;
      padding: 16px 36px;
      border-radius: 10px;
      box-shadow: 0 4px 14px rgba(255, 122, 26, 0.35);
      transition: all 0.2s ease;
    }
    .features-list {
      margin: 24px 0;
      padding: 0;
      list-style: none;
    }
    .features-list li {
      position: relative;
      padding-left: 26px;
      margin-bottom: 10px;
      font-size: 14px;
      color: #475569;
      line-height: 1.5;
    }
    .features-list li::before {
      content: '✓';
      position: absolute;
      left: 0;
      color: #10B981;
      font-weight: 800;
      font-size: 16px;
    }
    .footer {
      background-color: #f8fafc;
      padding: 24px 30px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
      font-size: 12px;
      color: #94a3b8;
      line-height: 1.6;
    }
    .footer a {
      color: #FF7A1A;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      
      <!-- Top Header -->
      <div class="header">
        <div class="brand-title">
          LECTOR<span class="brand-accent">.</span> TECNOLOGIA
        </div>
      </div>

      <!-- Main Content -->
      <div class="content">
        <div class="badge">✨ Acesso Aprovado</div>
        
        <h1>Olá, ${name}! 🎉</h1>
        
        <p>
          Temos uma excelente notícia: o seu cadastro na plataforma de treinamentos e desenvolvimento corporativo da <strong>Lector</strong> foi analisado e <strong>aprovado com sucesso</strong>!
        </p>

        <div class="info-card">
          <div class="info-item">
            <span class="info-label">Usuário:</span>
            <span class="info-value">${name}</span>
          </div>
          <div class="info-item">
            <span class="info-label">E-mail de login:</span>
            <span class="info-value">${email}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Período de Acesso:</span>
            <span class="info-value" style="color: #059669;">${days} dias liberados</span>
          </div>
          <div class="info-item">
            <span class="info-label">Status da Conta:</span>
            <span class="info-value" style="color: #059669;">Ativo / Aprovado</span>
          </div>
        </div>

        <p>
          Agora você já pode acessar nossa vitrine completa de cursos práticos, trilhas de inteligência artificial, materiais interativos em SCORM, avaliações e emitir seus certificados oficiais.
        </p>

        <ul class="features-list">
          <li><strong>Cursos Práticos de IA & Produtividade</strong> aplicados aos negócios</li>
          <li><strong>Lívia AI</strong> — sua consultora e assistente de aprendizado 24h</li>
          <li><strong>Emissão de Certificados</strong> oficiais com validação de competências</li>
        </ul>

        <!-- CTA Button -->
        <div class="btn-container">
          <a href="${loginUrl}" target="_blank" class="btn">
            Acessar Plataforma Agora &rarr;
          </a>
        </div>

        <p style="font-size: 13px; color: #64748b; text-align: center; margin-top: 16px;">
          Link direto: <a href="${loginUrl}" style="color: #FF7A1A;">${loginUrl}</a>
        </p>
      </div>

      <!-- Footer -->
      <div class="footer">
        <p style="margin: 0 0 6px;">
          <strong>Lector Tecnologia</strong> &bull; Educação Corporativa & Soluções em IA
        </p>
        <p style="margin: 0;">
          Dúvidas ou suporte? Responda diretamente a este e-mail ou contate <a href="mailto:sitelector@gmail.com">sitelector@gmail.com</a>.
        </p>
      </div>

    </div>
  </div>
</body>
</html>
    `;

    const info = await transporter.sendMail({
      from: '"Lector Tecnologia" <sitelector@gmail.com>',
      to: email,
      subject: `🎉 Acesso Liberado! Bem-vindo à Plataforma Lector, ${name}`,
      html: htmlContent,
    });

    return res.status(200).json({
      success: true,
      message: 'E-mail de aprovação enviado com sucesso!',
      messageId: info.messageId,
    });
  } catch (error: any) {
    console.error('Erro ao enviar e-mail de aprovação:', error);
    return res.status(500).json({
      error: error.message || 'Erro ao processar envio de e-mail',
    });
  }
}
