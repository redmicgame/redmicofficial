import React, { useMemo, useState } from "react";
import { useGame } from "../context/GameContext";
import {
  AlbumCriticData,
  AlbumCriticPublicationReview,
  AlbumCriticUserReview,
  GameDate,
  Release,
} from "../types";
import {
  createInitialAlbumCriticData,
  extractReleaseContext,
  isMajorProjectType,
  isPublishedProjectRelease,
  progressAlbumCriticUserReviews,
} from "../utils/albumCriticGenerator";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatReleaseDateReadable(date?: GameDate): string {
  const year = date?.year || 2026;
  const week = Math.max(1, Math.min(52, date?.week || 1));
  const dayOfYear = Math.min(364, Math.floor(((week - 1) / 52) * 365) + 3);
  const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let m = 0;
  let remaining = dayOfYear;
  while (m < 11 && remaining >= monthDays[m]) {
    remaining -= monthDays[m];
    m++;
  }
  const day = Math.max(1, remaining + 1);
  return `${MONTH_NAMES[m]} ${day}, ${year}`;
}

function formatCompactCount(n: number): string {
  if (n >= 10_000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return n.toLocaleString("en-US");
}

function getScoreBarColor(score: number): string {
  if (score >= 70) return "#59c36a";
  if (score >= 50) return "#e0b84c";
  return "#e05252";
}

function formatAgeFromWeeks(currentAbsWeek: number, targetDate?: GameDate): string {
  if (!targetDate) return "1wk";
  const targetAbs = targetDate.year * 52 + targetDate.week;
  const diff = Math.max(1, currentAbsWeek - targetAbs);
  if (diff >= 52) return `${Math.floor(diff / 52)}yr`;
  if (diff >= 4) return `${Math.floor(diff / 4)}mo`;
  return `${diff}wk`;
}

const AlbumCriticView: React.FC = () => {
  const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
  const [selectedReleaseId, setSelectedReleaseId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<"all" | "albums" | "eps">("all");
  const [criticSort, setCriticSort] = useState<"highest" | "lowest" | "pub">("highest");
  const [showTrendDetails, setShowTrendDetails] = useState(false);
  const [showAllUsers, setShowAllUsers] = useState(false);
  const [userFilter, setUserFilter] = useState<"all" | "positive" | "bombs">("all");
  const [expandedUserReviewIds, setExpandedUserReviewIds] = useState<Record<string, boolean>>({});
  const [likedUserReviewIds, setLikedUserReviewIds] = useState<Record<string, boolean>>({});
  const [activeFullCriticModal, setActiveFullCriticModal] =
    useState<AlbumCriticPublicationReview | null>(null);

  const currentAbsWeek = gameState.date.year * 52 + gameState.date.week;

  // Build hydrated discography (oldest -> newest computed, displayed newest -> oldest like Screenshot IMG_2540)
  const discographyEntries = useMemo(() => {
    if (!activeArtistData) return [];

    const majorReleases = (activeArtistData.releases || [])
      .filter(
        (r) =>
          isPublishedProjectRelease(r, gameState.date) &&
          isMajorProjectType(r.type) &&
          !r.standardEditionId
      )
      .sort((a, b) => {
        const aw = (a.releaseDate?.year || 0) * 52 + (a.releaseDate?.week || 0);
        const bw = (b.releaseDate?.year || 0) * 52 + (b.releaseDate?.week || 0);
        return bw - aw;
      });

    return majorReleases.map((rel) => {
      const relAbs = rel.releaseDate
        ? rel.releaseDate.year * 52 + rel.releaseDate.week
        : currentAbsWeek - 4;
      const wDiff = Math.max(0, currentAbsWeek - relAbs);

      if (wDiff === 0) {
        return {
          release: rel,
          wDiff,
          criticData: null as AlbumCriticData | null,
          formatLabel: rel.type === "EP" ? "EP" : (rel.type === "Mixtape" || rel.isMixtape) ? "Mixtape" : "LP",
          labelDisplay: rel.releasingLabel?.name || `${activeArtist?.name || "Artist"} Music`,
        };
      }

      const activeChartRow = (gameState.billboardTopAlbums || []).find(
        (b) => b.isPlayerAlbum && b.albumId === rel.id
      );

      const ctx = extractReleaseContext({
        release: rel,
        artistData: activeArtistData,
        artistProfile: activeArtist,
        groupProfileName: gameState.group?.name,
        albumChartHistory: gameState.albumChartHistory,
        songChartHistory: gameState.chartHistory,
        currentBillboardRank: activeChartRow?.rank || null,
      });

      let criticData: AlbumCriticData;
      if (rel.albumCritic && rel.albumCritic.criticReviews?.length > 0) {
        criticData =
          rel.albumCritic.userRolloutWeekCompleted < Math.min(4, wDiff)
            ? progressAlbumCriticUserReviews(
                rel.albumCritic,
                ctx,
                rel,
                Math.min(4, wDiff)
              )
            : rel.albumCritic;
      } else {
        const base = createInitialAlbumCriticData(ctx, rel, relAbs + 1);
        criticData =
          wDiff > 1
            ? progressAlbumCriticUserReviews(base, ctx, rel, Math.min(4, wDiff))
            : base;
      }

      return {
        release: rel,
        wDiff,
        criticData,
        formatLabel: ctx.formatLabel,
        labelDisplay: ctx.labelDisplay,
      };
    });
  }, [
    activeArtistData,
    activeArtist,
    gameState.date.year,
    gameState.date.week,
    gameState.billboardTopAlbums,
    gameState.albumChartHistory,
    gameState.chartHistory,
    gameState.group?.name,
    currentAbsWeek,
  ]);

  const filteredEntries = useMemo(() => {
    if (filterType === "albums") {
      return discographyEntries.filter(
        (e) =>
          e.release.type === "Album" ||
          e.release.type === "Album (Deluxe)" ||
          e.release.type === "Studio Album"
      );
    }
    if (filterType === "eps") {
      return discographyEntries.filter(
        (e) =>
          e.release.type === "EP" ||
          e.release.type === "Mixtape" ||
          e.release.type === "Compilation" ||
          e.release.type === "Live Album" ||
          e.release.type === "Soundtrack"
      );
    }
    return discographyEntries;
  }, [discographyEntries, filterType]);

  const selectedEntry = useMemo(() => {
    if (!selectedReleaseId) return null;
    return discographyEntries.find((e) => e.release.id === selectedReleaseId) || null;
  }, [selectedReleaseId, discographyEntries]);

  const sortedCriticReviews = useMemo(() => {
    const list = [...(selectedEntry?.criticData?.criticReviews || [])];
    if (criticSort === "highest") return list.sort((a, b) => b.score - a.score);
    if (criticSort === "lowest") return list.sort((a, b) => a.score - b.score);
    return list.sort((a, b) => a.publication.localeCompare(b.publication));
  }, [selectedEntry, criticSort]);

  const displayedUserReviews = useMemo(() => {
    const all = selectedEntry?.criticData?.userReviews || [];
    const filtered =
      userFilter === "bombs"
        ? all.filter((u) => u.isReviewBomb || u.score <= 20)
        : userFilter === "positive"
          ? all.filter((u) => u.score >= 60)
          : all;
    return showAllUsers ? filtered : filtered.slice(0, 4);
  }, [selectedEntry, userFilter, showAllUsers]);

  const discographyStats = useMemo(() => {
    const scored = discographyEntries.filter((e) => e.criticData !== null);
    if (scored.length === 0) {
      return { count: discographyEntries.length, avgCritic: "--", avgUser: "--", mustHears: 0 };
    }
    const avgC = Math.round(
      scored.reduce((s, e) => s + (e.criticData?.criticScore || 0), 0) / scored.length
    );
    const avgU = Math.round(
      scored.reduce((s, e) => s + (e.criticData?.userScore || 0), 0) / scored.length
    );
    const mustHears = scored.filter((e) => e.criticData?.mustHear).length;
    return {
      count: discographyEntries.length,
      avgCritic: String(avgC),
      avgUser: String(avgU),
      mustHears,
    };
  }, [discographyEntries]);

  const handleBack = () => {
    if (selectedReleaseId) {
      setSelectedReleaseId(null);
      setShowTrendDetails(false);
      setShowAllUsers(false);
      setUserFilter("all");
      return;
    }
    dispatch({ type: "CHANGE_VIEW", payload: "game" });
  };

  const toggleUserLike = (review: AlbumCriticUserReview) => {
    setLikedUserReviewIds((prev) => ({
      ...prev,
      [review.id]: !prev[review.id],
    }));
  };

  const artistDisplayName =
    activeArtist?.name || activeArtistData?.name || activeArtistData?.artistName || "Artist";

  return (
    <div className="bg-[#1b1b1e] text-[#f3f3f5] h-full flex flex-col overflow-hidden select-none">
      {/* Top Bar */}
      <header className="shrink-0 bg-[#141417] border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 text-zinc-300 hover:text-white text-sm font-semibold py-1 px-1.5 rounded-md hover:bg-white/5 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span>{selectedReleaseId ? "Discography" : "Back"}</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-[#27272c] border border-white/15 flex items-center justify-center">
            <span className="text-[10px] font-black tracking-tight text-[#59c36a]">AC</span>
          </div>
          <span className="font-black tracking-tight text-sm uppercase text-white">
            AlbumCritic
          </span>
        </div>

        <div className="w-16 flex justify-end">
          {selectedReleaseId && (
            <button
              onClick={() => setSelectedReleaseId(null)}
              className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 hover:text-white"
            >
              All
            </button>
          )}
        </div>
      </header>

      {/* Main Scrollable Area */}
      <div className="flex-1 overflow-y-auto pb-20">
        {!selectedEntry ? (
          /* ================= DISCOGRAPHY GRID VIEW (IMG_2540) ================= */
          <div className="max-w-3xl mx-auto px-4 pt-5 pb-10">
            {/* Artist Summary Banner */}
            <div className="flex items-center gap-3.5 mb-5 bg-[#242429] border border-white/5 rounded-lg p-3.5">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-zinc-800 shrink-0 border border-white/10">
                {(activeArtist?.image || activeArtistData?.image) ? (
                  <img
                    src={activeArtist?.image || activeArtistData?.image}
                    alt={artistDisplayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-lg text-zinc-400">
                    {artistDisplayName[0]}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-bold text-white truncate">{artistDisplayName}</h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {discographyStats.count} {discographyStats.count === 1 ? "Release" : "Releases"} ·{" "}
                  {discographyStats.mustHears} Must Hear
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0 text-center">
                <div>
                  <div className="text-lg font-black text-white leading-none">
                    {discographyStats.avgCritic}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400 mt-1">
                    Critic
                  </div>
                </div>
                <div className="w-px h-7 bg-white/10" />
                <div>
                  <div className="text-lg font-black text-white leading-none">
                    {discographyStats.avgUser}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400 mt-1">
                    User
                  </div>
                </div>
              </div>
            </div>

            {/* Section Header & Filter Tabs */}
            <div className="flex items-end justify-between border-b border-white/10 pb-2 mb-4">
              <h2 className="text-xl font-bold text-white tracking-tight">Albums</h2>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <button
                  onClick={() => setFilterType("all")}
                  className={`pb-1 border-b-2 transition-colors ${
                    filterType === "all"
                      ? "text-white border-[#59c36a]"
                      : "text-zinc-400 border-transparent hover:text-zinc-200"
                  }`}
                >
                  All ({discographyEntries.length})
                </button>
                <button
                  onClick={() => setFilterType("albums")}
                  className={`pb-1 border-b-2 transition-colors ${
                    filterType === "albums"
                      ? "text-white border-[#59c36a]"
                      : "text-zinc-400 border-transparent hover:text-zinc-200"
                  }`}
                >
                  Albums
                </button>
                <button
                  onClick={() => setFilterType("eps")}
                  className={`pb-1 border-b-2 transition-colors ${
                    filterType === "eps"
                      ? "text-white border-[#59c36a]"
                      : "text-zinc-400 border-transparent hover:text-zinc-200"
                  }`}
                >
                  EPs &amp; More
                </button>
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="bg-[#242429] border border-white/5 rounded-lg p-10 text-center">
                <p className="text-zinc-300 font-semibold text-base">No released projects yet</p>
                <p className="text-zinc-500 text-xs mt-1.5 max-w-xs mx-auto">
                  Release an album, EP, or mixtape in Studio or Release Hub to see critic and fan
                  scores populate on AlbumCritic.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 min-[380px]:grid-cols-3 gap-x-3 gap-y-6">
                {filteredEntries.map(({ release, wDiff, criticData }) => (
                  <button
                    key={release.id}
                    onClick={() => setSelectedReleaseId(release.id)}
                    className="text-left group focus:outline-none"
                  >
                    {/* Cover Art with optional orange Must Hear triangle */}
                    <div className="relative aspect-square w-full bg-[#27272b] overflow-hidden shadow-md">
                      {release.coverArt ? (
                        <img
                          src={release.coverArt}
                          alt={release.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500 p-2 text-center">
                          {release.title}
                        </div>
                      )}
                      {criticData?.mustHear && (
                        <div
                          className="absolute top-0 right-0 w-10 h-10 bg-[#d96b43] flex items-start justify-end p-1.5 shadow"
                          style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
                          title="Must Hear Album"
                        >
                          <svg
                            className="w-3.5 h-3.5 text-[#1b1b1e]"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Title & Year */}
                    <div className="mt-2">
                      <div className="text-[13px] font-medium text-white truncate group-hover:underline">
                        {release.title}
                      </div>
                      <div className="text-[12px] text-zinc-400">
                        {release.releaseDate?.year || gameState.date.year}
                      </div>
                    </div>

                    <div className="border-t border-dotted border-white/15 my-2" />

                    {/* Critic & User Score rows */}
                    {wDiff === 0 || !criticData ? (
                      <div className="text-[11px] text-zinc-400 italic py-1">
                        Critics publish next week
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {/* Critic score row */}
                        <div className="flex items-center gap-2">
                          <div className="w-7 shrink-0">
                            <div className="text-[13px] font-bold text-white leading-none text-center">
                              {criticData.criticScore}
                            </div>
                            <div
                              className="h-[3px] w-full mt-1 rounded-xs"
                              style={{ backgroundColor: getScoreBarColor(criticData.criticScore) }}
                            />
                          </div>
                          <span className="text-[11px] text-zinc-400 truncate">
                            critic score ({criticData.criticReviews.length})
                          </span>
                        </div>

                        {/* User score row */}
                        <div className="flex items-center gap-2">
                          <div className="w-7 shrink-0">
                            <div className="text-[13px] font-bold text-white leading-none text-center">
                              {criticData.userScore}
                            </div>
                            <div
                              className="h-[3px] w-full mt-1 rounded-xs"
                              style={{ backgroundColor: getScoreBarColor(criticData.userScore) }}
                            />
                          </div>
                          <span className="text-[11px] text-zinc-400 truncate">
                            user score ({formatCompactCount(criticData.totalUserRatings)})
                          </span>
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ================= ALBUM DETAIL VIEW (IMG_2538 - IMG_2544) ================= */
          <div className="max-w-xl mx-auto px-4 pt-5 pb-12">
            {/* Title & Must Hear Badge & Cover */}
            <div className="text-center">
              <div className="text-sm text-zinc-400 font-medium">{artistDisplayName}</div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
                {selectedEntry.release.title}
              </h1>

              {selectedEntry.criticData?.mustHear && (
                <div className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded border border-[#d96b43] text-[#e88762] text-[11px] font-bold tracking-wider uppercase">
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  <span>MUST HEAR ALBUM</span>
                </div>
              )}

              <div className="w-56 h-56 sm:w-64 sm:h-64 mx-auto mt-4 bg-[#27272b] shadow-2xl overflow-hidden">
                {selectedEntry.release.coverArt ? (
                  <img
                    src={selectedEntry.release.coverArt}
                    alt={selectedEntry.release.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-500 text-sm p-4">
                    {selectedEntry.release.title}
                  </div>
                )}
              </div>
            </div>

            {/* Week 0 Pending Banner OR Full Score Card */}
            {selectedEntry.wDiff === 0 || !selectedEntry.criticData ? (
              <div className="mt-5 bg-[#27272b] rounded-md p-5 text-center border border-white/5">
                <div className="text-xs font-bold uppercase tracking-widest text-[#59c36a]">
                  Just Released
                </div>
                <p className="text-sm text-zinc-200 font-medium mt-1.5">
                  Critic reviews will publish next week.
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  User ratings &amp; fan reviews populate across the first month after release.
                </p>
              </div>
            ) : (
              <div className="mt-5 bg-[#27272b] rounded-md p-4 border border-white/5">
                {/* CRITIC SCORE */}
                <div>
                  <div className="text-[11px] font-bold tracking-wider uppercase text-zinc-300">
                    CRITIC SCORE
                  </div>
                  <div className="flex items-center gap-5 mt-2">
                    <div className="w-24 shrink-0">
                      <div className="text-4xl font-bold text-white leading-none text-center">
                        {selectedEntry.criticData.criticScore}
                      </div>
                      <div className="w-full h-1.5 bg-zinc-700 mt-2 overflow-hidden">
                        <div
                          className="h-full"
                          style={{
                            width: `${selectedEntry.criticData.criticScore}%`,
                            backgroundColor: getScoreBarColor(selectedEntry.criticData.criticScore),
                          }}
                        />
                      </div>
                    </div>

                    <div className="text-xs space-y-1 text-zinc-300">
                      <div>
                        Based on{" "}
                        <span className="font-bold text-white">
                          {selectedEntry.criticData.criticReviews.length}
                        </span>{" "}
                        reviews
                      </div>
                      {selectedEntry.criticData.yearCriticRank && (
                        <div className="text-zinc-400">
                          {selectedEntry.release.releaseDate?.year || gameState.date.year} Ratings:{" "}
                          <span className="text-white font-semibold">
                            #{selectedEntry.criticData.yearCriticRank}
                          </span>
                        </div>
                      )}
                      {selectedEntry.criticData.yearEndCriticRank && (
                        <div className="text-zinc-400">
                          Year-End Rank:{" "}
                          <span className="text-white font-semibold">
                            #{selectedEntry.criticData.yearEndCriticRank}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 my-4" />

                {/* USER SCORE */}
                <div>
                  <div className="text-[11px] font-bold tracking-wider uppercase text-zinc-300">
                    USER SCORE
                  </div>
                  <div className="flex items-center gap-5 mt-2">
                    <div className="w-24 shrink-0">
                      <div className="text-4xl font-bold text-white leading-none text-center">
                        {selectedEntry.criticData.userScore}
                      </div>
                      <div className="w-full h-1.5 bg-zinc-700 mt-2 overflow-hidden">
                        <div
                          className="h-full"
                          style={{
                            width: `${selectedEntry.criticData.userScore}%`,
                            backgroundColor: getScoreBarColor(selectedEntry.criticData.userScore),
                          }}
                        />
                      </div>
                    </div>

                    <div className="text-xs space-y-1 text-zinc-300">
                      <div>
                        Based on{" "}
                        <span className="font-bold text-white">
                          {selectedEntry.criticData.totalUserRatings.toLocaleString("en-US")}
                        </span>{" "}
                        ratings
                      </div>
                      {selectedEntry.criticData.yearUserRank && (
                        <div className="text-zinc-400">
                          {selectedEntry.release.releaseDate?.year || gameState.date.year} Ratings:{" "}
                          <span className="text-white font-semibold">
                            #{selectedEntry.criticData.yearUserRank.toLocaleString("en-US")}
                          </span>
                        </div>
                      )}
                      {selectedEntry.criticData.yearEndUserRank && (
                        <div className="text-zinc-400">
                          Year-End Rank:{" "}
                          <span className="text-white font-semibold">
                            #{selectedEntry.criticData.yearEndUserRank}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* TREND / MORE Controls */}
                <div className="flex items-center justify-end gap-4 mt-3 text-[11px] font-semibold tracking-wider text-zinc-400">
                  <button
                    onClick={() => setShowTrendDetails((v) => !v)}
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 8-8" />
                    </svg>
                    <span>TREND</span>
                  </button>
                  <button
                    onClick={() => setShowTrendDetails((v) => !v)}
                    className="hover:text-white transition-colors"
                  >
                    {showTrendDetails ? "LESS ⌃" : "MORE ⌄"}
                  </button>
                </div>

                {showTrendDetails && (
                  <div className="mt-3 pt-3 border-t border-white/10 text-xs space-y-2.5">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>1-Month User Rating Rollout</span>
                      <span className="text-zinc-200 font-semibold">
                        Week {selectedEntry.criticData.userRolloutWeekCompleted} / 4
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 3, 4].map((wk) => {
                        const pt = selectedEntry.criticData?.weeklyUserScoreHistory?.find(
                          (h) => h.week === wk
                        );
                        return (
                          <div
                            key={wk}
                            className="bg-[#1b1b1e] rounded p-2 text-center border border-white/5"
                          >
                            <div className="text-[10px] text-zinc-400">Week {wk}</div>
                            <div className="text-sm font-bold text-white mt-0.5">
                              {pt ? pt.score : "--"}
                            </div>
                            <div className="text-[10px] text-zinc-500">
                              {pt ? formatCompactCount(pt.ratings) : "Pending"}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {selectedEntry.criticData.userReviews.some((u) => u.isReviewBomb) && (
                      <div className="bg-red-950/50 border border-red-500/30 rounded p-2.5 text-[11px] text-red-200">
                        User score heavily impacted by 0-score review bombing tied to low public
                        image. Critic score reflects professional editorial scoring only.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* DETAILS CARD */}
            <div className="mt-4 bg-[#27272b] rounded-md p-4 border border-white/5">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                <span className="text-[11px] font-bold tracking-wider uppercase text-zinc-200">
                  DETAILS
                </span>
                <span className="text-[10px] tracking-wider uppercase text-zinc-400">
                  OFFICIAL RECORD
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-white underline underline-offset-2 decoration-white/30">
                    {formatReleaseDateReadable(selectedEntry.release.releaseDate)}
                  </span>
                  <span className="text-zinc-400"> / release date</span>
                </div>
                <div>
                  <span className="text-white font-medium">{selectedEntry.formatLabel}</span>
                  <span className="text-zinc-400"> / format</span>
                </div>
                <div>
                  <span className="text-white underline underline-offset-2 decoration-white/30">
                    {selectedEntry.labelDisplay}
                  </span>
                  <span className="text-zinc-400"> / label</span>
                </div>
              </div>
            </div>

            {/* CRITIC REVIEWS SECTION (IMG_2542 & IMG_2544) */}
            {selectedEntry.criticData && selectedEntry.criticData.criticReviews.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-wider uppercase text-white">
                      CRITIC REVIEWS
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      ({selectedEntry.criticData.criticReviews.length})
                    </span>
                  </div>

                  <select
                    value={criticSort}
                    onChange={(e) => setCriticSort(e.target.value as any)}
                    className="bg-transparent text-xs text-zinc-300 font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="highest" className="bg-[#27272b]">
                      Highest Rated
                    </option>
                    <option value="lowest" className="bg-[#27272b]">
                      Lowest Rated
                    </option>
                    <option value="pub" className="bg-[#27272b]">
                      Publication
                    </option>
                  </select>
                </div>

                <div className="divide-y divide-white/10">
                  {sortedCriticReviews.map((rev) => (
                    <div key={rev.id} className="py-4">
                      <div className="flex items-start gap-3">
                        {/* Score box */}
                        <div className="w-11 shrink-0 text-center">
                          <div className="text-xl font-bold text-white leading-none">
                            {rev.score}
                          </div>
                          <div className="w-full h-[3px] bg-zinc-700 mt-1.5">
                            <div
                              className="h-full"
                              style={{
                                width: `${rev.score}%`,
                                backgroundColor: getScoreBarColor(rev.score),
                              }}
                            />
                          </div>
                        </div>

                        {/* Publication Badge + Title + Reviewer */}
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <div
                            className="w-8 h-8 rounded-xs flex items-center justify-center font-black text-[10px] tracking-tighter shrink-0 border border-white/10"
                            style={{
                              backgroundColor: rev.bgColor || "#18181b",
                              color: rev.textColor || "#ffffff",
                            }}
                          >
                            {rev.publicationShort}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white truncate">
                              {rev.publication}
                            </div>
                            <div className="text-xs text-zinc-400 truncate">{rev.reviewer}</div>
                          </div>
                        </div>
                      </div>

                      <p className="mt-3 text-[13px] leading-relaxed text-zinc-200">{rev.text}</p>

                      <div className="mt-2.5 flex items-center gap-2 text-[11px] text-zinc-400">
                        <button
                          onClick={() => setActiveFullCriticModal(rev)}
                          className="hover:text-white transition-colors inline-flex items-center gap-1"
                        >
                          <span>🔗</span>
                          <span>Full Review</span>
                        </button>
                        <span>·</span>
                        <span>{formatAgeFromWeeks(currentAbsWeek, rev.date)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* POPULAR USER REVIEWS SECTION (IMG_2543) */}
            {selectedEntry.criticData && selectedEntry.criticData.userReviews.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold tracking-wider uppercase text-white">
                      POPULAR USER REVIEWS
                    </span>
                  </div>

                  <button
                    onClick={() => setShowAllUsers((v) => !v)}
                    className="text-[11px] font-bold tracking-wider uppercase text-zinc-400 hover:text-white"
                  >
                    {showAllUsers ? "SHOW LESS" : "VIEW ALL"}
                  </button>
                </div>

                {/* User review filters when expanded or review bombs exist */}
                {(showAllUsers ||
                  selectedEntry.criticData.userReviews.some((r) => r.isReviewBomb)) && (
                  <div className="flex items-center gap-4 pt-2.5 text-[11px] font-semibold">
                    <button
                      onClick={() => setUserFilter("all")}
                      className={
                        userFilter === "all" ? "text-white underline" : "text-zinc-400"
                      }
                    >
                      All ({selectedEntry.criticData.userReviews.length})
                    </button>
                    <button
                      onClick={() => setUserFilter("positive")}
                      className={
                        userFilter === "positive" ? "text-white underline" : "text-zinc-400"
                      }
                    >
                      Positive
                    </button>
                    {selectedEntry.criticData.userReviews.some(
                      (r) => r.isReviewBomb || r.score <= 20
                    ) && (
                      <button
                        onClick={() => setUserFilter("bombs")}
                        className={
                          userFilter === "bombs" ? "text-red-400 underline" : "text-zinc-400"
                        }
                      >
                        Low / Bomb (0s)
                      </button>
                    )}
                  </div>
                )}

                <div className="divide-y divide-white/10">
                  {displayedUserReviews.map((uRev) => {
                    const isLong = uRev.text.length > 210;
                    const isExpanded = Boolean(expandedUserReviewIds[uRev.id]);
                    const isLiked = Boolean(likedUserReviewIds[uRev.id]);
                    const displayLikeCount = uRev.likes + (isLiked ? 1 : 0);

                    return (
                      <div key={uRev.id} className="py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={uRev.avatar}
                            alt={uRev.username}
                            className="w-10 h-10 rounded-full object-cover shrink-0 bg-zinc-800"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-sm font-bold truncate ${
                                  uRev.isVerified ? "text-pink-400" : "text-white"
                                }`}
                              >
                                {uRev.username}
                              </span>
                              {uRev.isVerified && (
                                <span
                                  className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#59c36a] text-[#141417] text-[9px] font-black shrink-0"
                                  title="Verified Reviewer"
                                >
                                  ✓
                                </span>
                              )}
                            </div>

                            <div className="w-9 mt-1">
                              <div className="text-xs font-bold text-white leading-none">
                                {uRev.score}
                              </div>
                              <div className="w-full h-[3px] bg-zinc-700 mt-1">
                                <div
                                  className="h-full"
                                  style={{
                                    width: `${Math.max(uRev.score === 0 ? 12 : uRev.score, 8)}%`,
                                    backgroundColor: getScoreBarColor(uRev.score),
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <p className="mt-2.5 text-[13px] leading-relaxed text-zinc-200">
                          {isLong && !isExpanded ? `${uRev.text.slice(0, 195)}... ` : uRev.text}
                          {isLong && (
                            <button
                              onClick={() =>
                                setExpandedUserReviewIds((prev) => ({
                                  ...prev,
                                  [uRev.id]: !prev[uRev.id],
                                }))
                              }
                              className="text-zinc-400 hover:text-white font-semibold ml-1"
                            >
                              {isExpanded ? "show less" : "read more"}
                            </button>
                          )}
                        </p>

                        <div className="mt-2.5 flex items-center gap-4 text-xs text-zinc-400">
                          <button
                            onClick={() => toggleUserLike(uRev)}
                            className={`inline-flex items-center gap-1 transition-colors ${
                              isLiked ? "text-rose-400" : "hover:text-white"
                            }`}
                          >
                            <span>{isLiked ? "♥" : "♡"}</span>
                            <span>{displayLikeCount}</span>
                          </button>
                          <span className="inline-flex items-center gap-1">
                            <span>💬</span>
                            {uRev.comments > 0 && <span>{uRev.comments}</span>}
                          </span>
                          <span>{formatAgeFromWeeks(currentAbsWeek, uRev.date)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Critic Review Modal */}
      {activeFullCriticModal && selectedEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveFullCriticModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#232328] border border-white/10 rounded-xl p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded flex items-center justify-center font-black text-xs"
                  style={{
                    backgroundColor: activeFullCriticModal.bgColor || "#18181b",
                    color: activeFullCriticModal.textColor || "#ffffff",
                  }}
                >
                  {activeFullCriticModal.publicationShort}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    {activeFullCriticModal.publication}
                  </div>
                  <div className="text-xs text-zinc-400">
                    By {activeFullCriticModal.reviewer}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveFullCriticModal(null)}
                className="text-zinc-400 hover:text-white text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-3 py-2 border-y border-white/10 mb-3">
              <span className="text-2xl font-black text-white">
                {activeFullCriticModal.score}/100
              </span>
              <span className="text-xs text-zinc-400">
                Review of <span className="text-white font-semibold">{selectedEntry.release.title}</span>
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-200">{activeFullCriticModal.text}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlbumCriticView;
