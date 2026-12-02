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

    const {
      nome,
      email,
      phone,
      date,
      time,
      objetivo,
      colaboradores,
      interesse,
      timestamp,
    } = body || {};

    const user = process.env.EMAIL_USER || 'sitelector@gmail.com';
    const pass = process.env.EMAIL_PASS || 'qtyz kgcv wjdx xkwa';
    const toRaw = process.env.EMAIL_TO || 'comercial@lectortec.com.br, caio@lectortec.com.br';
    const toList = toRaw.split(',').map((e: string) => e.trim()).join(', ');

    // Formata a data para exibição (caso venha no formato ISO yyyy-mm-dd)
    let dataFormatada = date || 'Não informado';
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      dataFormatada = new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: user.trim(),
        pass: pass.trim().replace(/\s+/g, ' '),
      },
    });

    const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nova Solicitação de Agendamento • Lector</title>
  <style>
    body {
      margin: 0; padding: 0;
      background-color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #334155;
    }
    .wrapper { width: 100%; background-color: #f1f5f9; padding: 40px 15px; box-sizing: border-box; }
    .container {
      max-width: 600px; margin: 0 auto; background: #ffffff;
      border-radius: 16px; overflow: hidden;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.07);
      border: 1px solid #e2e8f0;
    }
    .header {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      padding: 28px 30px; text-align: center;
      border-bottom: 3px solid #FF7A1A;
    }
    .brand-title { color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin: 0; }
    .brand-accent { color: #FF7A1A; }
    .alert-badge {
      display: inline-block;
      background: linear-gradient(135deg, #FF7A1A, #EA580C);
      color: #fff;
      font-size: 12px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.08em;
      padding: 6px 16px; border-radius: 20px;
      margin-top: 12px;
    }
    .content { padding: 32px 32px 24px; }
    h1 { font-size: 20px; font-weight: 700; color: #0f172a; margin: 0 0 8px; }
    p { font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 16px; }
    .info-card {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #FF7A1A;
      border-radius: 10px; padding: 20px; margin: 20px 0 24px;
    }
    .info-item {
      display: flex; justify-content: space-between;
      padding: 8px 0; border-bottom: 1px dashed #e2e8f0;
      font-size: 14px;
    }
    .info-item:last-child { border-bottom: none; padding-bottom: 0; }
    .info-label { color: #64748b; font-weight: 500; }
    .info-value { color: #0f172a; font-weight: 700; text-align: right; max-width: 60%; }
    .highlight { color: #FF7A1A; }
    .footer {
      background-color: #f8fafc; padding: 20px 30px;
      text-align: center; border-top: 1px solid #e2e8f0;
      font-size: 12px; color: #94a3b8; line-height: 1.6;
    }
    .footer a { color: #FF7A1A; text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="brand-title">LECTOR<span class="brand-accent">.</span> TECNOLOGIA</div>
        <div class="alert-badge">📅 Nova Solicitação de Demo</div>
      </div>

      <div class="content">
        <h1>Nova solicitação de demonstração recebida!</h1>
        <p>Um visitante preencheu o formulário de agendamento na plataforma demo da Lector. Confira os dados abaixo e entre em contato para confirmar o horário.</p>

        <div class="info-card">
          <div class="info-item">
            <span class="info-label">👤 Nome</span>
            <span class="info-value">${nome || 'Não informado'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">✉️ E-mail</span>
            <span class="info-value">${email || 'Não informado'}</span>
          </div>
          ${phone ? `
          <div class="info-item">
            <span class="info-label">📱 Telefone/WhatsApp</span>
            <span class="info-value">${phone}</span>
          </div>` : ''}
          <div class="info-item">
            <span class="info-label">📅 Data Solicitada</span>
            <span class="info-value highlight">${dataFormatada}</span>
          </div>
          <div class="info-item">
            <span class="info-label">🕐 Horário Solicitado</span>
            <span class="info-value highlight">${time || 'Não informado'}</span>
          </div>
          ${objetivo ? `
          <div class="info-item">
            <span class="info-label">🎯 Objetivo</span>
            <span class="info-value">${objetivo}</span>
          </div>` : ''}
          ${colaboradores ? `
          <div class="info-item">
            <span class="info-label">👥 Colaboradores</span>
            <span class="info-value">${colaboradores}</span>
          </div>` : ''}
          ${interesse ? `
          <div class="info-item">
            <span class="info-label">💡 Interesse</span>
            <span class="info-value">${interesse}</span>
          </div>` : ''}
          <div class="info-item">
            <span class="info-label">🕒 Solicitado em</span>
            <span class="info-value">${timestamp || new Date().toLocaleString('pt-BR')}</span>
          </div>
        </div>

        <p style="font-size:13px; color:#64748b;">
          📌 <strong>Ação necessária:</strong> Entre em contato com <strong>${email || 'o lead'}</strong> para confirmar a disponibilidade no horário solicitado ou propor um novo horário.
        </p>
      </div>

      <div class="footer">
        <p style="margin: 0 0 4px;"><strong>Lector Tecnologia</strong> • Educação Corporativa &amp; Soluções em IA</p>
        <p style="margin: 0;">Notificação automática gerada pela plataforma demo Lector.</p>
      </div>
    </div>
  </div>
</body>
</html>
    `;

    await transporter.sendMail({
      from: `"Lector Demo — Solicitação de Agendamento" <${user.trim()}>`,
      to: toList,
      replyTo: email || user.trim(),
      subject: `📅 Nova Demo Solicitada: ${nome || 'Visitante'} — ${dataFormatada} às ${time || '?'}`,
      html: htmlContent,
    });

    return res.status(200).json({ success: true, message: 'Notificação enviada com sucesso!' });
  } catch (error: any) {
    console.error('Erro ao enviar notificação de agendamento:', error);
    return res.status(500).json({ error: error.message || 'Erro ao processar envio de e-mail' });
  }
}
