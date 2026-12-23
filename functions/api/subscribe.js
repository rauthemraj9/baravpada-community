export async function onRequestPost({ request, env }) {
  try {
    const sub = await request.json();
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      return Response.json(
        { error: 'Invalid subscription object.' },
        { status: 400 }
      );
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

    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { error: 'Failed to save subscription.' },
      { status: 400 }
    );
  }
}
