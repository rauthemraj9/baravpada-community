// Cloudflare Pages Function: Moderator Community Alert API
const DEFAULT_PIN = '7874';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function ensureTables(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_tag TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'general',
      content TEXT NOT NULL,
      is_alert INTEGER NOT NULL DEFAULT 0,
      title TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      endpoint TEXT UNIQUE NOT NULL,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

export async function onRequestPost({ request, env }) {
  if (!env?.DB) return json({ error: 'D1 database binding (DB) missing.' }, 500);

  const pin = (request.headers.get('x-mod-pin') || '').trim();
  const expectedPin = (env.MOD_PIN || DEFAULT_PIN).trim();
  if (pin !== expectedPin) {
    return json({ error: 'Invalid Moderator PIN' }, 401);
  }

  try {
    await ensureTables(env);
    const body = await request.json();
    const title = String(body?.title || 'Community Alert').trim().slice(0, 80);
    const content = String(body?.content || '').trim().slice(0, 1000);

    if (!content) {
      return json({ error: 'Alert message is required.' }, 400);
    }

    const res = await env.DB.prepare(
      'INSERT INTO messages (sender_tag, topic, content, is_alert, title) VALUES (?, ?, ?, 1, ?)'
    )
      .bind('Community Alert', 'alerts', content, title)
      .run();

    const { results: subs } = await env.DB.prepare(
      'SELECT endpoint FROM subscriptions LIMIT 45'
    ).all();

    return json({
      ok: true,
      id: res.meta?.last_row_id,
      subscribersReady: (subs || []).length
    });
  } catch (err) {
    return json({ error: 'Failed to post alert.', detail: String(err?.message || err) }, 500);
  }
}
