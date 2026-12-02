/**
 * retrieve.js — Busca híbrida (vetorial + BM25) sobre o índice da Lívia.
 *
 * Compartilhado entre a função /api/livia-chat e os scripts de build/eval
 * (por isso é JS puro, sem dependências). O índice é gerado por
 * scripts/rag/build-index.mjs em api/_rag/index.js.
 *
 * Pipeline de consulta:
 *   1. Embedding da pergunta (Gemini, taskType RETRIEVAL_QUERY).
 *   2. Ranking vetorial (cosseno) + ranking lexical (BM25) em paralelo.
 *   3. Fusão por Reciprocal Rank Fusion — pega termos exatos ("PagSeguro",
 *      "SCORM") que o vetor às vezes perde, e sinônimos que o BM25 perde.
 *      O BM25 entra com meio peso: no eval (npm run rag:eval) o vetor sozinho
 *      acerta mais o 1º lugar, e o BM25 serve para completar o top-K.
 *   4. Descarta chunks sem nenhuma palavra em comum e com similaridade baixa.
 */

export const EMBEDDING_MODEL = 'gemini-embedding-001';
export const EMBEDDING_DIM = 768;

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const STOPWORDS = new Set(
  ('a o e é de da do das dos em no na nos nas um uma uns umas para por com sem que se ao aos ' +
    'como ou mais mas eu voce voces vcs vc meu minha meus minhas seu sua isso este esta esse essa ser ter tem sao foi ' +
    'pode posso consigo qual quais onde quando pra pro ja nao sim sobre la lá ele ela ' +
    'oq oque exatamente quero queria gostaria preciso me te gente aqui entao tipo algum alguma vai vao fica ficam ' +
    'dar faz fazer as os eles elas entre consegue conseguem conseguir tambem so lá vai ate ' +
    'hoje amanha manha agora depois ainda sempre muito bem exemplo antes tudo todo toda primeiro saber ta to faco urgente mim ' +
    'do you have does is are can your it with for of and to in an ' +
    'conta conte contar pouco achei acho boa noite trabalho semana vem menos mais ' +
    'oi sou dona dono rede todas todos pela pelo queria gostaria ver fazem dia rola tenho dificuldade')
    .split(' ')
);

/**
 * Palavras que o radical de 5 letras juntaria com outro conceito
 * ("funcionalidade" ≠ "funcionário", "presencial" ≠ "presença").
 */
const STEM_EXCEPTIONS = {
  funcionalidade: 'funcionalid',
  funcionalidades: 'funcionalid',
  presencial: 'presencial',
  presenciais: 'presencial',
  obrigado: 'obrigado',
  obrigada: 'obrigado',
  contratado: 'contratado',
  contratados: 'contratado',
  caro: 'caro',
  conta: 'contar', // "me conta" ≠ "gerente de contas"
  piada: 'piada',
  investir: 'investir', // "vale a pena investir" ≠ "investimento" (preço)
  investe: 'investir',
  investindo: 'investir',
  consultoria: 'consultoria', // ≠ "consultor" (falar com uma pessoa)
  consultorias: 'consultoria',
  marca: 'marca', // "cores da marca" ≠ "marcar demonstração"
  marcas: 'marca',
  instrutor: 'instrutor', // ≠ "design instrucional"
  instrutores: 'instrutor',
  instrucional: 'instrucional',
  protheus: 'protheus', // ≠ "proteção"
  cobram: 'custa', // "vocês cobram por aluno?" é preço, ≠ "cobrar pelos cursos"
  cobra: 'custa',
  comprovar: 'comprovar', // ≠ "comprar"
  provar: 'comprovar', // "provar para a auditoria" ≠ "prova" (avaliação)
  comprovacao: 'comprovar',
  obrigadao: 'obrigado',
  transportadora: 'transportadora', // ≠ "transmissão"
  qto: 'quant', // mesmo radical de "quanto"
  qnto: 'quant',
  conte: 'contar',
  contas: 'contas',
  ano: 'ano', // "todo ano" ≠ "anos de mercado"
  agenda: 'calendario', // "agenda do Outlook" ≠ "agendar demonstração"
  agendas: 'calendario',
  integrada: 'nativo', // "webconferência integrada" ≠ "integração com sistemas"
  integrado: 'nativo',
  contraste: 'contraste', // ≠ "contratar"
  sincronizar: 'sincronizar', // "sincronizar agenda" ≠ "treinamento síncrono"
  sincronizacao: 'sincronizar',
  deficiente: 'deficiencia', // "deficientes visuais" ≠ "déficit de conhecimento"
  deficientes: 'deficiencia',
  aceite: 'aceite', // "dar aceite na política" ≠ "aceita SCORM?"
  ponto: 'ponto', // "controle de ponto" (RH) ≠ "pontos"/"pontuação" (gamificação)
  funciona: 'funcionar',
  funcionando: 'funcionar',
  funcionar: 'funcionar',
  vendem: 'oferec',
  oferecem: 'oferec',
  oferece: 'oferec',
};

/**
 * Dicionário de conceitos do domínio: cada linha é um grupo de termos que o
 * cliente usa para a mesma ideia. Uma palavra da pergunta "casa" com qualquer
 * termo do seu grupo. Organizado por CONCEITO, não por pergunta — ao ver a
 * Lívia errar por vocabulário, adicione o termo ao grupo certo (ou crie um).
 * Cuidado com termos ambíguos: eles fazem a Lívia responder o que não devia.
 * Como o radical tem 5 letras, evite palavras que colidem com outro conceito
 * ("atendente"/"atendem"/"atendimento" → "atend") ou use STEM_EXCEPTIONS.
 * Evite também verbos genéricos ("fazem", "tem") nas variações do FAQ.
 */
const SYNONYM_GROUPS = [
  'preco valor custo custa mensalidade mensal mes investimento orcamento tabela cobranca licenca',
  'teste testar gratis graca gratuito trial free',
  'demonstracao demo apresentacao apresentar mostrar agendar marcar',
  'vendedor comercial consultor especialista humano ligar ligacao telefone whatsapp whats wpp zap contato',
  'cliente clientes cases referencia segmento',
  'aplicativo app celular mobile smartphone iphone android pwa tablet',
  'offline internet',
  'webconferencia videoconferencia vivo live zoom meet teams sincrono videochamada transmissao',
  'video videoaula youtube apostila pdf material documento arquivo scorm podcast slide powerpoint ppt',
  'prova avaliacao quiz questao exame nota',
  'certificado certificacao diploma',
  'obrigatorio compliance nr nrs norma reciclagem recertificacao validade vencimento vencido renovacao periodico refazer sst cipa epi',
  'politica codigo conduta etica ciencia leitura regulamento assine assinar',
  'comunicado aviso noticia feed mural publicar postar',
  'gamificacao engajamento engajar engaja ranking pontuacao medalha emblema badge premio competicao motivar motivacao',
  'pdi carreira competencia habilidade desenvolvimento cargo funcao sucessao',
  'lideranca lider lideres gestor gestores',
  'confiavel seria cnpj credibilidade tradicao golpe fraude conhecido',
  'moodle totvs saba successfactors cornerstone udemy concorrente concorrentes',
  'erp protheus sap senior oracle',
  'pendente pendentes pendencia atrasado atrasados atraso',
  'acessibilidade acessivel deficiencia deficiente fonte',
  'calendario agenda outlook',
  'idioma idiomas ingles espanhol lingua traducao',
  'unidade unidades filial filiais loja lojas franquia franquias',
  'lembrete lembrar notificacao notificar aviso alerta expirar expiracao',
  'terceirizado terceirizados parceiro parceiros revendedor revendedores externo externos',
  'auditoria iso fiscalizacao evidencia acreditacao comprovar comprovacao',
  'pitch negociacao objecao prospeccao',
  'instalar instalacao programa software plugin navegador baixar download',
  'ia inteligencia artificial copiloto gpt chatgpt openai',
  'automatico automatica sozinho sozinha automaticamente',
  'privacidade privada vazamento vazar inventa alucina',
  'seguranca lgpd criptografia ti backup sla disponibilidade protecao',
  'marca logo logotipo cores identidade visual personalizar cara layout dominio subdominio url endereco',
  'suporte ajuda problema chamado gerente atender atendimento',
  'implantacao implantar migracao migrar setup',
  'onboarding admissao ambientacao',
  'vender venda cobrar inscricao ecommerce cartao pix boleto gateway',
  'relatorio dashboard indicador metrica excel exportar',
  'contratar contratacao comprar fechar assinar',
  'gap lacuna deficit',
  'hospedagem hospedado hospedada nuvem servidor datacenter',
  'trilha jornada formacao sequencia percurso prerequisito bloquear anterior proximo',
  'presenca participacao frequencia',
  'funcionario colaborador empregado',
  'usuario pessoa',
  'pais paises internacional exterior global',
];

const SYNONYMS = new Map();
for (const group of SYNONYM_GROUPS) {
  const stems = [...new Set(group.split(' ').map((w) => STEM_EXCEPTIONS[normalize(w)] || stem(normalize(w))))];
  for (const st of stems) {
    SYNONYMS.set(st, [...new Set([...(SYNONYMS.get(st) || []), ...stems.filter((x) => x !== st)])]);
  }
}

/** Radicais sinônimos de um radical (sem incluir ele mesmo). */
export function synonymsOf(stemmed) {
  return SYNONYMS.get(stemmed) || [];
}

/** Tokens da pergunta + sinônimos, para o BM25. */
export function expandTokens(tokens) {
  return [...new Set(tokens.flatMap((t) => [t, ...synonymsOf(t)]))];
}

/**
 * Peso por origem na fusão. A Lívia conversa com quem ainda não é cliente, então
 * o FAQ comercial e a base institucional têm prioridade sobre os manuais de uso
 * (que continuam no índice para perguntas de funcionalidade).
 */
export const SOURCE_BOOST = { faq: 1.6, kb: 1.3, manual: 1 };

export function sourceKind(chunk) {
  return chunk.faqId ? 'faq' : chunk.kbId ? 'kb' : 'manual';
}

export function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Redutor leve de português: tira plural, terminações verbais e vogal final e
 * corta em 5 letras. Junta "ligar/liga", "treinar/treinamentos", "valores/valor".
 */
export function stem(token) {
  let t = token;
  if (t.length > 3 && t.endsWith('s')) t = t.slice(0, -1);
  if (/(ar|er|ir|am|em|ou)$/.test(t) && t.length - 2 >= 3) t = t.slice(0, -2);
  else if (/[aeo]$/.test(t) && t.length - 1 >= 3) t = t.slice(0, -1);
  return t.slice(0, 5);
}


export function tokenize(text) {
  return normalize(text)
    // "por que", "pra que", "para que" viram um termo só: indicam pedido de motivo.
    .replace(/\b(por|pra|para|pq) que\b|\bpq\b/g, 'porque')
    .replace(/\bde acordo com\b/g, ' ')
    // "segurança do trabalho" (SST, NRs) ≠ "segurança" de dados (LGPD)
    .replace(/\bseguranca (do|no|de) trabalho\b/g, 'sst')
    .split(' ')
    .filter((t) => t.length > 1 && !STOPWORDS.has(t) && !/^\d+$/.test(t))
    .map((t) => STEM_EXCEPTIONS[t] || stem(t))
    .filter((t) => t.length > 1);
}

// ─── Embeddings ───────────────────────────────────────────────

function l2normalize(vec) {
  let sum = 0;
  for (const v of vec) sum += v * v;
  const n = Math.sqrt(sum) || 1;
  return Float32Array.from(vec, (v) => v / n);
}

/**
 * Gera embeddings em lote. taskType: RETRIEVAL_DOCUMENT (indexação) ou
 * RETRIEVAL_QUERY (pergunta). Vetores com dimensão reduzida precisam ser
 * normalizados manualmente (recomendação do Google).
 */
export async function embedTexts(texts, { apiKey, taskType, signal }) {
  const res = await fetch(`${GEMINI_BASE}/${EMBEDDING_MODEL}:batchEmbedContents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    signal,
    body: JSON.stringify({
      requests: texts.map((text) => ({
        model: `models/${EMBEDDING_MODEL}`,
        content: { parts: [{ text }] },
        taskType,
        outputDimensionality: EMBEDDING_DIM,
      })),
    }),
  });
  if (!res.ok) {
    const err = new Error(`Embedding falhou (${res.status}): ${(await res.text()).slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  return data.embeddings.map((e) => l2normalize(e.values));
}

export function encodeVector(vec) {
  return Buffer.from(new Float32Array(vec).buffer).toString('base64');
}

function decodeVector(b64) {
  const buf = Buffer.from(b64, 'base64');
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
}

// ─── Índice em memória ────────────────────────────────────────

/** Prepara o índice cru (vetores em base64) para busca: decodifica e monta BM25. */
export function loadIndex(raw) {
  const chunks = raw.chunks.map((c) => {
    const tokens = tokenize(`${c.title} ${c.section} ${c.text}`);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    return { ...c, vector: c.embedding ? decodeVector(c.embedding) : null, tf, len: tokens.length };
  });
  const df = new Map();
  for (const c of chunks) for (const t of c.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  const avgLen = chunks.reduce((s, c) => s + c.len, 0) / chunks.length;
  return { chunks, df, avgLen, builtAt: raw.builtAt };
}

function bm25Scores(index, query) {
  const k1 = 1.4;
  const b = 0.75;
  const N = index.chunks.length;
  const qTokens = expandTokens([...new Set(tokenize(query))]);
  return index.chunks.map((c) => {
    let score = 0;
    for (const t of qTokens) {
      const f = c.tf.get(t);
      if (!f) continue;
      const df = index.df.get(t);
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      score += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * c.len) / index.avgLen));
    }
    return score;
  });
}

function rankOf(scores) {
  const order = scores.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]);
  const rank = new Array(scores.length);
  order.forEach(([, i], r) => (rank[i] = r));
  return rank;
}

/**
 * Busca híbrida. `queryVector` pode ser null (ex.: API de embedding fora do
 * ar) — aí cai só no BM25 em vez de não responder nada.
 */
export function hybridSearch(
  index,
  query,
  queryVector,
  { topK = 6, minCosine = 0.5, bm25Weight = 0.5, boost = SOURCE_BOOST } = {}
) {
  const RRF_K = 60;
  const bm25 = bm25Scores(index, query);
  const cos = queryVector
    ? index.chunks.map((c) => {
        let dot = 0;
        for (let i = 0; i < queryVector.length; i++) dot += queryVector[i] * c.vector[i];
        return dot;
      })
    : null;

  const bmRank = rankOf(bm25);
  const cosRank = cos ? rankOf(cos) : null;

  const scored = index.chunks.map((c, i) => {
    let rrf = 0;
    if (bm25[i] > 0) rrf += (queryVector ? bm25Weight : 1) / (RRF_K + bmRank[i]);
    if (cos) rrf += 1 / (RRF_K + cosRank[i]);
    rrf *= boost[sourceKind(c)] ?? 1;
    return { chunk: c, score: rrf, cosine: cos ? cos[i] : null, bm25: bm25[i] };
  });

  return scored
    .filter((s) => (cos ? s.cosine >= minCosine || s.bm25 > 0 : s.bm25 > 0))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
