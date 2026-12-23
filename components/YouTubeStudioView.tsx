import React, { useState, useMemo, useRef } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import { VIEW_INCOME_MULTIPLIER } from '../constants';
import { Video, YouViewPlaylist, YouViewLink } from '../types';
import {
    calculateYouTubeViews,
    calculateYouTubeLikes,
    calculateYouTubeDislikes,
    getYouTubeEngagementPerformance,
} from '../utils/youtubeViews';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import ChartBarIcon from './icons/ChartBarIcon';
import ThumbUpIcon from './icons/ThumbUpIcon';
import ThumbDownIcon from './icons/ThumbDownIcon';
import CommentIcon from './icons/CommentIcon';
import SearchIcon from './icons/SearchIcon';
import ArrowUpTrayIcon from './icons/ArrowUpTrayIcon';
import XMarkIcon from './icons/XMarkIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';

type StudioTab = 'Dashboard' | 'Videos' | 'Channel' | 'Playlists' | 'Earn';

const YouTubeStudioView: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
    const { date } = gameState;
    const [activeTab, setActiveTab] = useState<StudioTab>('Dashboard');

    // Search and filter state for Videos tab
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('All');

    // Video editing state
    const [editingVideo, setEditingVideo] = useState<Video | null>(null);
    const [editTitle, setEditTitle] = useState('');
    const [editThumbnail, setEditThumbnail] = useState('');
    const [showSavedToast, setShowSavedToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('Saved!');
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // Channel customization state
    const [channelHandle, setChannelHandle] = useState(
        activeArtistData?.youviewHandle ||
            `@${(activeArtist?.name || 'artist').replace(/\s/g, '').toLowerCase()}`
    );
    const [channelDesc, setChannelDesc] = useState(
        activeArtistData?.youviewDescription ||
            (activeArtist ? `Official YouView channel for ${activeArtist.name}.` : '')
    );
    const [featuredVideoId, setFeaturedVideoId] = useState<string>(
        activeArtistData?.youviewFeaturedVideoId || ''
    );
    const [customLinks, setCustomLinks] = useState<YouViewLink[]>(
        activeArtistData?.youviewCustomLinks || []
    );
    const [newLinkTitle, setNewLinkTitle] = useState('');
    const [newLinkUrl, setNewLinkUrl] = useState('');
    const bannerInputRef = useRef<HTMLInputElement | null>(null);

    // Playlist editor state
    const [editingPlaylist, setEditingPlaylist] = useState<YouViewPlaylist | null>(null);
    const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);
    const [playlistTitle, setPlaylistTitle] = useState('');
    const [playlistVideoIds, setPlaylistVideoIds] = useState<string[]>([]);
    const [playlistFeatured, setPlaylistFeatured] = useState(true);

    // Upload Short modal state
    const [isShortModalOpen, setIsShortModalOpen] = useState(false);
    const [shortTitle, setShortTitle] = useState('');
    const [shortThumb, setShortThumb] = useState('');
    const [shortSongId, setShortSongId] = useState('');
    const shortFileInputRef = useRef<HTMLInputElement | null>(null);

    const youtubeSubscribers = activeArtistData?.youtubeSubscribers ?? 0;
    const videos = activeArtistData?.videos || [];
    const songs = activeArtistData?.songs || [];
    const lastFourWeeksViews = activeArtistData?.lastFourWeeksViews || [];
    const youtubePartnerProgram = activeArtistData?.youtubePartnerProgram;
    const playlists = activeArtistData?.youviewPlaylists || [];
    const featuredPlaylistIds = activeArtistData?.youviewFeaturedPlaylistIds || [];

    const yppActive = Boolean(youtubePartnerProgram?.isActive);

    const flashToast = (msg: string) => {
        setToastMessage(msg);
        setShowSavedToast(true);
        setTimeout(() => setShowSavedToast(false), 2400);
    };

    const last28DaysViews = useMemo(() => {
        return lastFourWeeksViews.reduce((sum, weeklyViews) => sum + weeklyViews, 0);
    }, [lastFourWeeksViews]);

    const last28DaysRevenue = useMemo(() => {
        return last28DaysViews * VIEW_INCOME_MULTIPLIER;
    }, [last28DaysViews]);

    const latestVideos = useMemo(() => {
        return [...videos]
            .filter(v => !v.isFeatureVideo)
            .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week))
            .slice(0, 5);
    }, [videos]);

    const allChannelVideos = useMemo(() => {
        return [...videos]
            .filter(v => !v.isFeatureVideo)
            .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    }, [videos]);

    const nonShortVideos = useMemo(
        () => allChannelVideos.filter(v => v.type !== 'Short' && !v.isShort),
        [allChannelVideos]
    );

    const filteredVideos = useMemo(() => {
        return allChannelVideos.filter(v => {
            const matchesSearch = v.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesType = typeFilter === 'All' || v.type === typeFilter;
            return matchesSearch && matchesType;
        });
    }, [allChannelVideos, searchQuery, typeFilter]);

    const videoTypes = useMemo(() => {
        const types = new Set(allChannelVideos.map(v => v.type));
        return ['All', ...Array.from(types)];
    }, [allChannelVideos]);

    const weeksAgo = (releaseDate: { week: number; year: number }): number => {
        return (date.year * 52 + date.week) - (releaseDate.year * 52 + releaseDate.week);
    };

    const publicViewsLast12Months = useMemo(() => {
        const limitYear = date.week > 52 ? date.year : date.year - 1;
        const limitWeek = date.week > 52 ? date.week - 52 : 52 - (52 - date.week);
        return [...videos]
            .filter(
                v =>
                    !v.isFeatureVideo &&
                    ((v.releaseDate.year === date.year && v.releaseDate.week <= date.week) ||
                        (v.releaseDate.year === limitYear && v.releaseDate.week > limitWeek))
            )
            .reduce((sum, v) => sum + v.views, 0);
    }, [videos, date]);

    if (!activeArtist || !activeArtistData) return null;

    const reqSubscribers = youtubeSubscribers >= 1000;
    const reqViews = publicViewsLast12Months >= 100000;
    const canJoinYPP = reqSubscribers && reqViews;

    const handleApplyYPP = () => {
        dispatch({ type: 'APPLY_YOUTUBE_PARTNER' });
    };

    const openEditModal = (video: Video) => {
        setEditingVideo(video);
        setEditTitle(video.title);
        setEditThumbnail(video.thumbnail);
        setShowSavedToast(false);
    };

    const handleThumbnailFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const url = await storeUploadedImageInVault(file, { maxWidth: 1280, maxHeight: 720 });
            setEditThumbnail(url);
        }
        if (e.target) e.target.value = '';
    };

    const handleBannerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const url = await storeUploadedImageInVault(file, { maxWidth: 1280, maxHeight: 720 });
            dispatch({ type: 'UPDATE_YOUVIEW_CHANNEL', payload: { banner: url } });
            flashToast('Channel banner updated!');
        }
        if (e.target) e.target.value = '';
    };

    const handleSaveVideo = () => {
        if (!editingVideo) return;
        const updatedTitle = editTitle.trim() || editingVideo.title;
        const updatedThumbnail = editThumbnail || editingVideo.thumbnail;

        dispatch({
            type: 'UPDATE_VIDEO',
            payload: {
                id: editingVideo.id,
                updates: {
                    title: updatedTitle,
                    thumbnail: updatedThumbnail,
                },
            },
        });

        setEditingVideo(prev => (prev ? { ...prev, title: updatedTitle, thumbnail: updatedThumbnail } : null));
        flashToast('Video details updated!');
    };

    const handleFeatureVideo = (videoId: string) => {
        setFeaturedVideoId(videoId);
        dispatch({
            type: 'UPDATE_YOUVIEW_CHANNEL',
            payload: { featuredVideoId: videoId || null },
        });
        flashToast(videoId ? 'Featured video updated!' : 'Cleared featured video.');
    };

    const handleDeleteVideo = (videoId: string) => {
        dispatch({ type: 'DELETE_VIDEO', payload: { id: videoId } });
        setEditingVideo(null);
        flashToast('Video removed from channel.');
    };

    const handleSaveChannelSettings = () => {
        const cleanedHandle = channelHandle.trim()
            ? channelHandle.trim().startsWith('@')
                ? channelHandle.trim()
                : `@${channelHandle.trim()}`
            : `@${activeArtist.name.replace(/\s/g, '').toLowerCase()}`;
        dispatch({
            type: 'UPDATE_YOUVIEW_CHANNEL',
            payload: {
                handle: cleanedHandle,
                description: channelDesc.trim(),
                featuredVideoId: featuredVideoId || null,
                customLinks,
            },
        });
        setChannelHandle(cleanedHandle);
        flashToast('Channel settings saved!');
    };

    const handleAddCustomLink = () => {
        const title = newLinkTitle.trim();
        const url = newLinkUrl.trim();
        if (!title || !url) return;
        const next = [...customLinks, { id: crypto.randomUUID(), title, url }];
        setCustomLinks(next);
        setNewLinkTitle('');
        setNewLinkUrl('');
        dispatch({ type: 'UPDATE_YOUVIEW_CHANNEL', payload: { customLinks: next } });
        flashToast('Link added!');
    };

    const handleRemoveCustomLink = (id: string) => {
        const next = customLinks.filter(l => l.id !== id);
        setCustomLinks(next);
        dispatch({ type: 'UPDATE_YOUVIEW_CHANNEL', payload: { customLinks: next } });
    };

    const openNewPlaylistModal = () => {
        setEditingPlaylist(null);
        setPlaylistTitle('');
        setPlaylistVideoIds([]);
        setPlaylistFeatured(true);
        setIsPlaylistModalOpen(true);
    };

    const openEditPlaylistModal = (pl: YouViewPlaylist) => {
        setEditingPlaylist(pl);
        setPlaylistTitle(pl.title);
        setPlaylistVideoIds([...pl.videoIds]);
        setPlaylistFeatured(featuredPlaylistIds.includes(pl.id));
        setIsPlaylistModalOpen(true);
    };

    const togglePlaylistVideo = (videoId: string) => {
        setPlaylistVideoIds(prev =>
            prev.includes(videoId) ? prev.filter(id => id !== videoId) : [...prev, videoId]
        );
    };

    const handleSavePlaylist = () => {
        if (!playlistTitle.trim()) return;
        const playlist: YouViewPlaylist = {
            id: editingPlaylist?.id || crypto.randomUUID(),
            title: playlistTitle.trim(),
            videoIds: playlistVideoIds,
            createdAt: editingPlaylist?.createdAt || date,
        };
        dispatch({
            type: 'UPSERT_YOUVIEW_PLAYLIST',
            payload: { playlist, featureOnHome: playlistFeatured },
        });
        setIsPlaylistModalOpen(false);
        flashToast(editingPlaylist ? 'Playlist updated!' : 'Playlist created!');
    };

    const handleShortFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 720, maxHeight: 1280 });
            setShortThumb(url);
        }
        if (e.target) e.target.value = '';
    };

    const handleCreateShort = () => {
        const linkedSong = songs.find(s => s.id === shortSongId);
        const thumb = shortThumb || linkedSong?.coverArt || activeArtist.image;
        const title = shortTitle.trim() || (linkedSong ? `${linkedSong.title} #Shorts` : `${activeArtist.name} Short`);
        const initialViews = calculateYouTubeViews({
            subscribers: activeArtistData.youtubeSubscribers || 0,
            popularity: activeArtistData.popularity || 10,
            isFirstWeek: true,
            videoAgeWeeks: 1,
            genre: linkedSong?.genre || activeArtistData.genre || 'Pop',
            artistGenre: activeArtistData.genre || '',
            year: date.year,
            videoType: 'Short',
            songQuality: linkedSong?.quality || 70,
            songHype: linkedSong?.hype || activeArtistData.hype || 50,
            difficulty: gameState.difficultyMode,
        });
        const likes = calculateYouTubeLikes(initialViews, linkedSong?.hype || activeArtistData.hype || 50);
        const dislikes = calculateYouTubeDislikes(initialViews, activeArtistData.publicImage || 80, linkedSong?.quality || 70);

        const newShort: Video = {
            id: crypto.randomUUID(),
            songId: linkedSong?.id,
            title,
            type: 'Short',
            isShort: true,
            views: Math.max(50, Math.round(initialViews * 0.25)),
            firstWeekViews: Math.max(50, Math.round(initialViews * 0.25)),
            lastWeekViews: Math.max(50, Math.round(initialViews * 0.25)),
            likes,
            dislikes,
            durationSeconds: 18 + Math.floor(Math.random() * 35),
            thumbnail: thumb,
            releaseDate: date,
            artistId: activeArtist.id,
            channelId: activeArtist.id,
        };
        dispatch({ type: 'CREATE_VIDEO', payload: { video: newShort, cost: 0 } });
        setShortTitle('');
        setShortThumb('');
        setShortSongId('');
        setIsShortModalOpen(false);
        flashToast('Short published!');
    };

    return (
        <div className="bg-[#0f0f0f] text-white h-full overflow-y-auto pb-16">
            <header className="px-4 pt-3 pb-0 flex flex-col gap-2 sticky top-0 bg-[#0f0f0f]/95 backdrop-blur-md z-10 border-b border-white/10">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'youtube' })}
                            className="p-2 -ml-2 rounded-full hover:bg-white/10"
                        >
                            <ArrowLeftIcon className="w-6 h-6" />
                        </button>
                        <h1 className="text-xl font-bold">YouView Studio</h1>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsShortModalOpen(true)}
                        className="px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-bold hover:bg-zinc-200 transition-colors"
                    >
                        + Short
                    </button>
                </div>
                <div className="flex gap-5 overflow-x-auto scrollbar-hide mt-1">
                    {(['Dashboard', 'Videos', 'Channel', 'Playlists', 'Earn'] as StudioTab[]).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                                activeTab === tab
                                    ? 'border-white text-white'
                                    : 'border-transparent text-zinc-400 hover:text-white'
                            }`}
                        >
                            {tab === 'Videos' ? `Videos (${allChannelVideos.length})` : tab}
                        </button>
                    ))}
                </div>
            </header>

            {showSavedToast && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] bg-zinc-900 border border-white/15 text-white px-4 py-2 rounded-full flex items-center gap-2 text-xs font-semibold shadow-2xl">
                    <CheckCircleIcon className="w-4 h-4 text-emerald-400" />
                    <span>{toastMessage}</span>
                </div>
            )}

            <main className="p-4 space-y-6">
                {activeTab === 'Dashboard' && (
                    <>
                        <div className="flex items-center gap-4">
                            <img src={activeArtist.image} alt={activeArtist.name} className="w-16 h-16 rounded-full object-cover" />
                            <div className="min-w-0">
                                <h2 className="text-xl font-bold truncate">{activeArtist.name}</h2>
                                <p className="text-sm text-zinc-400">{formatNumber(youtubeSubscribers)} Total subscribers</p>
                            </div>
                        </div>

                        {/* Quick Studio Shortcuts */}
                        <div className="grid grid-cols-2 gap-2.5">
                            <button
                                onClick={() => setActiveTab('Channel')}
                                className="bg-[#212121] hover:bg-[#2a2a2a] p-3.5 rounded-xl text-left border border-white/5 transition-colors"
                            >
                                <p className="text-xs font-bold text-white">Featured Video</p>
                                <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                                    {activeArtistData.youviewFeaturedVideoId
                                        ? allChannelVideos.find(v => v.id === activeArtistData.youviewFeaturedVideoId)?.title || 'Selected'
                                        : 'Pick video for Home'}
                                </p>
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('Playlists');
                                    openNewPlaylistModal();
                                }}
                                className="bg-[#212121] hover:bg-[#2a2a2a] p-3.5 rounded-xl text-left border border-white/5 transition-colors"
                            >
                                <p className="text-xs font-bold text-white">Custom Playlists</p>
                                <p className="text-[11px] text-zinc-400 mt-0.5">
                                    {playlists.length} created · {featuredPlaylistIds.length} on Home
                                </p>
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold">Channel analytics</h3>
                                <p className="text-xs text-zinc-400">Last 28 days</p>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-[#212121] p-4 rounded-xl border border-white/5">
                                    <p className="text-xs text-zinc-400">Views</p>
                                    <p className="text-2xl font-bold tabular-nums">{formatNumber(last28DaysViews)}</p>
                                </div>
                                <div className="bg-[#212121] p-4 rounded-xl border border-white/5">
                                    <p className="text-xs text-zinc-400">Revenue</p>
                                    <p className="text-2xl font-bold tabular-nums">${formatNumber(last28DaysRevenue)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-lg font-bold">Latest published content</h3>
                            <div className="space-y-3">
                                {latestVideos.map(video => {
                                    const song = activeArtistData?.songs.find(s => s.id === video.songId);
                                    const hype = song?.hype ?? activeArtistData?.hype ?? 50;
                                    const likes = video.likes ?? calculateYouTubeLikes(video.views, hype);
                                    const dislikes = video.dislikes ?? calculateYouTubeDislikes(video.views, activeArtistData?.publicImage ?? 80, song?.quality ?? 70);
                                    const engagement = getYouTubeEngagementPerformance(hype);
                                    const comments = Math.floor(video.views / 650);
                                    const weeksSinceRelease = weeksAgo(video.releaseDate);
                                    const isFeatured = activeArtistData.youviewFeaturedVideoId === video.id;

                                    return (
                                        <div key={video.id} onClick={() => openEditModal(video)} className="bg-[#212121] p-3 rounded-xl space-y-2 cursor-pointer hover:bg-[#2a2a2a] transition-colors border border-white/5">
                                            <div className="flex gap-3">
                                                <img
                                                    src={video.thumbnail}
                                                    alt={video.title}
                                                    className={`${video.type === 'Short' || video.isShort ? 'w-14 aspect-[9/16]' : 'w-24 aspect-video'} rounded-md object-cover shrink-0 bg-zinc-900`}
                                                />
                                                <div className="flex-grow min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p className="font-semibold line-clamp-2 text-sm">{video.title}</p>
                                                        {isFeatured && (
                                                            <span className="shrink-0 text-[10px] font-bold bg-white text-black px-1.5 py-0.5 rounded">
                                                                Featured
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-zinc-400 mt-0.5">
                                                        {video.type} ·{' '}
                                                        {video.isScheduled
                                                            ? `Scheduled W${video.releaseDate.week}`
                                                            : video.isLivePremiere
                                                                ? `LIVE Premiere`
                                                                : `${Math.max(0, weeksSinceRelease) * 7} days ago`}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="border-t border-white/10 pt-2 flex justify-around items-center text-xs tabular-nums">
                                                <div className="flex items-center gap-1.5">
                                                    <ChartBarIcon className="w-4 h-4 text-zinc-400" />
                                                    <span>{formatNumber(video.views)}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5" title={`${likes.toLocaleString()} likes (${engagement.ratioPercent})`}>
                                                    <ThumbUpIcon className="w-4 h-4 text-zinc-400" />
                                                    <span>{formatNumber(likes)}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <ThumbDownIcon className="w-4 h-4 text-zinc-400" />
                                                    <span>{formatNumber(dislikes)}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <CommentIcon className="w-4 h-4 text-zinc-400" />
                                                    <span>{formatNumber(comments)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'Videos' && (
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
                            <div className="relative flex-grow">
                                <SearchIcon className="w-5 h-5 absolute left-3 top-2.5 text-zinc-400" />
                                <input
                                    type="text"
                                    placeholder="Search videos..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="w-full bg-[#212121] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-white/40"
                                />
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                                {videoTypes.map(type => (
                                    <button
                                        key={type}
                                        onClick={() => setTypeFilter(type)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                                            typeFilter === type ? 'bg-white text-black' : 'bg-[#212121] text-zinc-300 hover:bg-[#333]'
                                        }`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredVideos.length === 0 ? (
                            <div className="bg-[#212121] p-8 rounded-xl text-center space-y-2">
                                <p className="text-lg font-bold text-zinc-300">No videos found</p>
                                <p className="text-xs text-zinc-500">Try adjusting your search or category filter.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {filteredVideos.map(video => {
                                    const lastWeekViews = video.lastWeekViews || 0;
                                    const lastWeekMoney = yppActive ? lastWeekViews * VIEW_INCOME_MULTIPLIER : 0;
                                    const isFeatured = activeArtistData.youviewFeaturedVideoId === video.id;

                                    return (
                                        <div
                                            key={video.id}
                                            onClick={() => openEditModal(video)}
                                            className="bg-[#212121] hover:bg-[#2a2a2a] transition-colors p-3.5 rounded-xl flex gap-3 items-start cursor-pointer border border-white/5"
                                        >
                                            <div className={`relative ${video.type === 'Short' || video.isShort ? 'w-16 aspect-[9/16]' : 'w-28 aspect-video'} shrink-0 rounded-lg overflow-hidden bg-black/40`}>
                                                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                                                <span className="absolute bottom-1 right-1 bg-black/80 text-[9px] px-1 py-0.5 rounded text-white font-medium">
                                                    {video.type === 'Short' ? 'Short' : video.type.split(' ')[0]}
                                                </span>
                                            </div>
                                            <div className="flex-grow min-w-0 space-y-1">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="font-bold text-sm text-white line-clamp-2">{video.title}</h3>
                                                    {isFeatured && (
                                                        <span className="shrink-0 text-[10px] font-bold bg-white text-black px-1.5 py-0.5 rounded">
                                                            Featured
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-zinc-400 tabular-nums">
                                                    {formatNumber(video.views)} views · +{formatNumber(lastWeekViews)} last wk
                                                    {yppActive ? ` · $${formatNumber(lastWeekMoney)}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'Channel' && (
                    <div className="space-y-6">
                        {/* Banner Upload */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                Channel Banner
                            </label>
                            <input type="file" ref={bannerInputRef} onChange={handleBannerFileChange} accept="image/*" className="hidden" />
                            <button
                                type="button"
                                onClick={() => bannerInputRef.current?.click()}
                                className="w-full h-24 rounded-xl overflow-hidden bg-zinc-800 relative group border border-white/10"
                            >
                                <img
                                    src={activeArtistData.youtubeBanner || activeArtist.image}
                                    alt="Channel banner"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-2 text-xs font-semibold text-white">
                                    <ArrowUpTrayIcon className="w-4 h-4" />
                                    <span>Change Banner</span>
                                </div>
                            </button>
                        </div>

                        {/* Featured Video Selector */}
                        <div className="space-y-2 bg-[#212121] p-4 rounded-xl border border-white/5">
                            <label className="text-sm font-bold text-white block">Featured Video on Home</label>
                            <p className="text-xs text-zinc-400">
                                Choose one video to highlight at the top of your channel Home tab.
                            </p>
                            <select
                                value={featuredVideoId}
                                onChange={e => handleFeatureVideo(e.target.value)}
                                className="w-full bg-[#121212] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/50 mt-1"
                            >
                                <option value="">Automatic (Latest Video)</option>
                                {nonShortVideos.map(v => (
                                    <option key={v.id} value={v.id}>
                                        {v.title} ({formatNumber(v.views)} views)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Handle & Description */}
                        <div className="space-y-4 bg-[#212121] p-4 rounded-xl border border-white/5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                    Channel Handle
                                </label>
                                <input
                                    type="text"
                                    value={channelHandle}
                                    onChange={e => setChannelHandle(e.target.value)}
                                    placeholder="@yourhandle"
                                    className="w-full bg-[#121212] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/50"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                    Channel Description
                                </label>
                                <textarea
                                    rows={4}
                                    value={channelDesc}
                                    onChange={e => setChannelDesc(e.target.value)}
                                    placeholder="Tell viewers about your music, latest album, or tour..."
                                    className="w-full bg-[#121212] border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/50 resize-none"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handleSaveChannelSettings}
                                className="w-full py-2.5 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-colors"
                            >
                                Save Channel Info
                            </button>
                        </div>

                        {/* Custom Links */}
                        <div className="space-y-3 bg-[#212121] p-4 rounded-xl border border-white/5">
                            <div>
                                <h3 className="text-sm font-bold text-white">Channel Links</h3>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    Your Merch Store, Business websites, and profile links are added automatically. Add extra links below.
                                </p>
                            </div>
                            {customLinks.map(link => (
                                <div key={link.id} className="flex items-center justify-between gap-2 bg-[#121212] px-3 py-2 rounded-lg border border-white/5">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">{link.title}</p>
                                        <p className="text-xs text-[#3ea6ff] truncate">{link.url}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveCustomLink(link.id)}
                                        className="text-zinc-400 hover:text-rose-400 p-1"
                                    >
                                        <XMarkIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            <div className="grid grid-cols-1 gap-2 pt-1">
                                <input
                                    type="text"
                                    value={newLinkTitle}
                                    onChange={e => setNewLinkTitle(e.target.value)}
                                    placeholder="Title (e.g. Pre-save New Album)"
                                    className="bg-[#121212] border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white/50"
                                />
                                <input
                                    type="text"
                                    value={newLinkUrl}
                                    onChange={e => setNewLinkUrl(e.target.value)}
                                    placeholder="URL (e.g. bio.to/yourname)"
                                    className="bg-[#121212] border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white/50"
                                />
                                <button
                                    type="button"
                                    onClick={handleAddCustomLink}
                                    className="py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
                                >
                                    Add Link
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'Playlists' && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold">Custom Playlists</h3>
                                <p className="text-xs text-zinc-400">Feature playlists directly on your channel Home tab.</p>
                            </div>
                            <button
                                type="button"
                                onClick={openNewPlaylistModal}
                                className="px-4 py-2 rounded-full bg-white text-black text-xs font-bold hover:bg-zinc-200 transition-colors"
                            >
                                + New Playlist
                            </button>
                        </div>

                        {playlists.length === 0 ? (
                            <div className="bg-[#212121] p-8 rounded-xl text-center space-y-2 border border-white/5">
                                <p className="font-bold text-zinc-200">No playlists yet</p>
                                <p className="text-xs text-zinc-400">Create a playlist and toggle Feature on Home to showcase it on your channel.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {playlists.map(pl => {
                                    const firstVideo = videos.find(v => v.id === pl.videoIds[0]);
                                    const isFeatured = featuredPlaylistIds.includes(pl.id);
                                    return (
                                        <div key={pl.id} className="bg-[#212121] p-3 rounded-xl border border-white/5 flex items-center gap-3">
                                            <div className="w-24 aspect-video rounded-lg overflow-hidden bg-zinc-900 shrink-0 relative">
                                                {firstVideo ? (
                                                    <img src={firstVideo.thumbnail} alt={pl.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-500">Empty</div>
                                                )}
                                                <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] font-bold px-1.5 py-0.5 rounded tabular-nums">
                                                    ≡ {pl.videoIds.length}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-sm truncate">{pl.title}</h4>
                                                <p className="text-xs text-zinc-400">{pl.videoIds.length} video{pl.videoIds.length !== 1 ? 's' : ''}</p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => dispatch({ type: 'TOGGLE_FEATURED_YOUVIEW_PLAYLIST', payload: { id: pl.id } })}
                                                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition-colors ${
                                                            isFeatured ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                                        }`}
                                                    >
                                                        {isFeatured ? 'On Home' : 'Feature'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditPlaylistModal(pl)}
                                                        className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => dispatch({ type: 'DELETE_YOUVIEW_PLAYLIST', payload: { id: pl.id } })}
                                                        className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 ml-auto"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'Earn' && (
                    <div className="space-y-6">
                        {yppActive ? (
                            <div className="space-y-4">
                                <h2 className="text-2xl font-bold text-center mt-4">You're a YouView Partner!</h2>
                                <p className="text-zinc-400 text-center">You are eligible to earn money from your videos.</p>
                                <div className="bg-[#212121] p-4 rounded-xl mt-6 border border-white/5">
                                    <p className="text-zinc-400 text-sm">Lifetime Partner Earnings</p>
                                    <p className="text-3xl font-bold text-green-400 mt-1 tabular-nums">${formatNumber(youtubePartnerProgram?.lifetimeEarnings || 0)}</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="text-center space-y-2 mt-4">
                                    <h2 className="text-2xl font-bold">Grow with YouView</h2>
                                    <p className="text-zinc-400 text-sm px-4">
                                        As a YouView partner, you'll be eligible to earn money from your videos, get creator support, and more.
                                    </p>
                                </div>

                                <div className="bg-[#212121] p-5 rounded-xl space-y-6 border border-white/5">
                                    <h3 className="font-bold">Eligibility requirements</h3>
                                    <div className="space-y-6">
                                        <div>
                                            <div className="flex justify-between items-end mb-2">
                                                <div>
                                                    <p className="text-sm font-semibold">{formatNumber(youtubeSubscribers)} subscribers</p>
                                                    <p className="text-xs text-zinc-400">1,000 required</p>
                                                </div>
                                                {reqSubscribers && <span className="text-[#3ea6ff] text-xs font-bold">Met</span>}
                                            </div>
                                            <div className="w-full bg-white/10 rounded-full h-2">
                                                <div className="bg-[#3ea6ff] h-2 rounded-full" style={{ width: `${Math.min(100, (youtubeSubscribers / 1000) * 100)}%` }}></div>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between items-end mb-2">
                                                <div>
                                                    <p className="text-sm font-semibold">{formatNumber(publicViewsLast12Months)} public views</p>
                                                    <p className="text-xs text-zinc-400">100K required (last 12 months)</p>
                                                </div>
                                                {reqViews && <span className="text-[#3ea6ff] text-xs font-bold">Met</span>}
                                            </div>
                                            <div className="w-full bg-white/10 rounded-full h-2">
                                                <div className="bg-[#3ea6ff] h-2 rounded-full" style={{ width: `${Math.min(100, (publicViewsLast12Months / 100000) * 100)}%` }}></div>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleApplyYPP}
                                        disabled={!canJoinYPP}
                                        className={`w-full py-2.5 rounded-full font-bold text-sm ${
                                            canJoinYPP ? 'bg-white text-black hover:bg-zinc-200' : 'bg-white/10 text-white/50 cursor-not-allowed'
                                        }`}
                                    >
                                        Apply Now
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </main>

            {/* Video Edit Modal */}
            {editingVideo && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-[#1f1f1f] border border-white/10 rounded-2xl max-w-lg w-full p-5 space-y-5 relative max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h2 className="text-lg font-bold">Video Details</h2>
                            <button onClick={() => setEditingVideo(null)} className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white">
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">Thumbnail</label>
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className={`relative ${editingVideo.type === 'Short' || editingVideo.isShort ? 'aspect-[9/16] max-w-[180px] mx-auto' : 'aspect-video w-full'} rounded-xl overflow-hidden bg-black/60 border border-dashed border-zinc-700 hover:border-white/60 cursor-pointer group`}
                            >
                                <img src={editThumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity text-white font-semibold text-xs gap-1">
                                    <ArrowUpTrayIcon className="w-5 h-5" />
                                    <span>Change Thumbnail</span>
                                </div>
                            </div>
                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleThumbnailFileChange} className="hidden" />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">Title</label>
                            <input
                                type="text"
                                value={editTitle}
                                onChange={e => setEditTitle(e.target.value)}
                                className="w-full bg-[#282828] border border-white/10 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-white/50"
                            />
                        </div>

                        {editingVideo.type !== 'Short' && !editingVideo.isShort && (
                            <button
                                type="button"
                                onClick={() => handleFeatureVideo(activeArtistData.youviewFeaturedVideoId === editingVideo.id ? '' : editingVideo.id)}
                                className={`w-full py-2.5 rounded-full text-xs font-bold transition-colors ${
                                    activeArtistData.youviewFeaturedVideoId === editingVideo.id
                                        ? 'bg-white text-black'
                                        : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                                }`}
                            >
                                {activeArtistData.youviewFeaturedVideoId === editingVideo.id
                                    ? '★ Featured on Channel Home (Tap to Remove)'
                                    : 'Feature on Channel Home'}
                            </button>
                        )}

                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                            <div className="bg-[#282828] p-3 rounded-xl">
                                <p className="text-[11px] text-zinc-400">Total Views</p>
                                <p className="text-lg font-bold tabular-nums">{formatNumber(editingVideo.views)}</p>
                            </div>
                            <div className="bg-[#282828] p-3 rounded-xl">
                                <p className="text-[11px] text-zinc-400">Last Week</p>
                                <p className="text-lg font-bold text-sky-400 tabular-nums">+{formatNumber(editingVideo.lastWeekViews || 0)}</p>
                            </div>
                        </div>

                        <div className="flex gap-2.5 pt-2">
                            <button
                                type="button"
                                onClick={() => handleDeleteVideo(editingVideo.id)}
                                className="px-4 py-2.5 rounded-full font-semibold text-xs bg-rose-500/15 hover:bg-rose-500/25 text-rose-400"
                            >
                                Delete
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveVideo}
                                className="flex-1 py-2.5 rounded-full font-bold text-sm bg-white text-black hover:bg-zinc-200"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Playlist Editor Modal */}
            {isPlaylistModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-[#1f1f1f] border border-white/10 rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[88vh] flex flex-col">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h2 className="text-lg font-bold">{editingPlaylist ? 'Edit Playlist' : 'New Playlist'}</h2>
                            <button onClick={() => setIsPlaylistModalOpen(false)} className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400">
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <input
                            type="text"
                            value={playlistTitle}
                            onChange={e => setPlaylistTitle(e.target.value)}
                            placeholder="Playlist title (e.g. Watch Dis!)"
                            className="w-full bg-[#282828] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/50"
                        />
                        <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={playlistFeatured}
                                onChange={e => setPlaylistFeatured(e.target.checked)}
                                className="w-4 h-4 accent-white rounded"
                            />
                            <span>Feature on channel Home tab</span>
                        </label>
                        <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                            Select Videos ({playlistVideoIds.length})
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[160px]">
                            {nonShortVideos.length === 0 ? (
                                <p className="text-xs text-zinc-500 text-center py-8">Upload videos first to add them to a playlist.</p>
                            ) : (
                                nonShortVideos.map(v => {
                                    const selected = playlistVideoIds.includes(v.id);
                                    return (
                                        <button
                                            key={v.id}
                                            type="button"
                                            onClick={() => togglePlaylistVideo(v.id)}
                                            className={`w-full flex items-center gap-3 p-2 rounded-xl border text-left transition-colors ${
                                                selected ? 'bg-white/10 border-white' : 'bg-[#282828] border-transparent hover:bg-[#333]'
                                            }`}
                                        >
                                            <img src={v.thumbnail} alt={v.title} className="w-20 aspect-video rounded object-cover shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-semibold line-clamp-2">{v.title}</p>
                                                <p className="text-[11px] text-zinc-400">{formatNumber(v.views)} views</p>
                                            </div>
                                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 text-xs font-bold ${
                                                selected ? 'bg-white text-black border-white' : 'border-zinc-500'
                                            }`}>
                                                {selected ? '✓' : ''}
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                        <div className="flex gap-2.5 pt-2 border-t border-white/10">
                            <button
                                type="button"
                                onClick={() => setIsPlaylistModalOpen(false)}
                                className="w-1/3 py-2.5 rounded-full bg-zinc-800 text-sm font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSavePlaylist}
                                disabled={!playlistTitle.trim()}
                                className="flex-1 py-2.5 rounded-full bg-white text-black text-sm font-bold disabled:opacity-40"
                            >
                                Save Playlist
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Short Modal */}
            {isShortModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-[#1f1f1f] border border-white/10 rounded-2xl max-w-sm w-full p-5 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/10 pb-3">
                            <h2 className="text-lg font-bold">Upload Short</h2>
                            <button onClick={() => setIsShortModalOpen(false)} className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400">
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <input type="file" ref={shortFileInputRef} onChange={handleShortFileChange} accept="image/*" className="hidden" />
                        <button
                            type="button"
                            onClick={() => shortFileInputRef.current?.click()}
                            className="w-36 aspect-[9/16] mx-auto rounded-xl bg-zinc-900 border border-dashed border-zinc-600 hover:border-white flex flex-col items-center justify-center overflow-hidden relative"
                        >
                            {shortThumb ? (
                                <img src={shortThumb} alt="Short preview" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center p-3 text-zinc-400">
                                    <ArrowUpTrayIcon className="w-6 h-6 mx-auto mb-1" />
                                    <span className="text-xs font-semibold">Upload Cover</span>
                                </div>
                            )}
                        </button>
                        <input
                            type="text"
                            value={shortTitle}
                            onChange={e => setShortTitle(e.target.value)}
                            placeholder="Short title or caption"
                            className="w-full bg-[#282828] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/50"
                        />
                        <select
                            value={shortSongId}
                            onChange={e => setShortSongId(e.target.value)}
                            className="w-full bg-[#282828] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none"
                        >
                            <option value="">Link a song (optional)</option>
                            {songs.filter(s => s.isReleased && !s.isTakenDown).map(s => (
                                <option key={s.id} value={s.id}>{s.title}</option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleCreateShort}
                            className="w-full py-2.5 rounded-full bg-white text-black font-bold text-sm hover:bg-zinc-200"
                        >
                            Publish Short
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default YouTubeStudioView;
