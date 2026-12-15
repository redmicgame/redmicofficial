import { Artist, ArtistBirthDate, ArtistData, GameDate, GameState, Group, XPost } from '../types';
import { getDateFromGameWeek } from '../components/CalendarDatePicker';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function formatBirthDate(birthDate?: ArtistBirthDate): string {
  if (!birthDate) return '';
  const monthName = MONTH_NAMES[Math.max(0, Math.min(11, (birthDate.month || 1) - 1))];
  return `${monthName} ${birthDate.day}, ${birthDate.year}`;
}

export function getOrdinalSuffix(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function computeAgeOnGameDate(
  birthDate: ArtistBirthDate | undefined,
  gameDate: GameDate,
  fallbackAge?: number
): number {
  if (!birthDate) {
    return fallbackAge ?? 18;
  }

  // In weekly mode (no day field), check as of the end of the current game week (day 7)
  // so birthdays falling during that week age the artist up cleanly on that week.
  const effectiveDay = gameDate.day !== undefined ? gameDate.day : 7;
  const cal = getDateFromGameWeek(gameDate.year, gameDate.week, effectiveDay);
  const calYear = cal.getFullYear();
  let calMonth = cal.getMonth() + 1;
  let calDay = cal.getDate();

  // Game calendar has 52 weeks (Dec 29/30 on Week 52 Day 7). Treat the final day of Week 52 as Dec 31
  // so Dec 30 / Dec 31 birthdays still age up inside that calendar year before rolling to Jan 1.
  if (gameDate.week === 52 && effectiveDay === 7 && calMonth === 12) {
    calDay = 31;
  }

  const birthdayPassed =
    calMonth > birthDate.month ||
    (calMonth === birthDate.month && calDay >= birthDate.day);

  const rawAge = calYear - birthDate.year - (birthdayPassed ? 0 : 1);
  return Math.max(0, rawAge);
}

export function ageUpArtistForStep<T extends Artist>(
  artist: T,
  prevDate: GameDate,
  nextDate: GameDate
): T {
  if (artist.birthDate) {
    const nextAge = computeAgeOnGameDate(artist.birthDate, nextDate, artist.age);
    if (nextAge !== artist.age) {
      return { ...artist, age: nextAge };
    }
    return artist;
  }

  // Legacy saves / generated members without explicit birthDate: age up when calendar year increments
  if (nextDate.year > prevDate.year) {
    const yearDelta = nextDate.year - prevDate.year;
    return { ...artist, age: (artist.age || 18) + yearDelta };
  }
  return artist;
}

export function ageUpGroupForStep(
  group: Group | null,
  prevDate: GameDate,
  nextDate: GameDate
): Group | null {
  if (!group) return null;
  let changed = false;
  const updatedMembers = group.members.map((member) => {
    const nextMember = ageUpArtistForStep(member, prevDate, nextDate);
    if (nextMember !== member) changed = true;
    return nextMember;
  });
  return changed ? { ...group, members: updatedMembers } : group;
}

export function getMediaUrl(item: any): string {
  if (!item) return '';
  if (typeof item === 'string') return item;
  if (typeof item === 'object' && typeof item.url === 'string') return item.url;
  return '';
}

export function getMediaYear(item: any): number | undefined {
  if (item && typeof item === 'object' && typeof item.year === 'number') {
    return item.year;
  }
  return undefined;
}

const formatCompactShort = (num: number): string => {
  if (!num || num <= 0) return '0';
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return `${num}`;
};

const collectArtistPhotosForPost = (artist: Artist, artistData: ArtistData): string[] => {
  const seen = new Set<string>();
  const list: string[] = [];
  const push = (url?: string) => {
    if (url && !seen.has(url)) {
      seen.add(url);
      list.push(url);
    }
  };
  push(artistData.wikipediaImageUrl);
  const gallery = [...(artistData.artistImages || [])].reverse();
  for (const item of gallery) {
    push(getMediaUrl(item));
    if (list.length >= 2) break;
  }
  push(artist.image);
  return list;
};

const buildYearAchievementsSummary = (
  artist: Artist,
  artistData: ArtistData,
  statsSourceData: ArtistData,
  gameState: GameState,
  newDate: GameDate
): string => {
  const year = newDate.year;
  const poss = artist.pronouns === 'he/him' ? 'his' : artist.pronouns === 'she/her' ? 'her' : 'their';
  const subjCap = artist.pronouns === 'he/him' ? 'He' : artist.pronouns === 'she/her' ? 'She' : 'They';

  const allSongs = (statsSourceData.songs || []).filter((s) => s.isReleased && !s.isTakenDown);
  const allReleases = (statsSourceData.releases || []).filter((r) => r.isReleased);

  const grammyWinsAll = (statsSourceData.grammyHistory || []).filter((a) => a.isWinner);
  const grammyWinsYear = grammyWinsAll.filter((a) => a.year === year);
  const grammyNomsYear = (statsSourceData.grammyHistory || []).filter((a) => a.year === year);
  const amaWinsYear = (statsSourceData.amaHistory || []).filter((a) => a.isWinner && a.year === year);
  const britWinsYear = (statsSourceData.britHistory || []).filter((a) => a.isWinner && a.year === year);
  const dadaWinsYear = (statsSourceData.dadaHistory || []).filter((a) => a.isWinner && a.year === year);
  const vmaWinsYear = (statsSourceData.vmaHistory || []).filter((a) => a.isWinner && a.year === year);
  const oscarWinsYear = (statsSourceData.oscarHistory || []).filter((a) => a.isWinner && a.year === year);
  const ggWinsYear = (statsSourceData.goldenGlobeHistory || []).filter((a) => a.isWinner && a.year === year);

  const releasesThisYear = allReleases.filter((r) => r.releaseDate?.year === year && r.type !== 'Single');
  const songsThisYear = allSongs.filter((s) => s.releaseDate?.year === year && !s.remixOfSongId);

  const hot100Hist = gameState.chartHistory || {};
  const albumHist = gameState.albumChartHistory || {};

  const yearNo1Songs = songsThisYear.filter((s) => {
    const entry = hot100Hist[s.id] || (s.uniqueId ? hot100Hist[s.uniqueId] : undefined) || hot100Hist[s.title];
    return entry && entry.peak === 1;
  });
  const yearTop10Songs = songsThisYear.filter((s) => {
    const entry = hot100Hist[s.id] || (s.uniqueId ? hot100Hist[s.uniqueId] : undefined) || hot100Hist[s.title];
    return entry && entry.peak <= 10;
  });
  const yearNo1Albums = releasesThisYear.filter((r) => {
    const entry = albumHist[r.id] || (r.uniqueId ? albumHist[r.uniqueId] : undefined) || albumHist[r.title];
    return entry && entry.peak === 1;
  });

  const certsThisYear: string[] = [];
  allSongs.forEach((s) => {
    (s.certifications || []).forEach((c) => {
      if (c.date?.year === year) certsThisYear.push(`${c.level} ("${s.title}")`);
    });
  });
  allReleases.forEach((r) => {
    (r.certifications || []).forEach((c) => {
      if (c.date?.year === year) certsThisYear.push(`${c.level} (${r.title})`);
    });
  });

  const videosThisYear = (statsSourceData.videos || []).filter(
    (v) => v.releaseDate?.year === year && (v.type === 'Music Video' || v.type === 'Lyric Video' || v.type === 'Visualizer')
  );
  const activeOrFinishedTours = (statsSourceData.tours || []).filter((t) => t.status === 'active' || t.status === 'finished');
  const actingThisYear = (statsSourceData.actingRoles || []).filter((r) => r.year === year);
  const businessesThisYear = (statsSourceData.businesses || []).filter((b) => b.createdAt?.year === year);

  const adjectives: string[] = [];
  if (grammyWinsAll.length > 0) adjectives.push('Gramay-winning');
  else if (yearNo1Songs.length > 0 || yearNo1Albums.length > 0) adjectives.push('chart-topping');
  const hasRapGenre = allSongs.some((s) => (s.genre || '').toLowerCase().includes('rap') || (s.genre || '').toLowerCase().includes('hip'));
  const roleWord = hasRapGenre && !allSongs.some((s) => (s.genre || '').toLowerCase().includes('pop')) ? 'rapper' : 'singer and songwriter';
  const descriptor = adjectives.length > 0 ? `The ${adjectives.join(' ')} ${roleWord}` : `The acclaimed ${roleWord}`;

  const achievementsThisYear: string[] = [];

  if (releasesThisYear.length > 0) {
    const firstProj = releasesThisYear[0];
    if (yearNo1Albums.length > 0) {
      achievementsThisYear.push(
        `released ${releasesThisYear.length === 1 ? `the #1 album "${firstProj.title}"` : `${releasesThisYear.length} projects led by #1 "${yearNo1Albums[0].title}"`}`
      );
    } else {
      achievementsThisYear.push(
        `released ${releasesThisYear.length === 1 ? `"${firstProj.title}"` : `${releasesThisYear.length} projects including "${firstProj.title}"`}`
      );
    }
  }

  if (yearNo1Songs.length > 0) {
    achievementsThisYear.push(
      `scored ${yearNo1Songs.length === 1 ? `a #1 Heat 100 hit with "${yearNo1Songs[0].title}"` : `${yearNo1Songs.length} #1 Heat 100 hits`}`
    );
  } else if (yearTop10Songs.length > 0) {
    achievementsThisYear.push(
      `landed ${yearTop10Songs.length === 1 ? `a Top 10 hit with "${yearTop10Songs[0].title}"` : `${yearTop10Songs.length} Top 10 singles on the Heat 100`}`
    );
  } else if (songsThisYear.length > 0) {
    const topYearSong = [...songsThisYear].sort((a, b) => (b.streams || 0) - (a.streams || 0))[0];
    achievementsThisYear.push(`dropped "${topYearSong.title}" (${formatCompactShort(topYearSong.streams || 0)} streams)`);
  }

  const awardBullets: string[] = [];
  if (grammyWinsYear.length > 0) awardBullets.push(`${grammyWinsYear.length} Gramay ${grammyWinsYear.length === 1 ? 'Award' : 'Awards'}`);
  else if (grammyNomsYear.length > 0) awardBullets.push(`${grammyNomsYear.length} Gramay ${grammyNomsYear.length === 1 ? 'nomination' : 'nominations'}`);
  if (dadaWinsYear.length > 0) awardBullets.push(`${dadaWinsYear.length} DADA ${dadaWinsYear.length === 1 ? 'Award' : 'Awards'}`);
  if (amaWinsYear.length > 0) awardBullets.push(`${amaWinsYear.length} AMA${amaWinsYear.length > 1 ? 's' : ''}`);
  if (britWinsYear.length > 0) awardBullets.push(`${britWinsYear.length} BRIT ${britWinsYear.length === 1 ? 'Award' : 'Awards'}`);
  if (vmaWinsYear.length > 0) awardBullets.push(`${vmaWinsYear.length} VMA${vmaWinsYear.length > 1 ? 's' : ''}`);
  if (oscarWinsYear.length > 0) awardBullets.push(`${oscarWinsYear.length} Racar${oscarWinsYear.length > 1 ? 's' : ''}`);
  if (ggWinsYear.length > 0) awardBullets.push(`${ggWinsYear.length} Golden Globe${ggWinsYear.length > 1 ? 's' : ''}`);
  if (awardBullets.length > 0) {
    achievementsThisYear.push(`earned ${awardBullets.join(', ')}`);
  }

  if (certsThisYear.length > 0) {
    achievementsThisYear.push(`collected ${certsThisYear.length} new RIAA ${certsThisYear.length === 1 ? 'certification' : 'certifications'}`);
  }

  if (videosThisYear.length > 0) {
    achievementsThisYear.push(`unveiled ${videosThisYear.length} official ${videosThisYear.length === 1 ? 'music video' : 'music videos'}`);
  }

  if (actingThisYear.length > 0) {
    achievementsThisYear.push(`starred in "${actingThisYear[0].title}"`);
  }

  if (businessesThisYear.length > 0) {
    achievementsThisYear.push(`launched ${businessesThisYear[0].name}`);
  }

  const listeners = statsSourceData.monthlyListeners || artistData.monthlyListeners || 0;
  const totalStreams = allSongs.reduce((sum, s) => sum + (s.streams || 0), 0);

  let body = '';
  if (achievementsThisYear.length > 0) {
    const joined =
      achievementsThisYear.length === 1
        ? achievementsThisYear[0]
        : achievementsThisYear.length === 2
        ? `${achievementsThisYear[0]} and ${achievementsThisYear[1]}`
        : `${achievementsThisYear.slice(0, -1).join(', ')}, and ${achievementsThisYear[achievementsThisYear.length - 1]}`;
    body += `${descriptor} has had a landmark ${year}, where ${artist.name} ${joined}.`;
  } else {
    const totalAlbums = allReleases.filter((r) => r.type !== 'Single').length;
    body += `${descriptor} enters ${year} as one of music's defining figures${totalAlbums > 0 ? ` with ${totalAlbums} ${totalAlbums === 1 ? 'project' : 'projects'}` : ''} and ${formatCompactShort(totalStreams)} catalog streams.`;
  }

  const secondSentenceParts: string[] = [];
  if (activeOrFinishedTours.length > 0) {
    const topTour = [...activeOrFinishedTours].sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0))[0];
    if (topTour.ticketsSold > 0) {
      secondSentenceParts.push(`headlined "${topTour.name}" with ${formatCompactShort(topTour.ticketsSold)} tickets sold`);
    } else {
      secondSentenceParts.push(`took the "${topTour.name}" tour on the road`);
    }
  }
  if (listeners > 0) {
    secondSentenceParts.push(`currently commands ${formatCompactShort(listeners)} monthly listeners on Greenify`);
  }

  if (secondSentenceParts.length > 0) {
    body += ` ${subjCap} ${secondSentenceParts.join(' and ')} while continuing to expand ${poss} global legacy.`;
  }

  return body.trim();
};

export function buildPopBaseBirthdayPost(
  artist: Artist,
  newAge: number,
  artistData: ArtistData,
  groupData: ArtistData | undefined,
  gameState: GameState,
  newDate: GameDate
): XPost | null {
  const hasOwnStats = (artistData.songs?.length || 0) > 0 || (artistData.releases?.length || 0) > 0;
  const statsSourceData = hasOwnStats ? artistData : groupData || artistData;

  const effectivePopularity = Math.max(artistData.popularity || 0, groupData?.popularity || 0);
  if (effectivePopularity <= 50) return null;

  const publicImg = hasOwnStats
    ? (artistData.publicImage ?? 80)
    : (groupData?.publicImage ?? artistData.publicImage ?? 80);

  const photos = collectArtistPhotosForPost(artist, artistData);
  const ordinalAge = getOrdinalSuffix(newAge);

  let content = '';
  let useDualPhotos = false;

  if (publicImg <= 50) {
    content = `**${artist.name}** turned ${newAge}.`;
    useDualPhotos = false;
  } else if (publicImg < 90) {
    content = `Happy ${ordinalAge} birthday to the iconic **${artist.name}**.`;
    useDualPhotos = true;
  } else {
    const summary = buildYearAchievementsSummary(artist, artistData, statsSourceData, gameState, newDate);
    content = `Happy ${ordinalAge} birthday to the talented **${artist.name}**.\n\n${summary}`;
    useDualPhotos = true;
  }

  const likes = Math.floor((effectivePopularity * 420 + 6500) * (0.85 + Math.random() * 0.45));
  const retweets = Math.floor(likes * (0.14 + Math.random() * 0.1));
  const views = Math.floor(likes * (18 + Math.random() * 22));

  const post: XPost = {
    id: crypto.randomUUID(),
    authorId: 'popbase',
    content,
    ...(useDualPhotos && photos.length >= 2
      ? { images: [photos[0], photos[1]] }
      : photos.length > 0
      ? { image: photos[0] }
      : {}),
    likes,
    retweets,
    views,
    date: newDate,
  };

  return post;
}

export function applyBirthdayPopBaseTweets(params: {
  prevSolo: Artist | null;
  nextSolo: Artist | null;
  prevGroup: Group | null;
  nextGroup: Group | null;
  prevExtra?: Artist[];
  nextExtra?: Artist[];
  artistsData: { [id: string]: ArtistData };
  gameState: GameState;
  newDate: GameDate;
}): void {
  const {
    prevSolo,
    nextSolo,
    prevGroup,
    nextGroup,
    prevExtra,
    nextExtra,
    artistsData,
    gameState,
    newDate,
  } = params;

  const ensurePopBaseUser = (data: ArtistData) => {
    if (!data.xUsers) data.xUsers = [];
    if (!data.xUsers.some((u) => u.id === 'popbase')) {
      data.xUsers.push({
        id: 'popbase',
        name: 'Pop Base',
        username: 'PopBase',
        avatar:
          'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iIzcyOGRmYSIvPjxwYXRoIGQ9Ik0zMiA0MC4yNTdMMjEuMjUgNDRsMy43NS0zLjc0M3ptMTQtOC41MTVMNDIgMjhsLTMuNzUgMy43NDN6IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0iTTMwLjUgMzMuNUw0MCAyNGw0IDQgTDM0LjUgMzcuNSA1IDU3bDctN3oiIGZpbGw9IiNmZmYiLz48L3N2Zz4=',
        isVerified: true,
        bio: 'all things pop culture',
        followersCount: 1800000,
        followingCount: 50,
      });
    }
  };

  const handleSoloLikeArtist = (prevA: Artist | null | undefined, nextA: Artist | null | undefined) => {
    if (!prevA || !nextA || nextA.age <= prevA.age) return;
    const data = artistsData[nextA.id];
    if (!data || data.lastBirthdayTweetYear === newDate.year) return;
    const post = buildPopBaseBirthdayPost(nextA, nextA.age, data, undefined, gameState, newDate);
    data.lastBirthdayTweetYear = newDate.year;
    if (post) {
      ensurePopBaseUser(data);
      if (!data.xPosts) data.xPosts = [];
      data.xPosts.unshift(post);
    }
  };

  handleSoloLikeArtist(prevSolo, nextSolo);

  if (prevExtra && nextExtra) {
    for (const nextArt of nextExtra) {
      const prevArt = prevExtra.find((a) => a.id === nextArt.id);
      handleSoloLikeArtist(prevArt, nextArt);
    }
  }

  if (prevGroup && nextGroup) {
    const groupData = artistsData[nextGroup.id];
    for (const nextMember of nextGroup.members) {
      const prevMember = prevGroup.members.find((m) => m.id === nextMember.id);
      if (!prevMember || nextMember.age <= prevMember.age) continue;
      const memberData = artistsData[nextMember.id];
      const targetData = memberData || groupData;
      if (!targetData) continue;
      if (memberData?.lastBirthdayTweetYear === newDate.year) continue;

      const post = buildPopBaseBirthdayPost(
        nextMember,
        nextMember.age,
        memberData || groupData,
        groupData,
        gameState,
        newDate
      );
      if (memberData) {
        memberData.lastBirthdayTweetYear = newDate.year;
      }
      if (post) {
        if (memberData) {
          ensurePopBaseUser(memberData);
          if (!memberData.xPosts) memberData.xPosts = [];
          memberData.xPosts.unshift(post);
        }
        if (groupData && groupData !== memberData) {
          ensurePopBaseUser(groupData);
          if (!groupData.xPosts) groupData.xPosts = [];
          groupData.xPosts.unshift({ ...post, id: crypto.randomUUID() });
        }
      }
    }
  }
}
