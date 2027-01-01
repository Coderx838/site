// Serverless handler for the Coderx Mailbox (compatible with Vercel / Node serverless runtimes).
// Sends incoming letters to your Discord webhook (pinging your Discord ID) and/or Resend email inbox.

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const prev = hits.get(ip) || [];
  const fresh = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  fresh.push(now);
  hits.set(ip, fresh);
  return fresh.length > RATE_LIMIT_MAX;
}

function clean(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const ip =
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many letters! Wait a minute.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
    }
  }

  // Honeypot field — bots fill this, humans don't
  if (body?.website) {
    return res.status(200).json({ ok: true, delivered: true });
  }

  const name = clean(body?.name, 80) || 'Anonymous traveler';
  const contact = clean(body?.contact, 120) || 'No return address';
  const message = clean(body?.message, 2000);
  const mood = clean(body?.mood, 40) || 'hi';

  if (message.length < 2) {
    return res.status(400).json({ ok: false, error: 'Write at least a couple characters!' });
  }

  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  const mentionId = process.env.DISCORD_MENTION_ID || '1389976289921990728';
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.MAILBOX_TO_EMAIL;
  const fromEmail = process.env.MAILBOX_FROM_EMAIL || 'mailbox@coderx.dev';

  let delivered = false;
  const errors = [];

  if (webhookUrl) {
    try {
      const discordRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: mentionId ? `<@${mentionId}> new mail dropped in your sketchbook inbox!` : 'New mailbox letter!',
          embeds: [
            {
              title: `✉ New letter (${mood})`,
              color: 0xec3750,
              description: message,
              fields: [
                { name: 'From', value: name, inline: true },
                { name: 'Return address', value: contact, inline: true },
              ],
              timestamp: new Date().toISOString(),
              footer: { text: 'Coderx Portfolio Mailbox' },
            },
          ],
        }),
      });
      if (discordRes.ok) delivered = true;
      else errors.push(`discord:${discordRes.status}`);
    } catch (err) {
      errors.push(`discord:${err.message}`);
    }
  }

  if (resendKey && toEmail) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject: `[Mailbox] ${name} (${mood})`,
          text: `From: ${name}\nReply to: ${contact}\nMood: ${mood}\n\n${message}`,
        }),
      });
      if (emailRes.ok) delivered = true;
      else errors.push(`resend:${emailRes.status}`);
    } catch (err) {
      errors.push(`resend:${err.message}`);
    }
  }

  if (!webhookUrl && !(resendKey && toEmail)) {
    return res.status(503).json({
      ok: false,
      configured: false,
      error: 'Mailbox backend is not configured yet (set DISCORD_WEBHOOK_URL or RESEND_API_KEY).',
    });
  }

  if (!delivered) {
    return res.status(502).json({ ok: false, error: 'Failed to deliver letter.', details: errors });
  }

  return res.status(200).json({ ok: true, delivered: true });
}
