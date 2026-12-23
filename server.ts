import express from 'express';
import path from 'path';
import crypto from 'crypto';
import {
  scrapeSpotifyArtist,
  scrapeSpotifyAlbum,
  scrapeSpotifyTrack,
  searchRealArtistReleases,
} from './utils/spotifyServer';
import { generateStanTwitterPosts, generateAiText } from './utils/geminiServer';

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

function verifyAdminCodeValue(input: unknown): boolean {
  const code = String(input || '').trim().toUpperCase();
  const expected = String(process.env.ADMIN_CODE || '').trim().toUpperCase();
  if (!code || !expected) return false;
  const a = crypto.createHash('sha256').update(code, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));
  const PORT = Number(process.env.PORT) || 3000;

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/admin-check', (req, res) => {
    const clientIp = String(req.ip || req.socket?.remoteAddress || 'unknown');
    if (!checkAdminRateLimit(clientIp)) {
      return res.status(429).json({ ok: false });
    }
    const ok = verifyAdminCodeValue(req.body?.code);
    return res.status(ok ? 200 : 403).json({ ok });
  });

  app.get('/api/spotify/search-artist', async (req, res) => {
    try {
      const name = req.query.name;
      if (!name || typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Artist name is required' });
      }
      const data = await searchRealArtistReleases(name);
      return res.json(data);
    } catch (e: any) {
      return res.status(500).json({ error: e?.message || String(e) });
    }
  });

  app.get('/api/spotify/artist', async (req, res) => {
    try {
      const url = req.query.url;
      if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' });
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

  app.post('/api/ai/stan-posts', express.json({ limit: '128kb' }), async (req, res) => {
    try {
      const body = req.body || {};
      if (!body.artistName || typeof body.artistName !== 'string') {
        return res.status(400).json({ error: 'artistName is required' });
      }
      const posts = await generateStanTwitterPosts(body);
      return res.json({ posts });
    } catch (e: any) {
      const status = Number(e?.status) || 500;
      const msg = e?.message || 'Failed to generate AI Stan Twitter posts.';
      return res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });

  app.post('/api/ai/text', express.json({ limit: '128kb' }), async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      if (!prompt) {
        return res.status(400).json({ error: 'prompt is required' });
      }
      const text = await generateAiText({
        prompt: prompt.slice(0, 8000),
        systemInstruction:
          typeof req.body?.systemInstruction === 'string'
            ? req.body.systemInstruction.slice(0, 2000)
            : undefined,
        jsonMode: Boolean(req.body?.jsonMode),
      });
      return res.json({ text });
    } catch (e: any) {
      const status = Number(e?.status) || 500;
      const msg = e?.message || 'Failed to generate AI text.';
      return res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { dotfiles: 'allow' }));
    app.get('/{*splat}', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Not found' });
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
