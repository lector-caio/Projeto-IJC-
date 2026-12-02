/**
 * nextSteps.ts — Monta os botões de próximo passo da Lívia.
 *
 * Antes, toda dúvida digitada terminava no mesmo par fixo ("Agendar
 * demonstração" + "Voltar ao menu principal"), independente do assunto e do
 * ponto da conversa. Aqui os botões são montados em duas camadas:
 *
 *   1. PERGUNTAS — ligadas ao que acabou de ser dito. Vêm do modelo (linha
 *      [SUGESTOES] da rota /api/livia-chat) ou das sugestões de assunto do FAQ.
 *      Viram botões "ask:<pergunta>", que só reenviam aquele texto pelo chat.
 *   2. CONVITE (CTA) — um só, escolhido pelo estágio da conversa, para o convite
 *      evoluir de "dar uma olhada" até "falar com uma pessoa" em vez de repetir
 *      o mesmo botão desde a primeira mensagem.
 */

export type ReplyOption = { label: string; action: string };

const CTA = {
  tour: { label: '👀 Fazer tour pela plataforma', action: 'fazer_tour' },
  agendar: { label: '📅 Agendar demonstração (15 min)', action: 'agendar_reuniao' },
  whatsapp: { label: '💬 Falar no WhatsApp com consultor', action: 'whatsapp' },
} as const;

/** Saída para quem não quer nenhum dos convites — só aparece se faltar pergunta. */
const VOLTAR_AO_MENU: ReplyOption = { label: '↩️ Voltar ao menu principal', action: 'onb_voltar' };

/** No máximo 4 botões: acima disso a lista compete com a resposta. */
const MAX_OPTIONS = 4;
const MAX_PERGUNTAS = 3;

/** A resposta já puxou para a demonstração? Então o convite acompanha. */
function puxaParaAgendamento(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes('agend') ||
    lower.includes('demonstração') ||
    lower.includes('demonstracao') ||
    lower.includes('especialista') ||
    lower.includes('proposta')
  );
}

/**
 * Ordem de preferência do convite conforme a conversa avança. Quem acabou de
 * chegar recebe o convite mais leve (tour); quem já trocou várias mensagens
 * está mais perto de querer falar com gente.
 */
function escadaDeConvites(replyText: string, userTurns: number): ReplyOption[] {
  if (puxaParaAgendamento(replyText)) return [CTA.agendar, CTA.whatsapp, CTA.tour];
  if (userTurns <= 2) return [CTA.tour, CTA.agendar, CTA.whatsapp];
  if (userTurns <= 5) return [CTA.agendar, CTA.whatsapp, CTA.tour];
  return [CTA.whatsapp, CTA.agendar, CTA.tour];
}

export interface NextStepsInput {
  /** Texto da resposta da Lívia — define se o convite já é o de agendar. */
  replyText: string;
  /** Perguntas propostas pelo modelo para esta resposta. */
  suggestions?: string[];
  /** Sugestões de assunto do FAQ ("faq:<id>"), quando a Lívia ficou em dúvida. */
  faqOptions?: ReplyOption[];
  /** Quantas mensagens a pessoa já enviou — o estágio da conversa. */
  userTurns: number;
  /** Ações oferecidas nas últimas respostas, para não repetir o mesmo convite. */
  recentActions?: string[];
}

export function buildNextSteps({
  replyText,
  suggestions = [],
  faqOptions = [],
  userTurns,
  recentActions = [],
}: NextStepsInput): ReplyOption[] {
  const usadas = new Set(recentActions);

  // 1. Perguntas: as do FAQ primeiro (são respostas oficiais), depois as do modelo.
  const perguntas: ReplyOption[] = [
    ...faqOptions,
    ...suggestions.map((q) => ({ label: q, action: `ask:${q}` })),
  ].slice(0, MAX_PERGUNTAS);

  // 2. Convite: o primeiro da escada que não tenha acabado de aparecer.
  const escada = escadaDeConvites(replyText, userTurns);
  const convite = escada.find((o) => !usadas.has(o.action)) || escada[0];

  const opcoes = [...perguntas, convite];

  // Sem nenhuma pergunta, a pessoa ficaria só com o convite: devolvemos a saída
  // para o menu, que é o caminho de volta ao roteiro.
  if (perguntas.length === 0) opcoes.push(VOLTAR_AO_MENU);

  return opcoes.slice(0, MAX_OPTIONS);
}

/** Ações oferecidas nas últimas `n` respostas da Lívia. */
export function actionsOferecidas(
  messages: { sender: string; options?: ReplyOption[] }[],
  n = 2
): string[] {
  return messages
    .filter((m) => m.sender === 'livia' && m.options?.length)
    .slice(-n)
    .flatMap((m) => m.options!.map((o) => o.action));
}
