import {
  NPC_ARTIST_NAMES,
  getArtistImage,
  isBrokenOrGenericCover,
  isBuiltInNpcDefaultImage,
  resolveCanonicalNpcName,
  setRuntimeNpcOverrides,
} from "../constants";
import { injectMediaIntoState, storeDataUrlInVault } from "../db/db";
import type {
  AlbumChartEntry,
  ChartEntry,
  GameState,
  NpcDiscographyBank,
  NpcRegion,
} from "../types";
import { findAlbumCoverFromBank, findSongCoverFromBank } from "./npcDiscography";

export interface RedMicNpcPack {
  format: "redmic-npc-pack";
  version: 1;
  exportedAt: string;
  nameOverrides: Record<string, string>;
  images: Record<string, string>;
  genreOverrides?: Record<string, string>;
  regionOverrides?: Record<string, NpcRegion[]>;
  discographies?: Record<string, NpcDiscographyBank>;
}

const COLLAB_SPLIT_REGEX =
  /(\s*(?:,\s*|\s+(?:feat\.?|ft\.?|featuring|with|and|&|x|\+|\/)\s+)\s*)/i;

export function replaceArtistNameInString(
  artistField: string | undefined,
  oldToNewLowerMap: Map<string, string>,
): string {
  if (!artistField || typeof artistField !== "string") return artistField || "";
  const trimmed = artistField.trim();
  if (!trimmed) return artistField;

  const exactReplacement = oldToNewLowerMap.get(trimmed.toLowerCase());
  if (exactReplacement) return exactReplacement;

  const parts = artistField.split(COLLAB_SPLIT_REGEX);
  if (parts.length > 1) {
    let changed = false;
    const mapped = parts.map((part, idx) => {
      if (idx % 2 === 1) return part;
      const pTrim = part.trim();
      const rep = oldToNewLowerMap.get(pTrim.toLowerCase());
      if (rep && rep !== pTrim) {
        changed = true;
        return part.replace(pTrim, rep);
      }
      return part;
    });
    if (changed) return mapped.join("");
  }

  return artistField;
}

const resolveImageFromNextImages = (
  artistField: string,
  nextImages: Record<string, string>,
  fallbackCover?: string,
): string | undefined => {
  const trimmed = artistField.trim();
  if (!trimmed) return fallbackCover;
  if (nextImages[trimmed]) return nextImages[trimmed];
  const canonical = resolveCanonicalNpcName(trimmed);
  if (nextImages[canonical]) return nextImages[canonical];
  const primary = trimmed.split(COLLAB_SPLIT_REGEX)[0]?.trim();
  if (primary) {
    if (nextImages[primary]) return nextImages[primary];
    const primaryCanonical = resolveCanonicalNpcName(primary);
    if (nextImages[primaryCanonical]) return nextImages[primaryCanonical];
  }
  return undefined;
};

export function applyNpcOverridesToGameState(
  state: GameState,
  oldToNewMap: Map<string, string>,
  nextImages: Record<string, string>,
  nextOverrides: Record<string, string>,
  updatedImageArtistsLower?: Set<string>,
  nextGenreOverrides: Record<string, string> | undefined = state.npcGenreOverrides,
  nextRegionOverrides: Record<string, NpcRegion[]> | undefined = state.npcRegionOverrides,
  nextDiscographies: Record<string, NpcDiscographyBank> | undefined = state.customNpcDiscographies,
): GameState {
  setRuntimeNpcOverrides(nextOverrides, nextImages, nextGenreOverrides, nextRegionOverrides);

  const oldToNewLower = new Map<string, string>();
  oldToNewMap.forEach((newVal, oldVal) => {
    if (oldVal && newVal) {
      oldToNewLower.set(oldVal.trim().toLowerCase(), newVal.trim());
    }
  });

  const maybeUpdateImage = (
    artistName: string,
    currentCover?: string,
    forceRefreshIfCleared?: boolean,
  ): string | undefined => {
    const directImg = resolveImageFromNextImages(artistName, nextImages);
    const hasCustomMediaCover = Boolean(
      currentCover &&
        !isBrokenOrGenericCover(currentCover) &&
        !isBuiltInNpcDefaultImage(currentCover, artistName),
    );
    if (hasCustomMediaCover) return currentCover;
    if (directImg) return directImg;
    if (forceRefreshIfCleared) {
      return getArtistImage(artistName, undefined, false);
    }
    return currentCover;
  };

  const shouldRefreshArtistImage = (artistName: string): boolean => {
    if (!updatedImageArtistsLower || updatedImageArtistsLower.size === 0) return false;
    const trimmed = artistName.trim().toLowerCase();
    if (updatedImageArtistsLower.has(trimmed)) return true;
    const canonical = resolveCanonicalNpcName(artistName).toLowerCase();
    if (updatedImageArtistsLower.has(canonical)) return true;
    const primary = artistName.split(COLLAB_SPLIT_REGEX)[0]?.trim().toLowerCase();
    return Boolean(primary && updatedImageArtistsLower.has(primary));
  };

  const mapSongCharts = (entries?: ChartEntry[]): ChartEntry[] | undefined => {
    if (!Array.isArray(entries)) return entries;
    let changed = false;
    const next = entries.map((entry) => {
      if (!entry || entry.isPlayerSong) return entry;
      const nextArtist = replaceArtistNameInString(entry.artist, oldToNewLower);
      const refreshImg = shouldRefreshArtistImage(nextArtist);
      const bankSongCover = findSongCoverFromBank(nextArtist, entry.title, nextDiscographies);
      const nextCover = bankSongCover || maybeUpdateImage(nextArtist, entry.coverArt, refreshImg);
      if (nextArtist !== entry.artist || (nextCover && nextCover !== entry.coverArt)) {
        changed = true;
        return {
          ...entry,
          artist: nextArtist,
          coverArt: nextCover || entry.coverArt,
        };
      }
      return entry;
    });
    return changed ? next : entries;
  };

  const mapAlbumCharts = (entries?: AlbumChartEntry[]): AlbumChartEntry[] | undefined => {
    if (!Array.isArray(entries)) return entries;
    let changed = false;
    const next = entries.map((entry) => {
      if (!entry || entry.isPlayerAlbum) return entry;
      const nextArtist = replaceArtistNameInString(entry.artist, oldToNewLower);
      const refreshImg = shouldRefreshArtistImage(nextArtist);
      const bankAlbumCover = findAlbumCoverFromBank(nextArtist, entry.title, nextDiscographies);
      const nextCover = bankAlbumCover || maybeUpdateImage(nextArtist, entry.coverArt, refreshImg);
      if (nextArtist !== entry.artist || (nextCover && nextCover !== entry.coverArt)) {
        changed = true;
        return {
          ...entry,
          artist: nextArtist,
          coverArt: nextCover || entry.coverArt,
        };
      }
      return entry;
    });
    return changed ? next : entries;
  };

  const nextNpcs = (state.npcs || []).map((npc) => {
    const nextArtist = replaceArtistNameInString(npc.artist, oldToNewLower);
    const refreshImg = shouldRefreshArtistImage(nextArtist);
    const customSongCover = findSongCoverFromBank(nextArtist, npc.title, nextDiscographies);
    const nextCover = customSongCover || maybeUpdateImage(nextArtist, npc.coverArt, refreshImg);
    if (nextArtist !== npc.artist || (nextCover && nextCover !== npc.coverArt)) {
      return { ...npc, artist: nextArtist, coverArt: nextCover || npc.coverArt };
    }
    return npc;
  });

  const nextNpcAlbums = (state.npcAlbums || []).map((album) => {
    const nextArtist = replaceArtistNameInString(album.artist, oldToNewLower);
    const refreshImg = shouldRefreshArtistImage(nextArtist);
    const customAlbumCover = findAlbumCoverFromBank(nextArtist, album.title, nextDiscographies);
    const nextCover = customAlbumCover || maybeUpdateImage(nextArtist, album.coverArt, refreshImg);
    if (nextArtist !== album.artist || (nextCover && nextCover !== album.coverArt)) {
      return { ...album, artist: nextArtist, coverArt: nextCover || album.coverArt };
    }
    return album;
  });

  const nextCustomFeatures = (state.customFeatures || []).map((cf) => {
    const nextName = replaceArtistNameInString(cf.name, oldToNewLower);
    const refreshImg = shouldRefreshArtistImage(nextName);
    const nextImg = maybeUpdateImage(nextName, cf.image, refreshImg);
    if (nextName !== cf.name || (nextImg && nextImg !== cf.image)) {
      return { ...cf, name: nextName, image: nextImg || cf.image };
    }
    return cf;
  });

  const nextRadioFormatCharts: Record<string, ChartEntry[]> | undefined = state.radioFormatCharts
    ? Object.fromEntries(
        Object.entries(state.radioFormatCharts).map(([k, list]) => [
          k,
          mapSongCharts(list) || list,
        ]),
      )
    : undefined;

  const mapArchive = (
    archive?: {
      year: number;
      week: number;
      entries: { uniqueId: string; title: string; artist: string; coverArt: string; rank: number }[];
    }[],
  ) => {
    if (!Array.isArray(archive)) return archive;
    return archive.map((wk) => ({
      ...wk,
      entries: (wk.entries || []).map((entry) => {
        const nextArtist = replaceArtistNameInString(entry.artist, oldToNewLower);
        const refreshImg = shouldRefreshArtistImage(nextArtist);
        const nextCover = maybeUpdateImage(nextArtist, entry.coverArt, refreshImg);
        if (nextArtist !== entry.artist || (nextCover && nextCover !== entry.coverArt)) {
          return { ...entry, artist: nextArtist, coverArt: nextCover || entry.coverArt };
        }
        return entry;
      }),
    }));
  };

  const mapNumericNameRecord = (rec?: Record<string, number>): Record<string, number> | undefined => {
    if (!rec) return rec;
    const out: Record<string, number> = {};
    Object.entries(rec).forEach(([k, v]) => {
      const nextKey = replaceArtistNameInString(k, oldToNewLower);
      out[nextKey] = (out[nextKey] || 0) + v;
    });
    return out;
  };

  let nextSpotifyUsAllTimeNo1s = state.spotifyUsAllTimeNo1s;
  if (state.spotifyUsAllTimeNo1s) {
    const out: NonNullable<GameState["spotifyUsAllTimeNo1s"]> = {};
    Object.entries(state.spotifyUsAllTimeNo1s).forEach(([k, val]) => {
      const nextArtist = replaceArtistNameInString(val.artist || k, oldToNewLower);
      const refreshImg = shouldRefreshArtistImage(nextArtist);
      const nextImg = maybeUpdateImage(nextArtist, val.image, refreshImg);
      const keyName = resolveCanonicalNpcName(nextArtist);
      out[keyName] = {
        ...val,
        artist: nextArtist,
        image: nextImg || val.image,
      };
    });
    nextSpotifyUsAllTimeNo1s = out;
  }

  let nextMostNo1Record = state.mostNumberOneDebutsRecord;
  if (nextMostNo1Record) {
    const nextArtist = replaceArtistNameInString(nextMostNo1Record.artist, oldToNewLower);
    const nextImg = maybeUpdateImage(nextArtist, nextMostNo1Record.image, shouldRefreshArtistImage(nextArtist));
    nextMostNo1Record = {
      ...nextMostNo1Record,
      artist: nextArtist,
      image: nextImg || nextMostNo1Record.image,
    };
  }

  let nextMostB200Record = state.mostBillboard200NumberOneDebutsRecord;
  if (nextMostB200Record) {
    const nextArtist = replaceArtistNameInString(nextMostB200Record.artist, oldToNewLower);
    const nextImg = maybeUpdateImage(nextArtist, nextMostB200Record.image, shouldRefreshArtistImage(nextArtist));
    nextMostB200Record = {
      ...nextMostB200Record,
      artist: nextArtist,
      image: nextImg || nextMostB200Record.image,
    };
  }

  const nextArtistsData: GameState["artistsData"] = {};
  for (const artistId of Object.keys(state.artistsData || {})) {
    const data = state.artistsData[artistId];
    if (!data) {
      nextArtistsData[artistId] = data;
      continue;
    }

    const nextSongs = (data.songs || []).map((song) => {
      let songChanged = false;
      let nextNpcArtistName = song.npcArtistName;
      if (nextNpcArtistName) {
        const mapped = replaceArtistNameInString(nextNpcArtistName, oldToNewLower);
        if (mapped !== nextNpcArtistName) {
          nextNpcArtistName = mapped;
          songChanged = true;
        }
      }
      let nextPrimaryArtist = song.primaryArtist;
      if (nextPrimaryArtist) {
        const mapped = replaceArtistNameInString(nextPrimaryArtist, oldToNewLower);
        if (mapped !== nextPrimaryArtist) {
          nextPrimaryArtist = mapped;
          songChanged = true;
        }
      }
      let nextFeatures = song.features;
      if (Array.isArray(song.features) && song.features.length > 0) {
        const mappedFeats = song.features.map((f) => {
          const rep = replaceArtistNameInString(f, oldToNewLower);
          if (rep !== f) songChanged = true;
          return rep;
        });
        if (songChanged) nextFeatures = mappedFeats;
      }
      return songChanged
        ? {
            ...song,
            npcArtistName: nextNpcArtistName,
            primaryArtist: nextPrimaryArtist,
            features: nextFeatures,
          }
        : song;
    });

    const nextIgFollowers = Array.isArray(data.instagramNpcFollowers)
      ? Array.from(
          new Set(
            data.instagramNpcFollowers.map((n) => replaceArtistNameInString(n, oldToNewLower)),
          ),
        )
      : data.instagramNpcFollowers;

    const nextIgFollowing = Array.isArray(data.instagramFollowing)
      ? Array.from(
          new Set(
            data.instagramFollowing.map((n) => replaceArtistNameInString(n, oldToNewLower)),
          ),
        )
      : data.instagramFollowing;

    const nextXUsers = Array.isArray(data.xUsers)
      ? data.xUsers.map((u) => {
          if (u.isPlayer) return u;
          const mappedName = replaceArtistNameInString(u.name, oldToNewLower);
          const refreshImg = shouldRefreshArtistImage(mappedName);
          const nextAvatar = maybeUpdateImage(mappedName, u.avatar, refreshImg);
          if (mappedName !== u.name || (nextAvatar && nextAvatar !== u.avatar)) {
            const newHandle =
              mappedName !== u.name
                ? mappedName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || u.username
                : u.username;
            return {
              ...u,
              name: mappedName,
              username: newHandle,
              avatar: nextAvatar || u.avatar,
            };
          }
          return u;
        })
      : data.xUsers;

    const nextRelationships = Array.isArray(data.relationships)
      ? data.relationships.map((rel) => {
          const nextPartner = replaceArtistNameInString(rel.partnerName, oldToNewLower);
          const nextImg = rel.partnerType === "npc"
            ? maybeUpdateImage(nextPartner, rel.image, shouldRefreshArtistImage(nextPartner))
            : rel.image;
          if (nextPartner !== rel.partnerName || (nextImg && nextImg !== rel.image)) {
            return { ...rel, partnerName: nextPartner, image: nextImg || rel.image };
          }
          return rel;
        })
      : data.relationships;

    nextArtistsData[artistId] = {
      ...data,
      songs: nextSongs,
      instagramNpcFollowers: nextIgFollowers,
      instagramFollowing: nextIgFollowing,
      xUsers: nextXUsers,
      relationships: nextRelationships,
    };
  }

  return {
    ...state,
    npcNameOverrides: nextOverrides,
    npcImages: nextImages,
    npcGenreOverrides: nextGenreOverrides,
    npcRegionOverrides: nextRegionOverrides,
    customNpcDiscographies: nextDiscographies,
    npcs: nextNpcs,
    npcAlbums: nextNpcAlbums,
    customFeatures: nextCustomFeatures,
    billboardHot100: mapSongCharts(state.billboardHot100) || state.billboardHot100,
    billboardBubblingUnder25: mapSongCharts(state.billboardBubblingUnder25),
    billboardTopAlbums: mapAlbumCharts(state.billboardTopAlbums) || state.billboardTopAlbums,
    billboardHot100WeeklyArchive: mapArchive(state.billboardHot100WeeklyArchive),
    ukSinglesChartWeeklyArchive: mapArchive(state.ukSinglesChartWeeklyArchive),
    spotifyGlobal: mapSongCharts(state.spotifyGlobal) || state.spotifyGlobal,
    spotifyUS: mapSongCharts(state.spotifyUS),
    spotifyCanada: mapSongCharts(state.spotifyCanada),
    spotifyUK: mapSongCharts(state.spotifyUK),
    spotifyLatin: mapSongCharts(state.spotifyLatin),
    spotifyAsia: mapSongCharts(state.spotifyAsia),
    spotifyAfrica: mapSongCharts(state.spotifyAfrica),
    kiwiTop100: mapSongCharts(state.kiwiTop100),
    kiwiHot100: mapSongCharts(state.kiwiHot100),
    hotPopSongs: mapSongCharts(state.hotPopSongs) || state.hotPopSongs,
    hotRapRnb: mapSongCharts(state.hotRapRnb) || state.hotRapRnb,
    electronicChart: mapSongCharts(state.electronicChart) || state.electronicChart,
    countryChart: mapSongCharts(state.countryChart) || state.countryChart,
    ukSinglesChart: mapSongCharts(state.ukSinglesChart),
    ukAlbumsChart: mapAlbumCharts(state.ukAlbumsChart),
    radioOverallChart: mapSongCharts(state.radioOverallChart),
    radioFormatCharts: nextRadioFormatCharts,
    radioPopChart: mapSongCharts(state.radioPopChart),
    radioChrChart: mapSongCharts(state.radioChrChart),
    radioAcChart: mapSongCharts(state.radioAcChart),
    radioHotAcChart: mapSongCharts(state.radioHotAcChart),
    radioCountryChart: mapSongCharts(state.radioCountryChart),
    radioClassicHitsChart: mapSongCharts(state.radioClassicHitsChart),
    radioClassicRockChart: mapSongCharts(state.radioClassicRockChart),
    radioActiveRockChart: mapSongCharts(state.radioActiveRockChart),
    radioAltRockChart: mapSongCharts(state.radioAltRockChart),
    radioAaaChart: mapSongCharts(state.radioAaaChart),
    radioUrbanChart: mapSongCharts(state.radioUrbanChart),
    radioUrbanAcChart: mapSongCharts(state.radioUrbanAcChart),
    radioRhythmicChart: mapSongCharts(state.radioRhythmicChart),
    radioAdultHitsChart: mapSongCharts(state.radioAdultHitsChart),
    radioLatinChart: mapSongCharts(state.radioLatinChart),
    radioChristmasChart: mapSongCharts(state.radioChristmasChart),
    spotifyUsAllTimeNo1s: nextSpotifyUsAllTimeNo1s,
    mostNumberOneDebutsRecord: nextMostNo1Record,
    mostBillboard200NumberOneDebutsRecord: nextMostB200Record,
    npcNumberOneDebuts: mapNumericNameRecord(state.npcNumberOneDebuts),
    npcBillboard200NumberOneDebuts: mapNumericNameRecord(state.npcBillboard200NumberOneDebuts),
    hot100No1HitsThisDecade: mapNumericNameRecord(state.hot100No1HitsThisDecade),
    b200No1AlbumsThisDecade: mapNumericNameRecord(state.b200No1AlbumsThisDecade),
    artistsData: nextArtistsData,
  };
}

export async function exportNpcPack(state: GameState): Promise<RedMicNpcPack> {
  const existingOverrides = state.npcNameOverrides || {};
  const allCanonicalNames = Array.from(
    new Set([...NPC_ARTIST_NAMES, ...Object.keys(existingOverrides)]),
  ).sort((a, b) => a.localeCompare(b));

  const fullNameMap: Record<string, string> = {};
  for (const canonical of allCanonicalNames) {
    fullNameMap[canonical] = existingOverrides[canonical] || canonical;
  }

  // Export all stored NPC profile images + custom discography covers with IndexedDB media resolved into portable data URLs
  const hydratedMediaWrapper = await injectMediaIntoState({
    npcImages: state.npcImages || {},
    customNpcDiscographies: state.customNpcDiscographies || {},
  });
  const exportedImages: Record<string, string> = {
    ...((hydratedMediaWrapper as any)?.npcImages || {}),
  };
  const exportedDiscographies: Record<string, NpcDiscographyBank> = {
    ...((hydratedMediaWrapper as any)?.customNpcDiscographies || {}),
  };

  return {
    format: "redmic-npc-pack",
    version: 1,
    exportedAt: new Date().toISOString(),
    nameOverrides: fullNameMap,
    images: exportedImages,
    ...(state.npcGenreOverrides && Object.keys(state.npcGenreOverrides).length > 0
      ? { genreOverrides: state.npcGenreOverrides }
      : {}),
    ...(state.npcRegionOverrides && Object.keys(state.npcRegionOverrides).length > 0
      ? { regionOverrides: state.npcRegionOverrides }
      : {}),
    ...(Object.keys(exportedDiscographies).length > 0
      ? { discographies: exportedDiscographies }
      : {}),
  };
}

export async function parseAndVaultNpcPack(rawData: any): Promise<{
  nameOverrides: Record<string, string>;
  images: Record<string, string>;
  genreOverrides?: Record<string, string>;
  regionOverrides?: Record<string, NpcRegion[]>;
  discographies?: Record<string, NpcDiscographyBank>;
}> {
  if (!rawData || typeof rawData !== "object" || Array.isArray(rawData)) {
    throw new Error("Invalid NPC pack file: expected a JSON object.");
  }

  const rawNames: Record<string, unknown> =
    (rawData.nameOverrides && typeof rawData.nameOverrides === "object"
      ? rawData.nameOverrides
      : null) ||
    (rawData.names && typeof rawData.names === "object" ? rawData.names : null) ||
    (rawData.npcs && typeof rawData.npcs === "object" ? rawData.npcs : null) ||
    (!rawData.images && !rawData.profilePictures && !rawData.format ? rawData : {});

  const rawImages: Record<string, unknown> =
    (rawData.images && typeof rawData.images === "object" ? rawData.images : null) ||
    (rawData.profilePictures && typeof rawData.profilePictures === "object"
      ? rawData.profilePictures
      : null) ||
    (rawData.npcImages && typeof rawData.npcImages === "object" ? rawData.npcImages : null) ||
    {};

  const nameOverrides: Record<string, string> = {};
  for (const [key, val] of Object.entries(rawNames)) {
    if (typeof val !== "string") continue;
    const trimmedVal = val.trim();
    const canonical = resolveCanonicalNpcName(key);
    if (trimmedVal && trimmedVal !== canonical) {
      nameOverrides[canonical] = trimmedVal;
    }
  }

  const images: Record<string, string> = {};
  for (const [key, val] of Object.entries(rawImages)) {
    if (typeof val !== "string") continue;
    const trimmedImg = val.trim();
    if (!trimmedImg) continue;
    let finalUrl = trimmedImg;
    if (trimmedImg.startsWith("data:")) {
      finalUrl = await storeDataUrlInVault(trimmedImg);
    }
    const canonical = resolveCanonicalNpcName(key);
    const displayName = nameOverrides[canonical] || key.trim();
    images[canonical] = finalUrl;
    if (displayName) {
      images[displayName] = finalUrl;
    }
  }

  let genreOverrides: Record<string, string> | undefined;
  if (rawData.genreOverrides && typeof rawData.genreOverrides === "object") {
    genreOverrides = {};
    for (const [key, val] of Object.entries(rawData.genreOverrides)) {
      if (typeof val === "string" && val.trim()) {
        genreOverrides[resolveCanonicalNpcName(key)] = val.trim();
      }
    }
  }

  let regionOverrides: Record<string, NpcRegion[]> | undefined;
  if (rawData.regionOverrides && typeof rawData.regionOverrides === "object") {
    regionOverrides = {};
    for (const [key, val] of Object.entries(rawData.regionOverrides)) {
      if (Array.isArray(val)) {
        regionOverrides[resolveCanonicalNpcName(key)] = val.filter(
          (r): r is NpcRegion => typeof r === "string",
        );
      }
    }
  }

  let discographies: Record<string, NpcDiscographyBank> | undefined;
  if (rawData.discographies && typeof rawData.discographies === "object") {
    discographies = {};
    for (const [key, bankVal] of Object.entries(rawData.discographies)) {
      if (!bankVal || typeof bankVal !== "object") continue;
      const canonical = resolveCanonicalNpcName(key);
      const rawBank = bankVal as any;
      const songs = Array.isArray(rawBank.songs)
        ? await Promise.all(
            rawBank.songs
              .filter((s: any) => s && typeof s.title === "string" && s.title.trim())
              .map(async (s: any) => ({
                id: String(s.id || `song_${Math.random().toString(36).slice(2, 10)}`),
                title: s.title.trim(),
                ...(s.albumTitle ? { albumTitle: String(s.albumTitle) } : {}),
                ...(typeof s.coverArt === "string" && s.coverArt.trim()
                  ? {
                      coverArt: s.coverArt.trim().startsWith("data:")
                        ? await storeDataUrlInVault(s.coverArt.trim())
                        : s.coverArt.trim(),
                    }
                  : {}),
              })),
          )
        : [];
      const albums = Array.isArray(rawBank.albums)
        ? await Promise.all(
            rawBank.albums
              .filter((a: any) => a && typeof a.title === "string" && a.title.trim())
              .map(async (a: any) => ({
                id: String(a.id || `album_${Math.random().toString(36).slice(2, 10)}`),
                title: a.title.trim(),
                songTitles: Array.isArray(a.songTitles)
                  ? a.songTitles.map((t: any) => String(t)).filter(Boolean)
                  : [],
                ...(typeof a.coverArt === "string" && a.coverArt.trim()
                  ? {
                      coverArt: a.coverArt.trim().startsWith("data:")
                        ? await storeDataUrlInVault(a.coverArt.trim())
                        : a.coverArt.trim(),
                    }
                  : {}),
              })),
          )
        : [];
      discographies[canonical] = {
        songs,
        albums,
        ...(Array.isArray(rawBank.hiddenBuiltInSongs)
          ? { hiddenBuiltInSongs: rawBank.hiddenBuiltInSongs }
          : {}),
        ...(Array.isArray(rawBank.hiddenBuiltInAlbums)
          ? { hiddenBuiltInAlbums: rawBank.hiddenBuiltInAlbums }
          : {}),
      };
    }
  }

  return {
    nameOverrides,
    images,
    genreOverrides,
    regionOverrides,
    discographies,
  };
}
