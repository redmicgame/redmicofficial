import {
  ArtistData,
  GameDate,
  InstagramFeedPostItem,
  Song,
  TicBoostCampaign,
  TicBoostCreator,
  TicBoostSoundInsights,
  TicBoostSoundVersion,
  XPost,
} from "../types";

export const TICBOOST_MIN_POOL = 10_000;
export const TICBOOST_MAX_POOL = 10_000_000;
export const TICBOOST_MIN_WEEKS = 1;
export const TICBOOST_MAX_WEEKS = 4;

const CREATOR_POOL: {
  handle: string;
  displayName: string;
  color: string;
  tier: "Tier 1" | "Tier 2" | "Tier 3";
  style: string;
}[] = [
  { handle: "@velvetedits", displayName: "Mina Sato", color: "#111827", tier: "Tier 1", style: "Fandom Video Edits" },
  { handle: "@choigraphics", displayName: "Devon Cho", color: "#1D4ED8", tier: "Tier 1", style: "Artist / Idol Appreciation" },
  { handle: "@ninaframes", displayName: "Nina Morales", color: "#9333EA", tier: "Tier 1", style: "Aesthetic Lifestyle & Fashion" },
  { handle: "@kieran.cuts", displayName: "Kieran Brooks", color: "#0F766E", tier: "Tier 1", style: "Beat-Matched Cinema Edits" },
  { handle: "@soren.loops", displayName: "Soren Lind", color: "#B91C1C", tier: "Tier 2", style: "Dance & Transition Clips" },
  { handle: "@zayna.pov", displayName: "Zayna Patel", color: "#C2410C", tier: "Tier 2", style: "POV Storytelling" },
  { handle: "@taliareels", displayName: "Talia Reyes", color: "#BE123C", tier: "Tier 2", style: "Concert & Lyric Edits" },
  { handle: "@jakeyoung.mov", displayName: "Jake Young", color: "#334155", tier: "Tier 2", style: "Late-Night Car Edits" },
  { handle: "@imani.looks", displayName: "Imani Grant", color: "#7C2D12", tier: "Tier 3", style: "Outfit Transitions" },
  { handle: "@leo.frames", displayName: "Leo Navarro", color: "#065F46", tier: "Tier 3", style: "Sports & Hype Edits" },
  { handle: "@claire.sync", displayName: "Claire Kim", color: "#4338CA", tier: "Tier 3", style: "Slow-Burn Edits" },
  { handle: "@omar.edits", displayName: "Omar Haddad", color: "#3F3F46", tier: "Tier 3", style: "Transition Compilations" },
];

export const addWeeksToDate = (date: GameDate, weeksToAdd: number): GameDate => {
  let year = date.year;
  let week = date.week + weeksToAdd;
  while (week > 52) {
    week -= 52;
    year += 1;
  }
  while (week < 1) {
    week += 52;
    year -= 1;
  }
  return { ...date, year, week, day: date.day || 1 };
};

export const getFeaturedArtistName = (song: Song): string | undefined => {
  if (song.features && song.features.length > 0 && song.features[0]?.trim()) {
    return song.features[0].trim();
  }
  if (song.collaboration?.artistName?.trim()) {
    return song.collaboration.artistName.trim();
  }
  return undefined;
};

export const buildSoundVersions = (song: Song, encourageFeaturedVerse: boolean): TicBoostSoundVersion[] => {
  const featured = getFeaturedArtistName(song);
  const hookTime = 24 + ((song.title.length * 3) % 14);
  const hookSecStr = `0:${String(hookTime).padStart(2, "0")}`;

  const versions: TicBoostSoundVersion[] = [
    {
      id: "main_hook",
      label: "49s version",
      durationSec: 49,
      description: `49s version opening on the "${song.title}" build into the main chorus hook near ${hookSecStr}.`,
      isFeaturedVerse: false,
    },
  ];

  if (featured) {
    const firstWord = featured.split(/\s+/)[0];
    versions.push({
      id: "featured_verse",
      label: "43s version",
      durationSec: 43,
      description: encourageFeaturedVerse
        ? `43s version with ${firstWord}'s verse and the title hook near 0:31. Strongly prioritized for creator payouts.`
        : `43s version featuring ${firstWord}'s verse transitioning straight into the chorus drop near 0:31.`,
      isFeaturedVerse: true,
    });
  } else {
    versions.push({
      id: "chorus_drop",
      label: "30s sped hook",
      durationSec: 30,
      description: `30s punchy clip starting 4 seconds before the "${song.title}" drop — built for fast transitions and edits.`,
      isFeaturedVerse: false,
    });
  }

  return versions;
};

export const getEditingPatternsForGenre = (
  genre: string | undefined,
  hasFeature: boolean,
): { summary: string; patterns: { label: string; percent: number }[] } => {
  const g = (genre || "").toLowerCase();
  if (g.includes("hip") || g.includes("rap") || g.includes("trap")) {
    return {
      summary:
        "High-contrast fit checks, rapid beat-sync cuts, and bold caption hooks timed to the verse switch.",
      patterns: [
        { label: hasFeature ? "Feature Verse Lip-Sync & Edits" : "Outfit & Lifestyle Transitions", percent: 48 },
        { label: "Sports & Hype Montages", percent: 32 },
        { label: "Late-Night Car & POV Clips", percent: 20 },
      ],
    };
  }
  if (g.includes("k-pop") || g.includes("kpop") || g.includes("dance") || g.includes("electro")) {
    return {
      summary:
        "Sharp choreography cuts, mirror transitions, and tight BPM-synced fancam edits using the chorus drop.",
      patterns: [
        { label: "Choreography & Dance Challenges", percent: 52 },
        { label: hasFeature ? "Duo / Feature Fancam Edits" : "Artist / Idol Appreciation", percent: 30 },
        { label: "Aesthetic Lifestyle & Fashion", percent: 18 },
      ],
    };
  }
  if (g.includes("r&b") || g.includes("soul") || g.includes("ballad") || g.includes("indie")) {
    return {
      summary:
        "Warm film-grain POV storytelling, slow-burn quote overlays, and soft crossfades anchored to the bridge.",
      patterns: [
        { label: "Slow-Burn POV & Relationship Edits", percent: 46 },
        { label: "Aesthetic Lifestyle & Fashion", percent: 31 },
        { label: "Fandom Video Edits", percent: 23 },
      ],
    };
  }
  return {
    summary:
      "Complex character edits with sharp beat-matching, text overlays quoting the hook, and dynamic crossfades between cinematic clips.",
    patterns: [
      { label: "Fandom Video Edits", percent: 50 },
      { label: hasFeature ? `${"Collab & "}Artist Appreciation` : "Artist / Idol Appreciation", percent: 30 },
      { label: "Aesthetic Lifestyle & Fashion", percent: 20 },
    ],
  };
};

export const getTopRegionsForGenre = (genre: string | undefined): string[] => {
  const g = (genre || "").toLowerCase();
  if (g.includes("k-pop") || g.includes("kpop")) return ["South Korea", "US", "Philippines", "Japan"];
  if (g.includes("latin") || g.includes("reggaeton")) return ["Mexico", "US", "Brazil", "Spain"];
  if (g.includes("uk") || g.includes("electronic")) return ["UK", "US", "Germany", "Brazil"];
  if (g.includes("country")) return ["US", "Canada", "Australia", "UK"];
  return ["US", "UK", "Philippines", "Brazil"];
};

export const buildCampaignInsights = (params: {
  song: Song;
  artistName: string;
  featuredArtist?: string;
  sampleVideos: number;
  sampleViews: number;
  viralityScore: number;
  poolAmount: number;
}): TicBoostSoundInsights => {
  const { song, artistName, featuredArtist, sampleVideos, sampleViews, viralityScore, poolAmount } = params;
  const safeVideos = Math.max(1, sampleVideos);
  const avgViews = Math.floor(sampleViews / safeVideos);
  const topQuarterAvgViews = Math.floor(avgViews * (4.8 + Math.min(8, viralityScore / 14)));
  const editing = getEditingPatternsForGenre(song.genre, Boolean(featuredArtist));

  const competition: "Low" | "Medium" | "High" =
    poolAmount >= 1_500_000 || sampleVideos >= 6000
      ? "High"
      : poolAmount >= 200_000 || sampleVideos >= 1200
        ? "Medium"
        : "Low";

  const trend: "Growing" | "Rising" | "Viral" | "Cooling" =
    viralityScore >= 78 ? "Viral" : viralityScore >= 52 ? "Rising" : viralityScore >= 25 ? "Growing" : "Cooling";

  const cleanArtist = artistName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const cleanTitle = song.title.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const cleanFeat = featuredArtist ? featuredArtist.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() : "";

  const popularSubjects = [
    ...(featuredArtist ? [featuredArtist] : []),
    artistName,
    song.title,
    "character edits",
    "slow-burn romance",
    "outfit transitions",
    "concert performances",
    "late-night drives",
    "soundtrack edits",
    "stan culture",
    song.genre || "Pop music",
    "lyric videos",
    "tour moments",
  ];

  const hashtags = [
    `#${cleanTitle}`,
    `#${cleanArtist}`,
    ...(cleanFeat ? [`#${cleanFeat}`] : []),
    "#tocticmusic",
    "#viralsound",
    "#edits",
    "#fyp",
    "#newmusic",
  ];

  return {
    sampleVideos,
    sampleViews,
    avgViews,
    topQuarterAvgViews,
    competition,
    trend,
    editingSummary: editing.summary,
    editingPatterns: editing.patterns,
    popularSubjects,
    topRegions: getTopRegionsForGenre(song.genre),
    hashtags,
  };
};

export const generateCreatorsWave = (params: {
  song: Song;
  poolAmount: number;
  wavePosts: number;
  waveViews: number;
  weekIndex: number;
  encourageFeaturedVerse: boolean;
  soundVersions: TicBoostSoundVersion[];
  existing?: TicBoostCreator[];
}): TicBoostCreator[] => {
  const { song, poolAmount, wavePosts, waveViews, weekIndex, encourageFeaturedVerse, soundVersions, existing = [] } = params;
  const featured = getFeaturedArtistName(song);
  const featVersion = soundVersions.find((v) => v.isFeaturedVerse);
  const mainVersion = soundVersions[0];

  const poolBudgetThisWave = poolAmount * 0.22;
  const selected = CREATOR_POOL.slice(0, Math.min(CREATOR_POOL.length, Math.max(5, Math.min(10, Math.floor(Math.log10(Math.max(10000, poolAmount)) * 1.9)))));

  const byHandle = new Map<string, TicBoostCreator>();
  existing.forEach((c) => byHandle.set(c.handle, { ...c }));

  const totalWeight = selected.reduce((sum, _, idx) => sum + (selected.length - idx), 0);

  selected.forEach((c, idx) => {
    const share = (selected.length - idx) / Math.max(1, totalWeight);
    const jitter = 0.72 + Math.random() * 0.56;
    const addPosts = Math.max(1, Math.round(wavePosts * share * jitter * 0.18));
    const addViews = Math.max(4_500, Math.round(waveViews * share * jitter * 0.38));
    const addLikes = Math.max(300, Math.round(addViews * (0.065 + Math.random() * 0.065)));
    const addPayout = Math.round(poolBudgetThisWave * share * jitter * 0.85);
    const usedFeat = Boolean(
      featured &&
        featVersion &&
        (encourageFeaturedVerse ? Math.random() < 0.78 : Math.random() < 0.35),
    );
    const chosenVersion = usedFeat && featVersion ? featVersion : mainVersion;

    const prev = byHandle.get(c.handle);
    if (prev) {
      prev.views += addViews;
      prev.likes += addLikes;
      prev.posts += addPosts;
      prev.payout += addPayout;
      prev.usedFeaturedVerse = prev.usedFeaturedVerse || usedFeat;
      prev.soundVersionLabel = chosenVersion.label;
    } else {
      byHandle.set(c.handle, {
        id: `tb_creator_${song.id}_${idx}_${weekIndex}`,
        handle: c.handle,
        displayName: c.displayName,
        avatarColor: c.color,
        tier: c.tier,
        style: c.style,
        views: addViews,
        likes: addLikes,
        posts: addPosts,
        payout: addPayout,
        usedFeaturedVerse: usedFeat,
        soundVersionLabel: chosenVersion.label,
      });
    }
  });

  return Array.from(byHandle.values()).sort((a, b) => b.views - a.views);
};

export const computeTicBoostWeeklyImpact = (params: {
  poolAmount: number;
  durationWeeks: number;
  song: Song;
  encourageFeaturedVerse: boolean;
  artistPopularity: number;
}): {
  postsGained: number;
  viewsGained: number;
  streamBoost: number;
  viralityDelta: number;
  spentThisWeek: number;
} => {
  const { poolAmount, durationWeeks, song, encourageFeaturedVerse, artistPopularity } = params;
  const weeklyBudget = poolAmount / Math.max(1, durationWeeks);
  const isViralTrait = song.trait === "TocTic Hit" || song.trait === "TikTok Hit";
  const hasFeature = Boolean(getFeaturedArtistName(song));

  // Scale non-linearly so $10K feels useful early while $10M creates massive cultural waves
  const budgetLogFactor = Math.log10(Math.max(10_000, weeklyBudget)) - 3; // 1.0 ($10K) .. 4.0 ($10M)
  const viralMult = isViralTrait ? 1.85 : 1.0;
  const featMult = hasFeature && encourageFeaturedVerse ? 1.32 : hasFeature ? 1.08 : 1.0;
  const popMult = 0.8 + Math.min(1.4, (artistPopularity || 20) / 80);
  const rng = 0.82 + Math.random() * 0.36;

  const postsGained = Math.max(
    18,
    Math.round(Math.pow(budgetLogFactor, 2.35) * 420 * viralMult * featMult * popMult * rng),
  );
  const avgViewsPerPost = Math.round((8_500 + budgetLogFactor * 6_200) * viralMult * (0.85 + Math.random() * 0.3));
  const viewsGained = Math.round(postsGained * avgViewsPerPost);

  // Real stream boost tied directly to posts gained & viral reach
  const streamBoost = Math.round(
    postsGained * (185 + budgetLogFactor * 160) * viralMult * featMult * (0.88 + Math.random() * 0.28),
  );
  const viralityDelta = Math.max(6, Math.min(34, Math.round(budgetLogFactor * 7.5 * viralMult * featMult)));

  return {
    postsGained,
    viewsGained,
    streamBoost,
    viralityDelta,
    spentThisWeek: Math.round(weeklyBudget),
  };
};

export const estimateCampaignPreview = (params: {
  poolAmount: number;
  durationWeeks: number;
  song: Song;
  encourageFeaturedVerse: boolean;
  artistPopularity: number;
}) => {
  const { poolAmount, durationWeeks, song, encourageFeaturedVerse, artistPopularity } = params;
  const weeklyBudget = poolAmount / Math.max(1, durationWeeks);
  const budgetLogFactor = Math.log10(Math.max(10_000, weeklyBudget)) - 3;
  const isViralTrait = song.trait === "TocTic Hit" || song.trait === "TikTok Hit";
  const hasFeature = Boolean(getFeaturedArtistName(song));
  const viralMult = isViralTrait ? 1.85 : 1.0;
  const featMult = hasFeature && encourageFeaturedVerse ? 1.32 : hasFeature ? 1.08 : 1.0;
  const popMult = 0.8 + Math.min(1.4, (artistPopularity || 20) / 80);

  const estWeeklyPosts = Math.round(Math.pow(budgetLogFactor, 2.35) * 420 * viralMult * featMult * popMult);
  const estTotalPosts = estWeeklyPosts * durationWeeks;
  const estTotalViews = estTotalPosts * Math.round((8_500 + budgetLogFactor * 6_200) * viralMult);
  const estTotalStreams = estTotalPosts * Math.round((185 + budgetLogFactor * 160) * viralMult * featMult);

  // Higher spend relative to popularity increases fan fraud callout risk
  const spendRatio = poolAmount / Math.max(25_000, (artistPopularity || 15) * 20_000);
  const fraudRisk: "Low" | "Moderate" | "High" =
    spendRatio >= 8 || poolAmount >= 2_500_000
      ? "High"
      : spendRatio >= 2.2 || poolAmount >= 400_000
        ? "Moderate"
        : "Low";

  return {
    weeklyBudget: Math.round(weeklyBudget),
    estWeeklyPosts,
    estTotalPosts,
    estTotalViews,
    estTotalStreams,
    fraudRisk,
    hasFeature,
    isViralTrait,
  };
};

export const generateTicBoostFraudCallout = (params: {
  campaign: TicBoostCampaign;
  artistName: string;
  artistImage: string;
  artistData: ArtistData;
  date: GameDate;
}): { xPost: XPost; igPost: InstagramFeedPostItem } => {
  const { campaign, artistName, artistImage, date } = params;
  const poolLabel =
    campaign.poolAmount >= 1_000_000
      ? `$${(campaign.poolAmount / 1_000_000).toFixed(campaign.poolAmount % 1_000_000 === 0 ? 0 : 1)}M`
      : `$${Math.round(campaign.poolAmount / 1_000)}K`;
  const featured = campaign.featuredArtist;
  const cleanTitle = campaign.songTitle;
  const cleanArtist = artistName.replace(/\s+/g, "").toLowerCase();

  const xTemplates = [
    `Wait nobody's gonna talk about how "${cleanTitle}" suddenly has ${campaign.totalPostsGained.toLocaleString()} TocTic videos overnight?? The ${poolLabel} TicBoost campaign is screaming FRAUD 😭`,
    `Why is every single edit page on my fyp suddenly using "${cleanTitle}"${featured ? ` with ${featured}'s verse` : ""} with the exact same caption format?? Label definitely dropped a TicBoost bag 💀`,
    `Calling it now: "${cleanTitle}" is the most fraudulent TocTic push of ${date.year}. Organic hits don't need a ${poolLabel} creator bounty pool to climb the Viral 50.`,
    `The way ${artistName}'s team tried to buy a viral moment for "${cleanTitle}" on TicBoost and thought stan twitter wouldn't notice the exact same 43s sound clip everywhere 😭😭`,
    `${artistName} fans celebrating the Viral 50 jump like they didn't just expose a ${poolLabel} TicBoost payout tier sheet lmao free yourself from payola`,
  ];

  const igTemplates = [
    `nah because why did every single fanpage suddenly post "${cleanTitle}"${featured ? ` featuring ${featured}` : ""} at the exact same hour?? That TicBoost check cleared huh 💀`,
    `Be honest… did "${cleanTitle}" actually go viral or is it just ${poolLabel} of TicBoost promo? Every edit on my explore page looks paid for.`,
    `Industry plant behavior tbh. ${artistName} really put up ${poolLabel} on TicBoost to force "${cleanTitle}" onto TocTic charts 😭`,
    `When the song won't stick organically so the label runs a ${campaign.durationWeeks}-week TicBoost campaign on "${cleanTitle}"… fraudulent era`,
  ];

  const handles = [
    { handle: "chartwatch_exposed", name: "Chart Watch", avatar: artistImage },
    { handle: "popculturecritic", name: "Pop Critic", avatar: artistImage },
    { handle: "no_payola_please", name: "Real Hits Only", avatar: artistImage },
    { handle: "stan_receipts", name: "Stan Receipts", avatar: artistImage },
    { handle: `${cleanArtist}_skeptic`, name: "Music Tea Daily", avatar: artistImage },
  ];
  const picked = handles[Math.floor(Math.random() * handles.length)];
  const xContent = xTemplates[Math.floor(Math.random() * xTemplates.length)];
  const igCaption = igTemplates[Math.floor(Math.random() * igTemplates.length)];

  const xLikes = Math.floor(14_000 + Math.random() * 85_000 + (campaign.poolAmount / 10_000_000) * 65_000);
  const igLikes = Math.floor(18_000 + Math.random() * 110_000 + (campaign.poolAmount / 10_000_000) * 80_000);

  const xPost: XPost = {
    id: `ticboost_callout_x_${campaign.id}_${date.year}_${date.week}_${Math.random().toString(36).slice(2, 6)}`,
    authorId: "hater_account",
    content: xContent,
    likes: xLikes,
    retweets: Math.floor(xLikes * (0.14 + Math.random() * 0.14)),
    views: Math.floor(xLikes * (14 + Math.random() * 12)),
    date,
    comments: [
      {
        id: `tb_c1_${Date.now()}`,
        authorId: "fan_account",
        content: `every major label runs promo now stop acting brand new`,
        likes: Math.floor(xLikes * 0.18),
        date,
      },
      {
        id: `tb_c2_${Date.now()}`,
        authorId: "hater_account",
        content: `paying creators to use the sound with zero on-screen text is literally buying the chart`,
        likes: Math.floor(xLikes * 0.29),
        date,
      },
    ],
  };

  const igPost: InstagramFeedPostItem = {
    id: `ticboost_callout_ig_${campaign.id}_${date.year}_${date.week}_${Math.random().toString(36).slice(2, 6)}`,
    accountHandle: picked.handle,
    accountName: picked.name,
    accountAvatar: picked.avatar,
    isVerified: false,
    isFanAccount: true,
    fanTargetArtist: artistName,
    songArtist: artistName,
    songTitle: campaign.songTitle,
    caption: igCaption,
    imageUrl: campaign.coverArt || artistImage,
    posterType: "default",
    likes: igLikes,
    comments: Math.floor(igLikes * 0.055),
    reposts: Math.floor(igLikes * 0.08),
    shares: Math.floor(igLikes * 0.09),
    date,
    source: "weekly",
  };

  return { xPost, igPost };
};

export const formatCompact = (n: number): string => {
  if (!Number.isFinite(n)) return "0";
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return Math.round(n).toLocaleString();
};

export const formatMoneyCompact = (n: number): string => `$${formatCompact(n)}`;
