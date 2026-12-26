import React, { useState, useRef, useMemo, useEffect } from "react";
import { useGame } from "../context/GameContext";
import { ARTIST_GIFS } from "../data/artistGifs";
import XIcon from "./icons/XIcon";
import HomeIcon from "./icons/HomeIcon";
import SearchIcon from "./icons/SearchIcon";
import BellIcon from "./icons/BellIcon";
import EnvelopeIcon from "./icons/EnvelopeIcon";
import PlusIcon from "./icons/PlusIcon";
import { XPost, XUser, XTrend, XChat } from "../types";
import { formatNumber } from "../context/GameContext";
import { getDateFromGameWeek } from "./CalendarDatePicker";
import { getMediaUrl } from "../utils/artistAgeUtils";
import CommentIcon from "./icons/CommentIcon";
import RetweetIcon from "./icons/RetweetIcon";
import HeartIcon from "./icons/HeartIcon";
import UserVerifiedBadge from "./icons/UserVerifiedBadge";
import ChartBarIcon from "./icons/ChartBarIcon";
import UserGroupIcon from "./icons/UserGroupIcon";
import ArrowLeftIcon from "./icons/ArrowLeftIcon";
import ImageIcon from "./icons/ImageIcon";
import ConfirmationModal from "./ConfirmationModal";
import XPremiumModal from "./XPremiumModal";
import { SpotifySnapshotCard } from "./SpotifySnapshotCard";
import { ForYourConsiderationBanner } from "./ForYourConsiderationBanner";
import { GrammyWinnerCard } from "./GrammyWinnerCard";
import { LeaderboardGridCard } from "./LeaderboardGridCard";
import { grammysXUser } from "../utils/grammyCardUtils";
import { dadaAwardsXUser } from "../utils/dadaUtils";
import { kpopChartsXUser } from "../utils/kpopChartsUtils";
import { dionStatsXUser } from "../utils/dionStatsUtils";
import { getArtistImage, getArtistColorAvatar } from "../constants";
import { getSmartCommentTemplates } from "../utils/smartXFanContent";
import PopBaseAlbumCard from "./PopBaseAlbumCard";
import { DionStatsCard } from "./DionStatsCard";

const CommunityNoteCard: React.FC<{
  postId: string;
  note: NonNullable<XPost["communityNote"]>;
  onRate: (rating: "helpful" | "somewhat" | "not_helpful") => void;
}> = ({ note, onRate }) => {
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [showLearnMore, setShowLearnMore] = useState(false);

  const ratingLabel =
    note.rating === "helpful"
      ? "Helpful"
      : note.rating === "somewhat"
      ? "Somewhat"
      : note.rating === "not_helpful"
      ? "Not helpful"
      : null;

  return (
    <div
      className="mt-2.5"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="rounded-2xl border border-zinc-800 bg-[#070707] overflow-hidden shadow-sm">
        {/* Header */}
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 bg-zinc-900/65 border-b border-zinc-800/80">
          <UserGroupIcon className="w-4 h-4 text-[#f91880] shrink-0 mt-0.5" />
          <p className="text-[13.5px] font-bold text-white leading-tight">
            Readers added context they thought people might want to know
          </p>
        </div>

        {/* Body */}
        <div className="px-3.5 py-3 space-y-2">
          <p className="text-[14px] text-zinc-100 leading-snug whitespace-pre-wrap">
            {note.text}
          </p>
          {note.sourceUrl && (
            <p className="text-[13.5px] text-[#f91880] font-medium truncate">
              {note.sourceLabel || note.sourceUrl}
            </p>
          )}
        </div>

        {/* Rating Bar */}
        <div className="px-3.5 py-2.5 border-t border-zinc-800/90 flex flex-wrap items-center justify-between gap-2">
          {!isRatingOpen ? (
            <>
              <span className="text-[13px] text-zinc-400 font-medium">
                {ratingLabel
                  ? `You rated this note: ${ratingLabel}`
                  : "Do you find this helpful?"}
              </span>
              <button
                type="button"
                onClick={() => setIsRatingOpen(true)}
                className="px-3.5 py-1 rounded-full border border-zinc-600 text-[12.5px] font-bold text-white hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                {ratingLabel ? "Change" : "Rate it"}
              </button>
            </>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    onRate("helpful");
                    setIsRatingOpen(false);
                  }}
                  className={`px-3 py-1 rounded-full text-[12px] font-bold border transition-colors cursor-pointer ${
                    note.rating === "helpful"
                      ? "bg-[#f91880] border-[#f91880] text-white"
                      : "border-zinc-700 text-zinc-200 hover:bg-zinc-800"
                  }`}
                >
                  Helpful
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRate("somewhat");
                    setIsRatingOpen(false);
                  }}
                  className={`px-3 py-1 rounded-full text-[12px] font-bold border transition-colors cursor-pointer ${
                    note.rating === "somewhat"
                      ? "bg-zinc-200 border-zinc-200 text-black"
                      : "border-zinc-700 text-zinc-200 hover:bg-zinc-800"
                  }`}
                >
                  Somewhat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRate("not_helpful");
                    setIsRatingOpen(false);
                  }}
                  className={`px-3 py-1 rounded-full text-[12px] font-bold border transition-colors cursor-pointer ${
                    note.rating === "not_helpful"
                      ? "bg-red-600 border-red-600 text-white"
                      : "border-zinc-700 text-zinc-200 hover:bg-zinc-800"
                  }`}
                >
                  Not helpful
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsRatingOpen(false)}
                className="text-[12px] text-zinc-500 hover:text-zinc-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Caption underneath card matching IMG_3342 */}
      <p className="mt-1.5 px-0.5 text-[11.5px] leading-snug text-zinc-500">
        Context is written by people who use Y, and appears when rated helpful by others.{" "}
        <button
          type="button"
          onClick={() => setShowLearnMore((prev) => !prev)}
          className="text-[#f91880] hover:underline font-medium cursor-pointer"
        >
          Find out more.
        </button>
      </p>
      {showLearnMore && (
        <p className="mt-1 px-0.5 text-[11px] leading-snug text-zinc-400">
          Community Notes help fact-check misleading claims, shade, and chart errors using verified data.
        </p>
      )}
    </div>
  );
};

// Sub-component for the Year End Chart visualization
const resolveUser = (id: string, xUsersList: XUser[] = [], gameState?: any, activeArtist?: any): XUser => {
  if (!id) {
    const entityName = activeArtist?.name || gameState?.group?.name || "Artist";
    const cleanEntity = entityName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    return {
      id: "fallback_fan",
      name: `${entityName} Fan`,
      username: `stan_${cleanEntity}`,
      avatar: "https://i.imgur.com/3Y3j3jQ.png",
      isVerified: false,
    };
  }

  let found = xUsersList.find((u) => u.id === id);
  if (found) return found;

  if (id === "popcrave") {
    return {
      id: "popcrave",
      name: "Pop Crave",
      username: "PopCrave",
      avatar: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSI4IiBmaWxsPSIjMkIzRUREIi8+PHBhdGggZD0iTTI0IDIwaDE2djI0SDI0VjIweiIgZmlsbD0iI0ZGRiIvPjwvc3ZnPg==",
      isVerified: true,
      bio: "Pop culture news & music updates.",
    };
  }
  if (id === "popbase") {
    return {
      id: "popbase",
      name: "Pop Base",
      username: "PopBase",
      avatar: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSI4IiBmaWxsPSIjMTFEQUY1Ii8+PHBhdGggZD0iTTI0IDIwaDE2djI0SDI0VjIweiIgZmlsbD0iI0ZGRiIvPjwvc3ZnPg==",
      isVerified: true,
      bio: "Pop culture news, media & stats.",
    };
  }
  if (id === "chartdata") {
    return {
      id: "chartdata",
      name: "chart data",
      username: "chartdata",
      avatar:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImNoYXJ0RGF0YVJpbmciIHgxPSIxMCUiIHkxPSIwJSIgeDI9IjkwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjRjU5RTBCIiAvPgogICAgICA8c3RvcCBvZmZzZXQ9IjMwJSIgc3RvcC1jb2xvcj0iI0Y0M0Y1RSIgLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8Y2xpcFBhdGggaWQ9ImlubmVyQ2lyY2xlIj4KICAgICAgPGNpcmNsZSBjeD0iMTAwIiBjeT0iMTAwIiByPSI5MSIgLz4KICAgIDwvY2xpcFBhdGg+CiAgPC9kZWZzPgogIAogIDwhLS0gT3V0ZXIgUmluZyB3aXRoIEdyYWRpZW50IC0tPgogIDxjaXJjbGUgY3g9IjEwMCIgY3k9IjEwMCIgcj0iOTQiIHN0cm9rZT0idXJsKCNjaGFydERhdGFSaW5nKSIgc3Ryb2tlLXdpZHRoPSI2LjUiIGZpbGw9IiMwMDAwMDAiIC8+CiAgCiAgPCEtLSBQaWFubyBrZXlzIC8gQ2hhcnQgYmFycyByb3RhdGVkIGJ5IC0yNyBkZWcgLS0+CiAgPGcgY2xpcC1wYXRoPSJ1cmwoI2lubmVyQ2lyY2xlKSI+CiAgICA8ZyB0cmFuc2Zvcm09InJvdGF0ZSgtMjcgMTAwIDEwMCkiPgogICAgICA8IS0tIFJvdyAxICh0b3ApIC0tPgogICAgICA8cmVjdCB4PSI3MCIgeT0iMjIiIHdpZHRoPSI2MCIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgCiAgICAgIDwhLS0gUm93IDIgLS0+CiAgICAgIDxyZWN0IHg9Ii0xMCIgeT0iNDciIHdpZHRoPSIxMDUiIGhlaWdodD0iMjAiIGZpbGw9IiNGRkZGRkYiIC8+CiAgICAgIDxyZWN0IHg9IjEwMSIgeT0iNDciIHdpZHRoPSI2MCIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgCiAgICAgIDwhLS0gUm93IDMgLS0+CiAgICAgIDxyZWN0IHg9Ii0zMCIgeT0iNzIiIHdpZHRoPSI1NSIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgPHJlY3QgeD0iMzEiIHk9IjcyIiB3aWR0aD0iMTI1IiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICAKICAgICAgPCEtLSBSb3cgNCAtLT4KICAgICAgPHJlY3QgeD0iLTIwIiB5PSI5NyIgd2lkdGg9IjEwNSIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgPHJlY3QgeD0iOTEiIHk9Ijk3IiB3aWR0aD0iNjAiIGhlaWdodD0iMjAiIGZpbGw9IiNGRkZGRkYiIC8+CiAgICAgIAogICAgICA8IS0tIFJvdyA1IC0tPgogICAgICA8cmVjdCB4PSItMzAiIHk9IjEyMiIgd2lkdGg9IjY1IiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICA8cmVjdCB4PSI0MSIgeT0iMTIyIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICAKICAgICAgPCEtLSBSb3cgNiAtLT4KICAgICAgPHJlY3QgeD0iLTIwIiB5PSIxNDciIHdpZHRoPSI4NSIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgIDwvZz4KICA8L2c+Cjwvc3ZnPg==",
      isVerified: true,
      bio: "facts & stats",
    };
  }
  if (id === "grammys") {
    return grammysXUser;
  }
  if (id === "dadaawards") {
    return dadaAwardsXUser;
  }
  if (id === "kpopcharts") {
    return kpopChartsXUser;
  }
  if (id === "dionstats") {
    return dionStatsXUser;
  }
  if (id === "usradio") {
    return {
      id: "usradio",
      name: "US Radio Updater",
      username: "USRadioUpdater",
      avatar: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxNiIgZmlsbD0iIzBFNzRFNyIvPjxwYXRoIGQ9Ik0zMiAyMHYyNG0tMTAgLTIwYTE0IDE0IDAgMCAxIDIwIDBtLTE2IDZhOCA4IDAgMCAxIDEyIDAiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
      isVerified: true,
      bio: "Official updates on US Mediabase and Heat radio charts.",
    };
  }
  if (id === "cvmnews") {
    return {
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
  }
  if (id === "spotifysnapshot") {
    return {
      id: "spotifysnapshot",
      name: "Greenify Snapshot",
      username: "SnapshotGreenify",
      avatar:
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#18181b"/><path d="M45.5 41.2c-.6 1-1.9 1.3-2.9.7-7.9-4.8-17.8-5.9-29.5-3.2-1.1.3-2.2-.4-2.5-1.5-.3-1.1.4-2.2 1.5-2.5 12.8-2.9 23.8-1.7 32.7 3.7 1 .6 1.3 1.9.7 2.8zm3.6-8.1c-.8 1.2-2.4 1.6-3.6.8-9-5.5-22.8-7.1-33.4-3.9-1.4.4-2.8-.4-3.2-1.7-.4-1.4.4-2.8 1.7-3.2 12.2-3.7 27.4-1.9 37.8 4.4 1.1.8 1.5 2.4.7 3.6zm.3-8.4c-10.8-6.4-28.7-7-39-3.9-1.6.5-3.4-.4-3.9-2.1-.5-1.6.4-3.4 2.1-3.9 11.9-3.6 31.6-2.9 44 4.5 1.5.9 2 2.8 1.1 4.3-.9 1.4-2.8 1.9-4.3 1.1z" fill="#1DB954"/></svg>'
        ),
      isVerified: true,
      bio: "Real-time Greenify numbers for your favorite artists.",
      followersCount: 1100000,
      followingCount: 0,
    };
  }

  if (gameState?.artistsData) {
    for (const aData of Object.values(gameState.artistsData) as any[]) {
      if (aData?.xUsers) {
        found = aData.xUsers.find((u: XUser) => u.id === id);
        if (found) return found;
      }
    }
  }

  const entityName = activeArtist?.name || gameState?.group?.name || "Artist";
  const cleanEntity = entityName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

  if (id.startsWith("charts_")) {
    const mId = id.replace("charts_", "");
    const member = gameState?.group?.members?.find((m: any) => m.id === mId);
    const mName = member ? member.name : entityName;
    const mTag = mName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    return {
      id,
      name: `${mName} Charts`,
      username: `${mTag}charts`,
      avatar: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIzMiIgZmlsbD0iIzFEQTFGMiIvPjxyZWN0IHg9IjE2IiB5PSIzMiIgd2lkdGg9IjgiIGhlaWdodD0iMTYiIGZpbGw9IndoaXRlIi8+PHJlY3QgeD0iMjgiIHk9IjI0IiB3aWR0aD0iOCIgaGVpZHRoPSIyNCIgZmlsbD0id2hpdGUiLz48cmVjdCB4PSI0MCIgeT0iMTYiIHdpZHRoPSI4IiBoZWlnaHQ9IjMyIiBmaWxsPSJ3aGl0ZSIvPjwvc3ZnPg==",
      isVerified: false,
    };
  }

  if (id.startsWith("addiction_fan_")) {
    const mId = id.replace("addiction_fan_", "");
    const member = gameState?.group?.members?.find((m: any) => m.id === mId);
    const mName = member ? member.name : entityName;
    const mTag = mName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    return {
      id,
      name: `addiction to ${mName}`,
      username: `addiction${mTag}`,
      avatar: member?.image || activeArtist?.image || "https://i.imgur.com/3Y3j3jQ.png",
      isVerified: false,
    };
  }

  if (id.startsWith("stats_")) {
    const mId = id.replace("stats_", "");
    const member = gameState?.group?.members?.find((m: any) => m.id === mId);
    const mName = member ? member.name : entityName;
    const mTag = mName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    return {
      id,
      name: `${mName} Stats`,
      username: `${mTag}stats`,
      avatar: "https://i.imgur.com/3Y3j3jQ.png",
      isVerified: false,
    };
  }

  if (id.includes("fan") || id.includes("stan") || id.startsWith("fan_") || id.startsWith("hater_")) {
    const cleanId = id.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    return {
      id,
      name: `${entityName} Fan`,
      username: `stan_${cleanEntity}_${cleanId.slice(-3) || "1"}`,
      avatar: "https://i.imgur.com/3Y3j3jQ.png",
      isVerified: false,
    };
  }

  return {
    id,
    name: `${entityName} Fan`,
    username: `stan_${cleanEntity}`,
    avatar: "https://i.imgur.com/3Y3j3jQ.png",
    isVerified: false,
  };
};

const YearEndChart: React.FC<{ dataString: string }> = ({ dataString }) => {
  try {
    const data = JSON.parse(dataString.replace("chart:", ""));
    const { year, items } = data as {
      year: number;
      items: { title: string; artist: string; cover: string; units: string }[];
    };

    // Find max units for scaling (parse '4.2M' or '500K' back to rough numbers if possible, or just linear scale since it's sorted)
    // Since items are sorted, index 0 is max. We'll just use relative height.

    return (
      <div className="w-full bg-white text-black rounded-xl overflow-hidden border border-zinc-300 mt-2 font-sans">
        <div className="p-4 bg-gradient-to-b from-blue-50 to-white relative min-h-[350px] flex flex-col">
          {/* Header */}
          <div className="text-center mb-6 z-10">
            <h2 className="text-2xl font-black uppercase tracking-tighter">
              Best Selling Albums
            </h2>
            <div className="bg-black text-white px-3 py-0.5 text-sm font-bold inline-block transform -skew-x-12">
              <span className="block transform skew-x-12">OF {year}</span>
            </div>
          </div>

          {/* Chart Area */}
          <div className="flex-grow flex items-end justify-center gap-1 sm:gap-2 px-2 pb-8 relative z-10">
            {items.map((item, index) => {
              // Calculate height: logarithmic decay for visual appeal or linear based on index
              // Visual reference has #1 very tall, others stepping down.
              // Let's fake a nice curve.
              const heightPercentage = 100 - index * 10; // 100, 90, 80...
              const minHeight = 30;
              const finalHeight = Math.max(minHeight, heightPercentage);
              const zIndex = 10 - index;

              return (
                <div
                  key={index}
                  className="flex flex-col items-center group relative"
                  style={{ width: "12%", zIndex }}
                >
                  {/* Units Label (Floating) */}
                  <div className="absolute -top-6 text-[10px] sm:text-xs font-bold text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-white px-1 rounded shadow-sm">
                    {item.units}
                  </div>

                  {/* Bar */}
                  <div
                    className="w-full bg-gradient-to-b from-zinc-100 to-zinc-200 shadow-lg border border-zinc-300 rounded-t-lg relative overflow-hidden transition-all duration-500 ease-out hover:scale-105 origin-bottom"
                    style={{ height: `${finalHeight * 2.5}px` }}
                  >
                    {/* Rank Number */}
                    <div className="absolute bottom-1 w-full text-center text-2xl sm:text-4xl font-black text-zinc-300/50 select-none">
                      {index + 1}
                    </div>

                    {/* Image */}
                    <div className="p-1">
                      <img
                        src={item.cover}
                        alt={item.title}
                        className="w-full aspect-square object-cover rounded-md shadow-sm border border-zinc-200"
                      />
                    </div>
                  </div>

                  {/* Metadata below bar */}
                  <div className="mt-2 text-center w-full">
                    <p className="font-bold text-[9px] sm:text-[10px] leading-tight truncate px-0.5 text-black">
                      {item.artist}
                    </p>
                    <p className="text-[8px] sm:text-[9px] text-zinc-500 truncate px-0.5">
                      {item.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Watermark */}
          <div className="absolute bottom-2 right-3 flex items-center gap-1 opacity-50">
            <span className="text-[10px] font-bold tracking-widest text-zinc-400">
              @Red Mic
            </span>
          </div>
        </div>
      </div>
    );
  } catch (e) {
    return (
      <div className="bg-red-100 text-red-500 p-2 rounded text-xs">
        Error loading chart data.
      </div>
    );
  }
};

const renderContentWithHighlights = (text: string) => {
    return text.split(/(\*\*[^*]+\*\*|\$[a-zA-Z0-9]+|@[a-zA-Z0-9_]+|#[a-zA-Z0-9_]+)/g).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={i} className="font-bold text-white">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('$')) {
            return <span key={i} className="text-purple-500 font-semibold">{part}</span>;
        }
        if (part.startsWith('@') || part.startsWith('#')) {
            return <span key={i} className="text-[#1D9BF0]">{part}</span>;
        }
        return part;
    });
};

const MIN_AD_IMPRESSIONS = 100_000;
const MAX_AD_IMPRESSIONS = 100_000_000;
const AD_COST_PER_100M_WEEK = 750_000;

const calculateAdBudget = (impressions: number, durationWeeks: number) => {
  const safeWeeks = Math.max(1, Math.min(4, Math.round(durationWeeks)));
  const safeImp = Math.max(MIN_AD_IMPRESSIONS, Math.min(MAX_AD_IMPRESSIONS, Math.round(impressions)));
  return Math.round((safeImp / MAX_AD_IMPRESSIONS) * AD_COST_PER_100M_WEEK * safeWeeks);
};

const calculateImpressionsFromBudget = (budget: number, durationWeeks: number) => {
  const safeWeeks = Math.max(1, Math.min(4, Math.round(durationWeeks)));
  const imp = Math.round((budget / (AD_COST_PER_100M_WEEK * safeWeeks)) * MAX_AD_IMPRESSIONS);
  return Math.max(MIN_AD_IMPRESSIONS, Math.min(MAX_AD_IMPRESSIONS, imp));
};

const impressionsToSlider = (impressions: number) => {
  const clamped = Math.max(MIN_AD_IMPRESSIONS, Math.min(MAX_AD_IMPRESSIONS, impressions));
  return Math.round(((Math.log10(clamped) - 5) / 3) * 1000);
};

const sliderToImpressions = (sliderVal: number) => {
  const raw = Math.pow(10, 5 + (sliderVal / 1000) * 3);
  if (raw >= 10_000_000) return Math.min(MAX_AD_IMPRESSIONS, Math.round(raw / 1_000_000) * 1_000_000);
  if (raw >= 1_000_000) return Math.round(raw / 100_000) * 100_000;
  return Math.max(MIN_AD_IMPRESSIONS, Math.round(raw / 10_000) * 10_000);
};

interface AdConfiguratorProps {
  impressions: number;
  setImpressions: (val: number) => void;
  durationWeeks: number;
  setDurationWeeks: (val: number) => void;
  targetType: "none" | "song" | "album";
  setTargetType: (val: "none" | "song" | "album") => void;
  targetSongId: string;
  setTargetSongId: (val: string) => void;
  targetAlbumId: string;
  setTargetAlbumId: (val: string) => void;
  releasedSongs: { id: string; title: string }[];
  unreleasedAlbums: { id: string; title: string; type: string; status: string }[];
  artistMoney: number;
}

const AdCampaignConfigurator: React.FC<AdConfiguratorProps> = ({
  impressions,
  setImpressions,
  durationWeeks,
  setDurationWeeks,
  targetType,
  setTargetType,
  targetSongId,
  setTargetSongId,
  targetAlbumId,
  setTargetAlbumId,
  releasedSongs,
  unreleasedAlbums,
  artistMoney,
}) => {
  const adBudget = calculateAdBudget(impressions, durationWeeks);
  const minBudget = calculateAdBudget(MIN_AD_IMPRESSIONS, durationWeeks);
  const maxBudget = calculateAdBudget(MAX_AD_IMPRESSIONS, durationWeeks);
  const [budgetInput, setBudgetInput] = useState<string>(String(adBudget));

  useEffect(() => {
    setBudgetInput(String(adBudget));
  }, [adBudget]);

  const canAfford = artistMoney >= adBudget;
  const presetImpressions = [100_000, 500_000, 1_000_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000, 100_000_000];

  return (
    <div className="mt-2 p-3 rounded-xl bg-zinc-900/90 border border-sky-500/40 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">
            AD
          </span>
          <span className="text-xs font-bold text-white">Promoted Ad Campaign</span>
        </div>
        <span className="text-[11px] text-zinc-400">100M views = $750K / 1 wk</span>
      </div>

      {/* Duration (1-4 Weeks) */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-zinc-400 font-medium">Duration</span>
          <span className="text-white font-semibold">{durationWeeks} {durationWeeks === 1 ? "Week" : "Weeks"} (1-4 wks)</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((wk) => (
            <button
              key={wk}
              type="button"
              onClick={() => setDurationWeeks(wk)}
              className={`py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                durationWeeks === wk
                  ? "bg-sky-500 text-white border-sky-400"
                  : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700"
              }`}
            >
              {wk}W
            </button>
          ))}
        </div>
      </div>

      {/* Estimated Impressions (100K - 100M) */}
      <div>
        <div className="flex justify-between items-center text-xs mb-1">
          <span className="text-zinc-400 font-medium">Estimated Impressions (Views)</span>
          <span className="text-sky-400 font-bold">{formatNumber(impressions)} views</span>
        </div>
        <input
          type="range"
          min={0}
          max={1000}
          value={impressionsToSlider(impressions)}
          onChange={(e) => setImpressions(sliderToImpressions(Number(e.target.value)))}
          className="w-full accent-sky-500 cursor-pointer"
        />
        <div className="flex flex-wrap gap-1 mt-1.5">
          {presetImpressions.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setImpressions(val)}
              className={`px-2 py-0.5 text-[10px] font-semibold rounded border transition-colors ${
                impressions === val
                  ? "bg-sky-500/20 text-sky-300 border-sky-500"
                  : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-white"
              }`}
            >
              {formatNumber(val)}
            </button>
          ))}
        </div>
      </div>

      {/* Ad Budget */}
      <div>
        <div className="flex justify-between items-center text-xs mb-1">
          <span className="text-zinc-400 font-medium">Ad Budget</span>
          <span className={`font-semibold ${canAfford ? "text-zinc-400" : "text-red-400"}`}>
            Balance: ${formatNumber(artistMoney)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm font-bold">$</span>
            <input
              type="number"
              min={minBudget}
              max={maxBudget}
              value={budgetInput}
              onChange={(e) => {
                setBudgetInput(e.target.value);
                const parsed = Number(e.target.value);
                if (!Number.isNaN(parsed) && parsed > 0) {
                  setImpressions(calculateImpressionsFromBudget(parsed, durationWeeks));
                }
              }}
              onBlur={() => setBudgetInput(String(adBudget))}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-7 pr-3 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-sky-500"
            />
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-white">${adBudget.toLocaleString()}</div>
            <div className="text-[10px] text-zinc-500">
              ~{formatNumber(Math.round(impressions / durationWeeks))}/wk
            </div>
          </div>
        </div>
        {!canAfford && (
          <p className="text-[11px] text-red-400 mt-1">
            Insufficient funds for this ad budget.
          </p>
        )}
      </div>

      {/* Promote Music Target */}
      <div>
        <div className="text-xs text-zinc-400 font-medium mb-1.5">Promote Release (Optional)</div>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setTargetType("none")}
            className={`py-1.5 px-2 text-[11px] font-semibold rounded-lg border transition-colors ${
              targetType === "none"
                ? "bg-zinc-700 text-white border-zinc-500"
                : "bg-zinc-800/70 text-zinc-400 border-zinc-700/70 hover:text-white"
            }`}
          >
            Post Only
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetType("song");
              if (!targetSongId && releasedSongs.length > 0) {
                setTargetSongId(releasedSongs[0].id);
              }
            }}
            disabled={releasedSongs.length === 0}
            className={`py-1.5 px-2 text-[11px] font-semibold rounded-lg border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              targetType === "song"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                : "bg-zinc-800/70 text-zinc-400 border-zinc-700/70 hover:text-white"
            }`}
          >
            Song
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetType("album");
              if (!targetAlbumId && unreleasedAlbums.length > 0) {
                setTargetAlbumId(unreleasedAlbums[0].id);
              }
            }}
            disabled={unreleasedAlbums.length === 0}
            className={`py-1.5 px-2 text-[11px] font-semibold rounded-lg border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              targetType === "album"
                ? "bg-sky-500/20 text-sky-300 border-sky-500"
                : "bg-zinc-800/70 text-zinc-400 border-zinc-700/70 hover:text-white"
            }`}
          >
            Unreleased Album
          </button>
        </div>

        {targetType === "song" && releasedSongs.length > 0 && (
          <div className="mt-2 space-y-1">
            <select
              value={targetSongId}
              onChange={(e) => setTargetSongId(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {releasedSongs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-emerald-400">
              Gives a small boost in streams while the ad is running and active.
            </p>
          </div>
        )}

        {targetType === "album" && unreleasedAlbums.length > 0 && (
          <div className="mt-2 space-y-1">
            <select
              value={targetAlbumId}
              onChange={(e) => setTargetAlbumId(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              {unreleasedAlbums.map((alb) => (
                <option key={alb.id} value={alb.id}>
                  {alb.title} ({alb.type})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-sky-400">
              Boosts album pre-orders and pre-saves while the ad is running and active.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const PromoteXPostModal: React.FC<{
  post: XPost;
  onClose: () => void;
}> = ({ post, onClose }) => {
  const { dispatch, activeArtistData } = useGame();
  const [impressions, setImpressions] = useState(1_000_000);
  const [durationWeeks, setDurationWeeks] = useState(1);
  const [targetType, setTargetType] = useState<"none" | "song" | "album">("none");
  const [targetSongId, setTargetSongId] = useState("");
  const [targetAlbumId, setTargetAlbumId] = useState("");

  const releasedSongs = useMemo(() => {
    return (activeArtistData?.songs || [])
      .filter((s) => s.isReleased && !s.isTakenDown)
      .map((s) => ({ id: s.id, title: s.title }));
  }, [activeArtistData]);

  const unreleasedAlbums = useMemo(() => {
    return (activeArtistData?.labelSubmissions || [])
      .filter((sub) => sub.status !== "rejected" && sub.release?.type !== "Single")
      .map((sub) => ({
        id: sub.id,
        title: sub.release.title,
        type: sub.release.type,
        status: sub.status,
      }));
  }, [activeArtistData]);

  const adBudget = calculateAdBudget(impressions, durationWeeks);
  const artistMoney = activeArtistData?.money || 0;
  const canAfford = artistMoney >= adBudget;

  const handleLaunch = () => {
    if (!canAfford) return;
    let targetTitle: string | undefined = undefined;
    if (targetType === "song") {
      const s = releasedSongs.find((x) => x.id === targetSongId);
      targetTitle = s?.title;
    } else if (targetType === "album") {
      const a = unreleasedAlbums.find((x) => x.id === targetAlbumId);
      targetTitle = a?.title;
    }
    dispatch({
      type: "PROMOTE_X_POST",
      payload: {
        postId: post.id,
        budget: adBudget,
        targetImpressions: impressions,
        durationWeeks,
        targetType,
        targetSongId: targetType === "song" ? targetSongId : undefined,
        targetAlbumId: targetType === "album" ? targetAlbumId : undefined,
        targetTitle,
      },
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 z-50 flex justify-center items-start pt-12 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-black border border-zinc-800 rounded-2xl w-full max-w-lg p-4 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h3 className="text-base font-bold text-white">Promote Post as Ad</h3>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-sm font-semibold px-2 py-1 rounded hover:bg-zinc-800"
          >
            Cancel
          </button>
        </div>

        <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-300 line-clamp-3">
          {post.content || "(Media post)"}
        </div>

        <AdCampaignConfigurator
          impressions={impressions}
          setImpressions={setImpressions}
          durationWeeks={durationWeeks}
          setDurationWeeks={setDurationWeeks}
          targetType={targetType}
          setTargetType={setTargetType}
          targetSongId={targetSongId}
          setTargetSongId={setTargetSongId}
          targetAlbumId={targetAlbumId}
          setTargetAlbumId={setTargetAlbumId}
          releasedSongs={releasedSongs}
          unreleasedAlbums={unreleasedAlbums}
          artistMoney={artistMoney}
        />

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={handleLaunch}
            disabled={!canAfford}
            className="bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm px-5 py-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Launch Ad (${adBudget.toLocaleString()})
          </button>
        </div>
      </div>
    </div>
  );
};

export const Post: React.FC<{
  post: XPost;
  author: XUser | undefined;
  onQuote?: (post: XPost) => void;
  onQuoteHold?: (post: XPost) => void;
}> = ({ post, author, onQuote, onQuoteHold }) => {
  const { dispatch, activeArtistData, gameState, activeArtist } = useGame();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentImage, setCommentImage] = useState<string | null>(null);
  const [showPostMenu, setShowPostMenu] = useState(false);
  const [showRepostMenu, setShowRepostMenu] = useState(false);
  const [showPromoteModal, setShowPromoteModal] = useState(false);

  const isSuspended =
    activeArtistData?.xSuspensionStatus?.isSuspended &&
    activeArtistData.xSuspensionStatus.accountId ===
      (activeArtistData.selectedPlayerXUserId ||
        activeArtistData.xUsers.find((u) => u.isPlayer)?.id);

  const timeAgo = (postDate?: { week: number; year: number; day?: number }) => {
    if (!postDate) return "";
    const day = postDate.day || 1;
    const d = getDateFromGameWeek(postDate.year, postDate.week, day);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleViewProfile = () => {
    if (!author) return;
    if (
      author.isPlayer ||
      (!author.id.startsWith("hater_") &&
        !["popbase", "chartdata", "spotifysnapshot", "golden_globes"].includes(author.id))
    ) {
      dispatch({ type: "VIEW_X_PROFILE", payload: author.id });
    }
  };

  const handleReply = () => {
    if (!commentText && !commentImage) return;
    const playerUser = activeArtistData?.selectedPlayerXUserId
      ? activeArtistData.xUsers.find(
          (u) => u.id === activeArtistData.selectedPlayerXUserId,
        )
      : activeArtistData?.xUsers.find((u) => u.isPlayer);
    if (!playerUser) return;

    dispatch({
      type: "POST_ON_X",
      payload: {
        content: commentText,
        image: commentImage || undefined,
        postType: "normal",
        targetId: post.id, // Using quote functionality but maybe better logic later
      },
    });
    // Note: For a true reply, we would add to post.comments instead.
    // We'll update GameContext to handle `targetId` as a comment reply if needed,
    // or just let 'POST_ON_X' update it. Let's do a direct comment push for now to make it instant:
    if (activeArtistData) {
      dispatch({
        type: "REPLY_TO_X_POST",
        payload: {
          postId: post.id,
          content: commentText,
          image: commentImage || undefined,
          authorId: playerUser.id,
        },
      });
      setCommentText("");
      setCommentImage(null);
    }
  };

  const displayComments = React.useMemo(() => {
    if (post.comments && post.comments.length > 0) return post.comments;

    const count = Math.floor((post.likes * 0.05 + 1) % 4) + 1;
    const generated: import("../types").XComment[] = [];
    let seed = post.id
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };
    const pickRandom = <T,>(arr: T[]): T =>
      arr[Math.floor(random() * arr.length)];

    const allUsers = activeArtistData?.xUsers || [];
    const potentialAuthors = allUsers.filter(
      (u) => u.id.includes("fan") || u.id.includes("hater"),
    );
    if (potentialAuthors.length === 0) return [];

    for (let i = 0; i < count; i++) {
      const commentAuthor = pickRandom(potentialAuthors);
      const isHater = commentAuthor.id.includes("hater");
      let content = "";
      let gif: string | undefined = undefined;

      const postText = post.content.toLowerCase();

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
        else if (postText.includes("taelure") || postText.includes("taylor")) mentionedArtist = "Taelure Swif";
        else if (postText.includes("areana") || postText.includes("ariana") || postText.includes("ari"))
          mentionedArtist = "Areana Granday";
        else if (postText.includes("bilee") || postText.includes("billie")) mentionedArtist = "Bilee Eylish";
        else if (postText.includes("ise spyce") || postText.includes("ice spice") || postText.includes("ice"))
          mentionedArtist = "Ise Spyce";
        else if (postText.includes("floh mili") || postText.includes("flo milli")) mentionedArtist = "Floh Mili";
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
        const stanPhrases = [
          `${mentionedArtist.toLowerCase()} ended u mind u`,
          `don't play with ${mentionedArtist.toLowerCase()}`,
          `${mentionedArtist.toLowerCase()} is mother`,
          `we love ${mentionedArtist.toLowerCase()}`,
          `${mentionedArtist.toLowerCase()} >>>>`,
          `stan ${mentionedArtist.toLowerCase()}`,
          `${mentionedArtist.toLowerCase()} cleared`,
          `leave ${mentionedArtist.toLowerCase()} alone`,
        ];
        content = pickRandom(stanPhrases);
        if (Math.random() > 0.3) gif = pickRandom(gifs);
      } else if (isHater) {
        content = pickRandom([
          `flop`,
          `we don't care`,
          `L`,
          `ratio`,
          `literally who asked`,
          `pack it up`,
          `retire`,
        ]);
        if (random() > 0.7)
          gif = pickRandom([
            "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/xJw4d7AWwfFhofbh1A/giphy.gif",
            "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/9AtVphARiYAh9IJ6kF/giphy.gif",
            "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/QqxeXW5KNaDIphwQ2y/giphy.gif",
            "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/DHyBGsJDHLySO2NCV5/giphy.gif",
            "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3dWhlOGQ1ZjM4YnptcndqdGRkYzdkMXVjMzV6MHhhZjRrbXJ5bzJtYyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/Qcdmgy6lDnBxIKHDK7/giphy.gif",
          ]);
      } else {
        content = pickRandom([
          `omg exactly!!`,
          `spilled`,
          `ATE`,
          `mother`,
          `so true`,
          `screaming`,
          `period`,
        ]);
        if (random() > 0.7)
          gif = pickRandom([
            "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/PhmLpPVdZu69KCLp2m/giphy.gif",
            "https://media1.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ehcOA2WtivMSBmZaH2/giphy.gif",
            "https://media4.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/iH8zxeDtg7kftgGkjE/giphy.gif",
            "https://media2.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/FZUEj5vJn1bMM9Xp6I/giphy.gif",
            "https://media0.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/YNOy0YQR8P45ejaiaE/giphy.gif",
            "https://media3.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3aDlvaTZzNzZ1cTI0aGg5a2dha282MzlmeDl5dGs0enZncHYycm1pdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/anmCO7MaRD6QunWAYj/giphy.gif",
          ]);
      }

      if (activeArtistData) {
        const smartReplies = getSmartCommentTemplates(activeArtistData, isHater);
        if (smartReplies.length > 0 && random() < 0.6) {
          content = pickRandom(smartReplies);
        }
      }
      generated.push({
        id: `fake-${post.id}-${i}`,
        authorId: commentAuthor.id,
        content,
        gif,
        likes: Math.floor(random() * 500),
        comments: 0,
        date: post.date,
      });
    }
    return generated;
  }, [post.id, post.comments, activeArtistData?.xUsers, post.likes, post.date]);

  const isChartPost = post.image && post.image.startsWith("chart:");
  const isSnapshotPost = post.image && post.image.startsWith("snapshot:");
  const isLeaderboardPost = post.image && post.image.startsWith("leaderboard:");
  const isFycPost = post.image && post.image.startsWith("fyc:");
  const isGrammyWinnerPost = post.image && post.image.startsWith("grammyWinner:");
  const isTmzPost = author?.id === "tmz";

  const partnerOrChildDualImage = useMemo(() => {
    if (isTmzPost || post.newsGraphic || post.popBaseAlbumCard) return null;
    if (post.image3 || (post.images && post.images.length > 2)) return null;
    if (post.image && post.image2) {
      return { img1: post.image, img2: post.image2 };
    }
    if (!activeArtistData) return null;
    const contentLower = (post.content || "").toLowerCase();
    const playerImg =
      activeArtist?.image ||
      getMediaUrl(activeArtistData.artistImages?.[0]) ||
      getArtistColorAvatar(activeArtist?.name || "Artist");

    // 1. Check kids
    const kids = activeArtistData.kids || [];
    for (const kid of kids) {
      const kidName = (kid.name || "").toLowerCase();
      const isKidMentioned =
        (kidName && contentLower.includes(kidName)) ||
        (contentLower.includes("child") &&
          (contentLower.includes("birthday") ||
            contentLower.includes("baby") ||
            contentLower.includes("rare public appearance") ||
            contentLower.includes("dedicated") ||
            contentLower.includes("mini icon") ||
            contentLower.includes("spared no expense")));

      if (isKidMentioned) {
        const kidImg =
          kid.photoUrl ||
          kid.image ||
          (post.image && !post.image.startsWith("chart:") && !post.image.startsWith("snapshot:") && !post.image.startsWith("fyc:")
            ? post.image
            : "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=500&h=500&fit=crop");
        return {
          img1: kidImg,
          img2: playerImg,
        };
      }
    }

    // 2. Check partner
    const relationships = activeArtistData.relationships || [];
    for (const rel of relationships) {
      const partnerName = (rel.partnerName || "").toLowerCase();
      const isPartnerMentioned =
        (partnerName && contentLower.includes(partnerName)) ||
        ((contentLower.includes("dating") ||
          contentLower.includes("engaged") ||
          contentLower.includes("wedding") ||
          contentLower.includes("married") ||
          contentLower.includes("anniversary") ||
          contentLower.includes("duet") ||
          contentLower.includes("soulmate") ||
          contentLower.includes("expecting a baby with")) &&
          (rel.status === "dating" || rel.status === "engaged" || rel.status === "married"));

      if (isPartnerMentioned) {
        const partnerImg =
          rel.image ||
          getArtistImage(rel.partnerName) ||
          (post.image && !post.image.startsWith("chart:") && !post.image.startsWith("snapshot:") && !post.image.startsWith("fyc:")
            ? post.image
            : getArtistColorAvatar(rel.partnerName || "Partner"));
        return {
          img1: partnerImg,
          img2: playerImg,
        };
      }
    }

    return null;
  }, [post.content, post.image, post.image2, post.newsGraphic, isTmzPost, activeArtistData, activeArtist]);

  if (!author) return null;

  const playerUser = activeArtistData?.selectedPlayerXUserId
    ? activeArtistData.xUsers.find((u) => u.id === activeArtistData.selectedPlayerXUserId)
    : activeArtistData?.xUsers.find((u) => u.isPlayer);
  const isPlayerPost = playerUser ? post.authorId === playerUser.id : false;
  const isRepostedByPlayer = activeArtistData?.xPosts.some(
    (p) => p.isRepost && p.repostedBy === playerUser?.id && (p.originalPost?.id === post.id || p.id === post.id)
  );

  return (
    <div className="border-b border-zinc-700/70 relative">
      {post.isRepost && (
        <div className="flex items-center gap-2 text-zinc-500 text-xs font-bold pl-12 pt-2.5 pb-0.5">
          <RetweetIcon className="w-3.5 h-3.5 text-zinc-500" />
          <span>{post.repostedBy ? resolveUser(post.repostedBy, activeArtistData?.xUsers || [], gameState, activeArtist).name : "You"} reposted</span>
        </div>
      )}
      {post.isPinned && (
        <div className="flex items-center gap-1.5 text-zinc-500 text-xs font-bold pl-12 pt-2.5 pb-0.5">
          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>
          <span>Pinned</span>
        </div>
      )}
      <div className="flex gap-3 p-3 pt-2">
        <button onClick={handleViewProfile}>
          <img
            src={author.avatar}
            alt={author.name}
            className="w-10 h-10 rounded-full flex-shrink-0 object-cover"
          />
        </button>
        <div className="w-full min-w-0">
          {" "}
          {/* min-w-0 ensures flex child shrinks properly */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 min-w-0 truncate">
              <button
                onClick={handleViewProfile}
                className="font-bold hover:underline cursor-pointer truncate"
              >
                {author.name}
              </button>
              <UserVerifiedBadge
                isVerified={author.isVerified}
                className="w-4 h-4 flex-shrink-0"
              />
              <span className="text-zinc-500 truncate">@{author.username}</span>
              <span className="text-zinc-500 flex-shrink-0">·</span>
              <span className="text-zinc-500 hover:underline cursor-pointer flex-shrink-0">
                {timeAgo(post.date)}
              </span>
            </div>
            {(author.isFanAccount || author.id.startsWith("charts_") || author.id.startsWith("stats_fan")) && (
              <div className="flex items-center gap-1 text-xs text-zinc-500 -mt-0.5 mb-0.5">
                <span>🎭</span>
                <span>Fan account</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 flex-shrink-0 ml-1">
              {post.isSponsoredAd && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded bg-zinc-800 text-zinc-200 border border-zinc-700">
                  AD
                </span>
              )}
              {isPlayerPost && (
                <div className="relative flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowPostMenu(!showPostMenu);
                    }}
                    className="text-zinc-500 hover:text-white p-1 rounded-full hover:bg-zinc-800 transition-colors"
                    title="More"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
                  </button>
                  {showPostMenu && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-6 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-1 z-40 text-sm font-medium"
                    >
                      {(!post.isSponsoredAd || (post.adCampaign && post.adCampaign.remainingWeeks <= 0)) && (
                        <button
                          onClick={() => {
                            setShowPostMenu(false);
                            setShowPromoteModal(true);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-zinc-800 flex items-center gap-2 text-sky-400"
                        >
                          <span className="text-[10px] font-bold px-1 py-0.5 rounded bg-sky-500/20 border border-sky-500/40">AD</span>
                          <span>Promote post</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          dispatch({ type: post.isPinned ? "UNPIN_X_POST" : "PIN_X_POST", payload: { postId: post.id } });
                          setShowPostMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-800 flex items-center gap-2 text-white"
                      >
                        <svg className="w-4 h-4 fill-current text-zinc-400" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>
                        <span>{post.isPinned ? "Unpin from profile" : "Pin to your profile"}</span>
                      </button>
                      <button
                        onClick={() => {
                          dispatch({ type: "TOGGLE_HIGHLIGHT_X_POST", payload: { postId: post.id } });
                          setShowPostMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-800 flex items-center gap-2 text-white"
                      >
                        <span className="text-zinc-400">✨</span>
                        <span>{post.isHighlight ? "Remove from Highlights" : "Add to Highlights"}</span>
                      </button>
                      <button
                        onClick={() => {
                          dispatch({ type: "DELETE_X_POST", payload: { postId: post.id } });
                          setShowPostMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-800 flex items-center gap-2 text-red-500 border-t border-zinc-800/80"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                        <span>Delete post</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="text-white whitespace-pre-wrap break-words mt-1">
            {post.authorId === "chartdata" &&
            post.content.includes("career first-week sales") ? (
              post.content.split("\n").map((line, lineIdx) => {
                const salesMatch = line.match(/^([\d,]+)\s-\s(.+)$/);
                if (salesMatch) {
                  return (
                    <div key={lineIdx} className="leading-snug">
                      <span className="font-bold italic">{salesMatch[1]}</span>
                      <span> - {salesMatch[2]}</span>
                    </div>
                  );
                }
                return (
                  <div key={lineIdx} className={lineIdx === 0 ? "mb-2" : ""}>
                    {line}
                  </div>
                );
              })
            ) : (
              renderContentWithHighlights(post.content)
            )}
          </div>

        {post.spotifySnapshotAlbums && post.spotifySnapshotAlbums.length > 0 && (
          <div className="bg-[#9bb2b9] rounded-xl overflow-hidden mt-3 shadow-md border border-white/10 text-white font-sans flex flex-col sm:flex-row">
            {/* Left Column - #1 */}
            <div className="w-full sm:w-[45%] p-4 flex flex-col relative bg-[#91a8af] justify-between">
              <div>
                <div className="font-bold text-lg sm:text-xl uppercase mb-4 tracking-tight drop-shadow-md">
                  {(gameState?.spotifySnapshotTimeframe === "daily" || gameState?.timeMode === "daily") ? "Daily Top Albums" : "Weekly Top Albums"}
                </div>
                <img src={post.spotifySnapshotAlbums[0].coverArt} alt={post.spotifySnapshotAlbums[0].title} className="w-[80%] mx-auto aspect-square object-cover mb-4 shadow-[0_10px_20px_rgba(0,0,0,0.3)] rounded-sm" />
                <div className="flex flex-col items-center">
                   <div className="bg-[#a8bcc3] text-white font-bold px-4 py-1 text-lg mb-2 shadow-sm rounded-sm">#1</div>
                   <div className="text-center font-bold text-xl mb-3 leading-tight drop-shadow-sm px-2">{post.spotifySnapshotAlbums[0].title}</div>
                   <div className="bg-[#a8bcc3] w-full text-center py-2 font-bold text-xl mb-3 rounded-sm shadow-sm">
                     {(() => {
                       const isDailySnapshot = gameState?.spotifySnapshotTimeframe === "daily" || gameState?.timeMode === "daily";
                       const streamVal = isDailySnapshot
                         ? (post.spotifySnapshotAlbums[0].dailyStreams !== undefined
                             ? post.spotifySnapshotAlbums[0].dailyStreams
                             : Math.round((post.spotifySnapshotAlbums[0].streams || 0) / 7))
                         : post.spotifySnapshotAlbums[0].streams;
                       return streamVal > 0 ? `+${streamVal.toLocaleString()}` : '0';
                     })()}
                   </div>
                   <div className="text-center font-bold text-lg drop-shadow-sm">{post.spotifySnapshotAlbums[0].percentChange > 0 ? `+${post.spotifySnapshotAlbums[0].percentChange}%` : `${post.spotifySnapshotAlbums[0].percentChange}%`}</div>
                </div>
              </div>
              
              <div className="mt-8 flex items-end justify-between opacity-90 pb-2">
                <div>
                  <div className="flex items-center gap-1 font-bold text-sm"><svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.54.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.239.54-.959.72-1.56.3z"/></svg> GreenifySnapshot</div>
                  <div className="text-[10px]">Layout by: @socasuallygay</div>
                </div>
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M21 2v10h-2V4.414L3.414 20 2 18.586 17.586 4H8V2h13z"/></svg>
              </div>
            </div>
            
            {/* Right Column - #2 to #15 */}
            <div className="w-full sm:w-[55%] p-3 sm:p-4 flex flex-col justify-between">
              <div className="text-right font-bold text-lg mb-4 drop-shadow-sm">{timeAgo(post.date)}</div>
              <div className="space-y-[6px]">
                {post.spotifySnapshotAlbums.slice(1).map((album, idx) => {
                  const rank = album.rank;
                  const isUp = typeof album.move === 'string' && album.move.startsWith('+');
                  const isDown = typeof album.move === 'string' && album.move.startsWith('-') && album.move !== '-';
                  return (
                    <div key={rank} className="flex items-center gap-2">
                      <div className="w-7 sm:w-8 flex justify-center flex-shrink-0">
                         {isUp && <span className="bg-[#78b368] text-white text-[10px] sm:text-xs font-bold px-1 py-0.5 rounded-sm shadow-sm">{album.move}</span>}
                         {isDown && <span className="bg-[#e43838] text-white text-[10px] sm:text-xs font-bold px-1 py-0.5 rounded-sm shadow-sm">{album.move}</span>}
                         {album.move === 'NEW' && <span className="bg-[#4d9be2] text-white text-[9px] sm:text-[10px] font-bold px-1 py-0.5 rounded-sm shadow-sm uppercase">NEW</span>}
                         {album.move === '-' && <span className="text-gray-200 text-lg font-bold drop-shadow-sm">-</span>}
                      </div>
                      <div className="font-bold text-sm sm:text-base w-5 sm:w-6 text-center drop-shadow-sm flex-shrink-0">#{rank}</div>
                      <img src={album.coverArt} className="w-7 h-7 sm:w-9 sm:h-9 object-cover rounded-sm shadow-sm flex-shrink-0 bg-zinc-800" />
                      <div className="font-bold text-[11px] sm:text-xs truncate flex-1 leading-tight drop-shadow-sm pl-1">{album.title}</div>
                      <div className="font-bold text-[11px] sm:text-xs drop-shadow-sm flex-shrink-0 w-[70px] sm:w-[85px] text-right">+{album.streams.toLocaleString()}</div>
                      <div className="font-bold text-[10px] sm:text-[11px] w-[45px] sm:w-[50px] text-right drop-shadow-sm flex-shrink-0 opacity-90">{album.percentChange > 0 ? `+${album.percentChange}%` : `${album.percentChange}%`}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
        {post.isSpace && (
          <div
            className="mt-2 bg-[#7F56D9]/10 border border-[#7F56D9]/30 rounded-xl p-4 cursor-pointer hover:bg-[#7F56D9]/20 transition-colors"
            onClick={() =>
              !post.spaceInfo?.isEnded &&
              dispatch({ type: "CHANGE_VIEW", payload: "xActiveSpace" })
            }
          >
            {post.spaceInfo?.isEnded ? (
              <div className="flex items-center gap-2 mb-2 opacity-50">
                <svg
                  className="w-5 h-5 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M5.88 4.12L13.76 12l-7.88 7.88L8 22l10-10L8 2 5.88 4.12z" />
                </svg>
                <span className="text-zinc-500 font-bold text-xs">Ended</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-[#7F56D9] rounded-full animate-pulse"></div>
                <span className="text-[#7F56D9] font-bold text-xs">LIVE</span>
              </div>
            )}
            <h4
              className={`font-bold text-lg mb-1 ${post.spaceInfo?.isEnded ? "opacity-50" : ""}`}
            >
              {post.content.replace("Listening to ", "")}
            </h4>
            <div
              className={`flex items-center justify-between text-sm ${post.spaceInfo?.isEnded ? "opacity-50" : ""}`}
            >
              <div className="flex -space-x-2">
                <img
                  src={author.avatar}
                  className="w-6 h-6 rounded-full border border-black"
                />
                <div className="w-6 h-6 rounded-full bg-zinc-800 border border-black flex items-center justify-center text-[10px]">
                  +{post.spaceInfo?.listeners || 15}
                </div>
              </div>
              {post.spaceInfo?.isEnded ? (
                <button className="bg-transparent border border-zinc-700 text-white px-3 py-1 rounded-full font-bold text-xs">
                  Ended
                </button>
              ) : (
                <button className="bg-[#7F56D9] text-white px-3 py-1 rounded-full font-bold text-xs">
                  Join
                </button>
              )}
            </div>
          </div>
        )}
        {isChartPost ? (
          <YearEndChart dataString={post.image!} />
        ) : isSnapshotPost ? (
          <SpotifySnapshotCard dataString={post.image!} style={gameState.spotifySnapshotStyle} />
        ) : isLeaderboardPost ? (
          <LeaderboardGridCard dataString={post.image!} />
        ) : isFycPost ? (
          <div className="mt-2">
            <ForYourConsiderationBanner dataString={post.image!} />
          </div>
        ) : isGrammyWinnerPost ? (
          <GrammyWinnerCard dataString={post.image!} />
        ) : post.popBaseAlbumCard ? (
          <PopBaseAlbumCard data={post.popBaseAlbumCard} />
        ) : post.dionStatsCard ? (
          <DionStatsCard data={post.dionStatsCard} />
        ) : post.newsGraphic?.outlet === "cvmnews" ? (
          <div className="mt-2 rounded-xl border border-zinc-800 overflow-hidden bg-[#07102a] shadow-lg select-none">
            <div className="relative w-full aspect-[4/3.6] bg-zinc-900 overflow-hidden">
              <img
                src={post.newsGraphic.imageUrl || author.avatar}
                alt="CVM News"
                className="w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="relative bg-gradient-to-b from-[#081333] via-[#07102a] to-[#040a1c] px-4 pt-6 pb-5 border-t border-blue-900/50">
              <div
                className="absolute -top-4 left-0 bg-[#104496] px-4 py-1 shadow-md"
                style={{ clipPath: "polygon(0 0, 100% 0, 92% 100%, 0% 100%)" }}
              >
                <span className="text-white font-black uppercase tracking-wide text-xs sm:text-sm pr-1.5">
                  CVM NEWS
                </span>
              </div>
              <p className="text-white font-black uppercase text-center text-base sm:text-xl leading-tight tracking-tight">
                {post.newsGraphic.headline}
              </p>
            </div>
          </div>
        ) : post.newsGraphic?.outlet === "tmz" ? (
          <div
            onClick={() =>
              dispatch({ type: "SET_ACTIVE_TMZ_POST", payload: post })
            }
            className="mt-2 rounded-xl border border-zinc-800 overflow-hidden cursor-pointer hover:border-zinc-600 transition-colors bg-black shadow-lg select-none"
          >
            <div className="relative w-full aspect-[4/4.2] bg-zinc-950 overflow-hidden">
              <img
                src={post.newsGraphic.imageUrl || author.avatar}
                alt="TMI Exclusive"
                className="w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
              <div
                className="absolute top-3 right-3 px-2.5 py-0.5 rounded bg-[#dc1a1a] border border-white/20 text-white font-black italic text-2xl tracking-tighter leading-none shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
                style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}
              >
                TMI
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center text-center px-4 pb-4 pt-16">
                <div className="bg-[#dc1a1a] px-4 py-1 mb-2.5 shadow-md">
                  <span className="text-white font-black italic uppercase tracking-wider text-xs sm:text-sm">
                    {post.newsGraphic.badgeText || "EXCLUSIVE"}
                  </span>
                </div>
                <p className="text-white font-black uppercase text-lg sm:text-2xl leading-[1.06] tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  {post.newsGraphic.headline}
                </p>
              </div>
            </div>
            <div className="h-2.5 w-full bg-[#dc1a1a]" />
          </div>
        ) : isTmzPost ? (
          <div
            onClick={() =>
              dispatch({ type: "SET_ACTIVE_TMZ_POST", payload: post })
            }
            className="mt-2 rounded-xl border border-zinc-700 overflow-hidden cursor-pointer hover:border-zinc-500 transition-colors bg-zinc-900"
          >
            <div className="relative">
              <img
                src={
                  post.image ||
                  author.avatar
                }
                alt="Article thumbnail"
                className="w-full aspect-[16/9] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              <div className="absolute bottom-3 left-3 right-3 font-bold text-white text-lg leading-tight line-clamp-2 drop-shadow-md">
                {post.content}
              </div>
            </div>
            <div className="p-3 bg-zinc-800">
              <span className="text-zinc-400 text-sm">From tmi.com</span>
            </div>
          </div>
        ) : post.video ? (
          <div className="relative mt-2 rounded-xl overflow-hidden border border-zinc-700 bg-black max-w-full">
            <video
              src={post.video}
              className="w-full h-auto max-h-[450px] object-cover"
              autoPlay
              loop
              muted
              playsInline
            />
            <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-sm text-white text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow">
              <span>{post.videoDuration || "0:33"}</span>
            </div>
          </div>
        ) : !isTmzPost && partnerOrChildDualImage ? (
          <div className="mt-2 flex border border-zinc-700 rounded-xl overflow-hidden max-w-full h-auto aspect-[2/1] bg-zinc-900">
            <img
              src={partnerOrChildDualImage.img1}
              alt="Post image 1"
              className="w-1/2 h-full object-cover border-r border-zinc-700"
              referrerPolicy="no-referrer"
            />
            <img
              src={partnerOrChildDualImage.img2}
              alt="Post image 2"
              className="w-1/2 h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (post.images && post.images.length === 4) || (post.image && post.image2 && post.image3 && post.image4) ? (
          <div className="mt-2 grid grid-cols-2 grid-rows-2 gap-0.5 border border-zinc-700 rounded-xl overflow-hidden max-w-full aspect-square bg-zinc-900">
            <img
              src={post.images ? post.images[0] : post.image}
              alt="Post image 1"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <img
              src={post.images ? post.images[1] : post.image2}
              alt="Post image 2"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <img
              src={post.images ? post.images[2] : post.image3}
              alt="Post image 3"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <img
              src={post.images ? post.images[3] : post.image4}
              alt="Post image 4"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (post.images && post.images.length === 2) || (post.image && post.image2) ? (
          <div className="mt-2 flex border border-zinc-700 rounded-xl overflow-hidden max-w-full h-auto aspect-[2/1] bg-zinc-900">
            <img
              src={post.images ? post.images[0] : post.image}
              alt="Post image 1"
              className="w-1/2 h-full object-cover border-r border-zinc-700"
              referrerPolicy="no-referrer"
            />
            <img
              src={post.images ? post.images[1] : post.image2}
              alt="Post image 2"
              className="w-1/2 h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : post.image ? (
          post.image.includes('||') ? (
            <div className="mt-2 rounded-xl border border-zinc-700 overflow-hidden flex divide-x divide-zinc-700 h-64 bg-white/5">
              <img
                src={post.image.split('||')[0]}
                alt="Post image 1"
                className="w-1/2 h-full object-cover"
              />
              <div className="w-1/2 h-full flex items-center justify-center p-8 bg-zinc-900">
                <img
                  src={post.image.split('||')[1]}
                  alt="Post image 2"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            </div>
          ) : (
            <img
              src={post.image}
              alt="Post image"
              className="mt-2 rounded-xl border border-zinc-700 max-w-full h-auto"
            />
          )
        ) : null}
        {post.poll && (
          <div className="mt-3 border border-zinc-800 rounded-xl overflow-hidden">
            {post.poll.options.map((opt) => {
              const percent =
                post.poll!.totalVotes > 0
                  ? Math.round((opt.votes / post.poll!.totalVotes) * 100)
                  : 0;
              return (
                <div
                  key={opt.id}
                  className="relative p-3 border-b border-zinc-800 last:border-b-0 cursor-pointer hover:bg-zinc-900 transition-colors"
                  onClick={() => {
                    // Make some interaction? If player hasn't voted.
                    // For now just visually, usually games don't do real voting unless requested
                  }}
                >
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-zinc-800"
                    style={{ width: `${percent}%` }}
                  ></div>
                  <div className="relative flex justify-between text-sm font-bold text-white z-10 px-2 mix-blend-difference">
                    <span>{opt.text}</span>
                    <span>{percent}%</span>
                  </div>
                </div>
              );
            })}
            <div className="p-2 text-xs text-zinc-500 font-semibold bg-zinc-900/50">
              {Intl.NumberFormat("en-US").format(post.poll.totalVotes)} votes •
              Final results
            </div>
          </div>
        )}
        {post.quoteOf && (() => {
          const qAuthor = resolveUser(post.quoteOf.authorId, activeArtistData?.xUsers || [], gameState, activeArtist);
          return (
            <div className="mt-2 border border-zinc-700 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-sm mb-1">
                <img
                  src={qAuthor.avatar}
                  alt="Avatar"
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="font-bold">
                  {qAuthor.name}
                </span>
                <span className="text-zinc-500">
                  @{qAuthor.username}
                </span>
                <span className="text-zinc-500 flex-shrink-0">·</span>
                <span className="text-zinc-500 flex-shrink-0">
                  {timeAgo(post.quoteOf.date)}
                </span>
              </div>
              <p className="text-sm text-white whitespace-pre-wrap">
                {post.quoteOf.content}
              </p>
              {post.quoteOf.video ? (
                <video
                  src={post.quoteOf.video}
                  className="mt-2 rounded-xl border border-zinc-700 max-w-full h-auto max-h-48 w-full object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              ) : post.quoteOf.image &&
                !post.quoteOf.image.startsWith("chart:") ? (
                <img
                  src={post.quoteOf.image}
                  alt="Quoted image"
                  className="mt-2 rounded-xl border border-zinc-700 max-w-full h-auto max-h-48 object-cover"
                />
              ) : null}
            </div>
          );
        })()}
        {(post.communityNote || post.originalPost?.communityNote) && (
          <CommunityNoteCard
            postId={post.communityNote ? post.id : post.originalPost!.id}
            note={(post.communityNote || post.originalPost!.communityNote)!}
            onRate={(rating) =>
              dispatch({
                type: "RATE_COMMUNITY_NOTE",
                payload: {
                  postId: post.communityNote ? post.id : post.originalPost!.id,
                  rating,
                },
              })
            }
          />
        )}
        <div className="flex justify-between items-center mt-3 text-zinc-500 max-w-sm">
          <div className="flex items-center gap-1 group">
            <button
              disabled={isSuspended}
              onClick={() => setShowComments(!showComments)}
              className="p-1.5 group-hover:bg-blue-500/10 rounded-full disabled:cursor-not-allowed"
            >
              <CommentIcon className="w-5 h-5 group-hover:text-blue-500" />
            </button>
            <span className="text-xs group-hover:text-blue-500">
              {post.comments?.length || Math.floor(post.likes * 0.05 + 1)}
            </span>
          </div>
          <div className="relative flex items-center gap-1 group">
            <button
              disabled={isSuspended}
              onClick={() => setShowRepostMenu(!showRepostMenu)}
              className={`p-1.5 group-hover:bg-green-500/10 rounded-full disabled:cursor-not-allowed ${isRepostedByPlayer ? "text-green-500" : ""}`}
            >
              <RetweetIcon className="w-5 h-5 group-hover:text-green-500" />
            </button>
            <span className={`text-xs group-hover:text-green-500 ${isRepostedByPlayer ? "text-green-500 font-semibold" : ""}`}>
              {formatNumber(post.retweets)}
            </span>
            {showRepostMenu && (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 bottom-8 w-44 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-1 z-40 text-sm font-semibold"
              >
                <button
                  onClick={() => {
                    dispatch({ type: "REPOST_X_POST", payload: { postId: post.id } });
                    setShowRepostMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-zinc-800 flex items-center gap-2 text-white"
                >
                  <RetweetIcon className="w-4 h-4 text-green-500" />
                  <span>{isRepostedByPlayer ? "Undo repost" : "Repost"}</span>
                </button>
                <button
                  onClick={() => {
                    setShowRepostMenu(false);
                    onQuote && onQuote(post);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-zinc-800 flex items-center gap-2 text-white"
                >
                  <svg className="w-4 h-4 fill-none stroke-current" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  <span>Quote</span>
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 group">
            <button
              disabled={isSuspended}
              className="p-1.5 group-hover:bg-pink-500/10 rounded-full disabled:cursor-not-allowed"
            >
              <HeartIcon className="w-5 h-5 group-hover:text-pink-500" />
            </button>
            <span className="text-xs group-hover:text-pink-500">
              {formatNumber(post.likes)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <ChartBarIcon className="w-5 h-5" />
            <span className="text-xs">{formatNumber(post.views)}</span>
          </div>
        </div>
        {post.isSponsoredAd && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-300">
              <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[9px] font-bold text-zinc-200 uppercase tracking-wider">AD</span>
              <span>
                {post.adCampaign
                  ? post.adCampaign.remainingWeeks > 0
                    ? `Promoted · ${post.adCampaign.remainingWeeks}w left`
                    : "Promoted · Campaign Ended"
                  : "Promoted"}
              </span>
            </span>
            {post.adCampaign?.targetType === "song" && post.adCampaign.targetTitle && (
              <span className="text-emerald-400">
                Promoting song: {post.adCampaign.targetTitle}
              </span>
            )}
            {post.adCampaign?.targetType === "album" && post.adCampaign.targetTitle && (
              <span className="text-sky-400">
                Promoting album: {post.adCampaign.targetTitle}
              </span>
            )}
          </div>
        )}
        {showComments && (
          <div className="mt-4 pt-3 border-t border-zinc-700/50">
            {/* Reply Input */}
            <div className="flex gap-2 mb-4">
              <img
                src={
                  activeArtistData?.xUsers.find(
                    (u) =>
                      u.id ===
                      (activeArtistData?.selectedPlayerXUserId ||
                        activeArtistData?.xUsers.find((p) => p.isPlayer)?.id),
                  )?.avatar || ""
                }
                className="w-8 h-8 rounded-full"
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Post your reply"
                  className="w-full bg-transparent border-b border-zinc-700 pb-1 text-sm outline-none focus:border-blue-500 transition-colors"
                  disabled={isSuspended}
                />
                {commentImage && (
                  <div className="relative mt-2 hover:opacity-90">
                    <img
                      src={commentImage}
                      className="rounded-xl w-32 h-32 object-cover"
                    />
                    <button
                      onClick={() => setCommentImage(null)}
                      className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 text-xs font-bold leading-none w-5 h-5 flex items-center justify-center"
                    >
                      &times;
                    </button>
                  </div>
                )}
                <div className="flex justify-between mt-2 items-center">
                  <div className="flex gap-2">
                    <button
                      disabled={isSuspended}
                      onClick={() =>
                        setCommentImage(
                          "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=200&h=200&fit=crop",
                        )
                      }
                      className="text-blue-500 disabled:opacity-50"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        ></path>
                      </svg>
                    </button>
                    <button
                      disabled={isSuspended}
                      onClick={() =>
                        setCommentImage(
                          "https://media1.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3Nm1iZjU3NGZxbGxmY3BrdXB3YTcxNGpsdnB2MXpqbW1wYmR5ejhwMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/ehcOA2WtivMSBmZaH2/giphy.gif",
                        )
                      }
                      className="text-blue-500 font-bold text-[10px] border border-blue-500 rounded px-1 disabled:opacity-50 leading-none py-[1px] mt-0.5"
                    >
                      GIF
                    </button>
                  </div>
                  <button
                    disabled={(!commentText && !commentImage) || isSuspended}
                    onClick={handleReply}
                    className="bg-blue-500 text-white px-3 py-1 text-xs font-bold rounded-full disabled:opacity-50"
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>

            {/* List of comments */}
            <div className="space-y-4">
              {displayComments?.map((comment) => {
                const commentAuthor = activeArtistData?.xUsers.find(
                  (u) => u.id === comment.authorId,
                );
                if (!commentAuthor) return null;
                return (
                  <div
                    key={comment.id}
                    className="flex gap-2 text-sm mt-3 border-t border-zinc-800 pt-3"
                  >
                    <img
                      src={commentAuthor.avatar}
                      className="w-8 h-8 rounded-full"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        <span className="font-bold">{commentAuthor.name}</span>
                        <UserVerifiedBadge
                          isVerified={commentAuthor.isVerified}
                          className="w-3 h-3 flex-shrink-0"
                        />
                        <span className="text-zinc-500">
                          @{commentAuthor.username}
                        </span>
                      </div>
                      <p className="mt-0.5">{comment.content}</p>
                      {comment.image && (
                        <img
                          src={comment.image}
                          className="mt-2 rounded-lg w-full max-w-sm max-h-48 object-cover"
                        />
                      )}
                      {comment.gif && (
                        <img
                          src={comment.gif}
                          className="mt-2 rounded-lg w-full max-w-sm max-h-48 object-cover"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
    {showPromoteModal && (
      <PromoteXPostModal
        post={post}
        onClose={() => setShowPromoteModal(false)}
      />
    )}
  </div>
  );
};

const FeedView: React.FC<{
  onQuote?: (post: XPost) => void;
  onQuoteHold?: (post: XPost) => void;
}> = ({ onQuote, onQuoteHold }) => {
  const { gameState, activeArtistData, activeArtist } = useGame();

  // If playing as a member of a group, combine group and member posts
  let xPosts = [...(activeArtistData?.xPosts || [])];
  let xUsers = [...(activeArtistData?.xUsers || [])];

  if (
    gameState.group &&
    gameState.group.members.some((m) => m.id === gameState.activeArtistId)
  ) {
    const groupData = gameState.artistsData[gameState.group.id];
    if (groupData) {
      const groupPostsIds = new Set(xPosts.map((p) => p.id));
      const groupUsersIds = new Set(xUsers.map((u) => u.id));

      groupData.xPosts.forEach((p) => {
        if (!groupPostsIds.has(p.id)) {
          xPosts.push(p);
          groupPostsIds.add(p.id);
        }
      });

      groupData.xUsers.forEach((u) => {
        if (!groupUsersIds.has(u.id)) {
          xUsers.push(u);
          groupUsersIds.add(u.id);
        }
      });
    }
  }

  const [displayCount, setDisplayCount] = useState(20);

  const SYSTEM_USERS_FALLBACK: Record<string, XUser> = {
    grammys: grammysXUser,
    dadaawards: dadaAwardsXUser,
    kpopcharts: kpopChartsXUser,
    dionstats: dionStatsXUser,
    tmz: {
      id: "tmz",
      name: "TMI",
      username: "TMI",
      avatar:
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#09090b"/><rect x="4" y="4" width="56" height="56" rx="10" fill="#dc1a1a"/><rect x="4" y="44" width="56" height="16" fill="#09090b"/><text x="32" y="38" fill="#ffffff" font-family="Impact,Arial Black,sans-serif" font-weight="900" font-style="italic" font-size="24" text-anchor="middle" letter-spacing="1">TMI</text><text x="32" y="55" fill="#fca5a5" font-family="Arial,sans-serif" font-weight="900" font-size="7.5" text-anchor="middle" letter-spacing="1.4">EXCLUSIVE</text></svg>'
        ),
      isVerified: true,
      bio: "Breaking celebrity gossip, exclusive court filings & entertainment news.",
      followersCount: 6400000,
      followingCount: 12,
    },
    golden_globes: {
      id: "golden_globes",
      name: "Globe Actor Awards",
      username: "globeactorawards",
      avatar:
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#18181b"/><circle cx="32" cy="24" r="13" fill="none" stroke="#f59e0b" stroke-width="2.5"/><ellipse cx="32" cy="24" rx="6" ry="13" fill="none" stroke="#fbbf24" stroke-width="1.8"/><line x1="19" y1="24" x2="45" y2="24" stroke="#fbbf24" stroke-width="1.8"/><path d="M26 37h12l2 10H24z" fill="#d97706"/><rect x="21" y="47" width="22" height="5" rx="2" fill="#fbbf24"/></svg>'
        ),
      isVerified: true,
      bio: "#GlobeActorAwards — LIVE Sunday, January 10, 2027 on @CBS and @paramountplus hosted by @NikkiGlaser! 📍 Hollywood, California 🔗 globeactorawards.com",
      followersCount: 1900000,
      followingCount: 822,
    },
    spotifysnapshot: {
      id: "spotifysnapshot",
      name: "Greenify Snapshot",
      username: "SnapshotGreenify",
      avatar:
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#18181b"/><path d="M45.5 41.2c-.6 1-1.9 1.3-2.9.7-7.9-4.8-17.8-5.9-29.5-3.2-1.1.3-2.2-.4-2.5-1.5-.3-1.1.4-2.2 1.5-2.5 12.8-2.9 23.8-1.7 32.7 3.7 1 .6 1.3 1.9.7 2.8zm3.6-8.1c-.8 1.2-2.4 1.6-3.6.8-9-5.5-22.8-7.1-33.4-3.9-1.4.4-2.8-.4-3.2-1.7-.4-1.4.4-2.8 1.7-3.2 12.2-3.7 27.4-1.9 37.8 4.4 1.1.8 1.5 2.4.7 3.6zm.3-8.4c-10.8-6.4-28.7-7-39-3.9-1.6.5-3.4-.4-3.9-2.1-.5-1.6.4-3.4 2.1-3.9 11.9-3.6 31.6-2.9 44 4.5 1.5.9 2 2.8 1.1 4.3-.9 1.4-2.8 1.9-4.3 1.1z" fill="#1DB954"/></svg>'
        ),
      isVerified: true,
      bio: "Real-time Greenify numbers for your favorite artists.",
      followersCount: 1100000,
      followingCount: 0,
    },
    chartdata: {
      id: "chartdata",
      name: "chart data",
      username: "chartdata",
      avatar:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImNoYXJ0RGF0YVJpbmciIHgxPSIxMCUiIHkxPSIwJSIgeDI9IjkwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjRjU5RTBCIiAvPgogICAgICA8c3RvcCBvZmZzZXQ9IjMwJSIgc3RvcC1jb2xvcj0iI0Y0M0Y1RSIgLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8Y2xpcFBhdGggaWQ9ImlubmVyQ2lyY2xlIj4KICAgICAgPGNpcmNsZSBjeD0iMTAwIiBjeT0iMTAwIiByPSI5MSIgLz4KICAgIDwvY2xpcFBhdGg+CiAgPC9kZWZzPgogIAogIDwhLS0gT3V0ZXIgUmluZyB3aXRoIEdyYWRpZW50IC0tPgogIDxjaXJjbGUgY3g9IjEwMCIgY3k9IjEwMCIgcj0iOTQiIHN0cm9rZT0idXJsKCNjaGFydERhdGFSaW5nKSIgc3Ryb2tlLXdpZHRoPSI2LjUiIGZpbGw9IiMwMDAwMDAiIC8+CiAgCiAgPCEtLSBQaWFubyBrZXlzIC8gQ2hhcnQgYmFycyByb3RhdGVkIGJ5IC0yNyBkZWcgLS0+CiAgPGcgY2xpcC1wYXRoPSJ1cmwoI2lubmVyQ2lyY2xlKSI+CiAgICA8ZyB0cmFuc2Zvcm09InJvdGF0ZSgtMjcgMTAwIDEwMCkiPgogICAgICA8IS0tIFJvdyAxICh0b3ApIC0tPgogICAgICA8cmVjdCB4PSI3MCIgeT0iMjIiIHdpZHRoPSI2MCIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgCiAgICAgIDwhLS0gUm93IDIgLS0+CiAgICAgIDxyZWN0IHg9Ii0xMCIgeT0iNDciIHdpZHRoPSIxMDUiIGhlaWdodD0iMjAiIGZpbGw9IiNGRkZGRkYiIC8+CiAgICAgIDxyZWN0IHg9IjEwMSIgeT0iNDciIHdpZHRoPSI2MCIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgCiAgICAgIDwhLS0gUm93IDMgLS0+CiAgICAgIDxyZWN0IHg9Ii0zMCIgeT0iNzIiIHdpZHRoPSI1NSIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgPHJlY3QgeD0iMzEiIHk9IjcyIiB3aWR0aD0iMTI1IiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICAKICAgICAgPCEtLSBSb3cgNCAtLT4KICAgICAgPHJlY3QgeD0iLTIwIiB5PSI5NyIgd2lkdGg9IjEwNSIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgPHJlY3QgeD0iOTEiIHk9Ijk3IiB3aWR0aD0iNjAiIGhlaWdodD0iMjAiIGZpbGw9IiNGRkZGRkYiIC8+CiAgICAgIAogICAgICA8IS0tIFJvdyA1IC0tPgogICAgICA8cmVjdCB4PSItMzAiIHk9IjEyMiIgd2lkdGg9IjY1IiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICA8cmVjdCB4PSI0MSIgeT0iMTIyIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICAKICAgICAgPCEtLSBSb3cgNiAtLT4KICAgICAgPHJlY3QgeD0iLTIwIiB5PSIxNDciIHdpZHRoPSI4NSIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgIDwvZz4KICA8L2c+Cjwvc3ZnPg==",
      isVerified: true,
      bio: "facts & stats",
      followersCount: 2300000,
      followingCount: 1,
    },
    talkofthecharts: {
      id: "talkofthecharts",
      name: "Talk of the Charts",
      username: "talkofthecharts",
      avatar: getArtistColorAvatar("Talk Of The Charts"),
      isVerified: true,
      bio: "Predictions, charts, and news.",
      followersCount: 850000,
      followingCount: 0,
    },
    cvmnews: {
      id: "cvmnews",
      name: "CVM News",
      username: "CVMNews",
      avatar:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxMiIgZmlsbD0iIzA3MTQyZSIvPjxyZWN0IHg9IjYiIHk9IjIwIiB3aWR0aD0iNTIiIGhlaWdodD0iMjQiIHJ4PSI0IiBmaWxsPSIjMTA0NDk2Ii8+PHRleHQgeD0iMzIiIHk9IjM3IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjZmZmZmZmIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iMTUiPkNWTTwvdGV4dD48L3N2Zz4=",
      isVerified: true,
      bio: "Breaking entertainment, music industry & legal headlines worldwide.",
      followersCount: 4800000,
      followingCount: 42,
    },
  };

  const findUser = (id: string) =>
    resolveUser(id, xUsers, gameState, activeArtist);

  const [postsToShow, setPostsToShow] = useState(30);

  const sortedPosts = [...xPosts].sort((a, b) => {
    const dateA = ((a.date?.year || 0) * 52 + (a.date?.week || 0)) * 10 + (a.date?.day || 1);
    const dateB = ((b.date?.year || 0) * 52 + (b.date?.week || 0)) * 10 + (b.date?.day || 1);
    return dateB - dateA;
  });

  const displayedPosts = sortedPosts.slice(0, postsToShow);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    // Kept for backward compatibility if ever needed
  };

  // Dummy Stories
  const storyUsers = xUsers.filter((u) => u.isVerified).slice(0, 10);

  return (
    <div onScroll={handleScroll} className="h-full overflow-y-auto pb-32">
      <div className="flex gap-4 overflow-x-auto p-4 border-b border-zinc-800 scrollbar-hide">
        <div className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer">
          <div className="w-16 h-16 rounded-full border-2 border-zinc-700 flex items-center justify-center relative">
            <img
              src={xUsers.find((u) => u.isPlayer)?.avatar}
              className="w-14 h-14 rounded-full object-cover"
            />
            <div className="absolute bottom-0 right-0 bg-blue-500 rounded-full w-5 h-5 flex items-center justify-center border-2 border-black">
              <span className="text-white text-xs font-bold leading-none">
                +
              </span>
            </div>
          </div>
          <span className="text-xs text-zinc-400">Add Story</span>
        </div>
        {storyUsers.map((user) => (
          <div
            key={user.id}
            className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full border-2 border-blue-500 p-[2px]">
              <img
                src={user.avatar}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <span className="text-xs text-zinc-300 w-16 truncate text-center">
              {user.name}
            </span>
          </div>
        ))}
      </div>
      {displayedPosts.map((post) => (
        <Post
          key={post.id}
          post={post}
          author={findUser(post.authorId)}
          onQuote={onQuote}
          onQuoteHold={onQuoteHold}
        />
      ))}
      
      {postsToShow < sortedPosts.length && (
        <div className="p-4 flex justify-center border-t border-zinc-700/70">
           <button 
             onClick={() => setPostsToShow(p => p + 20)}
             className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-full font-bold text-sm transition-colors"
           >
             Load More
           </button>
        </div>
      )}
    </div>
  );
};

const ExploreView: React.FC<{
  onQuote?: (post: XPost) => void;
  onQuoteHold?: (post: XPost) => void;
}> = ({ onQuote, onQuoteHold }) => {
  const { gameState, activeArtistData, dispatch, activeArtist } = useGame();

  // If playing as a member of a group, combine group and member posts
  let xPosts = [...(activeArtistData?.xPosts || [])];
  let xUsers = [...(activeArtistData?.xUsers || [])];
  let xTrends = [...(activeArtistData?.xTrends || [])];

  if (
    gameState.group &&
    gameState.group.members.some((m) => m.id === gameState.activeArtistId)
  ) {
    const groupData = gameState.artistsData[gameState.group.id];
    if (groupData) {
      const groupPostsIds = new Set(xPosts.map((p) => p.id));
      const groupUsersIds = new Set(xUsers.map((u) => u.id));

      groupData.xPosts.forEach((p) => {
        if (!groupPostsIds.has(p.id)) {
          xPosts.push(p);
          groupPostsIds.add(p.id);
        }
      });

      groupData.xUsers.forEach((u) => {
        if (!groupUsersIds.has(u.id)) {
          xUsers.push(u);
          groupUsersIds.add(u.id);
        }
      });
      // Trends don't have IDs but can just be merged (they are usually the same or similar)
      // But let's just use the group's trends as well to enrich the list. We'll take top 10 unique ones by title.
      const trendTitles = new Set(xTrends.map((t) => t.title));
      groupData.xTrends.forEach((t) => {
        if (!trendTitles.has(t.title)) {
          xTrends.push(t);
          trendTitles.add(t.title);
        }
      });
    }
  }
  xTrends = xTrends.sort((a, b) => b.postCount - a.postCount);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    users: XUser[];
    posts: XPost[];
  }>({ users: [], posts: [] });

  // Find latest posts from PopBase/TMZ/chartdata/kpopcharts/dionstats for news
  const newsPosts = [...xPosts]
    .filter((p) =>
      ["popbase", "tmz", "cvmnews", "chartdata", "kpopcharts", "dionstats", "spotifysnapshot", "talkofthecharts", "golden_globes", "grammys", "dadaawards"].includes(p.authorId),
    )
    .sort((a, b) => {
      const dateA = ((a.date?.year || 0) * 52 + (a.date?.week || 0)) * 10 + (a.date?.day || 1);
      const dateB = ((b.date?.year || 0) * 52 + (b.date?.week || 0)) * 10 + (b.date?.day || 1);
      return dateB - dateA;
    })
    .slice(0, 6);

  const SYSTEM_USERS_FALLBACK: Record<string, XUser> = {
    grammys: grammysXUser,
    dadaawards: dadaAwardsXUser,
    kpopcharts: kpopChartsXUser,
    dionstats: dionStatsXUser,
    spotifysnapshot: {
      id: "spotifysnapshot",
      name: "Greenify Snapshot",
      username: "SnapshotGreenify",
      avatar:
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#18181b"/><path d="M45.5 41.2c-.6 1-1.9 1.3-2.9.7-7.9-4.8-17.8-5.9-29.5-3.2-1.1.3-2.2-.4-2.5-1.5-.3-1.1.4-2.2 1.5-2.5 12.8-2.9 23.8-1.7 32.7 3.7 1 .6 1.3 1.9.7 2.8zm3.6-8.1c-.8 1.2-2.4 1.6-3.6.8-9-5.5-22.8-7.1-33.4-3.9-1.4.4-2.8-.4-3.2-1.7-.4-1.4.4-2.8 1.7-3.2 12.2-3.7 27.4-1.9 37.8 4.4 1.1.8 1.5 2.4.7 3.6zm.3-8.4c-10.8-6.4-28.7-7-39-3.9-1.6.5-3.4-.4-3.9-2.1-.5-1.6.4-3.4 2.1-3.9 11.9-3.6 31.6-2.9 44 4.5 1.5.9 2 2.8 1.1 4.3-.9 1.4-2.8 1.9-4.3 1.1z" fill="#1DB954"/></svg>'
        ),
      isVerified: true,
      bio: "Real-time Greenify numbers for your favorite artists.",
      followersCount: 1100000,
      followingCount: 0,
    },
    chartdata: {
      id: "chartdata",
      name: "chart data",
      username: "chartdata",
      avatar:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImNoYXJ0RGF0YVJpbmciIHgxPSIxMCUiIHkxPSIwJSIgeDI9IjkwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjRjU5RTBCIiAvPgogICAgICA8c3RvcCBvZmZzZXQ9IjMwJSIgc3RvcC1jb2xvcj0iI0Y0M0Y1RSIgLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8Y2xpcFBhdGggaWQ9ImlubmVyQ2lyY2xlIj4KICAgIDxyY2lyY2xlIGN4PSIxMDAiIGN5PSIxMDAiIHI9IjkxIiAvPgogICAgPC9jbGlwUGF0aD4KICA8L2RlZnM+CiAgCiAgPCEtLSBPdXRlciBSaW5nIHdpdGggR3JhZGllbnQgLS0+CiAgPGNpcmNsZSBjeD0iMTAwIiBjeT0iMTAwIiByPSI5NCIgc3Ryb2tlPSJ1cmwoI2NoYXJ0RGF0YVJpbmcpIiBzdHJva2Utd2lkdGg9IjYuNSIgZmlsbD0iIzAwMDAwMCIgLz4KICAKICA8IS0tIFBpYW5vIGtleXMgLyBDaGFydCBiYXJzIHJvdGF0ZWQgYnkgLTI3IGRlZyAtLT4KICA8ZyBjbGlwLXBhdGg9InVybCgjaW5uZXJDaXJjbGUpIj4KICAgIDxnIHRyYW5zZm9ybT0icm90YXRlKC0yNyAxMDAgMTAwKSI+CiAgICAgIDwhLS0gUm93IDEgKHRvcCkgLS0+CiAgICAgIDxyZWN0IHg9IjcwIiB5PSIyMiIgd2lkdGg9IjYwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICAKICAgICAgPCEtLSBSb3cgMiAtLT4KICAgICAgPHJlY3QgeD0iLTEwIiB5PSI0NyIgd2lkdGg9IjEwNSIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgPHJlY3QgeD0iMTAxIiB5PSI0NyIgd2lkdGg9IjYwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICAKICAgICAgPCEtLSBSb3cgMyAtLT4KICAgICAgPHJlY3QgeD0iLTMwIiB5PSI3MiIgd2lkdGg9IjU1IiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICA8cmVjdCB4PSIzMSIgeT0iNzIiIHdpZHRoPSIxMjUiIGhlaWdodD0iMjAiIGZpbGw9IiNGRkZGRkYiIC8+CiAgICAgIAogICAgICA8IS0tIFJvdyA0IC0tPgogICAgICA8cmVjdCB4PSItMjAiIHk9Ijk3IiB3aWR0aD0iMTA1IiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgICA8cmVjdCB4PSI5MSIgeT0iOTciIHdpZHRoPSI2MCIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIgLz4KICAgICAgCiAgICAgIDwhLS0gUm93IDUgLS0+CiAgICAgIDxyZWN0IHg9Ii0zMCIgeT0iMTIyIiB3aWR0aD0iNjUiIGhlaWdodD0iMjAiIGZpbGw9IiNGRkZGRkYiIC8+CiAgICAgIDxyZWN0IHg9IjQxIiB5PSIxMjIiIHdpZHRoPSIxMDAiIGhlaWdodD0iMjAiIGZpbGw9IiNGRkZGRkYiIC8+CiAgICAgIAogICAgICA8IS0tIFJvdyA2IC0tPgogICAgICA8cmVjdCB4PSItMjAiIHk9IjE0NyIgd2lkdGg9Ijg1IiBoZWlnaHQ9IjIwIiBmaWxsPSIjRkZGRkZGIiAvPgogICAgPC9nPgogIDwvZz4KPC9zdmc+",
      isVerified: true,
      bio: "facts & stats",
      followersCount: 2300000,
      followingCount: 1,
    },
    talkofthecharts: {
      id: "talkofthecharts",
      name: "Talk of the Charts",
      username: "talkofthecharts",
      avatar: getArtistColorAvatar("Talk Of The Charts"),
      isVerified: true,
      bio: "Predictions, charts, and news.",
      followersCount: 850000,
      followingCount: 0,
    },
  };
  const findUser = (id: string) =>
    resolveUser(id, xUsers, gameState, activeArtist);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ users: [], posts: [] });
      return;
    }

    const q = searchQuery.toLowerCase();
    const users = xUsers
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q),
      )
      .slice(0, 3);
    const posts = xPosts
      .filter((p) => p.content.toLowerCase().includes(q))
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 10);

    setSearchResults({ users, posts });
  }, [searchQuery, xUsers, xPosts]);

  return (
    <div>
      <div className="p-3 sticky top-0 bg-black/80 backdrop-blur z-10 border-b border-zinc-800">
        <input
          type="text"
          placeholder="Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-zinc-800 border border-transparent focus:border-blue-500 rounded-full px-4 py-2 text-sm focus:outline-none"
        />
      </div>

      {searchQuery.trim() ? (
        <div className="pb-32 h-full overflow-y-auto">
          {searchResults.users.length > 0 && (
            <div className="border-b border-zinc-800">
              <h3 className="font-bold p-3 text-lg">People</h3>
              {searchResults.users.map((u) => (
                <div
                  key={u.id}
                  className="flex gap-3 p-3 hover:bg-zinc-900 cursor-pointer"
                  onClick={() =>
                    dispatch({ type: "VIEW_X_PROFILE", payload: u.id })
                  }
                >
                  <img
                    src={u.avatar}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="flex gap-1 items-center">
                      <span className="font-bold truncate">{u.name}</span>
                      <UserVerifiedBadge
                        isVerified={u.isVerified}
                        className="w-4 h-4 flex-shrink-0"
                      />
                    </div>
                    <div className="text-sm text-zinc-500">@{u.username}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {searchResults.posts.length > 0 && (
            <div>
              <h3 className="font-bold p-3 text-lg">Posts</h3>
              {searchResults.posts.map((p) => (
                <Post
                  key={p.id}
                  post={p}
                  author={findUser(p.authorId)}
                  onQuote={onQuote}
                  onQuoteHold={onQuoteHold}
                />
              ))}
            </div>
          )}
          {searchResults.users.length === 0 &&
            searchResults.posts.length === 0 && (
              <div className="p-8 text-center text-zinc-500">
                No results for "{searchQuery}"
              </div>
            )}
        </div>
      ) : (
        <div className="p-3">
          <h2 className="text-xl font-black mb-4 px-1">Today's top news</h2>
          <div className="mb-6 space-y-4">
            {newsPosts.length > 0 ? (
              newsPosts.map((post, index) => {
                const author = findUser(post.authorId);
                return (
                  <div
                    key={post.id}
                    className="flex gap-3 items-center hover:bg-zinc-900 cursor-pointer p-2 rounded-xl"
                    onClick={() => onQuote && onQuote(post)}
                  >
                    <img
                      src={
                        post.image ||
                        author?.avatar ||
                        "https://images.unsplash.com/photo-1540039155733-d7696d4eb98e?auto=format&fit=crop&q=80&w=150"
                      }
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-zinc-800"
                    />
                    <div>
                      <p className="text-xs text-zinc-400 mb-0.5">
                        {author?.name} · Today
                      </p>
                      <p className="font-bold text-sm leading-snug line-clamp-2">
                        {post.content}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-zinc-500 text-sm px-1">No major news today.</p>
            )}
          </div>

          <h2 className="text-xl font-black mb-4 px-1">Trends for you</h2>
          <div className="space-y-0">
            {xTrends.map((trend, i) => (
              <div
                key={trend.id}
                className="py-2.5 px-1 hover:bg-zinc-900 cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-zinc-500 font-medium">
                      {i + 1} · {trend.category}
                    </p>
                    <p className="font-bold text-md mt-0.5">{trend.title}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {formatNumber(trend.postCount)} posts
                    </p>
                  </div>
                  <button className="text-zinc-500 hover:text-blue-500 p-1">
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-5 h-5 fill-current"
                    >
                      <g>
                        <path d="M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"></path>
                      </g>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MessagesView: React.FC = () => {
  const { dispatch, activeArtistData, gameState } = useGame();
  const { xChats } = activeArtistData!;

  const getLastMessage = (chat: XChat) => {
    if (chat.messages.length === 0)
      return { text: "No messages yet", time: "" };
    const lastMsg = chat.messages[chat.messages.length - 1];
    return {
      text: lastMsg.text,
      time: `${lastMsg.date.week}w`,
    };
  };

  return (
    <div className="text-white">
      <div className="p-3 border-b border-zinc-700">
        <h1 className="text-xl font-bold">Messages</h1>
      </div>
      <div className="p-3">
        <input
          type="text"
          placeholder="Search Direct Messages"
          className="w-full bg-zinc-800 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      {xChats.map((chat) => {
        const lastMessage = getLastMessage(chat);
        return (
          <button
            key={chat.id}
            onClick={() => dispatch({ type: "VIEW_X_CHAT", payload: chat.id })}
            className="w-full flex gap-3 p-3 hover:bg-zinc-800/50 cursor-pointer"
          >
            <img
              src={chat.avatar}
              alt={chat.name}
              className="w-12 h-12 rounded-full flex-shrink-0 object-cover"
            />
            <div className="w-full overflow-hidden text-left">
              <div className="flex justify-between items-baseline">
                <p className="font-bold truncate">{chat.name}</p>
                <p className="text-xs text-zinc-500 flex-shrink-0">
                  {lastMessage.time}
                </p>
              </div>
              <p className="text-sm text-zinc-400 truncate">
                {lastMessage.text}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};

const AccountsView: React.FC = () => {
  const { dispatch, activeArtistData, gameState } = useGame();
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newAvatar, setNewAvatar] = useState(
    getArtistColorAvatar("New"),
  );
  const [newBio, setNewBio] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [changingAvatarForAccountId, setChangingAvatarForAccountId] = useState<
    string | null
  >(null);

  if (!activeArtistData) return null;
  const { xUsers, selectedPlayerXUserId } = activeArtistData;

  const playerAccounts = xUsers.filter((u) => u.isPlayer);
  const activePlayerUser =
    playerAccounts.find((u) => u.id === selectedPlayerXUserId) ||
    playerAccounts[0];

  const handleCreateAccount = () => {
    if (!newName || !newUsername) return;
    dispatch({
      type: "CREATE_X_ACCOUNT",
      payload: {
        name: newName,
        username: newUsername,
        avatar: newAvatar,
        bio: newBio,
      },
    });
    setIsCreating(false);
    setNewName("");
    setNewUsername("");
    setNewBio("");
  };

  const handleAvatarClick = (e: React.MouseEvent, accountId: string) => {
    e.stopPropagation();
    setChangingAvatarForAccountId(accountId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && changingAvatarForAccountId) {
      const reader = new FileReader();
      reader.onloadend = () => {
        dispatch({
          type: "UPDATE_NPC_AVATAR",
          payload: {
            userId: changingAvatarForAccountId,
            newAvatar: reader.result as string,
          },
        });
        setChangingAvatarForAccountId(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="text-white p-4">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
      <h1 className="text-xl font-bold mb-4">Your Y Accounts</h1>
      <div className="space-y-4">
        {playerAccounts.map((account) => (
          <div
            key={account.id}
            className={`flex items-center justify-between p-4 rounded-xl border ${activePlayerUser?.id === account.id ? "border-blue-500 bg-blue-500/10" : "border-zinc-700 bg-zinc-800"}`}
          >
            <div
              className="flex items-center gap-3 w-full"
              onClick={() =>
                dispatch({
                  type: "SELECT_X_ACCOUNT",
                  payload: { accountId: account.id },
                })
              }
              style={{ cursor: "pointer" }}
            >
              <div
                className="relative group flex-shrink-0"
                onClick={(e) => handleAvatarClick(e, account.id)}
              >
                <img
                  src={account.avatar}
                  alt={account.name}
                  className="w-12 h-12 rounded-full object-cover group-hover:opacity-75 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-grow min-w-0">
                <h3 className="font-bold flex items-center gap-1 truncate">
                  {account.name}{" "}
                  <UserVerifiedBadge
                    isVerified={account.isVerified}
                    className="w-4 h-4 flex-shrink-0"
                  />
                </h3>
                <p className="text-zinc-500 text-sm truncate">
                  @{account.username}
                </p>
              </div>
            </div>
            <div className="flex gap-2 ml-4 flex-shrink-0">
              {playerAccounts.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      confirm("Are you sure you want to delete this account?")
                    ) {
                      dispatch({
                        type: "DELETE_X_ACCOUNT",
                        payload: { accountId: account.id },
                      });
                    }
                  }}
                  className="text-red-400 hover:bg-red-500/20 px-3 py-1 rounded text-sm"
                >
                  Delete
                </button>
              )}
              {activePlayerUser?.id !== account.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    dispatch({
                      type: "SELECT_X_ACCOUNT",
                      payload: { accountId: account.id },
                    });
                  }}
                  className="bg-zinc-700 hover:bg-zinc-600 px-3 py-1 rounded text-sm font-semibold"
                >
                  Switch
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {playerAccounts.length < 5 && !isCreating && (
        <button
          onClick={() => setIsCreating(true)}
          className="mt-4 w-full border-2 border-dashed border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 py-4 rounded-xl font-bold transition-colors"
        >
          + Add New Account ({playerAccounts.length}/5)
        </button>
      )}

      {isCreating && (
        <div className="mt-6 bg-zinc-900 border border-zinc-700 p-4 rounded-xl">
          <h3 className="font-bold text-lg mb-4">Create New Account</h3>
          <div className="space-y-3">
            <input
              className="w-full bg-zinc-800 border-none rounded p-2 text-white placeholder-zinc-500"
              placeholder="Display Name"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setNewAvatar(
                  getArtistColorAvatar(e.target.value || "N"),
                );
              }}
            />
            <div className="flex bg-zinc-800 rounded overflow-hidden">
              <span className="p-2 text-zinc-500 pl-3">@</span>
              <input
                className="w-full bg-transparent border-none rounded-r p-2 text-white placeholder-zinc-500"
                placeholder="username"
                value={newUsername}
                onChange={(e) =>
                  setNewUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))
                }
              />
            </div>
            <textarea
              className="w-full bg-zinc-800 border-none rounded p-2 text-white placeholder-zinc-500"
              placeholder="Bio"
              value={newBio}
              onChange={(e) => setNewBio(e.target.value)}
              rows={2}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded font-semibold text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateAccount}
                disabled={!newName || !newUsername}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded font-semibold text-sm text-white"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ComposeXPostModal: React.FC<{
  user: XUser;
  onClose: () => void;
  onPost: (payload: {
    content: string;
    image?: string;
    postType: "normal" | "fanWar" | "push" | "announce" | "endorse" | "market_crypto";
    targetId?: string;
    songId?: string;
    quoteOf?: XPost;
    announceItem?: any;
    poll?: {
      options: { id: string; text: string; votes: number }[];
      totalVotes: number;
    };
    isSponsoredAd?: boolean;
    adConfig?: {
      budget: number;
      targetImpressions: number;
      durationWeeks: number;
      targetType: "none" | "song" | "album";
      targetSongId?: string;
      targetAlbumId?: string;
      targetTitle?: string;
    };
  }) => void;
  quotePost?: XPost;
}> = ({ user, onClose, onPost, quotePost }) => {
  const { gameState, activeArtistData, activeArtist } = useGame();
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [isPollVisible, setIsPollVisible] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [postType, setPostType] = useState<
    "normal" | "fanWar" | "push" | "announce" | "endorse" | "market_crypto"
  >("normal");
  const [targetId, setTargetId] = useState<string>("");
  const [songId, setSongId] = useState<string>("");
  const [isPromotedAd, setIsPromotedAd] = useState(false);
  const [adImpressions, setAdImpressions] = useState(1_000_000);
  const [adDurationWeeks, setAdDurationWeeks] = useState(1);
  const [adTargetType, setAdTargetType] = useState<"none" | "song" | "album">("none");
  const [adTargetSongId, setAdTargetSongId] = useState("");
  const [adTargetAlbumId, setAdTargetAlbumId] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const MAX_CHARS = 280;

  const npcArtists = useMemo(() => {
    const artistNames = new Set(
      gameState.npcs
        .map((npc) => npc.artist)
        .filter((name) => name !== user.name),
    );
    return Array.from(artistNames).sort();
  }, [gameState.npcs, user.name]);

  const playerSongs = useMemo(() => {
    return (activeArtistData?.songs || []).filter((s) => s.isReleased && !s.isTakenDown);
  }, [activeArtistData]);

  const unreleasedAlbums = useMemo(() => {
    return (activeArtistData?.labelSubmissions || [])
      .filter((sub) => sub.status !== "rejected" && sub.release?.type !== "Single")
      .map((sub) => ({
        id: sub.id,
        title: sub.release.title,
        type: sub.release.type,
        status: sub.status,
      }));
  }, [activeArtistData]);

  const adBudget = calculateAdBudget(adImpressions, adDurationWeeks);
  const canAffordAd = (activeArtistData?.money || 0) >= adBudget;

  const scheduledItems = useMemo(() => {
    const items: {
      type: "project" | "single";
      id: string;
      name: string;
      submissionId: string;
      songId?: string;
    }[] = [];
    activeArtistData?.labelSubmissions
      ?.filter((s) => s.status === "scheduled")
      .forEach((sub) => {
        if (sub.projectReleaseDate && !sub.isProjectAnnounced) {
          items.push({
            type: "project",
            id: `proj-${sub.id}`,
            name: sub.release.title,
            submissionId: sub.id,
          });
        }
        if (sub.singlesToRelease) {
          sub.singlesToRelease
            .filter((s) => !s.isAnnounced)
            .forEach((single) => {
              const song = activeArtistData.songs.find(
                (s) => s.id === single.songId,
              );
              if (song)
                items.push({
                  type: "single",
                  id: `single-${single.songId}`,
                  name: song.title,
                  submissionId: sub.id,
                  songId: song.id,
                });
            });
        }
      });
    return items;
  }, [activeArtistData]);

  const [announceItemId, setAnnounceItemId] = useState<string>("");

  useEffect(() => {
    setTargetId("");
    setSongId("");
    setAnnounceItemId("");

    if (postType === "fanWar" && npcArtists.length > 0) {
      setTargetId(npcArtists[0]);
      setContent(`My fans are better than ${npcArtists[0]}'s fans...`);
    } else if (postType === "push" && playerSongs.length > 0) {
      setSongId(playerSongs[0].id);
      setContent(`push ${playerSongs[0].title} to top 10 on uTunes`);
    } else if (postType === "announce" && scheduledItems.length > 0) {
      setAnnounceItemId(scheduledItems[0].id);
      setContent(
        `I am so excited to announce my new release ${scheduledItems[0].name} coming soon!`,
      );
    } else if (postType === "endorse") {
      setTargetId("democrat");
      setContent(
        `I am proud to endorse the Democratic candidate for President of the United States.`,
      );
    } else {
      setContent("");
    }
  }, [postType, npcArtists, playerSongs, scheduledItems]);

  const handlePost = () => {
    if (isPromotedAd && !canAffordAd) return;

    const validPollOptions = pollOptions.filter((o) => o.trim() !== "");
    const hasValidPoll = isPollVisible && validPollOptions.length >= 2;

    if (
      content.trim() ||
      image ||
      postType === "push" ||
      postType === "announce" ||
      postType === "endorse" ||
      postType === "market_crypto" ||
      quotePost ||
      hasValidPoll
    ) {
      let announceItemData = undefined;
      if (postType === "announce") {
        const item = scheduledItems.find((i) => i.id === announceItemId);
        if (item) {
          announceItemData = {
            type: item.type,
            submissionId: item.submissionId,
            songId: item.songId,
          };
        }
      }

      let adTargetTitle: string | undefined = undefined;
      if (isPromotedAd) {
        if (adTargetType === "song") {
          adTargetTitle = playerSongs.find((s) => s.id === adTargetSongId)?.title;
        } else if (adTargetType === "album") {
          adTargetTitle = unreleasedAlbums.find((a) => a.id === adTargetAlbumId)?.title;
        }
      }

      onPost({
        content: content.trim(),
        image: image || undefined,
        postType,
        targetId: postType === "fanWar" ? targetId : undefined,
        songId: postType === "push" ? songId : undefined,
        quoteOf: quotePost,
        announceItem: announceItemData,
        poll: hasValidPoll
          ? {
              options: validPollOptions.map((text, index) => ({
                id: `opt-${index}`,
                text,
                votes: 0,
              })),
              totalVotes: 0,
            }
          : undefined,
        isSponsoredAd: isPromotedAd,
        adConfig: isPromotedAd
          ? {
              budget: adBudget,
              targetImpressions: adImpressions,
              durationWeeks: adDurationWeeks,
              targetType: adTargetType,
              targetSongId: adTargetType === "song" ? adTargetSongId : undefined,
              targetAlbumId: adTargetType === "album" ? adTargetAlbumId : undefined,
              targetTitle: adTargetTitle,
            }
          : undefined,
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const isPushDisabled =
    activeArtistData?.lastPushToItunesWeek ===
    gameState.date.year * 52 + gameState.date.week;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex justify-center items-start pt-10 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-black border border-zinc-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-2 border-b border-zinc-700/70 flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-800"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <button className="text-sm font-bold text-blue-400 hover:bg-blue-500/20 px-3 py-1 rounded-full">
            Drafts
          </button>
        </div>
        <div className="p-4 flex flex-col gap-4">
          <div className="flex gap-4">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="w-full">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What is happening?!"
                className="w-full bg-transparent text-xl focus:outline-none resize-none"
                rows={5}
                maxLength={MAX_CHARS}
              />
              {image && (
                <div className="relative mt-2">
                  <img src={image} className="rounded-xl w-full" />
                  <button
                    onClick={() => setImage(null)}
                    className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1 text-xl font-bold leading-none w-6 h-6 flex items-center justify-center"
                  >
                    &times;
                  </button>
                </div>
              )}
              {quotePost && (() => {
                const qAuthor = resolveUser(quotePost.authorId, activeArtistData?.xUsers || [], gameState, activeArtist);
                return (
                  <div className="mt-2 border border-zinc-700 rounded-xl p-3">
                    <div className="flex items-center gap-1 text-sm mb-1">
                      <span className="font-bold">
                        {qAuthor.name}
                      </span>
                      <span className="text-zinc-500">
                        @{qAuthor.username}
                      </span>
                    </div>
                    <p className="text-sm text-white whitespace-pre-wrap line-clamp-3">
                      {quotePost.content}
                    </p>
                  </div>
                );
              })()}
              {isPollVisible && (
                <div className="mt-2 border border-zinc-700 rounded-xl p-3 space-y-2">
                  {pollOptions.map((opt, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        placeholder={`Choice ${index + 1}`}
                        value={opt}
                        onChange={(e) => {
                          const newOpts = [...pollOptions];
                          newOpts[index] = e.target.value;
                          setPollOptions(newOpts);
                        }}
                        className="w-full bg-zinc-800 border border-zinc-700 p-2 rounded text-white focus:outline-none focus:border-blue-500"
                      />
                      {index > 1 && (
                        <button
                          onClick={() =>
                            setPollOptions(
                              pollOptions.filter((_, i) => i !== index),
                            )
                          }
                          className="text-zinc-500 hover:text-red-500 font-bold px-2"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  {pollOptions.length < 4 && (
                    <button
                      onClick={() => setPollOptions([...pollOptions, ""])}
                      className="text-blue-500 hover:text-blue-400 text-sm font-bold"
                    >
                      + Add choice
                    </button>
                  )}
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => {
                        setIsPollVisible(false);
                        setPollOptions(["", ""]);
                      }}
                      className="text-red-500 hover:text-red-400 text-sm font-bold bg-zinc-800 px-3 py-1 rounded"
                    >
                      Remove poll
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="grid grid-cols-5 gap-2 mb-2">
              <button
                onClick={() => setPostType("normal")}
                className={`py-2 text-xs font-semibold rounded-md ${postType === "normal" ? "bg-blue-500 text-white" : "bg-zinc-800"}`}
              >
                Normal
              </button>
              <button
                onClick={() => setPostType("fanWar")}
                className={`py-2 text-xs font-semibold rounded-md ${postType === "fanWar" ? "bg-red-500 text-white" : "bg-zinc-800"}`}
              >
                Start Fan War
              </button>
              <button
                onClick={() => setPostType("push")}
                disabled={isPushDisabled}
                className={`py-2 text-xs font-semibold rounded-md ${postType === "push" ? "bg-green-500 text-white" : "bg-zinc-800"} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                Push uTunes
              </button>
              <button
                onClick={() => setPostType("announce")}
                disabled={scheduledItems.length === 0}
                className={`py-2 text-xs font-semibold rounded-md ${postType === "announce" ? "bg-purple-500 text-white" : "bg-zinc-800"} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                Announce
              </button>
              {gameState.date.year % 4 === 0 && (
                <button
                  onClick={() => setPostType("endorse")}
                  className={`py-2 text-xs font-semibold rounded-md ${postType === "endorse" ? "bg-blue-700 text-white" : "bg-zinc-800"}`}
                >
                  Endorse
                </button>
              )}
              <button
                onClick={() => setPostType("market_crypto")}
                disabled={!activeArtistData.cryptoCoin}
                className={`py-2 px-1 text-xs font-semibold rounded-md ${postType === "market_crypto" ? "bg-amber-500 text-white" : "bg-zinc-800"} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                Market Coin
              </button>
            </div>
            {isPushDisabled && postType === "push" && (
              <p className="text-xs text-zinc-500 text-center">
                You can only push one song per week.
              </p>
            )}

            {postType === "fanWar" && (
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full bg-zinc-800 p-2 rounded-md mt-2"
              >
                {npcArtists.map((artist) => (
                  <option key={artist} value={artist}>
                    Target: {artist}
                  </option>
                ))}
              </select>
            )}
            {postType === "endorse" && (
              <select
                value={targetId}
                onChange={(e) => {
                  setTargetId(e.target.value);
                  setContent(
                    `I am proud to endorse the ${e.target.value === "democrat" ? "Democratic" : "Republican"} candidate for President of the United States.`,
                  );
                }}
                className="w-full bg-zinc-800 p-2 rounded-md mt-2"
              >
                <option value="democrat">Democrat</option>
                <option value="republican">Republican</option>
              </select>
            )}
            {postType === "push" && !isPushDisabled && (
              <select
                value={songId}
                onChange={(e) => setSongId(e.target.value)}
                className="w-full bg-zinc-800 p-2 rounded-md mt-2"
              >
                {playerSongs.map((song) => (
                  <option key={song.id} value={song.id}>
                    Song: {song.title}
                  </option>
                ))}
              </select>
            )}
            {postType === "announce" && scheduledItems.length > 0 && (
              <select
                value={announceItemId}
                onChange={(e) => setAnnounceItemId(e.target.value)}
                className="w-full bg-zinc-800 p-2 rounded-md mt-2"
              >
                {scheduledItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.type === "project" ? "Project" : "Single"}:{" "}
                    {item.name}
                  </option>
                ))}
              </select>
            )}

            <div className="mt-3 pt-3 border-t border-zinc-800/80">
              <button
                type="button"
                onClick={() => setIsPromotedAd(!isPromotedAd)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
                  isPromotedAd
                    ? "bg-sky-500/15 border-sky-500/60 text-sky-300"
                    : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">
                    AD
                  </span>
                  <span>Promote this post as a Sponsored Ad</span>
                </span>
                <span className="text-[11px] font-semibold">
                  {isPromotedAd ? "Enabled" : "Off"}
                </span>
              </button>

              {isPromotedAd && (
                <AdCampaignConfigurator
                  impressions={adImpressions}
                  setImpressions={setAdImpressions}
                  durationWeeks={adDurationWeeks}
                  setDurationWeeks={setAdDurationWeeks}
                  targetType={adTargetType}
                  setTargetType={setAdTargetType}
                  targetSongId={adTargetSongId}
                  setTargetSongId={setAdTargetSongId}
                  targetAlbumId={adTargetAlbumId}
                  setTargetAlbumId={setAdTargetAlbumId}
                  releasedSongs={playerSongs.map((s) => ({ id: s.id, title: s.title }))}
                  unreleasedAlbums={unreleasedAlbums}
                  artistMoney={activeArtistData?.money || 0}
                />
              )}
            </div>
          </div>
        </div>
        <div className="p-4 flex justify-between items-center border-t border-zinc-700/70">
          <div>
            <input
              type="file"
              ref={imageInputRef}
              onChange={handleImageUpload}
              className="hidden"
              accept="image/*"
            />
            <button
              onClick={() => imageInputRef.current?.click()}
              className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-full"
              disabled={isPollVisible}
            >
              <ImageIcon className="w-6 h-6" />
            </button>
            <button
              onClick={() => setIsPollVisible(true)}
              className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-full"
              disabled={!!image || isPollVisible}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </button>
          </div>
          <div className="flex items-center">
            <span className="text-sm text-zinc-500 mr-4">
              {content.length}/{MAX_CHARS}
            </span>
            <button
              onClick={handlePost}
              disabled={(!content.trim() && !image && postType === "normal") || (isPromotedAd && !canAffordAd)}
              className="bg-blue-500 text-white font-bold px-5 py-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPromotedAd ? `Post Ad ($${formatNumber(adBudget)})` : "Post"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

type XViewTab = "For you" | "Explore" | "Messages" | "Accounts";

const XView: React.FC = () => {
  const { dispatch, activeArtistData, activeArtist, gameState } = useGame();
  const [activeTab, setActiveTab] = useState<XViewTab>("For you");
  const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);
  const [quotePostTarget, setQuotePostTarget] = useState<XPost | null>(null);
  const [viewingQuotesForId, setViewingQuotesForId] = useState<string | null>(
    null,
  );
  const [showAppealConfirm, setShowAppealConfirm] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  if (!activeArtistData) return null;
  const { xUsers, xSuspensionStatus, selectedPlayerXUserId } = activeArtistData;
  const findUser = (id: string) => resolveUser(id, xUsers, gameState, activeArtist);
  const playerUser = selectedPlayerXUserId
    ? xUsers.find((u) => u.id === selectedPlayerXUserId)
    : xUsers.find((u) => u.isPlayer);

  // Only suspend the view if the currently selected user is the one suspended
  const isActiveUserSuspended =
    xSuspensionStatus?.isSuspended &&
    xSuspensionStatus.accountId === playerUser?.id;

  const handleAppealClick = () => {
    if (!xSuspensionStatus || xSuspensionStatus.appealSentDate) return;
    setShowAppealConfirm(true);
  };

  const handleConfirmAppeal = () => {
    dispatch({ type: "APPEAL_X_SUSPENSION" });
    setShowAppealConfirm(false);
  };

  const handleQuote = (post: XPost) => {
    setQuotePostTarget(post);
    setIsComposeModalOpen(true);
  };

  const handleQuoteHold = (post: XPost) => {
    setViewingQuotesForId(post.id);
  };

  const isAlreadyPremium =
    playerUser?.isVerified === true ||
    playerUser?.isVerified === "blue" ||
    playerUser?.isVerified === "gold";

  const renderContent = () => {
    if (viewingQuotesForId) {
      const allPosts = activeArtistData.xPosts;
      const quotePosts = allPosts
        .filter((p) => p.quoteOf?.id === viewingQuotesForId)
        .sort((a, b) => b.likes - a.likes);
      return (
        <div className="h-full overflow-y-auto">
          <div className="sticky top-0 bg-black/80 backdrop-blur z-10 border-b border-zinc-800 p-3 flex items-center gap-4">
            <button
              onClick={() => setViewingQuotesForId(null)}
              className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 text-white" />
            </button>
            <h2 className="font-bold text-lg">Quotes</h2>
          </div>
          {quotePosts.length > 0 ? (
            quotePosts.map((post) => (
              <Post
                key={post.id}
                post={post}
                author={findUser(post.authorId)}
                onQuote={handleQuote}
                onQuoteHold={handleQuoteHold}
              />
            ))
          ) : (
            <div className="text-center p-8 text-zinc-500">No quotes yet.</div>
          )}
        </div>
      );
    }

    switch (activeTab) {
      case "For you":
        return <FeedView onQuote={handleQuote} onQuoteHold={handleQuoteHold} />;
      case "Explore":
        return (
          <ExploreView onQuote={handleQuote} onQuoteHold={handleQuoteHold} />
        );
      case "Messages":
        return <MessagesView />;
      case "Accounts":
        return <AccountsView />;
      default:
        return <FeedView onQuote={handleQuote} onQuoteHold={handleQuoteHold} />;
    }
  };

  return (
    <div className="bg-black text-white h-full flex flex-col pb-14">
      {showPremiumModal && (
        <XPremiumModal onClose={() => setShowPremiumModal(false)} />
      )}
      {isComposeModalOpen && playerUser && (
        <ComposeXPostModal
          user={playerUser}
          quotePost={quotePostTarget || undefined}
          onClose={() => {
            setIsComposeModalOpen(false);
            setQuotePostTarget(null);
          }}
          onPost={(payload) => {
            dispatch({ type: "POST_ON_X", payload });
            setIsComposeModalOpen(false);
            setQuotePostTarget(null);
          }}
        />
      )}
      <ConfirmationModal
        isOpen={showAppealConfirm}
        onClose={() => setShowAppealConfirm(false)}
        onConfirm={handleConfirmAppeal}
        title="Submit an appeal?"
        message="Are you sure you want to appeal your suspension? You can only submit one appeal per week."
        confirmText="Submit Appeal"
      />
      <header className="sticky top-0 bg-black/80 backdrop-blur-sm z-20 border-b border-zinc-700/70 p-3 flex items-center">
        <div className="w-1/3 flex justify-start">
          <button
            onClick={() => dispatch({ type: "CHANGE_VIEW", payload: "game" })}
            className="h-8 text-sm font-semibold text-zinc-300 border border-zinc-600 rounded-full px-4 flex items-center justify-center hover:bg-zinc-800 transition-colors"
          >
            Exit
          </button>
        </div>
        <div className="w-1/3 flex justify-center">
          <XIcon className="w-7 h-7" />
        </div>
        <div className="w-1/3 flex justify-end">
          {!isAlreadyPremium && !isActiveUserSuspended && playerUser && (
            <button
              onClick={() => setShowPremiumModal(true)}
              className="h-8 text-xs font-bold text-black bg-white rounded-full px-3 flex items-center justify-center hover:bg-zinc-200 transition-colors"
            >
              Premium
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-hidden w-full relative">
        {isActiveUserSuspended && xSuspensionStatus && (
          <div className="bg-black p-4 border-b border-zinc-700">
            <h2 className="text-2xl font-bold text-white">
              Your account is suspended
            </h2>
            <p className="text-zinc-400 mt-2">
              After careful review, we determined your account broke the Y
              Rules. Your account is permanently in read-only mode, which means
              you can’t post, Repost, or Like content. You won’t be able to
              create new accounts. If you think we got this wrong, you can{" "}
              {xSuspensionStatus.appealSentDate ? (
                <span className="text-zinc-500">appeal pending review.</span>
              ) : (
                <button
                  onClick={handleAppealClick}
                  className="text-blue-400 hover:underline"
                >
                  submit an appeal
                </button>
              )}
              .
            </p>
          </div>
        )}
        {renderContent()}
      </main>

      <div className="fixed bottom-20 right-4 z-30 flex flex-col gap-3">
        <button
          onClick={() =>
            dispatch({ type: "CHANGE_VIEW", payload: "xCreateSpace" })
          }
          disabled={isActiveUserSuspended || !playerUser}
          className="w-14 h-14 bg-[#7F56D9] rounded-full flex items-center justify-center shadow-lg hover:bg-[#6c48bd] transition-colors disabled:bg-zinc-600 disabled:cursor-not-allowed"
        >
          <svg
            className="w-7 h-7 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
            />
          </svg>
        </button>
        <button
          onClick={() => setIsComposeModalOpen(true)}
          disabled={isActiveUserSuspended || !playerUser}
          className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-600 transition-colors disabled:bg-zinc-600 disabled:cursor-not-allowed"
        >
          <PlusIcon className="w-7 h-7" />
        </button>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 h-14 bg-black border-t border-zinc-800 flex justify-around items-center z-30 pb-safe">
        <button
          onClick={() => setActiveTab("For you")}
          className={`p-2 ${activeTab === "For you" ? "text-white" : "text-zinc-500"}`}
        >
          <HomeIcon className="w-7 h-7" />
        </button>
        <button
          onClick={() => setActiveTab("Explore")}
          className={`p-2 ${activeTab === "Explore" ? "text-white" : "text-zinc-500"}`}
        >
          <SearchIcon className="w-7 h-7" />
        </button>
        <button
          onClick={() => setActiveTab("Accounts")}
          className={`p-2 ${activeTab === "Accounts" ? "text-white" : "text-zinc-500"}`}
        >
          <UserGroupIcon className="w-7 h-7" />
        </button>
        <button
          onClick={() => setActiveTab("Messages")}
          className={`${activeTab === "Messages" ? "text-white" : "text-zinc-500"}`}
        >
          <EnvelopeIcon className="w-7 h-7" />
        </button>
      </footer>
    </div>
  );
};

export default XView;
