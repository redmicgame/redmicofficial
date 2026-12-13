// api/admin-check.js
// Vercel serverless function that checks the admin code on the server,
// so the code never appears in the game's JavaScript.
// Setup: in Vercel > Project > Settings > Environment Variables,
// add ADMIN_CODE = <your NEW private code> (uppercase), then redeploy.
export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const code = String(req.body?.code || '').trim().toUpperCase();
  const ok = Boolean(code) && code === String(process.env.ADMIN_CODE || '').toUpperCase();
  return res.status(ok ? 200 : 403).json({ ok });
}
