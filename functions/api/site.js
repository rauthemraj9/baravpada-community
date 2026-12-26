// Cloudflare Pages Function: Live Site Config API
// GET  /api/site -> returns shared site config from D1 (no-store)
// POST /api/site -> saves shared site config to D1 (requires x-mod-pin)

const DEFAULT_PIN = '7874';
const MAX_PAYLOAD_BYTES = 1800000; // ~1.8 MB safe ceiling for D1 TEXT row

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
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
  if (!env?.DB) {
    return json({ error: 'D1 database binding (DB) is not configured.' }, 500);
  }
  try {
    await ensureTable(env);
    const row = await env.DB.prepare(
      'SELECT data, updated_at FROM site_config WHERE id = 1'
    ).first();

    if (!row || !row.data) {
      return json({ data: null, updated_at: null });
    }
    return json({ data: JSON.parse(row.data), updated_at: row.updated_at });
  } catch (err) {
    return json({ error: 'Failed to load site config.', detail: String(err?.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env?.DB) {
    return json({ error: 'D1 database binding (DB) is not configured.' }, 500);
  }

  const pin = (request.headers.get('x-mod-pin') || '').trim();
  const expectedPin = (env.MOD_PIN || DEFAULT_PIN).trim();
  if (pin !== expectedPin) {
    return json({ error: 'Invalid Admin PIN.' }, 401);
  }

  try {
    const body = await request.json();
    const payload = body?.data;
    if (!payload || typeof payload !== 'object') {
      return json({ error: 'Invalid site data payload.' }, 400);
    }

    const serialized = JSON.stringify(payload);
    if (serialized.length > MAX_PAYLOAD_BYTES) {
      return json(
        { error: 'Total data is too large. Please delete old photos or use image links (URLs).' },
        413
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

    const saved = await env.DB.prepare(
      'SELECT updated_at FROM site_config WHERE id = 1'
    ).first();

    return json({
      ok: true,
      bytes: serialized.length,
      updated_at: saved?.updated_at || new Date().toISOString()
    });
  } catch (err) {
    return json({ error: 'Failed to save site config.', detail: String(err?.message || err) }, 500);
  }
}
