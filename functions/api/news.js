// Cloudflare Pages Function: Guaranteed 4 Daily Marathi News Cards (Peint/Peth Taluka -> Nashik Farming fallback)
const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

const FALLBACK_MARATHI_NEWS = [
  {
    title: 'पेठ तालुक्यातील भात आणि नागली पिकांसाठी शेतकऱ्यांना महत्त्वाचा सल्ला',
    summary: 'पावसाचा अंदाज आणि जमिनीतील ओलावा लक्षात घेऊन खतांचे योग्य नियोजन करावे, अशी माहिती स्थानिक कृषी विभागाने दिली आहे. पीक संरक्षणासाठी सेंद्रिय औषधांचा वापर फायदेशीर ठरतो.',
    source: 'नाशिक कृषी माहिती'
  },
  {
    title: 'नाशिक जिल्ह्यात फळबाग आणि भाजीपाला लागवडीला चालना',
    summary: 'टोमॅटो, कांदा आणि इतर भाजीपाला पिकांसाठी आधुनिक ठिबक सिंचन पद्धतीचा अवलंब केल्यास पाण्याची बचत होते आणि उत्पादनात वाढ होते.',
    source: 'नाशिक शेतकरी बातम्या'
  },
  {
    title: 'पेठ व परिसरातील ग्रामीण रस्त्यांच्या देखभालीवर भर',
    summary: 'गावातील मुख्य रस्ते आणि जोडमार्गांची दुरुस्ती झाल्यास शेतीमाल बाजारपेठेत पोहोचवणे सोपे होते आणि दळणवळण सुधारते.',
    source: 'पेठ तालुका अपडेट'
  },
  {
    title: 'बारवपाडा आणि परिसरात स्वच्छता व पाणी बचतीचा संकल्प',
    summary: 'पावसाचे पाणी साठवून ठेवणे आणि पिण्याच्या पाण्याचा काटकसरीने वापर करणे यामुळे उन्हाळ्यात पाणी टंचाई टाळता येते.',
    source: 'बारवपाडा परिसर'
  }
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=1800' }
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
  while ((match = itemRegex.exec(xml)) !== null && items.length < 12) {
    const block = match[1];
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)?.[1] || '')
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]+>/g, '').trim();
    const source = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || 'स्थानिक बातम्या').trim();
    if (title) items.push({ title, source });
  }
  return items;
}

export async function onRequestGet({ env }) {
  try {
    if (env?.DB) {
      await ensureTable(env);
      const today = new Date().toISOString().slice(0, 10);
      const cached = await env.DB.prepare('SELECT day, items FROM news_cache WHERE id = 1').first();
      if (cached && cached.day === today) {
        const parsed = JSON.parse(cached.items || '[]');
        if (Array.isArray(parsed) && parsed.length === 4) {
          return json({ day: cached.day, items: parsed, cached: true });
        }
      }
    }

    const urls = [
      'https://news.google.com/rss/search?q=%E0%A4%AA%E0%A5%87%E0%A4%A0+%E0%A4%A4%E0%A4%BE%E0%A4%B2%E0%A5%81%E0%A4%95%E0%A4%BE+%E0%A4%A8%E0%A4%BE%E0%A4%B6%E0%A4%BF%E0%A4%95&hl=mr&gl=IN&ceid=IN:mr',
      'https://news.google.com/rss/search?q=%22Peth+taluka%22+OR+%22Peint%22+Nashik&hl=en-IN&gl=IN&ceid=IN:en',
      'https://news.google.com/rss/search?q=%E0%A4%A8%E0%A4%BE%E0%A4%B6%E0%A4%BF%E0%A4%95+%E0%A4%B6%E0%A5%87%E0%A4%A4%E0%A5%80+%E0%A4%AC%E0%A4%BE%E0%A4%A4%E0%A4%AE%E0%A5%8D%E0%A4%AF%E0%A4%BE&hl=mr&gl=IN&ceid=IN:mr'
    ];

    const raw = [];
    for (const u of urls) {
      try {
        const res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (res.ok) raw.push(...parseRssItems(await res.text()));
      } catch {}
    }

    let items = FALLBACK_MARATHI_NEWS;

    if (env?.AI && raw.length > 0) {
      const headlines = raw.slice(0, 10).map((r, i) => `${i + 1}. ${r.title} (${r.source})`).join('\n');
      const prompt = `खालील बातम्यांच्या मथळ्यांवरून फक्त पेठ (Peint) तालुका, पेठमधील गावे किंवा नाशिक शेतीशी संबंधित नेमक्या ४ बातम्या निवडा. प्रत्येक बातमी शुद्ध मराठी (देवनागरी) भाषेत लिहा. Baravpada हा शब्द नेहमी "बारवपाडा" असा लिहा. हिंग्लिश अजिबात वापरू नका.
फक्त JSON array द्या: [{"title":"...","summary":"२ वाक्यांत सविस्तर माहिती","source":"..."}]

बातम्या:
${headlines}`;
      try {
        const aiRes = await env.AI.run(MODEL, {
          messages: [
            { role: 'system', content: 'तुम्ही शुद्ध मराठी बातमी संपादक आहात. फक्त वैध JSON array द्या.' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 700
        });
        const text = String(aiRes?.response || '');
        const match = text.match(/\[[\s\S]*\]/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (Array.isArray(parsed) && parsed.length >= 4) {
            items = parsed.slice(0, 4).map((it) => ({
              title: String(it.title || '').trim(),
              summary: String(it.summary || '').trim(),
              source: String(it.source || 'पेठ तालुका बातम्या').trim()
            }));
          }
        }
      } catch {}
    }

    if (env?.DB) {
      const today = new Date().toISOString().slice(0, 10);
      await env.DB.prepare(
        `INSERT INTO news_cache (id, day, items, updated_at)
         VALUES (1, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(id) DO UPDATE SET day = excluded.day, items = excluded.items, updated_at = CURRENT_TIMESTAMP`
      ).bind(today, JSON.stringify(items)).run();
    }

    return json({ day: new Date().toISOString().slice(0, 10), items, cached: false });
  } catch {
    return json({ day: new Date().toISOString().slice(0, 10), items: FALLBACK_MARATHI_NEWS, cached: false });
  }
}
