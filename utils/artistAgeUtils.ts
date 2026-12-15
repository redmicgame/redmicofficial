import { Artist, ArtistBirthDate, GameDate, Group } from '../types';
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
