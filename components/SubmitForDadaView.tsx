import React, { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { DadaCategoryName, FycBannerData } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import DadaAwardIcon from './icons/DadaAwardIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import ForYourConsiderationBanner from './ForYourConsiderationBanner';
import { getArtistColorAvatar } from '../constants';
import {
    DADA_CATEGORIES,
    getArtistFandomDisplay,
    getDadaEligibleAlbumsForYear,
    getDadaEligibleRapSongsForYear,
    getDadaEligibleSongsForYear,
    hasReleasedKpopMusicInYear,
    isDadaNewArtistEligible,
    isDadaVisionaryEligible,
} from '../utils/dadaUtils';

const SubmitForDadaView: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
    const { date } = gameState;
    const [selections, setSelections] = useState<{ [key in DadaCategoryName]?: string }>({});
    const [showBannerPreview, setShowBannerPreview] = useState(false);

    const songs = activeArtistData?.songs ?? [];
    const releases = activeArtistData?.releases ?? [];

    const hasKpopThisYear = useMemo(
        () => hasReleasedKpopMusicInYear(songs, releases, date.year),
        [songs, releases, date.year],
    );
    const eligibleKpopSongs = useMemo(
        () => getDadaEligibleSongsForYear(songs, releases, date.year),
        [songs, releases, date.year],
    );
    const eligibleKpopRapSongs = useMemo(
        () => getDadaEligibleRapSongsForYear(songs, releases, date.year),
        [songs, releases, date.year],
    );
    const eligibleKpopAlbums = useMemo(
        () => getDadaEligibleAlbumsForYear(songs, releases, date.year),
        [songs, releases, date.year],
    );
    const visionaryEligible = useMemo(
        () => isDadaVisionaryEligible(activeArtistData || undefined, songs, releases, date.year),
        [activeArtistData, songs, releases, date.year],
    );
    const newArtistEligible = useMemo(
        () => isDadaNewArtistEligible(activeArtistData || undefined, songs, releases, date.year),
        [activeArtistData, songs, releases, date.year],
    );

    const artistName = activeArtist?.name || 'Artist';
    const fandomDisplay = activeArtist ? getArtistFandomDisplay(activeArtist, artistName) : `${artistName} Stans`;

    const previewSubmissions = useMemo(() => {
        return Object.entries(selections)
            .filter(([_, itemId]) => Boolean(itemId))
            .map(([category, itemId]) => {
                const cat = category as DadaCategoryName;
                let itemName = artistName;
                if (cat === 'Best Album') {
                    itemName = eligibleKpopAlbums.find((a) => a.id === itemId)?.title || artistName;
                } else if (cat === 'Best Song') {
                    itemName = eligibleKpopSongs.find((s) => s.id === itemId)?.title || artistName;
                } else if (cat === 'Best K-Rap') {
                    itemName = eligibleKpopRapSongs.find((s) => s.id === itemId)?.title || artistName;
                } else if (cat === 'Best Stans') {
                    itemName = fandomDisplay;
                }
                return { category: cat, itemName, itemId: itemId! };
            });
    }, [selections, artistName, eligibleKpopAlbums, eligibleKpopSongs, eligibleKpopRapSongs, fandomDisplay]);

    if (!activeArtist || !activeArtistData) return null;

    const handleSubmit = () => {
        const submissions = Object.entries(selections)
            .filter(([_, itemId]) => Boolean(itemId))
            .map(([category, itemId]) => {
                const cat = category as DadaCategoryName;
                let itemName = activeArtist.name;
                let fandomName: string | undefined;

                if (cat === 'Best Album') {
                    itemName = eligibleKpopAlbums.find((a) => a.id === itemId)?.title || activeArtist.name;
                } else if (cat === 'Best Song') {
                    itemName = eligibleKpopSongs.find((s) => s.id === itemId)?.title || activeArtist.name;
                } else if (cat === 'Best K-Rap') {
                    itemName = eligibleKpopRapSongs.find((s) => s.id === itemId)?.title || activeArtist.name;
                } else if (cat === 'Best Stans') {
                    fandomName = fandomDisplay;
                    itemName = fandomDisplay;
                } else {
                    itemName = activeArtist.name;
                }

                return {
                    artistId: activeArtist.id,
                    category: cat,
                    itemId: itemId!,
                    itemName,
                    ...(fandomName ? { fandomName } : {}),
                };
            });

        const email =
            activeArtistData.inbox.find(
                (e) => e.offer?.type === 'dadaSubmission' && !e.offer.isSubmitted,
            ) || activeArtistData.inbox.find((e) => e.offer?.type === 'dadaSubmission');

        dispatch({
            type: 'SUBMIT_FOR_DADA',
            payload: {
                submissions,
                emailId: email ? email.id : 'dada_submission_fallback',
            },
        });
    };

    const albumSub = previewSubmissions.find((s) => s.category === 'Best Album');
    const fycPreviewData: FycBannerData = {
        id: 'dada-preview',
        awardShow: 'DADA',
        awardShowTitle: 'FOR YOUR DADA AWARDS CONSIDERATION',
        artistId: activeArtist.id,
        artistName: activeArtist.name,
        artistImage:
            activeArtist.image ||
            activeArtistData.artistImages?.[0] ||
            getArtistColorAvatar(activeArtist.name),
        mainProjectName: albumSub ? albumSub.itemName : activeArtist.name,
        submissions: previewSubmissions,
        date,
    };

    const hasAnySelection = Object.keys(selections).length > 0;

    return (
        <div className="h-full w-full bg-zinc-950 text-white flex flex-col overflow-hidden">
            <header className="p-4 flex items-center justify-between sticky top-0 bg-gradient-to-r from-fuchsia-950 via-purple-950 to-zinc-900 backdrop-blur-md z-20 border-b border-fuchsia-700/40">
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'inbox' })}
                        className="p-2 rounded-full hover:bg-white/10 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                        <ArrowLeftIcon className="w-6 h-6" />
                    </button>
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 bg-fuchsia-600/30 border border-fuchsia-400/40 rounded-lg shrink-0">
                            <DadaAwardIcon className="w-6 h-6 text-amber-300" />
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-lg sm:text-xl font-black tracking-tight truncate">
                                DADA Awards Submissions ({date.year})
                            </h1>
                            <p className="text-xs text-zinc-400 truncate">
                                K-Pop music only · Nominations Week 28 · Show Week 30
                            </p>
                        </div>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!hasAnySelection}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-lg text-sm shrink-0 min-h-[44px]"
                >
                    <CheckCircleIcon className="w-4 h-4" />
                    <span>Submit</span>
                </button>
            </header>

            <main className="flex-grow p-4 md:p-6 max-w-4xl mx-auto w-full space-y-5 overflow-y-auto pb-24">
                <div className="bg-gradient-to-br from-fuchsia-950/40 via-zinc-900/70 to-amber-950/20 border border-fuchsia-600/30 p-4 rounded-xl text-xs text-zinc-300 space-y-1.5">
                    <p className="font-bold text-white">
                        Official DADA Awards Eligibility ({date.year})
                    </p>
                    <p>
                        Only K-Pop music released in {date.year} is eligible. Artists who have not released K-Pop music this year cannot be nominated in Artist Of The Year, Fan&apos;s Choice, Best Stans, or any other category.
                    </p>
                    <p className="text-fuchsia-300 font-medium">
                        Week 24: Submissions · Week 28: @DADAawards Nominations &amp; Performers Selected · Week 30: Award Show
                    </p>
                </div>

                {!hasKpopThisYear && (
                    <div className="bg-rose-950/40 border border-rose-500/40 p-4 rounded-xl text-sm text-rose-200 space-y-1">
                        <p className="font-bold">No K-Pop Music Released in {date.year}</p>
                        <p className="text-xs text-rose-300/90">
                            You have not released any K-Pop songs or K-Pop albums in {date.year}. Release K-Pop music in the Studio &amp; Release Hub to compete at future DADA Awards!
                        </p>
                    </div>
                )}

                <div className="space-y-4">
                    {DADA_CATEGORIES.map((cat) => {
                        let options: { id: string; title: string; subtitle?: string }[] = [];
                        let disabled = false;
                        let disabledText = '';
                        let badgeLabel = '';

                        if (!hasKpopThisYear) {
                            disabled = true;
                            disabledText = `Requires K-Pop music released in ${date.year}.`;
                        } else if (cat === 'Artist Of The Year') {
                            options = [
                                {
                                    id: activeArtist.id,
                                    title: activeArtist.name,
                                    subtitle: `${eligibleKpopSongs.length} K-Pop track(s) released in ${date.year}`,
                                },
                            ];
                        } else if (cat === 'Best Album') {
                            options = eligibleKpopAlbums.map((a) => ({
                                id: a.id,
                                title: a.title,
                                subtitle: `${a.type} · ${(a.firstWeekStreams || 0).toLocaleString()} first-week streams`,
                            }));
                            if (options.length === 0) {
                                disabled = true;
                                disabledText = `No K-Pop albums or EPs released in ${date.year}.`;
                            }
                        } else if (cat === 'Best Song') {
                            badgeLabel = 'K-Pop Only';
                            options = eligibleKpopSongs.map((s) => ({
                                id: s.id,
                                title: s.title,
                                subtitle: `K-Pop · ${s.streams.toLocaleString()} streams`,
                            }));
                            if (options.length === 0) {
                                disabled = true;
                                disabledText = `No K-Pop songs released in ${date.year}.`;
                            }
                        } else if (cat === 'Best K-Rap') {
                            badgeLabel = 'K-Pop + Trap Only';
                            options = eligibleKpopRapSongs.map((s) => ({
                                id: s.id,
                                title: s.title,
                                subtitle: `K-Pop / Trap · ${s.streams.toLocaleString()} streams`,
                            }));
                            if (options.length === 0) {
                                disabled = true;
                                disabledText = `Requires a K-Pop song with the Trap subgenre released in ${date.year}.`;
                            }
                        } else if (cat === "Fan's Choice") {
                            badgeLabel = 'Artist Nominated';
                            options = [
                                {
                                    id: activeArtist.id,
                                    title: activeArtist.name,
                                    subtitle: 'Artist Fan Vote Entry',
                                },
                            ];
                        } else if (cat === 'Best Stans') {
                            badgeLabel = 'Fandom Nominated';
                            options = [
                                {
                                    id: `fandom_${activeArtist.id}`,
                                    title: fandomDisplay,
                                    subtitle: `Official fandom of ${activeArtist.name}`,
                                },
                            ];
                        } else if (cat === 'K-Pop Music Visionary') {
                            badgeLabel = 'Once in a Lifetime';
                            if (!visionaryEligible) {
                                disabled = true;
                                disabledText = 'Already won K-Pop Music Visionary (once in a lifetime).';
                            } else {
                                options = [
                                    {
                                        id: activeArtist.id,
                                        title: activeArtist.name,
                                        subtitle: 'Lifetime Visionary Honor',
                                    },
                                ];
                            }
                        } else if (cat === 'Best New Artist') {
                            badgeLabel = 'Debut Year';
                            if (!newArtistEligible) {
                                disabled = true;
                                disabledText = 'Only eligible in your debut release year with K-Pop music.';
                            } else {
                                options = [
                                    {
                                        id: activeArtist.id,
                                        title: activeArtist.name,
                                        subtitle: 'K-Pop Debut Artist Entry',
                                    },
                                ];
                            }
                        }

                        const selectedValue = selections[cat] || '';

                        return (
                            <div
                                key={cat}
                                className={`p-4 rounded-xl border transition-all ${
                                    selectedValue
                                        ? 'bg-zinc-900/90 border-fuchsia-500/60'
                                        : 'bg-zinc-900/40 border-zinc-800'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <label htmlFor={`dada-${cat}`} className="text-base font-bold text-zinc-100">
                                        {cat}
                                    </label>
                                    <div className="flex items-center gap-2">
                                        {badgeLabel && (
                                            <span className="text-[11px] font-semibold text-amber-300">
                                                {badgeLabel}
                                            </span>
                                        )}
                                        {selectedValue && (
                                            <span className="text-[11px] font-bold text-fuchsia-300">
                                                Selected
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {disabled ? (
                                    <div className="text-xs text-zinc-400 bg-zinc-800/50 p-3 rounded-lg border border-zinc-700/50 italic">
                                        {disabledText}
                                    </div>
                                ) : (
                                    <select
                                        id={`dada-${cat}`}
                                        value={selectedValue}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSelections((prev) => {
                                                const next = { ...prev };
                                                if (val) next[cat] = val;
                                                else delete next[cat];
                                                return next;
                                            });
                                        }}
                                        className="w-full bg-zinc-950/80 border border-zinc-700 focus:border-fuchsia-500 text-zinc-100 text-sm rounded-lg p-3 outline-none"
                                    >
                                        <option value="">-- Choose entry to submit --</option>
                                        {options.map((opt) => (
                                            <option key={opt.id} value={opt.id}>
                                                {opt.title} {opt.subtitle ? `(${opt.subtitle})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800">
                    <p className="text-xs text-zinc-400">
                        @DADAawards reveals official nominations &amp; stage performers in Week 28.
                    </p>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {hasAnySelection && (
                            <button
                                type="button"
                                onClick={() => setShowBannerPreview(true)}
                                className="px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-amber-300 border border-amber-500/30 font-bold rounded-xl text-sm"
                            >
                                FYC Preview
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={!hasAnySelection}
                            className="flex-1 sm:flex-none px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2"
                        >
                            <CheckCircleIcon className="w-5 h-5" />
                            <span>Submit {Object.keys(selections).length} Entry{Object.keys(selections).length === 1 ? '' : 's'}</span>
                        </button>
                    </div>
                </div>
            </main>

            {showBannerPreview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
                    <div className="relative max-w-xl w-full max-h-[92vh] overflow-y-auto rounded-3xl">
                        <div className="flex justify-between items-center mb-3 px-2">
                            <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-300">
                                DADA Awards FYC Banner Preview
                            </span>
                            <button
                                type="button"
                                onClick={() => setShowBannerPreview(false)}
                                className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1 rounded-full text-xs font-semibold"
                            >
                                Close
                            </button>
                        </div>
                        <ForYourConsiderationBanner bannerData={fycPreviewData} isInteractive={false} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubmitForDadaView;
