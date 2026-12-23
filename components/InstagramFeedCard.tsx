import React, { useState } from 'react';
import type {
    BusinessBrand,
    GameDate,
    InstagramAccount,
    InstagramAccountType,
    InstagramFeedPostItem,
} from '../types';
import { formatNumber } from '../context/GameContext';
import { formatIgDateLabel } from '../utils/instagramFeed';
import { storeUploadedImageInVault } from '../db/db';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import PlusIcon from './icons/PlusIcon';

export const IgVerifiedBadge: React.FC<{ size?: number; className?: string }> = ({
    size = 13,
    className = 'ml-1 shrink-0 inline-block',
}) => (
    <svg
        aria-label="Verified"
        className={className}
        fill="#0095F6"
        height={size}
        viewBox="0 0 40 40"
        width={size}
    >
        <title>Verified</title>
        <path
            d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z"
            fillRule="evenodd"
        />
    </svg>
);

export const IgLockIcon: React.FC<{ size?: number; className?: string }> = ({
    size = 14,
    className = 'inline-block shrink-0',
}) => (
    <svg
        aria-label="Private account"
        className={className}
        fill="none"
        height={size}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.2"
        viewBox="0 0 24 24"
        width={size}
    >
        <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
);

const RiaaDiscSvg: React.FC<{ level?: string }> = ({ level = 'GOLD' }) => {
    const upper = level.toUpperCase();
    const isDiamond = upper.includes('DIAMOND');
    const isPlatinum = upper.includes('PLATINUM');
    const outer = isDiamond ? '#dbeafe' : isPlatinum ? '#e5e7eb' : '#facc15';
    const mid = isDiamond ? '#93c5fd' : isPlatinum ? '#9ca3af' : '#ca8a04';
    const labelColor = isDiamond ? '#1d4ed8' : isPlatinum ? '#374151' : '#991b1b';

    return (
        <svg viewBox="0 0 100 100" className="w-20 h-20 drop-shadow-xl shrink-0">
            <circle cx="50" cy="50" r="48" fill={outer} stroke={mid} strokeWidth="2.5" />
            <circle cx="50" cy="50" r="41" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
            <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="1" />
            <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
            <path d="M10 38 A42 42 0 0 1 42 10 L46 28 A22 22 0 0 0 28 46 Z" fill="rgba(255,255,255,0.28)" />
            <path d="M90 62 A42 42 0 0 1 58 90 L54 72 A22 22 0 0 0 72 54 Z" fill="rgba(255,255,255,0.22)" />
            <circle cx="50" cy="50" r="18" fill={labelColor} stroke={mid} strokeWidth="1.5" />
            <text x="50" y="48" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="800" fontFamily="Arial, sans-serif">
                RIAA
            </text>
            <text x="50" y="57" textAnchor="middle" fill="#fff" fontSize="4.6" fontWeight="700" fontFamily="Arial, sans-serif">
                {isDiamond ? 'DIAMOND' : isPlatinum ? 'PLATINUM' : 'GOLD'}
            </text>
            <circle cx="50" cy="50" r="3" fill="#111" />
        </svg>
    );
};

interface HomepagePostCardProps {
    post: InstagramFeedPostItem;
    currentDate: GameDate;
    onInteract: (postId: string, action: 'like' | 'repost' | 'save') => void;
    onOpenProfile?: (post: InstagramFeedPostItem) => void;
    onDelete?: () => void;
}

export const InstagramHomepagePostCard: React.FC<HomepagePostCardProps> = ({
    post,
    currentDate,
    onInteract,
    onOpenProfile,
    onDelete,
}) => {
    const [activeSlide, setActiveSlide] = useState(0);
    const [isMuted, setIsMuted] = useState(true);
    const [showMenu, setShowMenu] = useState(false);

    const images = post.imageUrls && post.imageUrls.length > 0
        ? post.imageUrls
        : post.imageUrl
        ? [post.imageUrl]
        : [];

    const hasSong = Boolean(post.songArtist && post.songTitle);

    const handleCarouselScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        if (el.clientWidth > 0) {
            const idx = Math.round(el.scrollLeft / el.clientWidth);
            if (idx !== activeSlide) setActiveSlide(idx);
        }
    };

    const renderPoster = () => {
        if (post.posterType === 'riaa') {
            const level = post.posterMeta?.certLevel || 'GOLD';
            const isDiamond = level.toUpperCase().includes('DIAMOND');
            const isPlatinum = level.toUpperCase().includes('PLATINUM');
            const titleText = post.posterMeta?.title || 'CERTIFIED RELEASE';
            const artistText = post.posterMeta?.artistName || post.collabWith || '';
            const bgClass = isDiamond
                ? 'from-slate-950 via-blue-950 to-black'
                : isPlatinum
                ? 'from-zinc-900 via-neutral-800 to-black'
                : 'from-[#3b0c12] via-[#561119] to-[#1a0507]';
            const badgeColor = isDiamond ? 'text-sky-300' : isPlatinum ? 'text-zinc-200' : 'text-amber-400';

            return (
                <div className={`relative w-full aspect-[4/5] bg-gradient-to-b ${bgClass} flex flex-col items-center justify-between p-6 overflow-hidden`}>
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.45),_transparent_58%)] pointer-events-none" />
                    <div className="relative z-10 text-center w-full">
                        <div className="inline-flex items-center gap-2 border border-white/20 bg-black/40 px-3 py-1 rounded-full mb-2">
                            <span className="text-[10px] font-black tracking-[0.22em] text-white">RIAA</span>
                            <span className={`text-[10px] font-extrabold tracking-[0.14em] ${badgeColor}`}>
                                {level.toUpperCase()}
                            </span>
                        </div>
                        <p className="text-[11px] uppercase tracking-[0.25em] text-white/70 font-semibold">
                            Official Certification
                        </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-center w-full my-auto">
                        <div className="relative flex items-center justify-center">
                            {images[0] && (
                                <img
                                    src={images[0]}
                                    alt={titleText}
                                    className="w-44 h-44 object-cover rounded-sm shadow-2xl border border-white/20 relative z-10"
                                />
                            )}
                            <div className="-ml-10 relative z-0">
                                <RiaaDiscSvg level={level} />
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 text-center w-full">
                        <p className={`text-lg font-black tracking-tight uppercase ${badgeColor}`}>
                            RIAA CERTIFIED {level.toUpperCase()}
                        </p>
                        <p className="text-white font-bold text-sm mt-0.5 line-clamp-1">{titleText}</p>
                        {artistText && (
                            <p className="text-white/70 text-xs font-medium mt-0.5 uppercase tracking-wider">
                                {artistText}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => onOpenProfile?.(post)}
                        className="absolute bottom-3 left-3 w-7 h-7 rounded-full bg-black/65 flex items-center justify-center text-white"
                        aria-label="Tagged account"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                        </svg>
                    </button>
                </div>
            );
        }

        if (post.posterType === 'coachella') {
            const year = post.posterMeta?.year || currentDate.year;
            const title = (post.posterMeta?.title || 'COACHELLA').toUpperCase();
            const lineup = post.posterMeta?.lineup || [];
            const headliners = lineup.slice(0, 3);
            const rowTwo = lineup.slice(3, 8);
            const rowThree = lineup.slice(8, 15);

            return (
                <div className="relative w-full aspect-[4/5] bg-gradient-to-b from-[#49788e] via-[#d28d6b] to-[#f4dfb6] text-[#1c1a18] flex flex-col justify-between p-5 overflow-hidden select-none">
                    {/* Subtle desert mountain silhouettes */}
                    <div
                        className="absolute bottom-0 left-0 right-0 h-28 opacity-25 pointer-events-none"
                        style={{
                            background:
                                'linear-gradient(165deg, transparent 45%, #5c3728 46%, #5c3728 100%)',
                        }}
                    />
                    <div className="relative z-10 text-center">
                        <div className="text-[28px] font-black tracking-[0.18em] leading-none text-[#fff7e4] drop-shadow-md">
                            {title}
                        </div>
                        <div className="text-[10px] font-bold tracking-[0.28em] text-[#fff3d6]/90 mt-1 uppercase">
                            Valley Music & Arts Festival · {year}
                        </div>
                    </div>

                    <div className="relative z-10 flex flex-col items-center gap-3 text-center my-auto px-1">
                        {headliners.length > 0 && (
                            <div className="flex flex-col gap-0.5">
                                {headliners.map((artist, i) => (
                                    <span
                                        key={i}
                                        className="font-black uppercase tracking-tight leading-tight text-[#1a1410] drop-shadow-sm"
                                        style={{ fontSize: i === 0 ? '20px' : '15px' }}
                                    >
                                        {artist}
                                    </span>
                                ))}
                            </div>
                        )}
                        {rowTwo.length > 0 && (
                            <div className="text-[11px] font-extrabold uppercase tracking-wide leading-relaxed text-[#2d1e15]">
                                {rowTwo.join(' · ')}
                            </div>
                        )}
                        {rowThree.length > 0 && (
                            <div className="text-[9.5px] font-bold uppercase tracking-wider leading-relaxed text-[#3f291c]/90">
                                {rowThree.join(' · ')}
                            </div>
                        )}
                    </div>

                    <div className="relative z-10 flex items-center justify-between text-[9px] font-black uppercase tracking-[0.18em] text-[#2a1c14] border-t border-black/15 pt-2">
                        <span>April {year}</span>
                        <span>Indio, California</span>
                    </div>
                </div>
            );
        }

        if (post.posterType === 'awards') {
            return (
                <div className="relative w-full aspect-[4/5] bg-gradient-to-b from-zinc-950 via-[#1d1709] to-black flex flex-col items-center justify-between p-6 text-center overflow-hidden">
                    <div className="w-12 h-12 rounded-full border border-amber-400/50 bg-amber-400/10 flex items-center justify-center text-amber-300 text-2xl">
                        ★
                    </div>
                    <div className="my-auto px-2">
                        <p className="text-[10px] font-bold tracking-[0.28em] text-amber-400 uppercase mb-2">
                            {post.posterMeta?.year || currentDate.year} Spotlight
                        </p>
                        <h3 className="text-2xl font-black tracking-tight text-white uppercase">
                            {post.posterMeta?.title || 'AWARDS NIGHT'}
                        </h3>
                        <p className="text-sm text-zinc-200 mt-3 leading-snug line-clamp-4">
                            {post.posterMeta?.subtitle || post.caption}
                        </p>
                    </div>
                    <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
                </div>
            );
        }

        if (post.posterType === 'popbase') {
            return (
                <div className="relative w-full aspect-square bg-[#08080a] flex flex-col justify-between p-5 overflow-hidden border-y border-zinc-900">
                    <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-pink-600/20 blur-2xl pointer-events-none" />
                    <div className="relative z-10 flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-[#ff4d8d] text-white text-[10px] font-black tracking-widest uppercase rounded-sm">
                            Pop Base
                        </span>
                        <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-400 uppercase">
                            Breaking Update
                        </span>
                    </div>
                    <div className="relative z-10 flex flex-col items-center gap-4 my-auto">
                        {images[0] && (
                            <img
                                src={images[0]}
                                alt=""
                                className="w-28 h-28 rounded-full object-cover border-2 border-[#ff4d8d] shadow-xl"
                            />
                        )}
                        <p className="text-center text-white font-extrabold text-[17px] leading-snug px-2">
                            {post.posterMeta?.subtitle || post.caption}
                        </p>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[10px] text-zinc-500 font-semibold">
                        <span>@popbase</span>
                        <span>{formatIgDateLabel(post.date, currentDate)}</span>
                    </div>
                </div>
            );
        }

        // Default or product card image carousel
        return (
            <div className="relative w-full aspect-[4/5] bg-zinc-950 overflow-hidden">
                <div
                    onScroll={handleCarouselScroll}
                    className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar"
                >
                    {images.map((url, idx) => (
                        <img
                            key={idx}
                            src={url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover shrink-0 snap-center"
                        />
                    ))}
                </div>

                {images.length > 1 && (
                    <>
                        <div className="absolute top-3 right-3 bg-black/70 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                            {activeSlide + 1}/{images.length}
                        </div>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                            {images.map((_, idx) => (
                                <span
                                    key={idx}
                                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                        idx === activeSlide ? 'bg-[#0095F6]' : 'bg-white/50'
                                    }`}
                                />
                            ))}
                        </div>
                    </>
                )}

                {post.posterType === 'product' && post.posterMeta && (
                    <div className="absolute bottom-3 left-3 right-12 bg-black/75 backdrop-blur-sm border border-white/15 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold text-white truncate">
                                {post.posterMeta.title}
                            </p>
                            <p className="text-[10px] text-zinc-300 truncate">
                                {post.posterMeta.subtitle}
                            </p>
                        </div>
                        {post.posterMeta.price && (
                            <span className="text-[11px] font-black text-emerald-400 shrink-0">
                                {post.posterMeta.price}
                            </span>
                        )}
                    </div>
                )}

                {post.posterType !== 'product' && (post.isFanAccount || post.collabWith) && (
                    <button
                        type="button"
                        onClick={() => onOpenProfile?.(post)}
                        className="absolute bottom-3 left-3 w-7 h-7 rounded-full bg-black/65 flex items-center justify-center text-white"
                        aria-label="Tagged account"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                        </svg>
                    </button>
                )}

                {hasSong && (
                    <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        className="absolute bottom-3 right-3 w-7 h-7 rounded-full bg-black/65 flex items-center justify-center text-white"
                        aria-label={isMuted ? 'Unmute song' : 'Mute song'}
                    >
                        {isMuted ? (
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                            </svg>
                        )}
                    </button>
                )}
            </div>
        );
    };

    return (
        <article className="w-full bg-black text-white border-b border-zinc-900/70 pb-3 relative">
            {/* Post Header */}
            <div className="flex items-center justify-between px-3 py-2.5">
                <button
                    type="button"
                    onClick={() => onOpenProfile?.(post)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                >
                    <div
                        className={`w-8 h-8 rounded-full p-[1.5px] shrink-0 ${
                            post.collabWith
                                ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'
                                : 'bg-zinc-800'
                        }`}
                    >
                        <img
                            src={post.accountAvatar}
                            alt={post.accountHandle}
                            className="w-full h-full rounded-full object-cover border border-black"
                        />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center text-[13px] leading-tight truncate">
                            <span className="font-semibold text-white truncate">{post.accountHandle}</span>
                            {post.isVerified && <IgVerifiedBadge size={12} />}
                            {post.collabWith && (
                                <span className="text-zinc-200 font-normal ml-1 truncate">
                                    and <span className="font-semibold text-white">{post.collabWith}</span>
                                </span>
                            )}
                        </div>
                        {hasSong && (
                            <div className="flex items-center gap-1 text-[11px] text-zinc-200 mt-0.5 truncate">
                                <span className="shrink-0">♪</span>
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
                </button>

                <div className="relative shrink-0 ml-2">
                    <button
                        type="button"
                        onClick={() => setShowMenu((prev) => !prev)}
                        className="p-1.5 text-zinc-300 hover:text-white"
                        aria-label="Post options"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                            <circle cx="5" cy="12" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="19" cy="12" r="2" />
                        </svg>
                    </button>
                    {showMenu && (
                        <div className="absolute right-0 top-8 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl z-20 w-36 overflow-hidden">
                            {onOpenProfile && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowMenu(false);
                                        onOpenProfile(post);
                                    }}
                                    className="w-full text-left px-3 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
                                >
                                    View Profile
                                </button>
                            )}
                            {onDelete && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowMenu(false);
                                        onDelete();
                                    }}
                                    className="w-full text-left px-3 py-2.5 text-xs font-semibold text-red-400 hover:bg-zinc-800"
                                >
                                    Delete Post
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowMenu(false)}
                                className="w-full text-left px-3 py-2.5 text-xs text-zinc-400 hover:bg-zinc-800"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Media / Poster */}
            {renderPoster()}

            {/* Exact Action Bar: Heart + count, Comment + count, Repost + count, Share + count, Bookmark right */}
            <div className="flex items-center justify-between px-3 pt-2.5 pb-1.5">
                <div className="flex items-center gap-3.5 text-white">
                    <button
                        type="button"
                        onClick={() => onInteract(post.id, 'like')}
                        className="flex items-center gap-1 hover:opacity-80 transition-opacity"
                    >
                        {post.isLiked ? (
                            <svg viewBox="0 0 24 24" fill="#ff3040" className="w-6 h-6">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-6 h-6">
                                <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938Z" />
                            </svg>
                        )}
                        <span className="text-[12.5px] font-semibold tabular-nums">
                            {formatNumber(post.likes)}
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
                        onClick={() => onInteract(post.id, 'repost')}
                        className={`flex items-center gap-1 hover:opacity-80 transition-opacity ${
                            post.isReposted ? 'text-emerald-400' : 'text-white'
                        }`}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]">
                            <path d="M17 1l4 4-4 4" />
                            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                            <path d="M7 23l-4-4 4-4" />
                            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                        </svg>
                        <span className="text-[12.5px] font-semibold tabular-nums">
                            {formatNumber(post.reposts)}
                        </span>
                    </button>

                    <div className="flex items-center gap-1">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" className="w-[21px] h-[21px]">
                            <line x1="22" y1="3" x2="9.218" y2="10.083" />
                            <polygon points="11.698 20.334 22 3.001 2 3.001 9.218 10.084 11.698 20.334" />
                        </svg>
                        <span className="text-[12.5px] font-semibold tabular-nums">
                            {formatNumber(post.shares)}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => onInteract(post.id, 'save')}
                    className="hover:opacity-80 transition-opacity"
                    aria-label="Save post"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill={post.isSaved ? 'currentColor' : 'none'}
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

            {/* Caption */}
            <div className="px-3 text-[13px] leading-snug">
                <span className="font-semibold mr-1.5">{post.accountHandle}</span>
                <span className="text-zinc-100">{post.caption}</span>
            </div>

            {/* Date */}
            <div className="px-3 pt-1 text-[11px] text-zinc-500">
                {formatIgDateLabel(post.date, currentDate)}
            </div>
        </article>
    );
};

interface FanProfileViewProps {
    account: {
        handle: string;
        name: string;
        avatar: string;
        isVerified?: boolean;
        isFanAccount?: boolean;
        fanTargetArtist?: string;
    };
    artistSlug: string;
    artistFollowers: number;
    posts: InstagramFeedPostItem[];
    isFollowing: boolean;
    onBack: () => void;
    onToggleFollow: () => void;
}

export const InstagramFanProfileView: React.FC<FanProfileViewProps> = ({
    account,
    artistSlug,
    artistFollowers,
    posts,
    isFollowing,
    onBack,
    onToggleFollow,
}) => {
    const [activeTab, setActiveTab] = useState<'grid' | 'reels' | 'reposts' | 'tagged'>('grid');
    const [msgSent, setMsgSent] = useState(false);

    const matchingPosts = posts.filter((p) => p.accountHandle === account.handle);
    const fanFollowersCount = Math.max(
        18400,
        Math.floor(artistFollowers * (account.isFanAccount ? 0.045 : 0.6))
    );
    const displayedPosts =
        matchingPosts.length > 0
            ? matchingPosts
            : posts.slice(0, 6);

    return (
        <div className="h-full w-full bg-black text-white flex flex-col max-w-[400px] mx-auto border-x border-zinc-900 overflow-hidden">
            {/* Header */}
            <div className="flex-shrink-0 flex items-center justify-between px-3 h-12 border-b border-zinc-900">
                <button type="button" onClick={onBack} className="p-1 text-white">
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="flex items-center font-semibold text-[15px]">
                    <span>{account.handle}</span>
                    {account.isVerified && <IgVerifiedBadge size={14} />}
                </div>
                <div className="w-7 text-right text-zinc-300 font-bold text-lg">⋯</div>
            </div>

            <div className="flex-1 overflow-y-auto hide-scrollbar">
                {/* Profile Summary (matches IMG_3164) */}
                <div className="px-4 pt-4 pb-3">
                    <div className="flex items-center gap-5 mb-3">
                        <div className="w-20 h-20 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shrink-0">
                            <img
                                src={account.avatar}
                                alt={account.handle}
                                className="w-full h-full rounded-full object-cover border-2 border-black"
                            />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm uppercase tracking-tight truncate">
                                {account.name}
                            </p>
                            <div className="flex justify-between pr-2 mt-2">
                                <div className="flex flex-col">
                                    <span className="font-bold text-sm leading-tight">
                                        {Math.max(matchingPosts.length, 48)}
                                    </span>
                                    <span className="text-[11px] text-zinc-400">posts</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-bold text-sm leading-tight">
                                        {formatNumber(fanFollowersCount + (isFollowing ? 1 : 0))}
                                    </span>
                                    <span className="text-[11px] text-zinc-400">followers</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-bold text-sm leading-tight">
                                        {account.isFanAccount ? 1 : 214}
                                    </span>
                                    <span className="text-[11px] text-zinc-400">following</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="text-[13px] leading-snug mb-3">
                        {account.isFanAccount ? (
                            <p className="text-zinc-100">
                                the official fan account for <span className="text-[#E0F1FF]">@{artistSlug}</span>
                            </p>
                        ) : (
                            <p className="text-zinc-100">Official verified updates & highlights.</p>
                        )}
                        <p className="text-[#E0F1FF] text-[12px] font-semibold mt-1 flex items-center gap-1">
                            <span>linktr.ee/{account.handle}</span>
                            <span className="text-zinc-400 font-normal">and 2 more</span>
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={onToggleFollow}
                            className={`flex-1 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                                isFollowing
                                    ? 'bg-zinc-800 text-white hover:bg-zinc-700'
                                    : 'bg-[#0095F6] text-white hover:bg-[#1877F2]'
                            }`}
                        >
                            {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setMsgSent(true)}
                            className="flex-1 py-1.5 rounded-lg text-[13px] font-semibold bg-zinc-800 text-white hover:bg-zinc-700"
                        >
                            {msgSent ? 'Message Sent' : 'Message'}
                        </button>
                    </div>
                </div>

                {/* 4 Profile Tabs */}
                <div className="flex border-t border-zinc-900 mt-1">
                    {(['grid', 'reels', 'reposts', 'tagged'] as const).map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-2.5 flex justify-center border-b-2 transition-colors ${
                                activeTab === tab ? 'border-white text-white' : 'border-transparent text-zinc-500'
                            }`}
                        >
                            {tab === 'grid' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-5 h-5">
                                    <rect x="3" y="3" width="18" height="18" rx="1" />
                                    <line x1="9" y1="3" x2="9" y2="21" />
                                    <line x1="15" y1="3" x2="15" y2="21" />
                                    <line x1="3" y1="9" x2="21" y2="9" />
                                    <line x1="3" y1="15" x2="21" y2="15" />
                                </svg>
                            )}
                            {tab === 'reels' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-5 h-5">
                                    <rect x="3" y="3" width="18" height="18" rx="4" />
                                    <polygon points="10 9 16 12 10 15 10 9" fill="currentColor" stroke="none" />
                                </svg>
                            )}
                            {tab === 'reposts' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-5 h-5">
                                    <path d="M17 1l4 4-4 4" />
                                    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                                    <path d="M7 23l-4-4 4-4" />
                                    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                                </svg>
                            )}
                            {tab === 'tagged' && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-5 h-5">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
                                </svg>
                            )}
                        </button>
                    ))}
                </div>

                {/* 3-Column Grid */}
                <div className="grid grid-cols-3 gap-[1.5px] pt-[1.5px] pb-8">
                    {displayedPosts.map((item, idx) => (
                        <div key={item.id} className="aspect-[3/4] bg-zinc-900 relative overflow-hidden">
                            <img
                                src={item.imageUrls?.[0] || item.imageUrl || account.avatar}
                                alt=""
                                className="w-full h-full object-cover"
                            />
                            {idx === 0 && (
                                <div className="absolute top-1.5 right-1.5 text-white drop-shadow">
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                                        <path d="M16 3v2h-1v5l2 2v2h-4v7l-1 1-1-1v-7H7v-2l2-2V5H8V3h8z" />
                                    </svg>
                                </div>
                            )}
                            {idx > 0 && item.imageUrls && item.imageUrls.length > 1 && (
                                <div className="absolute top-1.5 right-1.5 text-white drop-shadow">
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                                        <path d="M4 6h12v12H4zM8 2h12v12h-2V4H8z" />
                                    </svg>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

interface SwitcherModalProps {
    mainAccount: {
        username: string;
        displayName: string;
        avatar: string;
        isPrivate: boolean;
        isVerified: boolean;
        followers: number;
    };
    secondaryAccounts: InstagramAccount[];
    activeAccountId: string;
    onSelect: (id: string) => void;
    onCreateNew: () => void;
    onClose: () => void;
}

export const InstagramAccountSwitcherModal: React.FC<SwitcherModalProps> = ({
    mainAccount,
    secondaryAccounts,
    activeAccountId,
    onSelect,
    onCreateNew,
    onClose,
}) => {
    const totalCount = 1 + secondaryAccounts.length;
    const canAddMore = totalCount < 5;

    return (
        <div
            className="fixed inset-0 z-50 bg-black/75 flex items-end justify-center"
            onClick={onClose}
        >
            <div
                className="w-full max-w-[400px] bg-zinc-900 border-t border-zinc-800 rounded-t-2xl p-4 pb-8 text-white"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="w-10 h-1 rounded-full bg-zinc-600 mx-auto mb-4" />
                <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-sm">Switch accounts</h3>
                    <span className="text-[11px] text-zinc-400 font-semibold">{totalCount}/5 accounts</span>
                </div>

                <div className="space-y-1.5 max-h-72 overflow-y-auto hide-scrollbar">
                    {/* Main Account */}
                    <button
                        type="button"
                        onClick={() => {
                            onSelect('main');
                            onClose();
                        }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-colors ${
                            activeAccountId === 'main' ? 'bg-zinc-800' : 'hover:bg-zinc-800/60'
                        }`}
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <img
                                src={mainAccount.avatar}
                                alt={mainAccount.username}
                                className="w-11 h-11 rounded-full object-cover border border-zinc-700"
                            />
                            <div className="text-left min-w-0">
                                <div className="flex items-center gap-1 text-sm font-semibold">
                                    <span className="truncate">{mainAccount.username}</span>
                                    {mainAccount.isPrivate && <IgLockIcon size={12} className="text-zinc-300" />}
                                    {mainAccount.isVerified && <IgVerifiedBadge size={12} />}
                                </div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-700 text-zinc-200 font-semibold uppercase">
                                        Main
                                    </span>
                                    <span className="text-[11px] text-zinc-400">
                                        {formatNumber(mainAccount.followers)} followers
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                activeAccountId === 'main' ? 'border-[#0095F6] bg-[#0095F6]' : 'border-zinc-600'
                            }`}
                        >
                            {activeAccountId === 'main' && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                    </button>

                    {/* Secondary Accounts */}
                    {secondaryAccounts.map((acc) => {
                        const isSelected = activeAccountId === acc.id;
                        const typeLabel =
                            acc.type === 'spam' ? 'Spam' : acc.type === 'brand' ? 'Brand' : 'Public';
                        const typeColor =
                            acc.type === 'spam'
                                ? 'bg-purple-500/20 text-purple-300'
                                : acc.type === 'brand'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-blue-500/20 text-blue-300';

                        return (
                            <button
                                key={acc.id}
                                type="button"
                                onClick={() => {
                                    onSelect(acc.id);
                                    onClose();
                                }}
                                className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-colors ${
                                    isSelected ? 'bg-zinc-800' : 'hover:bg-zinc-800/60'
                                }`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <img
                                        src={acc.avatar}
                                        alt={acc.username}
                                        className={`w-11 h-11 rounded-full object-cover border border-zinc-700 ${
                                            acc.isDisabled ? 'opacity-40 grayscale' : ''
                                        }`}
                                    />
                                    <div className="text-left min-w-0">
                                        <div className="flex items-center gap-1 text-sm font-semibold">
                                            <span className="truncate">{acc.username}</span>
                                            {acc.isPrivate && <IgLockIcon size={12} className="text-zinc-300" />}
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase ${typeColor}`}>
                                                {typeLabel}
                                            </span>
                                            {acc.isDisabled && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-700 text-zinc-300 font-semibold uppercase">
                                                    Disabled
                                                </span>
                                            )}
                                            {acc.isExposed && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/25 text-red-300 font-semibold uppercase">
                                                    Exposed
                                                </span>
                                            )}
                                            <span className="text-[11px] text-zinc-400">
                                                {formatNumber(acc.followers)} followers
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div
                                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                        isSelected ? 'border-[#0095F6] bg-[#0095F6]' : 'border-zinc-600'
                                    }`}
                                >
                                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                                </div>
                            </button>
                        );
                    })}

                    {/* Create Account */}
                    {canAddMore ? (
                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onCreateNew();
                            }}
                            className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-800/60 transition-colors mt-1"
                        >
                            <div className="w-11 h-11 rounded-full border border-zinc-600 flex items-center justify-center text-white">
                                <PlusIcon className="w-5 h-5" />
                            </div>
                            <span className="font-semibold text-sm">Add Instagram account</span>
                        </button>
                    ) : (
                        <p className="text-center text-xs text-zinc-500 pt-2">
                            Maximum of 5 accounts reached.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

interface CreateAccountModalProps {
    artistName: string;
    artistImage: string;
    businesses: BusinessBrand[];
    onClose: () => void;
    onCreate: (payload: {
        type: InstagramAccountType;
        username: string;
        displayName: string;
        bio?: string;
        avatar?: string;
        isPrivate?: boolean;
        businessId?: string;
        businessName?: string;
    }) => void;
}

export const InstagramCreateAccountModal: React.FC<CreateAccountModalProps> = ({
    artistName,
    artistImage,
    businesses,
    onClose,
    onCreate,
}) => {
    const slug = artistName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'artist';
    const [type, setType] = useState<InstagramAccountType>('spam');
    const [username, setUsername] = useState(`${slug}.priv`);
    const [displayName, setDisplayName] = useState(`${artistName} Spam`);
    const [bio, setBio] = useState('close friends only 🤫');
    const [isPrivate, setIsPrivate] = useState(true);
    const [avatar, setAvatar] = useState(artistImage);
    const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id || '');

    const handleTypeChange = (nextType: InstagramAccountType) => {
        setType(nextType);
        if (nextType === 'spam') {
            setIsPrivate(true);
            setUsername(`${slug}.priv`);
            setDisplayName(`${artistName} Spam`);
            setBio('close friends only 🤫');
            setAvatar(artistImage);
        } else if (nextType === 'brand') {
            setIsPrivate(false);
            const biz = businesses.find((b) => b.id === selectedBizId) || businesses[0];
            if (biz) {
                setSelectedBizId(biz.id);
                setUsername(biz.name.toLowerCase().replace(/[^a-z0-9]/g, '') || `${slug}brand`);
                setDisplayName(biz.name);
                setBio(`Official account for ${biz.name}`);
                setAvatar(biz.logoUrl || artistImage);
            } else {
                setUsername(`${slug}officialbrand`);
                setDisplayName(`${artistName} Brand`);
                setBio('Official brand account.');
            }
        } else {
            setIsPrivate(false);
            setUsername(`${slug}alt`);
            setDisplayName(artistName);
            setBio('Official side account.');
            setAvatar(artistImage);
        }
    };

    const handleSelectBiz = (bizId: string) => {
        setSelectedBizId(bizId);
        const biz = businesses.find((b) => b.id === bizId);
        if (biz) {
            setUsername(biz.name.toLowerCase().replace(/[^a-z0-9]/g, '') || `${slug}brand`);
            setDisplayName(biz.name);
            setBio(`Official account for ${biz.name}`);
            if (biz.logoUrl) setAvatar(biz.logoUrl);
        }
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        storeUploadedImageInVault(file, { maxWidth: 512, maxHeight: 512 })
            .then((url) => setAvatar(url))
            .catch(() => {});
    };

    const handleSubmit = () => {
        const cleanUser = username.trim().replace(/^@/, '').toLowerCase().replace(/[^a-z0-9._]/g, '');
        if (!cleanUser) return;
        const biz = type === 'brand' ? businesses.find((b) => b.id === selectedBizId) : undefined;
        onCreate({
            type,
            username: cleanUser,
            displayName: displayName.trim() || cleanUser,
            bio: bio.trim(),
            avatar,
            isPrivate,
            businessId: biz?.id,
            businessName: biz?.name,
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
            <div
                className="w-full max-w-[375px] bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-white max-h-[90vh] overflow-y-auto hide-scrollbar"
                onClick={(e) => e.stopPropagation()}
            >
                <h3 className="text-base font-bold mb-1">Create New Account</h3>
                <p className="text-xs text-zinc-400 mb-4">Manage up to 5 Instagram accounts.</p>

                {/* Account Type Selector */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                    {(
                        [
                            { id: 'spam', label: 'Spam', desc: 'Private default' },
                            { id: 'brand', label: 'Brand', desc: 'Business page' },
                            { id: 'public', label: 'Public', desc: 'Side account' },
                        ] as const
                    ).map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleTypeChange(opt.id)}
                            className={`p-2 rounded-xl border text-left transition-colors ${
                                type === opt.id
                                    ? 'border-[#0095F6] bg-[#0095F6]/15'
                                    : 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800'
                            }`}
                        >
                            <div className="text-xs font-bold">{opt.label}</div>
                            <div className="text-[10px] text-zinc-400">{opt.desc}</div>
                        </button>
                    ))}
                </div>

                {type === 'spam' && (
                    <div className="mb-3 p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-[11px] text-purple-200">
                        Starts private by default. Fans may figure it out depending on what you post and how often you post.
                    </div>
                )}

                {type === 'brand' && (
                    <div className="mb-3">
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                            Link Business
                        </label>
                        {businesses.length > 0 ? (
                            <select
                                value={selectedBizId}
                                onChange={(e) => handleSelectBiz(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                            >
                                {businesses.map((biz) => (
                                    <option key={biz.id} value={biz.id}>
                                        {biz.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2">
                                Create a business first to link it, or run this as an independent brand page.
                            </p>
                        )}
                    </div>
                )}

                {/* Avatar Upload */}
                <div className="flex items-center gap-3 mb-3">
                    <img
                        src={avatar}
                        alt="Avatar"
                        className="w-12 h-12 rounded-full object-cover border border-zinc-700"
                    />
                    <label className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold cursor-pointer">
                        Upload Photo
                        <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                </div>

                <div className="space-y-2.5 mb-4">
                    <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                            placeholder="handle"
                        />
                    </div>
                    <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Display Name</label>
                        <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                            placeholder="Display name"
                        />
                    </div>
                    <div>
                        <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white h-16 resize-none"
                        />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                        <div>
                            <p className="text-xs font-semibold">Private Account</p>
                            <p className="text-[10px] text-zinc-400">Only approved followers can see posts</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsPrivate((prev) => !prev)}
                            className={`w-11 h-6 rounded-full transition-colors relative ${
                                isPrivate ? 'bg-[#0095F6]' : 'bg-zinc-700'
                            }`}
                        >
                            <span
                                className={`block w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                                    isPrivate ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2 rounded-lg bg-zinc-800 text-xs font-semibold hover:bg-zinc-700"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        className="flex-1 py-2 rounded-lg bg-[#0095F6] text-xs font-semibold hover:bg-[#1877F2]"
                    >
                        Create
                    </button>
                </div>
            </div>
        </div>
    );
};
