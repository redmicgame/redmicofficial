import type { FestivalEventId, FestivalYearSchedule, TvShowId } from '../types';

export interface TvShowDefinition {
  id: TvShowId;
  name: string;
  shortName: string;
  network: string;
  eraLabel: string;
  hostOrTagline: string;
  description: string;
  accentGradient: string;
  badgeColor: string;
  payout: number;
  hypeGain: number;
  isActiveInYear: (year: number) => boolean;
  inactiveReason: (year: number) => string;
}

export interface FestivalEventDefinition {
  id: FestivalEventId;
  name: string;
  shortName: string;
  kind: 'radio_concert' | 'music_festival';
  eraLabel: string;
  organizer: string;
  description: string;
  stages: {
    headliner: string;
    mid: string;
    small: string;
    opener: string;
  };
  fixedWeeks?: {
    submissionWeek: number;
    selectionWeek: number;
    performanceWeek: number;
  };
  isActiveInYear: (year: number) => boolean;
  inactiveReason: (year: number) => string;
  accentGradient: string;
}

export const TV_SHOW_DEFINITIONS: TvShowDefinition[] = [
  {
    id: 'saturday_night_chaos',
    name: 'Saturday Night Chaos',
    shortName: 'SNC',
    network: 'Late-Night Sketch Comedy',
    eraLabel: '1975–Present',
    hostOrTagline: 'Live from New York, Studio 8H',
    description: 'Iconic Saturday late-night musical guest performance that catapults singles onto charts.',
    accentGradient: 'from-fuchsia-950 via-zinc-900 to-indigo-950',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
    payout: 75000,
    hypeGain: 24,
    isActiveInYear: (year: number) => year >= 1975,
    inactiveReason: (year: number) => year < 1975 ? 'Premieres in 1975' : 'Unavailable',
  },
  {
    id: 'midnight_show',
    name: 'The Midnight Show',
    shortName: 'TMS',
    network: 'National Late-Night TV',
    eraLabel: '1954–Present',
    hostOrTagline: 'America’s longest-running late-night stage',
    description: 'Classic weeknight late-night television live musical performance.',
    accentGradient: 'from-blue-950 via-zinc-900 to-slate-950',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    payout: 50000,
    hypeGain: 20,
    isActiveInYear: (year: number) => year >= 1954,
    inactiveReason: (year: number) => year < 1954 ? 'Premieres in 1954' : 'Unavailable',
  },
  {
    id: 'elena_show',
    name: 'The Elena DeGenerous Show',
    shortName: 'ELENA',
    network: 'Daytime Syndicated Talk Show',
    eraLabel: '2003–2022',
    hostOrTagline: 'Daytime television’s biggest pop stage',
    description: 'High-reach daytime talk show performance beloved by mainstream radio audiences.',
    accentGradient: 'from-sky-950 via-zinc-900 to-cyan-950',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    payout: 60000,
    hypeGain: 22,
    isActiveInYear: (year: number) => year >= 2003 && year <= 2022,
    inactiveReason: (year: number) =>
      year < 2003 ? 'Premieres in 2003' : 'Ended in 2022',
  },
  {
    id: 'good_morning_hollywood',
    name: 'Good Morning Hollywood',
    shortName: 'GMH',
    network: 'Morning Television Concert Series',
    eraLabel: '1975–Present',
    hostOrTagline: 'Live Plaza Morning Concert',
    description: 'Nationwide morning broadcast live concert boosting digital sales and family appeal.',
    accentGradient: 'from-amber-950 via-zinc-900 to-orange-950',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    payout: 55000,
    hypeGain: 18,
    isActiveInYear: (year: number) => year >= 1975,
    inactiveReason: (year: number) => year < 1975 ? 'Premieres in 1975' : 'Unavailable',
  },
  {
    id: 'ooh_prah_show',
    name: 'The Ooh-Prah Show',
    shortName: 'OOH-PRAH',
    network: 'Iconic Daytime Television',
    eraLabel: '1986–2011',
    hostOrTagline: 'Television’s most influential cultural spotlight',
    description: 'Career-defining daytime broadcast appearance generating massive album & single surges.',
    accentGradient: 'from-purple-950 via-zinc-900 to-rose-950',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    payout: 90000,
    hypeGain: 26,
    isActiveInYear: (year: number) => year >= 1986 && year <= 2011,
    inactiveReason: (year: number) =>
      year < 1986 ? 'Premieres in 1986' : 'Ended in 2011',
  },
];

export const FESTIVAL_EVENT_DEFINITIONS: FestivalEventDefinition[] = [
  {
    id: 'z100_jingle_bash',
    name: 'Z100 Jingle Bash',
    shortName: 'Z100 JB',
    kind: 'radio_concert',
    eraLabel: '1995–Present',
    organizer: 'Z100 New York',
    description: 'Madison Square Garden’s flagship holiday pop radio concert.',
    stages: {
      headliner: 'Main Arena Stage',
      mid: 'Holiday Showcase Stage',
      small: 'Radio Spotlight Stage',
      opener: 'Pre-Show Holiday Stage',
    },
    fixedWeeks: {
      submissionWeek: 50,
      selectionWeek: 51,
      performanceWeek: 52,
    },
    isActiveInYear: (year: number) => year >= 1995,
    inactiveReason: (year: number) => year < 1995 ? 'Starts in 1995' : 'Unavailable',
    accentGradient: 'from-red-900/40 via-zinc-900 to-emerald-900/30',
  },
  {
    id: 'kiis_jingle_bash',
    name: 'KIIS-FM Jingle Bash',
    shortName: 'KIIS JB',
    kind: 'radio_concert',
    eraLabel: '1995–2019, 2021–Present',
    organizer: '102.7 KIIS-FM Los Angeles',
    description: 'Los Angeles’ premier holiday hitmakers arena bash.',
    stages: {
      headliner: 'LA Forum Main Stage',
      mid: 'KIIS Village Stage',
      small: 'Coastline Hit Stage',
      opener: 'Pre-Show Warmup Stage',
    },
    fixedWeeks: {
      submissionWeek: 50,
      selectionWeek: 51,
      performanceWeek: 52,
    },
    isActiveInYear: (year: number) => (year >= 1995 && year <= 2019) || year >= 2021,
    inactiveReason: (year: number) =>
      year < 1995
        ? 'Starts in 1995'
        : year === 2020
        ? 'Hiatus in 2020'
        : 'Unavailable',
    accentGradient: 'from-rose-900/40 via-zinc-900 to-amber-900/30',
  },
  {
    id: 'wango_tangle',
    name: 'Wango Tangle',
    shortName: 'Wango',
    kind: 'music_festival',
    eraLabel: '1998–2019, 2022, 2025',
    organizer: 'KIIS-FM Wango Tangle',
    description: 'High-energy West Coast pop & hip-hop radio stadium festival.',
    stages: {
      headliner: 'Main Stadium Stage',
      mid: 'Sunset Pavilion Stage',
      small: 'Village Tent',
      opener: 'Plaza Open-Air Stage',
    },
    isActiveInYear: (year: number) =>
      (year >= 1998 && year <= 2019) || year === 2022 || year === 2025,
    inactiveReason: (year: number) => {
      if (year < 1998) return 'Starts in 1998';
      if (year === 2020 || year === 2021) return 'Returns in 2022 only';
      if (year === 2023 || year === 2024) return 'Returns once more in 2025';
      if (year >= 2026) return 'Final edition was 2025';
      return 'Inactive this year';
    },
    accentGradient: 'from-pink-900/40 via-zinc-900 to-purple-900/30',
  },
  {
    id: 'summer_slam',
    name: 'Summer Slam',
    shortName: 'Summer Slam',
    kind: 'music_festival',
    eraLabel: '1994–Present',
    organizer: 'Summer Slam Festival Group',
    description: 'Hot-weather outdoor mega-festival known for surprise hit debuts and viral sets.',
    stages: {
      headliner: 'Solaris Main Stage',
      mid: 'Boardwalk Amphitheatre',
      small: 'Oasis Stage',
      opener: 'Sunrise Tent',
    },
    isActiveInYear: (year: number) => year >= 1994,
    inactiveReason: (year: number) => year < 1994 ? 'Starts in 1994' : 'Unavailable',
    accentGradient: 'from-yellow-900/40 via-zinc-900 to-orange-900/30',
  },
  {
    id: 'rock_in_rodeo',
    name: 'Rock in Rodeo',
    shortName: 'Rock Rodeo',
    kind: 'music_festival',
    eraLabel: '1985–Present',
    organizer: 'Rock in Rodeo International',
    description: 'Legendary global stadium mega-festival drawing massive international crowds.',
    stages: {
      headliner: 'Palco Mundo Main Stage',
      mid: 'Sunset Arena Stage',
      small: 'New Wave Pavilion',
      opener: 'Supernova Stage',
    },
    isActiveInYear: (year: number) => year >= 1985,
    inactiveReason: (year: number) => year < 1985 ? 'Starts in 1985' : 'Unavailable',
    accentGradient: 'from-emerald-900/40 via-zinc-900 to-cyan-900/30',
  },
];

export const getTvShowDef = (id: TvShowId | string): TvShowDefinition | undefined =>
  TV_SHOW_DEFINITIONS.find((s) => s.id === id);

export const getFestivalEventDef = (
  id: FestivalEventId | string
): FestivalEventDefinition | undefined =>
  FESTIVAL_EVENT_DEFINITIONS.find((f) => f.id === id);

/**
 * Generates or ensures festival schedules for a given year.
 * - Z100 Jingle Bash & KIIS-FM Jingle Bash always use Weeks 50 / 51 / 52.
 * - Music festivals (Wango Tangle, Summer Slam, Rock in Rodeo) get randomized
 *   Submission / Selection / Performance weeks each year.
 */
export const ensureYearFestivalSchedules = (
  existing: Record<number, Partial<Record<FestivalEventId, FestivalYearSchedule>>> | undefined,
  year: number
): Record<number, Partial<Record<FestivalEventId, FestivalYearSchedule>>> => {
  const next: Record<number, Partial<Record<FestivalEventId, FestivalYearSchedule>>> = {
    ...(existing || {}),
  };
  const yearMap: Partial<Record<FestivalEventId, FestivalYearSchedule>> = {
    ...(next[year] || {}),
  };

  // Track used submission weeks so randomized festivals spread cleanly across the calendar
  const usedSubWeeks = new Set<number>();
  for (const key of Object.keys(yearMap) as FestivalEventId[]) {
    const sched = yearMap[key];
    if (sched && !FESTIVAL_EVENT_DEFINITIONS.find((d) => d.id === key)?.fixedWeeks) {
      usedSubWeeks.add(sched.submissionWeek);
    }
  }

  for (const def of FESTIVAL_EVENT_DEFINITIONS) {
    if (!def.isActiveInYear(year)) continue;
    if (yearMap[def.id]) continue;

    if (def.fixedWeeks) {
      yearMap[def.id] = { ...def.fixedWeeks };
      continue;
    }

    // Randomized weeks in [4..42] for submission, +2 selection, +2..3 performance (always <= 47, away from Week 50-52)
    let submissionWeek = 4 + Math.floor(Math.random() * 39);
    let attempts = 0;
    while (usedSubWeeks.has(submissionWeek) && attempts < 20) {
      submissionWeek = 4 + Math.floor(Math.random() * 39);
      attempts++;
    }
    usedSubWeeks.add(submissionWeek);

    const selectionWeek = submissionWeek + 2;
    const perfGap = Math.random() < 0.5 ? 2 : 3;
    const performanceWeek = Math.min(48, selectionWeek + perfGap);

    yearMap[def.id] = {
      submissionWeek,
      selectionWeek,
      performanceWeek,
    };
  }

  // Keep only recent + current + upcoming year to prevent multi-year save bloat
  const pruned: Record<number, Partial<Record<FestivalEventId, FestivalYearSchedule>>> = {};
  for (const yrStr of Object.keys(next)) {
    const yr = Number(yrStr);
    if (Math.abs(yr - year) <= 1) {
      pruned[yr] = next[yr];
    }
  }
  pruned[year] = yearMap;
  return pruned;
};
