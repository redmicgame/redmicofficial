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

// Self-contained Spotify & catalog helpers (no cross-directory relative imports so Vercel bundles /api/index cleanly)
type SpotifyResourceType = 'artist' | 'album' | 'track';

const SPOTIFY_ID_REGEX = /^[a-zA-Z0-9]{10,40}$/;

const SCRAPE_HEADERS = {
    'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
};

function extractSpotifyId(
    rawInput: string,
    expectedType?: SpotifyResourceType,
): { type: SpotifyResourceType | null; id: string | null } {
    const input = (rawInput || '').trim();
    if (!input) return { type: null, id: null };

    const uriMatch = input.match(/spotify:(artist|album|track):([a-zA-Z0-9]{10,40})/i);
    if (uriMatch) {
        const foundType = uriMatch[1].toLowerCase() as SpotifyResourceType;
        if (!expectedType || foundType === expectedType) {
            return { type: foundType, id: uriMatch[2] };
        }
    }

    const urlMatch = input.match(/open\.spotify\.com(?:\/intl-[a-z-]+)?\/(artist|album|track)\/([a-zA-Z0-9]{10,40})/i);
    if (urlMatch) {
        const foundType = urlMatch[1].toLowerCase() as SpotifyResourceType;
        if (!expectedType || foundType === expectedType) {
            return { type: foundType, id: urlMatch[2] };
        }
    }

    const loosePathMatch = input.match(/\b(artist|album|track)[/:]([a-zA-Z0-9]{10,40})/i);
    if (loosePathMatch) {
        const foundType = loosePathMatch[1].toLowerCase() as SpotifyResourceType;
        if (!expectedType || foundType === expectedType) {
            return { type: foundType, id: loosePathMatch[2] };
        }
    }

    if (expectedType && SPOTIFY_ID_REGEX.test(input)) {
        return { type: expectedType, id: input };
    }

    return { type: null, id: null };
}

function normText(s: string): string {
    return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\$/g, 's')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}

function pickBestImage(entity: any): string {
    const rawSources =
        entity?.coverArt?.sources ||
        entity?.images ||
        entity?.visualIdentity?.image ||
        [];
    if (!Array.isArray(rawSources) || rawSources.length === 0) return '';
    const sorted = [...rawSources]
        .filter((s) => s && typeof s.url === 'string' && s.url.trim())
        .sort((a, b) => {
            const aw = Number(a.maxWidth || a.width || 0);
            const bw = Number(b.maxWidth || b.width || 0);
            return bw - aw;
        });
    return sorted[0]?.url || '';
}

async function fetchEmbedEntity(type: SpotifyResourceType, id: string, timeoutMs = 6000): Promise<any | null> {
    const urls = [
        `https://open.spotify.com/embed/${type}/${encodeURIComponent(id)}`,
        `https://embed.spotify.com/?uri=spotify:${type}:${encodeURIComponent(id)}`,
    ];

    for (const targetUrl of urls) {
        try {
            const res = await fetch(targetUrl, {
                headers: SCRAPE_HEADERS,
                signal: AbortSignal.timeout(timeoutMs),
            });
            if (!res.ok) continue;
            const text = await res.text();
            const match = text.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
            if (!match) continue;
            const json = JSON.parse(match[1]);
            const entity = json?.props?.pageProps?.state?.data?.entity;
            if (entity) return entity;
        } catch {
            // try next URL
        }
    }
    return null;
}

async function fetchSpotifyOembed(
    type: SpotifyResourceType,
    id: string,
): Promise<{ title?: string; thumbnail_url?: string } | null> {
    try {
        const res = await fetch(
            `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/${type}/${id}`)}`,
            { signal: AbortSignal.timeout(4000) },
        );
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

async function runBatched<T, R>(items: T[], batchSize: number, fn: (item: T) => Promise<R>): Promise<R[]> {
    const results: R[] = [];
    for (let i = 0; i < items.length; i += batchSize) {
        const chunk = items.slice(i, i + batchSize);
        const chunkRes = await Promise.all(chunk.map(fn));
        results.push(...chunkRes);
    }
    return results;
}

async function fetchArtistCatalogReleases(artistName: string, strictExactMatch: boolean) {
    const cleanName = String(artistName || '').trim();
    const queryNorm = normText(cleanName);
    if (!cleanName || queryNorm.length < 2) {
        return { found: false, matchedName: '', image: '', albums: [] as any[], singles: [] as any[] };
    }

    let matchedName = '';
    let artistImage = '';
    const albumsMap = new Map<string, { title: string; image: string; songTitles: string[]; releaseType?: string }>();
    const singlesMap = new Map<string, { title: string; artist: string; image: string }>();

    try {
        const dzSearch = await fetch(
            `https://api.deezer.com/search/artist?q=${encodeURIComponent(cleanName)}&limit=10`,
            { signal: AbortSignal.timeout(4500) },
        );
        if (dzSearch.ok) {
            const dzData = await dzSearch.json();
            const candidates = Array.isArray(dzData?.data) ? dzData.data : [];
            const exactMatches = candidates
                .filter((a: any) => a?.name && normText(a.name) === queryNorm)
                .sort((a: any, b: any) => Number(b.nb_fan || 0) - Number(a.nb_fan || 0));

            const looseMatch = strictExactMatch
                ? null
                : candidates.find((a: any) => a?.name && normText(a.name).includes(queryNorm)) || candidates[0];

            const matchedArtist = exactMatches[0] || looseMatch;

            if (matchedArtist?.id) {
                matchedName = String(matchedArtist.name || cleanName).trim();
                const rawArtistImg =
                    matchedArtist.picture_xl ||
                    matchedArtist.picture_big ||
                    matchedArtist.picture_medium ||
                    '';
                artistImage =
                    rawArtistImg && !rawArtistImg.includes('/artist//') && !rawArtistImg.includes('/cover//')
                        ? rawArtistImg
                        : '';

                const allReleaseItems: any[] = [];
                let nextUrl: string | null = `https://api.deezer.com/artist/${matchedArtist.id}/albums?limit=100`;
                let pages = 0;
                while (nextUrl && pages < 2) {
                    pages += 1;
                    try {
                        const dzAlbumsRes = await fetch(nextUrl, { signal: AbortSignal.timeout(4500) });
                        if (!dzAlbumsRes.ok) break;
                        const dzAlbumsJson = await dzAlbumsRes.json();
                        if (Array.isArray(dzAlbumsJson?.data)) {
                            allReleaseItems.push(...dzAlbumsJson.data);
                        }
                        nextUrl = typeof dzAlbumsJson?.next === 'string' ? dzAlbumsJson.next : null;
                    } catch {
                        break;
                    }
                }

                const albumItemsRaw = allReleaseItems.filter(
                    (item: any) => item?.title && item.record_type !== 'single',
                );
                const singleItemsRaw = allReleaseItems.filter(
                    (item: any) => item?.title && item.record_type === 'single',
                );

                const dedupedAlbumItems: any[] = [];
                const seenAlbKeys = new Set<string>();
                const sortedAlbums = [...albumItemsRaw].sort((a, b) => {
                    const score = (x: any) => (x.record_type === 'album' ? 2 : x.record_type === 'ep' ? 1 : 0);
                    return score(b) - score(a);
                });
                for (const alb of sortedAlbums) {
                    const key = normText(alb.title);
                    if (!key || seenAlbKeys.has(key)) continue;
                    seenAlbKeys.add(key);
                    dedupedAlbumItems.push(alb);
                    if (dedupedAlbumItems.length >= 45) break;
                }

                await runBatched(dedupedAlbumItems, 10, async (alb: any) => {
                    const title = String(alb.title || '').trim();
                    const key = normText(title);
                    if (!title || !key || albumsMap.has(key)) return;
                    const rawCover = alb.cover_xl || alb.cover_big || alb.cover_medium || '';
                    const cover = rawCover && !rawCover.includes('/cover//') ? rawCover : '';
                    let songTitles: string[] = [];
                    try {
                        const trRes = await fetch(
                            `https://api.deezer.com/album/${alb.id}/tracks?limit=50`,
                            { signal: AbortSignal.timeout(3500) },
                        );
                        if (trRes.ok) {
                            const trJson = await trRes.json();
                            songTitles = (trJson?.data || [])
                                .map((tr: any) => String(tr.title || '').trim())
                                .filter(Boolean);
                        }
                    } catch {
                        // ignore individual album tracklist failure
                    }
                    albumsMap.set(key, {
                        title,
                        image: cover,
                        songTitles,
                        releaseType: alb.record_type || 'album',
                    });
                });

                for (const sng of singleItemsRaw) {
                    const title = String(sng.title || '').trim();
                    const key = normText(title);
                    if (!title || !key || singlesMap.has(key)) continue;
                    const rawCover = sng.cover_xl || sng.cover_big || sng.cover_medium || '';
                    const cover = (rawCover && !rawCover.includes('/cover//') ? rawCover : '') || artistImage || '';
                    singlesMap.set(key, {
                        title,
                        artist: matchedName,
                        image: cover,
                    });
                    if (singlesMap.size >= 80) break;
                }

                if (!artistImage) {
                    const firstAlbCover = Array.from(albumsMap.values()).find((a) => a.image)?.image;
                    const firstSngCover = Array.from(singlesMap.values()).find((s) => s.image)?.image;
                    artistImage = firstAlbCover || firstSngCover || '';
                }
            }
        }
    } catch {
        // fallback to iTunes below
    }

    if (albumsMap.size === 0 && singlesMap.size === 0) {
        try {
            const [itAlbumsRes, itSongsRes] = await Promise.all([
                fetch(
                    `https://itunes.apple.com/search?term=${encodeURIComponent(cleanName)}&entity=album&attribute=artistTerm&limit=50`,
                    { signal: AbortSignal.timeout(4500) },
                ),
                fetch(
                    `https://itunes.apple.com/search?term=${encodeURIComponent(cleanName)}&entity=song&attribute=artistTerm&limit=80`,
                    { signal: AbortSignal.timeout(4500) },
                ),
            ]);

            if (itAlbumsRes.ok) {
                const itJson = await itAlbumsRes.json();
                for (const item of itJson?.results || []) {
                    const itemArtist = String(item.artistName || '');
                    const itemNorm = normText(itemArtist);
                    const isMatch = strictExactMatch ? itemNorm === queryNorm : itemNorm.includes(queryNorm);
                    if (!isMatch) continue;
                    if (!matchedName) matchedName = itemArtist.trim();
                    const title = String(item.collectionName || '').trim();
                    const key = normText(title);
                    if (!title || !key || albumsMap.has(key)) continue;
                    const cover = item.artworkUrl100
                        ? String(item.artworkUrl100).replace('100x100bb', '600x600bb')
                        : '';
                    albumsMap.set(key, { title, image: cover, songTitles: [] });
                }
            }

            if (itSongsRes.ok) {
                const itSongsJson = await itSongsRes.json();
                for (const item of itSongsJson?.results || []) {
                    const itemArtist = String(item.artistName || '');
                    const itemNorm = normText(itemArtist);
                    const isMatch = strictExactMatch ? itemNorm === queryNorm : itemNorm.includes(queryNorm);
                    if (!isMatch) continue;
                    if (!matchedName) matchedName = itemArtist.trim();
                    const title = String(item.trackName || '').trim();
                    const key = normText(title);
                    if (!title || !key || singlesMap.has(key)) continue;
                    const cover = item.artworkUrl100
                        ? String(item.artworkUrl100).replace('100x100bb', '600x600bb')
                        : '';
                    singlesMap.set(key, {
                        title,
                        artist: matchedName || cleanName,
                        image: cover,
                    });
                }
            }
        } catch {
            // ignore iTunes errors
        }
    }

    const found = Boolean(matchedName) && (albumsMap.size > 0 || singlesMap.size > 0);
    return {
        found,
        matchedName: matchedName || cleanName,
        image: artistImage,
        albums: Array.from(albumsMap.values()),
        singles: Array.from(singlesMap.values()),
    };
}

async function searchRealArtistReleases(artistName: string) {
    const catalog = await fetchArtistCatalogReleases(artistName, true);
    if (!catalog.found) {
        return {
            found: false,
            name: artistName.trim(),
            image: '',
            tracks: [] as any[],
            albums: [] as any[],
        };
    }

    return {
        found: true,
        name: catalog.matchedName,
        image: catalog.image,
        tracks: catalog.singles,
        albums: catalog.albums,
    };
}

async function scrapeSpotifyAlbum(rawUrl: string) {
    const { id } = extractSpotifyId(rawUrl, 'album');
    if (!id) throw new Error('Invalid Spotify album link or ID');

    const entity = await fetchEmbedEntity('album', id);
    if (!entity) throw new Error('Could not extract album data from Spotify');

    let image = pickBestImage(entity);
    if (!image) {
        const oembed = await fetchSpotifyOembed('album', id);
        image = oembed?.thumbnail_url || '';
    }

    const albumArtist = entity.subtitle || entity.artists?.[0]?.name || '';
    const albumTitle = entity.name || entity.title || 'Spotify Album';

    const tracks =
        Array.isArray(entity.trackList) && entity.trackList.length > 0
            ? entity.trackList.map((t: any) => {
                  const uriId = typeof t.uri === 'string' ? t.uri.split(':').pop() : undefined;
                  return {
                      id: uriId || undefined,
                      title: t.title || t.name || 'Track',
                      artist: t.subtitle || albumArtist,
                      image,
                      duration: t.duration,
                      explicit: Boolean(t.isExplicit || t.explicit),
                  };
              })
            : [
                  {
                      title: albumTitle,
                      artist: albumArtist,
                      image,
                      duration: entity.duration,
                      explicit: Boolean(entity.isExplicit || entity.explicit),
                  },
              ];

    return {
        id,
        title: albumTitle,
        artist: albumArtist,
        image,
        spotifyUrl: `https://open.spotify.com/album/${id}`,
        tracks,
    };
}

async function scrapeSpotifyTrack(rawUrl: string) {
    const { id } = extractSpotifyId(rawUrl, 'track');
    if (!id) throw new Error('Invalid Spotify track link or ID');

    const entity = await fetchEmbedEntity('track', id);
    let title = entity?.name || entity?.title || '';
    let artist =
        (Array.isArray(entity?.artists) &&
            entity.artists.map((a: any) => a?.name).filter(Boolean).join(', ')) ||
        entity?.subtitle ||
        '';
    let image = entity ? pickBestImage(entity) : '';
    let previewUrl = entity?.audioPreview?.url || '';

    if (!title || !image) {
        const oembed = await fetchSpotifyOembed('track', id);
        if (oembed) {
            title = title || oembed.title || '';
            image = image || oembed.thumbnail_url || '';
        }
    }

    if (!previewUrl && title) {
        try {
            const searchTerm = `${title} ${artist}`.trim();
            const itunesRes = await fetch(
                `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&entity=song&limit=1`,
                { signal: AbortSignal.timeout(3500) },
            );
            if (itunesRes.ok) {
                const itunesData = await itunesRes.json();
                const firstTrack = itunesData?.results?.[0];
                if (firstTrack?.previewUrl) previewUrl = firstTrack.previewUrl;
                if (!image && firstTrack?.artworkUrl100) {
                    image = firstTrack.artworkUrl100.replace('100x100bb', '600x600bb');
                }
            }
        } catch {
            // ignore iTunes fallback errors
        }
    }

    if (!title && !previewUrl) {
        throw new Error('Track not found on Spotify. Please verify the URL or Track ID.');
    }

    return {
        id,
        title: title || 'Spotify Track',
        artist: artist || '',
        image,
        previewUrl,
        spotifyUrl: `https://open.spotify.com/track/${id}`,
    };
}

async function scrapeSpotifyArtist(rawUrl: string) {
    const { id } = extractSpotifyId(rawUrl, 'artist');
    if (!id) throw new Error('Invalid Spotify artist link or ID');

    const entity = await fetchEmbedEntity('artist', id);
    if (!entity) throw new Error('Could not extract artist data from Spotify');

    const name = (entity.name || entity.title || '').trim();
    let image = pickBestImage(entity);
    if (!image) {
        const oembed = await fetchSpotifyOembed('artist', id);
        image = oembed?.thumbnail_url || '';
    }

    const rawTopTracks = Array.isArray(entity.trackList) ? entity.trackList.slice(0, 12) : [];

    const [enrichedTopTracks, catalog] = await Promise.all([
        Promise.all(
            rawTopTracks.map(async (t: any) => {
                const trackId = typeof t.uri === 'string' ? t.uri.split(':').pop() || '' : '';
                const fallbackTitle = (t.title || t.name || '').trim();
                let songImage = '';
                if (trackId && SPOTIFY_ID_REGEX.test(trackId)) {
                    const tEnt = await fetchEmbedEntity('track', trackId, 4000);
                    if (tEnt) songImage = pickBestImage(tEnt);
                }
                return {
                    id: trackId || undefined,
                    title: fallbackTitle,
                    artist: t.subtitle || name,
                    image: songImage || image,
                    duration: t.duration,
                    explicit: Boolean(t.isExplicit || t.explicit),
                };
            }),
        ),
        fetchArtistCatalogReleases(name, false),
    ]);

    const tracksByNorm = new Map<string, any>();
    for (const t of enrichedTopTracks) {
        const key = normText(t.title);
        if (t.title && key && !tracksByNorm.has(key)) {
            tracksByNorm.set(key, t);
        }
    }
    for (const s of catalog.singles) {
        const key = normText(s.title);
        if (s.title && key && !tracksByNorm.has(key)) {
            tracksByNorm.set(key, s);
        }
    }

    return {
        id,
        name: name || catalog.matchedName || 'Spotify Artist',
        image: image || catalog.image,
        spotifyUrl: `https://open.spotify.com/artist/${id}`,
        tracks: Array.from(tracksByNorm.values()),
        albums: catalog.albums,
    };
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

app.post('/api/ai/stan-posts', async (req, res) => {
    try {
        const body = req.body || {};
        if (!body.artistName || typeof body.artistName !== 'string') {
            return res.status(400).json({ error: 'artistName is required' });
        }
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        }
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });
        const songsSummary = Array.isArray(body.latestSongs)
            ? body.latestSongs
                  .slice(0, 5)
                  .map((s: any) => `"${s.title}" (${s.chartRank ? `#${s.chartRank} Heat 100` : s.peak ? `peaked #${s.peak}` : 'unranked'})`)
                  .join('; ')
            : 'No released songs yet';
        const interaction = await ai.interactions.create({
            model: 'gemini-helium',
            system_instruction: `You write hyper-realistic Stan Twitter (called "Y" in-game) posts reacting to a music artist's career. Lowercase/mixed-case, punchy (1-2 sentences), NO hashtags on stan posts, authentic slang ("mind you", "i fear", "outsold", "ended", "payola", "deluxe when", "mother/father", "ratio", "flop era"), realistic handles, 1-2 short replies each. Use in-game names: Y, Greenify, Heat 100, Fork n' Pitch, GRAMAYs, TocTic. Return strictly JSON array matching the schema.`,
            input: `Generate 7 diverse Y posts reacting to ${body.artistName} (${body.genre || 'Pop'}, Year ${body.year || 2025} Week ${body.week || 1}, Public Image ${body.publicImage ?? 75}/100, Popularity ${body.popularity ?? 50}/100). Songs: ${songsSummary}. Rivals: ${(body.rivalArtists || []).join(', ')}. Mode: ${body.mode || 'timeline'}.`,
            generation_config: { thinking_level: 'low' },
            response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            displayName: { type: 'string' },
                            handle: { type: 'string' },
                            archetype: { type: 'string', enum: ['stan', 'hater', 'chart_nerd', 'meme', 'popbase', 'defender', 'theorist'] },
                            content: { type: 'string' },
                            replies: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        displayName: { type: 'string' },
                                        handle: { type: 'string' },
                                        content: { type: 'string' },
                                    },
                                    required: ['displayName', 'handle', 'content'],
                                },
                            },
                            engagementTier: { type: 'string', enum: ['viral', 'big', 'normal'] },
                        },
                        required: ['displayName', 'handle', 'archetype', 'content', 'replies', 'engagementTier'],
                    },
                },
            },
            store: false,
        });
        const posts = JSON.parse(interaction.output_text?.trim() || '[]');
        return res.json({ posts: Array.isArray(posts) ? posts : [] });
    } catch (e: any) {
        const status = Number(e?.status) || 500;
        return res.status(status >= 400 && status < 600 ? status : 500).json({ error: e?.message || String(e) });
    }
});

app.post('/api/ai/text', async (req, res) => {
    try {
        const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
        if (!prompt) {
            return res.status(400).json({ error: 'prompt is required' });
        }
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        }
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({
            apiKey,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });
        const interaction = await ai.interactions.create({
            model: 'gemini-helium',
            input: prompt.slice(0, 8000),
            system_instruction: typeof req.body?.systemInstruction === 'string' ? req.body.systemInstruction.slice(0, 2000) : undefined,
            generation_config: { thinking_level: 'low' },
            ...(req.body?.jsonMode ? { response_format: { type: 'text', mime_type: 'application/json' } } : {}),
            store: false,
        });
        return res.json({ text: interaction.output_text?.trim() || '' });
    } catch (e: any) {
        const status = Number(e?.status) || 500;
        return res.status(status >= 400 && status < 600 ? status : 500).json({ error: e?.message || String(e) });
    }
});

export default app;
