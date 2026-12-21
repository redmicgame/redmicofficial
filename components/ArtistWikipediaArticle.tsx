import React, { useMemo, useState } from 'react';
import {
  Artist,
  ArtistData,
  ChartHistory,
  GameState,
  Group,
  Release,
  Song,
} from '../types';
import { LABELS } from '../constants';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import {
  computeAgeOnGameDate,
  formatBirthDate,
  getMediaUrl,
  getMediaYear,
} from '../utils/artistAgeUtils';
import {
  calculateAlbumUnits,
  getAlbumCertInfo,
  getSongCertInfo,
  getSongMerchUnits,
} from '../utils/certificationUtils';
import { getEraConfiguration } from '../utils/eraUtils';

interface ArtistWikipediaArticleProps {
  artist: Artist | Group;
  artistData: ArtistData;
  gameState: GameState;
  onClose: () => void;
  allPlayerArtistsAndGroups: (Artist | Group)[];
}

const formatCompact = (num: number): string => {
  if (!num || num <= 0) return '0';
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2).replace(/\.00$/, '')} billion`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')} million`;
  if (num >= 1_000) return num.toLocaleString();
  return `${num}`;
};

const formatCurrencyCompact = (num: number): string => {
  if (!num || num <= 0) return '$0';
  if (num >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(2)} billion`;
  if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)} million`;
  return `$${Math.round(num).toLocaleString()}`;
};

const getDemonym = (country?: string): string => {
  if (!country) return 'American';
  const c = country.toLowerCase();
  if (c === 'us' || c.includes('united states') || c.includes('america')) return 'American';
  if (c === 'uk' || c.includes('united kingdom') || c.includes('brit')) return 'British';
  if (c.includes('canada')) return 'Canadian';
  if (c.includes('korea')) return 'South Korean';
  if (c.includes('japan')) return 'Japanese';
  if (c.includes('asia')) return 'Asian';
  if (c.includes('latin')) return 'Latin American';
  if (c.includes('africa')) return 'African';
  return country;
};

const getRegionDisplay = (country?: string): string => {
  if (!country) return 'United States';
  if (country === 'US') return 'United States';
  if (country === 'UK') return 'United Kingdom';
  return country;
};

const getChartEntry = (
  history: ChartHistory | undefined,
  id?: string,
  uniqueId?: string,
  title?: string
) => {
  if (!history) return undefined;
  return (
    (id ? history[id] : undefined) ||
    (uniqueId ? history[uniqueId] : undefined) ||
    (title ? history[title] : undefined)
  );
};

const resolveLabelName = (labelId: string | undefined, artistData: ArtistData): string | null => {
  if (!labelId) return null;
  const custom = (artistData.customLabels || []).find((l) => l.id === labelId);
  if (custom) return custom.name;
  const std = LABELS.find((l) => l.id === labelId);
  if (std) return std.name;
  return labelId
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

export const ArtistWikipediaArticle: React.FC<ArtistWikipediaArticleProps> = ({
  artist,
  artistData,
  gameState,
  onClose,
}) => {
  const [pageTab, setPageTab] = useState<'article' | 'talk'>('article');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const openAndScrollToAchievements = () => {
    setPageTab('article');
    setExpandedSections((prev) => ({ ...prev, achievements: true }));
    setTimeout(() => {
      const el = document.getElementById('wiki-achievements-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const isGroup = artist.type === 'group' || ('members' in artist && Array.isArray((artist as Group).members));
  const soloArtist = !isGroup ? (artist as Artist) : null;
  const groupArtist = isGroup ? (artist as Group) : null;

  const pronouns = useMemo(() => {
    if (isGroup) {
      return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves', be: 'are', have: 'have' };
    }
    const p = soloArtist?.pronouns || 'they/them';
    if (p === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', refl: 'himself', be: 'is', have: 'has' };
    if (p === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', refl: 'herself', be: 'is', have: 'has' };
    return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves', be: 'is', have: 'have' };
  }, [isGroup, soloArtist?.pronouns]);

  const currentAge = useMemo(() => {
    if (!soloArtist) return undefined;
    return soloArtist.birthDate
      ? computeAgeOnGameDate(soloArtist.birthDate, gameState.date, soloArtist.age)
      : soloArtist.age;
  }, [soloArtist, gameState.date]);

  const legalName = useMemo(() => {
    if (!soloArtist) return artist.name;
    return soloArtist.legalName?.trim() || soloArtist.name;
  }, [soloArtist, artist.name]);

  const debutYear = useMemo(() => {
    const releaseYears = (artistData.releases || [])
      .filter((r) => r.isReleased && r.releaseDate?.year)
      .map((r) => r.releaseDate.year);
    const songYears = (artistData.songs || [])
      .filter((s) => s.isReleased && s.releaseDate?.year)
      .map((s) => s.releaseDate!.year);
    const explicitDebut = artist.debutYear || gameState.startYear;
    const allYears = [explicitDebut, ...releaseYears, ...songYears].filter(
      (y): y is number => typeof y === 'number' && y > 1900
    );
    return allYears.length > 0 ? Math.min(...allYears) : gameState.date.year;
  }, [artist.debutYear, artistData.releases, artistData.songs, gameState.date.year, gameState.startYear]);

  // Determine photo for Infobox + Year caption
  const infoboxPhoto = useMemo(() => {
    if (artistData.wikipediaImageUrl) {
      return {
        url: artistData.wikipediaImageUrl,
        year: artistData.wikipediaImageYear || gameState.date.year,
      };
    }
    const imgs = artistData.artistImages || [];
    if (imgs.length > 0) {
      const latest = imgs[imgs.length - 1];
      const url = getMediaUrl(latest);
      if (url) {
        return {
          url,
          year: getMediaYear(latest) || gameState.date.year,
        };
      }
    }
    return {
      url: artist.image,
      year: debutYear,
    };
  }, [artist.image, artistData.artistImages, artistData.wikipediaImageUrl, artistData.wikipediaImageYear, debutYear, gameState.date.year]);

  // Group affiliation history
  const groupAffiliation = useMemo(() => {
    if (isGroup && groupArtist) {
      return {
        currentGroupName: groupArtist.name,
        formerGroupName: null as string | null,
        members: groupArtist.members || [],
      };
    }
    const isCurrentMemberOfGameGroup =
      !!gameState.group && gameState.group.members.some((m) => m.id === artist.id);
    const currentGroupName = isCurrentMemberOfGameGroup
      ? gameState.group!.name
      : artistData.group?.name || artistData.groupInfo?.name || null;
    const formerGroupName =
      artistData.formerGroup?.name ||
      (!isCurrentMemberOfGameGroup && artistData.groupInfo?.disbanded ? artistData.groupInfo?.name : null) ||
      null;
    return {
      currentGroupName,
      formerGroupName: formerGroupName && formerGroupName !== currentGroupName ? formerGroupName : formerGroupName,
      members: [] as Artist[],
    };
  }, [artist.id, artistData.formerGroup, artistData.group, artistData.groupInfo, gameState.group, groupArtist, isGroup]);

  // Discography & Chart data
  const stats = useMemo(() => {
    const allSongs = (artistData.songs || []).filter((s) => s.isReleased && !s.isTakenDown);
    const allReleases = (artistData.releases || [])
      .filter((r) => r.isReleased)
      .sort((a, b) => (a.releaseDate.year - b.releaseDate.year) || (a.releaseDate.week - b.releaseDate.week));

    const albumsAndProjects = allReleases.filter(
      (r) => r.type !== 'Single'
    );
    const studioAlbums = allReleases.filter(
      (r) => r.type === 'Album' || r.type === 'Studio Album'
    );
    const epsAndMixtapes = allReleases.filter(
      (r) => r.type === 'EP' || r.type === 'Mixtape'
    );

    // Genres ranked by frequency
    const genreCounts: Record<string, number> = {};
    allSongs.forEach((s) => {
      if (s.genre) genreCounts[s.genre] = (genreCounts[s.genre] || 0) + 1;
      if (s.secondaryGenre) genreCounts[s.secondaryGenre] = (genreCounts[s.secondaryGenre] || 0) + 1;
    });
    const rankedGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([g]) => g);
    const genres = rankedGenres.length > 0 ? rankedGenres.slice(0, 4) : ['Pop'];

    // Labels
    const labelSet = new Set<string>();
    if (artistData.contract) {
      const name = resolveLabelName(artistData.contract.labelId, artistData);
      if (name) labelSet.add(name);
    }
    (artistData.contractHistory || []).forEach((c) => {
      const name = resolveLabelName(c.labelId, artistData);
      if (name) labelSet.add(name);
    });
    allReleases.forEach((r) => {
      if (r.releasingLabel?.name) labelSet.add(r.releasingLabel.name);
    });
    const labels = labelSet.size > 0 ? Array.from(labelSet) : ['Independent'];

    // Streams & Songs
    const totalStreams = allSongs.reduce((sum, s) => sum + (s.streams || 0), 0);
    const topSongsByStreams = [...allSongs]
      .filter((s) => !s.remixOfSongId)
      .sort((a, b) => (b.streams || 0) - (a.streams || 0));

    const eraConfig = getEraConfiguration(gameState.date.year);

    // Chart history per song
    const songCharts = allSongs.map((song) => {
      const hot100 = getChartEntry(gameState.chartHistory, song.id, song.uniqueId, song.title);
      const uk = getChartEntry(gameState.ukSinglesChartHistory, song.id, song.uniqueId, song.title);
      const kiwi = getChartEntry(gameState.kiwiChartHistory, song.id, song.uniqueId, song.title);
      const merchUnits = getSongMerchUnits(song, artistData.releases || [], artistData.merch || []);
      const cert = getSongCertInfo(song, {
        merchUnits,
        isStreamingEra: eraConfig.streamingActive,
      });
      return { song, hot100, uk, kiwi, cert };
    });

    const hot100Entries = songCharts.filter((c) => c.hot100 && c.hot100.peak > 0);
    const hot100No1s = hot100Entries.filter((c) => c.hot100!.peak === 1);
    const hot100Top10s = hot100Entries.filter((c) => c.hot100!.peak <= 10);
    const ukNo1s = songCharts.filter((c) => c.uk && c.uk.peak === 1);
    const kiwiNo1s = songCharts.filter((c) => c.kiwi && c.kiwi.peak === 1);

    // RIAA Songs
    const diamondSongs = songCharts.filter((c) => c.cert.currentCert?.includes('Diamond'));
    const multiPlatSongs = songCharts.filter((c) => c.cert.currentCert?.includes('x Platinum'));
    const platSongs = songCharts.filter((c) => c.cert.currentCert?.includes('Platinum'));
    const goldSongs = songCharts.filter((c) => c.cert.currentCert === 'Gold');

    // Releases with chart & cert info
    const releaseStats = albumsAndProjects.map((rel) => {
      const units = calculateAlbumUnits(
        rel,
        artistData.songs || [],
        artistData.releases || [],
        artistData.merch || [],
      );
      const cert = getAlbumCertInfo(rel, artistData.songs || [], {
        allReleases: artistData.releases || [],
        merch: artistData.merch || [],
      });
      const usChart = getChartEntry(gameState.albumChartHistory, rel.id, rel.uniqueId, rel.title);
      const ukChart = getChartEntry(gameState.ukAlbumsChartHistory, rel.id, rel.uniqueId, rel.title);
      const relStreams = (rel.songIds || []).reduce((sum, id) => {
        const found = (artistData.songs || []).find((s) => s.id === id);
        return sum + (found?.streams || 0);
      }, 0);
      return { release: rel, units, cert, usChart, ukChart, relStreams };
    });

    const albumNo1sUS = releaseStats.filter((r) => r.usChart && r.usChart.peak === 1);
    const albumTop10US = releaseStats.filter((r) => r.usChart && r.usChart.peak <= 10);
    const diamondAlbums = releaseStats.filter((r) => r.cert.currentCert?.includes('Diamond'));
    const platAlbums = releaseStats.filter((r) => r.cert.currentCert?.includes('Platinum'));
    const goldAlbums = releaseStats.filter((r) => r.cert.currentCert === 'Gold');

    // Awards
    const grammyWins = (artistData.grammyHistory || []).filter((a) => a.isWinner);
    const grammyNoms = artistData.grammyHistory || [];
    const amaWins = (artistData.amaHistory || []).filter((a) => a.isWinner);
    const amaNoms = artistData.amaHistory || [];
    const britWins = (artistData.britHistory || []).filter((a) => a.isWinner);
    const britNoms = artistData.britHistory || [];
    const dadaWins = (artistData.dadaHistory || []).filter((a) => a.isWinner);
    const dadaNoms = artistData.dadaHistory || [];
    const vmaWins = (artistData.vmaHistory || []).filter((a) => a.isWinner);
    const vmaNoms = artistData.vmaHistory || [];
    const oscarWins = (artistData.oscarHistory || []).filter((a) => a.isWinner);
    const oscarNoms = artistData.oscarHistory || [];
    const ggWins = (artistData.goldenGlobeHistory || []).filter((a) => a.isWinner);
    const ggNoms = artistData.goldenGlobeHistory || [];

    const totalAwardWins =
      grammyWins.length +
      amaWins.length +
      britWins.length +
      dadaWins.length +
      vmaWins.length +
      oscarWins.length +
      ggWins.length;
    const totalAwardNoms =
      grammyNoms.length +
      amaNoms.length +
      britNoms.length +
      dadaNoms.length +
      vmaNoms.length +
      oscarNoms.length +
      ggNoms.length;

    // Tours
    const tours = artistData.tours || [];
    const nonCancelledTours = tours.filter((t) => t.status !== 'cancelled');
    const totalTourRevenue = nonCancelledTours.reduce((sum, t) => sum + (t.totalRevenue || 0), 0);
    const totalTicketsSold = nonCancelledTours.reduce((sum, t) => sum + (t.ticketsSold || 0), 0);

    // Relationships & Kids
    const relationships = artistData.relationships || [];
    const spouses = relationships.filter(
      (r) => r.status === 'married' || r.status === 'divorcing' || r.marriedStartYear !== undefined
    );
    const partners = relationships.filter(
      (r) => !spouses.includes(r) && (r.status === 'dating' || r.status === 'engaged' || (r.status === 'ex' && r.isPublic))
    );
    const kids = artistData.kids || [];

    // Acting / Filmography & Businesses
    const actingRoles = artistData.actingRoles || [];
    const tvProjects = artistData.tvAndFilmProjects || [];
    const businesses = artistData.businesses || [];

    // Videos
    const musicVideos = (artistData.videos || []).filter(
      (v) => v.type === 'Music Video' || v.type === 'Lyric Video' || v.type === 'Visualizer'
    );
    const totalVideoViews = (artistData.videos || []).reduce((sum, v) => sum + (v.views || 0), 0);

    return {
      allSongs,
      allReleases,
      albumsAndProjects,
      studioAlbums,
      epsAndMixtapes,
      genres,
      labels,
      totalStreams,
      topSongsByStreams,
      songCharts,
      hot100Entries,
      hot100No1s,
      hot100Top10s,
      ukNo1s,
      kiwiNo1s,
      diamondSongs,
      multiPlatSongs,
      platSongs,
      goldSongs,
      releaseStats,
      albumNo1sUS,
      albumTop10US,
      diamondAlbums,
      platAlbums,
      goldAlbums,
      grammyWins,
      grammyNoms,
      amaWins,
      amaNoms,
      britWins,
      britNoms,
      dadaWins,
      dadaNoms,
      vmaWins,
      vmaNoms,
      oscarWins,
      oscarNoms,
      ggWins,
      ggNoms,
      totalAwardWins,
      totalAwardNoms,
      nonCancelledTours,
      totalTourRevenue,
      totalTicketsSold,
      relationships,
      spouses,
      partners,
      kids,
      actingRoles,
      tvProjects,
      businesses,
      musicVideos,
      totalVideoViews,
    };
  }, [artistData, gameState.albumChartHistory, gameState.chartHistory, gameState.kiwiChartHistory, gameState.ukAlbumsChartHistory, gameState.ukSinglesChartHistory]);

  // Occupations & Instruments
  const occupations = useMemo(() => {
    if (isGroup) return ['Musical group'];
    const occ: string[] = [];
    const topGenresLower = stats.genres.map((g) => g.toLowerCase());
    const hasRap = topGenresLower.some((g) => g.includes('rap') || g.includes('hip-hop') || g.includes('hip hop') || g.includes('trap') || g.includes('drill'));
    const hasSing = topGenresLower.some((g) => g.includes('pop') || g.includes('r&b') || g.includes('soul') || g.includes('rock') || g.includes('country') || g.includes('latin') || g.includes('k-pop'));

    if (hasRap && !hasSing) {
      occ.push('Rapper');
    } else if (hasRap && hasSing) {
      occ.push('Singer', 'rapper');
    } else {
      occ.push('Singer');
    }
    occ.push('songwriter');
    if ((soloArtist?.skills?.production || 0) >= 60) occ.push('record producer');
    if (stats.actingRoles.length > 0 || stats.tvProjects.length > 0) occ.push('actor');
    if (stats.businesses.length > 0) occ.push('businessperson');
    return occ.map((item, idx) => (idx === 0 ? item.charAt(0).toUpperCase() + item.slice(1) : item));
  }, [isGroup, soloArtist?.skills?.production, stats.actingRoles.length, stats.businesses.length, stats.genres, stats.tvProjects.length]);

  const instruments = useMemo(() => {
    const list = ['Vocals'];
    if (!isGroup && (soloArtist?.skills?.production || 0) >= 65) {
      list.push('keyboards', 'production');
    }
    return list.join(' · ');
  }, [isGroup, soloArtist?.skills?.production]);

  const demonym = getDemonym(isGroup ? (groupArtist as any)?.country : soloArtist?.country);
  const countryRegion = getRegionDisplay(isGroup ? (groupArtist as any)?.country : soloArtist?.country);
  const formattedBirthday = soloArtist?.birthDate ? formatBirthDate(soloArtist.birthDate) : '';
  const birthYearApprox = soloArtist?.birthDate?.year ?? (gameState.date.year - (currentAge || 20));
  const websiteSlug = artist.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'artist';

  // Build 3 authentic career summary paragraphs strictly from real game stats
  const summaryParagraphs = useMemo(() => {
    const paras: string[] = [];
    const mainGenresStr = stats.genres.slice(0, 3).join(', ').toLowerCase();

    // Paragraph 1: Debut, Group Context & Studio Projects / Albums
    if (stats.releaseStats.length > 0) {
      const firstAlbumStat =
        stats.releaseStats.find((r) => r.release.type === 'Album' || r.release.type === 'Studio Album') ||
        stats.releaseStats[0];
      const latestAlbumStat = stats.releaseStats[stats.releaseStats.length - 1];

      let p1 = '';
      if (stats.studioAlbums.length > 0) {
        p1 += `${artist.name} released ${pronouns.poss} debut ${firstAlbumStat.release.type.toLowerCase()}, ${firstAlbumStat.release.title}, in ${firstAlbumStat.release.releaseDate.year}`;
      } else {
        p1 += `${artist.name} made ${pronouns.poss} commercial project debut with ${firstAlbumStat.release.title} (${firstAlbumStat.release.releaseDate.year})`;
      }

      if (firstAlbumStat.release.releasingLabel?.name) {
        p1 += ` through ${firstAlbumStat.release.releasingLabel.name}`;
      }
      if (firstAlbumStat.usChart && firstAlbumStat.usChart.peak > 0) {
        p1 += firstAlbumStat.usChart.peak === 1
          ? `, where it reached number one on the US Heat 200`
          : `, peaking at number ${firstAlbumStat.usChart.peak} on the US Heat 200`;
      }
      if (firstAlbumStat.units >= 1000) {
        p1 += ` with ${formatCompact(firstAlbumStat.units)} album-equivalent units`;
      }
      p1 += '. ';

      if (stats.releaseStats.length > 1 && latestAlbumStat.release.id !== firstAlbumStat.release.id) {
        p1 += `Across ${stats.releaseStats.length} released projects—including ${latestAlbumStat.release.title} (${latestAlbumStat.release.releaseDate.year})—`;
        if (stats.albumNo1sUS.length > 0) {
          p1 += `${artist.name} has logged ${stats.albumNo1sUS.length} number-one ${stats.albumNo1sUS.length === 1 ? 'project' : 'projects'} and ${stats.albumTop10US.length} top-ten entries on the US Heat 200.`;
        } else if (stats.albumTop10US.length > 0) {
          p1 += `${artist.name} has placed ${stats.albumTop10US.length} releases inside the US Heat 200 top ten.`;
        } else {
          p1 += `${artist.name} steadily expanded ${pronouns.poss} catalog in ${mainGenresStr}.`;
        }
      } else if (firstAlbumStat.cert.currentCert) {
        p1 += `The project was certified ${firstAlbumStat.cert.currentCert} by the RIAA.`;
      }
      paras.push(p1.trim());
    } else if (stats.allSongs.length > 0) {
      const firstSong = [...stats.allSongs].sort(
        (a, b) => ((a.releaseDate?.year || 9999) - (b.releaseDate?.year || 9999)) || ((a.releaseDate?.week || 99) - (b.releaseDate?.week || 99))
      )[0];
      paras.push(
        `${artist.name} launched ${pronouns.poss} recording career in ${debutYear} with early single "${firstSong.title}", building a ${mainGenresStr} following under the ${artist.fandomName} fanbase banner ahead of a full-length project.`
      );
    } else {
      paras.push(
        `${artist.name} launched ${pronouns.poss} professional music career in ${debutYear}${groupAffiliation.currentGroupName && !isGroup ? ` as a member of ${groupAffiliation.currentGroupName}` : ''}, establishing a core following known as the ${artist.fandomName} while preparing ${pronouns.poss} debut recordings.`
      );
    }

    // Paragraph 2: Singles, Charts & RIAA Certifications
    if (stats.topSongsByStreams.length > 0) {
      const topSong = stats.topSongsByStreams[0];
      const top2 = stats.topSongsByStreams.slice(0, 2).map((s) => `"${s.title}"`);
      let p2 = `On the singles front, ${artist.name}'s most-streamed track${top2.length > 1 ? 's include' : ' is'} ${top2.join(' and ')}, with "${topSong.title}" accumulating ${formatCompact(topSong.streams)} streams worldwide. `;

      if (stats.hot100No1s.length > 0) {
        const titles = stats.hot100No1s.slice(0, 4).map((c) => `"${c.song.title}"`).join(', ');
        p2 += `${pronouns.subj.charAt(0).toUpperCase() + pronouns.subj.slice(1)} ${stats.hot100No1s.length === 1 ? 'earned' : 'achieved'} ${stats.hot100No1s.length} number-one ${stats.hot100No1s.length === 1 ? 'single' : 'singles'} on the Heat 100 (${titles}) and ${stats.hot100Top10s.length} top-ten hits overall. `;
      } else if (stats.hot100Top10s.length > 0) {
        p2 += `${pronouns.subj.charAt(0).toUpperCase() + pronouns.subj.slice(1)} ${pronouns.have} placed ${stats.hot100Top10s.length} ${stats.hot100Top10s.length === 1 ? 'song' : 'songs'} in the Heat 100 top ten (${stats.hot100Entries.length} total chart entries). `;
      } else if (stats.hot100Entries.length > 0) {
        const bestEntry = [...stats.hot100Entries].sort((a, b) => a.hot100!.peak - b.hot100!.peak)[0];
        p2 += `${pronouns.subj.charAt(0).toUpperCase() + pronouns.subj.slice(1)} ${pronouns.have} charted ${stats.hot100Entries.length} ${stats.hot100Entries.length === 1 ? 'song' : 'songs'} on the Heat 100, led by "${bestEntry.song.title}" at number ${bestEntry.hot100!.peak}. `;
      }

      if (stats.kiwiNo1s.length > 0) {
        p2 += `In Asia, ${artist.name} also topped the Kiwi chart with ${stats.kiwiNo1s.length} number-one ${stats.kiwiNo1s.length === 1 ? 'track' : 'tracks'}. `;
      }

      const certSummaryParts: string[] = [];
      if (stats.diamondSongs.length > 0) certSummaryParts.push(`${stats.diamondSongs.length} Diamond`);
      if (stats.platSongs.length > 0) certSummaryParts.push(`${stats.platSongs.length} Platinum`);
      if (stats.goldSongs.length > 0) certSummaryParts.push(`${stats.goldSongs.length} Gold`);
      if (certSummaryParts.length > 0) {
        p2 += `By RIAA standards, ${artist.name} holds ${certSummaryParts.join(', ')} certified singles.`;
      }
      paras.push(p2.trim());
    }

    // Paragraph 3: Streaming Totals, Touring, Awards, Acting & Legacy
    const accoladesParts: string[] = [];
    if (stats.grammyWins.length > 0) accoladesParts.push(`${stats.grammyWins.length} Gramay ${stats.grammyWins.length === 1 ? 'Award' : 'Awards'}`);
    else if (stats.grammyNoms.length > 0) accoladesParts.push(`${stats.grammyNoms.length} Gramay ${stats.grammyNoms.length === 1 ? 'nomination' : 'nominations'}`);
    if (stats.amaWins.length > 0) accoladesParts.push(`${stats.amaWins.length} American Music ${stats.amaWins.length === 1 ? 'Award' : 'Awards'}`);
    if (stats.britWins.length > 0) accoladesParts.push(`${stats.britWins.length} BRIT ${stats.britWins.length === 1 ? 'Award' : 'Awards'}`);
    if (stats.dadaWins.length > 0) accoladesParts.push(`${stats.dadaWins.length} DADA ${stats.dadaWins.length === 1 ? 'Award' : 'Awards'}`);
    if (stats.vmaWins.length > 0) accoladesParts.push(`${stats.vmaWins.length} MTV Video Music ${stats.vmaWins.length === 1 ? 'Award' : 'Awards'}`);
    if (stats.oscarWins.length > 0) accoladesParts.push(`${stats.oscarWins.length} Racar ${stats.oscarWins.length === 1 ? 'Award' : 'Awards'}`);
    if (stats.ggWins.length > 0) accoladesParts.push(`${stats.ggWins.length} Golden Globe ${stats.ggWins.length === 1 ? 'Award' : 'Awards'}`);

    let p3 = `Across all platforms, ${artist.name} has generated ${formatCompact(stats.totalStreams)} catalog streams and reaches ${formatCompact(artistData.monthlyListeners || 0)} monthly listeners on Greenify`;
    if (artistData.peakMonthlyListeners && artistData.peakMonthlyListeners > (artistData.monthlyListeners || 0)) {
      p3 += ` (peaking at ${formatCompact(artistData.peakMonthlyListeners)})`;
    }
    p3 += '. ';

    if (stats.nonCancelledTours.length > 0) {
      p3 += `As a live performer, ${artist.name} has headlined ${stats.nonCancelledTours.length} ${stats.nonCancelledTours.length === 1 ? 'tour' : 'tours'}, selling ${formatCompact(stats.totalTicketsSold)} tickets and grossing ${formatCurrencyCompact(stats.totalTourRevenue)}. `;
    }

    if (accoladesParts.length > 0) {
      p3 += `${pronouns.poss.charAt(0).toUpperCase() + pronouns.poss.slice(1)} accolades include ${accoladesParts.join(', ')}${stats.totalAwardNoms > stats.totalAwardWins ? ` (from ${stats.totalAwardNoms} total nominations)` : ''}. `;
    }

    if (stats.businesses.length > 0 || stats.actingRoles.length > 0 || stats.tvProjects.length > 0) {
      const ventures: string[] = [];
      if (stats.businesses.length > 0) ventures.push(`entrepreneurship (${stats.businesses.map((b) => b.name).join(', ')})`);
      if (stats.actingRoles.length > 0 || stats.tvProjects.length > 0) ventures.push(`screen acting`);
      p3 += `Outside of recording, ${artist.name} has expanded into ${ventures.join(' and ')}.`;
    }
    paras.push(p3.trim());

    return paras;
  }, [artist.fandomName, artist.name, artistData.monthlyListeners, artistData.peakMonthlyListeners, debutYear, groupAffiliation.currentGroupName, isGroup, pronouns, stats]);

  const sectionsList = useMemo(() => {
    return [
      { id: 'life_career', title: 'Life and career' },
      { id: 'artistry', title: 'Artistry' },
      { id: 'other_ventures', title: 'Other ventures' },
      { id: 'public_image', title: 'Public image' },
      { id: 'impact', title: 'Impact' },
      { id: 'achievements', title: 'Achievements' },
      { id: 'personal_life', title: 'Personal life' },
      { id: 'discography', title: 'Discography' },
      { id: 'tours', title: 'Tours and residencies' },
      { id: 'filmography', title: 'Filmography' },
      { id: 'references', title: 'References' },
    ];
  }, []);

  const renderSectionContent = (id: string) => {
    switch (id) {
      case 'life_career': {
        const events: { year: number; text: string }[] = [];
        if (!isGroup && soloArtist?.birthDate) {
          events.push({
            year: soloArtist.birthDate.year,
            text: `Born ${legalName} on ${formatBirthDate(soloArtist.birthDate)} (${countryRegion}).`,
          });
        }
        events.push({
          year: debutYear,
          text: isGroup
            ? `${artist.name} formed and launched ${pronouns.poss} career with ${groupAffiliation.members.length} members (${groupAffiliation.members.map((m) => m.name).join(', ')}).`
            : groupAffiliation.formerGroupName
            ? `Began ${pronouns.poss} professional career, including time as a member of ${groupAffiliation.formerGroupName}, before branching out as a solo artist.`
            : groupAffiliation.currentGroupName
            ? `Debuted as a member of ${groupAffiliation.currentGroupName} while also establishing an individual artist profile.`
            : `Launched ${pronouns.poss} professional recording career under the name ${artist.name}.`,
        });
        stats.releaseStats.forEach((r) => {
          const chartStr = r.usChart && r.usChart.peak > 0 ? `, peaking at #${r.usChart.peak} on the US Heat 200` : '';
          const certStr = r.cert.currentCert ? ` (RIAA: ${r.cert.currentCert})` : '';
          events.push({
            year: r.release.releaseDate.year,
            text: `Released the ${r.release.type.toLowerCase()} "${r.release.title}"${r.release.releasingLabel?.name ? ` via ${r.release.releasingLabel.name}` : ''}${chartStr}${certStr}.`,
          });
        });
        stats.nonCancelledTours.forEach((t) => {
          events.push({
            year: gameState.date.year,
            text: `Embarked on the "${t.name}" tour (${t.venues?.length || 0} dates, ${formatCompact(t.ticketsSold || 0)} tickets sold).`,
          });
        });
        return (
          <div className="space-y-3 text-[14px] leading-relaxed text-zinc-800">
            <p>
              {isGroup
                ? `${artist.name} originated in ${debutYear} in ${countryRegion}, bringing together ${groupAffiliation.members.map((m) => m.name).join(', ')} under the ${artist.fandomName} fandom.`
                : `${legalName} was born on ${formattedBirthday || `in ${birthYearApprox}`} and grew up in ${countryRegion}. Adopting the stage name ${artist.name}, ${pronouns.subj} entered the music industry in ${debutYear}${groupAffiliation.formerGroupName ? ` after gaining early recognition with ${groupAffiliation.formerGroupName}` : groupAffiliation.currentGroupName ? ` as a member of ${groupAffiliation.currentGroupName}` : ''}.`}
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              {events
                .sort((a, b) => a.year - b.year)
                .map((ev, idx) => (
                  <li key={idx}>
                    <span className="font-semibold text-zinc-900">{ev.year}:</span> {ev.text}
                  </li>
                ))}
            </ul>
          </div>
        );
      }

      case 'artistry':
        return (
          <div className="space-y-3 text-[14px] leading-relaxed text-zinc-800">
            <p>
              {artist.name}'s musical output centers primarily on <span className="font-medium">{stats.genres.join(', ')}</span>.
              {stats.allSongs.length > 0 && (
                <> Across {stats.allSongs.length} released songs, {pronouns.poss} highest-rated studio material maintains an average quality score of {Math.round(stats.allSongs.reduce((s, x) => s + (x.quality || 0), 0) / stats.allSongs.length)}/100.</>
              )}
            </p>
            {!isGroup && soloArtist?.skills && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {[
                  { label: 'Singing', value: soloArtist.skills.singing },
                  { label: 'Rapping', value: soloArtist.skills.rapping },
                  { label: 'Songwriting', value: soloArtist.skills.writing },
                  { label: 'Production', value: soloArtist.skills.production },
                ].map((sk) => (
                  <div key={sk.label} className="bg-[#f8f9fa] border border-zinc-200 px-3 py-2 rounded">
                    <div className="text-[11px] uppercase tracking-wide text-zinc-500">{sk.label}</div>
                    <div className="text-base font-semibold text-zinc-900">{sk.value}/100</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'other_ventures':
        return (
          <div className="space-y-3 text-[14px] leading-relaxed text-zinc-800">
            {stats.businesses.length > 0 ? (
              <div>
                <h4 className="font-semibold text-zinc-900 mb-1">Business &amp; Brands</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {stats.businesses.map((b) => (
                    <li key={b.id}>
                      <span className="font-medium">{b.name}</span> ({b.legalName}) — {b.categoryDisplayName || b.category || 'Consumer Brand'}, generating {formatCurrencyCompact(b.totalRevenue || 0)} in total revenue across {b.products?.length || 0} products{b.acquiredBy ? `; acquired by ${b.acquiredBy.companyName} for ${formatCurrencyCompact(b.acquiredBy.price)} in ${b.acquiredBy.date.year}` : ''}.
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {artistData.activeBrandAmbassadorContract ? (
              <p>
                <span className="font-semibold">Endorsements:</span> Serves as an official brand ambassador for {artistData.activeBrandAmbassadorContract.brandName} ({formatCurrencyCompact(artistData.activeBrandAmbassadorContract.totalEarned || 0)} earned).
              </p>
            ) : null}
            {(artistData.voguePhotoshoots?.length || 0) > 0 && (
              <p>
                <span className="font-semibold">Fashion &amp; Editorial:</span> Featured in {artistData.voguePhotoshoots!.length} Vogh cover photoshoot{artistData.voguePhotoshoots!.length === 1 ? '' : 's'}.
              </p>
            )}
            {artistData.onlyfans && (
              <p>
                <span className="font-semibold">Digital Subscriptions:</span> Operates a verified PrivatePays creator page with {formatCompact(artistData.onlyfans.subscribers || 0)} subscribers.
              </p>
            )}
            {stats.businesses.length === 0 &&
              !artistData.activeBrandAmbassadorContract &&
              (artistData.voguePhotoshoots?.length || 0) === 0 &&
              !artistData.onlyfans && (
                <p className="text-zinc-600">
                  {artist.name} has focused primarily on music releases and live performances, with no external business ventures launched yet.
                </p>
              )}
          </div>
        );

      case 'public_image': {
        const pubImg = Math.round(artistData.publicImage ?? 80);
        const pubStatus =
          pubImg >= 85 ? 'overwhelmingly favorable' :
          pubImg >= 65 ? 'generally positive' :
          pubImg >= 45 ? 'mixed' : 'polarizing and controversial';
        return (
          <div className="space-y-2.5 text-[14px] leading-relaxed text-zinc-800">
            <p>
              Public perception of {artist.name} is currently <span className="font-medium">{pubStatus}</span> (public image index: {pubImg}/100), supported by a dedicated fanbase known as the <span className="font-medium">{artist.fandomName}</span>.
            </p>
            <p>
              Across social platforms, {artist.name} commands {formatCompact(artistData.instagramFollowers || 0)} Inztagram followers, {formatCompact(artistData.tiktokFollowers || 0)} TocTic followers, and {formatCompact(artistData.youtubeSubscribers || 0)} YouView subscribers.
            </p>
            {(artistData.pastBeefs?.length || 0) > 0 && (
              <p>
                Media outlets such as TMI and Pop Base have also covered high-profile industry feuds involving {artistData.pastBeefs!.join(', ')}.
              </p>
            )}
          </div>
        );
      }

      case 'impact':
        return (
          <div className="space-y-2.5 text-[14px] leading-relaxed text-zinc-800">
            <p>
              With {formatCompact(stats.totalStreams)} cumulative career streams and {stats.musicVideos.length} official music videos totaling {formatCompact(stats.totalVideoViews)} YouView views, {artist.name} is tracked across global digital and physical sales rankings.
            </p>
            {artistData.regionalPopularity && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {Object.entries(artistData.regionalPopularity).map(([region, score]) => (
                  <div key={region} className="bg-[#f8f9fa] border border-zinc-200 px-3 py-1.5 rounded flex items-center justify-between text-xs">
                    <span className="text-zinc-600 font-medium">{region}</span>
                    <span className="font-semibold text-zinc-900">{Math.round(score || 0)}/100</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'achievements': {
        const awardGroups = [
          { name: 'Gramay Awards', list: stats.grammyNoms },
          { name: 'American Music Awards', list: stats.amaNoms },
          { name: 'BRIT Awards', list: stats.britNoms },
          { name: 'DADA Awards', list: stats.dadaNoms },
          { name: 'MTV Video Music Awards', list: stats.vmaNoms },
          { name: 'Racar (Oscar) Awards', list: stats.oscarNoms },
          { name: 'Golden Globe Awards', list: stats.ggNoms },
        ].filter((g) => g.list.length > 0);

        return (
          <div id="wiki-achievements-section" className="space-y-4 text-[14px] leading-relaxed text-zinc-800">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-[#f8f9fa] border border-zinc-200 p-2.5 rounded">
                <div className="text-[11px] text-zinc-500 uppercase">Award Wins</div>
                <div className="text-lg font-bold text-zinc-900">{stats.totalAwardWins}</div>
              </div>
              <div className="bg-[#f8f9fa] border border-zinc-200 p-2.5 rounded">
                <div className="text-[11px] text-zinc-500 uppercase">Nominations</div>
                <div className="text-lg font-bold text-zinc-900">{stats.totalAwardNoms}</div>
              </div>
              <div className="bg-[#f8f9fa] border border-zinc-200 p-2.5 rounded">
                <div className="text-[11px] text-zinc-500 uppercase">Hot 100 #1s</div>
                <div className="text-lg font-bold text-zinc-900">{stats.hot100No1s.length}</div>
              </div>
              <div className="bg-[#f8f9fa] border border-zinc-200 p-2.5 rounded">
                <div className="text-[11px] text-zinc-500 uppercase">Heat 200 #1s</div>
                <div className="text-lg font-bold text-zinc-900">{stats.albumNo1sUS.length}</div>
              </div>
            </div>

            {awardGroups.length > 0 ? (
              <div className="space-y-3">
                {awardGroups.map((group) => (
                  <div key={group.name}>
                    <h4 className="font-semibold text-zinc-900 mb-1">{group.name}</h4>
                    <ul className="list-disc pl-5 space-y-1 text-[13px]">
                      {group.list.map((a, idx) => (
                        <li key={idx}>
                          <span className="font-medium">{a.year}</span> — {a.category} ({a.itemName}):{' '}
                          <span className={a.isWinner ? 'text-emerald-700 font-semibold' : 'text-zinc-600'}>
                            {a.isWinner ? 'Won' : 'Nominated'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-zinc-600">No major award nominations or wins recorded yet.</p>
            )}
          </div>
        );
      }

      case 'personal_life':
        return (
          <div className="space-y-2.5 text-[14px] leading-relaxed text-zinc-800">
            {!isGroup && soloArtist && (
              <p>
                {legalName} was born {formattedBirthday ? `on ${formattedBirthday}` : `around ${birthYearApprox}`} and is {currentAge} years old. {pronouns.subj.charAt(0).toUpperCase() + pronouns.subj.slice(1)} currently {pronouns.be === 'are' ? 'reside' : 'resides'} in {getRegionDisplay(artistData.location || soloArtist.country)}.
              </p>
            )}
            {stats.spouses.length > 0 && (
              <p>
                <span className="font-semibold">Marriage:</span>{' '}
                {stats.spouses
                  .map((s) => {
                    const mYear = s.marriedStartYear || s.startYear;
                    const end = s.endYear ? `; div. ${s.endYear}` : s.status === 'divorcing' ? '; separated' : '';
                    return `${s.partnerName} (m. ${mYear}${end})`;
                  })
                  .join('; ')}
                .
              </p>
            )}
            {stats.partners.length > 0 && (
              <p>
                <span className="font-semibold">Relationships:</span>{' '}
                {stats.partners
                  .map((p) => `${p.partnerName} (${p.startYear}–${p.endYear || 'present'})`)
                  .join(', ')}
                .
              </p>
            )}
            {stats.kids.length > 0 && (
              <div>
                <span className="font-semibold">Children ({stats.kids.length}):</span>{' '}
                {stats.kids
                  .map((k) => `${k.name} (born ${k.birthDate.year}${k.isArtist ? ', recording artist' : ''})`)
                  .join(', ')}
                .
              </div>
            )}
            {stats.spouses.length === 0 && stats.partners.length === 0 && stats.kids.length === 0 && (
              <p className="text-zinc-600">{artist.name} keeps {pronouns.poss} personal and family life largely private.</p>
            )}
          </div>
        );

      case 'discography':
        return (
          <div className="space-y-4 text-[13px] text-zinc-800">
            {stats.releaseStats.length > 0 ? (
              <div>
                <h4 className="font-semibold text-sm text-zinc-900 mb-2">Albums, EPs &amp; Projects</h4>
                <div className="overflow-x-auto border border-zinc-200 rounded">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#eaecf0] text-zinc-700 border-b border-zinc-200">
                        <th className="py-1.5 px-2.5 font-semibold">Title</th>
                        <th className="py-1.5 px-2.5 font-semibold">Type</th>
                        <th className="py-1.5 px-2.5 font-semibold">Year</th>
                        <th className="py-1.5 px-2.5 font-semibold">US Peak</th>
                        <th className="py-1.5 px-2.5 font-semibold">Cert</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {stats.releaseStats.map((r) => (
                        <tr key={r.release.id} className="bg-white">
                          <td className="py-1.5 px-2.5 font-medium italic text-zinc-900">{r.release.title}</td>
                          <td className="py-1.5 px-2.5">{r.release.type}</td>
                          <td className="py-1.5 px-2.5">{r.release.releaseDate.year}</td>
                          <td className="py-1.5 px-2.5">{r.usChart?.peak ? `#${r.usChart.peak}` : '—'}</td>
                          <td className="py-1.5 px-2.5">{r.cert.currentCert || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {stats.songCharts.length > 0 ? (
              <div>
                <h4 className="font-semibold text-sm text-zinc-900 mb-2">Top Singles &amp; Songs</h4>
                <div className="overflow-x-auto border border-zinc-200 rounded">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#eaecf0] text-zinc-700 border-b border-zinc-200">
                        <th className="py-1.5 px-2.5 font-semibold">Song</th>
                        <th className="py-1.5 px-2.5 font-semibold">Year</th>
                        <th className="py-1.5 px-2.5 font-semibold">Heat 100</th>
                        <th className="py-1.5 px-2.5 font-semibold">Streams</th>
                        <th className="py-1.5 px-2.5 font-semibold">RIAA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {[...stats.songCharts]
                        .sort((a, b) => (b.song.streams || 0) - (a.song.streams || 0))
                        .slice(0, 15)
                        .map((item) => (
                          <tr key={item.song.id} className="bg-white">
                            <td className="py-1.5 px-2.5 font-medium text-zinc-900">"{item.song.title}"</td>
                            <td className="py-1.5 px-2.5">{item.song.releaseDate?.year || debutYear}</td>
                            <td className="py-1.5 px-2.5">{item.hot100?.peak ? `#${item.hot100.peak}` : '—'}</td>
                            <td className="py-1.5 px-2.5">{formatCompact(item.song.streams || 0)}</td>
                            <td className="py-1.5 px-2.5">{item.cert.currentCert || '—'}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-zinc-600">No singles or albums released yet.</p>
            )}
          </div>
        );

      case 'tours':
        return (
          <div className="space-y-2.5 text-[14px] leading-relaxed text-zinc-800">
            {stats.nonCancelledTours.length > 0 ? (
              <ul className="list-disc pl-5 space-y-1.5">
                {stats.nonCancelledTours.map((t) => (
                  <li key={t.id}>
                    <span className="font-semibold text-zinc-900">{t.name}</span> ({t.status}, {t.venues?.length || 0} shows, {formatCompact(t.ticketsSold || 0)} tickets sold, {formatCurrencyCompact(t.totalRevenue || 0)} gross)
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-600">No headlining concert tours recorded yet.</p>
            )}
          </div>
        );

      case 'filmography':
        return (
          <div className="space-y-2.5 text-[14px] leading-relaxed text-zinc-800">
            {stats.actingRoles.length > 0 || stats.tvProjects.length > 0 ? (
              <ul className="list-disc pl-5 space-y-1.5">
                {stats.actingRoles.map((role) => (
                  <li key={role.id}>
                    <span className="font-semibold italic text-zinc-900">{role.title}</span> ({role.year}) — {role.type} as {role.roleName} ({role.status})
                    {role.boxOfficeWorldwide ? ` · Worldwide box office: ${formatCurrencyCompact(role.boxOfficeWorldwide)}` : ''}
                  </li>
                ))}
                {stats.tvProjects.map((proj) => (
                  <li key={proj.id}>
                    <span className="font-semibold italic text-zinc-900">{proj.title}</span> ({proj.releaseDate?.year || gameState.date.year}) — {proj.type === 'movie' ? 'Film' : 'Television'} ({proj.status})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-600">No credited film or television appearances recorded yet.</p>
            )}
          </div>
        );

      case 'references':
        return (
          <ol className="list-decimal pl-5 space-y-1.5 text-[12.5px] text-zinc-700 leading-relaxed">
            <li>Heat Charts Artist Chart History &amp; Archive — "{artist.name}" ({gameState.date.year}).</li>
            <li>Recording Industry Association of America (RIAA) — Gold, Platinum &amp; Diamond Certifications Database for {artist.name}.</li>
            <li>Greenify &amp; Kiwi Music Platform Catalog Analytics — Cumulative Stream Totals ({gameState.date.year}).</li>
            <li>Falling Rocks &amp; Vogh Music Press Archives — "{artist.name} Biography &amp; Career Retrospective".</li>
            {stats.totalAwardNoms > 0 && (
              <li>Official Award Show Records (Gramays, AMAs, BRITs, DADA Awards, VMAs, Racars, Golden Globes).</li>
            )}
          </ol>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white text-[#202122] h-full overflow-y-auto font-sans relative pb-20">
      {/* Top Wikipedia Chrome */}
      <header className="px-4 py-2.5 border-b border-zinc-200 sticky top-0 bg-white/95 backdrop-blur z-20 flex items-center justify-between">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-zinc-700 hover:text-black transition-colors px-1.5 py-1 rounded hover:bg-zinc-100"
          aria-label="Back to Gaggle"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          <span className="text-xs font-medium hidden sm:inline">Gaggle</span>
        </button>
        <div className="text-center">
          <div className="font-serif text-lg sm:text-xl tracking-tight text-zinc-900 leading-none">
            WIKIPEDYA<span className="text-[10px] align-top ml-0.5">®</span>
          </div>
          <div className="text-[10px] text-zinc-500 tracking-wide">The Free Encyclopedia</div>
        </div>
        <div className="w-12" />
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5">
        {/* Title & Article/Talk tabs (IMG_2770 style) */}
        <div className="border-b border-zinc-300 mb-4">
          <h1 className="text-[28px] sm:text-3xl font-serif font-normal text-black leading-tight mb-2">
            {artist.name}
          </h1>
          <div className="flex items-center gap-5 text-sm">
            <button
              type="button"
              onClick={() => setPageTab('article')}
              className={`pb-2 border-b-2 font-medium transition-colors ${
                pageTab === 'article'
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-[#3366cc] hover:text-[#234b9c]'
              }`}
            >
              Article
            </button>
            <button
              type="button"
              onClick={() => setPageTab('talk')}
              className={`pb-2 border-b-2 font-medium transition-colors ${
                pageTab === 'talk'
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-[#3366cc] hover:text-[#234b9c]'
              }`}
            >
              Talk
            </button>
          </div>
        </div>

        {pageTab === 'talk' ? (
          <div className="space-y-4 text-sm text-zinc-800 py-2">
            <div className="bg-[#f8f9fa] border border-zinc-300 p-4 rounded-sm">
              <p className="font-semibold text-zinc-900 mb-1">Talk:{artist.name}</p>
              <p className="text-zinc-600 text-xs">
                This is the editorial talk page for discussing improvements to the Wikipedya article on {artist.name}.
              </p>
            </div>
            <div className="border border-zinc-200 p-4 rounded-sm space-y-2">
              <h2 className="font-serif text-lg border-b border-zinc-200 pb-1">Career stats &amp; infobox verification</h2>
              <p>
                Infobox details automatically synchronize with verified chart archives, RIAA certification totals, and label records as of Week {gameState.date.week}, {gameState.date.year}.
              </p>
              <p className="text-xs text-zinc-500">
                Infobox photograph source: {artistData.wikipediaImageUrl ? `Verified press upload (${infoboxPhoto.year})` : `Profile archive (${infoboxPhoto.year})`}. Updated with a 50% refresh rate on new Y Fan Content submissions.
              </p>
            </div>
          </div>
        ) : (
          <div className="clearfix">
            {/* Lead Opening Paragraph (rendered cleanly above Infobox on mobile, flows beside on desktop) */}
            <p className="text-[15px] leading-[1.6] text-[#202122] mb-4">
              {isGroup ? (
                <>
                  <strong className="font-bold">{artist.name}</strong> {pronouns.be} a {demonym} musical group formed in {debutYear} in {countryRegion}.{' '}
                  {groupAffiliation.members.length > 0 && (
                    <>
                      The lineup consists of {groupAffiliation.members.map((m) => m.name).join(', ')}.{' '}
                    </>
                  )}
                  Known for {pronouns.poss} {stats.genres.slice(0, 2).join(' and ').toLowerCase()} sound and dedicated {artist.fandomName} fanbase, the group has accumulated {formatCompact(stats.totalStreams)} catalog streams.
                </>
              ) : (
                <>
                  <strong className="font-bold">{legalName}</strong>
                  {formattedBirthday ? ` (born ${formattedBirthday})` : ` (born ${birthYearApprox})`}
                  {legalName.toLowerCase() !== artist.name.toLowerCase() ? (
                    <>
                      , known professionally as <strong className="font-bold">{artist.name}</strong>,
                    </>
                  ) : null}{' '}
                  {pronouns.be} {demonym.match(/^[aeiou]/i) ? 'an' : 'a'} {demonym}{' '}
                  {occupations.map((o) => o.toLowerCase()).join(', ')}.{' '}
                  {groupAffiliation.currentGroupName
                    ? `Active as a member of ${groupAffiliation.currentGroupName} since ${debutYear}, `
                    : groupAffiliation.formerGroupName
                    ? `After rising to prominence with ${groupAffiliation.formerGroupName}, `
                    : `Since launching ${pronouns.poss} music career in ${debutYear}, `}
                  {artist.name} has built a global following known as the{' '}
                  <span className="text-[#3366cc]">{artist.fandomName}</span> and established a catalog spanning {stats.genres.slice(0, 3).join(', ').toLowerCase()}.
                </>
              )}
            </p>

            {/* Infobox (matches IMG_2770 light `#f8f9fa` right-floated / mobile-full box) */}
            <aside className="w-full md:w-[21.5em] md:float-right md:ml-6 mb-5 border border-[#a2a9b1] bg-[#f8f9fa] p-2.5 text-[13px] text-[#202122]">
              <div className="text-center font-bold text-[15px] pb-2 text-black">
                {artist.name}
              </div>

              <div className="flex flex-col items-center mb-2.5">
                {infoboxPhoto.url ? (
                  <img
                    src={infoboxPhoto.url}
                    alt={`${artist.name} in ${infoboxPhoto.year}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-w-[260px] aspect-[4/4.5] object-cover border border-zinc-300 bg-zinc-100"
                  />
                ) : (
                  <div className="w-full max-w-[260px] aspect-[4/4.5] border border-zinc-300 bg-zinc-200 flex items-center justify-center text-zinc-500 text-xs">
                    No photo available
                  </div>
                )}
                <div className="text-[12px] text-zinc-700 mt-1.5 text-center">
                  {artist.name} in {infoboxPhoto.year}
                </div>
              </div>

              <table className="w-full border-collapse text-[12.5px] leading-snug">
                <tbody>
                  {!isGroup ? (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900 w-[34%]">Born</th>
                      <td className="py-1.5 text-zinc-800">
                        {legalName !== artist.name && <div className="font-normal">{legalName}</div>}
                        <div>
                          {formattedBirthday || `${birthYearApprox}`}{' '}
                          {currentAge !== undefined && <span className="whitespace-nowrap">(age {currentAge})</span>}
                        </div>
                        <div className="text-[#3366cc]">{countryRegion}</div>
                      </td>
                    </tr>
                  ) : (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900 w-[34%]">Origin</th>
                      <td className="py-1.5 text-[#3366cc]">{countryRegion}</td>
                    </tr>
                  )}

                  {!isGroup && legalName.toLowerCase() !== artist.name.toLowerCase() && (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Other name</th>
                      <td className="py-1.5 text-zinc-800">{artist.name}</td>
                    </tr>
                  )}

                  <tr className="border-t border-zinc-200">
                    <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Occupation</th>
                    <td className="py-1.5 text-zinc-800">{occupations.join(' · ')}</td>
                  </tr>

                  <tr className="border-t border-zinc-200">
                    <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Years active</th>
                    <td className="py-1.5 text-zinc-800">{debutYear}–present</td>
                  </tr>

                  {!isGroup && groupAffiliation.currentGroupName && (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Member of</th>
                      <td className="py-1.5 text-[#3366cc]">{groupAffiliation.currentGroupName}</td>
                    </tr>
                  )}

                  {!isGroup && groupAffiliation.formerGroupName && (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Formerly of</th>
                      <td className="py-1.5 text-[#3366cc]">{groupAffiliation.formerGroupName}</td>
                    </tr>
                  )}

                  {isGroup && groupAffiliation.members.length > 0 && (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Members</th>
                      <td className="py-1.5 text-zinc-800">
                        <ul className="space-y-0.5">
                          {groupAffiliation.members.map((m) => (
                            <li key={m.id}>
                              <span className="text-[#3366cc]">{m.name}</span>
                              {m.legalName && m.legalName !== m.name ? ` (${m.legalName})` : ''}
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}

                  {stats.spouses.length > 0 && (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Spouse</th>
                      <td className="py-1.5 text-zinc-800">
                        {stats.spouses.map((s, idx) => (
                          <div key={s.id || idx}>
                            <span className="text-[#3366cc]">{s.partnerName}</span>
                            <div className="text-[11.5px] text-zinc-600">
                              (m. {s.marriedStartYear || s.startYear}
                              {s.endYear ? `; div. ${s.endYear}` : s.status === 'divorcing' ? '; sep.' : ''})
                            </div>
                          </div>
                        ))}
                      </td>
                    </tr>
                  )}

                  {stats.partners.length > 0 && (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Partner</th>
                      <td className="py-1.5 text-zinc-800">
                        {stats.partners.map((p, idx) => (
                          <div key={p.id || idx}>
                            <span className="text-[#3366cc]">{p.partnerName}</span> ({p.startYear}–{p.endYear || 'present'})
                          </div>
                        ))}
                      </td>
                    </tr>
                  )}

                  {stats.kids.length > 0 && (
                    <tr className="border-t border-zinc-200">
                      <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Children</th>
                      <td className="py-1.5 text-zinc-800">{stats.kids.length}</td>
                    </tr>
                  )}

                  <tr className="border-t border-zinc-200">
                    <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Awards</th>
                    <td className="py-1.5">
                      <button
                        type="button"
                        onClick={openAndScrollToAchievements}
                        className="text-[#3366cc] hover:underline font-normal text-left"
                      >
                        Full list{stats.totalAwardWins > 0 ? ` (${stats.totalAwardWins} won)` : ''}
                      </button>
                    </td>
                  </tr>

                  {/* Musical Career Banner */}
                  <tr>
                    <th colSpan={2} className="bg-[#cee0f2] text-center font-bold text-zinc-900 py-1 mt-1 border-y border-zinc-300">
                      Musical career
                    </th>
                  </tr>

                  <tr className="border-t border-zinc-200">
                    <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Genres</th>
                    <td className="py-1.5 text-[#3366cc]">{stats.genres.join(' · ')}</td>
                  </tr>

                  <tr className="border-t border-zinc-200">
                    <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Instrument</th>
                    <td className="py-1.5 text-zinc-800">{instruments}</td>
                  </tr>

                  <tr className="border-t border-zinc-200">
                    <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Labels</th>
                    <td className="py-1.5 text-[#3366cc]">{stats.labels.join(' · ')}</td>
                  </tr>

                  <tr className="border-t border-zinc-200">
                    <th className="text-left py-1.5 pr-2.5 align-top font-bold text-zinc-900">Website</th>
                    <td className="py-1.5 text-[#3366cc]">{websiteSlug}.com</td>
                  </tr>
                </tbody>
              </table>
            </aside>

            {/* Detailed Career Summary Paragraphs */}
            <div className="space-y-4 text-[15px] leading-[1.62] text-[#202122] mb-6">
              {summaryParagraphs.map((para, index) => (
                <p key={index}>{para}</p>
              ))}
            </div>

            {/* Expandable Wikipedia Accordion Sections (matching IMG_2770) */}
            <div className="clear-both border-t border-zinc-300 mt-6 divide-y divide-zinc-300">
              {sectionsList.map((section) => {
                const isOpen = !!expandedSections[section.id];
                return (
                  <div key={section.id} className="bg-white">
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      className="w-full py-3.5 px-1 flex items-center gap-2.5 text-left hover:bg-zinc-50 transition-colors"
                    >
                      <ChevronDownIcon
                        className={`w-4 h-4 text-zinc-700 flex-shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                      <span className="font-serif text-[20px] font-normal text-black">
                        {section.title}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="pb-5 px-2 pt-1">
                        {renderSectionContent(section.id)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtistWikipediaArticle;
