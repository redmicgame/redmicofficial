import React, { useMemo, useState, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import DadaAwardIcon from './icons/DadaAwardIcon';
import CameraIcon from './icons/CameraIcon';

const DadaView: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [currentYearIndex, setCurrentYearIndex] = useState(0);
    const [showAllNominees, setShowAllNominees] = useState(false);

    const dadaHistory = activeArtistData?.dadaHistory || [];
    const songs = activeArtistData?.songs ?? [];
    const releases = activeArtistData?.releases ?? [];
    const bannerUrl =
        activeArtistData?.dadaBanner ||
        'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=1200&h=400&fit=crop';

    const wins = useMemo(() => dadaHistory.filter((g) => g.isWinner).length, [dadaHistory]);
    const nominations = useMemo(() => dadaHistory.length, [dadaHistory]);
    const visionaryWin = useMemo(
        () =>
            Boolean(activeArtistData?.hasWonDadaVisionary) ||
            dadaHistory.some((g) => g.category === 'K-Pop Music Visionary' && g.isWinner),
        [activeArtistData?.hasWonDadaVisionary, dadaHistory],
    );

    const awardsByYear = useMemo(() => {
        const grouped: { [year: number]: typeof dadaHistory } = {};
        for (const award of dadaHistory) {
            if (!grouped[award.year]) grouped[award.year] = [];
            grouped[award.year].push(award);
        }
        return Object.entries(grouped).sort(([a], [b]) => parseInt(b) - parseInt(a));
    }, [dadaHistory]);

    const currentYearNomCats = useMemo(() => {
        if (!gameState.dadaCurrentYearNominations || !activeArtist) return [];
        if (showAllNominees) return gameState.dadaCurrentYearNominations;
        return gameState.dadaCurrentYearNominations.filter((cat) =>
            cat.nominees.some((n) => n.artistName === activeArtist.name),
        );
    }, [gameState.dadaCurrentYearNominations, activeArtist, showAllNominees]);

    if (!activeArtist || !activeArtistData) return null;

    const getItemCoverArt = (itemId: string) => {
        const song = songs.find((s) => s.id === itemId);
        if (song?.coverArt) return song.coverArt;
        const release = releases.find((r) => r.id === itemId);
        if (release?.coverArt) return release.coverArt;
        return activeArtist.image;
    };

    const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = await storeUploadedImageInVault(file, { maxWidth: 1280, maxHeight: 720 });
            dispatch({ type: 'UPDATE_DADA_BANNER', payload: url });
        }
    };

    const safeYearEntry = awardsByYear[currentYearIndex];

    return (
        <div className="h-full w-full bg-zinc-950 text-white flex flex-col overflow-y-auto">
            {/* Hero / Banner */}
            <div
                className="relative h-60 flex-shrink-0 cursor-pointer group bg-gradient-to-r from-fuchsia-950 via-purple-950 to-amber-950 overflow-hidden"
                onClick={() => fileInputRef.current?.click()}
            >
                <img
                    src={bannerUrl}
                    alt="DADA Awards Banner"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-55 group-hover:opacity-75 transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/45 to-black/60" />

                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        dispatch({ type: 'CHANGE_VIEW', payload: 'game' });
                    }}
                    className="absolute top-4 left-4 p-2.5 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md z-10 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                    aria-label="Back to game"
                >
                    <ArrowLeftIcon className="w-6 h-6 text-white" />
                </button>

                <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5">
                    <CameraIcon className="w-4 h-4 text-fuchsia-400" />
                    Change Banner
                </div>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleBannerUpload}
                    accept="image/*"
                    className="hidden"
                />

                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="p-3 bg-fuchsia-600/30 border border-fuchsia-400/50 rounded-2xl backdrop-blur-md shadow-lg shadow-fuchsia-950/50 shrink-0">
                            <DadaAwardIcon className="w-8 h-8 text-amber-300" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs uppercase tracking-widest font-black text-fuchsia-300">
                                @DADAawards · K-Pop Only Academy
                            </p>
                            <h1 className="text-2xl sm:text-4xl font-black tracking-tight truncate">
                                DADA Awards
                            </h1>
                            <p className="text-xs text-zinc-300 truncate">{activeArtist.name}</p>
                        </div>
                    </div>
                    {visionaryWin && (
                        <div className="hidden sm:flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 rounded-full backdrop-blur-md shrink-0">
                            <span className="text-amber-300 text-xs font-black">
                                ★ K-Pop Music Visionary
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <main className="flex-grow p-4 md:p-6 max-w-4xl mx-auto w-full flex flex-col gap-5 pb-20">
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-zinc-900/70 border border-fuchsia-500/30 p-4 rounded-2xl text-center">
                        <p className="text-4xl sm:text-5xl font-black tabular-nums bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-fuchsia-400 to-purple-400">
                            {wins}
                        </p>
                        <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 mt-1">
                            DADA Wins
                        </p>
                    </div>
                    <div className="bg-zinc-900/70 border border-purple-500/30 p-4 rounded-2xl text-center">
                        <p className="text-4xl sm:text-5xl font-black tabular-nums bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-zinc-100">
                            {nominations}
                        </p>
                        <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 mt-1">
                            DADA Nominations
                        </p>
                    </div>
                </div>

                {/* Annual Timeline Strip */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-fuchsia-300 uppercase tracking-wider">
                            Annual DADA Schedule ({gameState.date.year})
                        </span>
                        <span className="text-zinc-400 tabular-nums">
                            Current: Week {gameState.date.week}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                        Week 24 Submissions (K-Pop music only) · Week 28 Nominations Revealed on @DADAawards &amp; Performances Selected · Week 30 DADA Award Show
                    </p>
                </div>

                {/* Active Week 28-29 Nominations Preview */}
                {gameState.dadaCurrentYearNominations && gameState.dadaCurrentYearNominations.length > 0 && (
                    <section className="bg-zinc-900/60 border border-fuchsia-500/30 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-black text-white">
                                    {gameState.date.year} DADA Official Nominees
                                </h2>
                                <p className="text-xs text-zinc-400">
                                    Ceremony &amp; winners revealed in Week 30
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAllNominees((prev) => !prev)}
                                className="text-xs font-bold text-fuchsia-300 hover:text-fuchsia-200 px-3 py-1.5 rounded-lg bg-fuchsia-500/15 border border-fuchsia-500/30 min-h-[36px]"
                            >
                                {showAllNominees ? 'My Nominations' : 'All 8 Categories'}
                            </button>
                        </div>

                        {currentYearNomCats.length === 0 ? (
                            <p className="text-xs text-zinc-400 py-3">
                                You weren&apos;t nominated in this year&apos;s shortlist. Toggle &ldquo;All 8 Categories&rdquo; to inspect the full nominee lineup.
                            </p>
                        ) : (
                            <div className="space-y-2.5">
                                {currentYearNomCats.map((cat) => {
                                    const playerNom = cat.nominees.find((n) => n.artistName === activeArtist.name);
                                    return (
                                        <div
                                            key={cat.name}
                                            className={`p-3 rounded-xl border ${
                                                playerNom
                                                    ? 'bg-fuchsia-950/30 border-fuchsia-500/40'
                                                    : 'bg-zinc-950/60 border-zinc-800'
                                            }`}
                                        >
                                            <p className="text-xs font-black text-amber-300 uppercase tracking-wider">
                                                {cat.name}
                                            </p>
                                            {playerNom && (
                                                <p className="text-sm font-bold text-white mt-0.5">
                                                    Nominee: {playerNom.fandomName || playerNom.itemName}
                                                </p>
                                            )}
                                            <div className="mt-1.5 space-y-0.5">
                                                {cat.nominees.map((nom, i) => (
                                                    <p
                                                        key={`${cat.name}-${nom.artistId}-${i}`}
                                                        className={`text-xs truncate ${
                                                            nom.artistName === activeArtist.name
                                                                ? 'text-fuchsia-300 font-bold'
                                                                : 'text-zinc-400'
                                                        }`}
                                                    >
                                                        • {nom.fandomName ? `${nom.fandomName} (${nom.artistName})` : `${nom.itemName} — ${nom.artistName}`}
                                                    </p>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}

                {/* Archive History */}
                <div className="flex-grow flex flex-col min-h-0 bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4">
                    {safeYearEntry ? (
                        <>
                            <div className="border-b border-fuchsia-500/30 pb-3 mb-4 flex justify-between items-center">
                                <div>
                                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                                        <span>{parseInt(safeYearEntry[0])} DADA Awards</span>
                                        <span className="text-xs bg-fuchsia-600/30 border border-fuchsia-500/40 text-fuchsia-200 px-2 py-0.5 rounded-full font-bold tabular-nums">
                                            {safeYearEntry[1].filter((a) => a.isWinner).length} Won
                                        </span>
                                    </h2>
                                    <p className="text-xs text-zinc-400">
                                        Week 30 Ceremony Results
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setCurrentYearIndex((p) => Math.max(0, p - 1))}
                                        disabled={currentYearIndex === 0}
                                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 transition-colors"
                                    >
                                        <ChevronLeftIcon className="w-5 h-5" />
                                    </button>
                                    <span className="text-xs text-zinc-400 font-mono tabular-nums px-1">
                                        {currentYearIndex + 1} / {awardsByYear.length}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCurrentYearIndex((p) =>
                                                Math.min(awardsByYear.length - 1, p + 1),
                                            )
                                        }
                                        disabled={currentYearIndex === awardsByYear.length - 1}
                                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 transition-colors"
                                    >
                                        <ChevronRightIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {safeYearEntry[1].map((award, idx) => {
                                    const isWin = award.isWinner;
                                    const displayLabel = award.fandomName
                                        ? `${award.fandomName} (Fandom)`
                                        : award.itemName;
                                    return (
                                        <div
                                            key={`${award.itemId}-${award.category}-${idx}`}
                                            className={`flex items-center gap-4 p-3.5 rounded-xl border transition-all ${
                                                isWin
                                                    ? 'bg-gradient-to-r from-fuchsia-950/50 via-zinc-900/80 to-amber-950/30 border-amber-400/50'
                                                    : 'bg-zinc-900/40 border-zinc-800/80'
                                            }`}
                                        >
                                            <img
                                                src={getItemCoverArt(award.itemId)}
                                                alt={displayLabel}
                                                referrerPolicy="no-referrer"
                                                className="w-14 h-14 rounded-lg object-cover border border-zinc-700/50 shrink-0 bg-zinc-800"
                                            />
                                            <div className="flex-grow min-w-0">
                                                <span
                                                    className={`inline-block text-[11px] font-black px-2 py-0.5 rounded uppercase tracking-wider mb-1 ${
                                                        isWin
                                                            ? 'bg-gradient-to-r from-amber-400 to-fuchsia-400 text-black'
                                                            : 'bg-zinc-800 text-zinc-400'
                                                    }`}
                                                >
                                                    {isWin ? 'Winner' : 'Nominee'}
                                                </span>
                                                <p className="text-sm font-bold text-zinc-100 truncate">
                                                    {displayLabel}
                                                </p>
                                                <p className="text-xs text-zinc-400">{award.category}</p>
                                            </div>
                                            {isWin && (
                                                <div className="p-2 bg-fuchsia-600/20 border border-fuchsia-400/30 rounded-xl shrink-0">
                                                    <DadaAwardIcon className="w-6 h-6 text-amber-300" />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-zinc-400 space-y-3">
                            <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-3xl">
                                <DadaAwardIcon className="w-14 h-14 text-zinc-500" />
                            </div>
                            <p className="font-bold text-lg text-zinc-200">No DADA Awards History Yet</p>
                            <p className="text-xs text-zinc-400 max-w-sm">
                                Only K-Pop music is eligible. Release K-Pop singles or albums, submit your entries in Week 24, catch nominations &amp; performances in Week 28, and watch the ceremony in Week 30.
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default DadaView;
