/**
 * /api/livia-chat — Chat da Lívia com RAG sobre os manuais da Lector.
 *
 * Roda no servidor (as chaves não vão para o navegador):
 *   1. Monta a consulta de busca (pergunta + pergunta anterior, se for um
 *      follow-up curto tipo "e no celular?").
 *   2. Busca híbrida no índice (api/_rag) → top trechos dos manuais.
 *      O embedding da pergunta usa o Gemini e é opcional: sem chave (ou sem
 *      cota) a busca segue só com BM25.
 *   3. Chama o DeepSeek na API MaaS (endpoint compatível com OpenAI) com
 *      persona + regras de grounding + trechos + histórico. O modelo termina a
 *      resposta com uma linha [SUGESTOES] que vira os botões de próximo passo;
 *      ela é cortada do texto antes de ir para a tela.
 *   4. Se nenhum modelo responder (cota, chave, queda), responde pelo motor sem
 *      API (api/_rag/offline.js) em vez de devolver erro.
 *
 * Body:     { message, history?: {role, content}[], userName?, profile?: {cargo?, setor?} }
 * Resposta: { text, sources: {title, section}[], suggestions: string[],
 *             mode: 'rag' | 'offline' }
 *
 * Para atualizar o conhecimento: troque os .md em knowledge/manuais e rode
 * `npm run rag:index` (ver knowledge/README.md).
 */
import rawIndex from './_rag/index.js';
import { loadIndex, hybridSearch, embedTexts } from './_rag/retrieve.js';
import { LIVIA_PERSONA, GROUNDING_RULES, FOLLOWUP_RULES } from './_rag/persona.js';
import rawOfflineIndex from './_rag/offline-index.js';
import { loadOfflineIndex, answerOffline } from './_rag/offline.js';

// Modelos da API MaaS (compatível com OpenAI). O sufixo "-XXXX" no id faz parte
// do controle de chamadas da conta — sem ele a chamada é recusada.
// MAAS_MODELS no .env sobrescreve a lista (separados por vírgula), o 1º é o padrão.
const DEFAULT_MODELS = ['deepseek-v4-flash-mGJkRo', 'deepseek-v4-pro-VPsfX3'];
const CONFIGURED_MODELS = (process.env.MAAS_MODELS || '')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);
const CHAT_MODELS = CONFIGURED_MODELS.length ? CONFIGURED_MODELS : DEFAULT_MODELS;
const MAAS_ENDPOINT = (
  process.env.MAAS_OPENAI_ENDPOINT || 'https://api-ap-southeast-1.modelarts-maas.com/openai/v1'
).replace(/\/$/, '');
// Orçamento de tempo: a rota responde em até ~17s (o navegador espera 20s), com
// o DeepSeek ou, se ele estiver lento, pelo motor sem API. O 1º modelo recebe a
// maior fatia; o 2º só é tentado se ainda sobrar tempo.
const EMBED_TIMEOUT_MS = 3000;
const GENERATION_BUDGET_MS = 14000;
const MIN_MODEL_TIME_MS = 4000;
const index = loadIndex(rawIndex);
const offlineIndex = loadOfflineIndex(rawOfflineIndex);

function replyOffline(res: any, message: string) {
  const r = answerOffline(offlineIndex, message);
  return res.status(200).json({ text: r.text, sources: r.sources, options: r.options, mode: 'offline' });
}

type HistoryItem = { role: 'user' | 'assistant'; content: string };

const MAX_SUGGESTIONS = 3;
const MAX_SUGGESTION_LEN = 60;
/** Casa a linha final de sugestões — e qualquer sobra dela, se o modelo truncar. */
const SUGGESTION_LINE = /\n*\[\s*SUGEST(?:O|Õ)ES\s*\][^\n]*/i;

/**
 * Tira a linha [SUGESTOES] do texto e devolve as perguntas propostas.
 * A linha nunca pode vazar para a tela, então o corte acontece mesmo quando não
 * há sugestão aproveitável.
 */
function extractSuggestions(raw: string, history: HistoryItem[]): { text: string; suggestions: string[] } {
  const match = raw.match(SUGGESTION_LINE);
  const text = (match ? raw.replace(SUGGESTION_LINE, '') : raw).trim();
  if (!match) return { text, suggestions: [] };

  const alreadyAsked = new Set(
    history.filter((m) => m.role === 'user').map((m) => m.content.trim().toLowerCase())
  );
  const seen = new Set<string>();
  const suggestions = match[0]
    .replace(/\n*\[\s*SUGEST(?:O|Õ)ES\s*\]/i, '')
    .split('|')
    .map((s) => s.replace(/^[\s\-–—•*\d.)"']+/, '').replace(/["']+$/, '').trim())
    .filter((s) => {
      const key = s.toLowerCase();
      if (s.length < 6 || s.length > MAX_SUGGESTION_LEN) return false;
      if (alreadyAsked.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_SUGGESTIONS);

  return { text, suggestions };
}

function retrievalQuery(message: string, history: HistoryItem[]): string {
  const previousUser = [...history].reverse().find((m) => m.role === 'user' && m.content !== message);
  const isShortFollowUp = message.split(/\s+/).length <= 6;
  return previousUser && isShortFollowUp ? `${previousUser.content}\n${message}` : message;
}

async function withTimeout<T>(ms: number, fn: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  const message = String(body.message || '').trim().slice(0, 2000);
  const history: HistoryItem[] = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const userName = typeof body.userName === 'string' ? body.userName.slice(0, 80) : '';
  const cargo = typeof body.profile?.cargo === 'string' ? body.profile.cargo.slice(0, 80) : '';
  const setor = typeof body.profile?.setor === 'string' ? body.profile.setor.slice(0, 60) : '';
  if (!message) {
    return res.status(400).json({ error: 'message é obrigatório' });
  }

  const maasKey = process.env.MAAS_OPENAI_API_KEY || '';
  if (!maasKey) {
    console.warn('[livia-chat] MAAS_OPENAI_API_KEY não configurada — respondendo sem API');
    return replyOffline(res, message);
  }
  // Só o embedding da busca usa o Gemini; sem essa chave a busca cai no BM25.
  const embedKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '';

  // ── Retrieval ──
  const query = retrievalQuery(message, history);
  let queryVector: Float32Array | null = null;
  if (embedKey) {
    try {
      [queryVector] = await withTimeout(EMBED_TIMEOUT_MS, (signal) =>
        embedTexts([query], { apiKey: embedKey, taskType: 'RETRIEVAL_QUERY', signal })
      );
    } catch (err) {
      // Sem embedding (limite/timeout) a busca segue só com BM25.
      console.warn('[livia-chat] embedding indisponível:', (err as Error).message?.slice(0, 120));
    }
  }
  const results = hybridSearch(index, query, queryVector, { topK: 6 });

  // O FAQ comercial também é casado por palavras (sem embedding): assim a resposta
  // oficial chega ao Gemini mesmo com o índice vetorial desatualizado ou sem cota.
  const faqHit = answerOffline(offlineIndex, message);
  const faqBlock =
    faqHit.intent === 'faq'
      ? `[FAQ] FAQ comercial da Lector — resposta oficial para "${faqHit.sources[0]?.section}"\n${faqHit.text}\n\n---\n\n`
      : '';

  const context =
    faqBlock +
    results
      .filter((r) => !(faqHit.intent === 'faq' && r.chunk.faqId === faqHit.sources[0]?.faqId))
      .map((r, i) => `[${i + 1}] ${r.chunk.title} — ${r.chunk.section} (perfil: ${r.chunk.perfil})\n${r.chunk.text}`)
      .join('\n\n---\n\n');

  const systemText =
    `${LIVIA_PERSONA}\n\n${GROUNDING_RULES}\n\n${FOLLOWUP_RULES}\n\n` +
    (userName ? `Nome da pessoa com quem você está conversando agora: ${userName}.\n` : '') +
    (cargo ? `Cargo informado: ${cargo}.\n` : '') +
    (setor ? `Setor informado: ${setor}.\n` : '') +
    '\n' +
    `TRECHOS RECUPERADOS:\n${context || '(nenhum trecho relevante encontrado)'}`;

  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: systemText },
    ...history
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content)
      .map((m) => ({ role: m.role, content: String(m.content) })),
  ];
  const last = messages[messages.length - 1];
  if (!last || last.role !== 'user' || last.content !== message) {
    messages.push({ role: 'user', content: message });
  }

  // ── Generation ──
  const deadline = Date.now() + GENERATION_BUDGET_MS;
  for (const model of CHAT_MODELS) {
    const remaining = deadline - Date.now();
    if (remaining < MIN_MODEL_TIME_MS) break;
    try {
      const response = await withTimeout(remaining, (signal) =>
        fetch(`${MAAS_ENDPOINT}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${maasKey}` },
          signal,
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.3,
            max_tokens: 1536,
            // Desliga o "pensamento" do modelo: num chat de atendimento ele não
            // melhora a resposta e dobrava o tempo (≈8s → ≈3s no teste), o que
            // estourava o orçamento da rota em perguntas com muito contexto.
            // Aceito também pelo glm-* e pelo deepseek-*-pro.
            chat_template_kwargs: { thinking: false },
          }),
        })
      );
      if (!response.ok) {
        const detail = (await response.text().catch(() => '')).slice(0, 200);
        console.warn(`[livia-chat] ${model} respondeu ${response.status} ${detail}`);
        continue;
      }
      const data = await response.json();
      // message.content é a resposta; reasoning_content é o rascunho interno do
      // modelo e não deve chegar ao usuário.
      const raw = String(data?.choices?.[0]?.message?.content || '').trim();
      if (!raw) {
        console.warn(`[livia-chat] ${model} devolveu resposta vazia (${data?.choices?.[0]?.finish_reason})`);
        continue;
      }
      const { text, suggestions } = extractSuggestions(raw, history);
      if (!text) continue;

      const seen = new Set<string>();
      const sources = results
        .map((r) => ({ title: r.chunk.title as string, section: r.chunk.section as string }))
        .filter((s) => !seen.has(s.title + s.section) && seen.add(s.title + s.section))
        .slice(0, 4);
      return res.status(200).json({ text, sources, suggestions, model, mode: 'rag' });
    } catch (err) {
      console.warn(`[livia-chat] ${model} falhou:`, (err as Error).message);
    }
  }

  return replyOffline(res, message);
}
