import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bell,
  Globe,
  Book,
  ChevronRight,
  ChevronLeft,
  Clock,
  Star,
  Users,
  LayoutDashboard,
  MessageSquare,
  User,
  Menu,
  X,
  ThumbsUp,
  Eye,
  EyeOff,
  Code,
  BookOpen,
  Presentation,
  Play,
  TrendingUp,
  Brain,
  Compass,
  Award,
  Download,
  Calendar,
  Filter,
  Video,
  Briefcase,
  CheckCircle,
  Check,
  AlertCircle,
  Shield,
  Lightbulb,
  Palette,
  Type,
  LayoutTemplate,
  Layers,
  MousePointer2,
  Component,
  Heart,
  Camera,
  Paperclip,
  Gift,
  MoreHorizontal,
  Send,
  ShoppingBag,
  ChevronDown,
  Plus,
  Printer,
  CheckCheck,
  RefreshCw,
  LayoutGrid,
  Trophy,
  Sparkles,
} from 'lucide-react';
import heroYoungProfessional from './assets/hero-young-professional.jpg';
import logoLector from './assets/logo-lector.svg';
import { NOME_DO_PERFIL, PERFIS_PLATAFORMA, ehPerfilIjc, usePerfilAtivo, type PerfilId } from './lib/perfilAtivo';
import bannerPlataformaImg from './assets/banner-plataforma-lector.jpg';
import bannerCertificacoesImg from './assets/banner-certificacoes.webp';

import { PageTransition, navigateWithTransition } from './components/common/PageTransition';
import { WelcomeVideoModal } from './components/welcome/WelcomeVideoModal';
import { useCurrentUser, getStoredUserName } from './lib/userProfile';
import { CertificadoScreen } from './components/screens/CertificadoScreen';
import { ChatScreen } from './components/screens/ChatScreen';
import { NotificationsScreen } from './components/screens/NotificationsScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import course01 from './assets/lector/courses/c01-ai-business.jpg';
import course02 from './assets/lector/courses/c02-chatgpt-productivity.jpg';
import course03 from './assets/lector/courses/c03-automation-ai.jpg';
import course04 from './assets/lector/courses/c04-time-management.jpg';
import course05 from './assets/lector/courses/c05-content-creation.jpg';
import course06 from './assets/lector/courses/c06-excel-ai.jpg';
import course07 from './assets/lector/courses/c07-notion.jpg';
import course08 from './assets/lector/courses/c08-prompt-engineering.jpg';
import course09 from './assets/lector/courses/c09-virtual-assistants.jpg';
import course10 from './assets/lector/courses/c10-dashboards.jpg';
import course11 from './assets/lector/courses/c11-personal-productivity.jpg';
import trail01 from './assets/lector/trails/t01-time.jpg';
import trail02 from './assets/lector/trails/t02-communication.jpg';
import trail03 from './assets/lector/trails/t03-digital-org.jpg';
import trail04 from './assets/lector/trails/t04-processes.jpg';
import trail05 from './assets/lector/trails/t05-meetings.jpg';
import trail06 from './assets/lector/trails/t06-collaboration.jpg';
import trail07 from './assets/lector/trails/t07-projects.jpg';
import trail08 from './assets/lector/trails/t08-workflows.jpg';
import trail09 from './assets/lector/trails/t09-leadership.jpg';
import trail10 from './assets/lector/trails/t10-service.jpg';
import trail11 from './assets/lector/trails/t11-accountability.jpg';

// --- Types ---
/** Exportada também para o editor de vitrines (admin), que usa o mesmo cartão do aluno. */
export interface ContentItem {
  id: string;
  title: string;
  description: string;
  type: 'COURSE' | 'TRAIL' | 'RECORD';
  thumb: string;
  duration?: string;
  rating?: number;
  students?: number;
  progress?: number;
  grade?: number;
  price?: string;
  authors?: string;
}

interface Section {
  id: string;
  title: string;
  description?: string;
  variant?: string;
  items: ContentItem[];
}

/* ------------------------------------------------------------------ *
 * Navegacao entre telas (fluxo integrado)
 *
 *   Vitrine  ->  /inscricao/Inscricao Treinamento.html   (COURSE / RECORD)
 *            ->  /inscricao/Inscricao Trilha.html        (TRAIL)
 *
 * A tela de inscricao, ao concluir a inscricao, segue para:
 *   /assistir-treinamento/  ou  /assistir-trilha/
 * ------------------------------------------------------------------ */
export const ROTAS = {
  vitrine: '/',
  inscricaoTreinamento: '/inscricao/Inscricao%20Treinamento.html',
  inscricaoTrilha: '/inscricao/Inscricao%20Trilha.html',
  assistirTreinamento: '/assistir-treinamento/',
  assistirTrilha: '/assistir-trilha/',
} as const;

const goToInscricao = (item: { id: string; title: string; type: string }) => {
  // A trilha da vitrine IJC cai direto dentro da trilha (Semana 0).
  if (item.id.startsWith('ijc-jornada')) {
    window.location.href = '/ijc/semana/0';
    return;
  }
  const base = item.type === 'TRAIL' ? ROTAS.inscricaoTrilha : ROTAS.inscricaoTreinamento;
  const qs = new URLSearchParams({ id: item.id, title: item.title, from: 'vitrine' });
  window.location.href = `${base}?${qs.toString()}`;
};

const getStatusAppearance = (situacao: string) => {
  const normalized = situacao?.trim() || '';

  if (normalized === 'Concluído - Aprovado' || normalized === 'Concluído') {
    return { bar: 'bg-green-500', track: 'bg-green-100', accent: 'bg-green-500/80', badge: 'bg-green-100 text-green-700' };
  }

  if (normalized === 'Concluído - Reprovado' || normalized === 'Concluído - Evadido' || normalized === 'Evadido' || normalized === 'Reprovado') {
    return { bar: 'bg-red-500', track: 'bg-red-100', accent: 'bg-red-500/80', badge: 'bg-red-100 text-red-700' };
  }

  if (normalized === 'Em andamento') {
    return { bar: 'bg-blue-600', track: 'bg-blue-100', accent: 'bg-blue-600/80', badge: 'bg-blue-100 text-blue-700' };
  }

  if (normalized === 'Expirado' || normalized === 'Cancelado' || normalized === 'Bloqueado') {
    return { bar: 'bg-gray-500', track: 'bg-gray-100', accent: 'bg-gray-500/80', badge: 'bg-gray-100 text-gray-700' };
  }

  if (normalized === 'Aguardando correção de avaliações') {
    return { bar: 'bg-blue-600', track: 'bg-blue-100', accent: 'bg-amber-500/80', badge: 'bg-amber-100 text-amber-700' };
  }

  return { bar: 'bg-brand-primary', track: 'bg-brand-primary/10', accent: 'bg-brand-primary/80', badge: 'bg-blue-100 text-blue-700' };
};

const SectionHeader = ({ label, title, description, count, countLabel }: { label?: string; title: string; description?: string; count?: number; countLabel?: string }) => (
  <div className="flex items-start justify-between mb-4">
    <div className="flex items-start gap-4">
      <div className="w-1 h-5 rounded-full bg-orange-500 mt-1" />
      <div>
        {label && <div className="text-xs font-bold uppercase tracking-wider text-orange-500">{label}</div>}
        <h2 className="text-2xl font-extrabold text-gray-900 leading-tight">{title}</h2>
        {description && <p className="text-sm text-gray-500 mt-1 max-w-2xl">{description}</p>}
      </div>
    </div>
    {typeof count === 'number' && <span className="text-xs text-gray-400">{count} {countLabel || (count === 1 ? 'item' : 'itens')}</span>}
  </div>
);

// --- Mock Data ---
const BANNERS = [
  {
    id: '1',
    url: '/images/banner-plataforma-lector.jpg',
    leftColor: '#041433',
    rightColor: '#041433'
  },
  {
    id: '2',
    url: 'https://picsum.photos/seed/banner1/1200/200',
    leftColor: '#324F7F',
    rightColor: '#FFFFFF'
  },
  {
    id: '3',
    url: 'https://picsum.photos/seed/banner2/1200/200',
    leftColor: '#324F7F',
    rightColor: '#324F7F'
  }
];

const generateItems = (count: number, prefix: string): ContentItem[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `${prefix}-${i}`,
    title: `Lorem ipsum dolor sit amet consectetur adipiscing elit ${i + 1}`,
    description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Reiciendis cumque inventore doloremque sit labore incidunt...',
    type: 'COURSE',
    thumb: `https://picsum.photos/seed/${prefix}-${i}/400/225`,
    authors: 'John Doe',
    duration: '32h00m',
    price: 'R$ 20,00',
    progress: 70,
    grade: 50,
  }));
};

const SECTIONS: Section[] = [
  { id: 's1', title: 'Simples 1 (Básico)', variant: 'simples-1', items: generateItems(11, 's1') },
  { id: 's2', title: 'Simples 2 (Duração)', variant: 'simples-2', items: generateItems(11, 's2') },
  { id: 's3', title: 'Simples 3 (Barras)', variant: 'simples-3', items: generateItems(11, 's3') },
  { id: 's4', title: 'Simples 4 (Circular)', variant: 'simples-4', items: generateItems(11, 's4') },
  { id: 's5', title: 'Simples 5 (Preço)', variant: 'simples-5', items: generateItems(11, 's5') },

  { id: 'c1', title: 'Completo 1 (Básico)', variant: 'completo-1', items: generateItems(11, 'c1') },
  { id: 'c2', title: 'Completo 2 (Duração)', variant: 'completo-2', items: generateItems(11, 'c2') },
  { id: 'c3', title: 'Completo 3 (Barras)', variant: 'completo-3', items: generateItems(11, 'c3') },
  { id: 'c4', title: 'Completo 4 (Circular)', variant: 'completo-4', items: generateItems(11, 'c4') },
  { id: 'c5', title: 'Completo 5 (Preço)', variant: 'completo-5', items: generateItems(11, 'c5') },

  {
    id: 'a1', title: 'Cursos em Alta', description: 'Descubra os treinamentos mais acessados pela sua empresa neste mês. São conteúdos práticos, objetivos e desenvolvidos por especialistas — prontos para gerar impacto real no seu dia a dia profissional.', variant: 'avancado-1', items: [
      {
        id: 'a1-0', type: 'COURSE', thumb: course01, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Fundamentos de Inteligência Artificial para Negócios',
        description: 'Introdução prática aos conceitos de IA, aplicações empresariais e oportunidades de automação.',
        duration: '3h 20min', price: 'R$ 89,90'
      },
      {
        id: 'a1-1', type: 'COURSE', thumb: course02, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'ChatGPT para Produtividade no Trabalho',
        description: 'Aprenda a usar prompts e fluxos de trabalho para acelerar tarefas diárias com IA.',
        duration: '2h 45min', price: 'R$ 79,90'
      },
      {
        id: 'a1-2', type: 'COURSE', thumb: course03, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Automação de Processos com Inteligência Artificial',
        description: 'Crie rotinas automatizadas para reduzir tarefas manuais e ganhar escala operacional.',
        duration: '4h 10min', price: 'R$ 119,90'
      },
      {
        id: 'a1-3', type: 'COURSE', thumb: course04, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Gestão do Tempo com Ferramentas de IA',
        description: 'Técnicas e ferramentas inteligentes para organização pessoal e priorização.',
        duration: '2h 10min', price: 'R$ 69,90'
      },
      {
        id: 'a1-4', type: 'COURSE', thumb: course05, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'IA Aplicada à Criação de Conteúdo',
        description: 'Produza textos, apresentações e materiais visuais com auxílio de IA generativa.',
        duration: '3h 00min', price: 'R$ 84,90'
      },
      {
        id: 'a1-5', type: 'COURSE', thumb: course06, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Excel Inteligente com IA',
        description: 'Use inteligência artificial para análise de dados, fórmulas e dashboards rápidos.',
        duration: '2h 30min', price: 'R$ 74,90'
      },
      {
        id: 'a1-6', type: 'COURSE', thumb: course07, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Notion e Organização Inteligente',
        description: 'Estruture conhecimento, tarefas e projetos com sistemas digitais otimizados.',
        duration: '1h 55min', price: 'R$ 59,90'
      },
      {
        id: 'a1-7', type: 'COURSE', thumb: course08, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Prompt Engineering para Profissionais',
        description: 'Técnicas avançadas para criar prompts eficientes e obter melhores respostas de IA.',
        duration: '3h 40min', price: 'R$ 99,90'
      },
      {
        id: 'a1-8', type: 'COURSE', thumb: course09, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Assistentes Virtuais para Atendimento e Suporte',
        description: 'Configure fluxos e assistentes inteligentes para melhorar suporte e experiência.',
        duration: '2h 50min', price: 'R$ 79,90'
      },
      {
        id: 'a1-9', type: 'COURSE', thumb: course10, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Dashboards e Relatórios com IA',
        description: 'Transforme dados em insights visuais usando ferramentas analíticas inteligentes.',
        duration: '3h 15min', price: 'R$ 94,90'
      },
      {
        id: 'a1-10', type: 'COURSE', thumb: course11, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Produtividade Pessoal com Sistemas Inteligentes',
        description: 'Metodologias e ferramentas para foco, execução e alta performance no trabalho.',
        duration: '2h 20min', price: 'R$ 64,90'
      },
    ]
  },

  {
    id: 't1', title: 'Trilhas em Destaque', description: 'Explore percursos de aprendizado completos, pensados para desenvolver competências do zero ao avançado. Cada trilha reúne cursos complementares em uma sequência lógica, com progressão clara e foco em resultados práticos.', variant: 'avancado-1', items: [
      {
        id: 't1-0', type: 'TRAIL', thumb: trail01, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Gestão do Tempo e Prioridades',
        description: 'Estruture sua rotina, organize demandas e aumente eficiência na execução diária.',
        duration: '8h 20min', price: 'R$ 169,90'
      },
      {
        id: 't1-1', type: 'TRAIL', thumb: trail02, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Comunicação Corporativa de Alta Performance',
        description: 'Desenvolva comunicação clara, objetiva e estratégica para ambientes corporativos.',
        duration: '7h 45min', price: 'R$ 159,90'
      },
      {
        id: 't1-2', type: 'TRAIL', thumb: trail03, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Produtividade e Organização Digital',
        description: 'Implemente sistemas, ferramentas e métodos para organizar tarefas, arquivos e projetos.',
        duration: '9h 10min', price: 'R$ 179,90'
      },
      {
        id: 't1-3', type: 'TRAIL', thumb: trail04, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Eficiência Operacional e Processos',
        description: 'Aprenda boas práticas para padronização, melhoria contínua e otimização de rotinas.',
        duration: '10h 30min', price: 'R$ 199,90'
      },
      {
        id: 't1-4', type: 'TRAIL', thumb: trail05, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Reuniões Produtivas e Gestão de Follow-up',
        description: 'Conduza reuniões mais objetivas e mantenha alinhamento entre times e projetos.',
        duration: '5h 50min', price: 'R$ 129,90'
      },
      {
        id: 't1-5', type: 'TRAIL', thumb: trail06, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Colaboração e Trabalho em Equipe',
        description: 'Fortaleça alinhamento, colaboração entre áreas e execução conjunta de metas.',
        duration: '8h 00min', price: 'R$ 164,90'
      },
      {
        id: 't1-6', type: 'TRAIL', thumb: trail07, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Gestão de Projetos para Times Corporativos',
        description: 'Planejamento, acompanhamento e entrega de projetos com maior previsibilidade.',
        duration: '11h 15min', price: 'R$ 219,90'
      },
      {
        id: 't1-7', type: 'TRAIL', thumb: trail08, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Organização de Demandas e Fluxos de Trabalho',
        description: 'Estruture processos internos, priorização e acompanhamento de atividades.',
        duration: '7h 35min', price: 'R$ 149,90'
      },
      {
        id: 't1-8', type: 'TRAIL', thumb: trail09, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Liderança e Performance de Equipes',
        description: 'Desenvolva habilidades para acompanhamento de resultados e gestão de pessoas.',
        duration: '10h 40min', price: 'R$ 209,90'
      },
      {
        id: 't1-9', type: 'TRAIL', thumb: trail10, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Atendimento, Relacionamento e Excelência Operacional',
        description: 'Melhore experiência interna e externa com processos e comunicação eficientes.',
        duration: '8h 25min', price: 'R$ 169,90'
      },
      {
        id: 't1-10', type: 'TRAIL', thumb: trail11, authors: 'Equipe Lector', progress: 70, grade: 50,
        title: 'Trilha Cultura de Resultado e Accountability',
        description: 'Desenvolva disciplina operacional, ownership e foco em metas organizacionais.',
        duration: '6h 55min', price: 'R$ 139,90'
      },
    ]
  },
  {
    id: 'qa1', title: 'Treinamentos QA em Alta', variant: 'avancado-1', items: [
      {
        id: 'qa1-0', type: 'COURSE', thumb: course01, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Introdução ao QA na Lector Live',
        description: 'Visão geral do papel do QA, responsabilidades do time e como o trabalho se integra ao ciclo de desenvolvimento.',
        duration: '1h 30min', price: ''
      },
      {
        id: 'qa1-1', type: 'COURSE', thumb: course02, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Tipos de Tarefas: Correções e Implementações',
        description: 'Entenda a diferença entre validar um bug corrigido e testar uma funcionalidade nova do início ao fim.',
        duration: '1h 15min', price: ''
      },
      {
        id: 'qa1-2', type: 'COURSE', thumb: course03, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Fluxo de Liberação: HML e Produção',
        description: 'Passo a passo do processo de liberação: como o QA atua em cada etapa desde o recebimento até a aprovação em produção.',
        duration: '1h 45min', price: ''
      },
      {
        id: 'qa1-3', type: 'COURSE', thumb: course04, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Gerenciando o Painel de Liberações',
        description: 'Como usar e manter o painel atualizado: colunas, status das tarefas e consistência com os grupos de comunicação.',
        duration: '1h 00min', price: ''
      },
      {
        id: 'qa1-4', type: 'COURSE', thumb: course05, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Executando o Checklist Completo do Sistema',
        description: 'Como distribuir e executar o checklist após cada liberação, com foco em Trilhas, Treinamentos e Vitrines.',
        duration: '2h 00min', price: ''
      },
      {
        id: 'qa1-5', type: 'COURSE', thumb: course06, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Documentando Chamados Corretamente',
        description: 'Estrutura completa de um chamado: descrição, passo a passo, evidências, ambiente, versão e campos do painel lateral.',
        duration: '1h 30min', price: ''
      },
      {
        id: 'qa1-6', type: 'COURSE', thumb: course07, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Regras de Reprovação e Aprovação em HML',
        description: 'Critérios claros para reprovar ou aprovar tarefas, o que fazer com bugs adicionais e como documentar cada decisão.',
        duration: '1h 20min', price: ''
      },
      {
        id: 'qa1-7', type: 'COURSE', thumb: course08, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Comunicação no Time: Grupos e Alinhamento',
        description: 'Como usar o Grupo Liberações e o Grupo Suporte Interno para manter informações alinhadas entre painel e canais.',
        duration: '0h 45min', price: ''
      },
      {
        id: 'qa1-8', type: 'COURSE', thumb: course09, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Boas Práticas e Critérios de Qualidade',
        description: 'Como priorizar testes, avaliar impacto, testar fluxos relacionados e garantir que nenhuma tarefa seja aprovada sem certeza.',
        duration: '2h 10min', price: ''
      },
      {
        id: 'qa1-9', type: 'COURSE', thumb: course10, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Automação de Testes: Fundamentos e Boas Práticas',
        description: 'Quando e o que automatizar, como estruturar testes independentes e manter a suíte atualizada a cada liberação.',
        duration: '3h 00min', price: ''
      },
      {
        id: 'qa1-10', type: 'COURSE', thumb: course11, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Criação e Manutenção de Manuais da Plataforma',
        description: 'Como revisar, atualizar e garantir que os manuais reflitam o comportamento atual do sistema após cada liberação.',
        duration: '1h 40min', price: ''
      },
    ]
  },

  {
    id: 'qt1', title: 'Trilhas QA em Destaque', description: 'Itinerários formativos estruturados pelo time de QA da Lector. Do onboarding à automação de testes, cada trilha cobre processos, ferramentas, documentação e boas práticas para garantir qualidade em cada entrega.', variant: 'avancado-1', items: [
      {
        id: 'qt1-0', type: 'TRAIL', thumb: trail01, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Onboarding QA Lector',
        description: 'Percurso completo de entrada no time de QA: cultura, processos, ferramentas e primeiros testes.',
        duration: '6h 30min', price: ''
      },
      {
        id: 'qt1-1', type: 'TRAIL', thumb: trail02, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Validação de Fluxos Críticos',
        description: 'Aprenda a testar os fluxos de maior impacto: login, matrícula, pagamento, trilhas e progresso do usuário.',
        duration: '8h 00min', price: ''
      },
      {
        id: 'qt1-2', type: 'TRAIL', thumb: trail03, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Gestão do Painel e Chamados',
        description: 'Domine o painel de liberações e a documentação de chamados para manter o processo sem gargalos.',
        duration: '5h 00min', price: ''
      },
      {
        id: 'qt1-3', type: 'TRAIL', thumb: trail04, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Checklist Completo do Sistema',
        description: 'Construa e execute o checklist de todas as abas do sistema com foco em Trilhas, Treinamentos e Vitrines.',
        duration: '7h 30min', price: ''
      },
      {
        id: 'qt1-4', type: 'TRAIL', thumb: trail05, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Automação de Testes na Lector',
        description: 'Do zero à suíte automatizada: fluxos críticos, seletores estáveis, comandos reutilizáveis e manutenção contínua.',
        duration: '10h 00min', price: ''
      },
      {
        id: 'qt1-5', type: 'TRAIL', thumb: trail06, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Documentação e Manuais da Plataforma',
        description: 'Como criar, revisar e distribuir manuais claros que acompanham cada liberação do sistema.',
        duration: '4h 30min', price: ''
      },
      {
        id: 'qt1-6', type: 'TRAIL', thumb: trail07, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Testes por Perfil de Usuário',
        description: 'Valide o comportamento separado de alunos, administradores e gestores do início ao fim do fluxo.',
        duration: '6h 00min', price: ''
      },
      {
        id: 'qt1-7', type: 'TRAIL', thumb: trail08, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Comunicação e Alinhamento de Time',
        description: 'Boas práticas de uso dos grupos de WhatsApp, atualização de painel e consistência de informações.',
        duration: '3h 00min', price: ''
      },
      {
        id: 'qt1-8', type: 'TRAIL', thumb: trail09, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Priorização e Gestão de Tarefas QA',
        description: 'Como organizar o dia, priorizar demandas críticas e garantir que nenhuma tarefa fique sem validação.',
        duration: '5h 30min', price: ''
      },
      {
        id: 'qt1-9', type: 'TRAIL', thumb: trail10, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Prevenção de Regressão',
        description: 'Identifique padrões de erro recorrentes, documente como padrão e implemente testes para evitar que se repitam.',
        duration: '7h 00min', price: ''
      },
      {
        id: 'qt1-10', type: 'TRAIL', thumb: trail11, authors: 'Time QA Lector', progress: 0, grade: 0,
        title: 'Trilha Qualidade em Produção',
        description: 'Rotina pós-liberação em produção: como agir rápido diante de falhas, acionar o time e documentar o ocorrido.',
        duration: '4h 00min', price: ''
      },
    ]
  },

  {
    id: 'cert1', title: 'Certificações Lector', description: 'Provas oficiais para validar seus conhecimentos na plataforma Lector. Seja aprovado na avaliação e receba o seu certificado.', variant: 'avancado-1', items: [
      {
        id: 'cert1-0', type: 'COURSE', thumb: course01, authors: 'Lector', progress: 0, grade: 0,
        title: 'Certificação Fundamentals',
        description: 'Avaliação de certificação dos fundamentos da plataforma. Seja aprovado e receba seu certificado.',
        duration: '30min', price: ''
      },
    ]
  },

  { id: 'a2', title: 'Avançado 2', variant: 'avancado-2', items: generateItems(11, 'a2') },
  { id: 'a3', title: 'Avançado 3', variant: 'avancado-3', items: generateItems(11, 'a3') },
  { id: 'a4', title: 'Avançado 4', variant: 'avancado-4', items: generateItems(11, 'a4') },
  { id: 'a5', title: 'Avançado 5', variant: 'avancado-5', items: generateItems(11, 'a5') },
  { id: 'a6', title: 'Avançado 6', variant: 'avancado-6', items: generateItems(11, 'a6') },
  { id: 'a7', title: 'Avançado 7 (Pôster)', variant: 'avancado-7', items: generateItems(11, 'a7') },
];

// --- Vitrine Switcher Data ---

interface Vitrine {
  id: string;
  nome: string;
  descricao: string;
  categoria: string;
  cor: string;
}

/** Exportada também para o menu Explorar do editor de vitrines (admin). */
export const VITRINES: Vitrine[] = [
  { id: 'v1', nome: 'Vitrine Padrão', descricao: 'Portal corporativo principal', categoria: 'Corporativo', cor: '#FF7A1A' },
  { id: 'v2', nome: 'Vitrine RH', descricao: 'Treinamentos para equipe de RH', categoria: 'Corporativo', cor: '#2563EB' },
  { id: 'v3', nome: 'Vitrine Onboarding', descricao: 'Integração de novos colaboradores', categoria: 'Corporativo', cor: '#EC4899' },
  { id: 'v4', nome: 'Vitrine IA & Automação', descricao: 'Cursos de IA e ferramentas digitais', categoria: 'Produtos', cor: '#8B5CF6' },
  { id: 'v5', nome: 'Vitrine Liderança', descricao: 'Desenvolvimento de líderes', categoria: 'Produtos', cor: '#10B981' },
  { id: 'v6', nome: 'Vitrine Empresa X', descricao: 'Portal exclusivo — Empresa X', categoria: 'Clientes', cor: '#F59E0B' },
  { id: 'v7', nome: 'Vitrine QA', descricao: 'Biblioteca de QA — Lector Live', categoria: 'QA', cor: '#0EA5E9' },
  { id: 'v8', nome: 'Vitrine Vendas', descricao: 'Capacitação do time comercial', categoria: 'Corporativo', cor: '#EF4444' },
  { id: 'v9', nome: 'Vitrine Compliance', descricao: 'Normas, ética e regulatório', categoria: 'Corporativo', cor: '#6366F1' },
  { id: 'v10', nome: 'Vitrine Tecnologia', descricao: 'Stack técnica e ferramentas dev', categoria: 'Produtos', cor: '#14B8A6' },
  { id: 'v11', nome: 'Vitrine Soft Skills', descricao: 'Comunicação, foco e colaboração', categoria: 'Produtos', cor: '#F97316' },
  { id: 'v12', nome: 'Vitrine Sustentabilidade', descricao: 'ESG e práticas sustentáveis', categoria: 'Corporativo', cor: '#22C55E' },
  { id: 'v13', nome: 'Vitrine Financeiro', descricao: 'Finanças corporativas e controladoria', categoria: 'Corporativo', cor: '#A855F7' },
  { id: 'v14', nome: 'Vitrine Marketing', descricao: 'Growth, branding e campanhas', categoria: 'Produtos', cor: '#F43F5E' },
  { id: 'v15', nome: 'Vitrine Certificações', descricao: 'Provas de certificação Lector', categoria: 'Certificações', cor: '#059669' },
];

const CATEGORIA_COR: Record<string, string> = {
  Corporativo: 'bg-blue-50 text-blue-700',
  Produtos: 'bg-purple-50 text-purple-700',
  Clientes: 'bg-amber-50 text-amber-700',
  QA: 'bg-sky-50 text-sky-600',
  'Certificações': 'bg-emerald-50 text-emerald-700',
};

const VITRINE_SECTIONS: Record<string, string[]> = {
  v1: ['a1', 't1'],
  v2: ['a1', 't1'],
  v3: ['a1', 't1'],
  v4: ['a1', 't1'],
  v5: ['a1', 't1'],
  v6: ['a1', 't1'],
  v7: ['qa1', 'qt1'],
  v15: ['cert1'],
};

// ============================================================
// CATEGORY DATA
// ============================================================
/** Exportada também para o menu Explorar do editor de vitrines (admin). */
export const CATEGORY_DATA = {
  all: { label: "Todas as categorias", subs: [], vitrines: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v15'] },
  corp: {
    label: "Corporativo", subs: [
      { id: "corp-onb", label: "Onboarding", vitriIds: ['v3'] },
      { id: "corp-rh", label: "RH", vitriIds: ['v2'] },
    ], vitrines: ['v1', 'v2', 'v3']
  },
  prod: {
    label: "Produtos", subs: [
      { id: "prod-ia", label: "IA & Automação", vitriIds: ['v4'] },
      { id: "prod-lid", label: "Liderança", vitriIds: ['v5'] },
    ], vitrines: ['v4', 'v5']
  },
  cli: { label: "Clientes", subs: [], vitrines: ['v6'] },
  qa: { label: "QA", subs: [], vitrines: ['v7'] },
  cert: { label: "Certificações", subs: [], vitrines: ['v15'] },
};

// ============================================================
// VITRINE BAR
// ============================================================

const getCategoryForVitrine = (vitrineId: string) => {
  for (const [key, data] of Object.entries(CATEGORY_DATA)) {
    if (key === 'all') continue;
    if ((data as any).vitrines?.includes(vitrineId)) {
      const sub = (data as any).subs?.find((item: any) => item.vitriIds?.includes(vitrineId));
      return { category: key, sub: sub?.id ?? null };
    }
  }
  return { category: 'all', sub: null };
};

const getVitrineIdsByFilter = (category: string, sub: string | null) => {
  if (category === 'all') {
    return CATEGORY_DATA.all.vitrines;
  }
  const data = CATEGORY_DATA[category] as any;
  if (!data) return CATEGORY_DATA.all.vitrines;
  if (!sub) return data.vitrines;
  const subItem = data.subs?.find((item: any) => item.id === sub);
  return subItem?.vitriIds ?? data.vitrines;
};

const VitrineBar = ({
  activeVitrineId,
  setActiveVitrineId,
}: {
  activeVitrineId: string;
  setActiveVitrineId: (id: string) => void;
}) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSub, setActiveSub] = useState<string | null>(null);

  useEffect(() => {
    const { category, sub } = getCategoryForVitrine(activeVitrineId);
    setActiveCategory(category);
    setActiveSub(sub);
  }, [activeVitrineId]);

  const categories = Object.entries(CATEGORY_DATA);
  const categoryData = (CATEGORY_DATA[activeCategory] ?? CATEGORY_DATA.all) as any;
  const availableVitrineIds = getVitrineIdsByFilter(activeCategory, activeSub);
  const availableVitrines = VITRINES.filter((v) => availableVitrineIds.includes(v.id));
  const showSubsection = activeCategory !== 'all' && !!categoryData.subs?.length;
  const showVitrineSection = activeCategory === 'all' || activeSub !== null || categoryData.subs?.length === 0;

  const selectCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    setActiveSub(null);
  };

  const selectSub = (subId: string | null) => {
    setActiveSub(subId);
  };

  return (
    <div className="bg-white border-b border-gray-100 sticky top-14 z-40">
      <div className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-3">
        <div className="max-w-[1680px] mx-auto bg-white border border-gray-200 rounded-3xl shadow-[0_20px_60px_rgba(15,23,42,0.09)] px-4 py-3">
          <div className="flex flex-wrap gap-2 items-center">
            {categories.map(([categoryId, category]) => {
              if (categoryId === 'all') return null;
              const isActive = categoryId === activeCategory;
              return (
                <button
                  key={categoryId}
                  onClick={() => selectCategory(categoryId)}
                  className={`rounded-2xl border px-4 py-2 min-h-[38px] min-w-[130px] text-sm font-semibold transition-all duration-150 whitespace-nowrap ${isActive
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 bg-white text-slate-700 hover:border-gray-300 hover:bg-slate-50'
                    }`}
                >
                  {(category as any).label}
                </button>
              );
            })}
          </div>

          <AnimatePresence initial={false}>
            {showSubsection ? (
              <motion.div
                key="subsection"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 items-center mt-3">
                  {categoryData.subs.map((sub: any) => {
                    const isActive = activeSub === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => selectSub(sub.id)}
                        className={`rounded-2xl border px-4 py-2 min-h-[38px] min-w-[130px] text-sm font-medium transition-all duration-150 whitespace-nowrap ${isActive
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-200 bg-slate-50 text-slate-600 hover:border-gray-300 hover:bg-slate-100'
                          }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showVitrineSection ? (
              <motion.div
                key="vitrineSection"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 items-center mt-3">
                  {availableVitrines.map((vitrine) => {
                    const isActive = vitrine.id === activeVitrineId;
                    return (
                      <button
                        key={vitrine.id}
                        onClick={() => setActiveVitrineId(vitrine.id)}
                        className={`rounded-2xl border px-4 py-2 min-h-[38px] min-w-[130px] text-sm font-semibold transition-all duration-150 whitespace-nowrap ${isActive
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-200 bg-slate-50 text-slate-700 hover:border-gray-300 hover:bg-slate-100'
                          }`}
                      >
                        {vitrine.nome}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const VitrineBreadcrumb = ({ activeVitrineId }: { activeVitrineId: string }) => {
  const vitrine = VITRINES.find(v => v.id === activeVitrineId);
  if (!vitrine) return null;

  let catLabel: string = vitrine.categoria;
  let subLabel: string | null = null;

  for (const [key, data] of Object.entries(CATEGORY_DATA)) {
    if (key === 'all') continue;
    if ((data as any).vitrines?.includes(activeVitrineId)) {
      catLabel = (data as any).label;
      const sub = (data as any).subs?.find((item: any) => item.vitriIds?.includes(activeVitrineId));
      if (sub) subLabel = sub.label;
      break;
    }
  }

  const crumbs = [
    { label: catLabel },
    ...(subLabel ? [{ label: subLabel }] : []),
    { label: vitrine.nome },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
      {crumbs.map((crumb, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="text-slate-400">›</span>}
          <span className={`text-sm ${i === crumbs.length - 1 ? 'font-semibold text-brand-primary' : 'text-slate-500'}`}>
            {crumb.label}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};


// ============================================================
// TOPBAR
// ============================================================
// ============================================================
// MEGA MENU - EXPLORAR
// ============================================================

const MegaMenu = ({ setActiveTab, onSelectVitrine }: { setActiveTab: (tab: string) => void; onSelectVitrine?: (id: string) => void }) => {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredSub, setHoveredSub] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [leftOffset, setLeftOffset] = useState(136);

  useLayoutEffect(() => {
    const updateOffset = () => {
      const parent = menuRef.current?.parentElement;
      if (!parent) return;
      const left = Math.round(parent.getBoundingClientRect().left);
      if (left > 0) setLeftOffset(left);
    };
    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, []);

  // Preparar os dados do menu a partir de CATEGORY_DATA
  const menuSections = Object.entries(CATEGORY_DATA)
    .filter(([key]) => key !== 'all') // Excluir "Todas as categorias"
    .map(([key, data]: any) => {
      const categoryVitrines = VITRINES.filter((v) => data.vitrines?.includes(v.id));
      return {
        categoryKey: key,
        label: data.label,
        subs: data.subs || [],
        vitrines: categoryVitrines,
      };
    });

  const selectedCategory = hoveredCategory
    ? menuSections.find(s => s.categoryKey === hoveredCategory)
    : null;

  const selectedSubVitrines = hoveredSub && selectedCategory
    ? selectedCategory.vitrines.filter(v => {
      const sub = selectedCategory.subs.find(s => s.id === hoveredSub);
      return sub?.vitriIds?.includes(v.id);
    })
    : [];

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
      className="fixed top-14 left-0 right-0 bg-white border-b border-gray-200 shadow-xl z-50"
    >
      <div className="w-full py-6 pr-6" style={{ paddingLeft: `${leftOffset}px` }}>
        <div
          className="flex gap-10"
          onMouseLeave={() => {
            setHoveredCategory(null);
            setHoveredSub(null);
          }}
        >

          {/* Coluna 1: Categorias Principais */}
          <div className="w-64 flex-shrink-0">
            <ul className="space-y-0.5">
              {menuSections.map((section) => (
                <li key={section.categoryKey}>
                  <button
                    onMouseEnter={() => {
                      setHoveredCategory(section.categoryKey);
                      setHoveredSub(null);
                    }}
                    onClick={() => setActiveTab('Explorar')}
                    title={section.label}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-200 text-sm font-medium flex items-center justify-between gap-2 ${hoveredCategory === section.categoryKey
                      ? 'bg-brand-primary/15 text-brand-primary shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100'
                      }`}
                  >
                    <span className="truncate min-w-0">{section.label}</span>
                    <ChevronRight className="w-4 h-4 flex-shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Coluna 2: Subcategorias e/ou Vitrines da Categoria */}
          <AnimatePresence mode="wait">
            {selectedCategory && (selectedCategory.subs.length > 0 || selectedCategory.vitrines.length > 0) && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="w-64 flex-shrink-0"
              >
                <ul className="space-y-0.5">
                  {/* Subcategorias */}
                  {selectedCategory.subs.map((sub: any) => (
                    <li key={sub.id}>
                      <button
                        onMouseEnter={() => setHoveredSub(sub.id)}
                        onClick={() => setActiveTab('Explorar')}
                        title={sub.label}
                        className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-200 text-sm flex items-center justify-between gap-2 ${hoveredSub === sub.id
                          ? 'bg-brand-primary/15 text-brand-primary font-medium shadow-sm'
                          : 'text-gray-700 hover:bg-gray-100'
                          }`}
                      >
                        <span className="truncate min-w-0">{sub.label}</span>
                        <ChevronRight className="w-4 h-4 flex-shrink-0" />
                      </button>
                    </li>
                  ))}

                  {/* Vitrines diretas da categoria */}
                  {selectedCategory.subs.length > 0 && selectedCategory.vitrines.length > 0 && (
                    <>
                      {selectedCategory.vitrines.map((vitrine: any) => (
                        <li key={vitrine.id}>
                          <button
                            onClick={() => { onSelectVitrine?.(vitrine.id); setActiveTab('Explorar'); }}
                            title={vitrine.nome}
                            className="w-full text-left px-4 py-2 rounded-lg transition-all duration-200 text-sm text-gray-600 hover:bg-gray-100 hover:text-brand-primary"
                          >
                            <span className="block truncate">{vitrine.nome}</span>
                          </button>
                        </li>
                      ))}
                    </>
                  )}

                  {/* Se não houver subcategorias, mostrar todas as vitrines */}
                  {selectedCategory.subs.length === 0 && selectedCategory.vitrines.map((vitrine: any) => (
                    <li key={vitrine.id}>
                      <button
                        onClick={() => { onSelectVitrine?.(vitrine.id); setActiveTab('Explorar'); }}
                        title={vitrine.nome}
                        className="w-full text-left px-4 py-2 rounded-lg transition-all duration-200 text-sm text-gray-600 hover:bg-gray-100 hover:text-brand-primary"
                      >
                        <span className="block truncate">{vitrine.nome}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Coluna 3: Vitrines da Subcategoria */}
          <AnimatePresence mode="wait">
            {hoveredSub && selectedSubVitrines.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="w-64 flex-shrink-0"
              >
                <ul className="space-y-0.5">
                  {selectedSubVitrines.map((vitrine: any) => (
                    <li key={vitrine.id}>
                      <button
                        onClick={() => { onSelectVitrine?.(vitrine.id); setActiveTab('Explorar'); }}
                        title={vitrine.nome}
                        className="text-sm text-gray-600 hover:text-brand-primary hover:bg-gray-100 px-4 py-2 rounded-lg transition-all duration-200 text-left w-full"
                      >
                        <span className="block truncate">{vitrine.nome}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};


import { SinoAvisos } from './pages/ijc/SinoAvisos';
import type { PerfilAviso } from './pages/ijc/notificacoes';
const perfilAvisoDe = (p: PerfilId): PerfilAviso => (p === 'administrador' ? 'supervisor' : p === 'multiplicador' || p === 'avaliador' || p === 'supervisor' ? p : 'cuidador');

// Aluno e Administrador (Lector) + os perfis da vitrine IJC (Cuidador, Multiplicador, Supervisor, Avaliador).
const PROFILE_OPTIONS = PERFIS_PLATAFORMA;

const PORTAL_OPTIONS = [
  { id: 'lector', nome: 'Portal Lector', sigla: 'PL', cor: 'bg-orange-50 text-orange-600' },
  { id: 'esmp', nome: 'Portal Corporativo', sigla: 'PC', cor: 'bg-blue-50 text-blue-600' },
  { id: 'cigam', nome: 'Portal Conecta', sigla: 'CN', cor: 'bg-purple-50 text-purple-600' },
  { id: 'unimed', nome: 'Portal Evoluir', sigla: 'EV', cor: 'bg-emerald-50 text-emerald-600' },
  { id: 'sicoob', nome: 'Portal Saber', sigla: 'SB', cor: 'bg-teal-50 text-teal-600' },
  { id: 'digicon', nome: 'Portal Integra', sigla: 'IN', cor: 'bg-slate-100 text-slate-600' },
] as const;

const UserDropdown = ({
  isMinhaAreaOpen,
  setIsMinhaAreaOpen,
  setActiveTab,
  setIsUserMenuOpen,
  perfilAtivo,
  setPerfilAtivo,
  portalAtivo,
  setPortalAtivo,
}: {
  isMinhaAreaOpen: boolean;
  setIsMinhaAreaOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setActiveTab: (tab: string) => void;
  setIsUserMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  perfilAtivo: PerfilId;
  setPerfilAtivo: (p: PerfilId) => void;
  portalAtivo: string;
  setPortalAtivo: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const [isPerfilOpen, setIsPerfilOpen] = useState(false);
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const { userName, userEmail } = useCurrentUser();
  const perfilLabel = PROFILE_OPTIONS.find(p => p.id === perfilAtivo)?.label ?? 'Aluno';
  const portalLabel = PORTAL_OPTIONS.find(p => p.id === portalAtivo)?.nome ?? 'Portal Lector';

  const closeOtherSubs = (keep?: 'area' | 'perfil' | 'portal') => {
    if (keep !== 'area') setIsMinhaAreaOpen(false);
    if (keep !== 'perfil') setIsPerfilOpen(false);
    if (keep !== 'portal') setIsPortalOpen(false);
  };

  const toggleMinhaArea = () => {
    setIsMinhaAreaOpen(v => !v);
    closeOtherSubs('area');
  };

  const togglePerfil = () => {
    setIsPerfilOpen(v => !v);
    closeOtherSubs('perfil');
  };

  const togglePortal = () => {
    setIsPortalOpen(v => !v);
    closeOtherSubs('portal');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden max-h-[min(80vh,32rem)] overflow-y-auto"
    >
      <div className="px-4 py-3 border-b border-gray-100 mb-2 bg-gray-50/50">
        <div className="text-sm font-bold text-gray-900">{userName}</div>
        <div className="text-xs text-gray-500 truncate">{userEmail}</div>
        <div className="text-xs font-semibold text-brand-primary mt-0.5">{perfilLabel}</div>
        <div className="text-[11px] text-gray-400 mt-0.5 truncate">{portalLabel}</div>
      </div>
      <button
        type="button"
        onClick={toggleMinhaArea}
        data-tour-id="tour-dropdown-minha-area"
        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-primary/5 hover:text-brand-primary flex items-center justify-between transition-colors"
      >
        <div className="flex items-center gap-3"><LayoutDashboard className="h-4 w-4" /> Minha Área</div>
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isMinhaAreaOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isMinhaAreaOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-gray-50/30">
            {([
              { label: 'Meus Treinamentos', Icon: Play },
              { label: 'Minhas Trilhas', Icon: Compass },
              { label: 'Minhas Habilidades', Icon: Star },
              { label: 'Meus Certificados', Icon: Award },
              { label: 'Minhas Pontuações', Icon: Trophy },
              { label: 'Meu Calendário', Icon: Calendar },
              { label: 'Minhas Compras', Icon: ShoppingBag },
              { label: 'Meu Cadastro', Icon: User },
            ] as const).map(({ label, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  setActiveTab(label);
                }}
                className="w-full text-left pl-11 pr-4 py-2.5 text-sm text-gray-600 hover:bg-brand-primary/10 hover:text-brand-primary flex items-center gap-3 transition-colors"
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selecionar perfil */}
      <button
        type="button"
        onClick={togglePerfil}
        data-tour-id="tour-dropdown-perfil"
        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-primary/5 hover:text-brand-primary flex items-center justify-between transition-colors"
      >
        <div className="flex items-center gap-3"><Users className="h-4 w-4" /> Selecionar perfil</div>
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isPerfilOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isPerfilOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-gray-50/30"
          >
            {PROFILE_OPTIONS.map(({ id, label, sub }) => {
              const active = perfilAtivo === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    // Administrador abre o painel admin; um perfil IJC abre a vitrine IJC (navegação de perfil, não autorização)
                    setPerfilAtivo(id);
                    setIsPerfilOpen(false);
                  }}
                  className={`w-full text-left pl-4 pr-4 py-2.5 text-sm flex items-center gap-3 transition-colors ${active
                    ? 'bg-brand-primary/10 text-brand-primary'
                    : 'text-gray-600 hover:bg-brand-primary/10 hover:text-brand-primary'
                    }`}
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${active ? 'bg-brand-primary/15' : 'bg-gray-100'
                      }`}
                  >
                    <User className={`h-4 w-4 ${active ? 'text-brand-primary' : 'text-gray-400'}`} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className={`block font-medium ${active ? 'text-brand-primary' : 'text-gray-800'}`}>{label}</span>
                    <span className="block text-xs text-gray-400">{sub}</span>
                  </span>
                  {active && <Check className="h-4 w-4 text-brand-primary flex-shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selecionar portal — mesmo fluxo do mobile */}
      <button
        type="button"
        onClick={togglePortal}
        data-tour-id="tour-dropdown-portal"
        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-primary/5 hover:text-brand-primary flex items-center justify-between transition-colors"
      >
        <div className="flex items-center gap-3"><LayoutGrid className="h-4 w-4" /> Selecionar portal</div>
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isPortalOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isPortalOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-gray-50/30"
          >
            {PORTAL_OPTIONS.map(({ id, nome, sigla, cor }) => {
              const active = portalAtivo === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPortalAtivo(id);
                    setIsPortalOpen(false);
                  }}
                  className={`w-full text-left pl-4 pr-4 py-2.5 text-sm flex items-center gap-3 transition-colors ${active
                    ? 'bg-brand-primary/10 text-brand-primary'
                    : 'text-gray-600 hover:bg-brand-primary/10 hover:text-brand-primary'
                    }`}
                >
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-[11px] font-bold ${cor}`}>
                    {sigla}
                  </span>
                  <span className={`flex-1 min-w-0 truncate font-medium ${active ? 'text-brand-primary' : 'text-gray-800'}`}>
                    {nome}
                  </span>
                  {active && <Check className="h-4 w-4 text-brand-primary flex-shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>


      <button type="button" className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-primary/5 hover:text-brand-primary flex items-center gap-3 transition-colors"><Globe className="h-4 w-4" /> Alterar idioma</button>
      <button type="button" data-tour-id="tour-dropdown-instalar" className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-primary/5 hover:text-brand-primary flex items-center gap-3 transition-colors"><Download className="h-4 w-4" /> Instalar</button>
      <button type="button" data-tour-id="tour-dropdown-validar" className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-primary/5 hover:text-brand-primary flex items-center gap-3 transition-colors"><CheckCircle className="h-4 w-4" /> Validar certificado</button>
      <button type="button" data-tour-id="tour-dropdown-glossario" className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-primary/5 hover:text-brand-primary flex items-center gap-3 transition-colors"><BookOpen className="h-4 w-4" /> Ver glossário</button>

    </motion.div>
  );
};

export const Topbar = ({
  onMenuToggle,
  setActiveTab,
  activeTab,
  onSelectVitrine,
  renderMegaMenu,
  aparencia,
  somenteUsuario = false,
}: {
  onMenuToggle: () => void;
  setActiveTab: (tab: string) => void;
  activeTab: string;
  /** Troca a vitrine ativa ao escolher uma vitrine no mega menu "Explorar". */
  onSelectVitrine?: (id: string) => void;
  /** Substitui o mega menu "Explorar" (usado pelo editor de vitrines do admin). */
  renderMegaMenu?: () => React.ReactNode;
  /** Aparência da barra definida pela vitrine (cor de fundo, cor do texto, logo). */
  aparencia?: AparenciaNavbar;
  /** Só o usuário (com o menu de perfil): sem abas, busca, notificações e idioma. Usado no admin. */
  somenteUsuario?: boolean;
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileScreenOpen, setIsProfileScreenOpen] = useState(false);
  const [isCertificadoOpen, setIsCertificadoOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMinhaAreaOpen, setIsMinhaAreaOpen] = useState(false);
  const [perfilAtivo, setPerfilAtivo] = usePerfilAtivo();
  const [portalAtivo, setPortalAtivo] = useState('lector');
  const { userName, avatarUrl } = useCurrentUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<ContentItem[]>([]);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchContainerRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  // Refs para o handler global de click — evita setState inútil a cada mousedown no site
  const isUserMenuOpenRef = useRef(isUserMenuOpen);
  const isMobileSearchOpenRef = useRef(isMobileSearchOpen);
  const searchQueryRef = useRef(searchQuery);
  const suggestionsLenRef = useRef(suggestions.length);
  isUserMenuOpenRef.current = isUserMenuOpen;
  isMobileSearchOpenRef.current = isMobileSearchOpen;
  searchQueryRef.current = searchQuery;
  suggestionsLenRef.current = suggestions.length;

  const closeProfile = useCallback(() => setIsProfileScreenOpen(false), []);
  const closeCertificado = useCallback(() => setIsCertificadoOpen(false), []);
  const closeChat = useCallback(() => setIsChatOpen(false), []);
  const closeNotifications = useCallback(() => setIsNotificationsOpen(false), []);

  /* ── Listen to tour events to open/close user and explorar menus ── */
  useEffect(() => {
    const openMenu = () => setIsUserMenuOpen(true);
    const closeMenu = () => setIsUserMenuOpen(false);
    const openExplorar = () => setIsMegaMenuOpen(true);
    const closeExplorar = () => setIsMegaMenuOpen(false);

    window.addEventListener('livia-tour-open-user-menu', openMenu);
    window.addEventListener('livia-tour-close-user-menu', closeMenu);
    window.addEventListener('livia-tour-open-explorar-menu', openExplorar);
    window.addEventListener('livia-tour-close-explorar-menu', closeExplorar);

    return () => {
      window.removeEventListener('livia-tour-open-user-menu', openMenu);
      window.removeEventListener('livia-tour-close-user-menu', closeMenu);
      window.removeEventListener('livia-tour-open-explorar-menu', openExplorar);
      window.removeEventListener('livia-tour-close-explorar-menu', closeExplorar);
    };
  }, []);

  useEffect(() => {
    const query = searchQuery.trim().toLowerCase();
    if (query.length > 1) {
      const allItems = SECTIONS.flatMap(s => s.items);
      const filtered = allItems
        .filter(item => {
          const text = `${item.title} ${item.description ?? ''}`.toLowerCase();
          if (query.includes('treinamento') || query.includes('curso')) {
            return item.type === 'COURSE';
          }
          if (query.includes('trilha')) {
            return item.type === 'TRAIL';
          }
          return text.includes(query);
        })
        .slice(0, 5);
      setSuggestions(filtered);
    } else if (suggestionsLenRef.current > 0) {
      setSuggestions([]);
    }
  }, [searchQuery]);

  // Auto-focus mobile search input when overlay opens
  useEffect(() => {
    if (isMobileSearchOpen) mobileSearchInputRef.current?.focus();
  }, [isMobileSearchOpen]);

  // Close menus/search on outside click — só atualiza estado quando realmente muda
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;

      if (isUserMenuOpenRef.current && userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }

      if (isMobileSearchOpenRef.current) {
        if (mobileSearchContainerRef.current && !mobileSearchContainerRef.current.contains(target)) {
          setSuggestions([]);
          setSearchQuery('');
          setIsMobileSearchOpen(false);
        }
        return;
      }

      // Só limpa busca se houver query/sugestões e o clique for fora do campo
      // (antes: setSuggestions([]) em TODO clique do site → re-render da Topbar + telas)
      if (
        (searchQueryRef.current || suggestionsLenRef.current > 0) &&
        searchRef.current &&
        !searchRef.current.contains(target)
      ) {
        setSuggestions([]);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);


  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100"
        data-nb-texto={aparencia?.texto ? '' : undefined}
        data-nb-destaque={aparencia?.destaque ? '' : undefined}
        style={{ ...(aparencia?.fundo ? { background: aparencia.fundo, borderColor: 'rgba(0,0,0,0.06)' } : {}), ...(aparencia?.texto ? ({ '--nb-texto': aparencia.texto } as React.CSSProperties) : {}), ...(aparencia?.destaque ? ({ '--nb-destaque': aparencia.destaque } as React.CSSProperties) : {}) }}
      >
        <div className="h-14 flex items-center px-4 lg:px-6 gap-2 relative">

          {/* ── MOBILE: Search overlay ── */}
          <AnimatePresence>
            {isMobileSearchOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="lg:hidden absolute inset-0 bg-white z-10 flex items-center px-3 gap-2"
              >
                <button
                  onClick={() => { setIsMobileSearchOpen(false); setSearchQuery(''); setSuggestions([]); }}
                  className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg flex-shrink-0 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                <div ref={mobileSearchContainerRef} className="relative flex-1">
                  <input
                    ref={mobileSearchInputRef}
                    type="text"
                    placeholder="Pesquisar treinamentos, trilhas..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-gray-100/80 border border-transparent focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary/30 rounded-full text-sm transition-all placeholder:text-gray-400 outline-none"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                  <AnimatePresence>
                    {suggestions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50"
                      >
                        <div className="p-2">
                          {suggestions.map(item => (
                            <button
                              key={item.id}
                              onClick={() => { setSearchQuery(''); setSuggestions([]); setIsMobileSearchOpen(false); }}
                              className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-xl flex items-center gap-3 transition-colors group"
                            >
                              <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                                <img src={item.thumb} alt="" className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <div className="text-sm font-bold text-gray-900 group-hover:text-brand-primary transition-colors line-clamp-1">{item.title}</div>
                                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">{item.type === 'COURSE' ? 'Treinamento' : item.type}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hamburger — mobile/tablet */}
          <button
            onClick={() => { setIsCertificadoOpen(false); setIsChatOpen(false); setIsNotificationsOpen(false); onMenuToggle(); }}
            className="p-2 text-gray-500 hover:bg-gray-100 active:bg-gray-200 rounded-lg transition-colors duration-150 lg:hidden flex-shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Install icon — mobile/tablet */}
          <button
            type="button"
            aria-label="Instalar app"
            className="p-2 text-gray-500 hover:bg-gray-100 active:bg-gray-200 rounded-lg transition-colors duration-150 lg:hidden flex-shrink-0"
          >
            <Download className="h-5 w-5" />
          </button>

          {/* Logo mobile — absolutamente centralizado */}
          <div
            className="lg:hidden absolute left-1/2 -translate-x-1/2 cursor-pointer flex-shrink-0"
            onClick={() => { setIsCertificadoOpen(false); setIsChatOpen(false); setIsNotificationsOpen(false); setActiveTab('Explorar'); }}
          >
            <img src={aparencia?.logo || logoLector} alt="Logo" className="h-7 w-auto max-w-[160px] object-contain" />
          </div>

          {/* Logo desktop — em fluxo normal */}
          <div
            className="hidden lg:flex flex-shrink-0 cursor-pointer"
            onClick={() => setActiveTab('Explorar')}
            data-nb-logo=""
          >
            <img src={aparencia?.logo || logoLector} alt="Logo" className="h-7 w-auto max-w-[160px] object-contain" />
          </div>

          {/* Navigation tabs — desktop only */}
          {!somenteUsuario && <nav className="hidden lg:flex items-stretch h-full ml-2 gap-0 relative">
            {['Explorar', 'Social', 'Minha Área', 'Loja'].map((tab) => (
              <div
                key={tab}
                ref={tab === 'Explorar' ? megaMenuRef : null}
                onMouseEnter={() => tab === 'Explorar' && setIsMegaMenuOpen(true)}
                onMouseLeave={() => tab === 'Explorar' && setIsMegaMenuOpen(false)}
                className="relative h-full"
                data-tour-id={tab === 'Explorar' ? 'tour-topbar-explorar' : tab === 'Social' ? 'tour-topbar-social' : tab === 'Loja' ? 'tour-topbar-loja' : 'tour-topbar-minha-area'}
              >
                <button
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-4 h-full flex items-center text-sm font-medium transition-colors duration-150 whitespace-nowrap ${activeTab === tab ? 'text-gray-900' : 'text-gray-500 hover:text-gray-800'}`}
                >
                  {tab}
                  {activeTab === tab && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-primary rounded-t-full" />}
                </button>
                {tab === 'Explorar' && (
                  <AnimatePresence>
                    {isMegaMenuOpen && (renderMegaMenu ? renderMegaMenu() : <MegaMenu setActiveTab={setActiveTab} onSelectVitrine={onSelectVitrine} />)}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </nav>}

          {/* Search bar — desktop only */}
          {!somenteUsuario && <div ref={searchRef} className="relative flex-1 max-w-sm min-w-0 mx-auto hidden lg:block">
            <input
              type="text"
              placeholder="Pesquisar treinamentos, trilhas ou cursos..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-gray-100/80 border border-transparent focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary/30 rounded-full text-sm transition-all duration-200 placeholder:text-gray-400"
            />
            <Search className="absolute left-3 top-2 h-4 w-4 text-gray-400 pointer-events-none" />
            <AnimatePresence>
              {suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50"
                >
                  <div className="p-2">
                    {suggestions.map(item => (
                      <button
                        key={item.id}
                        onClick={() => { setSearchQuery(''); setSuggestions([]); }}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-xl flex items-center gap-3 transition-colors group"
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={item.thumb} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-gray-900 group-hover:text-brand-primary transition-colors line-clamp-1">{item.title}</div>
                          <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">{item.type === 'COURSE' ? 'Treinamento' : item.type}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>}

          {/* Right actions */}
          <div className="flex items-center gap-0.5 ml-auto">
            {!somenteUsuario && (<>
            {/* Bell — desktop only */}
            <Tooltip content="Notificações">
              <button data-tour-id="tour-notifications" className="hidden lg:flex p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors relative">
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              </button>
            </Tooltip>
            {/* Globe — desktop only */}
            <Tooltip content="Idioma">
              <button className="hidden lg:flex p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
                <Globe className="h-4.5 w-4.5" />
              </button>
            </Tooltip>
            <div className="hidden lg:block h-6 w-px bg-gray-200 mx-2" />

            {/* Search icon — mobile only */}
            <button
              onClick={() => setIsMobileSearchOpen(true)}
              className="lg:hidden p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 active:bg-gray-200 rounded-full transition-colors duration-150"
            >
              <Search className="h-5 w-5" />
            </button>

            </>)}
            {/* Sino de avisos da jornada IJC (perfil IJC ativo, ou dentro do painel de equipe) */}
            {somenteUsuario && <SinoAvisos perfil={perfilAvisoDe(perfilAtivo)} />}

            {/* User avatar — mobile opens bottom sheet, desktop opens dropdown */}
            <div ref={userMenuRef} className="relative">
              <button
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setIsCertificadoOpen(false);
                    setIsChatOpen(false);
                    setIsNotificationsOpen(false);
                    setIsProfileScreenOpen(true);
                  } else {
                    setIsUserMenuOpen(v => !v);
                  }
                }}
                className="flex items-center gap-2 pl-1 pr-1 lg:pr-2 py-1 hover:bg-gray-100 active:scale-95 rounded-full transition-all duration-150"
              >
                <div className="w-8 h-8 lg:w-7 lg:h-7 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary overflow-hidden">
                  <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
                </div>
                <span className="text-sm font-medium text-gray-700 hidden lg:block">{NOME_DO_PERFIL[perfilAtivo] ?? (ehPerfilIjc(perfilAtivo) ? (PERFIS_PLATAFORMA.find((x) => x.id === perfilAtivo)?.label ?? userName) : userName)}</span>
              </button>
              {/* Desktop dropdown */}
              <AnimatePresence>
                {isUserMenuOpen && (
                  <UserDropdown
                    isMinhaAreaOpen={isMinhaAreaOpen}
                    setIsMinhaAreaOpen={setIsMinhaAreaOpen}
                    setActiveTab={setActiveTab}
                    setIsUserMenuOpen={setIsUserMenuOpen}
                    perfilAtivo={perfilAtivo}
                    setPerfilAtivo={setPerfilAtivo}
                    portalAtivo={portalAtivo}
                    setPortalAtivo={setPortalAtivo}
                  />
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>
      </header>
      <ProfileScreen
        isOpen={isProfileScreenOpen}
        onClose={closeProfile}
        setActiveTab={setActiveTab}
        onOpenCertificado={() => { setIsProfileScreenOpen(false); setIsCertificadoOpen(true); }}
        onOpenChat={() => { setIsProfileScreenOpen(false); setIsChatOpen(true); }}
        onOpenNotifications={() => { setIsProfileScreenOpen(false); setIsNotificationsOpen(true); }}
      />
      <CertificadoScreen isOpen={isCertificadoOpen} onClose={closeCertificado} />
      <ChatScreen isOpen={isChatOpen} onClose={closeChat} />
      <NotificationsScreen isOpen={isNotificationsOpen} onClose={closeNotifications} />
    </>
  );
};

// ============================================================
// SIDEBAR — accordion in-place, no drill screens
// ============================================================
const VitrineBtn = ({
  vitrine,
  indent = false,
  activeVitrineId,
  setActiveVitrineId,
  onClose,
}: {
  vitrine: Vitrine;
  indent?: boolean;
  activeVitrineId: string;
  setActiveVitrineId: (id: string) => void;
  onClose: () => void;
  key?: string;
}) => {
  const isActive = vitrine.id === activeVitrineId;
  return (
    <button
      onClick={() => { setActiveVitrineId(vitrine.id); onClose(); }}
      className={`relative w-full flex items-center gap-2.5 min-h-[44px] rounded-xl text-[14px] font-medium transition-colors ${indent ? 'pl-5 pr-3' : 'pl-3 pr-3'
        } ${isActive
          ? 'bg-brand-primary/10 text-brand-primary'
          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800 active:bg-gray-100'
        }`}
    >
      {isActive && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-brand-primary" />}
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isActive ? 'bg-brand-primary' : 'bg-gray-300'}`} />
      <span className="flex-1 text-left truncate">{vitrine.nome}</span>
      {isActive && <Check className="w-4 h-4 flex-shrink-0 opacity-70" />}
    </button>
  );
};

const Sidebar = ({
  activeTab,
  setActiveTab,
  isOpen,
  onClose,
  activeVitrineId,
  setActiveVitrineId,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
  activeVitrineId: string;
  setActiveVitrineId: (id: string) => void;
}) => {
  // Which category accordion is open
  const [openCategory, setOpenCategory] = useState<string | null>(() => {
    for (const [key, data] of Object.entries(CATEGORY_DATA)) {
      if (key === 'all') continue;
      if ((data as any).vitrines?.includes('v1')) return key;
    }
    return null;
  });
  // Which sub accordion is open (per category)
  const [openSub, setOpenSub] = useState<string | null>(null);

  // Swipe-to-close
  const swipeStartX = useRef(0);
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => { swipeStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (swipeStartX.current - e.changedTouches[0].clientX > 60) onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleResize = () => { if (window.innerWidth >= 1024) onClose(); };
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('resize', handleResize);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Auto-open the category that contains the active vitrine
  useEffect(() => {
    for (const [key, data] of Object.entries(CATEGORY_DATA)) {
      if (key === 'all') continue;
      if ((data as any).vitrines?.includes(activeVitrineId)) {
        setOpenCategory(key);
        const sub = (data as any).subs?.find((s: any) => s.vitriIds?.includes(activeVitrineId));
        if (sub) setOpenSub(sub.id);
        break;
      }
    }
  }, [activeVitrineId]);

  const toggleCategory = (key: string) => {
    setOpenCategory(prev => (prev === key ? null : key));
    setOpenSub(null);
  };

  const toggleSub = (subId: string) => {
    setOpenSub(prev => (prev === subId ? null : subId));
  };

  const categories = Object.entries(CATEGORY_DATA).filter(([key]) => key !== 'all');

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="sidebar-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[55] lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-hidden={!isOpen}
        className={`fixed left-0 top-0 h-full w-72 bg-white border-r border-gray-100 z-[60] flex flex-col overflow-hidden ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-14 border-b border-gray-100 flex-shrink-0">
          <img
            src={logoLector}
            alt="Lector"
            className="h-7 w-auto cursor-pointer"
            onClick={() => { setActiveTab('Explorar'); onClose(); }}
          />
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-500 transition-all flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 px-3 pb-8">
          <p className="text-[13px] text-gray-500 font-normal uppercase tracking-wide px-3 mb-2">Vitrines</p>

          {categories.map(([key, data]: [string, any]) => {
            const catVitrines = VITRINES.filter(v => data.vitrines?.includes(v.id));
            const subs: any[] = data.subs ?? [];
            const subbedIds = subs.flatMap((s: any) => s.vitriIds as string[]);
            const directVitrines = catVitrines.filter(v => !subbedIds.includes(v.id));
            const hasActive = catVitrines.some(v => v.id === activeVitrineId);
            const isCatOpen = openCategory === key;

            return (
              <div key={key}>
                {/* Category row */}
                <button
                  onClick={() => toggleCategory(key)}
                  className={`w-full flex items-center gap-2.5 px-3 min-h-[48px] rounded-xl text-[15px] font-semibold transition-colors mb-0.5 ${hasActive && !isCatOpen
                    ? 'text-brand-primary bg-brand-primary/5 active:bg-brand-primary/10'
                    : isCatOpen
                      ? 'text-gray-900 bg-gray-50 active:bg-gray-100'
                      : 'text-gray-700 hover:bg-gray-50 active:bg-gray-100'
                    }`}
                >
                  <span className="flex-1 text-left">{data.label}</span>
                  <span className={`min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-medium tabular-nums flex items-center justify-center ${hasActive ? 'bg-brand-primary/10 text-brand-primary' : 'bg-gray-100 text-gray-500'
                    }`}>{catVitrines.length}</span>
                  <motion.div animate={{ rotate: isCatOpen ? 90 : 0 }} transition={{ duration: 0.18 }}>
                    <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: '#C7C7CC' }} />
                  </motion.div>
                </button>

                {/* Expanded content */}
                <AnimatePresence initial={false}>
                  {isCatOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="ml-3.5 pl-1.5 border-l border-gray-100 pb-1.5">
                        {/* Sub-accordions */}
                        {subs.map((sub: any) => {
                          const subVitrines = catVitrines.filter(v => sub.vitriIds.includes(v.id));
                          const subHasActive = subVitrines.some(v => v.id === activeVitrineId);
                          const isSubOpen = openSub === sub.id;
                          return (
                            <div key={sub.id}>
                              <button
                                onClick={() => toggleSub(sub.id)}
                                className={`w-full flex items-center gap-2.5 px-3 min-h-[44px] rounded-lg text-[14px] font-medium transition-colors mb-0.5 ${subHasActive && !isSubOpen
                                  ? 'text-brand-primary bg-brand-primary/5 active:bg-brand-primary/10'
                                  : isSubOpen
                                    ? 'text-gray-800 bg-gray-50 active:bg-gray-100'
                                    : 'text-gray-600 hover:bg-gray-50 active:bg-gray-100'
                                  }`}
                              >
                                <span className="flex-1 text-left">{sub.label}</span>
                                <span className={`min-w-[20px] h-[18px] px-1 rounded-full text-[10px] font-medium tabular-nums flex items-center justify-center ${subHasActive ? 'bg-brand-primary/10 text-brand-primary' : 'bg-gray-100 text-gray-500'
                                  }`}>{subVitrines.length}</span>
                                <motion.div animate={{ rotate: isSubOpen ? 90 : 0 }} transition={{ duration: 0.15 }}>
                                  <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#C7C7CC' }} />
                                </motion.div>
                              </button>
                              <AnimatePresence initial={false}>
                                {isSubOpen && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.18, ease: 'easeOut' }}
                                    className="overflow-hidden"
                                  >
                                    <div className="ml-3 pl-1.5 border-l border-gray-100">
                                      {subVitrines.map(v => <VitrineBtn key={v.id} vitrine={v} indent activeVitrineId={activeVitrineId} setActiveVitrineId={setActiveVitrineId} onClose={onClose} />)}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}

                        {/* Direct vitrines (no sub) */}
                        {directVitrines.map(v => <VitrineBtn key={v.id} vitrine={v} activeVitrineId={activeVitrineId} setActiveVitrineId={setActiveVitrineId} onClose={onClose} />)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.aside>
    </>
  );
};

const MyAreaTreinamentos = () => {
  const [isSituacaoOpen, setIsSituacaoOpen] = useState(false);
  const situacaoOptions = ['Qualquer', 'Aguardando inicio', 'Concluído', 'Cancelado', 'Expirado', 'Em andamento', 'Bloqueado', 'Evadido'];
  const [selectedSituacao, setSelectedSituacao] = useState('Qualquer');

  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportOptions = ['CSV', 'Excel', 'PDF'];

  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);

  const treinamentosData = [
    {
      id: '1',
      nome: 'Fundamentos de Inteligência Artificial para Negócios',
      cargaHoraria: '03:20:00',
      inscricao: '10/03/2026',
      termino: '-',
      expiracao: '-',
      situacao: 'Em andamento',
      progresso: 28.57,
      aproveitamento: 28.57,
      badgeColor: 'bg-blue-100 text-blue-700'
    },
    {
      id: '2',
      nome: 'ChatGPT para Produtividade no Trabalho',
      cargaHoraria: '02:45:00',
      inscricao: '20/02/2026',
      termino: '-',
      expiracao: '-',
      situacao: 'Em andamento',
      progresso: 14.29,
      aproveitamento: 14.29,
      badgeColor: 'bg-blue-100 text-blue-700'
    },
    {
      id: '3',
      nome: 'Automação de Processos com Inteligência Artificial',
      cargaHoraria: '04:10:00',
      inscricao: '15/01/2026',
      termino: '10/03/2026',
      expiracao: '-',
      situacao: 'Aguardando correção de avaliações',
      progresso: 100,
      aproveitamento: 62.5,
      badgeColor: 'bg-amber-100 text-amber-700'
    },
    {
      id: '4',
      nome: 'Gestão do Tempo com Ferramentas de IA',
      cargaHoraria: '02:10:00',
      inscricao: '05/12/2025',
      termino: '05/12/2025',
      expiracao: '-',
      situacao: 'Evadido',
      progresso: 42.86,
      aproveitamento: 0,
      badgeColor: 'bg-gray-100 text-gray-700'
    },
    {
      id: '5',
      nome: 'IA Aplicada à Criação de Conteúdo',
      cargaHoraria: '03:00:00',
      inscricao: '02/10/2025',
      termino: '15/11/2025',
      expiracao: '-',
      situacao: 'Concluído - Aprovado',
      progresso: 100,
      aproveitamento: 100,
      badgeColor: 'bg-green-100 text-green-700'
    }
  ];

  return (
    <div className="space-y-6">
      <SectionHeader label="Treinamentos" title="Meus Treinamentos" count={treinamentosData.length} />

      {/* Search and Filters Bar - Expanded */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm mb-6 flex flex-col gap-4">

        {/* Top Row: Search and Quick Actions */}
        <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
          <div className="relative flex-grow w-full max-w-2xl">
            <input
              type="text"
              placeholder="Pesquisar treinamentos por nome..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary rounded-lg text-sm transition-all text-gray-700"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          </div>

          <div className="flex gap-2 w-full xl:w-auto overflow-x-visible pb-2 xl:pb-0 scrollbar-hide shrink-0 relative">
            <div className="relative">
              <button
                onClick={() => setIsSituacaoOpen(!isSituacaoOpen)}
                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 flex items-center justify-between gap-2 transition-colors whitespace-nowrap min-w-[140px]"
              >
                <span>{selectedSituacao === 'Qualquer' ? 'Situação' : selectedSituacao}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isSituacaoOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isSituacaoOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-20 top-full mt-2 left-0 w-full min-w-[160px] bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 focus:outline-none overflow-hidden"
                  >
                    {situacaoOptions.map((opcao) => (
                      <button
                        key={opcao}
                        onClick={() => {
                          setSelectedSituacao(opcao);
                          setIsSituacaoOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors ${selectedSituacao === opcao ? 'bg-brand-primary/10 text-brand-primary font-bold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium'}`}
                      >
                        {opcao}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
              className={`px-5 py-2.5 border rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${isAdvancedFiltersOpen ? 'bg-brand-primary border-brand-primary text-white' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'}`}
            >
              <Filter className={`w-4 h-4 ${isAdvancedFiltersOpen ? 'text-white' : 'text-gray-400'}`} />
              <span>Filtros</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setIsExportOpen(!isExportOpen)}
                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 flex items-center gap-2 transition-colors whitespace-nowrap min-w-[150px] justify-center"
              >
                <Download className="w-4 h-4 text-gray-400" />
                <span>Exportar Dados</span>
              </button>

              <AnimatePresence>
                {isExportOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-20 top-full mt-2 right-0 w-full min-w-[150px] bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 focus:outline-none overflow-hidden"
                  >
                    {exportOptions.map((opcao) => (
                      <button
                        key={opcao}
                        onClick={() => setIsExportOpen(false)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-brand-primary transition-colors font-medium"
                      >
                        {opcao}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Bottom Row: Advanced Date Filters */}
        <AnimatePresence>
          {isAdvancedFiltersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="flex flex-col lg:flex-row gap-4 pt-4 border-t border-gray-100">

                {/* Data Inscricao Filter */}
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Filtrar por Inscrição</label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data inicial" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                    <span className="text-gray-400 text-sm">até</span>
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data final" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* Divisor */}
                <div className="hidden lg:block w-px bg-gray-100 mx-2"></div>

                {/* Data Conclusao Filter */}
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Filtrar por Término</label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data inicial" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                    <span className="text-gray-400 text-sm">até</span>
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data final" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {treinamentosData.map((curso) => {
        const statusAppearance = getStatusAppearance(curso.situacao);
        return (
          <div key={curso.id} className="bg-gray-50 rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col xl:flex-row gap-6 hover:shadow-md hover:border-gray-300 hover:bg-white transition-all relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${statusAppearance.accent}`}></div>

            {/* Esquerda: Informações do Curso */}
            <div className="flex-grow xl:w-1/2">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${statusAppearance.badge}`}>
                  {curso.situacao}
                </span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 leading-tight mb-4 pr-4">
                {curso.nome}
              </h3>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-gray-500">
                {curso.cargaHoraria !== '-' && (
                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-gray-400" /> {curso.cargaHoraria}</span>
                )}
                {curso.inscricao !== '-' && (
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-gray-400" /> Inscrito em: {curso.inscricao}</span>
                )}
                {curso.termino !== '-' && (
                  <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-600/60" /> Término: {curso.termino}</span>
                )}
              </div>
            </div>

            {/* Direita: Progresso e Ações */}
            <div className="flex flex-col sm:flex-row xl:w-1/2 items-start xl:items-center justify-between gap-6 pt-5 xl:pt-0 border-t xl:border-t-0 xl:border-l border-gray-100 xl:pl-8">

              {/* Medidores */}
              <div className="flex flex-col gap-3 w-full xl:w-48 shrink-0">
                {/* Barra de Progresso */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Progresso</span>
                  <div className="flex items-center gap-2">
                    <div className={`flex-grow h-1.5 ${statusAppearance.track || 'bg-gray-100'} rounded-full overflow-hidden`}>
                      <div
                        className={`h-full rounded-full ${statusAppearance.bar}`}
                        style={{ width: `${curso.progresso}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 w-12 text-right">{curso.progresso.toFixed(2)}%</span>
                  </div>
                </div>

                {/* Barra de Aproveitamento */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Aproveitamento</span>
                  <div className="flex items-center gap-2">
                    <div className={`flex-grow h-1.5 ${statusAppearance.track || 'bg-gray-100'} rounded-full overflow-hidden`}>
                      <div
                        className={`h-full rounded-full ${statusAppearance.bar}`}
                        style={{ width: `${curso.aproveitamento}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 w-12 text-right">{curso.aproveitamento.toFixed(2)}%</span>
                  </div>
                </div>
              </div>

              {/* Ação Button Dinâmica */}
              <div className="flex-shrink-0 w-full sm:w-auto flex flex-col gap-2">
                {curso.situacao === 'Em andamento' && (
                  <button className="w-full sm:w-auto bg-brand-primary hover:bg-[#E07010] text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                    <Play size={16} fill="currentColor" /> Estudar
                  </button>
                )}

                {curso.situacao === 'Aguardando correção de avaliações' && (
                  <button disabled className="w-full sm:w-auto bg-gray-100/50 text-gray-400 cursor-not-allowed px-6 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2">
                    <Clock size={16} /> Em Correção
                  </button>
                )}

                {curso.situacao.includes('Concluído') && (
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <button className="w-full sm:w-auto bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                      <TrendingUp size={15} /> Desempenho
                    </button>
                    <button className="w-full sm:w-auto bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                      <Award size={15} /> Certificado
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>
        );
      })}

      {/* Paginação */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <span className="text-xs text-gray-500">Mostrando de 1 até 5 de 78 registros</span>
        <div className="flex gap-1">
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-500 hover:bg-gray-50">Anterior</button>
          <button className="px-3 py-1 bg-brand-primary text-white rounded-md text-sm font-medium">1</button>
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-50">2</button>
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-50">3</button>
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-500 hover:bg-gray-50">Próximo</button>
        </div>
      </div>

    </div>
  );
};

const MyAreaHabilidades = () => {
  const roles = ['Todos', 'Analista de Testes JR', 'Analista SR', 'Líder Técnico'];
  const [activeRole, setActiveRole] = useState('Analista de Testes JR');

  const trainings = [
    { id: 1, name: 'Treinamento Lector', type: 'Treinamento online', weight: 1, progress: 100, validation: 100, validated: true },
    { id: 2, name: 'Novo Amazon Teste', type: 'Treinamento presencial', weight: 2, progress: 75, validation: 50, validated: false },
    { id: 3, name: 'Treinamento REDE-2362', type: 'Avaliação prática', weight: 1, progress: 30, validation: 0, validated: false },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader label="Habilidades" title="Minhas Habilidades" count={trainings.length} countLabel="habilidade" />

      {/* Tabs Internas (Navegação de Cargos) */}
      <div className="flex overflow-x-auto scrollbar-hide gap-2 pb-2">
        {roles.map(role => (
          <button
            key={role}
            onClick={() => setActiveRole(role)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${activeRole === role
              ? 'bg-brand-primary text-white shadow-sm'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
          >
            {activeRole === role && role !== 'Todos' ? <span className="mr-2">✓</span> : null}
            {role}
          </button>
        ))}
      </div>

      {/* Banner do Cargo Selecionado */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col md:flex-row items-center gap-8 shadow-sm">
        <div className="flex-grow w-full text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
              <Briefcase size={20} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{activeRole}</h3>
          </div>
          <p className="text-gray-500 max-w-2xl text-sm leading-relaxed mx-auto md:mx-0">
            Base de conhecimento, treinamentos e avaliações necessárias para o exercício e capacitação rápida na função de {activeRole}.
          </p>
        </div>

        <div className="flex-shrink-0 flex items-center gap-5 bg-gray-50 px-6 py-4 rounded-xl border border-gray-100 w-full md:w-auto justify-center">
          <div className="text-right">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Prontidão para o Cargo</p>
            <span className="text-3xl font-display font-bold text-brand-primary">33%</span>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path className="text-gray-200" strokeWidth="4" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path className="text-brand-primary" strokeWidth="4" strokeDasharray="33, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
          </div>
        </div>
      </div>

      {/* Lista de Conhecimentos */}
      <div>
        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          Conhecimentos Obrigatórios <span className="bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full text-xs font-bold">{trainings.length}</span>
        </h4>

        <div className="space-y-3">
          {trainings.map(train => (
            <div key={train.id} className="bg-white rounded-xl border border-gray-200 p-4 md:p-5 flex flex-col lg:flex-row items-center gap-6 hover:shadow-md transition-all">

              {/* Info Esquerda */}
              <div className="flex items-start gap-4 w-full lg:w-5/12 flex-shrink-0">
                <div className="w-10 h-10 bg-gray-50 border border-gray-100 text-gray-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h5 className="font-bold text-gray-900 leading-tight mb-2 pr-4">{train.name}</h5>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-1 rounded border border-gray-200">{train.type}</span>
                    <span className="text-[11px] font-medium text-gray-500">Peso: {train.weight}</span>
                  </div>
                </div>
              </div>

              {/* Barras Centrais */}
              <div className="w-full lg:w-4/12 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold uppercase text-gray-400 w-20 tracking-wider">Progresso</span>
                  <div className="h-1.5 flex-grow bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-primary rounded-full" style={{ width: `${train.progress}%` }}></div>
                  </div>
                  <span className="text-xs font-bold text-gray-700 w-8 text-right">{train.progress}%</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold uppercase text-gray-400 w-20 tracking-wider">Validação</span>
                  <div className="h-1.5 flex-grow bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${train.validation === 100 ? 'bg-green-500' : 'bg-amber-500'}`} style={{ width: `${train.validation}%` }}></div>
                  </div>
                  <span className="text-xs font-bold text-gray-700 w-8 text-right">{train.validation}%</span>
                </div>
              </div>

              {/* Status & Action direita */}
              <div className="w-full lg:w-3/12 flex items-center justify-between lg:justify-end gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-100 mt-2 lg:mt-0">
                <div className="flex justify-start">
                  {train.validated ? (
                    <span className="flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
                      <CheckCircle size={14} /> Validado
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                      <AlertCircle size={14} /> Pendente
                    </span>
                  )}
                </div>
                <button className="text-gray-400 border border-gray-200 hover:border-blue-200 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0" title="Ver detalhes da habilidade">
                  <Eye size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const MyAreaTrilhas = () => {
  const [isSituacaoOpen, setIsSituacaoOpen] = useState(false);
  const situacaoOptions = ['Qualquer', 'Aguardando inicio', 'Em andamento', 'Aguardando correção de avaliações', 'Evadido', 'Concluído - Aprovado', 'Concluído - Reprovado'];
  const [selectedSituacao, setSelectedSituacao] = useState('Qualquer');

  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportOptions = ['CSV', 'Excel', 'PDF'];

  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);

  const trilhasData = [
    {
      id: '1',
      nome: 'Trilha Liderança e Performance de Equipes',
      cargaHoraria: '10:40:00',
      inscricao: '15/01/2026',
      termino: '-',
      expiracao: '-',
      situacao: 'Em andamento',
      progresso: 37.5,
      aproveitamento: 37.5,
      badgeColor: 'bg-blue-100 text-blue-700'
    },
    {
      id: '2',
      nome: 'Trilha Comunicação Corporativa de Alta Performance',
      cargaHoraria: '07:45:00',
      inscricao: '10/11/2025',
      termino: '15/02/2026',
      expiracao: '-',
      situacao: 'Aguardando correção de avaliações',
      progresso: 100,
      aproveitamento: 62.5,
      badgeColor: 'bg-amber-100 text-amber-700'
    },
    {
      id: '3',
      nome: 'Trilha Gestão do Tempo e Prioridades',
      cargaHoraria: '08:20:00',
      inscricao: '05/09/2025',
      termino: '-',
      expiracao: '-',
      situacao: 'Evadido',
      progresso: 25,
      aproveitamento: 0,
      badgeColor: 'bg-gray-100 text-gray-700'
    },
    {
      id: '4',
      nome: 'Trilha Gestão de Projetos para Times Corporativos',
      cargaHoraria: '11:15:00',
      inscricao: '12/07/2025',
      termino: '30/09/2025',
      expiracao: '-',
      situacao: 'Concluído - Aprovado',
      progresso: 100,
      aproveitamento: 88,
      badgeColor: 'bg-green-100 text-green-700'
    },
    {
      id: '5',
      nome: 'Trilha Eficiência Operacional e Processos',
      cargaHoraria: '10:30:00',
      inscricao: '20/04/2025',
      termino: '15/06/2025',
      expiracao: '-',
      situacao: 'Concluído - Reprovado',
      progresso: 100,
      aproveitamento: 42,
      badgeColor: 'bg-red-100 text-red-700'
    }
  ];

  return (
    <div className="space-y-6">
      <SectionHeader label="Trilhas" title="Minhas Trilhas" count={trilhasData.length} />

      {/* Search and Filters Bar */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm mb-6 flex flex-col gap-4">

        {/* Top Row: Search and Quick Actions */}
        <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
          <div className="relative flex-grow w-full max-w-2xl">
            <input
              type="text"
              placeholder="Pesquisar trilhas por nome..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary rounded-lg text-sm transition-all text-gray-700"
            />
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          </div>

          <div className="flex gap-2 w-full xl:w-auto overflow-x-visible pb-2 xl:pb-0 scrollbar-hide shrink-0 relative">
            <div className="relative">
              <button
                onClick={() => setIsSituacaoOpen(!isSituacaoOpen)}
                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 flex items-center justify-between gap-2 transition-colors whitespace-nowrap min-w-[140px]"
              >
                <span>{selectedSituacao === 'Qualquer' ? 'Situação' : selectedSituacao}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isSituacaoOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isSituacaoOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-20 top-full mt-2 left-0 w-full min-w-[240px] bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 focus:outline-none overflow-hidden"
                  >
                    {situacaoOptions.map((opcao) => (
                      <button
                        key={opcao}
                        onClick={() => {
                          setSelectedSituacao(opcao);
                          setIsSituacaoOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors ${selectedSituacao === opcao ? 'bg-brand-primary/10 text-brand-primary font-bold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium'}`}
                      >
                        {opcao}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
              className={`px-5 py-2.5 border rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${isAdvancedFiltersOpen ? 'bg-brand-primary border-brand-primary text-white' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'}`}
            >
              <Filter className={`w-4 h-4 ${isAdvancedFiltersOpen ? 'text-white' : 'text-gray-400'}`} />
              <span>Filtros</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setIsExportOpen(!isExportOpen)}
                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 flex items-center gap-2 transition-colors whitespace-nowrap min-w-[150px] justify-center"
              >
                <Download className="w-4 h-4 text-gray-400" />
                <span>Exportar Dados</span>
              </button>

              <AnimatePresence>
                {isExportOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-20 top-full mt-2 right-0 w-full min-w-[150px] bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 focus:outline-none overflow-hidden"
                  >
                    {exportOptions.map((opcao) => (
                      <button
                        key={opcao}
                        onClick={() => setIsExportOpen(false)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-brand-primary transition-colors font-medium"
                      >
                        {opcao}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Bottom Row: Advanced Date Filters */}
        <AnimatePresence>
          {isAdvancedFiltersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="flex flex-col lg:flex-row gap-4 pt-4 border-t border-gray-100">

                {/* Data Inscricao Filter */}
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Filtrar por Inscrição</label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data inicial" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                    <span className="text-gray-400 text-sm">até</span>
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data final" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* Divisor */}
                <div className="hidden lg:block w-px bg-gray-100 mx-2"></div>

                {/* Data Conclusao Filter */}
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Filtrar por Término</label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data inicial" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                    <span className="text-gray-400 text-sm">até</span>
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data final" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {trilhasData.map((trilha) => {
        const statusAppearance = getStatusAppearance(trilha.situacao);
        return (
          <div key={trilha.id} className="bg-gray-50 rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col xl:flex-row gap-6 hover:shadow-md hover:border-gray-300 hover:bg-white transition-all relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${statusAppearance.accent}`}></div>

            {/* Esquerda: Informações da Trilha */}
            <div className="flex-grow xl:w-1/2">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 bg-brand-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Compass className="w-4 h-4 text-brand-primary" />
                </div>
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${statusAppearance.badge}`}>
                  {trilha.situacao}
                </span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 leading-tight mb-4 pr-4">
                {trilha.nome}
              </h3>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-gray-500">
                {trilha.cargaHoraria !== '-' && (
                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-gray-400" /> {trilha.cargaHoraria}</span>
                )}
                {trilha.inscricao !== '-' && (
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-gray-400" /> Inscrito em: {trilha.inscricao}</span>
                )}
                {trilha.termino !== '-' && (
                  <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-600/60" /> Término: {trilha.termino}</span>
                )}
              </div>
            </div>

            {/* Direita: Progresso e Ações */}
            <div className="flex flex-col sm:flex-row xl:w-1/2 items-start xl:items-center justify-between gap-6 pt-5 xl:pt-0 border-t xl:border-t-0 xl:border-l border-gray-100 xl:pl-8">

              {/* Medidores */}
              <div className="flex flex-col gap-3 w-full xl:w-48 shrink-0">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Progresso</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-grow h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${statusAppearance.bar}`}
                        style={{ width: `${trilha.progresso}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 w-12 text-right">{trilha.progresso.toFixed(2)}%</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Aproveitamento</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-grow h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${statusAppearance.bar}`}
                        style={{ width: `${trilha.aproveitamento}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 w-12 text-right">{trilha.aproveitamento.toFixed(2)}%</span>
                  </div>
                </div>
              </div>

              {/* Ação Button Dinâmica */}
              <div className="flex-shrink-0 w-full sm:w-auto flex flex-col gap-2">
                {trilha.situacao === 'Em andamento' && (
                  <button className="w-full sm:w-auto bg-brand-primary hover:bg-[#E07010] text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                    <Play size={16} fill="currentColor" /> Continuar Trilha
                  </button>
                )}

                {trilha.situacao === 'Aguardando correção de avaliações' && (
                  <button disabled className="w-full sm:w-auto bg-gray-100/50 text-gray-400 cursor-not-allowed px-6 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2">
                    <Clock size={16} /> Em Correção
                  </button>
                )}

                {(trilha.situacao === 'Concluído - Aprovado' || trilha.situacao === 'Concluído - Reprovado') && (
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <button className="w-full sm:w-auto bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                      <TrendingUp size={15} /> Desempenho
                    </button>
                    {trilha.situacao === 'Concluído - Aprovado' && (
                      <button className="w-full sm:w-auto bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                        <Award size={15} /> Certificado
                      </button>
                    )}
                  </div>
                )}
              </div>

            </div>
          </div>
        );
      })}

      {/* Paginação */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <span className="text-xs text-gray-500">Mostrando de 1 até 5 de 12 registros</span>
        <div className="flex gap-1">
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-500 hover:bg-gray-50">Anterior</button>
          <button className="px-3 py-1 bg-brand-primary text-white rounded-md text-sm font-medium">1</button>
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-50">2</button>
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-50">3</button>
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-500 hover:bg-gray-50">Próximo</button>
        </div>
      </div>

    </div>
  );
};

const MyAreaCertificados = () => {
  const [isTipoOpen, setIsTipoOpen] = useState(false);
  const tipoOptions = ['Todos', 'Treinamento', 'Trilha', 'Equivalência em trilha'];
  const [selectedTipo, setSelectedTipo] = useState('Todos');

  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportOptions = ['CSV', 'Excel', 'PDF'];

  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false);

  const certs = [
    {
      id: 1,
      nome: 'Comunicação Assertiva no Trabalho',
      tipo: 'Treinamento',
      inscricao: '10/01/2026',
      termino: '10/03/2026',
      carga: '8h',
      progresso: 100,
      aproveitamento: 94,
      situacao: 'Concluído - Aprovado'
    },
    {
      id: 2,
      nome: 'Gestão de Equipes Híbridas',
      tipo: 'Trilha',
      inscricao: '05/12/2025',
      termino: '22/02/2026',
      carga: '12h',
      progresso: 100,
      aproveitamento: 88,
      situacao: 'Concluído - Aprovado'
    },
    {
      id: 3,
      nome: 'Liderança em Momentos Críticos',
      tipo: 'Treinamento',
      inscricao: '20/11/2025',
      termino: '05/01/2026',
      carga: '6h',
      progresso: 100,
      aproveitamento: 100,
      situacao: 'Concluído - Aprovado'
    }
  ];

  return (
    <div className="space-y-4">
      <SectionHeader label="Certificados" title="Certificados Emitidos" count={certs.length} countLabel="certificado" />

      {/* Barra de Filtros */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm relative z-10 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="w-full lg:w-96 relative">
            <input type="text" placeholder="Pesquisar por nome..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:bg-white focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-colors outline-none placeholder:text-gray-400" />
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
            <div className="relative">
              <button
                onClick={() => { setIsTipoOpen(!isTipoOpen); setIsExportOpen(false); }}
                className={`px-4 py-2.5 border rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap min-w-[140px] justify-between ${isTipoOpen ? 'bg-brand-primary/5 border-brand-primary/30 text-brand-primary' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'}`}
              >
                <span>{selectedTipo === 'Todos' ? 'Tipo' : selectedTipo}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isTipoOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isTipoOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-20 top-full mt-2 left-0 w-64 bg-white border border-gray-100 rounded-xl shadow-lg py-2 focus:outline-none overflow-hidden"
                  >
                    {tipoOptions.map((opcao) => (
                      <button
                        key={opcao}
                        onClick={() => { setSelectedTipo(opcao); setIsTipoOpen(false); }}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors font-medium flex items-center justify-between ${selectedTipo === opcao ? 'bg-brand-primary/5 text-brand-primary' : 'text-gray-600 hover:bg-gray-50 hover:text-brand-primary'}`}
                      >
                        {opcao}
                        {selectedTipo === opcao && <CheckCircle className="w-4 h-4" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
              className={`px-5 py-2.5 border rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${isAdvancedFiltersOpen ? 'bg-brand-primary border-brand-primary text-white' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'}`}
            >
              <Filter className={`w-4 h-4 ${isAdvancedFiltersOpen ? 'text-white' : 'text-gray-400'}`} />
              <span>Filtros</span>
            </button>

            <div className="relative">
              <button
                onClick={() => { setIsExportOpen(!isExportOpen); setIsTipoOpen(false); }}
                className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 flex items-center gap-2 transition-colors whitespace-nowrap min-w-[150px] justify-center"
              >
                <Download className="w-4 h-4 text-gray-400" />
                <span>Exportar Dados</span>
              </button>

              <AnimatePresence>
                {isExportOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-20 top-full mt-2 right-0 w-full min-w-[150px] bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 focus:outline-none overflow-hidden"
                  >
                    {exportOptions.map((opcao) => (
                      <button
                        key={opcao}
                        onClick={() => setIsExportOpen(false)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-brand-primary transition-colors font-medium"
                      >
                        {opcao}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isAdvancedFiltersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="flex flex-col lg:flex-row gap-4 pt-4 border-t border-gray-100">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Filtrar por Inscrição</label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data inicial" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                    <span className="text-gray-400 text-sm">até</span>
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data final" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>

                <div className="hidden lg:block w-px bg-gray-100 mx-2"></div>

                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Filtrar por Término</label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data inicial" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                    <span className="text-gray-400 text-sm">até</span>
                    <div className="relative flex-1">
                      <input type="text" placeholder="Data final" className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
                      <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lista de Certificados */}
      {certs.map((curso) => {
        const statusAppearance = getStatusAppearance(curso.situacao);
        return (
          <div key={curso.id} className="bg-gray-50 rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col xl:flex-row gap-6 hover:shadow-md hover:border-gray-300 hover:bg-white transition-all relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${statusAppearance.accent}`}></div>

            <div className="flex-grow xl:w-1/2">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${statusAppearance.badge}`}>
                  {curso.situacao}
                </span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 leading-tight mb-4 pr-4">
                {curso.nome}
              </h3>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-gray-500">
                <span className="flex items-center gap-1.5 text-gray-700"><strong>Tipo:</strong> {curso.tipo}</span>
                {curso.inscricao !== '-' && (
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-gray-400" /> Inscrito em: {curso.inscricao}</span>
                )}
                {curso.termino !== '-' && (
                  <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-green-600/60" /> Término: {curso.termino}</span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row xl:w-1/2 items-start xl:items-center justify-between gap-6 pt-5 xl:pt-0 border-t xl:border-t-0 xl:border-l border-gray-100 xl:pl-8">
              <div className="flex flex-col gap-3 w-full xl:w-48 shrink-0">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Progresso</span>
                  <div className="flex items-center gap-2">
                    <div className={`flex-grow h-1.5 ${statusAppearance.track || 'bg-gray-100'} rounded-full overflow-hidden`}>
                      <div className={`h-full rounded-full ${statusAppearance.bar}`} style={{ width: `${curso.progresso}%` }}></div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 w-12 text-right">{curso.progresso.toFixed(0)}%</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Aproveitamento</span>
                  <div className="flex items-center gap-2">
                    <div className={`flex-grow h-1.5 ${statusAppearance.track || 'bg-gray-100'} rounded-full overflow-hidden`}>
                      <div className={`h-full rounded-full ${statusAppearance.bar}`} style={{ width: `${curso.aproveitamento}%` }}></div>
                    </div>
                    <span className="text-xs font-bold text-gray-700 w-12 text-right">{curso.aproveitamento.toFixed(0)}%</span>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 w-full sm:w-auto flex flex-col gap-2">
                <button className="w-full sm:w-auto bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  <Award size={16} /> Abrir Certificado
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {/* Paginação */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <span className="text-xs text-gray-500">Mostrando de 1 até 3 de 3 registros</span>
        <div className="flex gap-1">
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-500 hover:bg-gray-50">Anterior</button>
          <button className="px-3 py-1 bg-brand-primary text-white rounded-md text-sm font-medium">1</button>
          <button className="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-500 hover:bg-gray-50">Próximo</button>
        </div>
      </div>
    </div>
  );
};

type CalendarViewMode = 'month' | 'week' | 'day';

type CalendarEvent = {
  id: number;
  title: string;
  description?: string;
  date: Date;
  time?: string;
  color: string;
  type: 'aula' | 'prazo' | 'webinar' | 'treinamento' | 'trilha' | 'cert' | 'lembrete';
};

const CAL_MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const CAL_MONTHS_SHORT = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const CAL_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const CAL_DAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const CAL_HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 07:00 – 21:00

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfWeek = (d: Date) => addDays(d, -d.getDay());
const toDateInputValue = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
const parseDateInput = (value: string) => {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const parseHour = (time?: string) => {
  if (!time || time === '—') return null;
  const [h] = time.split(':').map(Number);
  return Number.isFinite(h) ? h : null;
};
const parseDatetimeLocal = (value: string): { date: Date; time: string | null } | null => {
  if (!value) return null;
  // value format: "YYYY-MM-DDTHH:MM" or "YYYY-MM-DD"
  const [datePart, timePart] = value.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  return { date, time: timePart || null };
};

const MyAreaCalendario = () => {
  const today = startOfDay(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [cursor, setCursor] = useState(today);
  const [selectedDay, setSelectedDay] = useState(today);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDesc, setReminderDesc] = useState('');
  const [reminderDateTime, setReminderDateTime] = useState(toDateInputValue(today));
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const [events, setEvents] = useState<CalendarEvent[]>(() => [
    { id: 1, date: today, time: '14:00', title: 'Aula ao vivo: Liderança em Momentos Críticos', color: '#FF7A1A', type: 'aula' },
    { id: 2, date: today, time: '16:30', title: 'Prazo: Entrega do trabalho Módulo 2', color: '#EF4444', type: 'prazo' },
    { id: 3, date: addDays(today, 3), time: '10:00', title: 'Webinar: IA no Trabalho', color: '#2563EB', type: 'webinar' },
    { id: 4, date: addDays(today, 8), time: '09:00', title: 'Treinamento Presencial: Excel Avançado', color: '#FF7A1A', type: 'treinamento' },
    { id: 5, date: addDays(today, 13), time: '15:00', title: 'Avaliação: Comunicação Assertiva', color: '#EF4444', type: 'prazo' },
    { id: 6, date: addDays(today, 18), title: 'Nova trilha disponível: Gestão de Dados', color: '#10B981', type: 'trilha' },
    { id: 7, date: addDays(today, 21), time: '11:00', title: 'Certificação: Comunicação Assertiva', color: '#F59E0B', type: 'cert' },
  ]);

  const eventsForDay = (d: Date) =>
    events
      .filter(e => isSameDay(e.date, d))
      .sort((a, b) => {
        const ha = parseHour(a.time) ?? 99;
        const hb = parseHour(b.time) ?? 99;
        return ha - hb || a.title.localeCompare(b.title);
      });

  const goToday = () => {
    setCursor(today);
    setSelectedDay(today);
  };

  const navigatePeriod = (dir: -1 | 1) => {
    if (viewMode === 'month') {
      setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + dir, 1));
    } else if (viewMode === 'week') {
      const next = addDays(cursor, dir * 7);
      setCursor(next);
      setSelectedDay(next);
    } else {
      const next = addDays(cursor, dir);
      setCursor(next);
      setSelectedDay(next);
    }
  };

  const handleSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncToast(null);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncToast('Calendário sincronizado');
      setTimeout(() => setSyncToast(null), 2400);
    }, 1200);
  };

  const openAddReminder = (date?: Date) => {
    const d = date ?? selectedDay;
    setReminderTitle('');
    setReminderDesc('');
    setReminderDateTime(toDateInputValue(d));
    setShowAddModal(true);
  };

  const saveReminder = () => {
    if (!reminderTitle.trim() || !reminderDateTime) return;
    const dt = parseDatetimeLocal(reminderDateTime);
    if (!dt) return;
    const newEvent: CalendarEvent = {
      id: Date.now(),
      title: reminderTitle.trim(),
      description: reminderDesc.trim() || undefined,
      date: dt.date,
      time: dt.time || undefined,
      color: '#8B5CF6',
      type: 'lembrete',
    };
    setEvents(prev => [...prev, newEvent]);
    setCursor(dt.date);
    setSelectedDay(dt.date);
    setShowAddModal(false);
  };

  const deleteReminder = (id: number) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    setSelectedEvent(null);
  };

  // ── Period label ──
  const periodLabel = (() => {
    if (viewMode === 'month') {
      return `${CAL_MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;
    }
    if (viewMode === 'week') {
      const start = startOfWeek(cursor);
      const end = addDays(start, 6);
      if (start.getMonth() === end.getMonth()) {
        return `${start.getDate()} – ${end.getDate()} de ${CAL_MONTHS[start.getMonth()]} ${start.getFullYear()}`;
      }
      return `${start.getDate()} ${CAL_MONTHS_SHORT[start.getMonth()]} – ${end.getDate()} ${CAL_MONTHS_SHORT[end.getMonth()]} ${end.getFullYear()}`;
    }
    return `${CAL_DAYS_FULL[cursor.getDay()]}, ${cursor.getDate()} de ${CAL_MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;
  })();

  // ── Month grid cells (incl. leading/trailing days of adjacent months) ──
  const monthCells = (() => {
    const yr = cursor.getFullYear();
    const mo = cursor.getMonth();
    const firstWeekday = new Date(yr, mo, 1).getDay();
    const daysInMonth = new Date(yr, mo + 1, 0).getDate();
    const prevMonthDays = new Date(yr, mo, 0).getDate();
    const cells: { date: Date; inMonth: boolean }[] = [];
    for (let i = firstWeekday - 1; i >= 0; i--) {
      cells.push({ date: new Date(yr, mo - 1, prevMonthDays - i), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: new Date(yr, mo, d), inMonth: true });
    }
    while (cells.length % 7 !== 0 || cells.length < 42) {
      const last = cells[cells.length - 1].date;
      cells.push({ date: addDays(last, 1), inMonth: false });
    }
    return cells;
  })();

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(cursor), i));

  const selectDay = (d: Date, switchToDay = false) => {
    setSelectedDay(d);
    setCursor(d);
    if (switchToDay) setViewMode('day');
  };

  const renderEventChip = (ev: CalendarEvent, compact = false) => (
    <button
      key={ev.id}
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setSelectedEvent(ev);
      }}
      className={`w-full text-left rounded-md px-1.5 py-0.5 truncate transition-opacity hover:opacity-90 ${compact ? 'text-[10px] leading-tight' : 'text-[11px] leading-snug'}`}
      style={{ backgroundColor: `${ev.color}22`, color: ev.color, borderLeft: `3px solid ${ev.color}` }}
      title={ev.title}
    >
      {ev.time ? <span className="font-semibold opacity-80">{ev.time} </span> : null}
      <span className="font-medium">{ev.title}</span>
    </button>
  );

  const calendarLegend = [
    ['#EF4444', 'Entrega de atividade'],
    ['#2563EB', 'Webconferência'],
    ['#10B981', 'Aula Presencial'],
    ['#F59E0B', 'Lembrete'],
  ] as const;

  return (
    <div className="relative flex h-full min-h-[calc(100vh-220px)] flex-col overflow-hidden bg-white">
      {/* ── Subtítulo + legenda + ações ── */}
      <div className="flex-shrink-0 border-b border-gray-100 px-3 py-3 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-gray-500">Veja datas importantes e prazos</p>
            <div className="mt-2 flex flex-col gap-1.5" aria-label="Legenda do calendário">
              {calendarLegend.map(([color, label]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-xs font-medium text-gray-500">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
            <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
              {([
                ['month', 'Mês'],
                ['week', 'Semana'],
                ['day', 'Dia'],
              ] as const).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${viewMode === mode
                    ? 'bg-white text-brand-primary shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                    }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openAddReminder()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar Lembrete
            </button>

            <button
              type="button"
              onClick={handleSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
              title="Sincronizar calendário"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin text-brand-primary' : ''}`} />
              <span>{isSyncing ? 'Sincronizando…' : 'Sincronizar'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div className="flex flex-shrink-0 flex-col gap-3 border-b border-gray-200 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50"
          >
            Hoje
          </button>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => navigatePeriod(-1)}
              className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100"
              aria-label="Anterior"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => navigatePeriod(1)}
              className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100"
              aria-label="Próximo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <h2
            className="truncate text-base font-bold text-gray-900 sm:text-lg"
            style={{ fontFamily: 'Outfit, sans-serif' }}
          >
            {periodLabel}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View mode */}
          <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
            {([
              ['month', 'Mês'],
              ['week', 'Semana'],
              ['day', 'Dia'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${viewMode === mode
                  ? 'bg-white text-brand-primary shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
                  }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => openAddReminder()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar Lembrete
          </button>

          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
            title="Sincronizar calendário"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin text-brand-primary' : ''}`} />
            <span className="hidden sm:inline">{isSyncing ? 'Sincronizando…' : 'Sincronizar'}</span>
          </button>
        </div>
      </div>

      {/* ── Calendar body ── */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* MONTH VIEW */}
        {viewMode === 'month' && (
          <div className="flex h-full min-h-0 flex-col">
            <div className="grid flex-shrink-0 grid-cols-7 border-b border-gray-100">
              {CAL_DAYS.map(d => (
                <div key={d} className="py-2 text-center text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
              {monthCells.map(({ date, inMonth }, i) => {
                const dayEvents = eventsForDay(date);
                const isToday = isSameDay(date, today);
                const isSel = isSameDay(date, selectedDay);
                return (
                  <div
                    key={i}
                    role="button"
                    tabIndex={0}
                    onClick={() => selectDay(date)}
                    onDoubleClick={() => openAddReminder(date)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectDay(date);
                      }
                    }}
                    className={`flex min-h-0 cursor-pointer flex-col border-b border-r border-gray-100 p-1 text-left transition hover:bg-gray-50/80 ${!inMonth ? 'bg-gray-50/40' : 'bg-white'
                      } ${isSel ? 'bg-brand-primary/[0.04]' : ''}`}
                  >
                    <div className="mb-0.5 flex items-center justify-between px-0.5">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${isToday
                          ? 'bg-brand-primary text-white'
                          : inMonth
                            ? 'text-gray-800'
                            : 'text-gray-300'
                          }`}
                      >
                        {date.getDate()}
                      </span>
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden">
                      {dayEvents.slice(0, 3).map(ev => renderEventChip(ev, true))}
                      {dayEvents.length > 3 && (
                        <span className="px-1 text-[10px] font-semibold text-gray-400">
                          +{dayEvents.length - 3} mais
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* WEEK VIEW */}
        {viewMode === 'week' && (
          <div className="flex h-full min-h-0 flex-col overflow-auto">
            <div className="sticky top-0 z-10 grid grid-cols-[56px_repeat(7,1fr)] border-b border-gray-200 bg-white">
              <div />
              {weekDays.map(d => {
                const isToday = isSameDay(d, today);
                const isSel = isSameDay(d, selectedDay);
                return (
                  <button
                    key={d.toISOString()}
                    type="button"
                    onClick={() => selectDay(d)}
                    className={`border-l border-gray-100 px-1 py-2 text-center transition hover:bg-gray-50 ${isSel ? 'bg-brand-primary/[0.04]' : ''}`}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">{CAL_DAYS[d.getDay()]}</p>
                    <span
                      className={`mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${isToday ? 'bg-brand-primary text-white' : 'text-gray-800'
                        }`}
                    >
                      {d.getDate()}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* All-day / no-time events */}
            <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-gray-100">
              <div className="flex items-start justify-end pr-2 pt-1 text-[10px] font-medium text-gray-400">Dia</div>
              {weekDays.map(d => (
                <div
                  key={`allday-${d.toISOString()}`}
                  className="min-h-[40px] space-y-0.5 border-l border-gray-100 p-1"
                  onClick={() => selectDay(d)}
                  onDoubleClick={() => openAddReminder(d)}
                >
                  {eventsForDay(d).filter(e => !e.time).map(ev => renderEventChip(ev, true))}
                </div>
              ))}
            </div>

            <div className="relative grid min-h-[720px] flex-1 grid-cols-[56px_repeat(7,1fr)]">
              {CAL_HOURS.map(hour => (
                <React.Fragment key={hour}>
                  <div className="relative border-b border-gray-50 pr-2 text-right">
                    <span className="absolute -top-2 right-2 text-[10px] font-medium text-gray-400">
                      {String(hour).padStart(2, '0')}:00
                    </span>
                  </div>
                  {weekDays.map(d => {
                    const hourEvents = eventsForDay(d).filter(e => parseHour(e.time) === hour);
                    return (
                      <div
                        key={`${d.toISOString()}-${hour}`}
                        className="min-h-[48px] border-b border-l border-gray-100 p-0.5 transition hover:bg-gray-50/50"
                        onClick={() => selectDay(d)}
                        onDoubleClick={() => openAddReminder(d)}
                      >
                        {hourEvents.map(ev => renderEventChip(ev, true))}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* DAY VIEW */}
        {viewMode === 'day' && (
          <div className="flex h-full min-h-0 flex-col overflow-auto">
            <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 px-4 py-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  {isSameDay(cursor, today) ? 'Hoje' : CAL_DAYS_FULL[cursor.getDay()]}
                </p>
                <p className="text-sm text-gray-500">
                  {eventsForDay(cursor).length} {eventsForDay(cursor).length === 1 ? 'evento' : 'eventos'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddReminder(cursor)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-primary/30 px-3 py-1.5 text-xs font-bold text-brand-primary transition hover:bg-brand-primary/5"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar neste dia
              </button>
            </div>

            {/* All-day */}
            {eventsForDay(cursor).filter(e => !e.time).length > 0 && (
              <div className="border-b border-gray-100 px-4 py-3">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">Dia inteiro</p>
                <div className="space-y-1.5">
                  {eventsForDay(cursor).filter(e => !e.time).map(ev => renderEventChip(ev))}
                </div>
              </div>
            )}

            <div className="relative min-h-[720px] flex-1">
              {CAL_HOURS.map(hour => {
                const hourEvents = eventsForDay(cursor).filter(e => parseHour(e.time) === hour);
                return (
                  <div
                    key={hour}
                    className="grid min-h-[56px] grid-cols-[64px_1fr] border-b border-gray-50"
                    onDoubleClick={() => openAddReminder(cursor)}
                  >
                    <div className="relative pr-3 text-right">
                      <span className="absolute -top-2 right-3 text-[11px] font-medium text-gray-400">
                        {String(hour).padStart(2, '0')}:00
                      </span>
                    </div>
                    <div className="space-y-1 border-l border-gray-100 p-1.5">
                      {hourEvents.map(ev => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          className="w-full rounded-lg px-3 py-2 text-left transition hover:opacity-90"
                          style={{ backgroundColor: `${ev.color}18`, borderLeft: `4px solid ${ev.color}` }}
                        >
                          <p className="text-sm font-semibold" style={{ color: ev.color }}>{ev.title}</p>
                          {ev.time && (
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                              <Clock className="h-3 w-3" /> {ev.time}
                            </p>
                          )}
                          {ev.description && (
                            <p className="mt-1 text-xs text-gray-500 line-clamp-2">{ev.description}</p>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {eventsForDay(cursor).length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Calendar className="mx-auto mb-2 h-10 w-10 text-gray-200" />
                  <p className="text-sm text-gray-400">Nenhum evento neste dia</p>
                  <p className="mt-1 text-xs text-gray-300">Clique em Lembrete para adicionar</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sync toast */}
      <AnimatePresence>
        {syncToast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-navy-900 px-4 py-2 text-xs font-semibold text-white shadow-lg"
          >
            <span className="inline-flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              {syncToast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Add reminder modal ── */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-end justify-center bg-black/40 p-3 backdrop-blur-[2px] sm:items-center"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    Novo lembrete
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500">Personalize um lembrete no seu calendário</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-600">Título *</label>
                  <input
                    type="text"
                    value={reminderTitle}
                    onChange={e => setReminderTitle(e.target.value)}
                    placeholder="Ex.: Revisar módulo de liderança"
                    autoFocus
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-600">
                    Descrição <span className="font-medium text-gray-400">(opcional)</span>
                  </label>
                  <textarea
                    value={reminderDesc}
                    onChange={e => setReminderDesc(e.target.value)}
                    placeholder="Detalhes adicionais…"
                    rows={3}
                    className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-600">
                    Data e hora <span className="font-medium text-brand-primary">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={reminderDateTime}
                    onChange={e => setReminderDateTime(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={saveReminder}
                  disabled={!reminderTitle.trim() || !reminderDateTime}
                  className="flex-1 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Salvar lembrete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Event detail popover ── */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-end justify-center bg-black/40 p-3 backdrop-blur-[2px] sm:items-center"
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: selectedEvent.color }} />
              <div className="p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    {selectedEvent.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    {selectedEvent.date.getDate()} de {CAL_MONTHS[selectedEvent.date.getMonth()]} de {selectedEvent.date.getFullYear()}
                  </p>
                  {selectedEvent.time && (
                    <p className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      {selectedEvent.time}
                    </p>
                  )}
                  {selectedEvent.description && (
                    <p className="rounded-xl bg-gray-50 p-3 text-sm leading-relaxed text-gray-600">
                      {selectedEvent.description}
                    </p>
                  )}
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    {selectedEvent.type === 'lembrete' ? 'Lembrete personalizado' : selectedEvent.type}
                  </p>
                </div>
                {selectedEvent.type === 'lembrete' && (
                  <button
                    type="button"
                    onClick={() => deleteReminder(selectedEvent.id)}
                    className="mt-4 w-full rounded-xl border border-red-200 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50"
                  >
                    Excluir lembrete
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MyAreaView = () => {
  const { userName, avatarUrl } = useCurrentUser();
  const tabs = [
    { label: 'Meus Treinamentos', icon: BookOpen },
    { label: 'Minhas Trilhas', icon: Compass },
    { label: 'Minhas Habilidades', icon: Brain },
    { label: 'Meus Certificados', icon: Award },
    { label: 'Meu Calendário', icon: Calendar },
    { label: 'Minhas Compras', icon: ShoppingBag },
  ];
  const [activeSubTab, setActiveSubTab] = useState('Meus Treinamentos');

  const stats = [
    { label: 'Treinamentos', value: '5', sub: '1 concluído', icon: BookOpen },
    { label: 'Trilhas', value: '3', sub: '1 em andamento', icon: Compass },
    { label: 'Certificados', value: '3', sub: 'emitidos', icon: Award },
    { label: 'Horas', value: '24h', sub: 'de aprendizado', icon: Clock },
  ];

  const isCalendarTab = activeSubTab === 'Meu Calendário';

  return (
    <div className={`bg-[#F7F9FC] ${isCalendarTab ? 'flex h-[calc(100vh-64px)] flex-col overflow-hidden' : 'min-h-[calc(100vh-64px)]'}`}>

      {/* ── HEADER BANNER (oculto no calendário para tela cheia) ── */}
      {!isCalendarTab && (
        <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #041433 0%, #0a2254 100%)' }}>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 15% 60%, #FF7A1A 0%, transparent 50%), radial-gradient(circle at 85% 20%, #2563EB 0%, transparent 45%)' }} />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-8 relative">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <img
                src={avatarUrl}
                alt={userName}
                className="w-16 h-16 rounded-full border-2 border-white/20 shadow-lg flex-shrink-0"
              />
              <div className="flex-1">
                <p className="text-white/50 text-sm font-medium">Bem-vindo de volta,</p>
                <h1 className="text-white font-bold text-2xl leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>{userName}</h1>
                <p className="text-white/50 text-sm mt-0.5">Aluno Corporativo</p>
              </div>
            </div>

            {/* Stats rápidos */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              {stats.map(s => (
                <div key={s.label} className="rounded-xl px-4 py-3 border border-white/10" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <s.icon className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="text-white/50 text-[11px] font-medium">{s.label}</span>
                  </div>
                  <p className="text-white font-bold text-xl leading-none" style={{ fontFamily: 'Outfit, sans-serif' }}>{s.value}</p>
                  <p className="text-white/40 text-[11px] mt-0.5">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SUB-TABS ── */}
      <div className={`bg-white border-b border-gray-200 z-30 shadow-sm flex-shrink-0 ${isCalendarTab ? '' : 'sticky top-[64px]'}`}>
        <div className={`${isCalendarTab ? 'px-3 sm:px-5' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 xl:px-16'}`}>
          <div className="flex overflow-x-auto scrollbar-hide pb-[1px] gap-1">
            {tabs.map(({ label, icon: Icon }) => (
              <button
                key={label}
                onClick={() => setActiveSubTab(label)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-bold transition-all whitespace-nowrap border-b-[3px] flex-shrink-0 ${activeSubTab === label
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-200'
                  }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── CONTEÚDO ── */}
      {isCalendarTab ? (
        <div className="min-h-0 flex-1 overflow-hidden">
          <MyAreaCalendario />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-8 min-h-[400px]">
          {activeSubTab === 'Meus Treinamentos' && <MyAreaTreinamentos />}
          {activeSubTab === 'Minhas Trilhas' && <MyAreaTrilhas />}
          {activeSubTab === 'Minhas Habilidades' && <MyAreaHabilidades />}
          {activeSubTab === 'Meus Certificados' && <MyAreaCertificados />}
          {activeSubTab === 'Minhas Compras' && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-5">
                <ShoppingBag className="w-10 h-10 text-brand-primary/40" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>Nenhuma compra ainda</h3>
              <p className="text-gray-500 text-sm max-w-xs">Quando você adquirir um treinamento ou upgrade de plano, ele aparecerá aqui.</p>
              <button className="mt-6 bg-brand-primary text-white px-6 py-2.5 rounded-full font-semibold hover:opacity-90 transition text-sm shadow-sm">
                Explorar Treinamentos
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const HERO_SLIDES_DEFAULT = [
  {
    id: 'slide-banner-lector',
    badge: 'Plataforma Lector • Todas as Ferramentas',
    title: (
      <>
        Uma plataforma.<br />
        Todas as ferramentas.<br />
        <span className="text-gradient-orange">Conhecimento que vira resultado real.</span>
      </>
    ),
    description:
      'LMS, webconferência, rede social, autoria, gestão de talentos e de documentos. Tudo com a IA Lector treinada no conhecimento da sua empresa.',
    bannerImg: bannerPlataformaImg,
  },
];

/* Vitrine Certificações: arte de fundo claro, preenche o hero inteiro (cover). */
const HERO_SLIDES_CERT = [
  {
    id: 'slide-banner-certificacoes',
    badge: 'Certificações Lector',
    title: 'Certificações Lector. Comprove o conhecimento na prática.',
    description:
      'Formações e avaliações que ajudam a validar o aprendizado e reconhecer a evolução de cada aluno.',
    bannerImg: bannerCertificacoesImg,
    bannerFit: 'cover',
    bg: '#F9FBFA',
  },
];

const HERO_SLIDES_QA = [
  {
    id: 'qa-slide-1',
    badge: 'Time QA • Lector Live',
    title: (
      <>
        Garanta que o que foi<br />
        prometido <span className="text-gradient-orange">realmente funciona.</span>
      </>
    ),
    description:
      'Biblioteca completa do time de QA: do onboarding ao checklist completo do sistema. Valide fluxos, documente chamados e evite regressões com processos sólidos.',
    card: (
      <div className="relative rounded-3xl overflow-hidden aspect-[4/5] p-6 flex flex-col justify-between"
        style={{ background: 'linear-gradient(135deg, #082040 0%, #0c2d5e 55%, #0EA5E9 160%)' }}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-white text-[10px] font-semibold tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            BIBLIOTECA QA
          </span>
          <Shield className="w-5 h-5 text-sky-300/70" />
        </div>
        <div className="space-y-2">
          {['Validar fluxo completo', 'Evitar regressão', 'Organizar processo', 'Documentar chamados'].map(item => (
            <div key={item} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-sky-400/20 border border-sky-400/40 flex items-center justify-center flex-shrink-0">
                <Check className="w-2.5 h-2.5 text-sky-300" />
              </div>
              <span className="text-sm text-white/80">{item}</span>
            </div>
          ))}
        </div>
        <div>
          <p className="text-white/50 text-xs uppercase tracking-widest font-semibold">QA</p>
          <h3 className="mt-1 text-2xl font-display font-bold text-white leading-tight">Lector Live</h3>
          <p className="mt-2 text-sm text-white/60">11 treinamentos · 11 trilhas</p>
        </div>
      </div>
    ),
  },
  {
    id: 'qa-slide-2',
    badge: 'Automação • Testes em Escala',
    title: (
      <>
        Automatize fluxos críticos,<br />
        <span className="text-gradient-orange">previna regressões.</span>
      </>
    ),
    description:
      'Aprenda a estruturar testes independentes, escolher o que automatizar e manter a suíte atualizada a cada liberação — sem aumentar a complexidade do processo.',
    card: (
      <div className="relative rounded-3xl overflow-hidden aspect-[4/5] p-6 flex flex-col justify-between"
        style={{ background: 'linear-gradient(135deg, #061830 0%, #0a2550 60%, #FF7A1A 160%)' }}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-white text-[10px] font-semibold tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            AUTOMAÇÃO
          </span>
          <Code className="w-5 h-5 text-white/50" />
        </div>
        <div className="space-y-1.5">
          {['Login e autenticação', 'Matrícula e pagamento', 'Trilhas e progresso', 'Vitrines e treinamentos'].map(item => (
            <div key={item} className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-1.5 border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" />
              <span className="text-xs text-white/75 font-mono">{item}</span>
            </div>
          ))}
        </div>
        <div>
          <p className="text-white/50 text-xs uppercase tracking-widest font-semibold">Fluxos Críticos</p>
          <h3 className="mt-1 text-2xl font-display font-bold text-white leading-tight">Candidatos naturais</h3>
          <p className="mt-2 text-sm text-white/60">Alto impacto · Recorrentes · Bem definidos</p>
        </div>
      </div>
    ),
  },
];

// ── Search Banner ─────────────────────────────────────────────
/** Exportada também para o editor imersivo de vitrines (admin), que mostra a mesma busca do aluno. */
export const SearchBanner = () => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="bg-white border-b border-slate-200/70" data-tour-id="tour-search">
      <div className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-8 sm:py-12">
        <div className="w-full lg:w-3/4">

          {/* Headline */}
          <h2 className="font-display font-bold text-[#041433] leading-tight tracking-tight"
            style={{ fontSize: 'clamp(24px, 4vw, 38px)' }}>
            Encontre seu{' '}
            <span className="relative inline-block">
              conteúdo
              <span className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full"
                style={{ background: 'linear-gradient(90deg, #FF7A1A, #F2680D)' }} />
            </span>
          </h2>

          {/* Subtitle */}
          <p className="mt-4 text-slate-500 leading-relaxed text-sm sm:text-[15px] max-w-2xl">
            Procure por conhecimento feito para te ajudar na sua área ou na sua carreira.
            Você pode aprender escolhendo um{' '}
            <span className="text-slate-700 font-medium">treinamento</span>,
            uma <span className="text-slate-700 font-medium">trilha</span>,
            documento, evento gravado ou vídeo.
          </p>

          {/* Search input + button */}
          <div className="mt-8 sm:mt-10 flex items-center gap-4 w-full" style={{ maxWidth: '100%' }}>
            <div
              className="relative flex items-center flex-1 transition-all duration-200"
              style={{
                borderRadius: '14px',
                background: focused ? '#fff' : '#F8F9FB',
                border: `1.5px solid ${focused ? '#FF7A1A' : '#E2E8F0'}`,
                boxShadow: focused ? '0 0 0 3px rgba(255,122,26,0.1)' : '0 1px 3px rgba(0,0,0,0.06)',
              }}
            >
              <Search
                className="absolute left-4 transition-colors duration-200"
                style={{ width: 18, height: 18, color: focused ? '#FF7A1A' : '#94A3B8' }}
              />
              <input
                ref={inputRef}
                type="text"
                placeholder="Buscar treinamentos, trilhas..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className="w-full bg-transparent pl-11 pr-10 py-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none font-medium"
              />
              {query && (
                <button
                  onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 transition-colors rounded-full hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              className="flex-shrink-0 flex items-center gap-2 px-6 py-4 rounded-[14px] text-sm font-bold text-white transition-all duration-200 hover:brightness-110 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #FF7A1A 0%, #F2680D 100%)',
                boxShadow: '0 4px 14px rgba(255,122,26,0.35)',
              }}
            >
              Buscar
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

const slidesDaVitrine = (id: string) =>
  id === 'v7' ? HERO_SLIDES_QA : id === 'v15' ? HERO_SLIDES_CERT : HERO_SLIDES_DEFAULT;

const Hero = ({ layoutVersion = 1, activeVitrineId = 'v1' }: { layoutVersion?: number; activeVitrineId?: string }) => {
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    setCurrentBanner(0);
  }, [activeVitrineId]);

  useEffect(() => {
    const slides = slidesDaVitrine(activeVitrineId);
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeVitrineId]);

  const slides = slidesDaVitrine(activeVitrineId);
  const slide = slides[currentBanner % slides.length];

  return (
    <div
      className="relative w-full overflow-hidden bg-[#041837] group/hero select-none flex items-center justify-center"
      style={{
        backgroundColor: (slide as any).bg,
        minHeight: '220px',
        maxHeight: '350px',
        aspectRatio: '16 / 4.2',
      }}
      data-tour-id="tour-hero"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 w-full h-full flex items-center justify-center"
        >
          {(slide as any).bannerImg ? (
            <img
              src={(slide as any).bannerImg}
              alt={typeof slide.title === 'string' ? slide.title : 'Banner Plataforma Lector'}
              className={(slide as any).bannerFit === 'cover'
                ? 'w-full h-full object-cover object-left block'
                : 'w-full h-full object-contain object-center block scale-[1.62]'}
            />
          ) : (
            <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-8 flex flex-col justify-center">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/90 text-xs font-medium tracking-wide backdrop-blur-sm w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                {slide.badge}
              </span>

              <h1 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-white leading-[1.05] tracking-tight">
                {slide.title}
              </h1>

              <p className="mt-3 text-sm lg:text-base text-white/80 leading-relaxed max-w-2xl">
                {slide.description}
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation arrows */}
      <button
        onClick={() => setCurrentBanner((prev) => (prev - 1 + slides.length) % slides.length)}
        aria-label="Slide anterior"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all duration-200 hover:scale-105 opacity-70 group-hover/hero:opacity-100 z-10 cursor-pointer shadow-lg"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={() => setCurrentBanner((prev) => (prev + 1) % slides.length)}
        aria-label="Próximo slide"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all duration-200 hover:scale-105 opacity-70 group-hover/hero:opacity-100 z-10 cursor-pointer shadow-lg"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentBanner(i)}
            aria-label={`Ir para slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${currentBanner % slides.length === i ? 'w-8 bg-orange-500 shadow-md shadow-orange-500/50' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
          />
        ))}
      </div>
    </div>
  );
};

const HeroV2 = () => {
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white flex flex-col">
      {/* Full width banner */}
      <div className="relative w-full h-[300px] md:h-[400px] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <img
              src={BANNERS[currentBanner].url}
              alt="Banner"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/10"></div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {BANNERS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentBanner(i)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${currentBanner === i ? 'w-8 bg-white' : 'bg-white/50'
                }`}
            />
          ))}
        </div>
      </div>

      {/* Blue Bar */}
      <div className="w-full h-4 bg-[#4A90E2]"></div>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <h1 className="text-3xl sm:text-4xl font-display font-medium text-gray-800">
            Encontre seu conteúdo
          </h1>
          <p className="mt-4 text-gray-500 leading-relaxed">
            Procure por conhecimento feito para te ajudar na sua área ou na sua carreira. Você pode aprender escolhendo um treinamento, uma trilha, documento, evento gravado ou vídeo.
          </p>

          <div className="mt-8 relative w-full">
            <input
              type="text"
              placeholder="Procure por treinamento, trilha, documento, evento gravado ou vídeo"
              className="w-full pl-12 pr-32 py-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all duration-300 text-sm"
            />
            <Search className="absolute left-4 top-[18px] h-5 w-5 text-gray-400" />
            <button className="absolute right-2 top-2 bottom-2 bg-brand-primary hover:bg-[#E07010] text-white px-8 rounded-lg font-medium transition-colors">
              Buscar
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const HeroV3 = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-brand-primary/[0.03] rounded-3xl overflow-hidden relative border border-brand-primary/10">
        {/* Decorative background dots/pattern */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-40 h-40 bg-brand-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-60 h-60 bg-brand-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute left-0 top-0 w-24 h-full opacity-20"
            style={{ backgroundImage: 'radial-gradient(var(--color-brand-primary) 1.5px, transparent 1.5px)', backgroundSize: '16px 16px' }}>
          </div>
        </div>

        <div className="px-8 md:px-16 py-12 md:py-16 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

            {/* Left Column: Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="py-4"
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 leading-tight">
                Diagnóstico do ambiente<br />de trabalho
              </h1>
              <p className="mt-6 text-base text-gray-500 leading-relaxed max-w-lg">
                Estamos realizando uma avaliação para entender melhor as condições de trabalho e melhorar o ambiente da empresa
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  "Suas respostas são anônimas",
                  "Os resultados serão analisados coletivamente",
                  "Tempo estimado entre 8-15 minutos"
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary"></div>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Right Column: Assessment Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex justify-center lg:justify-end"
            >
              <div className="bg-white rounded-xl py-12 px-6 shadow-xl shadow-brand-primary/5 w-[260px] min-h-[340px] border border-gray-100 flex flex-col items-center text-center justify-between">
                <div className="w-full flex flex-col items-center">
                  <div className="relative mb-6">
                    <div className="w-24 h-24 bg-brand-primary/10 rounded-full flex items-center justify-center">
                      <div className="relative">
                        <Shield className="w-16 h-16 text-brand-primary" strokeWidth={1.5} />
                        <div className="absolute inset-0 flex items-center justify-center pt-1">
                          <Lightbulb className="w-6 h-6 text-brand-primary" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <h2 className="text-base font-bold text-gray-800 mb-2 px-2 leading-snug">
                    Avaliação COPSOG II - Abril/2026
                  </h2>
                </div>

                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full bg-brand-primary hover:opacity-90 text-white text-sm font-bold py-3.5 rounded-xl shadow-lg shadow-brand-primary/20 transition-all duration-300 hover:scale-[1.02] active:scale-95"
                >
                  Iniciar avaliação
                </button>
              </div>
            </motion.div>

          </div>
        </div>
      </div>

      {/* Assessment Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-gray-900/30 backdrop-blur-[2px]"
              onClick={() => setIsModalOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: -40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.95 }}
              className="relative bg-white rounded-[32px] w-full max-w-[420px] shadow-2xl border border-gray-100 overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-8 py-5 border-b border-gray-50">
                <h3 className="text-xl font-bold text-[#003B71] text-left">Avaliação de Conformidade</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-8">
                <p className="text-gray-600 text-sm font-medium mb-6 text-left">
                  Para prosseguir você precisa aceitar nossos termos:
                </p>

                <div
                  className="flex items-center gap-3 mb-8 cursor-pointer group"
                  onClick={() => setTermsAccepted(!termsAccepted)}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-all duration-200 border ${termsAccepted ? 'border-brand-primary bg-brand-primary/5' : 'border-gray-300 group-hover:border-brand-primary'
                    }`}>
                    {termsAccepted && <Check className="w-3.5 h-3.5 text-brand-primary" strokeWidth={3} />}
                  </div>
                  <span className="text-gray-700 text-sm font-medium">Li e aceito os termos de uso</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    disabled={!termsAccepted}
                    className={`flex-1 text-sm font-bold py-4 rounded-full transition-all duration-300 shadow-lg ${termsAccepted
                      ? 'bg-brand-primary text-white hover:opacity-95 shadow-brand-primary/20 hover:scale-[1.02] active:scale-95'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                  >
                    Confirmar
                  </button>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-[#F0F0F0] text-gray-600 text-sm font-bold py-4 rounded-full hover:bg-gray-200 transition-all duration-300 active:scale-95"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Tooltip = ({ content, children, direction = "bottom" }: { content: string, children: React.ReactNode, direction?: "top" | "bottom" | "left" | "right" }) => {
  return (
    <div className="group/tooltip relative flex items-center justify-center">
      {children}
      <div className={`absolute scale-95 group-hover/tooltip:scale-100 opacity-0 group-hover/tooltip:opacity-100 transition-all duration-200 pointer-events-none z-[100] whitespace-nowrap bg-gray-900 text-white text-[11px] font-bold tracking-wide py-1.5 px-2.5 rounded shadow-lg ${direction === "bottom" ? "top-full mt-2 left-1/2 -translate-x-1/2" :
        direction === "top" ? "bottom-full mb-2 left-1/2 -translate-x-1/2" :
          direction === "left" ? "right-full mr-2 top-1/2 -translate-y-1/2" :
            "left-full ml-2 top-1/2 -translate-y-1/2"
        }`}>
        {content}
      </div>
    </div>
  );
};

/** Exportado também para o editor de vitrines (admin): os carrosséis do editor usam o mesmo cartão do aluno. */
export const ContentCard: React.FC<{ item: ContentItem, variant?: string, fullWidth?: boolean }> = ({ item, variant = 'simples-1', fullWidth = false }) => {
  const category = variant.split('-')[0]; // 'simples', 'completo', 'avancado'
  const subVariant = variant.split('-')[1]; // '1', '2', '3', '4', '5', '6', '7'

  const isSimples = category === 'simples';
  const isCompleto = category === 'completo';
  const isAvancado = category === 'avancado';

  const handleOpen = () => {
    // Fluxo navegavel: Vitrine -> Tela de inscricao (treinamento ou trilha)
    goToInscricao(item);
  };

  // --- Avançado 7 (Poster) Edge Case ---
  if (isAvancado && subVariant === '7') {
    return (
      <div className={`group/card ${fullWidth ? 'w-full min-h-[340px]' : 'flex-shrink-0 w-[280px] h-[340px]'} relative rounded-2xl border border-slate-200/60 overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1`}
        style={{ boxShadow: 'var(--shadow-subtle)' }}
        onClick={handleOpen}
        onMouseEnter={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-hover)')}
        onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-subtle)')}>
        <div className="absolute inset-0 bg-[#08204D]">
          <img
            src={item.thumb}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#041433] via-[#041433]/70 to-transparent"></div>
        <div className="absolute bottom-0 w-full p-5 flex flex-col gap-1.5">
          <h3 className="text-lg font-bold text-white line-clamp-2 leading-tight" title={item.title}>{item.title}</h3>
          <p className="text-[12px] text-white/70">por {item.authors}</p>
          <div className="text-orange-400 font-semibold mt-2 text-right">{item.price}</div>
        </div>
      </div>
    );
  }

  const hasBars = (isSimples && subVariant === '3') || (isCompleto && subVariant === '3') || (isAvancado && ['1', '2', '3'].includes(subVariant));
  const hasCircular = (isSimples && subVariant === '4') || (isCompleto && subVariant === '4') || (isAvancado && subVariant === '4');

  return (
    <div
      className={`group/card ${fullWidth ? 'w-full' : 'flex-shrink-0 w-[280px]'} h-full bg-white rounded-2xl border border-slate-200/60 overflow-hidden flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1`}
      style={{ boxShadow: 'var(--shadow-subtle)' }}
      onClick={handleOpen}
      onMouseEnter={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-hover)')}
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-subtle)')}
    >

      {/* Cover Image (Completo/Avançado) */}
      {(isCompleto || isAvancado) && (
        <div className="relative h-36 bg-[#08204D] flex-shrink-0 overflow-hidden">
          <img
            src={item.thumb}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#041433]/40 to-transparent" />
        </div>
      )}

      {/* Body Container */}
      <div className="flex flex-col flex-grow p-4">

        {/* Header specifically for Simples */}
        {isSimples && (
          <div className="flex justify-between items-start mb-4 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
              style={{ background: 'linear-gradient(135deg, #08204D 0%, #0F2D6B 100%)' }}>
              <Code size={16} />
            </div>
            <span className="text-[10px] font-semibold text-[#08204D] bg-blue-50 border border-blue-100 px-2 py-1 rounded-full flex items-center gap-1">
              <BookOpen size={10} /> {item.type === 'TRAIL' ? 'Trilha' : 'Treinamentos'}
            </span>
          </div>
        )}

        <div className="flex-grow flex flex-col" title={item.title}>
          <h3 className="text-[15px] font-semibold text-[#041433] line-clamp-2 leading-snug group-hover/card:text-orange-600 transition-colors">{item.title}</h3>
          <p className="text-[11px] text-slate-400 mt-1 leading-none flex-shrink-0">por {item.authors}</p>

          {/* Description (Advanced 1, 4, 5, 6) */}
          {isAvancado && ['1', '4', '5', '6'].includes(subVariant) && (
            <p className="text-[12px] text-slate-600 line-clamp-3 leading-snug mt-3 flex-shrink-0" title={item.description}>
              {item.description}
            </p>
          )}

          <div className="mt-auto pt-3 flex justify-between items-end">
            <div className="flex flex-col gap-1.5 items-start">

              {/* Duration */}
              {(((isSimples || isCompleto) && subVariant === '2') || (isAvancado && ['1', '2', '4', '5', '6'].includes(subVariant))) && (
                <div className="flex items-center text-[11px] text-slate-500 gap-1 font-medium">
                  <Clock size={12} /> {item.duration}
                </div>
              )}

              {/* Badges */}
              {((isCompleto && ['1', '3'].includes(subVariant)) || (isAvancado && ['1', '2', '4', '5', '6'].includes(subVariant))) && (
                <span className="text-[10px] font-semibold text-[#08204D] bg-blue-50 border border-blue-100 px-2 py-1 rounded-full flex items-center gap-1 mt-0.5">
                  <BookOpen size={10} /> {item.type === 'TRAIL' ? 'Trilha' : 'Treinamentos'}
                </span>
              )}

              {/* Price */}
              {isAvancado && ['1', '2', '3', '4', '5'].includes(subVariant) && (
                <div className="text-sm font-bold text-orange-600 mt-0.5">
                  {item.price}
                </div>
              )}
            </div>

            {/* Right side elements */}
            <div className="flex flex-col items-end gap-1.5">
              {hasCircular && (
                <div className="relative w-9 h-9 flex items-center justify-center flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className="text-orange-500" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${item.progress}, 100`} stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <span className="absolute text-[9px] font-bold text-orange-600">{item.progress}%</span>
                </div>
              )}

              {(isSimples || isCompleto) && subVariant === '5' && (
                <div className="text-sm font-bold text-orange-600">
                  {item.price}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer for Bars */}
        {hasBars && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex-shrink-0">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
                <span>Progresso</span>
                <span className="font-bold text-[#041433]">{item.progress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${item.progress}%`, background: 'var(--gradient-orange)' }}></div>
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium mt-1">
                <span>Aproveitamento</span>
                <span className="font-bold text-[#041433]">{item.grade}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-[#2563EB] h-1.5 rounded-full transition-all duration-500" style={{ width: `${item.grade}%` }}></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── "Ver tudo" page ────────────────────────────────────────────
const SectionAllView: React.FC<{ section: Section; onBack: () => void }> = ({ section, onBack }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      className="min-h-screen bg-[#F7F9FC]"
    >
      {/* Header fixo */}
      <div className="sticky top-14 z-30 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 h-12 flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-brand-primary transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar
          </button>
          <span className="text-gray-300">|</span>
          <h1 className="text-sm font-semibold text-gray-900 truncate">{section.title}</h1>
          <span className="ml-auto text-xs text-gray-400 flex-shrink-0">{section.items.length} itens</span>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-6">
        {/* Título + descrição */}
        <div className="mb-5">
          <h2 className="text-xl sm:text-2xl md:text-[28px] font-display font-semibold text-[#041433] tracking-tight leading-tight">
            {section.title}
          </h2>
          {section.description && (
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed max-w-2xl">
              {section.description}
            </p>
          )}
          <div className="mt-3 h-[3px] w-14 rounded-full" style={{ background: 'var(--gradient-orange)' }} />
        </div>

        {/* Grid: 1 col mobile, 2 tablet, 3 desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
          {section.items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, duration: 0.25 }}
              className="flex items-stretch"
            >
              <ContentCard item={item} variant={section.variant} fullWidth />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const ContentSection: React.FC<{ section: Section; onSeeAll: (section: Section) => void }> = ({ section, onSeeAll }) => {
  // Com um único item não há o que rolar nem "mais" para ver: as setas e o
  // "Ver tudo" só aparecem quando a seção tem 2 ou mais itens.
  const temVarios = section.items.length > 1;
  const scroll = (direction: 'left' | 'right') => {
    const container = document.getElementById(`scroll-${section.id}`);
    if (container) {
      container.scrollBy({ left: direction === 'left' ? -400 : 400, behavior: 'smooth' });
    }
  };

  return (
    <section className="pt-6 pb-10 border-b border-slate-200/70 last:border-0">
      <div className="mb-5">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-[28px] font-display font-semibold text-[#041433] tracking-tight leading-tight">
            {section.title}
          </h2>
          {temVarios && (
            <button
              onClick={() => onSeeAll(section)}
              className="text-sm font-semibold text-[#08204D] hover:text-orange-600 transition-colors flex items-center gap-1 group flex-shrink-0 ml-6"
            >
              Ver tudo
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
        {section.description && (
          <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
            {section.description}
          </p>
        )}
        <div className="mt-3 h-[3px] w-14 rounded-full" style={{ background: 'var(--gradient-orange)' }} />
      </div>

      <div className="relative group">
        {temVarios && (
          <div
            onClick={() => scroll('left')}
            className="absolute left-0 top-0 bottom-6 w-16 bg-gradient-to-r from-[#041433]/40 to-transparent z-10 flex items-center justify-start opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer rounded-l-2xl"
          >
            <ChevronLeft className="text-white ml-2" strokeWidth={3} size={28} />
          </div>
        )}

        <div
          id={`scroll-${section.id}`}
          className="flex gap-5 overflow-x-auto pb-6 scrollbar-hide snap-x snap-mandatory pr-[20vw] sm:pr-[10vw] items-stretch"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {section.items.map((item) => (
            <div key={item.id} className="snap-start shrink-0 flex items-stretch">
              <ContentCard item={item} variant={section.variant} />
            </div>
          ))}
        </div>

        {temVarios && (
          <div
            onClick={() => scroll('right')}
            className="absolute right-0 top-0 bottom-6 w-16 bg-gradient-to-l from-[#041433]/40 to-transparent z-10 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer rounded-r-2xl"
          >
            <ChevronRight className="text-white mr-2" strokeWidth={3} size={28} />
          </div>
        )}
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer
      style={{
        background: '#001026',
        color: 'rgba(230,238,250,.7)',
        padding: '76px 0 40px',
      }}
      className="border-t border-white/5"
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 28px' }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2.5fr_1fr_1fr] gap-12 pb-14 border-b border-white/10">
          <div>
            <img
              src={logoLector}
              alt="Lector"
              style={{
                height: '32px',
                marginBottom: '20px',
                display: 'block',
              }}
            />
            <p
              style={{
                fontSize: '15px',
                lineHeight: '1.6',
                maxWidth: '320px',
                margin: 0,
                color: 'rgba(230,238,250,.75)',
              }}
            >
              A plataforma de aprendizado com IA nativa. Crie, ensine, engaje e meça — em um só lugar.
            </p>
          </div>

          <div>
            <div
              style={{
                color: '#fff',
                fontWeight: 700,
                fontSize: '14px',
                marginBottom: '16px',
              }}
            >
              Empresa
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '11px',
                fontSize: '14.5px',
              }}
            >
              <a href="https://www.lector.com.br/#" target="_blank" rel="noopener noreferrer" className="hover:text-[#FF7A1A] transition-colors">Home</a>
              <a href="https://www.lector.com.br/pages/sobre/index.dc.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#FF7A1A] transition-colors">Sobre Nós</a>
              <a href="https://www.lector.com.br/pages/blog/index.dc.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#FF7A1A] transition-colors">Blog</a>
              <a href="https://www.lector.com.br/pages/contato/index.dc.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#FF7A1A] transition-colors">Contato</a>
            </div>
          </div>

          <div>
            <div
              style={{
                color: '#fff',
                fontWeight: 700,
                fontSize: '14px',
                marginBottom: '16px',
              }}
            >
              Soluções
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '11px',
                fontSize: '14.5px',
              }}
            >
              <a href="https://www.lector.com.br/pages/plataforma-lector/index.dc.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#FF7A1A] transition-colors">Plataforma Lector</a>
              <a href="https://www.lector.com.br/pages/copiloto-vendas/index.dc.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#FF7A1A] transition-colors">Copiloto de Vendas</a>

              <a href="https://www.lector.com.br/pages/diagnostico-gaps/index.dc.html" target="_blank" rel="noopener noreferrer" className="hover:text-[#FF7A1A] transition-colors">Diagnóstico de Gaps</a>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '26px',
            fontSize: '13px',
            color: 'rgba(230,238,250,.5)',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <span>© 2026 Lector Tecnologia. Todos os direitos reservados.</span>
          <div style={{ display: 'flex', gap: '22px' }}>
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
            <a href="#" className="hover:text-white transition-colors">Segurança</a>
            <a href="#" className="hover:text-white transition-colors">Termos</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const THEMES = [
  { id: 'blue', primary: '#324F7F', secondary: '#062365', accent: '#3b82f6' },
  { id: 'green', primary: '#8dc63f', secondary: '#5c8a22', accent: '#a3e635' },
  { id: 'red', primary: '#b91c1c', secondary: '#7f1d1d', accent: '#ef4444' },
  { id: 'pink', primary: '#db2777', secondary: '#9d174d', accent: '#f472b6' },
  { id: 'orange', primary: '#ea580c', secondary: '#9a3412', accent: '#fb923c' },
];

const DesignSystemView = () => {
  const mockItem: ContentItem = {
    id: 'ds-1', title: 'Design Estratégico e Inovação', description: 'Entenda como os princípios de design podem moldar o sucesso e as inovações dentro de um ambiente corporativo focado em pessoas.',
    authors: 'Prof. Lector', duration: '08h30m', price: 'R$ 149,00', progress: 65, grade: 90, type: 'COURSE', thumb: ''
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-32">
      <div className="mb-12 border-b border-gray-200 pb-8">
        <h1 className="text-4xl font-display font-bold text-gray-900 mb-4 tracking-tight flex items-center gap-3">
          <Palette className="text-brand-primary" size={36} /> Lector Design System
        </h1>
        <p className="text-xl text-gray-500 max-w-3xl">A fonte da verdade viva da nossa arquitetura visual. Documentação interativa dos componentes, tipografia e engrenagens de UX.</p>
      </div>

      <div className="space-y-24">
        {/* A. IDENTIDADE E FUNDAMENTOS */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
              <Palette size={20} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">A. Identidade & Cores</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="h-24 rounded-lg bg-brand-primary mb-3 shadow-inner"></div>
              <p className="font-bold text-gray-900">Brand Primary</p>
              <p className="text-xs text-gray-500 font-mono">var(--theme-primary)</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="h-24 rounded-lg bg-brand-secondary mb-3 shadow-inner"></div>
              <p className="font-bold text-gray-900">Brand Secondary</p>
              <p className="text-xs text-gray-500 font-mono">var(--theme-secondary)</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="h-24 rounded-lg bg-brand-accent mb-3 shadow-inner"></div>
              <p className="font-bold text-gray-900">Brand Accent</p>
              <p className="text-xs text-gray-500 font-mono">var(--theme-accent)</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="h-24 rounded-lg bg-gray-50 mb-3 shadow-inner border border-gray-200"></div>
              <p className="font-bold text-gray-900">Surface Gray</p>
              <p className="text-xs text-gray-500 font-mono">bg-gray-50</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-wrap">
            <div className="border border-green-200 bg-green-50 rounded-xl p-5">
              <h4 className="font-bold text-green-800 mb-1 flex items-center gap-2"><CheckCircle size={16} /> Sucesso & Conclusão</h4>
              <p className="text-sm text-green-700">Usado para exibir itens completados, aprovação ou "Em andamento" saudável.</p>
            </div>
            <div className="border border-amber-200 bg-amber-50 rounded-xl p-5">
              <h4 className="font-bold text-amber-800 mb-1 flex items-center gap-2"><AlertCircle size={16} /> Atenção & Pendências</h4>
              <p className="text-sm text-amber-700">Usado para fluxos que aguardam interação, aprovações pendentes ou notificações ausentes.</p>
            </div>
            <div className="border border-red-200 bg-red-50 rounded-xl p-5">
              <h4 className="font-bold text-red-800 mb-1 flex items-center gap-2"><AlertCircle size={16} /> Urgência & Prazos</h4>
              <p className="text-sm text-red-700">Restrito exclusivamente ao "Hoje" no calendário e vencimentos muito curtos.</p>
            </div>
          </div>
        </section>

        {/* B. ATOMIC UI */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
              <Component size={20} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">B. Elementos Core (Atomic UI)</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="font-bold text-gray-700 uppercase tracking-widest text-xs">Botões & Ações</h3>
              <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 font-medium">Primário de Conversão</span>
                  <button className="bg-brand-primary hover:opacity-90 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2 shadow-sm">
                    <Play size={16} fill="currentColor" /> Retomar Treinamento
                  </button>
                </div>
                <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-sm text-gray-500 font-medium">Secundário Outline</span>
                  <button className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2.5 rounded-xl font-medium transition-colors">
                    Começar Agora
                  </button>
                </div>
                <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-sm text-gray-500 font-medium">Pill de Filtro (Ativo)</span>
                  <button className="bg-brand-primary text-white px-4 py-1.5 rounded-full text-sm font-medium shadow-sm">
                    <span className="mr-2">✓</span> Analista JR
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="font-bold text-gray-700 uppercase tracking-widest text-xs">Indicadores Visuais</h3>
              <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col gap-5">
                <div className="space-y-2">
                  <span className="text-sm text-gray-500 font-medium">Barra Linear Clássica (70%)</span>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden flex items-center">
                    <div className="h-full bg-brand-primary rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-5">
                  <span className="text-sm text-gray-500 font-medium mb-2 block">Leveling de Habilidades (4 de 5)</span>
                  <div className="flex gap-1 h-3">
                    <div className="flex-1 bg-purple-600 rounded-l-full"></div>
                    <div className="flex-1 bg-purple-600"></div>
                    <div className="flex-1 bg-purple-600"></div>
                    <div className="flex-1 bg-purple-600"></div>
                    <div className="flex-1 bg-gray-100 rounded-r-full"></div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-5">
                  <span className="text-sm text-gray-500 font-medium">Progresso Circular SVG</span>
                  <div className="relative w-12 h-12">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-gray-100" strokeWidth="4" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className="text-brand-primary" strokeWidth="4" strokeDasharray="65, 100" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-900">65%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. ENGENHARIA DA VITRINE */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
              <LayoutTemplate size={20} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">C. Engenharia da Vitrine (Cards)</h2>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 lg:p-10 mb-6">
            <p className="text-gray-600 mb-8 max-w-4xl">
              Nossa vitrine principal utiliza uma função modular unificada (<code className="text-brand-primary font-mono bg-white px-2 py-1 rounded border border-gray-200">ContentCard</code>). Ela intercepta a variante (ex: <code className="text-brand-primary font-mono">avancado-1</code>) e reconstrói o layout interno dinamicamente. O uso estrito de <code className="bg-gray-200 px-1 rounded font-mono">h-full</code> e <code className="bg-gray-200 px-1 rounded font-mono">items-stretch</code> garante alinhamento horizontal perfeito.
            </p>

            <div className="flex overflow-x-auto gap-6 pb-6 items-stretch w-full scrollbar-hide snap-x">
              <div className="flex flex-col gap-2 shrink-0 snap-center">
                <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><Code size={12} /> Simples 3</span>
                <div className="pointer-events-none"><ContentCard item={mockItem} variant="simples-3" /></div>
              </div>

              <div className="flex flex-col gap-2 shrink-0 snap-center">
                <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><Code size={12} /> Completo 5</span>
                <div className="pointer-events-none"><ContentCard item={mockItem} variant="completo-5" /></div>
              </div>

              <div className="flex flex-col gap-2 shrink-0 snap-center">
                <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><Code size={12} /> Avançado 1</span>
                <div className="pointer-events-none"><ContentCard item={mockItem} variant="avancado-1" /></div>
              </div>

              <div className="flex flex-col gap-2 shrink-0 snap-center">
                <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><Code size={12} /> Pôster</span>
                <div className="pointer-events-none"><ContentCard item={mockItem} variant="avancado-7" /></div>
              </div>
            </div>
          </div>
        </section>

        {/* D. PADRÕES DE COMPORTAMENTO */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
              <MousePointer2 size={20} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">D. UX e Comportamento ("A Alma")</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-gray-200 p-6 rounded-xl hover:shadow-md transition">
              <div className="mb-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex justify-center items-center mb-3">
                  <Type size={24} />
                </div>
                <h3 className="font-bold text-xl text-gray-900">Truncamento & Hint Nativo</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Evitamos modais intrusivos para leitura de texto longo. Se um título ou descrição estourar nossa trava de 2 ou 3 linhas (<code className="text-blue-500 font-mono">line-clamp-3</code>), injetamos automaticamente o conteúdo total na prop <code className="text-blue-500 font-mono">title=""</code>.
              </p>
              <div className="bg-gray-50 p-4 rounded border border-gray-100 text-xs text-gray-500 italic">
                Passe o mouse por 1 segundo nas descrições longas dos cards acima para ver o texto original transbordar no hint do navegador.
              </div>
            </div>

            <div className="bg-white border border-gray-200 p-6 rounded-xl hover:shadow-md transition">
              <div className="mb-4">
                <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-full flex justify-center items-center mb-3">
                  <Layers size={24} />
                </div>
                <h3 className="font-bold text-xl text-gray-900">Overlays e Gradientes Seguros</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Textos legíveis sobre banners (como no Card Pôster ou Hero) dependem da técnica do Gradiente Base. Injetamos sempre <code className="text-orange-500 font-mono">bg-gradient-to-t</code> escurecido (do gray-900 ao transparent) para resguardo em qualquer capa.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

const CheckboxRow = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) => (
  <div className="flex items-center gap-3 py-2 cursor-pointer" onClick={onChange}>
    <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${checked ? 'bg-[#00D09C] border-[#00D09C]' : 'border-2 border-gray-200 bg-white'}`}>
      {checked && <CheckCircle className="w-3.5 h-3.5 text-white" strokeWidth={4} />}
    </div>
    <span className="text-gray-600 text-sm font-medium">{label}</span>
  </div>
);

const CardBuilderView = () => {
  const [config, setConfig] = useState({
    showImage: false,
    showDescription: true,
    showDuration: true,
    showAuthor: true,
    showValue: false,
    showProgress: true,
    showScore: true,
  });

  const [descriptionTitle, setDescriptionTitle] = useState('Somente teste');

  const toggleConfig = (key: keyof typeof config) => {
    setConfig(prev => ({ ...prev, [key]: !prev[key] }));
  };


  return (
    <div className="max-w-5xl mx-auto px-4 py-8 relative">

      {/* Top Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-4 h-4 border-2 border-gray-200 rounded-sm bg-gray-50"></div>
          <span className="text-[#1E3A8A] font-bold text-sm tracking-wide">DESCRIÇÃO</span>
        </div>
        <input
          type="text"
          value={descriptionTitle}
          onChange={(e) => setDescriptionTitle(e.target.value)}
          placeholder="Somente teste"
          className="w-full bg-[#E5E5E5] text-gray-500 rounded-lg px-4 py-3 text-sm border-none focus:ring-2 focus:ring-[#1E3A8A]/20"
        />
      </div>

      <div className="flex flex-col md:flex-row gap-10">

        {/* Left: Card Preview */}
        <div className="w-full md:w-[350px] shrink-0">
          <div className="border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm">

            <AnimatePresence>
              {config.showImage && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 200, opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-gray-50 flex items-center justify-center border-b border-gray-100 overflow-hidden"
                >
                  <Presentation className="w-32 h-32 text-gray-400 stroke-1" />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="p-6 flex flex-col gap-4">

              {!config.showImage && (
                <div className="h-40 flex items-center justify-center pb-4">
                  <Presentation className="w-32 h-32 text-gray-700 stroke-1" />
                </div>
              )}

              <div>
                <h3 className="text-xl text-gray-800 font-medium leading-tight text-left">
                  Lorem ipsum dolor sit amet...
                </h3>
                <AnimatePresence>
                  {config.showAuthor && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                      <p className="text-xs text-gray-500 mt-1 text-left">por John Doe</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {config.showDescription && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <p className="text-sm text-gray-600 leading-snug text-left">
                      Lorem ipsum dolor sit amet consectetur, adipisicing elit. Reiciendis cumque inventore doloremque sit labore incidu...
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {config.showDuration && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-1.5 text-gray-500 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>32h00m</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="inline-flex w-fit items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium">
                <Presentation className="w-3.5 h-3.5" />
                Treinamentos
              </div>

              <AnimatePresence>
                {config.showValue && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <div className="text-xl font-medium text-gray-800 text-left pt-2">
                      R$20,00
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {(config.showProgress || config.showScore) && (
                <div className="pt-4 border-t border-gray-200 mt-1 flex flex-col gap-3">
                  <AnimatePresence>
                    {config.showProgress && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center justify-between">
                        <div className="flex-grow">
                          <div className="text-sm text-gray-600 font-medium mb-1">Progresso</div>
                          <div className="h-1 bg-gray-200 w-full rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 w-[70%]"></div>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-gray-800 ml-4 mt-5">70%</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {config.showScore && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center justify-between">
                        <div className="flex-grow">
                          <div className="text-sm text-gray-600 font-medium mb-1">Aproveitamento</div>
                          <div className="h-1 bg-gray-200 w-full rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 w-[50%]"></div>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-gray-800 ml-4 mt-5">50%</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex-grow md:pl-10 relative">
          {/* Subtle separator line on desktop */}
          <div className="hidden md:block absolute left-0 top-0 w-px h-full bg-gray-200"></div>

          <h2 className="text-[#1E3A8A] font-bold text-sm tracking-wide mb-6">COMPONENTES DO CARD</h2>

          <div className="flex flex-col gap-2">
            <CheckboxRow label="Apresentar imagem do card" checked={config.showImage} onChange={() => toggleConfig('showImage')} />
            <CheckboxRow label="Apresentar Descrição" checked={config.showDescription} onChange={() => toggleConfig('showDescription')} />
            <CheckboxRow label="Apresentar Carga Horária" checked={config.showDuration} onChange={() => toggleConfig('showDuration')} />
            <CheckboxRow label="Apresentar Autor" checked={config.showAuthor} onChange={() => toggleConfig('showAuthor')} />
            <CheckboxRow label="Apresentar Valor no card" checked={config.showValue} onChange={() => toggleConfig('showValue')} />
            <CheckboxRow label="Apresentar progresso" checked={config.showProgress} onChange={() => toggleConfig('showProgress')} />
            <CheckboxRow label="Apresentar Aproveitamento" checked={config.showScore} onChange={() => toggleConfig('showScore')} />
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="mt-12 flex items-center gap-0 border border-gray-300 rounded-lg bg-[#FAF7F2] p-1 shadow-sm max-w-3xl">
        <div className="flex items-center bg-white border border-gray-200 rounded-md">
          <div className="px-4 py-2 text-sm text-gray-600 border-r border-gray-200 font-medium">Trilha</div>
          <button className="px-3 py-2 text-gray-400 hover:text-gray-600">
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
        <input
          type="text"
          placeholder="Escolha uma trilha"
          className="flex-grow bg-transparent px-4 py-2 text-sm text-gray-500 outline-none placeholder:text-gray-400"
        />
      </div>

    </div>
  );
};

const ThemeSwitcher = ({
  showSocial,
  onToggleSocial,
  layoutVersion,
  onToggleLayout,
  activeTab,
  setActiveTab
}: {
  showSocial: boolean,
  onToggleSocial: () => void,
  layoutVersion: number,
  onToggleLayout: (version: number) => void,
  activeTab: string,
  setActiveTab: (tab: string) => void
}) => {
  const [activeTheme, setActiveTheme] = useState('blue');

  const applyTheme = (theme: typeof THEMES[0]) => {
    setActiveTheme(theme.id);
    document.documentElement.style.setProperty('--theme-primary', theme.primary);
    document.documentElement.style.setProperty('--theme-secondary', theme.secondary);
    document.documentElement.style.setProperty('--theme-accent', theme.accent);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto bg-white p-2.5 sm:p-3 rounded-full shadow-2xl border border-gray-100 flex items-center gap-2 sm:gap-3 z-50 max-w-[calc(100vw-2rem)] overflow-x-auto scrollbar-hide"
    >
      {THEMES.map((theme) => (
        <button
          key={theme.id}
          onClick={() => applyTheme(theme)}
          className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${activeTheme === theme.id ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
            }`}
          style={{ backgroundColor: theme.primary }}
          aria-label={`Mudar para tema ${theme.id}`}
        />
      ))}

      <div className="w-px h-5 bg-gray-200 mx-1" />

      <button
        onClick={() => { onToggleLayout(1); setActiveTab('Explorar'); }}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${layoutVersion === 1 && activeTab !== 'Design System'
          ? 'border-brand-primary text-brand-primary bg-brand-primary/10'
          : 'border-gray-300 text-gray-400 hover:border-gray-400'
          }`}
        title="Layout Vitrine 1"
      >
        1
      </button>

      <button
        onClick={() => { onToggleLayout(2); setActiveTab('Explorar'); }}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${layoutVersion === 2 && activeTab !== 'Design System'
          ? 'border-brand-primary text-brand-primary bg-brand-primary/10'
          : 'border-gray-300 text-gray-400 hover:border-gray-400'
          }`}
        title="Layout Vitrine 2"
      >
        2
      </button>

      <button
        onClick={() => setActiveTab('Design System')}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${activeTab === 'Design System'
          ? 'border-brand-primary text-brand-primary bg-brand-primary/10'
          : 'border-gray-300 text-gray-400 hover:border-gray-400'
          }`}
        title="Tela 3: Design System Docs"
      >
        3
      </button>

      <button
        onClick={() => setActiveTab('Construtor de Cards')}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${activeTab === 'Construtor de Cards'
          ? 'border-brand-primary text-brand-primary bg-brand-primary/10'
          : 'border-gray-300 text-gray-400 hover:border-gray-400'
          }`}
        title="Tela 4: Construtor de Cards"
      >
        4
      </button>

      <button
        onClick={() => { onToggleLayout(3); setActiveTab('Explorar'); }}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${layoutVersion === 3 && activeTab === 'Explorar'
          ? 'border-brand-primary text-brand-primary bg-brand-primary/10'
          : 'border-gray-300 text-gray-400 hover:border-gray-400'
          }`}
        title="Layout Vitrine 3"
      >
        5
      </button>

      <div className="w-px h-5 bg-gray-200 mx-1" />

      <button
        onClick={onToggleSocial}
        className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
        title={showSocial ? "Ocultar Posts" : "Exibir Posts"}
      >
        {showSocial ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
      </button>
    </motion.div>
  );
};

// ============================================================
// MINHAS COMPRAS VIEW
// ============================================================

const MOCK_COMPRAS = [
  { id: '1', tipo: 'Treinamento', nome: 'Criando um Treinamento pago', cupom: '', preco: 5.00, data: '24/11/2023', metodo: '-', situacao: 'Aguardando confirmação do pagamento' },
  { id: '2', tipo: 'Treinamento', nome: 'Liderança de Alta Performance', cupom: '', preco: 4.00, data: '25/11/2023', metodo: '-', situacao: 'Aguardando confirmação do pagamento' },
  { id: '3', tipo: 'Treinamento', nome: 'Onboarding Corporativo', cupom: '', preco: 1.00, data: '22/01/2024', metodo: '-', situacao: 'Aguardando confirmação do pagamento' },
  { id: '4', tipo: 'Trilha', nome: 'Trilha de Vendas B2B', cupom: '', preco: 5.00, data: '18/02/2024', metodo: '-', situacao: 'Aguardando pagamento' },
  { id: '5', tipo: 'Trilha', nome: 'Formação em Marketing Digital', cupom: '50%', preco: 5.00, data: '18/02/2024', metodo: '-', situacao: 'Aguardando confirmação do pagamento' },
  { id: '6', tipo: 'Trilha', nome: 'Gestão de Projetos Ágeis', cupom: '', preco: 5.00, data: '18/02/2024', metodo: '-', situacao: 'Aguardando pagamento' },
];

const MinhasComprasView = () => {
  return (
    <div className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Minhas Compras</h1>
        <p className="text-sm text-gray-500 mt-1">Acompanhe o histórico e o status das suas compras na plataforma.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/80 border-b border-gray-100 text-gray-500 font-semibold text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Nome</th>
                <th className="px-6 py-4">Cupom</th>
                <th className="px-6 py-4">Preço</th>
                <th className="px-6 py-4">Data de Compra</th>
                <th className="px-6 py-4 text-center">Método de Pagamento</th>
                <th className="px-6 py-4">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {MOCK_COMPRAS.map((compra, index) => (
                <motion.tr
                  key={compra.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.2 }}
                  className="hover:bg-gray-50/50 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold ${compra.tipo === 'Treinamento' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
                      }`}>
                      {compra.tipo}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{compra.nome}</td>
                  <td className="px-6 py-4 text-gray-500 font-medium">
                    {compra.cupom ? (
                      <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold border border-gray-200">
                        {compra.cupom}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-800">
                    {compra.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-medium">{compra.data}</td>
                  <td className="px-6 py-4 text-gray-500 font-medium text-center">{compra.metodo}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-bold ${compra.situacao.includes('confirmação')
                      ? 'bg-amber-50 text-amber-700 border border-amber-200/50'
                      : 'bg-orange-50 text-orange-700 border border-orange-200/50'
                      }`}>
                      <div className={`w-1.5 h-1.5 rounded-full mr-2 ${compra.situacao.includes('confirmação') ? 'bg-amber-500' : 'bg-orange-500'
                        }`} />
                      {compra.situacao}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/** Minha Área atual é a página estática em /minha-area.html (não a view React antiga). */
const MINHA_AREA_TAB_HASH: Record<string, string> = {
  'Minha Área': 'treinamentos',
  'Meus Treinamentos': 'treinamentos',
  'Minhas Trilhas': 'trilhas',
  'Minhas Habilidades': 'habilidades',
  'Meus Certificados': 'certificados',
  'Minhas Pontuações': 'pontuacoes',
  'Meu Calendário': 'calendario',
  'Minhas Compras': 'compras',
  'Meu Cadastro': 'cadastro',
  'Loja': 'loja',
};

function goToMinhaArea(tabLabel: string = 'Minha Área') {
  const targetUrl = rotaDaTab(tabLabel) ?? '/';
  navigateWithTransition(targetUrl);
}

/**
 * Destino de cada aba/atalho da Topbar; `null` quando é uma view da própria
 * vitrine. A Topbar também roda fora da vitrine (navbar.html, embutida nas
 * telas de inscrição), e lá o destino precisa ser resolvido do mesmo jeito.
 */
export function rotaDaTab(tab: string): string | null {
  if (Object.prototype.hasOwnProperty.call(MINHA_AREA_TAB_HASH, tab)) {
    return `/minha-area.html#${MINHA_AREA_TAB_HASH[tab]}`;
  }
  if (tab === 'Social') return '/social.html';
  return null;
}

/**
 * Vitrines criadas no admin (editor de vitrines) e colocadas no Explorar: o menu passa a mostrá-las e
 * a vitrine escolhida é desenhada pela mesma renderização do editor. Carregados só quando usados.
 */
const MegaMenuVitrines = lazy(() => import('./pages/admin/vitrine/MegaMenuEditor'));
/** Aparência da barra superior definida por uma vitrine do admin. */
export interface AparenciaNavbar {
  fundo?: string;
  texto?: string;
  /** Cor do sublinhado da aba ativa. */
  destaque?: string;
  /** data:image/* */
  logo?: string;
}
const VitrineDoAdmin = lazy(() => import('./pages/admin/vitrine/VitrineAluno'));
/** Ids das vitrines fixas deste protótipo (v1…v15); qualquer outro id é uma vitrine do admin. */
const ehVitrineFixa = (id: string) => VITRINES.some((v) => v.id === id);

export default function App() {
  /** Aparência da barra pedida pela vitrine do admin aberta agora (ou nenhuma). */
  const [navAparencia, setNavAparencia] = useState<AparenciaNavbar | undefined>(undefined);
  const initialTab = (() => {
    if (typeof window === 'undefined') return 'Explorar';
    // Legado: ?tab=Social ou #social → redireciona para página estática
    const params = new URLSearchParams(window.location.search);
    const q = params.get('tab');
    if (q && /social/i.test(q)) {
      window.location.replace('/social.html');
      return 'Explorar';
    }
    if (window.location.hash.replace('#', '').toLowerCase() === 'social') {
      window.location.replace('/social.html');
      return 'Explorar';
    }
    return 'Explorar';
  })();

  const [activeTab, setActiveTabState] = useState(initialTab);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // ?vitrine=<id> abre direto uma vitrine (ex.: vindo do Explorar de outra página).
  const [activeVitrineId, setActiveVitrineId] = useState(() => {
    if (typeof window === 'undefined') return 'v1';
    return new URLSearchParams(window.location.search).get('vitrine') || 'v1';
  });
  const [sectionView, setSectionView] = useState<Section | null>(null);

  // Welcome video modal on top of Vitrine
  const [showWelcomeModal, setShowWelcomeModal] = useState(() => {
    if (typeof window === 'undefined') return false;
    const urlParams = new URLSearchParams(window.location.search);
    return (
      urlParams.get('welcome') === 'true' ||
      sessionStorage.getItem('showWelcomeVideo') === 'true'
    );
  });

  const [welcomeUserName, setWelcomeUserName] = useState(() => {
    return getStoredUserName();
  });

  useEffect(() => {
    const handleOpen = () => setShowWelcomeModal(true);
    window.addEventListener('openWelcomeVideo', handleOpen);
    return () => window.removeEventListener('openWelcomeVideo', handleOpen);
  }, []);

  const handleCloseWelcomeModal = useCallback(() => {
    setShowWelcomeModal(false);
    sessionStorage.removeItem('showWelcomeVideo');
    if (typeof window !== 'undefined' && window.location.search.includes('welcome=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('welcome');
      window.history.replaceState({}, '', url.pathname + (url.search || ''));
    }
  }, []);
  const handleMenuToggle = useCallback(() => setIsSidebarOpen(v => !v), []);
  const handleSidebarClose = useCallback(() => setIsSidebarOpen(false), []);
  const handleVitrineChange = useCallback((id: string) => {
    setActiveVitrineId(id);
    setSectionView(null);
    // O endereço guarda a vitrine aberta (recarregar ou compartilhar mantém a mesma vitrine).
    const url = new URL(window.location.href);
    if (id === 'v1') url.searchParams.delete('vitrine');
    else url.searchParams.set('vitrine', id);
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const handleSeeAll = useCallback((section: Section) => { setSectionView(section); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  const handleBackFromSection = useCallback(() => setSectionView(null), []);

  const setActiveTab = useCallback((tab: string) => {
    // Minha Área e sub-itens → página estática com transição suave
    if (Object.prototype.hasOwnProperty.call(MINHA_AREA_TAB_HASH, tab)) {
      goToMinhaArea(tab);
      return;
    }
    // Social → página estática (HTML/CSS/JS) com transição suave
    if (tab === 'Social') {
      navigateWithTransition('/social.html');
      return;
    }
    setActiveTabState(tab);
  }, []);

  useEffect(() => { setSectionView(null); }, [activeTab]);

  return (
    <div className="min-h-screen bg-white">
      <Topbar
        onMenuToggle={handleMenuToggle}
        setActiveTab={setActiveTab}
        activeTab={activeTab}
        onSelectVitrine={handleVitrineChange}
        aparencia={activeTab === 'Explorar' && !sectionView && !ehVitrineFixa(activeVitrineId) ? navAparencia : undefined}
        renderMegaMenu={() => (
          <Suspense fallback={<MegaMenu setActiveTab={setActiveTab} onSelectVitrine={handleVitrineChange} />}>
            <MegaMenuVitrines
              modo="aluno"
              atualId={activeVitrineId}
              onAbrir={(id: string) => {
                handleVitrineChange(id);
                setActiveTab('Explorar');
              }}
              onExemplo={(id: string) => {
                handleVitrineChange(id);
                setActiveTab('Explorar');
              }}
            />
          </Suspense>
        )}
      />
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        onClose={handleSidebarClose}
        activeVitrineId={activeVitrineId}
        setActiveVitrineId={handleVitrineChange}
      />
      <div className="pt-14">
        <main className="min-h-[calc(100vh-64px)]">
          <AnimatePresence mode="wait">
            {activeTab === 'Explorar' && sectionView && (
              <SectionAllView
                key="section-all"
                section={sectionView}
                onBack={handleBackFromSection}
              />
            )}

            {activeTab === 'Explorar' && !sectionView && !ehVitrineFixa(activeVitrineId) && (
              <motion.div key={`admin-${activeVitrineId}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
                  <VitrineDoAdmin id={activeVitrineId} onVoltar={() => handleVitrineChange('v1')} onAparencia={setNavAparencia} />
                </Suspense>
              </motion.div>
            )}

            {activeTab === 'Explorar' && !sectionView && ehVitrineFixa(activeVitrineId) && (
              <motion.div
                key="conteudo"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="bg-white border-b border-slate-200/70" data-tour-id="tour-vitrine-bar">
                  <div className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-3">
                    <VitrineBreadcrumb activeVitrineId={activeVitrineId} />
                  </div>
                </div>
                <Hero activeVitrineId={activeVitrineId} />
                <SearchBanner />
                <div className="bg-[#F7F9FC] py-4 border-t border-slate-200/70" data-tour-id="tour-content-section">
                  <div className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
                    <div className="flex-1 overflow-hidden">
                      {SECTIONS
                        .filter(s => (VITRINE_SECTIONS[activeVitrineId] ?? ['a1', 't1']).includes(s.id))
                        .map(section => (
                          <ContentSection key={section.id} section={section} onSeeAll={handleSeeAll} />
                        ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>
        <Footer />
      </div>
      {/* Lívia e tour guiado removidos da Vitrine (os arquivos continuam em src/components/livia). */}

      {/* Welcome Video Overlay over Vitrine */}
      <WelcomeVideoModal
        isOpen={showWelcomeModal}
        userName={welcomeUserName}
        onProceed={handleCloseWelcomeModal}
        onClose={handleCloseWelcomeModal}
      />

      {/* Page Transition & Spinner */}
      <PageTransition />
    </div>
  );
}
