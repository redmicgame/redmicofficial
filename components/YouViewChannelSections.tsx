import React, { useState, useEffect, useMemo, useRef } from 'react';
import { formatNumber } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import type { ArtistData, GameDate, Release, Song, Video, YouViewLink, YouViewPlaylist, YouViewPost } from '../types';
import { getYouViewAutoAudioViews, formatYouViewPerformanceTitle } from '../utils/youtubeViews';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import DotsVerticalIcon from './icons/DotsVerticalIcon';
import DotsHorizontalIcon from './icons/DotsHorizontalIcon';
import ThumbUpIcon from './icons/ThumbUpIcon';
import ThumbDownIcon from './icons/ThumbDownIcon';
import ArrowUpTrayIcon from './icons/ArrowUpTrayIcon';
import XMarkIcon from './icons/XMarkIcon';

// Scalloped Official Artist Music-Note Badge (exact match to reference screenshots)
export const OfficialArtistBadge: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" aria-label="Official Artist Channel">
        <path
            fill="#d4d4d8"
            d="M12 1.8l2.2 1.7 2.8-.1 1.1 2.6 2.6 1.1-.1 2.8 1.7 2.2-1.7 2.2.1 2.8-2.6 1.1-1.1 2.6-2.8-.1L12 22.2l-2.2-1.7-2.8.1-1.1-2.6-2.6-1.1.1-2.8L1.7 12l1.7-2.2-.1-2.8 2.6-1.1 1.1-2.6 2.8.1L12 1.8z"
        />
        <path
            fill="#0f0f0f"
            d="M13.2 7.5v5.62a2.1 2.1 0 1 1-1.2-1.9V7.5h4.2v2h-3z"
        />
    </svg>
);

export const MusicNoteMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-3 h-3' }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
    </svg>
);

export const PlaylistStackIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M3 10h11v2H3v-2zm0-4h11v2H3V6zm0 8h7v2H3v-2zm13-1v8l6-4-6-4z" />
    </svg>
);

export const SubsPeopleIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <circle cx="9" cy="8" r="3.2" />
        <path strokeLinecap="round" d="M3.5 19c0-2.8 2.4-5 5.5-5s5.5 2.2 5.5 5" />
        <circle cx="16.5" cy="9.5" r="2.2" />
        <path strokeLinecap="round" d="M16.5 14.5c2.2 0 4 1.5 4 3.5" />
    </svg>
);

export const VideoPlayRectIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path fill="currentColor" stroke="none" d="M10 9l5.5 3-5.5 3V9z" />
    </svg>
);

export const SearchOutlineIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className}>
        <circle cx="11" cy="11" r="7" />
        <path strokeLinecap="round" d="M20 20l-4.2-4.2" />
    </svg>
);

export const LinkChainIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11 4.93M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07L13 19.07" />
    </svg>
);

export const GlobeThinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
        <circle cx="12" cy="12" r="9.5" />
        <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
        <path d="M2.8 9h18.4M2.8 15h18.4" />
    </svg>
);

export const InfoCircleThinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
        <circle cx="12" cy="12" r="9.5" />
        <path strokeLinecap="round" d="M12 11v5" />
        <circle cx="12" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
);

export const TrendArrowIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 7-8M14 7h6v6" />
    </svg>
);

export const BookmarkOutlineIcon: React.FC<{ filled?: boolean; className?: string }> = ({ filled, className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h12v16l-6-4-6 4V4z" />
    </svg>
);

export const ShareForwardIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 6.5L14 18v-4c-5 0-8.5 1.5-11 5 1-5 4-9.5 11-10.5V5z" />
    </svg>
);

export const CommentBubbleIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />
        <path strokeLinecap="round" d="M8 9.5h8M8 13h5" />
    </svg>
);

export const formatCompactDuration = (seconds?: number, seedStr?: string): string => {
    if (seconds && seconds > 0) {
        const s = Math.max(15, Math.round(seconds));
        const m = Math.floor(s / 60);
        const rem = s % 60;
        return `${m}:${rem.toString().padStart(2, '0')}`;
    }
    let h = 0;
    const key = seedStr || 'track';
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
    const safe = 155 + (Math.abs(h) % 105);
    const m = Math.floor(safe / 60);
    const rem = safe % 60;
    return `${m}:${rem.toString().padStart(2, '0')}`;
};

export const formatShortTimeAgo = (releaseDate: GameDate, currentDate: GameDate): string => {
    const weeksAgo = (currentDate.year * 52 + currentDate.week) - (releaseDate.year * 52 + releaseDate.week);
    if (weeksAgo <= 0) return 'Just now';
    if (weeksAgo === 1) return '6 days ago';
    if (weeksAgo < 4) return `${weeksAgo}w ago`;
    if (weeksAgo < 52) {
        const months = Math.max(1, Math.floor(weeksAgo / 4));
        return `${months}mo ago`;
    }
    const years = Math.max(1, Math.floor(weeksAgo / 52));
    return years === 1 ? '1y ago' : `${years}y ago`;
};

export const formatDaysTimeAgo = (releaseDate: GameDate, currentDate: GameDate): string => {
    const weeksAgo = (currentDate.year * 52 + currentDate.week) - (releaseDate.year * 52 + releaseDate.week);
    if (weeksAgo <= 0) return 'Today';
    if (weeksAgo === 1) return '6 days ago';
    if (weeksAgo < 4) return `${weeksAgo} weeks ago`;
    if (weeksAgo < 52) {
        const months = Math.max(1, Math.floor(weeksAgo / 4));
        return months === 1 ? '1 month ago' : `${months} months ago`;
    }
    const years = Math.max(1, Math.floor(weeksAgo / 52));
    return years === 1 ? '1 year ago' : `${years} years ago`;
};

const COLOR_CACHE = new Map<string, string>();

const hashFallbackColor = (key: string): string => {
    const palette = ['#463829', '#352646', '#263842', '#3f2e32', '#2f3d33', '#3d3328'];
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
    return palette[Math.abs(h) % palette.length];
};

export const useDominantColor = (imageUrl?: string): string => {
    const fallback = useMemo(() => hashFallbackColor(imageUrl || 'cover'), [imageUrl]);
    const [color, setColor] = useState<string>(() => (imageUrl && COLOR_CACHE.get(imageUrl)) || fallback);

    useEffect(() => {
        if (!imageUrl) {
            setColor(fallback);
            return;
        }
        if (COLOR_CACHE.has(imageUrl)) {
            setColor(COLOR_CACHE.get(imageUrl)!);
            return;
        }
        let cancelled = false;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = 16;
                canvas.height = 16;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.drawImage(img, 0, 0, 16, 16);
                const data = ctx.getImageData(0, 0, 16, 16).data;
                let r = 0, g = 0, b = 0, count = 0;
                for (let i = 0; i < data.length; i += 4) {
                    const pr = data[i], pg = data[i + 1], pb = data[i + 2];
                    const lum = 0.299 * pr + 0.587 * pg + 0.114 * pb;
                    if (lum > 18 && lum < 235) {
                        r += pr;
                        g += pg;
                        b += pb;
                        count++;
                    }
                }
                if (count > 0) {
                    // Mute slightly to match YouView dark ambient aesthetic
                    const mr = Math.round((r / count) * 0.52);
                    const mg = Math.round((g / count) * 0.52);
                    const mb = Math.round((b / count) * 0.52);
                    const hex = `rgb(${mr}, ${mg}, ${mb})`;
                    COLOR_CACHE.set(imageUrl, hex);
                    if (!cancelled) setColor(hex);
                }
            } catch {
                // CORS-blocked image: keep fallback color
            }
        };
        img.onerror = () => {
            if (!cancelled) setColor(fallback);
        };
        img.src = imageUrl;
        return () => {
            cancelled = true;
        };
    }, [imageUrl, fallback]);

    return color;
};

export interface ReleaseTrackItem {
    key: string;
    song: Song;
    video?: Video; // Official Lyric Video / Visualizer / Music Video if it replaces auto-generated audio
    title: string;
    thumbnail: string;
    coverArt: string;
    views: number;
    durationSeconds?: number;
    releaseDate: GameDate;
    isAutoAudio: boolean;
}

export const buildReleaseTracks = (
    release: Release,
    songs: Song[],
    videos: Video[],
    artistName: string
): ReleaseTrackItem[] => {
    const releaseSongs = release.songIds
        .map(id => songs.find(s => s.id === id))
        .filter((s): s is Song => Boolean(s && s.isReleased && !s.isTakenDown));

    // Prefer Music Video > Lyric Video > Visualizer when replacing auto-generated audio
    const typePriority: Record<string, number> = {
        'Music Video': 3,
        'Lyric Video': 2,
        'Visualizer': 1,
    };

    return releaseSongs.map(song => {
        const matchingVideos = videos.filter(
            v =>
                v.songId === song.id &&
                (v.type === 'Music Video' || v.type === 'Lyric Video' || v.type === 'Visualizer') &&
                !v.isScheduled
        );
        matchingVideos.sort((a, b) => (typePriority[b.type] || 0) - (typePriority[a.type] || 0));
        const officialVideo = matchingVideos[0];

        if (officialVideo) {
            return {
                key: officialVideo.id,
                song,
                video: officialVideo,
                title: officialVideo.title,
                thumbnail: officialVideo.thumbnail || song.coverArt || release.coverArt,
                coverArt: song.coverArt || release.coverArt,
                views: officialVideo.views || 0,
                durationSeconds: officialVideo.durationSeconds || song.duration,
                releaseDate: officialVideo.releaseDate || song.releaseDate || release.releaseDate,
                isAutoAudio: false,
            };
        }

        // Auto-generated audio video: YouView Music streams minus 30%
        const autoViews = getYouViewAutoAudioViews(song.streams || 0, song.id);
        return {
            key: `auto_${song.id}`,
            song,
            video: undefined,
            title: song.title,
            thumbnail: song.coverArt || release.coverArt,
            coverArt: song.coverArt || release.coverArt,
            views: autoViews,
            durationSeconds: song.duration,
            releaseDate: song.releaseDate || release.releaseDate,
            isAutoAudio: true,
        };
    });
};

export const formatRegionFull = (loc?: string): string => {
    switch (loc) {
        case 'US': return 'United States';
        case 'UK': return 'United Kingdom';
        case 'Canada': return 'Canada';
        case 'Asia': return 'Asia';
        case 'Latin America': return 'Latin America';
        case 'Africa': return 'Africa';
        default: return 'United States';
    }
};

export const formatJoinedDate = (d: GameDate): string => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const totalDays = Math.min(364, Math.max(0, (d.week - 1) * 7 + ((d.day || 1) - 1)));
    const monthIdx = Math.min(11, Math.floor(totalDays / 30.4));
    const dayOfMonth = Math.max(1, Math.min(28, Math.floor(totalDays % 30.4) + 1));
    return `${months[monthIdx]} ${dayOfMonth}, ${d.year}`;
};

export const buildAutoChannelLinks = (
    artistName: string,
    artistData: ArtistData
): YouViewLink[] => {
    const links: YouViewLink[] = [];
    const slug = artistName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'artist';

    // Official Website / Artist Link
    if (artistData.aboutLink) {
        links.push({
            id: 'auto-about-link',
            title: artistName.toUpperCase() + '.COM',
            url: artistData.aboutLink.replace(/^https?:\/\//i, ''),
        });
    } else {
        links.push({
            id: 'auto-official-site',
            title: `${artistName.toUpperCase()}.COM`,
            url: `${slug}.com`,
        });
    }

    // Merch Store (auto-added when unlocked or has merch)
    if (artistData.youtubeStoreUnlocked || (artistData.merch && artistData.merch.length > 0)) {
        links.push({
            id: 'auto-merch-store',
            title: 'Official Merch Store',
            url: `shop.${slug}.com`,
        });
    }

    // Business Brands (auto-added from player's businesses)
    (artistData.businesses || []).forEach(biz => {
        if (biz?.name) {
            const bizSlug = biz.name.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'brand';
            links.push({
                id: `auto-biz-${biz.id}`,
                title: biz.name,
                url: `${bizSlug}.com`,
            });
        }
    });

    // Instagram link if configured
    if (artistData.instagramLink) {
        links.push({
            id: 'auto-ig-link',
            title: 'Latest Release',
            url: artistData.instagramLink.replace(/^https?:\/\//i, ''),
        });
    }

    // Custom YouView Studio links
    (artistData.youviewCustomLinks || []).forEach(link => {
        links.push(link);
    });

    return links;
};

/* ---------- Release Stacked Card (IMG_2989) ---------- */
export const YouViewReleaseCard: React.FC<{
    release: Release;
    trackCount: number;
    artistName: string;
    onClick: () => void;
}> = ({ release, trackCount, artistName, onClick }) => {
    const bgTint = useDominantColor(release.coverArt);
    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick();
                }
            }}
            className="w-full text-left flex gap-3.5 items-start cursor-pointer group"
        >
            <div className="w-[158px] shrink-0 relative pt-[5px]">
                {/* Stacked playlist/release peeking top cap */}
                <div
                    className="mx-2 h-[5px] rounded-t-md opacity-70"
                    style={{ backgroundColor: bgTint }}
                />
                <div
                    className="w-full aspect-video rounded-lg overflow-hidden relative flex items-center justify-center"
                    style={{ backgroundColor: bgTint }}
                >
                    <img
                        src={release.coverArt}
                        alt={release.title}
                        className="h-full aspect-square object-cover shadow-md group-hover:scale-[1.03] transition-transform"
                    />
                    <span className="absolute bottom-1.5 right-1.5 bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1 tabular-nums">
                        <MusicNoteMiniIcon className="w-3 h-3" />
                        <span>{trackCount}</span>
                    </span>
                </div>
            </div>
            <div className="flex-1 min-w-0 pt-2">
                <h4 className="font-normal text-[15px] text-white leading-snug line-clamp-2">{release.title}</h4>
                <p className="text-[13px] text-zinc-400 mt-0.5 truncate">
                    {artistName} • {release.type}
                </p>
            </div>
            <button
                type="button"
                onClick={e => {
                    e.stopPropagation();
                    onClick();
                }}
                className="pt-2 text-zinc-300 shrink-0"
                aria-label="Release options"
            >
                <DotsHorizontalIcon className="w-4 h-4" />
            </button>
        </div>
    );
};

/* ---------- Release Detail View (IMG_2991 & IMG_2990) ---------- */
export const YouViewReleaseDetailView: React.FC<{
    release: Release;
    tracks: ReleaseTrackItem[];
    artistName: string;
    artistAvatar: string;
    currentDate: GameDate;
    onBack: () => void;
    onPlayTrack: (track: ReleaseTrackItem) => void;
}> = ({ release, tracks, artistName, artistAvatar, currentDate, onBack, onPlayTrack }) => {
    const dominant = useDominantColor(release.coverArt);
    const [saved, setSaved] = useState(false);
    const totalViews = useMemo(() => tracks.reduce((sum, t) => sum + (t.views || 0), 0), [tracks]);

    return (
        <div
            className="min-h-full text-white pb-28"
            style={{
                background: `linear-gradient(180deg, ${dominant} 0%, rgba(18,18,22,0.96) 52%, #0f0f0f 100%)`,
            }}
        >
            {/* Top Bar */}
            <header className="sticky top-0 z-20 px-3 py-3 flex items-center justify-between">
                <button
                    type="button"
                    onClick={onBack}
                    className="p-2 -ml-1 rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Back"
                >
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-1">
                    <button type="button" className="p-2 rounded-full hover:bg-white/10" aria-label="Search">
                        <SearchOutlineIcon className="w-5 h-5" />
                    </button>
                    <button type="button" className="p-2 rounded-full hover:bg-white/10" aria-label="More">
                        <DotsVerticalIcon className="w-5 h-5" />
                    </button>
                </div>
            </header>

            <div className="px-4 pt-1">
                {/* Centered Square Album Art */}
                <div className="flex justify-center mb-5">
                    <img
                        src={release.coverArt}
                        alt={release.title}
                        className="w-[215px] h-[215px] rounded-xl object-cover shadow-2xl"
                    />
                </div>

                {/* Title & Meta */}
                <h1 className="text-[26px] font-bold tracking-tight leading-tight text-white">
                    {release.title}
                </h1>
                <div className="flex items-center gap-2 mt-2.5">
                    <img src={artistAvatar} alt={artistName} className="w-6 h-6 rounded-full object-cover" />
                    <span className="text-sm font-semibold text-white">{artistName}</span>
                </div>
                <p className="text-[13px] text-white/75 mt-2 tabular-nums">
                    {release.type} • {tracks.length} video{tracks.length !== 1 ? 's' : ''} • {totalViews.toLocaleString()} views
                </p>

                {/* Action Row: White Pill Play all + Bookmark + Share */}
                <div className="flex items-center gap-2.5 mt-4 mb-5">
                    <button
                        type="button"
                        onClick={() => tracks[0] && onPlayTrack(tracks[0])}
                        className="flex-1 h-11 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                        <span>Play all</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setSaved(s => !s)}
                        className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md flex items-center justify-center transition-colors shrink-0"
                        aria-label="Save release"
                    >
                        <BookmarkOutlineIcon filled={saved} className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md flex items-center justify-center transition-colors shrink-0"
                        aria-label="Share release"
                    >
                        <ShareForwardIcon className="w-5 h-5" />
                    </button>
                </div>

                {/* Track Rows */}
                <div className="space-y-3.5 pb-6">
                    {tracks.map(track => (
                        <div
                            key={track.key}
                            role="button"
                            tabIndex={0}
                            onClick={() => onPlayTrack(track)}
                            onKeyDown={e => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onPlayTrack(track);
                                }
                            }}
                            className="flex gap-3 items-start cursor-pointer group"
                        >
                            <div
                                className="w-[156px] aspect-video rounded-lg overflow-hidden relative shrink-0 flex items-center justify-center"
                                style={{ backgroundColor: track.isAutoAudio ? dominant : '#18181b' }}
                            >
                                {track.isAutoAudio ? (
                                    <img
                                        src={track.coverArt}
                                        alt={track.title}
                                        className="h-full aspect-square object-cover"
                                    />
                                ) : (
                                    <img
                                        src={track.thumbnail}
                                        alt={track.title}
                                        className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                                    />
                                )}
                                <span className="absolute bottom-1.5 right-1.5 bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1 tabular-nums">
                                    <MusicNoteMiniIcon className="w-3 h-3" />
                                    <span>{formatCompactDuration(track.durationSeconds, track.key)}</span>
                                </span>
                            </div>
                            <div className="flex-1 min-w-0 pt-0.5">
                                <h4 className="font-semibold text-[15px] text-white leading-snug line-clamp-2">
                                    {track.video ? formatYouViewPerformanceTitle(track.title, track.video.type, artistName) : track.title}
                                </h4>
                                <p className="text-xs text-white/65 mt-1 truncate">{artistName}</p>
                                <p className="text-xs text-white/65 mt-0.5 tabular-nums flex items-center gap-1.5">
                                    <span>▷{formatNumber(track.views)}</span>
                                    <span>{formatShortTimeAgo(track.releaseDate, currentDate)}</span>
                                </p>
                            </div>
                            <DotsHorizontalIcon className="w-4 h-4 text-white/75 mt-1 shrink-0" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

/* ---------- Playlist Stacked Card (IMG_3152) ---------- */
export const YouViewPlaylistCard: React.FC<{
    playlist: YouViewPlaylist;
    videos: Video[];
    artistName: string;
    onClick: () => void;
}> = ({ playlist, videos, artistName, onClick }) => {
    const cover = videos[0]?.thumbnail;
    const tint = useDominantColor(cover);
    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick();
                }
            }}
            className="w-full text-left flex gap-3.5 items-start cursor-pointer group"
        >
            <div className="w-[158px] shrink-0 relative pt-[5px]">
                <div className="mx-2 h-[5px] rounded-t-md opacity-65" style={{ backgroundColor: tint }} />
                <div className="w-full aspect-video rounded-lg overflow-hidden relative bg-zinc-800">
                    {cover ? (
                        <img src={cover} alt={playlist.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">No videos</div>
                    )}
                    <span className="absolute bottom-1.5 right-1.5 bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1 tabular-nums">
                        <PlaylistStackIcon className="w-3.5 h-3.5" />
                        <span>{videos.length}</span>
                    </span>
                </div>
            </div>
            <div className="flex-1 min-w-0 pt-2">
                <h4 className="font-normal text-[15px] text-white leading-snug line-clamp-2">{playlist.title}</h4>
                <p className="text-[13px] text-zinc-400 mt-0.5 truncate">{artistName} • Playlist</p>
            </div>
            <DotsHorizontalIcon className="w-4 h-4 text-zinc-300 mt-2 shrink-0" />
        </div>
    );
};

/* ---------- Channel Info / About View (IMG_3154) ---------- */
export const YouViewChannelInfoView: React.FC<{
    artistName: string;
    handle: string;
    description: string;
    links: YouViewLink[];
    region: string;
    joinedDate: GameDate;
    totalViews: number;
    isPersonal: boolean;
    onBack: () => void;
    onSaveDescription: (desc: string) => void;
}> = ({
    artistName,
    handle,
    description,
    links,
    region,
    joinedDate,
    totalViews,
    isPersonal,
    onBack,
    onSaveDescription,
}) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(description);
    const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;

    return (
        <div className="min-h-full bg-[#0f0f0f] text-white pb-28">
            <header className="sticky top-0 z-20 bg-[#0f0f0f]/95 backdrop-blur-md px-3 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <button type="button" onClick={onBack} className="p-2 -ml-1 rounded-full hover:bg-white/10">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold truncate">{artistName}</h1>
                </div>
                <div className="flex items-center gap-1">
                    <button type="button" className="p-2 rounded-full hover:bg-white/10">
                        <SearchOutlineIcon className="w-5 h-5" />
                    </button>
                    <button type="button" className="p-2 rounded-full hover:bg-white/10">
                        <DotsVerticalIcon className="w-5 h-5" />
                    </button>
                </div>
            </header>

            <div className="px-4 pt-3 space-y-7">
                {/* Description */}
                <section className="space-y-2.5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Description</h2>
                        {isPersonal && !editing && (
                            <button
                                type="button"
                                onClick={() => {
                                    setDraft(description);
                                    setEditing(true);
                                }}
                                className="text-xs font-semibold text-[#3ea6ff] hover:underline"
                            >
                                Edit
                            </button>
                        )}
                    </div>
                    {editing ? (
                        <div className="space-y-2">
                            <textarea
                                rows={4}
                                value={draft}
                                onChange={e => setDraft(e.target.value)}
                                className="w-full bg-zinc-900 border border-white/15 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-white/50 resize-none"
                            />
                            <div className="flex gap-2 justify-end">
                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="px-4 py-1.5 rounded-full bg-zinc-800 text-xs font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onSaveDescription(draft.trim());
                                        setEditing(false);
                                    }}
                                    className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-bold"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-[15px] text-zinc-200 leading-relaxed whitespace-pre-wrap">
                            {description || `Official YouView channel for ${artistName}.`}
                        </p>
                    )}
                </section>

                {/* Links */}
                <section className="space-y-4">
                    <h2 className="text-xl font-bold">Links</h2>
                    <div className="space-y-4">
                        {links.map(link => (
                            <div key={link.id} className="flex items-start gap-4">
                                <div className="mt-1 text-zinc-300 shrink-0">
                                    <GlobeThinIcon className="w-6 h-6" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[15px] font-bold text-white leading-snug">{link.title}</p>
                                    <p className="text-[14px] text-[#3ea6ff] break-all mt-0.5">{link.url}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* More info */}
                <section className="space-y-4">
                    <h2 className="text-xl font-bold">More info</h2>
                    <div className="space-y-4 text-[15px]">
                        <div className="flex items-center gap-4">
                            <GlobeThinIcon className="w-6 h-6 text-zinc-300 shrink-0" />
                            <span className="text-[#3ea6ff] truncate">www.youview.com/{cleanHandle}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <GlobeThinIcon className="w-6 h-6 text-zinc-300 shrink-0" />
                            <span className="text-zinc-200">{formatRegionFull(region)}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <InfoCircleThinIcon className="w-6 h-6 text-zinc-300 shrink-0" />
                            <span className="text-zinc-200">Joined {formatJoinedDate(joinedDate)}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <TrendArrowIcon className="w-6 h-6 text-zinc-300 shrink-0" />
                            <span className="text-zinc-200 tabular-nums">{totalViews.toLocaleString()} views</span>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

/* ---------- Posts Tab (IMG_3153) ---------- */
export const YouViewPostsTab: React.FC<{
    posts: YouViewPost[];
    artistName: string;
    artistAvatar: string;
    isVerified: boolean;
    isPersonal: boolean;
    currentDate: GameDate;
    onAddPost: (post: YouViewPost) => void;
    onDeletePost: (id: string) => void;
    onReact: (id: string, reaction: 'like' | 'dislike') => void;
}> = ({
    posts,
    artistName,
    artistAvatar,
    isVerified,
    isPersonal,
    currentDate,
    onAddPost,
    onDeletePost,
    onReact,
}) => {
    const [composerOpen, setComposerOpen] = useState(false);
    const [content, setContent] = useState('');
    const [link, setLink] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const fileRef = useRef<HTMLInputElement | null>(null);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 1200, maxHeight: 1200 });
            setImageUrl(url);
        }
        if (e.target) e.target.value = '';
    };

    const handlePublish = () => {
        if (!content.trim() && !imageUrl) return;
        const post: YouViewPost = {
            id: crypto.randomUUID(),
            content: content.trim(),
            link: link.trim() || undefined,
            imageUrl: imageUrl || undefined,
            createdAt: currentDate,
            likes: Math.floor(150 + Math.random() * 1400),
            dislikes: Math.floor(2 + Math.random() * 25),
            comments: Math.floor(8 + Math.random() * 120),
        };
        onAddPost(post);
        setContent('');
        setLink('');
        setImageUrl('');
        setComposerOpen(false);
    };

    return (
        <div className="pb-12">
            {isPersonal && (
                <div className="px-4 py-3 border-b border-white/10">
                    <button
                        type="button"
                        onClick={() => setComposerOpen(true)}
                        className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 flex items-center gap-3 text-left transition-colors"
                    >
                        <img src={artistAvatar} alt={artistName} className="w-8 h-8 rounded-full object-cover shrink-0" />
                        <span className="text-sm text-zinc-400">Share an update, photo, or album link...</span>
                    </button>
                </div>
            )}

            {posts.length === 0 ? (
                <div className="text-center py-16 px-6 text-zinc-400">
                    <p className="font-semibold text-zinc-200">No posts yet</p>
                    <p className="text-xs text-zinc-500 mt-1">Share announcements, teasers, and photos with your subscribers.</p>
                </div>
            ) : (
                <div className="divide-y divide-white/10">
                    {posts.map(post => (
                        <article key={post.id} className="pt-4 pb-3">
                            <div className="px-4 flex items-center gap-3">
                                <img src={artistAvatar} alt={artistName} className="w-10 h-10 rounded-full object-cover shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-semibold text-[15px] text-white truncate">{artistName}</span>
                                        {isVerified && <OfficialArtistBadge className="w-3.5 h-3.5" />}
                                    </div>
                                    <p className="text-xs text-zinc-400">{formatDaysTimeAgo(post.createdAt, currentDate)}</p>
                                </div>
                                {isPersonal && (
                                    <button
                                        type="button"
                                        onClick={() => onDeletePost(post.id)}
                                        className="text-xs text-zinc-500 hover:text-rose-400 px-2 py-1"
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>

                            {(post.content || post.link) && (
                                <div className="px-4 mt-3 text-[15px] leading-snug text-white whitespace-pre-wrap">
                                    {post.content}
                                    {post.link && (
                                        <div className="mt-1">
                                            <span className="text-[#3ea6ff] break-all">{post.link}</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {post.imageUrl && (
                                <div className="mt-3 w-full bg-zinc-900">
                                    <img src={post.imageUrl} alt="Post attachment" className="w-full max-h-[480px] object-cover" />
                                </div>
                            )}

                            <div className="px-4 pt-3 flex items-center justify-between text-zinc-200">
                                <div className="flex items-center gap-6">
                                    <button
                                        type="button"
                                        onClick={() => onReact(post.id, 'like')}
                                        className={`flex items-center gap-2 text-sm tabular-nums ${post.likedByUser ? 'text-white font-bold' : 'text-zinc-300'}`}
                                    >
                                        <ThumbUpIcon className="w-5 h-5" />
                                        <span>{formatNumber(post.likes)}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onReact(post.id, 'dislike')}
                                        className={`flex items-center gap-2 text-sm ${post.dislikedByUser ? 'text-white font-bold' : 'text-zinc-300'}`}
                                    >
                                        <ThumbDownIcon className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="flex items-center gap-5">
                                    <button type="button" className="text-zinc-300">
                                        <ShareForwardIcon className="w-5 h-5" />
                                    </button>
                                    <button type="button" className="flex items-center gap-1.5 text-sm text-zinc-300 tabular-nums">
                                        <CommentBubbleIcon className="w-5 h-5" />
                                        <span>{formatNumber(post.comments)}</span>
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Post Composer Modal */}
            {composerOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-[#1f1f1f] border border-white/10 rounded-2xl max-w-md w-full p-5 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h3 className="text-lg font-bold">Create Post</h3>
                            <button type="button" onClick={() => setComposerOpen(false)} className="p-1 text-zinc-400 hover:text-white">
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <textarea
                            rows={3}
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            placeholder="Write something for your fans..."
                            className="w-full bg-[#282828] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-white/40 resize-none"
                        />
                        <input
                            type="text"
                            value={link}
                            onChange={e => setLink(e.target.value)}
                            placeholder="Optional link (e.g. https://bio.to/yourname)"
                            className="w-full bg-[#282828] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/40"
                        />
                        <input type="file" ref={fileRef} accept="image/*" onChange={handleImageUpload} className="hidden" />
                        {imageUrl ? (
                            <div className="relative rounded-xl overflow-hidden">
                                <img src={imageUrl} alt="Upload preview" className="w-full max-h-56 object-cover" />
                                <button
                                    type="button"
                                    onClick={() => setImageUrl('')}
                                    className="absolute top-2 right-2 bg-black/75 text-white rounded-full p-1"
                                >
                                    <XMarkIcon className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileRef.current?.click()}
                                className="w-full py-3 rounded-xl border border-dashed border-zinc-600 hover:border-white/60 text-xs font-semibold text-zinc-300 flex items-center justify-center gap-2"
                            >
                                <ArrowUpTrayIcon className="w-4 h-4" />
                                <span>Add Image</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handlePublish}
                            disabled={!content.trim() && !imageUrl}
                            className="w-full py-2.5 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 disabled:opacity-40"
                        >
                            Post
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ---------- Fullscreen Vertical Short Player Modal ---------- */
export const YouViewShortPlayerModal: React.FC<{
    short: Video;
    artistName: string;
    artistAvatar: string;
    onClose: () => void;
}> = ({ short, artistName, artistAvatar, onClose }) => {
    const [liked, setLiked] = useState(false);
    const likes = (short.likes || Math.floor(short.views * 0.04)) + (liked ? 1 : 0);

    return (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
            <div className="relative w-full max-w-[440px] h-full sm:h-[90vh] sm:rounded-2xl overflow-hidden bg-black">
                <img src={short.thumbnail} alt={short.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/40 pointer-events-none" />
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white"
                    aria-label="Close Short"
                >
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>

                <div className="absolute right-3 bottom-24 flex flex-col items-center gap-5 text-white">
                    <button type="button" onClick={() => setLiked(l => !l)} className="flex flex-col items-center gap-1">
                        <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md ${liked ? 'bg-white text-black' : 'bg-black/40 text-white'}`}>
                            <ThumbUpIcon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-semibold tabular-nums">{formatNumber(likes)}</span>
                    </button>
                    <div className="flex flex-col items-center gap-1">
                        <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                            <ShareForwardIcon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-semibold">Share</span>
                    </div>
                </div>

                <div className="absolute left-4 right-20 bottom-8 text-white space-y-2">
                    <div className="flex items-center gap-2.5">
                        <img src={artistAvatar} alt={artistName} className="w-9 h-9 rounded-full object-cover border border-white/30" />
                        <span className="font-bold text-sm">@{artistName.replace(/\s/g, '')}</span>
                    </div>
                    <p className="text-sm leading-snug line-clamp-2">{short.title}</p>
                    <p className="text-xs text-white/75 tabular-nums">{formatNumber(short.views)} views</p>
                </div>
            </div>
        </div>
    );
};
