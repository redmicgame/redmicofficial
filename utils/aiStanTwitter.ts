import type { ArtistData, GameDate, NpcSong, XComment, XPost, XUser } from '../types';
import { getArtistColorAvatar } from '../constants';

export type StanTwitterMode = 'timeline' | 'drama' | 'release' | 'chart';

interface ServerGeneratedReply {
  displayName: string;
  handle: string;
  content: string;
}

interface ServerGeneratedTweet {
  displayName: string;
  handle: string;
  archetype: 'stan' | 'hater' | 'chart_nerd' | 'meme' | 'popbase' | 'defender' | 'theorist';
  content: string;
  replies: ServerGeneratedReply[];
  engagementTier: 'viral' | 'big' | 'normal';
}

export interface GenerateStanTwitterResult {
  posts: XPost[];
  users: XUser[];
}

function makeAiErrorMessage(status: number, rawMessage?: string): string {
  const msg = rawMessage || 'Could not generate AI Y posts right now.';
  if (status === 403 || msg.toLowerCase().includes('api_key') || msg.toLowerCase().includes('permission_denied')) {
    return 'AI service key is missing or invalid. Please check your app Secrets configuration.';
  }
  if (status === 429 || msg.toLowerCase().includes('resource_exhausted')) {
    return 'AI rate limit reached. Please wait a moment and try again.';
  }
  return msg;
}

export async function fetchAiStanTwitterPosts(params: {
  artistName: string;
  artistData: ArtistData;
  date: GameDate;
  npcs?: NpcSong[];
  hot100?: Array<{ id?: string; title?: string; artist?: string; rank?: number }>;
  mode?: StanTwitterMode;
}): Promise<GenerateStanTwitterResult> {
  const { artistName, artistData, date, npcs = [], hot100 = [], mode = 'timeline' } = params;

  const releasedSongs = (artistData.songs || [])
    .filter((s) => s.isReleased && !s.isTakenDown)
    .sort((a, b) => (b.streams || 0) - (a.streams || 0))
    .slice(0, 5)
    .map((s) => {
      const chartEntry = hot100.find(
        (h) => h.id === s.id || (h.title?.toLowerCase() === s.title.toLowerCase() && h.artist?.toLowerCase() === artistName.toLowerCase())
      );
      return {
        title: s.title,
        streams: s.streams || 0,
        chartRank: chartEntry?.rank ?? null,
        peak: (chartEntry as any)?.peak ?? null,
      };
    });

  const latestReleases = (artistData.releases || [])
    .slice(-4)
    .reverse()
    .map((r) => ({
      title: r.title,
      type: r.type,
      score: r.review?.score ?? null,
    }));

  const rivalArtists = Array.from(
    new Set(
      npcs
        .slice(0, 30)
        .map((n) => n.artist)
        .filter((a) => a && a.toLowerCase() !== artistName.toLowerCase())
    )
  ).slice(0, 5);

  const activeRel = artistData.relationships?.find(
    (r) => r.status === 'dating' || r.status === 'engaged' || r.status === 'married'
  );
  const exRel = artistData.relationships?.find(
    (r) => r.status === 'ex' || r.status === 'divorcing'
  );

  const playerUser = (artistData.xUsers || []).find((u) => u.isPlayer);
  const latestPlayerPost = playerUser
    ? (artistData.xPosts || []).find((p) => p.authorId === playerUser.id && !p.isRepost)?.content || null
    : null;

  const latestHeadline = (artistData.xPosts || []).find(
    (p) => p.authorId === 'popbase' || p.authorId === 'popcrave' || p.authorId === 'tmz'
  )?.content || null;

  const response = await fetch('/api/ai/stan-posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      artistName,
      genre: artistData.songs?.[0]?.genre || 'Pop',
      year: date.year,
      week: date.week,
      popularity: artistData.popularity ?? 50,
      hype: artistData.hype ?? 100,
      publicImage: artistData.publicImage ?? 75,
      careerStage: artistData.careerStage || 'neutral',
      followers: artistData.followers ?? 50000,
      latestSongs: releasedSongs,
      latestReleases,
      rivalArtists,
      partnerName: activeRel?.partnerName || null,
      exName: exRel?.partnerName || null,
      recentHeadline: latestHeadline,
      recentPlayerPost: latestPlayerPost,
      mode,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(makeAiErrorMessage(response.status, payload?.error));
  }

  const tweets: ServerGeneratedTweet[] = Array.isArray(payload?.posts) ? payload.posts : [];
  if (tweets.length === 0) {
    throw new Error('AI returned no posts. Try again.');
  }

  const popScale = Math.max(0.6, Math.min(25, (artistData.popularity || 30) / 20));
  const usersById = new Map<string, XUser>();
  const posts: XPost[] = [];

  for (const tw of tweets) {
    const cleanHandle = (tw.handle || 'stanacc').replace(/^@/, '').toLowerCase();
    const isPopBase = tw.archetype === 'popbase' || cleanHandle.includes('popbase');
    const isChart = tw.archetype === 'chart_nerd' || cleanHandle.includes('chart');
    const authorId = isPopBase
      ? 'popbase'
      : isChart && Math.random() < 0.45
      ? 'chartdata'
      : `ai_${cleanHandle}`;

    if (authorId !== 'popbase' && authorId !== 'chartdata' && !usersById.has(authorId)) {
      usersById.set(authorId, {
        id: authorId,
        name: tw.displayName || cleanHandle,
        username: cleanHandle,
        avatar: getArtistColorAvatar(tw.displayName || cleanHandle),
        isVerified: isChart ? 'blue' : tw.engagementTier === 'viral' && Math.random() < 0.3 ? 'blue' : false,
        bio:
          tw.archetype === 'hater'
            ? 'strictly honest music takes. ratios welcome.'
            : tw.archetype === 'chart_nerd'
            ? 'numbers, charts & streaming receipts.'
            : tw.archetype === 'theorist'
            ? 'connecting every clue since day 1'
            : `${artistName.toLowerCase()} enthusiast ✨`,
        followersCount:
          tw.engagementTier === 'viral'
            ? Math.floor(18000 + Math.random() * 140000)
            : Math.floor(1200 + Math.random() * 22000),
        followingCount: Math.floor(150 + Math.random() * 900),
      });
    }

    const baseLikes =
      tw.engagementTier === 'viral'
        ? (28000 + Math.random() * 95000) * popScale
        : tw.engagementTier === 'big'
        ? (6500 + Math.random() * 24000) * popScale
        : (600 + Math.random() * 4800) * popScale;
    const likes = Math.max(120, Math.round(baseLikes));
    const retweets = Math.max(18, Math.round(likes * (0.14 + Math.random() * 0.16)));
    const views = Math.max(likes * 12, Math.round(likes * (18 + Math.random() * 32)));

    const comments: XComment[] = (tw.replies || []).map((rep, idx) => {
      const rHandle = (rep.handle || `fan_${idx}`).replace(/^@/, '').toLowerCase();
      const rUserId = `ai_rep_${rHandle}`;
      if (!usersById.has(rUserId)) {
        usersById.set(rUserId, {
          id: rUserId,
          name: rep.displayName || rHandle,
          username: rHandle,
          avatar: getArtistColorAvatar(rep.displayName || rHandle),
          isVerified: false,
          followersCount: Math.floor(200 + Math.random() * 8500),
          followingCount: Math.floor(100 + Math.random() * 600),
        });
      }
      return {
        id: crypto.randomUUID(),
        authorId: rUserId,
        content: rep.content,
        likes: Math.max(5, Math.round(likes * (0.04 + Math.random() * 0.12))),
        date,
      };
    });

    posts.push({
      id: crypto.randomUUID(),
      authorId,
      content: tw.content,
      likes,
      retweets,
      views,
      comments,
      date,
      isAiGenerated: true,
    } as XPost);
  }

  return {
    posts,
    users: Array.from(usersById.values()),
  };
}

export async function fetchAiText(params: {
  prompt: string;
  systemInstruction?: string;
  jsonMode?: boolean;
}): Promise<string> {
  const response = await fetch('/api/ai/text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(makeAiErrorMessage(response.status, payload?.error));
  }
  return String(payload?.text || '').trim();
}
