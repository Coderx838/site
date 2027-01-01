// Serverless visitor counter endpoint (uses Upstash Redis REST API when configured).
// Falls back cleanly to { configured: false } so the frontend can display a local stamp counter.

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return res.status(200).json({ ok: true, configured: false, count: null });
  }

  try {
    const command = req.method === 'POST' ? ['INCR', 'coderx:visits'] : ['GET', 'coderx:visits'];
    const r = await fetch(`${url.replace(/\/$/, '')}/${command.map(encodeURIComponent).join('/')}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) throw new Error(`Redis ${r.status}`);
    const data = await r.json();
    const count = Number(data?.result || 0);
    return res.status(200).json({ ok: true, configured: true, count });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
