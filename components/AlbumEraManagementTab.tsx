import React, { useMemo, useState, useEffect } from "react";
import { useGame } from "../context/GameContext";
import {
  BLACKOUT_PRESET_COLORS,
  CITIES_BY_REGION,
  ERA_REGIONS,
  LISTENING_PARTY_VIBES,
  collectEraProjects,
  getEraDisplayTypeLabel,
} from "../utils/albumEra";
import { MERCH_RETAILERS, type RegionKey } from "../utils/merchRetailers";
import {
  Disc3,
  EyeOff,
  RotateCcw,
  MessageSquare,
  Sparkles,
  Megaphone,
  Music2,
  MapPin,
  Headphones,
  Ticket,
  Check,
  Plus,
  Lock,
} from "lucide-react";

const AlbumEraManagementTab: React.FC = () => {
  const { gameState, dispatch, activeArtistData, activeArtist } = useGame();

  const allProjects = useMemo(() => {
    if (!activeArtistData) return [];
    return collectEraProjects(activeArtistData, gameState.date);
  }, [activeArtistData, gameState.date]);

  const activeEras = useMemo(
    () => allProjects.filter((p) => p.isEraStarted),
    [allProjects]
  );

  const optionalEpMixtapes = useMemo(
    () => allProjects.filter((p) => p.isEpOrMixtape && !p.isEraStarted),
    [allProjects]
  );

  const [selectedReleaseId, setSelectedReleaseId] = useState<string>(
    activeEras[0]?.release.id || ""
  );
  const [selectedPhase, setSelectedPhase] = useState<"pre" | "release" | "post">("pre");
  const [feedback, setFeedback] = useState<string>("");

  // Blackout state
  const [blackoutColor, setBlackoutColor] = useState<string>("#000000");
  const [blackoutPostNews, setBlackoutPostNews] = useState<boolean>(true);

  // Pre-album tweet & lead single state
  const [crypticText, setCrypticText] = useState<string>("");
  const [leadSongId, setLeadSongId] = useState<string>("");
  const [leadTeaseMsg, setLeadTeaseMsg] = useState<string>("");
  const [leadAnnounceMsg, setLeadAnnounceMsg] = useState<string>("");
  const [leadReleaseMsg, setLeadReleaseMsg] = useState<string>("");

  // Release phase state
  const [popupKind, setPopupKind] = useState<"signing" | "meet_and_greet">("signing");
  const [popupRetailerId, setPopupRetailerId] = useState<string>(MERCH_RETAILERS[0].id);
  const [popupRegion, setPopupRegion] = useState<RegionKey>("US");
  const [popupCity, setPopupCity] = useState<string>(CITIES_BY_REGION.US[0]);

  const [partyRegion, setPartyRegion] = useState<RegionKey>("US");
  const [partyCity, setPartyCity] = useState<string>(CITIES_BY_REGION.US[1]);
  const [partyVibeId, setPartyVibeId] = useState<string>(LISTENING_PARTY_VIBES[0].id);

  const [moreSingleSongId, setMoreSingleSongId] = useState<string>("");
  const [moreSingleMsg, setMoreSingleMsg] = useState<string>("");

  // Post-album state
  const [finalSingleSongId, setFinalSingleSongId] = useState<string>("");
  const [finalSingleMsg, setFinalSingleMsg] = useState<string>("");

  const selectedEra = useMemo(
    () =>
      activeEras.find((p) => p.release.id === selectedReleaseId) ||
      activeEras[0] ||
      null,
    [activeEras, selectedReleaseId]
  );

  // Keep selected release valid and auto-select matching phase tab
  useEffect(() => {
    if (selectedEra && selectedEra.release.id !== selectedReleaseId) {
      setSelectedReleaseId(selectedEra.release.id);
    }
    if (selectedEra) {
      if (selectedEra.phase.activePhase === "post") setSelectedPhase("post");
      else if (selectedEra.phase.activePhase === "release") setSelectedPhase("release");
      else setSelectedPhase("pre");
    }
  }, [selectedEra?.release.id]);

  // Keep popup region valid for chosen retailer
  const selectedRetailer = useMemo(
    () => MERCH_RETAILERS.find((r) => r.id === popupRetailerId) || MERCH_RETAILERS[0],
    [popupRetailerId]
  );

  const allowedPopupRegions: RegionKey[] = useMemo(() => {
    if (popupKind === "meet_and_greet") return ERA_REGIONS;
    return selectedRetailer.regions;
  }, [popupKind, selectedRetailer]);

  useEffect(() => {
    if (!allowedPopupRegions.includes(popupRegion)) {
      const nextReg = allowedPopupRegions[0];
      setPopupRegion(nextReg);
      setPopupCity(CITIES_BY_REGION[nextReg][0]);
    }
  }, [allowedPopupRegions, popupRegion]);

  useEffect(() => {
    const cities = CITIES_BY_REGION[popupRegion] || [];
    if (!cities.includes(popupCity)) {
      setPopupCity(cities[0] || "");
    }
  }, [popupRegion]);

  useEffect(() => {
    const cities = CITIES_BY_REGION[partyRegion] || [];
    if (!cities.includes(partyCity)) {
      setPartyCity(cities[0] || "");
    }
  }, [partyRegion]);

  const candidateSongs = useMemo(() => {
    if (!activeArtistData || !selectedEra) return [];
    const relSongIds = new Set(selectedEra.release.songIds || []);
    const fromRelease = (activeArtistData.songs || []).filter((s) => relSongIds.has(s.id));
    if (fromRelease.length > 0) return fromRelease;
    return (activeArtistData.songs || []).filter((s) => !s.isVaulted);
  }, [activeArtistData, selectedEra]);

  useEffect(() => {
    if (!selectedEra) return;
    const defaultId = selectedEra.plan.leadSingleId || candidateSongs[0]?.id || "";
    if (!leadSongId || !candidateSongs.some((s) => s.id === leadSongId)) {
      setLeadSongId(defaultId);
    }
    const nonLead = candidateSongs.find((s) => s.id !== selectedEra.plan.leadSingleId) || candidateSongs[0];
    if (!moreSingleSongId || !candidateSongs.some((s) => s.id === moreSingleSongId)) {
      setMoreSingleSongId(nonLead?.id || "");
    }
    if (!finalSingleSongId || !candidateSongs.some((s) => s.id === finalSingleSongId)) {
      setFinalSingleSongId(candidateSongs[candidateSongs.length - 1]?.id || "");
    }
  }, [selectedEra?.release.id, candidateSongs.length]);

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback((prev) => (prev === msg ? "" : prev)), 3200);
  };

  if (!activeArtistData || !activeArtist) return null;

  const isBlackoutActive = !!activeArtistData.socialBlackoutBackup?.isActive;
  const isPreLocked = !!selectedEra?.isReleased;
  const isReleaseLocked = !!selectedEra && selectedEra.phase.activePhase === "post";
  const weeksUntilEraEnd = selectedEra && selectedEra.isReleased
    ? Math.max(0, 30 - selectedEra.phase.weeksSinceRelease)
    : null;

  return (
    <div className="space-y-6 pb-8">
      {/* Header summary */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black tracking-tight text-white">Album Era Management</h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Plan optional pre-release, release week, and post-album moments. Nothing is forced.
          </p>
        </div>
        {isBlackoutActive && (
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "ALBUM_ERA_RESTORE_BLACKOUT", payload: {} });
              flash("Original profile pictures restored across all socials.");
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-xs font-bold text-white cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Social Profile Pictures</span>
          </button>
        )}
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-xl bg-emerald-950/60 border border-emerald-500/35 text-emerald-200 text-sm font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Active Album Era Selector */}
      {activeEras.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {activeEras.map((item) => {
            const isSelected = selectedEra?.release.id === item.release.id;
            return (
              <button
                key={item.release.id}
                type="button"
                onClick={() => setSelectedReleaseId(item.release.id)}
                className={`flex items-center gap-3 p-2 pr-4 rounded-xl border text-left transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? "bg-zinc-800 border-white/40 text-white"
                    : "bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                <img
                  src={item.release.coverArt || activeArtist.image}
                  alt={item.release.title}
                  className="w-11 h-11 rounded-lg object-cover bg-zinc-800 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate max-w-[160px] text-white">
                    {item.release.title}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {getEraDisplayTypeLabel(item.release)} · {item.phase.statusLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Selected Era View */}
      {selectedEra ? (
        <div className="space-y-6">
          {/* Modern Album Cover Hero */}
          <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
            {selectedEra.release.coverArt && (
              <div
                className="absolute inset-0 bg-cover bg-center blur-3xl scale-125 opacity-25 pointer-events-none"
                style={{ backgroundImage: `url(${selectedEra.release.coverArt})` }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/75 to-zinc-950/60 pointer-events-none" />

            <div className="relative p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-xl overflow-hidden shadow-2xl border border-white/10 shrink-0 bg-zinc-900">
                {selectedEra.release.coverArt ? (
                  <img
                    src={selectedEra.release.coverArt}
                    alt={selectedEra.release.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-600">
                    <Disc3 className="w-10 h-10" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="text-xs font-medium text-zinc-400 flex items-center gap-2 flex-wrap">
                  <span>{getEraDisplayTypeLabel(selectedEra.release)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Release W{selectedEra.releaseDate.week}, {selectedEra.releaseDate.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-zinc-200 font-semibold">
                    {selectedEra.phase.statusLabel}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                  {selectedEra.release.title}
                </h3>

                <p className="text-sm text-zinc-400 max-w-xl">
                  {selectedEra.phase.windowSummary}
                </p>

                <div className="pt-2 flex items-center gap-5 text-xs text-zinc-400 flex-wrap">
                  <span>
                    Hype <strong className="text-white tabular-nums">{Math.round(activeArtistData.hype || 0)}</strong>
                  </span>
                  <span>
                    Actions Done{" "}
                    <strong className="text-white tabular-nums">
                      {selectedEra.plan.logs.length}
                    </strong>
                  </span>
                  {selectedEra.plan.leadSingleReleased && (
                    <span className="text-emerald-400 font-semibold">Lead single released</span>
                  )}
                  {weeksUntilEraEnd !== null && (
                    <span className="text-zinc-400">
                      Era ends in <strong className="text-zinc-200 tabular-nums">{weeksUntilEraEnd}w</strong>
                    </span>
                  )}
                  {isBlackoutActive && (
                    <span className="text-zinc-200 font-semibold inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/40 inline-block"
                        style={{
                          backgroundColor:
                            activeArtistData.socialBlackoutBackup?.color || "#000000",
                        }}
                      />
                      Social blackout active
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 3-Phase Segmented Navigation */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-950 border border-zinc-800 rounded-xl">
            {[
              {
                id: "pre" as const,
                label: "Pre-Album",
                sub: isPreLocked ? "Locked" : "8–0w before",
                isCurrent: selectedEra.phase.activePhase === "pre",
                isLocked: isPreLocked,
              },
              {
                id: "release" as const,
                label: "Album Release",
                sub: isReleaseLocked ? "Locked" : "0–4w after",
                isCurrent: selectedEra.phase.activePhase === "release",
                isLocked: isReleaseLocked,
              },
              {
                id: "post" as const,
                label: "Post-Album",
                sub: "8–30w after",
                isCurrent: selectedEra.phase.activePhase === "post",
                isLocked: false,
              },
            ].map((tab) => {
              const active = selectedPhase === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedPhase(tab.id)}
                  className={`py-2.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
                    active
                      ? tab.isLocked
                        ? "bg-zinc-900 text-zinc-500 border border-zinc-800"
                        : "bg-zinc-800 text-white shadow-sm"
                      : tab.isLocked
                        ? "text-zinc-600 opacity-60 hover:opacity-80"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                  }`}
                >
                  <p className="text-xs sm:text-sm font-bold leading-tight inline-flex items-center justify-center gap-1">
                    {tab.isLocked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{tab.label}</span>
                    {tab.isCurrent && !tab.isLocked ? " •" : ""}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">{tab.sub}</p>
                </button>
              );
            })}
          </div>

          {/* PHASE 1: PRE-ALBUM RELEASE */}
          {selectedPhase === "pre" && (
            <div className="space-y-4">
              {isPreLocked && (
                <div className="px-4 py-3 rounded-xl bg-zinc-900/90 border border-zinc-700/80 text-xs text-zinc-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>
                    Pre-album actions are locked because <strong>{selectedEra.release.title}</strong> has already released.
                  </span>
                </div>
              )}
              <fieldset disabled={isPreLocked} className={`space-y-4 border-0 p-0 m-0 ${isPreLocked ? "opacity-40 grayscale pointer-events-none select-none" : ""}`}>
              {/* 1. Blackout Social Media */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-full border border-white/20 shrink-0 shadow-inner"
                      style={{ backgroundColor: blackoutColor }}
                    />
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        <EyeOff className="w-4 h-4 text-zinc-400" />
                        <span>Blackout Social Media</span>
                      </h4>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Turn all social media profile pictures black or a custom era color. You can restore them anytime.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {BLACKOUT_PRESET_COLORS.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setBlackoutColor(swatch.hex)}
                      title={swatch.name}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                        blackoutColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? "border-white bg-zinc-800 text-white"
                          : "border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-500"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/25"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{swatch.name}</span>
                    </button>
                  ))}
                  <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-700 bg-zinc-950 text-xs font-semibold text-zinc-300 cursor-pointer hover:border-zinc-500">
                    <input
                      type="color"
                      value={blackoutColor}
                      onChange={(e) => setBlackoutColor(e.target.value)}
                      className="w-4 h-4 bg-transparent border-0 p-0 cursor-pointer"
                    />
                    <span>Custom</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blackoutPostNews}
                      onChange={(e) => setBlackoutPostNews(e.target.checked)}
                      className="w-4 h-4 accent-white"
                    />
                    <span>Trigger Pop Base update on Y</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {isBlackoutActive && (
                      <button
                        type="button"
                        onClick={() => {
                          dispatch({ type: "ALBUM_ERA_RESTORE_BLACKOUT", payload: { releaseId: selectedEra.release.id } });
                          flash("Restored all original social profile pictures.");
                        }}
                        className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold cursor-pointer"
                      >
                        Restore Originals
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({
                          type: "ALBUM_ERA_BLACKOUT",
                          payload: {
                            releaseId: selectedEra.release.id,
                            color: blackoutColor,
                            postTweet: blackoutPostNews,
                          },
                        });
                        flash(
                          blackoutColor.toLowerCase() === "#000000"
                            ? "All social profile pictures blacked out."
                            : `All social profile pictures changed to ${blackoutColor.toUpperCase()}.`
                        );
                      }}
                      className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold cursor-pointer transition-colors"
                    >
                      {isBlackoutActive ? "Update Color" : "Apply to All Socials"}
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Cryptic Teasing */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-zinc-400" />
                    <span>Cryptic Teasing</span>
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Post a custom cryptic tweet on Y to get fans decoding your next era.
                  </p>
                </div>
                <textarea
                  value={crypticText}
                  onChange={(e) => setCrypticText(e.target.value)}
                  rows={2}
                  maxLength={240}
                  placeholder={`e.g. "00:00" or "everything changes soon..."`}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-zinc-500 resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!crypticText.trim()}
                    onClick={() => {
                      dispatch({
                        type: "ALBUM_ERA_ACTION",
                        payload: {
                          releaseId: selectedEra.release.id,
                          phase: "pre",
                          actionType: "cryptic_tweet",
                          message: crypticText.trim(),
                        },
                      });
                      setCrypticText("");
                      flash("Cryptic tweet posted on Y (+3 Hype).");
                    }}
                    className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-black text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Post Cryptic Tweet
                  </button>
                </div>
              </div>

              {/* 3, 4, 5. Lead Single Rollout */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <Music2 className="w-4 h-4 text-zinc-400" />
                    <span>Lead Single</span>
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Optionally tease, announce, and release the lead single for {selectedEra.release.title}.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                    Choose Track
                  </label>
                  <select
                    value={leadSongId}
                    onChange={(e) => setLeadSongId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                  >
                    {candidateSongs.length === 0 && (
                      <option value="">No tracks available</option>
                    )}
                    {candidateSongs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} {s.isReleased ? "(Released)" : "(Unreleased)"}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Tease */}
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Teasing</span>
                      </p>
                      {selectedEra.plan.leadSingleTeased && (
                        <span className="text-[11px] font-semibold text-emerald-400">Done</span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={leadTeaseMsg}
                      onChange={(e) => setLeadTeaseMsg(e.target.value)}
                      placeholder="Optional snippet caption"
                      className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                    />
                    <button
                      type="button"
                      disabled={!leadSongId}
                      onClick={() => {
                        dispatch({
                          type: "ALBUM_ERA_ACTION",
                          payload: {
                            releaseId: selectedEra.release.id,
                            phase: "pre",
                            actionType: "lead_single_tease",
                            songId: leadSongId,
                            message: leadTeaseMsg,
                          },
                        });
                        setLeadTeaseMsg("");
                        flash("Lead single teased on Y (+4 Hype).");
                      }}
                      className="mt-auto py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Tease Lead Single
                    </button>
                  </div>

                  {/* Announce */}
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Megaphone className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Announcement</span>
                      </p>
                      {selectedEra.plan.leadSingleAnnounced && (
                        <span className="text-[11px] font-semibold text-emerald-400">Done</span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={leadAnnounceMsg}
                      onChange={(e) => setLeadAnnounceMsg(e.target.value)}
                      placeholder="Optional announcement post"
                      className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                    />
                    <button
                      type="button"
                      disabled={!leadSongId}
                      onClick={() => {
                        dispatch({
                          type: "ALBUM_ERA_ACTION",
                          payload: {
                            releaseId: selectedEra.release.id,
                            phase: "pre",
                            actionType: "lead_single_announce",
                            songId: leadSongId,
                            message: leadAnnounceMsg,
                          },
                        });
                        setLeadAnnounceMsg("");
                        flash("Lead single announced (+6 Hype).");
                      }}
                      className="mt-auto py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Announce Single
                    </button>
                  </div>

                  {/* Release */}
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Music2 className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Release</span>
                      </p>
                      {selectedEra.plan.leadSingleReleased && (
                        <span className="text-[11px] font-semibold text-emerald-400">Out</span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={leadReleaseMsg}
                      onChange={(e) => setLeadReleaseMsg(e.target.value)}
                      placeholder="Optional out-now tweet"
                      className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                    />
                    <button
                      type="button"
                      disabled={!leadSongId}
                      onClick={() => {
                        dispatch({
                          type: "ALBUM_ERA_ACTION",
                          payload: {
                            releaseId: selectedEra.release.id,
                            phase: "pre",
                            actionType: "lead_single_release",
                            songId: leadSongId,
                            message: leadReleaseMsg,
                          },
                        });
                        setLeadReleaseMsg("");
                        flash("Lead single released (+8 Hype).");
                      }}
                      className="mt-auto py-2 px-3 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Release Lead Single
                    </button>
                  </div>
                </div>
              </div>
              </fieldset>
            </div>
          )}

          {/* PHASE 2: ALBUM RELEASE */}
          {selectedPhase === "release" && (
            <div className="space-y-4">
              {isReleaseLocked && (
                <div className="px-4 py-3 rounded-xl bg-zinc-900/90 border border-zinc-700/80 text-xs text-zinc-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>
                    Album release actions are locked because <strong>{selectedEra.release.title}</strong> has entered its post-album phase (week 8+).
                  </span>
                </div>
              )}
              <fieldset disabled={isReleaseLocked} className={`space-y-4 border-0 p-0 m-0 ${isReleaseLocked ? "opacity-40 grayscale pointer-events-none select-none" : ""}`}>
              {/* 1. Pop Ups */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-zinc-400" />
                    <span>Pop Ups</span>
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Sign vinyls and CDs at partner retailers or host a fan meet &amp; greet. Choose a region, then pick a city.
                  </p>
                </div>

                <div className="flex gap-2 p-1 bg-zinc-950 border border-zinc-800 rounded-lg w-fit">
                  <button
                    type="button"
                    onClick={() => setPopupKind("signing")}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      popupKind === "signing"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Vinyl &amp; CD Signing
                  </button>
                  <button
                    type="button"
                    onClick={() => setPopupKind("meet_and_greet")}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                      popupKind === "meet_and_greet"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Meet &amp; Greet
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {popupKind === "signing" && (
                    <div>
                      <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                        Retailer
                      </label>
                      <select
                        value={popupRetailerId}
                        onChange={(e) => setPopupRetailerId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                      >
                        {MERCH_RETAILERS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.territoryLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                      Region
                    </label>
                    <select
                      value={popupRegion}
                      onChange={(e) => setPopupRegion(e.target.value as RegionKey)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                    >
                      {allowedPopupRegions.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                      City
                    </label>
                    <select
                      value={popupCity}
                      onChange={(e) => setPopupCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                    >
                      {(CITIES_BY_REGION[popupRegion] || []).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({
                        type: "ALBUM_ERA_ACTION",
                        payload: {
                          releaseId: selectedEra.release.id,
                          phase: "release",
                          actionType: "popup",
                          popupKind,
                          retailerId: popupKind === "signing" ? popupRetailerId : undefined,
                          region: popupRegion,
                          city: popupCity,
                        },
                      });
                      flash(
                        popupKind === "signing"
                          ? `Hosted signing pop-up at ${selectedRetailer.name} in ${popupCity} (+${popupRegion} pop, +5 Hype).`
                          : `Hosted meet & greet pop-up in ${popupCity} (+${popupRegion} pop, +5 Hype).`
                      );
                    }}
                    className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold cursor-pointer"
                  >
                    Host Pop-Up in {popupCity}
                  </button>
                </div>
              </div>

              {/* 2. Listening Parties */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <Headphones className="w-4 h-4 text-zinc-400" />
                    <span>Listening Parties</span>
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Bring fans, press, and tastemakers together to experience {selectedEra.release.title} front to back.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                      Region
                    </label>
                    <select
                      value={partyRegion}
                      onChange={(e) => setPartyRegion(e.target.value as RegionKey)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                    >
                      {ERA_REGIONS.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                      City
                    </label>
                    <select
                      value={partyCity}
                      onChange={(e) => setPartyCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                    >
                      {(CITIES_BY_REGION[partyRegion] || []).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-400 block mb-1.5">
                      Format
                    </label>
                    <select
                      value={partyVibeId}
                      onChange={(e) => setPartyVibeId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                    >
                      {LISTENING_PARTY_VIBES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const vibe = LISTENING_PARTY_VIBES.find((v) => v.id === partyVibeId);
                      dispatch({
                        type: "ALBUM_ERA_ACTION",
                        payload: {
                          releaseId: selectedEra.release.id,
                          phase: "release",
                          actionType: "listening_party",
                          region: partyRegion,
                          city: partyCity,
                          vibeLabel: vibe?.label,
                        },
                      });
                      flash(`Listening party hosted in ${partyCity} (+6 Hype).`);
                    }}
                    className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold cursor-pointer"
                  >
                    Host Listening Party
                  </button>
                </div>
              </div>

              {/* 3. More Singles */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <Music2 className="w-4 h-4 text-zinc-400" />
                    <span>More Singles</span>
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Push another track from the project as an official follow-up single to extend momentum.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={moreSingleSongId}
                    onChange={(e) => setMoreSingleSongId(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                  >
                    {candidateSongs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} {selectedEra.plan.releasedSingleIds?.includes(s.id) || s.isPreReleaseSingle ? "(Single)" : ""}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={moreSingleMsg}
                    onChange={(e) => setMoreSingleMsg(e.target.value)}
                    placeholder="Optional single announcement tweet"
                    className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!moreSingleSongId}
                    onClick={() => {
                      dispatch({
                        type: "ALBUM_ERA_ACTION",
                        payload: {
                          releaseId: selectedEra.release.id,
                          phase: "release",
                          actionType: "more_single",
                          songId: moreSingleSongId,
                          message: moreSingleMsg,
                        },
                      });
                      setMoreSingleMsg("");
                      flash("Follow-up single launched (+5 Hype).");
                    }}
                    className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Push as Official Single
                  </button>
                </div>
              </div>
              </fieldset>
            </div>
          )}

          {/* PHASE 3: POST-ALBUM RELEASE */}
          {selectedPhase === "post" && (
            <div className="space-y-4">
              {selectedEra.phase.weeksSinceRelease < 8 && (
                <div className="px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-300">
                  Best timed for <strong>8+ weeks after release</strong> (currently{" "}
                  {selectedEra.phase.weeksSinceRelease <= 0
                    ? "pre-release"
                    : `week ${selectedEra.phase.weeksSinceRelease}`}
                  ). You can still run these anytime if you choose.
                </div>
              )}

              {/* 1. Final Single */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Music2 className="w-4 h-4 text-zinc-400" />
                      <span>Final Single</span>
                    </h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Close out the {selectedEra.release.title} era with one final single push.
                    </p>
                  </div>
                  {selectedEra.plan.finalSingleReleased && (
                    <span className="text-xs font-semibold text-emerald-400">Released</span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={finalSingleSongId}
                    onChange={(e) => setFinalSingleSongId(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-medium focus:outline-none focus:border-zinc-500"
                  >
                    {candidateSongs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={finalSingleMsg}
                    onChange={(e) => setFinalSingleMsg(e.target.value)}
                    placeholder="Optional closing era message"
                    className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!finalSingleSongId}
                    onClick={() => {
                      dispatch({
                        type: "ALBUM_ERA_ACTION",
                        payload: {
                          releaseId: selectedEra.release.id,
                          phase: "post",
                          actionType: "final_single",
                          songId: finalSingleSongId,
                          message: finalSingleMsg,
                        },
                      });
                      setFinalSingleMsg("");
                      flash("Final single released to close out the era (+5 Hype).");
                    }}
                    className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Release Final Single
                  </button>
                </div>
              </div>

              {/* 2. Tour */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-zinc-400" />
                    <span>Tour</span>
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5 max-w-md">
                    Announce the {selectedEra.release.title} era tour on Y and open the Tour Creator to book cities and venues.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({
                      type: "ALBUM_ERA_ACTION",
                      payload: {
                        releaseId: selectedEra.release.id,
                        phase: "post",
                        actionType: "tour",
                      },
                    });
                  }}
                  className="px-5 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold cursor-pointer shrink-0"
                >
                  {selectedEra.plan.tourLaunched ? "Plan Another Tour" : "Launch Era Tour"}
                </button>
              </div>
            </div>
          )}

          {/* Era Activity Log */}
          {selectedEra.plan.logs.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-zinc-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Era Activity
              </h4>
              <div className="divide-y divide-zinc-800/80 border border-zinc-800 rounded-2xl bg-zinc-950/60 overflow-hidden">
                {selectedEra.plan.logs.slice(0, 12).map((log) => (
                  <div
                    key={log.id}
                    className="px-4 py-3 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">{log.title}</p>
                      {log.detail && (
                        <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">
                          {log.detail}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-500 shrink-0 tabular-nums">
                      W{log.date.week}, {log.date.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 p-10 text-center">
          <Disc3 className="w-10 h-10 mx-auto text-zinc-600 mb-3" />
          <h3 className="text-base font-bold text-white">No active album eras yet</h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
            Albums automatically receive Era Management once scheduled or released, and eras automatically wrap up 30 weeks after release. Compilations are excluded.
          </p>
        </div>
      )}

      {/* Optional EPs & Mixtapes */}
      {optionalEpMixtapes.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-zinc-800">
          <div>
            <h3 className="text-sm font-bold text-white">EPs &amp; Mixtapes</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Optional — era management is not recommended for EPs or mixtapes, so you must start it manually.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {optionalEpMixtapes.map((item) => (
              <div
                key={item.release.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.release.coverArt || activeArtist.image}
                    alt={item.release.title}
                    className="w-12 h-12 rounded-lg object-cover bg-zinc-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {item.release.title}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {getEraDisplayTypeLabel(item.release)} · W{item.releaseDate.week},{" "}
                      {item.releaseDate.year}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({
                      type: "START_ALBUM_ERA",
                      payload: { releaseId: item.release.id },
                    });
                    setSelectedReleaseId(item.release.id);
                    flash(`Started era management for ${item.release.title}.`);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Start Era</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AlbumEraManagementTab;
