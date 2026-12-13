import type {
  Artist,
  ArtistData,
  ChartEntry,
  CustomLabel,
  GameDate,
  GameState,
  Group,
  NpcSong,
  Song,
  SpotifyPlaylist,
} from "../types";
import { LABELS, NPC_ERAS, getArtistImage } from "../constants";
import {
  calculateMultiFormatWeights,
  getFormatCompatibilityMultiplier,
  getFormatMaxImpressions,
  normalizeRadioFormatId,
} from "../constants/radioFormats";
import { getBillboardFormula, getEraConfiguration } from "./eraUtils";
import { computeFeatureToNpcWeeklyStreams } from "./npcStreamingTiers";
import { calculateYouTubeViews } from "./youtubeViews";
import { canUsePlus } from "./redmicPlus";

export interface Hot100PredictionEntry {
  rank: number;
  uniqueId: string;
  songId?: string;
  artistId?: string;
  title: string;
  artist: string;
  coverArt: string;
  isPlayerSong: boolean;
  weeklyStreams: number;
  sales: number;
  radioPlays: number;
  radioImpressions: number;
  points: number;
  lastRank: number | null;
  previousWeeksOnChart: number;
}

export interface PredictHot100Options {
  defaultSpotifyPlaylists?: SpotifyPlaylist[];
  artistsDataOverride?: Record<string, ArtistData>;
  limit?: number;
}

const SUPERSTAR_KEYS = [
  { key: "ella langley", limit: 1 },
  { key: "drake", limit: 1 },
  { key: "taylor swift", limit: 1 },
] as const;

const getHypeCapForPrediction = (artistData: ArtistData): number => {
  if (canUsePlus(artistData) && artistData.redMicPro?.hypeMode === "locked") {
    return 1000;
  }
  return 100;
};

const getExpectedNpcTargetStreams = (index: number): number => {
  if (index === 0) return 67_500_000;
  if (index === 1) return 52_500_000;
  if (index === 2) return 43_000_000;
  if (index === 3) return 36_000_000;
  if (index === 4) return 31_000_000;
  if (index === 5) return 26_500_000;
  if (index === 6) return 23_500_000;
  if (index === 7) return 22_500_000;
  if (index === 8) return 21_500_000;
  if (index === 9) return 20_500_000;
  if (index < 20) return 17_500_000;
  if (index < 40) return 15_000_000;
  if (index < 60) return 13_250_000;
  if (index < 80) return 11_750_000;
  if (index < 100) return 10_500_000;
  if (index < 150) return 9_000_000;
  if (index < 200) return 7_250_000;
  return 4_750_000;
};

const getExpectedSpotifyPlaylistPct = (position: number): number => {
  if (position === 1) return 0.0735 + 0.0441 * 0.5;
  if (position === 2) return 0.0588 + 0.0353 * 0.5;
  if (position === 3) return 0.0529 + 0.0294 * 0.5;
  if (position === 4) return 0.0441 + 0.0294 * 0.5;
  if (position === 5) return 0.0382 + 0.0265 * 0.5;
  if (position === 6) return 0.0323 + 0.0235 * 0.5;
  if (position === 7) return 0.0294 + 0.0206 * 0.5;
  if (position === 8) return 0.0264 + 0.0177 * 0.5;
  if (position === 9) return 0.0235 + 0.0147 * 0.5;
  if (position === 10) return 0.0205 + 0.0147 * 0.5;
  const decay = Math.pow(0.95, position - 10);
  return ((0.0205 + 0.0352) / 2) * decay;
};

const resolveSuperstarHitsReadOnly = (
  currentActive: Record<string, string[]> | undefined,
  currentBillboard: ChartEntry[],
  npcSongs: NpcSong[],
  chartHistory: Record<string, any> = {},
): Set<string> => {
  const activeIds = new Set<string>();
  const billboardIds = new Set((currentBillboard || []).map((e) => e.uniqueId));

  for (const config of SUPERSTAR_KEYS) {
    const artistKey = config.key;
    const limit = config.limit;
    const existingList = currentActive?.[artistKey] || [];
    const stillActive: string[] = [];

    for (const songId of existingList) {
      if (billboardIds.has(songId)) {
        stillActive.push(songId);
        if (stillActive.length >= limit) break;
      }
    }

    if (stillActive.length < limit) {
      const billboardForArtist = (currentBillboard || [])
        .filter((entry) => {
          const l = (entry.artist || "").toLowerCase();
          return l.includes(artistKey) && !entry.isPlayerSong && !stillActive.includes(entry.uniqueId);
        })
        .sort((a, b) => a.rank - b.rank);

      for (const entry of billboardForArtist) {
        if (stillActive.length >= limit) break;
        stillActive.push(entry.uniqueId);
      }
    }

    if (stillActive.length < limit) {
      const needed = limit - stillActive.length;
      const candidates = npcSongs
        .filter((song) => {
          const l = (song.artist || "").toLowerCase();
          if (!l.includes(artistKey)) return false;
          if (stillActive.includes(song.uniqueId)) return false;
          const hist = chartHistory[song.uniqueId];
          if (hist && hist.weeksOnChart > 0) return false;
          return true;
        })
        .sort((a, b) => (b.basePopularity || 0) - (a.basePopularity || 0));

      for (let i = 0; i < needed && i < candidates.length; i++) {
        stillActive.push(candidates[i].uniqueId);
        candidates[i].basePopularity = Math.floor(135_000_000 * Math.exp(-0.01 * 2));
      }
    }

    stillActive.slice(0, limit).forEach((id) => activeIds.add(id));
  }

  return activeIds;
};

interface InternalContender {
  uniqueId: string;
  songId?: string;
  artistId?: string;
  title: string;
  artist: string;
  coverArt: string;
  isPlayerSong: boolean;
  weeklyStreams: number;
  weeklySales: number;
  targetActivity: number;
  regionalStreams: Record<string, number>;
  genre: string;
  itunesPrice?: string;
  isAvailableOnStreaming: boolean;
  npcPhysicalSales?: number;
  npcDigitalSales?: number;
  radioPlays: number;
  radioImpressions: number;
}

const getNextWeekDate = (date: GameDate): { week: number; year: number } => {
  let nextWeek = date.week + 1;
  let nextYear = date.year;
  if (nextWeek > 52) {
    nextWeek = 1;
    nextYear++;
  }
  return { week: nextWeek, year: nextYear };
};

export function predictNextHot100(
  state: GameState,
  options: PredictHot100Options = {},
): Hot100PredictionEntry[] {
  const artistsData = options.artistsDataOverride || state.artistsData || {};
  const newDate = getNextWeekDate(state.date);
  const chartFormulaYear = state.date.year;
  const difficulty = state.difficultyMode || "normal";
  const isDailyMode = state.timeMode === "daily";
  const currentDay = state.date.day || 1;
  const spotifyPlaylists = state.spotifyPlaylists || options.defaultSpotifyPlaylists || [];
  const chartHistory = state.chartHistory || {};
  const currentBillboard = state.billboardHot100 || [];

  // Reconstruct player artist/group directory safely
  const artistDirectoryMap = new Map<string, Artist | Group>();
  (state.allPlayerArtists || []).forEach((a) => {
    if (a?.id) artistDirectoryMap.set(a.id, a);
  });
  if (state.soloArtist?.id) artistDirectoryMap.set(state.soloArtist.id, state.soloArtist);
  if (state.group?.id) artistDirectoryMap.set(state.group.id, state.group);
  (state.group?.members || []).forEach((m) => {
    if (m?.id && !artistDirectoryMap.has(m.id)) {
      artistDirectoryMap.set(m.id, m);
    }
  });

  const allCustomLabels: CustomLabel[] = [
    ...(state.customLabels || []),
    ...Object.values(artistsData).flatMap((d) => d?.customLabels || []),
  ];

  // Check for group hiatus boycott (-30% streaming loss)
  let hasHiatusBoycott = false;
  if (state.group && state.group.members) {
    const currentAbs = newDate.year * 52 + newDate.week;
    hasHiatusBoycott = state.group.members.some((m) => {
      const mData = artistsData[m.id];
      if (
        !mData ||
        !mData.isHiatus ||
        mData.hiatusStartYear === undefined ||
        mData.hiatusStartWeek === undefined
      ) {
        return false;
      }
      const startAbs = mData.hiatusStartYear * 52 + mData.hiatusStartWeek;
      return currentAbs - startAbs >= 30;
    });
  }

  const getLabelBoostForArtist = (artistData: ArtistData): number => {
    let labelMultiplier = 1.0;
    const contract = artistData.contract;
    if (!contract) return labelMultiplier;
    if (contract.isCustom) {
      const customLabel = allCustomLabels.find((l) => l.id === contract.labelId);
      if (customLabel) {
        labelMultiplier = customLabel.promotionMultiplier || 1.0;
        if (customLabel.exclusiveLicenseId) {
          const exclusiveLabel = LABELS.find((l) => l.id === customLabel.exclusiveLicenseId);
          if (exclusiveLabel) {
            labelMultiplier = Math.max(labelMultiplier, exclusiveLabel.promotionMultiplier || 1.0);
          }
        }
      }
    } else {
      const majorLabel = LABELS.find((l) => l.id === contract.labelId);
      if (majorLabel) {
        labelMultiplier = artistData.isBlacklistedByLabel ? 1.0 : majorLabel.promotionMultiplier || 1.0;
      } else {
        const lid = contract.labelId;
        if (lid === "umg" || lid === "republic" || lid === "epic") labelMultiplier = 1.5;
        else if (lid === "rca" || lid === "columbia" || lid === "interscope" || lid === "roc_nation")
          labelMultiplier = 1.3;
        else if (lid === "island" || lid === "atlantic" || lid === "quality_control")
          labelMultiplier = 1.1;
      }
    }
    return labelMultiplier;
  };

  // Precompute deterministic song-level weekly stream/sales projections mirroring PROGRESS_WEEK
  const songProjectionMap = new Map<
    string,
    {
      weeklyStreams: number;
      regStreams: Record<string, number>;
      pureSales: number;
      hasStreamingRights: boolean;
      artistId: string;
    }
  >();
  const songToArtistMap = new Map<string, { artistId: string; artistData: ArtistData; song: Song }>();

  const eraConfigForStreams = getEraConfiguration(newDate.year);

  for (const artistId in artistsData) {
    const artistData = artistsData[artistId];
    if (!artistData) continue;

    let hypeDecay = 2;
    if (difficulty === "easy") hypeDecay = 0;
    else if (difficulty === "hard") hypeDecay = 3;
    else if (difficulty === "extreme") hypeDecay = 5;

    const newHype =
      canUsePlus(artistData) && artistData.redMicPro?.hypeMode === "locked"
        ? 1000
        : Math.max(0, Math.min(getHypeCapForPrediction(artistData), (artistData.hype || 0) - hypeDecay));

    let newPopularity = artistData.popularity || 0;
    const lastRelease = [...(artistData.releases || [])].sort((a, b) => {
      const aDate = a.releaseDate || { year: 0, week: 0 };
      const bDate = b.releaseDate || { year: 0, week: 0 };
      return bDate.year * 52 + bDate.week - (aDate.year * 52 + aDate.week);
    })[0];

    let popDecay = 0.25;
    if (difficulty === "easy") popDecay = 0;
    else if (difficulty === "hard") popDecay = 0.5;
    else if (difficulty === "extreme") popDecay = 1.0;

    if (lastRelease) {
      const weeksSinceLastRelease =
        newDate.year * 52 +
        newDate.week -
        ((lastRelease.releaseDate?.year || 0) * 52 + (lastRelease.releaseDate?.week || 0));
      if (weeksSinceLastRelease > 12) {
        newPopularity = Math.max(0, newPopularity - popDecay);
      }
    } else if (newDate.year * 52 + newDate.week > 12) {
      newPopularity = Math.max(0, newPopularity - popDecay);
    }

    const popularityMultiplier = 1 + newPopularity / 100;
    const hypeMultiplier = 1 + newHype / 100;
    const labelMultiplier = getLabelBoostForArtist(artistData);

    // Active Twitter/X Promoted Ad Boosts
    const adSongStreamBoostPct: Record<string, number> = {};
    (artistData.xPosts || []).forEach((p) => {
      if (!p.isSponsoredAd || !p.adCampaign) return;
      const remainingDays = p.adCampaign.remainingDays ?? p.adCampaign.remainingWeeks * 7;
      if (remainingDays <= 0) return;
      if (p.adCampaign.targetType === "song" && p.adCampaign.targetSongId) {
        const clampedImp = Math.max(
          100_000,
          Math.min(100_000_000, p.adCampaign.targetImpressions || 100_000),
        );
        const t = (Math.log10(clampedImp) - 5) / 3;
        const pct = 0.05 + t * 0.15;
        adSongStreamBoostPct[p.adCampaign.targetSongId] = Math.min(
          0.35,
          (adSongStreamBoostPct[p.adCampaign.targetSongId] || 0) + pct,
        );
      }
    });

    for (const song of artistData.songs || []) {
      songToArtistMap.set(song.id, { artistId, artistData, song });

      let effectivelyReleased = song.isReleased;
      if (
        !effectivelyReleased &&
        song.releaseDate &&
        (newDate.year > song.releaseDate.year ||
          (newDate.year === song.releaseDate.year && newDate.week >= song.releaseDate.week))
      ) {
        effectivelyReleased = true;
      }

      if (!effectivelyReleased || song.isTakenDown) continue;

      const isNpcFeatureTrack = Boolean(song.isFeatureToNpc && song.npcArtistName);
      const songRelDate =
        song.releaseDate || artistData.releases?.find((r) => r.id === song.releaseId)?.releaseDate;
      const songAgeInWeeks = songRelDate
        ? Math.max(
            0,
            newDate.year * 52 + newDate.week - (songRelDate.year * 52 + songRelDate.week),
          )
        : 0;

      let weeklyStreams = 0;
      if (isNpcFeatureTrack) {
        const matchedCustomNpc = state.customFeatures?.find(
          (cf) => cf.name.toLowerCase() === (song.npcArtistName || "").toLowerCase(),
        );
        weeklyStreams = computeFeatureToNpcWeeklyStreams({
          songId: song.id,
          npcArtistName: song.npcArtistName,
          quality: song.quality,
          trait: song.trait,
          playerPopularity: artistData.popularity || 0,
          weeksSinceRelease: songAgeInWeeks,
          customFeatureCost: matchedCustomNpc?.cost,
          applyRandomVariance: false,
        });
      } else {
        let baseStreams = (song.quality || 0) ** 2 * 80;
        let diffMultiplier = 1;
        if (difficulty === "easy") diffMultiplier = 2.0;
        else if (difficulty === "hard") diffMultiplier = 0.6;
        else if (difficulty === "extreme") diffMultiplier = 0.3;

        let careerStageMultiplier = 1;
        if (difficulty !== "easy" && artistData.careerStage && songRelDate) {
          const ageWeeks =
            newDate.year * 52 +
            newDate.week -
            (songRelDate.year * 52 + songRelDate.week);
          if (ageWeeks <= 26) {
            if (artistData.careerStage === "flop") careerStageMultiplier = 0.2;
            else if (artistData.careerStage === "smash") careerStageMultiplier = 1.3;
          }
        }
        baseStreams *= careerStageMultiplier;

        const songLiveRelease = artistData.releases?.find((r) => r.id === song.releaseId);
        if (songLiveRelease && songLiveRelease.type === "Live Album") {
          baseStreams *= 0.05;
        }

        let trendMultiplier = 1.0;
        const sub = song.subgenre;
        if (newDate.year <= 2002 && sub === "Teen Pop Boyband") {
          trendMultiplier = 3.0;
        } else if (newDate.year >= 2006 && newDate.year <= 2012 && sub === "Teen Pop Boyband") {
          trendMultiplier = 0.1;
        }
        if (
          newDate.year >= 2006 &&
          newDate.year <= 2009 &&
          (sub === "Ringtone Rap" || sub === "Electro-Pop")
        ) {
          trendMultiplier = 2.5;
        }
        if (
          newDate.year >= 2010 &&
          newDate.year <= 2014 &&
          (sub === "EDM" || sub === "Festival")
        ) {
          trendMultiplier = 2.5;
        }
        if (newDate.year >= 2018) {
          if (sub === "Trap" || sub === "Alt-Pop") trendMultiplier = 1.8;
          if ((song.duration || 180) < 150) trendMultiplier *= 1.5;
        }
        if (song.isInterlude) {
          baseStreams *= 0.5;
        }

        const songHypeMultiplier = songAgeInWeeks <= 52 ? hypeMultiplier : 1.0;
        weeklyStreams = Math.floor(
          baseStreams *
            songHypeMultiplier *
            labelMultiplier *
            popularityMultiplier *
            diffMultiplier *
            trendMultiplier,
        );
      }

      // Tour Setlist Boost (+5%)
      const isOnActiveTourSetlist =
        artistData.tours?.some(
          (tour) => tour.status === "active" && tour.setlist && tour.setlist.includes(song.id),
        ) || false;
      if (isOnActiveTourSetlist) {
        weeklyStreams = Math.floor(weeklyStreams * 1.05);
      }

      // Coachella Setlist Boost (+10%)
      const isCoachellaSetlistSong =
        artistData.coachella?.setlist?.includes(song.id) &&
        artistData.coachella.year === newDate.year &&
        (newDate.week === 15 || newDate.week === 16);
      if (isCoachellaSetlistSong) {
        weeklyStreams = Math.floor(weeklyStreams * 1.1);
      }

      // Kai Cenat Stream Boost (+30%)
      if (artistData.twitchStreams) {
        for (const stream of artistData.twitchStreams) {
          if (stream.hasStreamed && stream.songId === song.id) {
            const ageInWeeks =
              (newDate.year - stream.scheduledDate.year) * 52 +
              (newDate.week - stream.scheduledDate.week);
            if (ageInWeeks >= 0 && ageInWeeks < 2) {
              weeklyStreams = Math.floor(weeklyStreams * 1.3);
            }
          }
        }
      }

      // Decay logic
      if (!isNpcFeatureTrack && songRelDate) {
        let decayIntensity = 0.15;
        if (difficulty === "easy" || song.trait === "Smash Hit") decayIntensity = 0;
        else if (difficulty === "hard") decayIntensity = 0.25;
        else if (difficulty === "extreme") decayIntensity = 0.4;

        const maxAge = Math.min(songAgeInWeeks, 156);
        if (decayIntensity > 0) {
          weeklyStreams = Math.floor(weeklyStreams / (1 + decayIntensity * maxAge));
        }

        if (song.trait === "Slow Burner") {
          let traitMult = 1.0;
          if (songAgeInWeeks < 4) traitMult = 0.5;
          else if (songAgeInWeeks < 8) traitMult = 1.0;
          else if (songAgeInWeeks < 16) traitMult = 2.5;
          else if (songAgeInWeeks < 24) traitMult = 1.5;
          else traitMult = 0.8;
          weeklyStreams = Math.floor(weeklyStreams * traitMult);
        }

        if (song.trait === "Flop") {
          weeklyStreams = Math.floor(weeklyStreams * 0.65);
        }
      }

      // Christmas Seasonal Logic (expected midpoints)
      if (song.genre === "Christmas") {
        let christmasMultiplier = 0.15;
        if (newDate.week >= 50) christmasMultiplier = 17.5;
        else if (newDate.week >= 45) christmasMultiplier = 10.5;
        else if (newDate.week >= 41) christmasMultiplier = 2.25;
        weeklyStreams = Math.floor(weeklyStreams * christmasMultiplier);
      }

      // Single Permanent Boost (+10%)
      const isSingle = (artistData.releases || []).some(
        (r) => r.type === "Single" && r.songIds.includes(song.id),
      );
      if (isSingle) {
        weeklyStreams = Math.floor(weeklyStreams * 1.1);
      }

      // Stream Milestone Boost (Original & Normal mode only)
      if (difficulty === "normal" || difficulty === "original") {
        const currentTotalStreams = song.streams || 0;
        if (currentTotalStreams >= 1_000_000_000) {
          weeklyStreams = Math.floor(weeklyStreams * 2.0);
        } else if (currentTotalStreams >= 100_000_000) {
          weeklyStreams = Math.floor(weeklyStreams * 1.3);
        }
      }

      if (song.pitchforkBoost && (difficulty === "easy" || difficulty === "original")) {
        weeklyStreams = Math.floor(weeklyStreams * 3.0);
      }
      if (song.interviewBoost) {
        weeklyStreams = Math.floor(weeklyStreams * 3.0);
      }

      // Spotify Editorial / Purchased Playlists (exact playlists in state.spotifyPlaylists)
      let playlistStreams = 0;
      spotifyPlaylists.forEach((playlist) => {
        const trackIndex = playlist.tracks.findIndex((t) => t.songId === song.id);
        if (trackIndex !== -1) {
          const pct = getExpectedSpotifyPlaylistPct(trackIndex + 1);
          playlistStreams += Math.floor(playlist.followers * pct);
        }
      });
      weeklyStreams += playlistStreams;

      // Global Song Promotion
      const songPromo = (artistData.promotions || []).find(
        (p) => p.itemId === song.id && p.itemType === "song",
      );
      if (songPromo && songPromo.targetPlatform !== "appleMusic") {
        if (!songPromo.region || songPromo.region === "Global") {
          weeklyStreams = Math.floor(weeklyStreams * songPromo.boostMultiplier);
        }
      }

      if (typeof song.promoBoostWeeks === "number" && song.promoBoostWeeks > 0) {
        weeklyStreams = Math.floor(weeklyStreams * 1.1);
      }

      // Active Sync License
      const activeSync = artistData.activeSyncLicenses?.find(
        (s) => s.songId === song.id && s.remainingWeeks > 0,
      );
      if (activeSync) {
        const boostPct = (activeSync.streamBoostPercent ?? 15) / 100;
        weeklyStreams = Math.floor(weeklyStreams * (1 + boostPct));
      }

      // Active X Promoted Ad Song Stream Boost
      const adStreamBoostPct = adSongStreamBoostPct[song.id];
      if (adStreamBoostPct && adStreamBoostPct > 0) {
        weeklyStreams = Math.floor(weeklyStreams * (1 + adStreamBoostPct));
      }

      if (hasHiatusBoycott) {
        weeklyStreams = Math.floor(weeklyStreams * 0.7);
      }

      // Streaming Rights & Exclusivity
      const songRelease = (artistData.releases || []).find(
        (r) => r.id === song.releaseId || r.songIds.includes(song.id),
      );
      const isItunesExcl =
        (song.isExclusive && song.exclusiveTo === "iTunes") ||
        (songRelease?.isExclusive && songRelease.exclusiveTo === "iTunes") ||
        (song.exclusivePlatforms?.includes("iTunes") &&
          !song.exclusivePlatforms?.includes("Spotify")) ||
        (songRelease?.exclusivePlatforms?.includes("iTunes") &&
          !songRelease?.exclusivePlatforms?.includes("Spotify")) ||
        song.isAvailableOnStreaming === false;
      const isOtherExcl =
        (song.isExclusive && song.exclusiveTo && song.exclusiveTo !== "Spotify") ||
        (songRelease?.isExclusive &&
          songRelease.exclusiveTo &&
          songRelease.exclusiveTo !== "Spotify");

      const hasStreamingRights =
        !isItunesExcl &&
        !isOtherExcl &&
        (song.isAvailableOnStreaming === true ||
          (song.isAvailableOnStreaming !== false && newDate.year >= 2008));

      const effectiveStreamingShare =
        hasStreamingRights && newDate.year >= 2008 ? eraConfigForStreams.marketShare.streaming : 0;

      const isRegActive = (r: string) => {
        if (newDate.year < 2008) return false;
        if (r === "UK") return newDate.year >= 2008;
        if (r === "US" || r === "Canada") return newDate.year >= 2011;
        if (r === "Latin America" || r === "Asia") return newDate.year >= 2013;
        if (r === "Africa") return newDate.year >= 2018;
        return false;
      };

      const regPop = artistData.regionalPopularity || {
        US: artistData.location === "US" || !artistData.location ? artistData.popularity || 0 : 0,
        Canada: artistData.location === "Canada" ? artistData.popularity || 0 : 0,
        UK: artistData.location === "UK" ? artistData.popularity || 0 : 0,
        "Latin America": artistData.location === "Latin America" ? artistData.popularity || 0 : 0,
        Asia: artistData.location === "Asia" ? artistData.popularity || 0 : 0,
        Africa: artistData.location === "Africa" ? artistData.popularity || 0 : 0,
      };

      let multUS = 1.0;
      let multCanada = 1.0;
      let multUK = 1.0;
      let multLatin = 1.0;
      let multAsia = 1.0;
      let multAfrica = 1.0;

      const gLower = (song.genre || "").toLowerCase();
      if (gLower.includes("country")) multUS *= 2.5;
      if (gLower.includes("k-pop") || gLower.includes("kpop") || gLower.includes("j-pop"))
        multAsia *= 2.5;
      if (gLower.includes("reggae") || gLower.includes("afrobeat")) multAfrica *= 2.5;
      if (gLower.includes("latin") || gLower.includes("reggaeton")) multLatin *= 2.5;
      if (
        gLower.includes("electronic") ||
        gLower.includes("dance") ||
        gLower.includes("rock") ||
        gLower.includes("indie")
      ) {
        multUK *= 2.0;
      }

      if (songPromo && songPromo.region && songPromo.region !== "Global" && songPromo.targetPlatform !== "appleMusic") {
        if (songPromo.region === "US") multUS *= songPromo.boostMultiplier;
        if (songPromo.region === "Canada") multCanada *= songPromo.boostMultiplier;
        if (songPromo.region === "UK") multUK *= songPromo.boostMultiplier;
        if (songPromo.region === "Latin America") multLatin *= songPromo.boostMultiplier;
        if (songPromo.region === "Asia") multAsia *= songPromo.boostMultiplier;
        if (songPromo.region === "Africa") multAfrica *= songPromo.boostMultiplier;
        weeklyStreams = Math.floor(weeklyStreams * (1 + (songPromo.boostMultiplier - 1) * 0.3));
      }

      const regStreams: Record<string, number> = {
        US: 0,
        Canada: 0,
        UK: 0,
        "Latin America": 0,
        Asia: 0,
        Africa: 0,
      };

      if (newDate.year >= 2008 && effectiveStreamingShare > 0) {
        const marketWeights: Record<string, number> = {
          US: 0.4,
          Canada: 0.1,
          UK: 0.15,
          "Latin America": 0.15,
          Asia: 0.15,
          Africa: 0.05,
        };
        const multipliers: Record<string, number> = {
          US: multUS,
          Canada: multCanada,
          UK: multUK,
          "Latin America": multLatin,
          Asia: multAsia,
          Africa: multAfrica,
        };

        if (isNpcFeatureTrack) {
          const activeRegs = (
            ["US", "Canada", "UK", "Latin America", "Asia", "Africa"] as const
          ).filter((r) => isRegActive(r));
          const rawRegWeights: Record<string, number> = {};
          let totalWeight = 0;
          activeRegs.forEach((r) => {
            const w = marketWeights[r] * multipliers[r];
            rawRegWeights[r] = w;
            totalWeight += w;
          });
          if (totalWeight > 0) {
            let allocated = 0;
            activeRegs.forEach((r, idx) => {
              const share =
                idx === activeRegs.length - 1
                  ? Math.max(0, weeklyStreams - allocated)
                  : Math.floor(weeklyStreams * (rawRegWeights[r] / totalWeight));
              allocated += share;
              regStreams[r] = share;
            });
          }
        } else {
          const artistBasePop = Math.max(10, artistData.popularity || 10);
          (["US", "Canada", "UK", "Latin America", "Asia", "Africa"] as const).forEach((r) => {
            if (isRegActive(r)) {
              const popVal = regPop[r] || 0;
              if (popVal > 0) {
                const popRatio = Math.min(1.5, Math.max(0.1, popVal / artistBasePop));
                regStreams[r] = Math.floor(
                  weeklyStreams *
                    effectiveStreamingShare *
                    marketWeights[r] *
                    popRatio *
                    multipliers[r],
                );
              }
            }
          });
        }
      }

      let actualStreamsThisWeek = isItunesExcl
        ? 0
        : regStreams.US +
          regStreams.Canada +
          regStreams.UK +
          regStreams["Latin America"] +
          regStreams.Asia +
          regStreams.Africa;

      let pureSalesThisWeek = Math.floor((weeklyStreams * (1 - effectiveStreamingShare)) / 150);
      if (isItunesExcl) {
        pureSalesThisWeek = Math.max(100, Math.floor(pureSalesThisWeek * 2.5));
      }

      if (isDailyMode && !isItunesExcl) {
        // Mirror PROGRESS_WEEK daily rolling 7-day window
        if (currentDay >= 2 && (song.dailyStreams || []).length > 0 && song.isReleased) {
          const loggedDaysCount = Math.min(song.dailyStreams!.length, currentDay - 1);
          const loggedSum = song.dailyStreams!.slice(-loggedDaysCount).reduce((a, b) => a + b, 0);
          const remainingDays = 7 - loggedDaysCount;
          actualStreamsThisWeek = loggedSum + Math.floor((actualStreamsThisWeek / 7) * remainingDays);
        }
      }

      songProjectionMap.set(song.id, {
        weeklyStreams: actualStreamsThisWeek,
        regStreams,
        pureSales: pureSalesThisWeek,
        hasStreamingRights: !isItunesExcl && !isOtherExcl && song.isAvailableOnStreaming !== false,
        artistId,
      });
    }
  }

  // Build player chart contenders (mirroring lines 11656-11731)
  const playerContenders: InternalContender[] = [];
  const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  for (const [songId, proj] of songProjectionMap.entries()) {
    const info = songToArtistMap.get(songId);
    if (!info) continue;
    const { artistId, artistData, song: baseSong } = info;
    if (baseSong.remixOfSongId) continue;

    const artist = artistDirectoryMap.get(artistId);

    let totalWeeklyStreams = proj.weeklyStreams;
    const totalRegStreams: Record<string, number> = { ...proj.regStreams };

    const remixes = (artistData.songs || []).filter((s) => s.remixOfSongId === baseSong.id);
    remixes.forEach((remix) => {
      const remixProj = songProjectionMap.get(remix.id);
      if (!remixProj) return;
      totalWeeklyStreams += remixProj.weeklyStreams;
      for (const r of ["US", "Canada", "UK", "Latin America", "Asia", "Africa"]) {
        totalRegStreams[r] = (totalRegStreams[r] || 0) + (remixProj.regStreams[r] || 0);
      }
    });

    let displayTitle = baseSong.title;
    let displayArtist = artist?.name || "Unknown";

    if (baseSong.features && baseSong.features.length > 0) {
      displayArtist = `${displayArtist}, ${baseSong.features.join(", ")}`;
      displayTitle = displayTitle.replace(/ \(feat\. [^)]+\)/g, "");
    } else if (baseSong.collaboration) {
      displayArtist = `${displayArtist}, ${baseSong.collaboration.artistName}`;
      displayTitle = displayTitle.replace(
        new RegExp(`\\s*\\(feat\\.\\s*${escapeRegExp(baseSong.collaboration.artistName)}\\)`, "i"),
        "",
      );
    } else if (baseSong.isFeatureToNpc && baseSong.npcArtistName) {
      displayArtist = `${baseSong.npcArtistName}, ${artist?.name || "Artist"}`;
      displayTitle = displayTitle.replace(
        new RegExp(`\\s*\\(feat\\.\\s*${escapeRegExp(artist?.name || "")}\\)`, "i"),
        "",
      );
    }

    const playerWeeklySales = proj.pureSales;
    const targetActivity = totalWeeklyStreams + playerWeeklySales * 150;

    playerContenders.push({
      uniqueId: baseSong.id,
      songId: baseSong.id,
      artistId,
      title: displayTitle,
      artist: displayArtist,
      coverArt: baseSong.coverArt,
      isPlayerSong: true,
      weeklyStreams: totalWeeklyStreams,
      weeklySales: playerWeeklySales,
      targetActivity,
      regionalStreams: totalRegStreams,
      genre: baseSong.genre || artistData.genre || "Pop",
      itunesPrice: baseSong.itunesPrice,
      isAvailableOnStreaming: proj.hasStreamingRights,
      radioPlays: 0,
      radioImpressions: 0,
    });
  }

  // NPC preparation (mirroring lines 4548-4603 and 11733-11855 cleanly without mutating state)
  const clonedNpcs: NpcSong[] = (state.npcs || [])
    .filter((npc) => !NPC_ERAS[npc.artist] || newDate.year <= NPC_ERAS[npc.artist].end)
    .map((npc) => ({ ...npc }));

  const activeSuperstarHitIds = resolveSuperstarHitsReadOnly(
    state.activeSuperstarHits,
    currentBillboard,
    clonedNpcs,
    chartHistory,
  );

  clonedNpcs.forEach((npc) => {
    const isSuperstar = activeSuperstarHitIds.has(npc.uniqueId);
    const weeksOn = chartHistory[npc.uniqueId]?.weeksOnChart || 0;
    if (isSuperstar && weeksOn < 8) {
      const decayMult = weeksOn <= 4 ? 0.998 : 0.992;
      npc.basePopularity = Math.floor(npc.basePopularity * decayMult);
    } else {
      npc.basePopularity = Math.floor(npc.basePopularity * 0.98);
    }
  });

  clonedNpcs.sort((a, b) => b.basePopularity - a.basePopularity);

  const isNpcRegActive = (r: string) => {
    if (chartFormulaYear < 2008) return false;
    if (r === "UK") return chartFormulaYear >= 2008;
    if (r === "US" || r === "Canada") return chartFormulaYear >= 2011;
    if (r === "Latin America" || r === "Asia") return chartFormulaYear >= 2013;
    if (r === "Africa") return chartFormulaYear >= 2018;
    return false;
  };

  const npcContenders: InternalContender[] = clonedNpcs.map((npc, index) => {
    let targetDemand = getExpectedNpcTargetStreams(index);
    const isSuperstar = activeSuperstarHitIds.has(npc.uniqueId);

    if (isSuperstar) {
      const hist = chartHistory[npc.uniqueId];
      const isDebutOrPeak = !hist || hist.weeksOnChart <= 8;
      if (isDebutOrPeak) {
        targetDemand = Math.max(targetDemand, 70_000_000);
      }
    }

    const rawWeeklyStreams = chartFormulaYear < 2008 ? 0 : targetDemand;
    let wUS = 40;
    const wCanada = 10;
    let wUK = 15;
    let wLatin = 15;
    let wAsia = 15;
    let wAfrica = 5;

    if (isSuperstar && chartFormulaYear >= 2008) {
      wUS *= 3.5;
    }

    const gLower = (npc.genre || "").toLowerCase();
    if (gLower.includes("country")) wUS *= 2.5;
    if (gLower.includes("k-pop") || gLower.includes("kpop") || gLower.includes("j-pop"))
      wAsia *= 2.5;
    if (gLower.includes("reggae") || gLower.includes("afrobeat")) wAfrica *= 2.5;
    if (gLower.includes("latin") || gLower.includes("reggaeton")) wLatin *= 2.5;
    if (
      gLower.includes("electronic") ||
      gLower.includes("dance") ||
      gLower.includes("rock") ||
      gLower.includes("indie")
    ) {
      wUK *= 2.0;
    }

    let totalWeight =
      (isNpcRegActive("US") ? wUS : 0) +
      (isNpcRegActive("Canada") ? wCanada : 0) +
      (isNpcRegActive("UK") ? wUK : 0) +
      (isNpcRegActive("Latin America") ? wLatin : 0) +
      (isNpcRegActive("Asia") ? wAsia : 0) +
      (isNpcRegActive("Africa") ? wAfrica : 0);
    if (totalWeight === 0) totalWeight = 1;

    const regStreams: Record<string, number> = {
      US: isNpcRegActive("US") ? Math.floor(rawWeeklyStreams * (wUS / totalWeight)) : 0,
      Canada: isNpcRegActive("Canada") ? Math.floor(rawWeeklyStreams * (wCanada / totalWeight)) : 0,
      UK: isNpcRegActive("UK") ? Math.floor(rawWeeklyStreams * (wUK / totalWeight)) : 0,
      "Latin America": isNpcRegActive("Latin America")
        ? Math.floor(rawWeeklyStreams * (wLatin / totalWeight))
        : 0,
      Asia: isNpcRegActive("Asia") ? Math.floor(rawWeeklyStreams * (wAsia / totalWeight)) : 0,
      Africa: isNpcRegActive("Africa") ? Math.floor(rawWeeklyStreams * (wAfrica / totalWeight)) : 0,
    };

    const activeWeeklyStreams =
      chartFormulaYear < 2008
        ? 0
        : regStreams.US +
          regStreams.Canada +
          regStreams.UK +
          regStreams["Latin America"] +
          regStreams.Asia +
          regStreams.Africa;

    let npcPhysicalSales = 0;
    let npcDigitalSales = 0;
    if (chartFormulaYear < 2000) {
      npcPhysicalSales = Math.floor(targetDemand / 240);
    } else if (chartFormulaYear < 2010) {
      npcDigitalSales = Math.floor(targetDemand / 200);
      npcPhysicalSales = Math.floor(targetDemand / 650);
    }

    return {
      uniqueId: npc.uniqueId,
      title: npc.title,
      artist: npc.artist,
      coverArt: getArtistImage(npc.artist, npc.coverArt),
      isPlayerSong: false,
      weeklyStreams: activeWeeklyStreams,
      weeklySales: 0,
      targetActivity: targetDemand,
      regionalStreams: regStreams,
      genre: npc.genre || "Pop",
      isAvailableOnStreaming: chartFormulaYear >= 2008,
      npcPhysicalSales,
      npcDigitalSales,
      radioPlays: 0,
      radioImpressions: 0,
    };
  });

  // Sort combined contenders before radio cap calculation (matching lines 11861-11868)
  const allContendersRaw = [...playerContenders, ...npcContenders];
  allContendersRaw.sort((a, b) => {
    if (chartFormulaYear < 2010) {
      return b.targetActivity - a.targetActivity;
    }
    return b.weeklyStreams - a.weeklyStreams;
  });

  // Radio Calculation (mirroring lines 11916-12310)
  const radioEraBoost = chartFormulaYear < 2010 ? (chartFormulaYear < 2000 ? 5.0 : 3.0) : 1.0;

  const contendersWithRadio = allContendersRaw.map((song, index) => {
    let rPlays = 0;
    let rImpressions = 0;
    const maxPlaysForRank = Math.max(0, Math.floor(15000 * Math.pow(0.95, index)));

    if (song.isPlayerSong && song.songId) {
      const info = songToArtistMap.get(song.songId);
      const s = info?.song;
      const artistData = info?.artistData;

      if (s && artistData && s.isOnRadio) {
        const qualityBoost = (s.quality || 50) + (artistData.popularity || 0);
        const labelBoost = getLabelBoostForArtist(artistData);
        const traitRadioBoost = s.trait === "Radio Hit" ? 2.5 : 1.0;

        let activeFormats =
          s.radioFormats && s.radioFormats.length > 0
            ? s.radioFormats.map(normalizeRadioFormatId)
            : [normalizeRadioFormatId(s.radioFormat || "chr")];
        activeFormats = Array.from(new Set(activeFormats)).slice(0, 5);

        const totalPromoSpins = s.pendingRadioPromoSpins || 0;
        const promoPerFmt =
          activeFormats.length > 0 ? Math.floor(totalPromoSpins / activeFormats.length) : 0;
        const formatWeights = calculateMultiFormatWeights(song.genre || s.genre || "", activeFormats);

        for (const fmt of activeFormats) {
          const fmtWeeks = (s.formatWeeksOnRadio?.[fmt] || 0) + 1;
          const formatMultiplier = getFormatCompatibilityMultiplier(song.genre || s.genre || "", fmt);
          const previousFmtPlays = s.formatRadioPlays?.[fmt] || 0;
          const fmtWeight = formatWeights[fmt] || 1 / activeFormats.length;
          const maxFmtImpressions = getFormatMaxImpressions(fmt);

          const baseGrowth =
            160 *
            (qualityBoost / 50) *
            labelBoost *
            formatMultiplier *
            radioEraBoost *
            traitRadioBoost *
            (0.6 + 0.8 * fmtWeight);
          let targetFmtPlays = previousFmtPlays === 0 ? baseGrowth : previousFmtPlays + baseGrowth;

          if (fmtWeeks > 10) {
            targetFmtPlays -= (fmtWeeks - 10) * 800 * radioEraBoost;
          }

          const activityBase = (song.weeklyStreams || 0) + (song.targetActivity || 0) * 0.15;
          targetFmtPlays += activityBase * fmtWeight * 0.00025 * traitRadioBoost;

          // Expected value of (0.85 + Math.random() * 0.3) is 1.0
          const maxFormatBasePlays = Math.floor(maxFmtImpressions / 3200);
          const maxNaturalPlays = maxFormatBasePlays * formatMultiplier * radioEraBoost * traitRadioBoost;

          if (artistData.isBlacklistedByLabel) {
            targetFmtPlays = 0;
          }
          if (targetFmtPlays > maxNaturalPlays) targetFmtPlays = maxNaturalPlays;

          let dropLimit = -500;
          if (previousFmtPlays > targetFmtPlays * 1.5) {
            dropLimit = -Math.floor(previousFmtPlays * 0.1);
          }

          const promoForFmt = (s.pendingFormatRadioPromoSpins?.[fmt] || 0) + promoPerFmt;
          let calculatedFmtPlays =
            previousFmtPlays +
            Math.max(dropLimit, Math.floor((targetFmtPlays - previousFmtPlays) * 0.2)) +
            promoForFmt;

          if (calculatedFmtPlays < 0) calculatedFmtPlays = 0;

          let isRemoved = false;
          if (fmtWeeks >= 30) {
            isRemoved = true;
          } else if (fmt === "christmas" && newDate.week > 2 && newDate.week < 40) {
            isRemoved = true;
          } else if (fmtWeeks >= 2 && calculatedFmtPlays < 50 && formatMultiplier < 0.5) {
            isRemoved = true;
          } else if (fmtWeeks >= 6 && calculatedFmtPlays < 100) {
            isRemoved = true;
          } else if (artistData.isBlacklistedByLabel) {
            isRemoved = true;
          }

          if (!isRemoved) {
            // Expected value of (Math.random() * 1200 + 2200) is 2800
            const rawImpr = calculatedFmtPlays * 2800;
            rPlays += calculatedFmtPlays;
            rImpressions += Math.min(maxFmtImpressions, rawImpr);
          }
        }
      }
    } else {
      const songActivity = song.targetActivity || song.weeklyStreams || 0;
      if (song.weeklyStreams > 1_000_000 || songActivity > 1_000_000 || chartFormulaYear < 2010) {
        const g = (song.genre || "").toLowerCase();
        const isHolidaySeason = newDate.week > 40 || newDate.week < 2;

        let possibleFormats: string[] = [];
        if (g.includes("holiday") || g.includes("christmas")) {
          if (isHolidaySeason) possibleFormats = ["christmas", "ac", "classic_hits"];
        } else if (g.includes("country")) {
          possibleFormats = ["country", "hot_ac", "adult_hits"];
        } else if (g.includes("hip hop") || g.includes("rap")) {
          possibleFormats = ["urban", "rhythmic", "chr"];
        } else if (g.includes("r&b")) {
          possibleFormats = ["urban_ac", "urban", "rhythmic", "ac"];
        } else if (g.includes("rock") || g.includes("metal")) {
          possibleFormats = ["alt_rock", "active_rock", "classic_rock", "aaa"];
        } else if (g.includes("indie") || g.includes("folk")) {
          possibleFormats = ["aaa", "alt_rock", "hot_ac", "ac"];
        } else if (g.includes("latin") || g.includes("reggaeton")) {
          possibleFormats = ["latin", "chr", "rhythmic"];
        } else if (g.includes("electronic") || g.includes("dance")) {
          possibleFormats = ["chr", "rhythmic", "alt_rock"];
        } else if (g.includes("k-pop") || g.includes("kpop") || g.includes("afrobeats") || g.includes("afrobeat")) {
          possibleFormats = ["chr", "rhythmic"];
        } else {
          possibleFormats = ["chr", "hot_ac", "ac", "adult_hits"];
        }

        if (possibleFormats.length === 0) possibleFormats = ["chr"];

        const countToPick = Math.min(
          possibleFormats.length,
          songActivity > 15_000_000 ? 3 : songActivity > 5_000_000 ? 2 : 1,
        );
        const isSuperstarArtist = activeSuperstarHitIds.has(song.uniqueId);

        let npcFormats = possibleFormats.slice(0, countToPick);
        if (isSuperstarArtist) {
          if (g.includes("country")) {
            npcFormats = ["country", "hot_ac", "chr", "adult_hits"];
          } else if (g.includes("hip hop") || g.includes("rap")) {
            npcFormats = ["urban", "rhythmic", "chr", "hot_ac"];
          } else {
            npcFormats = ["chr", "hot_ac", "ac", "adult_hits", "country"];
          }
        }

        const streamOrDemand =
          chartFormulaYear < 2008 || song.weeklyStreams === 0 ? songActivity : song.weeklyStreams;
        let targetPlays = Math.floor(
          (chartFormulaYear < 2010 ? streamOrDemand * 0.00018 : streamOrDemand * 0.0025) *
            radioEraBoost,
        );
        if (isSuperstarArtist) {
          targetPlays = Math.max(targetPlays, 26_000);
        } else if (targetPlays > maxPlaysForRank) {
          targetPlays = maxPlaysForRank;
        }

        const npcWeights = calculateMultiFormatWeights(song.genre || "", npcFormats);
        const avgImprPerPlay = chartFormulaYear < 2010 ? 4100 : 2800;

        npcFormats.forEach((fmt) => {
          const share = npcWeights[fmt] || 1 / npcFormats.length;
          const maxFmtImpressions = getFormatMaxImpressions(fmt);
          const fmtPlays = Math.floor(targetPlays * share);
          const rawImpr = fmtPlays * avgImprPerPlay;
          rPlays += fmtPlays;
          rImpressions += Math.min(maxFmtImpressions, rawImpr);
        });

        if (isSuperstarArtist) {
          rImpressions = Math.max(rImpressions, 125_000_000);
        }
      }
    }

    return {
      ...song,
      radioPlays: rPlays,
      radioImpressions: rImpressions,
    };
  });

  // Sales, YouTube (2010-2018), Points (mirroring lines 12314-12535)
  const eraConfigTemp = getEraConfiguration(chartFormulaYear);
  const formula = eraConfigTemp.billboardFormula || getBillboardFormula(chartFormulaYear);

  const scoredContenders = contendersWithRadio.map((song) => {
    const hash = song.uniqueId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const divisor = 750 + (hash % 250);

    let boost = 1;
    let additionalItunesSales = 0;
    let additionalPhysicalSales = 0;
    let additionalRingtoneSales = 0;

    if (song.isPlayerSong && song.songId) {
      const info = songToArtistMap.get(song.songId);
      if (info) {
        const { artistData: aData, song: s } = info;
        const currentWeekAbs = newDate.year * 52 + newDate.week;
        const pushWeek = aData.lastPushToItunesWeek;

        if (
          aData.coachella?.setlist?.includes(s.id) &&
          aData.coachella.year === newDate.year &&
          (newDate.week === 15 || newDate.week === 16)
        ) {
          boost *= 1.1;
        }
        if (aData.lastPushedSongId === song.songId && pushWeek && currentWeekAbs - pushWeek <= 1) {
          boost = 7.5; // expected midpoint of 5 + Math.random() * 5
        }
        if (s.itunesPrice === "$0.69") boost *= 2.5;
        else if (s.itunesPrice === "$0.99") boost *= 1.5;
        else if (s.itunesPrice === "$1.29") boost *= 0.9;

        if (s.itunesVersions) {
          s.itunesVersions.forEach(() => {
            const verBoost = boost * 1.05; // expected midpoint of 0.8..1.3
            let vSales = Math.floor((song.weeklyStreams / divisor) * verBoost * 0.8);
            if (vSales === 0 && song.weeklyStreams > 1000) vSales = 35;
            additionalItunesSales += vSales;
          });
        }

        if (aData.merch) {
          const songMerch = aData.merch.filter((m) => {
            if (m.releaseId) {
              if (m.releaseId === song.songId) return true;
              const release = aData.releases?.find((r) => r.id === m.releaseId);
              if (release?.songIds?.includes(song.songId!)) return true;
            }
            if (m.bonusSongIds?.includes(song.songId!)) return true;
            return false;
          });
          songMerch.forEach((item) => {
            const weeklyUnits = item._actualWeeklySales || 0;
            if (item.type === "Ringtone") {
              additionalRingtoneSales += weeklyUnits;
            } else if (item.type === "CD" || item.type === "Vinyl" || item.type === "Cassette") {
              additionalPhysicalSales += weeklyUnits;
            }
          });
        }
      }
    }

    let songDigitalSales = 0;
    let songPhysicalSales = additionalPhysicalSales;
    const totalSalesWeight = formula.digital + formula.physical || 1;
    const digFrac = formula.digital / totalSalesWeight;
    const physFrac = formula.physical / totalSalesWeight;

    if (song.isPlayerSong) {
      const playerBaseSales = song.weeklySales || 0;
      if (chartFormulaYear < 2000) {
        songPhysicalSales = playerBaseSales + additionalPhysicalSales;
        songDigitalSales = additionalRingtoneSales;
      } else if (chartFormulaYear < 2010) {
        songDigitalSales =
          Math.floor(playerBaseSales * digFrac) + additionalItunesSales + additionalRingtoneSales;
        songPhysicalSales = Math.floor(playerBaseSales * physFrac) + additionalPhysicalSales;
      } else {
        const baseSales = Math.floor(song.weeklyStreams / divisor) * boost;
        songDigitalSales =
          Math.floor(baseSales * digFrac) + additionalItunesSales + additionalRingtoneSales;
        songPhysicalSales = Math.floor(baseSales * physFrac) + additionalPhysicalSales;
      }
    } else {
      if (chartFormulaYear < 2000) {
        songPhysicalSales = song.npcPhysicalSales || Math.floor((song.targetActivity || 5_000_000) / 240);
        songDigitalSales = 0;
      } else if (chartFormulaYear < 2010) {
        songDigitalSales = song.npcDigitalSales || Math.floor((song.targetActivity || 5_000_000) / 200);
        songPhysicalSales = song.npcPhysicalSales || Math.floor((song.targetActivity || 5_000_000) / 650);
      } else {
        const baseSales = Math.floor(song.weeklyStreams / divisor) * boost;
        songDigitalSales = Math.floor(baseSales * digFrac);
        songPhysicalSales = Math.floor(baseSales * physFrac);
      }
    }

    // YouTube views count as streams from 2010 until 2018
    let youtubeStreamViews = 0;
    if (chartFormulaYear >= 2010 && chartFormulaYear <= 2018) {
      if (song.isPlayerSong && song.songId) {
        const info = songToArtistMap.get(song.songId);
        const aData = info?.artistData;
        const s = info?.song;
        if (aData?.videos) {
          const songVids = aData.videos.filter((v) => v.songId === song.songId && !v.isMtv);
          youtubeStreamViews += songVids.reduce((sum, v) => {
            if ((v.lastWeekViews || 0) > 0) return sum + (v.lastWeekViews || 0);
            const relWeekAbs =
              (v.releaseDate?.year || newDate.year) * 52 + (v.releaseDate?.week || newDate.week);
            const currAbs = newDate.year * 52 + newDate.week;
            if (relWeekAbs > currAbs) return sum;
            const est = calculateYouTubeViews({
              subscribers: aData.youtubeSubscribers || 0,
              popularity: aData.popularity || 10,
              isFirstWeek: currAbs - relWeekAbs <= 1 || !v.firstWeekViews,
              videoAgeWeeks: Math.max(1, currAbs - relWeekAbs),
              payolaMultiplier: 1.0,
              genre: s?.genre || aData.genre || "Pop",
              subgenre: s?.subgenre || "",
              artistGenre: aData.genre || "",
              year: newDate.year,
              videoType: v.type,
              songQuality: s?.quality || 80,
              songHype: aData.hype || 50,
              difficulty,
              pitchforkBoost: !!s?.pitchforkBoost,
              interviewBoost: !!s?.interviewBoost,
              applyVariance: false,
            });
            return sum + est;
          }, 0);
        }
      } else if (!song.isPlayerSong) {
        const isKPop =
          song.genre === "K-Pop" ||
          [
            "B.T.Z",
            "BLAKPYNK",
            "NuJeanz",
            "Strei Kidz",
            "TWYCE",
            "SEVENTENE",
            "LE SERAFEEM",
            "(J)I-DULL",
            "Jungcook",
            "Jenee",
            "Leesah",
            "ayspa",
          ].includes(song.artist);
        youtubeStreamViews = Math.floor(song.weeklyStreams * (isKPop ? 0.6 : 0.3));
      }
    }

    const effectiveWeeklyStreams = song.weeklyStreams + youtubeStreamViews;

    const streamPoints =
      formula.streaming > 0 && song.isAvailableOnStreaming
        ? effectiveWeeklyStreams * 0.5 * formula.streaming
        : 0;
    const radioImpressionsCount =
      song.radioImpressions || (song.radioPlays ? song.radioPlays * 2800 : 0);
    const radioPoints = radioImpressionsCount * 0.25 * formula.radio;
    const digitalPoints = songDigitalSales * 60 * formula.digital;
    const physicalPoints = songPhysicalSales * 60 * formula.physical;

    const isSuperstar = activeSuperstarHitIds.has(song.uniqueId);
    if (isSuperstar && !song.isPlayerSong) {
      if (chartFormulaYear < 2000) {
        songPhysicalSales += 65_000;
      } else if (chartFormulaYear < 2010) {
        songDigitalSales += 62_500;
        songPhysicalSales += 25_000;
      } else {
        songDigitalSales += 55_000;
        songPhysicalSales += 27_500;
      }
    }

    const rawPoints = streamPoints + radioPoints + digitalPoints + physicalPoints;
    let points = rawPoints * 0.00001;

    if (isSuperstar && !song.isPlayerSong) {
      const hist = chartHistory[song.uniqueId];
      const isDebut = !hist || hist.weeksOnChart === 0;
      const weeksAtNo1 = hist?.weeksAtNo1 || 0;
      const weeksOnChart = hist?.weeksOnChart || 0;

      if (isDebut) {
        points = Math.max(points, 595);
      } else if (weeksAtNo1 >= 1 && weeksAtNo1 < 7) {
        points = Math.max(points, 540);
      } else if (weeksOnChart < 8) {
        points = Math.max(points, 480);
      }
    }

    return {
      ...song,
      effectiveWeeklyStreams,
      sales: songDigitalSales + songPhysicalSales,
      radioImpressionsCount,
      hot100Points: points,
    };
  });

  scoredContenders.sort((a, b) => b.hot100Points - a.hot100Points);

  // Billboard Recurrent Rules (matching lines 12543-12565)
  const eligible: typeof scoredContenders = [];
  for (const song of scoredContenders) {
    const history = chartHistory[song.uniqueId];
    const nextRank = eligible.length + 1;
    if (nextRank <= 100) {
      if (history && history.weeksOnChart >= 52 && nextRank > 25) {
        continue;
      }
      if (history && history.weeksOnChart >= 20 && nextRank > 50) {
        continue;
      }
    }
    eligible.push(song);
  }

  const limit = options.limit ?? 100;
  return eligible.slice(0, limit).map((s, idx) => {
    const prevEntry = currentBillboard.find((entry) => entry.uniqueId === s.uniqueId);
    return {
      rank: idx + 1,
      uniqueId: s.uniqueId,
      songId: s.songId,
      artistId: s.artistId,
      title: s.title,
      artist: s.artist,
      coverArt: s.coverArt,
      isPlayerSong: s.isPlayerSong,
      weeklyStreams: s.effectiveWeeklyStreams,
      sales: s.sales,
      radioPlays: s.radioPlays,
      radioImpressions: s.radioImpressionsCount,
      points: Math.round(s.hot100Points),
      lastRank: prevEntry?.rank ?? null,
      previousWeeksOnChart: chartHistory[s.uniqueId]?.weeksOnChart || 0,
    };
  });
}

export function formatTalkOfTheChartsTweet(params: {
  prediction: Hot100PredictionEntry;
  artistHandle: string;
  year: number;
  forceRadioMomentum?: boolean;
}): string | null {
  const { prediction, artistHandle, year, forceRadioMomentum = false } = params;
  const mStreams = (prediction.weeklyStreams / 1_000_000).toFixed(1);
  const mRadio = (prediction.radioImpressions / 1_000_000).toFixed(1);
  const eSales = Math.round(prediction.sales).toLocaleString();

  const statsText =
    year >= 2010
      ? `${mStreams}M streams, ${eSales} sales, and ${mRadio}M radio`
      : `${eSales} sales and ${mRadio}M radio`;

  if (prediction.rank > 125) {
    if (forceRadioMomentum) {
      return `"${prediction.title}" by @${artistHandle} is gaining radio momentum (${mRadio}M radio, ${eSales} sales) as it pushes toward the Heat 100.`;
    }
    return null;
  }

  if (prediction.rank > 100) {
    return `"${prediction.title}" by @${artistHandle} is challenging to enter the Heat 100 (projected #${prediction.rank}) with ${statsText}.`;
  }

  const prevRank = prediction.lastRank;
  const isReEntry = prevRank === null && prediction.previousWeeksOnChart > 0;
  const isDebut = prevRank === null && prediction.previousWeeksOnChart === 0;

  if (isReEntry) {
    return `"${prediction.title}" by @${artistHandle} is predicted to re-enter at #${prediction.rank} on the Heat 100 with ${statsText}.`;
  }

  let actionWord = "hold";
  if (isDebut) {
    actionWord = "debut";
  } else if (prevRank !== null) {
    if (prediction.rank < prevRank) actionWord = "rise";
    else if (prediction.rank > prevRank) actionWord = "drop";
    else actionWord = "hold";
  }

  return `"${prediction.title}" by @${artistHandle} is predicted to ${actionWord} at #${prediction.rank} on the Heat 100 with ${statsText}.`;
}
