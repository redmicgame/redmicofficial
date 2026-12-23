import React, { useState, useMemo, useEffect } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import PlusIcon from './icons/PlusIcon';
import UserIcon from './icons/UserIcon';
import HeartIcon from './icons/HeartIcon';
import CommentIcon from './icons/CommentIcon';
import HomeIcon from './icons/HomeIcon';
import { InstagramFeedPostItem, InstagramPost, InstagramReel } from '../types';
import { NPC_ARTIST_NAMES, getArtistImage, getNpcDisplayName } from '../constants';
import {
    COACHELLA_IG_AVATAR,
    POPBASE_IG_AVATAR,
    RIAA_IG_AVATAR,
} from '../utils/instagramFeed';
import InstagramChannelView from './InstagramChannelView';
import {
    IgLockIcon,
    IgVerifiedBadge,
    InstagramAccountSwitcherModal,
    InstagramCreateAccountModal,
    InstagramFanProfileView,
    InstagramHomepagePostCard,
} from './InstagramFeedCard';

const VerifiedBadge = () => <IgVerifiedBadge size={12} />;

const InstagramFeedPost: React.FC<{
    post: InstagramPost;
    username: string;
    userAvatar: string;
    isVerified: boolean;
    onDelete?: () => void;
}> = ({ post, username, userAvatar, isVerified, onDelete }) => {
    const [showOptions, setShowOptions] = useState(false);
    const [liked, setLiked] = useState(false);
    const [reposted, setReposted] = useState(false);
    const [saved, setSaved] = useState(false);
    const images = post.imageUrls && post.imageUrls.length > 0 ? post.imageUrls : [post.imageUrl || ''];
    const [activeSlide, setActiveSlide] = useState(0);
    const hasSong = Boolean(post.songArtist && post.songTitle);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        if (el.clientWidth > 0) {
            setActiveSlide(Math.round(el.scrollLeft / el.clientWidth));
        }
    };

    return (
        <div className="w-full bg-black text-white border-b border-zinc-900/70 pb-3 relative">
            <div className="flex items-center justify-between px-3 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                    <img
                        src={userAvatar}
                        alt={username}
                        className="w-8 h-8 rounded-full object-cover border border-zinc-800 shrink-0"
                    />
                    <div className="min-w-0">
                        <span className="font-semibold text-[13px] flex items-center truncate">
                            {username} {isVerified && <VerifiedBadge />}
                            {post.isAutoPosted && (
                                <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold uppercase">
                                    Auto
                                </span>
                            )}
                        </span>
                        {hasSong && (
                            <div className="flex items-center gap-1 text-[11px] text-zinc-200 truncate">
                                <span>♪</span>
                                <span className="truncate">
                                    {post.songArtist} · {post.songTitle}
                                </span>
                                {post.songExplicit && (
                                    <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[2px] bg-zinc-500/70 text-[9px] font-bold text-black shrink-0">
                                        E
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex gap-1 cursor-pointer p-2" onClick={() => setShowOptions(!showOptions)}>
                    <div className="w-1 h-1 bg-white rounded-full" />
                    <div className="w-1 h-1 bg-white rounded-full" />
                    <div className="w-1 h-1 bg-white rounded-full" />
                </div>
            </div>
            {showOptions && onDelete && (
                <div className="absolute top-12 right-4 bg-zinc-800 rounded-lg shadow-lg overflow-hidden z-10 w-32 border border-zinc-700">
                    <button
                        onClick={() => {
                            onDelete();
                            setShowOptions(false);
                        }}
                        className="w-full text-left px-4 py-3 text-red-500 font-semibold text-sm hover:bg-zinc-700"
                    >
                        Delete Post
                    </button>
                </div>
            )}

            <div className="relative w-full aspect-[4/5] bg-zinc-900 overflow-hidden">
                <div
                    onScroll={handleScroll}
                    className="w-full h-full overflow-x-auto snap-x snap-mandatory flex hide-scrollbar"
                >
                    {images.map((url, i) => (
                        <img
                            key={i}
                            src={url}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover shrink-0 snap-center"
                        />
                    ))}
                </div>
                {images.length > 1 && (
                    <div className="absolute top-3 right-3 bg-black/70 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                        {activeSlide + 1}/{images.length}
                    </div>
                )}
            </div>

            <div className="px-3 pt-2.5 pb-1.5 flex justify-between items-center">
                <div className="flex gap-3.5 items-center">
                    <button type="button" onClick={() => setLiked((p) => !p)} className="flex items-center gap-1">
                        {liked ? (
                            <svg viewBox="0 0 24 24" fill="#ff3040" className="w-6 h-6">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-6 h-6">
                                <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938Z" />
                            </svg>
                        )}
                        <span className="text-[12.5px] font-semibold tabular-nums">
                            {formatNumber(post.likes + (liked ? 1 : 0))}
                        </span>
                    </button>
                    <div className="flex items-center gap-1">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-[22px] h-[22px]">
                            <path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" strokeLinejoin="round" />
                        </svg>
                        <span className="text-[12.5px] font-semibold tabular-nums">
                            {formatNumber(post.comments)}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setReposted((p) => !p)}
                        className={`flex items-center gap-1 ${reposted ? 'text-emerald-400' : 'text-white'}`}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]">
                            <path d="M17 1l4 4-4 4" />
                            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                            <path d="M7 23l-4-4 4-4" />
                            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                        </svg>
                        <span className="text-[12.5px] font-semibold tabular-nums">
                            {formatNumber((post.reposts || Math.floor(post.likes * 0.04)) + (reposted ? 1 : 0))}
                        </span>
                    </button>
                    <div className="flex items-center gap-1">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" className="w-[21px] h-[21px]">
                            <line x1="22" y1="3" x2="9.218" y2="10.083" />
                            <polygon points="11.698 20.334 22 3.001 2 3.001 9.218 10.084 11.698 20.334" />
                        </svg>
                        <span className="text-[12.5px] font-semibold tabular-nums">
                            {formatNumber(post.shares || Math.floor(post.likes * 0.06))}
                        </span>
                    </div>
                </div>
                <button type="button" onClick={() => setSaved((p) => !p)}>
                    <svg
                        viewBox="0 0 24 24"
                        fill={saved ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-6 h-6"
                    >
                        <polygon points="20 21 12 13.44 4 21 4 3 20 3 20 21" />
                    </svg>
                </button>
            </div>

            <div className="px-3 text-[13px] leading-snug">
                <span className="font-semibold mr-1.5">{username}</span>
                <span>{post.caption}</span>
            </div>
        </div>
    );
};

const InstagramReelPost: React.FC<{
    reel: InstagramReel;
    username: string;
    userAvatar: string;
    isVerified: boolean;
    onDelete?: () => void;
}> = ({ reel, username, userAvatar, isVerified, onDelete }) => {
    const [showOptions, setShowOptions] = useState(false);
    return (
        <div className="w-full h-full bg-black text-white relative">
            <img src={reel.videoUrl} className="w-full h-full object-cover opacity-80" />
            <div className="absolute top-4 right-4 z-20">
                <div className="flex gap-1 cursor-pointer p-2 drop-shadow-md" onClick={() => setShowOptions(!showOptions)}>
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
                {showOptions && onDelete && (
                    <div className="absolute top-8 right-0 bg-zinc-800 rounded-lg shadow-lg overflow-hidden z-30 w-32 border border-zinc-700">
                        <button
                            onClick={() => {
                                onDelete();
                                setShowOptions(false);
                            }}
                            className="w-full text-left px-4 py-3 text-red-500 font-semibold text-sm hover:bg-zinc-700"
                        >
                            Delete Reel
                        </button>
                    </div>
                )}
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                <div className="flex items-center gap-2 mb-2">
                    <img src={userAvatar} className="w-8 h-8 rounded-full border border-zinc-800" />
                    <span className="font-semibold text-[13px] flex items-center">
                        {username} {isVerified && <VerifiedBadge />}
                    </span>
                    <button className="border border-white text-xs px-2 py-0.5 rounded-md font-semibold ml-2">
                        Follow
                    </button>
                </div>
                <p className="text-sm line-clamp-2">{reel.caption}</p>
            </div>
            <div className="absolute right-4 bottom-12 flex flex-col items-center gap-4">
                <div className="flex flex-col items-center">
                    <HeartIcon className="w-7 h-7 text-white" />
                    <span className="text-xs font-semibold mt-1">{formatNumber(reel.likes)}</span>
                </div>
                <div className="flex flex-col items-center">
                    <CommentIcon className="w-7 h-7 text-white" />
                    <span className="text-xs font-semibold mt-1">{formatNumber(reel.comments)}</span>
                </div>
                <svg
                    aria-label="Share Post"
                    fill="currentColor"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    className="text-white"
                >
                    <line fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" x1="22" x2="9.218" y1="3" y2="10.083" />
                    <polygon fill="none" points="11.698 20.334 22 3.001 2 3.001 9.218 10.084 11.698 20.334" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
                </svg>
            </div>
        </div>
    );
};

const InstagramView: React.FC = () => {
    const { gameState, activeArtist, activeArtistData, dispatch } = useGame();
    const [currentTab, setCurrentTab] = useState<
        'home' | 'profile' | 'create' | 'reels' | 'discover' | 'followers' | 'following'
    >('home');
    const [profileTab, setProfileTab] = useState<'grid' | 'reels'>('grid');
    const [searchQuery, setSearchQuery] = useState('');

    // Create state
    const [createType, setCreateType] = useState<'post' | 'story' | 'reel'>('post');
    const [createCaption, setCreateCaption] = useState('');
    const [createImageUrls, setCreateImageUrls] = useState<string[]>([]);
    const [showSongPicker, setShowSongPicker] = useState(false);
    const [songSearch, setSongSearch] = useState('');
    const [selectedSong, setSelectedSong] = useState<{
        artist: string;
        title: string;
        explicit?: boolean;
    } | null>(null);

    // Edit profile state
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editBio, setEditBio] = useState('');
    const [editLink, setEditLink] = useState('');
    const [editDisplayName, setEditDisplayName] = useState('');
    const [editUsername, setEditUsername] = useState('');

    // Modals & navigation
    const [isCreatingCommunity, setIsCreatingCommunity] = useState(false);
    const [communityName, setCommunityName] = useState('');
    const [isViewingChannel, setIsViewingChannel] = useState(false);
    const [selectedPost, setSelectedPost] = useState<InstagramPost | null>(null);
    const [selectedReel, setSelectedReel] = useState<InstagramReel | null>(null);
    const [showAccountSwitcher, setShowAccountSwitcher] = useState(false);
    const [showCreateAccount, setShowCreateAccount] = useState(false);
    const [viewingFanAccount, setViewingFanAccount] = useState<{
        handle: string;
        name: string;
        avatar: string;
        isVerified?: boolean;
        isFanAccount?: boolean;
        fanTargetArtist?: string;
    } | null>(null);

    const activeAccId = activeArtistData?.activeInstagramAccountId || 'main';
    const secondaryAccounts = activeArtistData?.instagramAccounts || [];
    const activeSecondary =
        activeAccId !== 'main' ? secondaryAccounts.find((a) => a.id === activeAccId) : undefined;
    const isMainAccount = !activeSecondary;

    // Auto-populate homepage feed if empty when visiting Instagram
    useEffect(() => {
        if (!activeArtistData) return;
        const currentKey = `${gameState.date.year}_W${gameState.date.week}`;
        if (
            !activeArtistData.instagramFeedPosts ||
            activeArtistData.instagramFeedPosts.length === 0 ||
            activeArtistData.instagramLastFeedRefreshKey !== currentKey
        ) {
            dispatch({ type: 'REFRESH_INSTAGRAM_FEED' });
        }
    }, [activeArtistData?.instagramLastFeedRefreshKey, gameState.date.year, gameState.date.week]);

    const songOptions = useMemo(() => {
        if (!activeArtist || !activeArtistData) return [];
        const own = (activeArtistData.songs || [])
            .filter((s) => s.isReleased && !s.isTakenDown)
            .map((s) => ({
                id: `own_${s.id}`,
                artist: activeArtist.name,
                title: s.title,
                explicit: s.explicit,
                isOwn: true,
            }));
        const npc = (gameState.npcs || []).slice(0, 80).map((n) => ({
            id: `npc_${n.id}`,
            artist: n.artist,
            title: n.title,
            explicit: false,
            isOwn: false,
        }));
        const all = [...own, ...npc];
        const q = songSearch.trim().toLowerCase();
        return q
            ? all.filter(
                  (item) =>
                      item.title.toLowerCase().includes(q) ||
                      item.artist.toLowerCase().includes(q)
              )
            : all;
    }, [activeArtist, activeArtistData, gameState.npcs, songSearch]);

    if (!activeArtist || !activeArtistData) return null;

    const mainUsername = activeArtist.name.replace(/\s/g, '').toLowerCase();
    const mainFollowers = activeArtistData.instagramFollowers || 0;
    const popularity = activeArtistData.popularity || 0;
    const mainIsVerified =
        mainFollowers >= 100000 || popularity >= 50 || Boolean(activeArtistData.instagramVerified);
    const mainIsPrivate = Boolean(activeArtistData.instagramPrivate);

    // Effective active account properties
    const username = activeSecondary ? activeSecondary.username : mainUsername;
    const displayName = activeSecondary ? activeSecondary.displayName : activeArtist.name;
    const userAvatar = activeSecondary ? activeSecondary.avatar : activeArtist.image;
    const bio = activeSecondary ? activeSecondary.bio : activeArtistData.instagramBio || 'Official IG account.';
    const link = activeSecondary ? activeSecondary.link : activeArtistData.instagramLink;
    const followers = activeSecondary ? activeSecondary.followers : mainFollowers;
    const followingList = activeSecondary
        ? activeSecondary.following
        : activeArtistData.instagramFollowing || [];
    const myPosts = activeSecondary ? activeSecondary.posts : activeArtistData.instagramPosts || [];
    const myReels = activeSecondary ? activeSecondary.reels : activeArtistData.instagramReels || [];
    const myStories = activeSecondary ? activeSecondary.stories : activeArtistData.instagramStories || [];
    const isPrivate = activeSecondary ? activeSecondary.isPrivate : mainIsPrivate;
    const isVerified = activeSecondary ? Boolean(activeSecondary.isVerified) : mainIsVerified;
    const activeAccountIdParam = activeSecondary ? activeSecondary.id : 'main';

    const feedPosts: InstagramFeedPostItem[] = activeArtistData.instagramFeedPosts || [];
    const followedFanPages = activeArtistData.instagramFollowedFanPages || [];

    const handleCreatePost = () => {
        if (createImageUrls.length === 0) return;

        if (createType === 'post') {
            dispatch({
                type: 'CREATE_INSTAGRAM_POST',
                payload: {
                    caption: createCaption,
                    imageUrls: createImageUrls,
                    accountId: activeAccountIdParam,
                    songArtist: selectedSong?.artist,
                    songTitle: selectedSong?.title,
                    songExplicit: selectedSong?.explicit,
                },
            });
        } else if (createType === 'story') {
            dispatch({
                type: 'CREATE_INSTAGRAM_STORY',
                payload: { imageUrl: createImageUrls[0], accountId: activeAccountIdParam },
            });
        } else if (createType === 'reel') {
            dispatch({
                type: 'CREATE_INSTAGRAM_REEL',
                payload: {
                    caption: createCaption,
                    videoUrl: createImageUrls[0],
                    accountId: activeAccountIdParam,
                },
            });
        }

        setCreateCaption('');
        setCreateImageUrls([]);
        setSelectedSong(null);
        setShowSongPicker(false);
        setCurrentTab('profile');
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            storeUploadedImageInVault(file, { maxWidth: 960, maxHeight: 960 })
                .then((url) => setCreateImageUrls((prev) => [...prev, url]))
                .catch(() => {});
        }
    };

    const handleSaveProfile = () => {
        dispatch({
            type: 'EDIT_INSTAGRAM_PROFILE',
            payload: {
                bio: editBio,
                link: editLink,
                accountId: activeAccountIdParam,
                displayName: activeSecondary ? editDisplayName : undefined,
                username: activeSecondary ? editUsername : undefined,
            },
        });
        setIsEditingProfile(false);
    };

    const handleCreateCommunity = () => {
        if (!communityName.trim()) return;
        dispatch({ type: 'CREATE_INSTAGRAM_COMMUNITY', payload: { name: communityName } });
        setIsCreatingCommunity(false);
        setIsViewingChannel(true);
    };

    const openFanProfile = (post: InstagramFeedPostItem) => {
        if (post.accountHandle === mainUsername) {
            setCurrentTab('profile');
            return;
        }
        setViewingFanAccount({
            handle: post.accountHandle,
            name: post.accountName,
            avatar: post.accountAvatar,
            isVerified: post.isVerified,
            isFanAccount: post.isFanAccount,
            fanTargetArtist: post.fanTargetArtist,
        });
    };

    // Sub-views
    if (isViewingChannel) {
        return (
            <InstagramChannelView
                onBack={() => setIsViewingChannel(false)}
                onViewPost={(post) => setSelectedPost(post)}
                onViewReel={(reel) => setSelectedReel(reel)}
            />
        );
    }

    if (viewingFanAccount) {
        return (
            <InstagramFanProfileView
                account={viewingFanAccount}
                artistSlug={mainUsername}
                artistFollowers={mainFollowers}
                posts={feedPosts}
                isFollowing={followedFanPages.includes(viewingFanAccount.handle)}
                onBack={() => setViewingFanAccount(null)}
                onToggleFollow={() =>
                    dispatch({
                        type: 'TOGGLE_IG_FOLLOW_FAN_PAGE',
                        payload: { handle: viewingFanAccount.handle },
                    })
                }
            />
        );
    }

    if (selectedPost) {
        return (
            <div className="h-full w-full bg-black relative max-w-[400px] mx-auto overflow-y-auto overflow-x-hidden">
                <div className="flex items-center gap-4 p-4 border-b border-zinc-800 sticky top-0 bg-black z-20">
                    <button onClick={() => setSelectedPost(null)} className="text-white">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </button>
                    <span className="font-bold text-white">Post</span>
                </div>
                <div className="pt-2">
                    <InstagramFeedPost
                        post={selectedPost}
                        username={username}
                        userAvatar={userAvatar}
                        isVerified={isVerified}
                        onDelete={() => {
                            dispatch({
                                type: 'DELETE_INSTAGRAM_POST',
                                payload: { postId: selectedPost.id, accountId: activeAccountIdParam },
                            });
                            setSelectedPost(null);
                        }}
                    />
                </div>
            </div>
        );
    }

    if (selectedReel) {
        return (
            <div className="h-full w-full bg-black relative max-w-[400px] mx-auto overflow-hidden">
                <button
                    onClick={() => setSelectedReel(null)}
                    className="absolute top-4 left-4 z-50 text-white drop-shadow-md bg-black/30 p-2 rounded-full"
                >
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="w-full h-full bg-zinc-900 relative">
                    <img src={selectedReel.videoUrl} className="w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4">
                        <div className="flex justify-between items-end">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <img
                                        src={userAvatar}
                                        className="w-8 h-8 rounded-full border border-zinc-800"
                                    />
                                    <span className="text-white font-semibold text-sm">{username}</span>
                                </div>
                                <p className="text-white text-sm mb-2">{selectedReel.caption}</p>
                            </div>
                            <div className="flex flex-col items-center gap-4">
                                <div className="flex flex-col items-center">
                                    <HeartIcon className="w-7 h-7 text-white" />
                                    <span className="text-white text-xs mt-1">
                                        {formatNumber(selectedReel.likes)}
                                    </span>
                                </div>
                                <button
                                    onClick={() => {
                                        dispatch({
                                            type: 'DELETE_INSTAGRAM_REEL',
                                            payload: {
                                                reelId: selectedReel.id,
                                                accountId: activeAccountIdParam,
                                            },
                                        });
                                        setSelectedReel(null);
                                    }}
                                    className="p-2 rounded-full bg-red-500/20 text-red-500 hover:bg-red-500/40"
                                >
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const storiesTray = [
        {
            id: 'you',
            label: myStories.length > 0 ? 'Your story' : username,
            avatar: myStories[0]?.imageUrl || userAvatar,
            hasRing: myStories.length > 0,
            isYou: true,
        },
        {
            id: 'popbase',
            label: 'popbase',
            avatar: POPBASE_IG_AVATAR,
            hasRing: true,
            onClick: () =>
                setViewingFanAccount({
                    handle: 'popbase',
                    name: 'Pop Base',
                    avatar: POPBASE_IG_AVATAR,
                    isVerified: true,
                }),
        },
        {
            id: 'fan',
            label: `${mainUsername}central`,
            avatar: activeArtist.image,
            hasRing: true,
            onClick: () =>
                setViewingFanAccount({
                    handle: `${mainUsername}central`,
                    name: `${activeArtist.name.toUpperCase()} CENTRAL`,
                    avatar: activeArtist.image,
                    isVerified: true,
                    isFanAccount: true,
                    fanTargetArtist: activeArtist.name,
                }),
        },
        {
            id: 'coachella',
            label: 'coachella',
            avatar: COACHELLA_IG_AVATAR,
            hasRing: true,
            onClick: () =>
                setViewingFanAccount({
                    handle: 'coachella',
                    name: 'Coachella',
                    avatar: COACHELLA_IG_AVATAR,
                    isVerified: true,
                }),
        },
        {
            id: 'riaa',
            label: 'riaa_awards',
            avatar: RIAA_IG_AVATAR,
            hasRing: true,
            onClick: () =>
                setViewingFanAccount({
                    handle: 'riaa_awards',
                    name: 'RIAA',
                    avatar: RIAA_IG_AVATAR,
                    isVerified: true,
                }),
        },
    ];

    return (
        <div className="h-full flex flex-col bg-black text-white relative font-sans max-w-[400px] border-x border-zinc-900 mx-auto overflow-hidden">
            {/* Top Bar */}
            <div className="flex-shrink-0 flex justify-between items-center px-3.5 h-12 bg-black border-b border-zinc-900">
                <button
                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                    className="text-white hover:text-zinc-300 transition-colors p-1"
                >
                    <ArrowLeftIcon className="w-5 h-5" />
                </button>

                <div className="font-semibold text-base flex items-center gap-1">
                    {currentTab === 'profile' ? (
                        <button
                            type="button"
                            onClick={() => setShowAccountSwitcher(true)}
                            className="flex items-center gap-1 hover:opacity-80 transition-opacity"
                        >
                            {isPrivate && <IgLockIcon size={13} className="text-zinc-200 mr-0.5" />}
                            <span className="truncate max-w-[160px]">{username}</span>
                            {isVerified && <VerifiedBadge />}
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                className="w-4 h-4 ml-0.5 text-zinc-300"
                            >
                                <path d="M6 9l6 6 6-6" />
                            </svg>
                        </button>
                    ) : currentTab === 'home' ? (
                        <span className="font-serif italic font-bold text-xl tracking-tight">Instagram</span>
                    ) : currentTab === 'create' ? (
                        <span>New post</span>
                    ) : currentTab === 'reels' ? (
                        <span>Reels</span>
                    ) : currentTab === 'discover' ? (
                        <span>Explore Celebrities</span>
                    ) : currentTab === 'followers' ? (
                        <span>Followers</span>
                    ) : (
                        <span>Following</span>
                    )}
                </div>

                <div className="flex items-center gap-1.5">
                    {currentTab === 'home' && (
                        <button
                            type="button"
                            onClick={() => dispatch({ type: 'REFRESH_INSTAGRAM_FEED', payload: { force: true } })}
                            className="text-zinc-300 hover:text-white p-1"
                            title="Refresh Feed"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                                <polyline points="21 3 21 9 15 9" />
                            </svg>
                        </button>
                    )}
                    {currentTab === 'profile' && (
                        <button
                            type="button"
                            onClick={() => setShowCreateAccount(true)}
                            className="text-white hover:text-zinc-300 p-1"
                            title="Accounts"
                        >
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    )}
                    {activeArtistData.instagramCommunityName ? (
                        <button
                            onClick={() => setIsViewingChannel(true)}
                            className="text-white hover:text-zinc-300 p-1 rounded-full hover:bg-zinc-800 transition-colors"
                            title="Broadcast Channel"
                        >
                            <svg aria-label="Direct" fill="currentColor" height="20" viewBox="0 0 24 24" width="20">
                                <line fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" x1="22" x2="9.218" y1="3" y2="10.083" />
                                <polygon fill="none" points="11.698 20.334 22 3.001 2 3.001 9.218 10.084 11.698 20.334" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                        </button>
                    ) : (
                        currentTab !== 'home' && currentTab !== 'profile' && <div className="w-6 h-6" />
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden hide-scrollbar bg-black">
                {currentTab === 'home' && (
                    <div className="w-full flex flex-col">
                        {/* Stories Tray */}
                        <div className="flex gap-3.5 px-3 py-3 overflow-x-auto hide-scrollbar border-b border-zinc-900">
                            {storiesTray.map((st) => (
                                <button
                                    key={st.id}
                                    type="button"
                                    onClick={st.onClick || (() => setCurrentTab('profile'))}
                                    className="flex flex-col items-center shrink-0"
                                >
                                    <div
                                        className={`w-[62px] h-[62px] rounded-full p-[2px] ${
                                            st.hasRing
                                                ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-fuchsia-600'
                                                : 'bg-zinc-700'
                                        }`}
                                    >
                                        <div className="w-full h-full rounded-full border-2 border-black overflow-hidden bg-zinc-900">
                                            <img
                                                src={st.avatar}
                                                alt={st.label}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </div>
                                    <span className="text-[10.5px] text-zinc-200 mt-1 truncate w-16 text-center">
                                        {st.label}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Weekly Feed Header */}
                        <div className="flex items-center justify-between px-3 py-2 text-[11px] text-zinc-400 border-b border-zinc-900/60">
                            <span>
                                Week {gameState.date.week}, {gameState.date.year} Feed
                            </span>
                            <button
                                type="button"
                                onClick={() => setShowAccountSwitcher(true)}
                                className="text-[#0095F6] font-semibold flex items-center gap-1"
                            >
                                @{username} ({1 + secondaryAccounts.length}/5)
                            </button>
                        </div>

                        {/* User's own latest posts at top of homepage */}
                        {myPosts.slice(0, 2).map((post) => (
                            <InstagramFeedPost
                                key={`own_${post.id}`}
                                post={post}
                                username={username}
                                userAvatar={userAvatar}
                                isVerified={isVerified}
                                onDelete={() =>
                                    dispatch({
                                        type: 'DELETE_INSTAGRAM_POST',
                                        payload: { postId: post.id, accountId: activeAccountIdParam },
                                    })
                                }
                            />
                        ))}

                        {/* Weekly Homepage Feed Posts (Pop Base, RIAA, Coachella, Awards, Fan Club, Product Promo, NPC Songs) */}
                        {feedPosts.length > 0 ? (
                            feedPosts.map((post) => (
                                <InstagramHomepagePostCard
                                    key={post.id}
                                    post={post}
                                    currentDate={gameState.date}
                                    onInteract={(postId, action) =>
                                        dispatch({
                                            type: 'TOGGLE_IG_FEED_INTERACTION',
                                            payload: { postId, action },
                                        })
                                    }
                                    onOpenProfile={openFanProfile}
                                />
                            ))
                        ) : (
                            <div className="py-20 text-center text-zinc-500 text-sm px-6">
                                No posts yet. Tap refresh to load this week's feed.
                            </div>
                        )}
                    </div>
                )}

                {currentTab === 'reels' && (
                    <div className="w-full h-full snap-y snap-mandatory overflow-y-auto hide-scrollbar">
                        {myReels.length > 0 ? (
                            myReels.map((reel) => (
                                <div key={reel.id} className="w-full h-full snap-start">
                                    <InstagramReelPost
                                        reel={reel}
                                        username={username}
                                        userAvatar={userAvatar}
                                        isVerified={isVerified}
                                    />
                                </div>
                            ))
                        ) : (
                            <div className="flex-1 h-full flex items-center justify-center text-zinc-500">
                                <p>No reels yet.</p>
                            </div>
                        )}
                    </div>
                )}

                {currentTab === 'create' && (
                    <div className="p-4 w-full flex flex-col pt-3 pb-10">
                        <div className="mb-3 text-xs text-zinc-400 flex items-center justify-between bg-zinc-900/70 px-3 py-2 rounded-lg border border-zinc-800">
                            <span>
                                Posting as <strong className="text-white">@{username}</strong>
                            </span>
                            <button
                                type="button"
                                onClick={() => setShowAccountSwitcher(true)}
                                className="text-[#0095F6] font-semibold"
                            >
                                Switch
                            </button>
                        </div>

                        <div className="flex gap-2 mb-4">
                            <button
                                onClick={() => setCreateType('post')}
                                className={`flex-1 py-1.5 text-sm font-semibold rounded-lg ${
                                    createType === 'post' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:bg-zinc-900'
                                }`}
                            >
                                Post
                            </button>
                            <button
                                onClick={() => setCreateType('story')}
                                className={`flex-1 py-1.5 text-sm font-semibold rounded-lg ${
                                    createType === 'story' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:bg-zinc-900'
                                }`}
                            >
                                Story
                            </button>
                            <button
                                onClick={() => setCreateType('reel')}
                                className={`flex-1 py-1.5 text-sm font-semibold rounded-lg ${
                                    createType === 'reel' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:bg-zinc-900'
                                }`}
                            >
                                Reel
                            </button>
                        </div>

                        <div className="mb-4">
                            <div className="flex gap-3">
                                <label className="flex-1 flex-col flex items-center justify-center p-6 border border-zinc-800 bg-zinc-900 rounded-lg cursor-pointer hover:bg-zinc-800/80 transition-all">
                                    <svg
                                        aria-label="Media"
                                        fill="currentColor"
                                        height="28"
                                        viewBox="0 0 24 24"
                                        width="28"
                                        className="text-zinc-300 mb-2"
                                    >
                                        <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                        <path d="M21 15l-5-5L5 21" fill="none" stroke="currentColor" strokeWidth="1.8" />
                                    </svg>
                                    <span className="text-white text-xs font-semibold text-center">
                                        {createImageUrls.length > 0
                                            ? createType === 'post'
                                                ? 'Add Another Image'
                                                : 'Change Media'
                                            : 'Select Media'}
                                    </span>
                                    <input
                                        type="file"
                                        accept={createType === 'reel' ? 'video/*' : 'image/*'}
                                        onChange={handleImageUpload}
                                        className="hidden"
                                    />
                                </label>
                                <button
                                    onClick={() => {
                                        if (createType === 'post') {
                                            setCreateImageUrls([...createImageUrls, userAvatar]);
                                        } else {
                                            setCreateImageUrls([userAvatar]);
                                        }
                                    }}
                                    className="flex-1 flex flex-col items-center justify-center p-6 border border-zinc-800 bg-zinc-900 rounded-lg cursor-pointer hover:bg-zinc-800/80 transition-all"
                                >
                                    <UserIcon className="w-7 h-7 text-zinc-300 mb-2" />
                                    <span className="text-white text-xs font-semibold text-center">
                                        Use profile
                                        <br />
                                        picture
                                    </span>
                                </button>
                            </div>
                            {createImageUrls.length > 0 && (
                                <div className="mt-3 flex gap-2 overflow-x-auto hide-scrollbar snap-x">
                                    {createImageUrls.map((url, i) => (
                                        <div key={i} className="relative shrink-0 snap-center">
                                            <img
                                                src={url}
                                                className="w-28 aspect-square object-cover rounded-md border border-zinc-800"
                                                alt="Preview"
                                            />
                                            {createType === 'post' && (
                                                <button
                                                    onClick={() =>
                                                        setCreateImageUrls(createImageUrls.filter((_, idx) => idx !== i))
                                                    }
                                                    className="absolute top-1 right-1 bg-black/60 rounded-full p-1"
                                                >
                                                    <PlusIcon className="w-3.5 h-3.5 rotate-45 text-white" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {createType === 'post' && (
                            <div className="mb-4">
                                <button
                                    type="button"
                                    onClick={() => setShowSongPicker((p) => !p)}
                                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-semibold hover:bg-zinc-800"
                                >
                                    <span className="flex items-center gap-2 truncate">
                                        <span>♪</span>
                                        <span className="truncate">
                                            {selectedSong
                                                ? `${selectedSong.artist} · ${selectedSong.title}`
                                                : 'Add music (your songs or NPC)'}
                                        </span>
                                    </span>
                                    {selectedSong ? (
                                        <span
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedSong(null);
                                            }}
                                            className="text-red-400 text-[11px] ml-2"
                                        >
                                            Remove
                                        </span>
                                    ) : (
                                        <span className="text-zinc-400">Choose</span>
                                    )}
                                </button>
                                {showSongPicker && (
                                    <div className="mt-2 bg-zinc-950 border border-zinc-800 rounded-lg p-2 max-h-48 overflow-y-auto hide-scrollbar">
                                        <input
                                            type="text"
                                            value={songSearch}
                                            onChange={(e) => setSongSearch(e.target.value)}
                                            placeholder="Search songs or artists..."
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white mb-2"
                                        />
                                        <div className="space-y-1">
                                            {songOptions.slice(0, 25).map((s) => (
                                                <button
                                                    key={s.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedSong({
                                                            artist: s.artist,
                                                            title: s.title,
                                                            explicit: s.explicit,
                                                        });
                                                        setShowSongPicker(false);
                                                    }}
                                                    className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-800 flex items-center justify-between text-xs"
                                                >
                                                    <span className="truncate">
                                                        <strong className="text-white">{s.title}</strong>
                                                        <span className="text-zinc-400"> · {s.artist}</span>
                                                    </span>
                                                    {s.isOwn && (
                                                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 ml-2 shrink-0">
                                                            YOU
                                                        </span>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {createType !== 'story' && (
                            <div className="mb-5">
                                <textarea
                                    value={createCaption}
                                    onChange={(e) => setCreateCaption(e.target.value)}
                                    placeholder={
                                        activeSecondary?.type === 'spam'
                                            ? 'Write a caption... (mentioning yourself raises suspicion)'
                                            : 'Write a caption...'
                                    }
                                    className="w-full h-24 bg-transparent border-b border-zinc-800 text-white resize-none outline-none focus:border-zinc-500 text-sm py-2"
                                />
                            </div>
                        )}

                        {activeSecondary?.isDisabled && (
                            <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5 mb-3">
                                This account is disabled. Re-enable it in Edit profile to post.
                            </p>
                        )}

                        <button
                            onClick={handleCreatePost}
                            disabled={createImageUrls.length === 0 || Boolean(activeSecondary?.isDisabled)}
                            className="w-full bg-[#0095F6] text-white disabled:bg-[#005286] disabled:text-zinc-400 font-semibold py-2.5 rounded-lg hover:bg-[#1877F2] transition-colors"
                        >
                            Share {createType}
                        </button>
                    </div>
                )}

                {currentTab === 'profile' && !isEditingProfile && (
                    <div className="w-full">
                        {/* Account Status Banners */}
                        {activeSecondary?.isDisabled && (
                            <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-zinc-200 flex items-center justify-between">
                                <span>This account is currently disabled.</span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'TOGGLE_INSTAGRAM_ACCOUNT_DISABLED',
                                            payload: { accountId: activeSecondary.id },
                                        })
                                    }
                                    className="text-[#0095F6] font-semibold"
                                >
                                    Enable
                                </button>
                            </div>
                        )}

                        {activeSecondary?.type === 'spam' && (
                            <div
                                className={`mx-4 mt-3 px-3 py-2.5 rounded-lg border text-xs ${
                                    activeSecondary.isExposed
                                        ? 'bg-red-500/15 border-red-500/40 text-red-200'
                                        : 'bg-purple-500/10 border-purple-500/30 text-purple-100'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-bold uppercase tracking-wide text-[10px]">
                                        {activeSecondary.isExposed
                                            ? '🚨 Exposed Spam Account'
                                            : '🤫 Secret Spam Account'}
                                    </span>
                                    <span className="font-semibold">
                                        {Math.round(activeSecondary.suspicionLevel || 0)}% suspicion
                                    </span>
                                </div>
                                <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all ${
                                            (activeSecondary.suspicionLevel || 0) >= 75
                                                ? 'bg-red-500'
                                                : (activeSecondary.suspicionLevel || 0) >= 40
                                                ? 'bg-amber-400'
                                                : 'bg-purple-400'
                                        }`}
                                        style={{ width: `${Math.min(100, activeSecondary.suspicionLevel || 0)}%` }}
                                    />
                                </div>
                                <p className="text-[10.5px] opacity-80 mt-1">
                                    {activeSecondary.isExposed
                                        ? 'Fans found out this is your spam! Pop Base covered it.'
                                        : 'Keep posting low-key & private so fans don’t figure out it’s you.'}
                                </p>
                            </div>
                        )}

                        {activeSecondary?.type === 'brand' && (
                            <div className="mx-4 mt-3 px-3 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs flex items-center justify-between gap-2">
                                <div>
                                    <p className="font-bold text-amber-200 text-[11px]">
                                        {activeSecondary.hasSocialManager
                                            ? 'Social Media Manager Active'
                                            : 'Brand Account'}
                                    </p>
                                    <p className="text-[10.5px] text-amber-100/75">
                                        {activeSecondary.hasSocialManager
                                            ? `Auto-posting weekly ($${formatNumber(activeSecondary.socialManagerWeeklyCost || 2500)}/wk)`
                                            : 'Hire a Social Media Manager to auto-post promos'}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'TOGGLE_BRAND_SOCIAL_MANAGER',
                                            payload: {
                                                accountId: activeSecondary.id,
                                                enabled: !activeSecondary.hasSocialManager,
                                                weeklyCost: 2500,
                                            },
                                        })
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 ${
                                        activeSecondary.hasSocialManager
                                            ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                                            : 'bg-amber-400 text-black hover:bg-amber-300'
                                    }`}
                                >
                                    {activeSecondary.hasSocialManager ? 'Fire' : 'Hire'}
                                </button>
                            </div>
                        )}

                        {/* Profile Info */}
                        <div className="px-4 py-4">
                            <div className="flex items-center justify-between mb-3.5">
                                <div className="relative">
                                    <img
                                        src={userAvatar}
                                        className={`w-20 h-20 rounded-full object-cover p-1 border-2 border-zinc-700 ${
                                            activeSecondary?.isDisabled ? 'opacity-40 grayscale' : ''
                                        }`}
                                    />
                                    {myStories.length > 0 && (
                                        <div className="absolute inset-0 rounded-full border-2 border-pink-500 scale-105 pointer-events-none" />
                                    )}
                                </div>
                                <div className="flex-1 flex justify-around pl-4">
                                    <div className="flex flex-col items-center">
                                        <span className="font-bold text-base">{formatNumber(myPosts.length)}</span>
                                        <span className="text-[13px] text-zinc-300">posts</span>
                                    </div>
                                    <div
                                        onClick={() => isMainAccount && setCurrentTab('followers')}
                                        className={`flex flex-col items-center ${
                                            isMainAccount ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''
                                        }`}
                                    >
                                        <span className="font-bold text-base">{formatNumber(followers)}</span>
                                        <span className="text-[13px] text-zinc-300">followers</span>
                                    </div>
                                    <div
                                        onClick={() => isMainAccount && setCurrentTab('following')}
                                        className={`flex flex-col items-center ${
                                            isMainAccount ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''
                                        }`}
                                    >
                                        <span className="font-bold text-base">
                                            {formatNumber(followingList.length)}
                                        </span>
                                        <span className="text-[13px] text-zinc-300">following</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-3.5 text-[13px]">
                                <div className="flex items-center gap-2">
                                    <h2 className="font-semibold">{displayName}</h2>
                                    {activeSecondary && (
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 uppercase font-bold">
                                            {activeSecondary.type}
                                        </span>
                                    )}
                                    {isPrivate && (
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 flex items-center gap-0.5 font-semibold">
                                            <IgLockIcon size={9} /> Private
                                        </span>
                                    )}
                                </div>
                                <p className="text-zinc-400 text-xs">
                                    {activeSecondary?.type === 'brand'
                                        ? activeSecondary.businessName || 'Brand / Business'
                                        : activeSecondary?.type === 'spam'
                                        ? 'Personal Blog'
                                        : 'Musician/band'}
                                </p>
                                <p className="whitespace-pre-wrap mt-0.5">{bio}</p>
                                {link && (
                                    <span className="flex items-center gap-1 text-[#E0F1FF] mt-1 font-semibold text-xs">
                                        {link}
                                    </span>
                                )}
                            </div>

                            {isMainAccount && (
                                activeArtistData.instagramCommunityName ? (
                                    <div
                                        onClick={() => setIsViewingChannel(true)}
                                        className="mb-3.5 bg-zinc-900 rounded-lg p-2.5 flex items-center justify-between cursor-pointer hover:bg-zinc-800 transition-colors border border-zinc-800/80 group"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 p-[1.5px] flex items-center justify-center">
                                                <div className="w-full h-full bg-zinc-900 rounded-full flex items-center justify-center text-sm">
                                                    💬
                                                </div>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-sm text-white group-hover:text-blue-400 transition-colors">
                                                    {activeArtistData.instagramCommunityName}
                                                </span>
                                                <span className="text-xs text-zinc-400">
                                                    {formatNumber(activeArtistData.instagramCommunityMembers || 0)} members • Broadcast channel
                                                </span>
                                            </div>
                                        </div>
                                        <span className="text-xs font-semibold text-blue-400 group-hover:underline">
                                            Open
                                        </span>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setIsCreatingCommunity(true)}
                                        className="w-full mb-3.5 bg-zinc-900 py-2 rounded-lg text-sm font-semibold text-white hover:bg-zinc-800 text-center flex items-center justify-center gap-2"
                                    >
                                        <PlusIcon className="w-4 h-4" /> Start a Broadcast Channel
                                    </button>
                                )
                            )}

                            <div className="flex gap-2 mb-2">
                                <button
                                    onClick={() => {
                                        setEditBio(bio);
                                        setEditLink(link || '');
                                        setEditDisplayName(displayName);
                                        setEditUsername(username);
                                        setIsEditingProfile(true);
                                    }}
                                    className="flex-1 bg-zinc-800 py-1.5 rounded-lg text-sm font-semibold text-white hover:bg-zinc-700"
                                >
                                    Edit profile
                                </button>
                                <button
                                    onClick={() => setShowAccountSwitcher(true)}
                                    className="flex-1 bg-zinc-800 py-1.5 rounded-lg text-sm font-semibold text-white hover:bg-zinc-700"
                                >
                                    Accounts ({1 + secondaryAccounts.length}/5)
                                </button>
                            </div>
                        </div>

                        {/* Grid/Feed Tabs */}
                        <div className="flex border-t border-zinc-900 border-b border-black">
                            <button
                                onClick={() => setProfileTab('grid')}
                                className={`flex-1 py-2 flex justify-center border-b-[1px] ${
                                    profileTab === 'grid'
                                        ? 'border-white text-white'
                                        : 'border-transparent text-zinc-500'
                                }`}
                            >
                                <svg aria-label="Posts" fill="currentColor" height="22" viewBox="0 0 24 24" width="22">
                                    <rect fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" width="18" x="3" y="3" />
                                    <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="9.015" x2="9.015" y1="3" y2="21" />
                                    <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="14.985" x2="14.985" y1="3" y2="21" />
                                    <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="9.015" y2="9.015" />
                                    <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="14.985" y2="14.985" />
                                </svg>
                            </button>
                            <button
                                onClick={() => setProfileTab('reels')}
                                className={`flex-1 py-2 flex justify-center border-b-[1px] ${
                                    profileTab === 'reels'
                                        ? 'border-white text-white'
                                        : 'border-transparent text-zinc-500'
                                }`}
                            >
                                <svg aria-label="Reels" fill="currentColor" height="22" viewBox="0 0 24 24" width="22">
                                    <line fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" x1="2.049" x2="21.95" y1="7.002" y2="7.002" />
                                    <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="9.725" x2="13.764" y1="17.018" y2="17.018" />
                                    <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="11.744" x2="11.744" y1="15" y2="19.036" />
                                    <rect fill="none" height="20" rx="3.003" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" width="20" x="2" y="2" />
                                </svg>
                            </button>
                        </div>

                        {profileTab === 'grid' && (
                            <div className="grid grid-cols-3 gap-[1.5px]">
                                {myPosts.map((post) => (
                                    <div
                                        key={post.id}
                                        className="aspect-square bg-zinc-900 relative cursor-pointer group"
                                        onClick={() => setSelectedPost(post)}
                                    >
                                        <img
                                            src={post.imageUrls?.[0] || post.imageUrl}
                                            className="w-full h-full object-cover"
                                        />
                                        {post.imageUrls && post.imageUrls.length > 1 && (
                                            <div className="absolute top-2 right-2 text-white">
                                                <svg aria-label="Carousel" fill="currentColor" height="18" viewBox="0 0 48 48" width="18">
                                                    <path d="M34.8 29.7V11c0-2.9-2.3-5.2-5.2-5.2H11c-2.9 0-5.2 2.3-5.2 5.2v18.7c0 2.9 2.3 5.2 5.2 5.2h18.7c2.8-.1 5.1-2.4 5.1-5.2zM39.2 15v16.1c0 4.5-3.7 8.2-8.2 8.2H14.9c-.6 0-1.1.5-1.1 1.1 0 .6.5 1.1 1.1 1.1h16.1c5.8 0 10.5-4.7 10.5-10.5V15c0-.6-.5-1.1-1.1-1.1-.6 0-1.2.5-1.2 1.1z" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {profileTab === 'reels' && (
                            <div className="grid grid-cols-3 gap-[1.5px]">
                                {myReels.map((reel) => (
                                    <div
                                        key={reel.id}
                                        className="aspect-[9/16] bg-zinc-900 relative cursor-pointer group"
                                        onClick={() => setSelectedReel(reel)}
                                    >
                                        <img src={reel.videoUrl} className="w-full h-full object-cover" />
                                        <div className="absolute bottom-2 left-2 flex items-center gap-1 text-white font-semibold text-xs">
                                            <svg aria-label="Play" fill="currentColor" height="12" viewBox="0 0 24 24" width="12">
                                                <path d="M16.394 12.001 8.542 16.59V7.41l7.852 4.591ZM21.996 12A10.005 10.005 0 1 1 12 1.996 10.016 10.016 0 0 1 21.996 12Z" />
                                            </svg>
                                            {formatNumber(reel.views)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {profileTab === 'grid' && myPosts.length === 0 && (
                            <div className="mt-12 flex flex-col items-center text-center px-8 text-zinc-500 pb-20">
                                <p className="font-bold text-lg mb-1">No posts yet</p>
                            </div>
                        )}
                        {profileTab === 'reels' && myReels.length === 0 && (
                            <div className="mt-12 flex flex-col items-center text-center px-8 text-zinc-500 pb-20">
                                <p className="font-bold text-lg mb-1">No reels yet</p>
                            </div>
                        )}
                    </div>
                )}

                {isEditingProfile && (
                    <div className="p-4 w-full flex flex-col bg-zinc-950 pb-10">
                        <h2 className="text-lg font-bold mb-4">
                            Edit Profile {activeSecondary ? `(${activeSecondary.type})` : '(Main)'}
                        </h2>

                        {activeSecondary && (
                            <div className="grid grid-cols-2 gap-2 mb-3">
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Username</label>
                                    <input
                                        type="text"
                                        value={editUsername}
                                        onChange={(e) => setEditUsername(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Name</label>
                                    <input
                                        type="text"
                                        value={editDisplayName}
                                        onChange={(e) => setEditDisplayName(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white text-sm"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="mb-3">
                            <label className="block text-xs font-semibold text-zinc-400 mb-1">Bio</label>
                            <textarea
                                value={editBio}
                                onChange={(e) => setEditBio(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white h-20 resize-none text-sm"
                            />
                        </div>

                        <div className="mb-4">
                            <label className="block text-xs font-semibold text-zinc-400 mb-1">Link</label>
                            <input
                                type="text"
                                value={editLink}
                                onChange={(e) => setEditLink(e.target.value)}
                                placeholder="e.g. yourwebsite.com"
                                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white text-sm"
                            />
                        </div>

                        {/* Account Privacy Toggle */}
                        <div className="mb-4 p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                            <div className="flex items-center justify-between">
                                <div className="pr-2">
                                    <p className="text-sm font-semibold flex items-center gap-1.5">
                                        <IgLockIcon size={13} /> Private Account
                                    </p>
                                    <p className="text-[11px] text-zinc-400 mt-0.5">
                                        {isMainAccount
                                            ? 'Pop Base will post about it if you make your main account private.'
                                            : 'Making a spam account public increases fan suspicion.'}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'TOGGLE_INSTAGRAM_PRIVACY',
                                            payload: { accountId: activeAccountIdParam },
                                        })
                                    }
                                    className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                                        isPrivate ? 'bg-[#0095F6]' : 'bg-zinc-700'
                                    }`}
                                >
                                    <span
                                        className={`block w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                            isPrivate ? 'translate-x-7' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>

                        {/* Brand Social Media Manager */}
                        {activeSecondary?.type === 'brand' && (
                            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                                <div className="pr-2">
                                    <p className="text-sm font-semibold text-amber-200">Social Media Manager</p>
                                    <p className="text-[11px] text-amber-100/75">
                                        Auto-posts product promos weekly ($2,500/wk)
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'TOGGLE_BRAND_SOCIAL_MANAGER',
                                            payload: {
                                                accountId: activeSecondary.id,
                                                enabled: !activeSecondary.hasSocialManager,
                                                weeklyCost: 2500,
                                            },
                                        })
                                    }
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
                                        activeSecondary.hasSocialManager
                                            ? 'bg-zinc-800 text-white'
                                            : 'bg-amber-400 text-black'
                                    }`}
                                >
                                    {activeSecondary.hasSocialManager ? 'Fire' : 'Hire'}
                                </button>
                            </div>
                        )}

                        {/* Secondary Account Disable / Delete */}
                        {activeSecondary && (
                            <div className="mb-5 space-y-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'TOGGLE_INSTAGRAM_ACCOUNT_DISABLED',
                                            payload: { accountId: activeSecondary.id },
                                        })
                                    }
                                    className="w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-100"
                                >
                                    {activeSecondary.isDisabled ? 'Re-enable Account' : 'Temporarily Disable Account'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        dispatch({
                                            type: 'DELETE_INSTAGRAM_ACCOUNT',
                                            payload: { accountId: activeSecondary.id },
                                        });
                                        setIsEditingProfile(false);
                                    }}
                                    className="w-full py-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-semibold text-red-400"
                                >
                                    Delete Account
                                </button>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsEditingProfile(false)}
                                className="flex-1 py-2 font-semibold text-white bg-zinc-800 rounded-lg text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveProfile}
                                className="flex-1 py-2 font-semibold text-white bg-[#0095F6] rounded-lg text-sm"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                )}

                {isCreatingCommunity && (
                    <div className="p-4 w-full h-full flex flex-col bg-zinc-950">
                        <h2 className="text-xl font-bold mb-2">Create Broadcast Channel</h2>
                        <p className="text-sm text-zinc-400 mb-6">
                            Anyone can join this channel to receive updates.
                        </p>

                        <div className="mb-8">
                            <label className="block text-sm font-semibold text-zinc-400 mb-1">
                                Channel Name
                            </label>
                            <input
                                type="text"
                                value={communityName}
                                onChange={(e) => setCommunityName(e.target.value)}
                                placeholder="e.g. CHXRRYBOMBS"
                                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white"
                            />
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setIsCreatingCommunity(false)}
                                className="flex-1 py-2 font-semibold text-white bg-zinc-800 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateCommunity}
                                disabled={!communityName.trim()}
                                className="flex-1 py-2 font-semibold text-white bg-[#0095F6] rounded-lg disabled:opacity-50"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                )}

                {(currentTab === 'discover' || currentTab === 'followers' || currentTab === 'following') && (
                    <div className="p-4 w-full h-full flex flex-col bg-black">
                        <div className="flex border-b border-zinc-800 mb-3 text-xs sm:text-sm font-semibold">
                            <button
                                onClick={() => setCurrentTab('discover')}
                                className={`flex-1 py-2 text-center border-b-2 ${
                                    currentTab === 'discover'
                                        ? 'border-white text-white'
                                        : 'border-transparent text-zinc-500'
                                }`}
                            >
                                Celebrities
                            </button>
                            <button
                                onClick={() => setCurrentTab('followers')}
                                className={`flex-1 py-2 text-center border-b-2 ${
                                    currentTab === 'followers'
                                        ? 'border-white text-white'
                                        : 'border-transparent text-zinc-500'
                                }`}
                            >
                                Followers ({formatNumber(mainFollowers)})
                            </button>
                            <button
                                onClick={() => setCurrentTab('following')}
                                className={`flex-1 py-2 text-center border-b-2 ${
                                    currentTab === 'following'
                                        ? 'border-white text-white'
                                        : 'border-transparent text-zinc-500'
                                }`}
                            >
                                Following ({formatNumber((activeArtistData.instagramFollowing || []).length)})
                            </button>
                        </div>

                        <div className="mb-3 relative">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search celebrities..."
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                            />
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2 pr-1 hide-scrollbar">
                            {(() => {
                                const npcFollowersList = activeArtistData.instagramNpcFollowers || [];
                                const userFollowingList = activeArtistData.instagramFollowing || [];

                                let targetList: string[] = [];
                                if (currentTab === 'followers') {
                                    targetList = npcFollowersList;
                                } else if (currentTab === 'following') {
                                    targetList = userFollowingList;
                                } else {
                                    targetList = NPC_ARTIST_NAMES.map((name) => getNpcDisplayName(name));
                                }

                                if (searchQuery.trim()) {
                                    targetList = targetList.filter((name) =>
                                        name.toLowerCase().includes(searchQuery.toLowerCase())
                                    );
                                }

                                if (targetList.length === 0) {
                                    return (
                                        <div className="text-center py-10 text-zinc-500 text-xs sm:text-sm px-4">
                                            {currentTab === 'followers'
                                                ? `You have ${formatNumber(mainFollowers)} total followers.`
                                                : currentTab === 'following'
                                                ? "You aren't following any celebrities yet."
                                                : 'No artists found.'}
                                        </div>
                                    );
                                }

                                return targetList.map((npcName) => {
                                    const isFollowedByNpc = npcFollowersList.includes(npcName);
                                    const isFollowingNpc = userFollowingList.includes(npcName);
                                    const img = getArtistImage(npcName);
                                    const handle = `@${npcName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

                                    return (
                                        <div
                                            key={npcName}
                                            className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800/80"
                                        >
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={img}
                                                    alt={npcName}
                                                    className="w-10 h-10 rounded-full object-cover border border-zinc-700"
                                                />
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-xs sm:text-sm text-white flex items-center gap-0.5">
                                                        {npcName} <VerifiedBadge />
                                                    </span>
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        <span className="text-[11px] text-zinc-400">{handle}</span>
                                                        {isFollowedByNpc && (
                                                            <span className="text-[9px] text-zinc-300 bg-zinc-800 px-1.5 py-0.5 rounded font-medium">
                                                                Follows you
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {isFollowingNpc ? (
                                                <button
                                                    onClick={() =>
                                                        dispatch({ type: 'UNFOLLOW_INSTAGRAM_NPC', payload: { npcName } })
                                                    }
                                                    className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs shrink-0"
                                                >
                                                    Following
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() =>
                                                        dispatch({ type: 'FOLLOW_INSTAGRAM_NPC', payload: { npcName } })
                                                    }
                                                    className="px-3 py-1.5 rounded-lg bg-[#0095F6] hover:bg-blue-600 text-white font-bold text-xs shrink-0"
                                                >
                                                    {isFollowedByNpc ? 'Follow Back' : 'Follow'}
                                                </button>
                                            )}
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Nav */}
            <div className="flex-shrink-0 w-full bg-black border-t border-zinc-900 z-30 px-6 py-3 flex justify-between items-center text-white pb-6">
                <button
                    onClick={() => {
                        setIsEditingProfile(false);
                        setCurrentTab('home');
                    }}
                    className={`hover:text-zinc-300 transition-colors ${
                        currentTab === 'home' ? 'text-white' : 'text-zinc-400'
                    }`}
                >
                    <HomeIcon className="w-7 h-7" />
                </button>
                <button
                    onClick={() => {
                        setIsEditingProfile(false);
                        setCurrentTab('discover');
                    }}
                    className={`hover:text-zinc-300 transition-colors ${
                        currentTab === 'discover' || currentTab === 'followers' || currentTab === 'following'
                            ? 'text-white'
                            : 'text-zinc-400'
                    }`}
                >
                    <svg aria-label="Search" fill="currentColor" height="24" viewBox="0 0 24 24" width="24">
                        <path d="M19 10.5A8.5 8.5 0 1 1 10.5 2a8.5 8.5 0 0 1 8.5 8.5Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="16.511" x2="22" y1="16.511" y2="22" />
                    </svg>
                </button>
                <button
                    onClick={() => {
                        setIsEditingProfile(false);
                        setCurrentTab('create');
                    }}
                    className={`hover:text-zinc-300 transition-colors ${
                        currentTab === 'create' ? 'text-white' : 'text-zinc-400'
                    }`}
                >
                    <PlusIcon className="w-7 h-7 border-[2.5px] border-current rounded-lg p-0.5" />
                </button>
                <button
                    onClick={() => {
                        setIsEditingProfile(false);
                        setCurrentTab('reels');
                    }}
                    className={`hover:text-zinc-300 transition-colors ${
                        currentTab === 'reels' ? 'text-white' : 'text-zinc-400'
                    }`}
                >
                    <svg aria-label="Reels" fill="currentColor" height="24" viewBox="0 0 24 24" width="24">
                        <line fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" x1="2.049" x2="21.95" y1="7.002" y2="7.002" />
                        <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="9.725" x2="13.764" y1="17.018" y2="17.018" />
                        <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="11.744" x2="11.744" y1="15" y2="19.036" />
                        <rect fill="none" height="20" rx="3.003" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" width="20" x="2" y="2" />
                    </svg>
                </button>
                <button
                    onClick={() => {
                        setIsEditingProfile(false);
                        setCurrentTab('profile');
                    }}
                    onDoubleClick={() => setShowAccountSwitcher(true)}
                    className={`rounded-full border overflow-hidden transition-colors ${
                        currentTab === 'profile' ? 'border-white' : 'border-transparent'
                    }`}
                >
                    <img src={userAvatar} className="w-7 h-7 object-cover" />
                </button>
            </div>

            {/* Modals */}
            {showAccountSwitcher && (
                <InstagramAccountSwitcherModal
                    mainAccount={{
                        username: mainUsername,
                        displayName: activeArtist.name,
                        avatar: activeArtist.image,
                        isPrivate: mainIsPrivate,
                        isVerified: mainIsVerified,
                        followers: mainFollowers,
                    }}
                    secondaryAccounts={secondaryAccounts}
                    activeAccountId={activeAccountIdParam}
                    onSelect={(accountId) =>
                        dispatch({ type: 'SWITCH_INSTAGRAM_ACCOUNT', payload: { accountId } })
                    }
                    onCreateNew={() => setShowCreateAccount(true)}
                    onClose={() => setShowAccountSwitcher(false)}
                />
            )}

            {showCreateAccount && (
                <InstagramCreateAccountModal
                    artistName={activeArtist.name}
                    artistImage={activeArtist.image}
                    businesses={activeArtistData.businesses || []}
                    onClose={() => setShowCreateAccount(false)}
                    onCreate={(payload) => dispatch({ type: 'CREATE_INSTAGRAM_ACCOUNT', payload })}
                />
            )}

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `,
                }}
            />
        </div>
    );
};

export default InstagramView;
