import {
  AlbumCriticData,
  AlbumCriticPublicationReview,
  AlbumCriticUserReview,
  Artist,
  ArtistData,
  ChartHistory,
  GameDate,
  Group,
  PopBaseAlbumCardData,
  Release,
  Song,
} from "../types";

export interface ReleaseContextProfile {
  artistName: string;
  pronounSubject: string; // he / she / they
  pronounObject: string; // him / her / them
  pronounPossessive: string; // his / her / their
  albumTitle: string;
  releaseYear: number;
  releaseWeek: number;
  genre: string;
  genreLower: string;
  formatLabel: string; // LP / EP / Mixtape / Deluxe LP / Soundtrack / Live Album / Compilation
  isEP: boolean;
  isMixtape: boolean;
  isDeluxe: boolean;
  ordinalWord: string; // debut, sophomore, third, fourth, etc.
  projectIndex: number; // 1-based among major projects
  formerGroupName: string | null;
  pastBeefTargets: string[];
  activeBeefTarget: string | null;
  bestPreSingle: { title: string; peakRank: number | null; streams: number } | null;
  chartedPreSingles: { title: string; peakRank: number | null; streams: number }[];
  weakPreSingle: { title: string; peakRank: number | null; streams: number } | null;
  standoutTrack: string;
  secondTrack: string;
  closingTrack: string;
  avgQuality: number;
  firstWeekUnits: number;
  previousBestFirstWeek: number;
  previousLastFirstWeek: number;
  heat200Rank: number;
  floppedDespiteQuality: boolean;
  commercialBreakthrough: boolean;
  publicImage: number;
  popularity: number;
  labelDisplay: string;
  isLowPublicImage: boolean;
  isSevereReviewBomb: boolean;
}

const ORDINAL_WORDS = [
  "debut",
  "sophomore",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
];

function seededHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedStr: string): () => number {
  let s = seededHash(seedStr) || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatCompactUnits(units: number): string {
  if (!units || isNaN(units) || units <= 0) return "1K";
  if (units >= 1_000_000) {
    const m = units / 1_000_000;
    return `${m.toFixed(m >= 10 ? 1 : 2).replace(/\.0+$/, "")}M`;
  }
  if (units >= 1_000) {
    return `${Math.round(units / 1_000).toLocaleString("en-US")}K`;
  }
  return `${Math.round(units).toLocaleString("en-US")}`;
}

export function isMajorProjectType(type: string): boolean {
  return (
    type === "Album" ||
    type === "Album (Deluxe)" ||
    type === "Studio Album" ||
    type === "EP" ||
    type === "Mixtape" ||
    type === "Soundtrack" ||
    type === "Compilation" ||
    type === "Live Album" ||
    type === "Deluxe"
  );
}

export function isPublishedProjectRelease(
  r: Release,
  currentDate?: GameDate
): boolean {
  if (!r || r.isTakenDown || r.isScheduled) return false;
  if (r.isReleased === false) return false;
  if (currentDate && r.releaseDate) {
    const relAbs = r.releaseDate.year * 52 + r.releaseDate.week;
    const curAbs = currentDate.year * 52 + currentDate.week;
    if (relAbs > curAbs) return false;
  }
  return true;
}

export function extractReleaseContext(params: {
  release: Release;
  artistData: ArtistData;
  artistProfile?: Artist | Group | null;
  groupProfileName?: string | null;
  albumChartHistory?: ChartHistory;
  songChartHistory?: ChartHistory;
  currentBillboardRank?: number | null;
}): ReleaseContextProfile {
  const {
    release,
    artistData,
    artistProfile,
    groupProfileName,
    albumChartHistory,
    songChartHistory,
    currentBillboardRank,
  } = params;

  const artistName = artistProfile?.name || artistData.name || artistData.artistName || release.artistName || "Artist";
  const pronouns = (artistProfile && "pronouns" in artistProfile ? artistProfile.pronouns : undefined) || "they/them";
  const pronounSubject = pronouns === "he/him" ? "he" : pronouns === "she/her" ? "she" : "they";
  const pronounObject = pronouns === "he/him" ? "him" : pronouns === "she/her" ? "her" : "them";
  const pronounPossessive = pronouns === "he/him" ? "his" : pronouns === "she/her" ? "her" : "their";

  const releaseDate = release.releaseDate || { year: 2026, week: 1 };
  const releaseAbsWeek = releaseDate.year * 52 + releaseDate.week;

  // Songs belonging to this release
  const releaseSongs: Song[] = (release.songIds || [])
    .map((id) => (artistData.songs || []).find((s) => s.id === id))
    .filter((s): s is Song => Boolean(s));

  // Genre inference
  const genreCounts: Record<string, number> = {};
  releaseSongs.forEach((s) => {
    if (s.genre) {
      genreCounts[s.genre] = (genreCounts[s.genre] || 0) + 1;
    }
  });
  const topGenre =
    Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    artistProfile?.genre ||
    artistData.genre ||
    "Pop";

  const avgQuality =
    releaseSongs.length > 0
      ? releaseSongs.reduce((sum, s) => sum + (s.quality || 60), 0) / releaseSongs.length
      : release.quality || 68;

  const sortedByQuality = [...releaseSongs].sort((a, b) => (b.quality || 0) - (a.quality || 0));
  const standoutTrack = sortedByQuality[0]?.title || releaseSongs[0]?.title || release.title;
  const secondTrack = sortedByQuality[1]?.title || releaseSongs[1]?.title || standoutTrack;
  const closingTrack =
    releaseSongs[releaseSongs.length - 1]?.title || secondTrack || release.title;

  // Format & Ordinal among major releases
  const isEP = release.type === "EP";
  const isMixtape = release.type === "Mixtape" || Boolean(release.isMixtape);
  const isDeluxe = release.type === "Album (Deluxe)" || release.type === "Deluxe" || Boolean(release.standardEditionId);
  const formatLabel =
    release.type === "EP"
      ? "EP"
      : isMixtape
        ? "Mixtape"
        : release.type === "Soundtrack" || release.isSoundtrack
          ? "Soundtrack"
          : release.type === "Live Album" || release.isLive
            ? "Live Album"
            : release.type === "Compilation"
              ? "Compilation"
              : isDeluxe
                ? "Deluxe LP"
                : "LP";

  const priorMajorReleases = (artistData.releases || [])
    .filter((r) => isPublishedProjectRelease(r) && isMajorProjectType(r.type) && !r.standardEditionId)
    .sort((a, b) => {
      const aw = (a.releaseDate?.year || 0) * 52 + (a.releaseDate?.week || 0);
      const bw = (b.releaseDate?.year || 0) * 52 + (b.releaseDate?.week || 0);
      return aw - bw;
    });

  const sameKindList = isEP
    ? priorMajorReleases.filter((r) => r.type === "EP")
    : isMixtape
      ? priorMajorReleases.filter((r) => r.type === "Mixtape" || Boolean(r.isMixtape))
      : priorMajorReleases.filter((r) => r.type !== "EP" && r.type !== "Mixtape" && !r.isMixtape && r.type !== "Compilation" && r.type !== "Live Album");

  const idxInList = Math.max(
    0,
    sameKindList.findIndex((r) => r.id === release.id)
  );
  const projectIndex = idxInList + 1;
  const ordinalWord =
    projectIndex <= ORDINAL_WORDS.length
      ? ORDINAL_WORDS[projectIndex - 1]
      : `${projectIndex}th`;

  // Former group detection
  const formerGroupName =
    artistData.formerGroup?.name ||
    (artistProfile?.type === "solo" && (artistData.groupInfo?.name || groupProfileName)) ||
    null;

  // Beef / feud history detection
  const pastBeefSet = new Set<string>(artistData.pastBeefs || []);
  const activeBeefTarget =
    artistData.fanWarStatus && artistData.fanWarStatus.weeksRemaining > 0
      ? artistData.fanWarStatus.targetArtistName
      : null;
  if (activeBeefTarget) pastBeefSet.add(activeBeefTarget);

  // Also scan past xPosts for beef/diss references if pastBeefs hasn't caught older saves
  (artistData.xPosts || []).slice(0, 120).forEach((p) => {
    const txt = p.content || "";
    const beefMatch = txt.match(/beef(?:ing)? with ([A-Z][A-Za-z0-9 '&.\-]{1,28})/i) ||
      txt.match(/feud(?:ing)? with ([A-Z][A-Za-z0-9 '&.\-]{1,28})/i) ||
      txt.match(/shading ([A-Z][A-Za-z0-9 '&.\-]{1,28})/i);
    if (beefMatch && beefMatch[1]) {
      const cleanName = beefMatch[1].replace(/[.,!?'"]+$/, "").trim();
      if (cleanName && cleanName.toLowerCase() !== artistName.toLowerCase()) {
        pastBeefSet.add(cleanName);
      }
    }
  });
  const pastBeefTargets = Array.from(pastBeefSet);

  // Pre-release singles connected to this album
  const singleReleases = (artistData.releases || []).filter(
    (r) =>
      isPublishedProjectRelease(r) &&
      r.type === "Single" &&
      r.releaseDate &&
      r.releaseDate.year * 52 + r.releaseDate.week < releaseAbsWeek
  );
  const preSingleSongIds = new Set<string>();
  singleReleases.forEach((sr) => (sr.songIds || []).forEach((id) => preSingleSongIds.add(id)));

  const preSingles = releaseSongs
    .filter((s) => {
      const histPeak = songChartHistory?.[s.id]?.peak ?? (s as any).peakChartRank ?? (s as any).peakRank;
      return preSingleSongIds.has(s.id) || (typeof histPeak === "number" && histPeak > 0);
    })
    .map((s) => {
      const histPeak =
        songChartHistory?.[s.id]?.peak ??
        (s as any).peakChartRank ??
        (s as any).peakRank ??
        null;
      const peakRank = histPeak && histPeak > 0 && histPeak <= 100 ? histPeak : null;
      return {
        title: s.title,
        peakRank,
        streams: s.streams || 0,
      };
    });

  const chartedPreSingles = [...preSingles].sort((a, b) => {
    if (a.peakRank && b.peakRank) return a.peakRank - b.peakRank;
    if (a.peakRank) return -1;
    if (b.peakRank) return 1;
    return b.streams - a.streams;
  });

  const bestPreSingle = chartedPreSingles[0] || null;
  const weakPreSingle =
    chartedPreSingles.length > 0 &&
    chartedPreSingles[chartedPreSingles.length - 1].peakRank === null &&
    chartedPreSingles[chartedPreSingles.length - 1].streams < 5_000_000
      ? chartedPreSingles[chartedPreSingles.length - 1]
      : null;

  // Sales & Chart position (with song stream/sales fallback if firstWeekActivity wasn't tracked)
  const fallbackSongUnits = Math.round(
    releaseSongs.reduce(
      (sum, s) => sum + ((s.lastWeekStreams || s.streams || 0) / 1500) + (s.sales || 0),
      0
    )
  );
  const firstWeekUnits = Math.round(
    release.firstWeekActivity ||
      release.firstWeekSales ||
      (release.firstWeekStreams ? release.firstWeekStreams / 1500 : 0) ||
      release.sales ||
      fallbackSongUnits ||
      0
  );

  const olderReleases = priorMajorReleases.filter((r) => {
    const rw = (r.releaseDate?.year || 0) * 52 + (r.releaseDate?.week || 0);
    return r.id !== release.id && rw < releaseAbsWeek;
  });
  const olderFirstWeeks = olderReleases
    .map((r) => Math.round(r.firstWeekActivity || r.firstWeekSales || r.sales || 0))
    .filter((n) => n > 0);
  const previousBestFirstWeek = olderFirstWeeks.length ? Math.max(...olderFirstWeeks) : 0;
  const previousLastFirstWeek = olderFirstWeeks.length ? olderFirstWeeks[olderFirstWeeks.length - 1] : 0;

  const heat200Rank =
    currentBillboardRank && currentBillboardRank > 0
      ? currentBillboardRank
      : albumChartHistory?.[release.id]?.peak && albumChartHistory[release.id].peak > 0
        ? albumChartHistory[release.id].peak
        : firstWeekUnits >= 140000
          ? 1
          : firstWeekUnits >= 70000
            ? 3
            : firstWeekUnits >= 35000
              ? 8
              : firstWeekUnits >= 15000
                ? 22
                : firstWeekUnits >= 5000
                  ? 58
                  : 135;

  const popularity = artistData.popularity ?? 35;
  const publicImage = artistData.publicImage ?? 70;

  // Flop despite high-quality songs check
  const droppedHardFromPrevious =
    previousBestFirstWeek >= 60_000 && firstWeekUnits < previousBestFirstWeek * 0.55;
  const underperformedStature = popularity >= 50 && firstWeekUnits < 42_000;
  const missedTop20AsStar = popularity >= 60 && heat200Rank > 20;
  const floppedDespiteQuality =
    avgQuality >= 74 && (droppedHardFromPrevious || underperformedStature || missedTop20AsStar);

  const commercialBreakthrough =
    (previousBestFirstWeek > 0 && firstWeekUnits > previousBestFirstWeek * 1.35) ||
    firstWeekUnits >= 200_000 ||
    heat200Rank === 1;

  const labelDisplay = release.releasingLabel?.name
    ? release.releasingLabel.dealWithMajor
      ? `${release.releasingLabel.name}, ${release.releasingLabel.dealWithMajor}`
      : release.releasingLabel.name
    : `${artistName} Music, Independent`;

  return {
    artistName,
    pronounSubject,
    pronounObject,
    pronounPossessive,
    albumTitle: release.title,
    releaseYear: releaseDate.year,
    releaseWeek: releaseDate.week,
    genre: topGenre,
    genreLower: topGenre.toLowerCase(),
    formatLabel,
    isEP,
    isMixtape,
    isDeluxe,
    ordinalWord,
    projectIndex,
    formerGroupName,
    pastBeefTargets,
    activeBeefTarget,
    bestPreSingle,
    chartedPreSingles,
    weakPreSingle,
    standoutTrack,
    secondTrack,
    closingTrack,
    avgQuality,
    firstWeekUnits,
    previousBestFirstWeek,
    previousLastFirstWeek,
    heat200Rank,
    floppedDespiteQuality,
    commercialBreakthrough,
    publicImage,
    popularity,
    labelDisplay,
    isLowPublicImage: publicImage <= 40,
    isSevereReviewBomb: publicImage <= 22,
  };
}

function getGenreDescriptor(genreLower: string): {
  soundAdjective: string;
  lanePhrase: string;
  craftNoun: string;
} {
  if (genreLower.includes("rap") || genreLower.includes("hip") || genreLower.includes("trap")) {
    return {
      soundAdjective: "hard-hitting hip-hop",
      lanePhrase: "modern rap",
      craftNoun: "cadence and beat selection",
    };
  }
  if (genreLower.includes("r&b") || genreLower.includes("soul")) {
    return {
      soundAdjective: "velvet-smooth R&B",
      lanePhrase: "contemporary R&B",
      craftNoun: "vocal layering and late-night grooves",
    };
  }
  if (genreLower.includes("rock") || genreLower.includes("alt") || genreLower.includes("indie") || genreLower.includes("punk")) {
    return {
      soundAdjective: "guitar-driven alternative",
      lanePhrase: "modern rock",
      craftNoun: "raw instrumentation and live-wire hooks",
    };
  }
  if (genreLower.includes("country")) {
    return {
      soundAdjective: "story-first country",
      lanePhrase: "mainstream country",
      craftNoun: "acoustic storytelling and warm harmonies",
    };
  }
  if (genreLower.includes("electr") || genreLower.includes("dance") || genreLower.includes("house") || genreLower.includes("edm")) {
    return {
      soundAdjective: "kinetic electronic",
      lanePhrase: "club-ready dance music",
      craftNoun: "synth architecture and kinetic drops",
    };
  }
  if (genreLower.includes("latin") || genreLower.includes("reggaeton")) {
    return {
      soundAdjective: "sun-drenched Latin pop",
      lanePhrase: "global Latin music",
      craftNoun: "percussive bounce and infectious melodies",
    };
  }
  return {
    soundAdjective: "polished pop",
    lanePhrase: "mainstream pop",
    craftNoun: "hookcraft and shimmering production",
  };
}

function scoreToLetterGrade(score: number): string {
  if (score >= 93) return "A+";
  if (score >= 87) return "A";
  if (score >= 82) return "A-";
  if (score >= 76) return "B+";
  if (score >= 70) return "B";
  if (score >= 64) return "B-";
  if (score >= 58) return "C+";
  if (score >= 50) return "C";
  return "D";
}

function buildCriticScoreFromQuality(
  avgQuality: number,
  rng: () => number,
  outletBias = 0
): number {
  // Maps quality (typically 45–98) into realistic critic 0–100 scale
  const base = 32 + avgQuality * 0.63 + outletBias + (rng() * 14 - 7);
  return Math.max(24, Math.min(98, Math.round(base)));
}

// =========================================================================
// 1. POP BASE DYNAMIC ALBUM ACCOLADE GRAPHIC DATA
// =========================================================================
export function buildPopBaseAlbumCardData(
  ctx: ReleaseContextProfile,
  coverArt: string,
  criticScoreHint?: number
): PopBaseAlbumCardData {
  const rng = makeRng(`popbase-${ctx.artistName}-${ctx.albumTitle}-${ctx.releaseYear}-${ctx.releaseWeek}`);
  const g = getGenreDescriptor(ctx.genreLower);

  const base10 = criticScoreHint
    ? criticScoreHint / 10
    : Math.max(4.4, Math.min(9.5, (32 + ctx.avgQuality * 0.63) / 10));

  const formatScore10 = (offset: number, decimal = false): string => {
    const raw = Math.max(3.5, Math.min(9.8, base10 + offset + (rng() * 0.8 - 0.4)));
    return decimal ? `${raw.toFixed(1)}/10` : `${Math.round(raw)}/10`;
  };

  const subtitle = ctx.isEP
    ? "THE NEW EP"
    : ctx.isMixtape
      ? "THE NEW MIXTAPE"
      : ctx.isDeluxe
        ? "THE DELUXE EDITION"
        : ctx.projectIndex === 1
          ? "THE DEBUT ALBUM"
          : ctx.projectIndex === 2
            ? "THE SOPHOMORE ALBUM"
            : `THE ${ctx.ordinalWord.toUpperCase()} STUDIO ALBUM`;

  const salesFmt = formatCompactUnits(ctx.firstWeekUnits);

  // Sales headline respects floppedDespiteQuality vs big debut
  let salesHeadline: string;
  if (ctx.floppedDespiteQuality) {
    salesHeadline = `Modest ${salesFmt} start despite career-best ${ctx.genreLower} reviews.`;
  } else if (ctx.heat200Rank === 1 && ctx.firstWeekUnits >= 250_000) {
    salesHeadline = `The biggest ${ctx.genreLower} debut of ${ctx.releaseYear} so far.`;
  } else if (ctx.heat200Rank === 1) {
    salesHeadline = `Opens straight at #1 on the ${ctx.releaseYear} Heat 200.`;
  } else if (ctx.heat200Rank <= 10) {
    salesHeadline = `Scores a Top 10 ${ctx.genreLower} debut on the charts.`;
  } else {
    salesHeadline = `Charts at #${ctx.heat200Rank} during its opening frame.`;
  }

  // Dynamic quotes per outlet
  const forkQuote = ctx.floppedDespiteQuality
    ? `Ignore the slow opening tally—${ctx.albumTitle} is packed with ${ctx.artistName}'s sharpest ${g.craftNoun} yet.`
    : `${ctx.albumTitle} is a striking ${ctx.ordinalWord} statement from ${ctx.artistName}'s ${g.soundAdjective} era.`;

  const laViewsQuote = ctx.floppedDespiteQuality
    ? `Underappreciated out of the gate, yet every track on ${ctx.albumTitle} proves ${ctx.artistName} is operating at a peak.`
    : `A bold, emotional, and genre-shaping ${ctx.ordinalWord} release built to linger.`;

  const fallingRocksQuote = ctx.floppedDespiteQuality
    ? `Chart numbers aside, ${ctx.artistName}'s ${ctx.albumTitle} is a triumph of ${ctx.genreLower} craft.`
    : `${ctx.artistName}'s ${ctx.albumTitle} is a masterclass in ${g.soundAdjective} ambition.`;

  const varieteeQuote = ctx.bestPreSingle?.peakRank && ctx.bestPreSingle.peakRank <= 10
    ? `Anchored by "${ctx.bestPreSingle.title}", one of ${g.lanePhrase}'s defining records of ${ctx.releaseYear}.`
    : `A thrilling showcase from one of ${g.lanePhrase}'s most compelling voices.`;

  const menQuote = ctx.formerGroupName
    ? `${ctx.albumTitle} cements ${ctx.artistName}'s post-${ctx.formerGroupName} voice as an undeniable ${ctx.genreLower} force.`
    : `${ctx.albumTitle} cements ${ctx.artistName}'s place as a true ${ctx.genreLower} innovator.`;

  const rwGrade = scoreToLetterGrade(Math.round(base10 * 10 + (rng() * 6 - 3)));
  const rwQuote = ctx.floppedDespiteQuality
    ? `A slept-on gem that deserves a far bigger spotlight on the charts.`
    : `A commanding entry into ${ctx.artistName}'s ${ctx.genreLower} world.`;

  const fadezQuote = ctx.genreLower.includes("rap") || ctx.genreLower.includes("r&b")
    ? `${ctx.albumTitle} hits with pure ${g.soundAdjective} firepower.`
    : `${ctx.albumTitle} is pure ${ctx.genreLower} electricity from front to back.`;

  const complicitQuote = ctx.pastBeefTargets.length > 0
    ? `Turning high-profile tension into ${ctx.artistName}'s sharpest ${ctx.ordinalWord} project.`
    : `${ctx.artistName} delivers a ${ctx.ordinalWord} effort built to endure.`;

  const stars = base10 >= 8.3 ? 5 : base10 >= 6.8 ? 4 : base10 >= 5.2 ? 3 : 2;
  const peacheQuote = ctx.floppedDespiteQuality
    ? `Quiet numbers, loud brilliance—an underrated essential.`
    : stars >= 5
      ? `An instant ${ctx.genreLower} classic.`
      : stars >= 4
        ? `A standout ${ctx.genreLower} highlight.`
        : `A polarizing but daring listen.`;

  return {
    artistName: ctx.artistName,
    albumTitle: ctx.albumTitle,
    coverArt,
    subtitle,
    year: ctx.releaseYear,
    chartRank: ctx.heat200Rank,
    firstWeekSalesFormatted: salesFmt,
    salesHeadline,
    forkNPitch: { score: formatScore10(0.2, true), quote: forkQuote },
    laViews: { quote: laViewsQuote },
    fallingRocks: { score: formatScore10(0.1, false), quote: fallingRocksQuote },
    varietee: { quote: varieteeQuote },
    men: { score: formatScore10(0.3, false), quote: menQuote },
    reviewWeekly: { grade: rwGrade, quote: rwQuote },
    noFadez: { score: formatScore10(0.2, false), quote: fadezQuote },
    complicit: { score: formatScore10(0.0, false), quote: complicitQuote },
    peacheTunes: { stars, quote: peacheQuote },
  };
}

// =========================================================================
// 2. ALBUMCRITIC PUBLICATION CATALOG (STRICTLY PARODY NAMES)
// =========================================================================
interface PublicationMeta {
  name: string;
  short: string;
  writers: string[];
  bias: number;
  bg: string;
  fg: string;
}

const CRITIC_PUBLICATIONS: PublicationMeta[] = [
  {
    name: "MEN",
    short: "MEN",
    writers: ["Nicolas-Tyrell Scott", "Rhian Daly", "Hannah Mylrea"],
    bias: 3,
    bg: "#111111",
    fg: "#ffffff",
  },
  {
    name: "Fork n’ Pitch",
    short: "FNP",
    writers: ["Anna Gaca", "Alphonse Pierre", "Shaad D'Souza", "Jayson Greene"],
    bias: -1,
    bg: "#ffffff",
    fg: "#000000",
  },
  {
    name: "Falling Rocks",
    short: "FR",
    writers: ["Brittany Spanos", "Rob Sheffield", "Maura Johnston"],
    bias: 2,
    bg: "#dc2626",
    fg: "#ffffff",
  },
  {
    name: "musicOMG",
    short: "OMG",
    writers: ["Oliver Evans", "Ben Hogwood", "John Murphy"],
    bias: 1,
    bg: "#18181b",
    fg: "#facc15",
  },
  {
    name: "AllTones",
    short: "AT",
    writers: ["Andy Kellman", "Stephen Thomas Erlewine", "Neil Z. Yeung"],
    bias: 0,
    bg: "#0f2942",
    fg: "#38bdf8",
  },
  {
    name: "No Fadez",
    short: "NF",
    writers: ["Jordan Darville", "Steffanee Wang", "Raphael Helfand"],
    bias: 2,
    bg: "#000000",
    fg: "#f43f5e",
  },
  {
    name: "ReviewWeekly",
    short: "RW",
    writers: ["Leah Greenblatt", "Marcus Jones", "Maureen Lee Lenker"],
    bias: 1,
    bg: "#2563eb",
    fg: "#ffffff",
  },
  {
    name: "complicit",
    short: "CMP",
    writers: ["Andre Gee", "Eric Skelton", "Jessica McKinney"],
    bias: 0,
    bg: "#171717",
    fg: "#a3e635",
  },
  {
    name: "The LA Views",
    short: "LAV",
    writers: ["Mikael Wood", "August Brown", "Suzy Exposito"],
    bias: 1,
    bg: "#f5f5f4",
    fg: "#1c1917",
  },
  {
    name: "Varietee",
    short: "VAR",
    writers: ["Chris Willman", "Jem Aswad", "Thania Garcia"],
    bias: 2,
    bg: "#7f1d1d",
    fg: "#fef2f2",
  },
  {
    name: "The Guarded",
    short: "TG",
    writers: ["Alexis Petridis", "Laura Snapes", "Shaad D'Souza"],
    bias: -2,
    bg: "#052962",
    fg: "#fde047",
  },
  {
    name: "PopTalks",
    short: "PT",
    writers: ["Evan Sawdey", "Nick Malone", "Chris Conaton"],
    bias: -1,
    bg: "#4c1d95",
    fg: "#ede9fe",
  },
  {
    name: "Clashing",
    short: "CL",
    writers: ["Robin Murray", "Shahzaib Hussain", "Lauren Dehollogne"],
    bias: 1,
    bg: "#09090b",
    fg: "#fb923c",
  },
];

// Build genuinely distinct, context-rich critic review copy for a specific publication index
function composeUniqueCriticReview(
  pub: PublicationMeta,
  slotIndex: number,
  score: number,
  ctx: ReleaseContextProfile,
  rng: () => number
): string {
  const g = getGenreDescriptor(ctx.genreLower);
  const parts: string[] = [];

  // Slot-based distinct opening perspective so no two critics start with the same sentence structure
  const openerMode = slotIndex % 5;
  if (openerMode === 0) {
    if (ctx.isEP) {
      parts.push(
        `Clocking in as a tight ${ctx.genreLower} EP, '${ctx.albumTitle}' finds ${ctx.artistName} distilling ${ctx.pronounPossessive} instincts into a focused, replayable statement.`
      );
    } else if (ctx.projectIndex === 1) {
      parts.push(
        `On ${ctx.pronounPossessive} debut project '${ctx.albumTitle}', ${ctx.artistName} wastes zero time establishing a clear ${g.soundAdjective} identity.`
      );
    } else if (ctx.projectIndex === 2) {
      parts.push(
        `Sidestepping the dreaded sophomore slump, ${ctx.artistName} stretches ${ctx.pronounPossessive} ${g.craftNoun} across '${ctx.albumTitle}'.`
      );
    } else {
      parts.push(
        `On ${ctx.pronounPossessive} ${ctx.ordinalWord} album '${ctx.albumTitle}', ${ctx.artistName} is no longer chasing outside approval—${ctx.pronounSubject} sounds completely locked into ${ctx.pronounPossessive} artistic lane.`
      );
    }
  } else if (openerMode === 1) {
    if (ctx.formerGroupName) {
      parts.push(
        `Stepping further outside the shadow of ${ctx.formerGroupName}, ${ctx.artistName} turns '${ctx.albumTitle}' into a self-assured ${ctx.genreLower} showcase.`
      );
    } else {
      parts.push(
        `Built around ${g.craftNoun}, '${ctx.albumTitle}' marks a pivotal ${ctx.ordinalWord} chapter in ${ctx.artistName}'s evolution.`
      );
    }
  } else if (openerMode === 2) {
    if (ctx.bestPreSingle) {
      const peakDesc = ctx.bestPreSingle.peakRank
        ? ctx.bestPreSingle.peakRank === 1
          ? `chart-topping #1 single "${ctx.bestPreSingle.title}"`
          : ctx.bestPreSingle.peakRank <= 10
            ? `Top 10 pre-release hit "${ctx.bestPreSingle.title}" (#${ctx.bestPreSingle.peakRank})`
            : `Heat 100 entry "${ctx.bestPreSingle.title}" (#${ctx.bestPreSingle.peakRank})`
        : `lead teaser "${ctx.bestPreSingle.title}"`;
      parts.push(
        `Previewed by ${peakDesc}, '${ctx.albumTitle}' expands that momentum into a cohesive ${g.soundAdjective} tracklist.`
      );
    } else {
      parts.push(
        `Arriving with little hand-holding, '${ctx.albumTitle}' highlights how sharp ${ctx.artistName}'s ear for ${g.lanePhrase} has become.`
      );
    }
  } else if (openerMode === 3) {
    if (ctx.pastBeefTargets.length > 0) {
      const rival = ctx.pastBeefTargets[slotIndex % ctx.pastBeefTargets.length];
      parts.push(
        `After headlines surrounding past friction with ${rival}, ${ctx.artistName} lets the music speak loudest on '${ctx.albumTitle}'.`
      );
    } else {
      parts.push(
        `${ctx.artistName} treats '${ctx.albumTitle}' as both a creative reset and an ambitious swing inside ${g.lanePhrase}.`
      );
    }
  } else {
    parts.push(
      `Anchored by highlights like "${ctx.standoutTrack}" and "${ctx.secondTrack}", '${ctx.albumTitle}' captures ${ctx.artistName} testing new textures without losing core appeal.`
    );
  }

  // Middle analytical angle tailored to slot + context
  const middleOptions: string[] = [];

  if (ctx.formerGroupName && openerMode !== 1) {
    middleOptions.push(
      `Fans who followed ${ctx.pronounObject} from the ${ctx.formerGroupName} days will hear familiar charisma reshaped into something far more personal.`
    );
  }
  if (ctx.pastBeefTargets.length > 0 && openerMode !== 3) {
    const rival = ctx.pastBeefTargets[(slotIndex + 1) % ctx.pastBeefTargets.length];
    middleOptions.push(
      `The shadow of ${ctx.pronounPossessive} past feud with ${rival} lingers over the sharper cuts, giving "${ctx.standoutTrack}" an undeniable edge.`
    );
  }
  if (ctx.bestPreSingle && openerMode !== 2) {
    if (ctx.bestPreSingle.peakRank && ctx.bestPreSingle.peakRank <= 15) {
      middleOptions.push(
        `While pre-release smash "${ctx.bestPreSingle.title}" (#${ctx.bestPreSingle.peakRank}) sets a high bar, deep cuts like "${ctx.secondTrack}" prove this isn't just a singles vehicle.`
      );
    } else {
      middleOptions.push(
        `Pre-release single "${ctx.bestPreSingle.title}" teased the direction, though the surrounding sequencing gives those ideas room to breathe.`
      );
    }
  }
  if (ctx.floppedDespiteQuality) {
    middleOptions.push(
      `Despite softer first-week sales of ${formatCompactUnits(ctx.firstWeekUnits)} compared to ${ctx.artistName}'s earlier benchmarks, the songwriting quality here outclasses half the current Heat 200.`
    );
    middleOptions.push(
      `Its modest ${formatCompactUnits(ctx.firstWeekUnits)} opening week and #${ctx.heat200Rank} chart debut undersell how meticulously crafted tracks like "${ctx.standoutTrack}" truly are.`
    );
  } else if (ctx.firstWeekUnits > 0) {
    middleOptions.push(
      `Opening at #${ctx.heat200Rank} on the Heat 200 with ${formatCompactUnits(ctx.firstWeekUnits)} first-week units, the commercial reception aligns with its towering ${ctx.genreLower} ambition.`
    );
  }
  if (ctx.isLowPublicImage && slotIndex % 3 === 1) {
    // Critics stay professional while neutrally acknowledging backlash
    middleOptions.push(
      `Whatever turbulent public discourse has trailed ${ctx.artistName} online this cycle, judging '${ctx.albumTitle}' purely on craft reveals disciplined, focused musicianship.`
    );
  }
  if (score >= 82) {
    middleOptions.push(
      `"${ctx.standoutTrack}" and closer "${ctx.closingTrack}" rank among the finest moments in ${ctx.artistName}'s catalog, balancing risk with instant replay value.`
    );
  } else if (score >= 65) {
    middleOptions.push(
      `Its strongest stretches—especially "${ctx.standoutTrack}"—gleam with confidence, even when a few mid-album detours feel slightly safe.`
    );
  } else {
    middleOptions.push(
      `While "${ctx.standoutTrack}" flashes genuine promise, uneven pacing prevents the full tracklist from sustaining momentum.`
    );
  }

  const chosenMiddle = middleOptions[slotIndex % middleOptions.length];
  if (chosenMiddle) parts.push(chosenMiddle);

  // Closing verdict sentence (varied by score tier + rng)
  if (score >= 84) {
    parts.push(
      pick(
        [
          `A benchmark ${ctx.genreLower} release for ${ctx.releaseYear}.`,
          `Essential listening that raises the bar for ${ctx.artistName}'s catalog.`,
          `Bold, cohesive, and effortlessly memorable from track one to "${ctx.closingTrack}".`,
        ],
        rng
      )
    );
  } else if (score >= 70) {
    parts.push(
      pick(
        [
          `A rewarding, Replay-worthy step forward in ${g.lanePhrase}.`,
          `Far more hits than misses, confirming ${ctx.artistName}'s staying power.`,
          `Imperfect in spots, yet unmistakably vital.`,
        ],
        rng
      )
    );
  } else if (score >= 55) {
    parts.push(
      pick(
        [
          `Worth spinning for the highlights, even if the full vision stays half-formed.`,
          `Solid craft, though it stops short of a career peak.`,
        ],
        rng
      )
    );
  } else {
    parts.push(
      pick(
        [
          `An ambitious detour that never quite gels into its best self.`,
          `Moments of spark can't fully rescue an unfocused tracklist.`,
        ],
        rng
      )
    );
  }

  return parts.join(" ");
}

// =========================================================================
// 3. USER REVIEWS & REVIEW BOMBING (1-MONTH GRADUAL ROLLOUT)
// =========================================================================
const USER_HANDLES = [
  "DownSouthMike",
  "cooties",
  "vinylvelvet",
  "popcraveintern",
  "nightdrive808",
  "melodicarchivist",
  "suburbanchartwatcher",
  "lofi_saint",
  "chartnerd_la",
  "bridge_enthusiast",
  "midnight_bside",
  "glossypopclub",
  "tracklistpolice",
  "bassline_theory",
  "stan_account_09",
  "goldenhourfm",
  "tape_collector",
  "honestlistener",
  "critiquecorner",
  "afterhours_dj",
  "deluxe_only",
  "stream_counter",
  "firstlisten_leo",
  "reverb_queen",
];

const USER_AVATAR_PALETTES = [
  "#e11d48",
  "#2563eb",
  "#7c3aed",
  "#059669",
  "#d97706",
  "#db2777",
  "#0891b2",
  "#4f46e5",
];

function makeInitialAvatar(name: string, index: number): string {
  const bg = USER_AVATAR_PALETTES[index % USER_AVATAR_PALETTES.length];
  const letter = (name.replace(/[^a-zA-Z0-9]/g, "")[0] || "U").toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="32" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="28">${letter}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildUniqueUserReviewText(
  idx: number,
  isBomb: boolean,
  score: number,
  ctx: ReleaseContextProfile,
  rng: () => number
): string {
  if (isBomb) {
    const bombTemplates = [
      `0/10. After everything ${ctx.artistName} pulled publicly recently I am not supporting '${ctx.albumTitle}'. Hard pass.`,
      `Not giving streams to ${ctx.artistName} right now, especially after all that mess with ${ctx.pastBeefTargets[0] || "everyone online"}. Instant 0.`,
      `Keep it!! Public image in the gutter for a reason and '${ctx.albumTitle}' isn't fixing anything for me.`,
      `Reviewing 0 because of how ${ctx.artistName} has been acting this whole rollout. Shame because "${ctx.standoutTrack}" had potential.`,
      `Zero. We didn't forget what happened before this ${ctx.isEP ? "EP" : "album"} dropped lol.`,
      `Everyone pretending '${ctx.albumTitle}' isn't overshadowed by ${ctx.artistName}'s awful reputation right now is lying. 0 stars.`,
      ctx.formerGroupName
        ? `Give the spotlight back to ${ctx.formerGroupName} because ${ctx.artistName} lost all goodwill this era. 0/100.`
        : `Should've stayed offline and fixed the PR mess before dropping '${ctx.albumTitle}'. Automatic 0.`,
      `The PR disaster ruined any chance of enjoying '${ctx.albumTitle}'. Leaving a 0 and moving on.`,
    ];
    return bombTemplates[idx % bombTemplates.length];
  }

  // Regular organic listener reviews referencing context uniquely
  const organicTemplates: (() => string)[] = [
    () =>
      score >= 75
        ? `"${ctx.standoutTrack}" has been on repeat all week!! ${ctx.artistName} really showed out on this ${ctx.isEP ? "EP" : ctx.ordinalWord + " album"}.`
        : `"${ctx.standoutTrack}" is decent but the rest of '${ctx.albumTitle}' feels a little flat on first listen.`,
    () =>
      ctx.floppedDespiteQuality
        ? `Wait why did '${ctx.albumTitle}' only do ${formatCompactUnits(ctx.firstWeekUnits)} first week?? This is genuinely one of ${ctx.artistName}'s best ${ctx.genreLower} projects, people are sleeping hard.`
        : `Did ${formatCompactUnits(ctx.firstWeekUnits)} first week and debuted #${ctx.heat200Rank} on Heat 200—well deserved honestly, "${ctx.secondTrack}" clears.`,
    () =>
      ctx.formerGroupName
        ? `Never thought anyone from ${ctx.formerGroupName} would drop a ${ctx.genreLower} project this good solo. '${ctx.albumTitle}' proved me wrong.`
        : `From "${ctx.standoutTrack}" straight through "${ctx.closingTrack}", the sequencing on '${ctx.albumTitle}' flows super well.`,
    () =>
      ctx.bestPreSingle
        ? `When "${ctx.bestPreSingle.title}" dropped as a pre-single${ctx.bestPreSingle.peakRank ? ` and went #${ctx.bestPreSingle.peakRank}` : ""} I worried the album wouldn't match it, but "${ctx.secondTrack}" is even better.`
        : `Zero skip energy on the first half of '${ctx.albumTitle}'. ${ctx.artistName} locked into the ${ctx.genreLower} pocket nicely.`,
    () =>
      ctx.pastBeefTargets.length > 0
        ? `Lowkey you can tell ${ctx.artistName} was thinking about the ${ctx.pastBeefTargets[0]} beef while recording "${ctx.standoutTrack}" 😭 production goes crazy though.`
        : `Production on "${ctx.secondTrack}" is ridiculous. Headphones mandatory for '${ctx.albumTitle}'.`,
    () =>
      ctx.isEP
        ? `Short, punchy, no filler—sometimes a tight EP like '${ctx.albumTitle}' hits way harder than a bloated 20-track LP.`
        : ctx.isMixtape
          ? `For a ${ctx.ordinalWord} mixtape, ${ctx.artistName} sounds remarkably confident. Loose, hungry, and definitely a top ${ctx.releaseYear} ${ctx.genreLower} pick for me.`
          : `For a ${ctx.ordinalWord} studio album, ${ctx.artistName} sounds remarkably confident. Definitely a top ${ctx.releaseYear} ${ctx.genreLower} pick for me.`,
    () =>
      score >= 80
        ? `Wait '${ctx.albumTitle}' actually cleared my expectations??? "${ctx.standoutTrack}" -> "${ctx.secondTrack}" is an insane two-track run.`
        : `There are 2 or 3 solid songs here ("${ctx.standoutTrack}" especially) but I wanted a bigger evolution from ${ctx.artistName}.`,
    () =>
      ctx.floppedDespiteQuality
        ? `Stan twitter calling this a flop because of ${formatCompactUnits(ctx.firstWeekUnits)} sales clearly hasn't listened to "${ctx.standoutTrack}" yet. Quality > numbers.`
        : `Solid ${ctx.genreLower} record! Not every track lands for me personally, yet "${ctx.closingTrack}" closes things out beautifully.`,
    () =>
      `Actually surprised how well '${ctx.albumTitle}' ages after a couple spins. ${ctx.artistName}'s vocal/production chemistry is clicking.`,
    () =>
      score >= 70
        ? `This belongs right near the top of ${ctx.artistName}'s discography. "${ctx.standoutTrack}" might be my favorite song they've ever released.`
        : `Mixed feelings on '${ctx.albumTitle}'—some really cool ideas on "${ctx.secondTrack}" mixed with filler.`,
  ];

  const chosen = organicTemplates[(idx + Math.floor(rng() * 2)) % organicTemplates.length]();
  return chosen;
}

function addWeeksToDate(base: GameDate, weeksToAdd: number): GameDate {
  const abs = base.year * 52 + (base.week - 1) + weeksToAdd;
  return {
    year: Math.floor(abs / 52),
    week: (abs % 52) + 1,
  };
}

function computeUserRatingTarget(ctx: ReleaseContextProfile, rng: () => number): number {
  const popFactor = Math.max(8, ctx.popularity) * 28;
  const salesFactor = Math.round(ctx.firstWeekUnits * 0.028);
  const raw = Math.round((popFactor + salesFactor) * (0.85 + rng() * 0.35));
  return Math.max(110, Math.min(28000, raw));
}

export function createInitialAlbumCriticData(
  ctx: ReleaseContextProfile,
  release: Release,
  weekNumber: number
): AlbumCriticData {
  const rng = makeRng(`ac-init-${release.id}-${ctx.albumTitle}`);

  // Number of critic reviews scales with popularity & release significance (6 to 13)
  const reviewCount =
    ctx.popularity >= 75
      ? 12
      : ctx.popularity >= 55
        ? 10
        : ctx.popularity >= 35
          ? 8
          : 6;

  const selectedPubs = shuffleWithRng(CRITIC_PUBLICATIONS, rng).slice(0, reviewCount);
  const pubDate = addWeeksToDate(release.releaseDate || { year: ctx.releaseYear, week: ctx.releaseWeek }, 1);

  const criticReviews: AlbumCriticPublicationReview[] = selectedPubs.map((pub, idx) => {
    const score = buildCriticScoreFromQuality(ctx.avgQuality, rng, pub.bias);
    const writer = pub.writers[idx % pub.writers.length];
    return {
      id: `cr-${release.id}-${pub.short}-${idx}`,
      publication: pub.name,
      publicationShort: pub.short,
      reviewer: writer,
      score,
      text: composeUniqueCriticReview(pub, idx, score, ctx, rng),
      date: pubDate,
      weekNumber: weekNumber,
      bgColor: pub.bg,
      textColor: pub.fg,
    };
  });

  const criticScore = Math.round(
    criticReviews.reduce((sum, r) => sum + r.score, 0) / Math.max(1, criticReviews.length)
  );
  const mustHear = criticScore >= 80 || (criticScore >= 76 && criticReviews.length >= 10);

  // Initial Week 1 user reviews batch (will grow across Weeks 1..4)
  const data: AlbumCriticData = {
    releaseId: release.id,
    criticScore,
    userScore: criticScore,
    totalUserRatings: 0,
    mustHear,
    formatLabel: ctx.formatLabel,
    labelDisplay: ctx.labelDisplay,
    criticReviews,
    userReviews: [],
    userRolloutWeekCompleted: 0,
    weeklyUserScoreHistory: [],
  };

  return progressAlbumCriticUserReviews(data, ctx, release, 1);
}

export function progressAlbumCriticUserReviews(
  existing: AlbumCriticData,
  ctx: ReleaseContextProfile,
  release: Release,
  targetWeekAfterRelease: number
): AlbumCriticData {
  const clampedTarget = Math.min(4, Math.max(1, targetWeekAfterRelease));
  if (existing.userRolloutWeekCompleted >= clampedTarget) {
    return existing;
  }

  let updated = {
    ...existing,
    userReviews: [...(existing.userReviews || [])],
    weeklyUserScoreHistory: [...(existing.weeklyUserScoreHistory || [])],
  };

  const monthFraction = [0, 0.28, 0.56, 0.82, 1.0];
  const fullMonthTargetRatings = computeUserRatingTarget(
    ctx,
    makeRng(`ac-total-${release.id}`)
  );

  for (let w = updated.userRolloutWeekCompleted + 1; w <= clampedTarget; w++) {
    const rng = makeRng(`ac-user-${release.id}-w${w}`);
    const handles = shuffleWithRng(USER_HANDLES, rng);
    const reviewsToAddCount = w === 1 ? 3 : 2;

    // Review bombing probability spikes when publicImage is low
    const bombProbability =
      ctx.publicImage <= 15
        ? 0.82
        : ctx.publicImage <= 25
          ? 0.68
          : ctx.publicImage <= 40
            ? 0.45
            : 0;

    for (let i = 0; i < reviewsToAddCount; i++) {
      const globalIdx = updated.userReviews.length;
      const username = handles[i % handles.length];
      const isBomb = bombProbability > 0 && rng() < bombProbability;

      let score: number;
      if (isBomb) {
        score = 0; // Explicit 0-score review bomb as requested
      } else {
        const organicBase = existing.criticScore + (rng() * 20 - 8);
        score = Math.max(25, Math.min(100, Math.round(organicBase)));
      }

      const reviewDate = addWeeksToDate(
        release.releaseDate || { year: ctx.releaseYear, week: ctx.releaseWeek },
        w
      );

      updated.userReviews.push({
        id: `ur-${release.id}-w${w}-${i}`,
        username,
        avatar: makeInitialAvatar(username, globalIdx),
        isVerified: globalIdx % 5 === 0,
        score,
        text: buildUniqueUserReviewText(globalIdx, isBomb, score, ctx, rng),
        likes: Math.floor(rng() * 65) + (isBomb ? 14 : 6),
        isLiked: false,
        comments: Math.floor(rng() * 8),
        isReviewBomb: isBomb,
        weekAdded: w,
        date: reviewDate,
      });
    }

    // Aggregate user score combines organic baseline + active review-bomb drag
    const reviewSamples = updated.userReviews;
    const sampleAvg =
      reviewSamples.reduce((sum, r) => sum + r.score, 0) / Math.max(1, reviewSamples.length);

    // Weight toward severe review bomb score when publicImage is low
    let computedUserScore: number;
    if (ctx.publicImage <= 20) {
      computedUserScore = Math.max(8, Math.min(34, Math.round(sampleAvg * 0.85)));
    } else if (ctx.publicImage <= 40) {
      computedUserScore = Math.max(18, Math.min(48, Math.round(sampleAvg * 0.92)));
    } else {
      computedUserScore = Math.max(20, Math.min(97, Math.round(sampleAvg)));
    }

    const expectedRatings = Math.max(
      updated.userReviews.length * 12,
      Math.round(fullMonthTargetRatings * monthFraction[w])
    );

    updated.userScore = computedUserScore;
    updated.totalUserRatings = expectedRatings;
    updated.userRolloutWeekCompleted = w;

    // Year ranks approximation based on score strength
    updated.yearCriticRank =
      updated.criticScore >= 85
        ? Math.max(1, 100 - updated.criticScore)
        : Math.max(15, (92 - updated.criticScore) * 4);
    updated.yearUserRank =
      updated.userScore >= 80
        ? Math.max(1, 95 - updated.userScore)
        : Math.max(25, (90 - updated.userScore) * 45);

    if (updated.criticScore >= 78) {
      updated.yearEndCriticRank = Math.max(1, 90 - updated.criticScore);
    }
    if (updated.userScore >= 78) {
      updated.yearEndUserRank = Math.max(1, 88 - updated.userScore);
    }

    updated.weeklyUserScoreHistory!.push({
      week: w,
      score: computedUserScore,
      ratings: expectedRatings,
    });
  }

  return updated;
}
