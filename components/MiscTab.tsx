import React, { useState, useEffect, ChangeEvent } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { useFirebase } from '../context/FirebaseContext';
import ChevronRightIcon from './icons/ChevronRightIcon';
import { Artist, ArtistBirthDate, Group, PaparazziPhoto, PaparazziPhotoCategory } from '../types';
import { db, getActiveSaveId, injectMediaIntoState, storeUploadedImageInVault, storeDataUrlInVault, garbageCollectOrphanedMedia } from '../db/db';
import BookOpenIcon from './icons/BookOpenIcon';
import PWAInstallButton from './PWAInstallButton';
import { ZoomSize, ZOOM_OPTIONS, getSavedZoomSize, applyZoomSize } from '../utils/zoomSettings';
import { usePlus, canUseLite, canUsePlus, hasAdminAccess } from '../utils/redmicPlus';
import { MONTH_NAMES, getDaysInMonth, computeAgeOnGameDate } from '../utils/artistAgeUtils';
import { compressJsonToGzipBlob } from '../utils/saveCompression';
import { compactGameStateOnLoad, fastClone } from '../utils/saveCompaction';

const MiscTab: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
    const { tier } = usePlus();
    const { user, login, logout } = useFirebase();
    const { date } = gameState;
    const [showEndCareerConfirm, setShowEndCareerConfirm] = useState(false);
    const [showExportOptions, setShowExportOptions] = useState(false);
    
    // State for paparazzi photos
    const [paparazziImage, setPaparazziImage] = useState<string | null>(null);
    const [paparazziCategory, setPaparazziCategory] = useState<PaparazziPhotoCategory>('Spotted');
    const [adLoading, setAdLoading] = useState(false);
    const [loadingData, setLoadingData] = useState<{ active: boolean, progress: number, text: string } | null>(null);
    const [zoomSize, setZoomSize] = useState<ZoomSize>(() => getSavedZoomSize());

    // Legacy save one-time legal name & birthday prompt state
    interface LegacyIdentityDraft {
        artistId: string;
        stageName: string;
        legalName: string;
        birthMonth: number;
        birthDay: number;
        birthYear: number;
        birthYearInput: string;
    }

    const buildLegacyDrafts = (): LegacyIdentityDraft[] => {
        if (!activeArtist) return [];
        const targets: Artist[] =
            activeArtist.type === 'group' || 'members' in activeArtist
                ? ((activeArtist as Group).members || []).filter((m) => !m.birthDate)
                : !(activeArtist as Artist).birthDate
                ? [activeArtist as Artist]
                : [];
        return targets.map((a) => {
            const estBirthYear = Math.max(1940, (gameState.date?.year || new Date().getFullYear()) - (a.age || 22));
            return {
                artistId: a.id,
                stageName: a.name,
                legalName: a.legalName || '',
                birthMonth: 1,
                birthDay: 1,
                birthYear: estBirthYear,
                birthYearInput: String(estBirthYear),
            };
        });
    };

    const [legacyDrafts, setLegacyDrafts] = useState<LegacyIdentityDraft[]>(() => buildLegacyDrafts());
    const [legacyError, setLegacyError] = useState('');

    useEffect(() => {
        setLegacyDrafts(buildLegacyDrafts());
        setLegacyError('');
    }, [activeArtist?.id, activeArtistData?.hasCompletedLegacyIdentityPrompt]);

    const showLegacyIdentityModal =
        !!activeArtist &&
        !!activeArtistData &&
        !activeArtistData.hasCompletedLegacyIdentityPrompt &&
        legacyDrafts.length > 0;

    const updateLegacyDraft = (index: number, patch: Partial<LegacyIdentityDraft>) => {
        setLegacyDrafts((prev) =>
            prev.map((d, idx) => (idx === index ? { ...d, ...patch } : d))
        );
    };

    const handleLegacyBirthYearChange = (index: number, rawVal: string) => {
        const trimmed = rawVal.trim();
        const parsed = parseInt(trimmed, 10);
        setLegacyDrafts((prev) =>
            prev.map((d, idx) => {
                if (idx !== index) return d;
                const nextYear =
                    /^\d{4}$/.test(trimmed) && parsed >= 1920 && parsed <= (gameState.date?.year || 2026) - 10
                        ? parsed
                        : d.birthYear;
                const maxD = getDaysInMonth(nextYear, d.birthMonth);
                return {
                    ...d,
                    birthYearInput: rawVal,
                    birthYear: nextYear,
                    birthDay: Math.min(d.birthDay, maxD),
                };
            })
        );
    };

    const handleLegacyBirthYearBlur = (index: number) => {
        const maxBirthYear = (gameState.date?.year || new Date().getFullYear()) - 10;
        setLegacyDrafts((prev) =>
            prev.map((d, idx) => {
                if (idx !== index) return d;
                const parsed = parseInt(d.birthYearInput.trim(), 10);
                const clamped = Number.isNaN(parsed)
                    ? Math.max(1940, maxBirthYear - 10)
                    : Math.max(1920, Math.min(maxBirthYear, parsed));
                const maxD = getDaysInMonth(clamped, d.birthMonth);
                return {
                    ...d,
                    birthYear: clamped,
                    birthYearInput: String(clamped),
                    birthDay: Math.min(d.birthDay, maxD),
                };
            })
        );
    };

    const handleSaveLegacyIdentity = (e: React.FormEvent) => {
        e.preventDefault();
        setLegacyError('');
        const currentYear = gameState.date?.year || new Date().getFullYear();
        const updates: Array<{ artistId: string; legalName: string; birthDate: ArtistBirthDate }> = [];

        for (const d of legacyDrafts) {
            const parsedYear = parseInt(d.birthYearInput.trim(), 10);
            if (Number.isNaN(parsedYear) || parsedYear < 1920 || parsedYear > currentYear - 10) {
                setLegacyError(`Please enter a valid 4-digit birth year (1920–${currentYear - 10}) for ${d.stageName}.`);
                return;
            }
            const maxD = getDaysInMonth(parsedYear, d.birthMonth);
            updates.push({
                artistId: d.artistId,
                legalName: d.legalName.trim() || d.stageName,
                birthDate: {
                    year: parsedYear,
                    month: d.birthMonth,
                    day: Math.min(d.birthDay, maxD),
                },
            });
        }

        dispatch({
            type: 'UPDATE_LEGACY_IDENTITY',
            payload: { updates },
        });
    };

    const handleSkipLegacyIdentity = () => {
        dispatch({
            type: 'UPDATE_LEGACY_IDENTITY',
            payload: { updates: [], skipped: true },
        });
    };

    const handleZoomChange = (nextSize: ZoomSize) => {
        setZoomSize(nextSize);
        applyZoomSize(nextSize);
    };

    if (!activeArtist || !activeArtistData) {
        return null;
    }

    const unreadCount = activeArtistData.inbox.filter(e => !e.isRead).length;
    
    const handleWatchAd = () => {
        setAdLoading(true);
        // Simulate ad watch
        setTimeout(() => {
            let reward = 100000;
            const pop = activeArtistData.popularity || 0;
            if (pop >= 100) reward = 30000000;
            else if (pop >= 75) reward = 20000000;
            else if (pop >= 50) reward = 10000000;
            else if (pop >= 30) reward = 5000000;
            else if (pop >= 20) reward = 3000000;
            else if (pop >= 10) reward = 1000000;
            
            dispatch({ type: 'UPDATE_ARTIST_FUNDS', payload: reward });
            setAdLoading(false);
            alert(`Thanks for watching! You earned ${formatNumber(reward)}.`);
        }, 3000);
    };

    const handleInboxClick = () => {
        dispatch({ type: 'CHANGE_VIEW', payload: 'inbox' });
    };

    const handleEndCareer = async () => {
        await db.saves.delete(getActiveSaveId());
        void garbageCollectOrphanedMedia();
        dispatch({ type: 'RESET_GAME' });
        setShowEndCareerConfirm(false);
    };
    
    const handleExport = async (asLegacyJson = false) => {
        if (!activeArtist) {
            alert('Cannot export, no active artist.');
            return;
        }
        
        setShowExportOptions(false);

        const triggerDownload = (blob: Blob, fileName: string) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        };
        
        if (gameState.disableLoadingScreens) {
            try {
                const artistName = activeArtist.name.replace(/\s/g, '_');
                const dateStr = `${gameState.date.year}-W${gameState.date.week}`;
                const compacted = compactGameStateOnLoad(fastClone(gameState));
                const portableState = await injectMediaIntoState(compacted);
                if (asLegacyJson) {
                    const fileContent = JSON.stringify(portableState);
                    const blob = new Blob([fileContent], { type: 'application/json' });
                    triggerDownload(blob, `red-mic-save_${artistName}_${dateStr}.json`);
                } else {
                    const { blob, isGzipped } = await compressJsonToGzipBlob(portableState);
                    const ext = isGzipped ? 'redmic.gz' : 'json';
                    triggerDownload(blob, `red-mic-save_${artistName}_${dateStr}.${ext}`);
                }
            } catch (err) {
                console.error("Failed to export save data:", err);
                alert('Error exporting data. Please check the console.');
            }
            return;
        }

        setLoadingData({ active: true, progress: 0, text: 'Compacting & preparing save file...' });
        
        try {
            const artistName = activeArtist.name.replace(/\s/g, '_');
            const dateStr = `${gameState.date.year}-W${gameState.date.week}`;
            const compacted = compactGameStateOnLoad(fastClone(gameState));
            const portableState = await injectMediaIntoState(compacted, (p, msg) => {
                setLoadingData({ active: true, progress: Math.floor(p * 0.55), text: msg || 'Preparing media...' });
            });
            
            let blob: Blob;
            let fileName: string;
            if (asLegacyJson) {
                setLoadingData({ active: true, progress: 80, text: 'Packaging compact .json save file...' });
                const fileContent = JSON.stringify(portableState);
                blob = new Blob([fileContent], { type: 'application/json' });
                fileName = `red-mic-save_${artistName}_${dateStr}.json`;
            } else {
                setLoadingData({ active: true, progress: 75, text: 'Compressing save file...' });
                const compressed = await compressJsonToGzipBlob(portableState);
                blob = compressed.blob;
                fileName = `red-mic-save_${artistName}_${dateStr}.${compressed.isGzipped ? 'redmic.gz' : 'json'}`;
            }

            const sizeMB = blob.size / (1024 * 1024);
            setLoadingData({ active: true, progress: 92, text: `Saving ${sizeMB.toFixed(1)}MB file...` });
            
            setTimeout(() => {
                triggerDownload(blob, fileName);
                setLoadingData({ active: true, progress: 100, text: 'Download complete!' });
                setTimeout(() => setLoadingData(null), 1000);
            }, 150);

        } catch (err) {
            console.error("Failed to export save data:", err);
            alert('Error exporting data. Please check the console.');
            setLoadingData(null);
        }
    };


    const handleImageUpload = (e: ChangeEvent<HTMLInputElement>, setter: (value: string | null) => void) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            storeUploadedImageInVault(file).then(setter).catch(() => {});
        }
    };
    
    const handleMultipleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            for (const file of Array.from(e.target.files)) {
                storeUploadedImageInVault(file)
                    .then((url) => dispatch({ type: 'ADD_ARTIST_IMAGE', payload: url }))
                    .catch(() => {});
            }
        }
    };
    
    const handleVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && activeArtistData.artistVideoThumbnails.length < 10) {
            const file = e.target.files[0];
            const video = document.createElement('video');
            video.preload = 'metadata';
            const tempVideoUrl = URL.createObjectURL(file);

            video.onloadedmetadata = () => {
                video.currentTime = Math.min(1, video.duration / 2);
            };
            
            video.onseeked = () => {
                const maxW = 640;
                const maxH = 360;
                const scale = Math.min(1, maxW / (video.videoWidth || maxW), maxH / (video.videoHeight || maxH));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round((video.videoWidth || maxW) * scale));
                canvas.height = Math.max(1, Math.round((video.videoHeight || maxH) * scale));
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const thumbnailUrl = canvas.toDataURL('image/webp', 0.8);
                    storeDataUrlInVault(thumbnailUrl)
                        .then((vaultUrl) => dispatch({ type: 'ADD_ARTIST_VIDEO', payload: vaultUrl }))
                        .catch(() => {});
                }
                URL.revokeObjectURL(tempVideoUrl);
            };

            video.onerror = () => {
                URL.revokeObjectURL(tempVideoUrl);
            };

            video.src = tempVideoUrl;
        }
    };
    
    const handleAddPaparazziPhoto = () => {
        if (paparazziImage) {
            const newPhoto: PaparazziPhoto = {
                id: crypto.randomUUID(),
                image: paparazziImage,
                category: paparazziCategory,
            };
            dispatch({ type: 'ADD_PAPARAZZI_PHOTO', payload: { photo: newPhoto } });
            setPaparazziImage(null);
            setPaparazziCategory('Spotted');
        }
    };

    return (
        <>
            {showEndCareerConfirm && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="w-full max-w-md bg-zinc-800 rounded-2xl shadow-lg p-8 border border-red-500/50">
                        <h2 className="text-2xl font-bold text-red-500 text-center">End Career?</h2>
                        <p className="text-zinc-300 text-center mt-4">
                            Are you sure you want to end your career? All of your progress, including songs, stats, and money, will be permanently deleted. This action cannot be undone.
                        </p>
                        <div className="mt-8 flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => setShowEndCareerConfirm(false)}
                                className="w-full h-12 bg-zinc-600 hover:bg-zinc-700 text-white font-bold rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleEndCareer}
                                className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                            >
                                Confirm & End Career
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showExportOptions && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowExportOptions(false)}>
                    <div className="w-full max-w-md bg-zinc-800 rounded-2xl shadow-lg p-8 border border-red-500/50" onClick={e => e.stopPropagation()}>
                        <h2 className="text-2xl font-bold text-red-500 text-center">Export Save Data</h2>
                        <p className="text-zinc-300 text-center mt-4 text-sm">
                            Export a compressed save file (up to 90% smaller) or a compact `.json` save file.
                        </p>
                        <div className="mt-6 space-y-3">
                            <button
                                onClick={() => void handleExport(false)}
                                className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                            >
                                Export Compressed Save (.redmic.gz)
                            </button>
                            <button
                                onClick={() => void handleExport(true)}
                                className="w-full h-11 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 font-semibold rounded-lg transition-colors text-sm"
                            >
                                Export Standard JSON (.json)
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showLegacyIdentityModal && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="w-full max-w-md bg-zinc-800 rounded-2xl shadow-2xl p-6 border border-red-500/50 max-h-[85vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold text-red-500 text-center">Set Legal Name &amp; Birthday</h2>
                        <p className="text-zinc-300 text-sm text-center mt-2">
                            This older save doesn&apos;t have a legal name or birthday yet. Add them once to enable accurate aging, Wikipedya details, and birthday posts.
                        </p>
                        <form onSubmit={handleSaveLegacyIdentity} className="mt-5 space-y-4">
                            {legacyDrafts.map((draft, idx) => {
                                const maxD = getDaysInMonth(draft.birthYear, draft.birthMonth);
                                const clampedD = Math.min(draft.birthDay, maxD);
                                const previewAge = computeAgeOnGameDate(
                                    { year: draft.birthYear, month: draft.birthMonth, day: clampedD },
                                    date
                                );
                                return (
                                    <div key={draft.artistId} className="bg-zinc-900/70 border border-zinc-700 rounded-xl p-3.5 space-y-3">
                                        {legacyDrafts.length > 1 && (
                                            <div className="text-sm font-bold text-white">{draft.stageName}</div>
                                        )}
                                        <div>
                                            <label className="block text-xs font-medium text-zinc-300 mb-1">
                                                Legal Name {legacyDrafts.length === 1 ? '' : `(${draft.stageName})`}
                                            </label>
                                            <input
                                                type="text"
                                                value={draft.legalName}
                                                onChange={(e) => updateLegacyDraft(idx, { legalName: e.target.value })}
                                                placeholder="e.g. John Doe"
                                                className="w-full bg-zinc-700 border border-zinc-600 rounded-md h-10 px-3 text-sm text-white focus:ring-red-500 focus:border-red-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-zinc-300 mb-1">Birthday</label>
                                            <div className="grid grid-cols-3 gap-2">
                                                <select
                                                    aria-label="Birth Month"
                                                    value={draft.birthMonth}
                                                    onChange={(e) => {
                                                        const m = parseInt(e.target.value, 10);
                                                        const nextMax = getDaysInMonth(draft.birthYear, m);
                                                        updateLegacyDraft(idx, {
                                                            birthMonth: m,
                                                            birthDay: Math.min(draft.birthDay, nextMax),
                                                        });
                                                    }}
                                                    className="bg-zinc-700 border border-zinc-600 rounded-md h-10 px-2 text-sm text-white"
                                                >
                                                    {MONTH_NAMES.map((m, mi) => (
                                                        <option key={m} value={mi + 1}>{m}</option>
                                                    ))}
                                                </select>
                                                <select
                                                    aria-label="Birth Day"
                                                    value={clampedD}
                                                    onChange={(e) => updateLegacyDraft(idx, { birthDay: parseInt(e.target.value, 10) })}
                                                    className="bg-zinc-700 border border-zinc-600 rounded-md h-10 px-2 text-sm text-white"
                                                >
                                                    {Array.from({ length: maxD }, (_, di) => di + 1).map((d) => (
                                                        <option key={d} value={d}>{d}</option>
                                                    ))}
                                                </select>
                                                <input
                                                    type="number"
                                                    aria-label="Birth Year"
                                                    min={1920}
                                                    max={(date?.year || new Date().getFullYear()) - 10}
                                                    value={draft.birthYearInput}
                                                    onChange={(e) => handleLegacyBirthYearChange(idx, e.target.value)}
                                                    onBlur={() => handleLegacyBirthYearBlur(idx)}
                                                    className="bg-zinc-700 border border-zinc-600 rounded-md h-10 px-2.5 text-sm text-white"
                                                />
                                            </div>
                                            <p className="text-[11px] text-zinc-400 mt-1">
                                                Current age in {date.year}: {previewAge} years old
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}

                            {legacyError && (
                                <p className="text-xs text-red-400 text-center">{legacyError}</p>
                            )}

                            <div className="space-y-2 pt-1">
                                <button
                                    type="submit"
                                    className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                                >
                                    Save Details
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSkipLegacyIdentity}
                                    className="w-full h-10 bg-zinc-700 hover:bg-zinc-600 text-zinc-200 font-semibold text-sm rounded-lg transition-colors"
                                >
                                    Skip
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <div className="space-y-6">
                <h2 className="text-3xl font-bold text-red-500">Misc & Stats</h2>

                <PWAInstallButton />

                <button onClick={handleInboxClick} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div className="relative">
                        <h3 className="font-bold text-lg">Inbox</h3>
                        <p className="text-sm text-zinc-400">View messages and reports</p>
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-7 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                {unreadCount}
                            </span>
                        )}
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>
                
                <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'achievements' })} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">Achievements</h3>
                        <p className="text-sm text-zinc-400">View your career milestones</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>

                <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'grammys' })} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">GRAMAY History</h3>
                        <p className="text-sm text-zinc-400">View your lifetime GRAMAYS performance.</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>
                
                <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'amas' })} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-red-500">MAM History</h3>
                        <p className="text-sm text-zinc-400">View your lifetime MAMs performance.</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>

                <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'redCarpetHistory' })} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">Red Carpet History</h3>
                        <p className="text-sm text-zinc-400">View your past red carpet looks</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>

                 <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'dating' })} className="w-full bg-red-900/20 p-4 rounded-lg text-left hover:bg-red-900/30 transition-colors flex justify-between items-center border border-red-900/50">
                    <div>
                        <h3 className="font-bold text-lg text-red-500">Dating History</h3>
                        <p className="text-sm text-red-300/70">Manage your relationships and public image.</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-red-500/50" />
                </button>

                 <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'billboardChartHistory' })} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-emerald-400">Heat Chart History</h3>
                        <p className="text-sm text-zinc-400">View your Heat 100 & Heat 200 history.</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>

                <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'ukChartHistory' })} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-[#3b82f6]">British Chart History</h3>
                        <p className="text-sm text-zinc-400">View your British Singles & Albums history.</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>

                <button onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'gameGuide' })} className="w-full bg-zinc-800 p-4 rounded-lg text-left hover:bg-zinc-700 transition-colors flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">Game Guide</h3>
                        <p className="text-sm text-zinc-400">Learn how to play and master the game.</p>
                    </div>
                    <ChevronRightIcon className="w-6 h-6 text-zinc-500" />
                </button>

                <div className="bg-zinc-800 p-4 rounded-lg flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">Public Encounters</h3>
                        <p className="text-sm text-zinc-400">Random popups from paparazzi or fans.</p>
                    </div>
                    <button 
                        onClick={() => dispatch({ type: 'TOGGLE_ENCOUNTERS' })}
                        className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${!gameState.disableEncounters ? 'bg-red-500' : 'bg-zinc-600'}`}
                    >
                        <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${!gameState.disableEncounters ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                </div>
                
                <div className="bg-zinc-800 p-4 rounded-lg flex justify-between items-center mt-4">
                    <div>
                        <h3 className="font-bold text-lg">Loading Screens</h3>
                        <p className="text-sm text-zinc-400">Show loading screens for saves and weeks.</p>
                        <p className="text-xs text-red-400 font-bold mt-1">WARNING: Disabling only recommended for high-end devices.</p>
                    </div>
                    <button 
                        onClick={() => dispatch({ type: 'TOGGLE_LOADING_SCREENS' })}
                        className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${!gameState.disableLoadingScreens ? 'bg-red-500' : 'bg-zinc-600'}`}
                    >
                        <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${!gameState.disableLoadingScreens ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                </div>

                <div className="rm-bubbly-ui rm-bubble-card p-5">
                    <div className="flex items-center justify-between mb-1.5">
                        <h3 className="font-black text-xl tracking-tight text-white">
                            RED MIC<span className="text-rose-400">+</span>
                        </h3>
                        <span className="text-xs font-extrabold text-rose-200/80">
                            {tier === 'plus'
                                ? 'Red Mic+ Active'
                                : tier === 'lite'
                                    ? 'Lite Active'
                                    : hasAdminAccess(activeArtistData)
                                        ? 'Admin Active'
                                        : 'Lite & Plus'}
                        </span>
                    </div>
                    {canUseLite(activeArtistData) ? (
                        <div className="space-y-2.5">
                            <p className="text-sm text-emerald-300 mb-3 font-bold">
                                {canUsePlus(activeArtistData)
                                    ? 'Full Red Mic+ creator controls are active for your artist.'
                                    : 'Red Mic+ Lite tools are active. Upgrade anytime for full Red Mic+ controls.'}
                            </p>
                            <button
                                onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProDashboard' })}
                                className="rm-bubble-btn w-full bg-gradient-to-r from-rose-500 to-pink-500 text-white px-5 py-3.5 font-black text-sm flex justify-between items-center min-h-[44px]"
                            >
                                <span>Open Red Mic+ Dashboard</span>
                                <ChevronRightIcon className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProUnlock' })}
                                className="rm-bubble-btn-soft w-full bg-[#2e1627] hover:bg-[#3a1c31] text-rose-100 px-5 py-3 font-extrabold text-xs flex justify-between items-center min-h-[44px]"
                            >
                                <span>{tier === 'lite' ? 'Upgrade to Red Mic+' : 'Manage Red Mic+ Plans'}</span>
                                <ChevronRightIcon className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-rose-100 font-extrabold mb-1">
                                Red Mic+ Lite &amp; Red Mic+
                            </p>
                            <p className="text-xs text-rose-200/75 mb-4 font-semibold">
                                Unlock Gold Theme, stat editors, custom NPCs, label shortcuts, and early access perks.
                            </p>
                            <button
                                onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProUnlock' })}
                                className="rm-bubble-btn w-full bg-gradient-to-r from-rose-500 to-pink-500 text-white px-5 py-3.5 font-black text-sm flex justify-between items-center min-h-[44px]"
                            >
                                <span>Explore Red Mic+ Plans</span>
                                <ChevronRightIcon className="w-5 h-5" />
                            </button>
                        </>
                    )}
                </div>

                {gameState.group && (
                    <div className="bg-zinc-800 p-4 rounded-lg">
                        <h3 className="font-bold text-lg mb-2 text-green-500">Transfer Funds</h3>
                        <p className="text-sm text-zinc-400 mb-4">Transfer money between yourself, the group account, or other members.</p>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-zinc-400 mb-1">Transfer To</label>
                                <select 
                                    id="transfer-recipient"
                                    className="w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm h-10 px-3 text-white"
                                >
                                    <option value="">Select Recipient...</option>
                                    {gameState.group.id !== gameState.activeArtistId && (
                                        <option value={gameState.group.id}>{gameState.group.name} (Group Account)</option>
                                    )}
                                    {gameState.group.members.filter(m => m.id !== gameState.activeArtistId).map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm text-zinc-400 mb-1">Amount ($)</label>
                                <input 
                                    type="number" 
                                    id="transfer-amount"
                                    min="1" 
                                    max={activeArtistData.money}
                                    placeholder={`Max: $${formatNumber(activeArtistData.money)}`}
                                    className="w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm h-10 px-3 text-white"
                                />
                            </div>
                            
                            <button 
                                onClick={() => {
                                    const recipientId = (document.getElementById('transfer-recipient') as HTMLSelectElement).value;
                                    const amountStr = (document.getElementById('transfer-amount') as HTMLInputElement).value;
                                    const amount = parseInt(amountStr);
                                    
                                    if (recipientId && amount && amount > 0 && amount <= activeArtistData.money) {
                                        dispatch({
                                            type: 'TRANSFER_MONEY',
                                            payload: {
                                                fromId: gameState.activeArtistId,
                                                toId: recipientId,
                                                amount: amount
                                            }
                                        });
                                        (document.getElementById('transfer-amount') as HTMLInputElement).value = '';
                                        alert(`Successfully transferred $${formatNumber(amount)}.`);
                                    } else {
                                        alert('Invalid amount or recipient.');
                                    }
                                }}
                                className="w-full h-10 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors"
                            >
                                Send Money
                            </button>
                        </div>
                    </div>
                )}

                 <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">Y Fan Content (Images)</h3>
                    <p className="text-sm text-zinc-400 mb-4">Upload images of your artist here. Fan accounts on Y will randomly use them in their posts about you, and each new upload has a 50% chance to update your Wikipedya article photo.</p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-4">
                        {activeArtistData.artistImages.map((img, index) => {
                            const url = typeof img === 'string' ? img : img.url;
                            const year = typeof img === 'string' ? '' : img.year;
                            const id = typeof img === 'string' ? img : img.id;
                            return (
                              <div key={index} className="relative group">
                                <img src={url} className="w-full aspect-square object-cover rounded-md bg-zinc-700"/>
                                {year && <div className="absolute top-1 left-1 bg-black/70 text-white text-[10px] px-1 rounded">{year}</div>}
                                <button onClick={() => dispatch({type: 'DELETE_ARTIST_IMAGE', payload: id})} className="absolute top-1 right-1 bg-red-600/90 text-white w-5 h-5 rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center z-10">×</button>
                              </div>
                            );
                        })}
                         {activeArtistData.artistImages.length < 100 && (
                            <label htmlFor="image-upload" className="w-full aspect-square bg-zinc-700 rounded-md border-2 border-dashed border-zinc-500 flex items-center justify-center cursor-pointer hover:border-red-500">
                                <span className="text-3xl text-zinc-500">+</span>
                                <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleMultipleImageUpload} multiple />
                            </label>
                        )}
                    </div>
                    <p className="text-xs text-zinc-500 text-right">{activeArtistData.artistImages.length} / 100 images</p>
                </div>
                
                 <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">Y Fan Content (Videos)</h3>
                    <p className="text-sm text-zinc-400 mb-4">Upload short video clips. Fan accounts will post them. A thumbnail will be generated automatically.</p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-4">
                        {activeArtistData.artistVideoThumbnails.map((thumb, index) => {
                            const url = typeof thumb === 'string' ? thumb : thumb.url;
                            const year = typeof thumb === 'string' ? '' : thumb.year;
                            const id = typeof thumb === 'string' ? thumb : thumb.id;
                            return (
                            <div key={index} className="w-full aspect-square object-cover rounded-md bg-zinc-700 relative group">
                                <img src={url} className="w-full h-full object-cover rounded-md"/>
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                                </div>
                                {year && <div className="absolute top-1 left-1 bg-black/70 text-white text-[10px] px-1 rounded pointer-events-none">{year}</div>}
                                <button onClick={() => dispatch({type: 'DELETE_ARTIST_VIDEO', payload: id})} className="absolute top-1 right-1 bg-red-600/90 text-white w-5 h-5 rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center z-10">×</button>
                            </div>
                            );
                        })}
                         {activeArtistData.artistVideoThumbnails.length < 10 && (
                            <label htmlFor="video-upload" className="w-full aspect-square bg-zinc-700 rounded-md border-2 border-dashed border-zinc-500 flex items-center justify-center cursor-pointer hover:border-red-500">
                                <span className="text-3xl text-zinc-500">+</span>
                                <input id="video-upload" type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
                            </label>
                        )}
                    </div>
                    <p className="text-xs text-zinc-500 text-right">{activeArtistData.artistVideoThumbnails.length} / 10 videos</p>
                </div>

                <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">Paparazzi Photos (for TMI)</h3>
                    <p className="text-sm text-zinc-400 mb-4">Upload "paparazzi" style photos. TMI may post these on Y, creating news and controversy.</p>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label htmlFor="paparazzi-upload" className="w-full aspect-video bg-zinc-700 rounded-md border-2 border-dashed border-zinc-500 flex items-center justify-center cursor-pointer hover:border-red-500">
                                {paparazziImage ? <img src={paparazziImage} className="w-full h-full object-cover rounded-md"/> : <span className="text-zinc-400 text-sm">Upload Image</span>}
                                <input id="paparazzi-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, setPaparazziImage)} />
                            </label>
                            <div className="space-y-2">
                                <select value={paparazziCategory} onChange={(e) => setPaparazziCategory(e.target.value as PaparazziPhotoCategory)} className="w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm h-10 px-3">
                                    <option>Spotted</option>
                                    <option>Scandal</option>
                                    <option>Fashion</option>
                                    <option>Candid</option>
                                    <option value="TikTok Fan">TocTic Fan</option>
                                </select>
                                <button onClick={handleAddPaparazziPhoto} disabled={!paparazziImage} className="w-full h-10 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg disabled:bg-zinc-600">
                                    Add Photo
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                             {activeArtistData.paparazziPhotos.map((photo) => (
                                <div key={photo.id} className="relative group">
                                    <img src={photo.image} className={`w-full ${photo.category === 'TikTok Fan' ? 'aspect-[9/16]' : 'aspect-square'} object-cover rounded-md bg-zinc-700`}/>
                                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs text-center p-1 rounded-b-md">{photo.category}</div>
                                    {photo.year && <div className="absolute top-1 left-1 bg-black/70 text-white text-[10px] px-1 rounded pointer-events-none">{photo.year}</div>}
                                    <button onClick={() => dispatch({type: 'DELETE_PAPARAZZI_PHOTO', payload: photo.id})} className="absolute top-1 right-1 bg-red-600/90 text-white w-5 h-5 rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center z-10">×</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>


                <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">Options</h3>

                    <div className="flex flex-col gap-3 mb-4 border-b border-zinc-700 pb-4">
                        <div>
                            <p className="font-bold">Zoom Size</p>
                            <p className="text-xs text-zinc-400">Choose how zoomed in or out the game interface appears.</p>
                        </div>
                        <div className="flex flex-wrap gap-1 bg-zinc-700 p-1 rounded-lg border border-zinc-600/60 w-fit max-w-full">
                            {ZOOM_OPTIONS.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => handleZoomChange(option.value)}
                                    className={`px-2.5 py-1.5 text-xs font-bold rounded-md transition-all whitespace-nowrap ${
                                        zoomSize === option.value
                                            ? 'bg-blue-600 text-white shadow'
                                            : 'text-zinc-300 hover:text-white'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4 border-b border-zinc-700 pb-4">
                        <div className="flex-grow pr-4">
                            <p className="font-bold flex items-center gap-2">
                                Certifications Mode
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                    activeArtistData?.autoCertifications !== false 
                                        ? 'bg-green-900/60 text-green-300 border border-green-700/50' 
                                        : 'bg-amber-900/60 text-amber-300 border border-amber-700/50'
                                }`}>
                                    {activeArtistData?.autoCertifications !== false ? 'Automatic' : 'Manual'}
                                </span>
                            </p>
                            <p className="text-xs text-zinc-400">
                                {activeArtistData?.autoCertifications !== false
                                    ? 'Certifications (Gold, Platinum, Diamond) are automatically awarded as soon as eligible.'
                                    : 'Certifications must be reviewed and manually claimed in the Management tab.'}
                            </p>
                        </div>
                        <div className="flex items-center bg-zinc-700 p-0.5 rounded-lg">
                            <button
                                type="button"
                                onClick={() => {
                                    if (activeArtistData?.autoCertifications === false) {
                                        dispatch({ type: 'TOGGLE_AUTO_CERTIFICATIONS', payload: { enabled: true } });
                                    }
                                }}
                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                                    activeArtistData?.autoCertifications !== false
                                        ? 'bg-blue-600 text-white shadow'
                                        : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                                Auto
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    if (activeArtistData?.autoCertifications !== false) {
                                        dispatch({ type: 'TOGGLE_AUTO_CERTIFICATIONS', payload: { enabled: false } });
                                    }
                                }}
                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                                    activeArtistData?.autoCertifications === false
                                        ? 'bg-blue-600 text-white shadow'
                                        : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                                Manual
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mb-4 border-b border-zinc-700 pb-4">
                        <div className="flex-grow pr-4">
                            <p className="font-bold">Greenify Snapshot Frequency</p>
                            <p className="text-xs text-zinc-400">Toggle whether Greenify snapshots display daily or weekly stats.</p>
                        </div>
                        <div className="flex bg-zinc-800 p-1 rounded-lg border border-zinc-700 shrink-0">
                            <button
                                onClick={() => dispatch({ type: 'SET_SPOTIFY_SNAPSHOT_TIMEFRAME', payload: 'weekly' })}
                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                                    (gameState.spotifySnapshotTimeframe || 'weekly') === 'weekly'
                                        ? 'bg-blue-600 text-white shadow'
                                        : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                                Weekly
                            </button>
                            <button
                                onClick={() => dispatch({ type: 'SET_SPOTIFY_SNAPSHOT_TIMEFRAME', payload: 'daily' })}
                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                                    gameState.spotifySnapshotTimeframe === 'daily'
                                        ? 'bg-blue-600 text-white shadow'
                                        : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                                Daily
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mb-4 border-b border-zinc-700 pb-4">
                        <div className="flex-grow pr-4">
                            <p className="font-bold">Greenify Snapshot Style</p>
                            <p className="text-xs text-zinc-400">Choose the visual style for your Greenify snapshot images.</p>
                        </div>
                        <select 
                            value={gameState.spotifySnapshotStyle || 'normal'}
                            onChange={(e) => {
                                dispatch({ type: 'TOGGLE_SPOTIFY_SNAPSHOT_STYLE', payload: e.target.value as 'normal' | 'ugly' | 'simplistic' | 'fatha' | 'modern' });
                            }}
                            className="bg-zinc-700 border-zinc-600 rounded-md shadow-sm h-10 px-3 text-sm min-w-[120px]"
                        >
                            <option value="normal">Normal Snapshot</option>
                            <option value="modern">Modern Snapshot</option>
                            <option value="ugly">Ugly Snapshot</option>
                            <option value="simplistic">Simplistic Snapshot</option>
                            <option value="fatha">FATha’s snapshot</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between mb-4 border-b border-zinc-700 pb-4">
                        <div>
                            <p className="font-bold">Live Leaderboard</p>
                            <p className="text-xs text-zinc-400">Compete with other players worldwide in different categories.</p>
                        </div>
                        <button 
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'leaderboard' })}
                            className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-sm font-bold transition-colors"
                        >
                            View
                        </button>
                    </div>
                    <div className="flex items-center justify-between mb-4 border-b border-zinc-700 pb-4">
                        <div className="flex-grow pr-4">
                            <p className="font-bold">Artist Location</p>
                            <p className="text-xs text-zinc-400">Where you are currently based. Affects tax rates. You can only move once every 8 weeks.</p>
                            <p className="text-[10px] text-zinc-500 mt-1">
                                Taxes: US 15%, Canada 18%, UK 21%, Asia 7%, Latin America 9%
                            </p>
                        </div>
                        <select 
                            value={activeArtistData?.location || (gameState.soloArtist?.country || gameState.group?.country || "US")}
                            onChange={(e) => {
                                const lastMove = activeArtistData?.lastMoveDate;
                                if (lastMove) {
                                    const weeksSinceMove = (gameState.date.year - lastMove.year) * 52 + (gameState.date.week - lastMove.week);
                                    if (weeksSinceMove < 8) {
                                        alert(`You cannot move yet. You must wait ${8 - weeksSinceMove} more weeks.`);
                                        return;
                                    }
                                }
                                dispatch({ type: 'CHANGE_LOCATION', payload: { location: e.target.value as any } });
                            }}
                            className="bg-zinc-700 border-zinc-600 rounded-md shadow-sm h-10 px-3 text-sm min-w-[120px]"
                        >
                            <option value="US">US</option>
                            <option value="Canada">Canada</option>
                            <option value="UK">UK</option>
                            <option value="Asia">Asia</option>
                            <option value="Latin America">Latin America</option>
                            <option value="Africa">Africa</option>
                        </select>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="font-bold">Switch Save</p>
                            <p className="text-xs text-zinc-400">Manage up to 6 completely separate game saves.</p>
                        </div>
                        <button 
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'switchSave' })}
                            className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-sm font-bold transition-colors"
                        >
                            Manage
                        </button>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="font-bold">Challenge Mode</p>
                            <p className="text-xs text-zinc-400">Challenge up to 8 players in a room with rankings.</p>
                        </div>
                        <button 
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'challengeMode' })}
                            className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-bold transition-colors"
                        >
                            Open
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-bold flex items-center gap-2">
                                AI Features
                                {!canUsePlus(activeArtistData) && <span className="text-[10px] bg-red-900 border border-red-700 text-red-100 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold">RM+</span>}
                            </p>
                            <p className="text-xs text-zinc-400">Generate creative text using AI depending on your status.</p>
                        </div>
                        <button 
                            onClick={() => {
                                if (!canUsePlus(activeArtistData)) {
                                    dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProUnlock' });
                                } else {
                                    dispatch({ type: 'TOGGLE_OFFLINE_MODE' });
                                }
                            }}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${!gameState.offlineMode ? 'bg-red-500' : 'bg-zinc-600'} ${!canUsePlus(activeArtistData) ? 'opacity-50' : ''}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${!gameState.offlineMode ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                </div>

                <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">Cloud Saves & Game Data</h3>
                    {user ? (
                        <>
                            <p className="text-sm text-green-400 mb-2">Signed in as <strong>{user.email}</strong>.</p>
                            <p className="text-xs text-zinc-400 mb-4">
                                Your game state automatically syncs to the cloud. <br/>
                                <span className="opacity-70">Current Save ID: {gameState.cloudSaveId || 'Pending...'}</span>
                            </p>
                            <button onClick={logout} className="w-full mb-4 bg-zinc-700 p-3 rounded-lg text-left text-white hover:bg-zinc-600 transition-colors flex justify-between items-center">
                                <span>Sign Out</span>
                                <ChevronRightIcon className="w-6 h-6" />
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="text-sm text-zinc-400 mb-2">Sign in to automatically sync your save to the cloud across devices.</p>
                            <button onClick={login} className="w-full mb-4 bg-blue-600 p-3 rounded-lg text-left text-white hover:bg-blue-700 transition-colors flex justify-between items-center">
                                <span>Sign In with Google</span>
                                <ChevronRightIcon className="w-6 h-6" />
                            </button>
                        </>
                    )}
                    <button onClick={() => setShowExportOptions(true)} className="w-full bg-zinc-700/50 p-3 rounded-lg text-left text-zinc-300 hover:bg-zinc-700 transition-colors flex justify-between items-center">
                        <span>Download Manual Save File</span>
                    </button>
                    <p className="text-xs text-zinc-500 mt-2">Download your game progress as a local file.</p>
                </div>

                <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">Danger Zone</h3>
                    <button onClick={() => setShowEndCareerConfirm(true)} className="w-full bg-red-900/50 p-3 rounded-lg text-left text-red-300 hover:bg-red-900 transition-colors flex justify-between items-center">
                        <span>End Career</span>
                    </button>
                    <p className="text-xs text-zinc-500 mt-2">Permanently delete your saved game and start over. You will be returned to the main menu.</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 mt-8">
                    <img
                        src="/assets/aistudio/IMG_2387_81f6ae9f.jpeg"
                        alt="Red Mic Logo"
                        className="w-10 h-10 rounded-xl object-cover border border-zinc-800"
                    />
                    <p className="text-center text-zinc-500 text-sm">Red Mic v1.0.0</p>
                </div>
            </div>
        </>
    );
};

export default MiscTab;