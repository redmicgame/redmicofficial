import {
  ArtistData,
  GameState,
  XPost,
  XUser,
  XTrend,
  Song,
  Video,
  XChat,
  XMessage,
  XComment,
  GrammyAward,
} from "../types";
import { formatNumber } from "../context/GameContext";
import { LABELS, NPC_ARTIST_NAMES, NPC_ARTIST_IMAGES, getArtistImage, getArtistColorAvatar, NPC_ERAS, getNpcDisplayName } from "../constants";
import { ARTIST_GIFS } from "../data/artistGifs";
import { generateSmartFanPosts, getSmartCommentTemplates } from "./smartXFanContent";
import {
  buildHaterLiePost,
  buildHaterReplyContextNote,
  buildNpcShadeCommunityNote,
} from "./communityNotesUtils";

export function calculateKalshiOdds<T extends { name: string; artistName?: string; score: number }>(
  nominees: T[],
  week: number,
  tieScore: number = 2
): { nominee: T; percent: number }[] {
  const noise = Math.sin(week * 1.5) * 0.2; // +/- 20% based on week
  
  const getDeterministicNoise = (name: string) => {
    let hash = 0;
    const str = `${name}-${week}`;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(Math.sin(hash)) * 0.08; // 0% to 8% subtle variation
  };

  const scores = nominees.map((n) => {
    const nomineeNoise = getDeterministicNoise(n.name);
    const noisyScore = Math.max(0, n.score * (1 + nomineeNoise + noise));
    return { nominee: n, noisyScore };
  });

  const total = scores.reduce((sum, item) => sum + item.noisyScore, 0) + tieScore;

  return scores
    .map(({ nominee, noisyScore }) => ({
      nominee,
      percent: total > 0 ? Math.round((noisyScore / total) * 100) : 0,
    }))
    .sort((a, b) => b.percent - a.percent);
}

export type PlayerSongWithChart = Song & {
  chartRank?: number;
  lastWeekRank?: number | null;
  peak?: number;
  weeksOnChart?: number;
};

export function formatChartDataHot100Post(params: {
  rank: number;
  lastWeekRank?: number | null;
  peak?: number;
  weeksOnChart?: number;
  title: string;
  artist: string;
  handle?: string;
}): string {
  const { rank, lastWeekRank, title, handle } = params;
  const artistName = params.artist && params.artist !== "undefined" ? params.artist : "Artist";
  const weeksOnChart = params.weeksOnChart ?? 1;
  const peak = params.peak ?? rank;

  let movement = "";
  if (lastWeekRank === null || lastWeekRank === undefined) {
    if (weeksOnChart > 1) {
      movement = "(re-entry)";
    } else {
      movement = "(debut)";
    }
  } else if (lastWeekRank === rank) {
    movement = "(=)";
  } else if (lastWeekRank > rank) {
    // Rose in position (e.g. from #25 to #15 is +10)
    movement = `(+${lastWeekRank - rank})`;
  } else {
    // Fell in position (e.g. from #25 to #34 is -9)
    movement = `(-${rank - lastWeekRank})`;
  }

  const cleanHandle = handle && handle !== "undefined" ? handle.replace(/^@/, "").trim() : "";
  const artistHandleStr = cleanHandle ? ` (@${cleanHandle})` : "";
  const weeksStr = `[${weeksOnChart} ${weeksOnChart === 1 ? "week" : "weeks"}].`;
  const peakStr = `*peak: #${peak}*`;

  return `Heat 100: #${rank}${movement} ${title}, ${artistName}${artistHandleStr} ${weeksStr} ${peakStr}`;
}

const pickRandom = <T>(arr: T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

const generateFanUsername = (artistName: string): string => {
  const prefixes = ["stan", "lover", "fan", "archive", "daily", "bestof"];
  const suffixes = ["updates", "hq", "source", "forever", "stanacc"];
  const cleanedName = artistName.replace(/\s/g, "");
  if (Math.random() > 0.5) {
    return `${pickRandom(prefixes)}${cleanedName}`;
  }
  return `${cleanedName}${pickRandom(suffixes)}`;
};

const generateHaterUsername = (): string => {
  const prefixes = ["user", "anon", "hater", "critic", "reality"];
  const suffixes = ["123", " Speaks", "Facts", "XoXo", "001"];
  return `${pickRandom(prefixes)}${pickRandom(suffixes)}`;
};

const generateLeakChannelUsername = (
  artistName: string,
): { name: string; username: string } => {
  const cleanedName = artistName.replace(/\s/g, "").toLowerCase();
  const suffixes = [
    "Leaks",
    "Unreleased",
    "Archive",
    "LostMedia",
    "Vault",
    "Demos",
    "Files",
  ];
  const randomSuffix = pickRandom(suffixes);

  const username = `${cleanedName}${randomSuffix.toLowerCase()}`;
  const name = `${artistName} ${randomSuffix}`;

  return { name, username };
};

const getGameDateString = (gameDate: { week: number; year: number }) => {
  const date = new Date(gameDate.year, 0, (gameDate.week - 1) * 7 + 1);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export const generateWeeklyXContent = (
  artistData: ArtistData,
  gameState: GameState,
  artistName: string,
  playerSongs: PlayerSongWithChart[],
  leakedSong: Song | null,
): {
  newPosts: XPost[];
  newUsers: XUser[];
  newTrends: XTrend[];
  newChats: XChat[];
  newMessages: { chatId: string; message: XMessage }[];
  newComments?: { postId: string; comment: XComment }[];
  newKalshiChance: number;
} => {
  const newPosts: XPost[] = [];
  const newUsers: XUser[] = [];
  const newTrends: XTrend[] = [];
  const newChats: XChat[] = [];
  const newMessages: { chatId: string; message: XMessage }[] = [];
  const { date } = gameState;
  const {
    artistImages: rawArtistImages,
    artistVideoThumbnails: rawArtistVideoThumbnails,
    releases,
    streamsRemovedThisWeek,
    paparazziPhotos,
    tours,
    voguePhotoshoots,
    songs,
    tourPhotos,
    popularity,
    xChats,
  } = artistData;

  const artistImages = (rawArtistImages || []).map((img: any) => typeof img === 'string' ? img : img.url);
  const artistVideoThumbnails = (rawArtistVideoThumbnails || []).map((img: any) => typeof img === 'string' ? img : img.url);

  const artistProfile = [
    gameState.soloArtist,
    ...(gameState.group?.members || []),
    gameState.group,
    ...(gameState.extraPlayableArtists || []),
  ].find((a) => a?.id === gameState.activeArtistId);
  // @ts-ignore
  const pronouns = artistProfile?.pronouns || "they/them";
  const pronounNominative =
    pronouns === "he/him" ? "he" : pronouns === "she/her" ? "she" : "they";
  const pronounPossessive =
    pronouns === "he/him" ? "his" : pronouns === "she/her" ? "her" : "their";
  const pronounObjective =
    pronouns === "he/him" ? "him" : pronouns === "she/her" ? "her" : "them";
  const isAre = pronouns === "they/them" ? "are" : "is";
  const hasHave = pronouns === "they/them" ? "have" : "has";

  // --- GRAMMY PREDICTION POST (WEEK 50) ---
  if (date.week === 50 && gameState.grammyCurrentYearNominations && gameState.grammyCurrentYearNominations.length > 0) {
    const chartDataUser = artistData.xUsers.find((u) => u.id === "chartdata");
    const authorId = chartDataUser ? chartDataUser.id : "chartdata";

    const targetCategories: GrammyAward["category"][] = [
      "Record of the Year",
      "Song of the Year",
      "Album of the Year",
      "Best New Artist",
    ];

    for (const catName of targetCategories) {
      const category = gameState.grammyCurrentYearNominations.find((c) => c.name === catName);
      if (!category || !category.nominees || category.nominees.length < 2) continue;

      // Matches Kalshi odds: nominee with highest probability is predicted to win
      const kalshiOdds = calculateKalshiOdds(category.nominees, date.week);
      if (kalshiOdds.length < 2) continue;

      const predictedWinner = kalshiOdds[0].nominee;

      // Choose who they want to win ("should" win) at random from the other nominees
      const otherNominees = category.nominees.filter((n) => n.id !== predictedWinner.id);
      const shouldWin =
        otherNominees.length > 0
          ? otherNominees[Math.floor(Math.random() * otherNominees.length)]
          : predictedWinner;

      if (predictedWinner && shouldWin) {
        const formatContender = (contender: { name: string; artistName?: string }) => {
          if (catName === "Best New Artist") {
            return contender.artistName || contender.name;
          }
          const artist = contender.artistName || "Artist";
          const possessive = artist.endsWith("s") ? `${artist}'` : `${artist}'s`;
          return `${possessive} "${contender.name}"`;
        };

        const content = `Falling Rocks predicts ${formatContender(predictedWinner)} will win '${catName}' at this year's #GRAMAYS.\n\nThe publication states ${formatContender(shouldWin)} "should" win.`;

        const image =
          shouldWin.coverArt ||
          getArtistImage(shouldWin.artistName) ||
          predictedWinner.coverArt ||
          getArtistImage(predictedWinner.artistName);

        newPosts.push({
          id: crypto.randomUUID(),
          authorId,
          content,
          image,
          likes: Math.floor(Math.random() * 25000) + 10000,
          retweets: Math.floor(Math.random() * 6000) + 2000,
          views: Math.floor(Math.random() * 600000) + 200000,
          date,
        });
      }
    }
  }

  // --- UNRELEASED SONG TOUR DEBUT TWEET ---
  const activeTour = tours.find(
    (t) => t.status === "active" && t.currentVenueIndex === 1,
  );
  if (activeTour) {
    const unreleasedSongsOnSetlist = activeTour.setlist
      .map((songId) => songs.find((s) => s.id === songId))
      .filter((song): song is Song => !!song && !song.isReleased);

    if (unreleasedSongsOnSetlist.length > 0 && tourPhotos.length > 0) {
      const featuredSong = pickRandom(unreleasedSongsOnSetlist);
      const tourPhoto = pickRandom(tourPhotos);
      const venue = activeTour.venues[0];

      const content = `${artistName} performs her unreleased song ‘${featuredSong.title}’ at her concert in ${venue.city}.`;

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "popbase",
        content,
        image: tourPhoto,
        likes: Math.floor(Math.random() * 150000) + 80000, // 80k-230k likes
        retweets: Math.floor(Math.random() * 12000) + 5000,
        views: Math.floor(Math.random() * 2000000) + 500000,
        date,
      });
    }
  }

  // --- TOURING DATA LOGIC ---
  const touringDataUser: XUser = {
    id: "touringdata",
    name: "Touring Data",
    username: "touringdata",
    avatar:
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik00NCAxOEwyMCA0NE0yMCAxOEw0NCA0NCIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMzIgMTZMMzIgNDgiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+", // Stylized light/spotlight icon
    isVerified: true,
    bio: "The most comprehensive source for concert touring data.",
    followersCount: 150000,
    followingCount: 50,
  };

  // Add Touring Data to new users if not already present (checked in main loop usually, but safe to add)
  newUsers.push(touringDataUser);

  const activeOrFinishedTours = tours.filter(
    (t) =>
      t.status === "active" ||
      (t.status === "finished" && t.currentVenueIndex === t.venues.length),
  );

  activeOrFinishedTours.forEach((tour) => {
    const lastVenueIndex = tour.currentVenueIndex - 1;

    // 1. Single Venue Report (If a show just happened this week)
    // We simulate "just happened" if there is a completed venue
    if (lastVenueIndex >= 0 && tour.status === "active") {
      const venue = tour.venues[lastVenueIndex];
      // Only post if it was a good show (sold out or high capacity) to avoid spamming every small gig
      if (venue.soldOut || venue.capacity > 2000) {
        const isHighestGrossing = Math.random() > 0.5;
        const typeText = isHighestGrossing
          ? "highest-grossing"
          : "most-attended";
        const dateString = getGameDateString(date);

        let content = "";
        if (isHighestGrossing) {
          content = `${artistName} earned their highest-grossing concert of all time on ${dateString}, with $${venue.revenue.toLocaleString()} at ${venue.name} in ${venue.city} as part of the "${tour.name}".`;
        } else {
          content = `${artistName} earned their most-attended concert of all time on ${dateString}, with ${venue.ticketsSold.toLocaleString()} tickets sold at ${venue.name} in ${venue.city} as part of the "${tour.name}".`;
        }

        newPosts.push({
          id: crypto.randomUUID(),
          authorId: touringDataUser.id,
          content: content,
          likes: Math.floor(Math.random() * 5000) + 1000,
          retweets: Math.floor(Math.random() * 1500) + 200,
          views: Math.floor(Math.random() * 100000) + 20000,
          date,
        });
      }
    }

    // 2. Box Office Summary (Periodic or End of Tour)
    // Chance to post summary: High if tour finished this week, Low if active
    const isTourFinishedThisWeek =
      tour.status === "finished" &&
      tour.currentVenueIndex === tour.venues.length; // Simplified check
    const shouldPostSummary =
      isTourFinishedThisWeek ||
      (tour.status === "active" &&
        Math.random() < 0.25 &&
        tour.currentVenueIndex > 0);

    if (shouldPostSummary) {
      const reportedShows = tour.currentVenueIndex;
      const totalRevenue = tour.totalRevenue;
      const totalTickets = tour.ticketsSold;

      if (reportedShows > 0) {
        const avgRevenue = Math.floor(totalRevenue / reportedShows);
        const avgTickets = Math.floor(totalTickets / reportedShows);
        const avgPrice = Math.floor(totalRevenue / totalTickets);

        const summaryContent = `${tour.name.toUpperCase()}, ${artistName}\n$${totalRevenue.toLocaleString()} Revenue ($${avgRevenue.toLocaleString()} avg.)\n${totalTickets.toLocaleString()} Tickets Sold (${avgTickets.toLocaleString()} avg.)\n$${avgPrice.toFixed(2)} Average Price\n${reportedShows}/${tour.venues.length} Reported Shows\n#BoxOffice`;

        newPosts.push({
          id: crypto.randomUUID(),
          authorId: touringDataUser.id,
          content: summaryContent,
          likes: Math.floor(Math.random() * 8000) + 2000,
          retweets: Math.floor(Math.random() * 2000) + 500,
          views: Math.floor(Math.random() * 150000) + 40000,
          date,
        });
      }
    }
  });

  // --- LEAK POSTS ---
  if (leakedSong) {
    // PopBase Post
    newPosts.push({
      id: crypto.randomUUID(),
      authorId: "popbase",
      content: `${artistName}'s unreleased song "${leakedSong.title}" has reportedly leaked online.`,
      image: leakedSong.coverArt,
      likes: Math.floor(Math.random() * 20000) + 10000,
      retweets: Math.floor(Math.random() * 5000) + 2000,
      views: Math.floor(Math.random() * 400000) + 100000,
      date,
    });

    // TMZ post for leak
    const tmzAccount = artistData.xUsers.find((u) => u.id === "tmz");
    const playerUser = artistData.xUsers.find((u) => u.isPlayer);
    if (tmzAccount && playerUser) {
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: tmzAccount.id,
        content: `LEAKED: ${artistName}'s highly anticipated track "${leakedSong.title}" has surfaced online ahead of its official release.`,
        image: playerUser.avatar,
        likes: Math.floor(Math.random() * 4000) + 800,
        retweets: Math.floor(Math.random() * 1500) + 200,
        views: Math.floor(Math.random() * 300000) + 50000,
        date,
      });
    }

    // Supportive Fan Post
    const fanAccount = artistData.xUsers.find((u) =>
      u.id.startsWith("addiction_fan"),
    );
    if (fanAccount) {
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: fanAccount.id,
        content: `i'm seeing "${leakedSong.title}" leak links everywhere but i'm NOT listening!! we have to support ${artistName} and wait for the official release!! don't give the hackers what they want! #Support${artistName.replace(/\s/g, "")}`,
        image: undefined,
        likes: Math.floor(Math.random() * 15000) + 8000,
        retweets: Math.floor(Math.random() * 4000) + 1500,
        views: Math.floor(Math.random() * 250000) + 70000,
        date,
      });
    }

    // Listening Fan Post
    const fanUser = artistData.xUsers.find((u) => u.id === "fan1"); // a generic fan from the initial setup
    if (fanUser) {
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: fanUser.id,
        content: `omg i'm sorry i couldn't resist i listened to the ${leakedSong.title} leak and it's a MASTERPIECE... ${artistName} is about to save music again`,
        image: undefined,
        likes: Math.floor(Math.random() * 5000) + 1000,
        retweets: Math.floor(Math.random() * 800) + 200,
        views: Math.floor(Math.random() * 50000) + 10000,
        date,
      });
    }

    // Hater Post
    const haterUsername = generateHaterUsername();
    const haterId = `hater_${haterUsername}_${crypto.randomUUID()}`;
    newUsers.push({
      id: haterId,
      name: haterUsername,
      username: haterUsername,
      avatar:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iI2QzMjYyNiIvPjwvc3ZnPg==",
      isVerified: false,
      followersCount: 0,
      followingCount: 0,
      bio: "",
    });
    newPosts.push({
      id: crypto.randomUUID(),
      authorId: haterId,
      content: `not ${artistName}'s song "${leakedSong.title}" leaking already 💀 their team is in shambles. can't even protect a song that's gonna flop anyway.`,
      image: undefined,
      likes: Math.floor(Math.random() * 800) + 100,
      retweets: Math.floor(Math.random() * 100) + 10,
      views: Math.floor(Math.random() * 15000) + 3000,
      date,
    });

    // --- FAN LEAK VIDEO LOGIC ---
    if (Math.random() < 0.9) {
      // 90% chance to upload a leak video
      const playerUser = artistData.xUsers.find((u) => u.isPlayer);
      if (playerUser) {
        const { name: fanChannelName, username: fanChannelUsername } =
          generateLeakChannelUsername(artistName);
        const fanId = `fan_leak_video_${fanChannelUsername}`;

        // Check if this fan user already exists, if not, create it
        let fanUser = artistData.xUsers.find((u) => u.id === fanId);
        if (!fanUser) {
          const avatarSources = [
            playerUser.avatar,
            leakedSong.coverArt,
            ...artistImages,
          ];
          const fanAvatar = pickRandom(avatarSources);
          fanUser = {
            id: fanId,
            name: fanChannelName,
            username: fanChannelUsername,
            avatar: fanAvatar,
            isVerified: false,
            bio: `leaks & unreleased music from ${artistName}`,
            followersCount: Math.floor(Math.random() * 50000) + 1000,
            followingCount: 1,
          };
          newUsers.push(fanUser); // Add to be created this week
        }

        // Thumbnail selection
        const thumbnailSources = [
          leakedSong.coverArt,
          playerUser.avatar,
          ...artistImages,
        ];
        const thumbnail = pickRandom(thumbnailSources);

        // Views based on quality. Higher quality = more viral potential.
        const views = Math.floor(
          (leakedSong.quality / 100) * (Math.random() * 1000000 + 50000),
        );

        const newVideo: Video = {
          id: crypto.randomUUID(),
          songId: leakedSong.id,
          title: `${artistName} - ${leakedSong.title.replace(/\s*\(feat\..*\)/, "")} (leaked song)`,
          type: "Custom",
          views: views,
          thumbnail: thumbnail,
          releaseDate: date,
          artistId: leakedSong.artistId,
          channelId: fanUser.id,
          description: `unreleased track by ${artistName}. enjoy before it's taken down!\n\n#${artistName.replace(/\s/g, "")} #leak #unreleased`,
        };

        artistData.videos.push(newVideo);
      }
    }
  }

  const releasedSongs = playerSongs.filter((s) => s.isReleased);
  const topSong = [...releasedSongs].sort(
    (a, b) => b.lastWeekStreams - a.lastWeekStreams,
  )[0];

  // PopBase Post for stream removal
  if (streamsRemovedThisWeek && streamsRemovedThisWeek > 0) {
    const totalRemoved = songs.reduce((sum, song) => sum + (song.removedStreams || 0), 0);
    
    if (totalRemoved > 10000000) {
      const fraudContent = `${artistName} is now the most fraudulent artist in history with over 10 MILLION streams removed from their discography`;
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "popbase",
        content: fraudContent,
        image: artistImages.length > 0 ? pickRandom(artistImages) : undefined,
        likes: Math.floor(Math.random() * 50000) + 20000,
        retweets: Math.floor(Math.random() * 10000) + 5000,
        views: Math.floor(Math.random() * 500000) + 100000,
        date,
        communityNote: buildHaterReplyContextNote({
          content: fraudContent,
          artistName,
          artistUsername: artistData.xUsers.find((u) => u.isPlayer)?.username,
          topSong,
          monthlyListeners: artistData.monthlyListeners,
        }) || undefined,
      });
    } else {
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "popbase",
        content: `Greenify has reportedly removed approximately ${formatNumber(streamsRemovedThisWeek)} artificial streams from ${artistName}'s catalog following a routine review.`,
        image: undefined,
        likes: Math.floor(Math.random() * 8000) + 3000,
        retweets: Math.floor(Math.random() * 2000) + 500,
        views: Math.floor(Math.random() * 150000) + 40000,
        date,
      });
    }
    delete artistData.streamsRemovedThisWeek;
  }

  // --- CELEBRITY INSTAGRAM FOLLOW EVENT ---
  const currentIGFollowers = artistData.instagramFollowers || 0;
  const currentPopularity = artistData.popularity || 0;
  const currentHype = artistData.hype || 0;
  
  if (currentPopularity >= 10 || currentHype >= 10 || currentIGFollowers >= 20000) {
    const existingNpcFollowers = artistData.instagramNpcFollowers || [];
    const currentYear = date.year;
    
    const availableNpcs = NPC_ARTIST_NAMES.filter((name) => {
      const display = getNpcDisplayName(name);
      if (existingNpcFollowers.includes(display) || existingNpcFollowers.includes(name)) return false;
      const era = NPC_ERAS[name];
      if (era && (currentYear < era.start || currentYear > era.end)) return false;
      return true;
    }).map((name) => getNpcDisplayName(name));

    const followChance = Math.min(0.7, 0.25 + (currentPopularity / 200) + (currentHype / 300));
    
    if (availableNpcs.length > 0 && Math.random() < followChance) {
      const chosenNpc = pickRandom(availableNpcs);
      artistData.instagramNpcFollowers = [...existingNpcFollowers, chosenNpc];

      const userImg = (artistProfile as any)?.image || (artistProfile as any)?.avatar || artistImages[0] || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=3470";
      const npcImg = getArtistImage(chosenNpc);

      const userIsFollowingBack = (artistData.instagramFollowing || []).includes(chosenNpc);
      const postText = userIsFollowingBack
        ? `${chosenNpc} has followed ${artistName} back on IG.`
        : `${chosenNpc} has followed ${artistName} on IG.`;

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "popbase",
        content: postText,
        image: npcImg,
        image2: userImg,
        likes: Math.floor(Math.random() * 200000) + 60000,
        retweets: Math.floor(Math.random() * 30000) + 8000,
        views: Math.floor(Math.random() * 3500000) + 800000,
        date,
      });

      const bonusIG = Math.floor(Math.random() * 20000) + 5000;
      artistData.instagramFollowers = (artistData.instagramFollowers || 0) + bonusIG;
    }
  }

  // --- CELEBRITY INSTAGRAM UNFOLLOW EVENT ---
  const currentNpcFollowers = Array.isArray(artistData.instagramNpcFollowers) ? artistData.instagramNpcFollowers : [];
  if (currentNpcFollowers.length > 0 && Math.random() < 0.2) {
    const chosenNpc = pickRandom(currentNpcFollowers);
    artistData.instagramNpcFollowers = currentNpcFollowers.filter((n) => n !== chosenNpc);

    const userImg = (artistProfile as any)?.image || (artistProfile as any)?.avatar || artistImages[0] || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=3470";
    const npcImg = getArtistImage(chosenNpc);

    const isBeef = Math.random() < 0.5;
    const postText = isBeef
      ? `${chosenNpc} has unfollowed ${artistName}, because of ${artistName}'s shady tweets.`
      : `${chosenNpc} has unfollowed ${artistName} on IG.`;

    newPosts.push({
      id: crypto.randomUUID(),
      authorId: "popbase",
      content: postText,
      image: npcImg,
      image2: userImg,
      likes: Math.floor(Math.random() * 250000) + 80000,
      retweets: Math.floor(Math.random() * 40000) + 10000,
      views: Math.floor(Math.random() * 4000000) + 1000000,
      date,
    });

    // If unfollowed due to shady tweets (beef), option for GQ / Variety interview article quote
    if (isBeef) {
      const outlet = pickRandom(["GQ", "Varietee"]);
      const feudingQuotes = [
        "I don't know them, we have no connection to each other. There's no backstory... I don't know where it came from.",
        "I wish them the best, honestly. Social media brings out weird energy in people sometimes, but I'm focused on my music.",
        "It's just disappointing because I used to respect their work, but tweeting shady things for attention is pretty childish.",
        "I don't really pay attention to the noise online. Everyone is allowed to have an opinion, even if it's passive aggressive.",
        "Honestly? I think they're insecure. When you're winning, you don't need to throw sub-tweets at other artists.",
        "We're in completely different lanes. Whatever they're trying to start, I'm not giving it any of my energy.",
        "I actually thought we were cool, so seeing those tweets was strange. But it is what it is.",
        "I don't have time for internet drama. If you have an issue with me, say it to my face or put it in a song.",
        "Some people feel the need to tear others down to lift themselves up. I'm just sending them love and light.",
        "I was told about the tweets by my team. I just muted them and moved on. Life's too short for fake feuds.",
      ];
      const selectedQuote = pickRandom(feudingQuotes);
      const slug = chosenNpc.toLowerCase().replace(/[^a-z0-9]/g, "-");

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "popbase",
        content: `${chosenNpc} talks to ${outlet} about feuding with ${artistName} earlier this year:\n\n“${selectedQuote}”\n\n(${outlet.toLowerCase()}.com/story/${slug}-${outlet.toLowerCase()}-cover)`,
        image: npcImg,
        image2: userImg,
        likes: Math.floor(Math.random() * 350000) + 120000,
        retweets: Math.floor(Math.random() * 60000) + 15000,
        views: Math.floor(Math.random() * 5000000) + 1500000,
        date,
      });
    }
  }

  // PopBase Brand Ambassador Deal Post
  if (artistData.activeBrandDeals && artistData.activeBrandDeals.length > 0) {
      // Find a deal that hasn't been announced yet? Or just announce randomly? Let's assume we announce deals signed this week.
      // A simple way is to check if we haven't posted about this deal. We can use a property or just random chance if a deal exists.
      // But we probably want to trigger this when SIGN_BRAND_DEAL happens. It's better to add the post directly in the SIGN_BRAND_DEAL reducer.
  }

  // (artist name) Stats post
  const statsAccount = artistData.xUsers.find(
    (u) => u.username === `${artistName.replace(/\s/g, "").toLowerCase()}stats`,
  );

  if (statsAccount && releasedSongs.length > 0 && Math.random() < 0.8) {
    // 80% chance each week to post
    const topSongsForPost = [...releasedSongs]
      .sort((a, b) => b.lastWeekStreams - a.lastWeekStreams)
      .slice(0, 10);

    let postContent = `${artistName}'s most streamed songs on Greenify this week:\n\n`;

    topSongsForPost.forEach((song) => {
      let changeDisplay = "";
      if (song.prevWeekStreams > 0) {
        const change =
          ((song.lastWeekStreams - song.prevWeekStreams) /
            song.prevWeekStreams) *
          100;
        changeDisplay = ` (+${change.toFixed(2)}%)`;
      }

      postContent += `"${song.title}" — ${formatNumber(song.lastWeekStreams)}${changeDisplay}\n`;
    });

    let image: string | undefined = undefined;
    let video: string | undefined = undefined;

    if (topSongsForPost[0] && topSongsForPost[0].canvasVideo) {
      video = topSongsForPost[0].canvasVideo;
    } else if (artistImages.length > 0 && Math.random() > 0.3) {
      image = pickRandom(artistImages);
    }

    newPosts.push({
      id: crypto.randomUUID(),
      authorId: statsAccount.id,
      content: postContent.trim(),
      image: image,
      video: video,
      likes: Math.floor(Math.random() * 20000) + 5000,
      retweets: Math.floor(Math.random() * 5000) + 1000,
      views: Math.floor(Math.random() * 300000) + 80000,
      date,
    });
  }


  // Spotify Snapshot Weekly / Daily Top Albums
  const isDailySnapshot = gameState.spotifySnapshotTimeframe === "daily" || gameState.timeMode === "daily";
  if ((isDailySnapshot || date.week % 2 === 0) && gameState.billboardTopAlbums && gameState.billboardTopAlbums.length >= 15) {
    const topAlbums = gameState.billboardTopAlbums.slice(0, 15);
    const spotifySnapshotAlbums = topAlbums.map(album => {
      const fullStreams = Math.floor((album.weeklySES || (album.weeklyActivity * 0.85)) * 1500);
      const streams = isDailySnapshot ? Math.floor(fullStreams / 7) : fullStreams;
      const percentChange = (Math.random() * 20 - 10).toFixed(2);
      let move: string | number = '-';
      if (album.lastWeek) {
          const m = album.lastWeek - album.rank;
          move = m > 0 ? `+${m}` : m < 0 ? `${m}` : '-';
      } else {
          move = 'NEW';
      }
      return {
         rank: album.rank,
         title: album.title,
         streams: streams,
         dailyStreams: isDailySnapshot ? streams : Math.floor(streams / 7),
         coverArt: album.coverArt || `https://api.dicebear.com/7.x/shapes/svg?seed=${album.title.replace(/ /g, '')}`,
         move: move,
         percentChange: parseFloat(percentChange)
      }
    });

    newPosts.push({
      id: `spotify_snapshot_${date.year}_${date.week}`,
      authorId: "spotify_snapshot",
      content: isDailySnapshot
        ? `Daily Top Albums Update (${date.week}w ${date.year}) 🔥\n\nWho are you streaming the most today? 👇`
        : `Weekly Top Albums Update (${date.week}w ${date.year}) 🔥\n\nWho are you streaming the most this week? 👇`,
      date: date,
      likes: Math.floor(Math.random() * 50000) + 10000,
      retweets: Math.floor(Math.random() * 10000) + 5000,
      views: Math.floor(Math.random() * 500000) + 100000,
      spotifySnapshotAlbums: spotifySnapshotAlbums
    });

    const hasUser = artistData.xUsers?.find(u => u.id === "spotify_snapshot");
    if (!hasUser) {
      newUsers.push({
         id: "spotify_snapshot",
         username: "GreenifySnapshot",
         name: "Greenify Snapshot",
         isPlayer: false,
         isVerified: true,
         followersCount: 5400000,
         followingCount: 120,
         avatar: "https://api.dicebear.com/7.x/identicon/svg?seed=spotify"
      });
    }
  }

  // Check for Debut Release this week
  const debutRelease = releases.find(
    (r) =>
      r.releaseDate.week === date.week &&
      r.releaseDate.year === date.year &&
      releases.filter((rel) => rel.artistId === r.artistId).length === 1, // It's a debut if it's the first release for this artist
  );

  if (debutRelease) {
    newPosts.push({
      id: crypto.randomUUID(),
      authorId: "popbase",
      content: `${artistName} has officially released their debut ${debutRelease.type.toLowerCase()} "${debutRelease.title}".`,
      image: debutRelease.coverArt,
      likes: Math.floor(Math.random() * 30000) + 10000,
      retweets: Math.floor(Math.random() * 8000) + 3000,
      views: Math.floor(Math.random() * 500000) + 150000,
      date,
    });
  }

  const isDaily = gameState.timeMode === "daily";

  // Daily / Weekly stream gain post for top song (if not debut week)
  const topSongStreamCount = isDaily
    ? (topSong?.lastDayStreams || (topSong ? Math.round(topSong.lastWeekStreams / 7) : 0))
    : (topSong?.lastWeekStreams || 0);
  const streamThreshold = isDaily ? 150_000 : 1_000_000;

  if (topSong && !debutRelease && topSongStreamCount > streamThreshold) {
    if (Math.random() > 0.4) {
      // 60% chance of this post
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "chartdata",
        content: isDaily
          ? `${artistName}'s "${topSong.title}" earned ${formatNumber(topSongStreamCount)} streams in the US today.`
          : `${artistName}'s "${topSong.title}" earned ${formatNumber(topSongStreamCount)} streams in the US this week.`,
        likes: Math.floor(Math.random() * 12000) + 4000,
        retweets: Math.floor(Math.random() * 3000) + 800,
        views: Math.floor(Math.random() * 180000) + 40000,
        date,
      });
    }
  }

  // Pre-order / Expected Debut Post
  const upcomingAlbums =
    artistData.labelSubmissions?.filter(
      (sub) =>
        sub.status === "scheduled" &&
        sub.isProjectAnnounced &&
        sub.release.type === "Album" &&
        sub.projectReleaseDate &&
        sub.projectReleaseDate.year * 52 + sub.projectReleaseDate.week >
          date.year * 52 + date.week,
    ) || [];

  for (const sub of upcomingAlbums) {
    const preorders = sub.preorderSales || 0;
    if (preorders > 0) {
      // Units range
      const minUnits = Math.max(1, Math.floor(preorders * 0.95));
      const maxUnits = Math.floor(preorders * 1.1) + 1000;
      const avgUnits = (minUnits + maxUnits) / 2;

      // Find chart position
      let expectedPos = 200;
      if (gameState.billboardTopAlbums) {
        const chart = [...(gameState.billboardTopAlbums || [])].sort(
          (a, b) => b.weeklyActivity - a.weeklyActivity,
        );
        const posIndex = chart.findIndex(
          (entry) => entry.weeklyActivity < avgUnits,
        );
        expectedPos =
          posIndex === -1
            ? chart.length < 200
              ? chart.length + 1
              : 200
            : posIndex + 1;
      }

      // format units
      const formatUnits = (num: number) => {
        if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
        if (num >= 1000) return `${Math.floor(num / 1000)}K`;
        return `${num}`;
      };

      const unitsText = `${formatUnits(minUnits)}-${formatUnits(maxUnits)}`;

      // Check biggest debut
      const currentBiggestSales = gameState.biggestSalesWeekByYear?.[date.year];
      const isBiggest =
        !currentBiggestSales || maxUnits > currentBiggestSales.sales;
      const biggestText = isBiggest
        ? `\n\nIt will be the biggest debut of the year.`
        : "";

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "chartdata",
        content: `${artistName}'s '${sub.release.title}' aiming for #${expectedPos} debut on the Heat 200 with ${unitsText} units first week (via Album Predictions).${biggestText}`,
        image: sub.release.coverArt,
        image2:
          (artistProfile as any)?.image || (artistProfile as any)?.imageUrl ||
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=3470",
        likes: Math.floor(Math.random() * 20000) + 10000,
        retweets: Math.floor(Math.random() * 5000) + 1000,
        views: Math.floor(Math.random() * 500000) + 100000,
        date,
      });
    }
  }

  // --- CHARTDATA: AIMING FOR FIRST BILLBOARD HOT 100 ENTRY (TWEETED THE WEEK BEFORE) - USER ONLY (IMG_8478) ---
  const hasEverChartedHot100 =
    !!artistData.firstChartEntry ||
    (gameState.billboardHot100 || []).some((entry) => entry.isPlayerSong) ||
    Object.values(gameState.chartHistory || {}).some(
      (h) => (h as any).isPlayerSong,
    );

  if (!hasEverChartedHot100 && !artistData.hasAimingFirstHot100Tweeted) {
    const upcomingSingle = artistData.labelSubmissions?.find(
      (sub: any) =>
        sub.status === "scheduled" &&
        sub.projectReleaseDate &&
        (sub.release?.type === "Single" || (sub.singles && sub.singles.length > 0)),
    );
    const unchargedReleasedSingle = artistData.songs?.find(
      (s) =>
        s.isReleased &&
        (!gameState.chartHistory || !gameState.chartHistory[s.id]),
    );

    const targetSong = upcomingSingle
      ? ((upcomingSingle as any).singles?.[0] || upcomingSingle.release)
      : unchargedReleasedSingle;

    if (targetSong) {
      artistData.hasAimingFirstHot100Tweeted = true;
      const targetTitle = (targetSong as any).title || "debut single";
      const pronounPossessive =
        (artistProfile as any)?.pronouns === "he/him"
          ? "his"
          : (artistProfile as any)?.pronouns === "she/her"
          ? "her"
          : "their";
      const aimingPostContent = `${artistName} aiming for ${pronounPossessive} first ever charting single on the Heat 100 next week with "${targetTitle}".`;
      const artistPic =
        (artistProfile as any)?.image ||
        (artistProfile as any)?.imageUrl ||
        (artistData as any).avatar ||
        (targetSong as any).coverArt;

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "chartdata",
        content: aimingPostContent,
        image: artistPic,
        likes: Math.floor(Math.random() * 35000) + 12000,
        retweets: Math.floor(Math.random() * 9000) + 2000,
        views: Math.floor(Math.random() * 450000) + 100000,
        date,
      });
    }
  }

  // TMZ Post Logic
  const tmzAccount = artistData.xUsers.find((u) => u.id === "tmz");
  if (tmzAccount && paparazziPhotos.length > 0 && Math.random() < 0.5) {
    // 50% chance
    const photo = pickRandom(paparazziPhotos);
    let content = "";
    switch (photo.category) {
      case "Scandal":
        content = `EXCLUSIVE: ${artistName} seen in a heated argument in downtown LA. Is there trouble in paradise?`;
        break;
      case "Fashion":
        content = `${artistName} turns heads with a stunning new look while out shopping today.`;
        break;
      case "Candid":
        content = `${artistName} enjoys some downtime, spotted grabbing coffee this morning.`;
        break;
      case "Spotted":
      default:
        content = `${artistName} was spotted out and about in New York City earlier today.`;
        break;
    }

    newPosts.push({
      id: crypto.randomUUID(),
      authorId: tmzAccount.id,
      content: content,
      image: photo.image,
      likes: Math.floor(Math.random() * 4000) + 800,
      retweets: Math.floor(Math.random() * 1500) + 200,
      views: Math.floor(Math.random() * 3000000) + 500000,
      date,
    });
  }

  // --- FAN WAR LOGIC ---
  if (artistData.fanWarStatus) {
    const { targetArtistName } = artistData.fanWarStatus;

    const rivalTopSong = gameState.npcs.find(
      (s) => s.artist === targetArtistName,
    );
    const playerTopSong = playerSongs.sort(
      (a, b) => (b.lastWeekStreams ?? 0) - (a.lastWeekStreams ?? 0),
    )[0];

    const playerFanAccount = artistData.xUsers.find((u) =>
      u.id.startsWith("addiction_fan"),
    );

    if (playerFanAccount && playerTopSong && rivalTopSong) {
      const dissTemplates = [
        `ur fav ${targetArtistName} could never pull the numbers ${artistName} is doing with "${playerTopSong.title}". just facts.`,
        `heard that new ${rivalTopSong.title} song... it's giving background music at a department store. meanwhile "${playerTopSong.title}" is a cultural reset.`,
        `Not floppy ${targetArtistName} struggling to stay in the top 20 while ${artistName} is just getting started. Tanked.`,
        `"${targetArtistName}" fans are so quiet right now... wonder why 🤔 couldn't be because their fave's new single debuted at #47 and is already gone`,
      ];
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: playerFanAccount.id,
        content: pickRandom(dissTemplates),
        likes: Math.floor(Math.random() * 12000) + 4000,
        retweets: Math.floor(Math.random() * 2500) + 800,
        views: Math.floor(Math.random() * 150000) + 50000,
        date,
      });

      // Rival fan retaliation
      const rivalFanUsername = generateFanUsername(targetArtistName);
      const rivalFanId = `fanwar_rival_${rivalFanUsername}`;
      let rivalFanUser = artistData.xUsers.find(
        (u) => u.username === rivalFanUsername,
      );
      if (!rivalFanUser) {
        rivalFanUser = {
          id: rivalFanId,
          name: `${targetArtistName} fan`,
          username: rivalFanUsername,
          avatar:
            "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iIzM2NjJlYiIvPjwvc3ZnPg==",
          isVerified: false,
          bio: `stan account for ${targetArtistName}`,
          followersCount: Math.floor(Math.random() * 20000) + 500,
          followingCount: Math.floor(Math.random() * 500) + 50,
        };
        newUsers.push(rivalFanUser);
      }

      const retaliationTemplates = [
        `at least ${targetArtistName} has a Gramay... when will ${artistName}?`,
        `${artistName}'s fans are the most annoying fandom I swear. insecure because their fave is a local artist.`,
        `"cultural reset"?? ${artistName}'s song sounds like every other song on the radio. ${targetArtistName} is an innovator.`,
        `all i hear is crickets from ${artistName}'s song on the charts. it TANKED.`,
      ];
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: rivalFanUser.id,
        content: pickRandom(retaliationTemplates),
        likes: Math.floor(Math.random() * 9000) + 2000,
        retweets: Math.floor(Math.random() * 1500) + 400,
        views: Math.floor(Math.random() * 100000) + 30000,
        date,
      });

      newTrends.push({
        id: crypto.randomUUID(),
        category: "Music · Trending",
        title: `${artistName.replace(/\s/g, "")} vs ${targetArtistName.replace(/\s/g, "")}`,
        postCount: Math.floor(Math.random() * 40000) + 15000,
      });

      // PopBase about the fan war
      if (Math.random() > 0.4) {
        newPosts.push({
          id: crypto.randomUUID(),
          authorId: "popbase",
          content: `${artistName} and ${targetArtistName} have been going back and forth on Y`,
          likes: Math.floor(Math.random() * 85000) + 20000,
          retweets: Math.floor(Math.random() * 15000) + 5000,
          views: Math.floor(Math.random() * 2000000) + 500000,
          date,
        });
      }
    }
  }

  // --- PUSH CAMPAIGN LOGIC ---
  const playerUser = artistData.xUsers.find((u) => u.isPlayer);
  const recentPushPost = playerUser
    ? artistData.xPosts.find(
        (p) =>
          p.authorId === playerUser.id &&
          p.content.toLowerCase().startsWith("push "),
      )
    : undefined;

  if (recentPushPost) {
    const postAge =
      date.year * 52 +
      date.week -
      (recentPushPost.date.year * 52 + recentPushPost.date.week);
    if (postAge <= 1) {
      // Check if post is from this week or last week
      const chartFanAccount = artistData.xUsers.find((u) =>
        u.username.endsWith("charts"),
      );
      if (chartFanAccount) {
        const playerFandomName =
          gameState.soloArtist?.fandomName ||
          gameState.group?.fandomName ||
          `${artistName} Fans`;
        newPosts.push({
          id: crypto.randomUUID(),
          authorId: chartFanAccount.id,
          content: `${playerFandomName.toUpperCase()}!! ${artistName} said it! ${recentPushPost.content.toUpperCase()}!!! LET'S GO!`,
          likes: Math.floor(Math.random() * 15000) + 5000,
          retweets: Math.floor(Math.random() * 4000) + 1500,
          views: Math.floor(Math.random() * 200000) + 70000,
          date,
        });
      }
    }
  }

  // --- TAKEDOWN POP BASE TWEETS ---
  const takenDownSongs = songs.filter(
    (s) => s.isTakenDown && s.prevWeekStreams > 0,
  );
  for (const song of takenDownSongs) {
    let isPettyLabel = false;
    let labelName = "";
    if (song.releaseId) {
      const release = releases.find((r) => r.id === song.releaseId);
      if (release && release.releasingLabel) {
        const label = LABELS.find(
          (l) => l.name === release.releasingLabel?.name,
        );
        if (label && label.contractType === "petty") {
          isPettyLabel = true;
          labelName = label.name;
        }
      }
    }

    let content = "";
    if (isPettyLabel) {
      content = `${artistName}'s song "${song.title}" has been removed from all streaming platforms by their former label, ${labelName}.`;
    } else {
      content = `${artistName}'s song "${song.title}" has been taken down from all streaming platforms.`;
    }

    newPosts.push({
      id: crypto.randomUUID(),
      authorId: "popbase",
      content,
      image: song.coverArt,
      likes: Math.floor(Math.random() * 30000) + 10000,
      retweets: Math.floor(Math.random() * 5000) + 2000,
      views: Math.floor(Math.random() * 500000) + 100000,
      date,
    });
  }

  // --- RANDOM ARTIST POSTS (SHADING/DISSING) ---
  if (Math.random() < 0.15) {
    // 15% chance per week
    const uniqueNpcArtists = Array.from(
      new Set(gameState.npcs.map((n) => n.artist)),
    );
    if (uniqueNpcArtists.length > 0) {
      const randomArtist = pickRandom(uniqueNpcArtists);
      const isDiss = Math.random() < 0.4; // 40% chance it's a diss/shade towards the player

      const npcUsername = randomArtist.replace(/\s/g, "").toLowerCase();
      const npcUserId = `npc_${npcUsername}`;
      let npcUser = artistData.xUsers.find((u) => u.id === npcUserId);

      if (!npcUser) {
        npcUser = {
          id: npcUserId,
          name: randomArtist,
          username: npcUsername,
          avatar: NPC_ARTIST_IMAGES[randomArtist] || "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iIzMzMyIvPjwvc3ZnPg==",
          isVerified: true,
          bio: `Official Y account for ${randomArtist}`,
          followersCount: Math.floor(Math.random() * 5000000) + 1000000,
          followingCount: Math.floor(Math.random() * 100) + 10,
        };
        newUsers.push(npcUser);
      }

      let content = "";
      if (isDiss) {
        const dissTemplates = [
          `Some of these new artists really think they're doing something... cute. 😂`,
          `Numbers don't mean quality. Just saying. ☕️`,
          `I remember when music used to take actual talent to make.`,
          `Not everyone is meant to be a superstar. Some people should just stick to writing jingles.`,
          `It's funny how people get one hit and suddenly think they run the industry. Humble yourself.`,
          `My unreleased throwaways are better than your entire discography.`,
        ];
        content = pickRandom(dissTemplates);

        if (Math.random() < 0.5) {
          newPosts.push({
            id: crypto.randomUUID(),
            authorId: "popbase",
            content: `Fans are speculating that ${randomArtist}'s recent tweet is throwing shade at ${artistName}. 👀`,
            likes: Math.floor(Math.random() * 50000) + 10000,
            retweets: Math.floor(Math.random() * 10000) + 2000,
            views: Math.floor(Math.random() * 1000000) + 200000,
            date,
          });
        }
      } else {
        const randomTemplates = [
          `Studio vibes tonight. 🎵✨`,
          `Can't wait to show you guys what I've been working on!`,
          `Just had the best coffee of my life.`,
          `Tour life is crazy but I love seeing all your faces! ❤️`,
          `What movie should I watch tonight?`,
          `Thinking about dropping something special soon... 👀`,
        ];
        content = pickRandom(randomTemplates);
      }

      let postImage: string | undefined = undefined;
      if (
        ARTIST_GIFS[randomArtist] &&
        ARTIST_GIFS[randomArtist].length > 0 &&
        Math.random() > 0.4
      ) {
        postImage = pickRandom(ARTIST_GIFS[randomArtist]);
      }

      const npcCommunityNote =
        isDiss && Math.random() < 0.45
          ? buildNpcShadeCommunityNote({
              npcName: randomArtist,
              npcUsername,
              artistName,
              artistUsername: artistData.xUsers.find((u) => u.isPlayer)?.username,
              topSong,
              shadeContent: content,
            })
          : undefined;

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: npcUser.id,
        content,
        image: postImage,
        likes: Math.floor(Math.random() * 100000) + 20000,
        retweets: Math.floor(Math.random() * 20000) + 5000,
        views: Math.floor(Math.random() * 2000000) + 500000,
        date,
        communityNote: npcCommunityNote,
      });
    }
  }

  // 1. Generate Posts
  const postCount = Math.floor(Math.random() * 4) + 2; // 2-5 new posts per week
  const publicImageVal = artistData.publicImage ?? 80;

  let haterChance = 0.4;
  let engagementModifier = 1.0;
  if (publicImageVal <= 20) {
    haterChance = 0.9;
    engagementModifier = 0.05;
  } // Cancelled (Bad 1)
  else if (publicImageVal <= 40) {
    haterChance = 0.7;
    engagementModifier = 0.15;
  } // Problematic (Bad 2)
  else if (publicImageVal <= 60) {
    haterChance = 0.4;
    engagementModifier = 0.8;
  } // Controversial
  else if (publicImageVal <= 80) {
    haterChance = 0.2;
    engagementModifier = 1.2;
  } // Respected
  else {
    haterChance = 0.05;
    engagementModifier = 1.5;
  } // Beloved

  for (let i = 0; i < postCount; i++) {
    const postType = Math.random();

    // chance for a fan post, chance for a hater
    if (postType > haterChance && topSong) {
      // Fan Post
      let fanUser: XUser | undefined = undefined;
      const existingFans = artistData.xUsers.filter((u) => u.id.startsWith("fan_"));
      if (existingFans.length > 0 && Math.random() < 0.7) {
        fanUser = pickRandom(existingFans);
      } else {
        const fanUsername = generateFanUsername(artistName);
        const fanId = `fan_${fanUsername}_${crypto.randomUUID()}`;

        const fanAvatar =
          artistImages.length > 0
            ? pickRandom(artistImages)
            : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iI2FlYWVhZSIvPjxwYXRoIGQ9Ik0zMiA0Ni4zMDRjLTUuNjcgMC0xMC44MDQtMi4zMjItMTQuNDA0LTYuMTYyLTMuNjA0LTMuODQtNS41OTYtOC45OTYtNS41OTYtMTQuMzk2aDYuODE2Yy4wMDQgNC4yNDQgMS41NjQgOC4yMzIgNC40MDQgMTEuMjc2IDIuODQgMy4wNDQgNi42ODQgNC42NzggMTAuOTMyIDQuNjc4djYuMTYyem0tMTUuNS0xMS41djBoLjAwNHptLjc1Ni0xNC40MDhjLjg0NC0zLjA0OCAzLjEyOC01LjQ4IDUuOTcyLTguMTY0IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTMyIDQ2LjMwNGM1LjY3IDAgMTAuODA0LTIuMzIyIDE0LjQwNC02LjE2MiAzLjYwNC0zLjggNTEuNTk2LTguOTk2IDUuNTk2LTE0LjM5NmgtNi44MTZjLS4wMDQgNC4yNDQtMS41NjQgOC4yMzItNC40MDQgMTEuMjc2LTIuODQgMy4wNDQtNi42ODQgNC42NzgtMTAuOTMyIDQuNjc4djYuMTYyem0xNS41LTExLjV2MGgtLjAwNHptLS43NTYtMTQuNDA4YzAtNC4zMjQtMy4wNC03LjQ4OC03LjI0OC03LjQ4OHM3LjI0OC0uNDggNy4yNDggNy40ODgiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJfid2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==";

        fanUser = {
          id: fanId,
          name: fanUsername,
          username: fanUsername,
          avatar: fanAvatar,
          isVerified: false,
          bio: `stan account for the one and only ${artistName}`,
          followersCount: Math.floor(Math.random() * 5000) + 100,
          followingCount: Math.floor(Math.random() * 500) + 50,
        };
        newUsers.push(fanUser);
      }

      const fanTemplates = [
        `STREAMING ${topSong.title.toUpperCase()} ALL DAY!! Let's get it to #1.`,
        `${artistName} is the best artist of our generation and I'm tired of pretending ${pronounNominative}'re not.`
          .replace("they're", "they're")
          .replace("she're", "she's")
          .replace("he're", "he's"),
        `I can't get "${topSong.title}" out of my head! 😭❤️`,
        `obsessed with ${artistName}'s new era. the visuals, the music... everything is perfect.`,
        `Listening to ${topSong.title} on repeat! What a masterpiece.`,
        `Anyone else think ${artistName} deserves a Gramay for this? Just me? okay.`,
        `the vocal arrangement on "${topSong.title}" ??? ${artistName} put crack in this song omg`,
        `pop emergency!! ${artistName} just saved the music industry with ${topSong.title}`,
        `no because ${artistName} really ate that up... the production is insane.`,
        `everyone saying ${artistName} fell off is quiet right now 🤫`,
      ];

      // Context aware responses if quoting a player post
      let quoteTarget: XPost | undefined = undefined;
      if (artistData?.xPosts?.length > 0 && Math.random() > 0.4) {
        const recentPosts = artistData.xPosts.slice(0, 10);
        const playerRecentPosts = recentPosts.filter(
          (p) => p.authorId === artistData.xUsers.find((u) => u.isPlayer)?.id,
        );
        if (playerRecentPosts.length > 0) {
          quoteTarget = pickRandom(playerRecentPosts);
          const quoteText = quoteTarget.content.toLowerCase();
          if (
            quoteText.includes("single") ||
            quoteText.includes("dropping") ||
            quoteText.includes("out now") ||
            quoteText.includes("midnight") ||
            quoteText.includes("new music")
          ) {
            fanTemplates.push(`girlll wbk she was dropping a single soon`);
            fanTemplates.push(`we won omg ${artistName} is finally feeding us`);
            fanTemplates.push(`I USED TO PRAY FOR TIMES LIKE THIS`);
            fanTemplates.push(`OMGGGGG I'M SHAKING A NEW SINGLE`);
            fanTemplates.push(`pop emergency!!!`);
            fanTemplates.push(`everyone moved`);
            fanTemplates.push(`this is about to clear the charts`);
            fanTemplates.push(`finally waking up from my coma for this`);
            fanTemplates.push(`SOTY INCOMING`);
            fanTemplates.push(`the drought is finally over omg`);
          } else if (
            quoteText.includes("album") ||
            quoteText.includes("project") ||
            quoteText.includes("tracklist")
          ) {
            fanTemplates.push(`ALBUM OF THE YEAR INCOMING`);
            fanTemplates.push(`we are not ready for this album omg`);
            fanTemplates.push(`clearing my schedule for this album release`);
            fanTemplates.push(`AOTY is hers your honor`);
            fanTemplates.push(`the visuals... the aesthetic... im ready`);
            fanTemplates.push(`Gramay incoming for this album`);
            fanTemplates.push(`no skips guaranteed`);
            fanTemplates.push(
              `im taking the day off work to stream this album`,
            );
            fanTemplates.push(`the concept is giving EVERYTHING`);
            fanTemplates.push(`a masterpiece is on the way`);
          } else if (
            quoteText.includes("tour") ||
            quoteText.includes("dates") ||
            quoteText.includes("stadium") ||
            quoteText.includes("arena")
          ) {
            fanTemplates.push(`RIP my bank account but I will be there`);
            fanTemplates.push(
              `if I don't get tickets I'm literally going to cry`,
            );
            fanTemplates.push(`screaming crying throwing up`);
            fanTemplates.push(`i need presale codes NOW`);
            fanTemplates.push(`see you at barricade`);
            fanTemplates.push(`taking out a loan just for this tour`);
            fanTemplates.push(
              `the bloodbath for these tickets is gonna be insane`,
            );
            fanTemplates.push(`im selling my kidney for front row`);
            fanTemplates.push(`see you guys in the pit`);
            fanTemplates.push(`the outfits im gonna wear for this tour...`);
          } else if (
            quoteText.includes("video") ||
            quoteText.includes("mv") ||
            quoteText.includes("visuals")
          ) {
            fanTemplates.push(`the visuals are giving budget honey`);
            fanTemplates.push(`cinematic masterpiece incoming`);
            fanTemplates.push(`she is the moment`);
            fanTemplates.push(`the serve is going to be insane`);
            fanTemplates.push(`we are not ready for these visuals`);
            fanTemplates.push(`the cinematography is already looking crazy`);
            fanTemplates.push(`director of the year right here`);
            fanTemplates.push(`the aesthetic is immaculate`);
            fanTemplates.push(
              `im gonna be rewatching this music video 100 times`,
            );
            fanTemplates.push(`the budget is budgeting`);
          }
        } else if (Math.random() > 0.3) {
          const interestingPosts = recentPosts.filter(
            (p) =>
              p.authorId === "chartdata" ||
              p.authorId === "popbase" ||
              p.authorId === "popcrave" ||
              p.authorId.startsWith("tour") ||
              p.authorId === artistData.xUsers.find((u) => u.isPlayer)?.id,
          );
          if (interestingPosts.length > 0) {
            quoteTarget = pickRandom(interestingPosts);
            if (quoteTarget.authorId === "chartdata") {
              fanTemplates.push(
                `MOTHER BEHAVIOR`,
                `THE INDUSTRY IS HERS`,
                `she is charting effortlessly`,
              );
            }
          } else {
            quoteTarget = pickRandom(recentPosts);
          }
        }
      }

      let image: string | undefined = undefined;
      if (artistImages.length > 0 && Math.random() > 0.5) {
        image = pickRandom(artistImages);
      } else if (Math.random() > 0.4) {
        const stanGifs = [
          "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/PhmLpPVdZu69KCLp2m/giphy.gif",
          "https://media1.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ehcOA2WtivMSBmZaH2/giphy.gif",
          "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/iH8zxeDtg7kftgGkjE/giphy.gif",
          "https://media2.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/FZUEj5vJn1bMM9Xp6I/giphy.gif",
          "https://media0.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/YNOy0YQR8P45ejaiaE/giphy.gif",
          "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/anmCO7MaRD6QunWAYj/giphy.gif",
          "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3MWUydWJhZ294aXB2bW41dHh2czFtOXo5MjRlbGpzYm42ZWRkNXluZyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/6lGMLGCYMGWTm/giphy.gif",
          "https://media1.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3MWUydWJhZ294aXB2bW41dHh2czFtOXo5MjRlbGpzYm42ZWRkNXluZyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/YO4Of2Fl6LBbW/giphy.gif",
          "https://media1.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aTdoOTFndzd6Ym5oYnBmOHdyM3Frb2tpcTNiYnE3OWVxeWMwZDhxYiZlcD12MV9naWZzX3NlYXJjaCZjdD1n/FvpGW6mTAkHeSSbczy/giphy.gif",
          "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3MmljbnJscm5rZXp2bDQxMHhlOHJsbXRsNGRxbWFjZDY3azVrZmE5ZSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/TjGFDxbbZRYjv9vpTZ/giphy.gif",
          "https://media2.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Ymc1bG12Nm40aHdpZ2hpMXlmOWg3MWl4bTh2NmphNGoxZjNyYTlhdCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/cIMm3xWwxCF3xhuGpZ/giphy.gif",
          "https://media0.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3b2h2dGI2bDl2YnBlZWl5eTJvamQzaHFmbzBkZjFsZjV3YW55dm03byZlcD12MV9naWZzX3NlYXJjaCZjdD1n/XJoq16NyVYoqbZHVUe/giphy.gif",
          "https://media1.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3bHZ1MmpveGpjNDNsdjZwMjl2Y3NzOTRscDlvZmxlZW43YnplYTBsYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/gKHJbTk10M7bahpUvR/giphy.gif",
          "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/fa1AV8UvZvfBFOIt7F/giphy.gif",
          "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Zm96a3l6NTB4aWt3aDVsaGJ0OGg2bmk2ODB3enZxMXZ1dWRxdDVhbSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ff5sfZPmr9OPV5dtNi/giphy.gif",
        ];
        image = pickRandom(stanGifs);
      }

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: fanUser!.id,
        content: pickRandom(fanTemplates),
        image,
        quoteOf: quoteTarget,
        likes: Math.floor(
          Math.floor(Math.random() * 2000) * engagementModifier,
        ),
        retweets: Math.floor(
          Math.floor(Math.random() * 500) * engagementModifier,
        ),
        views: Math.floor(Math.random() * 15000),
        date,
      });
    } else if (postType <= haterChance && topSong) {
      // Hater Post
      let haterUser: XUser | undefined = undefined;
      const existingHaters = artistData.xUsers.filter((u) =>
        u.id.startsWith("hater_"),
      );

      if (existingHaters.length > 0 && Math.random() > 0.4) {
        haterUser = pickRandom(existingHaters);
      } else {
        const haterUsername = generateHaterUsername();
        const allNPCAvatars = gameState.npcs
          .map((n) => n.coverArt)
          .filter(Boolean);
        const haterAvatar =
          allNPCAvatars.length > 0
            ? pickRandom(allNPCAvatars)
            : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iI2QzMjYyNiIvPjwvc3ZnPg==";
        haterUser = {
          id: `hater_${haterUsername}_${crypto.randomUUID()}`,
          name: haterUsername,
          username: haterUsername,
          avatar: haterAvatar,
          isVerified: false,
          followersCount: Math.floor(Math.random() * 500),
          followingCount: Math.floor(Math.random() * 100),
          bio: "",
        };
        newUsers.push(haterUser);
      }

      let haterTemplates = [
        `${artistName} fell off so hard. the new music is not it.`,
        `Is anyone actually listening to "${topSong.title}"? 😬`,
        `Another generic song from ${artistName}. Shocker.`,
        `The hype around ${artistName} is manufactured. #industryplant`,
        `${pronounNominative} really think${pronouns === "they/them" ? "" : "s"} ${pronounNominative === "they" ? "they're" : pronounNominative + "'s"} an artist huh`,
        `paying for streams again I see... "${topSong.title}" is nowhere to be heard in public 💀`,
        `who is streaming this?? it's unlistenable noise.`,
        `${artistName} making the exact same song for the 5th time in a row 😭`,
        `the absolute state of the music industry if this is what y'all are charting`,
        `she really thought this was gonna be a hit 😭`,
        `I kept it civil with ${artistName} until this verse. This is the verse that pushed it too far. I hate you scum`,
        `they say blues a rare color, what that make me ? 💙`,
        `This is the most boring performance I've ever seen`,
        `y'all forced this industry plant on us and now look`,
        `not the payola working overtime...`,
        `we asked for real music and got this instead 😭`,
        `the fact that people stream this voluntarily is studying behavior`,
        `my ears are literally bleeding after hearing this`,
        `can we leave ${artistName} in last year please`,
        `so tired of seeing ${pronounNominative} on my timeline`,
        `the bar is so low nowadays omg`,
        `who even is this and why is it on my tl?`,
        `y'all hype up anything mediocre I swear`,
        `flop era officially activated`,
        `oh ${pronounNominative} wants a hit so bad... it's giving desperation`,
      ];

      let likesMult = 1;
      let viewsMult = 1;

      if (publicImageVal <= 40) {
        haterTemplates = [
          ...haterTemplates,
          `a known racist btw`,
          `why are we supporting this disgusting person`,
          `reminder of what ${pronounNominative} did... do not stream`,
          `${artistName} needs to be DEPLATFORMED immediately`,
          `the fact that people still stan this horrible person is sickening`,
          `literally a terrible human being.`,
          `y'all stream abusers but draw the line at good music... got it`,
          `stop giving this racist a platform`,
          `cancel culture failed us with this one 🤮`,
          `prison honey. right now.`,
        ];
        likesMult = 1500; // Generate 100K-300K likes
        viewsMult = 1500; // Generate 10M-75M views
      }

      let quoteTarget: XPost | undefined = undefined;
      if (artistData?.xPosts?.length > 0 && Math.random() > 0.6) {
        const recentPosts = artistData.xPosts.slice(0, 10);
        const playerRecentPosts = recentPosts.filter(
          (p) => p.authorId === artistData.xUsers.find((u) => u.isPlayer)?.id,
        );
        if (playerRecentPosts.length > 0) {
          quoteTarget = pickRandom(playerRecentPosts);
          const quoteText = quoteTarget.content.toLowerCase();
          if (
            quoteText.includes("single") ||
            quoteText.includes("dropping") ||
            quoteText.includes("out now")
          ) {
            haterTemplates.push(`keep it we do NOT want this`);
            haterTemplates.push(`another flop single on the way yasss`);
            haterTemplates.push(`we will not be streaming 💖`);
            haterTemplates.push(`who asked for this actually?`);
            haterTemplates.push(`omg silence is actually golden sometimes`);
          } else if (
            quoteText.includes("album") ||
            quoteText.includes("project")
          ) {
            haterTemplates.push(`threat of new music...`);
            haterTemplates.push(`an album full of skips incoming`);
            haterTemplates.push(`we are tired please rest`);
          } else if (
            quoteText.includes("tour") ||
            quoteText.includes("dates")
          ) {
            haterTemplates.push(`those stadiums are gonna be empty asf 😭`);
            haterTemplates.push(`charging that much for lip syncing is crazy`);
            haterTemplates.push(`who is paying to see this mess live`);
          }
        } else if (Math.random() > 0.3) {
          const interestingPosts = recentPosts.filter(
            (p) =>
              p.authorId === "chartdata" ||
              p.authorId === "popbase" ||
              p.authorId === "popcrave" ||
              p.authorId.startsWith("tour") ||
              p.authorId === artistData.xUsers.find((u) => u.isPlayer)?.id,
          );
          if (interestingPosts.length > 0) {
            quoteTarget = pickRandom(interestingPosts);
            if (quoteTarget.authorId === "chartdata") {
              haterTemplates.push(
                `payola charting`,
                `buying streams again I see`,
                `no one knows this song outside of Y`,
              );
            }
          } else {
            quoteTarget = pickRandom(recentPosts);
          }
        }
      }

      let image: string | undefined = undefined;
      if (Math.random() > 0.5) {
        const haterGifs = [
          "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/xJw4d7AWwfFhofbh1A/giphy.gif",
          "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/9AtVphARiYAh9IJ6kF/giphy.gif",
          "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/QqxeXW5KNaDIphwQ2y/giphy.gif",
          "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/DHyBGsJDHLySO2NCV5/giphy.gif",
          "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/Qcdmgy6lDnBxIKHDK7/giphy.gif",
        ];
        image = pickRandom(haterGifs);
      }

      const baseLikes = Math.floor(Math.random() * 500);
      const baseRetweets = Math.floor(Math.random() * 50);
      const baseViews = Math.floor(Math.random() * 8000);

      const chosenHaterContent = pickRandom(haterTemplates);
      const haterCommunityNote =
        Math.random() < 0.4
          ? buildHaterReplyContextNote({
              content: chosenHaterContent,
              artistName,
              artistUsername: artistData.xUsers.find((u) => u.isPlayer)?.username,
              topSong,
              monthlyListeners: artistData.monthlyListeners,
            }) || undefined
          : undefined;

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: haterUser.id,
        content: chosenHaterContent,
        image,
        quoteOf: quoteTarget,
        likes:
          likesMult > 1
            ? Math.floor(Math.random() * 200000) + 100000
            : baseLikes,
        retweets:
          likesMult > 1
            ? Math.floor(Math.random() * 50000) + 10000
            : baseRetweets,
        views:
          viewsMult > 1
            ? Math.floor(Math.random() * 65000000) + 10000000
            : baseViews,
        date,
        communityNote: haterCommunityNote,
      });
    }
  }

  // Occasional viral hater/rumor lie tweet that gets Community Noted on Y
  if (topSong && Math.random() < 0.45) {
    const lieUsername = generateHaterUsername();
    const lieUserId = `hater_${lieUsername}_${crypto.randomUUID()}`;
    const allNPCAvatars = gameState.npcs.map((n) => n.coverArt).filter(Boolean);
    const lieAvatar =
      allNPCAvatars.length > 0
        ? pickRandom(allNPCAvatars)
        : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iIzM3NDE1MSIvPjwvc3ZnPg==";

    newUsers.push({
      id: lieUserId,
      name: lieUsername,
      username: lieUsername,
      avatar: lieAvatar,
      isVerified: Math.random() < 0.25,
      followersCount: Math.floor(Math.random() * 18000) + 400,
      followingCount: Math.floor(Math.random() * 350) + 40,
      bio: "music commentary & hot takes",
    });

    const totalStreams = songs.reduce((sum, s) => sum + (s.streams || 0), 0);
    const playerUser = artistData.xUsers.find((u) => u.isPlayer);
    const liePost = buildHaterLiePost({
      artistName,
      artistUsername: playerUser?.username,
      topSong,
      totalStreams,
      monthlyListeners: artistData.monthlyListeners,
      hasTour: Boolean(tours && tours.length > 0),
    });

    newPosts.push({
      id: crypto.randomUUID(),
      authorId: lieUserId,
      content: liePost.content,
      communityNote: liePost.communityNote,
      likes: Math.floor(Math.random() * 24000) + 2500,
      retweets: Math.floor(Math.random() * 6500) + 800,
      views: Math.floor(Math.random() * 1400000) + 180000,
      date,
    });
  }

  const newComments: { postId: string; comment: XComment }[] = [];

  // Generate Comments on Player Posts
  const recentPlayerPosts = artistData.xPosts
    .filter((p) => p.authorId === artistData.xUsers.find((u) => u.isPlayer)?.id)
    .slice(0, 5);
  for (const playerPost of recentPlayerPosts) {
    if (Math.random() < 0.6) {
      // 60% chance to generate a comment per recent post
      const postText = playerPost.content.toLowerCase();
      const commentAuthors = artistData.xUsers.filter(
        (u) => u.id.includes("fan") || u.id.includes("hater"),
      );
      if (commentAuthors.length === 0) continue;

      const numComments = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < numComments; i++) {
        const commentAuthor = pickRandom(commentAuthors);
        const isHater = commentAuthor.id.includes("hater");

        let commentTemplates: string[] = [];
        let commentImage: string | undefined = undefined;

        let mentionedArtist = Object.keys(ARTIST_GIFS).find((a) =>
          postText.includes(a.toLowerCase()),
        );
        if (!mentionedArtist) {
          if (postText.includes("nicki") || postText.includes("nikki")) mentionedArtist = "Nikki Minaje";
          else if (postText.includes("cardi") || postText.includes("kardi")) mentionedArtist = "Kardi B";
          else if (postText.includes("megun") || postText.includes("megan") || postText.includes("meg"))
            mentionedArtist = "Megun Da Stalyun";
          else if (postText.includes("chappell") || postText.includes("chapel"))
            mentionedArtist = "Chapel Rone";
          else if (postText.includes("tate") || postText.includes("tayt")) mentionedArtist = "Tayt McRae";
          else if (postText.includes("gaga") || postText.includes("gahgah")) mentionedArtist = "Laydee Gahgah";
          else if (postText.includes("taelure") || postText.includes("taylor"))
            mentionedArtist = "Taelure Swif";
          else if (postText.includes("areana") || postText.includes("ariana") || postText.includes("ari"))
            mentionedArtist = "Areana Granday";
          else if (postText.includes("bilee") || postText.includes("billie"))
            mentionedArtist = "Bilee Eylish";
          else if (postText.includes("ise spyce") || postText.includes("ice spice") || postText.includes("ice"))
            mentionedArtist = "Ise Spyce";
          else if (postText.includes("floh mili") || postText.includes("flo milli"))
            mentionedArtist = "Floh Mili";
          else if (postText.includes("stuna") || postText.includes("stunna") || postText.includes("sandee") || postText.includes("sandy"))
            mentionedArtist = "Stuna Sandee";
          else if (postText.includes("kai") || postText.includes("cenat"))
            mentionedArtist = "Kai Cenat";
        }

        if (
          mentionedArtist &&
          ARTIST_GIFS[mentionedArtist] &&
          ARTIST_GIFS[mentionedArtist].length > 0
        ) {
          const gifs = ARTIST_GIFS[mentionedArtist];
          commentTemplates = [
            `${mentionedArtist.toLowerCase()} ended u mind u`,
            `don't play with ${mentionedArtist.toLowerCase()}`,
            `${mentionedArtist.toLowerCase()} is mother`,
            `we love ${mentionedArtist.toLowerCase()}`,
            `${mentionedArtist.toLowerCase()} >>>>`,
            `stan ${mentionedArtist.toLowerCase()}`,
            `${mentionedArtist.toLowerCase()} cleared`,
            `leave ${mentionedArtist.toLowerCase()} alone`,
          ];
          if (Math.random() > 0.3) commentImage = pickRandom(gifs);
        } else if (isHater) {
          commentTemplates = [
            `we don't care`,
            `flop`,
            `L`,
            `ratio`,
            `anyway stream ${artistData.songs.length > 0 ? pickRandom(artistData.songs).title : "better music"}`,
            `nobody moved`,
            `retire`,
            `pack it up`,
          ];
          if (postText.includes("single") || postText.includes("dropping")) {
            commentTemplates.push(
              `keep it`,
              `we are NOT streaming`,
              `who asked for this?`,
            );
          } else if (postText.includes("album")) {
            commentTemplates.push(
              `AOTA (Album Of The Already-flopped)`,
              `threat of new music...`,
            );
          }
          if (Math.random() > 0.6) {
            commentImage = pickRandom([
              "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/xJw4d7AWwfFhofbh1A/giphy.gif",
              "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/9AtVphARiYAh9IJ6kF/giphy.gif",
              "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/QqxeXW5KNaDIphwQ2y/giphy.gif",
              "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/DHyBGsJDHLySO2NCV5/giphy.gif",
              "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/Qcdmgy6lDnBxIKHDK7/giphy.gif",
            ]);
          }
        } else {
          commentTemplates = [
            `OMG MOTHER`,
            `I'M SCREAMING`,
            `ATE THAT UP`,
            `YESSSSS`,
            `we won!!!`,
            `purr`,
            `exactly exactly`,
          ];
          if (postText.includes("single") || postText.includes("dropping")) {
            commentTemplates.push(
              `girlll wbk she was dropping a single soon`,
              `finally feeding us`,
              `omg SOTY`,
            );
          } else if (postText.includes("album")) {
            commentTemplates.push(
              `AOTY incoming`,
              `we are ready for the new era`,
              `cleared my schedule`,
            );
          }
          if (Math.random() > 0.6) {
            commentImage = pickRandom([
              "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/PhmLpPVdZu69KCLp2m/giphy.gif",
              "https://media1.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ehcOA2WtivMSBmZaH2/giphy.gif",
              "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/iH8zxeDtg7kftgGkjE/giphy.gif",
              "https://media2.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/FZUEj5vJn1bMM9Xp6I/giphy.gif",
              "https://media0.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/YNOy0YQR8P45ejaiaE/giphy.gif",
              "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/anmCO7MaRD6QunWAYj/giphy.gif",
            ]);
          }
        }

        const smartReplies = getSmartCommentTemplates(artistData, isHater);
        if (smartReplies.length > 0 && Math.random() < 0.65) {
          commentTemplates.push(...smartReplies);
        }

        newComments.push({
          postId: playerPost.id,
          comment: {
            id: crypto.randomUUID(),
            authorId: commentAuthor.id,
            content: pickRandom(commentTemplates),
            gif: commentImage, // we can use image or gif field, XComment has both
            likes: Math.floor(Math.random() * (isHater ? 50 : 500)),
            comments: 0,
            date,
          },
        });
      }
    }
  }

  // Addiction Account Post
  const allMedia = [
    ...(artistImages || []),
    ...(artistVideoThumbnails || []),
    ...(voguePhotoshoots?.flatMap((p) => p.photoshootImages) || []),
  ];
  const addictionAccount = artistData.xUsers.find((u) =>
    u.id.startsWith("addiction_fan"),
  );

  if (addictionAccount && allMedia.length > 0 && Math.random() < 0.75) {
    // 75% chance each week
    const templates = [
      `thinking about this ${artistName}`,
      `obsessed.`,
      `${artistName}`,
      `this moment.`,
      `can't stop watching this`,
    ];
    newPosts.push({
      id: crypto.randomUUID(),
      authorId: addictionAccount.id,
      content: pickRandom(templates),
      image: pickRandom(allMedia),
      likes: Math.floor(Math.random() * 150000) + 50000, // 50k - 200k
      retweets: Math.floor(Math.random() * 15000) + 5000, // 5k - 20k
      views: Math.floor(Math.random() * 1500000) + 500000, // 500k - 2M
      date,
    });
  }

  // Fan account post about vogue photoshoot
  const fanAccount = artistData.xUsers.find((u) => u.id.startsWith("fan"));
  if (
    fanAccount &&
    voguePhotoshoots &&
    voguePhotoshoots.length > 0 &&
    Math.random() < 0.2
  ) {
    const randomShoot = pickRandom(voguePhotoshoots);
    const randomPhoto = pickRandom(randomShoot.photoshootImages);
    const templates = [
      `still not over this shoot for ${randomShoot.magazine}!!`,
      `this look lives in my mind rent free`,
      `${artistName} in ${randomShoot.magazine} was a cultural reset`,
    ];

    newPosts.push({
      id: crypto.randomUUID(),
      authorId: fanAccount.id,
      content: pickRandom(templates).replace("[Artist Name]", artistName),
      image: randomPhoto,
      likes: Math.floor(Math.random() * 8000),
      retweets: Math.floor(Math.random() * 1500),
      views: Math.floor(Math.random() * 90000),
      date,
    });
  }

  // Smart X Fan & Hater Posts (Instagram, OnlyFans, Broadcast Channels, TikTok, Public Image, Kids, Exes & Relationships)
  const smartFanPosts = generateSmartFanPosts(artistData, artistName, date);
  newPosts.push(...smartFanPosts);

  // 2. Chart Post if applicable
  const chartedSongs = playerSongs
    .filter((s) => s.chartRank && s.chartRank <= 100)
    .sort((a, b) => (a.chartRank || 100) - (b.chartRank || 100));

  const playerXUser = artistData.xUsers.find((u) => u.isPlayer);
  const playerHandle = playerXUser?.username || artistName.toLowerCase().replace(/[^a-z0-9]/g, "");

  chartedSongs.slice(0, 3).forEach((chartedSong) => {
    if (!chartedSong.chartRank) return;
    const postContent = formatChartDataHot100Post({
      rank: chartedSong.chartRank,
      lastWeekRank: chartedSong.lastWeekRank,
      peak: chartedSong.peak ?? chartedSong.chartRank,
      weeksOnChart: chartedSong.weeksOnChart ?? 1,
      title: chartedSong.title,
      artist: artistName,
      handle: playerHandle,
    });

    newPosts.push({
      id: crypto.randomUUID(),
      authorId: "chartdata",
      content: postContent,
      image: chartedSong.coverArt,
      likes: Math.floor(Math.random() * 25000) + 8000,
      retweets: Math.floor(Math.random() * 6000) + 1500,
      views: Math.floor(Math.random() * 300000) + 80000,
      date,
    });
  });

  // 2.5 Spotify Global #1 Post from Chart Data
  const spotifyNumberOne = gameState.spotifyGlobal[0];
  if (
    spotifyNumberOne &&
    spotifyNumberOne.isPlayerSong &&
    spotifyNumberOne.songId
  ) {
    const matchingPlayerSong = playerSongs.find(
      (s) => s.id === spotifyNumberOne.songId,
    );
    const matchSongStreams = isDaily
      ? (matchingPlayerSong?.lastDayStreams || (matchingPlayerSong ? Math.round(matchingPlayerSong.lastWeekStreams / 7) : 0))
      : (matchingPlayerSong?.lastWeekStreams || 0);

    if (matchingPlayerSong && matchSongStreams > 0) {
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "chartdata",
        content: isDaily
          ? `${artistName}'s "${matchingPlayerSong.title}" is #1 on Global Greenify today with ${formatNumber(matchSongStreams)} daily streams.`
          : `${artistName}'s "${matchingPlayerSong.title}" is #1 on Global Greenify this week with ${formatNumber(matchSongStreams)} streams.`,
        image: matchingPlayerSong.coverArt,
        likes: Math.floor(Math.random() * 45000) + 15000,
        retweets: Math.floor(Math.random() * 12000) + 3000,
        views: Math.floor(Math.random() * 700000) + 200000,
        date,
      });
    }
  }

  // 2.6 1 Billion Streams for a single song
  for (const song of artistData.songs) {
    if (song.streams >= 1_000_000_000 && !song.hasTweetedBillionStreams) {
      song.hasTweetedBillionStreams = true;
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "chartdata",
        content: `${artistName}'s "${song.title}" has now surpassed 1 billion streams on Greenify.`,
        image: song.coverArt,
        likes: Math.floor(Math.random() * 60000) + 20000,
        retweets: Math.floor(Math.random() * 15000) + 5000,
        views: Math.floor(Math.random() * 800000) + 200000,
        date,
      });
    }
  }

  // 2.7 1 Billion Streams Total Across All Credits
  const totalArtistStreams = artistData.songs.reduce(
    (acc, s) => acc + s.streams,
    0,
  );
  if (
    totalArtistStreams >= 1_000_000_000 &&
    !artistData.hasTweetedBillionTotalStreams
  ) {
    artistData.hasTweetedBillionTotalStreams = true;
    newPosts.push({
      id: crypto.randomUUID(),
      authorId: "chartdata",
      content: `${artistName} has now surpassed 1 billion streams worldwide.`,
      image:
        (artistProfile as any)?.image || (artistProfile as any)?.imageUrl ||
        "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=3470",
      likes: Math.floor(Math.random() * 80000) + 30000,
      retweets: Math.floor(Math.random() * 20000) + 5000,
      views: Math.floor(Math.random() * 1000000) + 300000,
      date,
    });
  }

  // 3. PopBase post if song is doing well (and not a debut, to avoid duplicate posts)
  const popBaseThreshold = isDaily ? 700_000 : 5_000_000;
  if (topSong && !debutRelease && topSongStreamCount > popBaseThreshold) {
    if (Math.random() > 0.5) {
      // 50% chance
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: "popbase",
        content: isDaily
          ? `${artistName}'s new single "${topSong.title}" is gaining major traction, racking up over ${formatNumber(topSongStreamCount)} streams today.`
          : `${artistName}'s new single "${topSong.title}" is gaining major traction, racking up over ${formatNumber(topSongStreamCount)} streams this week alone.`,
        image: topSong.coverArt,
        likes: Math.floor(Math.random() * 25000) + 8000,
        retweets: Math.floor(Math.random() * 7000) + 2000,
        views: Math.floor(Math.random() * 400000) + 100000,
        date,
      });
    }
  }

  // 4. Generate Trends
  const potentialTrends = [
    {
      category: "Trending in United States",
      title: artistName,
      postCount: Math.floor(Math.random() * 50000) + 10000,
    },
  ];
  if (leakedSong) {
    potentialTrends.unshift({
      category: "Music · Trending",
      title: `${leakedSong.title} Leak`,
      postCount: Math.floor(Math.random() * 100000) + 45000,
    });
  }
  if (topSong && topSong.lastWeekStreams > 1_000_000) {
    potentialTrends.push({
      category: "Music · Trending",
      title: `#${topSong.title.replace(/\W/g, "")}`,
      postCount: Math.floor(Math.random() * 80000) + 20000,
    });
    if (Math.random() > 0.5)
      potentialTrends.push({
        category: "Music · Trending",
        title: `WE LOVE ${artistName.toUpperCase()}`,
        postCount: Math.floor(Math.random() * 40000) + 15000,
      });
  }
  if (artistData.tours.some((t) => t.status === "active")) {
    potentialTrends.push({
      category: "Music · Trending",
      title: `${artistName} Tour`,
      postCount: Math.floor(Math.random() * 60000) + 20000,
    });
  }
  const latestRelease = artistData.releases.sort(
    (a, b) =>
      b.releaseDate.year * 52 +
      b.releaseDate.week -
      (a.releaseDate.year * 52 + a.releaseDate.week),
  )[0];
  if (latestRelease && latestRelease.review && latestRelease.review.score < 5) {
    potentialTrends.push({
      category: "Music · Trending",
      title: `${artistName.replace(/\W/g, "")}IsOverParty`,
      postCount: Math.floor(Math.random() * 30000) + 10000,
    });
  }

  // Realistic placeholder trends
  const realOtherArtists = [
    "Taelure Swif",
    "Beyonsay",
    "Drayke",
    "Da Weeknd",
    "Areana Granday",
    "Bilee Eylish",
    "Duah Leepa",
    "Kendrik Lamarr",
    "Badd Bunee",
    "Oliveeya Rodreego",
    "Rihana",
    "Justen Beiber",
    "Poast Maloan",
    "Laydee Gahgah",
    "Dojah Kat",
  ];
  const otherArtist1 = pickRandom(realOtherArtists);
  let otherArtist2 = pickRandom(realOtherArtists);
  while (otherArtist2 === otherArtist1)
    otherArtist2 = pickRandom(realOtherArtists);

  const realisticPlaceholders = [
    {
      category: "Music · Trending",
      title: otherArtist1,
      postCount: Math.floor(Math.random() * 300000) + 50000,
    },
    {
      category: "Music · Trending",
      title: `#${otherArtist2.replace(/\s/g, "")}`,
      postCount: Math.floor(Math.random() * 150000) + 50000,
    },
    {
      category: "Entertainment · Trending",
      title: "Pop Crave",
      postCount: Math.floor(Math.random() * 80000) + 15000,
    },
    {
      category: "Entertainment · Trending",
      title: "Pop Base",
      postCount: Math.floor(Math.random() * 60000) + 10000,
    },
    {
      category: "Music · Trending",
      title: "Greenify",
      postCount: Math.floor(Math.random() * 200000) + 50000,
    },
    {
      category: "Music · Trending",
      title: "Heat Charts",
      postCount: Math.floor(Math.random() * 50000) + 10000,
    },
  ];

  if (date.week >= 48) {
    realisticPlaceholders.push({
      category: "Music · Trending",
      title: "#GreenifyWrapped",
      postCount: Math.floor(Math.random() * 1500000) + 500000,
    });
  }
  if (date.week === 6) {
    // near Gramays
    realisticPlaceholders.push({
      category: "Music · Trending",
      title: "#GRAMAYS",
      postCount: Math.floor(Math.random() * 1000000) + 200000,
    });
  }
  if (date.week === 15) {
    // near Coachella
    realisticPlaceholders.push({
      category: "Music · Trending",
      title: "Coachella",
      postCount: Math.floor(Math.random() * 800000) + 100000,
    });
  }
  if (date.week === 35) {
    // near VMAs
    realisticPlaceholders.push({
      category: "Music · Trending",
      title: "#VMAs",
      postCount: Math.floor(Math.random() * 600000) + 100000,
    });
  }
  if (date.week === 18) {
    // near Met Gala
    realisticPlaceholders.push({
      category: "Entertainment · Trending",
      title: "Met Gala",
      postCount: Math.floor(Math.random() * 900000) + 200000,
    });
  }

  const generalPlaceholders = [
    {
      category: "Entertainment · Trending",
      title: "Netfliks",
      postCount: Math.floor(Math.random() * 300000) + 50000,
    },
    {
      category: "Trending in United States",
      title: "BREAKING",
      postCount: Math.floor(Math.random() * 500000) + 100000,
    },
    {
      category: "Gaming · Trending",
      title: "GTA VI",
      postCount: Math.floor(Math.random() * 500000) + 100000,
    },
  ];

  const placeholders = [...realisticPlaceholders, ...generalPlaceholders];

  // Shuffle and pick
  const shuffledTrends = [...potentialTrends, ...placeholders].sort(
    () => 0.5 - Math.random(),
  );
  for (let i = 0; i < 5 && i < shuffledTrends.length; i++) {
    // Avoid duplicate trends
    if (!newTrends.some((t) => t.title === shuffledTrends[i].title)) {
      newTrends.push({ id: crypto.randomUUID(), ...shuffledTrends[i] });
    }
  }

  // 5. Generate Posts from Chart Fan Account
  const playerUsername =
    artistData.xUsers.find((u) => u.isPlayer)?.username ||
    artistName.replace(/\s/g, "").toLowerCase();
  const chartFanAccount = artistData.xUsers.find((u) =>
    u.username.endsWith("charts"),
  );

  if (chartFanAccount) {
    // Monthly Listeners Post
    const shouldPostListeners =
      (date.week % 4 === 1 && Math.random() < 0.75) || Math.random() < 0.25;
    if (artistData.monthlyListeners > 1000 && shouldPostListeners) {
      const change = Math.floor(
        artistData.monthlyListeners * (Math.random() * 0.03 + 0.005),
      );
      const postContent = `Greenify Update — Monthly Listeners:\n\n• @${playerUsername} — ${formatNumber(artistData.monthlyListeners)} (+${formatNumber(change)})`;
      const image =
        artistImages.length > 0
          ? pickRandom(artistImages)
          : artistVideoThumbnails.length > 0
            ? pickRandom(artistVideoThumbnails)
            : undefined;

      newPosts.push({
        id: crypto.randomUUID(),
        authorId: chartFanAccount.id,
        content: postContent,
        image,
        likes: Math.floor(Math.random() * 5000) + 1000,
        retweets: Math.floor(Math.random() * 1000) + 200,
        views: Math.floor(Math.random() * 80000) + 20000,
        date,
      });
    }

    // Milestone Post
    if (Math.random() < 0.4) {
      const milestones = [
        1e8, 2e8, 3e8, 4e8, 5e8, 6e8, 7e8, 8e8, 9e8, 1e9, 1.5e9, 2e9,
      ];
      const songsNearMilestone: Song[] = [];
      for (const song of releasedSongs) {
        const nextMilestone = milestones.find((m) => m > song.streams);
        if (
          nextMilestone &&
          song.streams / nextMilestone > 0.95 &&
          song.streams / nextMilestone < 1.0
        ) {
          songsNearMilestone.push(song);
        }
      }

      if (songsNearMilestone.length > 0) {
        let postContent = `${artistName}'s next songs to reach a milestone on Greenify:\n\n`;
        songsNearMilestone
          .sort((a, b) => b.streams - a.streams)
          .slice(0, 4)
          .forEach((song) => {
            postContent += `${song.title}: ${formatNumber(song.streams)} streams\n`;
          });
        postContent += `\n🚀 Keep streaming to these songs on Greenify.`;
        const image =
          artistImages.length > 0 ? pickRandom(artistImages) : undefined;

        newPosts.push({
          id: crypto.randomUUID(),
          authorId: chartFanAccount.id,
          content: postContent.trim(),
          image,
          likes: Math.floor(Math.random() * 3000) + 500,
          retweets: Math.floor(Math.random() * 800) + 100,
          views: Math.floor(Math.random() * 60000) + 10000,
          date,
        });
      }
    }

    // Upcoming Release Post
    const scheduledSubmissions = artistData.labelSubmissions.filter(
      (s) => s.status === "scheduled",
    );
    if (scheduledSubmissions.length > 0) {
      const upcomingReleases: {
        name: string;
        cover: string;
        weeks: number;
        type: string;
      }[] = [];
      const toTotalWeeks = (d: GameState["date"]) => d.year * 52 + d.week;
      const nowTotalWeeks = toTotalWeeks(date);

      scheduledSubmissions.forEach((sub) => {
        if (sub.projectReleaseDate) {
          const weeksUntil =
            toTotalWeeks(sub.projectReleaseDate) - nowTotalWeeks;
          if (weeksUntil > 0 && weeksUntil <= 4) {
            upcomingReleases.push({
              name: sub.release.title,
              cover: sub.release.coverArt,
              weeks: weeksUntil,
              type: sub.release.type,
            });
          }
        }
        sub.singlesToRelease?.forEach((single) => {
          const weeksUntil = toTotalWeeks(single.releaseDate) - nowTotalWeeks;
          const song = playerSongs.find((s) => s.id === single.songId);
          if (weeksUntil > 0 && weeksUntil <= 4 && song) {
            upcomingReleases.push({
              name: song.title,
              cover: song.coverArt,
              weeks: weeksUntil,
              type: "Single",
            });
          }
        });
      });

      if (upcomingReleases.length > 0) {
        const soonest = upcomingReleases.sort((a, b) => a.weeks - b.weeks)[0];
        const daysUntil = soonest.weeks * 7 - Math.floor(Math.random() * 4);
        const postContent = `.@${playerUsername}’s “${soonest.name}” will be released in ${daysUntil} days.`;

        newPosts.push({
          id: crypto.randomUUID(),
          authorId: chartFanAccount.id,
          content: postContent,
          image: soonest.cover,
          likes: Math.floor(Math.random() * 40000) + 15000,
          retweets: Math.floor(Math.random() * 10000) + 4000,
          views: Math.floor(Math.random() * 800000) + 300000,
          date,
        });
      }
    }
  }

  // --- X CHAT LOGIC ---
  const popularityFactor = Math.min(100, popularity) / 100; // 0 to 1

  // Group Chats Logic
  const existingGroupChats = xChats.filter((c) => c.isGroup);

  // Chance to create a new group chat scales with popularity (max ~15% per week)
  if (
    existingGroupChats.length < 15 &&
    Math.random() < 0.05 + popularityFactor * 0.1
  ) {
    const gcNames = [
      `${artistName} Updates`,
      `${artistName.toUpperCase()} HQ`,
      `${artistName} daily`,
      `${artistName} stan group`,
    ];
    const newGcName = pickRandom(gcNames);
    const gcAvatar =
      artistImages.length > 0 ? pickRandom(artistImages) : undefined;

    // Randomly pick 2-5 fans
    const allFans = artistData.xUsers.filter((u) => u.id.startsWith("fan"));
    const participants = ["player"];
    for (let i = 0; i < Math.floor(Math.random() * 4) + 2; i++) {
      if (allFans[i]) participants.push(allFans[i].id);
    }

    newChats.push({
      id: crypto.randomUUID(),
      name: newGcName,
      avatar:
        gcAvatar ||
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iI2QzMjYyNiIvPjwvc3ZnPg==",
      isGroup: true,
      participants,
      messages: [
        {
          id: crypto.randomUUID(),
          senderId: participants[1] || "fan1",
          text: `Just made this GC! Omg let's hope ${artistName} sees this!`,
          date,
        },
      ],
      isRead: false,
    });
  }

  // Add messages to existing group chats (scales with popularity)
  existingGroupChats.forEach((gc) => {
    if (Math.random() < 0.2 + popularityFactor * 0.6) {
      const senderId =
        pickRandom(gc.participants.filter((p) => p !== "player")) || "fan1";
      const gcMessages = [
        `did you guys see ${artistName}'s latest post??`,
        `we need tour dates like RIGHT NOW`,
        `obsessed with the new aesthetic`,
        `what do we think the next single is gonna be?`,
        `crying throwing up over ${artistName}`,
        `${artistName} is literally mother/father`,
        `stream the new era 🗣️🗣️`,
        `i can't stop listening to ${artistName} omg`,
        `${artistName} if you see this we love you!!`,
        `so glad to be part of the fandom rn`,
        `everyone is talking about ${artistName} today!`,
      ];
      // Offline mode / random message loop handles "more messages"
      const numMessages = Math.floor(Math.random() * 3) + 1; // 1 to 3 messages
      for (let m = 0; m < numMessages; m++) {
        newMessages.push({
          chatId: gc.id,
          message: {
            id: crypto.randomUUID(),
            senderId,
            text: pickRandom(gcMessages),
            date,
          },
        });
      }
    }
  });

  // Individual DMs Logic
  // Chance to get a random fan DM scales with popularity (max ~40% per week)
  if (Math.random() < 0.1 + popularityFactor * 0.3) {
    const allFans = artistData.xUsers.filter((u) => u.id.startsWith("fan"));
    const dmFan = pickRandom(allFans);
    if (dmFan) {
      // Check if DM chat already exists
      let dmChat = xChats.find(
        (c) => !c.isGroup && c.participants.includes(dmFan.id),
      );
      if (!dmChat) {
        // check newChats
        dmChat = newChats.find(
          (c) => !c.isGroup && c.participants.includes(dmFan.id),
        );
      }

      const messages = [
        `omg i love you so much!! ${artistName} please reply 😭`,
        `you literally saved my life with your music`,
        `are we getting a tour soon? love from brazil 🇧🇷`,
        `please unblock me from your spam account`,
        `bestie drop the skincare routine immediately`,
        `your last song was incredible. keeping it on repeat!`,
        `hi ${pronouns === "he/him" ? "king" : pronouns === "she/her" ? "queen" : "icon"} just wanted to say i'm your biggest fan!!`,
        `is there a deluxe album coming??`,
        `so proud of you ${artistName}!!`,
        `hope you receive this... thank you for everything!`,
      ];

      const numMessages = Math.floor(Math.random() * 2) + 1; // 1 to 2 messages
      for (let m = 0; m < numMessages; m++) {
        const msgObj: XMessage = {
          id: crypto.randomUUID(),
          senderId: dmFan.id,
          text: pickRandom(messages),
          date,
        };

        if (dmChat) {
          newMessages.push({ chatId: dmChat.id, message: msgObj });
        } else {
          dmChat = {
            id: crypto.randomUUID(),
            name: dmFan.name,
            avatar: dmFan.avatar,
            isGroup: false,
            participants: ["player", dmFan.id],
            messages: [msgObj],
            isRead: false,
          };
          newChats.push(dmChat);
        }
      }
    }
  }

  let newKalshiChance = gameState.kalshiAlbumChance || 10;

  // Decrease slowly over time to simulate market decay
  newKalshiChance = Math.max(5, newKalshiChance - 2);

  if (leakedSong) {
    newKalshiChance += 25; // Big boost for leak
  }

  const playerUserObj = artistData.xUsers.find((u) => u.isPlayer);
  if (playerUserObj) {
    const recentAlbumTweets = artistData.xPosts.filter(
      (p) =>
        p.authorId === playerUserObj.id &&
        (p.content.toLowerCase().includes("album") ||
          p.content.toLowerCase().includes("single")) &&
        date.year * 52 + date.week - (p.date.year * 52 + p.date.week) <= 1,
    );
    if (recentAlbumTweets.length > 0) {
      newKalshiChance += 10 * recentAlbumTweets.length;
    }
  }

  newKalshiChance = Math.min(99, newKalshiChance);

  // Chartdata tweets Kalshi predictions when it rises big
  if (newKalshiChance - (gameState.kalshiAlbumChance || 10) >= 15) {
    if (chartFanAccount) {
      newPosts.push({
        id: crypto.randomUUID(),
        authorId: chartFanAccount.id,
        content: `${artistName} has a ${newKalshiChance}% chance of announcing a new album in ${date.year}, according to @Predictions betting markets.`,
        image: artistImages.length > 0 ? pickRandom(artistImages) : undefined,
        likes: Math.floor(Math.random() * 30000) + 10000,
        retweets: Math.floor(Math.random() * 8000) + 2000,
        views: Math.floor(Math.random() * 500000) + 100000,
        date,
      });
    }
  }

  // Apple Music most streamed songs / artists reveals
  if (chartFanAccount) {
    const yearsOfChartData = Math.max(1, date.year - 2023);
    if (date.week >= 1 && date.week <= 10) {
      const rank = 11 - date.week; // Week 1 = #10, Week 10 = #1
      const allSongs = [...artistData.songs];
      const sortedSongs = allSongs.sort((a, b) => b.streams - a.streams);
      const targetSong = sortedSongs[rank - 1];

      if (targetSong) {
        if (date.week === 1) {
          newPosts.push({
            id: crypto.randomUUID(),
            authorId: chartFanAccount.id,
            content: `${artistName}'s top 10 most streamed songs as a lead artist of all-time on Peache Music will exclusively be revealed today at 6PM ET.\n\nConcluding coverage in celebration of ${yearsOfChartData} years of Chart Data.`,
            image:
              artistImages.length > 0 ? pickRandom(artistImages) : undefined,
            likes: Math.floor(Math.random() * 20000) + 5000,
            retweets: Math.floor(Math.random() * 5000) + 1000,
            views: Math.floor(Math.random() * 300000) + 50000,
            date,
          });
        }

        newPosts.push({
          id: crypto.randomUUID(),
          authorId: chartFanAccount.id,
          content: `"${targetSong.title}" is ${artistName}'s #${rank} most streamed song as a lead artist of all-time on Peache Music.`,
          image: targetSong.coverArt,
          image2: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23000000'/><text x='100' y='125' font-family='sans-serif' font-size='90' font-weight='bold' fill='%23ffffff' text-anchor='middle'>${rank}</text></svg>`,
          likes: Math.floor(Math.random() * 30000) + 5000,
          retweets: Math.floor(Math.random() * 8000) + 1000,
          views: Math.floor(Math.random() * 400000) + 60000,
          date,
        });
      }
    } else if (date.week >= 11 && date.week <= 20) {
      const rank = 21 - date.week; // Week 11 = #10, Week 20 = #1
      // Get all players and NPCs and sort by streams
      let allEntities: { name: string; streams: number; image?: string }[] = [];

      // Add player
      allEntities.push({
        name: artistName,
        streams: artistData.songs.reduce((acc, s) => acc + s.streams, 0),
        image: artistProfile?.image || artistImages[0],
      });

      // Add NPCs
      NPC_ARTIST_NAMES.forEach((npcName) => {
        const displayName = getNpcDisplayName(npcName);
        const totalStreams = Math.floor(Math.random() * 50000000) + 10000000;
        allEntities.push({
          name: displayName,
          streams: totalStreams,
          image: getArtistImage(displayName),
        });
      });

      allEntities.sort((a, b) => b.streams - a.streams);
      const targetArtist = allEntities[rank - 1];

      if (targetArtist) {
        newPosts.push({
          id: crypto.randomUUID(),
          authorId: chartFanAccount.id,
          content: `${targetArtist.name} is the #${rank} most streamed artist in Peache Music history.`,
          image: targetArtist.image,
          image2: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23000000'/><text x='100' y='125' font-family='sans-serif' font-size='90' font-weight='bold' fill='%23ffffff' text-anchor='middle'>${rank}</text></svg>`,
          likes: Math.floor(Math.random() * 40000) + 5000,
          retweets: Math.floor(Math.random() * 10000) + 1000,
          views: Math.floor(Math.random() * 500000) + 60000,
          date,
        });
      }
    }
  }

  // Republican Endorsement Backlash
  if (
    artistData.endorsedParty === "republican" &&
    artistData.lastEndorsementYear === date.year
  ) {
    if (Math.random() < 0.3) {
      const backlashTemplates = [
        `gross... never streaming ${artistName} again`,
        `we lost another one to the dark side smh`,
        `how can you support them after everything? ${artistName} is cancelled`,
        `the fact that ${artistName} really thought this was a good idea... read the room`,
        `I knew there was a reason I stopped listening to ${artistName} 🤢`,
        `selling out your morals for tax cuts... expected nothing less from ${artistName}`,
      ];

      const haterUser = artistData.xUsers.find(
        (u) =>
          !u.isPlayer &&
          !u.isVerified &&
          !["popbase", "tmz", "chartdata"].includes(u.id),
      );

      if (haterUser) {
        newPosts.push({
          id: crypto.randomUUID(),
          authorId: haterUser.id,
          content: pickRandom(backlashTemplates),
          likes: Math.floor(Math.random() * 50000) + 5000,
          retweets: Math.floor(Math.random() * 10000) + 1000,
          views: Math.floor(Math.random() * 800000) + 50000,
          date,
        });
      }
    }

    if (Math.random() < 0.1) {
      const npcNames = NPC_ARTIST_NAMES.map((name) => getNpcDisplayName(name)).filter((name) => name !== artistName);
      if (npcNames.length > 0) {
        const callingOutArtist = pickRandom(npcNames);
        const npcUser = artistData.xUsers.find(
          (u) =>
            u.username === callingOutArtist.replace(/\s/g, "").toLowerCase(),
        );

        if (npcUser) {
          const calloutTemplates = [
            `disappointed but not surprised by ${artistName}'s latest political statements. we must do better.`,
            `some people care more about their wealth than human rights. 🤷‍♀️ do better ${artistName}`,
            `standing with marginalized communities today and every day. shame on ${artistName}.`,
          ];
          newPosts.push({
            id: crypto.randomUUID(),
            authorId: npcUser.id,
            content: pickRandom(calloutTemplates),
            likes: Math.floor(Math.random() * 200000) + 50000,
            retweets: Math.floor(Math.random() * 50000) + 10000,
            views: Math.floor(Math.random() * 3000000) + 500000,
            date,
          });
        }
      }
    }
  }

  return {
    newPosts,
    newUsers,
    newTrends,
    newChats,
    newMessages,
    newComments,
    newKalshiChance,
  };
};
