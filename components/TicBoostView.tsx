import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import { Song, TicBoostCampaign } from '../types';
import {
    TICBOOST_MAX_POOL,
    TICBOOST_MAX_WEEKS,
    TICBOOST_MIN_POOL,
    TICBOOST_MIN_WEEKS,
    estimateCampaignPreview,
    formatCompact,
    formatMoneyCompact,
    getFeaturedArtistName,
} from '../utils/ticBoost';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import TikTokIcon from './icons/TikTokIcon';
import TicBoostIcon from './icons/TicBoostIcon';

const POOL_PRESETS = [10_000, 50_000, 250_000, 1_000_000, 5_000_000, 10_000_000];

// Logarithmic slider mapping (0..1000) -> ($10,000..$10,000,000)
const sliderToPool = (val: number): number => {
    const minLog = Math.log10(TICBOOST_MIN_POOL);
    const maxLog = Math.log10(TICBOOST_MAX_POOL);
    const raw = Math.pow(10, minLog + (val / 1000) * (maxLog - minLog));
    if (raw >= 1_000_000) return Math.round(raw / 50_000) * 50_000;
    if (raw >= 100_000) return Math.round(raw / 10_000) * 10_000;
    return Math.round(raw / 1_000) * 1_000;
};

const poolToSlider = (pool: number): number => {
    const clamped = Math.max(TICBOOST_MIN_POOL, Math.min(TICBOOST_MAX_POOL, pool));
    const minLog = Math.log10(TICBOOST_MIN_POOL);
    const maxLog = Math.log10(TICBOOST_MAX_POOL);
    return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 1000);
};

const CheckCircle: React.FC = () => (
    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
            <path
                fillRule="evenodd"
                d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 111.414-1.42l2.793 2.794 6.793-6.794a1 1 0 011.414 0z"
                clipRule="evenodd"
            />
        </svg>
    </span>
);

const CrossCircle: React.FC = () => (
    <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
            <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
            />
        </svg>
    </span>
);

const VinylHeroCover: React.FC<{ coverArt: string; title: string }> = ({ coverArt, title }) => (
    <div className="relative w-28 h-24 sm:w-36 sm:h-28 shrink-0 select-none">
        {/* Vinyl disc peeking out */}
        <div
            className="absolute right-0 top-1.5 w-20 h-20 sm:w-24 sm:h-24 rounded-full shadow-lg"
            style={{
                background:
                    'radial-gradient(circle at center, #FFE600 0 14%, #111 15% 19%, #27272a 20% 21%, #09090b 22% 45%, #27272a 46% 47%, #09090b 48% 100%)',
                transform: 'rotate(-6deg)',
            }}
        />
        {/* Sleeve art */}
        <div
            className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden shadow-xl bg-zinc-900 border border-black/15"
            style={{ transform: 'rotate(-4deg)' }}
        >
            {coverArt ? (
                <img
                    src={coverArt}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-[#FFE600] font-black text-xl">
                    {title.slice(0, 1).toUpperCase()}
                </div>
            )}
        </div>
    </div>
);

const TicBoostView: React.FC = () => {
    const { activeArtist, activeArtistData, dispatch } = useGame();
    const campaigns: TicBoostCampaign[] = useMemo(
        () => activeArtistData?.ticBoostCampaigns || [],
        [activeArtistData?.ticBoostCampaigns],
    );

    const releasedSongs: Song[] = useMemo(() => {
        if (!activeArtistData) return [];
        return (activeArtistData.songs || [])
            .filter((s) => s.isReleased && !s.isTakenDown)
            .sort((a, b) => (b.lastWeekStreams || b.streams || 0) - (a.lastWeekStreams || a.streams || 0));
    }, [activeArtistData]);

    const [mode, setMode] = useState<'list' | 'detail' | 'create'>(() =>
        campaigns.length > 0 ? 'detail' : 'create',
    );
    const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
        campaigns[0]?.id || null,
    );
    const [detailTab, setDetailTab] = useState<'brief' | 'rules' | 'insights'>('brief');
    const [selectedSoundVersionId, setSelectedSoundVersionId] = useState<string>('');
    const [editingOpen, setEditingOpen] = useState(true);
    const [subjectsOpen, setSubjectsOpen] = useState(true);
    const [copyMessage, setCopyMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Create form state
    const [selectedSongId, setSelectedSongId] = useState<string>(releasedSongs[0]?.id || '');
    const [fundingSource, setFundingSource] = useState<'personal' | 'label'>('personal');
    const [poolAmount, setPoolAmount] = useState<number>(100_000);
    const [durationWeeks, setDurationWeeks] = useState<number>(2);
    const [encourageFeaturedVerse, setEncourageFeaturedVerse] = useState<boolean>(true);
    const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

    const selectedSong = releasedSongs.find((s) => s.id === selectedSongId) || releasedSongs[0] || null;
    const selectedSongFeatured = selectedSong ? getFeaturedArtistName(selectedSong) : undefined;

    const preview = useMemo(() => {
        if (!selectedSong || !activeArtistData) return null;
        return estimateCampaignPreview({
            poolAmount,
            durationWeeks,
            song: selectedSong,
            encourageFeaturedVerse: Boolean(encourageFeaturedVerse && selectedSongFeatured),
            artistPopularity: activeArtistData.popularity || 20,
        });
    }, [selectedSong, poolAmount, durationWeeks, encourageFeaturedVerse, selectedSongFeatured, activeArtistData]);

    if (!activeArtist || !activeArtistData) return null;

    const personalBalance = activeArtistData.money || 0;
    const labelBudget = activeArtistData.contract?.marketingBudget || 0;
    const hasLabelContract = Boolean(activeArtistData.contract);
    const availableFunds = fundingSource === 'label' ? labelBudget : personalBalance;

    const activeCampaign: TicBoostCampaign | null =
        campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0] || null;

    const handleOpenDetail = (campaign: TicBoostCampaign) => {
        setSelectedCampaignId(campaign.id);
        setSelectedSoundVersionId(campaign.selectedVersionId);
        setDetailTab('brief');
        setConfirmCancelId(null);
        setMode('detail');
    };

    const handleCopyLink = () => {
        if (!activeCampaign) return;
        const shareText = `TicBoost · ${activeCampaign.songTitle} (${formatMoneyCompact(activeCampaign.poolAmount)} pool · ${activeCampaign.totalPostsGained.toLocaleString()} TocTic posts)`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareText).catch(() => {});
        }
        setCopyMessage('Brief copied');
        window.setTimeout(() => setCopyMessage(null), 1800);
    };

    const handleLaunch = () => {
        setErrorMessage(null);
        if (!selectedSong) {
            setErrorMessage('Release a song first before launching a TicBoost campaign.');
            return;
        }
        if (poolAmount < TICBOOST_MIN_POOL || poolAmount > TICBOOST_MAX_POOL) {
            setErrorMessage('Pool amount must be between $10,000 and $10,000,000.');
            return;
        }
        if (durationWeeks < TICBOOST_MIN_WEEKS || durationWeeks > TICBOOST_MAX_WEEKS) {
            setErrorMessage('Duration must be between 1 and 4 weeks.');
            return;
        }
        if (fundingSource === 'label' && !hasLabelContract) {
            setErrorMessage('You need an active record label contract to spend label marketing budget.');
            return;
        }
        if (poolAmount > availableFunds) {
            setErrorMessage(
                fundingSource === 'label'
                    ? `Insufficient label marketing budget ($${labelBudget.toLocaleString()} available).`
                    : `Insufficient personal funds ($${personalBalance.toLocaleString()} available).`,
            );
            return;
        }

        dispatch({
            type: 'START_TICBOOST_CAMPAIGN',
            payload: {
                songId: selectedSong.id,
                poolAmount,
                fundingSource,
                durationWeeks,
                encourageFeaturedVerse: Boolean(encourageFeaturedVerse && selectedSongFeatured),
            },
        });
        setSelectedCampaignId(null);
        setDetailTab('brief');
        setMode('detail');
    };

    const handleBack = () => {
        if (mode === 'detail' && campaigns.length > 1) {
            setMode('list');
            return;
        }
        if (mode === 'create' && campaigns.length > 0) {
            setMode('list');
            return;
        }
        dispatch({ type: 'CHANGE_VIEW', payload: 'game' });
    };

    const getSongCover = (song: Song) => {
        const rel = activeArtistData.releases.find((r) => r.songIds.includes(song.id));
        return song.coverArt || rel?.coverArt || activeArtist.image || '';
    };

    const getRankDelta = (start?: number | null, current?: number | null) => {
        if (!start || !current) return null;
        return start - current;
    };

    const renderTopBar = () => (
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200 px-4 h-14 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
                <button
                    onClick={handleBack}
                    className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center hover:bg-zinc-100 active:scale-95 transition-all shrink-0 text-black"
                    aria-label="Back"
                >
                    <ArrowLeftIcon className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-1.5 text-[15px] min-w-0">
                    <button
                        onClick={() => (campaigns.length > 0 ? setMode('list') : dispatch({ type: 'CHANGE_VIEW', payload: 'game' }))}
                        className="font-bold text-black hover:underline whitespace-nowrap shrink-0"
                    >
                        Campaigns
                    </button>
                    <span className="text-zinc-300">/</span>
                    <span className="text-zinc-600 font-medium truncate">TicBoost</span>
                </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                {mode === 'detail' && activeCampaign && (
                    <button
                        onClick={handleCopyLink}
                        className="text-sm font-semibold text-black hover:bg-zinc-100 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                        {copyMessage || 'Copy brief'}
                    </button>
                )}
                {mode !== 'create' && (
                    <button
                        onClick={() => {
                            setErrorMessage(null);
                            if (!selectedSongId && releasedSongs[0]) setSelectedSongId(releasedSongs[0].id);
                            setMode('create');
                        }}
                        className="bg-black text-white text-sm font-semibold px-3.5 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                    >
                        New
                    </button>
                )}
            </div>
        </header>
    );

    const renderList = () => (
        <div className="max-w-3xl mx-auto px-4 py-6 pb-20 space-y-6">
            <div className="flex items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-black">TicBoost</h1>
                    <p className="text-sm text-zinc-600 mt-1">
                        Fund creator pools to spark viral TocTic sounds and climb the charts.
                    </p>
                </div>
                <button
                    onClick={() => setMode('create')}
                    className="bg-[#FFE600] hover:bg-[#F2DA00] text-black font-bold text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                    Start campaign
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-zinc-100 rounded-2xl p-4">
                    <div className="text-zinc-500 text-xs font-medium">Personal Funds</div>
                    <div className="text-xl font-black text-black tabular-nums mt-0.5">
                        {formatMoneyCompact(personalBalance)}
                    </div>
                </div>
                <div className="bg-zinc-100 rounded-2xl p-4">
                    <div className="text-zinc-500 text-xs font-medium">Label Marketing</div>
                    <div className="text-xl font-black text-black tabular-nums mt-0.5">
                        {hasLabelContract ? formatMoneyCompact(labelBudget) : 'No deal'}
                    </div>
                </div>
            </div>

            {campaigns.length === 0 ? (
                <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-8 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFE600] text-black flex items-center justify-center mx-auto mb-3">
                        <TicBoostIcon className="w-7 h-7" />
                    </div>
                    <h2 className="font-bold text-lg text-black">No campaigns yet</h2>
                    <p className="text-sm text-zinc-600 mt-1 max-w-sm mx-auto">
                        Put $10K–$10M into a creator pool for 1 to 4 weeks to drive TocTic videos and streaming lifts.
                    </p>
                    <button
                        onClick={() => setMode('create')}
                        className="mt-5 bg-black text-white font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-zinc-800"
                    >
                        Launch first campaign
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {campaigns.map((camp) => {
                        const isActive = camp.status === 'active';
                        const viralDelta = getRankDelta(camp.startViralRank, camp.currentViralRank);
                        return (
                            <button
                                key={camp.id}
                                onClick={() => handleOpenDetail(camp)}
                                className="w-full text-left rounded-3xl overflow-hidden transition-transform active:scale-[0.99] border border-zinc-200 hover:border-zinc-400"
                            >
                                <div
                                    className="p-5 flex items-center justify-between gap-4"
                                    style={{
                                        backgroundColor: isActive ? '#FFE600' : '#F4F4F5',
                                        backgroundImage: isActive
                                            ? 'radial-gradient(rgba(0,0,0,0.08) 1.2px, transparent 1.2px)'
                                            : undefined,
                                        backgroundSize: '8px 8px',
                                    }}
                                >
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-black/80 flex items-center gap-2">
                                            <span>{camp.status === 'active' ? 'Active' : camp.status === 'cancelled' ? 'Ended early' : 'Completed'}</span>
                                            <span>·</span>
                                            <span className="tabular-nums">
                                                {isActive
                                                    ? `${camp.weeksRemaining}w left`
                                                    : `Wk ${camp.endsAt.week}, ${camp.endsAt.year}`}
                                            </span>
                                        </div>
                                        <h3 className="text-2xl font-black tracking-tight text-black mt-1 truncate">
                                            {camp.songTitle}
                                        </h3>
                                        <p className="text-sm font-medium text-black/75 truncate">
                                            {camp.artistName}
                                            {camp.featuredArtist ? ` feat. ${camp.featuredArtist}` : ''}
                                        </p>
                                    </div>
                                    <VinylHeroCover coverArt={camp.coverArt} title={camp.songTitle} />
                                </div>
                                <div className="bg-white px-5 py-3.5 grid grid-cols-3 gap-3 text-xs">
                                    <div>
                                        <div className="text-zinc-500">Pool</div>
                                        <div className="font-bold text-black tabular-nums text-sm">
                                            {formatMoneyCompact(camp.poolAmount)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-zinc-500">TocTic Posts</div>
                                        <div className="font-bold text-black tabular-nums text-sm">
                                            +{formatCompact(camp.totalPostsGained)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-zinc-500">Viral 50</div>
                                        <div className="font-bold text-black tabular-nums text-sm">
                                            {camp.currentViralRank ? `#${camp.currentViralRank}` : '—'}
                                            {viralDelta && viralDelta > 0 ? (
                                                <span className="text-emerald-700 ml-1">↑{viralDelta}</span>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );

    const renderCreate = () => (
        <div className="max-w-3xl mx-auto px-4 py-6 pb-28 space-y-6">
            <div>
                <h1 className="text-3xl font-black tracking-tight text-black">Start a TicBoost campaign</h1>
                <p className="text-sm text-zinc-600 mt-1">
                    Put funds into a creator pool to trigger TocTic sound posts, chart climbs, and streaming boosts.
                </p>
            </div>

            {releasedSongs.length === 0 ? (
                <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-8 text-center">
                    <h2 className="font-bold text-lg text-black">No released songs available</h2>
                    <p className="text-sm text-zinc-600 mt-1">
                        Release a single or album first to launch a TicBoost creator campaign.
                    </p>
                </div>
            ) : (
                <>
                    {/* Song Picker */}
                    <section className="space-y-2.5">
                        <div className="flex items-baseline justify-between">
                            <h2 className="font-bold text-base text-black">1. Choose a song</h2>
                            <span className="text-xs text-zinc-500">{releasedSongs.length} released</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                            {releasedSongs.map((song) => {
                                const isSelected = selectedSong?.id === song.id;
                                const feat = getFeaturedArtistName(song);
                                const isViralTrait = song.trait === 'TocTic Hit' || song.trait === 'TikTok Hit';
                                return (
                                    <button
                                        key={song.id}
                                        onClick={() => {
                                            setSelectedSongId(song.id);
                                            setEncourageFeaturedVerse(Boolean(feat));
                                        }}
                                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                                            isSelected
                                                ? 'border-black bg-[#FFE600]/20 ring-1 ring-black'
                                                : 'border-zinc-200 bg-white hover:border-zinc-400'
                                        }`}
                                    >
                                        <img
                                            src={getSongCover(song)}
                                            alt={song.title}
                                            referrerPolicy="no-referrer"
                                            className="w-12 h-12 rounded-lg object-cover bg-zinc-200 shrink-0"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="font-bold text-sm text-black truncate">{song.title}</div>
                                            <div className="text-xs text-zinc-600 truncate">
                                                {feat ? `feat. ${feat}` : song.genre || 'Single'}
                                            </div>
                                            <div className="text-[11px] text-zinc-500 tabular-nums mt-0.5">
                                                {formatCompact(song.tocticPosts || 0)} posts
                                                {isViralTrait ? ' · Viral dynamic' : ''}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* Funding Source */}
                    <section className="space-y-2.5">
                        <h2 className="font-bold text-base text-black">2. Funding source</h2>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setFundingSource('personal')}
                                className={`p-4 rounded-2xl border text-left transition-all ${
                                    fundingSource === 'personal'
                                        ? 'border-black bg-black text-white'
                                        : 'border-zinc-200 bg-white text-black hover:border-zinc-400'
                                }`}
                            >
                                <div className={`text-xs font-medium ${fundingSource === 'personal' ? 'text-zinc-300' : 'text-zinc-500'}`}>
                                    Personal Funds
                                </div>
                                <div className="text-lg font-black tabular-nums mt-0.5">
                                    {formatMoneyCompact(personalBalance)}
                                </div>
                            </button>
                            <button
                                onClick={() => hasLabelContract && setFundingSource('label')}
                                disabled={!hasLabelContract}
                                className={`p-4 rounded-2xl border text-left transition-all ${
                                    !hasLabelContract
                                        ? 'border-zinc-200 bg-zinc-50 text-zinc-400 cursor-not-allowed'
                                        : fundingSource === 'label'
                                            ? 'border-black bg-black text-white'
                                            : 'border-zinc-200 bg-white text-black hover:border-zinc-400'
                                }`}
                            >
                                <div className={`text-xs font-medium ${fundingSource === 'label' ? 'text-zinc-300' : 'text-zinc-500'}`}>
                                    Label Marketing Budget
                                </div>
                                <div className="text-lg font-black tabular-nums mt-0.5">
                                    {hasLabelContract ? formatMoneyCompact(labelBudget) : 'No active deal'}
                                </div>
                            </button>
                        </div>
                    </section>

                    {/* Pool Amount */}
                    <section className="space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                            <h2 className="font-bold text-base text-black">3. Creator pool</h2>
                            <span className="text-xs text-zinc-500 tabular-nums">$10K – $10M</span>
                        </div>
                        <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-4">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-3xl font-black tracking-tight text-black tabular-nums">
                                    ${poolAmount.toLocaleString()}
                                </span>
                                <input
                                    type="number"
                                    min={TICBOOST_MIN_POOL}
                                    max={TICBOOST_MAX_POOL}
                                    step={5000}
                                    value={poolAmount}
                                    onChange={(e) => {
                                        const v = Number(e.target.value);
                                        if (!Number.isNaN(v)) {
                                            setPoolAmount(Math.max(TICBOOST_MIN_POOL, Math.min(TICBOOST_MAX_POOL, v)));
                                        }
                                    }}
                                    className="w-36 px-3 py-2 rounded-lg border border-zinc-300 bg-white text-sm font-bold text-black text-right tabular-nums"
                                />
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={1000}
                                value={poolToSlider(poolAmount)}
                                onChange={(e) => setPoolAmount(sliderToPool(Number(e.target.value)))}
                                className="w-full accent-black cursor-pointer"
                            />
                            <div className="flex flex-wrap gap-2">
                                {POOL_PRESETS.map((preset) => (
                                    <button
                                        key={preset}
                                        onClick={() => setPoolAmount(preset)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                                            poolAmount === preset
                                                ? 'bg-black text-white'
                                                : 'bg-white border border-zinc-200 text-black hover:border-zinc-400'
                                        }`}
                                    >
                                        {formatMoneyCompact(preset)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Duration */}
                    <section className="space-y-2.5">
                        <h2 className="font-bold text-base text-black">4. Duration</h2>
                        <div className="grid grid-cols-4 gap-2.5">
                            {[1, 2, 3, 4].map((wk) => (
                                <button
                                    key={wk}
                                    onClick={() => setDurationWeeks(wk)}
                                    className={`py-3 rounded-xl border font-bold text-sm transition-colors ${
                                        durationWeeks === wk
                                            ? 'bg-black text-white border-black'
                                            : 'bg-white text-black border-zinc-200 hover:border-zinc-400'
                                    }`}
                                >
                                    {wk} {wk === 1 ? 'Week' : 'Weeks'}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Featured Artist Verse Option */}
                    {selectedSongFeatured && (
                        <section className="bg-[#FFF9D6] border border-[#EFE07B] rounded-2xl p-4 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <h3 className="font-bold text-sm text-black">
                                    Encourage {selectedSongFeatured}&apos;s verse
                                </h3>
                                <p className="text-xs text-zinc-700 mt-0.5">
                                    Prioritize a 43s sound clip featuring {selectedSongFeatured}&apos;s verse and the hook for +32% creator momentum.
                                </p>
                            </div>
                            <button
                                onClick={() => setEncourageFeaturedVerse((v) => !v)}
                                className={`w-12 h-7 rounded-full transition-colors p-0.5 shrink-0 ${
                                    encourageFeaturedVerse ? 'bg-black' : 'bg-zinc-300'
                                }`}
                                aria-pressed={encourageFeaturedVerse}
                            >
                                <span
                                    className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                                        encourageFeaturedVerse ? 'translate-x-5' : 'translate-x-0'
                                    }`}
                                />
                            </button>
                        </section>
                    )}

                    {/* Forecast */}
                    {preview && (
                        <section className="border-t border-zinc-200 pt-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h2 className="font-bold text-base text-black">Projected impact</h2>
                                <span className="text-xs text-zinc-600">
                                    Fan callout risk:{' '}
                                    <span
                                        className={`font-bold ${
                                            preview.fraudRisk === 'High'
                                                ? 'text-rose-600'
                                                : preview.fraudRisk === 'Moderate'
                                                    ? 'text-amber-700'
                                                    : 'text-emerald-700'
                                        }`}
                                    >
                                        {preview.fraudRisk}
                                    </span>
                                </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="bg-zinc-100 rounded-2xl p-3.5">
                                    <div className="text-[11px] text-zinc-500">Per week</div>
                                    <div className="font-black text-base text-black tabular-nums">
                                        {formatMoneyCompact(preview.weeklyBudget)}
                                    </div>
                                </div>
                                <div className="bg-zinc-100 rounded-2xl p-3.5">
                                    <div className="text-[11px] text-zinc-500">Est. TocTic posts</div>
                                    <div className="font-black text-base text-black tabular-nums">
                                        +{formatCompact(preview.estTotalPosts)}
                                    </div>
                                </div>
                                <div className="bg-zinc-100 rounded-2xl p-3.5">
                                    <div className="text-[11px] text-zinc-500">Est. views</div>
                                    <div className="font-black text-base text-black tabular-nums">
                                        {formatCompact(preview.estTotalViews)}
                                    </div>
                                </div>
                                <div className="bg-zinc-100 rounded-2xl p-3.5">
                                    <div className="text-[11px] text-zinc-500">Est. stream lift</div>
                                    <div className="font-black text-base text-black tabular-nums">
                                        +{formatCompact(preview.estTotalStreams)}
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-zinc-500">
                                Larger pools relative to your popularity can trigger fans on Y and IG to call the campaign fraudulent.
                            </p>
                        </section>
                    )}

                    {errorMessage && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium rounded-xl px-4 py-3">
                            {errorMessage}
                        </div>
                    )}

                    <button
                        onClick={handleLaunch}
                        className="w-full bg-[#FFE600] hover:bg-[#F2DA00] text-black font-black text-base py-4 rounded-2xl transition-colors active:scale-[0.99]"
                    >
                        Launch TicBoost · ${poolAmount.toLocaleString()}
                    </button>
                </>
            )}
        </div>
    );

    const renderDetail = (camp: TicBoostCampaign) => {
        const chosenVersion =
            camp.soundVersions.find((v) => v.id === (selectedSoundVersionId || camp.selectedVersionId)) ||
            camp.soundVersions[0];
        const spendPct = Math.min(100, Math.round((camp.spentAmount / Math.max(1, camp.poolAmount)) * 100));
        const viralDelta = getRankDelta(camp.startViralRank, camp.currentViralRank);
        const topDelta = getRankDelta(camp.startTopRank, camp.currentTopRank);
        const featuredFirst = camp.featuredArtist ? camp.featuredArtist.split(/\s+/)[0] : '';

        return (
            <div className="max-w-3xl mx-auto px-4 pt-4 pb-24">
                {/* Signature Yellow Halftone Hero Card (Reference Screenshot 1) */}
                <div
                    className="rounded-3xl p-5 sm:p-7 relative overflow-hidden"
                    style={{
                        backgroundColor: '#FFE600',
                        backgroundImage: 'radial-gradient(rgba(0,0,0,0.085) 1.25px, transparent 1.25px)',
                        backgroundSize: '8px 8px',
                    }}
                >
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-sm font-bold text-black">
                                <TikTokIcon className="w-4 h-4 text-black" />
                                <span>TocTic boost</span>
                            </div>

                            <div className="mt-2 inline-flex items-center bg-[#141414] text-white text-xs font-bold px-3 py-1 rounded-full">
                                {camp.status === 'active'
                                    ? 'Active'
                                    : camp.status === 'cancelled'
                                        ? 'Ended early'
                                        : 'Completed'}
                            </div>

                            <h1
                                className="font-black text-black tracking-tight leading-[1.03] mt-3.5"
                                style={{ fontSize: 'clamp(1.75rem, 6vw, 2.75rem)', textWrap: 'balance' }}
                            >
                                {camp.songTitle}
                            </h1>

                            <p className="text-sm sm:text-base font-medium text-black/85 mt-2">
                                {camp.artistName}
                                {camp.featuredArtist ? ` feat. ${camp.featuredArtist}` : ''}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-black/85 tabular-nums">
                                <span>
                                    {camp.status === 'active'
                                        ? `${camp.weeksRemaining}w left`
                                        : 'Campaign finished'}
                                </span>
                                <span aria-hidden="true">|</span>
                                <span>
                                    Ends Wk {camp.endsAt.week}, {camp.endsAt.year}
                                </span>
                                <span aria-hidden="true">|</span>
                                <span>{formatMoneyCompact(camp.poolAmount)} pool</span>
                            </div>
                        </div>

                        <VinylHeroCover coverArt={camp.coverArt} title={camp.songTitle} />
                    </div>
                </div>

                {/* Underline Sub-tabs (Brief / Rules / Sound insights) */}
                <div className="flex items-center justify-between border-b border-zinc-200 mt-5">
                    <div className="flex items-center gap-6 overflow-x-auto">
                        {(
                            [
                                { id: 'brief', label: 'Brief' },
                                { id: 'rules', label: 'Rules' },
                                { id: 'insights', label: 'Sound insights' },
                            ] as const
                        ).map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setDetailTab(tab.id)}
                                className={`py-3 text-[15px] font-bold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                                    detailTab === tab.id
                                        ? 'border-black text-black'
                                        : 'border-transparent text-zinc-500 hover:text-black'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'tiktok' })}
                        className="bg-black text-white text-xs font-bold px-3 py-2 rounded-xl hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 ml-2"
                    >
                        Open TocTic
                    </button>
                </div>

                {/* BRIEF TAB */}
                {detailTab === 'brief' && (
                    <div className="mt-5 space-y-6">
                        {/* Choose a sound panel (Reference Screenshot 1) */}
                        <section className="bg-[#F4F4F2] rounded-3xl p-5 sm:p-6">
                            <h2 className="text-xl font-black tracking-tight text-black">Choose a sound</h2>
                            <p className="text-sm text-zinc-700 mt-1.5">
                                {camp.featuredArtist && camp.encourageFeaturedVerse
                                    ? `Both TocTic sounds are accepted. Creators are encouraged to feature ${featuredFirst}'s verse.`
                                    : 'Both TocTic sounds are accepted. Add the matching sound before uploading.'}
                            </p>

                            <div className="grid grid-cols-2 gap-3 mt-4">
                                {camp.soundVersions.map((ver) => {
                                    const active = chosenVersion?.id === ver.id;
                                    return (
                                        <button
                                            key={ver.id}
                                            onClick={() => setSelectedSoundVersionId(ver.id)}
                                            className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                                                active
                                                    ? 'bg-black text-white'
                                                    : 'bg-white text-black border border-zinc-200 hover:border-zinc-400'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2 min-w-0 truncate">
                                                <TikTokIcon className="w-4 h-4 shrink-0" />
                                                <span className="truncate">{ver.label}</span>
                                            </span>
                                            <span aria-hidden="true" className="text-xs opacity-70 ml-1">↗</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {chosenVersion && (
                                <p className="mt-4 text-sm text-zinc-900 font-medium leading-relaxed">
                                    {chosenVersion.description}
                                </p>
                            )}

                            <p className="mt-3 text-xs text-zinc-500">
                                Creators tap <span className="font-bold text-zinc-700">Use this sound</span> on TocTic to qualify for the pool payout.
                            </p>
                        </section>

                        {/* Campaign Stats & Chart Rise */}
                        <section className="space-y-4">
                            <div className="flex items-baseline justify-between">
                                <h2 className="text-xl font-black tracking-tight text-black">Live performance</h2>
                                <span className="text-xs text-zinc-500 tabular-nums">
                                    {camp.fundingSource === 'label' ? 'Label Marketing' : 'Personal Funds'}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="bg-zinc-100 rounded-2xl p-4">
                                    <div className="text-xs text-zinc-500">TocTic posts</div>
                                    <div className="text-2xl font-black text-black tabular-nums mt-0.5">
                                        {formatCompact(camp.totalPostsGained)}
                                    </div>
                                    <div className="text-[11px] text-zinc-500 tabular-nums">
                                        +{formatCompact(camp.weeklyPostsGained)} last wk
                                    </div>
                                </div>
                                <div className="bg-zinc-100 rounded-2xl p-4">
                                    <div className="text-xs text-zinc-500">Virality score</div>
                                    <div className="text-2xl font-black text-black tabular-nums mt-0.5">
                                        {camp.viralityScore}/100
                                    </div>
                                    <div className="text-[11px] text-zinc-600">{camp.insights.trend}</div>
                                </div>
                                <div className="bg-zinc-100 rounded-2xl p-4">
                                    <div className="text-xs text-zinc-500">Viral 50 rank</div>
                                    <div className="text-2xl font-black text-black tabular-nums mt-0.5">
                                        {camp.currentViralRank ? `#${camp.currentViralRank}` : '—'}
                                    </div>
                                    <div className="text-[11px] text-emerald-700 font-semibold tabular-nums">
                                        {viralDelta && viralDelta > 0
                                            ? `Up ${viralDelta} spots`
                                            : camp.peakViralRank
                                                ? `Peak #${camp.peakViralRank}`
                                                : 'Charting'}
                                    </div>
                                </div>
                                <div className="bg-zinc-100 rounded-2xl p-4">
                                    <div className="text-xs text-zinc-500">Stream lift</div>
                                    <div className="text-2xl font-black text-black tabular-nums mt-0.5">
                                        +{formatCompact(camp.totalStreamBoost)}
                                    </div>
                                    <div className="text-[11px] text-zinc-500 tabular-nums">
                                        Top 50: {camp.currentTopRank ? `#${camp.currentTopRank}` : '—'}
                                        {topDelta && topDelta > 0 ? ` (↑${topDelta})` : ''}
                                    </div>
                                </div>
                            </div>

                            {/* Pool spent bar */}
                            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4">
                                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 tabular-nums">
                                    <span>Pool spent: {formatMoneyCompact(camp.spentAmount)}</span>
                                    <span>{spendPct}% of {formatMoneyCompact(camp.poolAmount)}</span>
                                </div>
                                <div className="mt-2 h-2.5 bg-zinc-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-black rounded-full transition-all"
                                        style={{ width: `${spendPct}%` }}
                                    />
                                </div>
                                {camp.calloutCount > 0 && (
                                    <p className="mt-3 text-xs text-rose-700 font-medium">
                                        Fans called out this campaign {camp.calloutCount} {camp.calloutCount === 1 ? 'time' : 'times'} on Y and IG.
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* Top Creators Leaderboard */}
                        <section className="space-y-3">
                            <div className="flex items-baseline justify-between">
                                <h2 className="text-xl font-black tracking-tight text-black">Top creators</h2>
                                <span className="text-xs text-zinc-500 tabular-nums">
                                    {camp.topCreators.length} active
                                </span>
                            </div>

                            <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-3xl overflow-hidden bg-white">
                                {camp.topCreators.map((creator, idx) => (
                                    <div
                                        key={creator.id}
                                        className="flex items-center gap-3 px-4 py-3.5 hover:bg-zinc-50 transition-colors"
                                    >
                                        <span className="w-5 text-xs font-black text-zinc-400 tabular-nums text-center">
                                            {idx + 1}
                                        </span>
                                        <div
                                            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0"
                                            style={{ backgroundColor: creator.avatarColor }}
                                        >
                                            {creator.displayName.slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm text-black truncate">
                                                    {creator.handle}
                                                </span>
                                                <span className="text-[11px] text-zinc-500 shrink-0">
                                                    {creator.tier}
                                                </span>
                                            </div>
                                            <div className="text-xs text-zinc-600 truncate">
                                                {creator.style}
                                                {creator.usedFeaturedVerse && camp.featuredArtist
                                                    ? ` · ${featuredFirst}'s verse`
                                                    : ` · ${creator.soundVersionLabel}`}
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0 tabular-nums">
                                            <div className="font-bold text-sm text-black">
                                                {formatCompact(creator.views)} views
                                            </div>
                                            <div className="text-[11px] text-zinc-500">
                                                {formatMoneyCompact(creator.payout)} earned
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* End early control */}
                        {camp.status === 'active' && (
                            <div className="pt-2">
                                {confirmCancelId === camp.id ? (
                                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <p className="text-xs text-rose-800 font-medium">
                                            End early and refund {formatMoneyCompact(Math.max(0, camp.poolAmount - camp.spentAmount))} unspent back to {camp.fundingSource === 'label' ? 'label marketing budget' : 'personal funds'}?
                                        </p>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                onClick={() => setConfirmCancelId(null)}
                                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-white border border-zinc-200 text-black"
                                            >
                                                Keep running
                                            </button>
                                            <button
                                                onClick={() => {
                                                    dispatch({
                                                        type: 'CANCEL_TICBOOST_CAMPAIGN',
                                                        payload: { campaignId: camp.id },
                                                    });
                                                    setConfirmCancelId(null);
                                                }}
                                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-rose-600 text-white"
                                            >
                                                End campaign
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setConfirmCancelId(camp.id)}
                                        className="text-xs font-semibold text-zinc-500 hover:text-rose-600 underline"
                                    >
                                        End campaign early and refund remaining pool
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* RULES TAB (Reference Screenshot 2) */}
                {detailTab === 'rules' && (
                    <div className="mt-6 space-y-6">
                        <section>
                            <h2 className="text-2xl font-black tracking-tight text-black">Rules for all tiers</h2>
                            <ul className="mt-4 space-y-3.5 text-[15px] text-zinc-800">
                                <li className="flex items-start gap-3">
                                    <CheckCircle />
                                    <span>Song starts within 10 sec and stays clearly audible</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle />
                                    <span>English only (captions, text, comments). No translations</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle />
                                    <span>
                                        {camp.featuredArtist && camp.encourageFeaturedVerse
                                            ? `Focus on the "${camp.songTitle}" chorus or ${featuredFirst}'s verse`
                                            : `Focus on the "${camp.songTitle}" chorus hook`}
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle />
                                    <span>Pick the sound that fits best</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CrossCircle />
                                    <span>On-screen text in Tiers 1 or 2, including intros</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CrossCircle />
                                    <span>Long intros, bait, raw clips, reposts or the same edit with new text</span>
                                </li>
                            </ul>

                            <p className="mt-5 text-sm text-zinc-600">We decide the tier at review.</p>

                            <div className="mt-5 bg-[#FFF9D6] border border-[#EFE07B] rounded-2xl p-4 space-y-2 text-sm text-zinc-900">
                                <p>
                                    Use one matching TocTic sound per edit. The main link opens the {camp.soundVersions[0]?.label || '49s version'}.
                                </p>
                                <p>Use fresh edits only.</p>
                            </div>
                        </section>

                        <hr className="border-zinc-200" />

                        <section>
                            <h3 className="text-lg font-black text-black">Sound insights preview</h3>
                            <p className="text-sm text-zinc-600 mt-1">
                                From a sample of {camp.insights.sampleVideos.toLocaleString()} TocTic videos using the sound.
                            </p>
                            <div className="grid grid-cols-2 gap-4 mt-4 tabular-nums">
                                <div>
                                    <div className="text-xs text-zinc-500">Sample views</div>
                                    <div className="text-2xl font-black text-black">{formatCompact(camp.insights.sampleViews)}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-zinc-500">Average views</div>
                                    <div className="text-2xl font-black text-black">{formatCompact(camp.insights.avgViews)}</div>
                                </div>
                            </div>
                            <button
                                onClick={() => setDetailTab('insights')}
                                className="mt-4 text-sm font-bold text-black underline"
                            >
                                View full sound insights
                            </button>
                        </section>
                    </div>
                )}

                {/* SOUND INSIGHTS TAB (Reference Screenshots 2 & 3) */}
                {detailTab === 'insights' && (
                    <div className="mt-6 space-y-6">
                        <section>
                            <h2 className="text-2xl font-black tracking-tight text-black">Sound insights</h2>
                            <p className="text-sm text-zinc-600 mt-1.5">
                                From a sample of {camp.insights.sampleVideos.toLocaleString()} TocTic videos using the sound. These trends are separate from the campaign rules.
                            </p>

                            <div className="grid grid-cols-2 gap-x-6 gap-y-5 mt-5 tabular-nums">
                                <div>
                                    <div className="text-xs text-zinc-500">Sample views</div>
                                    <div className="text-3xl font-black text-black mt-0.5">
                                        {formatCompact(camp.insights.sampleViews)}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-zinc-500">Average views</div>
                                    <div className="text-3xl font-black text-black mt-0.5">
                                        {formatCompact(camp.insights.avgViews)}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-zinc-500">Competition</div>
                                    <div className="text-2xl font-black text-black mt-0.5">
                                        {camp.insights.competition}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-zinc-500">Trend</div>
                                    <div className="text-2xl font-black text-black mt-0.5">
                                        {camp.insights.trend}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <hr className="border-zinc-200" />

                        {/* Editing patterns */}
                        <section>
                            <button
                                onClick={() => setEditingOpen((o) => !o)}
                                className="w-full flex items-center justify-between text-left"
                            >
                                <h3 className="text-xl font-black text-black">Editing patterns</h3>
                                <span className="text-xl font-light text-zinc-600">{editingOpen ? '−' : '+'}</span>
                            </button>

                            {editingOpen && (
                                <div className="mt-3 space-y-4">
                                    <p className="text-sm text-zinc-700 leading-relaxed">
                                        {camp.insights.editingSummary}
                                    </p>
                                    <div className="space-y-3.5">
                                        {camp.insights.editingPatterns.map((pat) => (
                                            <div key={pat.label}>
                                                <div className="flex items-baseline justify-between text-sm font-semibold text-black mb-1.5">
                                                    <span>{pat.label}</span>
                                                    <span className="tabular-nums">{pat.percent}%</span>
                                                </div>
                                                <div className="h-2 bg-zinc-200 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-black rounded-full"
                                                        style={{ width: `${pat.percent}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-sm text-zinc-600 tabular-nums">
                                        Top quarter of the sample averaged {camp.insights.topQuarterAvgViews.toLocaleString()} views.
                                    </p>
                                </div>
                            )}
                        </section>

                        <hr className="border-zinc-200" />

                        {/* Subjects, regions and hashtags */}
                        <section>
                            <button
                                onClick={() => setSubjectsOpen((o) => !o)}
                                className="w-full flex items-center justify-between text-left"
                            >
                                <h3 className="text-xl font-black text-black">Subjects, regions and hashtags</h3>
                                <span className="text-xl font-light text-zinc-600">{subjectsOpen ? '−' : '+'}</span>
                            </button>

                            {subjectsOpen && (
                                <div className="mt-4 space-y-5 text-sm">
                                    <div>
                                        <h4 className="font-bold text-black mb-1.5">Popular subjects</h4>
                                        <p className="text-zinc-700 leading-relaxed">
                                            {camp.insights.popularSubjects.join(' · ')}
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-black mb-1.5">Top regions</h4>
                                        <p className="text-zinc-700">
                                            {camp.insights.topRegions.join(' · ')}
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-black mb-1.5">Hashtags in the sample</h4>
                                        <p className="text-zinc-700 leading-relaxed">
                                            {camp.insights.hashtags.join('  ')}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </section>

                        <hr className="border-zinc-200" />

                        {/* Weekly TocTic chart rise history */}
                        <section className="space-y-3">
                            <h3 className="text-xl font-black text-black">TocTic chart climb</h3>
                            <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden bg-white">
                                {camp.weeklyHistory.map((h, i) => (
                                    <div key={`${h.year}_${h.week}_${i}`} className="flex items-center justify-between px-4 py-3 text-sm tabular-nums">
                                        <div>
                                            <span className="font-bold text-black">Wk {h.week}, {h.year}</span>
                                            <span className="text-zinc-500 ml-2">+{formatCompact(h.posts)} posts</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-zinc-600 text-xs">+{formatCompact(h.streamBoost)} streams</span>
                                            <span className="font-black text-black w-9 text-right">
                                                {h.viralRank ? `#${h.viralRank}` : '—'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="h-full w-full bg-white text-[#0A0A0A] flex flex-col overflow-hidden">
            {renderTopBar()}
            <div className="flex-1 overflow-y-auto">
                {mode === 'create'
                    ? renderCreate()
                    : mode === 'detail' && activeCampaign
                        ? renderDetail(activeCampaign)
                        : renderList()}
            </div>
        </div>
    );
};

export default TicBoostView;
