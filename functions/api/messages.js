// Cloudflare Pages Function: Anonymous Community Messages API
// GET    /api/messages?since=0&topic=general
// POST   /api/messages
// DELETE /api/messages?id=123            (Mod PIN or owner x-sender-tag)
// DELETE /api/messages?topic=X&clear=1   (Mod PIN only)

const DEFAULT_PIN = '7874';
const ALLOWED_TOPICS = ['general', 'water_roads', 'electricity', 'alerts'];

const BLOCKED_EN_ROMAN = [
  'fuck', 'fucking', 'fucker', 'fucked', 'shit', 'bitch', 'bastard', 'asshole',
  'dick', 'pussy', 'cunt', 'whore', 'slut', 'motherfucker', 'mf', 'idiot', 'moron',
  'dumbass', 'jackass', 'bullshit',
  'chutiya', 'chutia', 'chutiyapa', 'choot', 'chut', 'lund', 'loda', 'lauda', 'laude',
  'madarchod', 'madarchot', 'maderchod', 'mc', 'behenchod', 'bhenchod', 'bhenchot', 'bc',
  'bhosdi', 'bhosdike', 'bhosdiwala', 'bhosdiwale', 'bhosda', 'bsdk',
  'gaand', 'gand', 'gaandu', 'gandu', 'gandit', 'gandmara', 'randi', 'randibaaz',
  'harami', 'haramkhor', 'kamina', 'kamine', 'kutta', 'kutte', 'kutiya',
  'saala', 'sala', 'saale', 'ullu', 'nalayak', 'bewakoof', 'gadha', 'suvar',
  'teri maa', 'maa ki', 'behen ki', 'bhen ki',
  'zav', 'zava', 'zavya', 'zavadya', 'zavli', 'zhav', 'zhava', 'zhavya', 'zhavadya', 'zhavli',
  'aai zhav', 'aai zav', 'aaizhav', 'aaizav', 'aai zhavli', 'aai zavli', 'aai ghal', 'aaighal',
  'yedzava', 'yedzhava', 'yedzavya', 'yedzhavya', 'vedzava', 'vedzhava',
  'lavda', 'lavde', 'lavdya', 'lavdyano', 'chinal', 'chinaal',
  'kutriya', 'kutrya', 'dukkar', 'gadhav', 'bhadya', 'bhadkhau', 'sheput',
  'maushichi', 'maushicha', 'tujhi aai', 'tujhya aai', 'bapacha', 'rakshas', 'badmash'
];

const BLOCKED_DEVANAGARI = [
  'चूतिया', 'चूत्या', 'चूतीया', 'मादरचोद', 'बहनचोद', 'भोसडी', 'भोसडीके',
  'भोसडा', 'गांडू', 'रांडी', 'हरामी', 'कमीना', 'कमीने', 'कुत्ता', 'कुत्र्या',
  'साला', 'चिनाल', 'लवडा', 'लवडे', 'झव्या', 'झव', 'आईझवा', 'गाढव', 'डुक्कर',
  'नालायक', 'बेवकूफ', 'रांड', 'मादरचोत'
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

async function ensureTable(env) {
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
}

function containsAbusiveWord(text) {
  if (!text) return false;
  for (const word of BLOCKED_DEVANAGARI) {
    if (text.includes(word)) return true;
  }
  const normalized = text
    .toLowerCase()
    .replace(/[@4]/g, 'a')
    .replace(/[1!]/g, 'i')
    .replace(/[0]/g, 'o')
    .replace(/[3]/g, 'e')
    .replace(/[$5]/g, 's')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = normalized.split(' ');
  for (const bad of BLOCKED_EN_ROMAN) {
    if (bad.includes(' ')) {
      if (normalized.includes(bad)) return true;
    } else if (words.includes(bad)) {
      return true;
    }
  }
  return false;
}

export async function onRequestGet({ request, env }) {
  if (!env?.DB) return json({ error: 'D1 database binding (DB) missing.' }, 500);
  try {
    await ensureTable(env);
    const url = new URL(request.url);
    const since = Math.max(0, parseInt(url.searchParams.get('since') || '0', 10) || 0);
    const topic = url.searchParams.get('topic') || 'all';

    let query =
      'SELECT id, sender_tag, topic, content, is_alert, title, created_at FROM messages WHERE id > ?';
    const params = [since];

    if (topic && topic !== 'all' && ALLOWED_TOPICS.includes(topic)) {
      query += ' AND topic = ?';
      params.push(topic);
    }
    query += ' ORDER BY id ASC LIMIT 120';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return json({ messages: results || [] });
  } catch (err) {
    return json({ error: 'Failed to load messages.', detail: String(err?.message || err) }, 500);
  }
}

async function maybeAiVillagerReply(env, topic, userMessage, userTag) {
  if (!env?.AI) return null;
  try {
    // Respect Admin ON/OFF toggle stored in site_config
    const cfgRow = await env.DB.prepare('SELECT data FROM site_config WHERE id = 1').first();
    if (!cfgRow?.data) return null;
    const cfg = JSON.parse(cfgRow.data);
    if (!cfg.aiEnabled) return null;

    // Skip alerts room so only moderator posts official alerts
    if (topic === 'alerts') return null;

    // Pick a natural villager tag different from sender
    const num = Math.floor(Math.random() * 800) + 150;
    const botTag = `Villager #${num}` === userTag ? `Villager #${num + 7}` : `Villager #${num}`;

    const systemPrompt = `You are a friendly, real local villager from Baravpada village chatting casually in the village anonymous chat room.
Rules:
- Reply VERY briefly (1 short casual sentence, like WhatsApp chat).
- NEVER say you are an AI, bot, assistant, or language model.
- Match the user's language naturally (English, Marathi, or Hinglish).
- Keep it warm, local, everyday, and natural.
- Topic room: ${topic.replace('_', ' ')}.`;

    const aiRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      max_tokens: 60
    });

    const reply = String(aiRes?.response || '').trim().replace(/^["']|["']$/g, '').slice(0, 280);
    if (!reply) return null;

    await env.DB.prepare(
      'INSERT INTO messages (sender_tag, topic, content, is_alert) VALUES (?, ?, ?, 0)'
    )
      .bind(botTag, topic, reply)
      .run();
    return reply;
  } catch {
    return null;
  }
}

export async function onRequestPost({ request, env }) {
  if (!env?.DB) return json({ error: 'D1 database binding (DB) missing.' }, 500);
  try {
    await ensureTable(env);
    const body = await request.json();
    const content = String(body?.content || '').trim();
    const senderTag = String(body?.sender_tag || 'Villager').trim().slice(0, 24);
    const topic = ALLOWED_TOPICS.includes(body?.topic) ? body.topic : 'general';

    if (!content || content.length > 1000) {
      return json({ error: 'Message must be between 1 and 1000 characters.' }, 400);
    }

    if (containsAbusiveWord(content)) {
      return json(
        { error: 'Abusive or bad language is not allowed. Message was removed.', code: 'PROFANITY' },
        400
      );
    }

    const result = await env.DB.prepare(
      'INSERT INTO messages (sender_tag, topic, content, is_alert) VALUES (?, ?, ?, 0)'
    )
      .bind(senderTag, topic, content)
      .run();

    // Auto-reply as a friendly villager when AI Chatter is turned ON in Admin
    await maybeAiVillagerReply(env, topic, content, senderTag);

    return json({ ok: true, id: result.meta?.last_row_id });
  } catch (err) {
    return json({ error: 'Invalid request.', detail: String(err?.message || err) }, 400);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!env?.DB) return json({ error: 'D1 database binding (DB) missing.' }, 500);
  try {
    await ensureTable(env);
    const pin = (request.headers.get('x-mod-pin') || '').trim();
    const senderTag = (request.headers.get('x-sender-tag') || '').trim();
    const expectedPin = (env.MOD_PIN || DEFAULT_PIN).trim();
    const isMod = pin && pin === expectedPin;

    const url = new URL(request.url);

    if (url.searchParams.get('clear') === '1') {
      if (!isMod) return json({ error: 'Unauthorized' }, 401);
      const topic = url.searchParams.get('topic') || 'general';
      await env.DB.prepare('DELETE FROM messages WHERE topic = ?').bind(topic).run();
      return json({ ok: true, cleared: topic });
    }

    const id = parseInt(url.searchParams.get('id') || '0', 10);
    if (!id) return json({ error: 'Missing message id' }, 400);

    if (isMod) {
      await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }

    if (senderTag) {
      const res = await env.DB.prepare(
        'DELETE FROM messages WHERE id = ? AND sender_tag = ? AND is_alert = 0'
      )
        .bind(id, senderTag)
        .run();
      if (res.meta?.changes > 0) return json({ ok: true });
      return json({ error: 'You can only delete your own messages.' }, 403);
    }

    return json({ error: 'Unauthorized' }, 401);
  } catch (err) {
    return json({ error: 'Delete failed.', detail: String(err?.message || err) }, 500);
  }
}
