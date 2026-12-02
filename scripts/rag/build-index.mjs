#!/usr/bin/env node
/**
 * build-index.mjs — Gera o índice vetorial da Lívia (api/_rag/index.js).
 *
 * Uso:  npm run rag:index               (tudo; precisa de GEMINI_API_KEY)
 *       npm run rag:index -- --offline  (só o índice sem API, não usa o Gemini)
 *
 * Fontes:
 *   - knowledge/faq-comercial.json    (respostas curadas para prospects)
 *   - src/lib/rag/lectorKnowledge.ts  (base comercial/institucional)
 *   - knowledge/manuais/*.md          (manuais convertidos por docx-to-md.py)
 *
 * Saídas:
 *   - api/_rag/index.js          chunks + embeddings (busca com API)
 *   - api/_rag/offline-index.js  FAQ + base comercial, só texto (modo sem API;
 *                                carregado sob demanda também no navegador)
 *
 * Embeddings já calculados são reaproveitados pelo hash do texto: editar o FAQ
 * só gera vetores para o que mudou.
 *
 * Chunking: por seção de título (#), empacotando seções pequenas vizinhas até
 * ~TARGET caracteres e quebrando seções grandes por parágrafo com sobreposição.
 * Cada chunk recebe um cabeçalho de contexto ("Documento / Perfil / Seção")
 * antes de ir para o embedding — isso melhora muito a recuperação de trechos
 * que sozinhos não dizem de qual módulo estão falando ("clique em '+'...").
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { embedTexts, encodeVector, EMBEDDING_MODEL, EMBEDDING_DIM } from '../../api/_rag/retrieve.js';
import { LECTOR_KNOWLEDGE_BASE } from '../../src/lib/rag/lectorKnowledge.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MANUAIS_DIR = path.join(ROOT, 'knowledge/manuais');
const FAQ_FILE = path.join(ROOT, 'knowledge/faq-comercial.json');
const VARIACOES_FILE = path.join(ROOT, 'knowledge/faq-variacoes.json');
const OUT_FILE = path.join(ROOT, 'api/_rag/index.js');
const OFFLINE_FILE = path.join(ROOT, 'api/_rag/offline-index.js');

const TARGET = 1400; // caracteres por chunk (~350 tokens)
const MAX = 2000;
const OVERLAP = 250;
const BATCH = 5;

function loadEnvKey() {
  for (const f of ['.env.local', '.env']) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
      const m = line.match(/^\s*(GEMINI_API_KEY|VITE_GEMINI_API_KEY)\s*=\s*"?([^"\n]+)"?/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
    }
  }
  return process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
}

function parseFrontMatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { meta: {}, body: raw };
  const meta = Object.fromEntries(
    m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()])
  );
  return { meta, body: raw.slice(m[0].length) };
}

/** Divide o markdown em seções com o caminho de títulos (breadcrumb). */
function splitSections(body) {
  const sections = [];
  const trail = [];
  let current = { path: [], lines: [] };
  for (const line of body.split('\n')) {
    const h = line.match(/^(#{1,4})\s+(.*)/);
    if (h) {
      if (current.lines.join('').trim()) sections.push(current);
      const level = h[1].length;
      trail.length = level - 1;
      trail[level - 1] = h[2].trim();
      current = { path: trail.filter(Boolean), lines: [h[2].trim()] };
    } else if (line.trim()) {
      current.lines.push(line);
    }
  }
  if (current.lines.join('').trim()) sections.push(current);
  // Remove a capa ("MANUAL DE UTILIZAÇÃO X / (Perfil ...)") que não tem conteúdo útil.
  return sections.filter((s) => !(s.lines.length <= 2 && /^MANUAL DE UTILIZA/i.test(s.lines[0])));
}

/** Quebra um texto longo por linhas, com sobreposição entre partes. */
function splitLong(text) {
  const lines = text.split('\n');
  const parts = [];
  let buf = [];
  let size = 0;
  for (const line of lines) {
    if (size + line.length > TARGET && buf.length) {
      parts.push(buf.join('\n'));
      const tail = [];
      let t = 0;
      for (let i = buf.length - 1; i >= 0 && t < OVERLAP; i--) {
        tail.unshift(buf[i]);
        t += buf[i].length;
      }
      buf = tail;
      size = t;
    }
    buf.push(line);
    size += line.length + 1;
  }
  if (buf.length) parts.push(buf.join('\n'));
  return parts;
}

function chunkManual(file) {
  const { meta, body } = parseFrontMatter(fs.readFileSync(file, 'utf8'));
  const docId = path.basename(file, '.md');
  const sections = splitSections(body);
  const chunks = [];

  // Empacota seções pequenas vizinhas (mesmo título de nível 1, ou qualquer
  // vizinha quando uma delas é só um título/capa sem conteúdo).
  const SMALL = 300;
  const groups = [];
  for (const s of sections) {
    const text = s.lines.join('\n');
    const last = groups[groups.length - 1];
    const related = last && (last.path[0] === s.path[0] || last.text.length < SMALL || text.length < SMALL);
    if (related && last.text.length + text.length < TARGET) {
      last.text += '\n\n' + text;
      last.sections.push(s.path[s.path.length - 1]);
    } else {
      groups.push({ path: s.path, sections: [s.path[s.path.length - 1]], text });
    }
  }

  for (const g of groups) {
    if (g.text.length < 80) continue; // sobrou só título solto
    const parts = g.text.length > MAX ? splitLong(g.text) : [g.text];
    const section = [...new Set([...g.path.slice(0, -1), ...g.sections])].filter(Boolean).join(' › ');
    parts.forEach((text, i) => {
      chunks.push({
        id: `${docId}#${chunks.length}`,
        docId,
        title: meta.title,
        perfil: meta.perfil,
        source: meta.source,
        section: parts.length > 1 ? `${section} (parte ${i + 1})` : section,
        text,
      });
    });
  }
  return chunks;
}

function chunkKnowledgeBase() {
  return LECTOR_KNOWLEDGE_BASE.map((k) => ({
    id: `kb#${k.id}`,
    docId: 'lector-institucional',
    title: 'Base Lector (institucional e comercial)',
    perfil: 'Público',
    source: 'src/lib/rag/lectorKnowledge.ts',
    section: k.title,
    text: `${k.title}\n${k.summary}\n\n${k.content}\n\nPalavras-chave: ${k.keywords.join(', ')}`,
    kbId: k.id,
  }));
}

function chunkFaq() {
  const { itens } = JSON.parse(fs.readFileSync(FAQ_FILE, 'utf8'));
  return itens.map((f) => ({
    id: `faq#${f.id}`,
    docId: 'faq-comercial',
    title: 'FAQ comercial da Lector',
    perfil: 'Público',
    source: 'knowledge/faq-comercial.json',
    section: f.perguntas[0],
    text: `Perguntas: ${f.perguntas.join(' | ')}\n\nResposta: ${f.resposta}`,
    faqId: f.id,
    fontes: f.fonte.split(';').map((x) => x.trim()),
  }));
}

const contextualText = (c) =>
  `Documento: ${c.title}\nPerfil: ${c.perfil}\nSeção: ${c.section}\n\n${c.text}`;

async function embedWithRetry(texts, apiKey) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await embedTexts(texts, { apiKey, taskType: 'RETRIEVAL_DOCUMENT' });
    } catch (err) {
      if (attempt >= 10 || (err.status && err.status !== 429 && err.status < 500)) throw err;
      const wait = Math.min(2000 * 2 ** attempt, 60000); // plano gratuito: cota por minuto
      console.warn(`  ${err.message.slice(0, 80)} — tentando de novo em ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

/** Índice sem vetores para o modo sem API — não depende do Gemini. */
function writeOfflineIndex(kb) {
  const { itens } = JSON.parse(fs.readFileSync(FAQ_FILE, 'utf8'));
  // Variações geradas por scripts/rag/gerar-variacoes.mjs (opcional).
  const variacoes = fs.existsSync(VARIACOES_FILE) ? JSON.parse(fs.readFileSync(VARIACOES_FILE, 'utf8')).variacoes : {};
  const offline = {
    builtAt: new Date().toISOString(),
    faq: itens.map(({ id, titulo, perguntas, padrao, resposta, acao, fonte }) => ({
      id, titulo, perguntas, padrao, resposta, acao, fonte,
      variacoes: variacoes[id] || [],
    })),
    chunks: kb.map(({ embedding, hash: _h, ...c }) => c),
  };
  fs.writeFileSync(
    OFFLINE_FILE,
    `// Gerado por scripts/rag/build-index.mjs — não edite à mão. Rode \`npm run rag:index\`.\n` +
      `export default ${JSON.stringify(offline)};\n`
  );
  console.log(`Índice offline salvo em ${path.relative(ROOT, OFFLINE_FILE)} (${(fs.statSync(OFFLINE_FILE).size / 1024).toFixed(0)} KB)`);
}

async function main() {
  const apiKey = loadEnvKey();
  const offlineOnly = process.argv.includes('--offline');

  const files = fs.readdirSync(MANUAIS_DIR).filter((f) => f.endsWith('.md')).sort();
  const faq = chunkFaq();
  const kb = chunkKnowledgeBase();
  const chunks = [...faq, ...kb, ...files.flatMap((f) => chunkManual(path.join(MANUAIS_DIR, f)))];
  writeOfflineIndex(kb);
  if (offlineOnly) return;
  if (!apiKey) throw new Error('Defina GEMINI_API_KEY (ou VITE_GEMINI_API_KEY) no .env.local');
  console.log(`${faq.length} FAQ + ${kb.length} base + ${files.length} manuais → ${chunks.length} chunks`);

  // Reaproveita embeddings do índice anterior quando o texto não mudou.
  const hash = (text) => crypto.createHash('sha1').update(`${EMBEDDING_MODEL}:${EMBEDDING_DIM}:${text}`).digest('hex');
  const previous = new Map();
  if (fs.existsSync(OUT_FILE)) {
    const { default: old } = await import(`${pathToFileURL(OUT_FILE).href}?t=${Date.now()}`);
    for (const c of old.chunks) previous.set(c.hash || hash(contextualText(c)), c.embedding);
  }
  for (const c of chunks) {
    c.hash = hash(contextualText(c));
    if (previous.has(c.hash)) c.embedding = previous.get(c.hash);
  }
  const pending = chunks.filter((c) => !c.embedding);
  console.log(`  ${chunks.length - pending.length} embeddings reaproveitados, ${pending.length} novos`);

  for (let i = 0; i < pending.length; i += BATCH) {
    const batch = pending.slice(i, i + BATCH);
    const vectors = await embedWithRetry(batch.map(contextualText), apiKey);
    batch.forEach((c, j) => (c.embedding = encodeVector(vectors[j])));
    process.stdout.write(`  embeddings ${Math.min(i + BATCH, pending.length)}/${pending.length}\r`);
  }

  const index = { builtAt: new Date().toISOString(), model: EMBEDDING_MODEL, dim: EMBEDDING_DIM, chunks };
  fs.writeFileSync(
    OUT_FILE,
    `// Gerado por scripts/rag/build-index.mjs — não edite à mão. Rode \`npm run rag:index\`.\n` +
      `export default ${JSON.stringify(index)};\n`
  );
  console.log(`\nÍndice salvo em ${path.relative(ROOT, OUT_FILE)} (${(fs.statSync(OUT_FILE).size / 1024).toFixed(0)} KB)`);

}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
