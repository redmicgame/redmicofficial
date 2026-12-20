import {
  Artist,
  ArtistData,
  ChartEntry,
  ChartHistory,
  DionStatsCardData,
  DionStatsCardItem,
  GameDate,
  GameState,
  Group,
  NpcAlbum,
  NpcSong,
  Release,
  Song,
  XPost,
  XUser,
} from "../types";
import { getArtistImage, NPC_ARTIST_GENRES } from "../constants";
import { getMediaUrl } from "./artistAgeUtils";

export const DION_STATS_AVATAR =
  "/assets/aistudio/A050C4FC-88B5-4D36-ABB9-840DA38E487E_4dfa3f7d.jpeg";

export const dionStatsXUser: XUser = {
  id: "dionstats",
  name: "Dion Stats",
  username: "dionstats",
  avatar: DION_STATS_AVATAR,
  isVerified: true,
  bio: "Real-time Greenify stats, debut records, chart comparisons & streaming milestones.",
  followersCount: 1850000,
  followingCount: 1,
};

export function formatDionCompact(num: number, withPlus = false): string {
  const n = Math.max(0, Math.round(num || 0));
  const prefix = withPlus && n > 0 ? "+" : "";
  if (n >= 1_000_000_000) {
    const val = (n / 1_000_000_000).toFixed(1).replace(/\.0$/, "");
    return `${prefix}${val}B`;
  }
  if (n >= 1_000_000) {
    const val =
      n >= 100_000_000
        ? Math.round(n / 1_000_000).toString()
        : (n / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${prefix}${val}M`;
  }
  if (n >= 1_000) {
    const val =
      n >= 100_000 || n >= 10_000
        ? Math.round(n / 1_000).toString()
        : (n / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${prefix}${val}K`;
  }
  return `${prefix}${n.toLocaleString("en-US")}`;
}

export function normalizeDionGenre(genre?: string): string {
  const g = (genre || "").trim().toLowerCase();
  if (!g) return "Pop";
  if (g === "hip-hop" || g === "hip hop" || g === "rap") return "Hip Hop";
  if (g === "r&b" || g === "rnb") return "R&B";
  if (g === "k-pop" || g === "kpop") return "K-Pop";
  if (g === "pop") return "Pop";
  if (g === "country") return "Country";
  if (g === "latin" || g === "reggaeton") return "Latin";
  if (g === "rock") return "Rock";
  if (g === "indie" || g === "alternative") return "Indie";
  if (g === "electronic" || g === "edm" || g === "dance") return "Electronic";
  if (g === "reggae") return "Reggae";
  if (g === "afrobeats" || g === "afrobeat") return "Afrobeats";
  if (g === "christmas" || g === "holiday") return "Christmas";
  return genre!.trim();
}

export function estimateNpcAllTimeStreams(
  npc: NpcSong,
  weeklyStreamsNow: number,
  currentDate: GameDate,
  chartHistory?: ChartHistory
): number {
  const anyNpc = npc as any;
  if (typeof anyNpc.totalStreams === "number" && anyNpc.totalStreams > 0) {
    return anyNpc.totalStreams;
  }
  const currentAbsWeek = currentDate.year * 52 + currentDate.week;
  const relYear =
    npc.releaseDate?.year ?? npc.debutYear ?? currentDate.year - 1;
  const relWeek = npc.releaseDate?.week ?? npc.debutWeek ?? 1;
  const releaseAbsWeek = relYear * 52 + relWeek;
  const weeksOld = Math.max(2, Math.min(140, currentAbsWeek - releaseAbsWeek + 1));
  const chartWeeks = chartHistory?.[npc.uniqueId]?.weeksOnChart || 0;
  const effectiveWeeks = Math.max(weeksOld, chartWeeks, 4);

  const baseWeekly =
    weeklyStreamsNow > 0
      ? weeklyStreamsNow
      : Math.max(1_200_000, Math.round((npc.basePopularity || 65) * 280_000));

  // Realistic career accumulation curve calibrated around NPC popularity tiers
  const avgRetention = Math.min(0.85, 0.35 + (npc.basePopularity || 50) * 0.0045);
  const hash = (npc.uniqueId || npc.title || "")
    .split("")
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const variance = 0.85 + (hash % 31) / 100;
  return Math.max(
    weeklyStreamsNow,
    Math.round(baseWeekly * effectiveWeeks * avgRetention * variance)
  );
}

const getPlayerPortrait = (
  artistProfile: Artist | Group | undefined | null,
  artistData: ArtistData
): string => {
  return (
    artistProfile?.image ||
    artistProfile?.imageUrl ||
    getMediaUrl(artistData.artistImages?.[0]) ||
    ""
  );
};

const getCleanSongTitle = (title: string): string => {
  return (title || "")
    .replace(/\s*\(feat\.[^)]+\)/gi, "")
    .trim();
};

const isMajorAlbum = (rel: Release): boolean => {
  return (
    rel.type === "Album" ||
    rel.type === "Album (Deluxe)" ||
    rel.type === "Studio Album" ||
    rel.type === "Mixtape" ||
    rel.type === "EP" ||
    rel.type === "Soundtrack" ||
    rel.type === "Deluxe" ||
    rel.type === "Compilation" ||
    rel.type === "Live Album"
  );
};

export function ensureDionStatsUser(xUsers: XUser[]): XUser[] {
  if (xUsers.some((u) => u.id === "dionstats")) return xUsers;
  return [...xUsers, dionStatsXUser];
}

export function buildDionBeefAllTimePost(params: {
  artistProfile: Artist | Group | undefined | null;
  artistData: ArtistData;
  targetArtistName: string;
  npcs: NpcSong[];
  npcImages?: Record<string, string>;
  npcWeeklyStreamsMap?: Map<string, number>;
  chartHistory?: ChartHistory;
  date: GameDate;
}): XPost | null {
  const {
    artistProfile,
    artistData,
    targetArtistName,
    npcs,
    npcImages,
    npcWeeklyStreamsMap,
    chartHistory,
    date,
  } = params;
  if (!artistProfile || !targetArtistName) return null;

  const playerPortrait = getPlayerPortrait(artistProfile, artistData);
  const npcPortrait = getArtistImage(
    targetArtistName,
    npcImages?.[targetArtistName]
  );

  const playerSongs: DionStatsCardItem[] = (artistData.songs || [])
    .filter(
      (s) =>
        s.isReleased &&
        !s.isTakenDown &&
        !s.remixOfSongId &&
        (s.streams || 0) > 0
    )
    .map((s) => ({
      title: getCleanSongTitle(s.title),
      subtitle: artistProfile.name,
      valueText: formatDionCompact(s.streams || 0),
      imageUrl: playerPortrait || s.coverArt || "",
      isPlayer: true,
      _raw: s.streams || 0,
    })) as any;

  const targetLower = targetArtistName.trim().toLowerCase();
  const npcSongsRaw = (npcs || []).filter(
    (n) => (n.artist || "").trim().toLowerCase() === targetLower
  );

  const npcItems = npcSongsRaw.map((n) => {
    const weekly =
      npcWeeklyStreamsMap?.get(n.uniqueId) ??
      Math.max(1_000_000, Math.round((n.basePopularity || 65) * 260_000));
    const total = estimateNpcAllTimeStreams(n, weekly, date, chartHistory);
    return {
      title: getCleanSongTitle(n.title),
      subtitle: n.artist,
      valueText: formatDionCompact(total),
      imageUrl: npcPortrait || n.coverArt || "",
      isPlayer: false,
      _raw: total,
    };
  });

  // Dedupe by lowercase title+isPlayer
  const seen = new Set<string>();
  const combined = [...playerSongs, ...npcItems]
    .filter((item: any) => {
      const k = `${item.isPlayer ? "p" : "n"}_${item.title.toLowerCase()}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a: any, b: any) => b._raw - a._raw)
    .slice(0, 12)
    .map(({ _raw, ...rest }: any) => rest as DionStatsCardItem);

  if (combined.length < 2) return null;

  const cardData: DionStatsCardData = {
    variant: "beef_all_time",
    items: combined,
  };

  return {
    id: crypto.randomUUID(),
    authorId: "dionstats",
    content: `most-streamed songs between ${artistProfile.name} & ${targetArtistName} on Greenify:`,
    dionStatsCard: cardData,
    likes: Math.floor(Math.random() * 55000) + 18000,
    retweets: Math.floor(Math.random() * 14000) + 3500,
    views: Math.floor(Math.random() * 950000) + 250000,
    date,
  };
}

export function buildDionBeefWeeklyPost(params: {
  artistProfile: Artist | Group | undefined | null;
  artistData: ArtistData;
  targetArtistName: string;
  npcs: NpcSong[];
  npcImages?: Record<string, string>;
  npcWeeklyStreamsMap?: Map<string, number>;
  chartHistory?: ChartHistory;
  date: GameDate;
}): XPost | null {
  const {
    artistProfile,
    artistData,
    targetArtistName,
    npcs,
    npcImages,
    npcWeeklyStreamsMap,
    chartHistory,
    date,
  } = params;
  if (!artistProfile || !targetArtistName) return null;

  const playerPortrait = getPlayerPortrait(artistProfile, artistData);
  const npcPortrait = getArtistImage(
    targetArtistName,
    npcImages?.[targetArtistName]
  );

  const playerItems = (artistData.songs || [])
    .filter((s) => s.isReleased && !s.isTakenDown && !s.remixOfSongId)
    .map((s) => {
      const weekly =
        s.lastWeekStreams && s.lastWeekStreams > 0
          ? s.lastWeekStreams
          : s.dailyStreams?.length
          ? s.dailyStreams.slice(-7).reduce((a, b) => a + (b || 0), 0)
          : s.lastDayStreams
          ? s.lastDayStreams * 7
          : 0;
      const total = Math.max(weekly, s.streams || 0);
      return {
        title: getCleanSongTitle(s.title),
        subtitle: artistProfile.name,
        valueText: formatDionCompact(weekly, true),
        subValueText: formatDionCompact(total),
        imageUrl: playerPortrait || s.coverArt || "",
        isPlayer: true,
        _rawWeekly: weekly,
      };
    })
    .filter((i) => i._rawWeekly > 0);

  const targetLower = targetArtistName.trim().toLowerCase();
  const npcItems = (npcs || [])
    .filter((n) => (n.artist || "").trim().toLowerCase() === targetLower)
    .map((n) => {
      const weekly =
        npcWeeklyStreamsMap?.get(n.uniqueId) ??
        Math.max(500_000, Math.round((n.basePopularity || 60) * 200_000));
      const total = estimateNpcAllTimeStreams(n, weekly, date, chartHistory);
      return {
        title: getCleanSongTitle(n.title),
        subtitle: n.artist,
        valueText: formatDionCompact(weekly, true),
        subValueText: formatDionCompact(total),
        imageUrl: npcPortrait || n.coverArt || "",
        isPlayer: false,
        _rawWeekly: weekly,
      };
    })
    .filter((i) => i._rawWeekly > 0);

  const seen = new Set<string>();
  const combined = [...playerItems, ...npcItems]
    .filter((item) => {
      const k = `${item.isPlayer ? "p" : "n"}_${item.title.toLowerCase()}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => b._rawWeekly - a._rawWeekly)
    .slice(0, 9)
    .map(({ _rawWeekly, ...rest }) => rest as DionStatsCardItem);

  if (combined.length < 2) return null;

  const cardData: DionStatsCardData = {
    variant: "beef_weekly",
    items: combined,
  };

  return {
    id: crypto.randomUUID(),
    authorId: "dionstats",
    content: `Most-streamed songs between ${artistProfile.name} & ${targetArtistName} on Greenify last week:`,
    dionStatsCard: cardData,
    likes: Math.floor(Math.random() * 48000) + 15000,
    retweets: Math.floor(Math.random() * 12000) + 2800,
    views: Math.floor(Math.random() * 820000) + 200000,
    date,
  };
}

export function processDionStatsWeeklyPosts(params: {
  artistId: string;
  artistProfile: Artist | Group | undefined | null;
  artistData: ArtistData;
  newDate: GameDate;
  isDailyMode: boolean;
  activeBeefTarget?: string | null;
  yearlyAlbumDebuts?: Record<string, any[]>;
  top200Albums: any[];
  npcAlbums: NpcAlbum[];
  npcs: NpcSong[];
  npcImages?: Record<string, string>;
  npcWeeklyStreamsMap: Map<string, number>;
  chartHistory?: ChartHistory;
  albumChartHistory?: ChartHistory;
  spotifyUsAllTimeNo1s?: Record<
    string,
    { artist: string; genre: string; image?: string; songs: string[] }
  >;
  newSpotifyUsNo1Genre?: string | null;
}): XPost[] {
  const {
    artistProfile,
    artistData,
    newDate,
    isDailyMode,
    activeBeefTarget,
    yearlyAlbumDebuts,
    top200Albums,
    npcAlbums,
    npcs,
    npcImages,
    npcWeeklyStreamsMap,
    chartHistory,
    albumChartHistory,
    spotifyUsAllTimeNo1s,
    newSpotifyUsNo1Genre,
  } = params;

  if (!artistProfile) return [];
  const posts: XPost[] = [];
  const newAbsWeek = newDate.year * 52 + newDate.week;
  const playerMainGenre = normalizeDionGenre((artistProfile as any).genre);
  const playerPortrait = getPlayerPortrait(artistProfile, artistData);

  // TWEET 1: Updates the week after releasing a new song (highest Greenify debuts with song cover)
  const untweetedNewSongs = (artistData.songs || []).filter((s) => {
    if (!s.isReleased || s.isTakenDown || !s.releaseDate) return false;
    if (s.hasTweetedDionDebuts) return false;
    const wDiff = newAbsWeek - (s.releaseDate.year * 52 + s.releaseDate.week);
    return wDiff >= 1 && wDiff <= 2;
  });

  if (untweetedNewSongs.length > 0) {
    untweetedNewSongs.forEach((s) => {
      s.hasTweetedDionDebuts = true;
    });

    const allDebutItems = (artistData.songs || [])
      .filter((s) => s.isReleased && !s.isTakenDown && !s.remixOfSongId)
      .map((s) => {
        const weeklyDebut =
          (s.firstWeekStreams && s.firstWeekStreams > 0
            ? s.firstWeekStreams
            : s.lastWeekStreams && s.lastWeekStreams > 0
            ? s.lastWeekStreams
            : s.streams || 0);
        const debutVal = isDailyMode
          ? (s.dailyStreams?.[0] && s.dailyStreams[0] > 0
              ? s.dailyStreams[0]
              : Math.round(weeklyDebut / 7))
          : weeklyDebut;
        return {
          title: getCleanSongTitle(s.title),
          valueText: formatDionCompact(debutVal),
          imageUrl: s.coverArt || playerPortrait,
          isPlayer: true,
          _raw: debutVal,
        };
      })
      .filter((item) => item._raw > 0)
      .sort((a, b) => b._raw - a._raw)
      .slice(0, 9)
      .map(({ _raw, ...rest }) => rest as DionStatsCardItem);

    if (allDebutItems.length > 0) {
      const possessive = artistProfile.name.endsWith("s")
        ? `${artistProfile.name}'`
        : `${artistProfile.name}'s`;
      posts.push({
        id: crypto.randomUUID(),
        authorId: "dionstats",
        content: `${possessive} biggest debuts on Greenify:`,
        dionStatsCard: {
          variant: "song_debuts",
          items: allDebutItems,
        },
        likes: Math.floor(Math.random() * 42000) + 12000,
        retweets: Math.floor(Math.random() * 9000) + 2000,
        views: Math.floor(Math.random() * 750000) + 180000,
        date: newDate,
      });
    }
  }

  // TWEET 2: In your main genre, artists with highest first-week sales debut in Heat 200 (updates week after releasing an album)
  const untweetedAlbums = (artistData.releases || []).filter((rel) => {
    if (!rel.isReleased || rel.isTakenDown || rel.standardEditionId) return false;
    if (!isMajorAlbum(rel) || !rel.releaseDate) return false;
    if (rel.hasTweetedDionHeat200Debut) return false;
    const wDiff = newAbsWeek - (rel.releaseDate.year * 52 + rel.releaseDate.week);
    return wDiff >= 1 && wDiff <= 3;
  });

  if (untweetedAlbums.length > 0) {
    untweetedAlbums.forEach((rel) => {
      rel.hasTweetedDionHeat200Debut = true;
    });

    const debutPool: Array<{
      artist: string;
      title: string;
      sales: number;
      imageUrl: string;
      isPlayer: boolean;
    }> = [];

    const pushDebut = (entry: {
      artist: string;
      title: string;
      sales: number;
      imageUrl: string;
      isPlayer: boolean;
    }) => {
      if (!entry.title || !entry.artist || entry.sales <= 0) return;
      const idx = debutPool.findIndex(
        (d) =>
          d.artist.toLowerCase() === entry.artist.toLowerCase() &&
          d.title.toLowerCase() === entry.title.toLowerCase()
      );
      if (idx >= 0) {
        if (entry.sales > debutPool[idx].sales) {
          debutPool[idx] = entry;
        }
      } else {
        debutPool.push(entry);
      }
    };

    // 1. Tracked yearlyAlbumDebuts across all years
    if (yearlyAlbumDebuts) {
      Object.values(yearlyAlbumDebuts).forEach((list) => {
        if (!Array.isArray(list)) return;
        list.forEach((d: any) => {
          const entryGenre = normalizeDionGenre(
            d.genre ||
              (d.isPlayerAlbum ? playerMainGenre : NPC_ARTIST_GENRES[d.artist])
          );
          if (entryGenre !== playerMainGenre) return;
          const portrait = d.isPlayerAlbum
            ? playerPortrait || d.coverArt || ""
            : getArtistImage(d.artist, npcImages?.[d.artist]) || d.coverArt || "";
          pushDebut({
            artist: d.artist,
            title: d.title,
            sales: Math.round(d.sales || 0),
            imageUrl: portrait,
            isPlayer: !!d.isPlayerAlbum,
          });
        });
      });
    }

    // 2. Player released albums matching main genre
    (artistData.releases || []).forEach((rel) => {
      if (!rel.isReleased || rel.isTakenDown || !isMajorAlbum(rel)) return;
      if (rel.standardEditionId) return;
      const units = Math.round(
        rel.firstWeekActivity ||
          rel.firstWeekSales ||
          (rel.firstWeekStreams ? rel.firstWeekStreams / 1500 : 0) ||
          rel.copiesSold ||
          0
      );
      if (units <= 0) return;
      pushDebut({
        artist: artistProfile.name,
        title: rel.title,
        sales: units,
        imageUrl: playerPortrait || rel.coverArt || "",
        isPlayer: true,
      });
    });

    // 3. Fallback from top200Albums & charted npcAlbums matching main genre
    (top200Albums || []).forEach((album: any) => {
      const entryGenre = normalizeDionGenre(
        album.genre ||
          (album.isPlayerAlbum ? playerMainGenre : NPC_ARTIST_GENRES[album.artist])
      );
      if (entryGenre !== playerMainGenre) return;
      const portrait = album.isPlayerAlbum
        ? playerPortrait || album.coverArt || ""
        : getArtistImage(album.artist, npcImages?.[album.artist]) ||
          album.coverArt ||
          "";
      pushDebut({
        artist: album.artist,
        title: album.title,
        sales: Math.round(album.weeklyActivity || album.weeklySales || 0),
        imageUrl: portrait,
        isPlayer: !!album.isPlayerAlbum,
      });
    });

    if (debutPool.length < 12 && albumChartHistory) {
      (npcAlbums || []).forEach((na) => {
        const g = normalizeDionGenre(na.genre || NPC_ARTIST_GENRES[na.artist]);
        if (g !== playerMainGenre) return;
        if (!albumChartHistory[na.uniqueId]) return;
        const estUnits = Math.max(
          25000,
          Math.round((na.salesPotential || 50) * 4200)
        );
        pushDebut({
          artist: na.artist,
          title: na.title,
          sales: estUnits,
          imageUrl:
            getArtistImage(na.artist, npcImages?.[na.artist]) || na.coverArt || "",
          isPlayer: false,
        });
      });
    }

    debutPool.sort((a, b) => b.sales - a.sales);
    const top12 = debutPool.slice(0, 12);

    if (top12.length > 0) {
      posts.push({
        id: crypto.randomUUID(),
        authorId: "dionstats",
        content: `Biggest Heat 200 first-week debuts by ${playerMainGenre} artists:`,
        dionStatsCard: {
          variant: "heat200_genre_debuts",
          items: top12.map((d) => ({
            title: d.title,
            subtitle: d.artist,
            valueText: formatDionCompact(d.sales),
            imageUrl: d.imageUrl,
            isPlayer: d.isPlayer,
          })),
        },
        likes: Math.floor(Math.random() * 68000) + 22000,
        retweets: Math.floor(Math.random() * 16000) + 4200,
        views: Math.floor(Math.random() * 1200000) + 320000,
        date: newDate,
      });
    }
  }

  // TWEET 3 & 5: During a beef
  const beefTarget = activeBeefTarget || artistData.fanWarStatus?.targetArtistName;
  if (beefTarget) {
    // Tweet 3: All-time comparison (posted once per beef if not already posted on POST_X_POST)
    const beefKeyPrefix = `${beefTarget.toLowerCase()}_`;
    if (
      !artistData.dionStatsLastBeefAllTimeKey ||
      !artistData.dionStatsLastBeefAllTimeKey.startsWith(beefKeyPrefix) ||
      Math.abs(
        newAbsWeek -
          Number(artistData.dionStatsLastBeefAllTimeKey.split("_")[1] || 0)
      ) > 5
    ) {
      const beefAllTimePost = buildDionBeefAllTimePost({
        artistProfile,
        artistData,
        targetArtistName: beefTarget,
        npcs,
        npcImages,
        npcWeeklyStreamsMap,
        chartHistory,
        date: newDate,
      });
      if (beefAllTimePost) {
        artistData.dionStatsLastBeefAllTimeKey = `${beefTarget.toLowerCase()}_${newAbsWeek}`;
        posts.push(beefAllTimePost);
      }
    }

    // Tweet 5: Last week's streams comparison during a beef (once per week of beef)
    if (artistData.dionStatsLastBeefWeeklyWeek !== newAbsWeek) {
      const beefWeeklyPost = buildDionBeefWeeklyPost({
        artistProfile,
        artistData,
        targetArtistName: beefTarget,
        npcs,
        npcImages,
        npcWeeklyStreamsMap,
        chartHistory,
        date: newDate,
      });
      if (beefWeeklyPost) {
        artistData.dionStatsLastBeefWeeklyWeek = newAbsWeek;
        posts.push(beefWeeklyPost);
      }
    }
  }

  // TWEET 4: Your most streamed songs, posted every 10 weeks
  if (
    newAbsWeek % 10 === 0 &&
    artistData.dionStatsLastMostStreamedWeek !== newAbsWeek
  ) {
    const mostStreamed = (artistData.songs || [])
      .filter(
        (s) =>
          s.isReleased &&
          !s.isTakenDown &&
          !s.remixOfSongId &&
          (s.streams || 0) > 0
      )
      .sort((a, b) => (b.streams || 0) - (a.streams || 0))
      .slice(0, 12);

    if (mostStreamed.length > 0) {
      artistData.dionStatsLastMostStreamedWeek = newAbsWeek;
      posts.push({
        id: crypto.randomUUID(),
        authorId: "dionstats",
        content: `most-streamed ${artistProfile.name} songs on Greenify:`,
        dionStatsCard: {
          variant: "most_streamed_songs",
          items: mostStreamed.map((s) => ({
            title: getCleanSongTitle(s.title),
            valueText: formatDionCompact(s.streams || 0),
            imageUrl: s.coverArt || playerPortrait,
            isPlayer: true,
          })),
        },
        likes: Math.floor(Math.random() * 52000) + 15000,
        retweets: Math.floor(Math.random() * 11000) + 2500,
        views: Math.floor(Math.random() * 880000) + 210000,
        date: newDate,
      });
    }
  }

  // TWEET 6: Your genre artists with the most all-time #1 on US Greenify
  if (spotifyUsAllTimeNo1s) {
    const genreArtists = Object.values(spotifyUsAllTimeNo1s)
      .filter(
        (entry) =>
          normalizeDionGenre(entry.genre) === playerMainGenre &&
          entry.songs &&
          entry.songs.length > 0
      )
      .sort((a, b) => b.songs.length - a.songs.length);

    if (genreArtists.length > 0) {
      const signature = genreArtists
        .slice(0, 7)
        .map((a) => `${a.artist}:${a.songs.length}`)
        .join("|");
      const newNo1InPlayerGenre =
        newSpotifyUsNo1Genre &&
        normalizeDionGenre(newSpotifyUsNo1Genre) === playerMainGenre &&
        artistData.dionStatsLastUsNo1Signature !== signature;
      const periodicTrigger =
        newAbsWeek % 12 === 0 &&
        artistData.dionStatsLastUsNo1PostWeek !== newAbsWeek;

      if (newNo1InPlayerGenre || periodicTrigger) {
        artistData.dionStatsLastUsNo1PostWeek = newAbsWeek;
        artistData.dionStatsLastUsNo1Signature = signature;

        // Build tied ranking lines (#1 Artist - 3, #2 ArtistA, ArtistB - 2...)
        const countGroups = new Map<number, string[]>();
        genreArtists.forEach((a) => {
          const c = a.songs.length;
          if (!countGroups.has(c)) countGroups.set(c, []);
          countGroups.get(c)!.push(a.artist);
        });
        const sortedCounts = Array.from(countGroups.keys()).sort(
          (a, b) => b - a
        );
        const rankLines = sortedCounts.slice(0, 5).map((count, idx) => {
          const names = countGroups.get(count)!.join(", ");
          return `#${idx + 1} ${names} - ${count}`;
        });

        const top7 = genreArtists.slice(0, 7);
        posts.push({
          id: crypto.randomUUID(),
          authorId: "dionstats",
          content: `${playerMainGenre} artists with the most #1 songs on the US Greenify chart:\n\n${rankLines.join("\n")}`,
          dionStatsCard: {
            variant: "us_no1_by_genre",
            items: top7.map((entry) => {
              const isPlayer =
                entry.artist.toLowerCase() === artistProfile.name.toLowerCase();
              return {
                title: entry.artist,
                extraTitles: entry.songs.slice(0, 5),
                valueText: String(entry.songs.length),
                imageUrl: isPlayer
                  ? playerPortrait || entry.image || ""
                  : getArtistImage(entry.artist, npcImages?.[entry.artist]) ||
                    entry.image ||
                    "",
                isPlayer,
              };
            }),
          },
          likes: Math.floor(Math.random() * 64000) + 18000,
          retweets: Math.floor(Math.random() * 14000) + 3200,
          views: Math.floor(Math.random() * 1100000) + 290000,
          date: newDate,
        });
      }
    }
  }

  return posts;
}
