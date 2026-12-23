import React, { useState, useMemo, useRef } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import type { Release, Video, VideoChartEntry, YouViewPlaylist } from '../types';
import { SUBSCRIBER_THRESHOLD_VERIFIED, VIEWS_THRESHOLD_VERIFIED, LABELS, getArtistImage } from '../constants';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import DotsVerticalIcon from './icons/DotsVerticalIcon';
import DotsHorizontalIcon from './icons/DotsHorizontalIcon';
import GeniusIcon from './icons/GeniusIcon';
import CameraIcon from './icons/CameraIcon';
import HomeIcon from './icons/HomeIcon';
import ChartBarIcon from './icons/ChartBarIcon';
import YouTubeIcon from './icons/YouTubeIcon';
import ShoppingBagIcon from './icons/ShoppingBagIcon';
import ThumbUpIcon from './icons/ThumbUpIcon';
import ThumbDownIcon from './icons/ThumbDownIcon';

import { formatPremiereDateShort } from '../utils/youtubePremierePosts';
import {
    computeYouViewGlobalVideoChart,
    calculateYouTubeLikes,
    calculateYouTubeDislikes,
    formatYouViewPerformanceTitle,
} from '../utils/youtubeViews';

import {
    OfficialArtistBadge,
    MusicNoteMiniIcon,
    SubsPeopleIcon,
    VideoPlayRectIcon,
    SearchOutlineIcon,
    LinkChainIcon,
    BookmarkOutlineIcon,
    ShareForwardIcon,
    formatCompactDuration,
    formatShortTimeAgo,
    formatDaysTimeAgo,
    useDominantColor,
    buildReleaseTracks,
    buildAutoChannelLinks,
    YouViewReleaseCard,
    YouViewReleaseDetailView,
    YouViewPlaylistCard,
    YouViewChannelInfoView,
    YouViewPostsTab,
    YouViewShortPlayerModal,
    type ReleaseTrackItem,
} from './YouViewChannelSections';

const LiveBroadcastIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <circle cx="12" cy="12" r="2.2" />
        <path d="M7.76 16.24a6 6 0 0 1 0-8.48l1.06 1.06a4.5 4.5 0 0 0 0 6.36l-1.06 1.06zm8.48 0-1.06-1.06a4.5 4.5 0 0 0 0-6.36l1.06-1.06a6 6 0 0 1 0 8.48zM4.93 19.07a10 10 0 0 1 0-14.14l1.06 1.06a8.5 8.5 0 0 0 0 12.02l-1.06 1.06zm14.14 0-1.06-1.06a8.5 8.5 0 0 0 0-12.02l1.06-1.06a10 10 0 0 1 0 14.14z" />
    </svg>
);

const NotificationBellIcon: React.FC<{ active?: boolean; className?: string }> = ({ active = true, className = 'w-5 h-5' }) =>
    active ? (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
        </svg>
    ) : (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0118 14.17V11a6 6 0 10-12 0v3.17a2 2 0 01-.6 1.43L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
    );

const BellSlashMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M20 18.69L7.84 6.14 5.27 3.49 4 4.76l2.8 2.8v.01c-.52.99-.8 2.16-.8 3.42v5l-2 2v1h13.73l2 2L21 19.72l-1-1.03zM12 22c1.11 0 2-.89 2-2h-4c0 1.11.89 2 2 2zm6-7.32V11c0-3.08-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68c-.15.03-.29.08-.42.12-.1.03-.2.07-.3.11h-.01c-.01 0-.01 0-.02.01-.23.09-.46.2-.68.31 0 0-.01 0-.01.01L18 14.68z" />
    </svg>
);

const UserCircleOutlineIcon: React.FC<{ filled?: boolean; className?: string }> = ({ filled, className = 'w-6 h-6' }) => (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? '0' : '1.7'} className={className}>
        <circle cx="12" cy="12" r="9.5" />
        <circle cx="12" cy="9.5" r="3" fill={filled ? '#1a1a1a' : 'none'} stroke={filled ? 'none' : 'currentColor'} strokeWidth="1.6" />
        <path
            d="M6.5 18.3c1.3-2.1 3.3-3.1 5.5-3.1s4.2 1 5.5 3.1"
            strokeLinecap="round"
            fill="none"
            stroke={filled ? '#1a1a1a' : 'currentColor'}
            strokeWidth="1.7"
        />
    </svg>
);

const isMusicBadgeVideo = (video: Video): boolean =>
    video.type === 'Music Video' ||
    video.type === 'Lyric Video' ||
    video.type === 'Visualizer' ||
    video.type === 'Live Performance';

const isLiveCategoryVideo = (video: Video): boolean =>
    Boolean(video.isLivePremiere || video.isLive || video.type === 'Live Performance' || video.type === 'Live Stream');

const isShortVideo = (video: Video): boolean => Boolean(video.type === 'Short' || video.isShort);

const formatTimeAgo = (releaseDate: { week: number; year: number }, currentDate: { week: number; year: number }): string => {
    const weeksAgo = (currentDate.year * 52 + currentDate.week) - (releaseDate.year * 52 + releaseDate.week);
    if (weeksAgo <= 0) return 'Just now';
    if (weeksAgo === 1) return '1 week ago';
    if (weeksAgo < 4) return `${weeksAgo} weeks ago`;
    if (weeksAgo < 52) {
        const monthsAgo = Math.floor(weeksAgo / 4);
        return monthsAgo === 1 ? '1 month ago' : `${monthsAgo} months ago`;
    }
    const yearsAgo = Math.floor(weeksAgo / 52);
    return yearsAgo === 1 ? '1 year ago' : `${yearsAgo} years ago`;
};

/* ---------- Home Feed Card ---------- */
const VideoItem: React.FC<{
    video: Video;
    channel?: { name: string; avatar: string; isVerified?: boolean };
}> = ({ video, channel }) => {
    const { gameState, dispatch } = useGame();
    const { date } = gameState;

    const handleVideoClick = () => {
        dispatch({ type: 'SELECT_VIDEO', payload: video.id });
        dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeVideoDetail' });
    };

    const handleToggleNotification = (e: React.MouseEvent) => {
        e.stopPropagation();
        dispatch({
            type: 'TOGGLE_VIDEO_NOTIFICATION',
            payload: { videoId: video.id, artistId: video.artistId },
        });
    };

    const isUpcoming = Boolean(video.isScheduled);
    const isLive = Boolean(video.isLivePremiere && !video.isScheduled);
    const isNotifOn = video.notificationOn !== false;
    const displayTitle = channel?.name ? formatYouViewPerformanceTitle(video.title, video.type, channel.name) : video.title;

    return (
        <div className="w-full text-left">
            <div
                role="button"
                tabIndex={0}
                onClick={handleVideoClick}
                onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleVideoClick();
                    }
                }}
                className="w-full text-left cursor-pointer"
            >
                <div className="w-full aspect-video rounded-xl overflow-hidden bg-zinc-800 relative">
                    <img src={video.thumbnail} alt={displayTitle} className="w-full h-full object-cover" />
                    {isUpcoming && (
                        <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                            <span className="bg-black/75 text-white p-1 rounded flex items-center justify-center">
                                {isNotifOn ? <NotificationBellIcon active className="w-3.5 h-3.5" /> : <BellSlashMiniIcon className="w-3.5 h-3.5" />}
                            </span>
                            <span className="bg-black/80 text-white text-[11px] font-semibold px-1.5 py-0.5 rounded">
                                Upcoming
                            </span>
                        </div>
                    )}
                    {isLive && (
                        <div className="absolute bottom-2 right-2 bg-[#cc0000] text-white text-[11px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 shadow">
                            <LiveBroadcastIcon className="w-3.5 h-3.5" />
                            <span>LIVE</span>
                        </div>
                    )}
                    {!isUpcoming && !isLive && (
                        <span className="absolute bottom-2 right-2 bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1 tabular-nums">
                            {isMusicBadgeVideo(video) && <MusicNoteMiniIcon className="w-3 h-3" />}
                            <span>{formatCompactDuration(video.durationSeconds, video.id)}</span>
                        </span>
                    )}
                </div>
                <div className="flex gap-3 mt-3 px-3">
                    {channel && (
                        isLive ? (
                            <div className="flex flex-col items-center flex-shrink-0 mt-0.5">
                                <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#ff0033] via-rose-500 to-pink-500">
                                    <img
                                        src={channel.avatar}
                                        alt={channel.name}
                                        className="w-9 h-9 rounded-full object-cover border-2 border-[#0f0f0f]"
                                    />
                                </div>
                                <span className="-mt-2 bg-[#cc0000] text-white text-[8px] font-extrabold px-1 rounded leading-tight tracking-wide border border-[#0f0f0f]">
                                    LIVE
                                </span>
                            </div>
                        ) : (
                            <img src={channel.avatar} alt={channel.name} className="w-9 h-9 rounded-full object-cover mt-0.5 flex-shrink-0" />
                        )
                    )}
                    <div className="flex-grow min-w-0">
                        <h4 className="font-semibold text-[15px] leading-tight line-clamp-2">{displayTitle}</h4>
                        <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1 flex-wrap">
                            <span>{channel?.name}</span>
                            {channel?.isVerified && (
                                <OfficialArtistBadge className="w-3.5 h-3.5 inline-block flex-shrink-0" />
                            )}
                            {isUpcoming ? (
                                <span>
                                    · {formatNumber(video.waitingCount ?? 50)} waiting · Premieres {formatPremiereDateShort(video.releaseDate)}, 9:00 PM
                                </span>
                            ) : isLive ? (
                                <span>
                                    · <span className="text-zinc-300">▷{formatNumber(video.liveViewers ?? 0)} watching</span>
                                </span>
                            ) : (
                                <span className="tabular-nums">
                                    · ▷{formatNumber(video.views)} · {formatShortTimeAgo(video.releaseDate, date)}
                                </span>
                            )}
                        </p>
                    </div>
                    <DotsVerticalIcon className="w-5 h-5 text-zinc-400 flex-shrink-0" />
                </div>
            </div>

            {isUpcoming && (
                <div className="px-3 mt-2.5">
                    <button
                        type="button"
                        onClick={handleToggleNotification}
                        className={`w-full py-2 px-4 rounded-full border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                            isNotifOn
                                ? 'border-zinc-700 bg-transparent hover:bg-zinc-800/80 text-white'
                                : 'border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                        }`}
                    >
                        <NotificationBellIcon active={isNotifOn} className="w-4 h-4" />
                        <span>{isNotifOn ? 'Notification on' : 'Notify me'}</span>
                    </button>
                </div>
            )}
        </div>
    );
};

/* ---------- YouView Home Tab ---------- */
const YouTubeHome: React.FC = () => {
    const { gameState, dispatch, allPlayerArtists } = useGame();
    const { artistsData, group, careerMode, date } = gameState;
    const [activeFilter, setActiveFilter] = useState('All');

    const channelsMap = useMemo(() => {
        const map = new Map<string, { name: string; avatar: string; isVerified?: boolean }>();
        allPlayerArtists.forEach(artist => {
            const aData = artistsData[artist.id];
            const isVer = Boolean(
                aData && (aData.youtubeSubscribers >= SUBSCRIBER_THRESHOLD_VERIFIED || aData.videos.some(v => v.views >= VIEWS_THRESHOLD_VERIFIED))
            );
            map.set(artist.id, { name: artist.name, avatar: artist.image, isVerified: isVer });
        });
        LABELS.forEach(label => {
            if (label.youtubeChannel) {
                map.set(label.id, { name: label.youtubeChannel.name, avatar: label.logo, isVerified: true });
            }
        });
        map.set('mtv', {
            name: 'TV',
            avatar: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#000"/><text x="32" y="42" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-style="italic" font-size="28" fill="#FACC15">TV</text></svg>'),
            isVerified: true,
        });
        return map;
    }, [allPlayerArtists, artistsData]);

    const filters = useMemo(() => {
        const baseFilters = ['All', 'Music Videos', 'Live', 'Shorts', 'Interviews', 'Jeenius', 'GRAMAYS'];
        if (careerMode === 'group' && group) {
            const memberFilters = [group.name, ...group.members.map(m => m.name)];
            return [...baseFilters, ...memberFilters];
        }
        return baseFilters;
    }, [careerMode, group]);

    const filteredVideos = useMemo(() => {
        let allVideos = Object.values(artistsData).flatMap(data => data.videos);
        allVideos = allVideos.filter(v => !((v.channelId === 'mtv' || v.isMtv) && date.year < 2008));
        const sortedByDate = [...allVideos].sort((a, b) => {
            const aLive = a.isLivePremiere && !a.isScheduled ? 2 : a.isScheduled ? 1 : 0;
            const bLive = b.isLivePremiere && !b.isScheduled ? 2 : b.isScheduled ? 1 : 0;
            if (aLive !== bLive) return bLive - aLive;
            return (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week);
        });

        if (activeFilter === 'All') return sortedByDate.filter(v => !isShortVideo(v));
        if (activeFilter === 'Shorts') return sortedByDate.filter(isShortVideo);
        if (activeFilter === 'Music Videos') {
            return sortedByDate.filter(v => v.type === 'Music Video' || v.type === 'Lyric Video' || v.type === 'Visualizer');
        }
        if (activeFilter === 'Live') return sortedByDate.filter(isLiveCategoryVideo);
        if (activeFilter === 'Interviews') return sortedByDate.filter(v => v.type === 'Interview' || v.type === 'Genius Verified');
        if (activeFilter === 'Jeenius') return sortedByDate.filter(v => v.type === 'Genius Verified');
        if (activeFilter === 'GRAMAYS') {
            return sortedByDate.filter(v => v.type === 'Live Performance' && (v.title.toLowerCase().includes('gramays') || v.title.toLowerCase().includes('grammys')));
        }
        const artistToFilter = allPlayerArtists.find(a => a.name === activeFilter);
        if (artistToFilter) return sortedByDate.filter(v => v.artistId === artistToFilter.id && !v.isFeatureVideo);
        return sortedByDate;
    }, [artistsData, activeFilter, allPlayerArtists, date.year]);

    return (
        <>
            <div className="sticky top-0 z-10 bg-[#0f0f0f]/95 backdrop-blur-md">
                <header className="px-3 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                            className="p-2 -ml-1 rounded-full hover:bg-white/10 transition-colors"
                            aria-label="Back to game"
                        >
                            <ArrowLeftIcon className="w-5 h-5" />
                        </button>
                        <YouTubeIcon className="w-7 h-7 text-red-500" />
                        <h1 className="text-xl font-bold tracking-tighter">YouView</h1>
                    </div>
                </header>
                <div className="px-3 pb-2.5">
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                        {filters.map(filter => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                                    activeFilter === filter ? 'bg-white text-black' : 'bg-[#272727] text-white hover:bg-[#383838]'
                                }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <div className="space-y-6 pt-2 pb-10 px-3">
                {activeFilter === 'Shorts' ? (
                    <div className="grid grid-cols-3 gap-1">
                        {filteredVideos.map(short => (
                            <button
                                key={short.id}
                                type="button"
                                onClick={() => {
                                    dispatch({ type: 'SELECT_VIDEO', payload: short.id });
                                    dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeVideoDetail' });
                                }}
                                className="relative aspect-[9/16] bg-zinc-900 overflow-hidden text-left group rounded-md"
                            >
                                <img src={short.thumbnail} alt={short.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                                <span className="absolute bottom-1.5 left-1.5 text-[11px] font-semibold text-white tabular-nums drop-shadow">
                                    {formatNumber(short.views)} views
                                </span>
                            </button>
                        ))}
                    </div>
                ) : filteredVideos.length > 0 ? (
                    filteredVideos.map(video => (
                        <VideoItem key={video.id} video={video} channel={channelsMap.get(video.channelId || video.artistId)} />
                    ))
                ) : (
                    <div className="text-center py-20 text-zinc-500">
                        <p>No videos found for this filter.</p>
                    </div>
                )}
            </div>
        </>
    );
};

/* ---------- Compact Horizontal Row (Videos, Live, Home Playlist) ---------- */
const CompactVideoRow: React.FC<{
    video: Video;
    artistName: string;
    currentDate: { week: number; year: number };
    showArtistLine?: boolean;
    kebabStyle?: 'vertical' | 'horizontal';
    onClick: () => void;
    onMenuClick?: (e: React.MouseEvent) => void;
}> = ({ video, artistName, currentDate, showArtistLine = false, kebabStyle = 'vertical', onClick, onMenuClick }) => {
    const isUpcoming = Boolean(video.isScheduled);
    const isLive = Boolean(video.isLivePremiere && !video.isScheduled);
    const displayTitle = formatYouViewPerformanceTitle(video.title, video.type, artistName);
    const hasMusicBadge = isMusicBadgeVideo(video);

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
            className="w-full text-left flex gap-3 items-start cursor-pointer group"
        >
            <div className="w-[158px] aspect-video rounded-lg overflow-hidden relative bg-zinc-800 shrink-0">
                <img src={video.thumbnail} alt={displayTitle} className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" />
                {isUpcoming ? (
                    <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                        Upcoming
                    </span>
                ) : isLive ? (
                    <span className="absolute bottom-1.5 right-1.5 bg-[#cc0000] text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <LiveBroadcastIcon className="w-3 h-3" />
                        <span>LIVE</span>
                    </span>
                ) : video.type === 'Genius Verified' ? (
                    <div className="absolute bottom-1.5 right-1.5 bg-yellow-300 p-0.5 rounded-sm">
                        <GeniusIcon className="w-3.5 h-3.5 text-black" />
                    </div>
                ) : (
                    <span className="absolute bottom-1.5 right-1.5 bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1 tabular-nums">
                        {hasMusicBadge && <MusicNoteMiniIcon className="w-3 h-3" />}
                        <span>{formatCompactDuration(video.durationSeconds, video.id)}</span>
                    </span>
                )}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
                <h4 className="font-normal text-[15px] text-white leading-[1.28] line-clamp-2">{displayTitle}</h4>
                {showArtistLine ? (
                    <>
                        <p className="text-[13px] text-zinc-400 mt-1 truncate">{artistName}</p>
                        <p className="text-[13px] text-zinc-400 tabular-nums truncate">
                            {formatNumber(video.views)} · {formatShortTimeAgo(video.releaseDate, currentDate)}
                        </p>
                    </>
                ) : (
                    <p className="text-[13px] text-zinc-400 mt-1 tabular-nums truncate">
                        {isUpcoming
                            ? `${formatNumber(video.waitingCount ?? 50)} waiting · ${formatPremiereDateShort(video.releaseDate)}`
                            : isLive
                                ? `▷${formatNumber(video.liveViewers ?? 0)} watching`
                                : `${formatNumber(video.views)} views · ${formatDaysTimeAgo(video.releaseDate, currentDate)}`}
                    </p>
                )}
            </div>
            <button
                type="button"
                onClick={e => {
                    e.stopPropagation();
                    onMenuClick?.(e);
                }}
                className="text-zinc-300 p-1 -mr-1 mt-0.5 shrink-0"
                aria-label="More options"
            >
                {kebabStyle === 'horizontal' ? (
                    <DotsHorizontalIcon className="w-4 h-4" />
                ) : (
                    <DotsVerticalIcon className="w-4 h-4" />
                )}
            </button>
        </div>
    );
};

/* ---------- Ambient Playlist Detail View ---------- */
const PlaylistDetailView: React.FC<{
    playlist: YouViewPlaylist;
    videos: Video[];
    artistName: string;
    artistAvatar: string;
    currentDate: { week: number; year: number };
    onBack: () => void;
    onPlayVideo: (videoId: string) => void;
    onEditInStudio: () => void;
}> = ({ playlist, videos, artistName, artistAvatar, currentDate, onBack, onPlayVideo, onEditInStudio }) => {
    const dominant = useDominantColor(videos[0]?.thumbnail);
    const totalViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);

    return (
        <div
            className="min-h-full text-white pb-28"
            style={{ background: `linear-gradient(180deg, ${dominant} 0%, rgba(18,18,22,0.96) 50%, #0f0f0f 100%)` }}
        >
            <header className="sticky top-0 z-20 px-3 py-3 flex items-center justify-between">
                <button type="button" onClick={onBack} className="p-2 -ml-1 rounded-full hover:bg-white/10">
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <button type="button" onClick={onEditInStudio} className="text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full">
                    Edit in Studio
                </button>
            </header>
            <div className="px-4 pt-1">
                {videos[0]?.thumbnail && (
                    <div className="w-full aspect-video rounded-xl overflow-hidden shadow-2xl mb-4 bg-zinc-900">
                        <img src={videos[0].thumbnail} alt={playlist.title} className="w-full h-full object-cover" />
                    </div>
                )}
                <h1 className="text-2xl font-bold leading-tight">{playlist.title}</h1>
                <div className="flex items-center gap-2 mt-2">
                    <img src={artistAvatar} alt={artistName} className="w-6 h-6 rounded-full object-cover" />
                    <span className="text-sm font-semibold">{artistName}</span>
                </div>
                <p className="text-[13px] text-white/75 mt-1.5 tabular-nums">
                    Playlist • {videos.length} video{videos.length !== 1 ? 's' : ''} • {totalViews.toLocaleString()} views
                </p>
                <div className="flex items-center gap-2.5 mt-4 mb-5">
                    <button
                        type="button"
                        onClick={() => videos[0] && onPlayVideo(videos[0].id)}
                        className="flex-1 h-11 rounded-full bg-white text-black font-bold text-sm flex items-center justify-center gap-2"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                        <span>Play all</span>
                    </button>
                    <button type="button" className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center">
                        <BookmarkOutlineIcon className="w-5 h-5" />
                    </button>
                    <button type="button" className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center">
                        <ShareForwardIcon className="w-5 h-5" />
                    </button>
                </div>
                <div className="space-y-3.5 pb-6">
                    {videos.map(v => (
                        <CompactVideoRow
                            key={v.id}
                            video={v}
                            artistName={artistName}
                            currentDate={currentDate}
                            showArtistLine
                            kebabStyle="horizontal"
                            onClick={() => onPlayVideo(v.id)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

/* ---------- YouView Channel View (All 7 Sub-Tabs + About + Release Detail) ---------- */
type ChannelTabKey = 'Home' | 'Videos' | 'Shorts' | 'Live' | 'Releases' | 'Playlists' | 'Posts' | 'Podcasts';

const YouTubeChannelView: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
    const { date, activeYoutubeChannel, activeArtistId, viewingPastLabelId } = gameState;

    const [channelTab, setChannelTab] = useState<ChannelTabKey>('Home');
    const [videoSort, setVideoSort] = useState<'Latest' | 'Popular' | 'Oldest'>('Latest');
    const [shortSort, setShortSort] = useState<'Latest' | 'Popular' | 'Oldest'>('Latest');
    const [releaseFilter, setReleaseFilter] = useState<'All' | 'Albums' | 'EPs' | 'Singles'>('All');
    const [showAboutPage, setShowAboutPage] = useState(false);
    const [showOverflowMenu, setShowOverflowMenu] = useState(false);
    const [selectedReleaseId, setSelectedReleaseId] = useState<string | null>(null);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
    const [activeShortModal, setActiveShortModal] = useState<Video | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);

    const youtubeSubscribers = activeArtistData?.youtubeSubscribers ?? 0;
    const videos = activeArtistData?.videos || [];
    const songs = activeArtistData?.songs || [];
    const releases = activeArtistData?.releases || [];
    const playlists = activeArtistData?.youviewPlaylists || [];
    const featuredPlaylistIds = activeArtistData?.youviewFeaturedPlaylistIds || [];
    const posts = activeArtistData?.youviewPosts || [];
    const contract = activeArtistData?.contract;

    const isViewingPastLabel = Boolean(viewingPastLabelId);
    const currentLabel = useMemo(() => (contract ? LABELS.find(l => l.id === contract.labelId) : null), [contract]);
    const canSwitchToLabelChannel = Boolean(currentLabel && currentLabel.youtubeChannel);
    const isLabelView = (activeYoutubeChannel === 'label' && canSwitchToLabelChannel) || isViewingPastLabel;
    const isMtvView = activeYoutubeChannel === 'mtv' || viewingPastLabelId === 'mtv';

    const channelData = useMemo(() => {
        if (isMtvView) {
            return {
                name: 'TV',
                handle: '@TV',
                avatar: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#000"/><text x="32" y="42" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-style="italic" font-size="28" fill="#FACC15">TV</text></svg>'),
                banner: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&q=80',
                subscribers: 15800000,
                isVerified: true,
                isPersonal: false,
                bio: 'The official YouView channel for TV. Music Television premieres, TRL classics, and music culture.',
            };
        }
        const labelToShow = isViewingPastLabel
            ? LABELS.find(l => l.id === viewingPastLabelId)
            : isLabelView && canSwitchToLabelChannel
                ? currentLabel
                : null;
        if (labelToShow && labelToShow.youtubeChannel) {
            return {
                name: labelToShow.youtubeChannel.name,
                handle: labelToShow.youtubeChannel.handle,
                avatar: labelToShow.logo,
                banner: labelToShow.youtubeChannel.banner,
                subscribers: labelToShow.youtubeChannel.subscribers,
                isVerified: true,
                isPersonal: false,
                bio: `Official YouView channel for ${labelToShow.name}.`,
            };
        }
        const artistName = activeArtist?.name || '';
        const artistImage = activeArtist?.image || '';
        const defaultHandle = `@${artistName.replace(/[^a-zA-Z0-9]/g, '') || 'artist'}`;
        return {
            name: artistName,
            handle: activeArtistData?.youviewHandle || defaultHandle,
            avatar: artistImage,
            banner: activeArtistData?.youtubeBanner || artistImage,
            subscribers: youtubeSubscribers,
            isVerified:
                youtubeSubscribers >= SUBSCRIBER_THRESHOLD_VERIFIED ||
                videos.some(v => v.views >= VIEWS_THRESHOLD_VERIFIED) ||
                releases.some(r => r.songIds.length > 0),
            isPersonal: true,
            bio: activeArtistData?.youviewDescription || `Official YouView channel for ${artistName}.`,
        };
    }, [
        isMtvView,
        isViewingPastLabel,
        viewingPastLabelId,
        isLabelView,
        canSwitchToLabelChannel,
        currentLabel,
        activeArtist,
        activeArtistData?.youviewHandle,
        activeArtistData?.youviewDescription,
        activeArtistData?.youtubeBanner,
        youtubeSubscribers,
        videos,
        releases,
    ]);

    const channelIdToShow = isViewingPastLabel
        ? viewingPastLabelId
        : isMtvView
            ? 'mtv'
            : isLabelView && contract
                ? contract.labelId
                : activeArtistId!;

    const channelVideos = useMemo(() => {
        return videos.filter(v => {
            if (channelIdToShow === 'mtv') return (v.channelId === 'mtv' || v.isMtv) && date.year >= 2008;
            return (v.channelId === channelIdToShow || (!v.channelId && channelData.isPersonal)) && !v.isFeatureVideo && !v.isMtv;
        });
    }, [videos, channelIdToShow, date.year, channelData.isPersonal]);

    const regularVideos = useMemo(() => {
        const list = channelVideos.filter(v => !isShortVideo(v));
        switch (videoSort) {
            case 'Popular': return [...list].sort((a, b) => b.views - a.views);
            case 'Oldest': return [...list].sort((a, b) => (a.releaseDate.year * 52 + a.releaseDate.week) - (b.releaseDate.year * 52 + b.releaseDate.week));
            case 'Latest': return [...list].sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
        }
    }, [channelVideos, videoSort]);

    const shortsList = useMemo(() => {
        const list = channelVideos.filter(isShortVideo);
        switch (shortSort) {
            case 'Popular': return [...list].sort((a, b) => b.views - a.views);
            case 'Oldest': return [...list].sort((a, b) => (a.releaseDate.year * 52 + a.releaseDate.week) - (b.releaseDate.year * 52 + b.releaseDate.week));
            case 'Latest': return [...list].sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
        }
    }, [channelVideos, shortSort]);

    const liveVideos = useMemo(() => {
        return [...channelVideos]
            .filter(isLiveCategoryVideo)
            .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    }, [channelVideos]);

    // Featured video on Home tab (set in YouView Studio, defaulting to latest non-short video)
    const featuredVideo = useMemo(() => {
        if (activeArtistData?.youviewFeaturedVideoId) {
            const explicit = channelVideos.find(v => v.id === activeArtistData.youviewFeaturedVideoId);
            if (explicit) return explicit;
        }
        return regularVideos[0] || null;
    }, [activeArtistData?.youviewFeaturedVideoId, channelVideos, regularVideos]);

    // Featured playlists shown on Home tab
    const featuredPlaylists = useMemo(() => {
        return playlists
            .filter(pl => featuredPlaylistIds.includes(pl.id))
            .map(pl => ({
                playlist: pl,
                items: pl.videoIds
                    .map(id => videos.find(v => v.id === id))
                    .filter((v): v is Video => Boolean(v)),
            }))
            .filter(entry => entry.items.length > 0);
    }, [playlists, featuredPlaylistIds, videos]);

    // Released projects sorted & grouped by Albums, EPs, Mixtapes, Singles
    const releaseItems = useMemo(() => {
        const released = releases.filter(r =>
            r.songIds.some(id => {
                const s = songs.find(song => song.id === id);
                return s && s.isReleased && !s.isTakenDown;
            })
        );
        const mapped = released.map(r => ({
            release: r,
            tracks: buildReleaseTracks(r, songs, videos, channelData.name),
        }));
        const typeOrder = (t: Release['type']) => {
            if (t === 'Album' || t === 'Album (Deluxe)') return 0;
            if (t === 'EP') return 1;
            if (t === 'Mixtape') return 2;
            return 3;
        };
        mapped.sort((a, b) => {
            const td = typeOrder(a.release.type) - typeOrder(b.release.type);
            if (td !== 0) return td;
            return (b.release.releaseDate.year * 52 + b.release.releaseDate.week) - (a.release.releaseDate.year * 52 + a.release.releaseDate.week);
        });
        if (releaseFilter === 'Albums') return mapped.filter(m => m.release.type === 'Album' || m.release.type === 'Album (Deluxe)');
        if (releaseFilter === 'EPs') return mapped.filter(m => m.release.type === 'EP' || m.release.type === 'Mixtape');
        if (releaseFilter === 'Singles') return mapped.filter(m => m.release.type === 'Single');
        return mapped;
    }, [releases, songs, videos, channelData.name, releaseFilter]);

    const autoLinks = useMemo(() => {
        if (!activeArtistData) return [];
        return buildAutoChannelLinks(channelData.name, activeArtistData);
    }, [channelData.name, activeArtistData]);

    const totalChannelViews = useMemo(() => {
        const videoViews = channelVideos.reduce((sum, v) => sum + (v.views || 0), 0);
        const autoAudioViews = releaseItems.reduce(
            (sum, item) => sum + item.tracks.filter(t => t.isAutoAudio).reduce((s, t) => s + t.views, 0),
            0
        );
        return videoViews + autoAudioViews;
    }, [channelVideos, releaseItems]);

    const joinedDate = useMemo(() => {
        return activeArtistData?.youviewJoinedDate || {
            year: gameState.startYear || date.year,
            week: 1,
            day: 1,
        };
    }, [activeArtistData?.youviewJoinedDate, gameState.startYear, date.year]);

    if (!activeArtist || !activeArtistData) return null;

    const handleBack = () => {
        dispatch({ type: 'CHANGE_VIEW', payload: isViewingPastLabel ? 'labels' : 'game' });
    };

    const handleVideoClick = (videoId: string) => {
        dispatch({ type: 'SELECT_VIDEO', payload: videoId });
        dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeVideoDetail' });
    };

    const handlePlayReleaseTrack = (track: ReleaseTrackItem) => {
        if (track.video) {
            handleVideoClick(track.video.id);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && activeArtist && channelData.isPersonal) {
            const file = e.target.files[0];
            storeUploadedImageInVault(file, { maxWidth: 512, maxHeight: 512 })
                .then(newImage => dispatch({ type: 'UPDATE_ARTIST_IMAGE', payload: { artistId: activeArtist.id, newImage } }))
                .catch(() => {});
        }
        if (e.target) e.target.value = '';
    };

    const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && channelData.isPersonal) {
            const file = e.target.files[0];
            storeUploadedImageInVault(file, { maxWidth: 1280, maxHeight: 720 })
                .then(newBanner => dispatch({ type: 'UPDATE_YOUTUBE_BANNER', payload: { banner: newBanner } }))
                .catch(() => {});
        }
        if (e.target) e.target.value = '';
    };

    // Sub-page: Channel Info / About (IMG_3154)
    if (showAboutPage) {
        return (
            <YouViewChannelInfoView
                artistName={channelData.name}
                handle={channelData.handle}
                description={channelData.bio}
                links={autoLinks}
                region={activeArtistData.location || 'US'}
                joinedDate={joinedDate}
                totalViews={totalChannelViews}
                isPersonal={channelData.isPersonal}
                onBack={() => setShowAboutPage(false)}
                onSaveDescription={desc => dispatch({ type: 'UPDATE_YOUVIEW_CHANNEL', payload: { description: desc } })}
            />
        );
    }

    // Sub-page: Release Detail (IMG_2991 & IMG_2990)
    if (selectedReleaseId) {
        const entry = releaseItems.find(item => item.release.id === selectedReleaseId);
        if (entry) {
            return (
                <YouViewReleaseDetailView
                    release={entry.release}
                    tracks={entry.tracks}
                    artistName={channelData.name}
                    artistAvatar={channelData.avatar}
                    currentDate={date}
                    onBack={() => setSelectedReleaseId(null)}
                    onPlayTrack={handlePlayReleaseTrack}
                />
            );
        }
    }

    // Sub-page: Playlist Detail
    if (selectedPlaylistId) {
        const pl = playlists.find(p => p.id === selectedPlaylistId);
        if (pl) {
            const plVideos = pl.videoIds
                .map(id => videos.find(v => v.id === id))
                .filter((v): v is Video => Boolean(v));
            return (
                <PlaylistDetailView
                    playlist={pl}
                    videos={plVideos}
                    artistName={channelData.name}
                    artistAvatar={channelData.avatar}
                    currentDate={date}
                    onBack={() => setSelectedPlaylistId(null)}
                    onPlayVideo={handleVideoClick}
                    onEditInStudio={() => dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeStudio' })}
                />
            );
        }
    }

    const podcasts = (gameState.podcasts || []).filter(p => p.host === channelData.name);
    const tabs: ChannelTabKey[] = ['Home', 'Videos', 'Shorts', 'Live', 'Releases', 'Playlists', 'Posts'];
    if (podcasts.length > 0) tabs.push('Podcasts');

    const primaryLink = autoLinks[0];
    const extraLinksCount = Math.max(0, autoLinks.length - 1);
    const isSubscribed = Boolean(activeArtistData.youviewSubscribed);
    const isCompactTopBar = channelTab === 'Posts';

    return (
        <div className="bg-[#0f0f0f] text-white min-h-full pb-24">
            {/* Top Bar */}
            <header className="sticky top-0 z-30 bg-[#0f0f0f]/95 backdrop-blur-md px-3 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <button type="button" onClick={handleBack} className="p-1.5 -ml-1 rounded-full hover:bg-white/10" aria-label="Back">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </button>
                    {isCompactTopBar && (
                        <h1 className="text-xl font-bold truncate">{channelData.name}</h1>
                    )}
                </div>
                <div className="flex items-center gap-1 relative">
                    <button type="button" className="p-2 rounded-full hover:bg-white/10" aria-label="Search">
                        <SearchOutlineIcon className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowOverflowMenu(m => !m)}
                        className="p-2 rounded-full hover:bg-white/10"
                        aria-label="Channel options"
                    >
                        <DotsVerticalIcon className="w-5 h-5" />
                    </button>
                    {showOverflowMenu && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowOverflowMenu(false)} />
                            <div className="absolute right-0 top-11 z-50 w-52 bg-[#212121] border border-white/10 rounded-xl shadow-2xl py-1.5 text-sm">
                                {channelData.isPersonal && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowOverflowMenu(false);
                                                dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeStudio' });
                                            }}
                                            className="w-full text-left px-4 py-2.5 hover:bg-white/10 font-medium"
                                        >
                                            YouView Studio
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowOverflowMenu(false);
                                                dispatch({ type: 'CHANGE_VIEW', payload: 'createVideo' });
                                            }}
                                            className="w-full text-left px-4 py-2.5 hover:bg-white/10"
                                        >
                                            Create Video
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowOverflowMenu(false);
                                                dispatch({ type: 'CHANGE_VIEW', payload: 'merchStore' });
                                            }}
                                            className="w-full text-left px-4 py-2.5 hover:bg-white/10 flex items-center gap-2"
                                        >
                                            <ShoppingBagIcon className="w-4 h-4" />
                                            <span>Official Store</span>
                                        </button>
                                    </>
                                )}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowOverflowMenu(false);
                                        setShowAboutPage(true);
                                    }}
                                    className="w-full text-left px-4 py-2.5 hover:bg-white/10"
                                >
                                    Channel Info
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </header>

            {/* Full Channel Header (hidden in Posts scrolled header style? Keep visible on all except compact Posts matching IMG_3153) */}
            {!isCompactTopBar && (
                <div className="px-3.5 pt-0.5 space-y-3">
                    {/* Rounded Banner (IMG_2983) */}
                    <div className="relative group h-[98px] rounded-xl overflow-hidden bg-zinc-800">
                        <input type="file" ref={bannerInputRef} onChange={handleBannerUpload} className="hidden" accept="image/*" />
                        <button
                            type="button"
                            onClick={() => channelData.isPersonal && bannerInputRef.current?.click()}
                            disabled={!channelData.isPersonal}
                            className="w-full h-full block relative"
                        >
                            <img src={channelData.banner} alt="Channel banner" className="w-full h-full object-cover" />
                            {channelData.isPersonal && (
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs font-semibold">
                                    <CameraIcon className="w-5 h-5" />
                                    <span>Change Banner</span>
                                </div>
                            )}
                        </button>
                    </div>

                    {/* Avatar + Name + Badge + @handle + subs/videos */}
                    <div className="flex items-center gap-3.5 pt-0.5">
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                        <button
                            type="button"
                            onClick={() => channelData.isPersonal && fileInputRef.current?.click()}
                            className={`relative group shrink-0 ${channelData.isPersonal ? 'cursor-pointer' : ''}`}
                        >
                            <img
                                src={channelData.avatar}
                                alt={channelData.name}
                                className={`w-[74px] h-[74px] rounded-full ${channelData.isPersonal ? 'object-cover' : 'object-contain bg-white p-1.5'}`}
                            />
                            {channelData.isPersonal && (
                                <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <CameraIcon className="w-6 h-6 text-white" />
                                </div>
                            )}
                        </button>

                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                                <h2 className="text-[24px] font-bold tracking-tight leading-tight truncate">{channelData.name}</h2>
                                {channelData.isVerified && <OfficialArtistBadge className="w-[18px] h-[18px]" />}
                            </div>
                            <div className="flex items-center gap-2 text-[13px] text-zinc-400 mt-1 flex-wrap tabular-nums">
                                <span className="font-medium text-white truncate">{channelData.handle}</span>
                                <span className="inline-flex items-center gap-1">
                                    <SubsPeopleIcon className="w-3.5 h-3.5" />
                                    {formatNumber(channelData.subscribers)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <VideoPlayRectIcon className="w-3.5 h-3.5" />
                                    {channelVideos.length}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Bio line + ...more (opens Channel Info IMG_3154) */}
                    <button
                        type="button"
                        onClick={() => setShowAboutPage(true)}
                        className="w-full text-left text-[13.5px] text-zinc-400 leading-snug line-clamp-1"
                    >
                        <span>{channelData.bio}</span>{' '}
                        <span className="font-semibold text-white">...more</span>
                    </button>

                    {/* Primary Link + and X more links (opens Channel Info IMG_3154) */}
                    {primaryLink && (
                        <button
                            type="button"
                            onClick={() => setShowAboutPage(true)}
                            className="flex items-center gap-1.5 text-[13.5px] text-left -mt-1"
                        >
                            <LinkChainIcon className="w-4 h-4 text-white shrink-0" />
                            <span className="font-semibold text-white truncate">{primaryLink.url}</span>
                            {extraLinksCount > 0 && (
                                <span className="font-semibold text-white whitespace-nowrap">
                                    and {extraLinksCount} more link{extraLinksCount !== 1 ? 's' : ''}
                                </span>
                            )}
                        </button>
                    )}

                    {/* Channel switcher (only when Label or TV channel exists) */}
                    {((canSwitchToLabelChannel || (date.year >= 2008 && videos.some(v => v.isMtv || v.channelId === 'mtv'))) && !isViewingPastLabel) && (
                        <div className="p-0.5 bg-zinc-900 rounded-full flex gap-1 border border-white/5">
                            <button
                                onClick={() => dispatch({ type: 'SWITCH_YOUTUBE_CHANNEL', payload: 'artist' })}
                                className={`flex-1 py-1 rounded-full text-xs font-semibold transition-colors ${activeYoutubeChannel === 'artist' ? 'bg-zinc-700 text-white' : 'text-zinc-400'}`}
                            >
                                Personal
                            </button>
                            {canSwitchToLabelChannel && (
                                <button
                                    onClick={() => dispatch({ type: 'SWITCH_YOUTUBE_CHANNEL', payload: 'label' })}
                                    className={`flex-1 py-1 rounded-full text-xs font-semibold transition-colors ${activeYoutubeChannel === 'label' ? 'bg-zinc-700 text-white' : 'text-zinc-400'}`}
                                >
                                    Label
                                </button>
                            )}
                            {date.year >= 2008 && videos.some(v => v.isMtv || v.channelId === 'mtv') && (
                                <button
                                    onClick={() => dispatch({ type: 'SWITCH_YOUTUBE_CHANNEL', payload: 'mtv' })}
                                    className={`flex-1 py-1 rounded-full text-xs font-semibold transition-colors ${activeYoutubeChannel === 'mtv' ? 'bg-red-600 text-white' : 'text-zinc-400'}`}
                                >
                                    TV
                                </button>
                            )}
                        </div>
                    )}

                    {/* Full-Width White Pill Subscribe Button (exact IMG_2983) */}
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'TOGGLE_YOUVIEW_SUBSCRIBE' })}
                        className={`w-full h-10 rounded-full font-semibold text-[15px] transition-colors ${
                            isSubscribed
                                ? 'bg-[#272727] text-white hover:bg-[#333]'
                                : 'bg-white text-black hover:bg-zinc-200'
                        }`}
                    >
                        {isSubscribed ? 'Subscribed' : 'Subscribe'}
                    </button>
                </div>
            )}

            {/* Horizontal Underline Sub-Tabs (Home, Videos, Shorts, Live, Releases, Playlists, Posts) */}
            <div className="mt-2 border-b border-white/10 sticky top-[52px] z-20 bg-[#0f0f0f]/95 backdrop-blur-md">
                <div className="flex gap-5 px-3.5 overflow-x-auto scrollbar-hide">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setChannelTab(tab)}
                            className={`py-3 text-[15px] font-semibold whitespace-nowrap border-b-[2.5px] transition-colors ${
                                channelTab === tab
                                    ? 'border-white text-white'
                                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <main className="pt-3">
                {/* HOME TAB (IMG_2983 + IMG_3151) */}
                {channelTab === 'Home' && (
                    <div className="space-y-6 pb-8">
                        {featuredVideo ? (
                            <div
                                role="button"
                                tabIndex={0}
                                onClick={() => handleVideoClick(featuredVideo.id)}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleVideoClick(featuredVideo.id);
                                    }
                                }}
                                className="cursor-pointer"
                            >
                                <div className="w-full aspect-video bg-zinc-900 relative overflow-hidden">
                                    <img
                                        src={featuredVideo.thumbnail}
                                        alt={featuredVideo.title}
                                        className="w-full h-full object-cover"
                                    />
                                    <span className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-sm text-white text-[12px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 tabular-nums">
                                        {isMusicBadgeVideo(featuredVideo) && <MusicNoteMiniIcon className="w-3.5 h-3.5" />}
                                        <span>{formatCompactDuration(featuredVideo.durationSeconds, featuredVideo.id)}</span>
                                    </span>
                                </div>
                                <div className="flex items-start gap-3 px-3.5 pt-3">
                                    <img
                                        src={channelData.avatar}
                                        alt={channelData.name}
                                        className="w-10 h-10 rounded-full object-cover shrink-0 mt-0.5"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-[16px] leading-snug line-clamp-2 text-white">
                                            {formatYouViewPerformanceTitle(featuredVideo.title, featuredVideo.type, channelData.name)}
                                        </h3>
                                        <p className="text-[13px] text-zinc-400 mt-0.5 flex items-center gap-1.5 flex-wrap tabular-nums">
                                            <span className="inline-flex items-center gap-1">
                                                {channelData.name}
                                                {channelData.isVerified && <OfficialArtistBadge className="w-3.5 h-3.5" />}
                                            </span>
                                            <span>▷{formatNumber(featuredVideo.views)}</span>
                                            <span>{formatShortTimeAgo(featuredVideo.releaseDate, date)}</span>
                                        </p>
                                    </div>
                                    <DotsHorizontalIcon className="w-5 h-5 text-zinc-300 mt-1 shrink-0" />
                                </div>
                            </div>
                        ) : (
                            <div className="mx-3.5 py-14 rounded-xl bg-zinc-900/60 text-center space-y-2 border border-white/5">
                                <p className="font-semibold text-zinc-200">No featured video yet</p>
                                <p className="text-xs text-zinc-400">Upload a video or pick one inside YouView Studio.</p>
                            </div>
                        )}

                        {/* Featured Custom Playlists from YouView Studio (IMG_3151) */}
                        {featuredPlaylists.map(({ playlist, items }) => (
                            <section key={playlist.id} className="px-3.5 space-y-3 pt-1 border-t border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setSelectedPlaylistId(playlist.id)}
                                    className="flex items-center gap-1.5 text-[20px] font-bold text-white tracking-tight pt-3"
                                >
                                    <span>{playlist.title}</span>
                                    <span className="text-zinc-300 text-2xl leading-none font-normal">›</span>
                                </button>
                                <div className="space-y-3.5">
                                    {items.map(video => (
                                        <CompactVideoRow
                                            key={video.id}
                                            video={video}
                                            artistName={channelData.name}
                                            currentDate={date}
                                            showArtistLine
                                            kebabStyle="horizontal"
                                            onClick={() => handleVideoClick(video.id)}
                                        />
                                    ))}
                                </div>
                            </section>
                        ))}

                        {/* Subtle Studio Customize link for player when on own channel */}
                        {channelData.isPersonal && (
                            <div className="px-3.5 pt-2 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeStudio' })}
                                    className="flex-1 py-2.5 rounded-full bg-[#212121] hover:bg-[#2c2c2c] text-xs font-semibold text-zinc-200 transition-colors"
                                >
                                    Customize in YouView Studio
                                </button>
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'createVideo' })}
                                    className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold hover:bg-zinc-200 transition-colors"
                                >
                                    + Video
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* VIDEOS TAB (IMG_2987) */}
                {channelTab === 'Videos' && (
                    <div className="px-3.5 space-y-4 pb-8">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex gap-2">
                                {(['Latest', 'Popular', 'Oldest'] as const).map(f => (
                                    <button
                                        key={f}
                                        type="button"
                                        onClick={() => setVideoSort(f)}
                                        className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                                            videoSort === f ? 'bg-white text-black' : 'bg-[#272727] text-white hover:bg-[#383838]'
                                        }`}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {regularVideos.length > 0 ? (
                            <div className="space-y-4">
                                {regularVideos.map(video => (
                                    <CompactVideoRow
                                        key={video.id}
                                        video={video}
                                        artistName={channelData.name}
                                        currentDate={date}
                                        kebabStyle="vertical"
                                        onClick={() => handleVideoClick(video.id)}
                                        onMenuClick={() => {
                                            if (channelData.isPersonal) {
                                                dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeStudio' });
                                            }
                                        }}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-14 text-zinc-400">
                                <p className="font-semibold text-zinc-200">No videos yet</p>
                                <p className="text-xs text-zinc-500 mt-1">Create a music video, lyric video, or visualizer to start.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* SHORTS TAB (IMG_2988) */}
                {channelTab === 'Shorts' && (
                    <div className="space-y-3.5 pb-8">
                        <div className="px-3.5 flex items-center justify-between gap-2">
                            <div className="flex gap-2">
                                {(['Latest', 'Popular', 'Oldest'] as const).map(f => (
                                    <button
                                        key={f}
                                        type="button"
                                        onClick={() => setShortSort(f)}
                                        className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                                            shortSort === f ? 'bg-white text-black' : 'bg-[#272727] text-white hover:bg-[#383838]'
                                        }`}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                            {channelData.isPersonal && (
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeStudio' })}
                                    className="px-3 py-1.5 rounded-lg bg-[#272727] hover:bg-[#383838] text-xs font-semibold text-white"
                                >
                                    + Short
                                </button>
                            )}
                        </div>

                        {shortsList.length > 0 ? (
                            <div className="grid grid-cols-3 gap-[2px]">
                                {shortsList.map(short => (
                                    <button
                                        key={short.id}
                                        type="button"
                                        onClick={() => setActiveShortModal(short)}
                                        className="relative aspect-[9/16] bg-zinc-900 overflow-hidden text-left group"
                                    >
                                        <img
                                            src={short.thumbnail}
                                            alt={short.title}
                                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                                        />
                                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                                        <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/45 to-transparent pointer-events-none" />
                                        <span className="absolute top-1.5 right-1.5 text-white drop-shadow">
                                            <DotsHorizontalIcon className="w-4 h-4" />
                                        </span>
                                        <span className="absolute bottom-2 left-2 text-[12px] font-medium text-white tabular-nums drop-shadow">
                                            {formatNumber(short.views)} views
                                        </span>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="mx-3.5 text-center py-14 rounded-xl bg-zinc-900/50 border border-white/5 text-zinc-400">
                                <p className="font-semibold text-zinc-200">No Shorts yet</p>
                                <p className="text-xs text-zinc-500 mt-1">Upload a Short from YouView Studio to appear here.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* LIVE TAB */}
                {channelTab === 'Live' && (
                    <div className="px-3.5 space-y-4 pb-8">
                        {liveVideos.length > 0 ? (
                            liveVideos.map(video => (
                                <CompactVideoRow
                                    key={video.id}
                                    video={video}
                                    artistName={channelData.name}
                                    currentDate={date}
                                    kebabStyle="vertical"
                                    onClick={() => handleVideoClick(video.id)}
                                />
                            ))
                        ) : (
                            <div className="text-center py-14 text-zinc-400">
                                <p className="font-semibold text-zinc-200">No live performances or streams yet</p>
                                <p className="text-xs text-zinc-500 mt-1">Festival sets, TV performances, and live premieres appear here.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* RELEASES TAB (IMG_2989) */}
                {channelTab === 'Releases' && (
                    <div className="px-3.5 space-y-4 pb-8">
                        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                            {(['All', 'Albums', 'EPs', 'Singles'] as const).map(chip => (
                                <button
                                    key={chip}
                                    type="button"
                                    onClick={() => setReleaseFilter(chip)}
                                    className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                                        releaseFilter === chip ? 'bg-white text-black' : 'bg-[#272727] text-white hover:bg-[#383838]'
                                    }`}
                                >
                                    {chip}
                                </button>
                            ))}
                        </div>

                        {releaseItems.length > 0 ? (
                            <div className="space-y-4">
                                {releaseItems.map(({ release, tracks }) => (
                                    <YouViewReleaseCard
                                        key={release.id}
                                        release={release}
                                        trackCount={tracks.length}
                                        artistName={channelData.name}
                                        onClick={() => setSelectedReleaseId(release.id)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-14 text-zinc-400">
                                <p className="font-semibold text-zinc-200">No releases yet</p>
                                <p className="text-xs text-zinc-500 mt-1">Released albums, EPs, and singles auto-generate here with official videos or audio tracks.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* PLAYLISTS TAB (IMG_3152) */}
                {channelTab === 'Playlists' && (
                    <div className="px-3.5 space-y-4 pb-8">
                        {channelData.isPersonal && (
                            <button
                                type="button"
                                onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeStudio' })}
                                className="w-full py-2.5 rounded-xl bg-[#212121] hover:bg-[#2a2a2a] text-xs font-semibold text-zinc-200 border border-white/5"
                            >
                                Manage Playlists in YouView Studio
                            </button>
                        )}
                        {playlists.length > 0 ? (
                            <div className="space-y-4">
                                {playlists.map(pl => {
                                    const plVideos = pl.videoIds
                                        .map(id => videos.find(v => v.id === id))
                                        .filter((v): v is Video => Boolean(v));
                                    return (
                                        <YouViewPlaylistCard
                                            key={pl.id}
                                            playlist={pl}
                                            videos={plVideos}
                                            artistName={channelData.name}
                                            onClick={() => setSelectedPlaylistId(pl.id)}
                                        />
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-14 text-zinc-400">
                                <p className="font-semibold text-zinc-200">No playlists yet</p>
                                <p className="text-xs text-zinc-500 mt-1">Create custom playlists in YouView Studio to display and feature them on your channel.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* POSTS TAB (IMG_3153) */}
                {channelTab === 'Posts' && (
                    <YouViewPostsTab
                        posts={posts}
                        artistName={channelData.name}
                        artistAvatar={channelData.avatar}
                        isVerified={channelData.isVerified}
                        isPersonal={channelData.isPersonal}
                        currentDate={date}
                        onAddPost={post => dispatch({ type: 'ADD_YOUVIEW_POST', payload: { post } })}
                        onDeletePost={id => dispatch({ type: 'DELETE_YOUVIEW_POST', payload: { id } })}
                        onReact={(id, reaction) => dispatch({ type: 'REACT_YOUVIEW_POST', payload: { id, reaction } })}
                    />
                )}

                {/* PODCASTS TAB */}
                {channelTab === 'Podcasts' && (
                    <div className="px-3.5 space-y-4 pb-8">
                        {podcasts.map(podcast => (
                            <div
                                key={podcast.id}
                                className="flex gap-3 bg-zinc-800/50 p-2 rounded-lg cursor-pointer hover:bg-zinc-800 transition"
                                onClick={() => dispatch({ type: 'UPDATE_GAME_STATE', payload: { currentView: 'spotifyPodcasts' } })}
                            >
                                <img src={podcast.coverArt || channelData.avatar} className="w-28 h-28 rounded-lg object-cover flex-shrink-0" alt={podcast.name} />
                                <div className="flex flex-col py-1">
                                    <h4 className="font-bold text-lg leading-tight line-clamp-2">{podcast.name}</h4>
                                    <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{podcast.description}</p>
                                    <p className="text-xs text-zinc-500 mt-auto">{podcast.episodes.length} episodes</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {activeShortModal && (
                <YouViewShortPlayerModal
                    short={activeShortModal}
                    artistName={channelData.name}
                    artistAvatar={channelData.avatar}
                    onClose={() => setActiveShortModal(null)}
                />
            )}
        </div>
    );
};

/* ---------- Charts View ---------- */
const formatDuration = (seconds?: number): string => {
    const safe = Math.max(60, Math.round(seconds || 215));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const YouTubeChartsView: React.FC = () => {
    const { gameState, dispatch, allPlayerArtists } = useGame();
    const { date, youViewGlobalMusicVideos, artistsData, spotifyGlobal, npcs, npcImages } = gameState;
    const [chartFilter, setChartFilter] = useState<'all' | 'mine'>('all');
    const [selectedNpcEntry, setSelectedNpcEntry] = useState<VideoChartEntry | null>(null);

    const chartEntries = useMemo<VideoChartEntry[]>(() => {
        if (youViewGlobalMusicVideos && youViewGlobalMusicVideos.length > 0) return youViewGlobalMusicVideos;
        if (date.year < 2005) return [];

        const playerSources = Object.entries(artistsData || {}).map(([artistId, aData]) => {
            const prof = allPlayerArtists.find(a => a.id === artistId);
            return {
                artistId,
                artistName: prof ? prof.name : 'Artist',
                artistPublicImage: aData?.publicImage ?? 80,
                artistHype: aData?.hype ?? 50,
                songs: aData?.songs || [],
                videos: aData?.videos || [],
            };
        });
        const npcFromGlobal = (spotifyGlobal || [])
            .filter(c => !c.isPlayerSong && (c.weeklyStreams || 0) > 0)
            .map(c => ({
                uniqueId: c.uniqueId,
                title: c.title,
                artist: c.artist,
                coverArt: c.coverArt,
                weeklyStreams: c.weeklyStreams || 0,
                genre: c.genre,
            }));
        const npcFallback =
            npcFromGlobal.length >= 25
                ? npcFromGlobal
                : (npcs || []).map(n => ({
                      uniqueId: n.uniqueId,
                      title: n.title,
                      artist: n.artist,
                      coverArt: n.coverArt || getArtistImage(n.artist, npcImages?.[n.artist]),
                      weeklyStreams: Math.max(50000, Math.floor((n.basePopularity || 10000000) * 0.25)),
                      genre: n.genre,
                  }));
        return computeYouViewGlobalVideoChart({
            year: date.year,
            week: date.week,
            playerSources,
            npcSongs: npcFallback,
            useTotalViewFallback: true,
        }).chart;
    }, [youViewGlobalMusicVideos, date.year, date.week, artistsData, allPlayerArtists, spotifyGlobal, npcs, npcImages]);

    const displayedEntries = useMemo(() => {
        return chartFilter === 'mine' ? chartEntries.filter(e => e.isPlayerVideo) : chartEntries;
    }, [chartEntries, chartFilter]);

    const totalChartViews = useMemo(
        () => chartEntries.reduce((sum, item) => sum + (item.weeklyViews || 0), 0),
        [chartEntries]
    );
    const playerChartCount = useMemo(
        () => chartEntries.filter(item => item.isPlayerVideo).length,
        [chartEntries]
    );
    const topEntry = chartEntries[0];

    const handleOpenEntry = (entry: VideoChartEntry) => {
        if (entry.isPlayerVideo && entry.videoId) {
            dispatch({ type: 'SELECT_VIDEO', payload: entry.videoId });
            dispatch({ type: 'CHANGE_VIEW', payload: 'youtubeVideoDetail' });
            return;
        }
        setSelectedNpcEntry(entry);
    };

    const parseDisplayMeta = (entry: VideoChartEntry) => {
        let displayTitle = entry.title;
        const displayArtist = entry.artist;
        if (displayTitle.includes(' - ')) {
            const afterDash = displayTitle.split(' - ').slice(1).join(' - ').trim();
            if (afterDash) displayTitle = afterDash;
        }
        return { displayTitle, displayArtist };
    };

    return (
        <div className="bg-[#0f0f0f] text-white min-h-full pb-24">
            <header className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between bg-[#0f0f0f]/95 backdrop-blur-md border-b border-white/10">
                <div className="flex items-center gap-2 min-w-0">
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                        className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors shrink-0"
                        aria-label="Back to game"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <YouTubeIcon className="w-7 h-7 text-red-500 shrink-0" />
                    <h1 className="text-xl font-bold tracking-tight truncate">Global Charts</h1>
                </div>
                <div className="flex items-center gap-1 p-1 bg-zinc-900 rounded-lg border border-white/10 shrink-0">
                    <button
                        type="button"
                        onClick={() => setChartFilter('all')}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                            chartFilter === 'all' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                        }`}
                    >
                        Top 100
                    </button>
                    <button
                        type="button"
                        onClick={() => setChartFilter('mine')}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                            chartFilter === 'mine' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                        }`}
                    >
                        My Videos ({playerChartCount})
                    </button>
                </div>
            </header>

            {date.year < 2005 ? (
                <div className="px-6 py-20 text-center space-y-2">
                    <ChartBarIcon className="w-12 h-12 text-zinc-600 mx-auto" />
                    <p className="text-base font-bold text-zinc-200">Charts Launch in 2005</p>
                    <p className="text-sm text-zinc-400 max-w-sm mx-auto">
                        YouView Global Music Video Charts begin tracking music videos, lyric videos, and visualizers starting in 2005.
                    </p>
                </div>
            ) : (
                <div className="max-w-4xl mx-auto px-4 pt-4 pb-8 space-y-5">
                    <section className="space-y-4">
                        <div className="w-full aspect-video rounded-2xl overflow-hidden bg-gradient-to-br from-rose-900/50 via-zinc-900 to-black relative shadow-xl border border-white/10">
                            {topEntry?.thumbnail ? (
                                <img
                                    src={topEntry.thumbnail}
                                    alt={topEntry.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                />
                            ) : null}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
                            {topEntry && (
                                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400">#1 This Week</p>
                                        <p className="text-sm sm:text-base font-bold text-white truncate">{topEntry.title}</p>
                                    </div>
                                    <span className="text-xs font-bold text-white/90 bg-black/70 px-2 py-1 rounded tabular-nums shrink-0">
                                        {formatNumber(topEntry.weeklyViews)} views
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white">
                                Top {chartEntries.length || 100} Music Videos Global
                            </h2>
                            <p className="text-xs sm:text-sm text-zinc-400 tabular-nums">
                                Chart · {chartEntries.length} videos · {formatNumber(totalChartViews)} weekly views
                            </p>
                        </div>

                        {topEntry && (
                            <button
                                type="button"
                                onClick={() => handleOpenEntry(topEntry)}
                                className="w-full sm:w-auto min-w-[200px] min-h-[44px] bg-white hover:bg-zinc-200 text-black font-bold text-sm rounded-full px-6 py-2.5 flex items-center justify-center gap-2 transition-colors"
                            >
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                <span>Play all</span>
                            </button>
                        )}
                    </section>

                    <section className="divide-y divide-white/5">
                        {displayedEntries.length === 0 ? (
                            <div className="py-12 text-center text-zinc-400 space-y-1">
                                <p className="font-semibold text-zinc-200">
                                    {chartFilter === 'mine' ? 'None of your videos are in the Global Top 100 yet.' : 'No chart entries available yet.'}
                                </p>
                            </div>
                        ) : (
                            displayedEntries.map(entry => {
                                const { displayTitle, displayArtist } = parseDisplayMeta(entry);
                                const totalViews = entry.totalViews ?? entry.weeklyViews;
                                const isUp = entry.lastWeek !== null && entry.lastWeek > entry.rank;
                                const isDown = entry.lastWeek !== null && entry.lastWeek < entry.rank;
                                const isSame = entry.lastWeek !== null && entry.lastWeek === entry.rank;
                                const isNew = entry.lastWeek === null;

                                return (
                                    <button
                                        key={entry.uniqueId}
                                        type="button"
                                        onClick={() => handleOpenEntry(entry)}
                                        className={`w-full text-left py-2.5 px-2 -mx-2 rounded-xl flex items-center gap-3 hover:bg-white/5 transition-colors ${
                                            entry.isPlayerVideo ? 'bg-red-500/10' : ''
                                        }`}
                                    >
                                        <div className="w-8 shrink-0 flex flex-col items-center justify-center tabular-nums">
                                            <span className={`text-sm font-bold ${entry.isPlayerVideo ? 'text-red-400' : 'text-zinc-200'}`}>
                                                {entry.rank}
                                            </span>
                                            {isUp && <span className="text-[10px] font-bold text-emerald-400">▲ {entry.lastWeek! - entry.rank}</span>}
                                            {isDown && <span className="text-[10px] font-bold text-rose-400">▼ {entry.rank - entry.lastWeek!}</span>}
                                            {isSame && <span className="text-[10px] text-zinc-500">—</span>}
                                            {isNew && <span className="text-[9px] font-bold text-amber-400">NEW</span>}
                                        </div>
                                        <div className="w-28 aspect-video rounded-lg overflow-hidden bg-zinc-800 relative shrink-0">
                                            <img src={entry.thumbnail} alt={entry.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                                            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded tabular-nums flex items-center gap-1">
                                                <MusicNoteMiniIcon className="w-3 h-3" />
                                                <span>{formatDuration(entry.durationSeconds)}</span>
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-white leading-snug line-clamp-2">{displayTitle}</p>
                                            <p className="text-xs text-zinc-400 truncate mt-0.5">{displayArtist}</p>
                                            <p className="text-xs text-zinc-400 tabular-nums mt-0.5 truncate">
                                                ▷ {formatNumber(totalViews)} · {formatNumber(entry.weeklyViews)} weekly
                                            </p>
                                        </div>
                                        <DotsVerticalIcon className="w-5 h-5 text-zinc-500 shrink-0" />
                                    </button>
                                );
                            })
                        )}
                    </section>
                </div>
            )}

            {selectedNpcEntry && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setSelectedNpcEntry(null)}
                >
                    <div
                        className="w-full max-w-md bg-[#181818] border border-white/10 rounded-t-3xl sm:rounded-2xl overflow-hidden text-white"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="aspect-video bg-black relative">
                            <img src={selectedNpcEntry.thumbnail} alt={selectedNpcEntry.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                            <button
                                type="button"
                                onClick={() => setSelectedNpcEntry(null)}
                                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center text-lg font-bold"
                            >
                                ×
                            </button>
                        </div>
                        <div className="p-5 space-y-3">
                            <p className="text-sm font-semibold text-[#3ea6ff]">#{selectedNpcEntry.rank} Top Global Music Video</p>
                            <h3 className="text-lg font-bold">{selectedNpcEntry.title}</h3>
                            <p className="text-xs text-zinc-400 tabular-nums">
                                {formatNumber(selectedNpcEntry.totalViews ?? selectedNpcEntry.weeklyViews)} views · Peak #{selectedNpcEntry.peak} · {selectedNpcEntry.weeksOnChart}w on chart
                            </p>
                            {(() => {
                                const previewTotal = selectedNpcEntry.totalViews ?? selectedNpcEntry.weeklyViews;
                                const likes = selectedNpcEntry.likes ?? calculateYouTubeLikes(previewTotal, 65);
                                const dislikes = selectedNpcEntry.dislikes ?? calculateYouTubeDislikes(previewTotal, 75, 75);
                                return (
                                    <div className="inline-flex items-center bg-zinc-800 rounded-full">
                                        <span className="flex items-center gap-2 py-2 px-4 text-sm font-semibold tabular-nums">
                                            <ThumbUpIcon className="w-4 h-4" />
                                            {formatNumber(likes)}
                                        </span>
                                        <span className="w-px h-5 bg-zinc-600" />
                                        <span className="flex items-center gap-2 py-2 px-4 text-sm font-semibold tabular-nums">
                                            <ThumbDownIcon className="w-4 h-4" />
                                            {formatNumber(dislikes)}
                                        </span>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ---------- Floating Liquid Glass 3-Tab Switcher (IMG_2983) ---------- */
type YouViewTab = 'home' | 'charts' | 'channels';

const LiquidGlassBottomNav: React.FC<{ activeTab: YouViewTab; onTabChange: (tab: YouViewTab) => void }> = ({ activeTab, onTabChange }) => {
    const items: Array<{ key: YouViewTab; label: string; icon: (active: boolean) => React.ReactNode }> = [
        {
            key: 'home',
            label: 'Home',
            icon: active => <HomeIcon className={`w-5 h-5 ${active ? 'scale-105' : ''}`} />,
        },
        {
            key: 'charts',
            label: 'Charts',
            icon: active => <ChartBarIcon className={`w-5 h-5 ${active ? 'scale-105' : ''}`} />,
        },
        {
            key: 'channels',
            label: 'Your Channel',
            icon: active => <UserCircleOutlineIcon filled={active} className="w-5 h-5" />,
        },
    ];

    return (
        <div className="fixed bottom-4 left-0 right-0 flex justify-center px-5 z-40 pointer-events-none">
            <nav
                aria-label="YouView navigation"
                className="pointer-events-auto relative flex items-center p-1.5 rounded-full bg-zinc-900/65 backdrop-blur-2xl border border-white/15 shadow-[0_10px_35px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.18)] w-full max-w-[330px]"
            >
                {items.map(item => {
                    const active = activeTab === item.key;
                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => onTabChange(item.key)}
                            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-2 rounded-full transition-all duration-200 ${
                                active
                                    ? 'bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                                    : 'text-zinc-300/80 hover:text-white'
                            }`}
                        >
                            {item.icon(active)}
                            <span className="text-[10.5px] font-semibold tracking-tight leading-none whitespace-nowrap">
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
};

const YouTubeView: React.FC = () => {
    const { gameState, dispatch } = useGame();
    const activeTab: YouViewTab = gameState.youViewTab || 'home';

    const handleTabChange = (tab: YouViewTab) => {
        dispatch({ type: 'UPDATE_GAME_STATE', payload: { youViewTab: tab } });
    };

    return (
        <div className="bg-[#0f0f0f] text-white h-full overflow-y-auto relative">
            <div className="pb-24">
                {activeTab === 'home' && <YouTubeHome />}
                {activeTab === 'charts' && <YouTubeChartsView />}
                {activeTab === 'channels' && <YouTubeChannelView />}
            </div>
            <LiquidGlassBottomNav activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
    );
};

export default YouTubeView;
