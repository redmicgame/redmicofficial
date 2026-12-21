import express from 'express';
import crypto from 'crypto';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

const adminAttemptBuckets = new Map<string, { count: number; resetAt: number }>();

function checkAdminRateLimit(ip: string): boolean {
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const maxAttempts = 20;
    const entry = adminAttemptBuckets.get(ip);
    if (!entry || now > entry.resetAt) {
        adminAttemptBuckets.set(ip, { count: 1, resetAt: now + windowMs });
        return true;
    }
    if (entry.count >= maxAttempts) {
        return false;
    }
    entry.count += 1;
    return true;
}

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.post('/api/admin-check', (req, res) => {
    const clientIp = String(req.ip || req.socket?.remoteAddress || 'unknown');
    if (!checkAdminRateLimit(clientIp)) {
        return res.status(429).json({ ok: false });
    }
    const code = String(req.body?.code || '').trim().toUpperCase();
    const expected = String(process.env.ADMIN_CODE || '').trim().toUpperCase();
    if (!code || !expected) {
        return res.status(403).json({ ok: false });
    }
    const a = crypto.createHash('sha256').update(code, 'utf8').digest();
    const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
    const ok = crypto.timingSafeEqual(a, b);
    return res.status(ok ? 200 : 403).json({ ok });
});

app.get('/api/spotify/artist', async (req, res) => {
    try {
        const url = req.query.url;
        if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' });
        const { scrapeSpotifyArtist } = await import('../utils/spotifyServer');
        const data = await scrapeSpotifyArtist(url);
        return res.json(data);
    } catch (e: any) {
        const msg = e?.message || String(e);
        const status = msg.toLowerCase().includes('invalid spotify') ? 400 : 500;
        return res.status(status).json({ error: msg });
    }
});

app.get('/api/spotify/album', async (req, res) => {
    try {
        const url = req.query.url;
        if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' });
        const { scrapeSpotifyAlbum } = await import('../utils/spotifyServer');
        const data = await scrapeSpotifyAlbum(url);
        return res.json(data);
    } catch (e: any) {
        const msg = e?.message || String(e);
        const status = msg.toLowerCase().includes('invalid spotify') ? 400 : 500;
        return res.status(status).json({ error: msg });
    }
});

app.get('/api/spotify/track', async (req, res) => {
    try {
        const url = req.query.url;
        if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' });
        const { scrapeSpotifyTrack } = await import('../utils/spotifyServer');
        const data = await scrapeSpotifyTrack(url);
        return res.json(data);
    } catch (e: any) {
        const msg = e?.message || String(e);
        const status = msg.toLowerCase().includes('invalid spotify')
            ? 400
            : msg.toLowerCase().includes('not found')
                ? 404
                : 500;
        return res.status(status).json({ error: msg });
    }
});

export default app;
