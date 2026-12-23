import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useGame, getAppleMusicStreamRatio, DEFAULT_APPLE_MUSIC_EDITORIAL_PLAYLISTS, formatNumber } from '../context/GameContext';
import { LABELS, getArtistImage } from '../constants';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import StarIcon from './icons/StarIcon';
import DotsHorizontalIcon from './icons/DotsHorizontalIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import { Song, Release, Video, GameDate, Tour } from '../types';
import PlusIcon from './icons/PlusIcon';
import LosslessIcon from './icons/LosslessIcon';
import AppleMusicBrowseView from './AppleMusicBrowseView';
import { AppleMusicPlaylistCover, AppleMusicPlaylistDetailView } from './AppleMusicPlaylistDetailView';
import AppleMusicTopSongsDiscographyView from './AppleMusicTopSongsDiscographyView';

const formatDateShort = (gameDate: GameDate) => {
    const date = new Date(gameDate.year, 0, (gameDate.week - 1) * 7 + 1);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatDuration = (seconds?: number, seed?: string): string => {
    let total = seconds && seconds > 0 ? Math.round(seconds) : 0;
    if (!total && seed) {
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
        }
        total = 195 + (hash % 1620); // ~3:15 to ~30:15 for interviews/clips
    }
    if (!total) total = 245;
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const ExplicitBadge: React.FC = () => (
    <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[2px] bg-zinc-400/90 text-black text-[9px] font-black leading-none shrink-0">
        E
    </span>
);

const ShareIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);

const LiquidGlassBackButton: React.FC<{ onClick: () => void; label?: string }> = ({ onClick, label = 'Back' }) => (
    <button
        onClick={onClick}
        aria-label={label}
        className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white shadow-[0_6px_24px_rgba(0,0,0,0.35)] hover:bg-white/25 active:scale-95 transition-all shrink-0"
    >
        <ChevronLeftIcon className="w-6 h-6 -ml-0.5 text-white drop-shadow" />
    </button>
);

const ReleaseGridSubView: React.FC<{
    title: string;
    items: (Release | Video)[];
    isVideos?: boolean;
    onBack: () => void;
    onSelectRelease: (id: string) => void;
}> = ({ title, items, isVideos = false, onBack, onSelectRelease }) => {
    const { activeArtistData } = useGame();
    const bg = activeArtistData?.appleMusicBgColor || '#121212';

    return (
        <div style={{ backgroundColor: bg }} className="h-full flex flex-col text-white">
            <header className="sticky top-0 z-20 px-4 pt-6 pb-3 flex items-center justify-between bg-gradient-to-b from-black/70 via-black/40 to-transparent backdrop-blur-md">
                <LiquidGlassBackButton onClick={onBack} />
                <h1 className="text-[17px] font-bold tracking-tight text-white truncate px-3">{title}</h1>
                <div className="w-10 h-10 shrink-0" />
            </header>

            <div className="flex-1 overflow-y-auto px-4 pt-2 pb-28">
                <div className={`grid grid-cols-2 ${isVideos ? 'gap-x-3.5 gap-y-5' : 'gap-x-3.5 gap-y-5'}`}>
                    {items.map(item => {
                        let isExplicit = false;
                        if (isVideos && 'songId' in item && activeArtistData) {
                            isExplicit = activeArtistData.songs.find(s => s.id === item.songId)?.explicit ?? false;
                        } else if ('songIds' in item && activeArtistData) {
                            isExplicit = item.songIds.some(id => activeArtistData.songs.find(s => s.id === id)?.explicit);
                        }
                        const year = 'releaseDate' in item ? item.releaseDate.year : '';
                        const image = 'coverArt' in item ? item.coverArt : item.thumbnail;

                        return (
                            <button
                                key={item.id}
                                onClick={() => !isVideos && onSelectRelease(item.id)}
                                className="text-left group w-full"
                            >
                                <div className={`w-full overflow-hidden bg-zinc-900 shadow-lg ${isVideos ? 'aspect-video rounded-xl' : 'aspect-square rounded-xl'}`}>
                                    <img
                                        src={image}
                                        alt={item.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                </div>
                                <div className="mt-1.5 flex items-center gap-1 min-w-0">
                                    <span className="text-[14px] font-semibold text-white truncate">{item.title}</span>
                                    {isExplicit && <ExplicitBadge />}
                                </div>
                                <p className="text-[13px] text-zinc-400 leading-snug">{year}</p>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

interface PodcastRowItem {
    id: string;
    showName: string;
    episodeTitle: string;
    description: string;
    coverArt: string;
    explicit?: boolean;
    duration?: number;
}

const MoreToHearSubView: React.FC<{ items: PodcastRowItem[]; onBack: () => void }> = ({ items, onBack }) => {
    const { activeArtistData } = useGame();
    const bg = activeArtistData?.appleMusicBgColor || '#121212';

    return (
        <div style={{ backgroundColor: bg }} className="h-full flex flex-col text-white">
            <header className="sticky top-0 z-20 px-4 pt-6 pb-3 flex items-center justify-between bg-gradient-to-b from-black/70 via-black/40 to-transparent backdrop-blur-md">
                <LiquidGlassBackButton onClick={onBack} />
                <h1 className="text-[17px] font-bold tracking-tight text-white">More To Hear</h1>
                <div className="w-10 h-10 shrink-0" />
            </header>
            <div className="flex-1 overflow-y-auto px-4 pb-28 divide-y divide-white/10">
                {items.map(ep => (
                    <div key={ep.id} className="flex items-center gap-3.5 py-3.5">
                        <img src={ep.coverArt} alt={ep.episodeTitle} className="w-20 h-20 rounded-xl object-cover shrink-0 shadow-md bg-zinc-900" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-medium text-zinc-400 truncate">{ep.showName}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <p className="text-[15px] font-semibold text-white truncate">{ep.episodeTitle}</p>
                                {ep.explicit && <ExplicitBadge />}
                            </div>
                            <p className="text-[13px] text-zinc-400 line-clamp-2 mt-0.5 leading-snug">{ep.description}</p>
                        </div>
                        <button className="p-1.5 text-zinc-400 hover:text-white shrink-0">
                            <DotsHorizontalIcon className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AppleMusicReleaseDetailView: React.FC<{ releaseId: string; onBack: () => void; onSelectRelease: (id: string) => void }> = ({ releaseId, onBack, onSelectRelease }) => {
    const { activeArtist, activeArtistData, gameState } = useGame();
    const [isReviewExpanded, setIsReviewExpanded] = useState(false);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const [showMotionVideo, setShowMotionVideo] = useState(true);

    const { releases, songs, videos, labelSubmissions } = activeArtistData!;
    const release = releases.find(r => r.id === releaseId) || labelSubmissions.find(s => s.release.id === releaseId)?.release;
    const isUpcoming = labelSubmissions.some(s => s.release.id === releaseId);

    const otherVersions = useMemo(() => {
        if (!release) return [];
        if (release.type === 'Album') return releases.filter(r => r.standardEditionId === release.id);
        if (release.type === 'Album (Deluxe)' && release.standardEditionId) {
            const standard = releases.find(r => r.id === release.standardEditionId);
            return standard ? [standard] : [];
        }
        return [];
    }, [release, releases]);

    const relatedVideos = useMemo(() => {
        if (!release) return [];
        const songIds = new Set(release.songIds);
        return videos.filter(v => v.songId && songIds.has(v.songId) && v.type === 'Music Video');
    }, [release, videos]);

    const moreByArtist = useMemo(() => {
        if (!activeArtist || !release) return [];
        const otherReleases = releases.filter(r => r.id !== release.id && !r.isTakenDown);
        const albumsAndEPs = otherReleases.filter(r => r.type === 'Album' || r.type === 'Album (Deluxe)' || r.type === 'EP' || r.type === 'Compilation' || r.type === 'Live Album');
        const list = albumsAndEPs.length > 0 ? albumsAndEPs : otherReleases;
        return list.sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    }, [activeArtist, release, releases]);

    const featuredOnPlaylists = useMemo(() => {
        if (!activeArtist || !activeArtistData) return [];
        const userSongIds = new Set(activeArtistData.songs.map(s => s.id));
        const userArtistName = activeArtist.name.toLowerCase();
        const editorial = gameState.appleMusicEditorialPlaylists || DEFAULT_APPLE_MUSIC_EDITORIAL_PLAYLISTS;
        return editorial.filter(pl =>
            pl.tracks.some(t =>
                userSongIds.has(t.songId) ||
                t.artistId === activeArtist.id ||
                (t.artistName && t.artistName.toLowerCase() === userArtistName)
            )
        );
    }, [activeArtist, activeArtistData, gameState.appleMusicEditorialPlaylists]);

    if (!release || !activeArtist) {
        return (
            <div className="bg-black text-white h-full overflow-y-auto pb-24 p-4">
                <p>Release not found.</p>
                <button onClick={onBack} className="text-rose-400">Back</button>
            </div>
        );
    }

    const releaseSongs = release.songIds.map(id => songs.find(s => s.id === id)).filter((s): s is Song => !!s && s.isAvailableOnStreaming === true);
    const totalDuration = Math.round(releaseSongs.reduce((sum, s) => sum + s.duration, 0) / 60);
    const isSingle = release.type === 'Single';
    const singleSong = isSingle && !release.isWaterfall && releaseSongs.length === 1 ? releaseSongs[0] : null;

    const artistDisplay = (isSingle && singleSong && (singleSong.collaboration || (singleSong.features && singleSong.features.length > 0)))
        ? [activeArtist.name, ...(singleSong.features || []), ...(singleSong.collaboration ? [singleSong.collaboration.artistName] : [])].join(' & ')
        : activeArtist.name;

    const releaseTitle = (isSingle && singleSong && singleSong.collaboration)
        ? release.title.replace(new RegExp(` \\(feat\\. ${singleSong.collaboration.artistName}\\)`), '')
        : release.title;

    let distroString = '';
    if (release.releasingLabel) {
        const customLabel = activeArtistData?.customLabels?.find(l => l.id === release.releasingLabel!.id);
        if (customLabel) {
            if (customLabel.exclusiveLicenseId) {
                const major = LABELS.find(l => l.id === customLabel.exclusiveLicenseId);
                if (major) distroString = `Exclusive License to ${major.name}`;
            } else if (customLabel.dealWithMajorId) {
                const major = LABELS.find(l => l.id === customLabel.dealWithMajorId);
                if (major) distroString = `A ${major.name} Release`;
            }
        }
    }

    const pageBgColor = activeArtistData?.appleMusicBgColor || '#121212';
    const hasAnimatedCover = !!release.appleMusicAnimatedCoverUrl;

    return (
        <>
            {isReviewExpanded && release.review && (
                <div className="fixed inset-0 bg-black/95 z-50 p-5 flex flex-col">
                    <div className="flex justify-between items-center pb-4">
                        <h2 className="font-bold text-lg">{releaseTitle}</h2>
                        <button onClick={() => setIsReviewExpanded(false)} className="font-bold text-rose-400">Done</button>
                    </div>
                    <div className="flex-grow overflow-y-auto text-zinc-300 leading-relaxed text-base">
                        {release.review.text}
                    </div>
                </div>
            )}
            {isDescriptionExpanded && (
                <div className="fixed inset-0 bg-black/95 z-50 p-5 flex flex-col">
                    <div className="flex justify-between items-center pb-4">
                        <h2 className="font-bold text-lg">{releaseTitle}</h2>
                        <button onClick={() => setIsDescriptionExpanded(false)} className="font-bold text-rose-400">Done</button>
                    </div>
                    <div className="flex-grow overflow-y-auto text-zinc-300 leading-relaxed text-base">
                        {release.wikipediaSummary}
                    </div>
                </div>
            )}

            <div style={{ backgroundColor: pageBgColor }} className="text-white h-full overflow-y-auto pb-28 transition-colors">
                {(release.isAppleMusicExpandedCover && !isSingle) ? (
                    <div className="relative w-full aspect-square md:aspect-[4/3] overflow-hidden bg-black">
                        {hasAnimatedCover && showMotionVideo ? (
                            <video src={release.appleMusicAnimatedCoverUrl} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover" />
                        ) : (
                            <img src={release.coverArt} alt={releaseTitle} className="absolute inset-0 w-full h-full object-cover" />
                        )}
                        <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(to top, ${pageBgColor} 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.18) 100%)` }} />

                        <header className="absolute top-0 left-0 right-0 z-10 px-4 pt-6 flex justify-between items-center">
                            <LiquidGlassBackButton onClick={onBack} />
                            <div className="flex items-center gap-2">
                                {hasAnimatedCover && (
                                    <button
                                        onClick={() => setShowMotionVideo(!showMotionVideo)}
                                        className="bg-white/15 backdrop-blur-xl px-3 py-1.5 rounded-full text-[11px] font-bold text-white border border-white/20"
                                    >
                                        {showMotionVideo ? 'Motion' : 'Static'}
                                    </button>
                                )}
                                <div className="flex items-center bg-white/15 backdrop-blur-xl border border-white/20 rounded-full h-10 px-1">
                                    <button className="w-9 h-9 flex items-center justify-center text-white"><ShareIcon className="w-[18px] h-[18px]" /></button>
                                    <button className="w-9 h-9 flex items-center justify-center text-white"><DotsHorizontalIcon className="w-5 h-5" /></button>
                                </div>
                            </div>
                        </header>

                        <div className="absolute bottom-0 left-0 right-0 p-4 text-center pb-6">
                            {distroString && <p className="text-[11px] font-bold uppercase tracking-widest text-rose-400 mb-1.5">{distroString}</p>}
                            <h2 className="text-3xl font-black drop-shadow-lg tracking-tight px-2">{releaseTitle}</h2>
                            <p className="text-lg font-medium mt-0.5 text-white/90 drop-shadow">{artistDisplay}</p>
                            <p className="text-[11px] text-white/75 uppercase mt-2 flex items-center justify-center gap-2 font-medium flex-wrap">
                                <span>{releaseSongs[0]?.genre || 'Pop'}</span>
                                <span>•</span>
                                <span>{release.releaseDate.year}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <LosslessIcon className="w-4 h-4 fill-white" /> Lossless
                                </span>
                                {release.isExclusive && (release.exclusiveTo === 'Apple Music' || release.exclusivePlatforms?.includes('Apple Music')) && (
                                    <>
                                        <span>•</span>
                                        <span className="text-[#fa243c] font-bold">Peache Music Exclusive</span>
                                    </>
                                )}
                            </p>
                            <div className="flex gap-3.5 mt-5 justify-center items-center px-4">
                                <button className="bg-white/15 backdrop-blur-xl border border-white/15 rounded-full w-11 h-11 flex items-center justify-center text-white">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 3l4 4m0 0l-4 4m4-4H4m12 14l4-4m0 0l-4-4m4 4H4" />
                                    </svg>
                                </button>
                                <button className="bg-white hover:bg-zinc-200 transition-transform active:scale-95 rounded-full flex-1 max-w-[180px] py-2.5 flex items-center justify-center gap-2 shadow-xl">
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-black"><path d="M7 6v12l10-6z" /></svg>
                                    <span className="font-bold text-black text-base">Play</span>
                                </button>
                                <button className="bg-white/15 backdrop-blur-xl border border-white/15 rounded-full w-11 h-11 flex items-center justify-center text-white">
                                    <PlusIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <header className="sticky top-0 bg-black/50 backdrop-blur-xl z-10 px-4 pt-6 pb-3 flex justify-between items-center">
                            <LiquidGlassBackButton onClick={onBack} />
                            <h1 className="font-bold text-center truncate px-2 text-base">{releaseTitle}</h1>
                            <div className="flex items-center bg-white/15 backdrop-blur-xl border border-white/20 rounded-full h-10 px-1 shrink-0">
                                <button className="w-9 h-9 flex items-center justify-center text-white"><PlusIcon className="w-5 h-5" /></button>
                                <button className="w-9 h-9 flex items-center justify-center text-white"><DotsHorizontalIcon className="w-5 h-5" /></button>
                            </div>
                        </header>
                        <section className="text-center p-4">
                            {distroString && <p className="text-[10px] font-bold uppercase tracking-widest text-rose-400 mb-3">{distroString}</p>}
                            <div className="relative w-56 h-56 mx-auto rounded-2xl overflow-hidden shadow-2xl bg-black">
                                {hasAnimatedCover && showMotionVideo ? (
                                    <video src={release.appleMusicAnimatedCoverUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                                ) : (
                                    <img src={release.coverArt} className="w-full h-full object-cover" alt={releaseTitle} />
                                )}
                                {hasAnimatedCover && (
                                    <button
                                        onClick={() => setShowMotionVideo(!showMotionVideo)}
                                        className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-[10px] font-bold text-white px-2 py-0.5 rounded-full border border-white/20"
                                    >
                                        {showMotionVideo ? 'Motion' : 'Static'}
                                    </button>
                                )}
                            </div>
                            <h2 className="text-2xl font-bold mt-4">{releaseTitle}</h2>
                            <p className="text-lg text-rose-400 font-semibold">{artistDisplay}</p>
                            <p className="text-xs text-zinc-400 uppercase mt-1 flex items-center justify-center gap-2 flex-wrap">
                                <span>{releaseSongs[0]?.genre || 'Pop'}</span>
                                <span>•</span>
                                <span>{release.releaseDate.year}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <LosslessIcon className="w-4 h-4" /> Lossless
                                </span>
                            </p>
                            <div className="flex gap-3.5 mt-5 justify-center items-center px-4">
                                <button className="bg-white/15 backdrop-blur-xl border border-white/15 rounded-full w-11 h-11 flex items-center justify-center text-white">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 3l4 4m0 0l-4 4m4-4H4m12 14l4-4m0 0l-4-4m4 4H4" />
                                    </svg>
                                </button>
                                <button className="bg-white hover:bg-zinc-200 transition-transform active:scale-95 rounded-full flex-1 max-w-[180px] py-2.5 flex items-center justify-center gap-2 shadow-xl">
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-black"><path d="M7 6v12l10-6z" /></svg>
                                    <span className="font-bold text-black text-base">Play</span>
                                </button>
                                <button className="bg-white/15 backdrop-blur-xl border border-white/15 rounded-full w-11 h-11 flex items-center justify-center text-white">
                                    <PlusIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </section>
                    </>
                )}

                <main className="px-4 pt-2 pb-8 space-y-8">
                    {(release.review || release.wikipediaSummary) && (
                        <section className="text-[14px] text-zinc-300 leading-snug">
                            <p className="line-clamp-3">
                                {release.review ? release.review.text : release.wikipediaSummary}
                                <button onClick={() => release.review ? setIsReviewExpanded(true) : setIsDescriptionExpanded(true)} className="font-bold text-white ml-1">
                                    MORE
                                </button>
                            </p>
                            {release.review && <p className="text-zinc-400 text-xs mt-1.5">Fork n’ Pitch • {release.review.score.toFixed(1)}</p>}
                        </section>
                    )}

                    <section className="divide-y divide-white/10 border-t border-b border-white/10">
                        {releaseSongs.map((song, index) => {
                            const isRevealed = release.isTracklistRevealed || (isUpcoming && labelSubmissions.find(s => s.release.id === releaseId)?.singlesToRelease?.some(s => s.songId === song.id));
                            const songTitle = isUpcoming && !isRevealed ? `Track ${index + 1}` : song.title.replace(/\s*\(feat\..*\)/i, '');
                            const artistForSong = isUpcoming && !isRevealed ? null : (song.collaboration ? `${activeArtist.name} & ${song.collaboration.artistName}` : null);

                            return (
                                <div key={song.id} className="flex items-center gap-3 py-3">
                                    <span className="w-5 text-zinc-400 font-medium text-[15px] shrink-0 text-center">{index + 1}</span>
                                    <div className="flex-grow min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <p className="font-medium truncate text-white text-[15px]">{songTitle}</p>
                                            {song.explicit && <ExplicitBadge />}
                                        </div>
                                        {artistForSong && <p className="text-xs text-zinc-400 truncate mt-0.5">{artistForSong}</p>}
                                    </div>
                                    <button className="flex-shrink-0 p-1 text-zinc-400 hover:text-white"><DotsHorizontalIcon className="w-5 h-5" /></button>
                                </div>
                            );
                        })}
                    </section>

                    <section className="text-xs text-zinc-400 space-y-1">
                        <p>Peache Digital Master</p>
                        <p>{formatDateShort(release.releaseDate)}</p>
                        <p>{releaseSongs.length} {releaseSongs.length === 1 ? 'Song' : 'Songs'}, {totalDuration} Minutes</p>
                        <p>&copy; {release.releaseDate.year} {(() => {
                            if (release.rightsOwnerLabelId && release.rightsSoldPercent && release.rightsSoldPercent > 50) {
                                return LABELS.find(l => l.id === release.rightsOwnerLabelId)?.name || 'Unknown Label';
                            }
                            return release.releasingLabel ? release.releasingLabel.name : 'Independent';
                        })()}</p>
                    </section>

                    {otherVersions.length > 0 && <HorizontalSection title="Other Versions" items={otherVersions} onSelect={onSelectRelease} />}
                    {relatedVideos.length > 0 && <HorizontalSection title="Music Videos" items={relatedVideos} onSelect={() => {}} artistName={activeArtist.name} />}
                    {moreByArtist.length > 0 && <HorizontalSection title={`More By ${activeArtist.name}`} items={moreByArtist} onSelect={onSelectRelease} />}
                    {featuredOnPlaylists.length > 0 && (
                        <section>
                            <h2 className="text-[22px] font-bold flex items-center gap-1 mb-3">
                                <span>Featured On</span>
                                <ChevronRightIcon className="w-5 h-5 text-zinc-400" />
                            </h2>
                            <div className="flex gap-3.5 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                                {featuredOnPlaylists.map(pl => (
                                    <div key={pl.id} className="w-40 flex-shrink-0 text-left group">
                                        <div className="overflow-hidden rounded-xl bg-zinc-900">
                                            <img src={pl.coverArt} className="w-40 h-40 object-cover group-hover:scale-105 transition-transform duration-300" alt={pl.name} />
                                        </div>
                                        <p className="font-semibold truncate mt-1.5 text-white text-[14px]">{pl.name}</p>
                                        <p className="text-[12px] text-zinc-400 truncate">Peache Music Editorial</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </main>
            </div>
        </>
    );
};

const HorizontalSection: React.FC<{
    title: string;
    items: (Release | Video)[];
    onSelect: (id: string) => void;
    onSeeAll?: () => void;
    artistName?: string;
    showChevron?: boolean;
}> = ({ title, items, onSelect, onSeeAll, artistName, showChevron = true }) => {
    const { activeArtistData } = useGame();
    const isVideos = title === 'Music Videos';

    return (
        <section>
            <div className="flex justify-between items-center mb-2.5">
                <button
                    type="button"
                    onClick={onSeeAll}
                    disabled={!onSeeAll}
                    className={`flex items-center gap-0.5 text-left ${onSeeAll ? 'cursor-pointer hover:opacity-80 transition-opacity' : 'cursor-default'}`}
                >
                    <h2 className="text-[22px] font-bold tracking-tight text-white">{title}</h2>
                    {showChevron && onSeeAll && <ChevronRightIcon className="w-5 h-5 text-zinc-400 mt-0.5" />}
                </button>
            </div>
            <div className="flex gap-3.5 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
                {items.map(item => {
                    const containerWidth = isVideos ? 'w-[78vw] max-w-[320px]' : 'w-[42vw] max-w-[172px]';
                    const imageClass = isVideos ? 'w-full aspect-video rounded-xl object-cover shadow-lg' : 'w-full aspect-square rounded-xl object-cover shadow-lg';

                    let isExplicit = false;
                    if (isVideos && 'songId' in item && activeArtistData) {
                        isExplicit = activeArtistData.songs.find(s => s.id === (item as Video).songId)?.explicit ?? false;
                    } else if ('songIds' in item && activeArtistData) {
                        isExplicit = (item as Release).songIds.some(id => activeArtistData.songs.find(s => s.id === id)?.explicit);
                    }

                    return (
                        <button
                            key={item.id}
                            onClick={() => 'type' in item && !isVideos && onSelect(item.id)}
                            className={`${containerWidth} flex-shrink-0 text-left group`}
                        >
                            <div className="relative overflow-hidden rounded-xl bg-zinc-900">
                                <img
                                    src={'coverArt' in item ? item.coverArt : item.thumbnail}
                                    className={`${imageClass} group-hover:scale-105 transition-transform duration-300`}
                                    alt={item.title}
                                />
                            </div>
                            <div className="mt-1.5 flex items-center gap-1 min-w-0">
                                <span className={`text-[14px] font-medium truncate ${isVideos ? 'text-zinc-200' : 'text-white'}`}>{item.title}</span>
                                {isExplicit && <ExplicitBadge />}
                            </div>
                            <p className="text-[13px] text-zinc-400 leading-snug truncate">
                                {isVideos
                                    ? ('releaseDate' in item ? item.releaseDate.year : artistName)
                                    : ('releaseDate' in item ? item.releaseDate.year : '')}
                            </p>
                        </button>
                    );
                })}
            </div>
        </section>
    );
};

const AppleMusicView: React.FC = () => {
    const { dispatch, activeArtist, activeArtistData, gameState } = useGame();
    const [tab, setTab] = useState<'artist' | 'browse'>('artist');
    const [view, setView] = useState<
        | 'artistProfile'
        | 'releaseDetail'
        | 'topSongsDiscography'
        | 'albumsGrid'
        | 'singlesGrid'
        | 'videosGrid'
        | 'moreToHearAll'
    >('artistProfile');
    const [browseView, setBrowseView] = useState<'home' | 'topPlaylists' | 'topSongs' | 'topAlbums' | 'bestNewSongs' | 'topPreAdds' | 'playlistDetail'>('home');
    const [selectedReleaseId, setSelectedReleaseId] = useState<string | null>(null);
    const [selectedBrowsePlaylist, setSelectedBrowsePlaylist] = useState<string | null>(null);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
    const [isFavorited, setIsFavorited] = useState(false);
    const [showAboutModal, setShowAboutModal] = useState(false);
    const [showMenuSheet, setShowMenuSheet] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const concertsRef = useRef<HTMLDivElement>(null);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => {
            setToastMessage(prev => (prev === msg ? null : prev));
        }, 2200);
    };

    const handleSelectRelease = (id: string) => {
        setTab('artist');
        setSelectedReleaseId(id);
        setSelectedPlaylistId(null);
        setView('releaseDetail');
    };

    const handleBackToProfile = () => {
        setSelectedReleaseId(null);
        setSelectedPlaylistId(null);
        setView('artistProfile');
    };

    const pageBgColor = activeArtistData?.appleMusicBgColor || '#141414';
    const profileFont = activeArtistData?.appleMusicNameFont || 'ui-sans-serif, -apple-system, BlinkMacSystemFont, sans-serif';
    const profileVideoUrl = activeArtistData?.appleMusicProfileVideoUrl || '';
    const customLogoUrl = activeArtistData?.appleMusicLogoUrl || '';
    const [logoLoadFailed, setLogoLoadFailed] = useState(false);
    useEffect(() => {
        setLogoLoadFailed(false);
    }, [customLogoUrl]);
    const nameStyleKey = activeArtistData?.appleMusicNameStyle || 'normal';

    const styleClass =
        nameStyleKey === 'glow' ? 'drop-shadow-[0_0_15px_rgba(255,255,255,0.7)]' :
        nameStyleKey === 'neon_red' ? 'drop-shadow-[0_0_18px_rgba(250,36,60,0.85)] text-white' :
        nameStyleKey === 'neon_cyan' ? 'drop-shadow-[0_0_18px_rgba(56,189,248,0.85)] text-cyan-100' :
        nameStyleKey === 'spaced' ? 'tracking-[0.25em] uppercase' :
        nameStyleKey === 'shadow' ? 'drop-shadow-[0_10px_20px_rgba(0,0,0,0.95)]' :
        nameStyleKey === 'italic' ? 'italic' : '';

    // Active tours / upcoming concerts (kept accessible from menu sheet when on tour)
    const activeTours = activeArtistData?.tours ? activeArtistData.tours.filter((t: Tour) => t.status === 'active' || t.status === 'presale' || t.status === 'planning') : [];
    const upcomingConcerts = useMemo(() => {
        const list: { city: string; venueName: string; day: string; month: string; time: string }[] = [];
        activeTours.forEach(tour => {
            tour.venues.slice(0, 4).forEach((v, idx) => {
                list.push({
                    city: v.city || 'Los Angeles, CA',
                    venueName: v.name || 'SoFy Stadium',
                    day: String(12 + idx * 3),
                    month: 'AUG',
                    time: 'Sat • 7:00 PM',
                });
            });
        });
        return list;
    }, [activeTours]);

    // Similar artists from real NPCs in game world
    const similarArtists = useMemo(() => {
        const artistMap = new Map<string, { id: string; name: string; image: string }>();
        const currentName = activeArtist?.name || '';

        if (gameState?.npcs) {
            gameState.npcs.forEach(npc => {
                if (!npc.artist || npc.artist === currentName || artistMap.has(npc.artist)) return;
                artistMap.set(npc.artist, {
                    id: npc.id || npc.artist,
                    name: npc.artist,
                    image: getArtistImage(npc.artist, npc.coverArt),
                });
            });
        }
        if (gameState?.npcAlbums) {
            gameState.npcAlbums.forEach(album => {
                if (!album.artist || album.artist === currentName || artistMap.has(album.artist)) return;
                artistMap.set(album.artist, {
                    id: album.id || album.artist,
                    name: album.artist,
                    image: getArtistImage(album.artist, album.coverArt),
                });
            });
        }
        return Array.from(artistMap.values()).slice(0, 12);
    }, [gameState, activeArtist?.name]);

    // MORE TO HEAR = Podcasts (player-hosted episodes, guest appearances, accepted podcast pitches)
    const podcastItems = useMemo<PodcastRowItem[]>(() => {
        if (!activeArtist || !activeArtistData) return [];
        const items: PodcastRowItem[] = [];
        const seen = new Set<string>();
        const allPodcasts = gameState?.podcasts || [];

        allPodcasts.forEach(pod => {
            const cover = pod.coverArt || activeArtist.image || '';
            (pod.episodes || []).forEach(ep => {
                const isHost = !pod.isNpc;
                const isGuest =
                    ep.guestId === activeArtist.id ||
                    (ep.guestName && ep.guestName.toLowerCase() === activeArtist.name.toLowerCase()) ||
                    ep.title.toLowerCase().includes(activeArtist.name.toLowerCase());
                if (isHost || isGuest) {
                    const key = `${pod.id}_${ep.id}`;
                    if (seen.has(key)) return;
                    seen.add(key);
                    items.push({
                        id: key,
                        showName: pod.name,
                        episodeTitle: ep.title,
                        description: ep.description || pod.description || `${activeArtist.name} joins ${pod.host} for an exclusive conversation.`,
                        coverArt: cover,
                        explicit: false,
                        duration: ep.duration,
                    });
                }
            });
        });

        // Also include accepted podcast pitch offers so appearances always show in More To Hear
        (activeArtistData.podcastPitchOffers || [])
            .filter(o => o.status === 'accepted')
            .forEach(offer => {
                const pod = allPodcasts.find(p => p.id === offer.podcastId);
                const rel = activeArtistData.releases.find(r => r.id === offer.releaseIdToPromote);
                const key = `offer_${offer.id}`;
                if (seen.has(key)) return;
                seen.add(key);
                items.push({
                    id: key,
                    showName: pod?.name || 'Peache Music Radio',
                    episodeTitle: rel ? `${activeArtist.name}: Inside "${rel.title}"` : `${activeArtist.name} — Special Episode`,
                    description: rel
                        ? `The story behind "${rel.title}" and the creative journey into this era.`
                        : `An exclusive conversation with ${activeArtist.name}.`,
                    coverArt: rel?.coverArt || pod?.coverArt || activeArtist.image || '',
                });
            });

        return items;
    }, [gameState?.podcasts, activeArtist, activeArtistData]);

    // MORE TO SEE = Interviews & other promo activities (non-music-video, non-short videos + TV performances)
    const moreToSeeClips = useMemo(() => {
        if (!activeArtist || !activeArtistData) return [];
        const list: { id: string; title: string; thumbnail: string; duration: string }[] = [];
        const coveredVideoIds = new Set<string>();

        (activeArtistData.videos || [])
            .filter(v => v.type !== 'Music Video' && v.type !== 'Short')
            .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week))
            .forEach(v => {
                coveredVideoIds.add(v.id);
                list.push({
                    id: v.id,
                    title: v.title,
                    thumbnail: v.thumbnail || activeArtist.image || '',
                    duration: formatDuration(v.durationSeconds, v.id),
                });
            });

        (activeArtistData.tvPerformances || []).forEach(perf => {
            if (perf.videoId && coveredVideoIds.has(perf.videoId)) return;
            const song = activeArtistData.songs.find(s => s.id === perf.songId);
            list.push({
                id: `tv_${perf.id}`,
                title: song ? `${activeArtist.name} — ${song.title} (${perf.showName})` : `${activeArtist.name} on ${perf.showName}`,
                thumbnail: song?.coverArt || activeArtist.image || '',
                duration: formatDuration(song?.duration || 215, perf.id),
            });
        });

        return list;
    }, [activeArtist, activeArtistData]);

    // APPEARS ON = Features (songs/tracks where player is featured on another artist's project)
    const appearsOnTracks = useMemo(() => {
        const list: { id: string; title: string; coverArt: string; artistName: string }[] = [];
        const seen = new Set<string>();

        (activeArtistData?.songs ?? []).forEach(s => {
            if (s.isFeatureToNpc) {
                const key = s.id;
                if (seen.has(key)) return;
                seen.add(key);
                list.push({
                    id: s.id,
                    title: s.title,
                    coverArt: s.coverArt,
                    artistName: s.npcArtistName || s.primaryArtist || 'Featured Artist',
                });
            }
        });

        if (gameState?.npcs && activeArtist) {
            gameState.npcs.forEach(npc => {
                const isFeatured =
                    npc.features?.some(f => f.toLowerCase() === activeArtist.name.toLowerCase()) ||
                    npc.collaboration?.artistName?.toLowerCase() === activeArtist.name.toLowerCase();
                if (isFeatured && !seen.has(npc.id)) {
                    seen.add(npc.id);
                    list.push({
                        id: npc.id,
                        title: npc.title,
                        coverArt: npc.coverArt || getArtistImage(npc.artist),
                        artistName: npc.artist,
                    });
                }
            });
        }

        return list;
    }, [activeArtistData?.songs, gameState?.npcs, activeArtist?.name]);

    if (!activeArtist || !activeArtistData) {
        return (
            <div className="bg-[#141414] text-white h-full flex items-center justify-center">
                <p className="text-zinc-400">Loading Peache Music...</p>
            </div>
        );
    }

    const { songs, releases, videos } = activeArtistData;
    const isFeatureRelease = (r: Release) =>
        Boolean(r.isFeatureToNpc) || (r.type === 'Single' && r.songIds.some(id => songs.find(s => s.id === id)?.isFeatureToNpc));
    const isExclusiveToOther = (r: Release) =>
        r.isExclusive && r.exclusiveTo && r.exclusiveTo !== 'Apple Music' && !r.exclusivePlatforms?.includes('Apple Music');
    const availableReleases = releases.filter(
        r =>
            !r.isTakenDown &&
            !r.soundtrackInfo &&
            !isFeatureRelease(r) &&
            !isExclusiveToOther(r) &&
            r.songIds.some(id => songs.find(s => s.id === id)?.isAvailableOnStreaming === true)
    );

    const latestRelease =
        [...availableReleases]
            .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week))[0];

    const topSongs = [...songs]
        .filter(s => {
            if (!s.isReleased || s.isTakenDown || s.isAvailableOnStreaming === false) return false;
            const rel = releases.find(r => r.id === s.releaseId);
            if (s.isExclusive && s.exclusiveTo && s.exclusiveTo !== 'Apple Music' && !s.exclusivePlatforms?.includes('Apple Music')) return false;
            if (rel?.isExclusive && rel.exclusiveTo && rel.exclusiveTo !== 'Apple Music' && !rel.exclusivePlatforms?.includes('Apple Music')) return false;
            return true;
        })
        .sort((a, b) => {
            const aAm = a.appleMusicLastWeekStreams ?? Math.floor((a.lastWeekStreams || 0) * getAppleMusicStreamRatio(a.id));
            const bAm = b.appleMusicLastWeekStreams ?? Math.floor((b.lastWeekStreams || 0) * getAppleMusicStreamRatio(b.id));
            return bAm - aAm;
        })
        .slice(0, 5);

    const albums = availableReleases
        .filter(r => r.type === 'Album' || r.type === 'Album (Deluxe)' || r.type === 'Studio Album' || r.type === 'Deluxe' || r.type === 'Mixtape')
        .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    const singlesAndEps = availableReleases
        .filter(r => r.type === 'Single' || r.type === 'EP')
        .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    const musicVideos = videos
        .filter(v => v.type === 'Music Video')
        .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    const liveAlbums = availableReleases
        .filter(r => r.type === 'Live Album')
        .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    const compilations = availableReleases
        .filter(r => r.type === 'Compilation')
        .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week));
    const essentialAlbums = availableReleases
        .filter(r => r.isAppleMusicEssential)
        .sort((a, b) => (b.releaseDate.year * 52 + b.releaseDate.week) - (a.releaseDate.year * 52 + a.releaseDate.week))
        .slice(0, 3);

    const artistPlaylists = activeArtistData.appleMusicPlaylists || [];
    const totalAmStreams = songs.reduce(
        (sum, s) => sum + (s.appleMusicStreams ?? Math.floor((s.streams || 0) * getAppleMusicStreamRatio(s.id))),
        0
    );

    const renderArtistView = () => {
        if (selectedPlaylistId) {
            return (
                <AppleMusicPlaylistDetailView
                    playlistId={selectedPlaylistId}
                    onBack={() => setSelectedPlaylistId(null)}
                    onEditPlaylist={() => dispatch({ type: 'CHANGE_VIEW', payload: 'appleMusicForArtists' })}
                />
            );
        }
        if (view === 'releaseDetail' && selectedReleaseId) {
            return <AppleMusicReleaseDetailView releaseId={selectedReleaseId} onBack={handleBackToProfile} onSelectRelease={handleSelectRelease} />;
        }
        if (view === 'topSongsDiscography') {
            return <AppleMusicTopSongsDiscographyView onBack={handleBackToProfile} onSelectRelease={handleSelectRelease} />;
        }
        if (view === 'albumsGrid') {
            return <ReleaseGridSubView title="Albums" items={albums} onBack={handleBackToProfile} onSelectRelease={handleSelectRelease} />;
        }
        if (view === 'singlesGrid') {
            return <ReleaseGridSubView title="Singles & EPs" items={singlesAndEps} onBack={handleBackToProfile} onSelectRelease={handleSelectRelease} />;
        }
        if (view === 'videosGrid') {
            return <ReleaseGridSubView title="Music Videos" items={musicVideos} isVideos onBack={handleBackToProfile} onSelectRelease={handleSelectRelease} />;
        }
        if (view === 'moreToHearAll') {
            return <MoreToHearSubView items={podcastItems} onBack={handleBackToProfile} />;
        }

        const latestHasExplicit = latestRelease?.songIds.some(id => songs.find(s => s.id === id)?.explicit) ?? false;

        return (
            <div className="pb-28">
                {/* HERO HEADER (Matches Dua Lipa video & Ariana Grande IMG_3221) */}
                <div className="relative h-[54vh] min-h-[420px] max-h-[560px] overflow-hidden bg-black">
                    {profileVideoUrl ? (
                        <video
                            src={profileVideoUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="absolute inset-0 w-full h-full object-cover object-top"
                        />
                    ) : (
                        <img
                            src={activeArtist.image}
                            alt={activeArtist.name}
                            className="absolute inset-0 w-full h-full object-cover object-top"
                        />
                    )}

                    {/* Smooth bottom fade into artist background color */}
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            backgroundImage: `linear-gradient(to top, ${pageBgColor} 0%, ${pageBgColor}e6 14%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0.12) 72%, rgba(0,0,0,0.34) 100%)`,
                        }}
                    />

                    {/* Top Floating Liquid Glass Navigation Bar */}
                    <header className="absolute top-0 left-0 right-0 z-20 px-4 pt-6 flex justify-between items-center">
                        <LiquidGlassBackButton
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                            label="Exit Peache Music"
                        />
                        <div className="flex items-center bg-white/15 backdrop-blur-xl border border-white/20 rounded-full h-10 px-1 shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
                            <button
                                onClick={() => showToast(`Copied ${activeArtist.name} Peache Music link`)}
                                aria-label="Share"
                                className="w-10 h-9 flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors"
                            >
                                <ShareIcon className="w-[18px] h-[18px]" />
                            </button>
                            <button
                                onClick={() => setShowMenuSheet(true)}
                                aria-label="More options"
                                className="w-10 h-9 flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors"
                            >
                                <DotsHorizontalIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </header>

                    {/* Centered Logo / Name + Centered Controls [ i ] [ ▶ ] [ ☆ ] */}
                    <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-5 flex flex-col items-center text-center">
                        {customLogoUrl && !logoLoadFailed ? (
                            <img
                                src={customLogoUrl}
                                alt={activeArtist.name}
                                onError={() => setLogoLoadFailed(true)}
                                className="max-h-24 sm:max-h-28 max-w-[78%] w-auto object-contain mb-4 drop-shadow-[0_8px_22px_rgba(0,0,0,0.75)] select-none"
                            />
                        ) : (
                            <h1
                                style={{ fontFamily: profileFont }}
                                className={`text-4xl sm:text-5xl font-black tracking-tight text-white drop-shadow-2xl mb-4 ${styleClass}`}
                            >
                                {activeArtist.name}
                            </h1>
                        )}

                        <div className="flex items-center justify-center gap-5">
                            <button
                                onClick={() => setShowAboutModal(true)}
                                aria-label="About artist"
                                className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-xl border border-white/15 flex items-center justify-center text-white font-serif text-lg font-semibold hover:bg-white/25 active:scale-95 transition-all"
                            >
                                i
                            </button>
                            <button
                                onClick={() => topSongs[0] && showToast(`Playing ${topSongs[0].title}`)}
                                aria-label="Play top songs"
                                className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-black shadow-[0_8px_28px_rgba(0,0,0,0.45)] hover:scale-105 active:scale-95 transition-transform"
                            >
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7 translate-x-0.5">
                                    <path d="M7 6v12l10-6z" />
                                </svg>
                            </button>
                            <button
                                onClick={() => {
                                    setIsFavorited(prev => !prev);
                                    showToast(!isFavorited ? `Favorited ${activeArtist.name}` : `Removed from Favorites`);
                                }}
                                aria-label="Favorite artist"
                                className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-xl border border-white/15 flex items-center justify-center hover:bg-white/25 active:scale-95 transition-all"
                            >
                                <StarIcon className={`w-5 h-5 ${isFavorited ? 'text-white fill-white' : 'text-zinc-200'}`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* MAIN CONTENT (Exact order matching video & IMG_3221–IMG_3229) */}
                <main className="px-4 pt-2 space-y-8">
                    {/* LATEST RELEASE FROSTED CARD (IMG_3221) */}
                    {latestRelease && (
                        <section>
                            <button
                                onClick={() => handleSelectRelease(latestRelease.id)}
                                className="w-full text-left bg-white/[0.08] backdrop-blur-xl border border-white/[0.08] rounded-2xl p-3 flex items-center gap-3.5 shadow-lg hover:bg-white/[0.12] transition-colors group"
                            >
                                <img
                                    src={latestRelease.coverArt}
                                    alt={latestRelease.title}
                                    className="w-[74px] h-[74px] rounded-xl object-cover shrink-0 shadow-md group-hover:scale-[1.03] transition-transform"
                                />
                                <div className="flex-1 min-w-0">
                                    <p className="text-[12px] font-medium text-zinc-400">
                                        {formatDateShort(latestRelease.releaseDate)}
                                    </p>
                                    <h2 className="text-[15px] font-bold text-white leading-snug line-clamp-2 mt-0.5">
                                        <span>{latestRelease.title}</span>
                                        {latestHasExplicit && (
                                            <span className="inline-flex align-middle ml-1.5 -mt-0.5">
                                                <ExplicitBadge />
                                            </span>
                                        )}
                                    </h2>
                                    <p className="text-[12px] text-zinc-400 mt-0.5">
                                        {latestRelease.songIds.length} {latestRelease.songIds.length === 1 ? 'Song' : 'Songs'}
                                    </p>
                                </div>
                            </button>
                        </section>
                    )}

                    {/* 1. TOP SONGS > (IMG_3222) */}
                    {topSongs.length > 0 && (
                        <section>
                            <button
                                onClick={() => setView('topSongsDiscography')}
                                className="flex items-center gap-0.5 mb-2 group"
                            >
                                <h2 className="text-[22px] font-bold tracking-tight text-white">Top Songs</h2>
                                <ChevronRightIcon className="w-5 h-5 text-zinc-400 mt-0.5 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                            <div className="divide-y divide-white/10">
                                {topSongs.map(song => {
                                    const release = releases.find(r => r.id === song.releaseId);
                                    const songTitle = song.title.replace(/\s*\(feat\..*\)/i, '');
                                    const displayTitle = song.collaboration
                                        ? `${songTitle} (feat. ${song.collaboration.artistName})`
                                        : songTitle;
                                    const subTitle = release
                                        ? `${release.title}${release.type === 'Single' && !release.title.includes('Single') ? ' - Single' : release.type === 'EP' && !release.title.includes('EP') ? ' - EP' : ''} · ${release.releaseDate.year}`
                                        : `${activeArtist.name} · ${song.releaseDate?.year || gameState.date.year}`;

                                    return (
                                        <div
                                            key={song.id}
                                            onClick={() => release && handleSelectRelease(release.id)}
                                            className="flex items-center gap-3 py-2 hover:bg-white/[0.04] rounded-lg transition-colors cursor-pointer"
                                        >
                                            <img
                                                src={song.coverArt}
                                                alt={song.title}
                                                className="w-12 h-12 rounded-md object-cover shadow-sm shrink-0 bg-zinc-900"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    <p className="text-[15px] font-medium text-white truncate">{displayTitle}</p>
                                                    {song.explicit && <ExplicitBadge />}
                                                </div>
                                                <p className="text-[13px] text-zinc-400 truncate mt-0.5">{subTitle}</p>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    showToast(`${songTitle} • ${formatNumber(song.appleMusicStreams ?? Math.floor((song.streams || 0) * getAppleMusicStreamRatio(song.id)))} plays`);
                                                }}
                                                className="p-1.5 text-zinc-400 hover:text-white shrink-0"
                                            >
                                                <DotsHorizontalIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* 2. ESSENTIAL ALBUMS (IMG_3222 — open clean layout, no heavy outer card) */}
                    {essentialAlbums.length > 0 && (
                        <section>
                            <h2 className="text-[22px] font-bold tracking-tight text-white mb-3">Essential Albums</h2>
                            <div className="space-y-4">
                                {essentialAlbums.map(ea => {
                                    const hasExplicit = ea.songIds.some(id => songs.find(s => s.id === id)?.explicit);
                                    return (
                                        <button
                                            key={ea.id}
                                            onClick={() => handleSelectRelease(ea.id)}
                                            className="w-full text-left flex items-center gap-4 group"
                                        >
                                            <img
                                                src={ea.coverArt}
                                                alt={ea.title}
                                                className="w-28 h-28 rounded-xl object-cover shrink-0 shadow-xl group-hover:scale-[1.03] transition-transform"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <h3 className="text-[17px] font-semibold text-white truncate">{ea.title}</h3>
                                                    {hasExplicit && <ExplicitBadge />}
                                                </div>
                                                <p className="text-[13px] text-zinc-400 mt-1 leading-snug line-clamp-3">
                                                    {ea.appleMusicEssentialReview || `${activeArtist.name}'s defining record, capturing an unforgettable era in sound.`}
                                                </p>
                                            </div>
                                            <ChevronRightIcon className="w-5 h-5 text-zinc-500 group-hover:text-white shrink-0 transition-colors" />
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* 3. ALBUMS > (IMG_3223 + IMG_3224 2-col grid) */}
                    {albums.length > 0 && (
                        <HorizontalSection
                            title="Albums"
                            items={albums}
                            onSelect={handleSelectRelease}
                            onSeeAll={() => setView('albumsGrid')}
                        />
                    )}

                    {/* 4. SINGLES & EPs > (IMG_3223 + IMG_3225 2-col grid) */}
                    {singlesAndEps.length > 0 && (
                        <HorizontalSection
                            title="Singles & EPs"
                            items={singlesAndEps}
                            onSelect={handleSelectRelease}
                            onSeeAll={() => setView('singlesGrid')}
                        />
                    )}

                    {/* 5. MUSIC VIDEOS > (IMG_3226 + 2-col grid) */}
                    {musicVideos.length > 0 && (
                        <HorizontalSection
                            title="Music Videos"
                            items={musicVideos}
                            onSelect={() => {}}
                            onSeeAll={() => setView('videosGrid')}
                            artistName={activeArtist.name}
                        />
                    )}

                    {/* 6. ARTIST PLAYLISTS (IMG_3226) */}
                    {artistPlaylists.length > 0 && (
                        <section>
                            <h2 className="text-[22px] font-bold tracking-tight text-white mb-2.5">Artist Playlists</h2>
                            <div className="flex gap-3.5 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
                                {artistPlaylists.map(pl => (
                                    <button
                                        key={pl.id}
                                        onClick={() => setSelectedPlaylistId(pl.id)}
                                        className="w-[42vw] max-w-[172px] shrink-0 text-left group"
                                    >
                                        <AppleMusicPlaylistCover
                                            type={pl.type}
                                            badgeText={pl.badgeText}
                                            artistImage={activeArtist.image || ''}
                                            bannerColor={pl.bannerColor}
                                            customCoverUrl={pl.customCoverUrl}
                                            className="w-full aspect-square shadow-xl"
                                        />
                                        <h3 className="text-[14px] font-medium text-white truncate mt-1.5 leading-snug">
                                            {pl.title}
                                        </h3>
                                        <p className="text-[13px] text-zinc-400 truncate leading-snug">
                                            {(pl.curatorText || 'Peache Music Pop').replace(/Apple Music/g, 'Peache Music')}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* 7. LIVE ALBUMS (IMG_3227) */}
                    {liveAlbums.length > 0 && (
                        <HorizontalSection title="Live Albums" items={liveAlbums} onSelect={handleSelectRelease} showChevron={false} />
                    )}

                    {/* 8. COMPILATIONS (IMG_3227) */}
                    {compilations.length > 0 && (
                        <HorizontalSection title="Compilations" items={compilations} onSelect={handleSelectRelease} showChevron={false} />
                    )}

                    {/* 9. APPEARS ON — Features (IMG_3228) */}
                    {appearsOnTracks.length > 0 && (
                        <section>
                            <h2 className="text-[22px] font-bold tracking-tight text-white mb-2.5">Appears On</h2>
                            <div className="flex gap-3.5 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
                                {appearsOnTracks.map(track => (
                                    <div key={track.id} className="w-[42vw] max-w-[172px] shrink-0 text-left group">
                                        <div className="overflow-hidden rounded-xl bg-zinc-900 shadow-lg">
                                            <img
                                                src={track.coverArt}
                                                alt={track.title}
                                                className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                        <p className="text-[14px] font-medium text-white truncate mt-1.5">{track.title}</p>
                                        <p className="text-[13px] text-zinc-400 truncate leading-snug">{track.artistName}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* 10. MORE TO HEAR > — Podcasts (IMG_3228) */}
                    {podcastItems.length > 0 && (
                        <section>
                            <button
                                onClick={() => setView('moreToHearAll')}
                                className="flex items-center gap-0.5 mb-2 group"
                            >
                                <h2 className="text-[22px] font-bold tracking-tight text-white">More To Hear</h2>
                                <ChevronRightIcon className="w-5 h-5 text-zinc-400 mt-0.5 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                            <div className="divide-y divide-white/10">
                                {podcastItems.slice(0, 3).map(ep => (
                                    <div key={ep.id} className="flex items-center gap-3.5 py-3">
                                        <img
                                            src={ep.coverArt}
                                            alt={ep.episodeTitle}
                                            className="w-[88px] h-[88px] rounded-xl object-cover shrink-0 shadow-md bg-zinc-900"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[12px] font-medium text-zinc-400 truncate">{ep.showName}</p>
                                            <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                                                <p className="text-[15px] font-semibold text-white line-clamp-2 leading-tight">{ep.episodeTitle}</p>
                                                {ep.explicit && <ExplicitBadge />}
                                            </div>
                                            <p className="text-[13px] text-zinc-400 line-clamp-2 mt-0.5 leading-snug">{ep.description}</p>
                                        </div>
                                        <button
                                            onClick={() => showToast(`Playing "${ep.episodeTitle}"`)}
                                            className="p-1.5 text-zinc-400 hover:text-white shrink-0"
                                        >
                                            <DotsHorizontalIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* 11. MORE TO SEE — Interviews & Promo Activities (IMG_3229) */}
                    {moreToSeeClips.length > 0 && (
                        <section>
                            <h2 className="text-[22px] font-bold tracking-tight text-white mb-2.5">More To See</h2>
                            <div className="flex gap-3.5 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
                                {moreToSeeClips.map(clip => (
                                    <button
                                        key={clip.id}
                                        onClick={() => showToast(`Watching ${clip.title}`)}
                                        className="w-[46vw] max-w-[220px] shrink-0 text-left group"
                                    >
                                        <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-900 shadow-lg">
                                            <img
                                                src={clip.thumbnail}
                                                alt={clip.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                        <p className="text-[14px] font-medium text-white truncate mt-1.5">{clip.title}</p>
                                        <p className="text-[13px] text-zinc-400 leading-snug">{clip.duration}</p>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* 12. SIMILAR ARTISTS > (IMG_3229) */}
                    {similarArtists.length > 0 && (
                        <section>
                            <div className="flex items-center gap-0.5 mb-3">
                                <h2 className="text-[22px] font-bold tracking-tight text-white">Similar Artists</h2>
                                <ChevronRightIcon className="w-5 h-5 text-zinc-400 mt-0.5" />
                            </div>
                            <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                                {similarArtists.map(sa => (
                                    <div key={sa.id} className="w-[104px] shrink-0 text-center group">
                                        <div className="w-[104px] h-[104px] rounded-full overflow-hidden shadow-lg bg-zinc-900">
                                            <img
                                                src={sa.image}
                                                alt={sa.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                        <p className="text-[13px] font-medium text-white mt-2 leading-tight line-clamp-2">{sa.name}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Hidden anchor only used when user jumps to concerts from the ... menu */}
                    {upcomingConcerts.length > 0 && (
                        <section ref={concertsRef} className="pt-2 border-t border-white/10">
                            <h2 className="text-[18px] font-bold text-white mb-2.5">Upcoming Concerts</h2>
                            <div className="space-y-2.5">
                                {upcomingConcerts.map((c, idx) => (
                                    <div key={idx} className="bg-white/[0.06] border border-white/[0.08] rounded-2xl p-3 flex items-center gap-3">
                                        <div className="w-12 h-12 bg-black/60 rounded-xl flex flex-col items-center justify-center shrink-0">
                                            <span className="text-[9px] font-bold uppercase text-zinc-400">{c.month}</span>
                                            <span className="text-base font-black text-white leading-none">{c.day}</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-white truncate">{c.city}</p>
                                            <p className="text-xs text-zinc-400 truncate">{c.venueName} • {c.time}</p>
                                        </div>
                                        <button className="bg-white text-black text-xs font-bold px-3 py-1.5 rounded-full shrink-0">
                                            Tickets
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </main>
            </div>
        );
    };

    return (
        <div style={{ backgroundColor: pageBgColor }} className="relative text-white h-full overflow-hidden font-sans transition-colors">
            <div className="h-full overflow-y-auto">
                {tab === 'artist' ? (
                    renderArtistView()
                ) : (
                    <AppleMusicBrowseView
                        browseView={browseView}
                        setBrowseView={setBrowseView}
                        selectedPlaylist={selectedBrowsePlaylist}
                        setSelectedPlaylist={setSelectedBrowsePlaylist}
                        onExit={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                    />
                )}
            </div>

            {/* Subtle Floating Liquid Glass Bottom Switcher */}
            <div className="pointer-events-none fixed bottom-4 inset-x-0 flex justify-center z-40 px-4">
                <div className="pointer-events-auto flex items-center gap-1 p-1 rounded-full bg-zinc-900/70 backdrop-blur-2xl border border-white/15 shadow-[0_10px_35px_rgba(0,0,0,0.55)]">
                    <button
                        onClick={() => { setTab('artist'); setSelectedPlaylistId(null); }}
                        className={`flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                            tab === 'artist' ? 'bg-white/20 text-white' : 'text-zinc-400 hover:text-white'
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                            <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                        </svg>
                        <span>Artist</span>
                    </button>
                    <button
                        onClick={() => { setTab('browse'); setBrowseView('home'); setSelectedPlaylistId(null); }}
                        className={`flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                            tab === 'browse' ? 'bg-white/20 text-white' : 'text-zinc-400 hover:text-white'
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                            <path fillRule="evenodd" d="M3 6a3 3 0 013-3h12a3 3 0 013 3v12a3 3 0 01-3 3H6a3 3 0 01-3-3V6zm4.5 7.5a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0v-2.25a.75.75 0 01.75-.75zm3.75-1.5a.75.75 0 00-1.5 0v4.5a.75.75 0 001.5 0V12zm2.25-3a.75.75 0 01.75.75v6.75a.75.75 0 01-1.5 0V9.75A.75.75 0 0113.5 9zm3.75-1.5a.75.75 0 00-1.5 0v9a.75.75 0 001.5 0v-9z" clipRule="evenodd" />
                        </svg>
                        <span>Browse</span>
                    </button>
                </div>
            </div>

            {/* Artist About Modal (from [ i ] button) */}
            {showAboutModal && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-4"
                    onClick={() => setShowAboutModal(false)}
                >
                    <div
                        className="bg-zinc-900/95 border border-white/10 rounded-3xl w-full max-w-sm p-5 space-y-4 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3">
                            <img src={activeArtist.image} alt={activeArtist.name} className="w-14 h-14 rounded-full object-cover" />
                            <div className="min-w-0">
                                <h3 className="font-bold text-lg text-white truncate">{activeArtist.name}</h3>
                                <p className="text-xs text-zinc-400">
                                    {formatNumber(totalAmStreams)} Lifetime Peache Music Plays
                                </p>
                            </div>
                        </div>
                        <p className="text-sm text-zinc-300 leading-relaxed">
                            {availableReleases.length} {availableReleases.length === 1 ? 'release' : 'releases'} on Peache Music • {topSongs.length > 0 ? `Top track: "${topSongs[0].title}"` : 'New artist on Peache Music'}.
                        </p>
                        <div className="space-y-2 pt-1">
                            <button
                                onClick={() => {
                                    setShowAboutModal(false);
                                    dispatch({ type: 'CHANGE_VIEW', payload: 'appleMusicForArtists' });
                                }}
                                className="w-full bg-[#fa243c] hover:bg-[#d60017] text-white font-bold text-sm py-3 rounded-2xl transition-colors"
                            >
                                Customize in Peache Music for Artists
                            </button>
                            <button
                                onClick={() => setShowAboutModal(false)}
                                className="w-full bg-white/10 hover:bg-white/15 text-white font-semibold text-sm py-2.5 rounded-2xl"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* More Options Sheet (from top-right •••) */}
            {showMenuSheet && (
                <div
                    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
                    onClick={() => setShowMenuSheet(false)}
                >
                    <div
                        className="bg-zinc-900/95 border border-white/10 rounded-3xl w-full max-w-sm p-4 space-y-2 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => {
                                setShowMenuSheet(false);
                                dispatch({ type: 'CHANGE_VIEW', payload: 'appleMusicForArtists' });
                            }}
                            className="w-full text-left px-4 py-3 rounded-2xl hover:bg-white/10 text-sm font-semibold text-white"
                        >
                            Edit Logo, Video & Profile
                        </button>
                        <button
                            onClick={() => {
                                setShowMenuSheet(false);
                                setView('topSongsDiscography');
                            }}
                            className="w-full text-left px-4 py-3 rounded-2xl hover:bg-white/10 text-sm font-semibold text-white"
                        >
                            View Full Discography
                        </button>
                        {upcomingConcerts.length > 0 && (
                            <button
                                onClick={() => {
                                    setShowMenuSheet(false);
                                    concertsRef.current?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="w-full text-left px-4 py-3 rounded-2xl hover:bg-white/10 text-sm font-semibold text-white"
                            >
                                Upcoming Concerts
                            </button>
                        )}
                        <button
                            onClick={() => {
                                setShowMenuSheet(false);
                                showToast(`Copied ${activeArtist.name} Peache Music link`);
                            }}
                            className="w-full text-left px-4 py-3 rounded-2xl hover:bg-white/10 text-sm font-semibold text-white"
                        >
                            Share Artist Page
                        </button>
                        <button
                            onClick={() => setShowMenuSheet(false)}
                            className="w-full bg-white/10 hover:bg-white/15 text-white font-bold text-sm py-3 rounded-2xl mt-1"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Subtle Toast */}
            {toastMessage && (
                <div className="fixed top-20 inset-x-0 flex justify-center z-50 pointer-events-none px-4">
                    <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/15 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-2xl">
                        {toastMessage}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppleMusicView;
