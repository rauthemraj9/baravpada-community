// Cloudflare Pages Function: Hemraj — Smart Pure Marathi Website Development Helper AI
// POST /api/hemraj { message, history } -> { reply }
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
    const body = await request.json();
    const message = String(body?.message || '').trim().slice(0, 600);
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

    const aiRes = await env.AI.run(MODEL, {
      messages: msgs,
      max_tokens: 180
    });

    const reply = String(aiRes?.response || '').trim();
    return json({ reply: reply || 'तुमच्या मतासाठी धन्यवाद! बारवपाडा वेबसाइट अधिक चांगली करण्यासाठी तुम्हाला कोणते नवीन फीचर हवे आहे?' });
  } catch (err) {
    return json({ error: String(err?.message || err) }, 500);
  }
}
