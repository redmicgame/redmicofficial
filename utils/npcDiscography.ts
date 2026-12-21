import { REAL_WORLD_DISCOGRAPHIES } from "../realWorldDiscographies";
import { getNpcDisplayName, resolveCanonicalNpcName } from "../constants";
import type {
  NpcDiscographyAlbumEntry,
  NpcDiscographyBank,
  NpcDiscographySongEntry,
} from "../types";

export interface MergedNpcDiscography {
  songs: (NpcDiscographySongEntry & { isBuiltIn?: boolean })[];
  albums: (NpcDiscographyAlbumEntry & { isBuiltIn?: boolean })[];
  customSongsCount: number;
  customAlbumsCount: number;
}

export function findArtistBankKey(
  record: Record<string, any> | undefined,
  artistName: string,
): string | null {
  if (!record || !artistName) return null;
  const trimmed = artistName.trim();
  const canonical = resolveCanonicalNpcName(trimmed);
  const display = getNpcDisplayName(canonical);
  const candidates = [canonical, display, trimmed];
  for (const c of candidates) {
    if (c && Object.prototype.hasOwnProperty.call(record, c)) return c;
  }
  const lowerSet = new Set(candidates.filter(Boolean).map((c) => c.toLowerCase()));
  for (const key of Object.keys(record)) {
    if (lowerSet.has(key.toLowerCase())) return key;
  }
  return null;
}

export function getNpcDiscographyBank(
  customDiscographies: Record<string, NpcDiscographyBank> | undefined,
  artistName: string,
): NpcDiscographyBank | undefined {
  const key = findArtistBankKey(customDiscographies, artistName);
  return key ? customDiscographies?.[key] : undefined;
}

export function getMergedNpcDiscography(
  artistName: string,
  customDiscographies?: Record<string, NpcDiscographyBank>,
): MergedNpcDiscography {
  const canonical = resolveCanonicalNpcName(artistName);
  const display = getNpcDisplayName(canonical);
  const bank = getNpcDiscographyBank(customDiscographies, artistName);
  const builtIn =
    REAL_WORLD_DISCOGRAPHIES[canonical] ||
    REAL_WORLD_DISCOGRAPHIES[artistName] ||
    REAL_WORLD_DISCOGRAPHIES[display];

  const hiddenSongs = new Set(
    (bank?.hiddenBuiltInSongs || []).map((s) => s.trim().toLowerCase()),
  );
  const hiddenAlbums = new Set(
    (bank?.hiddenBuiltInAlbums || []).map((a) => a.trim().toLowerCase()),
  );

  const customSongs = bank?.songs || [];
  const customAlbums = bank?.albums || [];

  const customSongTitleSet = new Set(
    customSongs.map((s) => s.title.trim().toLowerCase()),
  );
  const customAlbumTitleSet = new Set(
    customAlbums.map((a) => a.title.trim().toLowerCase()),
  );

  const albumCoverByTitle = new Map<string, string>();
  customAlbums.forEach((a) => {
    if (a.coverArt) {
      albumCoverByTitle.set(a.title.trim().toLowerCase(), a.coverArt);
    }
  });

  const mergedSongs: (NpcDiscographySongEntry & { isBuiltIn?: boolean })[] = [
    ...customSongs.map((s) => ({
      ...s,
      coverArt:
        s.coverArt ||
        (s.albumTitle ? albumCoverByTitle.get(s.albumTitle.trim().toLowerCase()) : undefined),
      isBuiltIn: false,
    })),
  ];

  if (builtIn?.songs) {
    builtIn.songs.forEach((title, idx) => {
      const lower = title.trim().toLowerCase();
      if (!lower || hiddenSongs.has(lower) || customSongTitleSet.has(lower)) return;
      mergedSongs.push({
        id: `builtin-song-${canonical}-${idx}`,
        title,
        isBuiltIn: true,
      });
    });
  }

  const mergedAlbums: (NpcDiscographyAlbumEntry & { isBuiltIn?: boolean })[] = [
    ...customAlbums.map((a) => ({
      ...a,
      songTitles: Array.isArray(a.songTitles) ? a.songTitles : [],
      isBuiltIn: false,
    })),
  ];

  if (builtIn?.albums) {
    builtIn.albums.forEach((title, idx) => {
      const lower = title.trim().toLowerCase();
      if (!lower || hiddenAlbums.has(lower) || customAlbumTitleSet.has(lower)) return;
      mergedAlbums.push({
        id: `builtin-album-${canonical}-${idx}`,
        title,
        songTitles: [],
        isBuiltIn: true,
      });
    });
  }

  return {
    songs: mergedSongs,
    albums: mergedAlbums,
    customSongsCount: customSongs.length,
    customAlbumsCount: customAlbums.length,
  };
}

export function findSongCoverFromBank(
  artistName: string,
  songTitle: string,
  customDiscographies?: Record<string, NpcDiscographyBank>,
): string | undefined {
  if (!artistName || !songTitle || !customDiscographies) return undefined;
  const primary = artistName.split(/\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*/i)[0]?.trim() || artistName;
  const merged = getMergedNpcDiscography(primary, customDiscographies);
  const lowerTitle = songTitle.trim().toLowerCase();
  const hit = merged.songs.find((s) => s.title.trim().toLowerCase() === lowerTitle);
  return hit?.coverArt || undefined;
}

export function findAlbumCoverFromBank(
  artistName: string,
  albumTitle: string,
  customDiscographies?: Record<string, NpcDiscographyBank>,
): string | undefined {
  if (!artistName || !albumTitle || !customDiscographies) return undefined;
  const primary = artistName.split(/\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*/i)[0]?.trim() || artistName;
  const merged = getMergedNpcDiscography(primary, customDiscographies);
  const lowerTitle = albumTitle.trim().toLowerCase();
  const hit = merged.albums.find((a) => a.title.trim().toLowerCase() === lowerTitle);
  return hit?.coverArt || undefined;
}
