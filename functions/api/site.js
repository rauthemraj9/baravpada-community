// Cloudflare Pages Function: Live Site Config (Hero, Images, Updates, Key Places)
// Uses existing D1 database (env.DB) — auto-creates site_config table on first use.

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
    const row = await env.DB.prepare(
      'SELECT data, updated_at FROM site_config WHERE id = 1'
    ).first();

    if (!row) {
      return Response.json({ data: null });
    }
    return Response.json({
      data: JSON.parse(row.data),
      updated_at: row.updated_at
    });
  } catch (err) {
    return Response.json(
      { error: 'Failed to load site config.', detail: String(err?.message || err) },
      { status: 500 }
    );
  }
}

export async function onRequestPost({ request, env }) {
  const pin = request.headers.get('x-mod-pin');
  const expectedPin = env.MOD_PIN || '7874';
  if (pin !== expectedPin) {
    return Response.json({ error: 'Unauthorized: invalid Admin PIN.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const payload = body?.data;
    if (!payload || typeof payload !== 'object') {
      return Response.json({ error: 'Invalid site data.' }, { status: 400 });
    }

    const serialized = JSON.stringify(payload);
    if (serialized.length > 1500000) {
      return Response.json(
        { error: 'Site data is too large. Use image URLs or smaller photos.' },
        { status: 413 }
      );
    }

    await ensureTable(env);
    await env.DB.prepare(
      `INSERT INTO site_config (id, data, updated_at)
       VALUES (1, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(id) DO UPDATE SET
         data = excluded.data,
         updated_at = CURRENT_TIMESTAMP`
    )
      .bind(serialized)
      .run();

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { error: 'Failed to save site config.', detail: String(err?.message || err) },
      { status: 500 }
    );
  }
}
