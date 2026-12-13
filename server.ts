import express from 'express';
import path from 'path';
import crypto from 'crypto';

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

  app.get('/api/spotify/album', async (req, res) => {
    try {
        const url = req.query.url;
        if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' });
        
        const response = await fetch(`https://embed.spotify.com/?uri=${encodeURIComponent(url)}`);
        const text = await response.text();
        const match = text.match(/<script id="__NEXT_DATA__" type="application\/json"[^>]*>([\s\S]*?)<\/script>/);
        
        if (!match) {
             return res.status(500).json({ error: 'Could not extract data from Spotify' });
        }
        
        const json = JSON.parse(match[1]);
        const entity = json.props?.pageProps?.state?.data?.entity;
        
        if (!entity) {
             return res.status(500).json({ error: 'Data shape not recognized from Spotify' });
        }
        
        const images = entity.coverArt?.sources || entity.images || entity.visualIdentity?.image;
        let image = '';
        if (Array.isArray(images) && images.length > 0) {
             image = images[0]?.url || '';
        }

        const tracks = entity.trackList ? entity.trackList.map((t: any) => ({ 
            title: t.title, 
            duration: t.duration,
            explicit: Boolean(t.isExplicit || t.explicit)
        })) : [{ 
            title: entity.name, 
            duration: entity.duration,
            explicit: Boolean(entity.isExplicit || entity.explicit)
        }];
        
        res.json({
            title: entity.name,
            artist: entity.subtitle,
            image: image,
            tracks: tracks
        });
    } catch (e: any) {
        res.status(500).json({ error: e.message || String(e) });
    }
  });

  app.get('/api/spotify/track', async (req, res) => {
    try {
        const url = req.query.url;
        if (!url || typeof url !== 'string') return res.status(400).json({ error: 'URL is required' });

        const trackIdMatch = url.match(/track[/:]([a-zA-Z0-9]+)/) || url.match(/spotify:track:([a-zA-Z0-9]+)/);
        const trackId = trackIdMatch ? trackIdMatch[1] : url.trim();

        if (!trackId) {
            return res.status(400).json({ error: 'Invalid Spotify track link or ID' });
        }

        let title = '';
        let artist = '';
        let image = '';
        let previewUrl = '';
        const spotifyUrl = `https://open.spotify.com/track/${trackId}`;

        // Attempt 1: embed.spotify.com
        try {
            const response = await fetch(`https://embed.spotify.com/?uri=spotify:track:${encodeURIComponent(trackId)}`, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });
            const text = await response.text();
            const match = text.match(/<script id="__NEXT_DATA__" type="application\/json"[^>]*>([\s\S]*?)<\/script>/);

            if (match) {
                const json = JSON.parse(match[1]);
                const entity = json.props?.pageProps?.state?.data?.entity;
                if (entity) {
                    title = entity.name || entity.title || '';
                    artist = entity.artists?.[0]?.name || entity.subtitle || '';
                    const images = entity.coverArt?.sources || entity.images || entity.visualIdentity?.image;
                    if (Array.isArray(images) && images.length > 0) {
                        image = images[0]?.url || '';
                    }
                    previewUrl = entity.audioPreview?.url || '';
                }
            }
        } catch {
            // fallback below
        }

        // Attempt 2: open.spotify.com/embed/track/
        if (!title || !previewUrl) {
            try {
                const fallbackRes = await fetch(`https://open.spotify.com/embed/track/${encodeURIComponent(trackId)}`, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    }
                });
                const fallbackText = await fallbackRes.text();
                const fallbackMatch = fallbackText.match(/<script id="__NEXT_DATA__" type="application\/json"[^>]*>([\s\S]*?)<\/script>/);
                if (fallbackMatch) {
                    const json = JSON.parse(fallbackMatch[1]);
                    const entity = json.props?.pageProps?.state?.data?.entity;
                    if (entity) {
                        title = title || entity.name || entity.title || '';
                        artist = artist || entity.artists?.[0]?.name || entity.subtitle || '';
                        previewUrl = previewUrl || entity.audioPreview?.url || '';
                        const images = entity.coverArt?.sources || entity.images || entity.visualIdentity?.image;
                        if (!image && Array.isArray(images) && images.length > 0) {
                            image = images[0]?.url || '';
                        }
                    }
                }
            } catch {
                // ignore
            }
        }

        if (!previewUrl && title) {
            try {
                const searchTerm = `${title} ${artist}`.trim();
                const itunesRes = await fetch(
                    `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&entity=song&limit=1`,
                    { signal: AbortSignal.timeout(3500) }
                );
                if (itunesRes.ok) {
                    const itunesData = await itunesRes.json();
                    const firstTrack = itunesData?.results?.[0];
                    if (firstTrack?.previewUrl) {
                        previewUrl = firstTrack.previewUrl;
                    }
                }
            } catch {
                // ignore fallback error
            }
        }

        if (!title && !previewUrl) {
            return res.status(404).json({ error: 'Track not found on Spotify. Please verify the URL or Track ID.' });
        }

        res.json({
            id: trackId,
            title: title || 'Spotify Track',
            artist: artist || '',
            image: image,
            previewUrl: previewUrl,
            spotifyUrl: spotifyUrl
        });
    } catch (e: any) {
        res.status(500).json({ error: e.message || String(e) });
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
