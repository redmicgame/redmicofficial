import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  List,
  Share,
  Star,
  X,
  Check,
  Radio,
  LogOut,
} from 'lucide-react';
import { useGame, formatNumber } from '../context/GameContext';
import { getArtistColorAvatar } from '../constants';
import {
  AlbumChartEntry,
  Artist,
  ArtistData,
  ChartEntry,
  GameDate,
  Group,
  Release,
  Song,
  VideoChartEntry,
} from '../types';
import {
  buildDeterministicHash,
  formatTrackDuration,
  formatUTunesDate,
  generateUTunesAlbumReview,
  getPopularityBars,
  getSeasonalHeroStyle,
  getUTunesPrice,
  UTunesReviewContent,
} from '../utils/utunesEditorial';

// --- TYPES ---
interface UTunesSong extends ChartEntry {
  price: string;
  duration: number;
  explicit: boolean;
  sales: number;
  genre: string;
  albumTitle?: string;
  releaseId?: string;
}

interface UTunesAlbum extends AlbumChartEntry {
  price: string;
  rating: number;
  reviewCount: number;
  isPreorder: boolean;
  songCount: number;
  releaseDate: GameDate;
  sales: number;
  genre: string;
  explicit: boolean;
  releaseType?: string;
  isExclusive?: boolean;
  exclusiveTo?: string;
  isDeluxe?: boolean;
  labelName?: string;
}

interface UTunesVideo extends VideoChartEntry {
  price: string;
  explicit: boolean;
  genre?: string;
}

interface UserReview {
  id: string;
  title: string;
  author: string;
  stars: number;
  date: string;
  body: string;
}

type UTunesViewMode =
  | 'home'
  | 'charts'
  | 'songChart'
  | 'albumChart'
  | 'videoChart'
  | 'ringtoneChart'
  | 'artist'
  | 'albumDetail';

interface StackItem {
  mode: UTunesViewMode;
  data?: any;
  title: string;
  backLabel?: string;
}

const GENRE_OPTIONS = [
  'All Genres',
  'Pop',
  'Hip-Hop/Rap',
  'R&B/Soul',
  'Country',
  'Rock',
  'Alternative',
  'Electronic',
  'Latin',
  'Soundtrack',
];

const HOLIDAY_KEYWORDS = [
  'christmas',
  'holiday',
  'winter',
  'snow',
  'santa',
  'mistletoe',
  'jingle',
  'noel',
  'xmas',
  'festive',
  'carol',
  'december',
];

const isHolidayTitle = (title: string): boolean => {
  const lower = (title || '').toLowerCase();
  return HOLIDAY_KEYWORDS.some((kw) => lower.includes(kw));
};

// --- SMALL REUSABLE UI PRIMITIVES (matching reference screenshots) ---
const ExplicitBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center justify-center w-[13px] h-[13px] rounded-[2px] bg-[#636366] text-black text-[8.5px] font-black leading-none shrink-0 align-middle ${className}`}
    title="Explicit"
  >
    E
  </span>
);

const StarRating: React.FC<{
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
}> = ({ rating, count, size = 'sm' }) => {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  const iconClass = size === 'md' ? 'w-3.5 h-3.5' : 'w-[11px] h-[11px]';
  return (
    <div className="inline-flex items-center gap-1">
      <div className="inline-flex items-center gap-[1px]">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`${iconClass} ${
              n <= rounded
                ? 'fill-[#FF9500] text-[#FF9500]'
                : 'fill-transparent text-[#FF9500]/75'
            }`}
            strokeWidth={1.6}
          />
        ))}
      </div>
      {typeof count === 'number' && count > 0 && (
        <span className="text-[11px] text-[#8E8E93] font-normal">({formatNumber(count)})</span>
      )}
    </div>
  );
};

const PricePill: React.FC<{
  price: string;
  purchased?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  small?: boolean;
}> = ({ price, purchased = false, onClick, small = false }) => (
  <button
    type="button"
    onClick={onClick}
    className={`shrink-0 rounded-full border font-semibold transition-colors whitespace-nowrap ${
      purchased
        ? 'border-[#34C759]/80 text-[#34C759] bg-[#34C759]/10'
        : 'border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/15 active:bg-[#0A84FF]/25'
    } ${small ? 'px-3 py-[3px] text-[12px]' : 'px-3.5 py-[4px] text-[13px]'}`}
  >
    {purchased ? 'OWNED' : price}
  </button>
);

const PopularityBars: React.FC<{ level: number }> = ({ level }) => {
  const lit = Math.max(1, Math.min(10, Math.round(level)));
  return (
    <div className="inline-flex items-end gap-[2px] h-3.5" aria-label={`Popularity ${lit} of 10`}>
      {Array.from({ length: 10 }).map((_, idx) => (
        <span
          key={idx}
          className={`w-[2px] h-[11px] rounded-[0.5px] ${
            idx < lit ? 'bg-[#8E8E93]' : 'bg-[#2C2C2E]'
          }`}
        />
      ))}
    </div>
  );
};

const PeacheDigitalMasterBadge: React.FC = () => (
  <div className="inline-flex items-center gap-2 text-[#D1D1D6]">
    <svg
      viewBox="0 0 36 18"
      className="w-7 h-3.5 text-white shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 14c-3.3 0-6-2.2-6-5s2.7-5 6-5c2.6 0 4.8 1.5 7 5s4.4 5 7 5c3.3 0 6-2.2 6-5s-2.7-5-6-5c-2.6 0-4.8 1.5-7 5s-4.4 5-7 5z" />
    </svg>
    <div className="leading-[1.05] text-[10px] font-semibold tracking-tight text-[#D1D1D6]">
      <div>Peache</div>
      <div>Digital Master</div>
    </div>
  </div>
);

const PeacheLogoGlyph: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12.5 5.2c1.1-1.9 3.1-2.8 4.8-2.4-.2 1.9-1.4 3.6-3.4 4.1 2.8.2 5.1 2.7 5.1 6.2 0 4.6-3.2 8.9-7 8.9-1.3 0-2.1-.5-2.7-.5s-1.5.5-2.8.5c-3.5 0-6.5-4.1-6.5-8.7 0-3.8 2.4-6.4 5.8-6.4 1.2 0 2.3.5 3.1.9.7-.4 1.6-.8 2.5-.8.4 0 .7 0 1.1.1z" />
  </svg>
);

const SectionHeader: React.FC<{
  title: string;
  onSeeAll?: () => void;
}> = ({ title, onSeeAll }) => (
  <div className="flex items-center justify-between px-4 mb-3">
    <h2 className="text-[20px] font-bold tracking-tight text-white truncate pr-2">
      {title}
    </h2>
    {onSeeAll && (
      <button
        type="button"
        onClick={onSeeAll}
        className="inline-flex items-center text-[14px] text-[#8E8E93] hover:text-white shrink-0 transition-colors"
      >
        See All
        <ChevronRight className="w-4 h-4 -mr-0.5" />
      </button>
    )}
  </div>
);

const AlbumSquareCard: React.FC<{
  album: UTunesAlbum;
  rank?: number;
  onClick: () => void;
}> = ({ album, rank, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-[106px] sm:w-[116px] shrink-0 text-left group snap-start"
  >
    <div className="w-full aspect-square rounded-[5px] overflow-hidden bg-zinc-900 border border-white/[0.08] mb-1.5">
      <img
        src={album.coverArt || getArtistColorAvatar(album.artist || album.title)}
        alt={album.title}
        className="w-full h-full object-cover group-active:scale-[0.98] transition-transform"
        onError={(e) => {
          e.currentTarget.src = getArtistColorAvatar(album.artist || album.title);
        }}
      />
    </div>
    <div className="flex items-start gap-1">
      <p className="text-[12.5px] leading-[1.2] text-white font-normal line-clamp-2 flex-1">
        {typeof rank === 'number' ? `${rank}. ` : ''}
        {album.title}
      </p>
      {album.explicit && <ExplicitBadge className="mt-[2px]" />}
    </div>
    <p className="text-[12px] text-[#8E8E93] truncate mt-0.5">{album.artist}</p>
  </button>
);

const VideoWideCard: React.FC<{
  video: UTunesVideo;
  rank?: number;
  onClick?: () => void;
}> = ({ video, rank, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-[172px] shrink-0 text-left group snap-start"
  >
    <div className="w-full aspect-video rounded-[5px] overflow-hidden bg-zinc-900 border border-white/[0.08] mb-1.5">
      <img
        src={video.thumbnail || getArtistColorAvatar(video.artist || video.title)}
        alt={video.title}
        className="w-full h-full object-cover group-active:scale-[0.98] transition-transform"
        onError={(e) => {
          e.currentTarget.src = getArtistColorAvatar(video.artist || video.title);
        }}
      />
    </div>
    <div className="flex items-start gap-1">
      <p className="text-[12.5px] leading-[1.2] text-white font-normal line-clamp-2 flex-1">
        {typeof rank === 'number' ? `${rank}. ` : ''}
        {video.title}
      </p>
      {video.explicit && <ExplicitBadge className="mt-[2px]" />}
    </div>
    <p className="text-[12px] text-[#8E8E93] truncate mt-0.5">{video.artist}</p>
  </button>
);

// --- HORIZONTAL PAGED SONG COLUMNS (3 or 4 rows per column, peeking next column!) ---
const SongColumnCarousel: React.FC<{
  songs: UTunesSong[];
  rowsPerCol: 3 | 4;
  showRank?: boolean;
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
  onOpenSong?: (song: UTunesSong) => void;
}> = ({ songs, rowsPerCol, showRank = false, purchasedIds, onBuy, onOpenSong }) => {
  const columns = useMemo(() => {
    const out: UTunesSong[][] = [];
    for (let i = 0; i < Math.min(songs.length, rowsPerCol * 3); i += rowsPerCol) {
      out.push(songs.slice(i, i + rowsPerCol));
    }
    return out;
  }, [songs, rowsPerCol]);

  if (columns.length === 0) return null;

  return (
    <div className="flex gap-4 overflow-x-auto px-4 pb-1 snap-x snap-mandatory no-scrollbar">
      {columns.map((col, colIdx) => (
        <div
          key={colIdx}
          className="w-[84%] sm:w-[330px] shrink-0 snap-start divide-y divide-white/[0.1]"
        >
          {col.map((song, rowIdx) => {
            const rankNum = colIdx * rowsPerCol + rowIdx + 1;
            const subtitle = [song.artist, song.albumTitle || `${song.title} - Single`]
              .filter(Boolean)
              .join(' - ');
            return (
              <div
                key={song.uniqueId}
                className="flex items-center gap-2.5 py-2 first:pt-0"
              >
                <button
                  type="button"
                  onClick={() => onOpenSong?.(song)}
                  className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                >
                  <img
                    src={song.coverArt || getArtistColorAvatar(song.artist || song.title)}
                    alt={song.title}
                    className="w-[50px] h-[50px] rounded-[4px] object-cover border border-white/[0.08] shrink-0"
                    onError={(e) => {
                      e.currentTarget.src = getArtistColorAvatar(song.artist || song.title);
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[14px] text-white font-normal truncate leading-tight">
                        {showRank ? `${rankNum}. ` : ''}
                        {song.title}
                      </p>
                      {song.explicit && <ExplicitBadge />}
                    </div>
                    <p className="text-[12px] text-[#8E8E93] truncate mt-0.5 leading-tight">
                      {subtitle}
                    </p>
                  </div>
                </button>
                <PricePill
                  price={song.price}
                  purchased={purchasedIds.has(song.uniqueId)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onBuy(song.uniqueId);
                  }}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// --- DATA HOOK ---
const useUTunesData = () => {
  const { gameState, allPlayerArtists, activeArtist, activeArtistData } = useGame();
  const {
    billboardHot100,
    billboardTopAlbums,
    npcs,
    npcAlbums,
    artistsData,
    spotifyGlobalMusicVideos,
    youViewGlobalMusicVideos,
    soundtrackAlbums,
  } = gameState;

  const allSongs = useMemo<UTunesSong[]>(() => {
    const entries: any[] = [...billboardHot100];
    const billboardSongIds = new Set(
      billboardHot100.filter((e) => e.isPlayerSong).map((e) => e.songId)
    );

    for (const artistId in artistsData) {
      const aData = artistsData[artistId];
      const artist = allPlayerArtists.find((a) => a.id === artistId);
      const isSongExclusiveToOther = (s: Song) => {
        const rel = aData.releases.find((r) => r.id === s.releaseId);
        if (
          s.isExclusive &&
          s.exclusiveTo &&
          s.exclusiveTo !== 'iTunes' &&
          !s.exclusivePlatforms?.includes('iTunes')
        )
          return true;
        if (
          rel?.isExclusive &&
          rel.exclusiveTo &&
          rel.exclusiveTo !== 'iTunes' &&
          !rel.exclusivePlatforms?.includes('iTunes')
        )
          return true;
        return false;
      };
      aData.songs
        .filter((s) => {
          const rel = s.releaseId ? aData.releases.find((r) => r.id === s.releaseId) : undefined;
          return s.isReleased && !s.isTakenDown && !rel?.isTakenDown && !isSongExclusiveToOther(s);
        })
        .forEach((song) => {
          const rel = song.releaseId ? aData.releases.find((r) => r.id === song.releaseId) : undefined;
          if (!billboardSongIds.has(song.id)) {
            entries.push({
              rank: 101,
              lastWeek: null,
              peak: 101,
              weeksOnChart: 1,
              title: song.title,
              artist: artist?.name || 'Unknown',
              coverArt: song.coverArt,
              isPlayerSong: true,
              songId: song.id,
              uniqueId: song.id,
              weeklyStreams: song.lastWeekStreams || song.streams || 0,
              genre: song.genre || 'Pop',
              albumTitle: rel ? rel.title : `${song.title} - Single`,
              releaseId: rel?.id,
            });
          }

          if (song.itunesVersions) {
            song.itunesVersions.forEach((iv) => {
              entries.push({
                rank: 101,
                lastWeek: null,
                peak: 101,
                weeksOnChart: 1,
                title: iv.title,
                artist: artist?.name || 'Unknown',
                coverArt: iv.coverArt,
                isPlayerSong: true,
                songId: song.id,
                uniqueId: iv.id,
                weeklyStreams: 0,
                isItunesVersion: true,
                itunesSales: iv.weeklySales || 0,
                itunesPriceString: `$${iv.price}`,
                itunesDuration: song.duration,
                itunesExplicit: song.explicit,
                genre: song.genre || 'Pop',
                albumTitle: `${iv.title} - Single`,
                releaseId: rel?.id,
              });
            });
          }
        });
    }

    return entries
      .map((entry) => {
        const hash = buildDeterministicHash(entry.uniqueId || entry.title || 'song');
        let duration = entry.isItunesVersion
          ? entry.itunesDuration
          : 155 + (hash % 110);
        let explicit = entry.isItunesVersion ? !!entry.itunesExplicit : hash % 4 === 0;
        let boost = 1;
        let genre = entry.genre || 'Pop';
        let albumTitle = entry.albumTitle || `${entry.title} - Single`;
        let releaseId = entry.releaseId;

        if (entry.isPlayerSong && entry.songId) {
          for (const artistId in artistsData) {
            const aData = artistsData[artistId];
            const song = aData.songs.find((s) => s.id === entry.songId);
            if (song) {
              duration = song.duration || duration;
              explicit = !!song.explicit;
              genre = song.genre || genre;
              const rel = song.releaseId
                ? aData.releases.find((r) => r.id === song.releaseId)
                : undefined;
              albumTitle = rel
                ? rel.type === 'Single'
                  ? `${rel.title} - Single`
                  : rel.title
                : `${song.title} - Single`;
              releaseId = rel?.id;

              const pushWeek = aData.lastPushToItunesWeek;
              const currentWeek = gameState.date.year * 52 + gameState.date.week;
              if (
                !entry.isItunesVersion &&
                aData.lastPushedSongId === entry.songId &&
                pushWeek &&
                currentWeek - pushWeek <= 1
              ) {
                boost = 6;
              }
              break;
            }
          }
        } else {
          const npc = npcs.find((n) => n.uniqueId === entry.uniqueId);
          if (npc?.genre) genre = npc.genre;
        }

        const divisor = 750 + (hash % 250);
        const sales = entry.isItunesVersion
          ? entry.itunesSales
          : Math.floor(((entry.weeklyStreams || 0) / divisor) * boost);

        return {
          ...entry,
          price: entry.isItunesVersion
            ? entry.itunesPriceString
            : getUTunesPrice(entry.uniqueId, 'song', 0, entry.itunesPrice),
          duration,
          explicit,
          sales,
          genre,
          albumTitle,
          releaseId,
        } as UTunesSong;
      })
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 100)
      .map((song, index) => {
        const baselineSales = 1100 + (index % 7) * 65 + (100 - index) * 150;
        return {
          ...song,
          sales: Math.max(song.sales, Math.floor(baselineSales)),
          rank: index + 1,
        };
      });
  }, [billboardHot100, artistsData, allPlayerArtists, gameState.date.year, gameState.date.week, npcs]);

  const allAlbums = useMemo<UTunesAlbum[]>(() => {
    const entries: any[] = [...billboardTopAlbums];
    const billboardAlbumIds = new Set(
      billboardTopAlbums.filter((e) => e.isPlayerAlbum).map((e) => e.albumId)
    );

    for (const artistId in artistsData) {
      const aData = artistsData[artistId];
      const artist = allPlayerArtists.find((a) => a.id === artistId);
      const isAlbumExclusiveToOther = (r: Release) =>
        r.isExclusive &&
        r.exclusiveTo &&
        r.exclusiveTo !== 'iTunes' &&
        !r.exclusivePlatforms?.includes('iTunes');

      aData.releases
        .filter(
          (r) =>
            r.isReleased &&
            !r.isTakenDown &&
            !billboardAlbumIds.has(r.id) &&
            !isAlbumExclusiveToOther(r)
        )
        .forEach((release) => {
          let totalWeeklyActivity = 0;
          release.songIds.forEach((songId) => {
            const song = aData.songs.find((s) => s.id === songId);
            if (song) {
              totalWeeklyActivity += song.lastWeekStreams || 0;
              const remixes = aData.songs.filter(
                (s) => s.isReleased && s.remixOfSongId === song.id
              );
              remixes.forEach((r) => (totalWeeklyActivity += r.lastWeekStreams || 0));
            }
          });
          entries.push({
            rank: 201,
            lastWeek: null,
            peak: 201,
            weeksOnChart: 1,
            title: release.title,
            artist: artist?.name || 'Unknown',
            coverArt: release.coverArt,
            isPlayerAlbum: true,
            albumId: release.id,
            uniqueId: release.id,
            weeklyActivity: Math.floor(totalWeeklyActivity / 1500),
            weeklySales: 0,
            isExclusive: release.isExclusive,
            exclusiveTo: release.exclusiveTo,
            isDeluxe: !!release.standardEditionId,
            labelName: release.releasingLabel?.name || 'Independent',
            releaseType: release.type,
          });
        });

      aData.labelSubmissions
        .filter((s) => s.hasCountdownPage && s.status === 'scheduled')
        .forEach((sub) => {
          const release = sub.release;
          entries.push({
            rank: 201,
            lastWeek: null,
            peak: 201,
            weeksOnChart: 1,
            title: release.title,
            artist: artist?.name || 'Unknown',
            label: release.releasingLabel?.name || 'Independent',
            coverArt: release.coverArt,
            isPlayerAlbum: true,
            albumId: sub.id,
            uniqueId: sub.id,
            weeklyActivity: 50 * ((aData.followers || 0) / 10000),
            weeklySales: 0,
            labelName: release.releasingLabel?.name || 'Independent',
            releaseType: release.type,
          });
        });
    }

    return entries
      .map((entry) => {
        const hash = buildDeterministicHash(entry.uniqueId || entry.title || 'album');
        let rating = 4 + ((hash % 10) / 10);
        let reviewCount = Math.max(1, Math.floor(((entry.weeklyActivity || 80) * 0.4) + (hash % 45)));
        let isPreorder = false;
        let songCount = 10;
        let releaseDate = gameState.date;
        let genre = 'Pop';
        let explicit = hash % 3 === 0;
        let labelName = entry.labelName || entry.label || 'Universal Records';
        let releaseType = entry.releaseType || 'Album';

        if (entry.isPlayerAlbum && entry.albumId) {
          for (const artistId in artistsData) {
            const artistData = artistsData[artistId];
            const release = artistData.releases.find((r) => r.id === entry.albumId);
            if (release) {
              const linkedSongs = release.songIds
                .map((id) => artistData.songs.find((s) => s.id === id))
                .filter((s): s is Song => !!s);
              const qualitySum = linkedSongs.reduce((sum, s) => sum + (s.quality || 0), 0);
              const avgQuality = qualitySum / (linkedSongs.length || 1);
              rating = (avgQuality / 100) * 3.2 + 1.8 + (((hash % 7) - 3) * 0.08);
              reviewCount = Math.max(
                1,
                Math.floor((entry.weeklyActivity || 5) * 1.4 + (hash % 30))
              );
              songCount = release.songIds.length || 1;
              releaseDate = release.releaseDate;
              genre = linkedSongs[0]?.genre || 'Pop';
              explicit = linkedSongs.some((s) => s.explicit);
              labelName = release.releasingLabel?.name || 'Independent';
              releaseType = release.type;

              const submission = artistData.labelSubmissions.find(
                (s) => s.release.id === entry.albumId && s.status === 'scheduled'
              );
              if (submission?.projectReleaseDate) {
                isPreorder =
                  submission.projectReleaseDate.year * 52 +
                    submission.projectReleaseDate.week >
                  gameState.date.year * 52 + gameState.date.week;
              }
              break;
            }
            const upcomingSubmission = artistData.labelSubmissions.find(
              (s) => s.id === entry.albumId
            );
            if (upcomingSubmission && upcomingSubmission.status === 'scheduled') {
              rating = 0;
              reviewCount = 0;
              songCount = upcomingSubmission.release.songIds.length || 1;
              releaseDate = upcomingSubmission.projectReleaseDate || gameState.date;
              isPreorder = true;
              releaseType = upcomingSubmission.release.type;
              break;
            }
          }
        } else {
          const npcAlbum = npcAlbums.find((a) => a.uniqueId === entry.uniqueId);
          if (npcAlbum) {
            songCount = npcAlbum.songIds.length || 10;
            genre = npcAlbum.genre || genre;
            releaseDate = npcAlbum.releaseDate || gameState.date;
          }
        }

        const divisor = 750 + (hash % 250);
        const sales =
          entry.itunesSales !== undefined && entry.itunesSales > 0
            ? entry.itunesSales
            : Math.floor(
                (entry.weeklyActivity || entry.weeklySales * divisor || 100000) / divisor
              );

        return {
          ...entry,
          price: getUTunesPrice(entry.uniqueId, 'album', songCount),
          rating: isPreorder ? 0 : Math.max(1, Math.min(5, rating)),
          reviewCount,
          isPreorder,
          songCount,
          releaseDate,
          sales,
          genre,
          explicit,
          labelName,
          releaseType,
        } as UTunesAlbum;
      })
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 100)
      .map((album, index) => {
        const baselineSales = 800 + (index % 9) * 55 + (100 - index) * 120;
        return {
          ...album,
          sales: album.sales > 0 ? album.sales : Math.floor(baselineSales),
          rank: index + 1,
        };
      });
  }, [billboardTopAlbums, artistsData, gameState.date, allPlayerArtists, npcAlbums]);

  const allVideos = useMemo<UTunesVideo[]>(() => {
    const source: VideoChartEntry[] = [
      ...(youViewGlobalMusicVideos || []),
      ...(spotifyGlobalMusicVideos || []),
    ];
    const seen = new Set<string>();
    const list: UTunesVideo[] = [];

    for (const artistId in artistsData) {
      const aData = artistsData[artistId];
      const artist = allPlayerArtists.find((a) => a.id === artistId);
      (aData.videos || []).forEach((v) => {
        if (v.isShort) return;
        const key = v.id;
        if (seen.has(key)) return;
        seen.add(key);
        const hash = buildDeterministicHash(v.id + v.title);
        const title =
          v.type === 'Live Performance' && !v.title.includes('Peache Music')
            ? v.title
            : v.title;
        list.push({
          rank: 0,
          lastWeek: null,
          peak: 1,
          weeksOnChart: 1,
          title,
          artist: artist?.name || 'Artist',
          thumbnail: v.thumbnail,
          isPlayerVideo: true,
          videoId: v.id,
          uniqueId: v.id,
          weeklyViews: v.lastWeekViews || v.views || 0,
          totalViews: v.views || 0,
          videoType: v.type,
          artistId,
          price: getUTunesPrice(v.id, 'video'),
          explicit: hash % 4 === 0,
        });
      });
    }

    source.forEach((entry) => {
      if (seen.has(entry.uniqueId)) return;
      seen.add(entry.uniqueId);
      const hash = buildDeterministicHash(entry.uniqueId + entry.title);
      list.push({
        ...entry,
        price: getUTunesPrice(entry.uniqueId, 'video'),
        explicit: hash % 4 === 0,
      });
    });

    return list
      .sort((a, b) => (b.weeklyViews || b.totalViews || 0) - (a.weeklyViews || a.totalViews || 0))
      .slice(0, 60)
      .map((v, i) => ({ ...v, rank: i + 1 }));
  }, [youViewGlobalMusicVideos, spotifyGlobalMusicVideos, artistsData, allPlayerArtists]);

  const findArtistByName = (name: string) => {
    const player = allPlayerArtists.find((a) => a.name === name);
    if (player) return { ...player, isPlayer: true };
    return {
      id: `npc_${name}`,
      name,
      image: getArtistColorAvatar(name),
      isPlayer: false,
    };
  };

  const getArtistSongs = (artistName: string) =>
    allSongs.filter((s) => s.artist === artistName);
  const getArtistAlbums = (artistName: string) =>
    allAlbums.filter((a) => a.artist === artistName);
  const getArtistVideos = (artistName: string) =>
    allVideos.filter((v) => v.artist === artistName);

  const getAlbumDetails = (albumId: string) => {
    const album = allAlbums.find((a) => a.albumId === albumId || a.uniqueId === albumId);
    if (!album) return null;

    let tracks: (UTunesSong & { isAvailable: boolean })[] = [];
    let matchedArtist: Artist | Group | undefined;
    let matchedArtistData: ArtistData | undefined;
    let matchedRelease: Release | undefined;

    if (album.isPlayerAlbum) {
      for (const artistId in artistsData) {
        const artistData = artistsData[artistId];
        const release = artistData.releases.find((r) => r.id === album.albumId);
        const submission = artistData.labelSubmissions.find(
          (s) => s.id === album.albumId || s.release.id === album.albumId
        );
        const actualRelease = release || submission?.release;
        if (actualRelease) {
          matchedArtist = allPlayerArtists.find((a) => a.id === artistId);
          matchedArtistData = artistData;
          matchedRelease = release;
          const releasedSingles = new Set(
            submission?.singlesToRelease?.map((s) => s.songId) || []
          );
          tracks = actualRelease.songIds
            .map((songId, idx) => {
              const song = artistData.songs.find((s) => s.id === songId);
              if (!song) return null;
              const chartSongData = allSongs.find((s) => s.songId === songId);
              const baseSong: UTunesSong = chartSongData || {
                rank: 0,
                lastWeek: null,
                peak: 0,
                weeksOnChart: 0,
                title: song.title,
                artist: album.artist,
                coverArt: song.coverArt,
                isPlayerSong: true,
                songId: song.id,
                uniqueId: song.id,
                weeklyStreams: song.lastWeekStreams || song.streams || 0,
                price: getUTunesPrice(song.id, 'song', 0, song.itunesPrice),
                duration: song.duration || 195,
                explicit: !!song.explicit,
                sales: song.sales || 0,
                genre: song.genre || album.genre,
                albumTitle: album.title,
              };
              const isRevealed =
                actualRelease.isTracklistRevealed ||
                releasedSingles.has(song.id) ||
                song.isPreReleaseSingle;
              const finalTitle =
                album.isPreorder && !isRevealed ? `Track ${idx + 1}` : song.title;

              return {
                ...baseSong,
                title: finalTitle,
                artist: album.isPreorder && !isRevealed ? '' : album.artist,
                coverArt: song.coverArt || album.coverArt,
                isAvailable: album.isPreorder
                  ? song.isPreReleaseSingle === true || releasedSingles.has(song.id)
                  : true,
              };
            })
            .filter((s): s is UTunesSong & { isAvailable: boolean } => !!s);
          break;
        }
      }
    } else {
      const npcAlbum = npcAlbums.find((a) => a.uniqueId === album.uniqueId);
      if (npcAlbum) {
        tracks = npcAlbum.songIds
          .map((id) => {
            const song = npcs.find((s) => s.uniqueId === id);
            if (!song) return null;
            const hash = buildDeterministicHash(song.uniqueId + song.title);
            const chartData = allSongs.find((s) => s.uniqueId === id);
            const baseSong: UTunesSong = chartData || {
              rank: 0,
              lastWeek: null,
              peak: 0,
              weeksOnChart: 0,
              isPlayerSong: false,
              songId: undefined,
              uniqueId: song.uniqueId,
              weeklyStreams: (song.basePopularity || 40) * 25_000,
              price: getUTunesPrice(song.uniqueId, 'song'),
              duration: 165 + (hash % 95),
              explicit: hash % 4 === 0,
              title: song.title,
              artist: song.artist,
              coverArt: album.coverArt,
              sales: 0,
              genre: song.genre || album.genre,
              albumTitle: album.title,
            };

            return {
              ...baseSong,
              title: song.title,
              artist: song.artist,
              coverArt: album.coverArt,
              isAvailable: true,
            };
          })
          .filter((s): s is UTunesSong & { isAvailable: boolean } => !!s);
      }
    }

    // Fallback single-track representation if a single has no songIds linked
    if (tracks.length === 0) {
      tracks = [
        {
          rank: album.rank,
          lastWeek: null,
          peak: album.peak,
          weeksOnChart: album.weeksOnChart,
          title: album.title,
          artist: album.artist,
          coverArt: album.coverArt,
          isPlayerSong: album.isPlayerAlbum,
          uniqueId: `${album.uniqueId}_track1`,
          weeklyStreams: album.weeklyActivity * 1500,
          price: album.price,
          duration: 192,
          explicit: album.explicit,
          sales: album.sales,
          genre: album.genre,
          albumTitle: album.title,
          isAvailable: true,
        },
      ];
    }

    const editorialReview: UTunesReviewContent | null = generateUTunesAlbumReview({
      albumTitle: album.title,
      artistName: album.artist,
      genre: album.genre,
      year: album.releaseDate?.year || gameState.date.year,
      trackCount: tracks.length,
      isPlayerAlbum: album.isPlayerAlbum,
      albumId: album.albumId || album.uniqueId,
      artist: matchedArtist,
      artistData: matchedArtistData,
      release: matchedRelease,
      leadTrackTitle: tracks[0]?.title,
      gameState,
    });

    return {
      ...album,
      tracks,
      editorialReview,
    };
  };

  return {
    gameState,
    activeArtist,
    activeArtistData,
    allSongs,
    allAlbums,
    allVideos,
    soundtrackAlbums: soundtrackAlbums || [],
    findArtistByName,
    getArtistSongs,
    getArtistAlbums,
    getArtistVideos,
    getAlbumDetails,
  };
};

// --- TOP NAVIGATION BAR (exact Liquid Glass header from screenshots 1 & 5) ---
const UTunesHeader: React.FC<{
  viewStack: StackItem[];
  currentTab: 'featured' | 'charts';
  onTabChange: (tab: 'featured' | 'charts') => void;
  onBack: () => void;
  onOpenGenres: () => void;
  onOpenMenu: () => void;
  onShare: () => void;
  selectedGenre: string;
}> = ({
  viewStack,
  currentTab,
  onTabChange,
  onBack,
  onOpenGenres,
  onOpenMenu,
  onShare,
  selectedGenre,
}) => {
  const currentView = viewStack[viewStack.length - 1];
  const isRoot = viewStack.length === 1;
  const prevView = !isRoot ? viewStack[viewStack.length - 2] : null;
  const backLabel =
    currentView.backLabel || prevView?.title || (currentTab === 'charts' ? 'Charts' : 'Music');

  if (isRoot) {
    return (
      <header className="shrink-0 z-30 bg-black/90 backdrop-blur-xl px-3.5 pt-2.5 pb-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenGenres}
          className={`h-[38px] px-4 rounded-full border text-[15px] font-medium backdrop-blur-xl transition-colors shrink-0 ${
            selectedGenre !== 'All Genres'
              ? 'bg-[#0A84FF]/25 border-[#0A84FF]/60 text-white'
              : 'bg-white/[0.08] border-white/[0.14] text-white hover:bg-white/[0.14]'
          }`}
        >
          {selectedGenre === 'All Genres' ? 'Genres' : selectedGenre.split('/')[0]}
        </button>

        <div className="flex items-center p-[3px] rounded-full bg-white/[0.08] border border-white/[0.14] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => onTabChange('featured')}
            className={`h-[32px] px-4 rounded-full text-[14px] font-semibold transition-all ${
              currentTab === 'featured'
                ? 'bg-white/[0.18] text-white shadow-sm'
                : 'text-white/85 hover:text-white'
            }`}
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => onTabChange('charts')}
            className={`h-[32px] px-4 rounded-full text-[14px] font-semibold transition-all ${
              currentTab === 'charts'
                ? 'bg-white/[0.18] text-white shadow-sm'
                : 'text-white/85 hover:text-white'
            }`}
          >
            Charts
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenMenu}
          className="w-[38px] h-[38px] rounded-full bg-white/[0.08] border border-white/[0.14] backdrop-blur-xl flex items-center justify-center text-white hover:bg-white/[0.14] shrink-0"
          aria-label="Store menu"
        >
          <List className="w-[18px] h-[18px]" />
        </button>
      </header>
    );
  }

  return (
    <header className="shrink-0 z-30 bg-black/90 backdrop-blur-xl px-3.5 pt-2.5 pb-2.5 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={onBack}
        className="h-[36px] pl-2 pr-3.5 rounded-full bg-white/[0.08] border border-white/[0.14] backdrop-blur-xl inline-flex items-center gap-0.5 text-[15px] font-medium text-white hover:bg-white/[0.14] max-w-[140px] shrink-0"
      >
        <ChevronLeft className="w-5 h-5 -ml-0.5 shrink-0" />
        <span className="truncate">{backLabel}</span>
      </button>

      {currentView.mode !== 'albumDetail' ? (
        <h1 className="text-[16px] font-bold text-white truncate px-1 text-center flex-1">
          {currentView.title}
        </h1>
      ) : (
        <div className="flex-1" />
      )}

      <div className="w-[36px] flex justify-end shrink-0">
        {currentView.mode === 'albumDetail' && (
          <button
            type="button"
            onClick={onShare}
            className="w-[36px] h-[36px] rounded-full bg-white/[0.08] border border-white/[0.14] backdrop-blur-xl flex items-center justify-center text-white hover:bg-white/[0.14]"
            aria-label="Share"
          >
            <Share className="w-[17px] h-[17px]" />
          </button>
        )}
      </div>
    </header>
  );
};

// --- FEATURED HOMEPAGE ---
const UTunesFeatured: React.FC<{
  data: ReturnType<typeof useUTunesData>;
  selectedGenre: string;
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
  navigateTo: (mode: UTunesViewMode, data?: any, title?: string, backLabel?: string) => void;
  onOpenSong: (song: UTunesSong) => void;
}> = ({ data, selectedGenre, purchasedIds, onBuy, navigateTo, onOpenSong }) => {
  const { gameState, activeArtist, activeArtistData, allSongs, allAlbums, soundtrackAlbums } =
    data;
  const week = gameState.date?.week || 1;
  const year = gameState.date?.year || 2026;
  const seasonal = getSeasonalHeroStyle(week);

  const isHolidaySeason = week >= 45 && week <= 52;
  const showBestOfArtist =
    week >= 30 &&
    week <= 35 &&
    !!activeArtist &&
    (activeArtistData?.popularity || 0) >= 95;
  const showBestAlbumsOfYear = week >= 48 && week <= 52;

  const filterByGenre = <T extends { genre?: string }>(items: T[]): T[] => {
    if (selectedGenre === 'All Genres') return items;
    const key = selectedGenre.split('/')[0].toLowerCase();
    const matched = items.filter((item) =>
      (item.genre || '').toLowerCase().includes(key)
    );
    return matched.length > 0 ? matched : items;
  };

  const filteredAlbums = useMemo(() => filterByGenre(allAlbums), [allAlbums, selectedGenre]);
  const filteredSongs = useMemo(() => filterByGenre(allSongs), [allSongs, selectedGenre]);

  const newMusicAlbums = useMemo(() => {
    return [...filteredAlbums]
      .sort((a, b) => {
        const ya = (a.releaseDate?.year || 0) * 52 + (a.releaseDate?.week || 0);
        const yb = (b.releaseDate?.year || 0) * 52 + (b.releaseDate?.week || 0);
        return yb - ya;
      })
      .slice(0, 14);
  }, [filteredAlbums]);

  const bestOfArtistAlbums = useMemo(() => {
    if (!showBestOfArtist || !activeArtist) return [];
    return allAlbums.filter((a) => a.artist === activeArtist.name);
  }, [showBestOfArtist, activeArtist, allAlbums]);

  const bestAlbumsOfYear = useMemo(() => {
    const thisYear = filteredAlbums.filter((a) => (a.releaseDate?.year || year) === year);
    const pool = thisYear.length >= 4 ? thisYear : filteredAlbums;
    return [...pool].sort((a, b) => b.sales - a.sales).slice(0, 14);
  }, [filteredAlbums, year]);

  const holidayAlbums = useMemo(() => {
    const matched = allAlbums.filter((a) => isHolidayTitle(a.title));
    return matched.length >= 4 ? matched.slice(0, 12) : allAlbums.slice(0, 12);
  }, [allAlbums]);

  const featuredBannerAlbum = newMusicAlbums[0] || allAlbums[0];
  const featuredSoundtrack = soundtrackAlbums[0];

  const todaysHits = useMemo(() => filteredSongs.slice(0, 18), [filteredSongs]);

  return (
    <div className="pb-24 space-y-6">
      {/* HERO BANNERS CAROUSEL (matching screenshot 1) */}
      <div className="flex gap-2.5 overflow-x-auto px-4 snap-x snap-mandatory no-scrollbar">
        {/* Primary Seasonal / Holiday Hero Banner */}
        <button
          type="button"
          onClick={() =>
            navigateTo(
              'albumChart',
              {
                albums: isHolidaySeason ? holidayAlbums : newMusicAlbums,
                title: seasonal.seasonLabel,
              },
              seasonal.seasonLabel,
              'Music'
            )
          }
          className={`relative w-[84%] sm:w-[330px] h-[148px] shrink-0 snap-center overflow-hidden bg-gradient-to-br ${seasonal.primaryGradient} flex items-center justify-center`}
        >
          {/* Subtle geometric diamond pattern matching screenshot 1 */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 25% 25%, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(45deg, transparent 48%, rgba(255,255,255,0.22) 49%, rgba(255,255,255,0.22) 51%, transparent 52%), linear-gradient(-45deg, transparent 48%, rgba(255,255,255,0.22) 49%, rgba(255,255,255,0.22) 51%, transparent 52%)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="relative z-10 text-center px-4">
            <h2 className="text-[30px] font-black tracking-tight text-white drop-shadow-sm leading-none">
              {seasonal.primaryBannerTitle}
            </h2>
            <p className="text-[11px] font-semibold text-white/85 mt-1.5 uppercase tracking-wider">
              {seasonal.primaryBannerSubtitle}
            </p>
          </div>
        </button>

        {/* New Album Featured Banner */}
        {featuredBannerAlbum && (
          <button
            type="button"
            onClick={() =>
              navigateTo(
                'albumDetail',
                {
                  albumId: featuredBannerAlbum.albumId,
                  artistName: featuredBannerAlbum.artist,
                },
                featuredBannerAlbum.title,
                'Music'
              )
            }
            className="relative w-[84%] sm:w-[330px] h-[148px] shrink-0 snap-center overflow-hidden bg-[#1C1C1E] flex items-center justify-between text-left px-4 gap-3"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-[1]" />
            <img
              src={featuredBannerAlbum.coverArt}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-55 blur-[2px]"
            />
            <div className="relative z-10 min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#FA2D48]">
                New Album
              </p>
              <h3 className="text-[20px] font-black text-white leading-tight line-clamp-2 mt-0.5">
                {featuredBannerAlbum.title}
              </h3>
              <p className="text-[12.5px] text-white/80 truncate mt-1">
                {featuredBannerAlbum.artist}
              </p>
            </div>
            <img
              src={featuredBannerAlbum.coverArt}
              alt={featuredBannerAlbum.title}
              className="relative z-10 w-[104px] h-[104px] rounded-[6px] object-cover shadow-2xl border border-white/15 shrink-0"
            />
          </button>
        )}

        {/* Soundtrack Banner */}
        <button
          type="button"
          onClick={() =>
            navigateTo(
              'albumChart',
              { albums: allAlbums.slice(0, 20), title: 'Soundtracks' },
              'Soundtracks',
              'Music'
            )
          }
          className="relative w-[84%] sm:w-[330px] h-[148px] shrink-0 snap-center overflow-hidden bg-[#FAF6B8] text-left px-5 flex items-center justify-between gap-3"
        >
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-800">
              Original Soundtrack
            </p>
            <h3 className="text-[22px] font-black text-zinc-900 leading-tight line-clamp-2 mt-0.5">
              {featuredSoundtrack?.title || 'Cinema & Score Favorites'}
            </h3>
            <p className="text-[11.5px] font-semibold text-zinc-700 mt-1">
              Now on uTunes
            </p>
          </div>
          {featuredSoundtrack?.coverArt ? (
            <img
              src={featuredSoundtrack.coverArt}
              alt=""
              className="w-[96px] h-[96px] rounded-[6px] object-cover shadow-md shrink-0"
            />
          ) : (
            <div className="w-[82px] h-[82px] rounded-full bg-emerald-700/15 border border-emerald-700/30 flex items-center justify-center shrink-0">
              <Radio className="w-8 h-8 text-emerald-800" />
            </div>
          )}
        </button>
      </div>

      {/* LIVE RADIO ON PEACHE MUSIC (matching screenshot 1) */}
      <section>
        <SectionHeader title="Live Radio on Peache Music" />
        <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
          <div className="w-[180px] sm:w-[196px] h-[94px] shrink-0 snap-start rounded-[12px] bg-white flex items-center justify-center shadow-sm">
            <span className="text-[26px] font-bold tracking-tight text-[#25B562]">
              Tune In
            </span>
          </div>

          <div className="w-[180px] sm:w-[196px] h-[94px] shrink-0 snap-start rounded-[12px] bg-white flex flex-col items-center justify-center px-3 shadow-sm">
            {isHolidaySeason ? (
              <>
                <span className="text-[19px] font-black tracking-tight text-[#0A9946] leading-[0.95] text-center italic">
                  HOLIDAY
                  <br />
                  HITS
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0A9946] mt-1">
                  <PeacheLogoGlyph className="w-2.5 h-2.5" />
                  music radio
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1 text-[20px] font-black tracking-tight text-zinc-900">
                  <PeacheLogoGlyph className="w-5 h-5 text-[#FA2D48]" />
                  music 1
                </span>
                <span className="text-[10px] font-semibold text-zinc-500 mt-0.5">
                  Live Global Hits
                </span>
              </>
            )}
          </div>

          <div className="w-[180px] sm:w-[196px] h-[94px] shrink-0 snap-start rounded-[12px] bg-gradient-to-br from-[#FA2D48] to-[#C81D4E] flex flex-col items-center justify-center px-3 shadow-sm">
            <span className="inline-flex items-center gap-1 text-[18px] font-black text-white">
              <PeacheLogoGlyph className="w-4 h-4" />
              hits
            </span>
            <span className="text-[10px] font-semibold text-white/85 mt-0.5">
              Peache Music Radio
            </span>
          </div>
        </div>
      </section>

      {/* BEST OF [ARTIST NAME] — ONLY weeks 30–35 & 95+ popularity! */}
      {showBestOfArtist && bestOfArtistAlbums.length > 0 && activeArtist && (
        <section>
          <SectionHeader
            title={`Best of ${activeArtist.name}`}
            onSeeAll={() =>
              navigateTo(
                'albumChart',
                { albums: bestOfArtistAlbums, title: `Best of ${activeArtist.name}` },
                `Best of ${activeArtist.name}`,
                'Music'
              )
            }
          />
          <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
            {bestOfArtistAlbums.map((album) => (
              <AlbumSquareCard
                key={album.uniqueId}
                album={album}
                onClick={() =>
                  navigateTo(
                    'albumDetail',
                    { albumId: album.albumId, artistName: album.artist },
                    album.title,
                    'Music'
                  )
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* NEW MUSIC (matching screenshot 1) */}
      <section>
        <SectionHeader
          title="New Music"
          onSeeAll={() =>
            navigateTo(
              'albumChart',
              { albums: newMusicAlbums, title: 'New Music' },
              'New Music',
              'Music'
            )
          }
        />
        <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
          {newMusicAlbums.map((album) => (
            <AlbumSquareCard
              key={album.uniqueId}
              album={album}
              onClick={() =>
                navigateTo(
                  'albumDetail',
                  { albumId: album.albumId, artistName: album.artist },
                  album.title,
                  'Music'
                )
              }
            />
          ))}
        </div>
      </section>

      {/* BEST ALBUMS OF [YEAR] — ONLY weeks 48–52! (matching screenshot 2 & 3) */}
      {showBestAlbumsOfYear && (
        <section>
          <SectionHeader
            title={`Best Albums of ${year}`}
            onSeeAll={() =>
              navigateTo(
                'albumChart',
                { albums: bestAlbumsOfYear, title: `Best Albums of ${year}` },
                `Best Albums of ${year}`,
                'Music'
              )
            }
          />
          <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
            {bestAlbumsOfYear.map((album) => (
              <AlbumSquareCard
                key={album.uniqueId}
                album={album}
                onClick={() =>
                  navigateTo(
                    'albumDetail',
                    { albumId: album.albumId, artistName: album.artist },
                    album.title,
                    'Music'
                  )
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* PEACHE MUSIC RED PROMO BANNERS (matching screenshot 2) */}
      <section className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
        <div className="w-[46%] min-w-[172px] h-[112px] shrink-0 snap-start rounded-[14px] bg-[#FA2D48] p-3.5 flex flex-col justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white/95">
            <PeacheLogoGlyph className="w-3.5 h-3.5" />
            music
          </span>
          <p className="text-[19px] font-bold text-white leading-[1.08] tracking-tight">
            Try 3 months free.*
          </p>
        </div>

        <div className="w-[46%] min-w-[172px] h-[112px] shrink-0 snap-start rounded-[14px] bg-[#FA2D48] p-3.5 flex flex-col justify-end">
          <p className="text-[17px] font-bold text-white leading-[1.12] tracking-tight">
            100 million songs.
            <br />
            Over 30,000 playlists.
          </p>
        </div>
      </section>

      {/* HOLIDAY HITS (weeks 45–52, matching screenshot 2) */}
      {isHolidaySeason && (
        <section>
          <SectionHeader
            title="Holiday Hits"
            onSeeAll={() =>
              navigateTo(
                'albumChart',
                { albums: holidayAlbums, title: 'Holiday Hits' },
                'Holiday Hits',
                'Music'
              )
            }
          />
          <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
            {holidayAlbums.map((album) => (
              <AlbumSquareCard
                key={album.uniqueId}
                album={album}
                onClick={() =>
                  navigateTo(
                    'albumDetail',
                    { albumId: album.albumId, artistName: album.artist },
                    album.title,
                    'Music'
                  )
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* TODAY'S HITS (3-row peeking horizontal columns, matching screenshots 2 & 6) */}
      <section>
        <SectionHeader
          title="Today's Hits"
          onSeeAll={() =>
            navigateTo(
              'songChart',
              { songs: filteredSongs.slice(0, 50), title: "Today's Hits", showRanks: false },
              "Today's Hits",
              'Music'
            )
          }
        />
        <SongColumnCarousel
          songs={todaysHits}
          rowsPerCol={3}
          purchasedIds={purchasedIds}
          onBuy={onBuy}
          onOpenSong={onOpenSong}
        />
      </section>
    </div>
  );
};

// --- CHARTS TAB (matching screenshot 5) ---
const UTunesCharts: React.FC<{
  data: ReturnType<typeof useUTunesData>;
  selectedGenre: string;
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
  navigateTo: (mode: UTunesViewMode, data?: any, title?: string, backLabel?: string) => void;
  onOpenSong: (song: UTunesSong) => void;
}> = ({ data, selectedGenre, purchasedIds, onBuy, navigateTo, onOpenSong }) => {
  const { allSongs, allAlbums, allVideos } = data;
  const key = selectedGenre.split('/')[0].toLowerCase();

  const songs = useMemo(() => {
    if (selectedGenre === 'All Genres') return allSongs;
    const f = allSongs.filter((s) => (s.genre || '').toLowerCase().includes(key));
    return f.length > 0 ? f : allSongs;
  }, [allSongs, selectedGenre, key]);

  const albums = useMemo(() => {
    if (selectedGenre === 'All Genres') return allAlbums;
    const f = allAlbums.filter((a) => (a.genre || '').toLowerCase().includes(key));
    return f.length > 0 ? f : allAlbums;
  }, [allAlbums, selectedGenre, key]);

  return (
    <div className="pb-24 space-y-6">
      {/* SONGS (4-row horizontal peeking columns, ranked) */}
      <section>
        <SectionHeader
          title="Songs"
          onSeeAll={() =>
            navigateTo(
              'songChart',
              { songs: songs.slice(0, 100), title: 'Songs', showRanks: true },
              'Songs',
              'Music'
            )
          }
        />
        <SongColumnCarousel
          songs={songs.slice(0, 12)}
          rowsPerCol={4}
          showRank
          purchasedIds={purchasedIds}
          onBuy={onBuy}
          onOpenSong={onOpenSong}
        />
      </section>

      {/* ALBUMS (horizontal square-cover carousel, ranked) */}
      <section>
        <SectionHeader
          title="Albums"
          onSeeAll={() =>
            navigateTo(
              'albumChart',
              { albums: albums.slice(0, 100), title: 'Albums', showRanks: true },
              'Albums',
              'Music'
            )
          }
        />
        <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
          {albums.slice(0, 12).map((album, idx) => (
            <AlbumSquareCard
              key={album.uniqueId}
              album={album}
              rank={idx + 1}
              onClick={() =>
                navigateTo(
                  'albumDetail',
                  { albumId: album.albumId, artistName: album.artist },
                  album.title,
                  'Music'
                )
              }
            />
          ))}
        </div>
      </section>

      {/* MUSIC VIDEOS (16:9 widescreen carousel, ranked) */}
      <section>
        <SectionHeader
          title="Music Videos"
          onSeeAll={() =>
            navigateTo(
              'videoChart',
              { videos: allVideos.slice(0, 60), title: 'Music Videos' },
              'Music Videos',
              'Music'
            )
          }
        />
        {allVideos.length === 0 ? (
          <p className="px-4 text-sm text-[#8E8E93]">No music videos charting yet.</p>
        ) : (
          <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
            {allVideos.slice(0, 12).map((video, idx) => (
              <VideoWideCard key={video.uniqueId} video={video} rank={idx + 1} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

// --- FULL VERTICAL SONG / RINGTONE CHART (matching screenshots 4, 6, 17, 18) ---
const UTunesSongListScreen: React.FC<{
  songs: UTunesSong[];
  showRanks?: boolean;
  isRingtones?: boolean;
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
  onOpenSong?: (song: UTunesSong) => void;
}> = ({ songs, showRanks = false, isRingtones = false, purchasedIds, onBuy, onOpenSong }) => (
  <div className="pb-24 px-4 divide-y divide-white/[0.1]">
    {songs.map((song, idx) => {
      const id = isRingtones ? `ringtone_${song.uniqueId}` : song.uniqueId;
      const subtitle = isRingtones
        ? song.artist
        : [song.artist, song.albumTitle || `${song.title} - Single`].filter(Boolean).join(' - ');
      return (
        <div key={id} className="flex items-center gap-3 py-2.5">
          {showRanks && (
            <span className="w-6 text-center text-[16px] text-[#8E8E93] font-normal shrink-0 tabular-nums">
              {idx + 1}
            </span>
          )}
          <button
            type="button"
            onClick={() => onOpenSong?.(song)}
            className="flex items-center gap-3 flex-1 min-w-0 text-left"
          >
            <img
              src={song.coverArt || getArtistColorAvatar(song.artist || song.title)}
              alt={song.title}
              className="w-[54px] h-[54px] rounded-[4px] object-cover border border-white/[0.08] shrink-0"
              onError={(e) => {
                e.currentTarget.src = getArtistColorAvatar(song.artist || song.title);
              }}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-[15px] text-white font-normal truncate">{song.title}</p>
                {song.explicit && <ExplicitBadge />}
              </div>
              <p className="text-[12.5px] text-[#8E8E93] truncate mt-0.5">{subtitle}</p>
            </div>
          </button>
          <PricePill
            price={isRingtones ? '$1.29' : song.price}
            purchased={purchasedIds.has(id)}
            onClick={() => onBuy(id)}
          />
        </div>
      );
    })}
  </div>
);

// --- FULL VERTICAL ALBUM CHART (matching screenshots 3 & 7) ---
const UTunesAlbumListScreen: React.FC<{
  albums: UTunesAlbum[];
  showRanks?: boolean;
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
  navigateTo: (mode: UTunesViewMode, data?: any, title?: string, backLabel?: string) => void;
}> = ({ albums, showRanks = false, purchasedIds, onBuy, navigateTo }) => (
  <div className="pb-24 px-4 divide-y divide-white/[0.1]">
    {albums.map((album, idx) => (
      <div key={album.uniqueId} className="flex items-center gap-3 py-3">
        {showRanks && (
          <span className="w-6 text-center text-[16px] text-[#8E8E93] font-normal shrink-0 tabular-nums">
            {idx + 1}
          </span>
        )}
        <button
          type="button"
          onClick={() =>
            navigateTo(
              'albumDetail',
              { albumId: album.albumId, artistName: album.artist },
              album.title,
              'Albums'
            )
          }
          className="flex items-center gap-3 flex-1 min-w-0 text-left"
        >
          <img
            src={album.coverArt || getArtistColorAvatar(album.artist || album.title)}
            alt={album.title}
            className="w-[62px] h-[62px] rounded-[4px] object-cover border border-white/[0.08] shrink-0"
            onError={(e) => {
              e.currentTarget.src = getArtistColorAvatar(album.artist || album.title);
            }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-1.5">
              <p className="text-[15px] text-white font-normal leading-snug line-clamp-2">
                {album.title}
              </p>
              {album.explicit && <ExplicitBadge className="mt-1" />}
            </div>
            <p className="text-[12.5px] text-[#8E8E93] truncate">{album.artist}</p>
            {!album.isPreorder && (
              <div className="mt-1">
                <StarRating rating={album.rating} count={album.reviewCount} />
              </div>
            )}
          </div>
        </button>
        <PricePill
          price={album.isPreorder ? 'PRE-ORDER' : album.price}
          purchased={purchasedIds.has(album.uniqueId)}
          onClick={() => onBuy(album.uniqueId)}
        />
      </div>
    ))}
  </div>
);

// --- FULL VERTICAL MUSIC VIDEOS CHART (matching screenshots 10 & 16) ---
const UTunesVideoListScreen: React.FC<{
  videos: UTunesVideo[];
  showRanks?: boolean;
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
}> = ({ videos, showRanks = true, purchasedIds, onBuy }) => (
  <div className="pb-24 px-4 divide-y divide-white/[0.1]">
    {videos.map((video, idx) => (
      <div key={video.uniqueId} className="flex items-center gap-3 py-2.5">
        {showRanks && (
          <span className="w-6 text-center text-[16px] text-[#8E8E93] font-normal shrink-0 tabular-nums">
            {idx + 1}
          </span>
        )}
        <img
          src={video.thumbnail || getArtistColorAvatar(video.artist || video.title)}
          alt={video.title}
          className="w-[82px] aspect-video rounded-[3px] object-cover border border-white/[0.08] shrink-0"
          onError={(e) => {
            e.currentTarget.src = getArtistColorAvatar(video.artist || video.title);
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1">
            <p className="text-[14.5px] text-white font-normal leading-snug line-clamp-2">
              {video.title}
            </p>
            {video.explicit && <ExplicitBadge className="mt-0.5" />}
          </div>
          <p className="text-[12.5px] text-[#8E8E93] truncate mt-0.5">{video.artist}</p>
        </div>
        <PricePill
          price={video.price}
          purchased={purchasedIds.has(`vid_${video.uniqueId}`)}
          onClick={() => onBuy(`vid_${video.uniqueId}`)}
        />
      </div>
    ))}
  </div>
);

// --- ARTIST PAGE (matching screenshots 14, 16, 17, 18, 19) ---
const UTunesArtistScreen: React.FC<{
  artistName: string;
  albums: UTunesAlbum[];
  songs: UTunesSong[];
  videos: UTunesVideo[];
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
  navigateTo: (mode: UTunesViewMode, data?: any, title?: string, backLabel?: string) => void;
  onOpenSong: (song: UTunesSong) => void;
}> = ({ artistName, albums, songs, videos, purchasedIds, onBuy, navigateTo, onOpenSong }) => (
  <div className="pb-24 space-y-6 pt-2">
    {albums.length > 0 && (
      <section>
        <SectionHeader
          title="Albums"
          onSeeAll={() =>
            navigateTo(
              'albumChart',
              { albums, title: artistName },
              artistName,
              artistName
            )
          }
        />
        <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
          {albums.map((album) => (
            <AlbumSquareCard
              key={album.uniqueId}
              album={album}
              onClick={() =>
                navigateTo(
                  'albumDetail',
                  { albumId: album.albumId, artistName: album.artist },
                  album.title,
                  artistName
                )
              }
            />
          ))}
        </div>
      </section>
    )}

    {songs.length > 0 && (
      <section>
        <SectionHeader
          title="Songs"
          onSeeAll={() =>
            navigateTo(
              'songChart',
              { songs, title: 'Songs', showRanks: false },
              'Songs',
              artistName
            )
          }
        />
        <SongColumnCarousel
          songs={songs}
          rowsPerCol={4}
          purchasedIds={purchasedIds}
          onBuy={onBuy}
          onOpenSong={onOpenSong}
        />
      </section>
    )}

    {songs.length > 0 && (
      <section>
        <SectionHeader
          title="Ringtones"
          onSeeAll={() =>
            navigateTo(
              'ringtoneChart',
              { songs, title: 'Ringtones' },
              'Ringtones',
              artistName
            )
          }
        />
        <SongColumnCarousel
          songs={songs.map((s) => ({
            ...s,
            uniqueId: `ringtone_${s.uniqueId}`,
            price: '$1.29',
            albumTitle: '',
          }))}
          rowsPerCol={4}
          purchasedIds={purchasedIds}
          onBuy={onBuy}
        />
      </section>
    )}

    {videos.length > 0 && (
      <section>
        <SectionHeader
          title="Music Videos"
          onSeeAll={() =>
            navigateTo(
              'videoChart',
              { videos, title: 'Music Videos', showRanks: false },
              'Music Videos',
              artistName
            )
          }
        />
        <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
          {videos.map((video) => (
            <VideoWideCard key={video.uniqueId} video={video} />
          ))}
        </div>
      </section>
    )}

    {albums.length === 0 && songs.length === 0 && videos.length === 0 && (
      <p className="px-4 py-12 text-center text-sm text-[#8E8E93]">
        No uTunes releases found for {artistName}.
      </p>
    )}
  </div>
);

// --- ALBUM / SINGLE DETAIL VIEW (matching screenshots 8, 9, 11, 12, 13, 15) ---
const UTunesAlbumDetailScreen: React.FC<{
  albumData: NonNullable<ReturnType<ReturnType<typeof useUTunesData>['getAlbumDetails']>>;
  allAlbums: UTunesAlbum[];
  allSongs: UTunesSong[];
  purchasedIds: Set<string>;
  onBuy: (id: string) => void;
  navigateTo: (mode: UTunesViewMode, data?: any, title?: string, backLabel?: string) => void;
  customReviews: UserReview[];
  onAddReview: (review: UserReview) => void;
}> = ({
  albumData,
  allAlbums,
  allSongs,
  purchasedIds,
  onBuy,
  navigateTo,
  customReviews,
  onAddReview,
}) => {
  const [tab, setTab] = useState<'songs' | 'reviews' | 'related'>('songs');
  const [reviewExpanded, setReviewExpanded] = useState(false);
  const [showCleanVersion, setShowCleanVersion] = useState(false);
  const [showReviewComposer, setShowReviewComposer] = useState(false);
  const [draftStars, setDraftStars] = useState(5);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');

  const {
    title,
    artist,
    coverArt,
    rating,
    reviewCount,
    tracks,
    price,
    releaseDate,
    genre,
    explicit,
    isPreorder,
    editorialReview,
    labelName,
    uniqueId,
  } = albumData;

  const isSingle = albumData.releaseType === 'Single' || tracks.length === 1;
  const displayTitle = isSingle && !title.includes('Single') ? `${title} - Single` : title;

  const generatedReviews = useMemo<UserReview[]>(() => {
    const hash = buildDeterministicHash(uniqueId + title);
    const base: UserReview[] = [
      {
        id: 'gen_1',
        title: rating >= 4 ? 'Instant classic' : 'Pretty solid listen',
        author: ['Kuromi FAN 912', 'VinylVibes22', 'ChartWatcher88', 'PopPulseHQ'][hash % 4],
        stars: Math.max(3, Math.round(rating)),
        date: '1y ago',
        body: `Been playing ${title} on repeat since day one. ${artist} really knows how to make every track stick.`,
      },
      {
        id: 'gen_2',
        title: 'Nice',
        author: ['Katy da cat', 'MidnightMelody', 'StudioStans', 'AlexOnRepeat'][(hash + 1) % 4],
        stars: Math.max(3, Math.min(5, Math.round(rating) - (hash % 2))),
        date: 'Aug 24',
        body: 'Production hits super clean with headphones. Definitely worth owning on uTunes.',
      },
      {
        id: 'gen_3',
        title: 'Soooooo Catchy',
        author: ['Reign_von', 'EchoWave', 'GoldenEar', 'Top40Daily'][(hash + 2) % 4],
        stars: 5,
        date: 'Aug 20',
        body: `Every chorus hits immediately. ${tracks[0]?.title || title} stays stuck in my head all week!`,
      },
    ];
    return [...customReviews, ...base];
  }, [customReviews, uniqueId, title, artist, rating, tracks]);

  const totalRatings = Math.max(reviewCount, generatedReviews.length) + customReviews.length;

  const relatedAlbums = useMemo(
    () => allAlbums.filter((a) => a.artist === artist && a.uniqueId !== uniqueId).slice(0, 10),
    [allAlbums, artist, uniqueId]
  );
  const relatedSongs = useMemo(
    () => allSongs.filter((s) => s.artist === artist).slice(0, 12),
    [allSongs, artist]
  );

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;
    onAddReview({
      id: `usr_${Date.now()}`,
      title: draftTitle.trim(),
      author: 'You',
      stars: draftStars,
      date: 'Today',
      body: draftBody.trim(),
    });
    setDraftTitle('');
    setDraftBody('');
    setDraftStars(5);
    setShowReviewComposer(false);
  };

  return (
    <div className="pb-28">
      {/* HERO HEADER (exact layout from screenshots 8, 9, 12, 13, 15) */}
      <div className="px-4 pt-2 flex gap-4">
        <div className="w-[132px] h-[132px] sm:w-[144px] sm:h-[144px] rounded-[5px] overflow-hidden bg-zinc-900 border border-white/[0.1] shrink-0">
          <img
            src={coverArt || getArtistColorAvatar(artist || title)}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = getArtistColorAvatar(artist || title);
            }}
          />
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start gap-1.5">
              <h1 className="text-[19px] font-medium text-white leading-tight line-clamp-2">
                {displayTitle}
              </h1>
              {explicit && !showCleanVersion && <ExplicitBadge className="mt-1.5" />}
            </div>

            <button
              type="button"
              onClick={() => navigateTo('artist', { artistName: artist }, artist, title)}
              className="inline-flex items-center gap-0.5 text-[16px] text-[#8E8E93] hover:text-white mt-0.5 transition-colors max-w-full"
            >
              <span className="truncate">{artist}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div className="flex items-end justify-between gap-2 mt-2">
            <div className="text-[11.5px] leading-[1.3] text-[#8E8E93] min-w-0">
              <div className="truncate">{genre}</div>
              <div>
                {tracks.length} {tracks.length === 1 ? 'Song' : 'Songs'}
              </div>
              <div>Released {formatUTunesDate(releaseDate)}</div>
              {!isPreorder && (
                <div className="mt-0.5">
                  <StarRating rating={rating} count={totalRatings} />
                </div>
              )}
            </div>

            <PricePill
              price={isPreorder ? 'PRE-ORDER' : price}
              purchased={purchasedIds.has(uniqueId)}
              onClick={() => onBuy(uniqueId)}
            />
          </div>
        </div>
      </div>

      {/* LIQUID GLASS SEGMENTED CONTROL: Songs | Reviews | Related */}
      <div className="px-4 mt-5">
        <div className="grid grid-cols-3 p-[3px] rounded-full bg-white/[0.08] border border-white/[0.14] backdrop-blur-xl">
          {(['songs', 'reviews', 'related'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`h-[34px] rounded-full text-[14px] font-semibold capitalize transition-all ${
                tab === t ? 'bg-white/[0.18] text-white' : 'text-white/85 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* --- TAB: SONGS --- */}
      {tab === 'songs' && (
        <div className="mt-5">
          {/* uTunes Review (editorial backstory, matching screenshot 12!) */}
          {editorialReview && (
            <div className="px-4 mb-5">
              <h3 className="text-[18px] font-medium text-white mb-2">uTunes Review</h3>
              <p className="text-[13.5px] leading-[1.48] text-[#B8B8BE]">
                {reviewExpanded ? editorialReview.fullText : editorialReview.preview}{' '}
                <button
                  type="button"
                  onClick={() => setReviewExpanded((prev) => !prev)}
                  className="text-[#0A84FF] font-medium ml-0.5"
                >
                  {reviewExpanded ? 'less' : 'more'}
                </button>
              </p>
            </div>
          )}

          {/* Peache Digital Master badge */}
          <div className="px-4 mb-4">
            <PeacheDigitalMasterBadge />
          </div>

          {/* Tracklist table header */}
          <div className="px-4 py-1.5 flex items-center text-[10px] font-semibold uppercase tracking-wide text-[#8E8E93] border-b border-white/[0.1]">
            <span className="w-7" />
            <span className="flex-1">Name</span>
            <span className="w-12 text-right mr-3">Duration</span>
            <span className="w-[52px] text-center mr-3">Popularity</span>
            <span className="w-[62px] text-right">Price</span>
          </div>

          {/* Tracklist rows */}
          <div className="divide-y divide-white/[0.1]">
            {tracks.map((track, idx) => {
              const seed = buildDeterministicHash(track.uniqueId + track.title);
              const barLevel = getPopularityBars(seed, track.weeklyStreams, track.peak || 100);
              const showExplicit = track.explicit && !showCleanVersion;
              return (
                <div
                  key={track.uniqueId}
                  className="px-4 py-2.5 flex items-center gap-2"
                >
                  <span className="w-5 text-[14px] text-[#8E8E93] tabular-nums shrink-0">
                    {idx + 1}
                  </span>

                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[14.5px] truncate ${
                          !track.isAvailable
                            ? 'text-[#636366]'
                            : tracks.length === 1
                            ? 'text-[#0A84FF]'
                            : 'text-white'
                        }`}
                      >
                        {track.title}
                      </span>
                    </div>
                    {tracks.length > 1 && (
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[12px] text-[#8E8E93] truncate">
                          {track.artist || artist}
                        </span>
                        {showExplicit && <ExplicitBadge />}
                      </div>
                    )}
                  </div>

                  <span className="w-12 text-right text-[12.5px] text-[#D1D1D6] tabular-nums shrink-0 mr-2">
                    {formatTrackDuration(track.duration)}
                  </span>

                  <div className="w-[52px] flex justify-center shrink-0 mr-2">
                    <PopularityBars level={barLevel} />
                  </div>

                  <div className="w-[66px] flex justify-end shrink-0">
                    {track.isAvailable ? (
                      <PricePill
                        small
                        price={track.price}
                        purchased={purchasedIds.has(track.uniqueId)}
                        onClick={() => onBuy(track.uniqueId)}
                      />
                    ) : (
                      <span className="text-[10px] font-bold uppercase text-[#636366] px-2">
                        Album
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Copyright Footer */}
          <div className="px-4 pt-4 pb-2 text-[11.5px] leading-snug text-[#8E8E93]">
            ℗ {releaseDate?.year || 2026} {artist} LLC, under exclusive license to{' '}
            {labelName || 'Peache Music Group'}, Inc.
          </div>

          {explicit && (
            <button
              type="button"
              onClick={() => setShowCleanVersion((prev) => !prev)}
              className="w-full py-3.5 text-center text-[15px] text-white hover:bg-white/[0.04] border-t border-white/[0.08] mt-2 transition-colors"
            >
              {showCleanVersion ? 'Show Explicit Version' : 'Show Clean Version'}
            </button>
          )}
        </div>
      )}

      {/* --- TAB: REVIEWS (matching screenshot 8) --- */}
      {tab === 'reviews' && (
        <div className="px-4 mt-5">
          <h3 className="text-[18px] font-bold text-white mb-3">Ratings and Reviews</h3>

          <div className="flex items-center gap-4 mb-5">
            <div className="w-[96px] shrink-0">
              <div className="flex justify-center">
                <StarRating rating={rating} size="sm" />
              </div>
              <div className="mt-1 space-y-[3px]">
                {[5, 4, 3, 2, 1].map((s) => (
                  <div key={s} className="flex justify-end text-[8px] leading-none text-white/80 tracking-[1px]">
                    {'★'.repeat(s)}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-[12px] text-[#8E8E93] mb-1.5">
                {formatNumber(totalRatings)} Ratings
              </p>
              <div className="space-y-[5px]">
                {[
                  rating >= 4.2 ? 78 : 58,
                  18,
                  6,
                  3,
                  rating >= 4.2 ? 8 : 14,
                ].map((pct, i) => (
                  <div
                    key={i}
                    className="h-[3px] w-full rounded-full bg-white/[0.12] overflow-hidden"
                  >
                    <div
                      className="h-full bg-white rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowReviewComposer((prev) => !prev)}
            className="w-full py-3.5 text-center text-[16px] font-medium text-[#0A84FF] border-y border-white/[0.1] hover:bg-white/[0.03] transition-colors"
          >
            Write a Review
          </button>

          {showReviewComposer && (
            <form
              onSubmit={handleSubmitReview}
              className="mt-4 p-4 rounded-xl bg-zinc-950 border border-white/[0.12] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#8E8E93]">Your Rating</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setDraftStars(n)}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          n <= draftStars
                            ? 'fill-[#FF9500] text-[#FF9500]'
                            : 'text-[#636366]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                maxLength={60}
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Review title"
                className="w-full rounded-lg bg-zinc-900 border border-white/[0.12] px-3 py-2 text-sm text-white outline-none focus:border-[#0A84FF]"
              />
              <textarea
                rows={3}
                maxLength={300}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Share your thoughts on this release..."
                className="w-full rounded-lg bg-zinc-900 border border-white/[0.12] px-3 py-2 text-sm text-white outline-none focus:border-[#0A84FF]"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowReviewComposer(false)}
                  className="px-3 py-1.5 rounded-full text-xs text-[#8E8E93] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-[#0A84FF] text-white text-xs font-semibold"
                >
                  Post Review
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-white/[0.1] mt-2">
            {generatedReviews.map((r) => (
              <div key={r.id} className="py-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-[14.5px] font-bold text-white">{r.title}</h4>
                  <span className="text-[12px] text-[#8E8E93] shrink-0">{r.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StarRating rating={r.stars} />
                  <span className="text-[12px] text-[#8E8E93]">by {r.author}</span>
                </div>
                <p className="text-[13.5px] text-[#D1D1D6] leading-snug">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB: RELATED (matching screenshots 13 & 15) --- */}
      {tab === 'related' && (
        <div className="mt-6 space-y-6">
          {relatedAlbums.length > 0 && (
            <section>
              <SectionHeader title={`Top Albums by ${artist}`} />
              <div className="flex gap-3 overflow-x-auto px-4 snap-x no-scrollbar">
                {relatedAlbums.map((album) => (
                  <AlbumSquareCard
                    key={album.uniqueId}
                    album={album}
                    onClick={() =>
                      navigateTo(
                        'albumDetail',
                        { albumId: album.albumId, artistName: album.artist },
                        album.title,
                        title
                      )
                    }
                  />
                ))}
              </div>
            </section>
          )}

          {relatedSongs.length > 0 && (
            <section>
              <SectionHeader title={`Top Songs by ${artist}`} />
              <SongColumnCarousel
                songs={relatedSongs}
                rowsPerCol={4}
                purchasedIds={purchasedIds}
                onBuy={onBuy}
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
};

// --- MAIN VIEW COMPONENT ---
const ITunesView: React.FC = () => {
  const { dispatch } = useGame();
  const data = useUTunesData();

  const [viewStack, setViewStack] = useState<StackItem[]>([
    { mode: 'home', title: 'Music' },
  ]);
  const [currentTab, setCurrentTab] = useState<'featured' | 'charts'>('featured');
  const [selectedGenre, setSelectedGenre] = useState<string>('All Genres');
  const [showGenresModal, setShowGenresModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [purchasedIds, setPurchasedIds] = useState<Set<string>>(() => new Set());
  const [customReviewsByAlbum, setCustomReviewsByAlbum] = useState<
    Record<string, UserReview[]>
  >({});
  const [toast, setToast] = useState<string | null>(null);

  const currentView = viewStack[viewStack.length - 1];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const handleBuy = (id: string) => {
    setPurchasedIds((prev) => {
      const next = new Set(prev);
      if (!next.has(id)) {
        next.add(id);
        showToast('Purchased on uTunes');
      }
      return next;
    });
  };

  const navigateTo = (
    mode: UTunesViewMode,
    payload?: any,
    title?: string,
    backLabel?: string
  ) => {
    setViewStack((prev) => [
      ...prev,
      { mode, data: payload, title: title || 'uTunes', backLabel },
    ]);
  };

  const goBack = () => {
    if (viewStack.length > 1) {
      setViewStack((prev) => prev.slice(0, -1));
    } else {
      dispatch({ type: 'CHANGE_VIEW', payload: 'game' });
    }
  };

  const handleTabChange = (tab: 'featured' | 'charts') => {
    setCurrentTab(tab);
    setViewStack([{ mode: tab === 'featured' ? 'home' : 'charts', title: 'Music' }]);
  };

  const handleOpenSong = (song: UTunesSong) => {
    const matchedAlbum = data.allAlbums.find(
      (a) =>
        (song.releaseId && a.albumId === song.releaseId) ||
        (a.artist === song.artist &&
          song.albumTitle &&
          a.title.toLowerCase() === song.albumTitle.replace(/ - Single$/i, '').toLowerCase())
    );
    if (matchedAlbum) {
      navigateTo(
        'albumDetail',
        { albumId: matchedAlbum.albumId, artistName: matchedAlbum.artist },
        matchedAlbum.title,
        currentView.mode === 'songChart' ? currentView.title : 'Songs'
      );
    } else {
      navigateTo('artist', { artistName: song.artist }, song.artist, 'Songs');
    }
  };

  const handleShare = async () => {
    const text = `Check out "${currentView.title}" on uTunes!`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Link copied');
    } catch {
      showToast('Ready to share');
    }
  };

  const renderContent = () => {
    switch (currentView.mode) {
      case 'home':
        return (
          <UTunesFeatured
            data={data}
            selectedGenre={selectedGenre}
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
            navigateTo={navigateTo}
            onOpenSong={handleOpenSong}
          />
        );
      case 'charts':
        return (
          <UTunesCharts
            data={data}
            selectedGenre={selectedGenre}
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
            navigateTo={navigateTo}
            onOpenSong={handleOpenSong}
          />
        );
      case 'songChart':
        return (
          <UTunesSongListScreen
            songs={currentView.data.songs}
            showRanks={currentView.data.showRanks}
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
            onOpenSong={handleOpenSong}
          />
        );
      case 'ringtoneChart':
        return (
          <UTunesSongListScreen
            songs={currentView.data.songs}
            isRingtones
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
          />
        );
      case 'albumChart':
        return (
          <UTunesAlbumListScreen
            albums={currentView.data.albums}
            showRanks={currentView.data.showRanks}
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
            navigateTo={navigateTo}
          />
        );
      case 'videoChart':
        return (
          <UTunesVideoListScreen
            videos={currentView.data.videos}
            showRanks={currentView.data.showRanks !== false}
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
          />
        );
      case 'artist': {
        const artistName = currentView.data.artistName;
        return (
          <UTunesArtistScreen
            artistName={artistName}
            albums={data.getArtistAlbums(artistName)}
            songs={data.getArtistSongs(artistName)}
            videos={data.getArtistVideos(artistName)}
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
            navigateTo={navigateTo}
            onOpenSong={handleOpenSong}
          />
        );
      }
      case 'albumDetail': {
        const albumData = data.getAlbumDetails(currentView.data.albumId);
        if (!albumData) {
          return (
            <p className="p-6 text-center text-sm text-[#8E8E93]">
              Release not found on uTunes.
            </p>
          );
        }
        return (
          <UTunesAlbumDetailScreen
            albumData={albumData}
            allAlbums={data.allAlbums}
            allSongs={data.allSongs}
            purchasedIds={purchasedIds}
            onBuy={handleBuy}
            navigateTo={navigateTo}
            customReviews={customReviewsByAlbum[albumData.uniqueId] || []}
            onAddReview={(rev) =>
              setCustomReviewsByAlbum((prev) => ({
                ...prev,
                [albumData.uniqueId]: [rev, ...(prev[albumData.uniqueId] || [])],
              }))
            }
          />
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="bg-black text-white h-full flex flex-col font-sans select-none">
      <UTunesHeader
        viewStack={viewStack}
        currentTab={currentTab}
        onTabChange={handleTabChange}
        onBack={goBack}
        onOpenGenres={() => setShowGenresModal(true)}
        onOpenMenu={() => setShowMenuModal(true)}
        onShare={handleShare}
        selectedGenre={selectedGenre}
      />

      <div className="flex-1 overflow-y-auto">{renderContent()}</div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-900/95 border border-white/15 backdrop-blur-xl text-xs font-semibold text-white shadow-xl flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-[#34C759]" />
          {toast}
        </div>
      )}

      {/* Genres Sheet */}
      {showGenresModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1C1C1E] border border-white/[0.12] rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.1]">
              <h3 className="text-[16px] font-bold text-white">Genres</h3>
              <button
                type="button"
                onClick={() => setShowGenresModal(false)}
                className="p-1 text-[#8E8E93] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-white/[0.08]">
              {GENRE_OPTIONS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setSelectedGenre(g);
                    setShowGenresModal(false);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between text-left text-[15px] text-white hover:bg-white/[0.06]"
                >
                  <span>{g}</span>
                  {selectedGenre === g && <Check className="w-4 h-4 text-[#0A84FF]" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Store Menu Sheet */}
      {showMenuModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1C1C1E] border border-white/[0.12] rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.1]">
              <h3 className="text-[16px] font-bold text-white">uTunes Store</h3>
              <button
                type="button"
                onClick={() => setShowMenuModal(false)}
                className="p-1 text-[#8E8E93] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setShowMenuModal(false);
                  navigateTo(
                    'songChart',
                    { songs: data.allSongs.slice(0, 100), title: 'Songs', showRanks: true },
                    'Songs',
                    'Music'
                  );
                }}
                className="w-full px-4 py-3.5 text-left text-[15px] text-white hover:bg-white/[0.06]"
              >
                Top Songs Chart
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMenuModal(false);
                  navigateTo(
                    'albumChart',
                    { albums: data.allAlbums.slice(0, 100), title: 'Albums', showRanks: true },
                    'Albums',
                    'Music'
                  );
                }}
                className="w-full px-4 py-3.5 text-left text-[15px] text-white hover:bg-white/[0.06]"
              >
                Top Albums Chart
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMenuModal(false);
                  navigateTo(
                    'videoChart',
                    { videos: data.allVideos.slice(0, 60), title: 'Music Videos' },
                    'Music Videos',
                    'Music'
                  );
                }}
                className="w-full px-4 py-3.5 text-left text-[15px] text-white hover:bg-white/[0.06]"
              >
                Top Music Videos
              </button>
              {data.activeArtist && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMenuModal(false);
                    navigateTo(
                      'artist',
                      { artistName: data.activeArtist!.name },
                      data.activeArtist!.name,
                      'Music'
                    );
                  }}
                  className="w-full px-4 py-3.5 text-left text-[15px] text-white hover:bg-white/[0.06]"
                >
                  My Artist Page ({data.activeArtist.name})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowMenuModal(false);
                  dispatch({ type: 'CHANGE_VIEW', payload: 'game' });
                }}
                className="w-full px-4 py-3.5 text-left text-[15px] text-[#FA2D48] hover:bg-white/[0.06] flex items-center gap-2 font-medium"
              >
                <LogOut className="w-4 h-4" />
                Exit uTunes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ITunesView;
