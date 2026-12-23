export async function onRequestPost({ request, env }) {
  const pin = request.headers.get('x-mod-pin');
  const expectedPin = env.MOD_PIN || '1234';
  if (pin !== expectedPin) {
    return Response.json({ error: 'Invalid Moderator PIN' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = (body.title || 'Community Alert').trim().slice(0, 80);
    const content = (body.content || '').trim().slice(0, 1000);

    if (!content) {
      return Response.json(
        { error: 'Alert message is required.' },
        { status: 400 }
      );
    }

    const res = await env.DB.prepare(
      'INSERT INTO messages (sender_tag, topic, content, is_alert, title) VALUES (?, ?, ?, 1, ?)'
    )
      .bind('Community Alert', 'alerts', content, title)
      .run();

    // Keep under Cloudflare Free tier's 50 subrequest cap per invocation.
    const { results: subs } = await env.DB.prepare(
      'SELECT endpoint FROM subscriptions LIMIT 45'
    ).all();

    return Response.json({
      ok: true,
      id: res.meta.last_row_id,
      subscribersReady: subs.length
    });
  } catch {
    return Response.json({ error: 'Failed to post alert.' }, { status: 400 });
  }
}
