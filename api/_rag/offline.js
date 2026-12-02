/**
 * offline.js — Respostas da Lívia SEM API de IA (Gemini fora do ar, sem cota
 * ou sem chave). Roda no servidor e no navegador, sem dependências.
 *
 * Ordem de decisão:
 *   1. Saudação → boas-vindas; conversa curta (itens do FAQ com `padrao`).
 *   2. FAQ comercial (knowledge/faq-comercial.json): compara a pergunta com as
 *      variações de cada item (BM25 + cobertura dos termos da pergunta) e usa a
 *      resposta curada quando a confiança é boa.
 *   3. Base institucional (lectorKnowledge.ts), só com confiança alta.
 *   4. Não tem certeza → "você quis dizer?": até 3 assuntos próximos como botões
 *      (ação `faq:<id>`), para a pessoa nunca ficar sem saída.
 *   5. Nada parecido → diz que não sabe e oferece um especialista. Nunca chuta.
 */
import { normalize, tokenize, expandTokens, synonymsOf } from './retrieve.js';

const GREETING = /^(oi+|ola|opa|e ai|eai|hey|hello|bom dia|boa tarde|boa noite|tudo bem|td bem|oi tudo bem|ola tudo bem)[\s!?.]*$/;

const ACTIONS = {
  agendar: [
    { label: '📅 Agendar Demonstração (15 min)', action: 'agendar_reuniao' },
    { label: '💬 Falar no WhatsApp com Consultor', action: 'whatsapp' },
  ],
  whatsapp: [
    { label: '💬 Falar no WhatsApp com Consultor', action: 'whatsapp' },
    { label: '📅 Agendar Demonstração (15 min)', action: 'agendar_reuniao' },
  ],
  nenhuma: [
    { label: '📅 Agendar Demonstração', action: 'agendar_reuniao' },
    { label: '🤖 O que a IA faz?', action: 'ia_lector' },
    { label: '🎓 LMS & Treinamentos', action: 'como_funciona' },
  ],
};

const GREETING_TEXT =
  'Olá! 👋 Que bom te ver por aqui! Sou a **Lívia**, especialista da **Lector**. Posso te ajudar a conhecer a plataforma, tirar dúvidas sobre treinamentos, IA e gestão de T&D, ou agendar uma demonstração. Como posso te ajudar? 😊';

const SUGGEST_TEXT =
  'Não tenho certeza se entendi 🤔. Você quer saber sobre algum destes assuntos?\n\nSe não for nenhum deles, pode me perguntar de outro jeito ou falar com um especialista.';

const UNKNOWN_TEXT =
  'Hmm, sobre isso eu não tenho a informação por aqui 😅. Meu foco é te ajudar com a plataforma **Lector**: treinamentos, trilhas, IA, webconferência e gestão de T&D.\n\nSe a sua dúvida é sobre a Lector, um especialista responde com todos os detalhes em uma **demonstração de 15 minutos**. Quer agendar?';

/** Parâmetros escolhidos por busca em grade (ver scripts/rag/teste-comercial). */
export const OFFLINE_DEFAULTS = {
  questionRepeat: 1, // peso das variações de pergunta frente ao texto da resposta
  includeAnswer: false, // indexar a resposta trouxe mais respostas erradas que acertos
  // Variações geradas (knowledge/faq-variacoes.json): concatenadas ao item, pioraram
  // (51 erradas); como documentos separados no modo 'hibrido' só somaram acertos.
  variationRepeat: 0,
  minBm25: 2.5,
  minCoverage: 0.5,
  minMargin: 0.2, // vantagem relativa do 1º sobre o 2º colocado
  sureCoverage: 0.9, // com essa cobertura, dispensa a margem
  // Só um assunto plausível (cobertura ≥ 0.25): responde direto. Nas suítes deu
  // +15 respostas certas para +2 erradas, corrigidas no vocabulário.
  soleCoverage: 0.25,
  soleBm25: 1,
  soleMinCovered: 2,
  longQueryTokens: 6, // a partir de quantos termos a mensagem é "longa"
  longUnknownWeight: 0.3, // peso de palavras desconhecidas em mensagens longas
  useKbFallback: false, // a base institucional como último recurso errava mais do que acertava
  matcher: 'hibrido', // 'doc' (item inteiro), 'qa' (variação mais parecida) ou 'hibrido' (doc, depois qa)
  qaMinSim: 0.6,
  qaMinMargin: 0.1,
  qaSuggestSim: 0.25,
};

/** Monta estruturas de busca a partir de api/_rag/offline-index.js. */
export function loadOfflineIndex(raw, opts = OFFLINE_DEFAULTS) {
  const docs = [
    ...raw.faq.map((f) => ({
      kind: 'faq',
      item: f,
      text: [
        ...Array(opts.questionRepeat).fill(f.perguntas.join(' . ')),
        ...Array(opts.variationRepeat || 0).fill((f.variacoes || []).join(' . ')),
        opts.includeAnswer ? f.resposta : '',
      ].join(' . '),
    })),
    ...raw.chunks.map((c) => ({ kind: 'kb', item: c, text: `${c.section} ${c.text}` })),
  ].map((d) => {
    const tokens = tokenize(d.text);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    return { ...d, tf, len: tokens.length };
  });

  const stats = (kind) => {
    const subset = docs.filter((d) => d.kind === kind);
    const df = new Map();
    for (const d of subset) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
    return { docs: subset, df, N: subset.length, avgLen: subset.reduce((s, d) => s + d.len, 0) / subset.length };
  };
  const patterns = raw.faq.filter((f) => f.padrao).map((f) => ({ item: f, re: new RegExp(f.padrao) }));
  const faq = stats('faq');
  const kb = stats('kb');
  const qa = buildQuestionIndex(raw.faq);
  const vocab = [...new Set([...faq.df.keys(), ...kb.df.keys(), ...qa.df.keys()])].filter((t) => t.length >= 4);
  return { faq, kb, qa, patterns, vocab: new Set(vocab), vocabList: vocab, opts };
}

/**
 * Índice "pergunta a pergunta": cada variação (curada ou gerada) é um documento
 * próprio. O item vale a nota da variação mais parecida com a mensagem — assim
 * 40 variações não viram um documento gigante que casa com qualquer palavra.
 */
function buildQuestionIndex(faq) {
  const docs = [];
  for (const f of faq) {
    if (!f.titulo) continue;
    const frases = [...f.perguntas.map((q) => [q, true]), ...(f.variacoes || []).map((q) => [q, false])];
    for (const [q, curada] of frases) {
      const tokens = [...new Set(tokenize(q))];
      if (tokens.length) docs.push({ item: f, tokens: new Set(tokens), curada });
    }
  }
  const df = new Map();
  for (const d of docs) for (const t of d.tokens) df.set(t, (df.get(t) || 0) + 1);
  return { docs, df, N: docs.length };
}

/**
 * Semelhança entre a mensagem e cada variação: média harmônica entre
 * "quanto da mensagem a variação cobre" e "quanto da variação a mensagem cobre",
 * ponderadas por IDF e contando sinônimos. Retorna itens ordenados pela melhor variação.
 */
function rankByQuestions(qa, tokens, opts) {
  const idf = (t) => Math.log(1 + (qa.N - (qa.df.get(t) || 0) + 0.5) / ((qa.df.get(t) || 0) + 0.5));
  const unknownWeight = opts.discountUnknown || 1;
  const w = (t) => idf(t) * (!qa.df.has(t) && !synonymsOf(t).length ? unknownWeight : 1);
  const qTotal = tokens.reduce((s, t) => s + w(t), 0) || 1;
  const best = new Map();
  for (const d of qa.docs) {
    const has = (t) => d.tokens.has(t) || synonymsOf(t).some((x) => d.tokens.has(x));
    const recall = tokens.reduce((s, t) => s + (has(t) ? w(t) : 0), 0) / qTotal;
    if (!recall) continue;
    let dTotal = 0;
    let dHit = 0;
    for (const t of d.tokens) {
      const wt = idf(t);
      dTotal += wt;
      if (tokens.includes(t) || synonymsOf(t).some((x) => tokens.includes(x))) dHit += wt;
    }
    const precision = dTotal ? dHit / dTotal : 0;
    const sim = (2 * recall * precision) / (recall + precision || 1);
    const prev = best.get(d.item.id);
    if (!prev || sim > prev.sim) best.set(d.item.id, { item: d.item, sim, recall, precision });
  }
  return [...best.values()].sort((a, b) => b.sim - a.sim);
}

/** Trocas de letra comuns em erros de digitação do português. */
const SIMILAR = new Set(['sc', 'cs', 'sz', 'zs', 'cz', 'zc', 'xs', 'sx', 'ie', 'ei', 'ou', 'uo', 'mn', 'nm', 'gj', 'jg', 'qc', 'cq', 'kc', 'ck', 'yi', 'iy', 'wv', 'vw']);

/**
 * Distância de edição 1: uma letra a mais, a menos ou trocada por outra parecida
 * (s/c/z, i/e, o/u...). Troca por letra qualquer não conta — "matem" não vira "mater".
 */
function withinOneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      if (!SIMILAR.has(a[i] + b[j])) return false;
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/**
 * Corrige erro de digitação: termo que não existe na base (nem como sinônimo) é
 * trocado pelo único termo da base a 1 letra de distância ("serti" → "certi").
 * Se houver mais de um candidato, mantém o original — melhor não adivinhar.
 */
function fixTypos(index, tokens) {
  return tokens.map((t) => {
    if (t.length < 5 || index.vocab.has(t) || synonymsOf(t).length) return t;
    const near = index.vocabList.filter((v) => withinOneEdit(t, v));
    return near.length === 1 ? near[0] : t;
  });
}

/**
 * Pontua uma coleção. Além do BM25 devolve `coverage`: quanto do "peso" (IDF)
 * dos termos ORIGINAIS da pergunta está no documento. Cobertura baixa = o
 * documento só bateu em palavras genéricas, então não confiamos.
 */
function score(col, original, opts = {}) {
  const expanded = expandTokens(original);
  const idf = (t) => {
    const df = col.df.get(t) || 0;
    return Math.log(1 + (col.N - df + 0.5) / (df + 0.5));
  };
  // Em mensagens longas, palavras que a base nunca usa ("transportadora",
  // "motoristas") são contexto, não intenção: pesam menos na cobertura.
  const weight = (t) => (opts.discountUnknown && !col.df.has(t) && !synonymsOf(t).length ? opts.discountUnknown : 1);
  const totalIdf = original.reduce((s, t) => s + idf(t) * weight(t), 0) || 1;

  return col.docs
    .map((d) => {
      let bm25 = 0;
      for (const t of expanded) {
        const f = d.tf.get(t);
        if (!f) continue;
        bm25 += (idf(t) * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.len) / col.avgLen));
      }
      // Um termo da pergunta está coberto se o documento tem ele ou um sinônimo.
      const covered = (t) => d.tf.has(t) || synonymsOf(t).some((x) => d.tf.has(x));
      const hitIdf = original.reduce((s, t) => s + (covered(t) ? idf(t) * weight(t) : 0), 0);
      const coveredCount = original.filter(covered).length;
      const synonymHit = original.some((t) => !d.tf.has(t) && covered(t));
      const coverage = hitIdf / totalIdf;
      // Ranking: BM25 × cobertura³. A cobertura pesa muito: um item que responde a
      // TODOS os termos da pergunta vence um que repete muito um só ("quanto custa").
      // Escolhido comparando fórmulas nas suítes (ver knowledge/README.md).
      return { doc: d, bm25, coverage, coveredCount, synonymHit, rank: bm25 * coverage ** 3 };
    })
    .sort((a, b) => b.rank - a.rank);
}

/**
 * Responde sem LLM. Retorna { text, intent, options, sources, confidence }.
 * intent: saudacao | faq | kb | desconhecido
 */
export function answerOffline(index, message) {
  const norm = normalize(message);
  if (!norm || GREETING.test(norm)) {
    return { text: GREETING_TEXT, intent: 'saudacao', options: ACTIONS.nenhuma, sources: [], confidence: 1 };
  }

  const small = index.patterns.find((p) => p.re.test(norm));
  if (small) {
    const f = small.item;
    return {
      text: f.resposta,
      intent: 'faq',
      options: ACTIONS[f.acao] || ACTIONS.nenhuma,
      sources: [{ title: 'FAQ comercial da Lector', section: f.perguntas[0], faqId: f.id }],
      confidence: 1,
    };
  }

  const queryTokens = [...new Set(fixTypos(index, tokenize(message)))];

  if (index.opts.matcher === 'qa') return answerByQuestions(index, queryTokens);

  const o = index.opts;
  const isLong = queryTokens.length >= o.longQueryTokens;
  const ranked = score(index.faq, queryTokens, { discountUnknown: isLong ? o.longUnknownWeight : 0 });
  const [best, second] = ranked;
  const margin = second ? (best.rank - second.rank) / best.rank : 1;
  // Mensagens longas ("sou gestora de RH de uma rede com 800 pessoas e preciso...")
  // têm muitos termos de contexto: exige-se menos cobertura, mas a margem continua.
  const termos = queryTokens.length;
  const minCoverage = termos > 6 ? Math.max(0.3, o.minCoverage - 0.03 * (termos - 6)) : o.minCoverage;
  // Só um assunto plausível na base inteira: responde direto em vez de sugerir um botão só.
  const plausible = ranked.filter((r) => r.bm25 >= 1 && r.coverage >= 0.25 && r.doc.item.titulo);
  const soleCandidate =
    plausible.length === 1 &&
    plausible[0] === best &&
    best.coverage >= o.soleCoverage &&
    best.bm25 >= o.soleBm25 &&
    // Uma palavra genérica sozinha ("analista", "indica") não basta, exceto em perguntas de um termo.
    (best.coveredCount >= o.soleMinCovered || queryTokens.length === 1);
  const faqConfident =
    best &&
    best.bm25 >= o.minBm25 &&
    ((best.coverage >= minCoverage && (margin >= o.minMargin || best.coverage >= o.sureCoverage)) || soleCandidate);
  if (faqConfident) {
    const f = best.doc.item;
    return {
      text: f.resposta,
      intent: 'faq',
      options: ACTIONS[f.acao] || ACTIONS.nenhuma,
      sources: [{ title: 'FAQ comercial da Lector', section: f.perguntas[0], faqId: f.id }],
      confidence: best.coverage,
    };
  }

  const [kb] = score(index.kb, queryTokens);
  if (o.useKbFallback && kb && kb.bm25 >= 6 && kb.coverage >= 0.7) {
    const c = kb.doc.item;
    const content = c.text.split('\n\nPalavras-chave:')[0].split('\n').slice(2).join('\n').trim();
    return {
      text: content,
      intent: 'kb',
      options: ACTIONS.nenhuma,
      sources: [{ title: c.title, section: c.section, kbId: c.kbId }],
      confidence: kb.coverage,
    };
  }

  // Motor por item não teve certeza: tenta as variações de pergunta (geradas + curadas).
  if (index.opts.matcher === 'hibrido') {
    const viaQa = answerByQuestions(index, queryTokens);
    if (viaQa.intent === 'faq' || viaQa.candidates.length) return viaQa;
  }

  // Limiar escolhido medindo as perguntas não respondidas das suítes: com 0.25 o
  // assunto certo aparece entre as sugestões em ~80% dos casos.
  const candidates = ranked
    .filter((r) => r.bm25 >= 1 && r.coverage >= 0.25 && r.doc.item.titulo)
    .slice(0, 3)
    .map((r) => r.doc.item);
  if (candidates.length) {
    return {
      text: SUGGEST_TEXT,
      intent: 'desconhecido',
      options: [...candidates.map((f) => ({ label: f.titulo, action: `faq:${f.id}` })), ACTIONS.agendar[0]],
      sources: [],
      confidence: 0,
      candidates: candidates.map((f) => f.id),
    };
  }

  return { text: UNKNOWN_TEXT, intent: 'desconhecido', options: ACTIONS.agendar, sources: [], confidence: 0, candidates: [] };
}

/** Decide pela variação de pergunta mais parecida (ver buildQuestionIndex). */
function answerByQuestions(index, queryTokens) {
  {
    const o = index.opts;
    const isLongQ = queryTokens.length >= o.longQueryTokens;
    const ranked = rankByQuestions(index.qa, queryTokens, { discountUnknown: isLongQ ? o.longUnknownWeight : 1 });
    const [b1, b2] = ranked;
    const margin = b1 ? b1.sim - (b2?.sim || 0) : 0;
    if (b1 && b1.sim >= o.qaMinSim && margin >= o.qaMinMargin) {
      const f = b1.item;
      return {
        text: f.resposta,
        intent: 'faq',
        options: ACTIONS[f.acao] || ACTIONS.nenhuma,
        sources: [{ title: 'FAQ comercial da Lector', section: f.perguntas[0], faqId: f.id }],
        confidence: b1.sim,
      };
    }
    const cands = ranked.filter((r) => r.sim >= o.qaSuggestSim).slice(0, 3).map((r) => r.item);
    if (cands.length) {
      return {
        text: SUGGEST_TEXT,
        intent: 'desconhecido',
        options: [...cands.map((f) => ({ label: f.titulo, action: `faq:${f.id}` })), ACTIONS.agendar[0]],
        sources: [],
        confidence: 0,
        candidates: cands.map((f) => f.id),
      };
    }
    return { text: UNKNOWN_TEXT, intent: 'desconhecido', options: ACTIONS.agendar, sources: [], confidence: 0, candidates: [] };
  }
}

/** Resposta oficial de um item do FAQ (quando a pessoa clica numa sugestão). */
export function answerFaqById(index, id) {
  const f = index.faq.docs.find((d) => d.item.id === id)?.item;
  if (!f) return null;
  return {
    text: f.resposta,
    title: f.titulo || f.perguntas[0],
    intent: 'faq',
    options: ACTIONS[f.acao] || ACTIONS.nenhuma,
    sources: [{ title: 'FAQ comercial da Lector', section: f.perguntas[0], faqId: f.id }],
  };
}
