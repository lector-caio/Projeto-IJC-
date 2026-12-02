/**
 * livia-widget.js — Widget flutuante de Bate-Papo Comercial e Consultivo da Lívia
 */
(function () {
  'use strict';

  if (window.__LIVIA_WIDGET_MOUNTED__) return;
  window.__LIVIA_WIDGET_MOUNTED__ = true;

  var CSS = `
    .livia-fab {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 99990;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 58px;
      height: 58px;
      padding: 0;
      border: none;
      border-radius: 50%;
      cursor: pointer;
      color: #fff;
      background: linear-gradient(135deg, #FF8A24 0%, #FF7A1A 50%, #F2680D 100%);
      box-shadow: 0 8px 24px rgba(246, 107, 10, 0.42);
      transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
      animation: livia-fab-pulse 3s ease-in-out infinite;
    }
    .livia-fab:hover {
      transform: translateY(-3px) scale(1.08);
      box-shadow: 0 12px 32px rgba(246, 107, 10, 0.52), 0 0 0 6px rgba(255, 122, 26, 0.15);
    }
    .livia-fab:active {
      transform: translateY(-1px) scale(0.96);
    }
    .livia-fab svg {
      width: 26px;
      height: 26px;
    }
    .livia-fab-badge {
      position: absolute;
      top: 2px;
      right: 2px;
      width: 14px;
      height: 14px;
      background: #10b981;
      border: 2.5px solid #fff;
      border-radius: 50%;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    @keyframes livia-fab-pulse {
      0%, 100% { box-shadow: 0 8px 24px rgba(246,107,10,0.42), 0 0 0 0 rgba(255,122,26,0); }
      50% { box-shadow: 0 8px 24px rgba(246,107,10,0.42), 0 0 0 8px rgba(255,122,26,0.15); }
    }
    .livia-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 99995;
      background: rgba(0, 16, 38, 0.4);
      backdrop-filter: blur(3px);
      animation: livia-fade-in 0.2s ease;
    }
    @keyframes livia-fade-in {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    .livia-chat-container {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 99996;
      width: 390px;
      max-width: calc(100vw - 32px);
      height: 580px;
      max-height: calc(100vh - 48px);
      background: #FFFFFF;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 24px 70px rgba(0, 16, 38, 0.35), 0 0 0 1px rgba(0, 16, 38, 0.08);
      font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
      display: flex;
      flex-direction: column;
      animation: livia-slide-up 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    @keyframes livia-slide-up {
      from { opacity: 0; transform: translateY(24px) scale(0.95); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    .livia-chat-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      background: linear-gradient(135deg, #001A3D 0%, #002B66 100%);
      color: #fff;
    }
    .livia-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      background: #F8FAFC;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .livia-msg-row {
      display: flex;
      gap: 10px;
      align-items: flex-end;
    }
    .livia-msg-row.user-row {
      justify-content: flex-end;
    }
    .livia-msg-avatar {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: linear-gradient(135deg, #FF8A24, #FF7A1A);
      color: white;
      font-weight: 800;
      font-size: 11px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .livia-msg-bubble {
      padding: 12px 14px;
      border-radius: 16px;
      font-size: 13px;
      line-height: 1.5;
      max-width: 85%;
    }
    .livia-bubble {
      background: #FFFFFF;
      color: #1E293B;
      border: 1px solid #E2E8F0;
      border-bottom-left-radius: 4px;
    }
    .user-bubble {
      background: linear-gradient(135deg, #FF8A24 0%, #FF7A1A 100%);
      color: #FFFFFF;
      border-bottom-right-radius: 4px;
    }
    .livia-option-pill {
      display: block;
      width: 100%;
      padding: 7px 10px;
      margin-top: 6px;
      border-radius: 8px;
      border: 1px solid #E2E8F0;
      background: #F8FAFC;
      color: #0F2D6B;
      font-size: 11.5px;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
    }
    .livia-option-pill:hover {
      background: #EFF6FF;
      color: #002B66;
    }
    .livia-chat-footer {
      padding: 10px 14px;
      background: #FFFFFF;
      border-top: 1px solid #E2E8F0;
    }
    .livia-input-form {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #F1F5F9;
      border-radius: 12px;
      padding: 4px 6px 4px 12px;
    }
    .livia-chat-input {
      flex: 1;
      border: none;
      background: transparent;
      outline: none;
      font-size: 13px;
      color: #1E293B;
    }
    .livia-send-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: none;
      background: #FF7A1A;
      color: #FFFFFF;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `;

  var style = document.createElement('style');
  style.innerHTML = CSS;
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.id = 'livia-standalone-root';
  document.body.appendChild(root);

  var fab = document.createElement('button');
  fab.className = 'livia-fab';
  fab.title = 'Fale com a Lívia — Consultora Lector';
  fab.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
    <span class="livia-fab-badge"></span>
  `;
  root.appendChild(fab);

  var backdrop = document.createElement('div');
  backdrop.className = 'livia-modal-backdrop';
  backdrop.style.display = 'none';
  root.appendChild(backdrop);

  var chatContainer = document.createElement('div');
  chatContainer.className = 'livia-chat-container';
  chatContainer.style.display = 'none';
  chatContainer.innerHTML = `
    <div class="livia-chat-header">
      <div style="display: flex; align-items: center; gap: 10px;">
        <div style="width: 32px; height: 32px; border-radius: 50%; background: #FF7A1A; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 12px;">L</div>
        <div>
          <div style="font-weight: 700; font-size: 13px;">Lívia • Consultora Lector</div>
          <div style="font-size: 11px; opacity: 0.8;">Especialista em Educação Corporativa & IA</div>
        </div>
      </div>
      <button id="livia-close-standalone" style="background: none; border: none; color: #fff; font-size: 20px; cursor: pointer; padding: 4px;">×</button>
    </div>
    <div class="livia-chat-messages" id="livia-msgs-area">
      <div class="livia-msg-row">
        <div class="livia-msg-avatar">L</div>
        <div class="livia-msg-bubble livia-bubble">
          Olá! 👋 Sou a <b>Lívia</b>, consultora da Lector.<br><br>
          Como posso te ajudar hoje?
          <button class="livia-option-pill" onclick="window.__liviaSend('Como a Lector funciona?')">🚀 Como a Lector funciona?</button>
          <button class="livia-option-pill" onclick="window.__liviaSend('Quais as capacidades de IA?')">🤖 Quais as capacidades de IA?</button>
          <button class="livia-option-pill" onclick="window.__liviaSend('Quero agendar uma conversa com um especialista')">📅 Agendar com Especialista</button>
        </div>
      </div>
    </div>
    <div class="livia-chat-footer">
      <form class="livia-input-form" id="livia-standalone-form">
        <input type="text" id="livia-standalone-input" placeholder="Digite sua dúvida..." class="livia-chat-input" />
        <button type="submit" class="livia-send-btn">➔</button>
      </form>
    </div>
  `;
  root.appendChild(chatContainer);

  function openChat() {
    backdrop.style.display = 'block';
    chatContainer.style.display = 'flex';
    var input = document.getElementById('livia-standalone-input');
    if (input) input.focus();
  }

  function closeChat() {
    backdrop.style.display = 'none';
    chatContainer.style.display = 'none';
  }

  fab.onclick = openChat;
  backdrop.onclick = closeChat;
  document.getElementById('livia-close-standalone').onclick = closeChat;

  function appendUserMsg(text) {
    var area = document.getElementById('livia-msgs-area');
    var row = document.createElement('div');
    row.className = 'livia-msg-row user-row';
    row.innerHTML = `<div class="livia-msg-bubble user-bubble">${text}</div>`;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
  }

  function appendLiviaMsg(text, options) {
    var area = document.getElementById('livia-msgs-area');
    var row = document.createElement('div');
    row.className = 'livia-msg-row';
    var optHtml = '';
    if (options && options.length) {
      options.forEach(function (opt) {
        optHtml += `<button class="livia-option-pill" onclick="window.__liviaSend('${opt}')">${opt}</button>`;
      });
    }
    row.innerHTML = `
      <div class="livia-msg-avatar">L</div>
      <div class="livia-msg-bubble livia-bubble">${text}${optHtml}</div>
    `;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
  }

  window.__liviaSend = function (text) {
    appendUserMsg(text);
    setTimeout(function () {
      var q = text.toLowerCase();
      if (q.includes('agendar') || q.includes('reuniao') || q.includes('especialista') || q.includes('comercial') || q.includes('preco') || q.includes('preço')) {
        appendLiviaMsg('Excelente! Nossos consultores realizam uma demonstração personalizada de 15 minutos.<br><br><b>Link de Agendamento:</b><br><a href="https://api.whatsapp.com/send?phone=5511999999999&text=Olá! Gostaria de agendar uma demonstração da Lector." target="_blank" style="color:#FF7A1A;font-weight:bold;">👉 Clique aqui para agendar no WhatsApp</a>', ['📅 Quero agendar pelo formulário', '🚀 Conhecer mais recursos']);
      } else if (q.includes('como funciona') || q.includes('plataforma')) {
        appendLiviaMsg('A <b>Lector</b> reúne LMS Corporativo, Autoria com IA, Conformidade NR-1, Webconferência e Rede Social em um único lugar!', ['📅 Agendar Demonstração', '🤖 Ver sobre IA', '🛡️ Ver sobre NR-1']);
      } else if (q.includes('ia') || q.includes('inteligencia')) {
        appendLiviaMsg('O <b>Copiloto IA Lector</b> gera cursos, questionários interativos e responde dúvidas do time automaticamente com base nas diretrizes da sua empresa!', ['📅 Agendar Demonstração', '🚀 Como funciona a plataforma?']);
      } else {
        appendLiviaMsg('Entendi! A Lector foi desenvolvida para capacitar sua equipe com agilidade e inteligência.<br><br>Deseja falar com um de nossos consultores especializados?', ['📅 Agendar Demonstração', '🚀 Como a Lector funciona?']);
      }
    }, 600);
  };

  document.getElementById('livia-standalone-form').onsubmit = function (e) {
    e.preventDefault();
    var input = document.getElementById('livia-standalone-input');
    var val = (input.value || '').trim();
    if (!val) return;
    input.value = '';
    window.__liviaSend(val);
  };
})();
