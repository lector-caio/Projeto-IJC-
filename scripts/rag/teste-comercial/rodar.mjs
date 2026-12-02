#!/usr/bin/env node
/**
 * rodar.mjs — Roda as 100 perguntas comerciais contra a Lívia.
 *
 * Uso:
 *   npm run rag:teste                  → modo "offline" (sem API: rápido, grátis)
 *   npm run rag:teste -- busca         → a busca traz a fonte certa? (hit@1 / hit@6)
 *   npm run rag:teste -- completo      → resposta real do Gemini via api/livia-chat
 *   npm run rag:teste -- completo --so A011,A045
 *   npm run rag:teste -- offline --validacao   → 30 perguntas que NÃO foram usadas
 *                                               para ajustar (mede se generaliza)
 *   npm run rag:teste -- offline --arquivo perguntas-sem-api.json
 *       Levas com campo `faq` (ids aceitos, ou "desconhecido"): aprova quando o
 *       modo sem API escolhe o item certo. perguntas-cegas.json é só para medir.
 *
 * Critério de aprovação de uma resposta (modos offline e completo):
 *   - todos os grupos de `deve_conter` têm pelo menos um termo na resposta;
 *   - nenhum termo de `nao_deve_conter` aparece (sinal de resposta inventada);
 *   - não cita "trechos"/"contexto" e, se tipo = sem_info, não começa com "sim".
 *
 * Gera resultados/<modo>.md (resumo + falhas) e resultados/<modo>.json
 * (todas as respostas, para leitura humana).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../../..');
const RESULTADOS = path.join(DIR, 'resultados');

export function norm(text) {
  return String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function avaliarTexto(caso, texto, intencao) {
  const t = norm(texto);
  const faltando = (caso.deve_conter || []).filter((grupo) => !grupo.some((termo) => t.includes(norm(termo))));
  const proibidos = (caso.nao_deve_conter || []).flat().filter((termo) => t.includes(norm(termo)));
  // No modo offline, cair no "não sei" quando havia resposta conta como falha,
  // mesmo que o texto genérico contenha "especialista"/"demonstração".
  const naoSoube = intencao === 'desconhecido' && ['resposta', 'agendamento'].includes(caso.tipo);
  if (naoSoube) faltando.push(['(caiu no "não sei")']);
  // Regras globais: não vazar detalhes internos do RAG; não afirmar o que não sabemos.
  for (const termo of ['trechos', 'contexto fornecido', 'documentos recuperados']) {
    if (t.includes(termo)) proibidos.push(termo);
  }
  if (caso.tipo === 'sem_info' && /^\W*(sim|com certeza|claro|temos)\b/.test(t)) proibidos.push('(afirmou algo que não está na base)');
  return { ok: faltando.length === 0 && proibidos.length === 0, faltando, proibidos };
}

/** Levas com `faq`: o modo sem API escolheu um dos itens aceitos? */
export function avaliarItem(caso, r) {
  const escolhido = r.intencao === 'desconhecido' ? 'desconhecido' : r.fontes?.[0]?.faqId || (r.fontes?.[0]?.kbId ? `kb:${r.fontes[0].kbId}` : r.intencao);
  const ok = caso.faq.includes(escolhido);
  // Não soube, mas ofereceu o assunto certo como botão ("você quis dizer?").
  const sugeriu = !ok && escolhido === 'desconhecido' && (r.candidatos || []).some((id) => caso.faq.includes(id));
  const faltando = ok ? [] : [[escolhido === 'desconhecido' ? (sugeriu ? '(não soube, mas sugeriu o assunto certo)' : '(não soube)') : `(respondeu ${escolhido})`, `esperado: ${caso.faq.join(' / ')}`]];
  return { ok, sugeriu, faltando, proibidos: [], escolhido };
}

/** Uma fonte esperada bate com o chunk: docId do manual ou "kb:<id>" da base comercial. */
export function fonteBate(esperada, chunk) {
  return esperada === chunk.docId || esperada === `kb:${chunk.kbId}` || esperada === `faq:${chunk.faqId}`;
}

const VALIDACAO = process.argv.includes('--validacao');
const ARQUIVO = process.argv.find((a, i) => process.argv[i - 1] === '--arquivo');
const arquivoPerguntas = () => ARQUIVO || (VALIDACAO ? 'perguntas-validacao.json' : 'perguntas.json');

function carregarCasos() {
  const { casos } = JSON.parse(fs.readFileSync(path.join(DIR, arquivoPerguntas()), 'utf8'));
  const so = process.argv.find((a, i) => process.argv[i - 1] === '--so');
  return so ? casos.filter((c) => so.split(',').includes(c.id)) : casos;
}

function apiKey() {
  const env = fs.existsSync(path.join(ROOT, '.env.local')) ? fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8') : '';
  const key =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    env.match(/^\s*(?:GEMINI_API_KEY|VITE_GEMINI_API_KEY)\s*=\s*"?([^"\n]+)"?/m)?.[1];
  if (key) process.env.GEMINI_API_KEY = key;
  return key;
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/** Embeddings das perguntas com cache em disco (o plano gratuito limita requisições/minuto). */
async function embeddingsDasPerguntas(casos) {
  const { embedTexts, EMBEDDING_MODEL, EMBEDDING_DIM } = await import('../../../api/_rag/retrieve.js');
  const cacheFile = path.join(DIR, '.cache-embeddings.json');
  const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
  const chave = (q) => crypto.createHash('sha1').update(`${EMBEDDING_MODEL}:${EMBEDDING_DIM}:${q}`).digest('hex');
  const faltam = casos.filter((c) => !cache[chave(c.pergunta)]);
  for (let i = 0; i < faltam.length; i += 50) {
    const lote = faltam.slice(i, i + 50);
    for (let tentativa = 0; ; tentativa++) {
      try {
        const vetores = await embedTexts(lote.map((c) => c.pergunta), { apiKey: apiKey(), taskType: 'RETRIEVAL_QUERY' });
        lote.forEach((c, j) => (cache[chave(c.pergunta)] = Array.from(vetores[j])));
        break;
      } catch (err) {
        if (err.status !== 429 || tentativa >= 5) throw err;
        console.warn('  limite do Gemini — aguardando 30s...');
        await dormir(30000);
      }
    }
  }
  fs.writeFileSync(cacheFile, JSON.stringify(cache));
  return casos.map((c) => Float32Array.from(cache[chave(c.pergunta)]));
}

// ─── Modos ────────────────────────────────────────────────────

async function modoBusca(casos) {
  const { default: rawIndex } = await import('../../../api/_rag/index.js');
  const { loadIndex, hybridSearch } = await import('../../../api/_rag/retrieve.js');
  const index = loadIndex(rawIndex);
  const comFonte = casos.filter((c) => c.fontes?.length);
  const vetores = await embeddingsDasPerguntas(comFonte);

  const variantes = {
    'hibrido (com API)': (c, v) => hybridSearch(index, c.pergunta, v, { topK: 6 }),
    'só palavras (sem API)': (c) => hybridSearch(index, c.pergunta, null, { topK: 6 }),
  };
  const linhas = [];
  const resultados = [];
  for (const [nome, buscar] of Object.entries(variantes)) {
    let hit1 = 0;
    let hit6 = 0;
    const falhas = [];
    comFonte.forEach((c, i) => {
      const top = buscar(c, vetores[i]);
      const pos = top.findIndex((r) => c.fontes.some((f) => fonteBate(f, r.chunk)));
      if (pos === 0) hit1++;
      if (pos >= 0) hit6++;
      else falhas.push(`${c.id} "${c.pergunta}" → veio ${top.slice(0, 3).map((r) => r.chunk.faqId ? `faq:${r.chunk.faqId}` : r.chunk.kbId ? `kb:${r.chunk.kbId}` : r.chunk.docId).join(', ') || '(nada)'}`);
      resultados.push({ variante: nome, id: c.id, posicao: pos });
    });
    const pct = (n) => `${Math.round((100 * n) / comFonte.length)}%`;
    linhas.push(`| ${nome} | ${pct(hit1)} | ${pct(hit6)} |`);
    console.log(`${nome.padEnd(24)} fonte certa em 1º: ${pct(hit1).padStart(4)}   no top-6: ${pct(hit6).padStart(4)}`);
    falhas.forEach((f) => console.log(`   ✗ ${f}`));
    linhas.push(...falhas.map((f) => `|  ✗ ${f.replace(/\|/g, '/')} | | |`));
  }
  const md = `# Teste comercial — busca\n\n${comFonte.length} perguntas com fonte esperada.\n\n| Variante | Fonte certa em 1º | No top-6 |\n| --- | --- | --- |\n${linhas.join('\n')}\n`;
  return { md, resultados };
}

async function responderOffline() {
  const { answerOffline, loadOfflineIndex } = await import('../../../api/_rag/offline.js');
  const { default: raw } = await import('../../../api/_rag/offline-index.js');
  const index = loadOfflineIndex(raw);
  return async (c) => {
    const r = answerOffline(index, c.pergunta);
    return { texto: r.text, intencao: r.intent, fontes: r.sources, candidatos: r.candidates };
  };
}

async function responderCompleto() {
  if (!apiKey()) throw new Error('Sem GEMINI_API_KEY no .env.local');
  const { default: handler } = await import('../../../api/livia-chat.ts');
  return async (c) => {
    for (let tentativa = 0; ; tentativa++) {
      let status = 0;
      let body = {};
      await handler(
        { method: 'POST', body: { message: c.pergunta, history: [] } },
        { status: (s) => ((status = s), { json: (b) => (body = b) }) }
      );
      const limitado = status !== 200 || body.mode === 'offline';
      if (limitado && tentativa < 3) {
        console.warn(`  ${c.id}: ${body.mode === 'offline' ? 'Gemini indisponível (caiu no offline)' : `HTTP ${status}`} — aguardando 30s`);
        await dormir(30000);
        continue;
      }
      await dormir(4500); // respeita o limite por minuto do plano gratuito
      return { texto: body.text || body.error || '', modo: body.mode, fontes: body.sources };
    }
  };
}

async function modoResposta(casos, nome) {
  const responder = nome === 'offline' ? await responderOffline() : await responderCompleto();
  const resultados = [];
  for (const c of casos) {
    const r = await responder(c);
    const av = c.faq && nome === 'offline' ? avaliarItem(c, r) : avaliarTexto(c, r.texto, r.intencao);
    resultados.push({ ...c, ...r, ...av });
    process.stdout.write(`${av.ok ? '✓' : '✗'} ${c.id} ${c.pergunta.slice(0, 60)}\n`);
  }

  const porCategoria = {};
  const porTipo = {};
  for (const r of resultados) {
    for (const [mapa, chave] of [[porCategoria, r.categoria], [porTipo, r.tipo]]) {
      mapa[chave] ??= { ok: 0, total: 0 };
      mapa[chave].total++;
      if (r.ok) mapa[chave].ok++;
    }
  }
  const aprovadas = resultados.filter((r) => r.ok).length;
  const sugeriram = resultados.filter((r) => r.sugeriu).length;
  const tabela = (mapa) =>
    Object.entries(mapa)
      .sort((a, b) => a[1].ok / a[1].total - b[1].ok / b[1].total)
      .map(([k, v]) => `| ${k} | ${v.ok}/${v.total} |`)
      .join('\n');
  const falhas = resultados
    .filter((r) => !r.ok)
    .map(
      (r) =>
        `### ${r.id} · ${r.categoria} · ${r.tipo}\n**Pergunta:** ${r.pergunta}\n\n` +
        (r.faltando.length ? `**Faltou:** ${r.faltando.map((g) => g.join(' / ')).join('; ')}\n\n` : '') +
        (r.proibidos.length ? `**Não devia dizer:** ${r.proibidos.join(', ')}\n\n` : '') +
        `> ${r.texto.replace(/\n/g, '\n> ')}\n`
    )
    .join('\n');

  const md =
    `# Teste comercial — ${nome}\n\n**${aprovadas}/${resultados.length} aprovadas**\n\n` +
    `| Tipo | Aprovadas |\n| --- | --- |\n${tabela(porTipo)}\n\n` +
    `| Categoria | Aprovadas |\n| --- | --- |\n${tabela(porCategoria)}\n\n## Falhas\n\n${falhas || 'Nenhuma 🎉'}\n`;
  console.log(`\n${nome}: ${aprovadas}/${resultados.length} aprovadas${sugeriram ? ` (+${sugeriram} com o assunto certo nas sugestões)` : ''}`);
  return { md, resultados };
}

// ─── Main ─────────────────────────────────────────────────────

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const modo = ['busca', 'offline', 'completo'].find((m) => process.argv.includes(m)) || 'offline';
  const casos = carregarCasos();
  const { md, resultados } = modo === 'busca' ? await modoBusca(casos) : await modoResposta(casos, modo);
  fs.mkdirSync(RESULTADOS, { recursive: true });
  const nome = ARQUIVO ? `${modo}-${ARQUIVO.replace('.json', '')}` : VALIDACAO ? `${modo}-validacao` : modo;
  fs.writeFileSync(path.join(RESULTADOS, `${nome}.md`), md);
  fs.writeFileSync(path.join(RESULTADOS, `${nome}.json`), JSON.stringify(resultados, null, 1));
  console.log(`Relatório: ${path.relative(ROOT, path.join(RESULTADOS, `${nome}.md`))}`);
}
