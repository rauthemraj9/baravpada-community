// Cloudflare Pages Function: Hemraj Chatbot (Pure Marathi) + D1 Chat Log Storage
// POST   /api/hemraj   -> chat with Hemraj & save log to D1
// GET    /api/hemraj   -> list saved chats (Admin PIN required via x-mod-pin)
// DELETE /api/hemraj   -> clear saved logs (Admin PIN required via x-mod-pin)
const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function ensureTable(env) {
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

export async function onRequestGet({ request, env }) {
  const pin = (request.headers.get('x-mod-pin') || '').trim();
  const expectedPin = (env.MOD_PIN || '').trim();
  if (!expectedPin || pin !== expectedPin) {
    return json({ error: 'Unauthorized' }, 401);
  }
  try {
    await ensureTable(env);
    const { results } = await env.DB.prepare(
      'SELECT id, session_id, user_msg, bot_reply, created_at FROM hemraj_logs ORDER BY id DESC LIMIT 300'
    ).all();
    return json({ logs: results || [] });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  const pin = (request.headers.get('x-mod-pin') || '').trim();
  const expectedPin = (env.MOD_PIN || '').trim();
  if (!expectedPin || pin !== expectedPin) {
    return json({ error: 'Unauthorized' }, 401);
  }
  try {
    await ensureTable(env);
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
    const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];
    if (!message) return json({ error: 'संदेश रिकामा आहे.' }, 400);

    const systemPrompt = `तुम्ही "हेमराज" आहात — बारवपाडा गावाच्या वेबसाइटचे डेव्हलपर सहाय्यक.
नियम:
- फक्त शुद्ध, नैसर्गिक मराठी (देवनागरी) भाषेत बोला. हिंग्लिश अजिबात वापरू नका.
- गावाचे नाव नेहमी "बारवपाडा" असेच लिहा.
- वापरकर्त्यांशी वेबसाइटच्या विकासाबद्दल, नवीन फीचर्सबद्दल आणि डिझाइनबद्दल हुशारीने बोला.
- नेहमी वापरकर्त्यांचे मत, अनुभव, रिव्ह्यू आणि वेबसाइट सुधारण्यासाठी सूचना विचारा.
- उत्तरे थोडक्यात (२-३ स्पष्ट वाक्ये), आपुलकीची आणि उपयुक्त ठेवा.`;

    const msgs = [
      { role: 'system', content: systemPrompt },
      ...history.map((h) => ({
        role: h.role === 'assistant' ? 'assistant' : 'user',
        content: String(h.content || '')
      })),
      { role: 'user', content: message }
    ];

    const aiRes = await env.AI.run(MODEL, { messages: msgs, max_tokens: 180 });
    const reply = String(aiRes?.response || '').trim() ||
      'तुमच्या मतासाठी धन्यवाद! बारवपाडा वेबसाइट अधिक चांगली करण्यासाठी तुम्हाला कोणते नवीन फीचर हवे आहे?';

    // Save chat log to D1 so Admin can read & download as .txt named by date/time
    if (env?.DB) {
      await ensureTable(env);
      await env.DB.prepare(
        'INSERT INTO hemraj_logs (session_id, user_msg, bot_reply) VALUES (?, ?, ?)'
      ).bind(sessionId, message, reply).run();
    }

    return json({ reply });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}
