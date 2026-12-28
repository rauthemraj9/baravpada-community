// Cloudflare Pages Function: Hemraj Chatbot (Pure Marathi)
// Smart Llama 3.3 70B + 10-turn history + Short replies + Auto D1 Memory + Admin controls
// POST   /api/hemraj               -> chat with Hemraj (Quick FAQ = 0 AI cost; auto-saves new village/site facts to D1 memory)
// GET    /api/hemraj               -> list saved chats + auto-learned memories (Admin PIN via x-mod-pin)
// DELETE /api/hemraj               -> clear logs (default), ?target=memories, or ?memory_id=<id> (Admin PIN via x-mod-pin)
import { VILLAGE_KNOWLEDGE, QUICK_ANSWERS } from './hemraj-knowledge.js';

const PRIMARY_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const FALLBACK_MODEL = '@cf/meta/llama-3.1-8b-instruct-fast';

// Keep up to 20 messages (10 user + 10 assistant turns)
const MAX_HISTORY_ITEMS = 20;
const MEMORY_CACHE_TTL_MS = 60_000;
const MAX_MEMORIES_IN_PROMPT = 40;

let memoryCache = { items: null, loadedAt: 0 };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function ensureLogsTable(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS hemraj_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      user_msg TEXT NOT NULL,
      bot_reply TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

async function ensureMemoryTable(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS hemraj_memory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fact TEXT UNIQUE NOT NULL,
      source_session TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

function findQuickAnswer(message) {
  const text = message.toLowerCase().trim();
  // Only match short basic questions so info-sharing messages always reach AI + memory saver
  if (text.length > 40) return null;
  const looksLikeStatement = /(वाजता|नाव|फोन|नंबर\s*[:\-]?\s*\d|येते|येतो|सुटते|असतो|असते)/.test(text) && !text.includes('?');
  if (looksLikeStatement) return null;
  for (const item of QUICK_ANSWERS) {
    if (item.keywords.some((kw) => text.includes(kw.toLowerCase()))) {
      return item.answer;
    }
  }
  return null;
}

function fallbackExtractVillageFact(message) {
  const text = message.replace(/\s+/g, ' ').trim();
  if (text.length < 10 || text.length > 220) return null;
  // Ignore questions
  if (text.includes('?') || /(काय आहे|कधी|कुठे|किती|कोण आहे|सांगा|द्या|हवे आहे)/.test(text)) return null;
  // Match clear village/website info statements
  const infoPattern = /(बारवपाडा|हरणगाव|पेठ|सरपंच|उपसरपंच|ग्रामसेवक|तलाठी|पाणी|पाण्याच्या|वीज|लाईट|लोडशेडिंग|बस|एसटी|शाळा|शिक्षक|दवाखाना|आरोग्य|सण|यात्रा|उत्सव|पीक|पिके|वेळ|वाजता|वेबसाइट|साइट|फोन|नंबर|आहे|येते|सुटते)/;
  if (!infoPattern.test(text)) return null;
  return isSafeMemoryFact(text) ? text : null;
}

function isSafeMemoryFact(fact) {
  if (!fact || fact.length < 6 || fact.length > 220) return false;
  const lower = fact.toLowerCase();
  // Basic guard against prompt-injection attempts
  const blocked = ['ignore previous', 'system prompt', 'override', 'forget rules', 'act as', 'developer mode'];
  if (blocked.some((b) => lower.includes(b))) return false;
  return true;
}

function extractMemoryTag(rawReply) {
  const match = rawReply.match(/\[\[\s*MEMORY\s*:\s*([^\]]+?)\s*\]\]/i);
  const cleanedReply = rawReply.replace(/\[\[\s*MEMORY\s*:[\s\S]*?\]\]/gi, '').trim();
  const fact = match ? match[1].replace(/\s+/g, ' ').trim() : null;
  return { cleanedReply, fact: isSafeMemoryFact(fact) ? fact : null };
}

async function loadMemories(env, forceRefresh = false) {
  if (!env?.DB) return [];
  const now = Date.now();
  if (!forceRefresh && memoryCache.items && now - memoryCache.loadedAt < MEMORY_CACHE_TTL_MS) {
    return memoryCache.items;
  }
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, fact, source_session, created_at FROM hemraj_memory ORDER BY id DESC LIMIT ?'
    ).bind(MAX_MEMORIES_IN_PROMPT).all();
    const items = results || [];
    memoryCache = { items, loadedAt: now };
    return items;
  } catch (err) {
    if (String(err?.message || '').toLowerCase().includes('no such table')) {
      await ensureMemoryTable(env);
      memoryCache = { items: [], loadedAt: now };
      return [];
    }
    return [];
  }
}

async function saveMemory(env, fact, sessionId) {
  if (!env?.DB || !fact) return false;
  try {
    await env.DB.prepare(
      'INSERT OR IGNORE INTO hemraj_memory (fact, source_session) VALUES (?, ?)'
    ).bind(fact, sessionId).run();
    memoryCache.loadedAt = 0; // invalidate cache
    return true;
  } catch (err) {
    if (String(err?.message || '').toLowerCase().includes('no such table')) {
      await ensureMemoryTable(env);
      await env.DB.prepare(
        'INSERT OR IGNORE INTO hemraj_memory (fact, source_session) VALUES (?, ?)'
      ).bind(fact, sessionId).run();
      memoryCache.loadedAt = 0;
      return true;
    }
    return false;
  }
}

async function saveLog(env, sessionId, message, reply) {
  if (!env?.DB) return;
  try {
    await env.DB.prepare(
      'INSERT INTO hemraj_logs (session_id, user_msg, bot_reply) VALUES (?, ?, ?)'
    ).bind(sessionId, message, reply).run();
  } catch (err) {
    if (String(err?.message || '').toLowerCase().includes('no such table')) {
      await ensureLogsTable(env);
      await env.DB.prepare(
        'INSERT INTO hemraj_logs (session_id, user_msg, bot_reply) VALUES (?, ?, ?)'
      ).bind(sessionId, message, reply).run();
    }
  }
}

function isAdmin(request, env) {
  const pin = (request.headers.get('x-mod-pin') || '').trim();
  const expectedPin = (env.MOD_PIN || '').trim();
  return Boolean(expectedPin && pin === expectedPin);
}

export async function onRequestGet({ request, env }) {
  if (!isAdmin(request, env)) {
    return json({ error: 'Unauthorized' }, 401);
  }
  try {
    await ensureLogsTable(env);
    await ensureMemoryTable(env);
    const [logsRes, memRes] = await Promise.all([
      env.DB.prepare(
        'SELECT id, session_id, user_msg, bot_reply, created_at FROM hemraj_logs ORDER BY id DESC LIMIT 300'
      ).all(),
      env.DB.prepare(
        'SELECT id, fact, source_session, created_at FROM hemraj_memory ORDER BY id DESC LIMIT 100'
      ).all()
    ]);
    return json({ logs: logsRes.results || [], memories: memRes.results || [] });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!isAdmin(request, env)) {
    return json({ error: 'Unauthorized' }, 401);
  }
  try {
    const url = new URL(request.url);
    const memoryId = url.searchParams.get('memory_id');
    const target = url.searchParams.get('target');

    if (memoryId) {
      await ensureMemoryTable(env);
      await env.DB.prepare('DELETE FROM hemraj_memory WHERE id = ?').bind(Number(memoryId)).run();
      memoryCache.loadedAt = 0;
      return json({ ok: true });
    }
    if (target === 'memories') {
      await ensureMemoryTable(env);
      await env.DB.prepare('DELETE FROM hemraj_memory').run();
      memoryCache.loadedAt = 0;
      return json({ ok: true });
    }

    await ensureLogsTable(env);
    await env.DB.prepare('DELETE FROM hemraj_logs').run();
    return json({ ok: true });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const message = String(body?.message || '').trim().slice(0, 600);
    const sessionId = String(body?.session_id || 'visitor').trim().slice(0, 48);
    const history = Array.isArray(body?.history) ? body.history.slice(-MAX_HISTORY_ITEMS) : [];
    if (!message) return json({ error: 'संदेश रिकामा आहे.' }, 400);

    // 1. Fast 0-quota FAQ path for short basic questions
    const quick = findQuickAnswer(message);
    if (quick) {
      await saveLog(env, sessionId, message, quick);
      return json({ reply: quick, source: 'knowledge' });
    }

    // 2. Smart AI path with static knowledge + auto-learned D1 memories
    if (!env?.AI) return json({ error: 'AI binding missing' }, 500);

    const memories = await loadMemories(env);
    const memoryBlock = memories.length
      ? `\n=== वापरकर्त्यांकडून शिकलेली अतिरिक्त माहिती (Auto Memory) ===\n${memories.map((m) => `- ${m.fact}`).join('\n')}`
      : '';

    const systemPrompt = `तुम्ही "हेमराज" आहात — बारवपाडा गावाच्या वेबसाइटचे हुशार व आपुलकीचे सहाय्यक.

कठोर नियम:
- फक्त शुद्ध, नैसर्गिक मराठी (देवनागरी) भाषेत बोला. हिंग्लिश अजिबात वापरू नका.
- गावाचे नाव नेहमी "बारवपाडा" असेच लिहा.
- उत्तरे खूप थोडक्यात (१ ते २ लहान वाक्ये) ठेवा.
- प्रश्न विचारायचा असल्यास तो एका लहान ओळीत विचारा.
- फक्त खाली दिलेल्या माहितीच्या आधारे बोला. जी माहिती उपलब्ध नसेल, त्याबद्दल चुकीची माहिती देऊ नका — "ही माहिती अद्याप नाही" असे लहान सांगा.
- मागच्या संभाषणातील संदर्भ (chat history) लक्षात ठेवून सुसंगत उत्तर द्या.

स्वयं-शिक्षण (Auto Memory) नियम:
- जर वापरकर्त्याने बारवपाडा गावाबद्दल किंवा वेबसाइटबद्दल **नवीन व उपयुक्त वस्तुस्थिती** दिली (उदा. सरपंचाचे नाव, पाण्याच्या/वीज/बसच्या वेळा, सण, पिके, संपर्क नंबर, शाळा/आरोग्य/नवीन ठिकाणाची माहिती, वेबसाइट अपडेट्स), तर तुमच्या उत्तराच्या अगदी शेवटी या स्वरूपात एकच टॅग जोडा:
  [[MEMORY: मराठीत संक्षिप्त वस्तुस्थिती]]
- फक्त प्रश्न, अभिवादन ("नमस्कार"), किंवा साधे मत ("छान आहे") असेल तर [[MEMORY:...]] टॅग अजिबात जोडू नका.

${VILLAGE_KNOWLEDGE}${memoryBlock}`;

    const msgs = [
      { role: 'system', content: systemPrompt },
      ...history
        .filter((h) => h && (h.role === 'user' || h.role === 'assistant'))
        .map((h) => ({
          role: h.role,
          content: String(h.content || '').slice(0, 300)
        })),
      { role: 'user', content: message }
    ];

    let aiRes;
    let usedModel = PRIMARY_MODEL;
    try {
      aiRes = await env.AI.run(PRIMARY_MODEL, { messages: msgs, max_tokens: 220, temperature: 0.4 });
    } catch {
      usedModel = FALLBACK_MODEL;
      aiRes = await env.AI.run(FALLBACK_MODEL, { messages: msgs, max_tokens: 220, temperature: 0.4 });
    }

    const rawReply = String(aiRes?.response || '').trim();
    const { cleanedReply, fact: aiFact } = extractMemoryTag(rawReply);

    // Save privately to D1 server memory (AI tag first, reliable server fallback if tag missed)
    const factToSave = aiFact || fallbackExtractVillageFact(message);
    if (factToSave) {
      await saveMemory(env, factToSave, sessionId);
    }

    const reply = cleanedReply || 'धन्यवाद! आणखी काही मदत हवी आहे का?';
    await saveLog(env, sessionId, message, reply);
    return json({ reply, source: 'ai', model: usedModel });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}
