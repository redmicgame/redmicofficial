import React, { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { FestivalEventId, Song } from '../types';
import { getFestivalEventDef } from '../utils/tvAndFestivalEvents';
import MusicNoteIcon from './icons/MusicNoteIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XMarkIcon from './icons/XMarkIcon';

interface FestivalSetlistModalProps {
    isOpen: boolean;
    onClose: () => void;
    eventId: FestivalEventId;
    eventName: string;
    year: number;
    slot: 'headliner' | 'mid' | 'small' | 'opener';
    stage: string;
    emailId?: string;
}

const FestivalSetlistModal: React.FC<FestivalSetlistModalProps> = ({
    isOpen,
    onClose,
    eventId,
    eventName,
    year,
    slot,
    stage,
    emailId,
}) => {
    const { dispatch, activeArtistData } = useGame();
    const eventDef = useMemo(() => getFestivalEventDef(eventId), [eventId]);

    const allAvailableSongs = useMemo(() => {
        if (!activeArtistData?.songs) return [];
        return activeArtistData.songs;
    }, [activeArtistData?.songs]);

    const minMax = useMemo(() => {
        let base = { min: 1, max: 20, label: '1-20 songs' };
        switch (slot) {
            case 'opener':
                base = { min: 1, max: 1, label: '1 song' };
                break;
            case 'small':
                base = { min: 3, max: 5, label: '3-5 songs' };
                break;
            case 'mid':
                base = { min: 8, max: 10, label: '8-10 songs' };
                break;
            case 'headliner':
                base = { min: 10, max: 20, label: '10-20 songs' };
                break;
        }
        const effectiveMin =
            allAvailableSongs.length > 0
                ? Math.min(base.min, allAvailableSongs.length)
                : base.min;
        const effectiveLabel =
            effectiveMin !== base.min
                ? `${effectiveMin}-${base.max} songs (catalog limit)`
                : base.label;
        return { min: effectiveMin, max: base.max, label: effectiveLabel };
    }, [slot, allAvailableSongs.length]);

    const [selectedSongIds, setSelectedSongIds] = useState<string[]>([]);
    const [error, setError] = useState<string>('');

    React.useEffect(() => {
        if (isOpen && activeArtistData) {
            const existing = activeArtistData.festivals?.[eventId]?.setlist || [];
            setSelectedSongIds(existing);
            setError('');
        }
    }, [isOpen, activeArtistData, eventId]);

    if (!isOpen || !activeArtistData) return null;

    const handleToggleSong = (songId: string) => {
        setError('');
        if (selectedSongIds.includes(songId)) {
            setSelectedSongIds(selectedSongIds.filter(id => id !== songId));
        } else {
            if (selectedSongIds.length >= minMax.max) {
                setError(`Maximum limit reached (${minMax.max} songs for ${slot.toUpperCase()} slot).`);
                return;
            }
            setSelectedSongIds([...selectedSongIds, songId]);
        }
    };

    const handleSave = () => {
        if (allAvailableSongs.length === 0) {
            setError('You must record at least 1 song in the Studio before confirming a setlist.');
            return;
        }
        if (selectedSongIds.length < minMax.min) {
            setError(`Please select at least ${minMax.min} song${minMax.min > 1 ? 's' : ''} for your setlist.`);
            return;
        }
        if (selectedSongIds.length > minMax.max) {
            setError(`Please select at most ${minMax.max} songs for your setlist.`);
            return;
        }

        dispatch({
            type: 'SET_FESTIVAL_SETLIST',
            payload: {
                eventId,
                songIds: selectedSongIds,
                emailId,
            },
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
                <div className={`p-5 border-b border-zinc-800 bg-gradient-to-r ${eventDef?.accentGradient || 'from-rose-900/30 via-zinc-900 to-amber-900/30'} flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md font-black text-sm">
                            🎤
                        </div>
                        <div>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                                <span>{eventName} {year}</span>
                                <span>•</span>
                                <span>{stage}</span>
                            </div>
                            <h2 className="text-xl font-black text-white mt-0.5">Select Performance Setlist</h2>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800 transition-colors">
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                </div>

                <div className="px-5 py-3 bg-zinc-800/50 border-b border-zinc-800/80 flex items-center justify-between text-xs">
                    <span className="text-zinc-400">
                        Slot: <strong className="text-white uppercase">{slot}</strong> ({minMax.label})
                    </span>
                    <span className={`font-bold ${selectedSongIds.length >= minMax.min && selectedSongIds.length <= minMax.max ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selectedSongIds.length} / {minMax.max} selected
                    </span>
                </div>

                <div className="p-5 flex-1 overflow-y-auto space-y-2">
                    {allAvailableSongs.length === 0 ? (
                        <p className="text-center text-zinc-500 py-8">No songs available in your catalog. Record songs in Studio first!</p>
                    ) : (
                        allAvailableSongs.map((song: Song) => {
                            const isSelected = selectedSongIds.includes(song.id);
                            return (
                                <button
                                    key={song.id}
                                    onClick={() => handleToggleSong(song.id)}
                                    className={`w-full p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                                        isSelected
                                            ? 'bg-rose-500/15 border-rose-500/50 text-white'
                                            : 'bg-zinc-800/60 hover:bg-zinc-800 border-zinc-700/50 text-zinc-300'
                                    }`}
                                >
                                    <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800">
                                        {song.coverArt ? (
                                            <img src={song.coverArt} alt={song.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-zinc-700">
                                                <MusicNoteIcon className="w-5 h-5 text-zinc-400" />
                                            </div>
                                        )}
                                        {isSelected && (
                                            <div className="absolute inset-0 bg-rose-600/80 flex items-center justify-center">
                                                <CheckCircleIcon className="w-5 h-5 text-white" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-grow min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-sm truncate">{song.title}</h4>
                                            {!song.isReleased && (
                                                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-purple-900/80 text-purple-300 border border-purple-700/50 flex-shrink-0">
                                                    Unreleased
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-zinc-400 truncate">
                                            {song.genre || 'Single'} • {song.isReleased ? `${(song.streams || 0).toLocaleString()} streams` : 'Recorded in Studio'}
                                        </p>
                                    </div>

                                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 ${
                                        isSelected ? 'bg-rose-500 border-rose-400 text-white' : 'border-zinc-600'
                                    }`}>
                                        {isSelected && <CheckCircleIcon className="w-4 h-4" />}
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>

                <div className="p-5 border-t border-zinc-800 bg-zinc-900 flex flex-col gap-3">
                    <p className="text-[11px] text-zinc-400 text-center">
                        Warning: Failing to confirm your setlist before show week triggers a breach-of-contract no-show lawsuit.
                    </p>
                    {error && (
                        <p className="text-red-400 text-xs font-semibold text-center bg-red-950/50 border border-red-800/50 py-2 px-3 rounded-lg">
                            {error}
                        </p>
                    )}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 px-4 rounded-xl border border-zinc-700 text-zinc-300 font-bold text-sm hover:bg-zinc-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-black font-extrabold text-sm transition-all shadow-lg shadow-rose-500/20"
                        >
                            Confirm Setlist
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FestivalSetlistModal;
