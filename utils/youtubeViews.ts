export interface YouTubeViewsInput {
  subscribers: number;
  popularity: number;
  isFirstWeek: boolean;
  videoAgeWeeks?: number;
  payolaMultiplier?: number;
  genre?: string;
  subgenre?: string;
  artistGenre?: string;
  year: number;
  videoType?: string;
  songQuality?: number;
  songHype?: number;
  difficulty?: string;
  pitchforkBoost?: boolean;
  interviewBoost?: boolean;
  applyVariance?: boolean;
}

/**
 * Calculates YouTube views based on:
 * 1. Amount of subscribers
 * 2. Popularity
 * 3. First week boost
 * 4. Payola on the video
 * 5. Song genre (K-Pop songs have much higher first week views)
 * 6. Era (2020s & 2010s get more YouTube views usually)
 *
 * Benchmark:
 * - Non-K-Pop song with 75 popularity and 30M subscribers receives around 20M views first week.
 * - K-Pop song with 75 popularity and 30M subscribers receives around 83M views first week.
 */
export function calculateYouTubeViews({
  subscribers,
  popularity,
  isFirstWeek,
  videoAgeWeeks = 1,
  payolaMultiplier = 1.0,
  genre = 'Pop',
  subgenre = '',
  artistGenre = '',
  year = 2024,
  videoType = 'Music Video',
  songQuality = 70,
  songHype = 50,
  difficulty = 'normal',
  pitchforkBoost = false,
  interviewBoost = false,
  applyVariance = true,
}: YouTubeViewsInput): number {
  const safeSubscribers = Math.max(0, subscribers);
  const safePopularity = Math.max(1, Math.min(100, popularity));

  // 1. Amount of subscribers & Popularity Reach
  // Calibrated so that at S = 30M, P = 75:
  // subFactor = 30,000,000 * (0.75^0.75) * 0.68 = 16,440,920
  // popFactor = 0.75^3 * 8,440,000 = 3,560,625
  // sum = 20,001,545 (~20M)
  const subFactor = safeSubscribers * Math.pow(safePopularity / 100, 0.75) * 0.68;
  const popFactor = Math.pow(safePopularity / 100, 3) * 8440000;
  const baseFirstWeek = subFactor + popFactor;

  // 2. Song Genre (K-Pop songs have much higher first week views)
  const isKPop =
    (genre && /k-?pop/i.test(genre)) ||
    (subgenre && /k-?pop/i.test(subgenre)) ||
    (artistGenre && /k-?pop/i.test(artistGenre));

  // During the first week, K-Pop receives a 4.15x boost (83M / 20M = 4.15)
  const genreMultiplier = isFirstWeek && isKPop ? 4.15 : 1.0;

  // 3. First Week Boost & Video Age Decay
  let weekMultiplier = 1.0;
  if (!isFirstWeek) {
    const age = Math.max(2, videoAgeWeeks);
    if (age === 2) {
      weekMultiplier = isKPop ? 0.20 : 0.32;
    } else if (age === 3) {
      weekMultiplier = isKPop ? 0.12 : 0.20;
    } else if (age === 4) {
      weekMultiplier = isKPop ? 0.08 : 0.14;
    } else {
      weekMultiplier = Math.max(0.015, (isKPop ? 0.06 : 0.10) * Math.pow(0.92, age - 4));
    }
  }

  // 4. Payola on the video
  const payola = Math.max(1.0, payolaMultiplier);

  // 5. Era (2020s & 2010s get more YouTube views usually)
  let eraMultiplier = 1.0;
  if (year >= 2020) {
    eraMultiplier = 1.0; // 2020s modern streaming & YouTube peak
  } else if (year >= 2015) {
    eraMultiplier = 0.98; // Late 2010s explosion
  } else if (year >= 2010) {
    eraMultiplier = 0.88; // Early 2010s YouTube growth
  } else if (year >= 2008) {
    eraMultiplier = 0.25; // 2008-2009 Music videos beginning on YouTube
  } else if (year >= 2005) {
    eraMultiplier = 0.08; // 2005-2007 Early YouTube
  } else {
    eraMultiplier = 0.0; // Pre-2005: YouTube did not exist
  }

  // 6. Video Type Multiplier
  let typeMultiplier = 1.0;
  switch (videoType) {
    case 'Music Video':
    case 'Custom':
      typeMultiplier = 1.0;
      break;
    case 'Live Performance':
      typeMultiplier = 0.65;
      break;
    case 'Lyric Video':
      typeMultiplier = 0.40;
      break;
    case 'Visualizer':
      typeMultiplier = 0.25;
      break;
    case 'Genius Verified':
      typeMultiplier = 0.20;
      break;
    case 'Interview':
      typeMultiplier = 0.15;
      break;
    case 'Short':
      // Shorts intentionally receive the lowest views of all video types
      typeMultiplier = 0.06;
      break;
    default:
      typeMultiplier = 1.0;
  }

  // Song quality & hype modifier (centered at 70 quality, 50 hype = 1.0)
  const quality = Math.max(10, Math.min(100, songQuality));
  const hype = Math.max(0, Math.min(100, songHype));
  const songStrength = (quality / 70) * 0.7 + (hype / 50) * 0.3;
  const qualityModifier = isFirstWeek
    ? Math.max(0.9, Math.min(1.1, 1.0 + (songStrength - 1) * 0.1))
    : Math.max(0.7, Math.min(1.4, songStrength));

  // Difficulty adjustment
  let diffMultiplier = 1.0;
  if (difficulty === 'easy') diffMultiplier = 1.15;
  else if (difficulty === 'hard') diffMultiplier = 0.85;
  else if (difficulty === 'extreme') diffMultiplier = 0.70;

  // Press boosts
  let pressMultiplier = 1.0;
  if (pitchforkBoost && (difficulty === 'easy' || difficulty === 'original')) {
    pressMultiplier *= 1.5;
  }
  if (interviewBoost) {
    pressMultiplier *= 1.4;
  }

  // Organic variance (±2%)
  const variance = applyVariance ? 0.98 + Math.random() * 0.04 : 1.0;

  const totalViews =
    baseFirstWeek *
    genreMultiplier *
    weekMultiplier *
    payola *
    eraMultiplier *
    typeMultiplier *
    qualityModifier *
    diffMultiplier *
    pressMultiplier *
    variance;

  return Math.max(0, Math.round(totalViews));
}

/**
 * YouTube engagement like ratio calibrated to 1% baseline:
 * 100M views = 1M likes (and etc., e.g. 10M views = 100K likes, 1M views = 10K likes).
 * - 0.8%: Low (≤20 hype) -> 800,000 likes on 100M views
 * - 0.9%: Average (21–40 hype) -> 900,000 likes on 100M views
 * - 1.0%: Standard / Good (41–70 hype) -> 1,000,000 likes on 100M views
 * - 1.1%: Very strong (71–85 hype) -> 1,100,000 likes on 100M views
 * - 1.2%: Exceptional (86+ hype) -> 1,200,000 likes on 100M views
 */
export function getYouTubeLikeRatio(hype: number): number {
  const safeHype = Math.max(0, Math.min(100, Math.round(hype)));
  if (safeHype <= 20) return 0.008;
  if (safeHype <= 40) return 0.009;
  if (safeHype <= 70) return 0.010;
  if (safeHype <= 85) return 0.011;
  return 0.012;
}

export function getYouTubeEngagementPerformance(hype: number): {
  tier: string;
  ratio: number;
  ratioPercent: string;
} {
  const safeHype = Math.max(0, Math.min(100, Math.round(hype)));
  let tier = 'Exceptional (86+ hype)';
  if (safeHype <= 20) tier = 'Low (≤20 hype)';
  else if (safeHype <= 40) tier = 'Average (21–40 hype)';
  else if (safeHype <= 70) tier = 'Good (41–70 hype)';
  else if (safeHype <= 85) tier = 'Very strong (71–85 hype)';

  const ratio = getYouTubeLikeRatio(safeHype);
  const ratioPercent = ratio === 0.01 ? '1%' : `${(ratio * 100).toFixed(1)}%`;
  return {
    tier,
    ratio,
    ratioPercent,
  };
}

export function calculateYouTubeLikes(views: number, hype: number): number {
  const safeViews = Math.max(0, views);
  const ratio = getYouTubeLikeRatio(hype);
  return Math.floor(safeViews * ratio);
}

/**
 * Calculates concurrent live premiere viewers watching now based on:
 * - Predicted first-week views
 * - Artist popularity (0-100)
 * Benchmark: Popularity 100 & estimated 100M first-week views = 1M watching now.
 */
export function calculatePremiereLiveViewers(
  estimatedFirstWeekViews: number,
  popularity: number,
): number {
  const safeEst = Math.max(0, estimatedFirstWeekViews || 0);
  const safePop = Math.max(1, Math.min(100, popularity || 10));
  const raw = Math.round(safeEst * (safePop / 100) * 0.01);
  return Math.max(50, raw);
}

export function calculatePremiereWaitingCount(
  liveViewers: number,
  popularity: number,
): number {
  const safePop = Math.max(1, Math.min(100, popularity || 10));
  const ratio = 0.02 + (safePop / 100) * 0.03;
  return Math.max(25, Math.round(liveViewers * ratio));
}

export const CHARTABLE_YOUVIEW_VIDEO_TYPES = [
  'Music Video',
  'Lyric Video',
  'Visualizer',
] as const;

export function isChartableYouViewVideo(
  video: { type?: string; isScheduled?: boolean; isMtv?: boolean },
  year: number,
): boolean {
  if (!video || video.isScheduled) return false;
  if (video.isMtv && year < 2008) return false;
  return (
    video.type === 'Music Video' ||
    video.type === 'Lyric Video' ||
    video.type === 'Visualizer'
  );
}

/**
 * Calculates dislike ratio as a fraction of views based on artist public image (0-100)
 * and song quality (0-100).
 * - Respected artist (image ~85) + strong song (quality ~85): very low dislikes (~3-5% of likes).
 * - Mediocre image (~50) or weak song (~50): noticeable dislikes (~25-40% of likes).
 * - Low public image (<=25) and/or poor song quality (<=35): heavy ratio / backlash (up to >= likes).
 */
export function getYouTubeDislikeRatio(
  publicImage: number = 80,
  songQuality: number = 70,
): number {
  const safeImage = Math.max(0, Math.min(100, Number.isFinite(publicImage) ? publicImage : 80));
  const safeQuality = Math.max(0, Math.min(100, Number.isFinite(songQuality) ? songQuality : 70));

  const imagePenalty = Math.pow((100 - safeImage) / 100, 1.55);
  const qualityPenalty = Math.pow((100 - safeQuality) / 100, 1.5);
  const combinedBadness = imagePenalty * 0.55 + qualityPenalty * 0.45;

  return 0.0002 + combinedBadness * 0.014;
}

export function calculateYouTubeDislikes(
  views: number,
  publicImage: number = 80,
  songQuality: number = 70,
): number {
  const safeViews = Math.max(0, views || 0);
  if (safeViews <= 0) return 0;
  return Math.floor(safeViews * getYouTubeDislikeRatio(publicImage, songQuality));
}

export function getYouTubeDislikeSentiment(likes: number, dislikes: number): string {
  const total = Math.max(1, likes + dislikes);
  const dislikeShare = dislikes / total;
  if (dislikeShare < 0.08) return 'Overwhelmingly Positive';
  if (dislikeShare < 0.2) return 'Mostly Positive';
  if (dislikeShare < 0.4) return 'Mixed Reception';
  if (dislikeShare < 0.58) return 'Controversial';
  return 'Heavily Disliked';
}

function hashStringSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export interface YouViewChartPlayerSource {
  artistId: string;
  artistName: string;
  artistPublicImage?: number;
  artistHype?: number;
  songs: Array<{ id: string; title: string; quality?: number; hype?: number; duration?: number }>;
  videos: Array<{
    id: string;
    songId?: string;
    title: string;
    type: string;
    views: number;
    likes?: number;
    dislikes?: number;
    lastWeekViews?: number;
    firstWeekViews?: number;
    thumbnail: string;
    releaseDate: { week: number; year: number };
    isScheduled?: boolean;
    isMtv?: boolean;
  }>;
}

export interface YouViewChartNpcSource {
  uniqueId: string;
  title: string;
  artist: string;
  coverArt: string;
  weeklyStreams: number;
  genre?: string;
  popularity?: number;
  quality?: number;
}

export interface YouViewChartBuildResult {
  chart: Array<{
    rank: number;
    lastWeek: number | null;
    peak: number;
    weeksOnChart: number;
    title: string;
    artist: string;
    thumbnail: string;
    isPlayerVideo: boolean;
    videoId?: string;
    uniqueId: string;
    weeklyViews: number;
    videoType?: any;
    totalViews?: number;
    likes?: number;
    dislikes?: number;
    durationSeconds?: number;
    releaseDate?: { week: number; year: number };
    artistId?: string;
  }>;
  history: Record<
    string,
    {
      peak: number;
      weeksOnChart: number;
      lastRank: number;
      chartRun: number[];
    }
  >;
}

const KPOP_PARODY_ARTISTS = new Set([
  'B.T.Z',
  'BLAKPYNK',
  'NuJeanz',
  'Strei Kidz',
  'TWYCE',
  'SEVENTENE',
  'LE SERAFEEM',
  '(J)I-DULL',
  'Jungcook',
  'Jenee',
  'Leesah',
  'ayspa',
]);

export function computeYouViewGlobalVideoChart(params: {
  year: number;
  week: number;
  playerSources: YouViewChartPlayerSource[];
  npcSongs: YouViewChartNpcSource[];
  prevChart?: Array<{ uniqueId: string; rank: number }>;
  prevHistory?: Record<string, { peak: number; weeksOnChart: number; lastRank: number; chartRun?: number[] }>;
  useTotalViewFallback?: boolean;
}): YouViewChartBuildResult {
  const {
    year,
    playerSources,
    npcSongs,
    prevChart = [],
    prevHistory = {},
    useTotalViewFallback = false,
  } = params;

  const newHistory: YouViewChartBuildResult['history'] = {};
  Object.entries(prevHistory || {}).forEach(([k, v]) => {
    if (v) {
      newHistory[k] = {
        peak: v.peak,
        weeksOnChart: v.weeksOnChart,
        lastRank: v.lastRank,
        chartRun: [...(v.chartRun || [])],
      };
    }
  });

  if (year < 2005) {
    return { chart: [], history: newHistory };
  }

  type Contender = {
    title: string;
    artist: string;
    thumbnail: string;
    isPlayerVideo: boolean;
    videoId?: string;
    artistId?: string;
    uniqueId: string;
    weeklyViews: number;
    totalViews: number;
    likes: number;
    dislikes: number;
    videoType: 'Music Video' | 'Lyric Video' | 'Visualizer';
    durationSeconds: number;
    releaseDate?: { week: number; year: number };
  };

  const contenders: Contender[] = [];

  for (const src of playerSources) {
    for (const v of src.videos || []) {
      if (!isChartableYouViewVideo(v, year)) continue;
      const weeklyViews =
        v.lastWeekViews && v.lastWeekViews > 0
          ? v.lastWeekViews
          : useTotalViewFallback
            ? v.firstWeekViews && v.firstWeekViews > 0
              ? v.firstWeekViews
              : Math.floor((v.views || 0) * 0.25)
            : 0;
      if (weeklyViews <= 0) continue;

      const song = src.songs?.find((s) => s.id === v.songId);
      const hype = song?.hype ?? src.artistHype ?? 50;
      const quality = song?.quality ?? 70;
      const pubImg = src.artistPublicImage ?? 80;
      const totalViews = Math.max(v.views || 0, weeklyViews);
      const likes = v.likes ?? calculateYouTubeLikes(totalViews, hype);
      const dislikes = v.dislikes ?? calculateYouTubeDislikes(totalViews, pubImg, quality);
      const seed = hashStringSeed(v.id);

      let cleanTitle = song?.title || v.title;
      if (cleanTitle.includes(' - ')) {
        cleanTitle = cleanTitle.split(' - ').slice(1).join(' - ');
      }
      cleanTitle = cleanTitle.replace(/\s*\([^)]*(Music Video|Lyric Video|Visualizer)\)\s*$/i, '').trim();

      contenders.push({
        title: v.type === 'Music Video' ? `${src.artistName} - ${cleanTitle}` : `${src.artistName} - ${cleanTitle} (${v.type})`,
        artist: src.artistName,
        thumbnail: v.thumbnail,
        isPlayerVideo: true,
        videoId: v.id,
        artistId: src.artistId,
        uniqueId: v.id,
        weeklyViews,
        totalViews,
        likes,
        dislikes,
        videoType: v.type as 'Music Video' | 'Lyric Video' | 'Visualizer',
        durationSeconds: song?.duration && song.duration > 60 ? song.duration : 185 + (seed % 75),
        releaseDate: v.releaseDate,
      });
    }
  }

  const topNpc = [...npcSongs]
    .filter((s) => s.weeklyStreams > 0 && s.title && s.artist)
    .sort((a, b) => b.weeklyStreams - a.weeklyStreams)
    .slice(0, 110);

  const eraMult =
    year >= 2020 ? 1.0 : year >= 2010 ? 0.92 : year >= 2008 ? 0.28 : 0.08;

  topNpc.forEach((song, index) => {
    const seed = hashStringSeed(song.uniqueId);
    const isKPop = song.genre === 'K-Pop' || KPOP_PARODY_ARTISTS.has(song.artist);
    const variance = 0.8 + ((seed % 41) / 100);
    const baseMultiplier = 0.56 * Math.pow(0.955, index) * (isKPop ? 2.4 : 1.0) * eraMult * variance;
    const weeklyViews = Math.floor(song.weeklyStreams * baseMultiplier);
    if (weeklyViews <= 2500) return;

    const ageMultiplier = 2 + (seed % 18);
    const totalViews = weeklyViews * ageMultiplier;
    const npcHype = Math.min(95, Math.max(35, 50 + (seed % 42)));
    const npcPublicImg = 45 + (seed % 50);
    const npcQuality = song.quality ?? (55 + (seed % 40));

    const typeMod = seed % 12;
    const videoType: 'Music Video' | 'Lyric Video' | 'Visualizer' =
      typeMod === 10 ? 'Lyric Video' : typeMod === 11 ? 'Visualizer' : 'Music Video';

    contenders.push({
      title:
        videoType === 'Music Video'
          ? `${song.artist} - ${song.title}`
          : `${song.artist} - ${song.title} (${videoType})`,
      artist: song.artist,
      thumbnail: song.coverArt,
      isPlayerVideo: false,
      uniqueId: `yv_${song.uniqueId}`,
      weeklyViews,
      totalViews,
      likes: calculateYouTubeLikes(totalViews, npcHype),
      dislikes: calculateYouTubeDislikes(totalViews, npcPublicImg, npcQuality),
      videoType,
      durationSeconds: 170 + (seed % 85),
    });
  });

  contenders.sort((a, b) => b.weeklyViews - a.weeklyViews);
  const top100 = contenders.slice(0, 100);
  const prevMap = new Map(prevChart.map((e) => [e.uniqueId, e.rank]));

  const chart = top100.map((vid, index) => {
    const rank = index + 1;
    const lastWeek = prevMap.get(vid.uniqueId) ?? null;
    const prevHist = newHistory[vid.uniqueId];
    const peak = prevHist ? Math.min(prevHist.peak, rank) : rank;
    const weeksOnChart = lastWeek === null ? (prevHist?.weeksOnChart ?? 0) + 1 : (prevHist?.weeksOnChart ?? 1) + 1;

    newHistory[vid.uniqueId] = {
      peak,
      weeksOnChart,
      lastRank: rank,
      chartRun: [...(prevHist?.chartRun || []), rank],
    };

    return {
      rank,
      lastWeek,
      peak,
      weeksOnChart,
      title: vid.title,
      artist: vid.artist,
      thumbnail: vid.thumbnail,
      isPlayerVideo: vid.isPlayerVideo,
      videoId: vid.videoId,
      artistId: vid.artistId,
      uniqueId: vid.uniqueId,
      weeklyViews: vid.weeklyViews,
      videoType: vid.videoType,
      totalViews: vid.totalViews,
      likes: vid.likes,
      dislikes: vid.dislikes,
      durationSeconds: vid.durationSeconds,
      releaseDate: vid.releaseDate,
    };
  });

  return { chart, history: newHistory };
}

/**
 * Matches YouTubeMusicView stream calculation for deterministic YouView Music streams.
 */
export function getYouViewMusicStreams(spotifyStreams: number, songId: string): number {
  let hash = 0;
  for (let i = 0; i < songId.length; i++) {
    hash = songId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const ratio = (Math.abs(hash) % 53) / 100 + 0.37;
  return Math.floor(Math.max(0, spotifyStreams || 0) * ratio);
}

/**
 * Auto-generated audio videos on YouView receive 30% fewer streams/views than YouView Music.
 */
export function getYouViewAutoAudioViews(spotifyStreams: number, songId: string): number {
  return Math.floor(getYouViewMusicStreams(spotifyStreams, songId) * 0.7);
}

/**
 * Formats live performance / TV show / festival uploads as "{Artist Name} & {Event/Show}"
 * (e.g. "Yung Miami & Coachella", "Yung Miami & Jimmy Fallon").
 */
export function formatYouViewPerformanceTitle(
  rawTitle: string,
  videoType: string | undefined,
  artistName: string,
): string {
  const title = (rawTitle || '').trim();
  const safeArtist = (artistName || '').trim();
  if (!title || !safeArtist) return title;

  const isPerformanceLike =
    videoType === 'Live Performance' ||
    /\b(coachella|fallon|tonight show|snl|saturday night live|jimmy kimmel|kimmel|tiny desk|vevo ctrl|rolling loud|glastonbury|lollapalooza|grammys|gramays|vmas|amas|brits|bet awards|billboard music awards|oscars|super bowl|late night|good morning america|today show|apple music sessions|on the radar|colors show)\b/i.test(
      title,
    );

  if (!isPerformanceLike) return title;

  // Already formatted as "Artist & Event"
  if (title.toLowerCase().startsWith(`${safeArtist.toLowerCase()} & `)) {
    return title;
  }

  // Known festival / show patterns
  const showRules: Array<{ regex: RegExp; label: string }> = [
    { regex: /coachella/i, label: 'Coachella' },
    { regex: /tonight show|jimmy fallon|fallon/i, label: 'Jimmy Fallon' },
    { regex: /jimmy kimmel|kimmel/i, label: 'Jimmy Kimmel' },
    { regex: /saturday night live|\bsnl\b/i, label: 'SNL' },
    { regex: /tiny desk/i, label: 'Tiny Desk' },
    { regex: /glastonbury/i, label: 'Glastonbury' },
    { regex: /lollapalooza/i, label: 'Lollapalooza' },
    { regex: /rolling loud/i, label: 'Rolling Loud' },
    { regex: /grammys|gramays/i, label: 'GRAMAYs' },
    { regex: /\bvmas?\b/i, label: 'VMAs' },
    { regex: /\bamas?\b/i, label: 'AMAs' },
    { regex: /\bbrits?\b/i, label: 'BRITs' },
    { regex: /oscars/i, label: 'Oscars' },
    { regex: /super bowl/i, label: 'Super Bowl' },
    { regex: /apple music sessions/i, label: 'Apple Music' },
    { regex: /vevo ctrl/i, label: 'Vevo ctrl' },
    { regex: /on the radar/i, label: 'On The Radar' },
    { regex: /good morning america|\bgma\b/i, label: 'Good Morning America' },
    { regex: /today show/i, label: 'TODAY' },
    { regex: /late night|seth meyers/i, label: 'Late Night' },
    { regex: /dada awards/i, label: 'DADA Awards' },
  ];

  for (const rule of showRules) {
    if (rule.regex.test(title)) {
      return `${safeArtist} & ${rule.label}`;
    }
  }

  // Fallback for "Artist live @ Event" or "Artist - Song (Live at Event)"
  const liveAtMatch = title.match(/\blive\s*(?:@|at|from)\s*([^()\-|]+)/i);
  if (liveAtMatch && liveAtMatch[1]) {
    const place = liveAtMatch[1].replace(/\b(20\d{2}|19\d{2})\b/g, '').trim();
    if (place) return `${safeArtist} & ${place}`;
  }

  return title;
}
