import { getArtistImage } from "../constants";
import { ArtistData, ChartEntry, ChartHistory, NpcSong, Release, Song } from "../types";

export const KNOWN_KOREAN_ARTISTS: Record<string, string> = {
  "B.T.Z": "방탄소년단",
  "BTS": "방탄소년단",
  "BLAKPYNK": "블랙핑크",
  "BLACKPINK": "블랙핑크",
  "NuJeanz": "뉴진스",
  "NewJeans": "뉴진스",
  "Strei Kidz": "스트레이 키즈",
  "Stray Kids": "스트레이 키즈",
  "TWYCE": "트와이스",
  "TWICE": "트와이스",
  "SEVENTENE": "세븐틴",
  "SEVENTEEN": "세븐틴",
  "LE SERAFEEM": "르세라핌",
  "LE SSERAFIM": "르세라핌",
  "(J)I-DULL": "(여자)아이들",
  "Jungcook": "정국",
  "Jenee": "제니",
  "Leesah": "리사",
  "ayspa": "에스파",
  "aespa": "에스파",
  "ILLIT": "아일릿",
  "RESCENE": "리센느",
  "IVE": "아이브",
  "ISEGYE IDOL": "이세계아이돌",
  "CODE KUNST": "코드 쿤스트",
  "Lim Young Woong": "임영웅",
};

const KNOWN_KOREAN_WORDS: Record<string, string> = {
  love: "러브",
  night: "밤",
  star: "별",
  stars: "별들",
  dream: "꿈",
  dreams: "꿈들",
  heart: "마음",
  moon: "달",
  sun: "태양",
  sky: "하늘",
  fire: "불꽃",
  rain: "비",
  snow: "눈",
  flower: "꽃",
  flowers: "꽃들",
  shadow: "그림자",
  light: "빛",
  forever: "영원히",
  always: "언제나",
  kiss: "키스",
  magic: "마법",
  angel: "천사",
  diamond: "다이아몬드",
  crown: "왕관",
  baby: "베이비",
  honey: "허니",
  sweet: "스위트",
  velvet: "벨벳",
  neon: "네온",
  midnight: "미드나잇",
  cherry: "체리",
  rose: "장미",
  secret: "비밀",
  butterfly: "나비",
  run: "달려",
  fly: "날아",
  shine: "빛나",
  super: "슈퍼",
  pink: "핑크",
  black: "블랙",
  gold: "골드",
  blue: "블루",
  red: "레드",
};

const CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const JUNG = ["ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ", "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ"];
const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

function composeHangul(c: string, v: string, f = ""): string {
  const ci = CHO.indexOf(c);
  const vi = JUNG.indexOf(v);
  const fi = JONG.indexOf(f);
  if (ci < 0 || vi < 0 || fi < 0) return "";
  return String.fromCharCode(0xac00 + ci * 21 * 28 + vi * 28 + fi);
}

const ONSET_MAP: Array<[string, string]> = [
  ["ch", "ㅊ"],
  ["sh", "ㅅ"],
  ["th", "ㅅ"],
  ["ph", "ㅍ"],
  ["wh", "ㅇ"],
  ["qu", "ㅋ"],
  ["b", "ㅂ"],
  ["c", "ㅋ"],
  ["d", "ㄷ"],
  ["f", "ㅍ"],
  ["g", "ㄱ"],
  ["h", "ㅎ"],
  ["j", "ㅈ"],
  ["k", "ㅋ"],
  ["l", "ㄹ"],
  ["m", "ㅁ"],
  ["n", "ㄴ"],
  ["p", "ㅍ"],
  ["r", "ㄹ"],
  ["s", "ㅅ"],
  ["t", "ㅌ"],
  ["v", "ㅂ"],
  ["w", "ㅇ"],
  ["x", "ㅋ"],
  ["y", "ㅇ"],
  ["z", "ㅈ"],
];

const VOWEL_MAP: Array<[string, string]> = [
  ["oo", "ㅜ"],
  ["ee", "ㅣ"],
  ["ea", "ㅣ"],
  ["ae", "ㅐ"],
  ["ai", "ㅔ"],
  ["ay", "ㅔ"],
  ["ei", "ㅔ"],
  ["ey", "ㅔ"],
  ["ou", "ㅏ"],
  ["ow", "ㅏ"],
  ["oa", "ㅗ"],
  ["oi", "ㅗ"],
  ["au", "ㅗ"],
  ["aw", "ㅗ"],
  ["ya", "ㅑ"],
  ["yo", "ㅛ"],
  ["yu", "ㅠ"],
  ["ye", "ㅖ"],
  ["wa", "ㅘ"],
  ["wo", "ㅝ"],
  ["wi", "ㅟ"],
  ["a", "ㅏ"],
  ["e", "ㅔ"],
  ["i", "ㅣ"],
  ["o", "ㅗ"],
  ["u", "ㅜ"],
  ["y", "ㅣ"],
];

const CODA_MAP: Record<string, string> = {
  b: "ㅂ",
  c: "ㄱ",
  d: "ㄷ",
  f: "ㅍ",
  g: "ㄱ",
  k: "ㄱ",
  l: "ㄹ",
  m: "ㅁ",
  n: "ㄴ",
  p: "ㅂ",
  r: "ㄹ",
  t: "ㅅ",
  ng: "ㅇ",
};

/**
 * Deterministic phonetic Hangul transliteration for English artist & song names.
 */
export function transliterateToHangul(text: string): string {
  const trimmed = (text || "").trim();
  if (!trimmed) return "아티스트";
  // Preserve already-Hangul text
  if (/[\uac00-\ud7a3]/.test(trimmed)) return trimmed;

  const words = trimmed.split(/\s+/);
  return words
    .map((word) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, "");
      if (!clean) return word;
      if (KNOWN_KOREAN_WORDS[clean]) return KNOWN_KOREAN_WORDS[clean];

      let out = "";
      let i = 0;
      while (i < clean.length) {
        let onset = "ㅇ";
        let matchedOnset = false;
        for (const [pat, jamo] of ONSET_MAP) {
          if (clean.startsWith(pat, i)) {
            onset = jamo;
            i += pat.length;
            matchedOnset = true;
            break;
          }
        }

        let vowel = "ㅡ";
        let matchedVowel = false;
        for (const [pat, jamo] of VOWEL_MAP) {
          if (clean.startsWith(pat, i)) {
            vowel = jamo;
            i += pat.length;
            matchedVowel = true;
            break;
          }
        }

        if (!matchedOnset && !matchedVowel) {
          i += 1;
          continue;
        }

        if (matchedOnset && !matchedVowel && i >= clean.length) {
          vowel = "ㅡ";
        }

        let coda = "";
        if (clean.startsWith("ng", i) && (i + 2 >= clean.length || !VOWEL_MAP.some(([vp]) => clean.startsWith(vp, i + 2)))) {
          coda = "ㅇ";
          i += 2;
        } else if (i < clean.length && CODA_MAP[clean[i]]) {
          const nextIdx = i + 1;
          const nextIsVowel = nextIdx < clean.length && VOWEL_MAP.some(([vp]) => clean.startsWith(vp, nextIdx));
          const isTrailingSilentE = nextIdx === clean.length - 1 && clean[nextIdx] === "e";
          if (!nextIsVowel || isTrailingSilentE) {
            coda = CODA_MAP[clean[i]];
            i += isTrailingSilentE ? 2 : 1;
          }
        }

        out += composeHangul(onset, vowel, coda) || "";
      }
      return out || word;
    })
    .join(" ");
}

export function getKiwiKoreanArtistName(englishName: string, customKoreanName?: string): string {
  if (customKoreanName && customKoreanName.trim()) {
    return customKoreanName.trim();
  }
  const clean = (englishName || "").trim();
  if (!clean) return "아티스트";
  if (KNOWN_KOREAN_ARTISTS[clean]) return KNOWN_KOREAN_ARTISTS[clean];
  return transliterateToHangul(clean);
}

export function formatKiwiArtistLabel(englishName: string, customKoreanName?: string): string {
  const kr = getKiwiKoreanArtistName(englishName, customKoreanName);
  if (kr === englishName) return englishName;
  return `${kr} (${englishName})`;
}

export function getKiwiDisplaySongTitle(title: string, songId: string, isKpop: boolean): string {
  if (!isKpop || /[\uac00-\ud7a3]/.test(title)) return title;
  let hash = 0;
  for (let i = 0; i < (songId || title).length; i++) {
    hash = (hash * 31 + (songId || title).charCodeAt(i)) | 0;
  }
  const mode = Math.abs(hash) % 10;
  if (mode <= 1) {
    return transliterateToHangul(title);
  }
  if (mode === 2 || mode === 3) {
    return `${transliterateToHangul(title)} (${title})`;
  }
  return title;
}

export function isSongReleasedOnKiwi(song: Song, release?: Release): boolean {
  if (!song.isReleased || song.isTakenDown || song.isFeatureToNpc) return false;
  if (song.genre !== "K-Pop") return false;
  if (release?.isTakenDown) return false;
  const excl = song.exclusiveTo || release?.exclusiveTo;
  if (excl && excl === "iTunes") return false;
  return true;
}

/**
 * Calibrates raw weekly Asia streams into realistic Kiwi Weekly TOP 100 streams
 * where the #1 smash sits around ~10M streams/week (never billions/trillions).
 */
export function normalizeKiwiWeeklyStreams(rawWeeklyAsiaStreams: number): number {
  if (!Number.isFinite(rawWeeklyAsiaStreams) || rawWeeklyAsiaStreams <= 0) return 0;
  const kiwiShare = rawWeeklyAsiaStreams * 0.52;
  if (kiwiShare <= 7_200_000) {
    return Math.max(100, Math.floor(kiwiShare));
  }
  const extra = Math.log10(kiwiShare / 7_200_000) * 2_400_000;
  return Math.min(13_200_000, Math.floor(7_200_000 + extra));
}

/**
 * Calibrates raw weekly Asia digital sales into realistic Kiwi Weekly HOT 100 sales
 * where the #1 hit sits around ~100K sales/week (never millions/billions/trillions).
 */
export function normalizeKiwiWeeklySales(rawWeeklyAsiaSales: number, kiwiStreams = 0): number {
  const base = rawWeeklyAsiaSales > 0 ? rawWeeklyAsiaSales : Math.floor(kiwiStreams / 112);
  if (!Number.isFinite(base) || base <= 0) return 0;
  const scaled = base * 0.52;
  if (scaled <= 74_000) {
    return Math.max(10, Math.floor(scaled));
  }
  const extra = Math.log10(scaled / 74_000) * 24_000;
  return Math.min(132_000, Math.floor(74_000 + extra));
}

export interface KiwiNpcTemplate {
  uniqueId: string;
  title: string;
  koreanTitle?: string;
  artist: string;
  koreanArtist: string;
  coverArt: string;
  baseAsiaStreams: number;
  baseAsiaSales: number;
  genre: string;
}

export const KIWI_DOMINANT_KPOP_TRACKS: Array<{
  id: string;
  title: string;
  koreanTitle?: string;
  artist: string;
  koreanArtist: string;
  weight: number;
}> = [
  { id: "kiwi_k_1", title: "With", artist: "RESCENE", koreanArtist: "리센느", weight: 1.0 },
  { id: "kiwi_k_2", title: "REBELS", artist: "ISEGYE IDOL", koreanArtist: "이세계아이돌", weight: 0.96 },
  { id: "kiwi_k_3", title: "Love is Blind (Feat. Jungcook)", artist: "CODE KUNST, Jungcook", koreanArtist: "코드 쿤스트, 정국", weight: 0.94 },
  { id: "kiwi_k_4", title: "체포하겠어", koreanTitle: "체포하겠어", artist: "ILLIT", koreanArtist: "아일릿", weight: 0.92 },
  { id: "kiwi_k_5", title: "백화요란 (Inside Out)", koreanTitle: "백화요란 (Inside Out)", artist: "RESCENE", koreanArtist: "리센느", weight: 0.9 },
  { id: "kiwi_k_6", title: "Magnetic", artist: "ILLIT", koreanArtist: "아일릿", weight: 0.89 },
  { id: "kiwi_k_7", title: "빌려온 고양이 (Do the Dance)", koreanTitle: "빌려온 고양이 (Do the Dance)", artist: "ILLIT", koreanArtist: "아일릿", weight: 0.86 },
  { id: "kiwi_k_8", title: "Supernova", artist: "ayspa", koreanArtist: "에스파", weight: 0.95 },
  { id: "kiwi_k_9", title: "Whiplash", artist: "ayspa", koreanArtist: "에스파", weight: 0.88 },
  { id: "kiwi_k_10", title: "Super Shy", artist: "NuJeanz", koreanArtist: "뉴진스", weight: 0.91 },
  { id: "kiwi_k_11", title: "Ditto", koreanTitle: "디토 (Ditto)", artist: "NuJeanz", koreanArtist: "뉴진스", weight: 0.87 },
  { id: "kiwi_k_12", title: "봄날 (Spring Day)", koreanTitle: "봄날 (Spring Day)", artist: "B.T.Z", koreanArtist: "방탄소년단", weight: 0.89 },
  { id: "kiwi_k_13", title: "다이너마이트 (Dynamite)", koreanTitle: "다이너마이트 (Dynamite)", artist: "B.T.Z", koreanArtist: "방탄소년단", weight: 0.93 },
  { id: "kiwi_k_14", title: "뚜두뚜두 (DDU-DU DDU-DU)", koreanTitle: "뚜두뚜두 (DDU-DU DDU-DU)", artist: "BLAKPYNK", koreanArtist: "블랙핑크", weight: 0.88 },
  { id: "kiwi_k_15", title: "Pink Venom", artist: "BLAKPYNK", koreanArtist: "블랙핑크", weight: 0.84 },
  { id: "kiwi_k_16", title: "손오공 (Super)", koreanTitle: "손오공 (Super)", artist: "SEVENTENE", koreanArtist: "세븐틴", weight: 0.85 },
  { id: "kiwi_k_17", title: "음악의 신 (God of Music)", koreanTitle: "음악의 신", artist: "SEVENTENE", koreanArtist: "세븐틴", weight: 0.82 },
  { id: "kiwi_k_18", title: "나는 아픈 건 딱 질색이니까 (Fate)", koreanTitle: "나는 아픈 건 딱 질색이니까 (Fate)", artist: "(J)I-DULL", koreanArtist: "(여자)아이들", weight: 0.87 },
  { id: "kiwi_k_19", title: "Queencard", artist: "(J)I-DULL", koreanArtist: "(여자)아이들", weight: 0.81 },
  { id: "kiwi_k_20", title: "EASY", artist: "LE SERAFEEM", koreanArtist: "르세라핌", weight: 0.83 },
  { id: "kiwi_k_21", title: "CRAZY", artist: "LE SERAFEEM", koreanArtist: "르세라핌", weight: 0.8 },
  { id: "kiwi_k_22", title: "락 (LALALALA)", koreanTitle: "락 (LALALALA)", artist: "Strei Kidz", koreanArtist: "스트레이 키즈", weight: 0.82 },
  { id: "kiwi_k_23", title: "ONE SPARK", artist: "TWYCE", koreanArtist: "트와이스", weight: 0.79 },
  { id: "kiwi_k_24", title: "Seven", artist: "Jungcook", koreanArtist: "정국", weight: 0.9 },
  { id: "kiwi_k_25", title: "Mantra", artist: "Jenee", koreanArtist: "제니", weight: 0.85 },
  { id: "kiwi_k_26", title: "Rockstar", artist: "Leesah", koreanArtist: "리사", weight: 0.82 },
  { id: "kiwi_k_27", title: "또또", koreanTitle: "또또", artist: "Lim Young Woong", koreanArtist: "임영웅", weight: 0.78 },
  { id: "kiwi_k_28", title: "부디 행복해질 것", koreanTitle: "부디 행복해질 것", artist: "Lim Young Woong", koreanArtist: "임영웅", weight: 0.76 },
  { id: "kiwi_k_29", title: "Finest Thing", artist: "RESCENE", koreanArtist: "리센느", weight: 0.77 },
  { id: "kiwi_k_30", title: "눈물이 멈추지 않아", koreanTitle: "눈물이 멈추지 않아", artist: "TWYCE", koreanArtist: "트와이스", weight: 0.74 },
];

export function computeKiwiCharts(params: {
  year: number;
  week: number;
  artistsData: Record<string, ArtistData>;
  playerArtists: Array<{ id: string; name: string }>;
  npcs: NpcSong[];
  npcImages?: Record<string, string>;
  prevTop100?: ChartEntry[];
  prevHot100?: ChartEntry[];
  prevHistory?: ChartHistory;
}): {
  top100: ChartEntry[];
  hot100: ChartEntry[];
  history: ChartHistory;
} {
  const {
    year,
    week,
    artistsData,
    playerArtists,
    npcs,
    npcImages = {},
    prevTop100 = [],
    prevHot100 = [],
    prevHistory = {},
  } = params;

  const newHistory: ChartHistory = {};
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

  type Contender = {
    uniqueId: string;
    songId?: string;
    title: string;
    koreanTitle?: string;
    artist: string;
    koreanArtist?: string;
    coverArt: string;
    isPlayerSong: boolean;
    asiaStreams: number;
    asiaDigitalSales: number;
    genre?: string;
  };

  const contenders: Contender[] = [];

  // 1. Player K-Pop songs ONLY ("Only k-pop songs get released on Kiwi")
  // Strictly use THIS WEEK'S Asia streams & digital sales (never cumulative totals!)
  Object.entries(artistsData || {}).forEach(([artistId, aData]) => {
    if (!aData) return;
    const prof = playerArtists.find((a) => a.id === artistId);
    const artistName = prof?.name || aData.name || "Artist";
    const krArtist = getKiwiKoreanArtistName(artistName, aData.kiwiKoreanName);
    const releases = aData.releases || [];

    (aData.songs || []).forEach((song) => {
      const rel = releases.find((r) => r.id === song.releaseId);
      if (!isSongReleasedOnKiwi(song, rel)) return;

      const rawWeeklyAsiaStreams = Math.max(
        0,
        song.lastWeekRegionalStreams?.Asia ?? Math.floor((song.lastWeekStreams || 0) * 0.35),
      );
      const kiwiStreams = normalizeKiwiWeeklyStreams(rawWeeklyAsiaStreams);

      const rawWeeklyAsiaSales = Math.max(
        0,
        song.lastWeekAsiaDigitalSales ?? Math.floor(rawWeeklyAsiaStreams / 145),
      );
      const kiwiSales = normalizeKiwiWeeklySales(rawWeeklyAsiaSales, kiwiStreams);

      if (kiwiStreams > 0 || kiwiSales > 0) {
        contenders.push({
          uniqueId: song.id,
          songId: song.id,
          title: getKiwiDisplaySongTitle(song.title, song.id, true),
          artist: artistName,
          koreanArtist: krArtist,
          coverArt: song.coverArt,
          isPlayerSong: true,
          asiaStreams: Math.max(100, kiwiStreams),
          asiaDigitalSales: Math.max(10, kiwiSales),
          genre: "K-Pop",
        });
      }
    });
  });

  // 2. K-Pop NPC tracks from in-game NPCs (calibrated to ~10M #1 streams & ~100K #1 sales)
  const seed = year * 53 + week * 17;
  const pseudoRand = (idx: number) => {
    const x = Math.sin(seed + idx * 97.3) * 10000;
    return x - Math.floor(x);
  };

  const seenNpcTitles = new Set<string>();
  (npcs || []).forEach((npc, idx) => {
    const isKpopNpc = npc.genre === "K-Pop" || Boolean(KNOWN_KOREAN_ARTISTS[npc.artist]);
    if (!isKpopNpc && contenders.length >= 90) return;
    if (!isKpopNpc && idx % 6 !== 0) return;

    const key = `${npc.artist}:${npc.title}`;
    if (seenNpcTitles.has(key)) return;
    seenNpcTitles.add(key);

    const basePop = npc.basePopularity || 75;
    const wave = 0.72 + pseudoRand(idx) * 0.52;
    const kpopBoost = isKpopNpc ? 2.1 : 0.55;
    const rawNpcAsia = Math.floor(basePop * 85000 * wave * kpopBoost);
    const asiaStreams = normalizeKiwiWeeklyStreams(rawNpcAsia);
    const rawNpcSales = Math.floor((asiaStreams / (isKpopNpc ? 52 : 110)) * (0.88 + pseudoRand(idx + 500) * 0.35));
    const asiaSales = normalizeKiwiWeeklySales(rawNpcSales, asiaStreams);

    const baseArtist = npc.artist.split(",")[0].trim();
    const krArtist = getKiwiKoreanArtistName(baseArtist);
    contenders.push({
      uniqueId: npc.uniqueId,
      title: isKpopNpc ? getKiwiDisplaySongTitle(npc.title, npc.uniqueId, true) : npc.title,
      artist: npc.artist,
      koreanArtist: krArtist,
      coverArt: npc.coverArt || getArtistImage(baseArtist, npcImages[baseArtist]),
      isPlayerSong: false,
      asiaStreams,
      asiaDigitalSales: asiaSales,
      genre: npc.genre || (isKpopNpc ? "K-Pop" : "Pop"),
    });
  });

  // 3. Dedicated K-Pop Kiwi pool so Top 100 & Hot 100 sit naturally around ~10M #1 streams and ~100K #1 sales
  KIWI_DOMINANT_KPOP_TRACKS.forEach((trk, idx) => {
    const key = `${trk.artist}:${trk.title}`;
    if (seenNpcTitles.has(key)) return;
    seenNpcTitles.add(key);

    const wave = 0.82 + pseudoRand(idx + 900) * 0.38;
    const rawPoolStreams = Math.floor(17_500_000 * Math.pow(trk.weight, 1.35) * wave);
    const asiaStreams = normalizeKiwiWeeklyStreams(rawPoolStreams);
    const rawPoolSales = Math.floor(175_000 * Math.pow(trk.weight, 1.35) * (0.85 + pseudoRand(idx + 1200) * 0.35));
    const asiaSales = normalizeKiwiWeeklySales(rawPoolSales, asiaStreams);
    const baseArtist = trk.artist.split(",")[0].trim();
    contenders.push({
      uniqueId: trk.id,
      title: trk.koreanTitle || trk.title,
      koreanTitle: trk.koreanTitle,
      artist: trk.artist,
      koreanArtist: trk.koreanArtist,
      coverArt: getArtistImage(baseArtist, npcImages[baseArtist]),
      isPlayerSong: false,
      asiaStreams,
      asiaDigitalSales: asiaSales,
      genre: "K-Pop",
    });
  });

  // Fill up to 100 with additional K-Pop B-sides if needed
  let padIdx = 0;
  while (contenders.length < 100) {
    const act = KIWI_DOMINANT_KPOP_TRACKS[padIdx % KIWI_DOMINANT_KPOP_TRACKS.length];
    const uid = `kiwi_extra_${padIdx}`;
    const decay = Math.max(0.18, 0.72 - padIdx * 0.012);
    const wave = 0.8 + pseudoRand(padIdx + 2000) * 0.35;
    const asiaStreams = Math.floor(1_450_000 * decay * wave);
    const asiaSales = Math.max(120, Math.floor(14_500 * decay * wave));
    const baseArtist = act.artist.split(",")[0].trim();
    contenders.push({
      uniqueId: uid,
      title: `${transliterateToHangul(act.title)} (Track ${padIdx + 1})`,
      artist: act.artist,
      koreanArtist: act.koreanArtist,
      coverArt: getArtistImage(baseArtist, npcImages[baseArtist]),
      isPlayerSong: false,
      asiaStreams,
      asiaDigitalSales: asiaSales,
      genre: "K-Pop",
    });
    padIdx++;
  }

  // TOP 100 = Asia only weekly streams chart (max 100 positions)
  const prevTopMap = new Map((prevTop100 || []).map((e) => [e.uniqueId, e.rank]));
  const top100Sorted = [...contenders]
    .sort((a, b) => b.asiaStreams - a.asiaStreams)
    .slice(0, 100);

  const top100: ChartEntry[] = top100Sorted.map((c, idx) => {
    const rank = idx + 1;
    const prevRank = prevTopMap.get(c.uniqueId) ?? null;
    const histKey = `kiwi_top_${c.uniqueId}`;
    const existing = newHistory[histKey];
    const peak = existing ? Math.min(existing.peak, rank) : rank;
    const weeksOnChart = existing ? existing.weeksOnChart + 1 : 1;
    newHistory[histKey] = {
      peak,
      weeksOnChart,
      lastRank: rank,
      chartRun: [...(existing?.chartRun || []).slice(-51), rank],
    };

    return {
      rank,
      lastWeek: prevRank,
      peak,
      weeksOnChart,
      title: c.title,
      koreanTitle: c.koreanTitle,
      artist: c.artist,
      koreanArtist: c.koreanArtist,
      coverArt: c.coverArt,
      isPlayerSong: c.isPlayerSong,
      songId: c.songId,
      uniqueId: c.uniqueId,
      weeklyStreams: c.asiaStreams,
      asiaDigitalSales: c.asiaDigitalSales,
      digitalSales: c.asiaDigitalSales,
      genre: c.genre,
    };
  });

  // HOT 100 = Asia only weekly digital sales chart (max 100 positions)
  const prevHotMap = new Map((prevHot100 || []).map((e) => [e.uniqueId, e.rank]));
  const hot100Sorted = [...contenders]
    .sort((a, b) => b.asiaDigitalSales - a.asiaDigitalSales)
    .slice(0, 100);

  const hot100: ChartEntry[] = hot100Sorted.map((c, idx) => {
    const rank = idx + 1;
    const prevRank = prevHotMap.get(c.uniqueId) ?? null;
    const histKey = `kiwi_hot_${c.uniqueId}`;
    const existing = newHistory[histKey];
    const peak = existing ? Math.min(existing.peak, rank) : rank;
    const weeksOnChart = existing ? existing.weeksOnChart + 1 : 1;
    newHistory[histKey] = {
      peak,
      weeksOnChart,
      lastRank: rank,
      chartRun: [...(existing?.chartRun || []).slice(-51), rank],
    };

    return {
      rank,
      lastWeek: prevRank,
      peak,
      weeksOnChart,
      title: c.title,
      koreanTitle: c.koreanTitle,
      artist: c.artist,
      koreanArtist: c.koreanArtist,
      coverArt: c.coverArt,
      isPlayerSong: c.isPlayerSong,
      songId: c.songId,
      uniqueId: c.uniqueId,
      weeklyStreams: c.asiaStreams,
      asiaDigitalSales: c.asiaDigitalSales,
      digitalSales: c.asiaDigitalSales,
      genre: c.genre,
    };
  });

  return { top100, hot100, history: newHistory };
}
