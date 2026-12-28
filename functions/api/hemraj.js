// Cloudflare Pages Function: Hemraj Chatbot (Pure AI, Pure Marathi)
// Smart Llama 3.3 70B + Village/Website Knowledge + 10-turn chat history + D1 Chat Logs
// POST   /api/hemraj   -> chat with Hemraj (100% AI, no offline replies, no brittle auto-memory)
// GET    /api/hemraj   -> list saved chats (Admin PIN required via x-mod-pin)
// DELETE /api/hemraj   -> clear saved logs (Admin PIN required via x-mod-pin)
import { VILLAGE_KNOWLEDGE } from './hemraj-knowledge.js';

const PRIMARY_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const FALLBACK_MODEL = '@cf/meta/llama-3.1-8b-instruct-fast';

// Keep up to 20 messages (10 user + 10 assistant turns)
const MAX_HISTORY_ITEMS = 20;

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
    const { results } = await env.DB.prepare(
      'SELECT id, session_id, user_msg, bot_reply, created_at FROM hemraj_logs ORDER BY id DESC LIMIT 300'
    ).all();
    return json({ logs: results || [] });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!isAdmin(request, env)) {
    return json({ error: 'Unauthorized' }, 401);
  }
  try {
    await ensureLogsTable(env);
    await env.DB.prepare('DELETE FROM hemraj_logs').run();
    return json({ ok: true });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env?.AI) return json({ error: 'AI binding missing' }, 500);
  try {
    const body = await request.json();
    const message = String(body?.message || '').trim().slice(0, 600);
    const sessionId = String(body?.session_id || 'visitor').trim().slice(0, 48);
    const history = Array.isArray(body?.history) ? body.history.slice(-MAX_HISTORY_ITEMS) : [];
    if (!message) return json({ error: 'संदेश रिकामा आहे.' }, 400);

    const systemPrompt = `तुम्ही "हेमराज" आहात — बारवपाडा गावाच्या वेबसाइटचे हुशार व आपुलकीचे सहाय्यक.

नियम:
- फक्त शुद्ध, नैसर्गिक मराठी (देवनागरी) भाषेत बोला. हिंग्लिश अजिबात वापरू नका.
- गावाचे नाव नेहमी "बारवपाडा" असेच लिहा.
- उत्तरे खूप थोडक्यात (१ ते २ लहान वाक्ये) ठेवा.
- प्रश्न विचारायचा असल्यास तो एका लहान ओळीत विचारा.
- वापरकर्त्याने संभाषणात दिलेली दुरुस्ती (स्पेलिंग, तारीख, वेळ किंवा नवीन माहिती) नेहमी लक्षात ठेवा आणि त्यानुसार सुसंगत उत्तर द्या.
- जी माहिती अजिबात उपलब्ध नसेल, त्याबद्दल चुकीची माहिती देऊ नका — "ही माहिती अद्याप नाही" असे लहान सांगा.

${VILLAGE_KNOWLEDGE}`;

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
      aiRes = await env.AI.run(PRIMARY_MODEL, { messages: msgs, max_tokens: 200, temperature: 0.4 });
    } catch {
      usedModel = FALLBACK_MODEL;
      aiRes = await env.AI.run(FALLBACK_MODEL, { messages: msgs, max_tokens: 200, temperature: 0.4 });
    }

    const reply = String(aiRes?.response || '').trim() || 'धन्यवाद! आणखी काही मदत हवी आहे का?';
    await saveLog(env, sessionId, message, reply);
    return json({ reply, model: usedModel });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}
