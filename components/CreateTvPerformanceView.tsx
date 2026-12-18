import React, { useState, useMemo, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import { getMediaUrl } from '../utils/artistAgeUtils';
import { getTvShowDef } from '../utils/tvAndFestivalEvents';
import { Video } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import VideoIcon from './icons/VideoIcon';

const CreateTvPerformanceView: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
    const { date, activeTvPerformanceOffer } = gameState;
    const songs = activeArtistData?.songs || [];

    const showDef = useMemo(
        () => (activeTvPerformanceOffer ? getTvShowDef(activeTvPerformanceOffer.showId) : undefined),
        [activeTvPerformanceOffer]
    );

    const availableSongs = useMemo(() => {
        if (!activeArtistData) return [];
        // Prefer released songs first, then recorded unreleased tracks
        return [...songs].sort((a, b) => {
            if (a.isReleased !== b.isReleased) return a.isReleased ? -1 : 1;
            return (b.streams || 0) - (a.streams || 0);
        });
    }, [songs, activeArtistData]);

    const [songId, setSongId] = useState('');
    const [thumbnail, setThumbnail] = useState<string | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (availableSongs.length > 0 && !songId) {
            setSongId(availableSongs[0].id);
        }
    }, [availableSongs, songId]);

    useEffect(() => {
        const selectedSong = songs.find(s => s.id === songId);
        if (selectedSong?.coverArt) {
            setThumbnail(selectedSong.coverArt);
        } else if (activeArtistData?.artistImages?.length) {
            setThumbnail(getMediaUrl(activeArtistData.artistImages[0]) || null);
        }
    }, [songId, songs, activeArtistData?.artistImages]);

    if (!activeArtist || !activeArtistData || !activeTvPerformanceOffer || !showDef) {
        return (
            <div className="p-4 bg-zinc-900 text-white h-full overflow-y-auto">
                <p>No active TV performance booking found.</p>
                <button
                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'management' })}
                    className="text-red-500 mt-2 font-semibold"
                >
                    Back to Management
                </button>
            </div>
        );
    }

    const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const url = await storeUploadedImageInVault(file, { maxWidth: 1280, maxHeight: 720 });
            setThumbnail(url);
            setError('');
        }
    };

    const handlePublish = () => {
        const selectedSong = songs.find(s => s.id === songId);
        if (!selectedSong) {
            setError('Please select a song to perform.');
            return;
        }
        const finalThumbnail =
            thumbnail ||
            selectedSong.coverArt ||
            getMediaUrl(activeArtistData.artistImages?.[0]) ||
            activeArtist.image ||
            '';

        if (!finalThumbnail) {
            setError('Please upload a thumbnail for your TV performance.');
            return;
        }

        const newVideo: Video = {
            id: crypto.randomUUID(),
            songId: selectedSong.id,
            title: `${activeArtist.name}: ${selectedSong.title} (Live on ${showDef.name})`,
            type: 'Live Performance',
            views: 0,
            thumbnail: finalThumbnail,
            releaseDate: { ...date },
            artistId: activeArtist.id,
            channelId: activeArtist.id,
            description: `Watch ${activeArtist.name} perform "${selectedSong.title}" live on ${showDef.name} (${showDef.network}).`,
            mentionedNpcs: [showDef.name],
        };

        dispatch({
            type: 'CREATE_TV_PERFORMANCE_VIDEO',
            payload: {
                showId: showDef.id,
                video: newVideo,
                songId: selectedSong.id,
            },
        });
    };

    const handleCancel = () => {
        dispatch({ type: 'CANCEL_TV_PERFORMANCE_OFFER' });
    };

    const selectedSong = songs.find(s => s.id === songId);

    return (
        <div className="h-full w-full bg-zinc-900 text-white flex flex-col">
            <header className="p-4 flex items-center gap-4 sticky top-0 bg-zinc-900/90 backdrop-blur-sm z-10 border-b border-zinc-800">
                <button onClick={handleCancel} className="p-2 rounded-full hover:bg-white/10">
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-xl font-bold leading-tight">{showDef.name}</h1>
                    <p className="text-xs text-zinc-400">{showDef.network} • {showDef.eraLabel}</p>
                </div>
            </header>

            <div className="flex-grow p-4 space-y-5 overflow-y-auto">
                <div className={`bg-gradient-to-br ${showDef.accentGradient} text-white p-4 rounded-xl border border-zinc-700/70 shadow-xl`}>
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={`text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border ${showDef.badgeColor}`}>
                            {showDef.shortName} • LIVE TELEVISION PERFORMANCE
                        </span>
                        <span className="text-xs font-bold text-emerald-400">
                            +${showDef.payout.toLocaleString()}
                        </span>
                    </div>

                    <p className="text-xs text-zinc-300 mb-3">{showDef.hostOrTagline}</p>

                    <div className="mb-4">
                        <label htmlFor="tv-thumbnail-upload" className="cursor-pointer w-full block">
                            <div className="w-full aspect-video rounded-lg bg-zinc-900/80 border-2 border-dashed border-zinc-600 flex items-center justify-center hover:border-white/60 transition-colors overflow-hidden">
                                {thumbnail ? (
                                    <img src={thumbnail} alt="Performance Thumbnail" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-zinc-400 text-sm text-center p-4">Click to upload 16:9 performance thumbnail</span>
                                )}
                            </div>
                        </label>
                        <input
                            id="tv-thumbnail-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleThumbnailUpload}
                        />
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-black/70 rounded-full p-2 flex-shrink-0 border border-white/15 flex items-center justify-center">
                            <VideoIcon className="w-5 h-5 text-white" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-bold text-base leading-tight truncate">
                                {activeArtist.name}: {selectedSong?.title || 'Select a Song'} (Live on {showDef.name})
                            </h2>
                            <p className="text-xs text-zinc-300 mt-0.5">
                                {activeArtist.name} Official • Live Performance • 4-Week Song Promo Boost
                            </p>
                        </div>
                    </div>
                </div>

                <div>
                    <label htmlFor="tv-song-select" className="block text-sm font-medium text-zinc-300 mb-1.5">
                        Select Song to Perform
                    </label>
                    {availableSongs.length === 0 ? (
                        <div className="p-4 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-400">
                            Record a song in the Studio first before filming a television performance.
                        </div>
                    ) : (
                        <select
                            id="tv-song-select"
                            value={songId}
                            onChange={e => setSongId(e.target.value)}
                            className="block w-full bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm h-12 px-3 focus:outline-none focus:border-red-500"
                        >
                            {availableSongs.map(s => (
                                <option key={s.id} value={s.id}>
                                    {s.title} {!s.isReleased ? '(Unreleased)' : ''}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-800/70 border border-zinc-700/70 text-xs text-zinc-300 space-y-1">
                    <p><strong className="text-white">Broadcast Reach:</strong> +{showDef.hypeGain} Hype & national television coverage on Pop Base.</p>
                    <p><strong className="text-white">Chart Impact:</strong> Performed song receives a 4-week promotional boost on streaming and sales.</p>
                </div>

                {error && <p className="text-red-400 text-sm text-center font-medium">{error}</p>}
            </div>

            <div className="p-4 border-t border-zinc-800 bg-zinc-900">
                <button
                    onClick={handlePublish}
                    disabled={availableSongs.length === 0}
                    className="w-full h-12 bg-red-600 hover:bg-red-700 disabled:bg-zinc-700 disabled:text-zinc-400 text-white font-bold py-2 px-4 rounded-xl transition-colors shadow-lg shadow-red-600/20"
                >
                    Broadcast & Publish Performance
                </button>
            </div>
        </div>
    );
};

export default CreateTvPerformanceView;
