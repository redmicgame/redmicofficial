export interface RealArtistImportTrack {
  title: string;
  coverArt?: string;
}

export interface RealArtistImportAlbum {
  title: string;
  coverArt?: string;
  songTitles: string[];
}

export interface RealArtistImportResult {
  found: boolean;
  name: string;
  image: string;
  tracks: RealArtistImportTrack[];
  albums: RealArtistImportAlbum[];
}

const sessionSearchCache = new Map<string, Promise<RealArtistImportResult | null>>();

export function detectSpotifyLinkKind(rawInput: string): 'artist' | 'album' | 'track' | null {
  const trimmed = (rawInput || '').trim();
  const match = trimmed.match(/(?:open\.spotify\.com(?:\/intl-[a-z-]+)?\/|spotify:)(artist|album|track)[/:]/i);
  if (match?.[1]) {
    return match[1].toLowerCase() as 'artist' | 'album' | 'track';
  }
  return null;
}

export async function fetchRealArtistReleases(artistName: string): Promise<RealArtistImportResult | null> {
  const cleanName = (artistName || '').trim();
  if (cleanName.length < 2) return null;

  const cacheKey = cleanName.toLowerCase();
  const existing = sessionSearchCache.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<RealArtistImportResult | null> => {
    try {
      const res = await fetch(`/api/spotify/search-artist?name=${encodeURIComponent(cleanName)}`);
      if (!res.ok) return null;
      const data = await res.json();
      if (!data?.found) return null;

      const image = typeof data.image === 'string' ? data.image : '';
      const tracks: RealArtistImportTrack[] = Array.isArray(data.tracks)
        ? data.tracks
            .filter((t: any) => t?.title)
            .map((t: any) => ({
              title: String(t.title).trim(),
              coverArt: t.image || image || undefined,
            }))
        : [];

      const albums: RealArtistImportAlbum[] = Array.isArray(data.albums)
        ? data.albums
            .filter((a: any) => a?.title)
            .map((a: any) => ({
              title: String(a.title).trim(),
              coverArt: a.image || image || undefined,
              songTitles: Array.isArray(a.songTitles)
                ? a.songTitles.map((s: any) => String(s || '').trim()).filter(Boolean)
                : [],
            }))
        : [];

      if (tracks.length === 0 && albums.length === 0) return null;

      return {
        found: true,
        name: String(data.name || cleanName).trim(),
        image,
        tracks,
        albums,
      };
    } catch {
      return null;
    }
  })();

  sessionSearchCache.set(cacheKey, promise);
  const res = await promise;
  if (!res) {
    // Allow retries on transient failure while keeping positive hits cached
    sessionSearchCache.delete(cacheKey);
  }
  return res;
}
