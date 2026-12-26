// Cloudflare Pages Function: Daily Peint (Peth) Taluka News Grabber
// GET /api/news -> returns today's cached Peint (Peth) taluka & village news (auto-refreshes daily)

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=1800'
    }
  });
}

async function ensureTable(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS news_cache (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      day TEXT NOT NULL,
      items TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

function parseRssItems(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null && items.length < 15) {
    const block = match[1];
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)?.[1] || '')
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]+>/g, '').trim();
    const link = (block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '').trim();
    const pubDate = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '').trim();
    const source = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || 'Local News').trim();
    if (title) items.push({ title, link, pubDate, source });
  }
  return items;
}

export async function onRequestGet({ env }) {
  if (!env?.DB) return json({ items: [] });

  try {
    await ensureTable(env);
    const today = new Date().toISOString().slice(0, 10);

    // Return cached news if already fetched today
    const cached = await env.DB.prepare('SELECT day, items, updated_at FROM news_cache WHERE id = 1').first();
    if (cached && cached.day === today) {
      return json({ day: cached.day, items: JSON.parse(cached.items || '[]'), cached: true });
    }

    // Fetch Google News RSS specifically for Peint (Peth) Taluka, Nashik (English + Marathi)
    const urls = [
      'https://news.google.com/rss/search?q=%22Peth+taluka%22+OR+%22Peint%22+Nashik&hl=en-IN&gl=IN&ceid=IN:en',
      'https://news.google.com/rss/search?q=%E0%A4%AA%E0%A5%87%E0%A4%A0+%E0%A4%A4%E0%A4%BE%E0%A4%B2%E0%A5%81%E0%A4%95%E0%A4%BE+%E0%A4%A8%E0%A4%BE%E0%A4%B6%E0%A4%BF%E0%A4%95&hl=mr&gl=IN&ceid=IN:mr'
    ];

    const rawItems = [];
    for (const u of urls) {
      try {
        const res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (res.ok) rawItems.push(...parseRssItems(await res.text()));
      } catch {}
    }

    // Deduplicate by title
    const seen = new Set();
    const unique = rawItems.filter((it) => {
      const key = it.title.toLowerCase().slice(0, 50);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 12);

    // Filter strictly to Peint (Peth) taluka & its villages
    const finalItems = unique.filter((it) => {
      const t = it.title.toLowerCase();
      return t.includes('peth') || t.includes('peint') || t.includes('पेठ') || t.includes('baravpada') || t.includes('बरवपाडा') || t.includes('nashik') || t.includes('नाशिक');
    }).slice(0, 6);

    const toStore = finalItems.length > 0 ? finalItems : unique.slice(0, 6);

    await env.DB.prepare(
      `INSERT INTO news_cache (id, day, items, updated_at)
       VALUES (1, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(id) DO UPDATE SET day = excluded.day, items = excluded.items, updated_at = CURRENT_TIMESTAMP`
    ).bind(today, JSON.stringify(toStore)).run();

    return json({ day: today, items: toStore, cached: false });
  } catch (err) {
    return json({ items: [], error: String(err?.message || err) });
  }
}
