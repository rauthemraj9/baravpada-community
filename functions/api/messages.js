export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const since = parseInt(url.searchParams.get('since') || '0', 10);
  const topic = url.searchParams.get('topic') || 'all';

  let query =
    'SELECT id, sender_tag, topic, content, is_alert, title, created_at FROM messages WHERE id > ?';
  const params = [since];

  if (topic && topic !== 'all') {
    query += ' AND topic = ?';
    params.push(topic);
  }
  query += ' ORDER BY id ASC LIMIT 100';

  const { results } = await env.DB.prepare(query).bind(...params).all();
  return Response.json({ messages: results });
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const content = (body.content || '').trim();
    const senderTag = (body.sender_tag || 'Villager').slice(0, 24);
    const allowedTopics = ['general', 'water_roads', 'electricity', 'alerts'];
    const topic = allowedTopics.includes(body.topic) ? body.topic : 'general';

    if (!content || content.length > 1000) {
      return Response.json(
        { error: 'Message must be between 1 and 1000 characters.' },
        { status: 400 }
      );
    }

    const result = await env.DB.prepare(
      'INSERT INTO messages (sender_tag, topic, content, is_alert) VALUES (?, ?, ?, 0)'
    )
      .bind(senderTag, topic, content)
      .run();

    return Response.json({ ok: true, id: result.meta.last_row_id });
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }
}

export async function onRequestDelete({ request, env }) {
  const pin = request.headers.get('x-mod-pin');
  const expectedPin = env.MOD_PIN || '1234';
  if (pin !== expectedPin) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const id = parseInt(url.searchParams.get('id') || '0', 10);
  if (!id) {
    return Response.json({ error: 'Missing message id' }, { status: 400 });
  }

  await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
  return Response.json({ ok: true });
}
