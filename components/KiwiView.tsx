import React, { useMemo, useState } from "react";
import { useGame, formatNumber } from "../context/GameContext";
import { getArtistImage } from "../constants";
import { ChartEntry, Song } from "../types";
import {
  computeKiwiCharts,
  formatKiwiArtistLabel,
  getKiwiDisplaySongTitle,
  getKiwiKoreanArtistName,
  isSongReleasedOnKiwi,
  normalizeKiwiWeeklySales,
  normalizeKiwiWeeklyStreams,
} from "../utils/kiwiUtils";
import ArrowLeftIcon from "./icons/ArrowLeftIcon";
import SearchIcon from "./icons/SearchIcon";
import KiwiIcon from "./icons/KiwiIcon";
import PlayIcon from "./icons/PlayIcon";
import StarIcon from "./icons/StarIcon";
import CommentIcon from "./icons/CommentIcon";

type KiwiTab = "charts" | "profile";
type KiwiChartType = "top100" | "hot100";

const KiwiView: React.FC = () => {
  const { gameState, dispatch, activeArtist, activeArtistData, allPlayerArtists } = useGame();
  const [activeTab, setActiveTab] = useState<KiwiTab>("charts");
  const [chartType, setChartType] = useState<KiwiChartType>("top100");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<ChartEntry | null>(null);
  const [showAllProfileSongs, setShowAllProfileSongs] = useState(false);
  const [editingKoreanName, setEditingKoreanName] = useState(false);
  const [koreanNameInput, setKoreanNameInput] = useState("");

  const artistName = activeArtist?.name || activeArtistData?.name || "Artist";
  const artistImage =
    activeArtist?.image ||
    activeArtistData?.artistImages?.[0] ||
    activeArtistData?.image ||
    getArtistImage(artistName);

  const koreanArtistName = useMemo(
    () => getKiwiKoreanArtistName(artistName, activeArtistData?.kiwiKoreanName),
    [artistName, activeArtistData?.kiwiKoreanName],
  );

  const hasInflatedKiwiData =
    (gameState.kiwiTop100?.[0]?.weeklyStreams || 0) > 25_000_000 ||
    (gameState.kiwiHot100?.[0]?.asiaDigitalSales || gameState.kiwiHot100?.[0]?.digitalSales || 0) > 250_000;

  // Fallback live computation if an older save or inflated cache hasn't refreshed to weekly Kiwi scale yet
  const fallbackCharts = useMemo(() => {
    if (
      !hasInflatedKiwiData &&
      (gameState.kiwiTop100 && gameState.kiwiTop100.length > 0) &&
      (gameState.kiwiHot100 && gameState.kiwiHot100.length > 0)
    ) {
      return null;
    }
    return computeKiwiCharts({
      year: gameState.date?.year || 2024,
      week: gameState.date?.week || 1,
      artistsData: gameState.artistsData || {},
      playerArtists: allPlayerArtists.map((a) => ({ id: a.id, name: a.name })),
      npcs: gameState.npcs || [],
      npcImages: gameState.npcImages || {},
      prevTop100: hasInflatedKiwiData ? [] : (gameState.kiwiTop100 || []),
      prevHot100: hasInflatedKiwiData ? [] : (gameState.kiwiHot100 || []),
      prevHistory: hasInflatedKiwiData ? {} : (gameState.kiwiChartHistory || {}),
    });
  }, [
    hasInflatedKiwiData,
    gameState.kiwiTop100,
    gameState.kiwiHot100,
    gameState.date?.year,
    gameState.date?.week,
    gameState.artistsData,
    allPlayerArtists,
    gameState.npcs,
    gameState.npcImages,
    gameState.kiwiChartHistory,
  ]);

  const top100 = !hasInflatedKiwiData && gameState.kiwiTop100 && gameState.kiwiTop100.length > 0
    ? gameState.kiwiTop100
    : fallbackCharts?.top100 || [];
  const hot100 = !hasInflatedKiwiData && gameState.kiwiHot100 && gameState.kiwiHot100.length > 0
    ? gameState.kiwiHot100
    : fallbackCharts?.hot100 || [];

  const activeChart = chartType === "top100" ? top100 : hot100;

  const filteredChart = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeChart;
    return activeChart.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.artist.toLowerCase().includes(q) ||
        (entry.koreanArtist && entry.koreanArtist.toLowerCase().includes(q)) ||
        (entry.koreanTitle && entry.koreanTitle.toLowerCase().includes(q)),
    );
  }, [activeChart, searchQuery]);

  // Player K-Pop songs released on Kiwi
  const kiwiReleasedSongs = useMemo(() => {
    if (!activeArtistData) return [] as Song[];
    const releases = activeArtistData.releases || [];
    return (activeArtistData.songs || [])
      .filter((song) => {
        const rel = releases.find((r) => r.id === song.releaseId);
        return isSongReleasedOnKiwi(song, rel);
      })
      .sort((a, b) => {
        const aAsia = a.regionalStreams?.Asia ?? Math.floor((a.streams || 0) * 0.45);
        const bAsia = b.regionalStreams?.Asia ?? Math.floor((b.streams || 0) * 0.45);
        return bAsia - aAsia;
      });
  }, [activeArtistData]);

  const top5KiwiSongs = useMemo(
    () => (showAllProfileSongs ? kiwiReleasedSongs : kiwiReleasedSongs.slice(0, 5)),
    [kiwiReleasedSongs, showAllProfileSongs],
  );

  // Kiwi temperature / chart index (inspired by Melon 0°–99° artist temperature)
  const kiwiTemperature = useMemo(() => {
    const playerChartedCount = top100.filter((c) => c.isPlayerSong).length;
    const bestRank = top100.find((c) => c.isPlayerSong)?.rank;
    if (kiwiReleasedSongs.length === 0) return 0;
    const base = Math.min(45, kiwiReleasedSongs.length * 4 + playerChartedCount * 8);
    const rankBonus = bestRank ? Math.max(0, 55 - Math.floor(bestRank * 0.55)) : 0;
    return Math.min(99, base + rankBonus);
  }, [top100, kiwiReleasedSongs.length]);

  const kiwiFanCount = useMemo(() => {
    const asiaPop = activeArtistData?.regionalPopularity?.Asia ?? activeArtistData?.popularity ?? 10;
    const followers = activeArtistData?.followers || 0;
    return Math.max(
      kiwiReleasedSongs.length > 0 ? 420 : 0,
      Math.floor(followers * 0.14 + asiaPop * 520 + kiwiReleasedSongs.length * 1400),
    );
  }, [activeArtistData, kiwiReleasedSongs.length]);

  const kiwiCommentCount = useMemo(() => {
    return Math.floor(kiwiFanCount * 0.28) + kiwiReleasedSongs.length * 120;
  }, [kiwiFanCount, kiwiReleasedSongs.length]);

  const handleSaveKoreanName = () => {
    dispatch({
      type: "UPDATE_KIWI_KOREAN_NAME",
      payload: { koreanName: koreanNameInput.trim() },
    });
    setEditingKoreanName(false);
  };

  const renderMovement = (entry: ChartEntry) => {
    if (entry.lastWeek === null || entry.lastWeek === undefined) {
      return <span className="text-[10px] font-bold text-[#00CD3C] tracking-tight">NEW</span>;
    }
    const diff = entry.lastWeek - entry.rank;
    if (diff > 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-orange-500 tabular-nums">
          <span className="text-[8px]">▲</span>
          {diff}
        </span>
      );
    }
    if (diff < 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-sky-500 tabular-nums">
          <span className="text-[8px]">▼</span>
          {Math.abs(diff)}
        </span>
      );
    }
    return <span className="text-[11px] font-medium text-zinc-400">–</span>;
  };

  const openSongStats = (song: Song) => {
    const chartRow =
      top100.find((c) => c.songId === song.id) || hot100.find((c) => c.songId === song.id);
    const rawWeeklyAsiaStreams = Math.max(
      0,
      song.lastWeekRegionalStreams?.Asia ?? Math.floor((song.lastWeekStreams || 0) * 0.35),
    );
    const weeklyKiwiStreams =
      chartRow?.weeklyStreams ?? normalizeKiwiWeeklyStreams(rawWeeklyAsiaStreams);
    const weeklyKiwiSales =
      chartRow?.asiaDigitalSales ??
      chartRow?.digitalSales ??
      normalizeKiwiWeeklySales(
        song.lastWeekAsiaDigitalSales ?? Math.floor(rawWeeklyAsiaStreams / 145),
        weeklyKiwiStreams,
      );
    setSelectedEntry({
      rank: chartRow?.rank || 0,
      lastWeek: chartRow?.lastWeek ?? null,
      peak: chartRow?.peak || 0,
      weeksOnChart: chartRow?.weeksOnChart || 0,
      title: getKiwiDisplaySongTitle(song.title, song.id, true),
      artist: artistName,
      koreanArtist: koreanArtistName,
      coverArt: song.coverArt,
      isPlayerSong: true,
      songId: song.id,
      uniqueId: song.id,
      weeklyStreams: weeklyKiwiStreams,
      asiaDigitalSales: weeklyKiwiSales,
      digitalSales: weeklyKiwiSales,
      genre: "K-Pop",
    });
  };

  return (
    <div
      className={`h-full w-full flex flex-col overflow-hidden ${
        activeTab === "charts" ? "bg-white text-zinc-900" : "bg-[#111111] text-white"
      }`}
    >
      {/* CHARTS TAB HEADER (Light Mode Melon-inspired Kiwi UI) */}
      {activeTab === "charts" && (
        <header className="sticky top-0 z-20 bg-white border-b border-zinc-200/80">
          <div className="px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch({ type: "CHANGE_VIEW", payload: "game" })}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-zinc-100 text-zinc-800 transition-colors"
                aria-label="Back to Home"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </button>
              <span className="border border-zinc-300 rounded-md px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
                K-POP
              </span>
            </div>

            <div className="flex items-center gap-1.5 select-none">
              <KiwiIcon className="w-7 h-7" />
              <span className="text-2xl font-black tracking-tight text-[#00CD3C]">
                Kiwi
              </span>
            </div>

            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-zinc-100 text-zinc-800 transition-colors"
              aria-label="Search Kiwi Charts"
            >
              <SearchIcon className="w-6 h-6" />
            </button>
          </div>

          {searchOpen && (
            <div className="px-4 pb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search K-Pop songs or Korean artist names..."
                className="w-full h-10 px-3.5 rounded-full bg-zinc-100 border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#00CD3C]"
              />
            </div>
          )}

          {/* 2-Tab Navigation: Charts & Profile */}
          <nav className="grid grid-cols-2 border-t border-zinc-100">
            <button
              onClick={() => setActiveTab("charts")}
              className="min-h-[44px] py-2.5 text-center border-b-2 border-[#00CD3C] text-[#00CD3C] font-bold text-sm"
            >
              Charts <span className="text-xs font-semibold opacity-80">키위차트</span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className="min-h-[44px] py-2.5 text-center border-b-2 border-transparent text-zinc-500 hover:text-zinc-800 font-semibold text-sm transition-colors"
            >
              Profile <span className="text-xs font-medium opacity-75">프로필</span>
            </button>
          </nav>
        </header>
      )}

      {/* PROFILE TAB HEADER FLOATING OVER HERO BANNER */}
      {activeTab === "profile" && (
        <header className="sticky top-0 z-20 bg-[#111111] border-b border-zinc-800">
          <div className="px-3 py-2 flex items-center justify-between">
            <button
              onClick={() => dispatch({ type: "CHANGE_VIEW", payload: "game" })}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors"
              aria-label="Back to Home"
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-1.5 select-none">
              <KiwiIcon className="w-6 h-6" />
              <span className="text-xl font-black tracking-tight text-[#00CD3C]">
                Kiwi
              </span>
            </div>

            <div className="w-[44px]" />
          </div>
          <nav className="grid grid-cols-2 border-t border-zinc-800/80">
            <button
              onClick={() => setActiveTab("charts")}
              className="min-h-[44px] py-2.5 text-center border-b-2 border-transparent text-zinc-400 hover:text-white font-semibold text-sm transition-colors"
            >
              Charts <span className="text-xs font-medium opacity-75">키위차트</span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className="min-h-[44px] py-2.5 text-center border-b-2 border-[#00CD3C] text-[#00CD3C] font-bold text-sm"
            >
              Profile <span className="text-xs font-semibold opacity-80">프로필</span>
            </button>
          </nav>
        </header>
      )}

      {/* MAIN SCROLL AREA */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === "charts" ? (
          <div className="pb-8">
            {/* TOP 100 / HOT 100 Pill Selector */}
            <div className="px-4 pt-3.5 pb-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setChartType("top100")}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${
                    chartType === "top100"
                      ? "bg-[#00CD3C] text-white border-[#00CD3C] shadow-sm"
                      : "bg-white text-zinc-800 border-zinc-300 hover:border-zinc-400"
                  }`}
                >
                  TOP100
                </button>
                <button
                  onClick={() => setChartType("hot100")}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${
                    chartType === "hot100"
                      ? "bg-[#00CD3C] text-white border-[#00CD3C] shadow-sm"
                      : "bg-white text-zinc-800 border-zinc-300 hover:border-zinc-400"
                  }`}
                >
                  HOT100
                </button>
              </div>
              <span className="text-[11px] text-zinc-500 font-medium tabular-nums">
                W{gameState.date?.week || 1} · {gameState.date?.year || 2024}
              </span>
            </div>

            {/* Subtitle explaining exact chart rule */}
            <div className="px-4 pb-2.5 flex items-center justify-between text-xs text-zinc-500 border-b border-zinc-100">
              <span className="font-medium">
                {chartType === "top100"
                  ? "TOP 100 Weekly · Asia Streams Chart (주간 스트리밍)"
                  : "HOT 100 Weekly · Asia Digital Sales Chart (주간 디지털 판매)"}
              </span>
              <span className="text-[#00CD3C] font-semibold">Weekly Chart</span>
            </div>

            {/* Chart List */}
            <div className="divide-y divide-zinc-100">
              {filteredChart.map((entry) => {
                const isPlayer = Boolean(entry.isPlayerSong);
                const artistDisplay = entry.koreanArtist
                  ? `${entry.koreanArtist} (${entry.artist})`
                  : formatKiwiArtistLabel(entry.artist);
                const coverSrc =
                  entry.coverArt ||
                  getArtistImage(entry.artist.split(",")[0].trim(), gameState.npcImages?.[entry.artist]);

                return (
                  <button
                    key={`${chartType}_${entry.uniqueId}_${entry.rank}`}
                    onClick={() => setSelectedEntry(entry)}
                    className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors min-h-[64px] ${
                      isPlayer
                        ? "bg-emerald-50/90 hover:bg-emerald-100/80"
                        : "bg-white hover:bg-zinc-50"
                    }`}
                  >
                    <img
                      src={coverSrc}
                      alt={entry.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = getArtistImage(entry.artist.split(",")[0].trim());
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                      className="w-12 h-12 rounded-md object-cover flex-shrink-0 border border-zinc-200/70"
                    />

                    <div className="w-8 flex-shrink-0 flex flex-col items-center justify-center">
                      <span className="text-[15px] font-bold text-zinc-900 leading-tight tabular-nums">
                        {entry.rank}
                      </span>
                      <div className="mt-0.5">{renderMovement(entry)}</div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-[15px] font-semibold text-zinc-900 truncate">
                          {entry.title}
                        </p>
                        {isPlayer && (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#00CD3C] text-white flex-shrink-0">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-zinc-500 truncate mt-0.5">
                        {artistDisplay}
                      </p>
                    </div>

                    <div className="flex flex-col items-end flex-shrink-0 gap-0.5">
                      <PlayIcon className="w-4 h-4 text-zinc-800" />
                      <span className="text-[10px] text-zinc-400 font-medium tabular-nums">
                        {chartType === "top100"
                          ? formatNumber(entry.weeklyStreams || 0)
                          : `${formatNumber(entry.asiaDigitalSales ?? entry.digitalSales ?? 0)} sales`}
                      </span>
                    </div>
                  </button>
                );
              })}

              {filteredChart.length === 0 && (
                <div className="py-16 px-6 text-center text-zinc-500 text-sm">
                  No songs matched &ldquo;{searchQuery}&rdquo;.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* PROFILE TAB (Dark Melon-inspired Kiwi Artist Profile matching IMG_2647) */
          <div className="pb-10 bg-[#111111] text-white">
            {/* Hero Artist Image + Frosted Bottom Name Banner */}
            <div className="relative w-full h-72 sm:h-80 overflow-hidden bg-zinc-900">
              <img
                src={artistImage}
                alt={artistName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#111111]" />

              {/* Frosted name overlay matching IMG_2647 */}
              <div className="absolute bottom-0 inset-x-0 px-4 py-3 backdrop-blur-md bg-gradient-to-r from-zinc-950/75 via-zinc-900/65 to-zinc-950/75 border-t border-white/10">
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white truncate">
                        {koreanArtistName} ({artistName})
                      </h1>
                      <button
                        onClick={() => {
                          setKoreanNameInput(activeArtistData?.kiwiKoreanName || koreanArtistName);
                          setEditingKoreanName(true);
                        }}
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40 bg-emerald-500/10 flex-shrink-0"
                        title="Edit Korean artist name"
                      >
                        Edit 한국어
                      </button>
                    </div>
                    <p className="text-xs text-zinc-300 mt-1 font-medium tabular-nums">
                      발매곡 {kiwiReleasedSongs.length} &rsaquo; · {kiwiReleasedSongs.length} K-Pop{" "}
                      {kiwiReleasedSongs.length === 1 ? "release" : "releases"} on Kiwi
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-3xl font-light text-white/80 tabular-nums">
                      {kiwiTemperature}°
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Korean Name Inline Editor Modal */}
            {editingKoreanName && (
              <div className="mx-4 mt-3 p-3.5 rounded-xl bg-zinc-900 border border-emerald-500/40 space-y-2.5">
                <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Kiwi Korean Artist Name (한글 이름)
                </p>
                <input
                  type="text"
                  value={koreanNameInput}
                  onChange={(e) => setKoreanNameInput(e.target.value)}
                  placeholder="Enter Korean artist name..."
                  className="w-full h-10 px-3 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-white focus:outline-none focus:border-[#00CD3C]"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setEditingKoreanName(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveKoreanName}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[#00CD3C] text-black hover:bg-[#00e243]"
                  >
                    Save Name
                  </button>
                </div>
              </div>
            )}

            {/* Stats & Play Top Tracks Bar */}
            <div className="px-4 pt-4 space-y-4">
              <div className="flex items-center justify-between text-sm text-zinc-300">
                <div className="flex items-center gap-5">
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <StarIcon className="w-4 h-4 text-zinc-300" />
                    <span className="font-semibold">{kiwiFanCount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <CommentIcon className="w-4 h-4 text-zinc-300" />
                    <span className="font-semibold">{kiwiCommentCount.toLocaleString()}</span>
                  </div>
                </div>
                <span className="text-xs text-zinc-500">Kiwi Asia Profile</span>
              </div>

              <button
                onClick={() => {
                  if (kiwiReleasedSongs[0]) {
                    openSongStats(kiwiReleasedSongs[0]);
                  } else {
                    setActiveTab("charts");
                  }
                }}
                className="w-full min-h-[46px] rounded-md bg-[#252528] hover:bg-[#2f2f34] transition-colors flex items-center justify-center gap-2 font-semibold text-sm text-white border border-white/5"
              >
                <PlayIcon className="w-4 h-4 text-white" />
                <span>대표곡 듣기 · Play Top K-Pop Tracks</span>
              </button>
            </div>

            {/* TOP 5 SONGS ON KIWI */}
            <section className="px-4 pt-7 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    TOP 5 Songs on Kiwi <span className="text-sm font-semibold text-zinc-400">곡</span>
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Your highest-performing K-Pop releases in Asia
                  </p>
                </div>
                {kiwiReleasedSongs.length > 5 && (
                  <button
                    onClick={() => setShowAllProfileSongs((prev) => !prev)}
                    className="text-xs font-semibold text-zinc-400 hover:text-white min-h-[36px] px-2"
                  >
                    {showAllProfileSongs ? "Show Top 5" : "전체보기"}
                  </button>
                )}
              </div>

              {top5KiwiSongs.length > 0 ? (
                <div className="space-y-1.5">
                  {top5KiwiSongs.map((song, idx) => {
                    const displayTitle = getKiwiDisplaySongTitle(song.title, song.id, true);
                    const asiaStreams =
                      song.regionalStreams?.Asia ?? Math.floor((song.streams || 0) * 0.45);
                    const asiaSales =
                      song.asiaDigitalSales ?? Math.floor(asiaStreams / 185);
                    return (
                      <button
                        key={song.id}
                        onClick={() => openSongStats(song)}
                        className="w-full p-2.5 rounded-lg hover:bg-zinc-900 transition-colors flex items-center gap-3 text-left min-h-[60px]"
                      >
                        <span className="w-5 text-center text-sm font-bold text-zinc-400 tabular-nums">
                          {idx + 1}
                        </span>
                        <img
                          src={song.coverArt}
                          alt={song.title}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded object-cover flex-shrink-0 border border-zinc-800"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[15px] font-semibold text-white truncate">
                            {displayTitle}
                          </p>
                          <p className="text-xs text-zinc-400 truncate mt-0.5">
                            {koreanArtistName} ({artistName})
                          </p>
                          <p className="text-[11px] text-emerald-400/90 tabular-nums mt-0.5">
                            {formatNumber(asiaStreams)} Asia streams · {formatNumber(asiaSales)} Asia sales
                          </p>
                        </div>
                        <PlayIcon className="w-4 h-4 text-zinc-300 flex-shrink-0" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-zinc-900/90 border border-zinc-800 text-center space-y-2">
                  <KiwiIcon className="w-10 h-10 mx-auto" />
                  <p className="text-sm font-bold text-white">No K-Pop Releases on Kiwi Yet</p>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                    Only <span className="text-[#00CD3C] font-semibold">K-Pop</span> genre songs get released on Kiwi. Record and release a K-Pop track in the Studio to climb TOP 100 and HOT 100!
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* TRACK DETAIL SHEET MODAL */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="w-full sm:max-w-md bg-zinc-900 text-white rounded-t-2xl sm:rounded-2xl border border-zinc-800 p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3.5">
              <img
                src={
                  selectedEntry.coverArt ||
                  getArtistImage(selectedEntry.artist.split(",")[0].trim())
                }
                alt={selectedEntry.title}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-lg object-cover border border-zinc-700"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <KiwiIcon className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#00CD3C]">
                    Kiwi {chartType === "top100" ? "TOP 100" : "HOT 100"}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white truncate mt-0.5">
                  {selectedEntry.title}
                </h3>
                <p className="text-sm text-zinc-400 truncate">
                  {selectedEntry.koreanArtist
                    ? `${selectedEntry.koreanArtist} (${selectedEntry.artist})`
                    : formatKiwiArtistLabel(selectedEntry.artist)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="bg-zinc-800/80 rounded-xl p-3 border border-zinc-700/50">
                <p className="text-[11px] text-zinc-400 uppercase font-semibold">
                  Asia Streams (TOP100)
                </p>
                <p className="text-lg font-extrabold text-white tabular-nums mt-0.5">
                  {formatNumber(selectedEntry.weeklyStreams || 0)}
                </p>
              </div>
              <div className="bg-zinc-800/80 rounded-xl p-3 border border-zinc-700/50">
                <p className="text-[11px] text-zinc-400 uppercase font-semibold">
                  Asia Sales (HOT100)
                </p>
                <p className="text-lg font-extrabold text-[#00CD3C] tabular-nums mt-0.5">
                  {formatNumber(selectedEntry.asiaDigitalSales ?? selectedEntry.digitalSales ?? 0)}
                </p>
              </div>
              <div className="bg-zinc-800/80 rounded-xl p-3 border border-zinc-700/50">
                <p className="text-[11px] text-zinc-400 uppercase font-semibold">Current Rank</p>
                <p className="text-base font-bold text-white tabular-nums mt-0.5">
                  {selectedEntry.rank > 0 ? `#${selectedEntry.rank}` : "Uncharted"}
                </p>
              </div>
              <div className="bg-zinc-800/80 rounded-xl p-3 border border-zinc-700/50">
                <p className="text-[11px] text-zinc-400 uppercase font-semibold">Peak / Weeks</p>
                <p className="text-base font-bold text-white tabular-nums mt-0.5">
                  {selectedEntry.peak > 0
                    ? `#${selectedEntry.peak} · ${selectedEntry.weeksOnChart}w`
                    : "–"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedEntry(null)}
              className="w-full min-h-[44px] rounded-xl bg-[#00CD3C] hover:bg-[#00e243] text-black font-bold text-sm transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default KiwiView;
