// Cloudflare Pages Function: Accurate Pure Marathi Translator AI
// POST /api/translate { texts: ["..."] } -> { translations: ["..."] }
const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env?.AI) return json({ error: 'AI binding missing' }, 500);
  try {
    const { texts } = await request.json();
    if (!Array.isArray(texts) || texts.length === 0) {
      return json({ translations: [] });
    }

    const clean = texts.slice(0, 40).map((t) => String(t || ''));
    const aiRes = await env.AI.run(MODEL, {
      messages: [
        {
          role: 'system',
          content: 'तुम्ही अचूक शुद्ध मराठी अनुवादक आहात. इंग्रजी मजकुराचे नैसर्गिक, शुद्ध मराठी (देवनागरी) भाषेत भाषांतर करा. "Baravpada" चे भाषांतर नेहमी "बारवपाडा" असे करा. हिंग्लिश अजिबात वापरू नका. फक्त मूळ JSON array च्याच क्रमाने भाषांतरित JSON array परत द्या.'
        },
        {
          role: 'user',
          content: JSON.stringify(clean)
        }
      ],
      max_tokens: 900
    });

    const raw = String(aiRes?.response || '');
    const match = raw.match(/\[[\s\S]*\]/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (Array.isArray(parsed) && parsed.length === clean.length) {
        return json({ translations: parsed.map((s) => String(s || '')) });
      }
    }
    return json({ translations: clean });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}
