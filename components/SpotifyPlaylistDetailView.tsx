import React, { useMemo, useState } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import TrianglePlayIcon from './icons/TrianglePlayIcon';
import PlusCircleIcon from './icons/PlusCircleIcon';
import DotsHorizontalIcon from './icons/DotsHorizontalIcon';
import ShuffleIcon from './icons/ShuffleIcon';
import HeartIcon from './icons/HeartIcon';
import { GreenifyLogo, SpotifyPlaylistCover } from './SpotifyPlaylistCover';
import { getArtistImage } from '../constants';
import { Release, Song, SpotifyPlaylistTrack } from '../types';

interface EditorialNote {
    editorName: string;
    editorInitials: string;
    editorColor: string;
    timeAgo: string;
    text: string;
}

const EDITORS = [
    { name: 'Cecilia', initials: 'CE', color: 'from-rose-400 to-amber-500' },
    { name: 'Marcus', initials: 'MA', color: 'from-emerald-400 to-teal-600' },
    { name: 'Maya', initials: 'MY', color: 'from-violet-400 to-fuchsia-600' },
    { name: 'Devon', initials: 'DV', color: 'from-sky-400 to-indigo-600' },
    { name: 'Elena', initials: 'EL', color: 'from-orange-400 to-pink-600' },
];

const TIME_AGOS = [
    '6 hours ago',
    '12 hours ago',
    '19 hours ago',
    '1 day ago',
    '2 days ago',
    '3 days ago',
];

function hashString(input: string): number {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
}

function buildSongEditorialNote(
    track: SpotifyPlaylistTrack,
    rank: number,
    artistName: string,
    song?: Song,
    release?: Release
): EditorialNote {
    const seed = hashString(`${track.songId}-${track.title}`);
    const editor = EDITORS[seed % EDITORS.length];
    const timeAgo = TIME_AGOS[(seed >> 3) % TIME_AGOS.length];

    const totalStreams = song?.streams ?? 0;
    const weeklyStreams = song?.lastWeekStreams ?? song?.weeklyStreams ?? 0;
    const genre = song?.genre || 'pop';
    const subgenre = song?.subgenre;
    const quality = song?.quality ?? 80;
    const trait = song?.trait;
    const hasFeature = /\(feat\.|ft\.|with /i.test(track.title);
    const isTopFive = rank <= 5;
    const isNumberOne = rank === 1;
    const projectLabel = release?.title
        ? `${release.isMixtape ? 'mixtape' : release.type === 'EP' ? 'EP' : 'album'} "${release.title}"`
        : song?.albumTitle
        ? `project "${song.albumTitle}"`
        : null;

    const sentences: string[] = [];

    if (isNumberOne) {
        sentences.push(
            `${artistName.toUpperCase()} claims the #1 spot on Today’s Top Hits with "${track.title}," setting the global pace right now.`
        );
    } else if (isTopFive) {
        sentences.push(
            `Sitting inside the top 5 at #${rank}, ${artistName}’s "${track.title}" continues to turn casual listeners into repeat streamers.`
        );
    } else {
        sentences.push(
            `${artistName} lands at #${rank} with "${track.title}," a standout ${subgenre || genre} moment built for heavy rotation.`
        );
    }

    if (song?.soundtrackTitle) {
        sentences.push(
            `Originally recorded for the "${song.soundtrackTitle}" soundtrack, the track has quickly outgrown the screen to dominate playlists.`
        );
    } else if (trait === 'TocTic Hit' || trait === 'TikTok Hit') {
        sentences.push(
            `The song has had an undeniable life on social feeds, with creators turning its hook into one of the most replayed sounds of the moment.`
        );
    } else if (trait === 'Smash Hit') {
        sentences.push(
            `From first-listen replay value to nonstop chart momentum, this has all the markings of a career-defining smash.`
        );
    } else if (trait === 'Radio Hit') {
        sentences.push(
            `Programmers and late-night commuters alike keep spinning it, giving "${track.title}" serious cross-format staying power.`
        );
    } else if (trait === 'Slow Burner') {
        sentences.push(
            `What started as a quiet fan favorite is blossoming into a genuine slow-burning crossover right before our eyes.`
        );
    } else if (hasFeature) {
        sentences.push(
            `The chemistry on the collaboration gives the track extra spark, blending styles effortlessly without losing its central hook.`
        );
    } else if (quality >= 90) {
        sentences.push(
            `Crisp production and razor-sharp songwriting elevate every chorus, proving why critics are already calling it one of ${artistName}’s sharpest cuts.`
        );
    } else {
        sentences.push(
            `Its infectious melody and replay-friendly structure keep listeners running it straight back from the outro.`
        );
    }

    if (projectLabel && totalStreams > 0) {
        sentences.push(
            `Taken from the ${projectLabel}, it has already racked up ${formatNumber(totalStreams)} total streams${
                weeklyStreams > 0 ? ` (${formatNumber(weeklyStreams)} over the last week alone)` : ''
            }.`
        );
    } else if (totalStreams > 0) {
        sentences.push(
            `Listeners have pushed the record past ${formatNumber(totalStreams)} streams overall${
                weeklyStreams > 0 ? `, adding ${formatNumber(weeklyStreams)} more in just the past week` : ''
            }.`
        );
    } else if (projectLabel) {
        sentences.push(
            `Featured on ${artistName}’s ${projectLabel}, it’s one of the clearest snapshots of this era’s sound.`
        );
    }

    if (song?.weeksOut !== undefined && song.weeksOut <= 2) {
        sentences.push(`Fresh off release, expect it to climb even higher as word of mouth spreads.`);
    } else if (song?.weeksAtNumberOne && song.weeksAtNumberOne > 0) {
        sentences.push(
            `Having already logged ${song.weeksAtNumberOne} week${song.weeksAtNumberOne === 1 ? '' : 's'} at the top, its grip on the charts isn’t slipping anytime soon.`
        );
    }

    return {
        editorName: editor.name,
        editorInitials: editor.initials,
        editorColor: editor.color,
        timeAgo,
        text: sentences.join(' '),
    };
}

const SpotifyPlaylistDetailView: React.FC<{ playlistId: string; onBack: () => void }> = ({ playlistId, onBack }) => {
    const { gameState, activeArtist, allPlayerArtists } = useGame();
    const [showNotes, setShowNotes] = useState(true);
    const [expandedNoteIds, setExpandedNoteIds] = useState<Record<string, boolean>>({});

    const playlist = useMemo(() => {
        return gameState.spotifyPlaylists?.find(p => p.id === playlistId);
    }, [gameState.spotifyPlaylists, playlistId]);

    if (!playlist) return null;

    const lowerName = (playlist.name || '').trim().toLowerCase();
    const isTth =
        playlist.id.toLowerCase() === 'tth' ||
        lowerName === "today's top hits" ||
        lowerName === "today’s top hits";

    let playlistCover = playlist.coverArt;
    let featuredArtistName = 'Various Artists';
    if (playlist.tracks && playlist.tracks.length > 0) {
        const topTrack = playlist.tracks[0];
        const isActivePlayerTop =
            Boolean(activeArtist) &&
            (topTrack.artistId === activeArtist?.id || topTrack.artistName === activeArtist?.name);

        if (isActivePlayerTop && activeArtist) {
            playlistCover = activeArtist.image || topTrack.coverArt || playlist.coverArt;
            featuredArtistName = activeArtist.name;
        } else {
            const topPlayerArtist = allPlayerArtists.find(
                a => a.id === topTrack.artistId || a.name === topTrack.artistName
            );
            if (topPlayerArtist) {
                playlistCover = topPlayerArtist.image || topTrack.coverArt || playlist.coverArt;
                featuredArtistName = topPlayerArtist.name;
            } else {
                playlistCover = getArtistImage(topTrack.artistName, topTrack.coverArt || playlist.coverArt);
                featuredArtistName = topTrack.artistName;
            }
        }
    }

    const totalMinutes = Math.round(playlist.tracks.length * 3.2);
    const durationHours = Math.floor(totalMinutes / 60);
    const durationMins = totalMinutes % 60;
    const durationStr = durationHours > 0 ? `${durationHours}h ${durationMins}m` : `${durationMins}m`;

    const artistData = activeArtist ? gameState.artistsData[activeArtist.id] : undefined;
    const descriptionPrefix = isTth
        ? 'The hottest 50.'
        : playlist.description || 'The hottest tracks.';

    const toggleExpandNote = (noteKey: string) => {
        setExpandedNoteIds(prev => ({ ...prev, [noteKey]: !prev[noteKey] }));
    };

    return (
        <div className="bg-[#121212] text-white h-full overflow-y-auto mb-16 pb-[110px]">
            {/* Header / Full Bleed Cover */}
            <div className="relative w-full aspect-[4/4.35] sm:aspect-square md:aspect-[21/9] bg-[#121212] overflow-hidden">
                <button
                    onClick={onBack}
                    className="absolute top-6 left-4 bg-black/50 backdrop-blur-md rounded-full w-10 h-10 flex items-center justify-center hover:bg-black/75 transition-all z-30 shadow-lg text-white"
                    aria-label="Go back"
                >
                    <ChevronLeftIcon className="w-6 h-6" />
                </button>

                <div className="absolute inset-0">
                    <SpotifyPlaylistCover
                        name={playlist.name}
                        imageUrl={playlistCover}
                        artistName={featuredArtistName}
                        playlistId={playlist.id}
                        size="large"
                    />
                </div>
            </div>

            {/* Description & Meta */}
            <div className="px-4 mt-4 space-y-2.5">
                <p className="text-zinc-300 text-[13.5px] font-medium leading-snug">
                    {descriptionPrefix} Cover:{' '}
                    <span className="font-semibold text-white">{featuredArtistName}</span>
                </p>

                <div className="flex items-center gap-2 pt-0.5">
                    <GreenifyLogo
                        className="w-6 h-6 shrink-0"
                        circleColor={isTth ? '#ffffff' : '#1ed760'}
                        waveColor="#0a0a0a"
                    />
                    <span className="text-white font-bold text-[14px]">
                        {isTth ? 'Greenify Editors' : 'Greenify'}
                    </span>
                </div>

                <div className="text-[13px] font-medium text-zinc-400 tabular-nums">
                    {playlist.followers.toLocaleString()} saves · {durationStr}
                </div>

                {/* Actions Row */}
                <div className="flex items-center justify-between pt-1.5 pb-2">
                    <div className="flex items-center gap-5">
                        <div className="w-9 h-11 rounded-[6px] overflow-hidden border-[1.5px] border-white/85 shrink-0 shadow-md bg-zinc-900">
                            <SpotifyPlaylistCover
                                name={playlist.name}
                                imageUrl={playlistCover}
                                artistName={featuredArtistName}
                                playlistId={playlist.id}
                                size="mini"
                            />
                        </div>
                        <button
                            type="button"
                            aria-label="Save playlist"
                            className="text-zinc-300 hover:text-white transition-colors"
                        >
                            <PlusCircleIcon className="w-7 h-7" />
                        </button>
                        <button
                            type="button"
                            aria-label="Download playlist"
                            className="w-7 h-7 text-zinc-300 border-[1.75px] border-zinc-300 hover:border-white hover:text-white rounded-full flex items-center justify-center transition-colors"
                        >
                            <span className="text-sm leading-none font-bold pb-0.5">↓</span>
                        </button>
                        <button
                            type="button"
                            aria-label="More options"
                            className="text-zinc-300 hover:text-white transition-colors"
                        >
                            <DotsHorizontalIcon className="w-7 h-7" />
                        </button>
                    </div>
                    <div className="flex items-center gap-5">
                        <button
                            type="button"
                            aria-label="Shuffle"
                            className="relative flex flex-col items-center justify-center text-[#1ed760] hover:scale-110 transition-transform"
                        >
                            <ShuffleIcon className="w-6 h-6" />
                            <span className="w-1 h-1 rounded-full bg-[#1ed760] mt-0.5" />
                        </button>
                        <button
                            type="button"
                            aria-label="Play playlist"
                            className="w-14 h-14 bg-[#1ed760] rounded-full flex items-center justify-center hover:bg-[#1fdf64] hover:scale-105 transition-all text-black shadow-xl"
                        >
                            <TrianglePlayIcon className="w-7 h-7 ml-1" />
                        </button>
                    </div>
                </div>

                {/* Notes toggle pill (Strictly Today's Top Hits only, matching IMG_3327 / IMG_3328) */}
                {isTth && (
                    <div className="pt-1 pb-2 flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowNotes(prev => !prev)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13.5px] font-semibold transition-all active:scale-95 ${
                                showNotes
                                    ? 'bg-white text-black shadow-sm'
                                    : 'bg-[#232323] text-white border border-white/10 hover:bg-[#2d2d2d]'
                            }`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="w-4 h-4 shrink-0"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="4" y="4" width="16" height="16" rx="2.5" />
                                <line x1="8" y1="9" x2="16" y2="9" />
                                <line x1="8" y1="13" x2="13.5" y2="13" />
                            </svg>
                            <span>Notes</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Tracks List */}
            <div className="px-4 mt-3">
                <div className="space-y-3">
                    {playlist.tracks.map((track, index) => {
                        const isPlayerTrack =
                            Boolean(activeArtist) &&
                            (track.artistId === activeArtist?.id || track.artistName === activeArtist?.name);

                        const playerSong = isPlayerTrack
                            ? artistData?.songs.find(s => s.id === track.songId)
                            : undefined;
                        const playerRelease =
                            playerSong?.releaseId && artistData
                                ? artistData.releases.find(r => r.id === playerSong.releaseId)
                                : undefined;

                        const isExplicit = Boolean(track.explicit || playerSong?.explicit);
                        const noteKey = `${track.songId}-${index}`;
                        const isExpanded = Boolean(expandedNoteIds[noteKey]);

                        const note =
                            isTth && showNotes && isPlayerTrack && activeArtist
                                ? buildSongEditorialNote(
                                      track,
                                      index + 1,
                                      activeArtist.name,
                                      playerSong,
                                      playerRelease
                                  )
                                : null;

                        return (
                            <div key={noteKey}>
                                <div className="group flex justify-between items-center bg-transparent cursor-pointer hover:bg-white/5 py-1.5 px-2 -mx-2 rounded-md transition-colors">
                                    <div className="flex items-center gap-3 overflow-hidden flex-1 pr-3">
                                        {track.coverArt ? (
                                            <img
                                                src={track.coverArt}
                                                className="w-12 h-12 object-cover flex-shrink-0 rounded-[4px] bg-zinc-800"
                                                alt=""
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-[4px] bg-zinc-800 flex-shrink-0 flex items-center justify-center text-zinc-500 text-xs font-bold">
                                                {index + 1}
                                            </div>
                                        )}
                                        <div className="min-w-0 flex flex-col">
                                            <div
                                                className={`font-semibold truncate text-[15.5px] leading-snug ${
                                                    isPlayerTrack ? 'text-[#1ed760]' : 'text-white'
                                                }`}
                                            >
                                                {track.title}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-zinc-400 text-[13.5px] truncate group-hover:text-zinc-200 transition-colors">
                                                {isExplicit && (
                                                    <span className="bg-zinc-400 text-[#121212] text-[9px] font-bold px-1 rounded-[2px] leading-tight flex-shrink-0">
                                                        E
                                                    </span>
                                                )}
                                                <span className="truncate">{track.artistName}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 text-zinc-400 flex items-center gap-3">
                                        <HeartIcon className="w-5 h-5 hover:text-white hidden group-hover:block" />
                                        <DotsHorizontalIcon className="w-5 h-5 hover:text-white" />
                                    </div>
                                </div>

                                {/* Editorial Note Card (Only Today's Top Hits + Only player's own songs) */}
                                {note && (
                                    <div className="mt-2 mb-3 bg-[#1e1e1e] rounded-2xl px-3.5 py-3 border border-white/[0.05] shadow-md">
                                        <div className="text-[13px] leading-[1.45] text-zinc-300">
                                            <span className="inline-flex items-center gap-1.5 align-middle mr-1.5">
                                                <span
                                                    className={`w-5 h-5 rounded-full bg-gradient-to-br ${note.editorColor} text-[9px] font-black text-white inline-flex items-center justify-center shrink-0`}
                                                >
                                                    {note.editorInitials}
                                                </span>
                                                <span className="font-semibold text-white">{note.editorName}</span>
                                                <GreenifyLogo
                                                    className="w-3.5 h-3.5 shrink-0"
                                                    circleColor="#ffffff"
                                                    waveColor="#1e1e1e"
                                                />
                                            </span>
                                            <span className="text-zinc-400">· {note.timeAgo} · </span>
                                            <span>
                                                {isExpanded || note.text.length <= 165
                                                    ? note.text
                                                    : `${note.text.slice(0, 165).trimEnd()}... `}
                                            </span>
                                            {note.text.length > 165 && (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleExpandNote(noteKey)}
                                                    className="font-bold text-white hover:underline ml-0.5 cursor-pointer"
                                                >
                                                    {isExpanded ? 'see less' : 'see more'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SpotifyPlaylistDetailView;
