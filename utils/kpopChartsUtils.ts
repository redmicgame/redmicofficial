import { getArtistImage } from "../constants";
import {
  Artist,
  ArtistData,
  ChartEntry,
  ChartHistory,
  GameDate,
  Group,
  Song,
  Video,
  VideoChartEntry,
  XPost,
  XUser,
} from "../types";

export const kpopChartsXUser: XUser = {
  id: "kpopcharts",
  name: "Kpop Charts",
  username: "kchartsmaster",
  avatar:
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">' +
        '<circle cx="64" cy="64" r="62" fill="#ffffff" stroke="#e4e4e7" stroke-width="2"/>' +
        '<text x="64" y="75" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="30" letter-spacing="-1">' +
        '<tspan fill="#ef233c" stroke="#000000" stroke-width="5" paint-order="stroke">K</tspan>' +
        '<tspan fill="#ffffff" stroke="#000000" stroke-width="5" paint-order="stroke">-POP</tspan>' +
        "</text>" +
        "</svg>",
    ),
  isVerified: true,
  bio: "Real-time K-Pop chart updates, Kiwi Weekly Chart, DADA Awards & global K-Pop milestones.",
  followersCount: 1890000,
  followingCount: 12,
};

export function getDadaAwardsPosterImage(year: number): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">` +
    `<defs>` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#0284c7"/>` +
    `<stop offset="65%" stop-color="#38bdf8"/>` +
    `<stop offset="100%" stop-color="#e0f2fe"/>` +
    `</linearGradient>` +
    `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#fef08a"/>` +
    `<stop offset="50%" stop-color="#f59e0b"/>` +
    `<stop offset="100%" stop-color="#b45309"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="400" height="400" fill="url(#sky)"/>` +
    `<circle cx="290" cy="115" r="78" fill="#ffffff" opacity="0.22"/>` +
    `<ellipse cx="200" cy="360" rx="220" ry="95" fill="#16a34a" opacity="0.88"/>` +
    `<ellipse cx="200" cy="375" rx="190" ry="70" fill="#15803d"/>` +
    `<text x="200" y="64" text-anchor="middle" fill="#ffffff" font-family="Arial Black,sans-serif" font-weight="900" font-size="22" letter-spacing="4">${year}</text>` +
    `<text x="200" y="132" text-anchor="middle" fill="#ffffff" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="68" letter-spacing="4">DADA</text>` +
    `<text x="200" y="168" text-anchor="middle" fill="#fef08a" font-family="Arial,sans-serif" font-weight="800" font-size="22" letter-spacing="7">AWARDS</text>` +
    `<path d="M168 205h64l-8 56c-2 15-12 25-24 25s-22-10-24-25l-8-56z" fill="url(#gold)" stroke="#fffbeb" stroke-width="2.5"/>` +
    `<rect x="184" y="286" width="32" height="18" rx="3" fill="url(#gold)"/>` +
    `<rect x="166" y="304" width="68" height="14" rx="4" fill="#09090b"/>` +
    `<text x="200" y="352" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="800" font-size="13" letter-spacing="2">SEOUL · K-POP EXCELLENCE</text>` +
    `</svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function formatCompactCount(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return "0";
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.floor(num));
}

function findVideoForSong(videos: Video[] = [], songId?: string, songTitle?: string): Video | undefined {
  if (!videos || videos.length === 0) return undefined;
  const cleanTitle = (songTitle || "").toLowerCase().trim();
  const byTypeScore = (t: Video["type"]) => {
    if (t === "Music Video") return 4;
    if (t === "Live Performance") return 3;
    if (t === "Visualizer") return 2;
    if (t === "Lyric Video") return 1;
    return 0;
  };
  const matches = videos.filter((v) => {
    if (songId && v.songId === songId) return true;
    if (cleanTitle && v.title.toLowerCase().includes(cleanTitle)) return true;
    return false;
  });
  if (matches.length === 0) return undefined;
  return [...matches].sort((a, b) => byTypeScore(b.type) - byTypeScore(a.type))[0];
}

function cleanSongDisplayTitle(entryTitle: string, rawSong?: Song): string {
  if (rawSong?.title) return rawSong.title;
  return entryTitle;
}

export function processKpopChartsWeeklyPosts(params: {
  newDate: GameDate;
  updatedArtistsData: Record<string, ArtistData>;
  allPlayerArtistsAndGroups: Array<Artist | Group>;
  kiwiTop100: ChartEntry[];
  kiwiHot100: ChartEntry[];
  youViewGlobalMusicVideos: VideoChartEntry[];
  prevKiwiTop100?: ChartEntry[];
  prevKiwiHot100?: ChartEntry[];
  prevKiwiHistory?: ChartHistory;
  groupId?: string;
}): void {
  const {
    newDate,
    updatedArtistsData,
    allPlayerArtistsAndGroups,
    kiwiTop100,
    kiwiHot100,
    youViewGlobalMusicVideos,
    prevKiwiTop100 = [],
    prevKiwiHistory = {},
    groupId,
  } = params;

  const currentAbsWeek = newDate.year * 52 + newDate.week;
  const top100No1 = kiwiTop100[0];
  const hot100No1 = kiwiHot100[0];

  for (const artistId of Object.keys(updatedArtistsData)) {
    const aData = updatedArtistsData[artistId];
    if (!aData) continue;
    const artistProfile = allPlayerArtistsAndGroups.find((a) => a.id === artistId);
    const artistName = artistProfile?.name || aData.name || "Artist";
    const isGroup = Boolean(
      (groupId && artistId === groupId) ||
        (artistProfile && Array.isArray((artistProfile as any).members) && (artistProfile as any).members.length > 0),
    );

    const kpopSongs = (aData.songs || []).filter((s) => s.genre === "K-Pop");
    const kpopReleases = (aData.releases || []).filter((r) =>
      r.songIds?.some((sid) => kpopSongs.some((ks) => ks.id === sid)),
    );
    const hasKpopProfile = (artistProfile as any)?.genre === "K-Pop";
    const hasChartingKiwiSong =
      kiwiTop100.some((e) => e.isPlayerSong && e.artist === artistName) ||
      kiwiHot100.some((e) => e.isPlayerSong && e.artist === artistName);

    if (!hasKpopProfile && kpopSongs.length === 0 && !hasChartingKiwiSong) {
      continue;
    }

    if (!aData.xUsers) aData.xUsers = [];
    if (!aData.xUsers.some((u) => u.id === "kpopcharts")) {
      aData.xUsers.push(kpopChartsXUser);
    }

    const postedKeys = new Set<string>(aData.kpopChartsPostedKeys || []);
    const newPosts: XPost[] = [];

    const pushPost = (
      key: string,
      content: string,
      image?: string,
      image2?: string,
      scale: "small" | "medium" | "big" = "medium",
    ) => {
      if (postedKeys.has(key)) return;
      postedKeys.add(key);
      const mult = scale === "big" ? 2.4 : scale === "small" ? 0.55 : 1.0;
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "kpopcharts",
        content,
        image,
        image2,
        likes: Math.floor((Math.random() * 16000 + 3800) * mult),
        retweets: Math.floor((Math.random() * 4800 + 950) * mult),
        views: Math.floor((Math.random() * 420000 + 95000) * mult),
        date: newDate,
      });
    };

    const artistImage =
      (artistProfile as any)?.image ||
      aData.artistImages?.[0] ||
      aData.image ||
      getArtistImage(artistName);

    // 1. Kiwi Weekly Chart TOP 100 (1..100 ONLY, Weekly, Kiwi)
    const artistTop100Entries = kiwiTop100.filter(
      (e) =>
        e.isPlayerSong &&
        e.rank <= 100 &&
        ((e.songId && kpopSongs.some((s) => s.id === e.songId)) || e.artist === artistName),
    );

    let triggeredKiwiSearch = false;

    for (const entry of artistTop100Entries) {
      const rawSong = kpopSongs.find((s) => s.id === entry.songId);
      const displayTitle = cleanSongDisplayTitle(entry.title, rawSong);
      const songCover = rawSong?.coverArt || entry.coverArt || artistImage;
      const mv = findVideoForSong(aData.videos, entry.songId, displayTitle);
      const secondImg = mv?.thumbnail || artistImage;

      const prevHist = prevKiwiHistory?.[`kiwi_top_${entry.uniqueId}`];
      const wasPrevTop100 = prevKiwiTop100.some((p) => p.uniqueId === entry.uniqueId);

      // Debut on Kiwi Weekly Chart (ranks 1-100)
      if (!wasPrevTop100 && (!prevHist || prevHist.weeksOnChart === 0)) {
        const text =
          entry.rank === 1
            ? `"${displayTitle}" by ${artistName} debuts at #1 on Kiwi Weekly Chart with ${formatCompactCount(entry.weeklyStreams || 0)} streams.`
            : `"${displayTitle}" by ${artistName} debuts at #${entry.rank} on Kiwi Weekly Chart.`;
        pushPost(`kiwi_debut_${entry.uniqueId}`, text, songCover, secondImg, entry.rank <= 10 ? "big" : "medium");
        if (entry.rank <= 10) triggeredKiwiSearch = true;
      } else if (entry.lastWeek === null && prevHist && prevHist.weeksOnChart > 0) {
        // Re-entry into Top 100 on Kiwi Weekly Chart
        pushPost(
          `kiwi_reentry_${entry.uniqueId}_w${newDate.year}_${newDate.week}`,
          `"${displayTitle}" by ${artistName} re-enters the Top 100 on Kiwi Weekly Chart at #${entry.rank}.`,
          songCover,
          artistImage,
          "medium",
        );
      } else if (entry.lastWeek !== null && entry.lastWeek - entry.rank >= 6) {
        // Big jump on Kiwi Weekly Chart
        pushPost(
          `kiwi_rise_${entry.uniqueId}_r${entry.rank}_w${newDate.year}_${newDate.week}`,
          `"${displayTitle}" by ${artistName} rises to #${entry.rank} (+${entry.lastWeek - entry.rank}) on Kiwi Weekly Chart.`,
          songCover,
          secondImg,
          entry.rank <= 10 ? "big" : "medium",
        );
      }

      // Double Crown (#1 on BOTH Kiwi TOP 100 & HOT 100)
      if (
        entry.rank === 1 &&
        top100No1?.uniqueId === entry.uniqueId &&
        hot100No1?.uniqueId === entry.uniqueId
      ) {
        pushPost(
          `kiwi_double_${entry.uniqueId}`,
          `"${displayTitle}" by ${artistName} hits #1 on both the Kiwi TOP 100 and HOT 100 Weekly Charts!`,
          songCover,
          secondImg,
          "big",
        );
        triggeredKiwiSearch = true;
      } else if (entry.rank === 1) {
        pushPost(
          `kiwi_top_no1_${entry.uniqueId}`,
          `"${displayTitle}" by ${artistName} reaches #1 on Kiwi Weekly Chart with ${formatCompactCount(entry.weeklyStreams || 0)} streams.`,
          songCover,
          secondImg,
          "big",
        );
        triggeredKiwiSearch = true;
      }
    }

    // 2. Kiwi HOT 100 Weekly Sales Chart (ranks 1..100)
    const artistHot100Entries = kiwiHot100.filter(
      (e) =>
        e.isPlayerSong &&
        e.rank <= 100 &&
        ((e.songId && kpopSongs.some((s) => s.id === e.songId)) || e.artist === artistName),
    );
    for (const hotEntry of artistHot100Entries) {
      const rawSong = kpopSongs.find((s) => s.id === hotEntry.songId);
      const displayTitle = cleanSongDisplayTitle(hotEntry.title, rawSong);
      const songCover = rawSong?.coverArt || hotEntry.coverArt || artistImage;
      if (hotEntry.rank === 1) {
        pushPost(
          `kiwi_hot_no1_${hotEntry.uniqueId}`,
          `"${displayTitle}" by ${artistName} tops the Kiwi HOT 100 Weekly Sales Chart at #1 with ${formatCompactCount(hotEntry.asiaDigitalSales ?? hotEntry.digitalSales ?? 0)} sales.`,
          songCover,
          artistImage,
          "big",
        );
        triggeredKiwiSearch = true;
      }
    }

    // 3. Music Video releases, view milestones & YouView Global Music Video Chart
    const artistKpopVideos = (aData.videos || []).filter((v) => {
      const linkedSong = aData.songs.find((s) => s.id === v.songId);
      if (linkedSong) return linkedSong.genre === "K-Pop";
      return hasKpopProfile;
    });

    for (const v of artistKpopVideos) {
      const linkedSong = aData.songs.find((s) => s.id === v.songId);
      const songCover = linkedSong?.coverArt;
      const cleanVidTitle = v.title.replace(/\s*\((Official\s+)?(Music Video|Lyric Video|Visualizer|Live Performance|DADA Awards Live)\)\s*/gi, "").trim() || v.title;

      // New MV/Visualizer drop this week
      if (
        v.releaseDate?.year === newDate.year &&
        v.releaseDate?.week === newDate.week &&
        (v.type === "Music Video" || v.type === "Live Performance" || v.type === "Visualizer" || v.type === "Lyric Video")
      ) {
        pushPost(
          `mv_drop_${v.id}`,
          `"${cleanVidTitle}" ${v.type} by ${artistName} has been released.`,
          v.thumbnail,
          songCover,
          "medium",
        );
        triggeredKiwiSearch = true;
      }

      // MV view milestones
      const milestones = [1_000_000_000, 500_000_000, 100_000_000, 50_000_000, 10_000_000, 1_000_000];
      const hitMilestone = milestones.find(
        (m) => (v.views || 0) >= m && !postedKeys.has(`mv_views_${v.id}_${m}`),
      );
      if (hitMilestone) {
        pushPost(
          `mv_views_${v.id}_${hitMilestone}`,
          `"${v.title}" by ${artistName} has surpassed ${formatCompactCount(hitMilestone)} views on YouView.`,
          v.thumbnail,
          undefined,
          hitMilestone >= 100_000_000 ? "big" : "medium",
        );
      }
    }

    // YouView Global Music Video Chart top 10
    for (const yv of youViewGlobalMusicVideos) {
      if (!yv.isPlayerVideo || yv.rank > 10) continue;
      const matchesArtist =
        yv.artist === artistName ||
        (yv.videoId && artistKpopVideos.some((v) => v.id === yv.videoId));
      if (!matchesArtist) continue;
      const key = yv.rank === 1 ? `yv_no1_${yv.uniqueId}` : `yv_top10_${yv.uniqueId}`;
      pushPost(
        key,
        `"${yv.title}" by ${artistName} reaches #${yv.rank} on the YouView Global Music Video Chart.`,
        yv.thumbnail,
        undefined,
        yv.rank === 1 ? "big" : "medium",
      );
    }

    // 4. Anniversaries ("N years ago today, <Artist> released '<Song>'.")
    let annivPosted = 0;
    const annivCandidates = [
      ...kpopSongs
        .filter((s) => s.isReleased && !s.isTakenDown && s.releaseDate && s.releaseDate.week === newDate.week && newDate.year > s.releaseDate.year)
        .map((s) => ({
          id: s.id,
          title: s.title,
          yearsAgo: newDate.year - s.releaseDate!.year,
          score: s.streams || 0,
          cover: s.coverArt,
          mvThumb: findVideoForSong(aData.videos, s.id, s.title)?.thumbnail,
        })),
      ...kpopReleases
        .filter((r) => r.type !== "Single" && r.releaseDate && r.releaseDate.week === newDate.week && newDate.year > r.releaseDate.year)
        .map((r) => ({
          id: r.id,
          title: r.title,
          yearsAgo: newDate.year - r.releaseDate!.year,
          score: (r.firstWeekStreams || 0) * 2,
          cover: r.coverArt,
          mvThumb: undefined as string | undefined,
        })),
    ].sort((a, b) => b.score - a.score);

    for (const item of annivCandidates) {
      if (annivPosted >= 2) break;
      const key = `anniv_${item.id}_y${newDate.year}`;
      if (postedKeys.has(key)) continue;
      pushPost(
        key,
        `${item.yearsAgo} ${item.yearsAgo === 1 ? "year" : "years"} ago today, ${artistName} released "${item.title}".`,
        item.mvThumb || item.cover || artistImage,
        undefined,
        "medium",
      );
      annivPosted++;
    }

    // 5. Comeback Report (scheduled releases, pending label submissions, or teased studio tracks)
    const upcomingSubs = (aData.labelSubmissions || []).filter((sub) => {
      if (sub.status === "rejected" || !sub.release?.releaseDate) return false;
      const relAbs = sub.release.releaseDate.year * 52 + sub.release.releaseDate.week;
      if (relAbs <= currentAbsWeek) return false;
      const subSongs = (aData.songs || []).filter((s) => sub.release.songIds?.includes(s.id));
      return subSongs.some((s) => s.genre === "K-Pop") || hasKpopProfile;
    });

    for (const sub of upcomingSubs) {
      const rel = sub.release;
      const projLabel =
        rel.type === "EP" ? "a mini album" : rel.type === "Single" ? "a new single" : "a studio album";
      pushPost(
        `comeback_sub_${sub.id}`,
        `${artistName} will reportedly make ${isGroup ? "their" : "a"} comeback in Week ${rel.releaseDate.week} with ${projLabel} "${rel.title}".`,
        rel.coverArt || artistImage,
        undefined,
        "big",
      );
    }

    // Check unreleased scheduled releases
    const upcomingReleases = (aData.releases || []).filter((rel) => {
      if (!rel.releaseDate) return false;
      const relAbs = rel.releaseDate.year * 52 + rel.releaseDate.week;
      if (relAbs <= currentAbsWeek) return false;
      const relSongs = (aData.songs || []).filter((s) => rel.songIds?.includes(s.id));
      return relSongs.some((s) => s.genre === "K-Pop") || hasKpopProfile;
    });

    for (const rel of upcomingReleases) {
      const projLabel =
        rel.type === "EP" ? "a mini album" : rel.type === "Single" ? "a new single" : "a studio album";
      pushPost(
        `comeback_rel_${rel.id}`,
        `${artistName} will reportedly make ${isGroup ? "their" : "a"} comeback in Week ${rel.releaseDate.week} with ${projLabel} "${rel.title}".`,
        rel.coverArt || artistImage,
        undefined,
        "big",
      );
    }

    // Occasional studio comeback buzz if preparing unreleased K-Pop songs
    const unreleasedKpopCount = kpopSongs.filter((s) => !s.isReleased && !s.isTakenDown).length;
    if (
      unreleasedKpopCount >= 2 &&
      (aData.hype || 0) >= 45 &&
      upcomingSubs.length === 0 &&
      upcomingReleases.length === 0
    ) {
      const block = Math.floor(currentAbsWeek / 12);
      if (Math.random() < 0.25) {
        pushPost(
          `comeback_buzz_${block}`,
          `${artistName} will reportedly make ${isGroup ? "their" : "a"} comeback soon with a new ${unreleasedKpopCount >= 4 ? "mini album" : "release"}.`,
          artistImage,
          undefined,
          "medium",
        );
      }
    }

    // 6. Trending #1 on Kiwi search
    const newKpopReleaseThisWeek = kpopReleases.some(
      (r) => r.releaseDate?.year === newDate.year && r.releaseDate?.week === newDate.week,
    );
    const searchWindowKey = `kiwi_search_${newDate.year}_b${Math.floor(newDate.week / 6)}`;
    if (
      (triggeredKiwiSearch ||
        newKpopReleaseThisWeek ||
        ((aData.hype || 0) >= 68 && (aData.popularity || 0) >= 55 && Math.random() < 0.16)) &&
      !postedKeys.has(searchWindowKey)
    ) {
      pushPost(
        searchWindowKey,
        `${artistName} is trending at #1 on Kiwi search.`,
        artistImage,
        undefined,
        "medium",
      );
    }

    if (newPosts.length > 0) {
      aData.xPosts.unshift(...newPosts);
    }
    aData.kpopChartsPostedKeys = Array.from(postedKeys).slice(-400);
  }
}
