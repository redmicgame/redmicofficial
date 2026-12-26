import React, { useState, useEffect, useMemo } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import { Song, XUser, NpcRegion } from '../types';
import { LABELS, NPC_ARTIST_NAMES, GENRES, NPC_POPULAR_REGIONS, getArtistImage, getNpcDisplayName, getNpcGenre, getNpcPopularRegions, isBrokenOrGenericCover, resolveCanonicalNpcName } from '../constants';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import StarIcon from './icons/StarIcon';
import { CustomAwardShowBuilder } from './CustomAwardShowBuilder';
import { ALL_DEFAULT_APPS, getAppCustomLogo, getAppDisplayName } from '../constants/apps';
import { getLabelDisplayName, hasCustomLabelName } from '../utils/labelUtils';
import { exportNpcPack, parseAndVaultNpcPack } from '../utils/npcOverrides';
import { NpcStudioBankEditor } from './NpcStudioBankEditor';
import { fetchRealArtistReleases } from '../utils/spotifyClient';
import { ScanAllNpcsBar } from './ScanAllNpcsBar';
import {
    usePlus,
    canUseLite,
    canUsePlus,
    hasAdminAccess,
    FEATURES,
    featureEnabled,
} from '../utils/redmicPlus';

const ProLabelStudioCard: React.FC = () => {
    const { gameState, dispatch, activeArtistData } = useGame();
    const [newLabelName, setNewLabelName] = useState('');
    const [newLabelTier, setNewLabelTier] = useState<'Indie' | 'Mid' | 'High'>('Mid');
    const [newLabelPromo, setNewLabelPromo] = useState<string>('1.4');
    const [newLabelDealId, setNewLabelDealId] = useState<string>('');
    const [newLabelLogo, setNewLabelLogo] = useState<string>('');
    const [createMsg, setCreateMsg] = useState<string>('');
    const [renameDrafts, setRenameDrafts] = useState<Record<string, string>>({});
    const [savedLabelId, setSavedLabelId] = useState<string | null>(null);
    const [showRenameList, setShowRenameList] = useState(false);

    if (!activeArtistData) return null;

    const allCustomLabels = Object.values(gameState.artistsData).flatMap(d => d.customLabels || []);

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await storeUploadedImageInVault(file, { maxWidth: 512, maxHeight: 512 });
        setNewLabelLogo(url);
    };

    const handleCreateLabel = () => {
        const trimmed = newLabelName.trim();
        if (!trimmed) return;
        const parsedPromo = parseFloat(newLabelPromo);
        dispatch({
            type: 'PRO_CREATE_CUSTOM_LABEL',
            payload: {
                name: trimmed,
                logo: newLabelLogo || undefined,
                tier: newLabelTier,
                promotionMultiplier: Number.isFinite(parsedPromo) ? parsedPromo : undefined,
                dealWithMajorId: newLabelDealId || undefined,
            },
        });
        setCreateMsg(`Created "${trimmed}". You can sign to it anytime in Labels or Sign With Any Label above.`);
        setNewLabelName('');
        setNewLabelLogo('');
        setNewLabelDealId('');
    };

    const handleSaveRename = (labelId: string, fallbackName: string) => {
        const draft = renameDrafts[labelId];
        if (draft === undefined) return;
        const trimmed = draft.trim();
        dispatch({
            type: 'PRO_RENAME_LABEL',
            payload: { labelId, newName: trimmed === fallbackName ? '' : trimmed },
        });
        setSavedLabelId(labelId);
        setTimeout(() => setSavedLabelId(prev => (prev === labelId ? null : prev)), 1800);
    };

    const handleResetRename = (labelId: string) => {
        dispatch({
            type: 'PRO_RENAME_LABEL',
            payload: { labelId, newName: '' },
        });
        setRenameDrafts(prev => {
            const next = { ...prev };
            delete next[labelId];
            return next;
        });
        setSavedLabelId(labelId);
        setTimeout(() => setSavedLabelId(prev => (prev === labelId ? null : prev)), 1800);
    };

    return (
        <div className="rm-bubble-card p-5 space-y-5">
            <div>
                <h2 className="text-lg font-black text-white">Create &amp; Rename Labels</h2>
                <p className="text-xs sm:text-sm font-semibold text-rose-100/70 mt-0.5">
                    Create your own label for free to sign to later, or rename any existing label.
                </p>
            </div>

            {/* Create Custom Label */}
            <div className="rm-bubble-subcard p-4 space-y-3">
                <h3 className="text-sm font-black text-white">Create Custom Label</h3>
                {createMsg && (
                    <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs font-bold">
                        {createMsg}
                    </div>
                )}
                <div className="flex items-center gap-3">
                    <label className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center overflow-hidden cursor-pointer shrink-0 hover:bg-white/15 transition-colors">
                        {newLabelLogo ? (
                            <img src={newLabelLogo} alt="Label Logo" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-[10px] font-black text-rose-100/80 text-center px-1 leading-tight">Logo<br />(Opt.)</span>
                        )}
                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                    </label>
                    <input
                        type="text"
                        value={newLabelName}
                        onChange={e => { setNewLabelName(e.target.value); setCreateMsg(''); }}
                        placeholder="Label name (e.g. Velvet Sound Records)"
                        maxLength={40}
                        className="flex-1 px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-white placeholder-rose-100/40 text-sm font-bold focus:outline-none focus:border-rose-400"
                    />
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <div>
                        <label className="text-[10px] font-bold uppercase text-rose-100/60 block mb-1">Tier</label>
                        <select
                            value={newLabelTier}
                            onChange={e => {
                                const t = e.target.value as 'Indie' | 'Mid' | 'High';
                                setNewLabelTier(t);
                                setNewLabelPromo(t === 'High' ? '1.8' : t === 'Mid' ? '1.4' : '1.1');
                            }}
                            className="w-full px-2.5 py-2 rounded-xl bg-black/30 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-rose-400"
                        >
                            <option value="Indie">Indie</option>
                            <option value="Mid">Mid</option>
                            <option value="High">High</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] font-bold uppercase text-rose-100/60 block mb-1">Promo Mult.</label>
                        <input
                            type="number"
                            step="0.05"
                            min="0.5"
                            max="3"
                            value={newLabelPromo}
                            onChange={e => setNewLabelPromo(e.target.value)}
                            className="w-full px-2.5 py-2 rounded-xl bg-black/30 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-rose-400"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold uppercase text-rose-100/60 block mb-1">Major Deal</label>
                        <select
                            value={newLabelDealId}
                            onChange={e => setNewLabelDealId(e.target.value)}
                            className="w-full px-2.5 py-2 rounded-xl bg-black/30 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-rose-400"
                        >
                            <option value="">Independent</option>
                            {LABELS.filter(l => l.tier === 'Top' || l.tier === 'Mid-high').map(l => (
                                <option key={l.id} value={l.id}>
                                    {getLabelDisplayName(l.id, l.name, activeArtistData)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={handleCreateLabel}
                    disabled={!newLabelName.trim()}
                    className="rm-bubble-btn-primary w-full py-2.5 px-4 text-sm font-black text-white disabled:opacity-40 cursor-pointer"
                >
                    Create Label (Free — Sign Later)
                </button>
            </div>

            {/* Rename Labels */}
            <div className="space-y-2.5">
                <button
                    type="button"
                    onClick={() => setShowRenameList(v => !v)}
                    className="w-full rm-bubble-subcard px-4 py-3 flex items-center justify-between text-left hover:bg-white/10 transition-colors cursor-pointer"
                >
                    <div>
                        <p className="text-sm font-black text-white">Rename Existing Labels</p>
                        <p className="text-[11px] font-semibold text-rose-100/65">
                            {allCustomLabels.length + LABELS.length} labels available to rename
                        </p>
                    </div>
                    <span className="text-xs font-black text-rose-200">{showRenameList ? 'Hide ▲' : 'Open ▼'}</span>
                </button>

                {showRenameList && (
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                        {allCustomLabels.map(cl => {
                            const draft = renameDrafts[cl.id] ?? cl.name;
                            return (
                                <div key={cl.id} className="rm-bubble-subcard p-2.5 flex items-center gap-2">
                                    <span className="text-[10px] font-black uppercase text-amber-300 w-12 shrink-0">Custom</span>
                                    <input
                                        type="text"
                                        value={draft}
                                        maxLength={40}
                                        onChange={e => setRenameDrafts(prev => ({ ...prev, [cl.id]: e.target.value }))}
                                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-rose-400"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleSaveRename(cl.id, cl.name)}
                                        className="px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-black shrink-0 cursor-pointer"
                                    >
                                        {savedLabelId === cl.id ? 'Saved' : 'Save'}
                                    </button>
                                </div>
                            );
                        })}
                        {LABELS.map(label => {
                            const currentDisplay = getLabelDisplayName(label.id, label.name, activeArtistData);
                            const isRenamed = hasCustomLabelName(label.id, activeArtistData);
                            const draft = renameDrafts[label.id] ?? currentDisplay;
                            return (
                                <div key={label.id} className="rm-bubble-subcard p-2.5 flex items-center gap-2">
                                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[10px] font-bold text-rose-100/55 truncate">
                                                Default: {label.name}
                                            </span>
                                            {isRenamed && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleResetRename(label.id)}
                                                    className="text-[10px] font-bold text-amber-300 hover:text-amber-200 shrink-0 cursor-pointer"
                                                >
                                                    Reset
                                                </button>
                                            )}
                                        </div>
                                        <input
                                            type="text"
                                            value={draft}
                                            maxLength={40}
                                            onChange={e => setRenameDrafts(prev => ({ ...prev, [label.id]: e.target.value }))}
                                            className="w-full px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-rose-400"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleSaveRename(label.id, label.name)}
                                        className="px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-black shrink-0 self-end cursor-pointer"
                                    >
                                        {savedLabelId === label.id ? 'Saved' : 'Save'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const PlusSectionGate: React.FC<{
    allowed: boolean;
    title: string;
    description: string;
    onUpgrade: () => void;
    children: React.ReactNode;
}> = ({ allowed, title, description, onUpgrade, children }) => {
    if (allowed) return <>{children}</>;
    return (
        <div className="rm-bubble-card p-5 space-y-3 border border-amber-400/30">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-black text-white">{title}</h2>
                    <p className="text-xs sm:text-sm font-semibold text-rose-100/70 mt-0.5">{description}</p>
                </div>
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 shrink-0">
                    Red Mic+
                </span>
            </div>
            <button
                type="button"
                onClick={onUpgrade}
                className="rm-bubble-btn-soft w-full py-3 px-4 bg-[#2e1627] hover:bg-[#3b1c32] border border-amber-400/35 text-amber-200 font-black text-sm flex items-center justify-center gap-2 min-h-[44px]"
            >
                <span>🔒</span>
                <span>Requires Red Mic+ — Upgrade Plan</span>
            </button>
        </div>
    );
};

const QualityEditor: React.FC<{ song: Song }> = ({ song }) => {
    const { dispatch } = useGame();
    const [quality, setQuality] = useState(song.quality);
    const [trait, setTrait] = useState<string>(song.trait === 'TikTok Hit' ? 'TocTic Hit' : (song.trait || 'Normal'));

    React.useEffect(() => {
        setQuality(song.quality);
        setTrait(song.trait === 'TikTok Hit' ? 'TocTic Hit' : (song.trait || 'Normal'));
    }, [song.quality, song.trait]);

    const handleUpdate = () => {
        dispatch({ type: 'UPDATE_SONG_QUALITY', payload: { songId: song.id, newQuality: quality } });
        dispatch({ type: 'UPDATE_SONG_TRAIT', payload: { songId: song.id, newTrait: trait } });
    };

    return (
        <div className="rm-bubble-subcard p-3 flex flex-wrap items-center gap-2.5">
            <div className="flex-grow min-w-[120px]">
                <p className="font-extrabold text-sm text-white truncate">{song.title}</p>
            </div>
            <select
                value={trait}
                onChange={e => setTrait(e.target.value)}
                className="rm-bubble-input w-32 px-2.5 py-1.5 text-xs font-bold text-white"
            >
                <option value="Normal">Normal</option>
                <option value="Smash Hit">Smash Hit</option>
                <option value="TocTic Hit">TocTic Hit</option>
                <option value="Slow Burner">Slow Burner</option>
                <option value="Radio Hit">Radio Hit</option>
                <option value="Flop">Flop</option>
            </select>
            <input
                type="number"
                value={quality || ''}
                onChange={e => setQuality(parseInt(e.target.value) || 0)}
                min="0"
                max="100"
                className="rm-bubble-input w-16 px-2 py-1.5 text-center text-sm font-black text-white"
            />
            <button
                onClick={handleUpdate}
                className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black py-1.5 px-4 text-xs min-h-[38px]"
            >
                Confirm
            </button>
        </div>
    );
};

const NpcUserEditor: React.FC<{ user: XUser }> = ({ user }) => {
    const { dispatch } = useGame();
    const [name, setName] = useState(user.name);
    const [username, setUsername] = useState(user.username);

    const handleUpdate = () => {
        const newName = name.trim();
        const newUsername = username.trim();
        if (newName !== user.name || newUsername !== user.username) {
            if (newName && newUsername) {
                dispatch({ type: 'UPDATE_NPC_X_USER', payload: { userId: user.id, newName: newName, newUsername: newUsername } });
            }
        }
    };

    return (
        <div className="rm-bubble-subcard p-3 flex items-center gap-3">
            <img src={user.avatar} alt={user.name} className="w-11 h-11 rounded-full object-cover border-2 border-rose-300/25 shrink-0" />
            <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onBlur={handleUpdate}
                    className="rm-bubble-input px-3 py-2 text-sm font-bold text-white"
                    placeholder="Display Name"
                />
                <div className="flex items-center">
                    <span className="text-rose-300/60 font-bold mr-1.5">@</span>
                    <input
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        onBlur={handleUpdate}
                        className="rm-bubble-input px-3 py-2 text-sm font-bold text-white w-full"
                        placeholder="Username"
                    />
                </div>
            </div>
        </div>
    );
};

const CustomFeatureBuilder: React.FC = () => {
    const { gameState, dispatch } = useGame();
    const [name, setName] = useState('');
    const [cost, setCost] = useState('');

    const handleAdd = () => {
        if (!name.trim()) return;
        dispatch({ type: 'ADD_CUSTOM_FEATURE', payload: { name: name.trim(), cost: parseInt(cost) || 0 } });
        setName('');
        setCost('');
    };

    const handleRemove = (featureName: string) => {
        dispatch({ type: 'REMOVE_CUSTOM_FEATURE', payload: { name: featureName } });
    };

    return (
        <div className="rm-bubble-card p-5 space-y-3.5">
            <div>
                <h2 className="text-lg font-black text-white">Custom Feature Artists</h2>
                <p className="text-sm font-semibold text-rose-100/70">Add custom artists to appear in your Studio collaboration list. You can set them as free ($0) or priced.</p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-2">
                <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Artist Name"
                    className="rm-bubble-input flex-grow px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
                />
                <input
                    type="number"
                    value={cost}
                    onChange={e => setCost(e.target.value)}
                    placeholder="Cost ($)"
                    className="rm-bubble-input w-28 px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
                />
                <button
                    onClick={handleAdd}
                    className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black py-2.5 px-5 text-sm shrink-0 min-h-[44px]"
                >
                    Add
                </button>
            </div>

            {gameState.customFeatures && gameState.customFeatures.length > 0 && (
                <div className="pt-2 space-y-2">
                    {gameState.customFeatures.map((f: any) => (
                        <div key={f.name} className="rm-bubble-subcard flex items-center justify-between px-4 py-2.5">
                            <div>
                                <p className="font-extrabold text-sm text-white">{f.name}</p>
                                <p className="text-xs font-bold text-emerald-300">${(f.cost || 0).toLocaleString()}</p>
                            </div>
                            <button
                                onClick={() => handleRemove(f.name)}
                                className="rm-bubble-btn-soft bg-rose-950/80 hover:bg-rose-900 text-rose-200 px-3.5 py-1.5 text-xs font-extrabold min-h-[36px]"
                            >
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const CustomNpcBuilder: React.FC = () => {
    const { gameState, dispatch } = useGame();
    const [npcName, setNpcName] = useState('');
    const [genre, setGenre] = useState(GENRES[0] || 'Pop');
    const [popularRegions, setPopularRegions] = useState<NpcRegion[]>([]);
    const [debutSongTitle, setDebutSongTitle] = useState('');
    const [popularity, setPopularity] = useState(65);
    const [featureCost, setFeatureCost] = useState(50000);
    const [coverArt, setCoverArt] = useState<string>('');
    const [autoDetectReal, setAutoDetectReal] = useState(true);
    const [savedMsg, setSavedMsg] = useState('');

    // Edit state for already-created custom NPCs
    const [editingOriginalName, setEditingOriginalName] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editGenre, setEditGenre] = useState('Pop');
    const [editRegions, setEditRegions] = useState<NpcRegion[]>([]);
    const [editPop, setEditPop] = useState(65);
    const [editFee, setEditFee] = useState(50000);
    const [editCoverArt, setEditCoverArt] = useState('');

    const builtInSet = useMemo(
        () => new Set(NPC_ARTIST_NAMES.map((n) => n.toLowerCase())),
        [],
    );

    const createdCustomNpcs = useMemo(() => {
        const map = new Map<
            string,
            { name: string; cost: number; genre: string; regions: NpcRegion[]; image: string; pop: number }
        >();
        const addCandidate = (rawName: string, cost?: number) => {
            const clean = (rawName || '').trim();
            if (!clean) return;
            const canon = resolveCanonicalNpcName(clean);
            if (builtInSet.has(canon.toLowerCase()) || builtInSet.has(clean.toLowerCase())) return;
            const key = clean.toLowerCase();
            const existing = map.get(key);
            if (existing) {
                if (cost !== undefined) existing.cost = cost;
                return;
            }
            const existingSong = (gameState.npcs || []).find(
                (n: any) => n.artist?.toLowerCase() === key,
            );
            const computedPop = existingSong?.basePopularity
                ? Math.max(1, Math.min(100, Math.round(existingSong.basePopularity / 1_500_000)))
                : 65;
            map.set(key, {
                name: clean,
                cost: cost ?? 50000,
                genre: getNpcGenre(clean, 'Pop'),
                regions: (getNpcPopularRegions(clean) as NpcRegion[]) || [],
                image: getArtistImage(clean, gameState.npcImages?.[clean], false),
                pop: computedPop,
            });
        };

        (gameState.customFeatures || []).forEach((f: any) => addCandidate(f?.name, f?.cost));
        Object.keys(gameState.npcGenreOverrides || {}).forEach((k) => addCandidate(k));
        Object.keys(gameState.npcRegionOverrides || {}).forEach((k) => addCandidate(k));
        Object.keys(gameState.customNpcDiscographies || {}).forEach((k) => addCandidate(k));

        return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    }, [
        gameState.customFeatures,
        gameState.npcGenreOverrides,
        gameState.npcRegionOverrides,
        gameState.customNpcDiscographies,
        gameState.npcImages,
        gameState.npcs,
        builtInSet,
    ]);

    const toggleRegion = (reg: NpcRegion) => {
        setPopularRegions((prev) =>
            prev.includes(reg) ? prev.filter((r) => r !== reg) : [...prev, reg],
        );
    };

    const toggleEditRegion = (reg: NpcRegion) => {
        setEditRegions((prev) =>
            prev.includes(reg) ? prev.filter((r) => r !== reg) : [...prev, reg],
        );
    };

    const handleCreate = () => {
        const createdName = npcName.trim();
        if (!createdName) return;
        const hadManualCover = Boolean(coverArt);
        dispatch({
            type: 'ADD_CUSTOM_NPC',
            payload: {
                name: createdName,
                genre,
                coverArt: coverArt || undefined,
                debutSongTitle: debutSongTitle.trim() || undefined,
                basePopularity: popularity,
                featureCost,
                popularRegions: popularRegions.length > 0 ? popularRegions : undefined,
            },
        });
        setSavedMsg(
            autoDetectReal
                ? `Added custom NPC "${createdName}". Checking for real-life Spotify releases...`
                : `Added custom NPC "${createdName}"!`,
        );
        setNpcName('');
        setDebutSongTitle('');
        setCoverArt('');
        setPopularRegions([]);

        if (autoDetectReal) {
            fetchRealArtistReleases(createdName).then((result) => {
                if (!result) {
                    setSavedMsg(`Added custom NPC "${createdName}"!`);
                    return;
                }
                dispatch({
                    type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
                    payload: {
                        artistName: createdName,
                        artistImage: result.image || undefined,
                        replaceProfileImage: !hadManualCover && Boolean(result.image),
                        songs: result.tracks,
                        albums: result.albums,
                        pushToActive: false,
                    },
                });
                const albumTracksCount = result.albums.reduce(
                    (sum, alb) => sum + (alb.songTitles?.length || 0),
                    0,
                );
                setSavedMsg(
                    `Added custom NPC "${createdName}" & auto-detected real artist: queued ${result.albums.length} albums/EPs and ${result.tracks.length + albumTracksCount} songs (with cover art) to debut over time!`,
                );
            });
        }
    };

    const startEditingNpc = (item: {
        name: string;
        cost: number;
        genre: string;
        regions: NpcRegion[];
        pop: number;
    }) => {
        setEditingOriginalName(item.name);
        setEditName(item.name);
        setEditGenre(item.genre || 'Pop');
        setEditRegions(item.regions || []);
        setEditPop(item.pop || 65);
        setEditFee(item.cost ?? 50000);
        setEditCoverArt(gameState.npcImages?.[item.name] || '');
    };

    const handleSaveEdit = () => {
        if (!editingOriginalName) return;
        const cleanNextName = editName.trim() || editingOriginalName;
        const manualVaultCover = editCoverArt.trim() && editCoverArt.startsWith('idb-media:');
        dispatch({
            type: 'UPDATE_CUSTOM_NPC',
            payload: {
                originalName: editingOriginalName,
                name: cleanNextName,
                genre: editGenre,
                coverArt: editCoverArt.trim() || undefined,
                basePopularity: editPop,
                featureCost: editFee,
                popularRegions: editRegions,
            },
        });
        setSavedMsg(`Updated custom NPC "${cleanNextName}"!`);
        const prevOrig = editingOriginalName;
        setEditingOriginalName(null);

        if (autoDetectReal && cleanNextName.toLowerCase() !== prevOrig.toLowerCase()) {
            fetchRealArtistReleases(cleanNextName).then((result) => {
                if (!result) return;
                dispatch({
                    type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
                    payload: {
                        artistName: cleanNextName,
                        artistImage: result.image || undefined,
                        replaceProfileImage: !manualVaultCover && Boolean(result.image),
                        songs: result.tracks,
                        albums: result.albums,
                        pushToActive: false,
                    },
                });
                const albumTracksCount = result.albums.reduce(
                    (sum, alb) => sum + (alb.songTitles?.length || 0),
                    0,
                );
                setSavedMsg(
                    `Updated "${cleanNextName}" & imported ${result.albums.length} real albums/EPs and ${result.tracks.length + albumTracksCount} songs (rolling out over time)!`,
                );
            });
        }
    };

    return (
        <div className="rm-bubble-card p-5 space-y-3.5">
            <div>
                <h2 className="text-lg font-black text-white">Add &amp; Edit Custom NPCs</h2>
                <p className="text-sm font-semibold text-rose-100/70">Create custom NPC artists with genre, popular regions, optional debut songs, custom artwork, and feature pricing — or edit NPCs you already created.</p>
            </div>

            {savedMsg && (
                <div className="rm-bubble-subcard px-4 py-2.5 border-emerald-400/40 bg-emerald-950/40 text-emerald-200 text-xs font-extrabold">
                    {savedMsg}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                    type="text"
                    value={npcName}
                    onChange={e => { setNpcName(e.target.value); setSavedMsg(''); }}
                    placeholder="NPC Artist Name"
                    className="rm-bubble-input px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
                />
                <select
                    value={genre}
                    onChange={e => setGenre(e.target.value)}
                    className="rm-bubble-input px-3.5 py-2.5 text-sm font-bold text-white"
                >
                    {GENRES.map(g => (
                        <option key={g} value={g}>{g}</option>
                    ))}
                </select>
                <input
                    type="text"
                    value={debutSongTitle}
                    onChange={e => setDebutSongTitle(e.target.value)}
                    placeholder="Debut Song Title (Optional)"
                    className="rm-bubble-input px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
                />
                <div className="grid grid-cols-2 gap-2">
                    <input
                        type="number"
                        min="1"
                        max="100"
                        value={popularity || ''}
                        onChange={e => setPopularity(parseInt(e.target.value) || 0)}
                        placeholder="Pop (1-100)"
                        className="rm-bubble-input px-3 py-2.5 text-sm font-bold text-white"
                    />
                    <input
                        type="number"
                        min="0"
                        value={featureCost ?? ''}
                        onChange={e => setFeatureCost(parseInt(e.target.value) || 0)}
                        placeholder="Fee ($)"
                        className="rm-bubble-input px-3 py-2.5 text-sm font-bold text-white"
                    />
                </div>
            </div>

            <div className="space-y-1.5">
                <p className="text-xs font-extrabold text-rose-200/80">Popular Regions (Optional)</p>
                <div className="flex flex-wrap gap-1.5">
                    {NPC_POPULAR_REGIONS.map((reg) => {
                        const selected = popularRegions.includes(reg);
                        return (
                            <button
                                key={reg}
                                type="button"
                                onClick={() => toggleRegion(reg)}
                                className={`px-2.5 py-1 text-xs font-black min-h-[34px] ${
                                    selected
                                        ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                        : 'rm-bubble-btn-soft bg-[#2e1627] text-rose-100/75'
                                }`}
                            >
                                {selected ? `✓ ${reg}` : reg}
                            </button>
                        );
                    })}
                </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-emerald-200/90 cursor-pointer pt-0.5">
                <input
                    type="checkbox"
                    checked={autoDetectReal}
                    onChange={(e) => setAutoDetectReal(e.target.checked)}
                    className="accent-emerald-400"
                />
                <span>Auto-detect real artist names &amp; import their real-life Spotify releases (debuts over time)</span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="rm-bubble-btn-soft px-4 py-2.5 bg-[#2e1627] hover:bg-[#3a1c31] text-xs font-extrabold text-rose-100 cursor-pointer flex items-center gap-2 min-h-[44px]">
                    <span>{coverArt ? 'Artwork Uploaded ✓' : 'Upload Artist/Cover Image'}</span>
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                            if (e.target.files?.[0]) {
                                const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 512, maxHeight: 512 });
                                setCoverArt(url);
                            }
                        }}
                    />
                </label>
                <button
                    type="button"
                    onClick={handleCreate}
                    disabled={!npcName.trim()}
                    className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 py-2.5 text-sm disabled:opacity-50 min-h-[44px]"
                >
                    Add Custom NPC
                </button>
            </div>

            {createdCustomNpcs.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <p className="text-xs font-black uppercase tracking-wider text-rose-200/80">
                        Already Created Custom NPCs ({createdCustomNpcs.length})
                    </p>
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                        {createdCustomNpcs.map((item) => {
                            const isEditing = editingOriginalName === item.name;
                            return (
                                <div key={item.name} className="rm-bubble-subcard p-3 space-y-2.5">
                                    <div className="flex items-center justify-between gap-2.5">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                referrerPolicy="no-referrer"
                                                className="w-11 h-11 rounded-2xl object-cover border border-white/15 shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="font-black text-sm text-white truncate">{item.name}</p>
                                                <p className="text-[11px] font-bold text-rose-200/70 truncate">
                                                    {item.genre} · Fee ${(item.cost || 0).toLocaleString()}
                                                    {item.regions.length > 0 ? ` · ${item.regions.join(', ')}` : ' · Global'}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => (isEditing ? setEditingOriginalName(null) : startEditingNpc(item))}
                                            className="rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-rose-100 font-black px-3.5 py-1.5 text-xs shrink-0 min-h-[36px]"
                                        >
                                            {isEditing ? 'Close' : 'Edit'}
                                        </button>
                                    </div>

                                    {isEditing && (
                                        <div className="pt-2 border-t border-white/10 space-y-2.5">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    placeholder="Artist Name"
                                                    className="rm-bubble-input px-3 py-2 text-xs font-bold text-white"
                                                />
                                                <select
                                                    value={GENRES.includes(editGenre) ? editGenre : GENRES[0]}
                                                    onChange={(e) => setEditGenre(e.target.value)}
                                                    className="rm-bubble-input px-3 py-2 text-xs font-bold text-white"
                                                >
                                                    {GENRES.map((g) => (
                                                        <option key={g} value={g}>{g}</option>
                                                    ))}
                                                </select>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="100"
                                                    value={editPop || ''}
                                                    onChange={(e) => setEditPop(parseInt(e.target.value) || 0)}
                                                    placeholder="Pop (1-100)"
                                                    className="rm-bubble-input px-3 py-2 text-xs font-bold text-white"
                                                />
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={editFee ?? ''}
                                                    onChange={(e) => setEditFee(parseInt(e.target.value) || 0)}
                                                    placeholder="Feature Fee ($)"
                                                    className="rm-bubble-input px-3 py-2 text-xs font-bold text-white"
                                                />
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {NPC_POPULAR_REGIONS.map((reg) => {
                                                    const sel = editRegions.includes(reg);
                                                    return (
                                                        <button
                                                            key={reg}
                                                            type="button"
                                                            onClick={() => toggleEditRegion(reg)}
                                                            className={`px-2.5 py-1 text-[11px] font-black min-h-[32px] ${
                                                                sel
                                                                    ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                                                    : 'rm-bubble-btn-soft bg-[#2e1627] text-rose-100/75'
                                                            }`}
                                                        >
                                                            {sel ? `✓ ${reg}` : reg}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <label className="rm-bubble-btn-soft px-3 py-1.5 bg-[#2e1627] hover:bg-[#3a1c31] text-xs font-extrabold text-rose-100 cursor-pointer min-h-[36px] flex items-center">
                                                    <span>{editCoverArt ? 'Photo Set ✓' : 'Upload Profile Picture'}</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={async (e) => {
                                                            if (e.target.files?.[0]) {
                                                                const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 512, maxHeight: 512 });
                                                                setEditCoverArt(url);
                                                            }
                                                        }}
                                                    />
                                                </label>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingOriginalName(null)}
                                                        className="rm-bubble-btn-soft bg-[#2e1627] text-rose-200 font-bold px-3.5 py-1.5 text-xs min-h-[36px]"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={!editName.trim()}
                                                        onClick={handleSaveEdit}
                                                        className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-4 py-1.5 text-xs min-h-[36px] disabled:opacity-50"
                                                    >
                                                        Save Changes
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

const NpcReleasesEditor: React.FC<{ uniqueNpcArtists: string[] }> = ({ uniqueNpcArtists }) => {
    const { gameState, dispatch } = useGame();
    const [selectedNpc, setSelectedNpc] = useState<string>('');
    const [draftSongTitles, setDraftSongTitles] = useState<Record<string, string>>({});
    const [draftAlbumTitles, setDraftAlbumTitles] = useState<Record<string, string>>({});

    const npcSongs = useMemo(
        () => (selectedNpc ? gameState.npcs.filter((n: any) => n.artist === selectedNpc).slice(0, 15) : []),
        [gameState.npcs, selectedNpc],
    );
    const npcAlbums = useMemo(
        () => (selectedNpc ? gameState.npcAlbums.filter((a: any) => a.artist === selectedNpc).slice(0, 10) : []),
        [gameState.npcAlbums, selectedNpc],
    );

    return (
        <div className="rm-bubble-card p-5 space-y-3.5">
            <div>
                <h2 className="text-lg font-black text-white">Edit NPC Releases</h2>
                <p className="text-sm font-semibold text-rose-100/70">Edit song titles, album titles, and commercial strength for NPC artists.</p>
            </div>

            <select
                value={selectedNpc}
                onChange={e => setSelectedNpc(e.target.value)}
                className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
            >
                <option value="">-- Select an NPC Artist --</option>
                {uniqueNpcArtists.map(name => (
                    <option key={name} value={name}>{name}</option>
                ))}
            </select>

            {selectedNpc && (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {npcAlbums.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs font-black uppercase tracking-wider text-rose-300/80">Albums</p>
                            {npcAlbums.map((album: any) => (
                                <div key={album.uniqueId} className="rm-bubble-subcard p-3 flex flex-wrap items-center gap-2">
                                    <input
                                        type="text"
                                        value={draftAlbumTitles[album.uniqueId] ?? album.title}
                                        onChange={e => setDraftAlbumTitles(prev => ({ ...prev, [album.uniqueId]: e.target.value }))}
                                        className="rm-bubble-input flex-grow min-w-[140px] px-3 py-1.5 text-sm font-bold text-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const title = (draftAlbumTitles[album.uniqueId] ?? album.title).trim();
                                            if (title) {
                                                dispatch({ type: 'UPDATE_NPC_ALBUM', payload: { uniqueId: album.uniqueId, title } });
                                            }
                                        }}
                                        className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-3.5 py-1.5 text-xs min-h-[36px]"
                                    >
                                        Save
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {npcSongs.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs font-black uppercase tracking-wider text-rose-300/80">Songs</p>
                            {npcSongs.map((song: any) => (
                                <div key={song.uniqueId} className="rm-bubble-subcard p-3 flex flex-wrap items-center gap-2">
                                    <input
                                        type="text"
                                        value={draftSongTitles[song.uniqueId] ?? song.title}
                                        onChange={e => setDraftSongTitles(prev => ({ ...prev, [song.uniqueId]: e.target.value }))}
                                        className="rm-bubble-input flex-grow min-w-[140px] px-3 py-1.5 text-sm font-bold text-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const title = (draftSongTitles[song.uniqueId] ?? song.title).trim();
                                            if (title) {
                                                dispatch({ type: 'UPDATE_NPC_SONG', payload: { uniqueId: song.uniqueId, title } });
                                            }
                                        }}
                                        className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-3.5 py-1.5 text-xs min-h-[36px]"
                                    >
                                        Save
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {npcAlbums.length === 0 && npcSongs.length === 0 && (
                        <p className="text-sm font-semibold text-rose-200/50 text-center py-3">No songs or albums found for {selectedNpc}.</p>
                    )}
                </div>
            )}
        </div>
    );
};

const NpcFeatureRequestSender: React.FC = () => {
    const { gameState, dispatch, activeArtistData, activeArtist } = useGame();
    const [selectedArtist, setSelectedArtist] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const playerArtistName = activeArtistData?.profile?.name || activeArtist?.name || '';

    const allNpcArtists = useMemo(() => {
        const customNames = (gameState.customFeatures || []).map((f: any) => f.name);
        const chartNpcNames = (gameState.npcs || []).map((n: any) => n.artist);
        const albumNpcNames = (gameState.npcAlbums || []).map((a: any) => a.artist);
        const imageNpcNames = Object.keys(gameState.npcImages || {});

        const merged = new Set([
            ...NPC_ARTIST_NAMES,
            ...chartNpcNames,
            ...albumNpcNames,
            ...customNames,
            ...imageNpcNames,
        ]);

        return Array.from(merged)
            .filter((name): name is string => typeof name === 'string' && name.trim().length > 0 && name !== playerArtistName)
            .sort((a, b) => a.localeCompare(b));
    }, [gameState.customFeatures, gameState.npcs, gameState.npcAlbums, gameState.npcImages, playerArtistName]);

    const isCustom = (name: string) => {
        return (gameState.customFeatures || []).some((f: any) => f.name.toLowerCase() === name.toLowerCase());
    };

    const handleSendRequest = () => {
        if (!selectedArtist) return;

        dispatch({
            type: 'SEND_NPC_FEATURE_REQUEST',
            payload: { npcArtistName: selectedArtist }
        });

        setSuccessMessage(`Feature request sent! You received a new feature offer email from "${selectedArtist}" in your Inbox.`);
    };

    const filteredArtists = searchTerm
        ? allNpcArtists.filter(a => a.toLowerCase().includes(searchTerm.toLowerCase()))
        : allNpcArtists;

    const artistImage = selectedArtist
        ? getArtistImage(selectedArtist, gameState.npcImages?.[selectedArtist], false)
        : null;

    return (
        <div className="rm-bubble-card p-5 space-y-4">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-lg shadow-md shrink-0">
                    🎤
                </div>
                <div>
                    <h2 className="text-lg font-black text-white">Send Feature Request to NPC Artist</h2>
                    <p className="text-xs font-semibold text-rose-100/70">Select any NPC artist (including custom artists added from the dashboard) to receive a feature offer email in your Inbox.</p>
                </div>
            </div>

            {successMessage && (
                <div className="rounded-[1.5rem] bg-emerald-950/60 border-2 border-emerald-400/40 p-3.5 text-sm font-bold text-emerald-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <span>✉️</span>
                        <span>{successMessage}</span>
                    </div>
                    <button
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'inbox' })}
                        className="rm-bubble-btn-soft bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black px-3.5 py-1.5 text-xs shrink-0"
                    >
                        Go to Inbox
                    </button>
                </div>
            )}

            <div className="space-y-3">
                <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-rose-200/75 block mb-1.5">Search & Filter Artist</label>
                    <input
                        type="text"
                        placeholder="Type to search artist..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
                    />
                </div>

                <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-rose-200/75 block mb-1.5">Select Artist ({filteredArtists.length} available)</label>
                    <select
                        value={selectedArtist}
                        onChange={(e) => {
                            setSelectedArtist(e.target.value);
                            setSuccessMessage(null);
                        }}
                        className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                    >
                        <option value="">-- Choose an NPC Artist --</option>
                        {filteredArtists.map(artist => (
                            <option key={artist} value={artist}>
                                {artist} {isCustom(artist) ? '★ (Custom Feature)' : ''}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedArtist && (
                    <div className="rm-bubble-subcard flex items-center justify-between p-3.5 mt-2 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            {artistImage && (
                                <img
                                    src={artistImage}
                                    alt={selectedArtist}
                                    className="w-12 h-12 rounded-full object-cover border-2 border-rose-300/30 shadow-md shrink-0"
                                />
                            )}
                            <div className="min-w-0">
                                <p className="font-extrabold text-white text-sm truncate">{selectedArtist}</p>
                                <p className="text-xs font-semibold text-rose-200/70">
                                    {isCustom(selectedArtist) ? 'Custom Artist' : 'Official NPC Artist'}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleSendRequest}
                            className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-4 py-2.5 text-xs flex items-center gap-1.5 shrink-0 min-h-[44px]"
                        >
                            <span>📨</span>
                            <span>Send Request</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const AppBrandingEditor: React.FC = () => {
    const { activeArtistData, dispatch } = useGame();
    const [searchQuery, setSearchQuery] = useState('');
    const [draftNames, setDraftNames] = useState<Record<string, string>>({});

    const customApps = activeArtistData?.redMicPro?.customApps || {};

    const filteredApps = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return ALL_DEFAULT_APPS;
        return ALL_DEFAULT_APPS.filter((app) => {
            const currentName = getAppDisplayName(app.view, activeArtistData, app.name).toLowerCase();
            return (
                currentName.includes(q) ||
                app.name.toLowerCase().includes(q) ||
                app.description.toLowerCase().includes(q)
            );
        });
    }, [searchQuery, activeArtistData]);

    const handleNameCommit = (view: string, defaultName: string) => {
        const rawDraft = draftNames[view];
        if (rawDraft === undefined) return;
        const trimmed = rawDraft.trim();
        const nextName = trimmed || defaultName;
        dispatch({ type: 'UPDATE_CUSTOM_APP', payload: { view, name: nextName } });
        setDraftNames(prev => {
            const copy = { ...prev };
            delete copy[view];
            return copy;
        });
    };

    const hasAnyCustomizations = Object.keys(customApps).length > 0;

    return (
        <div className="rm-bubble-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h2 className="text-lg font-black text-white">Edit App Names & Logos</h2>
                    <p className="text-sm font-semibold text-rose-100/70">Customize the name and icon logo of any app in the game.</p>
                </div>
                {hasAnyCustomizations && (
                    <button
                        type="button"
                        onClick={() => {
                            setDraftNames({});
                            dispatch({ type: 'RESET_ALL_CUSTOM_APPS' });
                        }}
                        className="rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-xs font-extrabold px-3.5 py-2 text-rose-100 shrink-0"
                    >
                        Reset All
                    </button>
                )}
            </div>
            <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search apps (e.g. Greenify, Y, IG, GRAMAYS)..."
                className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
            />
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {filteredApps.map((app) => {
                    const currentName = getAppDisplayName(app.view, activeArtistData, app.name);
                    const customLogo = getAppCustomLogo(app.view, activeArtistData);
                    const isCustomized = Boolean(customApps[app.view]?.name || customApps[app.view]?.logoUrl);
                    const inputValue = draftNames[app.view] !== undefined ? draftNames[app.view] : currentName;

                    return (
                        <div key={app.view} className="rm-bubble-subcard flex items-center gap-3 p-3">
                            <label htmlFor={`app-logo-upload-${app.view}`} className="cursor-pointer group relative shrink-0">
                                <div
                                    className="w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-white/15"
                                    style={{ backgroundColor: customLogo ? '#18181b' : app.bgColor || '#3f3f46' }}
                                >
                                    {customLogo ? (
                                        <img src={customLogo} alt={currentName} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="scale-75 flex items-center justify-center" style={{ color: app.iconColor || '#ffffff' }}>
                                            {app.icon}
                                        </div>
                                    )}
                                </div>
                                <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                            </label>
                            <input
                                id={`app-logo-upload-${app.view}`}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        const file = e.target.files[0];
                                        const url = await storeUploadedImageInVault(file, { maxWidth: 512, maxHeight: 512 });
                                        dispatch({ type: 'UPDATE_CUSTOM_APP', payload: { view: app.view, logoUrl: url } });
                                    }
                                }}
                            />
                            <div className="flex-grow min-w-0">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={e => setDraftNames(prev => ({ ...prev, [app.view]: e.target.value }))}
                                        onBlur={() => handleNameCommit(app.view, app.name)}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter') {
                                                handleNameCommit(app.view, app.name);
                                                (e.target as HTMLInputElement).blur();
                                            }
                                        }}
                                        placeholder={app.name}
                                        className="rm-bubble-input w-full px-3 py-1.5 text-sm font-bold text-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleNameCommit(app.view, app.name)}
                                        className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-3.5 py-1.5 text-xs shrink-0"
                                    >
                                        Save
                                    </button>
                                </div>
                                <p className="text-[11px] font-semibold text-rose-200/55 mt-1 truncate">Default: {app.name}</p>
                            </div>
                            {isCustomized && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDraftNames(prev => {
                                            const copy = { ...prev };
                                            delete copy[app.view];
                                            return copy;
                                        });
                                        dispatch({ type: 'RESET_CUSTOM_APP', payload: { view: app.view } });
                                    }}
                                    className="rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-rose-100 text-xs font-extrabold px-3 py-1.5 shrink-0"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    );
                })}
                {filteredApps.length === 0 && (
                    <p className="text-sm font-semibold text-rose-200/50 text-center py-4">No matching apps found.</p>
                )}
            </div>
        </div>
    );
};

const NpcIdentityEditor: React.FC = () => {
    const { gameState, activeArtistData, dispatch } = useGame();
    const [searchQuery, setSearchQuery] = useState('');
    const [draftNames, setDraftNames] = useState<Record<string, string>>({});
    const [showAll, setShowAll] = useState(false);
    const [packBusy, setPackBusy] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);

    const nameOverrides = gameState.npcNameOverrides || {};
    const npcImages = gameState.npcImages || {};

    const allNpcEntries = useMemo(() => {
        const canonicalSet = new Set<string>();
        NPC_ARTIST_NAMES.forEach((n) => canonicalSet.add(resolveCanonicalNpcName(n)));
        Object.keys(nameOverrides).forEach((k) => canonicalSet.add(resolveCanonicalNpcName(k)));
        (gameState.customFeatures || []).forEach((f) => {
            if (f?.name) canonicalSet.add(resolveCanonicalNpcName(f.name));
        });

        return Array.from(canonicalSet)
            .filter(Boolean)
            .map((canonical) => {
                const display = getNpcDisplayName(canonical);
                return { canonical, display };
            })
            .sort((a, b) => a.display.localeCompare(b.display));
    }, [nameOverrides, gameState.customFeatures]);

    const filteredEntries = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return allNpcEntries;
        return allNpcEntries.filter(
            (item) =>
                item.display.toLowerCase().includes(q) ||
                item.canonical.toLowerCase().includes(q),
        );
    }, [allNpcEntries, searchQuery]);

    const visibleEntries = useMemo(() => {
        if (searchQuery.trim() || showAll) return filteredEntries;
        return filteredEntries.slice(0, 50);
    }, [filteredEntries, searchQuery, showAll]);

    const hasAnyCustomizations =
        Object.keys(nameOverrides).length > 0 || Object.keys(npcImages).length > 0;

    const handleNameCommit = (canonical: string, currentDisplay: string) => {
        const rawDraft = draftNames[canonical];
        if (rawDraft === undefined) return;
        const trimmed = rawDraft.trim();
        const nextName = trimmed || canonical;
        if (nextName !== currentDisplay) {
            dispatch({
                type: 'RENAME_NPC_ARTIST',
                payload: { oldName: currentDisplay, newName: nextName },
            });

            if (canUsePlus(activeArtistData) && nextName !== canonical) {
                const existingPhoto =
                    npcImages[currentDisplay] || npcImages[canonical] || npcImages[nextName];
                const hasCustomVaultPhoto = Boolean(
                    existingPhoto &&
                        !isBrokenOrGenericCover(existingPhoto) &&
                        existingPhoto.startsWith('idb-media:'),
                );
                fetchRealArtistReleases(nextName).then((result) => {
                    if (!result) return;
                    dispatch({
                        type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
                        payload: {
                            artistName: canonical,
                            artistImage: result.image || undefined,
                            replaceProfileImage: !hasCustomVaultPhoto && Boolean(result.image),
                            songs: result.tracks,
                            albums: result.albums,
                            pushToActive: false,
                        },
                    });
                    const albumTracksCount = result.albums.reduce(
                        (sum, alb) => sum + (alb.songTitles?.length || 0),
                        0,
                    );
                    setStatusMessage({
                        text: `Renamed to "${nextName}" and auto-detected real artist: added ${result.albums.length} real albums/EPs and ${result.tracks.length + albumTracksCount} songs to discography bank (rolling out over time).`,
                    });
                });
            }
        }
        setDraftNames((prev) => {
            const copy = { ...prev };
            delete copy[canonical];
            return copy;
        });
    };

    const handleDownloadPack = async () => {
        setPackBusy(true);
        setStatusMessage(null);
        try {
            const pack = await exportNpcPack(gameState);
            const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `redmic-npc-pack-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            const customNameCount = Object.entries(pack.nameOverrides).filter(
                ([canon, val]) => val !== canon,
            ).length;
            const photoCount = Object.keys(pack.images).length;
            setStatusMessage({
                text: `Downloaded NPC pack (${Object.keys(pack.nameOverrides).length} artists, ${customNameCount} renamed, ${photoCount} custom photos).`,
            });
        } catch (err: any) {
            setStatusMessage({
                text: err?.message || 'Failed to download NPC pack.',
                isError: true,
            });
        } finally {
            setPackBusy(false);
        }
    };

    const handleUploadPack = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setPackBusy(true);
        setStatusMessage(null);
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            const {
                nameOverrides: importedNames,
                images: importedImages,
                genreOverrides: importedGenres,
                regionOverrides: importedRegions,
                discographies: importedDiscographies,
            } = await parseAndVaultNpcPack(parsed);

            const nameCount = Object.keys(importedNames).length;
            const imgCount = Object.keys(importedImages).length;
            const extraCount =
                Object.keys(importedGenres || {}).length +
                Object.keys(importedRegions || {}).length +
                Object.keys(importedDiscographies || {}).length;
            if (nameCount === 0 && imgCount === 0 && extraCount === 0) {
                setStatusMessage({
                    text: 'No custom NPC data found in that pack.',
                    isError: true,
                });
                return;
            }

            dispatch({
                type: 'IMPORT_NPC_PACK',
                payload: {
                    nameOverrides: importedNames,
                    images: importedImages,
                    genreOverrides: importedGenres,
                    regionOverrides: importedRegions,
                    discographies: importedDiscographies,
                    replaceExisting: false,
                } as any,
            });
            setDraftNames({});
            setStatusMessage({
                text: `Loaded NPC pack: applied ${nameCount} custom names and ${Math.floor(imgCount / 2) || imgCount} profile pictures.`,
            });
        } catch (err: any) {
            setStatusMessage({
                text: err?.message || 'Could not read NPC pack file. Make sure it is valid JSON.',
                isError: true,
            });
        } finally {
            setPackBusy(false);
        }
    };

    return (
        <div className="rm-bubble-card p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <h2 className="text-lg font-black text-white">Edit NPC Artists &amp; Profile Pictures</h2>
                    <p className="text-sm font-semibold text-rose-100/70">
                        Rename any NPC artist, upload a custom profile picture, or upload and download shareable NPC packs.
                    </p>
                </div>
                {hasAnyCustomizations && (
                    <button
                        type="button"
                        onClick={() => {
                            setDraftNames({});
                            dispatch({ type: 'RESET_ALL_NPC_OVERRIDES' });
                            setStatusMessage({ text: 'Reset all NPC names and profile pictures to defaults.' });
                        }}
                        className="rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-xs font-extrabold px-3.5 py-2 text-rose-100 shrink-0"
                    >
                        Reset All
                    </button>
                )}
            </div>

            {/* Pack Download / Upload Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                    type="button"
                    disabled={packBusy}
                    onClick={handleDownloadPack}
                    className="rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3b1c32] border border-rose-300/25 text-white font-black px-4 py-2.5 text-xs min-h-[44px] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    <span>⬇️</span>
                    <span>{packBusy ? 'Working...' : 'Download NPC Pack (.json)'}</span>
                </button>
                <label
                    className={`rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-4 py-2.5 text-xs min-h-[44px] flex items-center justify-center gap-2 cursor-pointer ${
                        packBusy ? 'opacity-50 pointer-events-none' : ''
                    }`}
                >
                    <span>⬆️</span>
                    <span>Upload NPC Pack (.json)</span>
                    <input
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={handleUploadPack}
                    />
                </label>
            </div>

            {statusMessage && (
                <div
                    role="status"
                    className={`rm-bubble-subcard px-3.5 py-2.5 text-xs font-extrabold ${
                        statusMessage.isError
                            ? 'border-rose-400/50 bg-rose-950/60 text-rose-200'
                            : 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                    }`}
                >
                    {statusMessage.text}
                </div>
            )}

            {canUsePlus(activeArtistData) && (
                <ScanAllNpcsBar npcs={allNpcEntries} replaceProfilePic compact />
            )}

            <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search NPC artists (e.g. Taelure Swif, Drayke, SIZZA)..."
                className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
            />

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {visibleEntries.map(({ canonical, display }) => {
                    const hasCustomName = Boolean(nameOverrides[canonical] && nameOverrides[canonical] !== canonical);
                    const hasCustomImage = Boolean(npcImages[display] || npcImages[canonical]);
                    const isCustomized = hasCustomName || hasCustomImage;
                    const inputValue =
                        draftNames[canonical] !== undefined ? draftNames[canonical] : display;
                    const avatarSrc = getArtistImage(
                        display,
                        npcImages[display] || npcImages[canonical],
                        false,
                    );

                    return (
                        <div key={canonical} className="rm-bubble-subcard flex items-center gap-3 p-3">
                            <label
                                htmlFor={`npc-identity-upload-${canonical}`}
                                className="cursor-pointer group relative shrink-0"
                            >
                                <img
                                    src={avatarSrc}
                                    alt={display}
                                    referrerPolicy="no-referrer"
                                    className="w-12 h-12 rounded-2xl object-cover border-2 border-white/15"
                                />
                                <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                            </label>
                            <input
                                id={`npc-identity-upload-${canonical}`}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        const file = e.target.files[0];
                                        const url = await storeUploadedImageInVault(file, { maxWidth: 512, maxHeight: 512 });
                                        dispatch({
                                            type: 'UPDATE_NPC_COVER',
                                            payload: { artistName: display, newCover: url },
                                        });
                                    }
                                }}
                            />
                            <div className="flex-grow min-w-0">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={(e) =>
                                            setDraftNames((prev) => ({
                                                ...prev,
                                                [canonical]: e.target.value,
                                            }))
                                        }
                                        onBlur={() => handleNameCommit(canonical, display)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleNameCommit(canonical, display);
                                                (e.target as HTMLInputElement).blur();
                                            }
                                        }}
                                        placeholder={canonical}
                                        className="rm-bubble-input w-full px-3 py-1.5 text-sm font-bold text-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleNameCommit(canonical, display)}
                                        className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-3.5 py-1.5 text-xs shrink-0"
                                    >
                                        Save
                                    </button>
                                </div>
                                <p className="text-[11px] font-semibold text-rose-200/55 mt-1 truncate">
                                    {hasCustomName ? `Original: ${canonical}` : 'Tap photo to change picture'}
                                </p>
                            </div>
                            {isCustomized && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDraftNames((prev) => {
                                            const copy = { ...prev };
                                            delete copy[canonical];
                                            return copy;
                                        });
                                        dispatch({
                                            type: 'RESET_NPC_ARTIST_OVERRIDE',
                                            payload: { canonicalName: canonical },
                                        });
                                    }}
                                    className="rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-rose-100 text-xs font-extrabold px-3 py-1.5 shrink-0"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    );
                })}
                {filteredEntries.length === 0 && (
                    <p className="text-sm font-semibold text-rose-200/50 text-center py-4">
                        No matching NPC artists found.
                    </p>
                )}
                {!searchQuery.trim() && !showAll && filteredEntries.length > 50 && (
                    <button
                        type="button"
                        onClick={() => setShowAll(true)}
                        className="rm-bubble-btn-soft w-full py-2.5 text-xs font-extrabold text-rose-100 bg-[#2e1627] hover:bg-[#3a1c31]"
                    >
                        Show All {filteredEntries.length} Artists
                    </button>
                )}
            </div>
        </div>
    );
};

const RedMicProDashboardView: React.FC = () => {
    const { dispatch, activeArtistData, gameState } = useGame();
    const { tier, earlyAccess } = usePlus();
    const activeArtistId = gameState.activeArtistId || '';
    const [newMoney, setNewMoney] = useState(activeArtistData?.money ?? 0);
    const [newBoost, setNewBoost] = useState(activeArtistData?.salesBoost ?? 1);
    const [newHype, setNewHype] = useState(activeArtistData?.hype ?? 0);
    const [newPopularity, setNewPopularity] = useState(activeArtistData?.popularity ?? 0);
    const [newTikTokFollowers, setNewTikTokFollowers] = useState(activeArtistData?.tiktokFollowers || 0);
    const [newInstagramFollowers, setNewInstagramFollowers] = useState(activeArtistData?.instagramFollowers || 0);
    const [newYouTubeSubscribers, setNewYouTubeSubscribers] = useState(activeArtistData?.youtubeSubscribers || 0);
    const [adminCode, setAdminCode] = useState('');
    const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

    useEffect(() => {
        setNewTikTokFollowers(activeArtistData?.tiktokFollowers || 0);
        setNewInstagramFollowers(activeArtistData?.instagramFollowers || 0);
        setNewYouTubeSubscribers(activeArtistData?.youtubeSubscribers || 0);
    }, [activeArtistData?.tiktokFollowers, activeArtistData?.instagramFollowers, activeArtistData?.youtubeSubscribers]);

    if (!activeArtistData) return null;

    const hasLiteAccess = canUseLite(activeArtistData);
    const hasPlusAccess = canUsePlus(activeArtistData);
    const adminActive = hasAdminAccess(activeArtistData);
    const openPaywall = () => dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProUnlock' });

    if (!hasLiteAccess) {
        return (
            <div className="rm-bubbly-ui h-full w-full overflow-y-auto relative bg-gradient-to-b from-[#1f0e1a] via-[#150a13] to-[#0f080e] text-white flex flex-col">
                <header className="relative z-10 px-4 py-3.5 flex items-center justify-between sticky top-0 bg-[#1a0b15]/85 backdrop-blur-xl border-b-2 border-rose-300/10">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                            className="rm-bubble-btn-soft w-11 h-11 bg-[#2c1626] hover:bg-[#3a1d32] border-2 border-white/10 flex items-center justify-center text-rose-100"
                            aria-label="Back to game"
                        >
                            <ArrowLeftIcon className="w-5 h-5" />
                        </button>
                        <h1 className="text-xl font-black tracking-tight text-white">
                            RED MIC<span className="text-rose-400">+</span> Dashboard
                        </h1>
                    </div>
                </header>
                <main className="flex-1 flex items-center justify-center p-6">
                    <div className="rm-bubble-card p-7 max-w-md w-full text-center space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-[1.5rem] bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center">
                            <StarIcon className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-black text-white">Subscription Required</h2>
                        <p className="text-sm font-semibold text-rose-100/75">
                            Subscribe to Red Mic+ Lite or Red Mic+ in the Red Mic iPhone app to unlock the dashboard.
                        </p>
                        <button
                            type="button"
                            onClick={openPaywall}
                            className="rm-bubble-btn w-full py-3.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black text-sm min-h-[48px]"
                        >
                            View Red Mic+ Plans
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    const { songs, isGoldTheme, contract, redMicPro, tiktokFollowers, instagramFollowers, youtubeSubscribers } = activeArtistData;
    const effectiveHypeMode = hasPlusAccess ? (redMicPro.hypeMode || 'locked') : 'manual';

    const unreleasedSongs = songs.filter(s => !s.isReleased);

    const uniqueNpcArtists = Array.from(new Set([
        ...gameState.npcs.map((n: any) => n.artist),
        ...gameState.npcAlbums.map((a: any) => a.artist),
        ...Object.keys(gameState.npcImages || {}),
    ])).filter(Boolean).sort();

    const editableFanAccounts = activeArtistData.xUsers.filter(user =>
        !user.isPlayer &&
        !['popbase', 'tmz', 'chartdata'].includes(user.id) &&
        !user.id.startsWith('addiction_') &&
        !user.id.startsWith('charts_') &&
        !user.id.startsWith('stats_')
    );

    const handleAdminUnlock = () => {
        if (adminCode.toLowerCase() === 'queenlayabtch') {
            setIsAdminUnlocked(true);
        }
    };

    const planLabel = tier === 'plus'
        ? 'Red Mic+'
        : tier === 'lite'
            ? 'Red Mic+ Lite'
            : adminActive
                ? 'Admin Active'
                : 'Active';

    return (
        <div className="rm-bubbly-ui h-full w-full overflow-y-auto relative bg-gradient-to-b from-[#1f0e1a] via-[#150a13] to-[#0f080e] text-white">
            {/* Ambient Bubbly Glows */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
                <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-rose-500/15 blur-3xl" />
                <div className="absolute top-1/2 -left-20 w-72 h-72 rounded-full bg-pink-500/10 blur-3xl" />
            </div>

            <header className="relative z-10 px-4 py-3.5 flex items-center justify-between sticky top-0 bg-[#1a0b15]/85 backdrop-blur-xl border-b-2 border-rose-300/10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                        className="rm-bubble-btn-soft w-11 h-11 bg-[#2c1626] hover:bg-[#3a1d32] border-2 border-white/10 flex items-center justify-center text-rose-100"
                        aria-label="Back to game"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
                            RED MIC<span className="text-rose-400">+</span> Dashboard
                        </h1>
                        <p className="text-xs font-bold text-rose-200/70">{planLabel}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={openPaywall}
                    className="rm-bubble-btn-soft px-3.5 py-2 bg-[#2e1627] hover:bg-[#3b1c32] border border-white/15 text-xs font-extrabold text-rose-100 min-h-[44px]"
                >
                    {tier === 'lite' ? 'Upgrade' : 'Plans'}
                </button>
            </header>

            <main className="relative z-10 p-4 sm:p-5 max-w-2xl mx-auto space-y-5 pb-12">
                {/* Plan Status & Upgrade Banner */}
                {!hasPlusAccess ? (
                    <div className="rm-bubble-card p-5 bg-gradient-to-br from-[#3b152b] via-[#2a1021] to-[#1e0c18] border-2 border-amber-400/45 space-y-3">
                        <div className="flex items-start gap-3.5">
                            <div className="w-11 h-11 rounded-[1.15rem] bg-gradient-to-br from-rose-400 to-amber-400 border-2 border-white/25 flex items-center justify-center shrink-0">
                                <StarIcon className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                                    Red Mic+ Lite Active
                                </h2>
                                <p className="text-xs sm:text-sm font-bold text-rose-200/80 mt-1">
                                    You have access to Gold Theme, Manual Hype, Public Image, Social Followers, Popularity, Merch Boost, App Branding, NPC Names &amp; Profile Pictures, and NPC Pack Upload/Download. Upgrade to Red Mic+ for all creator and release tools.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={openPaywall}
                            className="rm-bubble-btn w-full py-3 bg-gradient-to-r from-amber-400 to-rose-400 text-zinc-950 font-black text-sm min-h-[44px]"
                        >
                            Upgrade to Red Mic+
                        </button>
                    </div>
                ) : (
                    <div className="rm-bubble-card p-5 flex items-center justify-between gap-4 border border-emerald-400/35">
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-lg font-black text-white">Control Center Active</h2>
                                <span className="text-xs font-extrabold text-emerald-300">
                                    · {planLabel}
                                </span>
                            </div>
                            <p className="text-sm font-bold text-rose-100/80 mt-1">
                                {effectiveHypeMode === 'locked' ? 'Hype is locked at 1000.' : 'Manual hype control is active.'}
                            </p>
                        </div>
                    </div>
                )}

                {/* Hype Management (Manual = Lite, Locked 1000 = Plus) */}
                <div className="rm-bubble-card p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-black text-white">Hype Management</h2>
                        {!hasPlusAccess && (
                            <span className="text-[11px] font-bold text-rose-200/75">Locked 1000 requires Red Mic+</span>
                        )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => {
                                if (!hasPlusAccess) {
                                    openPaywall();
                                    return;
                                }
                                dispatch({ type: 'SET_PRO_HYPE_MODE', payload: 'locked' });
                            }}
                            className={`py-3 px-4 font-black text-sm min-h-[44px] ${
                                !hasPlusAccess
                                    ? 'rm-bubble-btn-soft bg-[#261221] text-amber-200/75 border border-amber-400/25'
                                    : effectiveHypeMode === 'locked'
                                        ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                        : 'rm-bubble-btn-soft bg-[#2e1627] text-rose-100/80 hover:bg-[#3a1c31]'
                            }`}
                        >
                            {!hasPlusAccess ? '🔒 Locked Hype (1000)' : 'Locked Hype (1000)'}
                        </button>
                        <button
                            onClick={() => dispatch({ type: 'SET_PRO_HYPE_MODE', payload: 'manual' })}
                            className={`py-3 px-4 font-black text-sm min-h-[44px] ${
                                effectiveHypeMode === 'manual'
                                    ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                    : 'rm-bubble-btn-soft bg-[#2e1627] text-rose-100/80 hover:bg-[#3a1c31]'
                            }`}
                        >
                            Manual Hype
                        </button>
                    </div>
                    {effectiveHypeMode === 'manual' && (
                        <div className="space-y-1.5 pt-1">
                            <div className="flex gap-2.5">
                                <input
                                    type="number"
                                    value={newHype ?? ''}
                                    onChange={e => {
                                        const val = parseInt(e.target.value);
                                        setNewHype(isNaN(val) ? 0 : Math.max(0, Math.min(100, val)));
                                    }}
                                    min="0"
                                    max="100"
                                    placeholder="0 - 100"
                                    className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                                />
                                <button
                                    onClick={() => dispatch({ type: 'SET_HYPE', payload: Math.max(0, Math.min(100, newHype)) })}
                                    className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 text-sm min-h-[44px]"
                                >
                                    Set
                                </button>
                            </div>
                            <p className="text-xs font-semibold text-rose-200/65">Manual hype is capped at 100.</p>
                        </div>
                    )}
                </div>

                {/* Public Image Management (Lite) */}
                <div className="rm-bubble-card p-5 space-y-3">
                    <h2 className="text-lg font-black text-white">Public Image Management</h2>
                    <p className="text-sm font-semibold text-rose-100/70">Change your public image level instantly. Lower values cause controversy and backlash.</p>
                    <div className="flex items-center gap-3 pt-1">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={activeArtistData.publicImage ?? 80}
                            onChange={(e) => dispatch({ type: 'SET_PUBLIC_IMAGE', payload: parseInt(e.target.value) })}
                            className="w-full accent-rose-400 cursor-pointer"
                        />
                        <span className="rm-bubble-subcard px-3.5 py-1.5 text-sm font-black text-white min-w-[52px] text-center tabular-nums">
                            {activeArtistData.publicImage ?? 80}
                        </span>
                    </div>
                </div>

                {/* Exclusive Gold Theme (Lite) */}
                <div className="rm-bubble-card p-5 space-y-3">
                    <h2 className="text-lg font-black text-white">Theme</h2>
                    <div className="flex items-center justify-between">
                        <label htmlFor="gold-theme-toggle" className="font-extrabold text-sm text-rose-100">Enable Exclusive Gold Theme</label>
                        <button
                            onClick={() => dispatch({ type: 'TOGGLE_GOLD_THEME', payload: { enabled: !isGoldTheme } })}
                            className={`w-16 h-9 rounded-full p-1 transition-colors border-2 border-white/15 shadow-inner ${isGoldTheme ? 'bg-amber-400' : 'bg-[#2e1627]'}`}
                            id="gold-theme-toggle"
                        >
                            <span className={`block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${isGoldTheme ? 'translate-x-7' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Edit Social Followers & Subscribers (Lite) */}
                <div className="rm-bubble-card p-5 space-y-4">
                    <h2 className="text-lg font-black text-white">Edit Social Followers & Subscribers</h2>

                    <div className="space-y-2">
                        <label className="text-sm font-extrabold text-rose-100 flex items-center gap-2">
                            <span>TocTic Followers</span>
                            <span className="text-xs font-bold text-rose-200/60 tabular-nums">({formatNumber(tiktokFollowers || 0)})</span>
                        </label>
                        <div className="flex gap-2.5">
                            <input
                                type="number"
                                value={newTikTokFollowers || ''}
                                onChange={e => setNewTikTokFollowers(parseInt(e.target.value) || 0)}
                                min="0"
                                className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                            />
                            <button
                                onClick={() => dispatch({ type: 'SET_TIKTOK_FOLLOWERS', payload: { newAmount: newTikTokFollowers } })}
                                className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 text-sm min-h-[44px]"
                            >
                                Set
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-white/10">
                        <label className="text-sm font-extrabold text-rose-100 flex items-center gap-2">
                            <span>IG Followers</span>
                            <span className="text-xs font-bold text-rose-200/60 tabular-nums">({formatNumber(instagramFollowers || 0)})</span>
                        </label>
                        <div className="flex gap-2.5">
                            <input
                                type="number"
                                value={newInstagramFollowers || ''}
                                onChange={e => setNewInstagramFollowers(parseInt(e.target.value) || 0)}
                                min="0"
                                className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                            />
                            <button
                                onClick={() => dispatch({ type: 'SET_INSTAGRAM_FOLLOWERS', payload: { newAmount: newInstagramFollowers } })}
                                className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 text-sm min-h-[44px]"
                            >
                                Set
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-white/10">
                        <label className="text-sm font-extrabold text-rose-100 flex items-center gap-2">
                            <span>YouView Subscribers</span>
                            <span className="text-xs font-bold text-rose-200/60 tabular-nums">({formatNumber(youtubeSubscribers || 0)})</span>
                        </label>
                        <div className="flex gap-2.5">
                            <input
                                type="number"
                                value={newYouTubeSubscribers || ''}
                                onChange={e => setNewYouTubeSubscribers(parseInt(e.target.value) || 0)}
                                min="0"
                                className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                            />
                            <button
                                onClick={() => dispatch({ type: 'SET_YOUTUBE_SUBSCRIBERS', payload: { newAmount: newYouTubeSubscribers } })}
                                className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 text-sm min-h-[44px]"
                            >
                                Set
                            </button>
                        </div>
                    </div>
                </div>

                {/* Edit Popularity (Lite) */}
                <div className="rm-bubble-card p-5 space-y-3.5">
                    <h2 className="text-lg font-black text-white">Edit Popularity (1-100)</h2>
                    <div className="flex gap-2.5">
                        <input
                            type="number"
                            value={newPopularity || ''}
                            onChange={e => setNewPopularity(parseInt(e.target.value) || 0)}
                            min="1"
                            max="100"
                            className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                        />
                        <button
                            onClick={() => dispatch({ type: 'SET_POPULARITY', payload: newPopularity })}
                            className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 text-sm min-h-[44px]"
                        >
                            Set
                        </button>
                    </div>

                    <div className="mt-3 pt-4 border-t border-white/10 space-y-2.5">
                        <h3 className="text-sm font-black text-rose-200">Edit Regional Popularity</h3>
                        {(['US', 'Canada', 'UK', 'Latin America', 'Asia', 'Africa'] as const).map(region => (
                            <div key={region} className="flex justify-between items-center gap-2">
                                <span className="text-sm font-bold text-rose-100/80">{region}</span>
                                <input
                                    type="number"
                                    value={activeArtistData?.regionalPopularity?.[region] ?? newPopularity ?? 0}
                                    onChange={(e) => dispatch({ type: 'SET_REGIONAL_POPULARITY', payload: { region, popularity: parseInt(e.target.value) || 0 } })}
                                    min="1"
                                    max="100"
                                    className="rm-bubble-input w-20 px-2 py-1.5 text-sm font-black text-center text-white"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Edit Merch Sales Boost (Lite) */}
                <div className="rm-bubble-card p-5 space-y-3">
                    <h2 className="text-lg font-black text-white">Edit Merch Sales Boost (%)</h2>
                    <div className="flex gap-2.5">
                        <input
                            type="number"
                            value={newBoost || ''}
                            onChange={e => setNewBoost(parseInt(e.target.value) || 0)}
                            className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                        />
                        <button
                            onClick={() => dispatch({ type: 'SET_SALES_BOOST', payload: { newBoost: newBoost } })}
                            className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 text-sm min-h-[44px]"
                        >
                            Set
                        </button>
                    </div>
                </div>

                {/* Edit App Names & Logos (Lite) */}
                <AppBrandingEditor />

                {/* Edit NPC Artists & Profile Pictures + Pack Upload/Download (Lite) */}
                <NpcIdentityEditor />

                {/* ================= PLUS-ONLY FEATURES ================= */}

                {/* Early Access Features */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Early Access Features"
                    description="Preview and use upcoming features early as a Red Mic+ subscriber."
                    onUpgrade={openPaywall}
                >
                    <div className="rm-bubble-card p-5 space-y-3 border border-amber-400/35">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-lg font-black text-amber-200">Early Access Features</h2>
                            <span className="text-xs font-extrabold text-emerald-300">
                                {earlyAccess || adminActive ? 'Enabled' : 'Preview'}
                            </span>
                        </div>
                        <div className="space-y-2">
                            {Object.entries(FEATURES).map(([key, feat]) => {
                                const enabled = featureEnabled(key, activeArtistData);
                                return (
                                    <div key={key} className="rm-bubble-subcard p-3.5 flex items-center justify-between gap-3">
                                        <div>
                                            <p className="font-extrabold text-sm text-white">{feat.label}</p>
                                            <p className="text-xs font-semibold text-rose-100/65">{feat.description}</p>
                                        </div>
                                        <span className={`text-xs font-black shrink-0 ${enabled ? 'text-emerald-300' : 'text-rose-200/60'}`}>
                                            {feat.earlyAccess ? (enabled ? 'Early Access Active' : 'Plus Only') : 'Live for All'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </PlusSectionGate>

                {/* Edit Money (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Edit Money"
                    description="Set your artist bank balance directly."
                    onUpgrade={openPaywall}
                >
                    <div className="rm-bubble-card p-5 space-y-3">
                        <h2 className="text-lg font-black text-white">Edit Money</h2>
                        <div className="flex gap-2.5">
                            <input
                                type="number"
                                value={newMoney || ''}
                                onChange={e => setNewMoney(parseInt(e.target.value) || 0)}
                                className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                            />
                            <button
                                onClick={() => dispatch({ type: 'SET_MONEY', payload: { newAmount: newMoney } })}
                                className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-5 text-sm min-h-[44px]"
                            >
                                Set
                            </button>
                        </div>
                    </div>
                </PlusSectionGate>

                {/* Career Stage & Lock (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Career Stage & Lock"
                    description="Switch between Smash, Neutral, and Flop eras or lock your current era."
                    onUpgrade={openPaywall}
                >
                    <div className="rm-bubble-card p-5 space-y-3.5">
                        <h2 className="text-lg font-black text-white">Career Stage & Lock</h2>
                        <div className="grid grid-cols-3 gap-2.5">
                            <button
                                onClick={() => dispatch({ type: 'SET_CAREER_STAGE', payload: { stage: 'smash', artistId: activeArtistId } })}
                                className={`font-black px-3 py-2.5 text-xs sm:text-sm min-h-[44px] ${
                                    activeArtistData.careerStage === 'smash'
                                        ? 'rm-bubble-btn bg-gradient-to-r from-emerald-500 to-green-500 text-white'
                                        : 'rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3a1c31] text-rose-100/80'
                                }`}
                            >
                                Smash Era
                            </button>
                            <button
                                onClick={() => dispatch({ type: 'SET_CAREER_STAGE', payload: { stage: 'neutral', artistId: activeArtistId } })}
                                className={`font-black px-3 py-2.5 text-xs sm:text-sm min-h-[44px] ${
                                    !activeArtistData.careerStage || activeArtistData.careerStage === 'neutral'
                                        ? 'rm-bubble-btn bg-gradient-to-r from-rose-400 to-pink-500 text-white'
                                        : 'rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3a1c31] text-rose-100/80'
                                }`}
                            >
                                Neutral Era
                            </button>
                            <button
                                onClick={() => dispatch({ type: 'SET_CAREER_STAGE', payload: { stage: 'flop', artistId: activeArtistId } })}
                                className={`font-black px-3 py-2.5 text-xs sm:text-sm min-h-[44px] ${
                                    activeArtistData.careerStage === 'flop'
                                        ? 'rm-bubble-btn bg-gradient-to-r from-rose-600 to-red-600 text-white'
                                        : 'rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3a1c31] text-rose-100/80'
                                }`}
                            >
                                Flop Era
                            </button>
                        </div>
                        <div className="rm-bubble-subcard flex items-center justify-between p-3.5 gap-3">
                            <div>
                                <p className="font-extrabold text-sm text-white">Flop Era Lock</p>
                                <p className="text-xs font-semibold text-rose-100/65">Prevent ever entering a flop era.</p>
                            </div>
                            <button
                                onClick={() => dispatch({ type: 'TOGGLE_FLOP_ERA_LOCK', payload: { artistId: activeArtistId } })}
                                className={`w-16 h-9 rounded-full p-1 transition-colors border-2 border-white/15 shrink-0 ${activeArtistData.flopEraLock ? 'bg-rose-500' : 'bg-[#2e1627]'}`}
                            >
                                <span className={`block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${activeArtistData.flopEraLock ? 'translate-x-7' : ''}`} />
                            </button>
                        </div>
                        <div className="rm-bubble-subcard flex items-center justify-between p-3.5 gap-3">
                            <div>
                                <p className="font-extrabold text-sm text-white">Stuck on Era (Era Lock)</p>
                                <p className="text-xs font-semibold text-rose-100/65">Freeze your current era so it never changes automatically during weekly progression.</p>
                            </div>
                            <button
                                onClick={() => dispatch({ type: 'TOGGLE_ERA_LOCK', payload: { artistId: activeArtistId } })}
                                className={`w-16 h-9 rounded-full p-1 transition-colors border-2 border-white/15 shrink-0 ${activeArtistData.eraLock || activeArtistData.stuckOnEra ? 'bg-amber-400' : 'bg-[#2e1627]'}`}
                            >
                                <span className={`block w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${activeArtistData.eraLock || activeArtistData.stuckOnEra ? 'translate-x-7' : ''}`} />
                            </button>
                        </div>
                    </div>
                </PlusSectionGate>

                {/* Contract Shredder (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Contract Shredder"
                    description="Instantly get out of your current label contract without paying breach penalties."
                    onUpgrade={openPaywall}
                >
                    <div className="rm-bubble-card p-5 space-y-3">
                        <h2 className="text-lg font-black text-rose-300">Contract Shredder</h2>
                        <p className="text-sm font-semibold text-rose-100/70">Instantly get out of your current label contract without paying breach penalties.</p>
                        <button
                            onClick={() => dispatch({ type: 'SHRED_CONTRACT' })}
                            disabled={!activeArtistData.contract}
                            className={`w-full py-3.5 font-black text-sm min-h-[44px] ${
                                activeArtistData.contract
                                    ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-red-500 text-white'
                                    : 'rm-bubble-btn-soft bg-[#261421] text-rose-200/35 cursor-not-allowed'
                            }`}
                        >
                            {activeArtistData.contract ? 'SHRED CONTRACT' : 'NO ACTIVE CONTRACT'}
                        </button>
                    </div>
                </PlusSectionGate>

                {/* Fork n' Pitch Review Editor (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Fork n’ Pitch Review Editor"
                    description="Edit Fork n’ Pitch review scores and review write-ups for your releases."
                    onUpgrade={openPaywall}
                >
                    <div className="rm-bubble-card p-5 space-y-3">
                        <h2 className="text-lg font-black text-white">Fork n’ Pitch Review Editor</h2>
                        <p className="text-sm font-semibold text-rose-100/70">Edit the Fork n’ Pitch review score and summary for your releases.</p>
                        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                            {activeArtistData.releases.filter(r => r.review).map(release => (
                                <div key={release.id} className="rm-bubble-subcard p-3.5 space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-extrabold text-sm text-white truncate">{release.title}</span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="0"
                                                max="10"
                                                defaultValue={release.review?.score || 0}
                                                onBlur={(e) => {
                                                    const val = parseFloat(e.target.value);
                                                    if (!isNaN(val)) {
                                                        dispatch({ type: 'UPDATE_RELEASE_REVIEW_SCORE', payload: { releaseId: release.id, score: val } });
                                                    }
                                                }}
                                                className="rm-bubble-input w-16 px-2 py-1.5 text-center font-mono font-bold text-sm text-white"
                                            />
                                            <span className="text-rose-200/65 text-xs font-bold">/ 10</span>
                                        </div>
                                    </div>
                                    <textarea
                                        rows={2}
                                        defaultValue={release.review?.text || ''}
                                        onBlur={(e) => {
                                            dispatch({
                                                type: 'UPDATE_RELEASE_REVIEW_SCORE',
                                                payload: {
                                                    releaseId: release.id,
                                                    score: release.review?.score ?? 0,
                                                    text: e.target.value,
                                                },
                                            });
                                        }}
                                        placeholder="Edit Fork n’ Pitch review text..."
                                        className="rm-bubble-input w-full px-3 py-2 text-xs font-semibold text-rose-50 placeholder-rose-200/35"
                                    />
                                </div>
                            ))}
                            {activeArtistData.releases.filter(r => r.review).length === 0 && (
                                <p className="text-sm font-semibold text-rose-200/50">No reviewed releases yet.</p>
                            )}
                        </div>
                    </div>
                </PlusSectionGate>

                {/* Edit Unreleased Song Quality (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Edit Unreleased Song Quality"
                    description="Adjust quality and traits for unreleased tracks."
                    onUpgrade={openPaywall}
                >
                    <div className="rm-bubble-card p-5 space-y-3">
                        <h2 className="text-lg font-black text-white">Edit Unreleased Song Quality</h2>
                        {unreleasedSongs.length > 0 ? (
                            <div className="space-y-2.5">
                                {unreleasedSongs.map(song => (
                                    <QualityEditor key={song.id} song={song} />
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm font-semibold text-rose-200/50">No unreleased songs to edit.</p>
                        )}
                    </div>
                </PlusSectionGate>

                {/* Sign With Any Label (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Sign With Any Label"
                    description="Instantly sign a 3-year, 3-album deal with any label — including your own custom labels — regardless of requirements."
                    onUpgrade={openPaywall}
                >
                    <div className="rm-bubble-card p-5 space-y-3">
                        <h2 className="text-lg font-black text-white">Sign With Any Label</h2>
                        <p className="text-sm font-semibold text-rose-100/70">Instantly sign a 3-year, 3-album deal with any label, regardless of requirements.</p>
                        <div className="grid grid-cols-2 gap-3 pt-1">
                            {Object.values(gameState.artistsData).flatMap(d => d.customLabels || []).map(cl => (
                                <button
                                    key={cl.id}
                                    onClick={() => dispatch({ type: 'PRO_SIGN_LABEL', payload: { labelId: cl.id } })}
                                    className="rm-bubble-subcard p-3 hover:bg-white/10 disabled:opacity-50 flex flex-col items-center justify-center text-center transition-all active:scale-95 min-h-[44px] border border-rose-400/35"
                                    disabled={contract?.labelId === cl.id && !!contract.isCustom}
                                >
                                    <div className="w-full py-2 px-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 flex items-center justify-center mb-1.5 shadow-sm">
                                        <span className="text-white font-black text-xs leading-tight text-center">{cl.name}</span>
                                    </div>
                                    <p className="font-extrabold text-xs text-rose-100">{cl.name}</p>
                                    <span className="text-[10px] font-bold text-amber-300 mt-0.5">Custom Label</span>
                                </button>
                            ))}
                            {LABELS.map(label => {
                                const displayName = getLabelDisplayName(label.id, label.name, activeArtistData);
                                return (
                                    <button
                                        key={label.id}
                                        onClick={() => dispatch({ type: 'PRO_SIGN_LABEL', payload: { labelId: label.id } })}
                                        className="rm-bubble-subcard p-3 hover:bg-white/10 disabled:opacity-50 flex flex-col items-center justify-center text-center transition-all active:scale-95 min-h-[44px]"
                                        disabled={contract?.labelId === label.id && !contract.isCustom}
                                    >
                                        <div className="w-full py-2 px-2.5 rounded-2xl bg-white flex items-center justify-center mb-1.5 shadow-sm">
                                            <span className="text-zinc-900 font-black text-xs leading-tight text-center">{displayName}</span>
                                        </div>
                                        <p className="font-extrabold text-xs text-rose-100">{displayName}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </PlusSectionGate>

                {/* Create Custom Label & Rename Labels (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Create & Rename Labels"
                    description="Create your own free custom label that you can sign to anytime, and rename any built-in or custom record label."
                    onUpgrade={openPaywall}
                >
                    <ProLabelStudioCard />
                </PlusSectionGate>

                {/* Choose Feature Requests (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Choose Feature Requests"
                    description="Send feature requests to any NPC artist or add custom feature collaborators."
                    onUpgrade={openPaywall}
                >
                    <div className="space-y-5">
                        <NpcFeatureRequestSender />
                        <CustomFeatureBuilder />
                    </div>
                </PlusSectionGate>

                {/* Add Custom NPCs (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Add Custom NPCs"
                    description="Create custom NPC artists with custom artwork and debut singles."
                    onUpgrade={openPaywall}
                >
                    <CustomNpcBuilder />
                </PlusSectionGate>

                {/* Edit NPC Genres, Popular Regions & Discography Bank (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="NPC Genre, Regions & Discography Bank"
                    description="Assign NPC genres, pick popular regions, edit songs/albums & covers, or import directly from Spotify artist, album, and song links."
                    onUpgrade={openPaywall}
                >
                    <NpcStudioBankEditor />
                </PlusSectionGate>

                {/* Edit NPCs and Their Releases (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Edit NPCs and Their Releases"
                    description="Customize NPC release titles, avatars, and fan account names (NPC artist names & profile pictures are unlocked in Lite above)."
                    onUpgrade={openPaywall}
                >
                    <div className="space-y-5">
                        <NpcReleasesEditor uniqueNpcArtists={uniqueNpcArtists} />

                        {/* Edit NPC Avatars */}
                        <div className="rm-bubble-card p-5 space-y-3">
                            <h2 className="text-lg font-black text-white">Edit NPC Avatars</h2>
                            <p className="text-sm font-semibold text-rose-100/70">Change the profile pictures for fan accounts, media, and haters.</p>
                            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                                {activeArtistData.xUsers
                                    .filter(user => !user.isPlayer)
                                    .map(user => (
                                        <div key={user.id} className="rm-bubble-subcard p-2.5 flex items-center gap-3.5">
                                            <label htmlFor={`avatar-upload-${user.id}`} className="cursor-pointer group relative shrink-0">
                                                <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover border-2 border-white/15" />
                                                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                </div>
                                            </label>
                                            <input
                                                id={`avatar-upload-${user.id}`}
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        const file = e.target.files[0];
                                                        const url = await storeUploadedImageInVault(file, { maxWidth: 512, maxHeight: 512 });
                                                        dispatch({ type: 'UPDATE_NPC_AVATAR', payload: { userId: user.id, newAvatar: url } });
                                                    }
                                                }}
                                            />
                                            <div className="flex-grow min-w-0">
                                                <p className="font-extrabold text-sm text-white truncate">{user.name}</p>
                                                <p className="text-xs font-semibold text-rose-200/60 truncate">@{user.username}</p>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>

                        {/* Edit Fan Account Names */}
                        <div className="rm-bubble-card p-5 space-y-3">
                            <h2 className="text-lg font-black text-white">Edit Fan Account Names</h2>
                            <p className="text-sm font-semibold text-rose-100/70">Change the display names and usernames for generic fan and hater accounts.</p>
                            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                                {editableFanAccounts.map(user => (
                                    <NpcUserEditor key={user.id} user={user} />
                                ))}
                            </div>
                        </div>
                    </div>
                </PlusSectionGate>

                {/* Custom Award Show Builder (Plus) */}
                <PlusSectionGate
                    allowed={hasPlusAccess}
                    title="Custom Award Show Builder"
                    description="Create your own award show, define categories, and pick the winners."
                    onUpgrade={openPaywall}
                >
                    <CustomAwardShowBuilder />
                </PlusSectionGate>

                {/* Admin Panel */}
                {adminActive && (
                    <div className="rm-bubble-card p-5 space-y-3 border-2 border-pink-400/30">
                        <h2 className="text-lg font-black text-pink-300">Admin Panel</h2>
                        {isAdminUnlocked ? (
                            <div className="text-center py-4">
                                <p className="font-bold text-rose-100">Admin features coming soon.</p>
                            </div>
                        ) : (
                            <div className="flex gap-2.5">
                                <input
                                    type="password"
                                    value={adminCode}
                                    onChange={e => setAdminCode(e.target.value)}
                                    placeholder="Enter secret code..."
                                    className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
                                />
                                <button
                                    onClick={handleAdminUnlock}
                                    className="rm-bubble-btn bg-gradient-to-r from-pink-500 to-fuchsia-500 text-white font-black px-5 text-sm shrink-0 min-h-[44px]"
                                >
                                    Unlock
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default RedMicProDashboardView;
