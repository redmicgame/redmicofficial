import type { ArtistData, ChartHistory, Email, GameDate, GameState, XPost, XUser } from '../types';

export const TWO_YEARS_IN_WEEKS = 104;
export const MAX_DAILY_STREAM_DAYS = 56;
export const MAX_NPC_POST_WINDOW = 120;
export const MAX_WEEKLY_EMPTY_ARCHIVE_WEEKS = 26;
export const MAX_CHAT_MESSAGES_PER_THREAD = 80;

export const toTotalWeeks = (d?: { year?: number; week?: number }): number => {
  if (!d) return 0;
  return (d.year || 1) * 52 + (d.week || 1);
};

// Fast structural deep-clone avoiding giant temporary UTF-16 JSON string allocations
export const fastClone = <T>(val: T): T => {
  if (val === null || typeof val !== 'object') {
    return val;
  }

  if (Array.isArray(val)) {
    const len = val.length;
    if (len === 0) return [] as unknown as T;
    const first = val[0];
    // Fast-path primitive arrays (dailyStreams, chartRun, numbers, strings)
    if (first === null || typeof first !== 'object') {
      return val.slice() as unknown as T;
    }
    const copy = new Array(len);
    for (let i = 0; i < len; i++) {
      copy[i] = fastClone(val[i]);
    }
    return copy as unknown as T;
  }

  if (val instanceof Date) {
    return new Date(val.getTime()) as unknown as T;
  }

  const out: Record<string, any> = {};
  for (const key in val) {
    if (Object.prototype.hasOwnProperty.call(val, key)) {
      const prop = (val as any)[key];
      out[key] = prop !== null && typeof prop === 'object' ? fastClone(prop) : prop;
    }
  }
  return out as T;
};

const hasCriticalUnresolvedOffer = (email: Email): boolean => {
  const offer: any = email.offer;
  if (!offer) return false;
  if (offer.type === 'billionsClub' && !offer.hasUploadedImage) return true;
  if (offer.type === 'tvPerformanceOffer' && !offer.isAccepted) return true;
  if (offer.type === 'festivalOffer' && !offer.isSubmitted) return true;
  if (offer.type === 'festivalSelection' && !offer.isSetlistSelected) return true;
  if (
    (offer.type === 'actingTrailerUpload' ||
      offer.type === 'actingCoverUpload' ||
      offer.type === 'giveBirth' ||
      offer.type === 'brandAcquisition') &&
    !offer.isAnswered
  ) {
    return true;
  }
  return false;
};

/**
 * Deletes READ emails older than 2 in-game years (104 weeks).
 * Always preserves ALL unread emails and critical unresolved story/offer emails.
 */
export const pruneOldInboxEmails = (
  inbox: Email[] | undefined,
  currentDate: GameDate
): Email[] => {
  if (!inbox || inbox.length === 0) return [];
  const currentTotal = toTotalWeeks(currentDate);

  return inbox.filter((email) => {
    if (!email) return false;
    if (!email.isRead) return true;
    if (hasCriticalUnresolvedOffer(email)) return true;
    const emailTotal = toTotalWeeks(email.date || currentDate);
    return currentTotal - emailTotal <= TWO_YEARS_IN_WEEKS;
  });
};

/**
 * Compacts historical chart runs for inactive NPC entries across any ChartHistory dictionary
 * while keeping 100% of player items (all chartRun and metadata) intact forever.
 */
export const compactChartHistoryInPlace = (
  history: ChartHistory | undefined,
  activeIds: Set<string>,
  playerIds: Set<string>
): void => {
  if (!history) return;
  for (const uniqueId in history) {
    if (playerIds.has(uniqueId) || activeIds.has(uniqueId)) continue;
    const entry = history[uniqueId];
    if (!entry) continue;
    if (entry.chartRun && entry.chartRun.length > 8) {
      delete entry.chartRun;
    }
    if (entry.chartRunEntries && entry.chartRunEntries.length > 8) {
      delete entry.chartRunEntries;
    }
  }
};

export interface WeeklyChartArchiveRow {
  year: number;
  week: number;
  entries: any[];
}

/**
 * Preserves 100% of weekly archive snapshots where the player appeared on the chart.
 * Compacts old NPC-only weeks (>26 weeks old with 0 player entries).
 */
export const compactWeeklyChartArchive = (
  archive: WeeklyChartArchiveRow[] | undefined,
  currentDate: GameDate
): WeeklyChartArchiveRow[] => {
  if (!archive || archive.length === 0) return [];
  const currentTotal = toTotalWeeks(currentDate);

  return archive.filter((row) => {
    if (!row) return false;
    if (row.entries && row.entries.length > 0) return true;
    return currentTotal - toTotalWeeks(row) <= MAX_WEEKLY_EMPTY_ARCHIVE_WEEKS;
  });
};

export const buildPlayerXIdSet = (
  xUsers: XUser[] | undefined,
  artistId: string,
  artistName?: string,
  selectedPlayerXUserId?: string,
  activeArtistId?: string | null
): Set<string> => {
  const ids = new Set<string>(['player']);
  if (artistId) ids.add(artistId);
  if (selectedPlayerXUserId) ids.add(selectedPlayerXUserId);
  if (activeArtistId) ids.add(activeArtistId);

  const playerHandle = artistName ? artistName.replace(/\s/g, '').toLowerCase() : '';
  if (xUsers) {
    for (let i = 0; i < xUsers.length; i++) {
      const u = xUsers[i];
      if (!u) continue;
      if (u.isPlayer || (playerHandle && u.username?.toLowerCase() === playerHandle)) {
        ids.add(u.id);
      }
    }
  }
  return ids;
};

export const isUserXPost = (
  post: XPost,
  playerIds: Set<string>,
  playerPostIds?: Set<string>
): boolean => {
  const anyPost = post as any;
  if (playerIds.has(post.authorId)) return true;
  if (post.repostedBy && playerIds.has(post.repostedBy)) return true;
  if (anyPost.isPlayerPost === true || anyPost.repostedByPlayer === true) return true;
  if (post.isPinned === true || post.isHighlight === true) return true;
  if (anyPost.replyToAuthorId && playerIds.has(anyPost.replyToAuthorId)) return true;
  if (post.replyToId && playerPostIds?.has(post.replyToId)) return true;
  return false;
};

const isRecentMediaCardPost = (post: XPost, currentDate?: GameDate): boolean => {
  if (
    post.authorId !== 'chartdata' &&
    post.authorId !== 'kpopcharts' &&
    post.authorId !== 'dadaawards' &&
    post.authorId !== 'dionstats' &&
    !post.popBaseAlbumCard &&
    !post.dionStatsCard
  ) {
    return false;
  }
  if (!post.date || !currentDate) return true;
  return toTotalWeeks(currentDate) - toTotalWeeks(post.date) <= 8;
};

export const compactArtistXPosts = (
  xPosts: XPost[] | undefined,
  xUsers: XUser[] | undefined,
  artistId: string,
  artistName?: string,
  options?: {
    currentDate?: GameDate;
    selectedPlayerXUserId?: string;
    activeArtistId?: string | null;
    maxNpcPosts?: number;
  }
): XPost[] => {
  if (!xPosts || xPosts.length === 0) return [];
  const playerIds = buildPlayerXIdSet(
    xUsers,
    artistId,
    artistName,
    options?.selectedPlayerXUserId,
    options?.activeArtistId
  );

  const playerPostIds = new Set<string>();
  for (let i = 0; i < xPosts.length; i++) {
    const p = xPosts[i];
    if (p && (playerIds.has(p.authorId) || (p as any).isPlayerPost)) {
      playerPostIds.add(p.id);
    }
  }

  const maxNpc = options?.maxNpcPosts ?? MAX_NPC_POST_WINDOW;
  let npcCount = 0;
  const result: XPost[] = [];

  for (let i = 0; i < xPosts.length; i++) {
    const post = xPosts[i];
    if (!post) continue;
    if (isUserXPost(post, playerIds, playerPostIds) || isRecentMediaCardPost(post, options?.currentDate)) {
      result.push(post);
      continue;
    }
    npcCount++;
    if (npcCount <= maxNpc) {
      if (npcCount > 20 && post.comments && post.comments.length > 8) {
        result.push({ ...post, comments: post.comments.slice(0, 8) });
      } else {
        result.push(post);
      }
    }
  }
  return result;
};

export const compactAllChartHistories = (
  state: Pick<
    GameState,
    | 'billboardHot100'
    | 'billboardTopAlbums'
    | 'billboardBubblingUnder25'
    | 'ukSinglesChart'
    | 'ukAlbumsChart'
    | 'spotifyGlobalMusicVideos'
    | 'youViewGlobalMusicVideos'
    | 'kiwiTop100'
    | 'kiwiHot100'
    | 'hotPopSongs'
    | 'hotRapRnb'
    | 'electronicChart'
    | 'countryChart'
    | 'chartHistory'
    | 'albumChartHistory'
    | 'ukSinglesChartHistory'
    | 'ukAlbumsChartHistory'
    | 'videoChartHistory'
    | 'youViewVideoChartHistory'
    | 'kiwiChartHistory'
    | 'hotPopSongsHistory'
    | 'hotRapRnbHistory'
    | 'electronicChartHistory'
    | 'countryChartHistory'
    | 'bubblingUnderHistory'
  >,
  playerSongIds: Set<string>,
  playerAlbumIds: Set<string>
): void => {
  const activeHot100Ids = new Set((state.billboardHot100 || []).map((s) => s.uniqueId));
  const activeAlbumIds = new Set((state.billboardTopAlbums || []).map((a) => a.uniqueId));
  const activeUkSingleIds = new Set((state.ukSinglesChart || []).map((s) => s.uniqueId));
  const activeUkAlbumIds = new Set((state.ukAlbumsChart || []).map((a) => a.uniqueId));
  const activeVideoIds = new Set((state.spotifyGlobalMusicVideos || []).map((v) => v.uniqueId));
  const activeYouViewIds = new Set((state.youViewGlobalMusicVideos || []).map((v) => v.uniqueId));
  const activeKiwiIds = new Set([
    ...(state.kiwiTop100 || []).map((s) => s.uniqueId),
    ...(state.kiwiHot100 || []).map((s) => s.uniqueId),
  ]);
  const activePopIds = new Set((state.hotPopSongs || []).map((s) => s.uniqueId));
  const activeRapIds = new Set((state.hotRapRnb || []).map((s) => s.uniqueId));
  const activeElecIds = new Set((state.electronicChart || []).map((s) => s.uniqueId));
  const activeCountryIds = new Set((state.countryChart || []).map((s) => s.uniqueId));
  const activeBubblingIds = new Set((state.billboardBubblingUnder25 || []).map((s) => s.uniqueId));

  compactChartHistoryInPlace(state.chartHistory, activeHot100Ids, playerSongIds);
  compactChartHistoryInPlace(state.albumChartHistory, activeAlbumIds, playerAlbumIds);
  compactChartHistoryInPlace(state.ukSinglesChartHistory, activeUkSingleIds, playerSongIds);
  compactChartHistoryInPlace(state.ukAlbumsChartHistory, activeUkAlbumIds, playerAlbumIds);
  compactChartHistoryInPlace(state.videoChartHistory, activeVideoIds, playerSongIds);
  compactChartHistoryInPlace(state.youViewVideoChartHistory, activeYouViewIds, playerSongIds);
  compactChartHistoryInPlace(state.kiwiChartHistory, activeKiwiIds, playerSongIds);
  compactChartHistoryInPlace(state.hotPopSongsHistory, activePopIds, playerSongIds);
  compactChartHistoryInPlace(state.hotRapRnbHistory, activeRapIds, playerSongIds);
  compactChartHistoryInPlace(state.electronicChartHistory, activeElecIds, playerSongIds);
  compactChartHistoryInPlace(state.countryChartHistory, activeCountryIds, playerSongIds);

  if (state.bubblingUnderHistory) {
    for (const uniqueId in state.bubblingUnderHistory) {
      if (!playerSongIds.has(uniqueId) && !activeBubblingIds.has(uniqueId)) {
        delete state.bubblingUnderHistory[uniqueId];
      }
    }
  }
};

/**
 * Self-healing compaction pass executed when loading an existing (possibly legacy heavy) save.
 */
export const compactGameStateOnLoad = (state: GameState): GameState => {
  if (!state || !state.artistsData) return state;

  const currentDate = state.date || { year: 2024, week: 1 };
  const allPlayerSongIds = new Set<string>();
  const allPlayerAlbumIds = new Set<string>();

  const collectArtistName = (id: string): string | undefined => {
    if (state.soloArtist?.id === id) return state.soloArtist.name;
    if (state.group?.id === id) return state.group.name;
    const member = state.group?.members?.find((m) => m.id === id);
    if (member) return member.name;
    const extra = state.extraPlayableArtists?.find((a) => a.id === id);
    if (extra) return extra.name;
    return undefined;
  };

  for (const aId in state.artistsData) {
    const aData: ArtistData = state.artistsData[aId];
    if (!aData) continue;

    aData.songs?.forEach((s) => {
      if (s?.id) allPlayerSongIds.add(s.id);
    });
    aData.releases?.forEach((r) => {
      if (r?.id) allPlayerAlbumIds.add(r.id);
    });

    // 1. Prune read emails older than 2 in-game years
    if (aData.inbox && aData.inbox.length > 0) {
      aData.inbox = pruneOldInboxEmails(aData.inbox, currentDate);
    }

    // 2. Cap legacy dailyStreams arrays on songs
    if (aData.songs && aData.songs.length > 0) {
      for (let i = 0; i < aData.songs.length; i++) {
        const s = aData.songs[i];
        if (s?.dailyStreams && s.dailyStreams.length > MAX_DAILY_STREAM_DAYS) {
          s.dailyStreams = s.dailyStreams.slice(-MAX_DAILY_STREAM_DAYS);
        }
      }
    }

    // 3. Cap legacy spotifyDailyViews on videos
    if (aData.videos && aData.videos.length > 0) {
      for (let i = 0; i < aData.videos.length; i++) {
        const v = aData.videos[i];
        if (v?.spotifyDailyViews && v.spotifyDailyViews.length > MAX_DAILY_STREAM_DAYS) {
          v.spotifyDailyViews = v.spotifyDailyViews.slice(-MAX_DAILY_STREAM_DAYS);
        }
      }
    }

    // 4. Compact social posts (preserving 100% of player content)
    const artistName = collectArtistName(aId) || aData.name;
    if (aData.xPosts && aData.xPosts.length > MAX_NPC_POST_WINDOW) {
      aData.xPosts = compactArtistXPosts(aData.xPosts, aData.xUsers, aId, artistName, {
        currentDate,
        selectedPlayerXUserId: aData.selectedPlayerXUserId,
        activeArtistId: state.activeArtistId,
      });
    }

    // 5. Cap bloated DM threads
    if (aData.xChats && aData.xChats.length > 0) {
      for (let i = 0; i < aData.xChats.length; i++) {
        const chat = aData.xChats[i];
        if (chat?.messages && chat.messages.length > MAX_CHAT_MESSAGES_PER_THREAD) {
          chat.messages = chat.messages.slice(-MAX_CHAT_MESSAGES_PER_THREAD);
        }
      }
    }

    // 6. Cap historical feed / stream logs
    if (aData.streamsHistory && aData.streamsHistory.length > 104) {
      aData.streamsHistory = aData.streamsHistory.slice(-104);
    }
    if (Array.isArray(aData.followersHistory) && aData.followersHistory.length > 104) {
      aData.followersHistory = aData.followersHistory.slice(-104);
    }
    if (aData.redditPosts && aData.redditPosts.length > 50) {
      aData.redditPosts = aData.redditPosts.slice(0, 50);
    }
    if (aData.mySpaceData?.feedPosts && aData.mySpaceData.feedPosts.length > 60) {
      aData.mySpaceData.feedPosts = aData.mySpaceData.feedPosts.slice(0, 60);
    }
  }

  // 7. Compact retired NPC chart runs across ALL chart histories (preserving all player runs)
  compactAllChartHistories(state, allPlayerSongIds, allPlayerAlbumIds);

  // 8. Compact weekly archives (keep 100% of player-charting weeks, drop old empty shells)
  if (state.billboardHot100WeeklyArchive) {
    state.billboardHot100WeeklyArchive = compactWeeklyChartArchive(
      state.billboardHot100WeeklyArchive,
      currentDate
    );
  }
  if (state.ukSinglesChartWeeklyArchive) {
    state.ukSinglesChartWeeklyArchive = compactWeeklyChartArchive(
      state.ukSinglesChartWeeklyArchive,
      currentDate
    );
  }

  return state;
};
