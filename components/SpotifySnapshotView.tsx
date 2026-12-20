import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { useGame } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import { Release, Song } from '../types';
import { FastAverageColor } from 'fast-average-color';

const ScaledSnapshotModal: React.FC<{
    children: React.ReactNode;
    onBack: () => void;
    targetWidth?: number;
}> = ({ children, onBack, targetWidth = 760 }) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useLayoutEffect(() => {
        const updateScale = () => {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const contentH = contentRef.current?.offsetHeight || 600;
            const wScale = (vw - 24) / targetWidth;
            const hScale = (vh - 24) / contentH;
            setScale(Math.min(1, wScale, hScale));
        };
        updateScale();
        const observer = new ResizeObserver(updateScale);
        if (contentRef.current) observer.observe(contentRef.current);
        window.addEventListener('resize', updateScale);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', updateScale);
        };
    }, [targetWidth]);

    return (
        <div
            className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center overflow-hidden p-3"
            onClick={onBack}
        >
            <div
                ref={contentRef}
                className="shrink-0"
                style={{
                    width: `${targetWidth}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'center center',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>
    );
};

const SpotifySnapshotView: React.FC<{ release: Release; onBack: () => void; }> = ({ release, onBack }) => {
    const { gameState, activeArtist, activeArtistData, dispatch } = useGame();
    const { date } = gameState;
    const [dominantColor, setDominantColor] = useState('#1e3a8a'); // Default dark blue
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!release.coverArt) return;
        const fac = new FastAverageColor();
        fac.getColorAsync(release.coverArt, { algorithm: 'dominant' })
            .then(color => {
                setDominantColor(color.hex);
            })
            .catch(e => {
                console.error("Error getting color", e);
            });
    }, [release.coverArt]);

    const songs = activeArtistData?.songs || [];

    const releaseSongs = release.songIds.map(id => songs.find(s => s.id === id)).filter(Boolean) as Song[];
    
    // Group songs
    let standardSongs: Song[] = [];
    let deluxeSongs: Song[] = [];
    
    if (release.standardEditionId && activeArtistData?.releases) {
        const standard = activeArtistData.releases.find(r => r.id === release.standardEditionId);
        if (standard) {
            const standardSongIds = new Set(standard.songIds);
            standardSongs = releaseSongs.filter(s => standardSongIds.has(s.id));
            deluxeSongs = releaseSongs.filter(s => !standardSongIds.has(s.id));
        } else {
            standardSongs = releaseSongs;
        }
    } else {
        standardSongs = releaseSongs;
    }

    const hasDeluxe = deluxeSongs.length > 0;

    // Responsive scaling
    const [scale, setScale] = useState(1);
    
    useEffect(() => {
        const updateScale = () => {
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            
            // Base width of the snapshot
            const targetWidth = 800;
            
            // Estimate height (banner 192px + date 40px + header 48px + footer 44px + rows ~37px each)
            const rowCount = standardSongs.length + deluxeSongs.length + (hasDeluxe ? 2 : 0) + 1;
            const estimatedHeight = 192 + 40 + 60 + 60 + (rowCount * 45) + 64; // +64 for extra safe margin // 32px for padding
            
            const widthScale = (viewportWidth - 32) / targetWidth; // 32px padding
            const heightScale = (viewportHeight - 32) / estimatedHeight;
            
            // Use the smaller scale so it fits entirely, cap at 1
            setScale(Math.min(1, widthScale, heightScale));
        };
        
        updateScale();
        window.addEventListener('resize', updateScale);
        return () => window.removeEventListener('resize', updateScale);
    }, [standardSongs.length, deluxeSongs.length, hasDeluxe]);

    if (!activeArtist || !activeArtistData) return null;
    const isDaily = gameState.spotifySnapshotTimeframe === 'daily' || gameState.timeMode === 'daily';

    const getRowData = (song: Song) => {
        if (song.isTakenDown) {
            return {
                weekStreams: 0,
                prevStreams: 0,
                changePercentDisplay: '+0.00%',
                changeDisplay: '+0',
                netWeekly: 0,
            };
        }
        const rollingDailyWeek = song.dailyStreams?.length
            ? song.dailyStreams.slice(-7).reduce((a, b) => a + (b || 0), 0)
            : 0;
        const fullWeekStreams =
            (song.actualLastWeekStreams && song.actualLastWeekStreams > 0)
                ? song.actualLastWeekStreams
                : (song.lastWeekStreams && song.lastWeekStreams > 0)
                ? song.lastWeekStreams
                : rollingDailyWeek || (song.lastDayStreams ? song.lastDayStreams * 7 : 0);
        const fullPrevStreams =
            (song.actualPrevWeekStreams && song.actualPrevWeekStreams > 0)
                ? song.actualPrevWeekStreams
                : (song.prevWeekStreams || 0);

        const dailyStream = song.lastDayStreams || (song.dailyStreams?.[song.dailyStreams.length - 1]) || Math.round(fullWeekStreams / 7);
        const prevDailyStream = song.prevDayStreams || (song.dailyStreams && song.dailyStreams.length > 1 ? song.dailyStreams[song.dailyStreams.length - 2] : Math.round(fullPrevStreams / 7));

        const weekStreams = isDaily ? dailyStream : fullWeekStreams;
        const prevStreams = isDaily ? prevDailyStream : fullPrevStreams;
        
        let changePercentDisplay = '-';
        let changeDisplay = '-';
        
        if (prevStreams > 0) {
            const change = ((weekStreams - prevStreams) / prevStreams) * 100;
            changePercentDisplay = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
            const rawChange = weekStreams - prevStreams;
            changeDisplay = `${rawChange >= 0 ? '+' : ''}${rawChange.toLocaleString()}`;
        } else if (weekStreams > 0) {
            changePercentDisplay = '+NEW';
            changeDisplay = `+${weekStreams.toLocaleString()}`;
        }

        return { weekStreams, prevStreams, changePercentDisplay, changeDisplay, netWeekly: weekStreams };
    };


    const isUglyStyle = gameState.spotifySnapshotStyle === 'ugly';
    const isSimplisticStyle = gameState.spotifySnapshotStyle === 'simplistic';
    const isFathaStyle = gameState.spotifySnapshotStyle === 'fatha';
    const isModernStyle = gameState.spotifySnapshotStyle === 'modern';

    if (isModernStyle) {
        const totalStreams = releaseSongs.reduce((acc, song) => acc + (song.streams || 0), 0);
        const totalWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).weekStreams;
        }, 0);
        const totalPrevWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).prevStreams;
        }, 0);

        const overallNetChange = totalWeeklyStreams - totalPrevWeeklyStreams;
        const overallPct = totalPrevWeeklyStreams > 0 ? (overallNetChange / totalPrevWeeklyStreams) * 100 : 0;
        const isOverallPos = overallNetChange >= 0;

        const year = date?.year || 2026;
        const week = date?.week || 1;
        const dayValue = date?.day !== undefined ? date.day : 7;
        const dateObj = new Date(year, 0, (week - 1) * 7 + dayValue);
        const monthName = dateObj.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
        const day = dateObj.getDate();
        const yearNum = dateObj.getFullYear();
        const weekdayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
        const artistPortrait = activeArtist.image || activeArtist.imageUrl || release.coverArt;

        return (
            <ScaledSnapshotModal onBack={onBack} targetWidth={760}>
                <div className="w-full rounded-[24px] bg-gradient-to-b from-[#17171b] via-[#121216] to-[#0d0d10] border border-white/[0.08] p-6 text-white font-sans shadow-2xl overflow-hidden">
                    {/* Top Header Split */}
                    <div className="flex gap-5 items-stretch mb-5">
                        {/* Left: Vertical Artist Portrait Card */}
                        <div className="w-[196px] shrink-0 rounded-2xl overflow-hidden relative border border-white/10 shadow-xl bg-zinc-900 min-h-[245px]">
                            <img
                                src={artistPortrait}
                                alt={activeArtist.name}
                                className="w-full h-full object-cover object-top"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent pointer-events-none" />
                            <div className="absolute bottom-3.5 left-4 right-4 z-10">
                                <div className="text-white font-black text-base uppercase tracking-wide leading-tight line-clamp-2 drop-shadow">
                                    {activeArtist.name}
                                </div>
                                <div className="h-[3px] w-full mt-1.5 rounded-full bg-gradient-to-r from-[#ff2e55] via-[#ef4444] to-transparent" />
                            </div>
                        </div>

                        {/* Right: Title, Date, Stat Modules */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                            <div>
                                <h1 className="text-3xl font-bold text-white leading-[1.12] tracking-tight line-clamp-2 break-words">
                                    {release.title}
                                </h1>
                                <div className="h-[1.5px] w-full mt-1.5 bg-gradient-to-r from-[#ff2e55]/75 via-[#ef4444]/25 to-transparent" />
                                <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold uppercase tracking-wider mt-2.5">
                                    <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                                        <line x1="16" x2="16" y1="2" y2="6" />
                                        <line x1="8" x2="8" y1="2" y2="6" />
                                        <line x1="3" x2="21" y1="10" y2="10" />
                                    </svg>
                                    <span>{monthName} {day}, {yearNum} • {weekdayName}</span>
                                </div>
                            </div>

                            {/* Middle Row: Daily/Weekly Streams + Change */}
                            <div className="grid grid-cols-[1.35fr_1fr] gap-3">
                                <div className="bg-[#1a1a20] border border-white/[0.08] rounded-2xl px-4 py-3 flex flex-col justify-center">
                                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">
                                        {isDaily ? 'DAILY STREAMS' : 'WEEKLY STREAMS'}
                                    </span>
                                    <span className="text-[28px] font-bold text-white tracking-tight tabular-nums leading-none">
                                        {totalWeeklyStreams.toLocaleString()}
                                    </span>
                                </div>

                                <div className={`rounded-2xl px-4 py-3 flex flex-col justify-center ${
                                    isOverallPos
                                        ? 'bg-gradient-to-br from-[#10b981] to-[#059669] shadow-[0_8px_24px_-4px_rgba(16,185,129,0.45)]'
                                        : 'bg-gradient-to-br from-[#ff3b5c] to-[#e11d48] shadow-[0_8px_24px_-4px_rgba(244,63,94,0.5)]'
                                }`}>
                                    <span className="text-[10px] font-semibold text-white/85 uppercase tracking-widest mb-1">
                                        CHANGE
                                    </span>
                                    <span className="text-[26px] font-extrabold text-white tracking-tight tabular-nums leading-none flex items-center gap-1">
                                        <span>{isOverallPos ? '↑' : '↓'}</span>
                                        <span>{Math.abs(overallPct).toFixed(2)}%</span>
                                    </span>
                                </div>
                            </div>

                            {/* Bottom Row: Total Streams + Circular Cover Art */}
                            <div className="bg-[#1a1a20] border border-white/[0.08] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest block mb-0.5">
                                        TOTAL STREAMS
                                    </span>
                                    <span className="text-[26px] font-bold text-white tracking-tight tabular-nums leading-none block">
                                        {totalStreams.toLocaleString()}
                                    </span>
                                </div>
                                <img
                                    src={release.coverArt}
                                    alt={release.title}
                                    className="w-12 h-12 rounded-full object-cover border border-white/15 shadow-md shrink-0"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Track Table */}
                    <div className="w-full">
                        <div className="grid grid-cols-[2rem_1fr_7rem_5.5rem_5.5rem_7.5rem] gap-2 pb-2 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider border-b border-white/[0.08]">
                            <div></div>
                            <div>TRACK</div>
                            <div className="text-right">{isDaily ? 'DAILY STREAMS' : 'WEEKLY STREAMS'}</div>
                            <div className="text-right">CHANGE</div>
                            <div className="text-right">% CHANGE</div>
                            <div className="text-right">TOTAL</div>
                        </div>

                        <div className="max-h-[420px] overflow-y-auto scrollbar-thin">
                            {releaseSongs.map((song, i) => {
                                const row = getRowData(song);
                                const isTakenDown = !!song.isTakenDown;
                                const changeVal = isTakenDown ? 0 : (row.weekStreams - row.prevStreams);
                                const pctVal = (isTakenDown || row.prevStreams <= 0) ? 0 : ((changeVal / row.prevStreams) * 100);
                                const isPos = !isTakenDown && changeVal >= 0;

                                return (
                                    <div
                                        key={song.id}
                                        className="grid grid-cols-[2rem_1fr_7rem_5.5rem_5.5rem_7.5rem] gap-2 py-2 text-xs items-center border-b border-white/[0.05] hover:bg-white/[0.03] transition-colors"
                                    >
                                        <div className="text-zinc-500 font-medium text-xs text-center">
                                            {i + 1}
                                        </div>
                                        <div className="text-white font-medium text-xs truncate pr-2">
                                            {song.title}
                                        </div>
                                        <div className="text-right text-zinc-200 font-medium text-xs tabular-nums">
                                            {row.weekStreams.toLocaleString()}
                                        </div>
                                        <div className={`text-right font-medium text-xs tabular-nums ${isTakenDown ? 'text-zinc-500' : isPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                            {isTakenDown ? '0' : `${changeVal > 0 ? '+' : ''}${changeVal.toLocaleString()}`}
                                        </div>
                                        <div className={`text-right font-medium text-xs tabular-nums ${isTakenDown ? 'text-zinc-500' : isPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                            {isTakenDown ? '0.00%' : `${isPos ? '↑' : '↓'} ${Math.abs(pctVal).toFixed(2)}%`}
                                        </div>
                                        <div className="text-right text-zinc-200 font-medium text-xs tabular-nums">
                                            {(song.streams || 0).toLocaleString()}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* TOTAL Footer Row */}
                        <div className="grid grid-cols-[2rem_1fr_7rem_5.5rem_5.5rem_7.5rem] gap-2 pt-3 border-t border-white/[0.12] text-xs font-bold items-center">
                            <div></div>
                            <div className="text-white uppercase tracking-wider">TOTAL</div>
                            <div className="text-right text-white tabular-nums">
                                {totalWeeklyStreams.toLocaleString()}
                            </div>
                            <div className={`text-right tabular-nums ${isOverallPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                {overallNetChange > 0 ? '+' : ''}{overallNetChange.toLocaleString()}
                            </div>
                            <div className={`text-right tabular-nums ${isOverallPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                {isOverallPos ? '↑' : '↓'} {Math.abs(overallPct).toFixed(2)}%
                            </div>
                            <div className="text-right text-white tabular-nums">
                                {totalStreams.toLocaleString()}
                            </div>
                        </div>
                    </div>
                </div>
            </ScaledSnapshotModal>
        );
    }

    if (isFathaStyle) {
        const totalStreams = releaseSongs.reduce((acc, song) => acc + (song.streams || 0), 0);
        const totalWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).weekStreams;
        }, 0);
        const totalPrevWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).prevStreams;
        }, 0);

        const overallNetChange = totalWeeklyStreams - totalPrevWeeklyStreams;
        const overallPct = totalPrevWeeklyStreams > 0 ? (overallNetChange / totalPrevWeeklyStreams) * 100 : 0;
        const isOverallPos = overallNetChange >= 0;

        const year = date?.year || 2026;
        const week = date?.week || 1;
        const dayValue = date?.day !== undefined ? date.day : 7;
        const dateObj = new Date(year, 0, (week - 1) * 7 + dayValue);
        const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

        const modeText = gameState.difficultyMode 
            ? `${gameState.difficultyMode.charAt(0).toUpperCase() + gameState.difficultyMode.slice(1)} Mode`
            : (isDaily ? 'Daily Mode' : 'Weekly Mode');

        return (
            <ScaledSnapshotModal onBack={onBack} targetWidth={760}>
                <div 
                    className="w-full rounded-3xl p-5 shadow-2xl flex flex-col overflow-hidden transition-all duration-300"
                    style={{ backgroundColor: dominantColor }}
                >
                    {/* Header Area */}
                    <div className="bg-white/40 backdrop-blur-md rounded-2xl p-5 flex flex-row items-start justify-between gap-4 border border-white/50 shadow-sm shrink-0">
                        {/* Left & Middle: Cover, Info, Stats */}
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                            <img 
                                src={release.coverArt} 
                                className="w-24 h-24 rounded-2xl object-cover shadow-lg border border-white/40 shrink-0" 
                                alt="Cover" 
                            />
                            <div className="flex flex-col min-w-0 flex-1">
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight line-clamp-2 break-words drop-shadow-xs mb-1.5">
                                    {release.title}
                                </h1>
                                <div className="flex items-center gap-2 text-slate-800 text-sm font-bold mb-3 flex-wrap">
                                    {activeArtist.image && (
                                        <img src={activeArtist.image} className="w-5 h-5 rounded-full object-cover border border-white/60 shadow-xs" alt="Artist" />
                                    )}
                                    <span className="truncate max-w-[180px]">{activeArtist.name}</span>
                                    <svg className="w-3.5 h-3.5 text-blue-600 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                                        <line x1="16" x2="16" y1="2" y2="6"/>
                                        <line x1="8" x2="8" y1="2" y2="6"/>
                                        <line x1="3" x2="21" y1="10" y2="10"/>
                                    </svg>
                                    <span className="text-slate-700 font-semibold">{formattedDate}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/95 rounded-xl px-4 py-2 text-center shadow-xs border border-white/60 min-w-[125px]">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-0.5">
                                            {isDaily ? 'DAILY STREAMS' : 'WEEKLY STREAMS'}
                                        </span>
                                        <span className="text-base font-black text-emerald-600 block tabular-nums">
                                            +{totalWeeklyStreams.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="bg-white/95 rounded-xl px-4 py-2 text-center shadow-xs border border-white/60 min-w-[125px]">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-0.5">
                                            {isDaily ? 'DAILY TREND' : 'WEEKLY TREND'}
                                        </span>
                                        <span className={`text-base font-black tabular-nums block ${isOverallPos ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {isOverallPos ? '↗' : '↘'} {Math.abs(overallPct).toFixed(2)}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: Spotify Logo + Mode Text */}
                        <div className="flex items-center gap-2 text-slate-800 font-bold text-base shrink-0 self-center">
                            <svg className="w-5 h-5 text-slate-800 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.24 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.24 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                            </svg>
                            <span className="tracking-tight">{modeText}</span>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-sm border border-white/60 overflow-hidden mt-4 flex flex-col flex-1 min-h-0">
                        {/* Table Header */}
                        <div className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_5.5rem_5rem] px-5 py-3 border-b border-slate-200/60 text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">
                            <div className="col-span-2">Track</div>
                            <div className="text-right">Total</div>
                            <div className="text-right">{isDaily ? 'Daily' : 'Weekly'}</div>
                            <div className="text-right">Change</div>
                            <div className="text-right">%</div>
                        </div>

                        {/* Song Rows */}
                        <div className="overflow-y-auto max-h-[420px] scrollbar-thin">
                            {releaseSongs.map((song, i) => {
                                const row = getRowData(song);
                                const isTakenDown = !!song.isTakenDown;
                                const changeVal = isTakenDown ? 0 : (row.weekStreams - row.prevStreams);
                                const pctVal = (isTakenDown || row.prevStreams <= 0) ? 0 : ((changeVal / row.prevStreams) * 100);
                                const isPos = !isTakenDown && changeVal >= 0;
                                const totalStreamsCount = song.streams || 0;

                                return (
                                    <div 
                                        key={song.id} 
                                        className={`grid grid-cols-[2.5rem_1fr_7.5rem_6rem_5.5rem_5rem] px-5 py-2.5 text-sm items-center border-b border-slate-200/40 hover:bg-white/50 transition-colors ${
                                            i % 2 === 1 ? 'bg-black/[0.02]' : 'bg-transparent'
                                        }`}
                                    >
                                        <div className="font-extrabold text-blue-600 text-sm text-center shrink-0 w-6">
                                            {i + 1}
                                        </div>
                                        <div className="font-bold text-slate-900 text-sm truncate pr-2">
                                            {song.title}
                                        </div>
                                        <div className="text-right text-slate-700 font-medium text-sm tabular-nums">
                                            {totalStreamsCount.toLocaleString()}
                                        </div>
                                        <div className="text-right text-slate-900 font-bold text-sm tabular-nums">
                                            +{row.weekStreams.toLocaleString()}
                                        </div>
                                        <div className={`text-right font-semibold text-sm tabular-nums ${isTakenDown ? 'text-slate-400' : isPos ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {isTakenDown ? '0' : `${isPos ? '↑' : '↓'} ${Math.abs(changeVal).toLocaleString()}`}
                                        </div>
                                        <div className={`text-right font-bold text-sm tabular-nums ${isTakenDown ? 'text-slate-400' : isPos ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {isTakenDown ? '+0.00' : `${isPos ? '+' : ''}${pctVal.toFixed(2)}`}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Footer Total Row */}
                        <div className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_5.5rem_5rem] px-5 py-3.5 bg-white/70 border-t border-slate-300 text-sm font-black text-slate-900 items-center shrink-0">
                            <div className="col-span-2 text-slate-900 font-black">
                                Total
                            </div>
                            <div className="text-right text-slate-900 tabular-nums font-black">
                                {totalStreams.toLocaleString()}
                            </div>
                            <div className="text-right text-slate-900 tabular-nums font-black">
                                +{totalWeeklyStreams.toLocaleString()}
                            </div>
                            <div className={`text-right tabular-nums font-black ${isOverallPos ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {isOverallPos ? '↑' : '↓'} {Math.abs(overallNetChange).toLocaleString()}
                            </div>
                            <div className={`text-right tabular-nums font-black ${isOverallPos ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {isOverallPos ? '+' : ''}{overallPct.toFixed(2)}
                            </div>
                        </div>
                    </div>
                </div>
            </ScaledSnapshotModal>
        );
    }

    if (isSimplisticStyle) {
        const totalStreams = releaseSongs.reduce((acc, song) => acc + (song.streams || 0), 0);
        const totalWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).weekStreams;
        }, 0);
        const totalPrevWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).prevStreams;
        }, 0);

        const overallNetChange = totalWeeklyStreams - totalPrevWeeklyStreams;
        const overallPct = totalPrevWeeklyStreams > 0 ? (overallNetChange / totalPrevWeeklyStreams) * 100 : 0;
        const isOverallPos = overallNetChange >= 0;

        const year = date?.year || 2026;
        const week = date?.week || 1;
        const dayValue = date?.day !== undefined ? date.day : 7;
        const dateObj = new Date(year, 0, (week - 1) * 7 + dayValue);
        const monthName = dateObj.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
        const day = dateObj.getDate();
        const weekdayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

        return (
            <ScaledSnapshotModal onBack={onBack} targetWidth={760}>
                <div 
                    className="w-full bg-[#101114] border border-zinc-800 p-6 text-white font-sans shadow-2xl rounded-3xl flex flex-col overflow-hidden"
                >
                    {/* Header Area */}
                    <div className="flex flex-row gap-6 items-start mb-6 border-b border-zinc-800 pb-6 shrink-0">
                        {/* Left: Cover Art & Artist Name */}
                        <div className="w-32 flex flex-col items-center shrink-0">
                            <div className="relative w-full aspect-square shadow-2xl rounded-2xl overflow-hidden border border-zinc-800">
                                <img src={release.coverArt} className="w-full h-full object-cover" alt="Cover" />
                            </div>
                            <div className="text-zinc-300 font-extrabold text-xs mt-2.5 uppercase tracking-wider text-center line-clamp-2 w-full">
                                {activeArtist.name}
                            </div>
                        </div>

                        {/* Right: Album Title, Date, 3 Stat Columns */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                                <h1 className="text-3xl font-black text-white leading-tight tracking-tight uppercase mb-1 line-clamp-2 break-words">
                                    {release.title}
                                </h1>
                                <div className="text-zinc-400 text-xs font-bold flex items-center gap-1.5 uppercase tracking-wide mb-4">
                                    <span>📅</span> {monthName} {day} • {weekdayName}
                                </div>
                            </div>

                            {/* 3 Metric Cards Row */}
                            <div className="grid grid-cols-3 gap-3 items-center">
                                {/* Weekly / Daily Streams */}
                                <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3.5 flex flex-col justify-center">
                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                                        {isDaily ? 'DAILY STREAMS' : 'WEEKLY STREAMS'}
                                    </span>
                                    <span className="text-2xl font-black text-white tracking-tight tabular-nums">
                                        {totalWeeklyStreams.toLocaleString()}
                                    </span>
                                </div>

                                {/* Change Badge */}
                                <div className={`rounded-2xl p-3.5 flex flex-col justify-center items-center text-center shadow-lg transition-colors ${
                                    isOverallPos ? 'bg-[#10b981]' : 'bg-[#e11d48]'
                                }`}>
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/85 mb-1">
                                        CHANGE
                                    </span>
                                    <span className="text-2xl font-black text-white tracking-tight flex items-center gap-0.5 tabular-nums">
                                        <span>{isOverallPos ? '↑' : '↓'}</span>
                                        <span>{Math.abs(overallPct).toFixed(2)}%</span>
                                    </span>
                                </div>

                                {/* Total Streams */}
                                <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3.5 flex flex-col justify-center">
                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                                        TOTAL STREAMS
                                    </span>
                                    <span className="text-2xl font-black text-white tracking-tight tabular-nums">
                                        {totalStreams.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="w-full flex flex-col flex-1 min-h-0">
                        <div className="w-full flex flex-col flex-1">
                            {/* Header Row */}
                            <div className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_6rem_7.5rem] gap-2 pb-2.5 text-xs font-bold text-zinc-400 border-b border-zinc-800 uppercase tracking-wider shrink-0">
                                <div className="col-span-2">TRACK</div>
                                <div className="text-right">{isDaily ? 'DAILY STREAMS' : 'WEEKLY STREAMS'}</div>
                                <div className="text-right">CHANGE</div>
                                <div className="text-right">% CHANGE</div>
                                <div className="text-right">TOTAL</div>
                            </div>

                            {/* Song Rows */}
                            <div className="overflow-y-auto max-h-[420px] scrollbar-thin">
                                {releaseSongs.map((song, i) => {
                                    const row = getRowData(song);
                                    const isPos = !song.isTakenDown && (row.weekStreams - row.prevStreams) >= 0;
                                    const changeVal = song.isTakenDown ? 0 : (row.weekStreams - row.prevStreams);
                                    const pctVal = (song.isTakenDown || row.prevStreams <= 0) ? 0 : ((changeVal / row.prevStreams) * 100);

                                    return (
                                        <div 
                                            key={song.id} 
                                            className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_6rem_7.5rem] gap-2 py-2.5 text-sm items-center border-b border-zinc-900/60 hover:bg-zinc-800/30 transition-colors"
                                        >
                                            <div className="flex items-center gap-2 col-span-2 min-w-0">
                                                <span className="text-zinc-500 font-bold text-xs shrink-0 w-4">
                                                    {i + 1}
                                                </span>
                                                <span className="truncate font-bold text-white uppercase tracking-tight">
                                                    {song.title}
                                                </span>
                                            </div>
                                            <div className="text-right font-medium text-white tabular-nums">
                                                {row.weekStreams.toLocaleString()}
                                            </div>
                                            <div className={`text-right font-semibold tabular-nums ${song.isTakenDown ? 'text-zinc-400' : isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {song.isTakenDown ? '+0' : `${changeVal > 0 ? '+' : ''}${changeVal.toLocaleString()}`}
                                            </div>
                                            <div className={`text-right font-bold tabular-nums ${song.isTakenDown ? 'text-zinc-400' : isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {song.isTakenDown ? '+0.00%' : `${isPos ? '↑' : '↓'} ${Math.abs(pctVal).toFixed(2)}%`}
                                            </div>
                                            <div className="text-right font-medium text-white tabular-nums">
                                                {(song.streams || 0).toLocaleString()}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Footer Total */}
                            <div className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_6rem_7.5rem] gap-2 pt-3 border-t border-zinc-800 text-sm font-extrabold items-center shrink-0">
                                <div className="col-span-2 text-white uppercase tracking-wider">
                                    TOTAL
                                </div>
                                <div className="text-right text-white tabular-nums">
                                    {totalWeeklyStreams.toLocaleString()}
                                </div>
                                <div className={`text-right tabular-nums ${isOverallPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {overallNetChange > 0 ? '+' : ''}{overallNetChange.toLocaleString()}
                                </div>
                                <div className={`text-right tabular-nums ${isOverallPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {isOverallPos ? '↑' : '↓'} {Math.abs(overallPct).toFixed(2)}%
                                </div>
                                <div className="text-right text-white tabular-nums">
                                    {totalStreams.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ScaledSnapshotModal>
        );
    }

    if (isUglyStyle) {
        const totalStreams = releaseSongs.reduce((acc, song) => acc + (song.streams || 0), 0);
        const totalWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).weekStreams;
        }, 0);
        const totalPrevWeeklyStreams = releaseSongs.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).prevStreams;
        }, 0);

        const overallNetChange = totalWeeklyStreams - totalPrevWeeklyStreams;
        const overallPct = totalPrevWeeklyStreams > 0 ? (overallNetChange / totalPrevWeeklyStreams) * 100 : 0;
        const isOverallPos = overallNetChange >= 0;

        const year = date?.year || 2026;
        const week = date?.week || 1;
        const dayValue = date?.day !== undefined ? date.day : 7;
        const dateObj = new Date(year, 0, (week - 1) * 7 + dayValue);
        const monthName = dateObj.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
        const day = dateObj.getDate();
        const yearNum = dateObj.getFullYear();
        const weekdayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

        return (
            <ScaledSnapshotModal onBack={onBack} targetWidth={760}>
                <div 
                    className="w-full bg-[#0d0e0f] border border-zinc-800/80 p-6 text-white font-mono shadow-2xl rounded-2xl flex flex-col overflow-hidden"
                >
                    {/* Header Area */}
                    <div className="flex gap-6 items-start mb-6 border-b border-zinc-800/60 pb-6 shrink-0">
                        {/* Left: Cover Art & Artist Name */}
                        <div className="w-[24%] flex flex-col items-center shrink-0">
                            <div className="relative w-full aspect-square shadow-[0_0_25px_rgba(0,0,0,0.9)] border border-zinc-800 rounded-sm overflow-hidden">
                                <img src={release.coverArt} className="w-full h-full object-cover" alt="Cover" />
                            </div>
                            <div className="text-zinc-300 font-sans font-bold text-xs mt-3 uppercase tracking-wider text-center line-clamp-2 w-full">
                                {activeArtist.name}
                            </div>
                        </div>

                        {/* Right: Album Title, Date, Large Stream Stat */}
                        <div className="w-[76%] flex flex-col justify-between min-h-[140px] pl-2 min-w-0">
                            <div>
                                <h1 className="text-3xl font-sans font-extrabold text-white leading-tight tracking-tight uppercase mb-2 line-clamp-2 break-words">
                                    {release.title}
                                </h1>
                                <div className="text-zinc-400 text-xs flex items-center gap-2 uppercase font-mono tracking-wider mb-4">
                                    <span>📅</span> {monthName} {day}, {yearNum} | {weekdayName}
                                </div>
                            </div>

                            {/* Large Streams Box */}
                            <div className="flex items-center gap-4 mb-3 flex-wrap">
                                <span className="text-zinc-400 text-2xl font-bold font-mono">↗</span>
                                <div className="text-4xl font-mono font-black text-white tracking-tight tabular-nums">
                                    {totalWeeklyStreams.toLocaleString()}
                                </div>
                                <div className={`${isOverallPos ? 'bg-[#16a34a]' : 'bg-[#dc2626]'} text-white text-sm font-extrabold font-mono px-3 py-1.5 rounded flex items-center gap-1 tabular-nums`}>
                                    {isOverallPos ? '↑ ' : '↓ '}{Math.abs(overallPct).toFixed(2)}%
                                </div>
                            </div>

                            {/* Total Streams Bar */}
                            <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono uppercase tracking-wider border-t border-zinc-800/40 pt-2.5">
                                <span>☑</span>
                                <span className="text-white font-bold tabular-nums">{totalStreams.toLocaleString()}</span>
                                <span className="text-zinc-500 font-normal">| TOTAL STREAMS</span>
                            </div>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="w-full flex flex-col flex-1 min-h-0">
                        <div className="w-full flex flex-col flex-1">
                            {/* Header Row */}
                            <div className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_5.5rem_7.5rem] gap-2 p-2 text-xs font-bold text-[#22c55e] border-b border-zinc-800 font-mono uppercase tracking-wider shrink-0">
                                <div className="col-span-2">TRACK</div>
                                <div className="text-right">{isDaily ? 'DAILY STREAMS' : 'WEEKLY STREAMS'}</div>
                                <div className="text-right">CHANGE</div>
                                <div className="text-right">%CHANGE</div>
                                <div className="text-right">TOTAL</div>
                            </div>

                            {/* Track Rows */}
                            <div className="py-1 pr-1 space-y-0.5 overflow-y-auto max-h-[420px] scrollbar-thin">
                                {releaseSongs.map((song, i) => {
                                    const data = getRowData(song);
                                    const streamCount = data.weekStreams;
                                    const prev = data.prevStreams;
                                    const rawChange = streamCount - prev;
                                    const pctChange = prev > 0 ? (rawChange / prev) * 100 : 0;
                                    const isPos = rawChange >= 0;

                                    return (
                                        <div 
                                            key={song.id} 
                                            className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_5.5rem_7.5rem] gap-2 px-2 py-2 text-xs items-center hover:bg-zinc-800/40 transition-colors border-b border-zinc-900/40"
                                        >
                                            <div className="flex items-center gap-2 col-span-2 min-w-0">
                                                <span className="text-[#22c55e] font-mono font-bold text-xs shrink-0 w-5">
                                                    {i + 1}
                                                </span>
                                                <span className="truncate font-sans font-medium text-white text-xs">
                                                    {song.title}
                                                </span>
                                            </div>
                                            <div className="text-right text-white font-mono text-xs tabular-nums">
                                                {streamCount.toLocaleString()}
                                            </div>
                                            <div className={`text-right font-mono text-xs tabular-nums ${isPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                                {isPos ? '+' : ''}{rawChange.toLocaleString()}
                                            </div>
                                            <div className={`text-right font-mono text-xs tabular-nums ${isPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                                {isPos ? '↑ ' : '↓ '}{Math.abs(pctChange).toFixed(2)}%
                                            </div>
                                            <div className="text-right text-white font-mono text-xs tabular-nums">
                                                {(song.streams || 0).toLocaleString()}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* TOTAL Footer Row */}
                            <div className="grid grid-cols-[2.5rem_1fr_7.5rem_6rem_5.5rem_7.5rem] gap-2 p-2 text-xs font-bold items-center border-t border-zinc-800 mt-2 pt-3 font-mono shrink-0">
                                <div className="col-span-2 flex items-center">
                                    <span className="bg-[#22c55e] text-black text-xs font-extrabold px-1.5 py-0.5 rounded-xs font-mono uppercase">
                                        TOTAL
                                    </span>
                                </div>
                                <div className="text-right text-white font-mono tabular-nums">
                                    {totalWeeklyStreams.toLocaleString()}
                                </div>
                                <div className={`text-right font-mono tabular-nums ${isOverallPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                    {isOverallPos ? '+' : ''}{overallNetChange.toLocaleString()}
                                </div>
                                <div className={`text-right font-mono tabular-nums ${isOverallPos ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                                    {overallPct.toFixed(2)}%
                                </div>
                                <div className="text-right text-white font-mono tabular-nums">
                                    {totalStreams.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ScaledSnapshotModal>
        );
    }

    const renderRows = (songsToRender: Song[]) => {
        return songsToRender.map((song, index) => {
            const data = getRowData(song);
            const isNegative = data.netWeekly < 0;
            const isChangeNegative = data.changePercentDisplay.startsWith('-');
            return (
                <tr key={song.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-100/50'}>
                    <td className="p-2 font-bold text-black border border-gray-300 text-center">{song.title}</td>
                    <td className="text-center p-2 text-gray-700 border border-gray-300">{(song.streams || 0).toLocaleString()}</td>
                    <td className={`text-center p-2 font-bold border border-gray-300 ${isNegative ? 'text-red-600' : 'text-gray-800'}`}>
                        {isNegative ? '' : '+'}{data.netWeekly.toLocaleString()}
                    </td>
                    <td className={`text-center p-2 font-semibold border border-gray-300 ${isChangeNegative ? 'text-red-600' : 'text-green-600'}`}>
                        {data.changePercentDisplay}
                    </td>
                    <td className={`text-center p-2 font-semibold border border-gray-300 ${isChangeNegative ? 'text-red-600' : 'text-green-600'}`}>
                        {data.changeDisplay}
                    </td>
                </tr>
            );
        });
    };

    const renderSubtotal = (songsList: Song[], label: string, bgColor: string) => {
        const totalStreams = songsList.reduce((acc, song) => acc + (song.streams || 0), 0);
        const totalWeeklyStreams = songsList.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).weekStreams;
        }, 0);
        const totalPrevWeeklyStreams = songsList.reduce((acc, song) => {
            if (song.isTakenDown) return acc;
            return acc + getRowData(song).prevStreams;
        }, 0);

        let changePercentDisplay = '-';
        let changeDisplay = '-';
        if (totalPrevWeeklyStreams > 0) {
            const change = ((totalWeeklyStreams - totalPrevWeeklyStreams) / totalPrevWeeklyStreams) * 100;
            changePercentDisplay = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
            const rawChange = totalWeeklyStreams - totalPrevWeeklyStreams;
            changeDisplay = `${rawChange >= 0 ? '+' : ''}${rawChange.toLocaleString()}`;
        } else if (totalWeeklyStreams > 0) {
            changePercentDisplay = '+NEW';
            changeDisplay = `+${totalWeeklyStreams.toLocaleString()}`;
        }

        return (
            <tr className="font-bold text-white border-y border-gray-300" style={{ backgroundColor: bgColor }}>
                <td className="p-2 text-center border-r border-gray-300/30">{label}</td>
                <td className="text-center p-2 border-r border-gray-300/30">{totalStreams.toLocaleString()}</td>
                <td className={`text-center p-2 border-r border-gray-300/30`}>
                    {totalWeeklyStreams >= 0 ? '+' : ''}{totalWeeklyStreams.toLocaleString()}
                </td>
                <td className={`text-center p-2 border-r border-gray-300/30`}>
                    {changePercentDisplay}
                </td>
                <td className={`text-center p-2`}>
                    {changeDisplay}
                </td>
            </tr>
        );
    };

    const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = await storeUploadedImageInVault(file, { maxWidth: 1280, maxHeight: 720 });
            dispatch({ type: 'UPDATE_SNAPSHOT_BANNER', payload: { releaseId: release.id, bannerUrl: url }});
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center overflow-hidden" onClick={onBack}>
            <div 
                className="w-[800px] shadow-2xl rounded-lg overflow-hidden relative font-sans shrink-0" 
                onClick={e => e.stopPropagation()} 
                style={{ 
                    transform: `scale(${scale})`, 
                    transformOrigin: 'center center'
                }}
            >
                
                {/* Banner Area */}
                <div 
                    className="w-full h-48 bg-zinc-800 relative cursor-pointer group flex items-center justify-between px-8 border-b-4 border-black overflow-hidden"
                    onClick={() => fileInputRef.current?.click()}
                    style={{ 
                        backgroundImage: release.snapshotBanner ? `url(${release.snapshotBanner})` : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                >
                    <div className="absolute inset-0 bg-black/40 z-0 group-hover:bg-black/50 transition-colors" />
                    
                    <div className="relative z-10 flex items-center gap-6">
                        <img src={release.coverArt} className="w-32 h-32 rounded-sm shadow-xl" alt="Cover" />
                    </div>
                    
                    <div className="relative z-10 flex-grow text-center pointer-events-none">
                         {!release.snapshotBanner ? (
                            <div className="flex flex-col items-center">
                                <h1 className="text-5xl font-black text-white uppercase tracking-tighter drop-shadow-lg">{release.title}</h1>
                                <span className="text-white/80 font-bold mt-2">Tap to upload custom banner</span>
                            </div>
                         ) : null}
                    </div>

                    <div className="relative z-10 font-bold text-white/50 italic pointer-events-none">
                         Charts by Red Mic
                    </div>
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleBannerUpload} className="hidden" />
                </div>

                {/* Date Row */}
                <div className="p-2 text-center text-white font-bold tracking-wide" style={{ backgroundColor: dominantColor }}>
                    {isDaily ? `Day ${((date?.week || 1) - 1) * 7 + (date?.day !== undefined ? date.day : 7)}, ${date?.year || 2026}` : `Week ${date?.week || 1}, ${date?.year || 2026}`}
                </div>

                {/* Table */}
                <div className="bg-white text-black">
                    <table className="w-full text-sm border-collapse">
                        <thead className="bg-black text-white">
                            <tr>
                                <th className="text-center p-3 font-bold border border-gray-600">Song</th>
                                <th className="text-center p-3 font-bold border border-gray-600">Total Streams</th>
                                <th className="text-center p-3 font-bold border border-gray-600">{isDaily ? 'Daily Streams' : 'Weekly Streams'}</th>
                                <th className="text-center p-3 font-bold border border-gray-600">% Change</th>
                                <th className="text-center p-3 font-bold border border-gray-600">Net Change</th>
                            </tr>
                        </thead>
                        <tbody>
                            {renderRows(standardSongs)}
                            {hasDeluxe && renderSubtotal(standardSongs, "Standard Album", dominantColor)}
                            {hasDeluxe && renderRows(deluxeSongs)}
                            {hasDeluxe && renderSubtotal(deluxeSongs, "Deluxe", dominantColor + 'cc')} {/* Slight transparency for deluxe */}
                        </tbody>
                        <tfoot>
                            {renderSubtotal(releaseSongs, "TOTAL", "#000000")}
                        </tfoot>
                    </table>
                </div>

                {/* Footer */}
                <div className="p-3 flex justify-between items-center text-sm font-semibold text-gray-600 bg-white border-t border-gray-300">
                    <span className="flex items-center gap-2">
                        <img src={activeArtist.image} className="w-5 h-5 rounded-full" alt="Artist"/>
                        @Red Mic
                    </span>
                    {gameState.difficultyMode && (
                        <span className="text-xs uppercase opacity-50 tracking-wider">
                            {gameState.difficultyMode} MODE
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SpotifySnapshotView;
