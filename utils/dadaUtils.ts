import { getArtistColorAvatar, getArtistImage } from "../constants";
import {
  Artist,
  ArtistData,
  DadaCategory,
  DadaCategoryName,
  DadaContender,
  Email,
  FycBannerData,
  GameAction,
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
import { kpopChartsXUser, getDadaAwardsPosterImage } from "./kpopChartsUtils";

export const DADA_CATEGORIES: DadaCategoryName[] = [
  "Artist Of The Year",
  "Best Album",
  "Best Song",
  "Best K-Rap",
  "Fan's Choice",
  "Best Stans",
  "K-Pop Music Visionary",
  "Best New Artist",
];

export const dadaAwardsXUser: XUser = {
  id: "dadaawards",
  name: "DADA Awards",
  username: "DADAawards",
  avatar:
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse"><stop stop-color="#18181b"/><stop offset="1" stop-color="#4c1d95"/></linearGradient><linearGradient id="s" x1="16" y1="12" x2="48" y2="50" gradientUnits="userSpaceOnUse"><stop stop-color="#fde047"/><stop offset="0.55" stop-color="#f59e0b"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><rect width="64" height="64" rx="32" fill="url(#g)"/><path d="M32 12L37.5 23.5L50 25.3L41 34.1L43.1 46.5L32 40.7L20.9 46.5L23 34.1L14 25.3L26.5 23.5L32 12Z" fill="url(#s)"/><text x="32" y="57" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="8.5" font-weight="900" fill="#fde047" letter-spacing="1.2">DADA</text></svg>'
    ),
  isVerified: true,
  bio: "Official account of the DADA Awards 🏆 Honoring K-Pop music, iconic stages & dedicated fandoms worldwide. #DADAAwards",
  followersCount: 6850000,
  followingCount: 42,
};

export interface KpopNpcAct {
  artistName: string;
  fandomName: string;
  hitSong: string;
  rapSong: string;
  albumTitle: string;
  popularity: number;
  debutYear?: number;
}

export const KPOP_NPC_ACTS: KpopNpcAct[] = [
  { artistName: "B.T.Z", fandomName: "ARMY", hitSong: "Dynamite", rapSong: "Daechwita", albumTitle: "MAP OF THE SOUL: 7", popularity: 96 },
  { artistName: "BLAKPYNK", fandomName: "BLINKs", hitSong: "Pink Venom", rapSong: "Typa Girl", albumTitle: "BORN PINK", popularity: 94 },
  { artistName: "NuJeanz", fandomName: "Bunnies", hitSong: "Super Shy", rapSong: "ETA", albumTitle: "Get Up", popularity: 91 },
  { artistName: "Strei Kidz", fandomName: "STAYs", hitSong: "LALALALA", rapSong: "MEGAVERSE", albumTitle: "ROCK-STAR", popularity: 89 },
  { artistName: "TWYCE", fandomName: "ONCE", hitSong: "ONE SPARK", rapSong: "SET ME FREE", albumTitle: "With YOU-th", popularity: 87 },
  { artistName: "SEVENTENE", fandomName: "CARATs", hitSong: "MAESTRO", rapSong: "LALALI", albumTitle: "17 IS RIGHT HERE", popularity: 90 },
  { artistName: "ayspa", fandomName: "MYs", hitSong: "Supernova", rapSong: "Armageddon", albumTitle: "Armageddon", popularity: 89 },
  { artistName: "LE SERAFEEM", fandomName: "FEARNOTs", hitSong: "EASY", rapSong: "CRAZY", albumTitle: "EASY", popularity: 86 },
  { artistName: "(J)I-DULL", fandomName: "Neverland", hitSong: "Queencard", rapSong: "Super Lady", albumTitle: "2", popularity: 85 },
  { artistName: "Jungcook", fandomName: "Golden Stars", hitSong: "Standing Next to You", rapSong: "3D", albumTitle: "GOLDEN", popularity: 91 },
  { artistName: "Jenee", fandomName: "Rubies", hitSong: "Mantra", rapSong: "ZEN", albumTitle: "Ruby", popularity: 87 },
  { artistName: "Leesah", fandomName: "Lilies", hitSong: "Rockstar", rapSong: "New Woman", albumTitle: "Alter Ego", popularity: 86 },
  { artistName: "ILLIT", fandomName: "GLLIT", hitSong: "Magnetic", rapSong: "Tick-Tack", albumTitle: "SUPER REAL ME", popularity: 83 },
  { artistName: "RESCENE", fandomName: "REMINE", hitSong: "With", rapSong: "LOVE ATTACK", albumTitle: "SCENEDROME", popularity: 79 },
];

export const KPOP_NPC_SET = new Set(KPOP_NPC_ACTS.map((a) => a.artistName));

export function isKpopSong(song: Song): boolean {
  return song.genre === "K-Pop" && !song.isTakenDown;
}

export function isKpopTrapSong(song: Song): boolean {
  return song.genre === "K-Pop" && song.subgenre === "Trap" && !song.isTakenDown;
}

export function getDadaEligibleSongsForYear(
  songs: Song[],
  releases: Release[],
  year: number,
): Song[] {
  const yearReleaseSongIds = new Set(
    (releases || [])
      .filter((r) => r.isReleased !== false && !r.isTakenDown && r.releaseDate?.year === year)
      .flatMap((r) => r.songIds || []),
  );

  return (songs || []).filter((s) => {
    if (!s.isReleased || s.isTakenDown || s.isFeatureToNpc) return false;
    if (!isKpopSong(s)) return false;
    return s.releaseDate?.year === year || yearReleaseSongIds.has(s.id);
  });
}

export function getDadaEligibleRapSongsForYear(
  songs: Song[],
  releases: Release[],
  year: number,
): Song[] {
  return getDadaEligibleSongsForYear(songs, releases, year).filter(
    (s) => s.subgenre === "Trap",
  );
}

export function getDadaEligibleAlbumsForYear(
  songs: Song[],
  releases: Release[],
  year: number,
): Release[] {
  const songMap = new Map((songs || []).map((s) => [s.id, s]));
  return (releases || []).filter((r) => {
    if (r.isReleased === false || r.isTakenDown) return false;
    if (r.releaseDate?.year !== year) return false;
    if (!["Album", "EP", "Album (Deluxe)", "Mixtape", "Compilation", "Live Album"].includes(r.type)) {
      return false;
    }
    const tracks = (r.songIds || [])
      .map((id) => songMap.get(id))
      .filter((s): s is Song => Boolean(s));
    if (tracks.length === 0) return false;
    const kpopTracks = tracks.filter((t) => t.genre === "K-Pop");
    // Must contain K-Pop music (and at least half the album must be K-Pop)
    return kpopTracks.length > 0 && kpopTracks.length >= Math.ceil(tracks.length / 2);
  });
}

export function hasReleasedKpopMusicInYear(
  songs: Song[],
  releases: Release[],
  year: number,
): boolean {
  return (
    getDadaEligibleSongsForYear(songs, releases, year).length > 0 ||
    getDadaEligibleAlbumsForYear(songs, releases, year).length > 0
  );
}

export function isDadaNewArtistEligible(
  artistData: ArtistData | undefined,
  songs: Song[],
  releases: Release[],
  year: number,
): boolean {
  if (!artistData) return false;
  if (artistData.hasSubmittedForDadaNewArtist) return false;
  if (!hasReleasedKpopMusicInYear(songs, releases, year)) return false;

  const allReleaseYears = [
    ...(releases || []).filter((r) => r.isReleased !== false).map((r) => r.releaseDate?.year),
    ...(songs || []).filter((s) => s.isReleased && s.releaseDate?.year).map((s) => s.releaseDate!.year),
  ].filter((y): y is number => typeof y === "number");

  if (allReleaseYears.length === 0) return false;
  const firstYear = Math.min(...allReleaseYears);
  return firstYear === year;
}

export function isDadaVisionaryEligible(
  artistData: ArtistData | undefined,
  songs: Song[],
  releases: Release[],
  year: number,
): boolean {
  if (!artistData) return false;
  if (artistData.hasWonDadaVisionary) return false;
  return hasReleasedKpopMusicInYear(songs, releases, year);
}

export function getArtistFandomDisplay(
  artistProfile: Artist | Group | undefined,
  artistName: string,
): string {
  const fandom = (artistProfile as any)?.fandomName?.trim();
  return fandom || `${artistName} Stans`;
}

export function computeDadaNominations(params: {
  year: number;
  submissions: Array<{
    artistId: string;
    category: DadaCategoryName;
    itemId: string;
    itemName: string;
    fandomName?: string;
  }>;
  artistsData: Record<string, ArtistData>;
  playerProfiles: Array<Artist | Group>;
  npcs: NpcSong[];
  npcAlbums: NpcAlbum[];
}): DadaCategory[] {
  const { year, submissions, artistsData, playerProfiles, npcs, npcAlbums } = params;
  const categories: DadaCategory[] = [];

  const kpopNpcsInGame = (npcs || []).filter(
    (s) => s.genre === "K-Pop" || KPOP_NPC_SET.has(s.artist),
  );
  const kpopNpcAlbumsInGame = (npcAlbums || []).filter((a) =>
    KPOP_NPC_SET.has(a.artist),
  );

  for (const categoryName of DADA_CATEGORIES) {
    const contenders: DadaContender[] = [];
    const catSubmissions = (submissions || []).filter((s) => s.category === categoryName);

    for (const sub of catSubmissions) {
      const aData = artistsData[sub.artistId];
      const profile = playerProfiles.find((p) => p.id === sub.artistId);
      if (!aData || !profile) continue;

      const songs = aData.songs || [];
      const releases = aData.releases || [];

      // Strictly enforce: no K-Pop music released this year => cannot be nominated in ANY category
      if (!hasReleasedKpopMusicInYear(songs, releases, year)) continue;

      const eligibleKpopSongs = getDadaEligibleSongsForYear(songs, releases, year);
      const eligibleKpopRapSongs = getDadaEligibleRapSongsForYear(songs, releases, year);
      const eligibleKpopAlbums = getDadaEligibleAlbumsForYear(songs, releases, year);

      const totalKpopYearStreams = eligibleKpopSongs.reduce(
        (sum, s) => sum + (s.streams || 0),
        0,
      );
      const totalKpopAsiaStreams = eligibleKpopSongs.reduce(
        (sum, s) => sum + (s.regionalStreams?.Asia || 0),
        0,
      );

      let score = 0;
      let valid = false;
      let resolvedItemName = sub.itemName;
      let resolvedFandom = sub.fandomName;

      if (categoryName === "Artist Of The Year") {
        score =
          aData.popularity * 0.9 +
          aData.hype * 0.8 +
          totalKpopYearStreams / 120000 +
          totalKpopAsiaStreams / 60000 +
          Math.random() * 20;
        valid = true;
      } else if (categoryName === "Best Album") {
        const album = eligibleKpopAlbums.find((a) => a.id === sub.itemId);
        if (album) {
          const albumKpopStreams = (album.songIds || []).reduce((sum, sid) => {
            const tr = songs.find((s) => s.id === sid);
            return sum + (tr?.streams || 0);
          }, 0);
          score =
            (album.firstWeekStreams || 0) / 35000 +
            albumKpopStreams / 140000 +
            ((album.quality || 80) * 0.65) +
            Math.random() * 18;
          resolvedItemName = album.title;
          valid = true;
        }
      } else if (categoryName === "Best Song") {
        const song = eligibleKpopSongs.find((s) => s.id === sub.itemId);
        if (song) {
          score =
            (song.streams || 0) / 80000 +
            ((song.regionalStreams?.Asia || 0) / 40000) +
            (song.quality || 75) * 0.7 +
            Math.random() * 18;
          resolvedItemName = song.title;
          valid = true;
        }
      } else if (categoryName === "Best K-Rap") {
        const song = eligibleKpopRapSongs.find((s) => s.id === sub.itemId);
        if (song) {
          score =
            (song.streams || 0) / 60000 +
            (song.quality || 75) * 0.75 +
            aData.hype * 0.5 +
            Math.random() * 22;
          resolvedItemName = song.title;
          valid = true;
        }
      } else if (categoryName === "Fan's Choice") {
        score =
          aData.followers / 45000 +
          aData.hype * 1.15 +
          aData.popularity * 0.8 +
          Math.random() * 25;
        resolvedItemName = profile.name;
        valid = true;
      } else if (categoryName === "Best Stans") {
        const fandom = getArtistFandomDisplay(profile, profile.name);
        score =
          aData.followers / 40000 +
          aData.hype * 1.2 +
          (aData.publicImage >= 65 ? 18 : 5) +
          Math.random() * 25;
        resolvedFandom = fandom;
        resolvedItemName = fandom;
        valid = true;
      } else if (categoryName === "K-Pop Music Visionary") {
        if (!aData.hasWonDadaVisionary) {
          score =
            aData.popularity * 1.1 +
            totalKpopYearStreams / 150000 +
            (eligibleKpopAlbums[0]?.quality || eligibleKpopSongs[0]?.quality || 75) * 0.8 +
            Math.random() * 20;
          resolvedItemName = profile.name;
          valid = true;
        }
      } else if (categoryName === "Best New Artist") {
        if (isDadaNewArtistEligible(aData, songs, releases, year)) {
          score =
            aData.popularity * 1.05 +
            aData.hype * 1.1 +
            totalKpopYearStreams / 75000 +
            Math.random() * 25;
          resolvedItemName = profile.name;
          valid = true;
        }
      }

      if (valid) {
        contenders.push({
          artistId: sub.artistId,
          artistName: profile.name,
          itemId: sub.itemId,
          itemName: resolvedItemName,
          fandomName: resolvedFandom,
          score,
        });
      }
    }

    // Add K-Pop NPC contenders so all 8 categories always have 5 authentic K-Pop nominees
    if (categoryName === "Best Album") {
      kpopNpcAlbumsInGame.slice(0, 6).forEach((alb) => {
        if (!contenders.some((c) => c.artistName === alb.artist && c.itemName === alb.title)) {
          contenders.push({
            artistId: `npc_${alb.artist}`,
            artistName: alb.artist,
            itemId: alb.uniqueId,
            itemName: alb.title,
            score: 70 + Math.random() * 75,
          });
        }
      });
      KPOP_NPC_ACTS.forEach((act) => {
        if (!contenders.some((c) => c.artistName === act.artistName)) {
          contenders.push({
            artistId: `npc_${act.artistName}`,
            artistName: act.artistName,
            itemId: `dada_npc_alb_${act.artistName}`,
            itemName: act.albumTitle,
            score: act.popularity * 0.85 + Math.random() * 55,
          });
        }
      });
    } else if (categoryName === "Best Song") {
      kpopNpcsInGame.slice(0, 8).forEach((song) => {
        if (!contenders.some((c) => c.itemName === song.title)) {
          contenders.push({
            artistId: `npc_${song.artist}`,
            artistName: song.artist,
            itemId: song.uniqueId,
            itemName: song.title,
            score: (song.basePopularity || 75) * 0.9 + Math.random() * 65,
          });
        }
      });
      KPOP_NPC_ACTS.forEach((act) => {
        if (!contenders.some((c) => c.artistName === act.artistName)) {
          contenders.push({
            artistId: `npc_${act.artistName}`,
            artistName: act.artistName,
            itemId: `dada_npc_song_${act.artistName}`,
            itemName: act.hitSong,
            score: act.popularity * 0.85 + Math.random() * 55,
          });
        }
      });
    } else if (categoryName === "Best K-Rap") {
      const krapPool = KPOP_NPC_ACTS.filter((a) =>
        ["Strei Kidz", "BLAKPYNK", "B.T.Z", "Leesah", "Jenee", "SEVENTENE", "(J)I-DULL"].includes(a.artistName),
      );
      krapPool.forEach((act) => {
        contenders.push({
          artistId: `npc_${act.artistName}`,
          artistName: act.artistName,
          itemId: `dada_npc_krap_${act.artistName}`,
          itemName: act.rapSong,
          score: act.popularity * 0.8 + Math.random() * 55,
        });
      });
    } else if (categoryName === "Best Stans") {
      KPOP_NPC_ACTS.forEach((act) => {
        contenders.push({
          artistId: `npc_${act.artistName}`,
          artistName: act.artistName,
          itemId: `dada_npc_stans_${act.artistName}`,
          itemName: act.fandomName,
          fandomName: act.fandomName,
          score: act.popularity * 0.85 + Math.random() * 60,
        });
      });
    } else if (categoryName === "Best New Artist") {
      const rookies = [
        { artistName: "ILLIT", fandomName: "GLLIT", popularity: 80 },
        { artistName: "RESCENE", fandomName: "REMINE", popularity: 76 },
        { artistName: "KISS OF LYFE", fandomName: "KISSY", popularity: 78 },
        { artistName: "KATZEYE", fandomName: "EYEKONS", popularity: 77 },
        { artistName: "NuJeanz", fandomName: "Bunnies", popularity: 82 },
        { artistName: "LE SERAFEEM", fandomName: "FEARNOTs", popularity: 81 },
      ];
      rookies.forEach((r) => {
        contenders.push({
          artistId: `npc_${r.artistName}`,
          artistName: r.artistName,
          itemId: `dada_npc_new_${r.artistName}`,
          itemName: r.artistName,
          score: r.popularity * 0.8 + Math.random() * 55,
        });
      });
    } else {
      KPOP_NPC_ACTS.forEach((act) => {
        contenders.push({
          artistId: `npc_${act.artistName}`,
          artistName: act.artistName,
          itemId: `dada_npc_act_${act.artistName}`,
          itemName: act.artistName,
          score: act.popularity * 0.9 + Math.random() * 60,
        });
      });
    }

    contenders.sort((a, b) => b.score - a.score);
    const nominees = contenders.slice(0, 5);
    if (nominees.length > 0) {
      categories.push({
        name: categoryName,
        nominees,
        winner: nominees[0],
      });
    }
  }

  return categories;
}

export function processDadaWeek24ForArtist(params: {
  artistId: string;
  artistName: string;
  artistProfile: Artist | Group;
  artistData: ArtistData;
  newDate: GameDate;
}): {
  email?: Email;
  autoSubmissions: NonNullable<GameState["dadaSubmissions"]>;
} {
  const { artistId, artistName, artistProfile, artistData, newDate } = params;
  const hasDadaEmailThisYear = (artistData.inbox || []).some(
    (e) => e.offer?.type === "dadaSubmission" && e.date.year === newDate.year,
  );
  if (newDate.week !== 24 || hasDadaEmailThisYear) {
    return { autoSubmissions: [] };
  }

  const isKpopEligibleThisYear = hasReleasedKpopMusicInYear(
    artistData.songs || [],
    artistData.releases || [],
    newDate.year,
  );
  const autoSubmit = !!artistData.manager?.autoSubmitAwards && isKpopEligibleThisYear;
  const emailId = crypto.randomUUID();

  const email: Email = {
    id: emailId,
    sender: "DADA Awards",
    senderIcon: "dada",
    subject: `Submit Your K-Pop Music for the ${newDate.year} DADA Awards`,
    body: autoSubmit
      ? `Annyeonghaseyo ${artistName},\n\nThe submission window for the ${newDate.year} DADA Awards is now open! Your management team has automatically submitted your eligible ${newDate.year} K-Pop releases, fandom, and artist profile for voting committee review.\n\nNominations and Week 28 live stage invitations will be revealed on Y (@DADAawards) in Week 28, ahead of the Week 30 ceremony.\n\n- DADA Awards Committee`
      : isKpopEligibleThisYear
      ? `Annyeonghaseyo ${artistName},\n\nSubmissions are officially open for the ${newDate.year} DADA Awards celebrating K-Pop excellence! Only artists with K-Pop releases in ${newDate.year} are eligible.\n\nCategories: Artist Of The Year, Best Album, Best Song (K-Pop only), Best K-Rap (K-Pop + Trap only), Fan's Choice, Best Stans, K-Pop Music Visionary (once in a lifetime), and Best New Artist.\n\nNominations & stage selections will be revealed in Week 28. The ceremony takes place in Week 30.\n\n- DADA Awards Committee`
      : `Annyeonghaseyo ${artistName},\n\nSubmissions for the ${newDate.year} DADA Awards are open from Week 24. Because you have not released any K-Pop music in ${newDate.year}, you are currently ineligible to be nominated this season.\n\nIf you release K-Pop music before nominations lock in Week 28, return to submit your eligible entries!\n\n- DADA Awards Committee`,
    date: newDate,
    isRead: autoSubmit,
    offer: {
      type: "dadaSubmission",
      emailId,
      isSubmitted: autoSubmit,
    },
  };

  const autoSubmissions: NonNullable<GameState["dadaSubmissions"]> = [];
  if (autoSubmit && isKpopEligibleThisYear) {
    const eligibleKpopSongs = getDadaEligibleSongsForYear(
      artistData.songs || [],
      artistData.releases || [],
      newDate.year,
    );
    const eligibleKpopRapSongs = getDadaEligibleRapSongsForYear(
      artistData.songs || [],
      artistData.releases || [],
      newDate.year,
    );
    const eligibleKpopAlbums = getDadaEligibleAlbumsForYear(
      artistData.songs || [],
      artistData.releases || [],
      newDate.year,
    );

    const bestAlbum = [...eligibleKpopAlbums].sort(
      (a, b) => (b.firstWeekStreams || 0) - (a.firstWeekStreams || 0),
    )[0];
    const bestSong = [...eligibleKpopSongs].sort(
      (a, b) => (b.streams || 0) - (a.streams || 0),
    )[0];
    const bestRapSong = [...eligibleKpopRapSongs].sort(
      (a, b) => (b.streams || 0) - (a.streams || 0),
    )[0];

    const fandomDisplay = getArtistFandomDisplay(artistProfile, artistName);
    const visionaryEligible = isDadaVisionaryEligible(
      artistData,
      artistData.songs || [],
      artistData.releases || [],
      newDate.year,
    );
    const newArtistEligible = isDadaNewArtistEligible(
      artistData,
      artistData.songs || [],
      artistData.releases || [],
      newDate.year,
    );

    autoSubmissions.push(
      {
        artistId,
        category: "Artist Of The Year",
        itemId: artistId,
        itemName: artistName,
      },
      {
        artistId,
        category: "Fan's Choice",
        itemId: artistId,
        itemName: artistName,
      },
      {
        artistId,
        category: "Best Stans",
        itemId: `stans_${artistId}`,
        itemName: fandomDisplay,
        fandomName: fandomDisplay,
      },
    );

    if (bestAlbum) {
      autoSubmissions.push({
        artistId,
        category: "Best Album",
        itemId: bestAlbum.id,
        itemName: bestAlbum.title,
      });
    }
    if (bestSong) {
      autoSubmissions.push({
        artistId,
        category: "Best Song",
        itemId: bestSong.id,
        itemName: bestSong.title,
      });
    }
    if (bestRapSong) {
      autoSubmissions.push({
        artistId,
        category: "Best K-Rap",
        itemId: bestRapSong.id,
        itemName: bestRapSong.title,
      });
    }
    if (visionaryEligible) {
      autoSubmissions.push({
        artistId,
        category: "K-Pop Music Visionary",
        itemId: artistId,
        itemName: artistName,
      });
      artistData.hasSubmittedForDadaVisionary = true;
    }
    if (newArtistEligible) {
      autoSubmissions.push({
        artistId,
        category: "Best New Artist",
        itemId: artistId,
        itemName: artistName,
      });
      artistData.hasSubmittedForDadaNewArtist = true;
    }
  }

  return { email, autoSubmissions };
}

export function processDadaWeek28And30(params: {
  state: GameState;
  finalState: GameState;
  newDate: GameDate;
  updatedArtistsData: Record<string, ArtistData>;
  allPlayerArtistsAndGroups: Array<Artist | Group>;
  npcs: NpcSong[];
  npcAlbums: NpcAlbum[];
}): void {
  const {
    state,
    finalState,
    newDate,
    updatedArtistsData,
    allPlayerArtistsAndGroups,
    npcs,
    npcAlbums,
  } = params;

  if (newDate.week === 28) {
    const newDadaNominations = computeDadaNominations({
      year: newDate.year,
      submissions: state.dadaSubmissions || [],
      artistsData: updatedArtistsData,
      playerProfiles: allPlayerArtistsAndGroups,
      npcs,
      npcAlbums,
    });

    finalState.dadaCurrentYearNominations = newDadaNominations;

    const aotyNom = newDadaNominations.find((c) => c.name === "Artist Of The Year");
    const bestSongNom = newDadaNominations.find((c) => c.name === "Best Song");
    const bestAlbumNom = newDadaNominations.find((c) => c.name === "Best Album");
    const bestKrapNom = newDadaNominations.find((c) => c.name === "Best K-Rap");
    const bestStansNom = newDadaNominations.find((c) => c.name === "Best Stans");
    const visionaryNom = newDadaNominations.find((c) => c.name === "K-Pop Music Visionary");

    const revealTweets: XPost[] = [
      {
        id: crypto.randomUUID(),
        authorId: "dadaawards",
        content: `✨ [${newDate.year} DADA AWARDS] Official Nominees Revealed! #DADAAwards 🏆\n\nArtist Of The Year:\n${(aotyNom?.nominees || []).map((n) => `• ${n.artistName}`).join("\n")}\n\nCeremony & live stages air Week 30!`,
        likes: Math.floor(Math.random() * 90000) + 45000,
        retweets: Math.floor(Math.random() * 28000) + 12000,
        views: Math.floor(Math.random() * 4800000) + 1900000,
        date: newDate,
      },
      {
        id: crypto.randomUUID(),
        authorId: "dadaawards",
        content: `[${newDate.year} DADA AWARDS] Category Highlights 💿🔥\n\nBest Song (K-Pop):\n${(bestSongNom?.nominees || []).map((n) => `• ${n.itemName} - ${n.artistName}`).join("\n")}\n\nBest Stans:\n${(bestStansNom?.nominees || []).map((n) => `• ${n.fandomName || n.itemName}`).join("\n")}\n\n#DADAAwards`,
        likes: Math.floor(Math.random() * 75000) + 32000,
        retweets: Math.floor(Math.random() * 24000) + 9000,
        views: Math.floor(Math.random() * 3800000) + 1400000,
        date: newDate,
      },
      {
        id: crypto.randomUUID(),
        authorId: "dadaawards",
        content: `[${newDate.year} DADA AWARDS] Album, K-Rap & Visionary 🌟\n\nBest Album: ${(bestAlbumNom?.nominees || []).map((n) => n.itemName).join(" · ")}\nBest K-Rap: ${(bestKrapNom?.nominees || []).map((n) => `${n.itemName} (${n.artistName})`).join(" · ")}\nK-Pop Music Visionary: ${(visionaryNom?.nominees || []).map((n) => n.artistName).join(" · ")}\n\n#DADAAwards`,
        likes: Math.floor(Math.random() * 64000) + 25000,
        retweets: Math.floor(Math.random() * 19000) + 7500,
        views: Math.floor(Math.random() * 3200000) + 1100000,
        date: newDate,
      },
    ];

    Object.values(updatedArtistsData).forEach((d) => {
      if (!d.xUsers) d.xUsers = [];
      if (!d.xUsers.some((u) => u.id === "dadaawards")) {
        d.xUsers.push(dadaAwardsXUser);
      }
      if (!d.xUsers.some((u) => u.id === "kpopcharts")) {
        d.xUsers.push(kpopChartsXUser);
      }
      d.xPosts.unshift(...revealTweets);
    });

    for (const artistId in updatedArtistsData) {
      const artistData = updatedArtistsData[artistId];
      const artistProfile = allPlayerArtistsAndGroups.find((a) => a.id === artistId);
      if (!artistProfile) continue;

      if (!hasReleasedKpopMusicInYear(artistData.songs || [], artistData.releases || [], newDate.year)) {
        continue;
      }

      const artistNominations = newDadaNominations.flatMap((cat) =>
        cat.nominees
          .filter((nom) => nom.artistName === artistProfile.name)
          .map((nom) => ({ category: cat.name, nom })),
      );

      if (artistNominations.length > 0) {
        artistData.popularity = Math.min(100, artistData.popularity + artistNominations.length * 3);
        const hasPerformanceOffer = Math.random() < 0.72 || artistNominations.length >= 2;

        let body = `Annyeonghaseyo ${artistProfile.name},\n\nCongratulations! You are officially nominated at the ${newDate.year} DADA Awards:\n\n`;
        artistNominations.forEach(({ category, nom }) => {
          body += `• ${category} — "${nom.fandomName || nom.itemName}"\n`;
        });
        if (hasPerformanceOffer) {
          body += `\nStage Selection (Week 28): You have been selected to perform a live K-Pop stage at the ${newDate.year} DADA Awards in Seoul! Confirm your stage performance now so it airs during the Week 30 ceremony.\n`;
        }
        body += `\nSee you at the ceremony in Week 30!\n\n- DADA Awards Committee`;

        const emailId = crypto.randomUUID();
        artistData.inbox.push({
          id: emailId,
          sender: "DADA Awards",
          senderIcon: "dada",
          subject: `Congratulations! ${newDate.year} DADA Awards Nominations & Stage Selection`,
          body,
          date: newDate,
          isRead: false,
          offer: { type: "dadaNominations", emailId, hasPerformanceOffer },
        });

        if (hasPerformanceOffer) {
          artistData.xPosts.unshift({
            id: crypto.randomUUID(),
            authorId: "dadaawards",
            content: `[${newDate.year} DADA AWARDS] FIRST LINEUP CONFIRMED 🔥\n\n@${artistProfile.name.replace(/\s/g, "")} has been selected to perform on the ${newDate.year} #DADAAwards stage in Week 30! 🎤✨`,
            likes: Math.floor(Math.random() * 82000) + 30000,
            retweets: Math.floor(Math.random() * 25000) + 10000,
            views: Math.floor(Math.random() * 4100000) + 1500000,
            date: newDate,
          });
        }

        const redCarpetEmailId = crypto.randomUUID();
        artistData.inbox.push({
          id: redCarpetEmailId,
          sender: "DADA Awards",
          senderIcon: "dada",
          subject: `Invitation: ${newDate.year} DADA Awards Red Carpet (Seoul)`,
          body: `Hi ${artistProfile.name},\n\nAs a ${newDate.year} DADA Awards nominee, you are invited to walk the Seoul Red Carpet ahead of the Week 30 ceremony. Upload your red carpet look for global K-Pop press coverage!\n\n- DADA Awards`,
          date: newDate,
          isRead: false,
          offer: { type: "dadaRedCarpet", emailId: redCarpetEmailId },
        });

        const nomPhoto =
          (artistProfile as any)?.image ||
          artistData.artistImages?.[0] ||
          artistData.image ||
          getArtistImage(artistProfile.name);
        artistData.xPosts.unshift({
          id: crypto.randomUUID(),
          authorId: "kpopcharts",
          content: `${artistProfile.name} earns ${artistNominations.length} nomination${artistNominations.length > 1 ? "s" : ""} at the ${newDate.year} DADA Awards, including '${artistNominations[0].category}'.`,
          image: nomPhoto,
          image2: getDadaAwardsPosterImage(newDate.year),
          likes: Math.floor(Math.random() * 26000) + 7500,
          retweets: Math.floor(Math.random() * 7200) + 1900,
          views: Math.floor(Math.random() * 480000) + 120000,
          date: newDate,
        });
      }
    }
  }

  if (newDate.week === 30 && state.dadaCurrentYearNominations) {
    const ceremonyPosts: XPost[] = [];
    for (const category of state.dadaCurrentYearNominations) {
      if (category.winner) {
        const w = category.winner;
        const winLabel =
          category.name === "Best Stans"
            ? `${w.fandomName || w.itemName} (${w.artistName} fans)`
            : w.itemName === w.artistName
            ? w.artistName
            : `'${w.itemName}' — ${w.artistName}`;
        ceremonyPosts.push({
          id: crypto.randomUUID(),
          authorId: "dadaawards",
          content: `🏆 [${newDate.year} DADA AWARDS] WINNER\n\n${category.name}:\n${winLabel} ✨🎉\n\n#DADAAwards`,
          likes: Math.floor(Math.random() * 95000) + 38000,
          retweets: Math.floor(Math.random() * 32000) + 11000,
          views: Math.floor(Math.random() * 5200000) + 1800000,
          date: newDate,
        });
      }
    }

    Object.values(updatedArtistsData).forEach((d) => {
      if (!d.xUsers) d.xUsers = [];
      if (!d.xUsers.some((u) => u.id === "dadaawards")) {
        d.xUsers.push(dadaAwardsXUser);
      }
      if (!d.xUsers.some((u) => u.id === "kpopcharts")) {
        d.xUsers.push(kpopChartsXUser);
      }
      d.xPosts.unshift(...ceremonyPosts);
    });

    const daesangSet = new Set<string>([
      "Artist Of The Year",
      "Best Album",
      "Best Song",
      "Fan's Choice",
    ]);
    const dadaPosterImg = getDadaAwardsPosterImage(newDate.year);

    for (const artistId in updatedArtistsData) {
      const artistData = updatedArtistsData[artistId];
      const artistProfile = allPlayerArtistsAndGroups.find((a) => a.id === artistId);
      if (!artistProfile) continue;

      const isSoloArtist = !Array.isArray((artistProfile as any).members) || (artistProfile as any).members.length === 0;
      const artistPhoto =
        (artistProfile as any)?.image ||
        artistData.artistImages?.[0] ||
        artistData.image ||
        getArtistImage(artistProfile.name);

      let winsThisYear = 0;
      const wonCategories: string[] = [];
      for (const category of state.dadaCurrentYearNominations) {
        const nomination = category.nominees.find(
          (n) => n.artistName === artistProfile.name,
        );
        if (nomination) {
          const isWinner =
            category.winner?.artistName === nomination.artistName &&
            category.winner?.itemName === nomination.itemName;
          if (isWinner) {
            winsThisYear++;
            wonCategories.push(category.name);
            artistData.popularity = Math.min(100, artistData.popularity + 6);
            artistData.hype = Math.min(100, artistData.hype + 8);
            if (category.name === "K-Pop Music Visionary") {
              artistData.hasWonDadaVisionary = true;
            }
          }
          artistData.dadaHistory = artistData.dadaHistory || [];
          artistData.dadaHistory.push({
            year: newDate.year,
            category: category.name,
            itemId: nomination.itemId,
            itemName: nomination.itemName,
            fandomName: nomination.fandomName,
            artistName: artistProfile.name,
            isWinner,
          });
        }
      }

      if (winsThisYear > 0) {
        const topWinCategory =
          wonCategories.find((c) => daesangSet.has(c)) || wonCategories[0];
        const isDaesang = daesangSet.has(topWinCategory);
        const totalDadaWins = (artistData.dadaHistory || []).filter((h) => h.isWinner).length;

        // Kpop Charts congratulatory post (matching Screenshot 4 with DADA Awards)
        artistData.xPosts.unshift({
          id: crypto.randomUUID(),
          authorId: "kpopcharts",
          content: `🏆 Congratulations ${artistProfile.name} for winning "${topWinCategory}${isDaesang ? " (Daesang)" : ""}" at the ${newDate.year} DADA Awards.`,
          likes: Math.floor(Math.random() * 42000) + 14000,
          retweets: Math.floor(Math.random() * 14000) + 4500,
          views: Math.floor(Math.random() * 750000) + 220000,
          date: newDate,
        });

        // Kpop Charts solo/group history card post (matching Screenshot 3 with DADA Awards)
        const historyHeadline = isSoloArtist
          ? `${artistProfile.name} makes history as a solo artist winning ${isDaesang ? "the Daesang for " : ""}'${topWinCategory}' at the ${newDate.year} DADA Awards.`
          : `${artistProfile.name} wins ${winsThisYear} trophy${winsThisYear > 1 ? "ies" : ""} at the ${newDate.year} DADA Awards, bringing their career total to ${totalDadaWins} DADA Awards.`;
        artistData.xPosts.unshift({
          id: crypto.randomUUID(),
          authorId: "kpopcharts",
          content: historyHeadline,
          image: artistPhoto,
          image2: dadaPosterImg,
          likes: Math.floor(Math.random() * 35000) + 11000,
          retweets: Math.floor(Math.random() * 11000) + 3200,
          views: Math.floor(Math.random() * 620000) + 180000,
          date: newDate,
        });

        artistData.xPosts.unshift({
          id: crypto.randomUUID(),
          authorId: "popbase",
          content: `${artistProfile.name} wins ${winsThisYear} trophy${winsThisYear > 1 ? "ies" : ""} at the ${newDate.year} #DADAAwards! 🏆🇰🇷`,
          likes: Math.floor(Math.random() * 140000) + 55000,
          retweets: Math.floor(Math.random() * 35000) + 12000,
          views: Math.floor(Math.random() * 6200000) + 2200000,
          date: newDate,
        });
      }
    }

    finalState.dadaSubmissions = [];
    finalState.dadaCurrentYearNominations = null;
  }
}

export function handleDadaAndKiwiAction(
  state: GameState,
  action: GameAction,
  allPlayerArtistsAndGroups: Array<Artist | Group>,
): GameState | null {
  if (!state.activeArtistId) return null;
  const activeData = state.artistsData[state.activeArtistId];
  if (!activeData) return null;

  const activeArtistProfile =
    allPlayerArtistsAndGroups.find((a) => a.id === state.activeArtistId) || {
      name: activeData.name || "Artist",
      image: activeData.image || "",
    };

  switch (action.type) {
    case "GO_TO_DADA_SUBMISSIONS": {
      const updatedInbox = activeData.inbox.map((email) =>
        email.id === action.payload.emailId ? { ...email, isRead: true } : email,
      );
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: { ...activeData, inbox: updatedInbox },
        },
        currentView: "submitForDada",
      };
    }
    case "SUBMIT_FOR_DADA": {
      const { submissions, emailId } = action.payload;
      if (!hasReleasedKpopMusicInYear(activeData.songs || [], activeData.releases || [], state.date.year)) {
        return state;
      }

      const updatedInbox = activeData.inbox.map((email) => {
        if (email.id === emailId && email.offer?.type === "dadaSubmission") {
          return { ...email, offer: { ...email.offer, isSubmitted: true } };
        }
        return email;
      });

      const hasSubmittedNewArtist = submissions.some((s) => s.category === "Best New Artist")
        ? true
        : activeData.hasSubmittedForDadaNewArtist;
      const hasSubmittedVisionary = submissions.some((s) => s.category === "K-Pop Music Visionary")
        ? true
        : activeData.hasSubmittedForDadaVisionary;

      const albumSub = submissions.find((s) => s.category === "Best Album");
      const mainProjectName =
        albumSub && albumSub.itemName && albumSub.itemName !== activeArtistProfile.name
          ? albumSub.itemName
          : activeArtistProfile.name;

      const nextWeek = state.date.week + 1 > 52 ? 1 : state.date.week + 1;
      const nextYear = state.date.week + 1 > 52 ? state.date.year + 1 : state.date.year;

      const dadaFycBanner: FycBannerData = {
        id: crypto.randomUUID(),
        awardShow: "DADA",
        awardShowTitle: "FOR YOUR DADA AWARDS CONSIDERATION",
        artistId: state.activeArtistId,
        artistName: activeArtistProfile.name,
        artistImage:
          (activeArtistProfile as any).image ||
          activeData.artistImages?.[0] ||
          activeData.image ||
          getArtistColorAvatar(activeArtistProfile.name),
        mainProjectName,
        submissions: submissions.map((s) => ({
          category: s.category,
          itemName: s.fandomName || s.itemName,
          itemId: s.itemId,
        })),
        date: state.date,
        scheduledPostDate: {
          week: nextWeek,
          year: nextYear,
          ...(state.date.day ? { day: state.date.day } : {}),
        },
      };

      const existingWithoutArtist = (state.dadaSubmissions || []).filter(
        (s) => s.artistId !== state.activeArtistId,
      );

      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: {
            ...activeData,
            inbox: updatedInbox,
            hasSubmittedForDadaNewArtist: hasSubmittedNewArtist,
            hasSubmittedForDadaVisionary: hasSubmittedVisionary,
            pendingFycPosts: [...(activeData.pendingFycPosts || []), dadaFycBanner],
            fycBanners: [...(activeData.fycBanners || []), dadaFycBanner],
          },
        },
        dadaSubmissions: [...existingWithoutArtist, ...submissions],
        currentView: "game",
      };
    }
    case "ACCEPT_DADA_PERFORMANCE": {
      const updatedInbox = activeData.inbox.map((email) => {
        if (email.id === action.payload.emailId && email.offer?.type === "dadaNominations") {
          return { ...email, offer: { ...email.offer, isPerformanceAccepted: true } };
        }
        return email;
      });
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: { ...activeData, inbox: updatedInbox },
        },
        activeDadaPerformanceOffer: { emailId: action.payload.emailId },
        currentView: "createDadaPerformance",
      };
    }
    case "CREATE_DADA_PERFORMANCE": {
      if (!state.activeDadaPerformanceOffer) return state;
      const { video } = action.payload;
      const stagePost: XPost = {
        id: crypto.randomUUID(),
        authorId: "dadaawards",
        content: `[${state.date.year} DADA AWARDS] ${activeArtistProfile.name} is officially locked in to perform "${video.title.replace(" (DADA Awards Live)", "")}" on the main Seoul stage! 🎤✨ #DADAAwards`,
        image: video.thumbnail,
        likes: Math.floor(Math.random() * 820000) + 140000,
        retweets: Math.floor(Math.random() * 170000) + 32000,
        views: Math.floor(Math.random() * 12000000) + 2800000,
        date: state.date,
      };
      const existingXUsers = activeData.xUsers || [];
      const ensuredXUsers = existingXUsers.some((u) => u.id === "dadaawards")
        ? existingXUsers
        : [...existingXUsers, dadaAwardsXUser];
      const updatedInbox = activeData.inbox.map((email) => {
        if (
          email.id === state.activeDadaPerformanceOffer!.emailId &&
          email.offer?.type === "dadaNominations"
        ) {
          return { ...email, offer: { ...email.offer, isPerformanceAccepted: true } };
        }
        return email;
      });
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: {
            ...activeData,
            videos: [video, ...(activeData.videos || [])],
            hype: Math.min(100, activeData.hype + 8),
            popularity: Math.min(100, activeData.popularity + 5),
            inbox: updatedInbox,
            xUsers: ensuredXUsers,
            xPosts: [stagePost, ...activeData.xPosts],
          },
        },
        activeDadaPerformanceOffer: null,
        currentView: "game",
      };
    }
    case "DECLINE_DADA_PERFORMANCE": {
      const updatedInbox = activeData.inbox.map((email) => {
        if (email.id === action.payload.emailId && email.offer?.type === "dadaNominations") {
          return { ...email, offer: { ...email.offer, isPerformanceAccepted: false } };
        }
        return email;
      });
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: { ...activeData, inbox: updatedInbox },
        },
        currentView: "inbox",
        activeDadaPerformanceOffer: null,
      };
    }
    case "ACCEPT_DADA_RED_CARPET": {
      const { emailId, lookUrl } = action.payload;
      if (!lookUrl) {
        return {
          ...state,
          activeDadaRedCarpetOffer: { emailId },
          currentView: "dadaRedCarpet",
        };
      }
      const dadaPost: XPost = {
        id: crypto.randomUUID(),
        authorId: "dadaawards",
        content: `[${state.date.year} DADA AWARDS] ${activeArtistProfile.name} arrives on the Seoul Red Carpet! 📸✨ #DADAAwards`,
        image: lookUrl,
        likes: Math.floor(Math.random() * 120000) + 28000,
        retweets: Math.floor(Math.random() * 24000) + 9000,
        views: Math.floor(Math.random() * 4200000) + 1500000,
        date: state.date,
      };
      const existingXUsers = activeData.xUsers || [];
      const ensuredXUsers = existingXUsers.some((u) => u.id === "dadaawards")
        ? existingXUsers
        : [...existingXUsers, dadaAwardsXUser];
      const updatedInbox = activeData.inbox.map((email) => {
        if (email.id === emailId && email.offer?.type === "dadaRedCarpet") {
          return { ...email, offer: { ...email.offer, isAttending: true } };
        }
        return email;
      });
      const newLook = {
        id: crypto.randomUUID(),
        awardShow: "DADA",
        year: state.date.year,
        imageUrl: lookUrl,
      };
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: {
            ...activeData,
            inbox: updatedInbox,
            xUsers: ensuredXUsers,
            xPosts: [dadaPost, ...activeData.xPosts],
            pastRedCarpetLooks: [newLook, ...(activeData.pastRedCarpetLooks || [])],
          },
        },
        activeDadaRedCarpetOffer: null,
        currentView: "game",
      };
    }
    case "DECLINE_DADA_RED_CARPET": {
      const updatedInbox = activeData.inbox.map((email) => {
        if (email.id === action.payload.emailId && email.offer?.type === "dadaRedCarpet") {
          return { ...email, offer: { ...email.offer, isAttending: false } };
        }
        return email;
      });
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: { ...activeData, inbox: updatedInbox },
        },
        currentView: "inbox",
        activeDadaRedCarpetOffer: null,
      };
    }
    case "UPDATE_DADA_BANNER": {
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: {
            ...activeData,
            dadaBanner:
              typeof (action as any).payload === "string"
                ? (action as any).payload
                : ((action as any).payload as any)?.bannerUrl,
          },
        },
      };
    }
    case "UPDATE_KIWI_KOREAN_NAME": {
      return {
        ...state,
        artistsData: {
          ...state.artistsData,
          [state.activeArtistId]: {
            ...activeData,
            kiwiKoreanName: action.payload.koreanName,
          },
        },
      };
    }
    default:
      return null;
  }
}
