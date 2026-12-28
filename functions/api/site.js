// Lightweight Live Site Config API (text + image URLs only — ultra-fast)

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

async function ensureTable(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS site_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

export async function onRequestGet({ env }) {
  try {
    await ensureTable(env);
    const row = await env.DB.prepare('SELECT data FROM site_config WHERE id = 1').first();
    return json({ data: row ? JSON.parse(row.data) : null });
  } catch (err) {
    return json({ error: 'Failed to load site config.' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const pin = (request.headers.get('x-mod-pin') || '').trim();
  const expectedPin = (env.MOD_PIN || '').trim();
  if (!expectedPin || pin !== expectedPin) {
    return json({ error: 'Invalid Admin PIN.' }, 401);
  }
  try {
    const { data } = await request.json();
    if (!data || typeof data !== 'object') {
      return json({ error: 'Invalid data.' }, 400);
    }
    const serialized = JSON.stringify(data);
    if (serialized.length > 100000) {
      return json({ error: 'Data too large. Use image URLs only.' }, 413);
    }
    await ensureTable(env);
    await env.DB.prepare(
      `INSERT INTO site_config (id, data, updated_at)
       VALUES (1, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`
    ).bind(serialized).run();
    return json({ ok: true });
  } catch (err) {
    return json({ error: 'Failed to save site config.' }, 500);
  }
}
