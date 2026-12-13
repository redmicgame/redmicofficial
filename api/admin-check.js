import crypto from 'crypto';

// Standalone Vercel serverless function fallback for /api/admin-check.
// Set ADMIN_CODE in Vercel Project Settings > Environment Variables.
export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const code = String(req.body?.code || '').trim().toUpperCase();
  const expected = String(process.env.ADMIN_CODE || '').trim().toUpperCase();
  if (!code || !expected) {
    return res.status(403).json({ ok: false });
  }
  const a = crypto.createHash('sha256').update(code, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  const ok = crypto.timingSafeEqual(a, b);
  return res.status(ok ? 200 : 403).json({ ok });
}
