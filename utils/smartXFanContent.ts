import { ArtistData, GameDate, XPost, XComment, XUser } from "../types";
import { formatNumber } from "../context/GameContext";
import { getArtistColorAvatar } from "../constants";

/**
 * Generates smart, contextual X posts by fans and haters that react to:
 * - What the player posted on Instagram (posts & reels)
 * - The player's OnlyFans account
 * - The player's Instagram Broadcast Channel
 * - The player's TikTok videos
 * - The player's Public Image (sweet/humble angel vs arrogant/villain era)
 * - The player's Children / Kids
 * - The player's Exes and current Relationships
 */
export function generateSmartFanPosts(
  artistData: ArtistData,
  artistName: string,
  date: GameDate
): XPost[] {
  const posts: XPost[] = [];
  const allUsers = artistData.xUsers || [];
  const fanUsers = allUsers.filter(
    (u) => !u.isPlayer && !u.isVerified && (u.id.startsWith("fan") || u.id.startsWith("addiction") || u.id.includes("stan"))
  );
  const haterUsers = allUsers.filter(
    (u) => !u.isPlayer && (u.id.startsWith("hater") || u.id.includes("critic"))
  );

  const defaultFan: XUser = fanUsers[0] || {
    id: "fan_smart_1",
    name: `${artistName} Updates`,
    username: `${artistName.toLowerCase().replace(/[^a-z0-9]/g, "")}daily`,
    avatar: getArtistColorAvatar(`${artistName} Updates`),
    isVerified: false,
    followersCount: 45000,
    followingCount: 120,
  };

  const defaultHater: XUser = haterUsers[0] || {
    id: "hater_smart_1",
    name: "Pop Reality Check",
    username: "poprealitycheck",
    avatar: getArtistColorAvatar("Pop Reality Check"),
    isVerified: false,
    followersCount: 28000,
    followingCount: 85,
  };

  const pickFan = () => (fanUsers.length > 0 ? fanUsers[Math.floor(Math.random() * fanUsers.length)] : defaultFan);
  const pickHater = () => (haterUsers.length > 0 ? haterUsers[Math.floor(Math.random() * haterUsers.length)] : defaultHater);

  // 1. Instagram Posts & Reels
  if (artistData.instagramPosts && artistData.instagramPosts.length > 0 && Math.random() < 0.45) {
    const recentPost = artistData.instagramPosts[0];
    const templates = [
      `did y'all see what ${artistName} posted on IG?! the visuals are UNREAL 😭`,
      `${artistName}'s new IG photo dump literally cleared every aesthetic this year.`,
      `the caption "${recentPost.caption ? recentPost.caption.slice(0, 40) + '...' : '...'}" on ${artistName}'s new IG post... something huge is coming`,
      `everyone go like and comment on ${artistName}'s new IG post right now!! 📸`,
      `${artistName} on IG today. that's it. that's the whole post. pure perfection`,
    ];
    posts.push({
      id: crypto.randomUUID(),
      authorId: pickFan().id,
      content: templates[Math.floor(Math.random() * templates.length)],
      image: recentPost.imageUrls?.[0] || '',
      likes: Math.floor(Math.random() * 45000) + 12000,
      retweets: Math.floor(Math.random() * 8000) + 2000,
      views: Math.floor(Math.random() * 600000) + 150000,
      date,
    });
  }

  if (artistData.instagramReels && artistData.instagramReels.length > 0 && Math.random() < 0.35) {
    const recentReel = artistData.instagramReels[0];
    const templates = [
      `not ${artistName} becoming an IG reels comedian lmaoo i've watched this 50 times 😭`,
      `${artistName}'s new reel already racking up ${formatNumber(recentReel.views)} views on IG! pure star quality`,
      `the way ${artistName} is hilarious on IG reels... need them in a comedy movie immediately`,
      `i literally cannot stop replaying ${artistName}'s latest reel on IG help me`,
    ];
    posts.push({
      id: crypto.randomUUID(),
      authorId: pickFan().id,
      content: templates[Math.floor(Math.random() * templates.length)],
      image: recentReel.videoUrl,
      likes: Math.floor(Math.random() * 38000) + 9000,
      retweets: Math.floor(Math.random() * 6500) + 1500,
      views: Math.floor(Math.random() * 500000) + 120000,
      date,
    });
  }

  // 2. OnlyFans
  if (artistData.onlyfans && Math.random() < 0.45) {
    const ofPrice = artistData.onlyfans.subscriptionPrice || 15;
    if (Math.random() < 0.65) {
      // Fan Hype
      const templates = [
        `${artistName}'s PrivatePays is genuinely the best $${ofPrice} i've ever spent 😭🔥`,
        `people hating on ${artistName} for doing PrivatePays while they're literally funding their own masters and bag. we stan a multitasking boss`,
        `${artistName} is gorgeous, talented, AND runs a thriving PrivatePays account. unbothered legend behavior`,
        `the exclusive behind-the-scenes content on ${artistName}'s PrivatePays... subscribers are eating so good`,
      ];
      posts.push({
        id: crypto.randomUUID(),
        authorId: pickFan().id,
        content: templates[Math.floor(Math.random() * templates.length)],
        likes: Math.floor(Math.random() * 55000) + 15000,
        retweets: Math.floor(Math.random() * 9000) + 2500,
        views: Math.floor(Math.random() * 750000) + 200000,
        date,
      });
    } else {
      // Hater Criticism
      const templates = [
        `from making top charting music to charging $${ofPrice} on PrivatePays... ${artistName}'s career trajectory is wild 💀`,
        `not ${artistName} promoting a PrivatePays page instead of announcing a tour... wrap it up`,
        `${artistName} having a PrivatePays is proof that stream checks aren't enough 😭 embarrassing`,
      ];
      posts.push({
        id: crypto.randomUUID(),
        authorId: pickHater().id,
        content: templates[Math.floor(Math.random() * templates.length)],
        likes: Math.floor(Math.random() * 40000) + 10000,
        retweets: Math.floor(Math.random() * 7000) + 1800,
        views: Math.floor(Math.random() * 550000) + 130000,
        date,
      });
    }
  }

  // 3. Instagram Broadcast Channel
  if (artistData.instagramCommunityName && Math.random() < 0.5) {
    const channelName = artistData.instagramCommunityName;
    const memberCount = formatNumber(artistData.instagramCommunityMembers || 50);
    const recentMsg = artistData.instagramChannelMessages && artistData.instagramChannelMessages.length > 0
      ? artistData.instagramChannelMessages[artistData.instagramChannelMessages.length - 1]
      : null;

    const templates = [
      `the notifications from ${artistName}'s '${channelName}' broadcast channel always make my day ❤️`,
      `the way ${artistName} texts in the '${channelName}' channel like we've been childhood besties`,
      `if you're not in the '${channelName}' broadcast channel on IG what are you doing with your life?? [${memberCount} members]`,
      `the reactions in ${artistName}'s broadcast channel literally moving live the second they hit send 🏃‍♀️💨`,
    ];

    if (recentMsg?.text) {
      templates.push(
        `${artistName} just texted the broadcast channel: "${recentMsg.text.slice(0, 45)}..." I'M SCREAMING 😭`,
        `not ${artistName} casually dropping lore in the '${channelName}' channel at 2am`
      );
    }
    if (recentMsg?.imageUrl) {
      templates.push(`${artistName} just sent a picture in the broadcast channel and my jaw is on the floor`);
    }

    posts.push({
      id: crypto.randomUUID(),
      authorId: pickFan().id,
      content: templates[Math.floor(Math.random() * templates.length)],
      image: recentMsg?.imageUrl || undefined,
      likes: Math.floor(Math.random() * 48000) + 14000,
      retweets: Math.floor(Math.random() * 8500) + 2000,
      views: Math.floor(Math.random() * 650000) + 160000,
      date,
    });
  }

  // 4. TikTok
  if (artistData.tiktokVideos && artistData.tiktokVideos.length > 0 && Math.random() < 0.4) {
    const recentTikTok = artistData.tiktokVideos[0];
    const viewsStr = formatNumber(recentTikTok.views || 250000);
    const templates = [
      `${artistName}'s new toctic audio has half of toctic in an absolute chokehold right now 😭`,
      `${artistName} being an effortless toctic comedian on top of making hit records will always be iconic`,
      `my whole for you page is just people recreating ${artistName}'s latest toctic`,
      `${artistName}'s toctic has over ${viewsStr} views already... viral queen/king`,
    ];
    posts.push({
      id: crypto.randomUUID(),
      authorId: pickFan().id,
      content: templates[Math.floor(Math.random() * templates.length)],
      likes: Math.floor(Math.random() * 42000) + 11000,
      retweets: Math.floor(Math.random() * 7000) + 1500,
      views: Math.floor(Math.random() * 580000) + 140000,
      date,
    });
  }

  // 5. Public Image (Good vs Bad person)
  const publicImage = artistData.publicImage ?? 80;
  if (Math.random() < 0.45) {
    if (publicImage >= 75) {
      // Good Person
      const templates = [
        `${artistName} is genuinely the sweetest soul in the entire music industry. zero drama, pure kindness ❤️`,
        `hearing behind-the-scenes crew talk about how respectfully ${artistName} treats everyone on set makes me so proud to be a fan.`,
        `${artistName} has the biggest heart in pop music. a literal angel on earth who always stays humble.`,
        `you will never catch ${artistName} being rude to fans or service workers. class act all the way.`,
        `in an industry full of fake egos, ${artistName} remains so pure and genuinely kind to everyone.`,
      ];
      posts.push({
        id: crypto.randomUUID(),
        authorId: pickFan().id,
        content: templates[Math.floor(Math.random() * templates.length)],
        likes: Math.floor(Math.random() * 65000) + 20000,
        retweets: Math.floor(Math.random() * 11000) + 3000,
        views: Math.floor(Math.random() * 850000) + 220000,
        date,
      });
    } else if (publicImage <= 40) {
      // Bad Person / Controversial
      if (Math.random() < 0.65) {
        const templates = [
          `${artistName} has let fame completely go to their head. the arrogance and attitude lately is disgusting 😬`,
          `public image in the gutter and ${artistName} is still acting entitled and rude... somebody humble them please`,
          `everyone in Hollywood knows ${artistName} is a nightmare to work with behind closed doors`,
          `used to be a fan of ${artistName} but their nasty true colors really came out. fame ruins people`,
          `${artistName}'s PR team deserves a raise for having to clean up after them 24/7 💀`,
        ];
        posts.push({
          id: crypto.randomUUID(),
          authorId: pickHater().id,
          content: templates[Math.floor(Math.random() * templates.length)],
          likes: Math.floor(Math.random() * 52000) + 14000,
          retweets: Math.floor(Math.random() * 9500) + 2200,
          views: Math.floor(Math.random() * 700000) + 180000,
          date,
        });
      } else {
        // Fans hyping the "villain era"
        const templates = [
          `${artistName} in their unapologetic villain era and honestly i'm obsessed 💅 let them be messy!`,
          `they want ${artistName} to be a polite quiet industry puppet so bad... stay mad haters!`,
        ];
        posts.push({
          id: crypto.randomUUID(),
          authorId: pickFan().id,
          content: templates[Math.floor(Math.random() * templates.length)],
          likes: Math.floor(Math.random() * 45000) + 12000,
          retweets: Math.floor(Math.random() * 7500) + 1800,
          views: Math.floor(Math.random() * 600000) + 150000,
          date,
        });
      }
    }
  }

  // 6. Children / Kids
  if (artistData.kids && artistData.kids.length > 0 && Math.random() < 0.4) {
    const kid = artistData.kids[Math.floor(Math.random() * artistData.kids.length)];
    const templates = [
      `can we talk about how dedicated of a parent ${artistName} is to ${kid.name}? balancing a massive music career and family 🥹`,
      `${artistName} and ${kid.name} are literally the most wholesome duo on the planet my heart can't take it`,
      `${kid.name} literally has ${artistName}'s exact smile copy and pasted! so precious`,
      `${artistName} having ${kid.name} backstage at shows is the sweetest thing ever. parent of the century`,
      `${kid.name} already having the coolest parent in the world must be so iconic`,
    ];
    posts.push({
      id: crypto.randomUUID(),
      authorId: pickFan().id,
      content: templates[Math.floor(Math.random() * templates.length)],
      image: kid.image || undefined,
      likes: Math.floor(Math.random() * 58000) + 16000,
      retweets: Math.floor(Math.random() * 9500) + 2200,
      views: Math.floor(Math.random() * 780000) + 190000,
      date,
    });
  }

  // 7. Exes and Relationships
  if (artistData.relationships && artistData.relationships.length > 0 && Math.random() < 0.45) {
    const activeRel = artistData.relationships.find(
      (r) => r.status === "dating" || r.status === "engaged" || r.status === "married"
    );
    const exRel = artistData.relationships.find(
      (r) => r.status === "ex" || r.status === "divorcing"
    );

    if (activeRel && Math.random() < 0.6) {
      const templates = [
        `${artistName} and ${activeRel.partnerName} are literally relationship goals. the way they look at each other 😭❤️`,
        `mother and father ${artistName} and ${activeRel.partnerName} just served pure couple chemistry on the red carpet`,
        `${activeRel.partnerName} is the luckiest human being on earth to wake up next to ${artistName} every day`,
        activeRel.status === "married"
          ? `${artistName} being happily married to ${activeRel.partnerName} while breaking streaming records is peak romance`
          : `${artistName} and ${activeRel.partnerName} are the blueprint of celebrity love fr`,
      ];
      posts.push({
        id: crypto.randomUUID(),
        authorId: pickFan().id,
        content: templates[Math.floor(Math.random() * templates.length)],
        image: activeRel.image || undefined,
        likes: Math.floor(Math.random() * 62000) + 18000,
        retweets: Math.floor(Math.random() * 10500) + 2500,
        views: Math.floor(Math.random() * 820000) + 210000,
        date,
      });
    } else if (exRel) {
      const templates = [
        `${artistName}'s ex (${exRel.partnerName}) really fumbled the biggest superstar on the planet... i'd never show my face again 💀`,
        `the breakup songs ${artistName} wrote about ${exRel.partnerName} are generational heartbreak classics`,
        `imagine being ${exRel.partnerName} and having to hear ${artistName} on the radio everywhere you go knowing you lost them`,
        `${artistName} thriving, glowing, and charting at #1 while ${exRel.partnerName} is completely irrelevant is poetic justice`,
        `never forget when ${exRel.partnerName} actually thought they could do better than ${artistName} lmaooo`,
      ];
      posts.push({
        id: crypto.randomUUID(),
        authorId: pickFan().id,
        content: templates[Math.floor(Math.random() * templates.length)],
        likes: Math.floor(Math.random() * 54000) + 15000,
        retweets: Math.floor(Math.random() * 9000) + 2100,
        views: Math.floor(Math.random() * 720000) + 170000,
        date,
      });
    }
  }

  // 7. Authentic Stan Twitter Culture Feed Posts (keeps Y feeling real even offline)
  const latestSong = (artistData.songs || [])
    .filter((s) => s.isReleased && !s.isTakenDown)
    .sort((a, b) => (b.streams || 0) - (a.streams || 0))[0];
  const stanCultureTemplates = [
    ...(latestSong
      ? [
          `mind you "${latestSong.title}" is still on repeat at 3am and i haven't healed yet`,
          `if you don't stream "${latestSong.title}" on greenify at least once today don't even interact with me`,
          `not y'all sleeping on "${latestSong.title}"... come back in 6 months when everyone pretends they loved it day one`,
          `the bridge on "${latestSong.title}" actually rewired my brain chemistry i fear`,
          `drop the "${latestSong.title}" deluxe version or we're rioting respectfully`,
          `locals just discovered "${latestSong.title}" on toctic wrap it up guys it was fun while it lasted`,
        ]
      : [
          `${artistName.toLowerCase()} drop the snippet i'm literally begging on my knees`,
          `oh we are SO back once ${artistName} finally drops this era`,
          `the drought is actually killing this fandom ${artistName} pls send a sign`,
        ]),
    `they could never make me hate you ${artistName.toLowerCase()} idc what the timeline says`,
    `wake up babe new ${artistName.toLowerCase()} discourse just dropped on my tl`,
    `${artistName} breathed and half of Y had a meltdown. that's real motion`,
    `being a ${artistName.toLowerCase()} stan is not for the weak why are we fighting for our lives every week`,
    `me pretending to have a life while checking ${artistName}'s greenify numbers every hour`,
    `no shade but ${artistName} clears your fave's entire catalog and it's not even close`,
    `OH ${artistName.toUpperCase()} STANS WE ARE EATING SO GOOD THIS ERA`,
  ];

  const shadyCultureTemplates = [
    latestSong
      ? `no way y'all are calling "${latestSong.title}" a classic... standards are on the floor 💀`
      : `${artistName}'s fans doing all this promo for zero music dropped yet i'm crying`,
    `mind you ${artistName} hasn't beaten the payola allegations once`,
    `y'all say "ended" every time ${artistName} breathes. rest`,
    publicImage <= 45
      ? `the pr team working overtime this week for ${artistName} 😭`
      : `${artistName} stans fighting ghosts in the quotes again`,
    `who's gonna tell them ${artistName}'s best era already happened`,
  ];

  const chosenStan = stanCultureTemplates[Math.floor(Math.random() * stanCultureTemplates.length)];
  const stanLikes = Math.floor(Math.random() * 52000) + 4500;
  posts.push({
    id: crypto.randomUUID(),
    authorId: pickFan().id,
    content: chosenStan,
    likes: stanLikes,
    retweets: Math.floor(stanLikes * (0.15 + Math.random() * 0.14)),
    views: Math.floor(stanLikes * (18 + Math.random() * 24)),
    comments: [
      {
        id: crypto.randomUUID(),
        authorId: pickFan().id,
        content: Math.random() < 0.5 ? "real" : "delete before locals find it",
        likes: Math.floor(stanLikes * 0.08),
        date,
      },
    ],
    date,
  });

  if (Math.random() < 0.72) {
    const chosenShade = shadyCultureTemplates[Math.floor(Math.random() * shadyCultureTemplates.length)];
    const shadeLikes = Math.floor(Math.random() * 28000) + 1800;
    posts.push({
      id: crypto.randomUUID(),
      authorId: pickHater().id,
      content: chosenShade,
      likes: shadeLikes,
      retweets: Math.floor(shadeLikes * (0.12 + Math.random() * 0.15)),
      views: Math.floor(shadeLikes * (22 + Math.random() * 26)),
      comments: [
        {
          id: crypto.randomUUID(),
          authorId: pickFan().id,
          content: Math.random() < 0.5 ? "ratio + outsold" : "you're literally obsessed with them",
          likes: Math.floor(shadeLikes * 0.18),
          date,
        },
      ],
      date,
    });
  }

  return posts;
}

/**
 * Returns contextual smart comment templates for fan and hater replies under player tweets.
 */
export function getSmartCommentTemplates(
  artistData: ArtistData,
  isHater: boolean
): string[] {
  const templates: string[] = [];

  // Kids
  if (artistData.kids && artistData.kids.length > 0) {
    const kid = artistData.kids[Math.floor(Math.random() * artistData.kids.length)];
    if (!isHater) {
      templates.push(
        `hope you and baby ${kid.name} are having the best day 🥹`,
        `tell ${kid.name} we say hello!! ❤️`,
        `best parent in the industry fr`
      );
    }
  }

  // Active Relationship
  const activeRel = artistData.relationships?.find(
    (r) => r.status === "dating" || r.status === "engaged" || r.status === "married"
  );
  if (activeRel && !isHater) {
    templates.push(
      `tell ${activeRel.partnerName} we say hi!! ❤️`,
      `${activeRel.partnerName} is the luckiest person alive fr`,
      `power couple behavior`
    );
  }

  // Ex
  const exRel = artistData.relationships?.find(
    (r) => r.status === "ex" || r.status === "divorcing"
  );
  if (exRel) {
    if (!isHater) {
      templates.push(
        `this tweet is definitely shading ${exRel.partnerName} 💀`,
        `we know ${exRel.partnerName} is punching the wall right now`,
        `moving on from ${exRel.partnerName} was your best era`
      );
    } else {
      templates.push(`still not over ${exRel.partnerName} i see...`);
    }
  }

  // Broadcast Channel
  if (artistData.instagramCommunityName) {
    if (!isHater) {
      templates.push(
        `girl go check your '${artistData.instagramCommunityName}' broadcast channel we're freaking out!`,
        `text us in the broadcast channel please 😭❤️`,
        `the broadcast channel notifications were insane today`
      );
    }
  }

  // PrivatePays
  if (artistData.onlyfans) {
    if (!isHater) {
      templates.push(
        `checking PrivatePays right now queen 💳`,
        `the PrivatePays subscribers are eating good this week`
      );
    } else {
      templates.push(
        `promoting on Y instead of your PrivatePays?`,
        `PrivatePays era is crazy`
      );
    }
  }

  // Instagram Posts / Reels
  if (artistData.instagramPosts && artistData.instagramPosts.length > 0 && !isHater) {
    templates.push(
      `now post the outtakes on IG please!`,
      `the IG post earlier was lethal mother`,
      `drop the outfit details from your IG`
    );
  }

  // TikTok
  if (artistData.tiktokVideos && artistData.tiktokVideos.length > 0 && !isHater) {
    templates.push(
      `make a toctic to this sound please!!`,
      `your toctic sound is trending everywhere right now`
    );
  }

  // Public Image
  const publicImage = artistData.publicImage ?? 80;
  if (publicImage >= 75 && !isHater) {
    templates.push(
      `our humble, kind angel ❤️`,
      `you are genuinely the sweetest soul in this industry`,
      `the most unproblematic pure fave`
    );
  } else if (publicImage <= 40) {
    if (isHater) {
      templates.push(
        `apologize to your staff first then tweet`,
        `the ego is wild`,
        `humility is free btw`,
        `public image down the drain`
      );
    } else {
      templates.push(
        `villain era looks good on you 💅`,
        `they hate to see an unbothered icon`
      );
    }
  }

  return templates;
}
