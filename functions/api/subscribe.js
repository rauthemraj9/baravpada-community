// Cloudflare Pages Function: Web Push Subscription API
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function ensureTable(env) {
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
  try {
    await ensureTable(env);
    const sub = await request.json();
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      return json({ error: 'Invalid subscription object.' }, 400);
    }

    await env.DB.prepare(
      `INSERT INTO subscriptions (endpoint, p256dh, auth)
       VALUES (?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET
         p256dh = excluded.p256dh,
         auth = excluded.auth`
    )
      .bind(sub.endpoint, sub.keys.p256dh, sub.keys.auth)
      .run();

    return json({ ok: true });
  } catch (err) {
    return json({ error: 'Failed to save subscription.', detail: String(err?.message || err) }, 400);
  }
}
