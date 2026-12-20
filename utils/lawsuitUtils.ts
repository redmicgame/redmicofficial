import {
  ArtistData,
  ChildSupportCase,
  ChildSupportKidCalculation,
  Contract,
  CustomLabel,
  Email,
  GameDate,
  Kid,
  Label,
  LawsuitRecord,
  NpcSong,
  PendingLawsuitTrigger,
  Relationship,
  XPost,
  XUser,
} from "../types";
import { getArtistColorAvatar } from "../constants";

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

const isPlaceholderPartnerName = (name?: string | null): boolean => {
  if (!name) return true;
  const trimmed = name.trim().toLowerCase();
  return (
    trimmed === "" ||
    trimmed === "former partner" ||
    trimmed === "ex-partner" ||
    trimmed === "ex partner" ||
    trimmed === "ex"
  );
};

export const resolveSupportPartnerName = (
  artistData: ArtistData,
  preferredRelIdOrName?: string
): string | null => {
  if (preferredRelIdOrName) {
    const byId = (artistData.relationships || []).find(
      (r) => r.id === preferredRelIdOrName && !isPlaceholderPartnerName(r.partnerName)
    );
    if (byId) return byId.partnerName;
    if (!isPlaceholderPartnerName(preferredRelIdOrName)) {
      return preferredRelIdOrName;
    }
  }

  const kidParentNames = new Set(
    (artistData.kids || [])
      .map((k) => k.parentName)
      .filter((n): n is string => Boolean(n && !isPlaceholderPartnerName(n)))
  );

  // Prefer ex or divorced relationship sharing a child
  const exWithKid = (artistData.relationships || [])
    .slice()
    .reverse()
    .find(
      (r) =>
        (r.status === "ex" || r.divorceCase?.isFinalized || r.status === "divorcing") &&
        !isPlaceholderPartnerName(r.partnerName) &&
        kidParentNames.has(r.partnerName)
    );
  if (exWithKid) return exWithKid.partnerName;

  // Next prefer any ex or divorced/divorcing partner
  const exRel = (artistData.relationships || [])
    .slice()
    .reverse()
    .find(
      (r) =>
        (r.status === "ex" || r.divorceCase?.isFinalized || r.status === "divorcing") &&
        !isPlaceholderPartnerName(r.partnerName)
    );
  if (exRel) return exRel.partnerName;

  // Next check kids' parentName
  const anyKidParent = Array.from(kidParentNames)[0];
  if (anyKidParent) return anyKidParent;

  // Next check existing named support obligations
  const namedObligation = (artistData.supportObligations || []).find(
    (o) => !isPlaceholderPartnerName(o.partnerName)
  );
  if (namedObligation) return namedObligation.partnerName;

  // Finally check any named relationship
  const anyRel = (artistData.relationships || [])
    .slice()
    .reverse()
    .find((r) => !isPlaceholderPartnerName(r.partnerName));
  if (anyRel) return anyRel.partnerName;

  return null;
};

export const formatUnpaidSupportDuration = (
  months: number
): { lower: string; upper: string } => {
  const safeMonths = Math.max(1, Math.round(months || 1));
  if (safeMonths >= 12) {
    const years = Math.floor(safeMonths / 12);
    const remMonths = safeMonths % 12;
    if (remMonths === 0) {
      const lower = `${years} ${years === 1 ? "year" : "years"}`;
      return { lower, upper: lower.toUpperCase() };
    }
    const lower = `${years} ${years === 1 ? "year" : "years"} and ${remMonths} ${
      remMonths === 1 ? "month" : "months"
    }`;
    return { lower, upper: lower.toUpperCase() };
  }
  const lower = `${safeMonths} ${safeMonths === 1 ? "month" : "months"}`;
  return { lower, upper: lower.toUpperCase() };
};

export const buildUnpaidSupportTypeLabel = (
  alimonyAmount: number,
  childSupportAmount: number
): string => {
  if (alimonyAmount > 0 && childSupportAmount > 0) {
    return "alimony & child support";
  }
  if (alimonyAmount > 0) {
    return "alimony";
  }
  return "child support";
};

export const formatLawsuitDollarPhrase = (amount: number): string => {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted =
      millions >= 10 || Number.isInteger(millions)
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
  artistProfile?: { name?: string; image?: string; imageUrl?: string } | null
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
    getArtistColorAvatar(artistProfile?.name || "Artist")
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
): { labelName: string; amount: number; nothingReleased: boolean } | null => {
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

  const contractStartAbs =
    (contract.startDate?.year || 0) * 52 + (contract.startDate?.week || 1);

  const matchingReleaseIds = new Set<string>();
  const matchingSongIdsFromReleases = new Set<string>();
  for (const rel of artistData.releases || []) {
    const relLabelName = rel.releasingLabel?.name?.toLowerCase();
    const matchesLabel =
      rel.releasingLabel?.id === contract.labelId ||
      (relLabelName && relLabelName === labelNameLower);
    const relAbs = rel.releaseDate
      ? rel.releaseDate.year * 52 + rel.releaseDate.week
      : contractStartAbs;
    if (matchesLabel && relAbs >= contractStartAbs) {
      matchingReleaseIds.add(rel.id);
      for (const sid of rel.songIds || []) {
        matchingSongIdsFromReleases.add(sid);
      }
    }
  }

  let labelSongsRevenue = 0;
  let releasedUnderLabelCount = 0;
  for (const song of artistData.songs || []) {
    const sDate = song.dateReleased || song.releaseDate;
    const songAbs = sDate ? sDate.year * 52 + sDate.week : 0;
    const isDuringContract = sDate ? songAbs >= contractStartAbs : false;
    const isUnderLabel =
      Boolean(song.isReleased) &&
      ((song.releaseId && matchingReleaseIds.has(song.releaseId)) ||
        matchingSongIdsFromReleases.has(song.id) ||
        (song.rightsOwnerLabelId === contract.labelId && isDuringContract));

    if (isUnderLabel) {
      releasedUnderLabelCount += 1;
      labelSongsRevenue += song.revenue || 0;
    }
  }

  const nothingReleased =
    deliveredAlbums === 0 &&
    matchingReleaseIds.size === 0 &&
    releasedUnderLabelCount === 0;

  if (nothingReleased) {
    const rawAmount = 10_000_000 + Math.random() * 15_000_000;
    const amount = Math.min(
      25_000_000,
      Math.max(10_000_000, Math.round(rawAmount / 50_000) * 50_000)
    );
    return { labelName, amount, nothingReleased: true };
  }

  const amount = Math.max(50_000, Math.round(labelSongsRevenue * 1.1));
  return { labelName, amount, nothingReleased: false };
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

  const resolvedName =
    resolveSupportPartnerName(artistData, data.partnerName) ||
    resolveSupportPartnerName(artistData, data.id) ||
    data.partnerName;

  const existingIdx = artistData.supportObligations.findIndex(
    (o) => o.id === data.id
  );
  if (existingIdx >= 0) {
    const existing = artistData.supportObligations[existingIdx];
    artistData.supportObligations[existingIdx] = {
      ...existing,
      partnerName: isPlaceholderPartnerName(resolvedName) ? existing.partnerName : resolvedName,
      alimonyAmount: data.alimonyAmount,
      childSupportAmount: data.childSupportAmount,
      totalMonthlyAmount,
    };
  } else {
    artistData.supportObligations.push({
      id: data.id,
      partnerName: resolvedName,
      alimonyAmount: data.alimonyAmount,
      childSupportAmount: data.childSupportAmount,
      totalMonthlyAmount,
      unpaidAmount: 0,
      unpaidMonths: 0,
    });
  }
};

export const clearSettledSupportObligation = (
  artistData: ArtistData,
  lawsuit: LawsuitRecord
): void => {
  if (lawsuit.eventType !== "unpaid_support" || !artistData.supportObligations) return;
  for (const ob of artistData.supportObligations) {
    const matchesObligation =
      (lawsuit.obligationId && ob.id === lawsuit.obligationId) ||
      ob.partnerName === lawsuit.plaintiff;
    if (matchesObligation && ob.unpaidAmount > 0) {
      ob.unpaidAmount = 0;
      ob.unpaidMonths = 0;
      ob.firstUnpaidAbsWeek = undefined;
    }
  }
  if (artistData.pendingLawsuits) {
    artistData.pendingLawsuits = artistData.pendingLawsuits.filter(
      (p) =>
        !(
          p.eventType === "unpaid_support" &&
          (p.plaintiff === lawsuit.plaintiff ||
            (lawsuit.obligationId && p.obligationId === lawsuit.obligationId))
        )
    );
  }
};

const getSupportDurationClause = (
  artistData: ArtistData,
  lawsuit: LawsuitRecord
): { lower: string; upper: string; supportType: string } | null => {
  if (lawsuit.eventType !== "unpaid_support") return null;
  const matchedOb = (artistData.supportObligations || []).find(
    (o) =>
      (lawsuit.obligationId && o.id === lawsuit.obligationId) ||
      o.partnerName === lawsuit.plaintiff
  );
  const months = Math.max(
    1,
    lawsuit.unpaidMonths || matchedOb?.unpaidMonths || 1
  );
  const dur = formatUnpaidSupportDuration(months);
  const supportType = matchedOb
    ? buildUnpaidSupportTypeLabel(matchedOb.alimonyAmount, matchedOb.childSupportAmount)
    : lawsuit.reason.toLowerCase().includes("alimony") &&
      !lawsuit.reason.toLowerCase().includes("child support")
    ? "alimony"
    : !lawsuit.reason.toLowerCase().includes("alimony") &&
      lawsuit.reason.toLowerCase().includes("child support")
    ? "child support"
    : "alimony & child support";
  return { ...dur, supportType };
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

  // Ensure unpaid_support always displays real partner name & duration in months/years only
  let plaintiff = trigger.plaintiff;
  let unpaidMonths = trigger.unpaidMonths;
  let obligationId = trigger.obligationId;
  let shortReason = trigger.shortReason;
  let reason = trigger.reason;

  if (trigger.eventType === "unpaid_support") {
    const matchedOb = (artistData.supportObligations || []).find(
      (o) =>
        (obligationId && o.id === obligationId) ||
        o.partnerName === plaintiff ||
        isPlaceholderPartnerName(plaintiff)
    );
    if (matchedOb && !obligationId) obligationId = matchedOb.id;
    const resolvedPartner = resolveSupportPartnerName(
      artistData,
      isPlaceholderPartnerName(plaintiff) ? obligationId : plaintiff
    );
    if (resolvedPartner) {
      plaintiff = resolvedPartner;
      if (matchedOb && isPlaceholderPartnerName(matchedOb.partnerName)) {
        matchedOb.partnerName = resolvedPartner;
      }
    }
    const monthsCount = Math.max(1, unpaidMonths || matchedOb?.unpaidMonths || 1);
    unpaidMonths = monthsCount;
    const dur = formatUnpaidSupportDuration(monthsCount);
    const supportLabel = matchedOb
      ? buildUnpaidSupportTypeLabel(matchedOb.alimonyAmount, matchedOb.childSupportAmount)
      : "alimony & child support";
    shortReason = `for ${dur.lower} of unpaid ${supportLabel}`;
    reason = `${plaintiff} filed a lawsuit for $${trigger.amount.toLocaleString()} after failing to receive ${dur.lower} of court-ordered ${supportLabel}.`;
  }

  const artistName = artistProfile?.name || "Artist";
  const upperArtist = artistName.toUpperCase();
  const upperPlaintiff = plaintiff.toUpperCase();
  const dollarPhrase = formatLawsuitDollarPhrase(trigger.amount);
  const shortReasonUpper = shortReason.toUpperCase();
  const photoUrl = pickLawsuitPhoto(artistData, artistProfile);

  const lawsuit: LawsuitRecord = {
    id: crypto.randomUUID(),
    eventType: trigger.eventType,
    plaintiff,
    amount: trigger.amount,
    baseAmount: trigger.amount,
    reason,
    filedDate: { ...currentDate },
    filedAbsWeek: currentAbsWeek,
    unpaidMonths,
    obligationId,
    status: "pending",
  };
  artistData.lawsuits.unshift(lawsuit);

  // Public image hit
  artistData.publicImage = Math.max(0, (artistData.publicImage ?? 80) - 6);

  // CVM News Post
  const cvmPost: XPost = {
    id: crypto.randomUUID(),
    authorId: "cvmnews",
    content: `JUST IN: ${artistName} is officially being sued by ${plaintiff} for $${trigger.amount.toLocaleString()} ${shortReason}.`,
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
    content: `${artistName} hit with a $${trigger.amount.toLocaleString()} lawsuit filed by ${plaintiff} ${shortReason}.`,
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
    sender: `${plaintiff} Legal Counsel`,
    senderIcon: "legal",
    subject: `LEGAL SUMMONS: ${plaintiff} v. ${artistName} ($${trigger.amount.toLocaleString()})`,
    body: `NOTICE OF CIVIL LAWSUIT

Plaintiff: ${plaintiff}
Defendant: ${artistName}
Claimed Damages: $${trigger.amount.toLocaleString()}

Summary of Claim:
${reason}

You have 4 weeks to respond by settling, fighting the claim in court, or filing a countersuit. If you ignore this summons beyond 4 weeks, a Final 2-Week Warning will be issued with an added 5% court fine, after which you will automatically lose by default judgment.`,
    date: { ...currentDate },
    isRead: false,
    offer: {
      type: "lawsuitNotice",
      lawsuitId: lawsuit.id,
      plaintiff,
      amount: trigger.amount,
      baseAmount: trigger.amount,
      reason,
      isPaid: false,
      status: "pending",
    },
  };

  artistData.inbox.unshift(legalEmail);
};

export const escalateLawsuitToFinalWarning = (
  artistData: ArtistData,
  artistProfile: { id: string; name: string; image?: string; imageUrl?: string } | null | undefined,
  lawsuit: LawsuitRecord,
  currentDate: GameDate,
  currentAbsWeek: number,
  triggeredByIgnoreButton = false
): void => {
  if (lawsuit.status !== "pending") return;

  const baseAmount = lawsuit.baseAmount ?? lawsuit.amount;
  const fineAmount = Math.round(baseAmount * 0.05);
  const totalWithFine = baseAmount + fineAmount;

  lawsuit.baseAmount = baseAmount;
  lawsuit.fineAmount = fineAmount;
  lawsuit.amount = totalWithFine;
  lawsuit.status = "final_warning";
  lawsuit.warningAbsWeek = currentAbsWeek;
  lawsuit.finalDeadlineAbsWeek = currentAbsWeek + 2;

  const artistName = artistProfile?.name || "Artist";
  const upperArtist = artistName.toUpperCase();
  const upperPlaintiff = lawsuit.plaintiff.toUpperCase();
  const dollarPhrase = formatLawsuitDollarPhrase(totalWithFine);
  const photoUrl = pickLawsuitPhoto(artistData, artistProfile);

  const durationClause = getSupportDurationClause(artistData, lawsuit);
  const unpaidDetailText = durationClause
    ? ` (${durationClause.lower} of unpaid ${durationClause.supportType})`
    : "";
  const unpaidHeadlineSuffix = durationClause
    ? ` OVER ${durationClause.upper} OF UNPAID ${durationClause.supportType.toUpperCase()}`
    : "";

  const warningOutcomeText = triggeredByIgnoreButton
    ? `Ignored initial summons — Final 2-Week Warning issued (+5% fine: +$${fineAmount.toLocaleString()})`
    : `4-week response window expired — Final 2-Week Warning issued (+5% fine: +$${fineAmount.toLocaleString()})`;

  if (!artistData.inbox) artistData.inbox = [];
  artistData.inbox = artistData.inbox.map((e) =>
    e.offer?.type === "lawsuitNotice" && e.offer.lawsuitId === lawsuit.id
      ? {
          ...e,
          offer: {
            ...e.offer,
            amount: totalWithFine,
            baseAmount,
            fineAmount,
            status: "final_warning",
            outcomeText: warningOutcomeText,
          },
        }
      : e
  );

  // Send Final 2-Week Warning email
  const warningEmail: Email = {
    id: crypto.randomUUID(),
    sender: `Civil Court Clerk — ${lawsuit.plaintiff} v. ${artistName}`,
    senderIcon: "legal",
    subject: `FINAL 2-WEEK WARNING: ${lawsuit.plaintiff} v. ${artistName} ($${totalWithFine.toLocaleString()})`,
    body: `FINAL COURT WARNING — DEFAULT JUDGMENT PENDING

Plaintiff: ${lawsuit.plaintiff}
Defendant: ${artistName}
Original Claim: $${baseAmount.toLocaleString()}
5% Court Penalty Fee: +$${fineAmount.toLocaleString()}
New Total Due: $${totalWithFine.toLocaleString()}

Because you ignored the initial 4-week summons${unpaidDetailText}, the court has added a 5% fine and issued a FINAL 2-WEEK WARNING.

If you fail to settle, fight, or countersue within the next 2 weeks, you will AUTOMATICALLY LOSE the lawsuit and be ordered to pay $${totalWithFine.toLocaleString()}.`,
    date: { ...currentDate },
    isRead: false,
    offer: {
      type: "lawsuitNotice",
      lawsuitId: lawsuit.id,
      plaintiff: lawsuit.plaintiff,
      amount: totalWithFine,
      baseAmount,
      fineAmount,
      reason: lawsuit.reason,
      isPaid: false,
      status: "final_warning",
    },
  };
  artistData.inbox.unshift(warningEmail);

  // TMZ covers ignored initial 4-week notice + 5% fine + 2-week warning
  if (!artistData.xPosts) artistData.xPosts = [];
  const tmzWarningPost: XPost = {
    id: crypto.randomUUID(),
    authorId: "tmz",
    content: `${artistName} IGNORED the initial 4-week deadline in ${lawsuit.plaintiff}'s lawsuit${unpaidDetailText} — now hit with a 5% fine ($${fineAmount.toLocaleString()}) and a final 2-week warning to pay ${dollarPhrase}!`,
    newsGraphic: {
      outlet: "tmz",
      imageUrl: photoUrl,
      badgeText: "TMI EXCLUSIVE",
      headline: `${upperArtist} HIT WITH 5% FINE & 2-WEEK FINAL WARNING AFTER IGNORING ${upperPlaintiff} LAWSUIT${unpaidHeadlineSuffix}`,
    },
    likes: Math.floor(Math.random() * 190000) + 48000,
    retweets: Math.floor(Math.random() * 44000) + 12000,
    views: Math.floor(Math.random() * 4800000) + 1300000,
    date: { ...currentDate },
  };
  artistData.xPosts.unshift(tmzWarningPost);
};

export const enforceDefaultJudgmentLawsuit = (
  artistData: ArtistData,
  artistProfile: { id: string; name: string; image?: string; imageUrl?: string } | null | undefined,
  lawsuit: LawsuitRecord,
  currentDate: GameDate
): void => {
  const totalAmount = lawsuit.amount;
  lawsuit.status = "lost";
  lawsuit.paidDate = { ...currentDate };
  lawsuit.outcomeSummary = `Automatically lost by default judgment after ignoring the 2-week final warning. Paid $${totalAmount.toLocaleString()}.`;

  artistData.money = Math.max(0, artistData.money - totalAmount);
  artistData.publicImage = Math.max(0, (artistData.publicImage ?? 80) - 5);

  clearSettledSupportObligation(artistData, lawsuit);

  const artistName = artistProfile?.name || "Artist";
  const upperArtist = artistName.toUpperCase();
  const upperPlaintiff = lawsuit.plaintiff.toUpperCase();
  const dollarPhrase = formatLawsuitDollarPhrase(totalAmount);
  const photoUrl = pickLawsuitPhoto(artistData, artistProfile);

  const durationClause = getSupportDurationClause(artistData, lawsuit);
  const unpaidDetailText = durationClause
    ? ` over ${durationClause.lower} of unpaid ${durationClause.supportType}`
    : "";
  const unpaidHeadlineSuffix = durationClause
    ? ` FOR ${durationClause.upper} OF UNPAID ${durationClause.supportType.toUpperCase()}`
    : "";

  if (!artistData.inbox) artistData.inbox = [];
  artistData.inbox = artistData.inbox.map((e) =>
    e.offer?.type === "lawsuitNotice" && e.offer.lawsuitId === lawsuit.id
      ? {
          ...e,
          offer: {
            ...e.offer,
            amount: totalAmount,
            isPaid: true,
            status: "lost",
            outcomeText: lawsuit.outcomeSummary,
          },
        }
      : e
  );

  artistData.inbox.unshift({
    id: crypto.randomUUID(),
    sender: `Civil Court Clerk — ${lawsuit.plaintiff} v. ${artistName}`,
    senderIcon: "legal",
    subject: `DEFAULT JUDGMENT ENTERED: Lost ${lawsuit.plaintiff} Lawsuit (-$${totalAmount.toLocaleString()})`,
    body: `NOTICE OF DEFAULT JUDGMENT

Because you continued to ignore the final 2-week court warning, you have automatically LOST the lawsuit filed by ${lawsuit.plaintiff}${unpaidDetailText}.

Total Paid (Including 5% Penalty): $${totalAmount.toLocaleString()}`,
    date: { ...currentDate },
    isRead: false,
  });

  if (!artistData.xPosts) artistData.xPosts = [];
  artistData.xPosts.unshift({
    id: crypto.randomUUID(),
    authorId: "tmz",
    content: `${artistName} AUTOMATICALLY LOSES $${totalAmount.toLocaleString()} lawsuit to ${lawsuit.plaintiff}${unpaidDetailText} after ignoring the court's final 2-week warning!`,
    newsGraphic: {
      outlet: "tmz",
      imageUrl: photoUrl,
      badgeText: "BREAKING",
      headline: `${upperArtist} AUTO-LOSES ${dollarPhrase} LAWSUIT TO ${upperPlaintiff}${unpaidHeadlineSuffix} AFTER IGNORING WARNING`,
    },
    likes: Math.floor(Math.random() * 240000) + 65000,
    retweets: Math.floor(Math.random() * 58000) + 16000,
    views: Math.floor(Math.random() * 6000000) + 1800000,
    date: { ...currentDate },
  });
};

export const resolveCourtChallengeLawsuit = (
  artistData: ArtistData,
  artistProfile: { id: string; name: string; image?: string; imageUrl?: string } | null | undefined,
  lawsuit: LawsuitRecord,
  mode: "fight" | "countersue",
  currentDate: GameDate
): void => {
  if (lawsuit.status !== "pending" && lawsuit.status !== "final_warning") return;

  const artistName = artistProfile?.name || "Artist";
  const upperArtist = artistName.toUpperCase();
  const upperPlaintiff = lawsuit.plaintiff.toUpperCase();
  const photoUrl = pickLawsuitPhoto(artistData, artistProfile);
  const pubImg = artistData.publicImage ?? 50;
  const hasManagerBonus = artistData.manager ? 0.07 : 0;

  let didWin = false;
  if (lawsuit.eventType === "unpaid_support") {
    // Agreed court-ordered alimony/child support cannot be beaten by fighting or countersuing
    didWin = false;
  } else if (lawsuit.eventType === "coachella_noshow" || lawsuit.eventType === "festival_noshow") {
    const winProb = mode === "fight" ? 0.15 + hasManagerBonus : 0.05;
    didWin = Math.random() < winProb;
  } else if (lawsuit.eventType === "contract_breach") {
    const baseProb = mode === "fight" ? 0.35 : 0.25;
    const repBonus = pubImg >= 70 ? 0.1 : 0;
    didWin = Math.random() < baseProb + repBonus + hasManagerBonus;
  } else if (lawsuit.eventType === "dynamic_pricing") {
    const baseProb = mode === "fight" ? 0.45 : 0.3;
    didWin = Math.random() < baseProb + hasManagerBonus;
  } else if (lawsuit.eventType === "low_quality_product") {
    const baseProb = mode === "fight" ? 0.3 : 0.15;
    const repBonus = pubImg >= 75 ? 0.08 : 0;
    didWin = Math.random() < baseProb + repBonus + hasManagerBonus;
  }

  const durationClause = getSupportDurationClause(artistData, lawsuit);
  const unpaidDetailText = durationClause
    ? ` over ${durationClause.lower} of unpaid ${durationClause.supportType}`
    : "";
  const unpaidHeadlineSuffix = durationClause
    ? ` FOR ${durationClause.upper} OF UNPAID ${durationClause.supportType.toUpperCase()}`
    : "";

  let finalMoneyDelta = 0;
  let outcomeText = "";
  let emailSubject = "";
  let emailBody = "";
  let tmzHeadline = "";
  let tmzPostText = "";
  let cvmHeadline = "";
  let cvmPostText = "";

  if (didWin && mode === "countersue") {
    const counterDamages = Math.max(
      25_000,
      Math.round(Math.min(12_000_000, lawsuit.amount * 0.25))
    );
    lawsuit.status = "counter_won";
    lawsuit.paidDate = { ...currentDate };
    outcomeText = `Countersuit WON! ${lawsuit.plaintiff}'s claim was dismissed and you won +$${counterDamages.toLocaleString()} in damages.`;
    lawsuit.outcomeSummary = outcomeText;
    finalMoneyDelta = counterDamages;
    artistData.publicImage = Math.min(100, (artistData.publicImage ?? 60) + 5);

    const dmgPhrase = formatLawsuitDollarPhrase(counterDamages);
    emailSubject = `COURT VICTORY: Countersuit Won vs. ${lawsuit.plaintiff} (+$${counterDamages.toLocaleString()})`;
    emailBody = `IN THE SUPERIOR COURT — COUNTERSUIT JUDGMENT\n\nThe judge ruled IN FAVOR of ${artistName} against ${lawsuit.plaintiff}.\n• Original $${lawsuit.amount.toLocaleString()} lawsuit: DISMISSED\n• Counter-Damages Awarded to ${artistName}: +$${counterDamages.toLocaleString()}`;
    tmzPostText = `${artistName} WINS countersuit against ${lawsuit.plaintiff}! Original lawsuit thrown out & ${lawsuit.plaintiff} ordered to pay $${counterDamages.toLocaleString()}!`;
    tmzHeadline = `${upperArtist} WINS COUNTERSUIT AGAINST ${upperPlaintiff} — COLLECTS ${dmgPhrase}`;
    cvmPostText = `COURT RULING: ${artistName} defeats ${lawsuit.plaintiff} in countersuit, winning $${counterDamages.toLocaleString()} in damages.`;
    cvmHeadline = `${upperArtist} DEFEATS ${upperPlaintiff} IN COUNTERSUIT, AWARDED US${dmgPhrase}`;
  } else if (didWin && mode === "fight") {
    lawsuit.status = "won";
    lawsuit.paidDate = { ...currentDate };
    outcomeText = `Court Victory! You fought ${lawsuit.plaintiff}'s lawsuit and got the $${lawsuit.amount.toLocaleString()} claim dismissed.`;
    lawsuit.outcomeSummary = outcomeText;
    finalMoneyDelta = 0;
    artistData.publicImage = Math.min(100, (artistData.publicImage ?? 60) + 3);

    emailSubject = `COURT VICTORY: ${lawsuit.plaintiff} Lawsuit Dismissed`;
    emailBody = `IN THE SUPERIOR COURT — CASE DISMISSED\n\nYour legal defense prevailed against ${lawsuit.plaintiff}. The $${lawsuit.amount.toLocaleString()} claim has been dismissed with $0 owed.`;
    tmzPostText = `${artistName} BEATS ${lawsuit.plaintiff}'s $${lawsuit.amount.toLocaleString()} lawsuit in court! Judge throws out the entire case!`;
    tmzHeadline = `${upperArtist} BEATS ${upperPlaintiff} IN COURT — ${formatLawsuitDollarPhrase(lawsuit.amount)} LAWSUIT DISMISSED`;
    cvmPostText = `BREAKING: A judge has dismissed ${lawsuit.plaintiff}'s $${lawsuit.amount.toLocaleString()} lawsuit against ${artistName}.`;
    cvmHeadline = `JUDGE DISMISSES ${upperPlaintiff} LAWSUIT AGAINST ${upperArtist}`;
  } else {
    // Lost fight or countersuit
    const feeRate = mode === "countersue" ? 0.15 : 0.1;
    const legalFees = Math.round(lawsuit.amount * feeRate);
    const totalJudgment = lawsuit.amount + legalFees;
    lawsuit.status = "lost";
    lawsuit.paidDate = { ...currentDate };
    lawsuit.amount = totalJudgment;

    const actionWord = mode === "countersue" ? "countersuit" : "court defense";
    if (lawsuit.eventType === "unpaid_support") {
      outcomeText = `Court LOST! You cannot overturn agreed court-ordered support. Ordered to pay $${totalJudgment.toLocaleString()} (includes $${legalFees.toLocaleString()} court & legal fees).`;
    } else {
      outcomeText = `Court LOST! Your ${actionWord} against ${lawsuit.plaintiff} failed. Ordered to pay $${totalJudgment.toLocaleString()} (includes $${legalFees.toLocaleString()} legal fees).`;
    }
    lawsuit.outcomeSummary = outcomeText;
    finalMoneyDelta = -totalJudgment;
    artistData.publicImage = Math.max(
      0,
      (artistData.publicImage ?? 70) - (lawsuit.eventType === "unpaid_support" ? 7 : 4)
    );

    clearSettledSupportObligation(artistData, lawsuit);

    const totalPhrase = formatLawsuitDollarPhrase(totalJudgment);
    emailSubject = `COURT RULING: Lost ${mode === "countersue" ? "Countersuit" : "Lawsuit"} vs. ${lawsuit.plaintiff} (-$${totalJudgment.toLocaleString()})`;
    emailBody = `IN THE SUPERIOR COURT — JUDGMENT ENTERED\n\nThe court rejected ${artistName}'s ${actionWord} against ${lawsuit.plaintiff}${unpaidDetailText}.\n• Judgment Principal: $${(totalJudgment - legalFees).toLocaleString()}\n• Legal & Court Fees: $${legalFees.toLocaleString()}\n• Total Deducted: $${totalJudgment.toLocaleString()}`;

    if (lawsuit.eventType === "unpaid_support") {
      const attemptLabel =
        mode === "countersue"
          ? "counter-sue their ex over"
          : "fight paying";
      tmzPostText = `${artistName} LOSES in court after trying to ${attemptLabel}${unpaidDetailText} owed to ${lawsuit.plaintiff} — judge orders $${totalJudgment.toLocaleString()} payout!`;
      tmzHeadline = `${upperArtist} LOSES IN COURT TRYING TO ${mode === "countersue" ? "COUNTERSUIT" : "FIGHT"} ${upperPlaintiff}${unpaidHeadlineSuffix} — MUST PAY ${totalPhrase}`;
      cvmPostText = `COURT LOSS: A judge rejected ${artistName}'s attempt to ${attemptLabel}${unpaidDetailText} to ${lawsuit.plaintiff}, ordering a $${totalJudgment.toLocaleString()} judgment.`;
      cvmHeadline = `JUDGE REJECTS ${upperArtist}'S ${mode === "countersue" ? "COUNTERSUIT" : "APPEAL"} OVER ${upperPlaintiff} SUPPORT${unpaidHeadlineSuffix} (${totalPhrase})`;
    } else {
      tmzPostText = `${artistName} LOSES ${actionWord} against ${lawsuit.plaintiff}! Judge orders ${artistName} to pay $${totalJudgment.toLocaleString()}!`;
      tmzHeadline = `${upperArtist} LOSES ${mode === "countersue" ? "COUNTERSUIT" : "COURT BATTLE"} AGAINST ${upperPlaintiff} — ORDERED TO PAY ${totalPhrase}`;
      cvmPostText = `COURT RULING: ${artistName} loses ${actionWord} against ${lawsuit.plaintiff} and is ordered to pay $${totalJudgment.toLocaleString()}.`;
      cvmHeadline = `${upperArtist} LOSES ${mode === "countersue" ? "COUNTERSUIT" : "LAWSUIT"} TO ${upperPlaintiff}, ORDERED TO PAY US${totalPhrase}`;
    }
  }

  artistData.money = Math.max(0, artistData.money + finalMoneyDelta);

  if (!artistData.inbox) artistData.inbox = [];
  artistData.inbox = artistData.inbox.map((e) =>
    e.offer?.type === "lawsuitNotice" && e.offer.lawsuitId === lawsuit.id
      ? {
          ...e,
          offer: {
            ...e.offer,
            amount: lawsuit.amount,
            isPaid: true,
            status: lawsuit.status,
            outcomeText,
          },
        }
      : e
  );

  artistData.inbox.unshift({
    id: crypto.randomUUID(),
    sender: `Superior Court — ${lawsuit.plaintiff} v. ${artistName}`,
    senderIcon: "legal",
    subject: emailSubject,
    body: emailBody,
    date: { ...currentDate },
    isRead: false,
  });

  if (!artistData.xUsers) artistData.xUsers = [];
  if (!artistData.xUsers.some((u) => u.id === "cvmnews")) {
    artistData.xUsers.push(cvmNewsXUser);
  }
  if (!artistData.xPosts) artistData.xPosts = [];

  artistData.xPosts.unshift(
    {
      id: crypto.randomUUID(),
      authorId: "cvmnews",
      content: cvmPostText,
      newsGraphic: {
        outlet: "cvmnews",
        imageUrl: photoUrl,
        headline: cvmHeadline,
      },
      likes: Math.floor(Math.random() * 170000) + 40000,
      retweets: Math.floor(Math.random() * 40000) + 10000,
      views: Math.floor(Math.random() * 4200000) + 1100000,
      date: { ...currentDate },
    },
    {
      id: crypto.randomUUID(),
      authorId: "tmz",
      content: tmzPostText,
      newsGraphic: {
        outlet: "tmz",
        imageUrl: photoUrl,
        badgeText: "COURT UPDATE",
        headline: tmzHeadline,
      },
    likes: Math.floor(Math.random() * 200000) + 50000,
      retweets: Math.floor(Math.random() * 48000) + 14000,
      views: Math.floor(Math.random() * 5000000) + 1400000,
      date: { ...currentDate },
    }
  );
};

// --- EX-PARTNER CHILD SUPPORT & CUSTODY COURT SYSTEM ---

export const computePlayerMonthlyIncome = (
  artistData: ArtistData,
  currentDate: GameDate
): number => {
  const recent = artistData.recentWeeklyGrossIncomes;
  if (recent && recent.length > 0) {
    const avgWeekly = recent.reduce((acc, val) => acc + Math.max(0, val), 0) / recent.length;
    return Math.max(1500, Math.round(avgWeekly * 4));
  }
  if ((artistData.yearlyIncome || 0) > 0) {
    const avgWeekly = (artistData.yearlyIncome || 0) / Math.max(1, currentDate.week || 1);
    return Math.max(1500, Math.round(avgWeekly * 4));
  }
  const followerEst = (artistData.followers || 0) * 0.04;
  const assetEst = Math.max(0, artistData.money || 0) * 0.015;
  return Math.max(2000, Math.round(followerEst + assetEst));
};

export const estimateExPartnerFinances = (
  rel: Relationship,
  npcs: NpcSong[]
): { partnerMonthlyIncome: number; partnerNetWorthEstimate: number } => {
  let hash = 0;
  const seedStr = `${rel.id}_${rel.partnerName}`;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000000007;
  }

  if (rel.partnerType === "npc") {
    const matchingSongs = (npcs || []).filter(
      (n) => n.artist.toLowerCase() === rel.partnerName.toLowerCase()
    );
    const avgPop =
      matchingSongs.length > 0
        ? matchingSongs.reduce((acc, s) => acc + (s.basePopularity || 55), 0) / matchingSongs.length
        : 58;
    const songCountBoost = Math.min(12, matchingSongs.length);
    const partnerMonthlyIncome = Math.round(
      25000 + Math.pow(avgPop / 10, 2.3) * 2800 + songCountBoost * 10000 + (hash % 22000)
    );
    const partnerNetWorthEstimate = Math.round(partnerMonthlyIncome * (18 + (hash % 22)));
    return { partnerMonthlyIncome, partnerNetWorthEstimate };
  }

  const partnerMonthlyIncome = Math.round(6500 + (hash % 36000));
  const partnerNetWorthEstimate = Math.round(partnerMonthlyIncome * (12 + (hash % 18)));
  return { partnerMonthlyIncome, partnerNetWorthEstimate };
};

export const calculateStateChildSupportBreakdown = (
  sharedKids: Kid[],
  playerMonthlyIncome: number,
  partnerMonthlyIncome: number
): { kidBreakdown: ChildSupportKidCalculation[]; stateCalculatedTotalMonthly: number } => {
  const combinedIncome = Math.max(1000, playerMonthlyIncome + partnerMonthlyIncome);
  const baseNeed = Math.min(12000, Math.max(1200, Math.round(combinedIncome * 0.012)));

  const schoolingCostMap: Record<string, number> = {
    swiss_boarding: 8000,
    elite_private: 4000,
    performing_arts: 2500,
    homeschool: 1200,
    public: 500,
  };

  const kidBreakdown: ChildSupportKidCalculation[] = sharedKids.map((kid) => {
    const schooling = kid.schooling || "public";
    const schoolingCost = schoolingCostMap[schooling] ?? 500;
    const allowanceCost = Math.max(0, Math.round(kid.monthlyAllowance || 0));
    const trustFundAmount = Math.max(0, Math.round(kid.trustFundAmount || 0));
    const trustFundOffset = Math.min(
      Math.round((baseNeed + schoolingCost) * 0.45),
      Math.round(trustFundAmount * 0.0025)
    );
    const subtotalMonthly = Math.max(
      400,
      baseNeed + schoolingCost + allowanceCost - trustFundOffset
    );

    return {
      kidId: kid.id,
      kidName: kid.name,
      schooling,
      trustFundAmount,
      monthlyAllowance: allowanceCost,
      baseNeed,
      schoolingCost,
      allowanceCost,
      trustFundOffset,
      subtotalMonthly,
    };
  });

  const stateCalculatedTotalMonthly = kidBreakdown.reduce(
    (sum, item) => sum + item.subtotalMonthly,
    0
  );

  return { kidBreakdown, stateCalculatedTotalMonthly };
};

export const maybeLeakMonthlyIncomeToTmz = (
  artistData: ArtistData,
  artistProfile: { id: string; name: string; image?: string; imageUrl?: string } | null | undefined,
  rel: Relationship,
  csCase: ChildSupportCase,
  currentDate: GameDate,
  chance = 0.5
): boolean => {
  if (csCase.incomeLeakedByTmz) return false;
  if (Math.random() >= chance) return false;

  const artistName = artistProfile?.name || "Artist";
  const upperArtist = artistName.toUpperCase();
  const upperPartner = rel.partnerName.toUpperCase();
  const incomePhrase = formatLawsuitDollarPhrase(csCase.playerMonthlyIncome);
  const photoUrl = pickLawsuitPhoto(artistData, artistProfile);

  if (!artistData.xPosts) artistData.xPosts = [];
  artistData.xPosts.unshift({
    id: crypto.randomUUID(),
    authorId: "tmz",
    content: `🚨 LEAKED COURT DOCUMENTS: TMI has obtained financial filings from ${artistName}'s child support case with ${rel.partnerName} — revealing ${artistName} brings in $${csCase.playerMonthlyIncome.toLocaleString()}/month!`,
    newsGraphic: {
      outlet: "tmz",
      imageUrl: photoUrl,
      badgeText: "LEAKED DOCS",
      headline: `${upperArtist}'S ${incomePhrase}/MO INCOME LEAKED IN ${upperPartner} CHILD SUPPORT FILING`,
    },
    likes: Math.floor(Math.random() * 230000) + 60000,
    retweets: Math.floor(Math.random() * 55000) + 15000,
    views: Math.floor(Math.random() * 5800000) + 1600000,
    date: { ...currentDate },
  });

  csCase.incomeLeakedByTmz = true;
  artistData.hype = Math.min(100, (artistData.hype || 0) + 8);
  return true;
};

export const createChildSupportApplicationCase = (
  artistData: ArtistData,
  artistProfile: { id: string; name: string; image?: string; imageUrl?: string } | null | undefined,
  rel: Relationship,
  sharedKids: Kid[],
  npcs: NpcSong[],
  currentDate: GameDate
): ChildSupportCase => {
  const playerMonthlyIncome = computePlayerMonthlyIncome(artistData, currentDate);
  const playerCashBalance = Math.max(0, Math.round(artistData.money || 0));
  const { partnerMonthlyIncome, partnerNetWorthEstimate } = estimateExPartnerFinances(rel, npcs);
  const { kidBreakdown, stateCalculatedTotalMonthly } = calculateStateChildSupportBreakdown(
    sharedKids,
    playerMonthlyIncome,
    partnerMonthlyIncome
  );

  const csCase: ChildSupportCase = {
    id: crypto.randomUUID(),
    relationshipId: rel.id,
    partnerName: rel.partnerName,
    status: "financial_review",
    appliedDate: { ...currentDate },
    playerMonthlyIncome,
    playerCashBalance,
    partnerMonthlyIncome,
    partnerNetWorthEstimate,
    kidBreakdown,
    stateCalculatedTotalMonthly,
    incomeLeakedByTmz: false,
  };

  // ~45% chance TMZ leaks monthly income court filings right during financial discovery
  maybeLeakMonthlyIncomeToTmz(artistData, artistProfile, rel, csCase, currentDate, 0.45);

  return csCase;
};

export const resolveChildSupportCourtCase = (
  artistData: ArtistData,
  artistProfile: { id: string; name: string; image?: string; imageUrl?: string } | null | undefined,
  rel: Relationship,
  csCase: ChildSupportCase,
  requestedCustody: "player_primary" | "joint_50_50" | "partner_primary",
  currentDate: GameDate
): ChildSupportCase => {
  const artistName = artistProfile?.name || "Artist";
  const pubImg = artistData.publicImage ?? 75;
  const coStatus = rel.coParentingStatus || "cordial";
  const statusBonus = coStatus === "supportive" ? 5 : coStatus === "tense" ? -5 : 0;
  const repBonus = pubImg >= 75 ? 5 : pubImg < 40 ? -10 : 0;

  let playerCustodyPercent = 50;
  if (requestedCustody === "player_primary") {
    const roll = 62 + Math.floor(Math.random() * 19) + statusBonus + repBonus; // ~62-80 base
    playerCustodyPercent = Math.max(40, Math.min(85, roll));
  } else if (requestedCustody === "joint_50_50") {
    const options = [45, 50, 50, 50, 55];
    playerCustodyPercent = options[Math.floor(Math.random() * options.length)];
  } else {
    const roll = 20 + Math.floor(Math.random() * 16); // ~20-35
    playerCustodyPercent = Math.max(15, Math.min(40, roll));
  }
  const partnerCustodyPercent = 100 - playerCustodyPercent;

  const combinedIncome = Math.max(1, csCase.playerMonthlyIncome + csCase.partnerMonthlyIncome);
  const playerIncomeShare = csCase.playerMonthlyIncome / combinedIncome;
  const partnerIncomeShare = csCase.partnerMonthlyIncome / combinedIncome;

  const playerResponsibility =
    playerIncomeShare * 0.58 + (1 - playerCustodyPercent / 100) * 0.42;
  const partnerResponsibility =
    partnerIncomeShare * 0.58 + (1 - partnerCustodyPercent / 100) * 0.42;
  const diff = partnerResponsibility - playerResponsibility;

  let payor: "player" | "partner" | "none" = "none";
  let finalMonthlyAmount = 0;

  if (Math.abs(diff) >= 0.04) {
    payor = diff > 0 ? "partner" : "player";
    const multiplier = Math.min(1.0, Math.max(0.4, Math.abs(diff) * 1.8));
    finalMonthlyAmount = Math.max(
      400 * Math.max(1, csCase.kidBreakdown.length),
      Math.round((csCase.stateCalculatedTotalMonthly * multiplier) / 50) * 50
    );
  }

  const updatedCase: ChildSupportCase = {
    ...csCase,
    status: "decided",
    decidedDate: { ...currentDate },
    requestedCustody,
    playerCustodyPercent,
    partnerCustodyPercent,
    payor,
    finalMonthlyAmount,
    courtSummary:
      payor === "none"
        ? `Court ordered ${playerCustodyPercent}% / ${partnerCustodyPercent}% custody with $0/mo child support due to balanced income & custody.`
        : payor === "partner"
        ? `Court awarded you ${playerCustodyPercent}% custody (${partnerCustodyPercent}% to ${rel.partnerName}) and ordered ${rel.partnerName} to pay you $${finalMonthlyAmount.toLocaleString()}/month.`
        : `Court set custody at ${playerCustodyPercent}% / ${partnerCustodyPercent}% and ordered you to pay ${rel.partnerName} $${finalMonthlyAmount.toLocaleString()}/month based on income & custody guidelines.`,
  };

  // Second chance for TMZ to leak monthly income documents if not already leaked
  maybeLeakMonthlyIncomeToTmz(artistData, artistProfile, rel, updatedCase, currentDate, 0.5);

  // Sync supportObligations cleanly
  if (!artistData.supportObligations) artistData.supportObligations = [];
  const existingOb = artistData.supportObligations.find((o) => o.id === rel.id);
  if (payor === "player" && finalMonthlyAmount > 0) {
    upsertSupportObligation(artistData, {
      id: rel.id,
      partnerName: rel.partnerName,
      alimonyAmount: existingOb?.alimonyAmount || 0,
      childSupportAmount: finalMonthlyAmount,
    });
  } else if (existingOb) {
    if ((existingOb.alimonyAmount || 0) > 0) {
      upsertSupportObligation(artistData, {
        id: rel.id,
        partnerName: rel.partnerName,
        alimonyAmount: existingOb.alimonyAmount,
        childSupportAmount: 0,
      });
    } else {
      artistData.supportObligations = artistData.supportObligations.filter((o) => o.id !== rel.id);
    }
  }

  // Send Family Court Decree email
  if (!artistData.inbox) artistData.inbox = [];
  const childLines = updatedCase.kidBreakdown
    .map(
      (k) =>
        `• ${k.kidName} (${k.schooling.replace("_", " ")}, Trust Fund: $${k.trustFundAmount.toLocaleString()}, Allowance: $${k.monthlyAllowance.toLocaleString()}/mo): $${k.subtotalMonthly.toLocaleString()}/mo`
    )
    .join("\n");

  artistData.inbox.unshift({
    id: crypto.randomUUID(),
    sender: "State Family Court Clerk",
    senderIcon: "legal",
    subject: `FAMILY COURT ORDER: Custody & Child Support (${rel.partnerName})`,
    body: `STATE FAMILY COURT — FINAL CHILD SUPPORT & CUSTODY DECREE

Case: ${artistName} & ${rel.partnerName}

1. PARENTAL INCOME REVIEWED:
• ${artistName} Monthly Income: $${updatedCase.playerMonthlyIncome.toLocaleString()}/month
• ${rel.partnerName} Monthly Income: $${updatedCase.partnerMonthlyIncome.toLocaleString()}/month

2. STATE CHILD SUPPORT CALCULATION (${updatedCase.kidBreakdown.length} ${updatedCase.kidBreakdown.length === 1 ? "Child" : "Children"}):
${childLines}
• Combined State Calculation: $${updatedCase.stateCalculatedTotalMonthly.toLocaleString()}/month

3. CUSTODY SPLIT & PAYMENT ORDER:
• ${artistName} Custody: ${playerCustodyPercent}%
• ${rel.partnerName} Custody: ${partnerCustodyPercent}%
• Monthly Order: ${
      payor === "none"
        ? "$0/month (Neither parent owes child support)"
        : payor === "partner"
        ? `${rel.partnerName} MUST PAY ${artistName} $${finalMonthlyAmount.toLocaleString()}/month`
        : `${artistName} MUST PAY ${rel.partnerName} $${finalMonthlyAmount.toLocaleString()}/month`
    }`,
    date: { ...currentDate },
    isRead: false,
  });

  // TMZ covers the custody & child support ruling
  if (!artistData.xPosts) artistData.xPosts = [];
  const photoUrl = pickLawsuitPhoto(artistData, artistProfile);
  const upperArtist = artistName.toUpperCase();
  const upperPartner = rel.partnerName.toUpperCase();
  const supportHeadline =
    payor === "none"
      ? `${upperArtist} & ${upperPartner} SPLIT CUSTODY ${playerCustodyPercent}/${partnerCustodyPercent} — NO CHILD SUPPORT ORDERED`
      : payor === "partner"
      ? `${upperPartner} ORDERED TO PAY ${upperArtist} ${formatLawsuitDollarPhrase(finalMonthlyAmount)}/MO CHILD SUPPORT (${playerCustodyPercent}% CUSTODY)`
      : `${upperArtist} ORDERED TO PAY ${upperPartner} ${formatLawsuitDollarPhrase(finalMonthlyAmount)}/MO CHILD SUPPORT`;

  artistData.xPosts.unshift({
    id: crypto.randomUUID(),
    authorId: "tmz",
    content: `⚖️ COURT RULING: A family judge has ruled in ${artistName} & ${rel.partnerName}'s child support case — Custody: ${playerCustodyPercent}% (${artistName}) / ${partnerCustodyPercent}% (${rel.partnerName}). ${
      payor === "none"
        ? "No monthly support ordered."
        : payor === "partner"
        ? `${rel.partnerName} must pay $${finalMonthlyAmount.toLocaleString()}/month!`
        : `${artistName} ordered to pay $${finalMonthlyAmount.toLocaleString()}/month!`
    }`,
    newsGraphic: {
      outlet: "tmz",
      imageUrl: photoUrl,
      badgeText: "FAMILY COURT",
      headline: supportHeadline,
    },
    likes: Math.floor(Math.random() * 180000) + 40000,
    retweets: Math.floor(Math.random() * 42000) + 10000,
    views: Math.floor(Math.random() * 4400000) + 1200000,
    date: { ...currentDate },
  });

  return updatedCase;
};

