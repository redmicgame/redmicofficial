import {
  ArtistData,
  Contract,
  CustomLabel,
  Email,
  GameDate,
  Label,
  LawsuitRecord,
  PendingLawsuitTrigger,
  SupportObligation,
  XPost,
  XUser,
} from "../types";

export const cvmNewsXUser: XUser = {
  id: "cvmnews",
  name: "CVM News",
  username: "CVMNews",
  avatar:
    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxMiIgZmlsbD0iIzA3MTQyZSIvPjxyZWN0IHg9IjYiIHk9IjIwIiB3aWR0aD0iNTIiIGhlaWdodD0iMjQiIHJ4PSI0IiBmaWxsPSIjMTA0NDk2Ii8+PHRleHQgeD0iMzIiIHk9IjM3IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjZmZmZmZmIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iMTUiPkNWTTwvdGV4dD48L3N2Zz4=",
  isVerified: true,
  bio: "Breaking entertainment, music industry & legal headlines worldwide.",
  followersCount: 4800000,
  followingCount: 42,
};

export const formatLawsuitDollarPhrase = (amount: number): string => {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted = millions >= 10 || Number.isInteger(millions)
      ? Math.round(millions).toString()
      : millions.toFixed(1).replace(/\.0$/, "");
    return `$${formatted} MILLION`;
  }
  if (amount >= 1_000) {
    const thousands = Math.round(amount / 1_000);
    return `$${thousands.toLocaleString()}K`;
  }
  return `$${Math.round(amount).toLocaleString()}`;
};

export const pickLawsuitPhoto = (
  artistData: ArtistData,
  artistProfile?: { image?: string; imageUrl?: string } | null
): string => {
  // 1. Prioritize any red carpet photo
  const redCarpetUrls: string[] = [];
  if (Array.isArray(artistData.pastRedCarpetLooks)) {
    for (const look of artistData.pastRedCarpetLooks) {
      if (look?.imageUrl) redCarpetUrls.push(look.imageUrl);
    }
  }
  if (redCarpetUrls.length === 0 && Array.isArray(artistData.xPosts)) {
    for (const post of artistData.xPosts) {
      if (
        post?.image &&
        (post.content?.includes("red carpet.") || post.content?.includes("premiere in"))
      ) {
        redCarpetUrls.push(post.image);
      }
    }
  }
  if (redCarpetUrls.length > 0) {
    return redCarpetUrls[Math.floor(Math.random() * redCarpetUrls.length)];
  }

  // 2. Fallback to paparazzi photos
  const paparazziUrls: string[] = [];
  if (Array.isArray(artistData.paparazziPhotos)) {
    for (const p of artistData.paparazziPhotos) {
      const url = p?.image || p?.url;
      if (url) paparazziUrls.push(url);
    }
  }
  if (paparazziUrls.length > 0) {
    return paparazziUrls[Math.floor(Math.random() * paparazziUrls.length)];
  }

  // 3. Final safety fallback to artist profile / gallery image
  const galleryImg = artistData.artistImages?.[0];
  const galleryUrl = typeof galleryImg === "string" ? galleryImg : galleryImg?.url;
  return (
    artistProfile?.image ||
    artistProfile?.imageUrl ||
    galleryUrl ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&fit=crop"
  );
};

export const queuePendingLawsuit = (
  artistData: ArtistData,
  currentAbsWeek: number,
  trigger: Omit<PendingLawsuitTrigger, "id" | "triggerAbsWeek">
): void => {
  if (!artistData.pendingLawsuits) artistData.pendingLawsuits = [];
  if (!artistData.lawsuits) artistData.lawsuits = [];

  if (trigger.dedupeKey) {
    const alreadyPending = artistData.pendingLawsuits.some(
      (p) => p.dedupeKey === trigger.dedupeKey
    );
    if (alreadyPending) return;
  }

  const weeksDelay = Math.floor(Math.random() * 8) + 1; // Within 1-8 weeks of event
  artistData.pendingLawsuits.push({
    ...trigger,
    id: crypto.randomUUID(),
    triggerAbsWeek: currentAbsWeek + weeksDelay,
  });
};

export const computeLowQualityProductSuitAmount = (totalRevenue: number): number => {
  const rev = Math.max(0, totalRevenue || 0);
  const minFloor = Math.min(25_000_000, Math.max(1_000_000, Math.round(1_000_000 + rev * 0.12)));
  const maxCap = Math.min(100_000_000, Math.max(5_000_000, Math.round(3_000_000 + rev * 0.5)));
  const safeMax = Math.max(minFloor, maxCap);
  return minFloor + Math.floor(Math.random() * (safeMax - minFloor + 1));
};

export const computeContractBreachSuit = (
  artistData: ArtistData,
  contract: Contract,
  allLabels: (Label | CustomLabel)[]
): { labelName: string; amount: number } | null => {
  if (!contract || contract.isCustom) return null;
  const requiredAlbums = contract.albumQuota ?? contract.albumsTarget ?? 0;
  const deliveredAlbums = Math.max(
    contract.albumsReleased || 0,
    contract.albumsDelivered || 0
  );
  if (requiredAlbums <= 0 || deliveredAlbums >= requiredAlbums) {
    return null;
  }

  const label = allLabels.find((l) => l.id === contract.labelId);
  const labelName = label?.name || contract.labelId || "Record Label";
  const labelNameLower = labelName.toLowerCase();

  const matchingReleaseIds = new Set<string>();
  const matchingSongIdsFromReleases = new Set<string>();
  for (const rel of artistData.releases || []) {
    const relLabelName = rel.releasingLabel?.name?.toLowerCase();
    const matchesLabel =
      rel.releasingLabel?.id === contract.labelId ||
      (relLabelName && relLabelName === labelNameLower);
    if (matchesLabel) {
      matchingReleaseIds.add(rel.id);
      for (const sid of rel.songIds || []) {
        matchingSongIdsFromReleases.add(sid);
      }
    }
  }

  const contractStartAbs =
    (contract.startDate?.year || 0) * 52 + (contract.startDate?.week || 1);

  let labelSongsRevenue = 0;
  for (const song of artistData.songs || []) {
    const sDate = song.dateReleased || song.releaseDate;
    const songAbs = sDate ? sDate.year * 52 + sDate.week : 0;
    const isUnderLabel =
      (song.releaseId && matchingReleaseIds.has(song.releaseId)) ||
      matchingSongIdsFromReleases.has(song.id) ||
      song.rightsOwnerLabelId === contract.labelId ||
      (songAbs >= contractStartAbs && (song.revenue || 0) > 0 && matchingReleaseIds.size === 0);

    if (isUnderLabel) {
      labelSongsRevenue += song.revenue || 0;
    }
  }

  const amount = Math.max(50_000, Math.round(labelSongsRevenue * 1.1));
  return { labelName, amount };
};

export const upsertSupportObligation = (
  artistData: ArtistData,
  data: {
    id: string;
    partnerName: string;
    alimonyAmount: number;
    childSupportAmount: number;
  }
): void => {
  if (!artistData.supportObligations) artistData.supportObligations = [];
  const totalMonthlyAmount = Math.max(
    0,
    (data.alimonyAmount || 0) + (data.childSupportAmount || 0)
  );
  if (totalMonthlyAmount <= 0) return;

  const existingIdx = artistData.supportObligations.findIndex(
    (o) => o.id === data.id
  );
  if (existingIdx >= 0) {
    const existing = artistData.supportObligations[existingIdx];
    artistData.supportObligations[existingIdx] = {
      ...existing,
      partnerName: data.partnerName,
      alimonyAmount: data.alimonyAmount,
      childSupportAmount: data.childSupportAmount,
      totalMonthlyAmount,
    };
  } else {
    artistData.supportObligations.push({
      id: data.id,
      partnerName: data.partnerName,
      alimonyAmount: data.alimonyAmount,
      childSupportAmount: data.childSupportAmount,
      totalMonthlyAmount,
      unpaidAmount: 0,
      unpaidMonths: 0,
    });
  }
};

export const fireLawsuit = (
  artistData: ArtistData,
  artistProfile: { id: string; name: string; image?: string; imageUrl?: string } | null | undefined,
  trigger: PendingLawsuitTrigger,
  currentDate: GameDate,
  currentAbsWeek: number
): void => {
  if (!artistData.lawsuits) artistData.lawsuits = [];
  if (!artistData.xPosts) artistData.xPosts = [];
  if (!artistData.xUsers) artistData.xUsers = [];
  if (!artistData.inbox) artistData.inbox = [];

  if (!artistData.xUsers.some((u) => u.id === "cvmnews")) {
    artistData.xUsers.push(cvmNewsXUser);
  }

  const artistName = artistProfile?.name || "Artist";
  const upperArtist = artistName.toUpperCase();
  const upperPlaintiff = trigger.plaintiff.toUpperCase();
  const dollarPhrase = formatLawsuitDollarPhrase(trigger.amount);
  const shortReasonUpper = trigger.shortReason.toUpperCase();
  const photoUrl = pickLawsuitPhoto(artistData, artistProfile);

  const lawsuit: LawsuitRecord = {
    id: crypto.randomUUID(),
    eventType: trigger.eventType,
    plaintiff: trigger.plaintiff,
    amount: trigger.amount,
    reason: trigger.reason,
    filedDate: { ...currentDate },
    filedAbsWeek: currentAbsWeek,
    status: "pending",
  };
  artistData.lawsuits.unshift(lawsuit);

  // Public image hit
  artistData.publicImage = Math.max(0, (artistData.publicImage ?? 80) - 6);

  // CVM News Post
  const cvmPost: XPost = {
    id: crypto.randomUUID(),
    authorId: "cvmnews",
    content: `JUST IN: ${artistName} is officially being sued by ${trigger.plaintiff} for $${trigger.amount.toLocaleString()} ${trigger.shortReason}.`,
    newsGraphic: {
      outlet: "cvmnews",
      imageUrl: photoUrl,
      headline: `${upperArtist} OFFICIALLY SUED FOR US${dollarPhrase} BY ${upperPlaintiff} ${shortReasonUpper}`,
    },
    likes: Math.floor(Math.random() * 180000) + 45000,
    retweets: Math.floor(Math.random() * 45000) + 12000,
    views: Math.floor(Math.random() * 4500000) + 1200000,
    date: { ...currentDate },
  };

  // TMZ Post
  const tmzPost: XPost = {
    id: crypto.randomUUID(),
    authorId: "tmz",
    content: `${artistName} hit with a $${trigger.amount.toLocaleString()} lawsuit filed by ${trigger.plaintiff} ${trigger.shortReason}.`,
    newsGraphic: {
      outlet: "tmz",
      imageUrl: photoUrl,
      badgeText: "EXCLUSIVE",
      headline: `${upperArtist} SUED BY ${upperPlaintiff} FOR ${dollarPhrase} ${shortReasonUpper}`,
    },
    likes: Math.floor(Math.random() * 210000) + 55000,
    retweets: Math.floor(Math.random() * 50000) + 15000,
    views: Math.floor(Math.random() * 5200000) + 1500000,
    date: { ...currentDate },
  };

  artistData.xPosts.unshift(cvmPost, tmzPost);

  // Inbox Legal Notice
  const legalEmail: Email = {
    id: crypto.randomUUID(),
    sender: `${trigger.plaintiff} Legal Counsel`,
    senderIcon: "legal",
    subject: `LEGAL SUMMONS: ${trigger.plaintiff} v. ${artistName} ($${trigger.amount.toLocaleString()})`,
    body: `NOTICE OF CIVIL LAWSUIT

Plaintiff: ${trigger.plaintiff}
Defendant: ${artistName}
Claimed Damages: $${trigger.amount.toLocaleString()}

Summary of Claim:
${trigger.reason}

Failure to settle or pay this judgment within 8 weeks will result in automatic court-ordered asset garnishment.`,
    date: { ...currentDate },
    isRead: false,
    offer: {
      type: "lawsuitNotice",
      lawsuitId: lawsuit.id,
      plaintiff: trigger.plaintiff,
      amount: trigger.amount,
      reason: trigger.reason,
      isPaid: false,
    },
  };

  artistData.inbox.unshift(legalEmail);
};
