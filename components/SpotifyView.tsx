
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { storeUploadedImageInVault, storeUploadedVideoInVault } from '../db/db';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import DotsHorizontalIcon from './icons/DotsHorizontalIcon';
import ShuffleIcon from './icons/ShuffleIcon';
import TrianglePlayIcon from './icons/TrianglePlayIcon';
import MusicNoteIcon from './icons/MusicNoteIcon';
import SpotifyIcon from './icons/SpotifyIcon';
import UserIcon from './icons/UserIcon';
import VerifiedBadgeIcon from './icons/VerifiedBadgeIcon';
import type { Song, Release, GameDate, ArtistData, Artist, Group, SpotifyClip } from '../types';
import { NPC_ARTIST_NAMES, NPC_ARTIST_GENRES, getArtistImage, getNpcDisplayName } from '../constants';
import SpotifyDiscographyView from './SpotifyDiscographyView';
import SpotifyReleaseDetailView from './SpotifyReleaseDetailView';
import SpotifyPlaylistDetailView from './SpotifyPlaylistDetailView';
import { SpotifyPlaylistCover } from './SpotifyPlaylistCover';
import SpotifyNowPlayingView from './SpotifyNowPlayingView';

const formatSongDuration = (seconds?: number) => {
    if (!seconds) return '3:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const formatMonthlyListenersShort = (listeners: number) => {
    if (listeners >= 1_000_000) {
        return `${(listeners / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (listeners >= 1_000) {
        return `${(listeners / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    }
    return listeners.toLocaleString();
};

const GreenifyVerifiedSeal: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path
            d="M12.9861 1.55938C12.4418 1.01509 11.5582 1.01509 11.0139 1.55938L8.8524 3.72087C8.57143 4.00184 8.16434 4.12053 7.76672 4.03716L4.74312 3.4032C3.99201 3.24572 3.24572 3.99201 3.4032 4.74312L4.03716 7.76672C4.12053 8.16434 4.00184 8.57143 3.72087 8.8524L1.55938 11.0139C1.01509 11.5582 1.01509 12.4418 1.55938 12.9861L3.72087 15.1476C4.00184 15.4286 4.12053 15.8357 4.03716 16.2333L3.4032 19.2569C3.24572 20.008 3.99201 20.7543 4.74312 20.5968L7.76672 19.9628C8.16434 19.8795 8.57143 19.9982 8.8524 20.2791L11.0139 22.4406C11.5582 22.9849 12.4418 22.9849 12.9861 22.4406L15.1476 20.2791C15.4286 19.9982 15.8357 19.8795 16.2333 19.9628L19.2569 20.5968C20.008 20.7543 20.7543 20.008 20.5968 19.2569L19.9628 16.2333C19.8795 15.8357 19.9982 15.4286 20.2791 15.1476L22.4406 12.9861C22.9849 12.4418 22.9849 11.5582 22.4406 11.0139L20.2791 8.8524C19.9982 8.57143 19.8795 8.16434 19.9628 7.76672L20.5968 4.74312C20.7543 3.99201 20.008 3.24572 19.2569 3.4032L16.2333 4.03716C15.8357 4.12053 15.4286 4.00184 15.1476 3.72087L12.9861 1.55938Z"
            fill="#A6E3AE"
        />
        <path
            d="M10.65 15.05L7.35 11.75L8.75 10.35L10.65 12.25L15.45 7.45L16.85 8.85L10.65 15.05Z"
            fill="#142917"
        />
    </svg>
);

const RetroPopularityBar: React.FC<{
    song: Song;
    maxRecentPopularity: number;
}> = ({ song, maxRecentPopularity }) => {
    const songRecent = (song.lastWeekStreams && song.lastWeekStreams > 0) ? song.lastWeekStreams : (song.streams || 0);
    const popRatio = maxRecentPopularity > 0
        ? Math.max(0.08, Math.min(1, songRecent / maxRecentPopularity))
        : 0.15;
    const popPercent = Math.round(popRatio * 100);

    return (
        <div
            className="flex flex-col items-end sm:items-center shrink-0"
            title={`${popPercent}% recent popularity (${formatNumber(songRecent)} recent streams)`}
        >
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5 hidden sm:block">
                Popularity
            </span>
            <div className="flex items-center gap-[2px] p-1 bg-gray-100 border border-gray-200 rounded">
                {Array.from({ length: 10 }).map((_, i) => {
                    const threshold = (i + 1) / 10;
                    const isFilled = popRatio >= (threshold - 0.05);
                    return (
                        <div
                            key={i}
                            className={`w-1.5 sm:w-2 h-3.5 rounded-[1px] transition-colors ${
                                isFilled ? 'bg-zinc-800' : 'bg-gray-200'
                            }`}
                        />
                    );
                })}
            </div>
            <span className="text-[10px] text-gray-400 font-mono mt-0.5 sm:hidden">
                {popPercent}%
            </span>
        </div>
    );
};

const PopularSongItem: React.FC<{
    song: Song;
    index: number;
    hasMusicVideo?: boolean;
    onClick?: () => void;
    blurred?: boolean;
}> = ({ song, index, hasMusicVideo, onClick, blurred = false }) => {
    return (
        <div
            onClick={blurred ? undefined : onClick}
            className={`flex items-center gap-3.5 group py-2 px-1 -mx-1 rounded-md transition-colors ${
                blurred ? 'blur-[1.5px] opacity-65 select-none pointer-events-none' : 'cursor-pointer hover:bg-white/10'
            }`}
        >
            <div className="text-zinc-300 text-[14px] font-medium w-4 text-left shrink-0 tabular-nums">{index + 1}</div>
            <img src={song.coverArt} alt={song.title} className="w-12 h-12 rounded-[3px] object-cover shrink-0 bg-zinc-900" />
            <div className="flex-grow min-w-0">
                <p className="font-medium text-[15px] text-white truncate leading-snug">{song.title.replace(/ \(feat\. [^)]+\)/g, '')}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                    {song.explicit && <span className="text-[9px] w-3.5 h-3.5 bg-zinc-400 text-zinc-900 font-bold rounded-[2px] flex-shrink-0 flex items-center justify-center">E</span>}
                    {hasMusicVideo && (
                        <span className="flex items-center text-[12px] text-zinc-400 gap-1 flex-shrink-0">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-[15px] h-[15px]">
                                <rect width="18" height="14" x="3" y="5" rx="2.5" />
                                <path d="M10 9.5l4.5 2.5-4.5 2.5z" strokeLinejoin="round" />
                            </svg>
                            Video &bull;
                        </span>
                    )}
                    <p className="text-[13px] text-zinc-400 truncate tabular-nums">{song.streams.toLocaleString()}</p>
                </div>
            </div>
            <DotsHorizontalIcon className="w-5 h-5 text-zinc-400 shrink-0" />
        </div>
    );
};

const PopularReleaseItem: React.FC<{ release: Release; isLatest: boolean; onClick: () => void; }> = ({ release, isLatest, onClick }) => {
    const isSpotifyExclusive = release.isExclusive && (release.exclusiveTo === 'Spotify' || release.exclusivePlatforms?.includes('Spotify'));
    const cleanType = release.type.replace(' (Deluxe)', '');
    return (
        <button onClick={onClick} className="flex w-full text-left items-center gap-3.5 group cursor-pointer hover:bg-white/5 rounded-md p-1 -m-1 transition-colors">
            <img src={release.coverArt} alt={release.title} className="w-[72px] h-[72px] rounded-[4px] object-cover shrink-0 bg-zinc-900" />
            <div className="flex-grow min-w-0">
                {isLatest && (
                    <p className="text-[12px] font-semibold text-zinc-300 leading-tight mb-0.5">Latest release</p>
                )}
                <div className="flex items-center gap-2">
                    <p className="font-bold text-white text-[16px] leading-snug truncate">{release.title}</p>
                    {isSpotifyExclusive && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 uppercase tracking-wider shrink-0">
                            Exclusive
                        </span>
                    )}
                </div>
                <p className="text-[13px] text-zinc-400 mt-0.5">
                    {cleanType} • {release.releaseDate.year}
                </p>
            </div>
        </button>
    );
};

const UpcomingReleaseItem: React.FC<{ release: Release; releaseDate: GameDate; onClick: () => void; }> = ({ release, releaseDate, onClick }) => {
    return (
        <button onClick={onClick} className="flex w-full text-left items-center gap-3.5 group cursor-pointer hover:bg-white/5 rounded-md p-1 -m-1 transition-colors">
            <img src={release.coverArt} alt={release.title} className="w-[72px] h-[72px] rounded-[4px] object-cover shrink-0" />
            <div className="flex-grow min-w-0">
                <p className="font-bold text-white text-[16px] truncate">{release.title}</p>
                <p className="text-[13px] text-zinc-400 mt-0.5">
                    Coming Soon • W{releaseDate.week}, {releaseDate.year}
                </p>
            </div>
        </button>
    );
};

const formatPlaylistsList = (playlists: string[]) => {
    if (playlists.length === 0) return '';
    if (playlists.length === 1) return playlists[0];
    if (playlists.length === 2) return `${playlists[0]} and ${playlists[1]}`;
    return playlists.slice(0, -1).join(', ') + ', and ' + playlists[playlists.length - 1];
};

const TOP_100_LISTENERS = [
    131300000, 124500000, 114100000, 113400000, 110900000, 103500000, 102400000, 102200000, 94700000, 94200000,
    92100000, 91900000, 91100000, 88000000, 87500000, 83300000, 81000000, 79400000, 78300000, 78100000,
    76900000, 75800000, 74900000, 73800000, 72600000, 71800000, 70900000, 69800000, 68900000, 67800000,
    66900000, 66100000, 65400000, 64700000, 64000000, 63400000, 62800000, 62200000, 61600000, 61000000,
    60500000, 59900000, 59300000, 58800000, 58200000, 57700000, 57200000, 56700000, 56200000, 55700000,
    55200000, 54800000, 54300000, 53900000, 53500000, 53000000, 52600000, 52200000, 51800000, 51400000,
    51000000, 50600000, 50200000, 49800000, 49400000, 49000000, 48700000, 48300000, 47900000, 47500000,
    47100000, 46700000, 46300000, 45900000, 45500000, 45100000, 44700000, 44300000, 43900000, 43500000,
    43100000, 42700000, 42300000, 41900000, 41500000, 41100000, 40700000, 40300000, 39900000, 39500000,
    39100000, 38700000, 38300000, 37900000, 37500000, 37100000, 36700000, 36300000, 35900000, 35500000
];

const getSpotifyRank = (listeners: number) => {
    for (let i = 0; i < TOP_100_LISTENERS.length; i++) {
        if (listeners >= TOP_100_LISTENERS[i]) {
            return i + 1;
        }
    }
    if (listeners < 15000000) return null;
    const rank = 100 + Math.round(100 * (1 - (listeners - 15000000) / (35500000 - 15000000)));
    return Math.max(101, Math.min(200, rank));
};

const VerifiedModal: React.FC<{ isOpen: boolean; onClose: () => void; sinceYear: number; releasesCount: number; playlists: string[]; recentVenues: any[] }> = ({ isOpen, onClose, sinceYear, releasesCount, playlists, recentVenues }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 sm:items-center p-0 sm:p-4" onClick={onClose}>
            <div className="bg-zinc-900 w-full max-w-md sm:rounded-2xl rounded-t-2xl p-6 pb-12 sm:pb-6 relative" onClick={e => e.stopPropagation()}>
                <div className="w-10 h-1 bg-zinc-600 rounded-full mx-auto mb-6 sm:hidden"></div>
                <h2 className="text-base font-bold text-white text-center mb-6">Artist badges</h2>
                <div className="bg-zinc-800/50 rounded-xl p-4 mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <GreenifyVerifiedSeal className="w-4 h-4" />
                        <span className="font-bold text-white text-sm">Verified by Greenify</span>
                    </div>
                    <p className="text-sm text-zinc-300">
                        This artist has grown an active fanbase to be eligible for review and has met Greenify's criteria for profile authenticity.
                    </p>
                </div>
                <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-base font-bold text-white">Artist details</h3>
                    <span className="text-[10px] font-bold text-black bg-[#1ed760] px-1.5 py-0.5 rounded-sm">Beta</span>
                </div>
                <div className="space-y-6 mt-6">
                    <div className="flex gap-4">
                        <MusicNoteIcon className="w-6 h-6 text-zinc-400 shrink-0" />
                        <p className="text-sm text-zinc-300">Has released music since {sinceYear}, with {releasesCount} {releasesCount === 1 ? 'album, EP, single, or remix' : 'albums, EPs, singles, or remixes'} on Greenify globally.</p>
                    </div>
                    {playlists.length > 0 && (
                        <div className="flex gap-4">
                            <div className="w-6 h-6 shrink-0 flex items-center justify-center">
                                <SpotifyIcon className="w-5 h-5 text-zinc-400 grayscale opacity-80" />
                            </div>
                            <p className="text-sm text-zinc-300">Playlisted by Greenify's editors on {formatPlaylistsList(playlists)} in the past year.</p>
                        </div>
                    )}
                    {recentVenues.length > 0 && (
                        <div className="flex gap-4">
                            <svg className="w-6 h-6 text-zinc-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            <p className="text-sm text-zinc-300">
                                Most recent concerts listed on Greenify included {recentVenues.map(v => v.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.
                            </p>
                        </div>
                    )}
                    <div className="flex gap-4">
                        <UserIcon className="w-6 h-6 text-zinc-400 shrink-0" />
                        <p className="text-sm text-zinc-300">This artist has a claimed profile in Greenify for Artists.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AboutModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    artistData: ArtistData;
    artist: Artist | Group;
    onSave: (bio: string, images: string[], link: string) => void;
}> = ({ isOpen, onClose, artistData, artist, onSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [bio, setBio] = useState(artistData.aboutBio || '');
    const [link, setLink] = useState(artistData.aboutLink || '');
    const [images, setImages] = useState<string[]>(artistData.aboutImages || []);

    if (!isOpen) return null;

    const handleOpenEdit = () => {
        setBio(artistData.aboutBio || '');
        setLink(artistData.aboutLink || '');
        setImages(artistData.aboutImages || []);
        setIsEditing(true);
    };

    const handleSave = () => {
        onSave(bio, images, link.trim());
        setIsEditing(false);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
            <div className="bg-[#242424] w-full max-w-lg rounded-2xl flex flex-col max-h-[90vh] overflow-hidden relative" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 absolute top-0 inset-x-0 z-10 bg-gradient-to-b from-black/60 to-transparent">
                    <button
                        onClick={isEditing ? () => setIsEditing(false) : handleOpenEdit}
                        className="px-3 py-1.5 bg-black/55 hover:bg-black/75 rounded-full text-xs font-bold text-white backdrop-blur-md"
                    >
                        {isEditing ? 'Cancel' : 'Edit About'}
                    </button>
                    <button onClick={onClose} className="p-2 bg-black/55 hover:bg-black/75 rounded-full text-white backdrop-blur-md">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="overflow-y-auto w-full">
                    {isEditing ? (
                        <div className="p-6 pt-16 space-y-4">
                            <h3 className="text-xl font-bold text-white">Edit About</h3>
                            <div>
                                <label className="text-xs font-semibold text-zinc-400 block mb-1">Biography</label>
                                <textarea
                                    rows={4}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    placeholder="Write your artist bio..."
                                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 p-2.5 text-sm text-white focus:outline-none focus:border-[#1ed760]"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-zinc-400 block mb-1">Website / Link</label>
                                <input
                                    type="text"
                                    value={link}
                                    onChange={(e) => setLink(e.target.value)}
                                    placeholder="https://yourwebsite.com"
                                    className="w-full rounded-lg bg-zinc-900 border border-zinc-700 p-2.5 text-sm text-white focus:outline-none focus:border-[#1ed760]"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-zinc-400 block mb-1">About Photos (up to 2)</label>
                                <div className="flex gap-2">
                                    {images.map((img, i) => (
                                        <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden bg-zinc-800">
                                            <img src={img} className="w-full h-full object-cover" alt="" />
                                            <button
                                                type="button"
                                                onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                                                className="absolute top-1 right-1 bg-black/70 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                    {images.length < 2 && (
                                        <label className="w-20 h-20 rounded-lg border-2 border-dashed border-zinc-600 flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-400 cursor-pointer text-2xl">
                                            +
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        const url = await storeUploadedImageInVault(file, { maxWidth: 960, maxHeight: 960 });
                                                        setImages(prev => [...prev, url]);
                                                    }
                                                }}
                                            />
                                        </label>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={handleSave}
                                className="w-full py-2.5 rounded-full bg-[#1ed760] hover:bg-[#1fdf64] text-black font-bold text-sm"
                            >
                                Save About
                            </button>
                        </div>
                    ) : (
                        <>
                            {artistData.aboutImages && artistData.aboutImages.length > 0 ? (
                                <div className="flex overflow-x-auto snap-x hide-scrollbar">
                                    {artistData.aboutImages.map((img, i) => (
                                        <img key={i} src={img} className="w-full snap-start flex-shrink-0 object-cover aspect-square" alt="" />
                                    ))}
                                </div>
                            ) : (
                                <img src={artist.image} className="w-full object-cover aspect-square" alt={artist.name} />
                            )}

                            <div className="p-6">
                                {getSpotifyRank(artistData.monthlyListeners) !== null && (
                                    <div className="mb-4">
                                        <p className="text-4xl font-black text-white">#{getSpotifyRank(artistData.monthlyListeners)}</p>
                                        <p className="text-xs text-zinc-300 font-medium">in the world</p>
                                    </div>
                                )}
                                <p className="text-2xl font-black text-white">{artistData.monthlyListeners.toLocaleString()}</p>
                                <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mb-4">Monthly Listeners</p>

                                {artistData.aboutBio && (
                                    <p className="text-sm text-zinc-200 whitespace-pre-wrap mb-3">{artistData.aboutBio}</p>
                                )}
                                {artistData.aboutLink && (
                                    <p className="text-sm font-semibold text-white underline break-all mb-6">{artistData.aboutLink}</p>
                                )}

                                <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                                    <img src={artist.image} className="w-10 h-10 rounded-full object-cover" alt={artist.name} />
                                    <div>
                                        <p className="text-xs text-zinc-400">Posted by</p>
                                        <p className="font-bold text-sm text-white">{artist.name}</p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const SimilarArtistModal: React.FC<{
    artist: { name: string; genre: string; image: string } | null;
    onClose: () => void;
    playerGenre: string;
}> = ({ artist, onClose, playerGenre }) => {
    if (!artist) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#181818] border border-zinc-800 w-full max-w-xs sm:max-w-sm rounded-2xl overflow-hidden shadow-2xl relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 rounded-full text-white z-10 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <div className="relative aspect-square w-full bg-zinc-900">
                    <img src={artist.image} alt={artist.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-transparent"></div>
                </div>
                <div className="p-5 -mt-6 relative z-10 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-full text-green-400 text-[11px] font-bold uppercase tracking-wider mb-2">
                        <VerifiedBadgeIcon className="w-3.5 h-3.5 text-green-400" />
                        Verified {artist.genre} Artist
                    </div>
                    <h3 className="text-2xl font-black text-white">{artist.name}</h3>
                    <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                        Fans of your music also listen to {artist.name} because both of you represent the top tier of {playerGenre}.
                    </p>
                    <button onClick={onClose} className="mt-5 w-full py-2.5 bg-[#1ed760] hover:bg-[#1fdf64] text-black font-bold rounded-full transition-transform active:scale-95 text-sm">
                        Follow
                    </button>
                </div>
            </div>
        </div>
    );
};

const ClipCard: React.FC<{ clip: SpotifyClip; onClick: () => void; className?: string }> = ({ clip, onClick, className = '' }) => (
    <button
        onClick={onClick}
        className={`relative rounded-xl overflow-hidden bg-zinc-900 text-left group cursor-pointer ${className}`}
    >
        {clip.mediaType === 'video' ? (
            <video
                src={clip.mediaUrl}
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
            />
        ) : (
            <img
                src={clip.mediaUrl}
                alt={clip.caption || 'Artist clip'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
        )}
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
        {clip.caption && (
            <div className="absolute bottom-2.5 left-2.5 right-2.5 pointer-events-none">
                <p className="text-[12.5px] font-bold text-white leading-[1.22] line-clamp-3 drop-shadow">
                    {clip.caption}
                </p>
            </div>
        )}
    </button>
);

const ClipUploadModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onUpload: (clip: SpotifyClip) => void;
    date: GameDate;
}> = ({ isOpen, onClose, onUpload, date }) => {
    const [mediaUrl, setMediaUrl] = useState<string>('');
    const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
    const [duration, setDuration] = useState<number | undefined>(undefined);
    const [caption, setCaption] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [isProcessing, setIsProcessing] = useState<boolean>(false);

    if (!isOpen) return null;

    const resetAndClose = () => {
        setMediaUrl('');
        setMediaType('image');
        setDuration(undefined);
        setCaption('');
        setError('');
        setIsProcessing(false);
        onClose();
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setError('');
        setIsProcessing(true);

        try {
            if (file.type.startsWith('video/')) {
                const tempUrl = URL.createObjectURL(file);
                const videoDuration = await new Promise<number>((resolve, reject) => {
                    const vid = document.createElement('video');
                    vid.preload = 'metadata';
                    vid.onloadedmetadata = () => {
                        URL.revokeObjectURL(tempUrl);
                        resolve(vid.duration);
                    };
                    vid.onerror = () => {
                        URL.revokeObjectURL(tempUrl);
                        reject(new Error('Could not read video metadata.'));
                    };
                    vid.src = tempUrl;
                });

                if (videoDuration > 5.2) {
                    setError(`This video is ${videoDuration.toFixed(1)}s long. Clips can be up to 5 seconds long.`);
                    setIsProcessing(false);
                    e.target.value = '';
                    return;
                }

                const vaultUrl = await storeUploadedVideoInVault(file);
                setMediaUrl(vaultUrl);
                setMediaType('video');
                setDuration(Math.min(5, Math.round(videoDuration * 10) / 10));
            } else if (file.type.startsWith('image/')) {
                const vaultUrl = await storeUploadedImageInVault(file, { maxWidth: 960, maxHeight: 1440 });
                setMediaUrl(vaultUrl);
                setMediaType('image');
                setDuration(undefined);
            } else {
                setError('Please choose an image or a video file (up to 5 seconds).');
            }
        } catch {
            setError('Failed to process file. Try another image or MP4 clip.');
        } finally {
            setIsProcessing(false);
            e.target.value = '';
        }
    };

    const handleSave = () => {
        if (!mediaUrl) return;
        onUpload({
            id: `clip_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            mediaUrl,
            mediaType,
            caption: caption.trim(),
            createdAt: date,
            duration,
        });
        resetAndClose();
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={resetAndClose}>
            <div className="bg-[#1e1e1e] border border-zinc-800 w-full max-w-sm rounded-2xl p-5 space-y-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white">Upload Clip</h2>
                    <button onClick={resetAndClose} className="text-zinc-400 hover:text-white p-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <p className="text-xs text-zinc-400">
                    Upload a vertical image or a short looping video clip (up to 5 seconds).
                </p>

                {error && (
                    <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs rounded-lg p-2.5">
                        {error}
                    </div>
                )}

                {mediaUrl ? (
                    <div className="relative mx-auto w-44 aspect-[9/16] rounded-xl overflow-hidden bg-black">
                        {mediaType === 'video' ? (
                            <video src={mediaUrl} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                        ) : (
                            <img src={mediaUrl} alt="Clip preview" className="w-full h-full object-cover" />
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/85 to-transparent pointer-events-none" />
                        {caption && (
                            <p className="absolute bottom-2.5 left-2.5 right-2.5 text-xs font-bold text-white line-clamp-3 pointer-events-none">
                                {caption}
                            </p>
                        )}
                        <button
                            onClick={() => { setMediaUrl(''); setDuration(undefined); }}
                            className="absolute top-2 right-2 bg-black/70 text-white text-[11px] font-bold px-2 py-1 rounded-full hover:bg-black"
                        >
                            Change
                        </button>
                        {mediaType === 'video' && duration !== undefined && (
                            <span className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                {duration}s loop
                            </span>
                        )}
                    </div>
                ) : (
                    <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-zinc-700 rounded-xl hover:border-[#1ed760] hover:bg-white/5 cursor-pointer transition-colors text-center p-4">
                        <svg className="w-8 h-8 text-zinc-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L8 8m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                        </svg>
                        <span className="text-sm font-bold text-white">{isProcessing ? 'Processing...' : 'Select Image or Video'}</span>
                        <span className="text-[11px] text-zinc-400 mt-1">Image or MP4/MOV up to 5s</span>
                        <input
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={handleFileSelect}
                            disabled={isProcessing}
                        />
                    </label>
                )}

                <div>
                    <label className="text-xs font-semibold text-zinc-400 block mb-1">Caption</label>
                    <input
                        type="text"
                        maxLength={60}
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="'New album' out now 💚"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#1ed760]"
                    />
                </div>

                <div className="flex gap-2.5">
                    <button onClick={resetAndClose} className="flex-1 py-2.5 rounded-full bg-zinc-800 text-white text-sm font-bold hover:bg-zinc-700">
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={!mediaUrl || isProcessing}
                        className="flex-1 py-2.5 rounded-full bg-[#1ed760] text-black text-sm font-bold hover:bg-[#1fdf64] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        Post Clip
                    </button>
                </div>
            </div>
        </div>
    );
};

const ClipViewerModal: React.FC<{
    clips: SpotifyClip[];
    initialIndex: number;
    artistName: string;
    artistImage: string;
    onClose: () => void;
    onDelete: (clipId: string) => void;
}> = ({ clips, initialIndex, artistName, artistImage, onClose, onDelete }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [muted, setMuted] = useState(false);
    const [paused, setPaused] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    const clip = clips[currentIndex];
    if (!clip) return null;

    const togglePlay = () => {
        if (clip.mediaType !== 'video' || !videoRef.current) return;
        if (videoRef.current.paused) {
            videoRef.current.play().catch(() => {});
            setPaused(false);
        } else {
            videoRef.current.pause();
            setPaused(true);
        }
    };

    const handleNext = () => {
        setPaused(false);
        setCurrentIndex((prev) => (prev + 1) % clips.length);
    };

    const handlePrev = () => {
        setPaused(false);
        setCurrentIndex((prev) => (prev - 1 + clips.length) % clips.length);
    };

    return (
        <div className="fixed inset-0 z-[120] bg-black flex items-center justify-center" onClick={onClose}>
            <div className="relative w-full h-full max-w-md max-h-[100dvh] bg-black overflow-hidden" onClick={e => e.stopPropagation()}>
                {clip.mediaType === 'video' ? (
                    <video
                        ref={videoRef}
                        key={clip.id}
                        src={clip.mediaUrl}
                        className="w-full h-full object-cover cursor-pointer"
                        autoPlay
                        loop
                        muted={muted}
                        playsInline
                        onClick={togglePlay}
                    />
                ) : (
                    <img src={clip.mediaUrl} alt={clip.caption} className="w-full h-full object-cover" />
                )}

                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/75 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/45 to-transparent pointer-events-none" />

                {/* Top Controls */}
                <div className="absolute top-10 inset-x-4 flex items-center justify-between z-10">
                    <div className="flex items-center gap-2.5">
                        <img src={artistImage} alt={artistName} className="w-8 h-8 rounded-full object-cover border border-white/20" />
                        <span className="font-bold text-sm text-white drop-shadow">{artistName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {clip.mediaType === 'video' && (
                            <button
                                onClick={() => setMuted(!muted)}
                                className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white"
                                aria-label={muted ? 'Unmute' : 'Mute'}
                            >
                                {muted ? (
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                                    </svg>
                                ) : (
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                    </svg>
                                )}
                            </button>
                        )}
                        <button
                            onClick={() => {
                                onDelete(clip.id);
                                if (clips.length <= 1) onClose();
                                else setCurrentIndex((prev) => Math.max(0, prev - 1));
                            }}
                            className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-red-400 hover:bg-red-500/20"
                            aria-label="Delete clip"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                        <button
                            onClick={onClose}
                            className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white"
                            aria-label="Close"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>

                {/* Prev / Next arrows */}
                {clips.length > 1 && (
                    <>
                        <button onClick={handlePrev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center">
                            <ChevronLeftIcon className="w-5 h-5" />
                        </button>
                        <button onClick={handleNext} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center rotate-180">
                            <ChevronLeftIcon className="w-5 h-5" />
                        </button>
                    </>
                )}

                {paused && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-16 h-16 rounded-full bg-black/50 flex items-center justify-center">
                            <TrianglePlayIcon className="w-8 h-8 text-white ml-1" />
                        </div>
                    </div>
                )}

                {/* Bottom Caption */}
                <div className="absolute bottom-8 inset-x-5 z-10">
                    {clip.caption && (
                        <p className="text-lg font-bold text-white leading-snug drop-shadow">{clip.caption}</p>
                    )}
                    <div className="flex items-center justify-between mt-2 text-xs text-zinc-300">
                        <span>{clip.mediaType === 'video' ? `Looping clip${clip.duration ? ` • ${clip.duration}s` : ''}` : 'Photo clip'}</span>
                        {clips.length > 1 && <span>{currentIndex + 1} / {clips.length}</span>}
                    </div>
                </div>
            </div>
        </div>
    );
};

const ArtistPickEditorModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    releases: Release[];
    songs: Song[];
    currentPick: ArtistData['artistPick'];
    onSave: (pick: NonNullable<ArtistData['artistPick']>) => void;
}> = ({ isOpen, onClose, releases, songs, currentPick, onSave }) => {
    const [selectedItem, setSelectedItem] = useState<{ id: string; type: 'song' | 'release' } | null>(
        currentPick ? { id: currentPick.itemId, type: currentPick.itemType } : null
    );
    const [message, setMessage] = useState(currentPick?.message || '');
    const [bgImage, setBgImage] = useState(currentPick?.backgroundImage || '');

    useEffect(() => {
        if (isOpen) {
            setSelectedItem(currentPick ? { id: currentPick.itemId, type: currentPick.itemType } : null);
            setMessage(currentPick?.message || '');
            setBgImage(currentPick?.backgroundImage || '');
        }
    }, [isOpen, currentPick]);

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (!selectedItem) return;
        onSave({
            itemId: selectedItem.id,
            itemType: selectedItem.type,
            message: message.trim(),
            backgroundImage: bgImage || undefined,
        });
        onClose();
    };

    const items = [
        ...releases.map(r => ({ id: r.id, type: 'release' as const, title: r.title, sub: r.type.replace(' (Deluxe)', ''), coverArt: r.coverArt })),
        ...songs.filter(s => s.isReleased && !s.isTakenDown).slice(0, 15).map(s => ({ id: s.id, type: 'song' as const, title: s.title, sub: 'Single', coverArt: s.coverArt })),
    ];

    return (
        <div className="fixed inset-0 z-[115] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#202020] border border-zinc-800 rounded-2xl w-full max-w-md p-5 max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-white">{selectedItem ? 'Customize Artist Pick' : 'Choose Artist Pick'}</h2>
                    <button onClick={onClose} className="text-zinc-400 hover:text-white p-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {!selectedItem ? (
                    <div className="overflow-y-auto space-y-1.5 flex-1">
                        {items.map(item => (
                            <button
                                key={`${item.type}-${item.id}`}
                                onClick={() => setSelectedItem({ id: item.id, type: item.type })}
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 text-left"
                            >
                                <img src={item.coverArt} alt={item.title} className="w-12 h-12 rounded object-cover" />
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-white truncate">{item.title}</p>
                                    <p className="text-xs text-zinc-400">{item.sub}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4 overflow-y-auto">
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Message bubble text</label>
                            <input
                                type="text"
                                maxLength={45}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="e.g. My new album out now!"
                                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#1ed760]"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-zinc-400 block mb-1">Background Image</label>
                            {bgImage ? (
                                <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-black">
                                    <img src={bgImage} alt="Preview" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => setBgImage('')}
                                        className="absolute top-2 right-2 bg-black/75 text-white text-xs font-bold px-2.5 py-1 rounded-full"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ) : (
                                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-zinc-700 rounded-xl hover:border-[#1ed760] hover:bg-white/5 cursor-pointer text-xs font-semibold text-zinc-300">
                                    <span>+ Upload Background Image</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const url = await storeUploadedImageInVault(file, { maxWidth: 960, maxHeight: 960 });
                                                setBgImage(url);
                                            }
                                        }}
                                    />
                                </label>
                            )}
                        </div>
                        <div className="flex gap-2.5 pt-1">
                            <button onClick={() => setSelectedItem(null)} className="flex-1 py-2.5 rounded-full bg-zinc-800 text-white text-sm font-bold hover:bg-zinc-700">
                                Change Item
                            </button>
                            <button onClick={handleConfirm} className="flex-1 py-2.5 rounded-full bg-[#1ed760] text-black text-sm font-bold hover:bg-[#1fdf64]">
                                Save Pick
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const SpotifyView: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData, allPlayerArtists } = useGame();
    const [view, setView] = useState<'profile' | 'discography' | 'releaseDetail' | 'playlistDetail'>('profile');
    const [activeTab, setActiveTab] = useState<'music' | 'clips'>('music');
    const [releaseFilter, setReleaseFilter] = useState<'All' | 'Albums' | 'Singles' | 'EPs'>('All');
    const [isFollowing, setIsFollowing] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [selectedReleaseId, setSelectedReleaseId] = useState<string | null>(null);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
    const [history, setHistory] = useState<Array<'profile' | 'discography' | 'playlistDetail'>>(['profile']);
    const [isPopularExpanded, setIsPopularExpanded] = useState(false);
    const [showVerifiedModal, setShowVerifiedModal] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);
    const [showClipUploadModal, setShowClipUploadModal] = useState(false);
    const [activeClipIndex, setActiveClipIndex] = useState<number | null>(null);
    const [showArtistPickEditor, setShowArtistPickEditor] = useState(false);
    const [selectedSimilarArtist, setSelectedSimilarArtist] = useState<{ name: string; genre: string; image: string } | null>(null);
    const [nowPlayingSongIndex, setNowPlayingSongIndex] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const monthlyListeners = activeArtistData?.monthlyListeners ?? 0;
    const songs = activeArtistData?.songs || [];
    const releases = activeArtistData?.releases || [];
    const artistPick = activeArtistData?.artistPick;
    const spotifyClips = activeArtistData?.spotifyClips || [];
    const labelSubmissions = activeArtistData?.labelSubmissions;
    const { date } = gameState;

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && activeArtist) {
            const file = e.target.files[0];
            const artistId = activeArtist.id;
            storeUploadedImageInVault(file, { maxWidth: 960, maxHeight: 960 })
                .then((newImage) => {
                    dispatch({ type: 'UPDATE_ARTIST_IMAGE', payload: { artistId, newImage } });
                })
                .catch(() => {});
        }
        if (e.target) e.target.value = '';
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const allSongs = useMemo(() => {
        const playerFeatureSongs: Song[] = [];
        const activeArtistName = activeArtist?.name;
        if (activeArtistName) {
            Object.entries(gameState.artistsData).forEach(([artistId, data]) => {
                if (artistId === activeArtist?.id) return;
                data.songs.forEach(song => {
                    if (song.isReleased && !song.isTakenDown && (song.collaboration?.artistName === activeArtistName || (song.features && song.features.includes(activeArtistName)))) {
                        playerFeatureSongs.push(song);
                    }
                });
            });
        }
        return [...songs, ...playerFeatureSongs];
    }, [songs, activeArtist, gameState.artistsData]);

    const streamingSongs = useMemo(() => {
        return allSongs
            .filter(s => {
                if (!s.isReleased || s.isTakenDown || s.isAvailableOnStreaming === false) return false;
                if (s.isFeatureToNpc) return true;
                const rel = releases.find(r => r.id === s.releaseId);
                if (s.isExclusive && s.exclusiveTo && s.exclusiveTo !== 'Spotify' && !s.exclusivePlatforms?.includes('Spotify')) return false;
                if (rel?.isExclusive && rel.exclusiveTo && rel.exclusiveTo !== 'Spotify' && !rel.exclusivePlatforms?.includes('Spotify')) return false;
                return true;
            })
            .sort((a, b) => (b.lastWeekStreams || 0) - (a.lastWeekStreams || 0));
    }, [allSongs, releases]);

    const is2008_2015 = date.year <= 2015;
    const is2016_2017 = date.year === 2016 || date.year === 2017;
    const is2018_Plus = date.year >= 2018;

    const top5Songs = useMemo(() => streamingSongs.slice(0, 5), [streamingSongs]);
    const topSongs = useMemo(() => streamingSongs.slice(0, 10), [streamingSongs]);
    const sixthBlurredSong = useMemo(() => streamingSongs.length > 5 ? streamingSongs[5] : null, [streamingSongs]);

    const maxRecentPopularity = useMemo(() => {
        if (top5Songs.length === 0) return 1;
        return Math.max(
            ...top5Songs.map(s => (s.lastWeekStreams && s.lastWeekStreams > 0 ? s.lastWeekStreams : s.streams || 1)),
            1
        );
    }, [top5Songs]);

    const popularSongsToShow = is2016_2017 ? top5Songs : (isPopularExpanded ? topSongs : top5Songs);

    const allAvailableReleases = useMemo(() => {
        const isFeature = (r: Release) => Boolean(r.isFeatureToNpc) || (r.type === 'Single' && r.songIds.some(id => songs.find(s => s.id === id)?.isFeatureToNpc));
        const isExclusiveToOther = (r: Release) => r.isExclusive && r.exclusiveTo && r.exclusiveTo !== 'Spotify' && !r.exclusivePlatforms?.includes('Spotify');
        const availableReleases = releases.filter(r => !r.isTakenDown && !r.soundtrackInfo && !isFeature(r) && !isExclusiveToOther(r) && r.songIds.some(id => songs.find(s => s.id === id)?.isAvailableOnStreaming === true));

        if (availableReleases.length === 0) return [];

        const releasesWithStreams = availableReleases.map(release => {
            const totalStreams = release.songIds.reduce((sum, songId) => {
                const song = songs.find(s => s.id === songId);
                return sum + (song?.streams || 0);
            }, 0);
            return { ...release, totalStreams };
        });

        const latestRelease = releasesWithStreams.reduce((latest, current) => {
            const latestDate = latest.releaseDate ? latest.releaseDate.year * 52 + latest.releaseDate.week : 0;
            const currentDate = current.releaseDate ? current.releaseDate.year * 52 + current.releaseDate.week : 0;
            return currentDate > latestDate ? current : latest;
        });

        const toTotalWeeks = (d: GameDate | undefined) => d ? d.year * 52 + d.week : 0;
        const isLatestRecent = (toTotalWeeks(date) - toTotalWeeks(latestRelease.releaseDate)) <= 26;

        const sorted = isLatestRecent
            ? [latestRelease, ...releasesWithStreams.filter(r => r.id !== latestRelease.id).sort((a, b) => b.totalStreams - a.totalStreams)]
            : [...releasesWithStreams].sort((a, b) => b.totalStreams - a.totalStreams);

        return sorted.map(r => ({ ...r, isLatest: isLatestRecent && r.id === latestRelease.id }));
    }, [releases, songs, date]);

    const filteredPopularReleases = useMemo(() => {
        const filtered = allAvailableReleases.filter(r => {
            if (releaseFilter === 'All') return true;
            if (releaseFilter === 'Albums') return r.type === 'Album' || r.type === 'Album (Deluxe)' || r.type === 'Compilation' || r.type === 'Live Album';
            if (releaseFilter === 'Singles') return r.type === 'Single';
            if (releaseFilter === 'EPs') return r.type === 'EP';
            return true;
        });
        return filtered.slice(0, 4);
    }, [allAvailableReleases, releaseFilter]);

    const latestCoverThumb = useMemo(() => {
        return allAvailableReleases[0]?.coverArt || top5Songs[0]?.coverArt || activeArtist?.image;
    }, [allAvailableReleases, top5Songs, activeArtist?.image]);

    const artistPickItem = useMemo(() => {
        if (!artistPick) return null;
        if (artistPick.itemType === 'song') {
            return songs.find(s => s.id === artistPick.itemId);
        }
        if (artistPick.itemType === 'release') {
            return releases.find(r => r.id === artistPick.itemId);
        }
        return null;
    }, [artistPick, songs, releases]);

    const upcomingReleases = useMemo(() => {
        if (!labelSubmissions) return [];
        const toTotalWeeks = (d: GameDate) => d.year * 52 + d.week;
        const nowTotalWeeks = toTotalWeeks(date);
        return labelSubmissions
            .filter(sub =>
                sub.status === 'scheduled' &&
                sub.hasCountdownPage &&
                sub.projectReleaseDate &&
                toTotalWeeks(sub.projectReleaseDate) > nowTotalWeeks
            )
            .map(sub => ({
                release: sub.release,
                releaseDate: sub.projectReleaseDate!
            }))
            .sort((a, b) => toTotalWeeks(a.releaseDate) - toTotalWeeks(b.releaseDate));
    }, [labelSubmissions, date]);

    const appearsOnPlaylists = useMemo(() => {
        const playlists = gameState.spotifyPlaylists || [];
        const name = activeArtist?.name;
        const id = activeArtist?.id;
        if (!name && !id) return [];
        return playlists.filter(p =>
            p.tracks.some(t => (id && t.artistId === id) || (name && t.artistName === name))
        ).map(p => {
            const track = p.tracks.find(t => (id && t.artistId === id) || (name && t.artistName === name));
            return { ...p, artistPosition: track?.position };
        });
    }, [gameState.spotifyPlaylists, activeArtist?.name, activeArtist?.id]);

    const isVerified = monthlyListeners >= 1000000 || appearsOnPlaylists.length > 0 || Boolean(activeArtistData?.isSpotifyVerified);
    const sinceYear = useMemo(() => releases.length > 0 ? Math.min(...releases.map(r => r.releaseDate.year)) : date.year, [releases, date.year]);
    const playlistsNames = useMemo(() => appearsOnPlaylists.map(p => p.name), [appearsOnPlaylists]);
    const recentVenues = useMemo(() => {
        const pastVenues: any[] = [];
        const reversedTours = [...(activeArtistData?.tours || [])].reverse();
        for (const tour of reversedTours) {
            const maxIdx = tour.status === 'finished' ? tour.venues.length : tour.currentVenueIndex;
            for (let i = maxIdx - 1; i >= 0; i--) {
                pastVenues.push(tour.venues[i]);
                if (pastVenues.length === 3) break;
            }
            if (pastVenues.length === 3) break;
        }
        return pastVenues;
    }, [activeArtistData?.tours]);

    const totalCareerStreams = useMemo(() => {
        if (!songs) return 0;
        return songs.reduce((sum, s) => sum + (s.streams || 0), 0);
    }, [songs]);

    const isFansAlsoLikeUnlocked = totalCareerStreams >= 1_000_000_000;

    const primaryGenre = useMemo(() => {
        if (!songs || songs.length === 0) return 'Pop';
        const genreStreams: Record<string, number> = {};
        songs.forEach(song => {
            const g = song.genre || 'Pop';
            genreStreams[g] = (genreStreams[g] || 0) + (song.streams || 1);
        });
        let topGenre = 'Pop';
        let maxStreams = -1;
        Object.entries(genreStreams).forEach(([g, count]) => {
            if (count > maxStreams) {
                maxStreams = count;
                topGenre = g;
            }
        });
        return topGenre;
    }, [songs]);

    const similarArtists = useMemo(() => {
        const activeName = (activeArtist?.name || '').toLowerCase();
        const matchingNpcs = NPC_ARTIST_NAMES.filter(name => {
            const display = getNpcDisplayName(name);
            if (display.toLowerCase() === activeName) return false;
            const g = NPC_ARTIST_GENRES[name] || 'Pop';
            return g.toLowerCase() === primaryGenre.toLowerCase();
        });
        const fallbackNpcs = NPC_ARTIST_NAMES.filter(name => {
            const display = getNpcDisplayName(name);
            return display.toLowerCase() !== activeName && !matchingNpcs.includes(name);
        });
        return [...matchingNpcs, ...fallbackNpcs].slice(0, 10).map(canonicalName => {
            const displayName = getNpcDisplayName(canonicalName);
            return {
                name: displayName,
                genre: NPC_ARTIST_GENRES[canonicalName] || primaryGenre,
                image: getArtistImage(displayName)
            };
        });
    }, [primaryGenre, activeArtist?.name]);

    if (!activeArtist || !activeArtistData) return null;

    const navigateTo = (newView: 'profile' | 'discography' | 'releaseDetail' | 'playlistDetail') => {
        if (newView !== view) {
            if (view !== 'releaseDetail' && view !== 'playlistDetail') {
                setHistory(prev => [...prev, view]);
            }
        }
        setView(newView);
    };

    const handleBack = () => {
        const previousView = history[history.length - 1] || 'profile';
        setHistory(prev => prev.slice(0, -1));
        setView(previousView);
    };

    const handleShowDiscography = () => navigateTo('discography');
    const handleShowReleaseDetail = (releaseId: string) => {
        setSelectedReleaseId(releaseId);
        navigateTo('releaseDetail');
    };
    const handleShowPlaylistDetail = (playlistId: string) => {
        setSelectedPlaylistId(playlistId);
        navigateTo('playlistDetail');
    };
    const handleShowCompilationDetail = (compilationId: string) => {
        dispatch({ type: 'SELECT_SOUNDTRACK', payload: compilationId });
    };

    if (view === 'discography') {
        return <SpotifyDiscographyView onBack={handleBack} onSelectRelease={handleShowReleaseDetail} onSelectCompilation={handleShowCompilationDetail} />;
    }
    if (view === 'releaseDetail' && selectedReleaseId) {
        return <SpotifyReleaseDetailView releaseId={selectedReleaseId} onBack={handleBack} />;
    }
    if (view === 'playlistDetail' && selectedPlaylistId) {
        return <SpotifyPlaylistDetailView playlistId={selectedPlaylistId} onBack={handleBack} />;
    }
    if (nowPlayingSongIndex !== null) {
        const currentActiveList = is2008_2015 ? top5Songs : popularSongsToShow;
        const targetSong = currentActiveList[nowPlayingSongIndex];
        const initialIdx = targetSong ? streamingSongs.findIndex(s => s.id === targetSong.id) : 0;
        return <SpotifyNowPlayingView songs={streamingSongs} initialSongIndex={initialIdx >= 0 ? initialIdx : 0} onBack={() => setNowPlayingSongIndex(null)} />;
    }

    if (is2008_2015) {
        return (
            <div className="bg-white text-zinc-900 h-full overflow-y-auto pb-24">
                <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                    <button
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors"
                        aria-label="Back to Game"
                    >
                        <ChevronLeftIcon className="w-4 h-4" />
                        <span>Back</span>
                    </button>
                    <div className="flex items-center gap-2">
                        <SpotifyIcon className="w-5 h-5 text-[#1db954]" />
                        <span className="font-bold text-gray-900 text-base tracking-tight">Greenify</span>
                    </div>
                    <div className="w-16"></div>
                </div>

                <div className="p-6 sm:p-8 border-b border-gray-200 bg-gradient-to-b from-gray-50 to-white">
                    <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center sm:items-end gap-6">
                        <div
                            className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-lg shadow-md overflow-hidden group cursor-pointer border border-gray-200 shrink-0 bg-gray-100"
                            onClick={triggerFileInput}
                            title="Click to change profile picture"
                        >
                            <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                            <img src={activeArtist.image} alt={activeArtist.name} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-semibold p-2 text-center">
                                <span>Change Photo</span>
                            </div>
                        </div>
                        <div className="flex flex-col items-center sm:items-start text-center sm:text-left flex-grow">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">Artist Profile</span>
                            <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight mb-3">{activeArtist.name}</h1>
                            <button className="px-5 py-1.5 border border-gray-300 hover:border-gray-900 rounded-full text-xs font-bold text-gray-800 transition-colors uppercase tracking-wider">
                                Following
                            </button>
                        </div>
                    </div>
                </div>

                <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900">Top 5 Tracks</h2>
                        <span className="text-xs text-gray-400 font-medium hidden sm:inline">Ranked by Recent Popularity</span>
                    </div>
                    {top5Songs.length > 0 ? (
                        <div className="space-y-1">
                            {top5Songs.map((song, index) => (
                                <div
                                    key={song.id}
                                    onClick={() => setNowPlayingSongIndex(index)}
                                    className="flex items-center gap-3 sm:gap-4 py-2.5 px-3 rounded-lg hover:bg-gray-50 group cursor-pointer transition-colors border-b border-gray-100 last:border-0"
                                >
                                    <span className="w-5 text-right font-bold text-sm text-gray-400 shrink-0">{index + 1}</span>
                                    <img src={song.coverArt} alt={song.title} className="w-10 h-10 rounded-sm object-cover shadow-sm shrink-0" />
                                    <div className="flex-grow min-w-0 pr-2">
                                        <p className="font-semibold text-gray-900 text-sm sm:text-base truncate group-hover:text-[#1db954] transition-colors">
                                            {song.title.replace(/ \(feat\. [^)]+\)/g, '')}
                                        </p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            {song.explicit && <span className="text-[10px] w-3.5 h-3.5 bg-gray-300 text-gray-800 font-bold rounded-sm flex-shrink-0 flex items-center justify-center">E</span>}
                                            <span className="text-xs text-gray-500 truncate">{song.primaryArtist || activeArtist.name}</span>
                                        </div>
                                    </div>
                                    <RetroPopularityBar song={song} maxRecentPopularity={maxRecentPopularity} />
                                    <span className="text-xs text-gray-400 font-mono w-10 text-right shrink-0 hidden sm:block">{formatSongDuration(song.duration)}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-12 text-center text-gray-400 text-sm">No tracks released on Greenify yet.</div>
                    )}
                </div>
            </div>
        );
    }

    const radioLeftImg = similarArtists[0]?.image || activeArtist.image;
    const radioRightImg = similarArtists[1]?.image || activeArtist.image;
    const radioNames = similarArtists.slice(0, 5).map(a => a.name).join(', ');
    const artistPickBg = artistPick?.backgroundImage || activeArtist.image || artistPickItem?.coverArt;
    const artistPickTypeLabel = artistPickItem && 'songIds' in artistPickItem
        ? artistPickItem.type.replace(' (Deluxe)', '')
        : 'Single';

    const tabBar = (
        <div className="flex items-center gap-6">
            <button
                onClick={() => setActiveTab('music')}
                className={`relative pb-2 text-[15px] font-bold transition-colors ${
                    activeTab === 'music' ? 'text-white' : 'text-[#a7a7a7] hover:text-white'
                }`}
            >
                Music
                {activeTab === 'music' && (
                    <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#1ed760] rounded-full" />
                )}
            </button>
            <button
                onClick={() => setActiveTab('clips')}
                className={`relative pb-2 text-[15px] font-bold transition-colors ${
                    activeTab === 'clips' ? 'text-white' : 'text-[#a7a7a7] hover:text-white'
                }`}
            >
                Clips
                {activeTab === 'clips' && (
                    <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#1ed760] rounded-full" />
                )}
            </button>
        </div>
    );

    return (
        <div
            className="bg-[#121212] text-white h-full overflow-y-auto pb-24 relative"
            onScroll={(e) => setIsScrolled(e.currentTarget.scrollTop > 250)}
        >
            {/* Sticky Scrolled Compact Header (zero-height wrapper avoids scroll jump) */}
            {is2018_Plus && (
                <div className="sticky top-0 z-30 h-0 overflow-visible pointer-events-none">
                    <div
                        className={`bg-[#121212]/95 backdrop-blur-md border-b border-white/5 px-4 pt-9 pb-0 transition-opacity duration-200 ${
                            isScrolled ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <button
                                onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                aria-label="Go back"
                            >
                                <ChevronLeftIcon className="w-5 h-5" />
                            </button>
                            <span className="font-bold text-[15px] text-white truncate max-w-[65%]">{activeArtist.name}</span>
                            <div className="w-9" />
                        </div>
                        {tabBar}
                    </div>
                </div>
            )}

            {/* Hero Banner Image (matches IMG_3132 & IMG_3138) */}
            <div className="relative h-[44vh] min-h-[370px] max-h-[450px] w-full group cursor-pointer" onClick={triggerFileInput}>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                <img src={activeArtist.image} alt={activeArtist.name} className="absolute inset-0 w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#121212] pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/35 to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span className="text-white font-bold text-sm bg-black/60 px-4 py-2 rounded-full">Change Photo</span>
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: 'CHANGE_VIEW', payload: 'game' }); }}
                    className="absolute top-10 left-4 w-9 h-9 bg-black/40 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center hover:bg-black/65 transition-colors z-10"
                    aria-label="Go back"
                >
                    <ChevronLeftIcon className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 left-4 right-4 z-10 pointer-events-none">
                    <h1
                        className="text-[42px] sm:text-5xl font-extrabold tracking-tight leading-[1.03] text-white"
                        style={{ textShadow: '0 2px 14px rgba(0,0,0,0.45)' }}
                    >
                        {activeArtist.name}
                    </h1>
                    {is2018_Plus && isVerified && (
                        <button
                            type="button"
                            className="flex items-center gap-1.5 mt-1.5 cursor-pointer pointer-events-auto hover:opacity-85 transition-opacity w-max"
                            onClick={(e) => { e.stopPropagation(); setShowVerifiedModal(true); }}
                        >
                            <GreenifyVerifiedSeal className="w-4 h-4 shrink-0" />
                            <span className="text-[12.5px] font-semibold text-white/95 drop-shadow">Verified by Greenify</span>
                        </button>
                    )}
                </div>
            </div>

            {is2018_Plus && (
                <VerifiedModal
                    isOpen={showVerifiedModal}
                    onClose={() => setShowVerifiedModal(false)}
                    sinceYear={sinceYear}
                    releasesCount={releases.length}
                    playlists={playlistsNames}
                    recentVenues={recentVenues}
                />
            )}

            {/* Main Content */}
            <div className="px-4 pt-2 pb-20 space-y-6">
                {/* Monthly Listeners + Action Row (matches IMG_3132 & IMG_3138) */}
                <div>
                    <p className="text-[#b3b3b3] text-[13px] font-medium">
                        {formatMonthlyListenersShort(monthlyListeners)} monthly listeners
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-3.5">
                            {/* Stacked thumbnail preview */}
                            {latestCoverThumb && (
                                <button
                                    onClick={() => streamingSongs.length > 0 && setNowPlayingSongIndex(0)}
                                    className="relative w-10 h-10 shrink-0 flex items-center"
                                    aria-label="Play latest"
                                >
                                    <span className="w-7 h-8 rounded-[4px] bg-zinc-700/80 border border-white/10 absolute right-0 top-1" />
                                    <span className="w-8 h-9 rounded-[4px] bg-zinc-600/80 border border-white/15 absolute right-1 top-0.5" />
                                    <img
                                        src={latestCoverThumb}
                                        alt=""
                                        className="w-8 h-10 rounded-[5px] object-cover relative z-10 border border-white/25 shadow-md"
                                    />
                                </button>
                            )}
                            <button
                                onClick={() => setIsFollowing(!isFollowing)}
                                className="px-5 py-1.5 border border-white/40 hover:border-white rounded-full text-[13px] font-bold text-white transition-colors"
                            >
                                {isFollowing ? 'Following' : 'Follow'}
                            </button>
                            <button className="p-1 text-zinc-300 hover:text-white" aria-label="More options">
                                <DotsHorizontalIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="flex items-center gap-4">
                            <button className="flex flex-col items-center gap-0.5 text-[#1ed760] hover:scale-105 transition-transform" aria-label="Shuffle">
                                <ShuffleIcon className="w-6 h-6 text-[#1ed760]" />
                                <span className="w-1 h-1 rounded-full bg-[#1ed760]" />
                            </button>
                            <button
                                onClick={() => streamingSongs.length > 0 && setNowPlayingSongIndex(0)}
                                className="bg-[#1ed760] hover:bg-[#1fdf64] rounded-full w-12 h-12 flex items-center justify-center shadow-lg shadow-green-500/20 active:scale-95 transition-transform"
                                aria-label="Play"
                            >
                                <TrianglePlayIcon className="w-6 h-6 text-black ml-0.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Music / Clips Underline Tabs */}
                {is2018_Plus && (
                    <div className="pt-0.5">
                        {tabBar}
                    </div>
                )}

                {/* ================= CLIPS TAB (IMG_3138) ================= */}
                {is2018_Plus && activeTab === 'clips' ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-[20px] font-bold text-white">Latest</h2>
                            <button
                                onClick={() => setShowClipUploadModal(true)}
                                className="px-3.5 py-1.5 rounded-full bg-[#1ed760] hover:bg-[#1fdf64] text-black text-[12px] font-bold transition-transform active:scale-95"
                            >
                                + Add clip
                            </button>
                        </div>

                        {spotifyClips.length > 0 ? (
                            <div className="grid grid-cols-3 gap-2.5">
                                {spotifyClips.map((clip, idx) => (
                                    <ClipCard
                                        key={clip.id}
                                        clip={clip}
                                        onClick={() => setActiveClipIndex(idx)}
                                        className="aspect-[9/16] w-full"
                                    />
                                ))}
                            </div>
                        ) : (
                            <button
                                onClick={() => setShowClipUploadModal(true)}
                                className="w-full py-12 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900/70 transition-colors flex flex-col items-center justify-center text-center px-4"
                            >
                                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mb-3 text-white text-2xl font-light">+</div>
                                <p className="font-bold text-white text-sm">Upload your first Clip</p>
                                <p className="text-xs text-zinc-400 mt-1">Share an image or up to 5-second looping video with fans.</p>
                            </button>
                        )}
                    </div>
                ) : (
                    /* ================= MUSIC TAB (IMG_3132 - IMG_3137) ================= */
                    <div className="space-y-8">
                        {/* Popular Songs (IMG_3132 & IMG_3133) */}
                        {popularSongsToShow.length > 0 && (
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-[20px] font-bold text-white">Popular</h2>
                                    {topSongs.length > 5 && (
                                        <button
                                            onClick={() => setIsPopularExpanded(!isPopularExpanded)}
                                            className="text-[12px] font-semibold text-zinc-300 hover:text-white"
                                        >
                                            {isPopularExpanded ? 'Show less' : 'Show all'}
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-0.5">
                                    {popularSongsToShow.map((song, index) => {
                                        const hasMusicVideo = activeArtistData.videos?.some(v => v.songId === song.id && v.type === 'Music Video');
                                        return (
                                            <PopularSongItem
                                                key={song.id}
                                                song={song}
                                                index={index}
                                                hasMusicVideo={hasMusicVideo}
                                                onClick={() => setNowPlayingSongIndex(index)}
                                            />
                                        );
                                    })}

                                    {/* 6th blurred song with overlapping "Show more" pill (matches IMG_3133) */}
                                    {!is2016_2017 && !isPopularExpanded && sixthBlurredSong && (
                                        <div className="relative overflow-hidden pb-3">
                                            <PopularSongItem
                                                song={sixthBlurredSong}
                                                index={5}
                                                blurred
                                            />
                                            <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-[#121212] via-[#121212]/45 to-transparent pointer-events-none" />
                                            <div className="absolute inset-x-0 bottom-0 flex justify-center pb-0.5 z-10">
                                                <button
                                                    onClick={() => setIsPopularExpanded(true)}
                                                    className="px-4 py-1.5 border border-white/30 bg-[#121212]/90 hover:border-white rounded-full text-[13px] font-bold text-white transition-colors"
                                                >
                                                    Show more
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {!is2016_2017 && isPopularExpanded && topSongs.length > 5 && (
                                    <div className="flex justify-center pt-2">
                                        <button
                                            onClick={() => setIsPopularExpanded(false)}
                                            className="px-4 py-1.5 border border-white/30 hover:border-white rounded-full text-[13px] font-bold text-white transition-colors"
                                        >
                                            Show less
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Artist Pick Card (matches IMG_3133) */}
                        {is2018_Plus && artistPickItem && (
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-[20px] font-bold text-white">Artist pick</h2>
                                    <button
                                        onClick={() => setShowArtistPickEditor(true)}
                                        className="text-[12px] font-semibold text-zinc-400 hover:text-white"
                                    >
                                        Edit
                                    </button>
                                </div>
                                <div
                                    onClick={() => handleShowReleaseDetail(artistPick.itemType === 'release' ? artistPick.itemId : (songs.find(s => s.id === artistPick.itemId)?.releaseId || ''))}
                                    className="relative w-full aspect-[4/3] max-h-[360px] rounded-lg overflow-hidden cursor-pointer group bg-zinc-900 shadow-xl"
                                >
                                    <img
                                        src={artistPickBg}
                                        alt={artistPickItem.title}
                                        className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20 pointer-events-none" />

                                    {/* Top-left white pill bubble */}
                                    <div className="absolute top-3.5 left-3.5 right-12 flex">
                                        <div className="bg-white text-black rounded-full pl-1 pr-3.5 py-1 inline-flex items-center gap-2 shadow-lg max-w-full">
                                            <img src={activeArtist.image} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
                                            <span className="text-[12.5px] font-bold truncate leading-tight">
                                                {artistPick.message || artistPickItem.title}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Bottom row: cover + title + subtitle + chevron */}
                                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-3">
                                        <div className="flex items-end gap-3 min-w-0">
                                            <img
                                                src={artistPickItem.coverArt}
                                                alt={artistPickItem.title}
                                                className="w-16 h-16 rounded-[5px] object-cover shadow-2xl shrink-0"
                                            />
                                            <div className="min-w-0 pb-0.5">
                                                <p className="font-bold text-white text-[15px] leading-snug truncate drop-shadow">
                                                    {artistPickItem.title}
                                                </p>
                                                <p className="text-[12.5px] text-zinc-200/85 font-medium truncate">
                                                    {artistPickTypeLabel} • New Release
                                                </p>
                                            </div>
                                        </div>
                                        <ChevronLeftIcon className="w-5 h-5 text-white/90 rotate-180 shrink-0 mb-2" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Popular Releases with Filter Pills (matches IMG_3134) */}
                        {allAvailableReleases.length > 0 && (
                            <div className="space-y-3.5">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-[20px] font-bold text-white">Popular Releases</h2>
                                    <button onClick={handleShowDiscography} className="text-[12px] font-semibold text-zinc-300 hover:text-white">
                                        Show all
                                    </button>
                                </div>

                                <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
                                    {(['All', 'Albums', 'Singles', 'EPs'] as const).map(chip => {
                                        const isActive = releaseFilter === chip;
                                        return (
                                            <button
                                                key={chip}
                                                onClick={() => setReleaseFilter(chip)}
                                                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold shrink-0 transition-colors ${
                                                    isActive
                                                        ? 'bg-[#1ed760] text-black'
                                                        : 'bg-[#2a2a2a] text-white hover:bg-[#3a3a3a]'
                                                }`}
                                            >
                                                {chip}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="space-y-3">
                                    {filteredPopularReleases.length > 0 ? (
                                        filteredPopularReleases.map(release => (
                                            <PopularReleaseItem
                                                key={release.id}
                                                release={release}
                                                isLatest={release.isLatest}
                                                onClick={() => handleShowReleaseDetail(release.id)}
                                            />
                                        ))
                                    ) : (
                                        <p className="text-sm text-zinc-400 py-3">No {releaseFilter.toLowerCase()} released yet.</p>
                                    )}
                                </div>

                                <div className="text-center pt-2">
                                    <button
                                        onClick={handleShowDiscography}
                                        className="px-5 py-2 border border-white/30 rounded-full text-[13px] font-bold text-white hover:border-white transition-colors"
                                    >
                                        See discography
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Upcoming Releases */}
                        {is2018_Plus && upcomingReleases.length > 0 && (
                            <div className="space-y-3.5">
                                <h2 className="text-[20px] font-bold text-white">Upcoming</h2>
                                <div className="space-y-3">
                                    {upcomingReleases.map(({ release, releaseDate }) => (
                                        <UpcomingReleaseItem
                                            key={release.id}
                                            release={release}
                                            releaseDate={releaseDate}
                                            onClick={() => {
                                                dispatch({ type: 'SELECT_RELEASE', payload: release.id });
                                                dispatch({ type: 'CHANGE_VIEW', payload: 'spotifyAlbumCountdown' });
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Featuring {Artist} (matches IMG_3135) */}
                        <div className="space-y-3.5">
                            <h2 className="text-[20px] font-bold text-white">Featuring {activeArtist.name}</h2>
                            <div className="flex overflow-x-auto gap-3.5 pb-1 -mx-4 px-4 hide-scrollbar snap-x">
                                {/* Card 1: THIS IS {Artist} */}
                                <button
                                    onClick={() => streamingSongs.length > 0 && setNowPlayingSongIndex(0)}
                                    className="w-[152px] shrink-0 text-left snap-start group"
                                >
                                    <div className="relative w-[152px] h-[152px] rounded-md overflow-hidden bg-white flex flex-col justify-between shadow-lg">
                                        <div className="absolute bottom-0 inset-x-0 h-[46%] bg-[#f7b2da]" />
                                        <div className="relative z-10 flex items-center justify-center pt-2 px-2">
                                            <div className="w-4 h-4 rounded-full bg-black flex items-center justify-center absolute left-2 top-2">
                                                <span className="w-2.5 h-2.5 rounded-full bg-white" />
                                            </div>
                                            <span className="text-[17px] font-black text-black tracking-tight leading-none">THIS IS</span>
                                        </div>
                                        <div className="relative z-10 flex justify-center -mt-1">
                                            <img src={activeArtist.image} alt={activeArtist.name} className="w-[96px] h-[96px] object-cover shadow-md" />
                                        </div>
                                        <p className="relative z-10 text-center text-[13px] font-extrabold text-black truncate px-2 pb-1.5 leading-none">
                                            {activeArtist.name}
                                        </p>
                                    </div>
                                    <p className="text-[12px] text-zinc-400 mt-2 leading-snug line-clamp-2">
                                        The essential tracks, all in one playlist.
                                    </p>
                                </button>

                                {/* Card 2: {Artist} Radio */}
                                <button
                                    onClick={() => streamingSongs.length > 0 && setNowPlayingSongIndex(0)}
                                    className="w-[152px] shrink-0 text-left snap-start group"
                                >
                                    <div className="relative w-[152px] h-[152px] rounded-md overflow-hidden bg-[#a5edb8] flex flex-col justify-between p-2.5 shadow-lg">
                                        <div className="flex items-center justify-between relative z-10">
                                            <div className="w-4 h-4 rounded-full bg-black flex items-center justify-center">
                                                <span className="w-2 h-2 rounded-full bg-[#a5edb8]" />
                                            </div>
                                            <span className="text-[11px] font-black tracking-wide text-black">RADIO</span>
                                        </div>
                                        <div className="relative flex items-center justify-center my-auto">
                                            <img src={radioLeftImg} alt="" className="w-12 h-12 rounded-full object-cover absolute left-0 opacity-95" />
                                            <img src={radioRightImg} alt="" className="w-12 h-12 rounded-full object-cover absolute right-0 opacity-95" />
                                            <img src={activeArtist.image} alt={activeArtist.name} className="w-[74px] h-[74px] rounded-full object-cover relative z-10 shadow-md" />
                                        </div>
                                        <p className="text-[15px] font-extrabold text-black truncate leading-none relative z-10">
                                            {activeArtist.name}
                                        </p>
                                    </div>
                                    <p className="text-[12px] text-zinc-400 mt-2 leading-snug line-clamp-2">
                                        {radioNames}
                                    </p>
                                </button>

                                {/* Editorial playlists this artist appears on */}
                                {appearsOnPlaylists.map(playlist => {
                                    let playlistCover = playlist.coverArt;
                                    let featuredArtistName = 'Various Artists';
                                    if (playlist.tracks && playlist.tracks.length > 0) {
                                        const topTrack = playlist.tracks[0];
                                        const isActivePlayerTop =
                                            Boolean(activeArtist) &&
                                            (topTrack.artistId === activeArtist?.id || topTrack.artistName === activeArtist?.name);
                                        if (isActivePlayerTop && activeArtist) {
                                            playlistCover = activeArtist.image || topTrack.coverArt || playlist.coverArt;
                                            featuredArtistName = activeArtist.name;
                                        } else {
                                            const topPlayerArtist = allPlayerArtists.find(
                                                a => a.id === topTrack.artistId || a.name === topTrack.artistName
                                            );
                                            if (topPlayerArtist) {
                                                playlistCover = topPlayerArtist.image || topTrack.coverArt || playlist.coverArt;
                                                featuredArtistName = topPlayerArtist.name;
                                            } else {
                                                playlistCover = getArtistImage(topTrack.artistName, topTrack.coverArt || playlist.coverArt);
                                                featuredArtistName = topTrack.artistName;
                                            }
                                        }
                                    }
                                    const featuredArtists = Array.from(new Set(playlist.tracks.map(t => t.artistName).filter(Boolean))).slice(0, 4).join(', ');
                                    return (
                                        <button
                                            key={playlist.id}
                                            onClick={() => handleShowPlaylistDetail(playlist.id)}
                                            className="w-[152px] shrink-0 text-left snap-start group"
                                        >
                                            <div className="relative w-[152px] h-[152px] rounded-md overflow-hidden shadow-lg">
                                                <SpotifyPlaylistCover
                                                    name={playlist.name}
                                                    imageUrl={playlistCover}
                                                    artistName={featuredArtistName}
                                                    playlistId={playlist.id}
                                                    size="small"
                                                />
                                            </div>
                                            <p className="text-[12px] text-zinc-400 mt-2 leading-snug line-clamp-2">
                                                {featuredArtists || `${formatNumber(playlist.followers)} saves`}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Clips from {Artist} (matches IMG_3135) */}
                        {is2018_Plus && (
                            <div className="space-y-3.5">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-[20px] font-bold text-white">Clips from {activeArtist.name}</h2>
                                    <button
                                        onClick={() => setActiveTab('clips')}
                                        className="text-[12px] font-semibold text-zinc-300 hover:text-white"
                                    >
                                        Show all
                                    </button>
                                </div>
                                <div className="flex overflow-x-auto gap-2.5 pb-1 -mx-4 px-4 hide-scrollbar snap-x">
                                    {spotifyClips.map((clip, idx) => (
                                        <ClipCard
                                            key={clip.id}
                                            clip={clip}
                                            onClick={() => setActiveClipIndex(idx)}
                                            className="w-[132px] h-[220px] shrink-0 snap-start"
                                        />
                                    ))}
                                    <button
                                        onClick={() => setShowClipUploadModal(true)}
                                        className="w-[132px] h-[220px] shrink-0 snap-start rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900 transition-colors flex flex-col items-center justify-center p-3 text-center"
                                    >
                                        <span className="text-2xl text-zinc-300 mb-1">+</span>
                                        <span className="text-xs font-bold text-white">Add clip</span>
                                        <span className="text-[10px] text-zinc-400 mt-0.5">Image or ≤5s video</span>
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Artist Playlists (matches IMG_3137) */}
                        <div className="space-y-3.5">
                            <h2 className="text-[20px] font-bold text-white">Artist Playlists</h2>
                            <div className="flex overflow-x-auto gap-3.5 pb-1 -mx-4 px-4 hide-scrollbar snap-x">
                                <button
                                    onClick={() => streamingSongs.length > 0 && setNowPlayingSongIndex(0)}
                                    className="w-[152px] shrink-0 text-left snap-start group"
                                >
                                    <div className="w-[152px] h-[152px] rounded-md overflow-hidden bg-zinc-900 shadow-lg">
                                        <img
                                            src={latestCoverThumb || activeArtist.image}
                                            alt={`${activeArtist.name} Complete Playlist`}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                    <p className="text-[13.5px] font-bold text-white mt-2 leading-snug line-clamp-2">
                                        {activeArtist.name} Complete Playlist
                                    </p>
                                    <p className="text-[11.5px] text-zinc-400 uppercase mt-0.5 truncate">
                                        {activeArtist.name}
                                    </p>
                                </button>

                                {(gameState.spotifyPlaylists || []).slice(0, 6).map(playlist => {
                                    let playlistCover = playlist.coverArt;
                                    let featuredArtistName = 'Various Artists';
                                    if (playlist.tracks && playlist.tracks.length > 0) {
                                        const topTrack = playlist.tracks[0];
                                        const isActivePlayerTop =
                                            Boolean(activeArtist) &&
                                            (topTrack.artistId === activeArtist?.id || topTrack.artistName === activeArtist?.name);
                                        if (isActivePlayerTop && activeArtist) {
                                            playlistCover = activeArtist.image || topTrack.coverArt || playlist.coverArt;
                                            featuredArtistName = activeArtist.name;
                                        } else {
                                            const topPlayerArtist = allPlayerArtists.find(
                                                a => a.id === topTrack.artistId || a.name === topTrack.artistName
                                            );
                                            if (topPlayerArtist) {
                                                playlistCover = topPlayerArtist.image || topTrack.coverArt || playlist.coverArt;
                                                featuredArtistName = topPlayerArtist.name;
                                            } else {
                                                playlistCover = getArtistImage(topTrack.artistName, topTrack.coverArt || playlist.coverArt);
                                                featuredArtistName = topTrack.artistName;
                                            }
                                        }
                                    }
                                    return (
                                        <button
                                            key={playlist.id}
                                            onClick={() => handleShowPlaylistDetail(playlist.id)}
                                            className="w-[152px] shrink-0 text-left snap-start group"
                                        >
                                            <div className="w-[152px] h-[152px] rounded-md overflow-hidden shadow-lg">
                                                <SpotifyPlaylistCover
                                                    name={playlist.name}
                                                    imageUrl={playlistCover}
                                                    artistName={featuredArtistName}
                                                    playlistId={playlist.id}
                                                    size="small"
                                                />
                                            </div>
                                            <p className="text-[13.5px] font-bold text-white mt-2 leading-snug truncate">
                                                {playlist.name}
                                            </p>
                                            <p className="text-[11.5px] text-zinc-400 uppercase mt-0.5 truncate">
                                                GREENIFY
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Fans Also Like (matches IMG_3137) */}
                        {is2018_Plus && (
                            <div className="space-y-3.5">
                                <h2 className="text-[20px] font-bold text-white">Fans Also Like</h2>
                                {isFansAlsoLikeUnlocked ? (
                                    <div className="flex overflow-x-auto gap-4 pb-1 -mx-4 px-4 hide-scrollbar snap-x">
                                        {similarArtists.map((artist, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedSimilarArtist(artist)}
                                                className="flex flex-col items-center group cursor-pointer shrink-0 w-[132px] snap-start"
                                            >
                                                <div className="w-[132px] h-[132px] rounded-full overflow-hidden bg-zinc-900 shadow-lg">
                                                    <img
                                                        src={artist.image}
                                                        alt={artist.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                </div>
                                                <p className="font-bold text-[13px] text-white text-center truncate w-full mt-2.5">
                                                    {artist.name}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="bg-[#1b1b1b] border border-zinc-800 rounded-2xl p-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="min-w-0">
                                                <p className="font-bold text-white text-sm">Unlocks at 1B Career Streams</p>
                                                <p className="text-xs text-zinc-400 mt-0.5">
                                                    {formatNumber(totalCareerStreams)} / 1.0B ({((totalCareerStreams / 1_000_000_000) * 100).toFixed(1)}%)
                                                </p>
                                            </div>
                                            <div className="w-28 bg-zinc-800 h-2 rounded-full overflow-hidden shrink-0">
                                                <div
                                                    className="bg-[#1ed760] h-full rounded-full transition-all duration-500"
                                                    style={{ width: `${Math.min(100, (totalCareerStreams / 1_000_000_000) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* About Card (matches IMG_3136) */}
                        {is2018_Plus && (
                            <div className="space-y-3.5">
                                <h2 className="text-[20px] font-bold text-white">About</h2>
                                <div
                                    className="bg-[#242424] rounded-2xl overflow-hidden cursor-pointer hover:bg-[#2c2c2c] transition-colors"
                                    onClick={() => setShowAboutModal(true)}
                                >
                                    <div className="w-full aspect-square max-h-[340px] bg-zinc-900 overflow-hidden">
                                        <img
                                            src={(activeArtistData.aboutImages && activeArtistData.aboutImages.length > 0) ? activeArtistData.aboutImages[0] : activeArtist.image}
                                            className="w-full h-full object-cover"
                                            alt={`${activeArtist.name} about`}
                                        />
                                    </div>
                                    <div className="p-5">
                                        <div className="flex justify-between items-center gap-3">
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <h3 className="text-[22px] font-extrabold text-white truncate">{activeArtist.name}</h3>
                                                {isVerified && <GreenifyVerifiedSeal className="w-[18px] h-[18px] shrink-0" />}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); setIsFollowing(!isFollowing); }}
                                                className="border border-white/35 hover:border-white rounded-full px-4 py-1 text-[13px] font-bold text-white shrink-0"
                                            >
                                                {isFollowing ? 'Following' : 'Follow'}
                                            </button>
                                        </div>
                                        <p className="text-[13px] text-zinc-300 mt-1">
                                            {formatMonthlyListenersShort(monthlyListeners)} monthly listeners
                                        </p>
                                        {getSpotifyRank(monthlyListeners) !== null && (
                                            <p className="text-[12px] text-zinc-400 font-semibold mt-1">
                                                #{getSpotifyRank(monthlyListeners)} in the world
                                            </p>
                                        )}
                                        {activeArtistData.aboutBio && (
                                            <p className="text-[14px] text-zinc-300 mt-3 whitespace-pre-wrap line-clamp-3 leading-snug">
                                                {activeArtistData.aboutBio}
                                            </p>
                                        )}
                                        {activeArtistData.aboutLink && (
                                            <p className="text-[13.5px] font-semibold text-white underline mt-1.5 truncate">
                                                {activeArtistData.aboutLink}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Modals */}
            {is2018_Plus && (
                <>
                    <AboutModal
                        isOpen={showAboutModal}
                        onClose={() => setShowAboutModal(false)}
                        artistData={activeArtistData}
                        artist={activeArtist}
                        onSave={(bio, images, link) => {
                            dispatch({
                                type: 'UPDATE_ABOUT_PROFILE',
                                payload: { bio, images, link },
                            });
                        }}
                    />

                    <SimilarArtistModal
                        artist={selectedSimilarArtist}
                        onClose={() => setSelectedSimilarArtist(null)}
                        playerGenre={primaryGenre}
                    />

                    <ClipUploadModal
                        isOpen={showClipUploadModal}
                        onClose={() => setShowClipUploadModal(false)}
                        date={date}
                        onUpload={(clip) => dispatch({ type: 'ADD_SPOTIFY_CLIP', payload: { clip } })}
                    />

                    {activeClipIndex !== null && spotifyClips.length > 0 && (
                        <ClipViewerModal
                            clips={spotifyClips}
                            initialIndex={activeClipIndex}
                            artistName={activeArtist.name}
                            artistImage={activeArtist.image}
                            onClose={() => setActiveClipIndex(null)}
                            onDelete={(clipId) => dispatch({ type: 'DELETE_SPOTIFY_CLIP', payload: { clipId } })}
                        />
                    )}

                    <ArtistPickEditorModal
                        isOpen={showArtistPickEditor}
                        onClose={() => setShowArtistPickEditor(false)}
                        releases={releases}
                        songs={songs}
                        currentPick={artistPick}
                        onSave={(pick) => dispatch({ type: 'SET_ARTIST_PICK', payload: pick })}
                    />
                </>
            )}
        </div>
    );
};

export default SpotifyView;
