/**
 * diagnosticScript.ts — Roteiro Interativo de Diagnóstico Corporativo da Lívia
 * Conduz o usuário em um diagnóstico consultivo pós-tour com navegação ativa pela plataforma.
 */

export interface DiagnosticStepResult {
  text: string;
  type: 'text' | 'options' | 'schedule_card';
  options?: { label: string; action: string }[];
  actionEffect?: {
    navigate?: string;
    highlight?: string;
    speak?: string;
  };
}

export function handleDiagnosticAction(action: string): DiagnosticStepResult | null {
  // Início do Diagnóstico
  if (action === 'diag_start') {
    return {
      text: 'Excelente! \uD83C\uDFAF Vamos iniciar o diagnóstico rápido:\n\n**1. Qual é o principal objetivo da sua empresa hoje?**',
      type: 'options',
      options: [
        { label: '\uD83C\uDF93 Treinamento de Colaboradores & Onboarding', action: 'diag_obj_treinamento' },
        { label: '\uD83D\uDEE1\uFE0F Compliance & Treinamentos Obrigatórios', action: 'diag_obj_compliance' },
        { label: '\uD83C\uDFC6 Desenvolvimento de Lideranças', action: 'diag_obj_lideranca' },
        { label: '\uD83D\uDCC8 Vendas & Performance do Time', action: 'diag_obj_vendas' },
      ],
      actionEffect: {
        speak: 'Qual é o principal objetivo da sua empresa hoje?',
      },
    };
  }

  // Objetivo 1: Treinamento & Onboarding
  if (action === 'diag_obj_treinamento') {
    return {
      text: '\uD83C\uDF93 **Ótima escolha!**\n\nO **LMS Corporativo da Lector** é perfeito para estruturar trilhas de onboarding e treinamento em escala — com certificados automáticos, suporte a SCORM e uma experiência estilo streaming para os colaboradores.\n\n**Quantos colaboradores a sua empresa possui?**',
      type: 'options',
      options: [
        { label: '\uD83D\uDC65 Até 100 colaboradores', action: 'diag_size_small_lms' },
        { label: '\uD83C\uDFE2 101 a 500 colaboradores', action: 'diag_size_med_lms' },
        { label: '\uD83D\uDE80 Mais de 500 colaboradores', action: 'diag_size_large_lms' },
      ],
      actionEffect: {
        speak: 'Nosso LMS corporativo oferece trilhas de onboarding, SCORM e certificados automáticos.',
      },
    };
  }

  // Objetivo 2: Compliance
  if (action === 'diag_obj_compliance') {
    return {
      text: '\uD83D\uDEE1\uFE0F **Excelente!**\n\nA Lector possui módulo dedicado a **Compliance & Treinamentos Obrigatórios**, com controle de validade, notificações automáticas, trilhas por cargo e relatórios em tempo real — garantindo conformidade com NR-1, LGPD e auditorias internas.\n\n**Quantos colaboradores a sua empresa possui?**',
      type: 'options',
      options: [
        { label: '\uD83D\uDC65 Até 100 colaboradores', action: 'diag_size_small_lms' },
        { label: '\uD83C\uDFE2 101 a 500 colaboradores', action: 'diag_size_med_lms' },
        { label: '\uD83D\uDE80 Mais de 500 colaboradores', action: 'diag_size_large_lms' },
      ],
      actionEffect: {
        speak: 'Nosso módulo de compliance garante conformidade com NR-1, LGPD e auditorias internas.',
      },
    };
  }

  // Objetivo 3: Desenvolvimento de Lideranças
  if (action === 'diag_obj_lideranca') {
    return {
      text: '\uD83C\uDFC6 **Incrível!**\n\nCom o **PDI (Plano de Desenvolvimento Individual)** e as trilhas de liderança da Lector, você mapeia competências, cria percursos personalizados e acompanha a evolução de cada líder em tempo real.\n\n**Quantos colaboradores a sua empresa possui?**',
      type: 'options',
      options: [
        { label: '\uD83D\uDC65 Até 100 colaboradores', action: 'diag_size_small_lms' },
        { label: '\uD83C\uDFE2 101 a 500 colaboradores', action: 'diag_size_med_lms' },
        { label: '\uD83D\uDE80 Mais de 500 colaboradores', action: 'diag_size_large_lms' },
      ],
      actionEffect: {
        speak: 'Com PDI e trilhas de liderança, você mapeia competências e acompanha a evolução de cada líder.',
      },
    };
  }

  // Objetivo 4: Vendas & Performance
  if (action === 'diag_obj_vendas') {
    return {
      text: '\uD83D\uDCC8 **Perfeito!**\n\nA Lector tem módulos específicos para **Aceleração de Vendas** — gamificação com ranking de performance, trilhas de produto e técnicas de venda, e relatórios de engajamento para gestores acompanharem o time em tempo real.\n\n**Quantos colaboradores a sua empresa possui?**',
      type: 'options',
      options: [
        { label: '\uD83D\uDC65 Até 100 colaboradores', action: 'diag_size_small_ia' },
        { label: '\uD83C\uDFE2 101 a 500 colaboradores', action: 'diag_size_med_ia' },
        { label: '\uD83D\uDE80 Mais de 500 colaboradores', action: 'diag_size_large_ia' },
      ],
      actionEffect: {
        speak: 'Com gamificação, trilhas de produto e relatórios em tempo real, seu time de vendas vai voar!',
      },
    };
  }

  // Foco 1: IA & Autoria
  if (action === 'diag_focus_ia') {
    return {
      text: '\uD83E\uDD16 **Excelente escolha!**\n\nCom o **Copiloto de IA da Lector**, você cria cursos estruturados, pílulas de microlearning e quizzes interativos a partir de manuais ou PDFs em **menos de 30 minutos** — reduzindo em até 80% o tempo e custo de produção de T&D.\n\nPara calibrar a recomendação: **quantos colaboradores sua empresa possui atualmente?**',
      type: 'options',
      options: [
        { label: '\uD83D\uDC65 Até 100 colaboradores', action: 'diag_size_small_ia' },
        { label: '\uD83C\uDFE2 101 a 500 colaboradores', action: 'diag_size_med_ia' },
        { label: '\uD83D\uDE80 Mais de 500 colaboradores', action: 'diag_size_large_ia' },
      ],
      actionEffect: {
        speak: 'Com o Copiloto de IA da Lector você reduz em até 80% o tempo de produção de cursos.',
      },
    };
  }

  // Foco 3: LMS & Escala
  if (action === 'diag_focus_lms') {
    return {
      text: '\uD83C\uDF93 **Perfeito!**\n\nNosso **LMS Corporativo** oferece uma experiência estilo streaming para seus colaboradores: trilhas personalizadas por cargo, suporte a SCORM, player em alta resolução e **emissão automática de certificados com QR Code verificável**.\n\n**Qual o número aproximado de colaboradores?**',
      type: 'options',
      options: [
        { label: '\uD83D\uDC65 Até 100 colaboradores', action: 'diag_size_small_lms' },
        { label: '\uD83C\uDFE2 101 a 500 colaboradores', action: 'diag_size_med_lms' },
        { label: '\uD83D\uDE80 Mais de 500 colaboradores', action: 'diag_size_large_lms' },
      ],
      actionEffect: {
        speak: 'Nosso LMS corporativo oferece trilhas personalizadas, SCORM e certificados com QR Code.',
      },
    };
  }

  // Foco 4: Rede Social & Engajamento
  if (action === 'diag_focus_social') {
    return {
      text: '\uD83C\uDF10 **Excelente!**\n\nA **Rede Social Corporativa da Lector** integra canais temáticos por departamento, feed de conquistas, gamificação com ranking e webconferência ao vivo integrada — unindo comunicação interna e aprendizagem.\n\n**Qual o tamanho da sua equipe?**',
      type: 'options',
      options: [
        { label: '\uD83D\uDC65 Até 100 colaboradores', action: 'diag_size_small_social' },
        { label: '\uD83C\uDFE2 101 a 500 colaboradores', action: 'diag_size_med_social' },
        { label: '\uD83D\uDE80 Mais de 500 colaboradores', action: 'diag_size_large_social' },
      ],
      actionEffect: {
        speak: 'A Rede Social da Lector integra feed corporativo, gamificação e salas ao vivo.',
      },
    };
  }

  // Conclusão do Diagnóstico com Porte da Empresa
  if (action.startsWith('diag_size_')) {
    let focusTitle = 'Ecossistema Completo Lector';
    if (action.includes('_ia')) focusTitle = 'Lector Enterprise + Copiloto IA';
    else if (action.includes('_social')) focusTitle = 'Lector Social + LMS Corporativo';
    else if (action.includes('_lms')) focusTitle = 'LMS Corporativo em Escala';

    return {
      text: `\uD83C\uDFAF **Diagnóstico Corporativo Concluído!**\n\nPara o perfil e escala da sua empresa, o pacote mais vantajoso é o **${focusTitle}**.\n\n\u2728 **Principais Benefícios para o seu cenário:**\n• **1 Contrato, 1 Login**: elimine até 5 ferramentas separadas e reduza o custo total (TCO);\n• **Implantação Ágil**: migração assistida dos seus conteúdos existentes com gerente de conta dedicado;\n• **Segurança Enterprise**: conformidade total com a LGPD e criptografia TLS 1.3.\n\nPreencha os dados abaixo para agendarmos uma **demonstração prática de 15 minutos** com um de nossos consultores especializados:`,
      type: 'schedule_card',
      options: [
        { label: '\uD83D\uDCAC Falar no WhatsApp Agora', action: 'whatsapp' },
        { label: '\uD83D\uDE80 Conhecer mais recursos', action: 'como_funciona' },
      ],
      actionEffect: {
        speak: 'Diagnóstico concluído! Preencha seus dados para agendarmos sua demonstração de 15 minutos.',
      },
    };
  }

  // Usuário preferiu pular
  if (action === 'diag_skip') {
    return {
      text: 'Sem problemas! \uD83D\uDE0A Fique à vontade para explorar a plataforma. Se surgir qualquer dúvida sobre cursos, IA ou agendamento, é só me chamar por aqui!',
      type: 'options',
      options: [
        { label: '\uD83D\uDE80 Como a Lector funciona?', action: 'como_funciona' },
        { label: '\uD83E\uDDE0 Capacidades de IA', action: 'ia_lector' },
        { label: '\uD83D\uDCC5 Agendar Demonstração', action: 'agendar_reuniao' },
      ],
    };
  }

  return null;
}
