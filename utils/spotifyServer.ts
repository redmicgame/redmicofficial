export type SpotifyResourceType = 'artist' | 'album' | 'track';

const SPOTIFY_ID_REGEX = /^[a-zA-Z0-9]{10,40}$/;

export interface ImportedArtistTrack {
  id?: string;
  title: string;
  artist: string;
  image: string;
  duration?: number;
  explicit?: boolean;
}

export interface ImportedArtistAlbum {
  title: string;
  image: string;
  songTitles: string[];
  releaseType?: string;
}

export function extractSpotifyId(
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

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
};

async function fetchEmbedEntity(type: SpotifyResourceType, id: string, timeoutMs = 6000): Promise<any | null> {
  const urls = [
    `https://open.spotify.com/embed/${type}/${encodeURIComponent(id)}`,
    `https://embed.spotify.com/?uri=spotify:${type}:${encodeURIComponent(id)}`,
  ];

  for (const targetUrl of urls) {
    try {
      const res = await fetch(targetUrl, {
        headers: HEADERS,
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

async function fetchArtistCatalogReleases(
  artistName: string,
  strictExactMatch: boolean,
): Promise<{
  found: boolean;
  matchedName: string;
  image: string;
  albums: ImportedArtistAlbum[];
  singles: ImportedArtistTrack[];
}> {
  const cleanName = String(artistName || '').trim();
  const queryNorm = normText(cleanName);
  if (!cleanName || queryNorm.length < 2) {
    return { found: false, matchedName: '', image: '', albums: [], singles: [] };
  }

  let matchedName = '';
  let artistImage = '';
  const albumsMap = new Map<string, ImportedArtistAlbum>();
  const singlesMap = new Map<string, ImportedArtistTrack>();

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

        // Fetch up to 2 pages (200 releases max) so full discographies are captured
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

        // Deduplicate albums by normalized title, keeping studio albums first, up to 45 albums/EPs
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
            // ignore tracklist failure for individual album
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

  // Fallback to iTunes Search if Deezer didn't find releases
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
          const isMatch = strictExactMatch
            ? itemNorm === queryNorm
            : itemNorm.includes(queryNorm);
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
          const isMatch = strictExactMatch
            ? itemNorm === queryNorm
            : itemNorm.includes(queryNorm);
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

export async function searchRealArtistReleases(artistName: string) {
  const catalog = await fetchArtistCatalogReleases(artistName, true);
  if (!catalog.found) {
    return {
      found: false,
      name: artistName.trim(),
      image: '',
      tracks: [] as ImportedArtistTrack[],
      albums: [] as ImportedArtistAlbum[],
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

export async function scrapeSpotifyAlbum(rawUrl: string) {
  const { id } = extractSpotifyId(rawUrl, 'album');
  if (!id) {
    throw new Error('Invalid Spotify album link or ID');
  }

  const entity = await fetchEmbedEntity('album', id);
  if (!entity) {
    throw new Error('Could not extract album data from Spotify');
  }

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

export async function scrapeSpotifyTrack(rawUrl: string) {
  const { id } = extractSpotifyId(rawUrl, 'track');
  if (!id) {
    throw new Error('Invalid Spotify track link or ID');
  }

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

export async function scrapeSpotifyArtist(rawUrl: string) {
  const { id } = extractSpotifyId(rawUrl, 'artist');
  if (!id) {
    throw new Error('Invalid Spotify artist link or ID');
  }

  const entity = await fetchEmbedEntity('artist', id);
  if (!entity) {
    throw new Error('Could not extract artist data from Spotify');
  }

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
          if (tEnt) {
            songImage = pickBestImage(tEnt);
          }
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

  const tracksByNorm = new Map<string, ImportedArtistTrack>();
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
