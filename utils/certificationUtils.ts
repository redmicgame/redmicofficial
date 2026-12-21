import { MerchProduct, Release, Song } from '../types';

export interface CertTierInfo {
  currentCert: string | null;
  nextCert: string;
  currentUnits: number;
  currentTierMin: number;
  nextTierTarget: number;
  unitsNeeded: number;
  progressPercent: number;
  isEligibleForNewCert: boolean;
  earnedCert: string | null;
  unitLabel: 'Units' | 'Streams';
}

export const getCertWeight = (certStr?: string | null): number => {
  if (!certStr) return 0;
  if (certStr.includes('Diamond')) {
    const match = certStr.match(/(\d+)x/i);
    return 10_000_000 * (match ? parseInt(match[1], 10) : 1);
  }
  if (certStr.includes('Platinum')) {
    const match = certStr.match(/(\d+)x/i);
    return 1_000_000 * (match ? parseInt(match[1], 10) : 1);
  }
  if (certStr.includes('Gold')) return 500_000;
  return 0;
};

export const formatCertification = (
  cert: { level: string; multiplier: number } | null,
): string | null => {
  if (!cert) return null;
  if (cert.multiplier > 1 && cert.level !== 'Gold') {
    return `${cert.multiplier}x ${cert.level}`;
  }
  return cert.level;
};

export const getUnitCertification = (
  units: number,
): { level: string; multiplier: number } | null => {
  const DIAMOND = 10_000_000;
  const PLATINUM = 1_000_000;
  const GOLD = 500_000;

  if (units >= DIAMOND) {
    return { level: 'Diamond', multiplier: Math.floor(units / DIAMOND) };
  }
  if (units >= PLATINUM) {
    return { level: 'Platinum', multiplier: Math.floor(units / PLATINUM) };
  }
  if (units >= GOLD) {
    return { level: 'Gold', multiplier: 1 };
  }
  return null;
};

export const getStreamCertification = (
  streams: number,
): { level: string; multiplier: number } | null => {
  const DIAMOND = 1_200_000_000;
  const PLATINUM = 100_000_000;
  const GOLD = 60_000_000;

  if (streams >= DIAMOND) {
    return { level: 'Diamond', multiplier: Math.floor(streams / DIAMOND) };
  }
  if (streams >= PLATINUM) {
    return { level: 'Platinum', multiplier: Math.floor(streams / PLATINUM) };
  }
  if (streams >= GOLD) {
    return { level: 'Gold', multiplier: 1 };
  }
  return null;
};

export const getSongMerchUnits = (
  song: Song,
  releases: Release[] = [],
  merch: MerchProduct[] = [],
): number => {
  if (!merch || merch.length === 0) return 0;
  const matchingReleaseIds = new Set<string>();
  if (song.releaseId) {
    const directRel = releases.find((r) => r.id === song.releaseId);
    if (!directRel || directRel.type === 'Single') {
      matchingReleaseIds.add(song.releaseId);
    }
  }
  releases.forEach((r) => {
    if (r.type === 'Single' && (r.songIds || []).includes(song.id)) {
      matchingReleaseIds.add(r.id);
    }
  });
  if (matchingReleaseIds.size === 0) return 0;
  return merch
    .filter((m) => matchingReleaseIds.has(m.releaseId))
    .reduce((sum, m) => sum + (m.unitsSold || 0), 0);
};

export const calculateSongUnits = (song: Song, merchUnits: number = 0): number => {
  const streams = Math.max(0, song.streams || 0);
  const sales = Math.max(0, song.sales || 0);
  return sales + Math.max(0, merchUnits) + Math.floor(streams / 120);
};

export const getSongCertification = (
  streams: number,
  sales: number = 0,
  merchUnits: number = 0,
): { level: string; multiplier: number } | null => {
  const totalUnits =
    Math.max(0, sales) + Math.max(0, merchUnits) + Math.floor(Math.max(0, streams) / 120);
  const unitCert = getUnitCertification(totalUnits);
  const streamCert = getStreamCertification(Math.max(0, streams));

  const unitWeight = getCertWeight(formatCertification(unitCert));
  const streamWeight = getCertWeight(formatCertification(streamCert));

  if (unitWeight === 0 && streamWeight === 0) return null;
  return unitWeight >= streamWeight ? unitCert : streamCert;
};

export const getSongEffectiveCertUnits = (
  song: Song,
  merchUnits: number = 0,
): number => {
  const totalUnits = calculateSongUnits(song, merchUnits);
  const streams = Math.max(0, song.streams || 0);
  let streamEquivTierUnits = 0;
  if (streams >= 1_200_000_000) {
    streamEquivTierUnits = Math.floor(streams / 1_200_000_000) * 10_000_000;
  } else if (streams >= 100_000_000) {
    streamEquivTierUnits = Math.floor(streams / 100_000_000) * 1_000_000;
  } else if (streams >= 60_000_000) {
    streamEquivTierUnits = 500_000;
  }
  const recordedWeight = getCertWeight(song.lastCertification);
  return Math.max(totalUnits, streamEquivTierUnits, recordedWeight);
};

export const getAlbumCertification = (
  units: number,
): { level: string; multiplier: number } | null => {
  return getUnitCertification(units);
};

export const getSongCertInfo = (
  song: Song,
  options?: { merchUnits?: number; isStreamingEra?: boolean },
): CertTierInfo => {
  const streams = Math.max(0, song.streams || 0);
  const merchUnits = Math.max(0, options?.merchUnits || 0);
  const pureSales = Math.max(0, song.sales || 0) + merchUnits;
  const totalUnits = pureSales + Math.floor(streams / 120);
  const lastCert = song.lastCertification || null;

  const isNonStreamingSong =
    options?.isStreamingEra === false ||
    song.isAvailableOnStreaming === false ||
    (song.isExclusive && song.exclusiveTo === 'iTunes') ||
    (song.exclusivePlatforms?.includes('iTunes') && !song.exclusivePlatforms?.includes('Spotify'));

  const currentEarnedCertObj = getSongCertification(streams, song.sales || 0, merchUnits);
  const earnedCert = formatCertification(currentEarnedCertObj);
  const unitCert = formatCertification(getUnitCertification(totalUnits));
  const streamCert = formatCertification(getStreamCertification(streams));
  const unitWeight = getCertWeight(unitCert);
  const streamWeight = getCertWeight(streamCert);

  // Display in Units in non-streaming eras / iTunes-only releases, when no streams exist,
  // or when unit certification / pure sales are the primary driver of certification progress.
  const useUnitsDisplay =
    isNonStreamingSong ||
    streams === 0 ||
    unitWeight > streamWeight ||
    (pureSales > 0 && pureSales * 120 >= streams);

  let currentCert = lastCert || earnedCert;
  let nextCert = 'Gold';
  let currentTierMin = 0;
  let nextTierTarget = useUnitsDisplay ? 500_000 : 60_000_000;
  const currentUnits = useUnitsDisplay ? totalUnits : streams;
  const unitLabel: 'Units' | 'Streams' = useUnitsDisplay ? 'Units' : 'Streams';

  if (useUnitsDisplay) {
    const GOLD = 500_000;
    const PLATINUM = 1_000_000;
    const DIAMOND = 10_000_000;

    if (totalUnits < GOLD) {
      currentCert = lastCert || earnedCert;
      nextCert = 'Gold';
      currentTierMin = 0;
      nextTierTarget = GOLD;
    } else if (totalUnits < PLATINUM) {
      currentCert = 'Gold';
      nextCert = 'Platinum';
      currentTierMin = GOLD;
      nextTierTarget = PLATINUM;
    } else if (totalUnits < DIAMOND) {
      const mult = Math.floor(totalUnits / PLATINUM);
      currentCert = mult === 1 ? 'Platinum' : `${mult}x Platinum`;
      const nextMult = mult + 1;
      if (nextMult * PLATINUM >= DIAMOND) {
        nextCert = 'Diamond';
        nextTierTarget = DIAMOND;
      } else {
        nextCert = `${nextMult}x Platinum`;
        nextTierTarget = nextMult * PLATINUM;
      }
      currentTierMin = mult * PLATINUM;
    } else {
      const mult = Math.floor(totalUnits / DIAMOND);
      currentCert = mult === 1 ? 'Diamond' : `${mult}x Diamond`;
      const nextMult = mult + 1;
      nextCert = `${nextMult}x Diamond`;
      currentTierMin = mult * DIAMOND;
      nextTierTarget = nextMult * DIAMOND;
    }
  } else {
    const GOLD = 60_000_000;
    const PLATINUM = 100_000_000;
    const DIAMOND = 1_200_000_000;

    if (streams < GOLD) {
      currentCert = lastCert || earnedCert;
      nextCert = 'Gold';
      currentTierMin = 0;
      nextTierTarget = GOLD;
    } else if (streams < PLATINUM) {
      currentCert = 'Gold';
      nextCert = 'Platinum';
      currentTierMin = GOLD;
      nextTierTarget = PLATINUM;
    } else if (streams < DIAMOND) {
      const mult = Math.floor(streams / PLATINUM);
      currentCert = mult === 1 ? 'Platinum' : `${mult}x Platinum`;
      const nextMult = mult + 1;
      if (nextMult * PLATINUM >= DIAMOND) {
        nextCert = 'Diamond';
        nextTierTarget = DIAMOND;
      } else {
        nextCert = `${nextMult}x Platinum`;
        nextTierTarget = nextMult * PLATINUM;
      }
      currentTierMin = mult * PLATINUM;
    } else {
      const mult = Math.floor(streams / DIAMOND);
      currentCert = mult === 1 ? 'Diamond' : `${mult}x Diamond`;
      const nextMult = mult + 1;
      nextCert = `${nextMult}x Diamond`;
      currentTierMin = mult * DIAMOND;
      nextTierTarget = nextMult * DIAMOND;
    }
  }

  const unitsNeeded = Math.max(0, nextTierTarget - currentUnits);
  const span = Math.max(1, nextTierTarget - currentTierMin);
  const progressPercent = Math.min(
    100,
    Math.max(0, ((currentUnits - currentTierMin) / span) * 100),
  );
  const isEligibleForNewCert = Boolean(
    earnedCert && getCertWeight(earnedCert) > getCertWeight(lastCert),
  );

  return {
    currentCert,
    nextCert,
    currentUnits,
    currentTierMin,
    nextTierTarget,
    unitsNeeded,
    progressPercent,
    isEligibleForNewCert,
    earnedCert,
    unitLabel,
  };
};

export const calculateAlbumUnits = (
  release: Release,
  songs: Song[],
  allReleases?: Release[],
  merch?: MerchProduct[],
): number => {
  const deluxeVersion = allReleases?.find((r) => r.standardEditionId === release.id);
  const uniqueSongIds = Array.from(
    new Set([...(release.songIds || []), ...(deluxeVersion?.songIds || [])]),
  );

  const songMap = new Map(songs.map((s) => [s.id, s]));
  let totalStreams = 0;
  let rawSingleSales = 0;

  uniqueSongIds.forEach((songId) => {
    const song = songMap.get(songId);
    if (song) {
      totalStreams += Math.max(0, song.streams || 0);
      rawSingleSales += Math.max(0, song.sales || 0);
    }
  });

  const merchUnits = merch
    ? merch
        .filter(
          (m) =>
            m.releaseId === release.id ||
            (deluxeVersion ? m.releaseId === deluxeVersion.id : false),
        )
        .reduce((sum, m) => sum + (m.unitsSold || 0), 0)
    : 0;

  const recordedReleaseSales =
    Math.max(0, release.sales || 0) + Math.max(0, deluxeVersion?.sales || 0);
  const effectiveReleaseSales = Math.max(recordedReleaseSales, merchUnits);

  const trackEquivalentAlbumSales = Math.floor(Math.max(0, rawSingleSales) * 0.1);
  return Math.floor(totalStreams / 1500) + trackEquivalentAlbumSales + effectiveReleaseSales;
};

export const getAlbumCertInfo = (
  release: Release,
  songs: Song[],
  options?: { allReleases?: Release[]; merch?: MerchProduct[] },
): CertTierInfo => {
  const units = calculateAlbumUnits(
    release,
    songs,
    options?.allReleases,
    options?.merch,
  );
  const lastCert = release.lastCertification || null;
  const GOLD = 500_000;
  const PLATINUM = 1_000_000;
  const DIAMOND = 10_000_000;

  const currentEarnedCertObj = getAlbumCertification(units);
  const earnedCert = formatCertification(currentEarnedCertObj);

  let currentCert = lastCert || earnedCert;
  let nextCert = 'Gold';
  let currentTierMin = 0;
  let nextTierTarget = GOLD;

  if (units < GOLD) {
    currentCert = lastCert || null;
    nextCert = 'Gold';
    currentTierMin = 0;
    nextTierTarget = GOLD;
  } else if (units < PLATINUM) {
    currentCert = 'Gold';
    nextCert = 'Platinum';
    currentTierMin = GOLD;
    nextTierTarget = PLATINUM;
  } else if (units < DIAMOND) {
    const mult = Math.floor(units / PLATINUM);
    currentCert = mult === 1 ? 'Platinum' : `${mult}x Platinum`;
    const nextMult = mult + 1;
    if (nextMult * PLATINUM >= DIAMOND) {
      nextCert = 'Diamond';
      nextTierTarget = DIAMOND;
    } else {
      nextCert = `${nextMult}x Platinum`;
      nextTierTarget = nextMult * PLATINUM;
    }
    currentTierMin = mult * PLATINUM;
  } else {
    const mult = Math.floor(units / DIAMOND);
    currentCert = mult === 1 ? 'Diamond' : `${mult}x Diamond`;
    const nextMult = mult + 1;
    nextCert = `${nextMult}x Diamond`;
    currentTierMin = mult * DIAMOND;
    nextTierTarget = nextMult * DIAMOND;
  }

  const unitsNeeded = Math.max(0, nextTierTarget - units);
  const span = Math.max(1, nextTierTarget - currentTierMin);
  const progressPercent = Math.min(
    100,
    Math.max(0, ((units - currentTierMin) / span) * 100),
  );
  const isEligibleForNewCert = Boolean(
    earnedCert && getCertWeight(earnedCert) > getCertWeight(lastCert),
  );

  return {
    currentCert,
    nextCert,
    currentUnits: units,
    currentTierMin,
    nextTierTarget,
    unitsNeeded,
    progressPercent,
    isEligibleForNewCert,
    earnedCert,
    unitLabel: 'Units',
  };
};
