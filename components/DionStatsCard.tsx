import React from "react";
import { DionStatsCardData } from "../types";

const GreenifyCircleIcon: React.FC<{ className?: string }> = ({
  className = "w-7 h-7",
}) => (
  <div
    className={`${className} rounded-full bg-[#1DB954] flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.65)] ring-1 ring-black/30`}
  >
    <svg viewBox="0 0 24 24" fill="#09090b" className="w-[62%] h-[62%]">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.24 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.24 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
    </svg>
  </div>
);

const DionWatermarkTop: React.FC = () => (
  <div className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded bg-black/55 backdrop-blur-xs">
    <span className="text-[9px] font-black tracking-[0.14em] text-white uppercase drop-shadow">
      DION STATS
    </span>
  </div>
);

export const DionStatsCard: React.FC<{ data: DionStatsCardData }> = ({ data }) => {
  const { variant, items } = data;
  if (!items || items.length === 0) return null;

  // TWEET 1: 3x3 song debuts with song cover, uppercase white title, yellow numbers, circular badge top-left
  if (variant === "song_debuts") {
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-zinc-800 bg-black relative select-none">
        <div className="pointer-events-none absolute top-2 left-2 z-20 w-9 h-9 rounded-full bg-white text-black shadow-lg flex flex-col items-center justify-center leading-none border border-black/15">
          <span className="text-[7px] font-black tracking-tight uppercase">
            dion
          </span>
          <span className="text-[7px] font-black tracking-tight uppercase">
            stats
          </span>
        </div>
        <div className="grid grid-cols-3 bg-black">
          {items.slice(0, 9).map((item, idx) => (
            <div
              key={`${item.title}_${idx}`}
              className="relative aspect-square overflow-hidden bg-zinc-900"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />
              <div className="absolute inset-x-1 bottom-1.5 text-center leading-none">
                <div className="text-[9px] sm:text-[10px] font-extrabold text-white uppercase tracking-tight truncate drop-shadow">
                  {item.title}
                </div>
                <div className="text-[18px] sm:text-[22px] font-black text-[#facc15] tracking-tight mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {item.valueText}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TWEET 2: 4x3 Heat 200 genre debuts — artist portraits, uppercase title, bold white units, center Greenify circle
  if (variant === "heat200_genre_debuts") {
    const showCenterLogo = items.length >= 9;
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-zinc-800 bg-black relative select-none">
        <DionWatermarkTop />
        {showCenterLogo && (
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <GreenifyCircleIcon className="w-8 h-8" />
          </div>
        )}
        <div className="grid grid-cols-4 bg-black">
          {items.slice(0, 12).map((item, idx) => (
            <div
              key={`${item.title}_${idx}`}
              className="relative aspect-square overflow-hidden bg-zinc-900"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-top"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
              <div className="absolute inset-x-1 bottom-1.5 text-center leading-none">
                <div className="text-[7px] sm:text-[8px] font-extrabold text-white/95 uppercase tracking-tight truncate drop-shadow">
                  {item.title}
                </div>
                <div className="text-[14px] sm:text-[18px] font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {item.valueText}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TWEET 3: 6x2 tall portrait collage comparing most-streamed songs all-time between player & beef artist
  if (variant === "beef_all_time") {
    const showCenterLogo = items.length > 6;
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-zinc-800 bg-black relative select-none">
        <DionWatermarkTop />
        {showCenterLogo && (
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <GreenifyCircleIcon className="w-7 h-7" />
          </div>
        )}
        <div className="grid grid-cols-6 bg-black">
          {items.slice(0, 12).map((item, idx) => (
            <div
              key={`${item.title}_${idx}`}
              className="relative aspect-[3/4] overflow-hidden bg-zinc-900"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-top"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
              <div className="absolute inset-x-0.5 bottom-1.5 text-center leading-none">
                <div className="text-[6.5px] sm:text-[7.5px] font-extrabold text-white/95 uppercase tracking-tight truncate drop-shadow">
                  {item.title}
                </div>
                <div className="text-[11px] sm:text-[13px] font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {item.valueText}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TWEET 4: 4x3 most-streamed songs of player — huge bold white number ON TOP of uppercase song title
  if (variant === "most_streamed_songs") {
    const showCenterLogo = items.length >= 9;
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-zinc-800 bg-black relative select-none">
        <DionWatermarkTop />
        {showCenterLogo && (
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <GreenifyCircleIcon className="w-8 h-8" />
          </div>
        )}
        <div className="grid grid-cols-4 bg-black">
          {items.slice(0, 12).map((item, idx) => (
            <div
              key={`${item.title}_${idx}`}
              className="relative aspect-square overflow-hidden bg-zinc-900"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
              <div className="absolute inset-x-1 bottom-1.5 text-center leading-none">
                <div className="text-[14px] sm:text-[18px] font-black text-white tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {item.valueText}
                </div>
                <div className="text-[7px] sm:text-[8px] font-extrabold text-white/95 uppercase tracking-tight truncate mt-0.5 drop-shadow">
                  {item.title}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TWEET 5: 3x3 last week comparison during beef — uppercase title -> +weekly -> total below
  if (variant === "beef_weekly") {
    return (
      <div className="mt-2 rounded-2xl overflow-hidden border border-zinc-800 bg-black relative select-none">
        <DionWatermarkTop />
        <div className="pointer-events-none absolute top-2 right-2 z-20">
          <GreenifyCircleIcon className="w-7 h-7" />
        </div>
        <div className="grid grid-cols-3 bg-black">
          {items.slice(0, 9).map((item, idx) => (
            <div
              key={`${item.title}_${idx}`}
              className="relative aspect-square overflow-hidden bg-zinc-900"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-top"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />
              <div className="absolute inset-x-1 bottom-1.5 text-center leading-none">
                <div className="text-[8px] sm:text-[9px] font-extrabold text-white/95 uppercase tracking-tight truncate drop-shadow">
                  {item.title}
                </div>
                <div className="text-[15px] sm:text-[19px] font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {item.valueText}
                </div>
                {item.subValueText && (
                  <div className="text-[8px] sm:text-[9px] font-bold text-white/85 tracking-tight mt-0.5 drop-shadow">
                    {item.subValueText}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TWEET 6: US Greenify all-time #1s by genre — top row 3 tall cards, bottom row 4 tall cards
  const topRow = items.slice(0, 3);
  const bottomRow = items.slice(3, 7);

  return (
    <div className="mt-2 rounded-2xl overflow-hidden border border-zinc-800 bg-black relative select-none">
      <DionWatermarkTop />
      <div className="pointer-events-none absolute top-2 right-2 z-20">
        <GreenifyCircleIcon className="w-7 h-7" />
      </div>
      <div
        className={`grid ${
          topRow.length === 1
            ? "grid-cols-1"
            : topRow.length === 2
            ? "grid-cols-2"
            : "grid-cols-3"
        } bg-black`}
      >
        {topRow.map((item, idx) => (
          <div
            key={`${item.title}_${idx}`}
            className="relative aspect-[3/4] overflow-hidden bg-zinc-900"
          >
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover object-top"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
            <div className="absolute inset-x-1.5 bottom-1.5 text-center leading-tight">
              {(item.extraTitles || []).slice(0, 4).map((songName, sIdx) => (
                <div
                  key={sIdx}
                  className="text-[7.5px] sm:text-[9px] font-black text-white uppercase tracking-tight truncate drop-shadow"
                >
                  {songName}
                </div>
              ))}
              <div className="text-[20px] sm:text-[24px] font-black text-white leading-none mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                {item.valueText}
              </div>
            </div>
          </div>
        ))}
      </div>
      {bottomRow.length > 0 && (
        <div
          className={`grid ${
            bottomRow.length <= 2
              ? "grid-cols-2"
              : bottomRow.length === 3
              ? "grid-cols-3"
              : "grid-cols-4"
          } bg-black`}
        >
          {bottomRow.map((item, idx) => (
            <div
              key={`${item.title}_b_${idx}`}
              className="relative aspect-[3/4] overflow-hidden bg-zinc-900"
            >
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-top"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
              <div className="absolute inset-x-1 bottom-1.5 text-center leading-tight">
                {(item.extraTitles || []).slice(0, 3).map((songName, sIdx) => (
                  <div
                    key={sIdx}
                    className="text-[6.5px] sm:text-[8px] font-black text-white uppercase tracking-tight truncate drop-shadow"
                  >
                    {songName}
                  </div>
                ))}
                <div className="text-[18px] sm:text-[22px] font-black text-white leading-none mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {item.valueText}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
