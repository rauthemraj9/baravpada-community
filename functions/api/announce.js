// Cloudflare Pages Function: Moderator Community Alert API (with real Web Push via VAPID)
const VAPID_PUBLIC_KEY = 'BMGGAXkkSd-5grTWbPmTEebcNH3-pkfXxD9Xq1_6YkFKCm1bqYJc4mBeqc_H-mUhvyCIoGAvb4he-BnEfEacDas';
const VAPID_SUBJECT = 'mailto:admin@baravpada.pages.dev';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function base64UrlToBytes(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function derToRawSig(sigBytes) {
  // Web Crypto ECDSA in Workers returns IEEE P1363 raw 64-byte (r||s) directly,
  // but keep a guard just in case DER is ever returned.
  if (sigBytes.length === 64) return sigBytes;
  let offset = 2;
  if (sigBytes[1] & 0x80) offset += sigBytes[1] & 0x7f;
  const rLen = sigBytes[offset + 1];
  const r = sigBytes.slice(offset + 2, offset + 2 + rLen);
  offset = offset + 2 + rLen;
  const sLen = sigBytes[offset + 1];
  const s = sigBytes.slice(offset + 2, offset + 2 + sLen);
  const out = new Uint8Array(64);
  out.set(r.slice(-32), 32 - Math.min(r.length, 32));
  out.set(s.slice(-32), 64 - Math.min(s.length, 32));
  return out;
}

async function importVapidKey(publicKeyB64Url, privateKeyB64Url) {
  const pub = base64UrlToBytes(publicKeyB64Url);
  const x = bytesToBase64Url(pub.slice(1, 33));
  const y = bytesToBase64Url(pub.slice(33, 65));
  return crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', x, y, d: privateKeyB64Url },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
}

async function createVapidAuth(endpoint, publicKey, privateKey) {
  const url = new URL(endpoint);
  const header = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const payload = bytesToBase64Url(
    new TextEncoder().encode(JSON.stringify({ aud: url.origin, exp, sub: VAPID_SUBJECT }))
  );
  const unsigned = `${header}.${payload}`;
  const key = await importVapidKey(publicKey, privateKey);
  const sig = new Uint8Array(
    await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(unsigned))
  );
  const jwt = `${unsigned}.${bytesToBase64Url(derToRawSig(sig))}`;
  return `vapid t=${jwt}, k=${publicKey}`;
}

async function sendWebPush(sub, publicKey, privateKey) {
  const auth = await createVapidAuth(sub.endpoint, publicKey, privateKey);
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: auth,
      TTL: '86400',
      'Content-Length': '0'
    }
  });
  return res.status;
}

async function ensureTables(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_tag TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'general',
      content TEXT NOT NULL,
      is_alert INTEGER NOT NULL DEFAULT 0,
      title TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      endpoint TEXT UNIQUE NOT NULL,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

export async function onRequestPost({ request, env }) {
  if (!env?.DB) return json({ error: 'D1 database binding (DB) missing.' }, 500);

  const pin = (request.headers.get('x-mod-pin') || '').trim();
  const expectedPin = (env.MOD_PIN || '').trim();
  if (!expectedPin || pin !== expectedPin) {
    return json({ error: 'Invalid Moderator PIN' }, 401);
  }

  try {
    await ensureTables(env);
    const body = await request.json();
    const title = String(body?.title || 'Community Alert').trim().slice(0, 80);
    const content = String(body?.content || '').trim().slice(0, 1000);

    if (!content) {
      return json({ error: 'Alert message is required.' }, 400);
    }

    const res = await env.DB.prepare(
      'INSERT INTO messages (sender_tag, topic, content, is_alert, title) VALUES (?, ?, ?, 1, ?)'
    )
      .bind('Community Alert', 'alerts', content, title)
      .run();

    const { results: subs } = await env.DB.prepare(
      'SELECT endpoint, p256dh, auth FROM subscriptions LIMIT 45'
    ).all();

    const list = subs || [];
    let sent = 0;
    let failed = 0;
    let removed = 0;
    const privKey = (env.VAPID_PRIVATE_KEY || '').trim();
    const pubKey = (env.VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY).trim();

    if (privKey && list.length > 0) {
      const outcomes = await Promise.allSettled(
        list.map((s) => sendWebPush(s, pubKey, privKey))
      );
      for (let i = 0; i < outcomes.length; i++) {
        const o = outcomes[i];
        if (o.status === 'fulfilled' && o.value >= 200 && o.value < 300) {
          sent++;
        } else if (o.status === 'fulfilled' && (o.value === 404 || o.value === 410)) {
          removed++;
          await env.DB.prepare('DELETE FROM subscriptions WHERE endpoint = ?')
            .bind(list[i].endpoint)
            .run();
        } else {
          failed++;
        }
      }
    }

    return json({
      ok: true,
      id: res.meta?.last_row_id,
      subscribersReady: list.length,
      sent,
      failed,
      removed
    });
  } catch (err) {
    return json({ error: 'Failed to post alert.', detail: String(err?.message || err) }, 500);
  }
}
