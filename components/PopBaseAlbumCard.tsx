import React, { useEffect, useState } from "react";
import { PopBaseAlbumCardData } from "../types";
import {
  ExtractedCoverTheme,
  extractCoverTheme,
  getDeterministicFallbackTheme,
} from "../utils/colorExtractor";

interface PopBaseAlbumCardProps {
  data: PopBaseAlbumCardData;
}

const StarRow: React.FC<{ stars: number; color: string }> = ({ stars, color }) => (
  <div className="flex items-center justify-center gap-0.5 my-1">
    {[1, 2, 3, 4, 5].map((i) => (
      <svg
        key={i}
        className="w-2.5 h-2.5 sm:w-3 sm:h-3"
        viewBox="0 0 24 24"
        fill={i <= stars ? color : "none"}
        stroke={color}
        strokeWidth="2"
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ))}
  </div>
);

const BroadsheetContent: React.FC<{
  data: PopBaseAlbumCardData;
  theme: ExtractedCoverTheme;
  expanded?: boolean;
}> = ({ data, theme, expanded = false }) => {
  const borderStyle = { borderColor: theme.divider };

  return (
    <div
      className={`relative w-full select-none overflow-hidden transition-colors duration-300 ${
        expanded ? "p-5 sm:p-7 rounded-2xl" : "p-3 sm:p-4 rounded-xl border"
      }`}
      style={{
        backgroundColor: theme.bg,
        backgroundImage: `radial-gradient(circle at 50% 35%, ${theme.bg} 0%, ${theme.bgSecondary} 100%)`,
        color: theme.text,
        borderColor: theme.divider,
      }}
    >
      {/* Subtle newsprint paper grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0px, transparent 1px, transparent 3px)",
        }}
      />

      <div className="relative z-10">
        {/* TOP 3-COLUMN BROADSHEET SECTION */}
        <div className="grid grid-cols-[1fr_1.28fr_1fr] gap-2 sm:gap-3.5 items-start">
          {/* LEFT COLUMN: CHARTS Heat 200 + First Week Sales + Fork n' Pitch */}
          <div className="flex flex-col text-center">
            <div className="pb-2 border-b" style={borderStyle}>
              <div className="font-sans font-black uppercase tracking-tighter text-[11px] sm:text-sm leading-none">
                CHARTS
              </div>
              <div className="font-serif font-bold text-lg sm:text-2xl leading-none mt-0.5 tracking-tight">
                #{data.chartRank} Heat
              </div>
              <div className="font-serif text-[9px] sm:text-xs leading-tight mt-0.5 opacity-90">
                on the Heat 200
              </div>
            </div>

            <div className="py-2 border-b" style={borderStyle}>
              <div className="font-serif font-extrabold text-xl sm:text-3xl leading-none tracking-tight">
                {data.firstWeekSalesFormatted}
              </div>
              <div className="font-serif font-semibold text-[9px] sm:text-xs leading-tight mt-0.5">
                first week sales
              </div>
              <p className="font-serif italic text-[8px] sm:text-[10.5px] leading-snug mt-1 opacity-90">
                {data.salesHeadline}
              </p>
            </div>

            <div className="pt-2">
              <div className="font-sans font-black tracking-tight text-[11px] sm:text-sm leading-tight">
                Fork n’ Pitch
              </div>
              <div className="font-serif font-extrabold text-sm sm:text-lg leading-tight mt-0.5">
                {data.forkNPitch.score}
              </div>
              <p className="font-serif text-[8px] sm:text-[10px] leading-snug mt-1 opacity-90">
                “{data.forkNPitch.quote}”
              </p>
              <div className="font-serif italic text-[7.5px] sm:text-[9.5px] mt-1 opacity-80">
                — Fork n’ Pitch
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: Album Cover + Artist / Title / Subtitle */}
          <div className="flex flex-col items-center text-center">
            <div className="w-full aspect-square shadow-[0_10px_24px_rgba(0,0,0,0.32)] overflow-hidden bg-black/15">
              {data.coverArt ? (
                <img
                  src={data.coverArt}
                  alt={data.albumTitle}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-serif opacity-60">
                  {data.albumTitle}
                </div>
              )}
            </div>

            <div className="mt-2.5 sm:mt-3.5 px-1">
              <div className="font-serif italic text-xs sm:text-base leading-tight">
                {data.artistName}
              </div>
              <div className="font-serif italic font-semibold text-xl sm:text-3xl leading-[0.95] tracking-tight mt-0.5 break-words">
                {data.albumTitle}
              </div>
              <div className="font-sans font-semibold uppercase tracking-[0.2em] text-[7px] sm:text-[9.5px] mt-1.5 opacity-90">
                {data.subtitle}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: The LA Views + Falling Rocks + Varietee */}
          <div className="flex flex-col text-center">
            <div className="pb-2 border-b" style={borderStyle}>
              <div
                className="font-serif font-black tracking-tight text-[10px] sm:text-[13px] leading-tight"
                style={{ fontVariant: "small-caps" }}
              >
                The LA Views
              </div>
              <p className="font-serif text-[8px] sm:text-[10px] leading-snug mt-1 opacity-90">
                “{data.laViews.quote}”
              </p>
              <div className="font-serif italic text-[7.5px] sm:text-[9.5px] mt-1 opacity-80">
                — The LA Views
              </div>
            </div>

            <div className="py-2 border-b" style={borderStyle}>
              <div className="font-serif font-black text-[10.5px] sm:text-sm leading-tight tracking-tight">
                Falling Rocks
              </div>
              <div className="font-serif font-extrabold text-base sm:text-2xl leading-none mt-0.5">
                {data.fallingRocks.score}
              </div>
              <p className="font-serif text-[8px] sm:text-[10px] leading-snug mt-1 opacity-90">
                “{data.fallingRocks.quote}”
              </p>
              <div className="font-serif italic text-[7.5px] sm:text-[9.5px] mt-1 opacity-80">
                — Falling Rocks
              </div>
            </div>

            <div className="pt-2">
              <div className="font-serif italic font-black text-sm sm:text-lg leading-none">
                Varietee
              </div>
              <p className="font-serif text-[8px] sm:text-[10px] leading-snug mt-1 opacity-90">
                “{data.varietee.quote}”
              </p>
              <div className="font-serif italic text-[7.5px] sm:text-[9.5px] mt-1 opacity-80">
                — Varietee
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM 5-COLUMN REVIEW STRIP */}
        <div
          className="mt-3 sm:mt-4 pt-2.5 border-t grid grid-cols-5 gap-1.5 sm:gap-2 text-center"
          style={borderStyle}
        >
          {/* 1. MEN */}
          <div className="pr-1 border-r flex flex-col justify-between" style={borderStyle}>
            <div>
              <div className="font-sans font-black tracking-tighter text-[10px] sm:text-sm leading-none">
                MEN
              </div>
              <div className="font-serif font-extrabold text-xs sm:text-base mt-0.5">
                {data.men.score}
              </div>
              <p className="font-serif text-[7px] sm:text-[9.5px] leading-snug mt-0.5 opacity-90">
                “{data.men.quote}”
              </p>
            </div>
            <div className="font-serif italic text-[6.5px] sm:text-[8.5px] mt-1 opacity-80">
              — MEN
            </div>
          </div>

          {/* 2. ReviewWeekly */}
          <div className="px-0.5 border-r flex flex-col justify-between" style={borderStyle}>
            <div>
              <div className="font-sans font-extrabold tracking-tight text-[7.5px] sm:text-[10.5px] leading-none">
                ReviewWeekly
              </div>
              <div className="font-serif font-extrabold text-xs sm:text-base mt-0.5">
                {data.reviewWeekly.grade}
              </div>
              <p className="font-serif text-[7px] sm:text-[9.5px] leading-snug mt-0.5 opacity-90">
                “{data.reviewWeekly.quote}”
              </p>
            </div>
            <div className="font-serif italic text-[6.5px] sm:text-[8.5px] mt-1 opacity-80">
              — ReviewWeekly
            </div>
          </div>

          {/* 3. No Fadez */}
          <div className="px-0.5 border-r flex flex-col justify-between" style={borderStyle}>
            <div>
              <div className="font-sans font-bold tracking-tight text-[8.5px] sm:text-xs leading-none">
                No Fadez
              </div>
              <div className="font-serif font-extrabold text-xs sm:text-base mt-0.5">
                {data.noFadez.score}
              </div>
              <p className="font-serif text-[7px] sm:text-[9.5px] leading-snug mt-0.5 opacity-90">
                “{data.noFadez.quote}”
              </p>
            </div>
            <div className="font-serif italic text-[6.5px] sm:text-[8.5px] mt-1 opacity-80">
              — No Fadez
            </div>
          </div>

          {/* 4. complicit */}
          <div className="px-0.5 border-r flex flex-col justify-between" style={borderStyle}>
            <div>
              <div className="font-sans font-extrabold tracking-tight text-[8.5px] sm:text-xs leading-none">
                complicit
              </div>
              <div className="font-serif font-extrabold text-xs sm:text-base mt-0.5">
                {data.complicit.score}
              </div>
              <p className="font-serif text-[7px] sm:text-[9.5px] leading-snug mt-0.5 opacity-90">
                “{data.complicit.quote}”
              </p>
            </div>
            <div className="font-serif italic text-[6.5px] sm:text-[8.5px] mt-1 opacity-80">
              — complicit
            </div>
          </div>

          {/* 5. Peache Tunes */}
          <div className="pl-1 flex flex-col justify-between">
            <div>
              <div className="font-sans font-extrabold tracking-tight text-[7.5px] sm:text-[10.5px] leading-none">
                Peache Tunes
              </div>
              <StarRow stars={data.peacheTunes.stars} color={theme.text} />
              <p className="font-serif italic text-[7px] sm:text-[9.5px] leading-snug mt-0.5 opacity-90">
                “{data.peacheTunes.quote}”
              </p>
            </div>
            <div className="font-serif italic text-[6.5px] sm:text-[8.5px] mt-1 opacity-80">
              — Peache Tunes
            </div>
          </div>
        </div>

        {/* FOOTER STRIP: OUT NOW + Artist | Peache Tunes */}
        <div className="mt-2.5 sm:mt-3 flex items-center gap-2">
          <div className="flex-1 h-px" style={{ backgroundColor: theme.divider }} />
          <span className="font-serif font-bold tracking-[0.22em] text-[8px] sm:text-[11px] uppercase">
            OUT NOW
          </span>
          <div className="flex-1 h-px" style={{ backgroundColor: theme.divider }} />
          <div className="flex items-center gap-1.5 pl-1 shrink-0">
            <span className="font-serif italic font-semibold text-[9px] sm:text-xs">
              {data.artistName}
            </span>
            <span className="opacity-45 text-[10px]">|</span>
            <span className="font-sans font-semibold text-[8px] sm:text-[10px] tracking-tight">
              Peache Tunes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const PopBaseAlbumCard: React.FC<PopBaseAlbumCardProps> = ({ data }) => {
  const [theme, setTheme] = useState<ExtractedCoverTheme>(() =>
    getDeterministicFallbackTheme(`${data.artistName}-${data.albumTitle}`)
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    extractCoverTheme(data.coverArt, `${data.artistName}-${data.albumTitle}`).then(
      (extracted) => {
        if (!cancelled) setTheme(extracted);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [data.coverArt, data.artistName, data.albumTitle]);

  return (
    <>
      <div
        className="mt-2 cursor-pointer transition-transform active:scale-[0.99]"
        onClick={(e) => {
          e.stopPropagation();
          setIsModalOpen(true);
        }}
        title="Tap to expand"
      >
        <BroadsheetContent data={data} theme={theme} />
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            e.stopPropagation();
            setIsModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 text-sm font-bold"
              aria-label="Close graphic"
            >
              ✕
            </button>
            <BroadsheetContent data={data} theme={theme} expanded />
          </div>
        </div>
      )}
    </>
  );
};

export default PopBaseAlbumCard;
