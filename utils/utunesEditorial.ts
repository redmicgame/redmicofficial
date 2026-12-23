import type { Artist, ArtistData, GameDate, GameState, Group, Release, Song } from '../types';

export interface UTunesReviewContent {
  preview: string;
  fullText: string;
}

const MONTH_ABBR = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatUTunesDate(date?: GameDate): string {
  if (!date || !date.year) return '2026';
  const monthIdx = Math.max(0, Math.min(11, Math.floor(((date.week || 1) - 1) / 4.34)));
  const day = Math.max(1, Math.min(28, date.day || ((date.week || 1) % 28) || 14));
  return `${MONTH_ABBR[monthIdx]} ${day}, ${date.year}`;
}

export function formatTrackDuration(seconds?: number): string {
  const safe = typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 195;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getUTunesPrice(
  id: string,
  type: 'song' | 'album' | 'video' | 'ringtone',
  trackCount = 0,
  customPrice?: string
): string {
  if (type === 'song' && customPrice) return customPrice.startsWith('$') ? customPrice : `$${customPrice}`;
  const hash = (id || 'x').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  if (type === 'video') {
    return hash % 5 === 0 ? '$1.99' : '$2.29';
  }
  if (type === 'ringtone') {
    return '$1.29';
  }
  if (type === 'song') {
    const mod = hash % 6;
    if (mod === 0) return '$0.69';
    if (mod === 1) return '$0.99';
    return '$1.29';
  }
  if (trackCount <= 1) return hash % 4 === 0 ? '$0.99' : '$1.29';
  if (trackCount <= 5) return '$4.95';
  if (trackCount <= 8) return '$7.99';
  if (trackCount <= 12) return '$9.99';
  if (trackCount <= 16) return '$10.99';
  return '$11.99';
}

export function buildDeterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getPopularityBars(seed: number, weeklyStreams = 0, peakRank = 100): number {
  if (weeklyStreams > 0) {
    if (weeklyStreams >= 15_000_000) return 10;
    if (weeklyStreams >= 8_000_000) return 9;
    if (weeklyStreams >= 4_000_000) return 8;
    if (weeklyStreams >= 2_000_000) return 7;
    if (weeklyStreams >= 1_000_000) return 6;
    if (weeklyStreams >= 500_000) return 5;
    if (weeklyStreams >= 200_000) return 4;
    if (weeklyStreams >= 80_000) return 3;
    return 2;
  }
  if (peakRank <= 5) return 9;
  if (peakRank <= 20) return 7;
  if (peakRank <= 50) return 5;
  return 2 + (seed % 5);
}

function getDebutSingleTitle(artistData?: ArtistData): string | null {
  if (!artistData?.songs?.length) return null;
  const released = artistData.songs
    .filter((s) => s.isReleased && !s.isTakenDown)
    .sort((a, b) => {
      const ya = (a.dateReleased?.year || a.releaseDate?.year || 9999) * 52 + (a.dateReleased?.week || a.releaseDate?.week || 0);
      const yb = (b.dateReleased?.year || b.releaseDate?.year || 9999) * 52 + (b.dateReleased?.week || b.releaseDate?.week || 0);
      return ya - yb;
    });
  return released[0]?.title || null;
}

function getRelationshipSentence(artistData?: ArtistData): string | null {
  const rels = artistData?.relationships || [];
  const married = rels.find((r) => r.status === 'married' && r.isPublic);
  if (married?.partnerName) {
    return `Life offstage—including marriage to ${married.partnerName}—threads directly through the project's most candid moments.`;
  }
  const engaged = rels.find((r) => r.status === 'engaged' && r.isPublic);
  if (engaged?.partnerName) {
    return `Entering a new chapter alongside fiancé ${engaged.partnerName}, the artist sounds more grounded and fearless than ever.`;
  }
  const dating = rels.find((r) => r.status === 'dating' && r.isPublic);
  if (dating?.partnerName) {
    return `Fans will inevitably read between the lines of a record written amid high-profile headlines surrounding ${dating.partnerName}.`;
  }
  return null;
}

function getKidsSentence(artistData?: ArtistData): string | null {
  const kids = artistData?.kids || [];
  if (kids.length === 0) return null;
  if (kids.length === 1) {
    const child = kids[0];
    return `Parenthood—raising ${child.name || 'their child'}—lends a new emotional urgency that wasn't heard on earlier releases.`;
  }
  const firstTwo = kids
    .slice(0, 2)
    .map((k) => k.name)
    .filter(Boolean)
    .join(' and ');
  return `Balancing global stardom with raising ${kids.length} children${firstTwo ? ` (including ${firstTwo})` : ''} gives this chapter unmistakable perspective.`;
}

function getGroupBackstorySentence(
  artist: Artist | Group | undefined,
  artistData: ArtistData | undefined,
  artistName: string
): string | null {
  const formerGroupName = artistData?.formerGroup?.name;
  if (formerGroupName) {
    return `After breaking out as a defining voice of ${formerGroupName}, ${artistName} steps firmly into the solo spotlight here with total creative command.`;
  }
  if (artist && 'members' in artist && artist.members?.length) {
    const memberNames = artist.members
      .slice(0, 3)
      .map((m) => m.name)
      .join(', ');
    return `Built on the chemistry of ${memberNames}${artist.members.length > 3 ? ' and company' : ''}, ${artistName} sharpen the group dynamic into their sharpest statement yet.`;
  }
  if (artistData?.group?.name && artistData.group.name !== artistName) {
    return `Coming off a whirlwind run with ${artistData.group.name}, ${artistName} uses this release to carve out an unmistakable personal lane.`;
  }
  return null;
}

export function generateUTunesAlbumReview(params: {
  albumTitle: string;
  artistName: string;
  genre: string;
  year: number;
  trackCount: number;
  isPlayerAlbum: boolean;
  albumId: string;
  artist?: Artist | Group;
  artistData?: ArtistData;
  release?: Release;
  leadTrackTitle?: string;
  gameState: GameState;
}): UTunesReviewContent | null {
  const {
    albumTitle,
    artistName,
    genre,
    year,
    trackCount,
    isPlayerAlbum,
    albumId,
    artist,
    artistData,
    release,
    leadTrackTitle,
    gameState,
  } = params;

  const hash = buildDeterministicHash(`${albumId}_${albumTitle}_${artistName}`);

  // Some singles/minor releases don't have a review, keeping it authentic ("some albums may have a uTunes review")
  if (!isPlayerAlbum) {
    if (trackCount <= 1 || hash % 3 !== 0) return null;
    const npcTemplates = [
      `On ${albumTitle}, ${artistName} distills years of ${genre.toLowerCase()} instincts into a sleek ${trackCount}-track statement built for repeat listens. From the opening hook through the closing fade, every production turn feels deliberate—balancing glossy radio polish with raw late-night vulnerability.`,
      `Arriving in ${year}, ${albumTitle} captures ${artistName} at full creative confidence. Rather than chasing passing trends, the ${trackCount}-song set leans into bold ${genre.toLowerCase()} textures, punchy pacing, and sharp storytelling that rewards fans who stayed from the earliest singles.`,
      `Few releases this year feel as tightly focused as ${albumTitle}. Across ${trackCount} tracks, ${artistName} widens the sonic palette without losing the signature charisma that first sparked the buzz around their catalog—turning personal milestones into effortless crowd-pleasers.`,
    ];
    const fullText = npcTemplates[hash % npcTemplates.length];
    return {
      preview: fullText.length > 155 ? `${fullText.slice(0, 152).trim()}...` : fullText,
      fullText,
    };
  }

  // Player releases: show reviews on full albums, EPs, deluxe editions, mixtapes, and notable releases
  const isFullProject = release ? release.type !== 'Single' || trackCount >= 2 : trackCount >= 2;
  if (!isFullProject) return null;

  const isMixtapeRelease = Boolean(release && (release.isMixtape || release.type === 'Mixtape'));
  const formatNoun = isMixtapeRelease
    ? 'mixtape'
    : release?.type === 'EP'
      ? 'EP'
      : 'album';

  const sentences: string[] = [];

  // 1. Group / solo backstory or debut single backstory
  const groupLine = getGroupBackstorySentence(artist, artistData, artistName);
  const debutSingle = getDebutSingleTitle(artistData);
  const debutYear = artist?.debutYear || gameState.startYear || year;

  if (groupLine) {
    sentences.push(groupLine);
  } else if (debutSingle && debutSingle !== albumTitle) {
    sentences.push(
      `Since first turning heads with debut single "${debutSingle}" back in ${debutYear}, ${artistName} has steadily evolved into one of ${genre.toLowerCase()}'s most talked-about voices.`
    );
  } else if (isMixtapeRelease) {
    sentences.push(
      `Arriving in ${year}, the ${albumTitle} mixtape captures ${artistName} working off-script—channeling raw ${genre.toLowerCase()} instincts without the guardrails of a traditional studio album.`
    );
  } else {
    sentences.push(
      `Arriving in ${year}, ${albumTitle} marks a defining turning point in ${artistName}'s rise through the ${genre.toLowerCase()} landscape.`
    );
  }

  // 2. Career milestones / awards / label
  const grammys = artistData?.grammyHistory?.length || 0;
  const no1s = artistData?.numberOneHits || 0;
  const labelName = release?.releasingLabel?.name;

  if (grammys > 0 && no1s > 0) {
    sentences.push(
      `Fresh off ${no1s} chart-topping ${no1s === 1 ? 'hit' : 'hits'} and ${grammys} GRAMAY${grammys === 1 ? '' : 's'}, the pressure to outdo past triumphs hangs over every bar—yet ${artistName} makes this ${formatNoun} feel effortless.`
    );
  } else if (no1s > 0) {
    sentences.push(
      `With ${no1s} #1 ${no1s === 1 ? 'single' : 'singles'} already under their belt, ${artistName} pushes past expectations across this ${trackCount}-track ${formatNoun}${labelName ? ` via ${labelName}` : ''}.`
    );
  } else if (labelName && labelName !== 'Independent') {
    sentences.push(
      `Backed by ${labelName}, the ${trackCount}-track ${formatNoun} widens the lens on what ${artistName} can achieve on a major stage.`
    );
  } else if (isMixtapeRelease) {
    sentences.push(
      `Structured like a late-night tape made directly for day-one fans, this ${trackCount}-track mixtape trades glossy perfection for pure momentum.`
    );
  }

  // 3. Personal life: marriage/relationship & children
  const relLine = getRelationshipSentence(artistData);
  if (relLine) sentences.push(relLine);

  const kidsLine = getKidsSentence(artistData);
  if (kidsLine) sentences.push(kidsLine);

  // 4. Musical spotlight on lead track
  if (leadTrackTitle) {
    sentences.push(
      `Highlights like "${leadTrackTitle}" anchor the ${isMixtapeRelease ? 'mixtape' : 'tracklist'} with instant replay value, pairing sharp melodies with production crafted to linger long after the credits roll.`
    );
  } else {
    sentences.push(
      `Across all ${trackCount} tracks, ${albumTitle} balances blockbuster hooks with deeply personal reflections that feel built to stand the test of time.`
    );
  }

  const fullText = sentences.join(' ');
  const preview = fullText.length > 158 ? `${fullText.slice(0, 155).trim()}...` : fullText;
  return { preview, fullText };
}

export interface HolidayThemeItem {
  title: string;
  artist: string;
  coverArt: string;
}

export function getSeasonalHeroStyle(week: number): {
  isHoliday: boolean;
  seasonLabel: string;
  primaryBannerTitle: string;
  primaryBannerSubtitle: string;
  primaryGradient: string;
} {
  if (week >= 45 && week <= 52) {
    return {
      isHoliday: true,
      seasonLabel: 'Holiday Hits',
      primaryBannerTitle: 'HOLIDAY HITS',
      primaryBannerSubtitle: 'Seasonal classics & new festive favorites',
      primaryGradient: 'from-[#E60012] via-[#D9001B] to-[#B80015]',
    };
  }
  if (week >= 30 && week <= 35) {
    return {
      isHoliday: false,
      seasonLabel: 'Summer Anthems',
      primaryBannerTitle: 'SUMMER HITS',
      primaryBannerSubtitle: 'The biggest songs lighting up the season',
      primaryGradient: 'from-[#FF5E3A] via-[#FF2A68] to-[#C81D77]',
    };
  }
  if (week >= 36 && week <= 44) {
    return {
      isHoliday: false,
      seasonLabel: 'Fall Drops',
      primaryBannerTitle: 'NEW SEASON',
      primaryBannerSubtitle: 'Fresh albums & buzzworthy debuts',
      primaryGradient: 'from-[#4F46E5] via-[#7C3AED] to-[#DB2777]',
    };
  }
  return {
    isHoliday: false,
    seasonLabel: 'Featured Now',
    primaryBannerTitle: 'ESSENTIAL HITS',
    primaryBannerSubtitle: 'Handpicked releases on uTunes',
    primaryGradient: 'from-[#0A84FF] via-[#2563EB] to-[#7C3AED]',
  };
}
