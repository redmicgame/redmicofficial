import React, { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import { Video } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import DadaAwardIcon from './icons/DadaAwardIcon';

const CreateDadaPerformanceView: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
    const { date, activeDadaPerformanceOffer } = gameState;
    const songs = activeArtistData?.songs || [];

    const [selectedSongIds, setSelectedSongIds] = useState<Set<string>>(new Set());
    const [thumbnail, setThumbnail] = useState<string | null>(null);
    const [error, setError] = useState('');

    const performableSongs = useMemo(() => {
        const kpopFirst = [...songs]
            .filter((s) => s.isReleased && !s.isTakenDown)
            .sort((a, b) => (b.genre === 'K-Pop' ? 1 : 0) - (a.genre === 'K-Pop' ? 1 : 0));
        return kpopFirst;
    }, [songs]);

    if (!activeArtist || !activeDadaPerformanceOffer) {
        return <div className="p-4 text-white">Error loading DADA performance setup.</div>;
    }

    const handleToggleSong = (songId: string) => {
        const next = new Set(selectedSongIds);
        if (next.has(songId)) next.delete(songId);
        else if (next.size < 2) next.add(songId);
        setSelectedSongIds(next);
    };

    const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const url = await storeUploadedImageInVault(e.target.files[0], {
                maxWidth: 1280,
                maxHeight: 720,
            });
            setThumbnail(url);
        }
    };

    const handlePublish = () => {
        if (selectedSongIds.size === 0) {
            setError('Please select at least one song to perform.');
            return;
        }
        if (!thumbnail) {
            setError('Please upload a stage thumbnail for the performance.');
            return;
        }

        const songTitles = Array.from(selectedSongIds)
            .map((id) => songs.find((s) => s.id === id)?.title)
            .filter((t): t is string => Boolean(t))
            .join(' / ');

        const newVideo: Video = {
            id: crypto.randomUUID(),
            songId: Array.from(selectedSongIds)[0],
            title: `${activeArtist.name} - Live at the ${date.year} DADA Awards (${songTitles})`,
            type: 'Live Performance',
            views: 0,
            dislikes: 0,
            thumbnail,
            releaseDate: { week: 30, year: date.year },
            artistId: activeArtist.id,
            channelId: activeArtist.id,
            description: `Watch ${activeArtist.name} perform "${songTitles}" live on stage at the ${date.year} DADA Awards.`,
            mentionedNpcs: [],
        };

        dispatch({ type: 'CREATE_DADA_PERFORMANCE', payload: { video: newVideo } });
    };

    return (
        <div className="h-full w-full bg-zinc-950 text-white flex flex-col overflow-hidden">
            <header className="p-4 flex items-center gap-4 sticky top-0 bg-gradient-to-r from-fuchsia-950 via-zinc-900 to-purple-950 backdrop-blur-md z-10 border-b border-fuchsia-700/40">
                <button
                    type="button"
                    onClick={() =>
                        dispatch({
                            type: 'DECLINE_DADA_PERFORMANCE',
                            payload: { emailId: activeDadaPerformanceOffer.emailId },
                        })
                    }
                    className="p-2 rounded-full hover:bg-white/10 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-2">
                    <DadaAwardIcon className="w-6 h-6 text-amber-300" />
                    <h1 className="text-lg sm:text-xl font-bold">Plan DADA Awards Performance</h1>
                </div>
            </header>

            <main className="flex-grow p-4 md:p-6 max-w-xl mx-auto w-full space-y-6 overflow-y-auto pb-24">
                <div className="bg-gradient-to-br from-fuchsia-950/60 via-zinc-900 to-purple-950/60 p-4 rounded-2xl border border-fuchsia-500/30">
                    <label htmlFor="dada-thumb-upload" className="cursor-pointer w-full block">
                        <div className="w-full aspect-video rounded-xl bg-black/40 border-2 border-dashed border-zinc-600 hover:border-fuchsia-400 flex items-center justify-center transition-colors overflow-hidden">
                            {thumbnail ? (
                                <img
                                    src={thumbnail}
                                    alt="DADA Performance Thumbnail"
                                    className="w-full h-full object-cover rounded-xl"
                                />
                            ) : (
                                <div className="text-center text-zinc-400 p-4">
                                    <DadaAwardIcon className="w-8 h-8 mx-auto mb-2 text-amber-300" />
                                    <p className="text-sm font-semibold text-zinc-200">
                                        Upload Stage / Performance Still
                                    </p>
                                    <p className="text-xs text-zinc-500">
                                        Airs Week 30 at the DADA Awards
                                    </p>
                                </div>
                            )}
                        </div>
                    </label>
                    <input
                        id="dada-thumb-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleThumbnailUpload}
                    />
                </div>

                <div>
                    <h2 className="text-base font-bold text-zinc-200 mb-2">
                        Select Songs ({selectedSongIds.size}/2)
                    </h2>
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {performableSongs.map((song) => (
                            <button
                                type="button"
                                key={song.id}
                                onClick={() => handleToggleSong(song.id)}
                                className={`w-full p-2.5 rounded-xl flex items-center gap-3 border transition-all text-left ${
                                    selectedSongIds.has(song.id)
                                        ? 'bg-fuchsia-600/20 border-fuchsia-500/60'
                                        : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                                }`}
                            >
                                <img
                                    src={song.coverArt}
                                    alt={song.title}
                                    className="w-11 h-11 rounded-lg object-cover border border-zinc-700/50 shrink-0"
                                />
                                <div className="flex-grow min-w-0">
                                    <p className="font-bold text-sm text-zinc-100 truncate">{song.title}</p>
                                    <p className="text-xs text-zinc-400">
                                        {song.genre} · {song.streams.toLocaleString()} streams
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {error && <p className="text-rose-400 text-xs text-center">{error}</p>}
            </main>

            <div className="p-4 border-t border-zinc-800 bg-zinc-950/90 backdrop-blur-md max-w-xl mx-auto w-full">
                <button
                    type="button"
                    onClick={handlePublish}
                    className="w-full h-12 bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-white font-bold rounded-xl shadow-lg transition-all text-sm"
                >
                    Confirm DADA Awards Stage
                </button>
            </div>
        </div>
    );
};

export default CreateDadaPerformanceView;
