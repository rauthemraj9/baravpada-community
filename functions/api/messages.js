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

// Basic English + Marathi (Devanagari & Romanized) abusive word filter
const BLOCKED_EN_ROMAN = [
  // English
  'fuck', 'fucking', 'fucker', 'fucked', 'shit', 'bitch', 'bastard', 'asshole',
  'dick', 'pussy', 'cunt', 'whore', 'slut', 'motherfucker', 'mf', 'idiot', 'moron',
  'dumbass', 'jackass', 'bullshit',
  // Hinglish / Hindi in English letters
  'chutiya', 'chutia', 'chutiyapa', 'choot', 'chut', 'lund', 'loda', 'lauda', 'laude',
  'madarchod', 'madarchot', 'maderchod', 'mc', 'behenchod', 'bhenchod', 'bhenchot', 'bc',
  'bhosdi', 'bhosdike', 'bhosdiwala', 'bhosdiwale', 'bhosda', 'bsdk',
  'gaand', 'gand', 'gaandu', 'gandu', 'gandit', 'gandmara', 'randi', 'randibaaz',
  'harami', 'haramkhor', 'kamina', 'kamine', 'kutta', 'kutte', 'kutiya',
  'saala', 'sala', 'saale', 'ullu', 'nalayak', 'bewakoof', 'gadha', 'suvar',
  'teri maa', 'maa ki', 'behen ki', 'bhen ki',
  // Marathi in English letters (Romanized Marathi)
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

function containsAbusiveWord(text) {
  if (!text) return false;
  // Check Devanagari exact/substring match
  for (const word of BLOCKED_DEVANAGARI) {
    if (text.includes(word)) return true;
  }
  // Normalize leetspeak/punctuation for English & Romanized checks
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

    if (containsAbusiveWord(content)) {
      return Response.json(
        { error: 'Abusive or bad language is not allowed. Message was removed.', code: 'PROFANITY' },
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
  const senderTag = request.headers.get('x-sender-tag');
  const expectedPin = env.MOD_PIN || '7874';
  const isMod = pin && pin === expectedPin;

  const url = new URL(request.url);

  // Moderator-only: clear an entire topic room
  if (url.searchParams.get('clear') === '1') {
    if (!isMod) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const topic = url.searchParams.get('topic') || 'general';
    await env.DB.prepare('DELETE FROM messages WHERE topic = ?').bind(topic).run();
    return Response.json({ ok: true, cleared: topic });
  }

  const id = parseInt(url.searchParams.get('id') || '0', 10);
  if (!id) {
    return Response.json({ error: 'Missing message id' }, { status: 400 });
  }

  // Moderator can delete any message
  if (isMod) {
    await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
    return Response.json({ ok: true });
  }

  // Regular villager can delete ONLY their own non-alert message
  if (senderTag) {
    const res = await env.DB.prepare(
      'DELETE FROM messages WHERE id = ? AND sender_tag = ? AND is_alert = 0'
    )
      .bind(id, senderTag)
      .run();
    if (res.meta?.changes > 0) {
      return Response.json({ ok: true });
    }
    return Response.json({ error: 'You can only delete your own messages.' }, { status: 403 });
  }

  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}
