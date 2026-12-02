/**
 * lectorKnowledge.ts — Base de Conhecimento Expandida & Canônica da Lector
 * Fontes: https://www.lector.com.br/ + Manuais Oficiais de Utilização Lector
 * Contempla 7 Ferramentas, Soluções Especializadas, Recursos Operacionais e White Label.
 */

import type { KnowledgeChunk } from './types';

export type { KnowledgeChunk };

export const LECTOR_KNOWLEDGE_BASE: KnowledgeChunk[] = [
  // ─── 1. INSTITUCIONAL & VISÃO GERAL ─────────────────────────────
  {
    id: 'inst-01',
    category: 'institucional',
    title: 'Visão Geral: O que é a Lector e o Ecossistema Tudo-em-Um (7 Ferramentas)',
    keywords: [
      'o que é', 'quem é', 'sobre a lector', 'plataforma', 'o que faz', 'educação corporativa',
      'lms', 'treinamento', 'empresa', 'apresentação', 'resumo', 'ecossistema', '7 ferramentas'
    ],
    summary: 'A Lector é a plataforma brasileira líder em educação corporativa e performance com IA nativa que consolida 7 ferramentas em um único login.',
    content: `A **Lector** é a plataforma de educação corporativa, performance e conformidade com **IA nativa**, que consolida **7 ferramentas essenciais** em um único login:

1. 🎓 **LMS & Trilhas de Aprendizagem**: Gestão completa de cursos, vídeos, pacotes SCORM e certificados com autenticidade.
2. 📹 **Webconferência Nativa**: Aulas ao vivo e treinamentos síncronos sem precisar de ferramentas externas.
3. ✍️ **Autoria de Conteúdo**: Criação rápida de cursos, com editor próprio.
4. 🤖 **IA Lector (Copiloto Inteligente)**: IA nativa treinada no conhecimento da sua organização.
5. 🌐 **Rede Social Corporativa**: Feed de conquistas, canais por área, comunidades e gamificação com rankings.
6. 🎯 **Gestão de Talentos**: Mapeamento de competências (Hard/Soft Skills), matriz de habilidades e planos de desenvolvimento (PDI).
7. 📁 **Gestão de Documentos**: Repositório centralizado, versionamento, controle de acesso e ciência de leitura de políticas.

Além das 7 ferramentas nativas, a Lector entrega soluções corporativas em **Copiloto de Vendas**, **Criação de Conteúdo sob Demanda** e **Diagnóstico de Gaps**.

✨ **Impacto**: Elimina até 5 fornecedores fragmentados, reduz o custo total (TCO) e centralize relatórios em um só lugar.`,
    metadata: {
      entities: ['Lector', '7 Ferramentas', 'LMS', 'Webconferência', 'Autoria', 'IA Lector', 'Rede Social', 'Gestão de Talentos', 'Gestão de Documentos'],
      tags: ['visão geral', 'institucional', 'plataforma', '7 ferramentas'],
      products: ['Plataforma Lector Completa'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Agendar Demonstração (15 min)', action: 'agendar_reuniao' },
      { label: '🤖 O que a IA Lector faz?', action: 'ia_lector' },
      { label: '🧭 Fazer tour pela plataforma', action: 'fazer_tour' },
    ],
  },
  {
    id: 'inst-02',
    category: 'institucional',
    title: 'Métricas Oficiais, Trajetória e Credibilidade da Lector (+20 anos, Parceiro Microsoft)',
    keywords: [
      'metricas', 'números', 'clientes', 'história', 'trajetória', 'tempo de mercado',
      'microsoft', 'parceria', 'philips', 'unimed', 'sicoob', 'senai', 'experiência'
    ],
    summary: 'Mais de 20 anos de mercado, +1.000 empresas impactadas, +1,5 milhão de usuários e parceiro estratégico da Microsoft na América Latina.',
    content: `A **Lector** possui uma sólida trajetória de inovação e confiança:

📊 **Métricas Oficiais**:
• **+20 anos** de mercado em tecnologia educacional corporativa.
• **+1.000 empresas** impactadas em diversos segmentos.
• **+1,5 milhão de usuários ativos** aprendendo e se capacitando.
• **Presença em +20 países**.
• **Parceiro Estratégico da Microsoft na América Latina** na vertical de educação corporativa.

🏆 **Clientes de Referência**:
Microsoft, Philips, Unimed, Sicoob, SESI/SENAI, Benner, Cigam, Hospital Sapiranga, CNMP, ESMSP, ACATS e Grupo Liderança.`,
    metadata: {
      entities: ['Métricas Lector', 'Microsoft', 'Philips', 'Unimed', 'Sicoob', 'SESI SENAI'],
      tags: ['credibilidade', 'clientes', 'métricas', 'microsoft'],
      products: ['Plataforma Lector Completa'],
    },
    suggestedAction: 'agendar_reuniao',
    suggestedOptions: [
      { label: '📅 Agendar Demonstração de 15 min', action: 'agendar_reuniao' },
      { label: '💬 Falar no WhatsApp com Consultor', action: 'whatsapp' },
    ],
  },
  {
    id: 'inst-03',
    category: 'institucional',
    title: 'Diferenciais da Lector vs Sistemas Legados (Totvs, Moodle, Saba, SuccessFactors)',
    keywords: [
      'concorrentes', 'moodle', 'totvs', 'saba', 'cornerstone', 'diferenciais', 'vantagens',
      'por que escolher', 'comparativo', 'migração', 'tco', 'custo'
    ],
    summary: 'Experiência moderna estilo streaming, IA nativa integrada e custo total menor (1 contrato, 1 login).',
    content: `Principais diferenciais da Lector em relação a LMS tradicionais:
• **Experiência do Usuário Fluida**: Interface moderna, intuitiva e rápida estilo streaming (desktop, mobile e PWA).
• **1 Contrato, 1 Login**: Substitui ferramentas separadas de LMS, Zoom/Teams, software de comunidade, autoria e documentos por um TCO menor.
• **IA Nativa sem Plugins**: Geração de cursos, quizzes e resumos direto no painel com total isolamento e privacidade.
• **Suporte Humanizado B2B**: Gerente de contas dedicado que apoia da migração assistida à adoção pelos colaboradores.`,
    metadata: {
      entities: ['Diferenciais Lector', 'Totvs', 'Moodle', 'Saba', 'TCO'],
      tags: ['comparativo', 'concorrentes', 'migração'],
      products: ['Plataforma Lector Completa'],
    },
    suggestedAction: 'agendar_reuniao',
    suggestedOptions: [
      { label: '📅 Agendar Apresentação Comparativa', action: 'agendar_reuniao' },
      { label: '🚀 Ver outras soluções Lector', action: 'como_funciona' },
    ],
  },

  // ─── 2. FERRAMENTAS DO ECOSSISTEMA ──────────────────────────────
  {
    id: 'lms-01',
    category: 'lms',
    title: 'Ferramenta 1: LMS Corporativo, Trilhas de Aprendizagem e Certificados com QR Code',
    keywords: [
      'lms', 'cursos', 'trilhas', 'aulas', 'player', 'certificados', 'progresso', 'ranking',
      'scorm', 'aluno', 'minha area', 'sala virtual', 'ead', 'elearning', 'recertificação'
    ],
    summary: 'LMS completo com player multiformato HD, SCORM, trilhas personalizadas por cargo, pré-requisitos e certificados digitais automáticos com QR Code.',
    content: `O **LMS Corporativo da Lector** foi projetado para máxima taxa de conclusão e engajamento:
• **Trilhas de Aprendizagem com Pré-requisitos**: Organize cursos sequenciais ou modulares por cargo, departamento ou nível.
• **Player Multiformato de Alta Resolução**: Suporta vídeos em alta resolução, pacotes SCORM 1.2 e 2004, documentos PDF interativos, podcasts e avaliações.
• **Certificados Automáticos com QR Code**: Emissão instantânea após conclusão com código verificável de autenticidade para auditorias.
• **Área do Aluno ("Minha Área")**: Painel central onde o colaborador visualiza treinamentos em andamento, horas concluídas, pontos e histórico.
• **Recertificação Periódica**: Configure prazos de validade para treinamentos obrigatórios com alertas automáticos de renovação.`,
    metadata: {
      entities: ['LMS Lector', 'Trilhas de Aprendizagem', 'SCORM', 'Certificados QR Code', 'Minha Área'],
      tags: ['lms', 'treinamento', 'educação corporativa'],
      products: ['LMS Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '🧭 Conhecer o LMS na prática', action: 'como_funciona' },
      { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
    ],
  },
  {
    id: 'webconf-01',
    category: 'webconf',
    title: 'Ferramenta 2: Webconferência Própria Integrada (Sem Zoom ou Teams Externo)',
    keywords: [
      'webconferencia', 'webconferência', 'aulas ao vivo', 'zoom', 'teams', 'meet', 'sala virtual',
      'ao vivo', 'gravação', 'presença', 'tempo de permanência', 'enquetes', 'transmissão'
    ],
    summary: 'Webconferência própria integrada na plataforma para aulas e reuniões ao vivo com lista de presença automatizada pelo tempo de permanência.',
    content: `Com a **Webconferência Nativa da Lector**, sua empresa realiza treinamentos síncronos e workshops com facilidade:
• **Direto no Navegador**: Alunos e instrutores entram na sala virtual com apenas 1 clique, sem instalar nenhum plugin ou software externo.
• **Lista de Presença Automatizada**: Registro exato dos minutos de permanência de cada participante, gerando evidências auditáveis para compliance.
• **Interatividade em Tempo Real**: Chat ao vivo, compartilhamento de tela, enquetes interativas e moderação de microfones.
• **Gravação em Nuvem**: Aulas gravadas entram automaticamente no catálogo do LMS para consulta posterior dos alunos.
• **Economia Direta**: Elimina os custos de licenças avulsas de Zoom ou Teams para treinamentos.`,
    metadata: {
      entities: ['Webconferência Lector', 'Aulas ao Vivo', 'Lista de Presença', 'Gravação em Nuvem'],
      tags: ['webconferência', 'aulas ao vivo', 'síncrono'],
      products: ['Webconferência Nativa Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Ver Demo da Webconferência', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer mais ferramentas', action: 'como_funciona' },
    ],
  },
  {
    id: 'autoria-01',
    category: 'ia_autoria',
    title: 'Ferramenta 3: Autoria de Conteúdo, Banco de Questões e Criação de Cursos Internos',
    keywords: [
      'autoria', 'criar curso', 'editor', 'estudio', 'studio', 'gerar conteudo', 'criar aula',
      'quizzes', 'avaliacoes', 'scorm', 'microlearning', 'apostila', 'pdf', 'banco de questoes'
    ],
    summary: 'Estúdio próprio de autoria para criar cursos interativos, pílulas de microlearning e testes avaliativos em minutos.',
    content: `A ferramenta de **Autoria de Conteúdo da Lector** dá total autonomia para especialistas internos e líderes de T&D:
• **Editor Intuitivo Drag-and-Drop**: Monte cursos com blocos de texto, vídeos, slides, áudios e arquivos para download.
• **Criação Rápida a partir de Documentos**: Suba procedimentos (POPs), manuais ou PDFs e estruture módulos completos.
• **Banco de Questões & Avaliações**: Crie questões de múltipla escolha, verdadeiro/falso e discursivas com pesos, tentativas e nota de corte.
• **Formato Microlearning**: Crie pílulas ágeis de 3 a 5 minutos, ideais para consumo rápido no celular ou computador.
• **Publicação Instantânea**: Libere novos cursos em vitrines ou trilhas específicas com um clique.`,
    metadata: {
      entities: ['Autoria Lector', 'Editor de Cursos', 'Banco de Questões', 'Microlearning'],
      tags: ['autoria', 'criação de cursos', 'estúdio'],
      products: ['Autoria de Conteúdo Lector'],
    },
    suggestedAction: 'ia_lector',
    suggestedOptions: [
      { label: '🤖 Como a IA acelera a Autoria?', action: 'ia_lector' },
      { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
    ],
  },
  {
    id: 'ia-01',
    category: 'ia_autoria',
    title: 'Ferramenta 4: IA Lector e Copiloto Inteligente de Treinamentos',
    keywords: [
      'ia', 'inteligencia artificial', 'inteligência artificial', 'copiloto', 'ia lector',
      'geração com ia', 'ia privada', 'segurança ia', 'resumos automáticos', 'assistente ia'
    ],
    summary: 'IA nativa e privada treinada no conhecimento da sua empresa para criar cursos, quizzes e dar suporte personalizado aos colaboradores.',
    content: `A **IA Lector** é o copiloto inteligente integrado em todo o ecossistema:
• **Criação de Cursos em Minutos**: A IA analisa documentos internos e cria automaticamente módulos, textos didáticos e avaliações.
• **Geração Automática de Quizzes**: Formula questões com gabarito comentado e alternativas plausíveis.
• **Resumos Objetivos**: Sintetiza materiais extensos em resumos estruturados para retenção rápida.
• **IA 100% Privada e Segura**: Os dados da sua empresa não são compartilhados com modelos públicos nem vazam para fora da plataforma.
• **Ganho de Produtividade**: Reduz o tempo de produção de novos cursos de semanas para menos de 30 minutos.`,
    metadata: {
      entities: ['IA Lector', 'Copiloto de IA', 'IA Privada', 'Geração de Cursos'],
      tags: ['inteligência artificial', 'ia', 'copiloto', 'autoria'],
      products: ['IA Lector Copiloto'],
    },
    suggestedAction: 'ia_lector',
    suggestedOptions: [
      { label: '📅 Ver o Copiloto de IA em Ação', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer todas as 7 ferramentas', action: 'como_funciona' },
    ],
  },
  {
    id: 'social-01',
    category: 'social',
    title: 'Ferramenta 5: Rede Social Corporativa, Comunidades e Gamificação com Rankings',
    keywords: [
      'rede social', 'comunidade', 'feed', 'post', 'publicar', 'comentar', 'curtir',
      'canais', 'cultura', 'engajamento', 'gamificacao', 'gamificação', 'pontos', 'badges', 'ranking'
    ],
    summary: 'Feed corporativo integrado, canais temáticos por departamento e gamificação para engajar colaboradores.',
    content: `A **Rede Social Corporativa da Lector** une comunicação interna, aprendizagem colaborativa e celebração de resultados:
• **Feed de Comunidade**: Espaço onde colaboradores compartilham conquistas, certificados concluídos, insights e boas práticas.
• **Canais Temáticos por Área**: Grupos dedicados por departamento, projetos ou temas (ex: Liderança, Inovação, Vendas, RH).
• **Interações Sociais**: Curtidas, comentários, menções (@) e compartilhamentos estimulam o reconhecimento entre pares.
• **Gamificação Integrada**: Ganho de pontos por cursos concluídos, badges de conquista colecionáveis e ranking saudável entre equipes.
• **Cultura Fortalecida**: Aproxima colaboradores presenciais, híbridos e remotos em um mesmo ambiente acolhedor.`,
    metadata: {
      entities: ['Rede Social Lector', 'Feed Corporativo', 'Canais Temáticos', 'Gamificação'],
      tags: ['rede social', 'comunicação interna', 'gamificação', 'engajamento'],
      products: ['Rede Social Corporativa Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '🧭 Fazer tour pela plataforma', action: 'fazer_tour' },
      { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
    ],
  },
  {
    id: 'talentos-01',
    category: 'talentos',
    title: 'Ferramenta 6: Gestão de Talentos, Matriz de Competências e Planos de Desenvolvimento (PDI)',
    keywords: [
      'talentos', 'gestao de talentos', 'gestão de talentos', 'competencias', 'competências',
      'habilidades', 'matriz de competencias', 'pdi', 'plano de desenvolvimento', 'desempenho', 'skills'
    ],
    summary: 'Mapeamento de competências (Hard e Soft Skills), matriz de habilidades e planos de desenvolvimento individual para impulsionar talentos.',
    content: `O módulo de **Gestão de Talentos da Lector** conecta o aprendizado direto à evolução profissional e estratégia da empresa:
• **Matriz de Competências**: Mapeie Hard Skills e Soft Skills exigidas para cada função e departamento.
• **Planos de Desenvolvimento Individual (PDI)**: Crie metas de capacitação claras e acompanhe o progresso de cada talento.
• **Identificação de Gaps de Habilidades**: Descubra lacunas de conhecimento na equipe antes que impactem os resultados operacionais.
• **Trilhas Automáticas por Perfil**: Associe cursos e certificações específicas conforme o nível de senioridade e plano de carreira.
• **Visão para Gestores**: Painéis analíticos para líderes avaliarem o crescimento técnico e comportamental de seus liderados.`,
    metadata: {
      entities: ['Gestão de Talentos Lector', 'Matriz de Habilidades', 'PDI', 'Competências'],
      tags: ['gestão de talentos', 'competências', 'desempenho', 'rh'],
      products: ['Gestão de Talentos Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Agendar Demo de Gestão de Talentos', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer outras soluções', action: 'como_funciona' },
    ],
  },
  {
    id: 'docs-01',
    category: 'documentos',
    title: 'Ferramenta 7: Gestão de Documentos, Políticas e Repositório Central de Conhecimento',
    keywords: [
      'documentos', 'gestao de documentos', 'gestão de documentos', 'arquivos', 'politicas',
      'manuais', 'repositorio', 'repositório', 'procedimentos', 'pops', 'versionamento', 'governanca'
    ],
    summary: 'Centralize manuais, políticas e arquivos corporativos com busca inteligente, versionamento e controle de acesso.',
    content: `A **Gestão de Documentos da Lector** organiza e protege todo o patrimônio intelectual da sua organização:
• **Repositório Centralizado**: Armazene manuais, políticas de compliance, procedimentos operacionais padrão (POPs), tabelas e apresentações em um só lugar.
• **Controle de Acessos & Permissões**: Defina com precisão quem pode visualizar, baixar ou editar cada documento por perfil ou departamento.
• **Versionamento Inteligente**: Mantenha o histórico completo de revisões, garantindo que o time sempre consulte a versão mais atualizada.
• **Busca Rápida e Indexada**: Encontre qualquer informação em segundos por palavras-chave, tags ou categorias.
• **Leitura Obrigatória & Ciência**: Registre a confirmação de leitura de políticas corporativas importantes pelos colaboradores.`,
    metadata: {
      entities: ['Gestão de Documentos Lector', 'Repositório de Conhecimento', 'Versionamento', 'Políticas Internas'],
      tags: ['documentos', 'governança', 'conhecimento corporativo'],
      products: ['Gestão de Documentos Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer mais recursos', action: 'como_funciona' },
    ],
  },

  // ─── 3. RECURSOS TÉCNICOS & OPERACIONAIS DOS MANUAIS ─────────────
  {
    id: 'op-01',
    category: 'recursos_operacionais',
    title: 'Vitrines Customizadas, Categorias e Gestão de Banners Rotativos',
    keywords: [
      'vitrine', 'vitrines', 'categorias', 'banners', 'destaques', 'segmentacao',
      'personalizacao', 'filtro', 'catalogo', 'catálogo', 'area de cursos'
    ],
    summary: 'Criação de vitrines segmentadas por filial, cargo ou público, com banners promocionais rotativos e filtros avançados.',
    content: `O sistema de **Vitrines da Lector** permite criar experiências personalizadas para diferentes públicos da empresa:
• **Segmentação por Público e Filiais**: Crie vitrines distintas para áreas de negócio, unidades operacionais ou públicos externos.
• **Banners Rotativos em Destaque**: Configure banners visuais com chamadas para ação direcionando para novos cursos ou comunicados institucionais.
• **Categorias e Subcategorias Hierárquicas**: Organize centenas de treinamentos em árvores temáticas claras e intuitivas.
• **Vitrines Públicas ou Restritas**: Defina regras de visibilidade e matrícula aberta ou com aprovação obrigatória do gestor.`,
    metadata: {
      entities: ['Vitrines Lector', 'Banners Rotativos', 'Segmentação de Cursos', 'Catálogo'],
      tags: ['vitrines', 'catálogo', 'personalização'],
      products: ['Plataforma Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '🧭 Ver tour pelas vitrines', action: 'fazer_tour' },
      { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
    ],
  },
  {
    id: 'op-02',
    category: 'recursos_operacionais',
    title: 'Aplicativo Mobile PWA: Acesso em Smartphones iOS e Android sem Loja de Apps',
    keywords: [
      'pwa', 'mobile', 'app', 'aplicativo', 'celular', 'smartphone', 'ios', 'android',
      'offline', 'instalacao', 'notificacoes', 'responsivo'
    ],
    summary: 'Tecnologia PWA permite que os colaboradores instalem a plataforma no celular direto pelo navegador com 1 toque.',
    content: `A Lector utiliza tecnologia **PWA (Progressive Web App)** de última geração para máxima conveniência mobile:
• **Instalação Instantânea**: O colaborador instala o aplicativo no iPhone ou Android direto pelo navegador, sem precisar ir à App Store ou Google Play.
• **Ícone Nativo na Tela Inicial**: Funciona como um aplicativo nativo rápido, leve e sem ocupar espaço excessivo na memória do celular.
• **Interface 100% Responsiva**: Experiência fluida para assistir aulas, responder quizzes e interagir na rede social em qualquer tamanho de tela.
• **Sem Barreiras de TI**: Dispensa homologações complexas em lojas de aplicativos corporativas.`,
    metadata: {
      entities: ['PWA Lector', 'Mobile App', 'iOS Android', 'Acesso Celular'],
      tags: ['mobile', 'pwa', 'aplicativo'],
      products: ['PWA Lector Mobile'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Ver demonstração mobile', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer mais recursos', action: 'como_funciona' },
    ],
  },
  {
    id: 'op-03',
    category: 'recursos_operacionais',
    title: 'Avaliações de Reação, Pesquisas de Satisfação e NPS Automático',
    keywords: [
      'nps', 'pesquisa de satisfacao', 'avaliacao de reacao', 'avaliação de reação', 'feedback',
      'qualidade do curso', 'instrutor', 'conteudo', 'relatorio nps'
    ],
    summary: 'Aplicação automática de avaliações de reação e pesquisas NPS ao término de treinamentos com relatórios consolidados de satisfação.',
    content: `Com o módulo de **Pesquisas e NPS da Lector**, o RH mede a qualidade e a eficácia de cada treinamento em tempo real:
• **Disparo Automático no Fim do Curso**: O aluno responde à pesquisa de reação logo após concluir a última aula ou avaliação.
• **Métricas de NPS e Qualidade**: Avalie a clareza do instrutor, a qualidade do material e a aplicabilidade prática do conteúdo.
• **Relatórios Consolidados de Satisfação**: Dashboards com notas médias por curso, categoria e instrutor para embasar melhorias contínuas.
• **Pesquisas Customizadas**: Crie formulários com escalas numéricas, estrelas ou campos de texto livre para sugestões.`,
    metadata: {
      entities: ['NPS Lector', 'Avaliação de Reação', 'Pesquisa de Satisfação', 'Qualidade T&D'],
      tags: ['nps', 'pesquisas', 'qualidade', 'feedback'],
      products: ['Módulo NPS Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer mais soluções', action: 'como_funciona' },
    ],
  },
  {
    id: 'op-04',
    category: 'recursos_operacionais',
    title: 'E-commerce de Treinamentos, Gateways de Pagamento (BB, Sicredi, PagSeguro) e Aprovação de Gestores',
    keywords: [
      'pagamento', 'gateway', 'banco do brasil', 'sicredi', 'pagseguro', 'pix', 'boleto',
      'cartao de credito', 'venda de cursos', 'aprovacao de gestor', 'recorrencia'
    ],
    summary: 'Venda de cursos e treinamentos pagos com integração aos principais gateways de pagamento e fluxo de aprovação de matrícula por gestor.',
    content: `A Lector possui infraestrutura completa para comercialização de cursos e controle de matrículas corporativas:
• **Gateways Integrados**: Suporte nativo a Banco do Brasil, Sicredi e PagSeguro para pagamentos via Pix, boleto bancário e cartão de crédito.
• **Fluxos de Aprovação por Gestor**: Para treinamentos corporativos pagos ou com custo interno, o gestor recebe notificação e aprova antes da liberação.
• **Matrículas com Recorrência ou Assinatura**: Configure planos de acesso recorrentes com faturamento automatizado.
• **Gestão Financeira & Relatórios**: Painel financeiro de pedidos, status de pagamento, notas fiscais e relatórios de conciliação.`,
    metadata: {
      entities: ['Gateways Lector', 'Banco do Brasil', 'Sicredi', 'PagSeguro', 'Venda de Cursos'],
      tags: ['pagamentos', 'e-commerce', 'financeiro', 'matrículas'],
      products: ['Módulo Financeiro Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Agendar Demonstração Financeira', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer outras soluções', action: 'como_funciona' },
    ],
  },
  {
    id: 'op-05',
    category: 'recursos_operacionais',
    title: 'Personalização White Label, Identidade Visual e Configurações Administrativas',
    keywords: [
      'white label', 'personalizacao', 'logo', 'cores', 'marca', 'dominio proprio',
      'customizacao', 'identidade visual', 'administracao', 'permissoes'
    ],
    summary: 'Plataforma 100% White Label com logotipo, cores corporativas, domínio personalizado e controle granular de permissões.',
    content: `A Lector se adapta totalmente à identidade da sua empresa (**White Label**):
• **Sua Marca em Evidência**: Logotipo, favicon, paleta de cores corporativa e imagens de fundo 100% alinhadas ao seu Brand Guide.
• **Domínio Personalizado (ex: universidade.suaempresa.com.br)**: Acesso direto com endereço exclusivo e certificado SSL dedicado.
• **Campos Personalizados de Usuário**: Cadastre matrículas, filiais, centros de custo, cargos e dados específicos da sua estrutura.
• **Hierarquia de Gestão & Permissões**: Defina papéis administrativos (Admin Geral, Gestor de Área, Instrutor, Aluno) com acessos controlados.`,
    metadata: {
      entities: ['White Label Lector', 'Personalização de Marca', 'Domínio Próprio', 'Permissões'],
      tags: ['white label', 'customização', 'marca', 'administração'],
      products: ['White Label Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Agendar Demonstração White Label', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer mais recursos', action: 'como_funciona' },
    ],
  },

  // ─── 4. SOLUÇÕES CORPORATIVAS ESPECIALIZADAS ──────────────────────
  {
    id: 'vendas-01',
    category: 'vendas',
    title: 'Solução Especializada: Copiloto de Vendas e Aceleração Comercial',
    keywords: [
      'copiloto de vendas', 'vendas', 'comercial', 'ramp up', 'rampa de vendas', 'simulacao de vendas',
      'tecnica de vendas', 'treinamento comercial', 'vendedores', 'negociação', 'pitch'
    ],
    summary: 'Diagnóstico de técnica de vendas com IA, trilhas práticas e certificação para reduzir o tempo de ramp-up comercial.',
    content: `O **Copiloto de Vendas da Lector** acelera a produtividade e a conversão do seu time comercial:
• **Diagnóstico de Técnica com IA**: Avalia pontos fortes e oportunidades de melhoria nas etapas de prospecção, qualificação, pitch e fechamento.
• **Simulações Práticas e Roleplays**: O vendedor pratica cenários reais de objeções e negociações recebendo feedback instantâneo da IA.
• **Redução Drástica do Ramp-up**: Reduz o tempo necessário para um novo vendedor atingir a meta de meses para semanas.
• **Trilhas de Habilitação & Certificação Comercial**: Padroniza o playbook de vendas e a esteira de conhecimento de produtos.
• **Acompanhamento Antes, Durante e Depois**: Apoia o vendedor com argumentos estratégicos e análise pós-reunião.`,
    metadata: {
      entities: ['Copiloto de Vendas Lector', 'Ramp-up Comercial', 'Roleplay IA', 'Treinamento de Vendas'],
      tags: ['vendas', 'comercial', 'copiloto', 'produtividade'],
      products: ['Copiloto de Vendas Lector'],
    },
    suggestedAction: 'como_funciona',
    suggestedOptions: [
      { label: '📅 Ver Demo do Copiloto de Vendas', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer outras soluções', action: 'como_funciona' },
    ],
  },
  {
    id: 'conteudo-01',
    category: 'servicos',
    title: 'Criação de Conteúdo sob Demanda (Estúdio Audiovisual & Editorial Especializado)',
    keywords: [
      'conteudo sob demanda', 'producao de cursos', 'produção de cursos', 'videoaulas', 'estudio',
      'gravacao', 'gravação', 'roteiro', 'design instrucional', 'scorm sob medida', 'podcast'
    ],
    summary: 'Produção sob medida de cursos, videoaulas e materiais interativos com alta qualidade editorial e prazo previsível.',
    content: `A equipe de **Criação de Conteúdo sob Demanda da Lector** produz materiais educacionais de alto impacto para sua empresa:
• **Produção Audiovisual Completa**: Gravação de videoaulas em estúdio, animações motion graphics, tutoriais de sistemas e podcasts.
• **Design Instrucional Especializado**: Transformamos normas técnicas, regulamentos e conteúdos complexos em experiências didáticas e atraentes.
• **Prazos Previsíveis e Qualidade Editorial**: Cronograma claro de entregas com revisões pedagógicas e aprovações estruturadas.
• **Publicação Direta na Plataforma Lector**: Conteúdos entregues prontos e configurados nas suas trilhas e categorias.`,
    metadata: {
      entities: ['Criação de Conteúdo Lector', 'Estúdio Audiovisual', 'Design Instrucional', 'Videoaulas'],
      tags: ['conteúdo', 'produção de cursos', 'design instrucional'],
      products: ['Criação de Conteúdo sob Demanda Lector'],
    },
    suggestedAction: 'agendar_reuniao',
    suggestedOptions: [
      { label: '📅 Solicitar Orçamento de Conteúdo', action: 'agendar_reuniao' },
      { label: '💬 Falar no WhatsApp', action: 'whatsapp' },
    ],
  },
  {
    id: 'servicos-01',
    category: 'servicos',
    title: 'Diagnóstico de Gaps de Habilidades e Consultoria em Universidades Corporativas',
    keywords: [
      'diagnostico de gaps', 'diagnóstico de gaps', 'universidade corporativa', 'consultoria t&d',
      'consultoria rh', 'gestao do conhecimento', 'implantacao assistida', 'roi treinamento'
    ],
    summary: 'Mapeamento cirúrgico de lacunas de habilidades e consultoria para estruturação de Universidades Corporativas.',
    content: `Os **Serviços Especializados da Lector** apoiam a estratégia de desenvolvimento humano da sua organização:
• **Diagnóstico de Gaps de Habilidades**: Identifique com precisão cirúrgica onde estão os déficits de conhecimento que impactam a produtividade.
• **Estruturação de Universidades Corporativas**: Consultoria pedagógica e andragógica completa para desenhar escolas de conhecimento (ex: Liderança, Operações, Vendas, Tecnologia).
• **Gestão do Conhecimento & Retenção de Saberes**: Metodologias para mapear o conhecimento crítico de especialistas seniores e evitar perda de capital intelectual.
• **Mensuração de ROI e Indicadores de T&D**: Relatórios estratégicos para comprovar o impacto do aprendizado nos resultados de negócio.`,
    metadata: {
      entities: ['Diagnóstico de Gaps Lector', 'Universidade Corporativa', 'Consultoria T&D', 'ROI'],
      tags: ['consultoria', 'universidade corporativa', 'gaps de habilidades'],
      products: ['Serviços Especializados Lector'],
    },
    suggestedAction: 'agendar_reuniao',
    suggestedOptions: [
      { label: '📅 Agendar com Consultor Especialista', action: 'agendar_reuniao' },
      { label: '🚀 Ver visão geral das 7 ferramentas', action: 'como_funciona' },
    ],
  },
  {
    id: 'com-01',
    category: 'comercial',
    title: 'Planos, Preços, Contratação Comercial e Demonstração em 15 Minutos',
    keywords: [
      'preço', 'preco', 'quanto custa', 'valor', 'plano', 'planos', 'contratar', 'comprar',
      'orçamento', 'orcamento', 'proposta', 'comercial', 'demonstração', 'demo', 'agendar',
      'reunião', 'especialista', 'consultor', 'falar com alguém'
    ],
    summary: 'Propostas personalizadas de acordo com o tamanho da empresa e agendamento de demonstração online de 15 minutos.',
    content: `Os planos da **Lector** são desenhados sob medida para o tamanho da sua organização (quantidade de colaboradores) e as soluções desejadas (Plataforma Completa com as 7 ferramentas, Copiloto IA, Copiloto de Vendas ou Criação de Conteúdo).

🎯 **Como funciona o processo:**
1. **Demonstração Online de 15 minutos**: Apresentamos a plataforma funcionando na prática para o seu cenário específico.
2. **Proposta Customizada**: Desenvolvemos uma condição comercial vantajosa para o seu orçamento corporativo.
3. **Onboarding Ágil & Migração Assistida**: Apoio técnico completo para migrar seus conteúdos existentes sem fricção.

Gostaria de agendar uma demonstração rápida com um de nossos especialistas comerciais?`,
    metadata: {
      entities: ['Planos Lector', 'Preços sob medida', 'Demonstração Comercial', 'Proposta Customizada'],
      tags: ['comercial', 'preços', 'contratação', 'agendamento'],
      products: ['Planos Corporativos Lector'],
    },
    suggestedAction: 'agendar_reuniao',
    suggestedOptions: [
      { label: '📅 Agendar Demonstração de 15 min', action: 'agendar_reuniao' },
      { label: '💬 Falar no WhatsApp Agora', action: 'whatsapp' },
    ],
  },
  {
    id: 'sec-01',
    category: 'seguranca',
    title: 'Segurança da Informação, LGPD e Infraestrutura Cloud Enterprise',
    keywords: [
      'segurança', 'seguranca', 'lgpd', 'privacidade', 'criptografia', 'iso 27001',
      'dados', 'nuvem', 'cloud', 'uptime', 'sla', 'conformidade', 'servidores'
    ],
    summary: 'Infraestrutura enterprise com conformidade total com a LGPD, criptografia TLS 1.3 / AES-256 e SLA de 99.9%.',
    content: `A segurança e a privacidade dos dados corporativos são prioridades absolutas na Lector:
• **Conformidade Total com a LGPD**: Gestão de termos de consentimento, anonimização de dados sensíveis e controle de acessos por perfil (RBAC).
• **Criptografia de Ponta a Ponta**: Dados criptografados em trânsito com TLS 1.3 e em repouso com AES-256 bits.
• **Alta Disponibilidade (SLA 99.9%)**: Servidores em nuvem de alta performance com backups diários automatizados e redundância geográfica.
• **Trilhas de Auditoria**: Logs detalhados de acessos, visualizações e ações de usuários para total governança.`,
    metadata: {
      entities: ['LGPD', 'Segurança da Informação', 'Criptografia TLS/AES', 'SLA 99.9%'],
      tags: ['segurança', 'lgpd', 'infraestrutura'],
      products: ['Infraestrutura Enterprise Lector'],
    },
    suggestedAction: 'agendar_reuniao',
    suggestedOptions: [
      { label: '📅 Agendar com Especialista', action: 'agendar_reuniao' },
      { label: '🚀 Conhecer mais sobre a Lector', action: 'como_funciona' },
    ],
  },
];
