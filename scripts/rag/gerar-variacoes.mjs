#!/usr/bin/env node
/**
 * gerar-variacoes.mjs — Gera, com o Gemini, muitas formas realistas de um
 * visitante perguntar cada item do FAQ comercial (aumento sintético de dados).
 *
 * Uso:  npm run rag:variacoes            (só gera o que falta; retoma de onde parou)
 *       npm run rag:variacoes -- --refazer id1,id2
 *
 * O resultado fica em knowledge/faq-variacoes.json (revisável) e entra no índice
 * do modo sem API via `npm run rag:index -- --offline`. A API só é usada aqui,
 * na preparação: na conversa, o modo sem API continua sem nenhuma chamada.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FAQ_FILE = path.join(ROOT, 'knowledge/faq-comercial.json');
const OUT_FILE = path.join(ROOT, 'knowledge/faq-variacoes.json');
const MODEL = 'gemini-flash-lite-latest';
const POR_ITEM = 40;
const PARALELO = 3;

function apiKey() {
  const env = fs.existsSync(path.join(ROOT, '.env.local')) ? fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8') : '';
  return (
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    env.match(/^\s*(?:GEMINI_API_KEY|VITE_GEMINI_API_KEY)\s*=\s*"?([^"\n]+)"?/m)?.[1]
  );
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

function prompt(item) {
  return `Você cria dados de teste para o chatbot comercial da Lector, uma plataforma brasileira de educação corporativa (LMS, webconferência, IA, rede social, gestão de talentos e documentos).

Quem conversa são visitantes que clicaram num anúncio: gestores de RH, T&D, donos de empresa, líderes de vendas, compliance.

Gere ${POR_ITEM} mensagens DIFERENTES que um visitante mandaria e cuja resposta correta é exatamente a resposta abaixo. Misture:
- perguntas curtas e diretas ("tem app?") e longas com contexto da empresa dele (segmento, tamanho, problema);
- português informal do Brasil, abreviações (vc, vcs, pq, qto, tb), sem acento às vezes, alguns erros de digitação leves;
- jeitos indiretos de perguntar, objeções e comparações, quando fizer sentido;
- sinônimos e palavras do dia a dia do cliente, não só as palavras da resposta.
Não gere mensagens sobre outros assuntos, nem que a resposta abaixo não responda.

Tema: ${item.titulo}
Exemplos de como perguntam: ${item.perguntas.slice(0, 8).join(' | ')}
Resposta correta:
"""${item.resposta}"""

Responda SOMENTE com um array JSON de strings.`;
}

async function gerar(item, key) {
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt(item) }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 1 },
        }),
      });
      if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
      const data = await res.json();
      const lista = JSON.parse(data.candidates[0].content.parts[0].text);
      return [...new Set(lista.filter((x) => typeof x === 'string').map((x) => x.trim()).filter(Boolean))];
    } catch (err) {
      const espera = err.status === 429 ? 30000 : 5000 * (tentativa + 1);
      console.warn(`  ${item.id}: ${err.message} — tentando de novo em ${espera / 1000}s`);
      await dormir(espera);
    }
  }
  return null;
}

async function main() {
  const key = apiKey();
  if (!key) throw new Error('Defina GEMINI_API_KEY no .env.local');
  const { itens } = JSON.parse(fs.readFileSync(FAQ_FILE, 'utf8'));
  const saida = fs.existsSync(OUT_FILE) ? JSON.parse(fs.readFileSync(OUT_FILE, 'utf8')) : { _leia: '', variacoes: {} };
  saida._leia =
    'Gerado por scripts/rag/gerar-variacoes.mjs (Gemini) a partir do FAQ comercial. Pode revisar e apagar linhas ruins. Entra no índice do modo sem API.';
  const refazer = (process.argv.find((a, i) => process.argv[i - 1] === '--refazer') || '').split(',').filter(Boolean);
  const fila = itens.filter((i) => !i.padrao && i.titulo && (!saida.variacoes[i.id] || refazer.includes(i.id)));
  console.log(`${fila.length} itens para gerar`);

  let feitos = 0;
  async function trabalhador() {
    while (fila.length) {
      const item = fila.shift();
      const lista = await gerar(item, key);
      if (lista) {
        saida.variacoes[item.id] = lista;
        fs.writeFileSync(OUT_FILE, JSON.stringify(saida, null, 1));
      }
      console.log(`  ${++feitos} ${item.id}: ${lista ? lista.length : 'falhou'}`);
    }
  }
  await Promise.all(Array.from({ length: PARALELO }, trabalhador));
  console.log(`Salvo em ${path.relative(ROOT, OUT_FILE)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
