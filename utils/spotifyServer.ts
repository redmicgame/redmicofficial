export type SpotifyResourceType = 'artist' | 'album' | 'track';

const SPOTIFY_ID_REGEX = /^[a-zA-Z0-9]{10,40}$/;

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
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
};

async function fetchEmbedEntity(type: SpotifyResourceType, id: string, timeoutMs = 6500): Promise<any | null> {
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

async function fetchSpotifyOembed(type: SpotifyResourceType, id: string): Promise<{ title?: string; thumbnail_url?: string } | null> {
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

  const tracks = Array.isArray(entity.trackList) && entity.trackList.length > 0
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
    (Array.isArray(entity?.artists) && entity.artists.map((a: any) => a?.name).filter(Boolean).join(', ')) ||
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

  // Enrich top tracks in parallel to obtain per-song Spotify cover art
  const enrichedTracks = await Promise.all(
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
  );

  // Discover studio albums & high-res album covers matching this artist
  const albumsMap = new Map<
    string,
    { title: string; image: string; songTitles: string[] }
  >();
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const artistNorm = norm(name);

  try {
    const dzSearch = await fetch(
      `https://api.deezer.com/search/artist?q=${encodeURIComponent(name)}`,
      { signal: AbortSignal.timeout(4500) },
    );
    if (dzSearch.ok) {
      const dzData = await dzSearch.json();
      const matchedArtist = (dzData?.data || []).find(
        (a: any) => a?.name && (norm(a.name) === artistNorm || norm(a.name).includes(artistNorm)),
      ) || dzData?.data?.[0];

      if (matchedArtist?.id) {
        const dzAlbumsRes = await fetch(
          `https://api.deezer.com/artist/${matchedArtist.id}/albums?limit=16`,
          { signal: AbortSignal.timeout(4500) },
        );
        if (dzAlbumsRes.ok) {
          const dzAlbumsJson = await dzAlbumsRes.json();
          const candidateAlbums = (dzAlbumsJson?.data || []).filter(
            (alb: any) => alb?.title && alb.record_type !== 'single',
          );
          const selectedAlbums = (candidateAlbums.length > 0 ? candidateAlbums : dzAlbumsJson?.data || []).slice(0, 10);

          await Promise.all(
            selectedAlbums.map(async (alb: any) => {
              const title = String(alb.title || '').trim();
              if (!title) return;
              const key = norm(title);
              if (albumsMap.has(key)) return;
              const cover = alb.cover_xl || alb.cover_big || alb.cover_medium || '';
              let songTitles: string[] = [];
              try {
                const trRes = await fetch(
                  `https://api.deezer.com/album/${alb.id}/tracks?limit=25`,
                  { signal: AbortSignal.timeout(3500) },
                );
                if (trRes.ok) {
                  const trJson = await trRes.json();
                  songTitles = (trJson?.data || [])
                    .map((tr: any) => String(tr.title || '').trim())
                    .filter(Boolean);
                }
              } catch {
                // ignore tracklist failure
              }
              albumsMap.set(key, { title, image: cover, songTitles });
            }),
          );
        }
      }
    }
  } catch {
    // fallback to iTunes below
  }

  if (albumsMap.size === 0 && name) {
    try {
      const itRes = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(name)}&entity=album&attribute=artistTerm&limit=12`,
        { signal: AbortSignal.timeout(4500) },
      );
      if (itRes.ok) {
        const itJson = await itRes.json();
        for (const item of itJson?.results || []) {
          const itemArtist = String(item.artistName || '');
          if (artistNorm && !norm(itemArtist).includes(artistNorm)) continue;
          const title = String(item.collectionName || '').trim();
          if (!title) continue;
          const key = norm(title);
          if (!albumsMap.has(key)) {
            const cover = item.artworkUrl100
              ? String(item.artworkUrl100).replace('100x100bb', '600x600bb')
              : '';
            albumsMap.set(key, { title, image: cover, songTitles: [] });
          }
        }
      }
    } catch {
      // ignore iTunes errors
    }
  }

  return {
    id,
    name: name || 'Spotify Artist',
    image,
    spotifyUrl: `https://open.spotify.com/artist/${id}`,
    tracks: enrichedTracks.filter((t) => t.title),
    albums: Array.from(albumsMap.values()),
  };
}
