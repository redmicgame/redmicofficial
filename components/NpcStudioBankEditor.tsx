import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
    GENRES,
    NPC_ARTIST_NAMES,
    NPC_POPULAR_REGIONS,
    getArtistImage,
    getNpcDisplayName,
    getNpcGenre,
    getNpcPopularRegions,
    isBrokenOrGenericCover,
    resolveCanonicalNpcName,
} from '../constants';
import { storeUploadedImageInVault } from '../db/db';
import { getMergedNpcDiscography } from '../utils/npcDiscography';
import { detectSpotifyLinkKind, fetchRealArtistReleases } from '../utils/spotifyClient';
import { ScanAllNpcsBar } from './ScanAllNpcsBar';
import type { NpcDiscographyAlbumEntry, NpcDiscographySongEntry, NpcRegion } from '../types';

type SpotifyLinkKind = 'auto' | 'artist' | 'album' | 'track';

const SongRowEditor: React.FC<{
    artistName: string;
    song: NpcDiscographySongEntry & { isBuiltIn?: boolean };
    fallbackCover: string;
}> = ({ artistName, song, fallbackCover }) => {
    const { dispatch } = useGame();
    const [title, setTitle] = useState(song.title);
    const [coverArt, setCoverArt] = useState(song.coverArt || '');
    const [saved, setSaved] = useState(false);

    React.useEffect(() => {
        setTitle(song.title);
        setCoverArt(song.coverArt || '');
    }, [song.id, song.title, song.coverArt]);

    const commitSave = (overrideCover?: string) => {
        const cleanTitle = title.trim();
        if (!cleanTitle) return;
        const finalCover = overrideCover !== undefined ? overrideCover : coverArt.trim() || undefined;
        dispatch({
            type: 'UPSERT_NPC_DISCOG_SONG',
            payload: {
                artistName,
                originalTitle: song.title,
                song: {
                    id: song.id,
                    title: cleanTitle,
                    coverArt: finalCover,
                    albumTitle: song.albumTitle,
                },
            },
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
    };

    return (
        <div className="rm-bubble-subcard p-3 flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <label
                htmlFor={`discog-song-cover-${song.id}`}
                className="relative w-11 h-11 rounded-xl overflow-hidden border border-white/15 shrink-0 cursor-pointer group"
                title="Click to upload song cover"
            >
                <img
                    src={coverArt || fallbackCover}
                    alt={song.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                        if (fallbackCover && e.currentTarget.src !== fallbackCover) {
                            e.currentTarget.src = fallbackCover;
                        }
                    }}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] font-black text-white">
                    Cover
                </div>
                <input
                    id={`discog-song-cover-${song.id}`}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                        if (e.target.files?.[0]) {
                            const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 512, maxHeight: 512 });
                            setCoverArt(url);
                            commitSave(url);
                        }
                    }}
                />
            </label>

            <div className="flex-1 min-w-[140px] space-y-1">
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="rm-bubble-input w-full px-3 py-1.5 text-sm font-bold text-white"
                    placeholder="Song title"
                />
                <div className="flex items-center gap-2 text-[10px] font-bold text-rose-200/60">
                    <span>{song.isBuiltIn ? 'Built-in Bank' : 'Custom / Spotify Bank'}</span>
                    {song.albumTitle && <span>· Album: {song.albumTitle}</span>}
                </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
                <button
                    type="button"
                    onClick={() => commitSave()}
                    className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-3 py-1.5 text-xs min-h-[36px]"
                >
                    {saved ? 'Saved ✓' : 'Save'}
                </button>
                <button
                    type="button"
                    onClick={() =>
                        dispatch({
                            type: 'DELETE_NPC_DISCOG_SONG',
                            payload: { artistName, id: song.id, title: song.title },
                        })
                    }
                    className="rm-bubble-btn-soft bg-rose-950/75 hover:bg-rose-900 text-rose-200 font-extrabold px-2.5 py-1.5 text-xs min-h-[36px]"
                >
                    Remove
                </button>
            </div>
        </div>
    );
};

const AlbumRowEditor: React.FC<{
    artistName: string;
    album: NpcDiscographyAlbumEntry & { isBuiltIn?: boolean };
    fallbackCover: string;
}> = ({ artistName, album, fallbackCover }) => {
    const { dispatch } = useGame();
    const [title, setTitle] = useState(album.title);
    const [coverArt, setCoverArt] = useState(album.coverArt || '');
    const [tracksText, setTracksText] = useState((album.songTitles || []).join('\n'));
    const [expanded, setExpanded] = useState(false);
    const [saved, setSaved] = useState(false);

    React.useEffect(() => {
        setTitle(album.title);
        setCoverArt(album.coverArt || '');
        setTracksText((album.songTitles || []).join('\n'));
    }, [album.id, album.title, album.coverArt, album.songTitles]);

    const commitSave = (overrideCover?: string) => {
        const cleanTitle = title.trim();
        if (!cleanTitle) return;
        const songTitles = tracksText
            .split(/\r?\n|,/)
            .map((t) => t.trim())
            .filter(Boolean);
        const finalCover = overrideCover !== undefined ? overrideCover : coverArt.trim() || undefined;
        dispatch({
            type: 'UPSERT_NPC_DISCOG_ALBUM',
            payload: {
                artistName,
                originalTitle: album.title,
                addAlbumTracksAsSongs: true,
                album: {
                    id: album.id,
                    title: cleanTitle,
                    coverArt: finalCover,
                    songTitles,
                },
            },
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
    };

    return (
        <div className="rm-bubble-subcard p-3 space-y-2.5">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <label
                    htmlFor={`discog-album-cover-${album.id}`}
                    className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0 cursor-pointer group"
                    title="Click to upload album cover"
                >
                    <img
                        src={coverArt || fallbackCover}
                        alt={album.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                            if (fallbackCover && e.currentTarget.src !== fallbackCover) {
                                e.currentTarget.src = fallbackCover;
                            }
                        }}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] font-black text-white">
                        Cover
                    </div>
                    <input
                        id={`discog-album-cover-${album.id}`}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                            if (e.target.files?.[0]) {
                                const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 512, maxHeight: 512 });
                                setCoverArt(url);
                                commitSave(url);
                            }
                        }}
                    />
                </label>

                <div className="flex-1 min-w-[140px] space-y-1">
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="rm-bubble-input w-full px-3 py-1.5 text-sm font-bold text-white"
                        placeholder="Album title"
                    />
                    <div className="flex items-center gap-2 text-[10px] font-bold text-rose-200/60">
                        <span>{album.isBuiltIn ? 'Built-in Bank' : 'Custom / Spotify Bank'}</span>
                        <span>· {album.songTitles?.length || 0} tracks</span>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        className="rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3a1c31] text-rose-100 font-extrabold px-2.5 py-1.5 text-xs min-h-[36px]"
                    >
                        {expanded ? 'Hide Tracks' : 'Tracks'}
                    </button>
                    <button
                        type="button"
                        onClick={() => commitSave()}
                        className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-3 py-1.5 text-xs min-h-[36px]"
                    >
                        {saved ? 'Saved ✓' : 'Save'}
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            dispatch({
                                type: 'DELETE_NPC_DISCOG_ALBUM',
                                payload: { artistName, id: album.id, title: album.title },
                            })
                        }
                        className="rm-bubble-btn-soft bg-rose-950/75 hover:bg-rose-900 text-rose-200 font-extrabold px-2.5 py-1.5 text-xs min-h-[36px]"
                    >
                        Remove
                    </button>
                </div>
            </div>

            {expanded && (
                <div className="pt-1 space-y-1.5">
                    <label className="text-[11px] font-bold text-rose-200/75 block">
                        Album Tracklist (one per line — saving also adds these to the Songs bank with this album cover)
                    </label>
                    <textarea
                        rows={4}
                        value={tracksText}
                        onChange={(e) => setTracksText(e.target.value)}
                        placeholder={'Track 1\nTrack 2\nTrack 3'}
                        className="rm-bubble-input w-full px-3 py-2 text-xs font-semibold text-white placeholder-rose-200/35"
                    />
                </div>
            )}
        </div>
    );
};

export const NpcStudioBankEditor: React.FC = () => {
    const { gameState, dispatch } = useGame();
    const [artistSearch, setArtistSearch] = useState('');
    const [selectedCanonical, setSelectedCanonical] = useState<string>('');
    const [bankTab, setBankTab] = useState<'songs' | 'albums'>('songs');

    // Spotify Importer & Real Artist Auto-Detection state
    const [spotifyUrl, setSpotifyUrl] = useState('');
    const [spotifyKind, setSpotifyKind] = useState<SpotifyLinkKind>('auto');
    const [replaceProfilePic, setReplaceProfilePic] = useState(true);
    const [pushToActive, setPushToActive] = useState(false);
    const [importing, setImporting] = useState(false);
    const [autoDetecting, setAutoDetecting] = useState(false);
    const [importStatus, setImportStatus] = useState<{ text: string; isError?: boolean } | null>(null);
    const checkedAutoKeysRef = React.useRef<Set<string>>(new Set());

    // Manual Add Song state
    const [newSongTitle, setNewSongTitle] = useState('');
    const [newSongAlbum, setNewSongAlbum] = useState('');
    const [newSongCover, setNewSongCover] = useState('');

    // Manual Add Album state
    const [newAlbumTitle, setNewAlbumTitle] = useState('');
    const [newAlbumCover, setNewAlbumCover] = useState('');
    const [newAlbumTracksText, setNewAlbumTracksText] = useState('');

    const allNpcOptions = useMemo(() => {
        const canonicalSet = new Set<string>();
        NPC_ARTIST_NAMES.forEach((n) => canonicalSet.add(resolveCanonicalNpcName(n)));
        Object.keys(gameState.npcNameOverrides || {}).forEach((k) => canonicalSet.add(resolveCanonicalNpcName(k)));
        Object.keys(gameState.npcGenreOverrides || {}).forEach((k) => canonicalSet.add(resolveCanonicalNpcName(k)));
        Object.keys(gameState.npcRegionOverrides || {}).forEach((k) => canonicalSet.add(resolveCanonicalNpcName(k)));
        Object.keys(gameState.customNpcDiscographies || {}).forEach((k) => canonicalSet.add(resolveCanonicalNpcName(k)));
        (gameState.customFeatures || []).forEach((f: any) => {
            if (f?.name) canonicalSet.add(resolveCanonicalNpcName(f.name));
        });

        return Array.from(canonicalSet)
            .filter(Boolean)
            .map((canonical) => ({
                canonical,
                display: getNpcDisplayName(canonical),
            }))
            .sort((a, b) => a.display.localeCompare(b.display));
    }, [
        gameState.npcNameOverrides,
        gameState.npcGenreOverrides,
        gameState.npcRegionOverrides,
        gameState.customNpcDiscographies,
        gameState.customFeatures,
    ]);

    const filteredNpcOptions = useMemo(() => {
        const q = artistSearch.trim().toLowerCase();
        if (!q) return allNpcOptions;
        return allNpcOptions.filter(
            (item) =>
                item.display.toLowerCase().includes(q) ||
                item.canonical.toLowerCase().includes(q),
        );
    }, [allNpcOptions, artistSearch]);

    const activeDisplay = selectedCanonical ? getNpcDisplayName(selectedCanonical) : '';
    const activeGenre = selectedCanonical ? getNpcGenre(selectedCanonical, 'Pop') : 'Pop';
    const activeRegions = selectedCanonical ? (getNpcPopularRegions(selectedCanonical) as NpcRegion[]) : [];
    const activeAvatar = selectedCanonical
        ? getArtistImage(
              activeDisplay,
              gameState.npcImages?.[activeDisplay] || gameState.npcImages?.[selectedCanonical],
              false,
          )
        : '';

    const mergedBank = useMemo(
        () =>
            selectedCanonical
                ? getMergedNpcDiscography(selectedCanonical, gameState.customNpcDiscographies)
                : { songs: [], albums: [], customSongsCount: 0, customAlbumsCount: 0 },
        [selectedCanonical, gameState.customNpcDiscographies],
    );

    const hasCustomBankEdits = Boolean(
        selectedCanonical &&
            (mergedBank.customSongsCount > 0 ||
                mergedBank.customAlbumsCount > 0 ||
                gameState.customNpcDiscographies?.[selectedCanonical]?.hiddenBuiltInSongs?.length ||
                gameState.customNpcDiscographies?.[selectedCanonical]?.hiddenBuiltInAlbums?.length),
    );

    const handleToggleRegion = (region: NpcRegion) => {
        if (!selectedCanonical) return;
        const exists = activeRegions.includes(region);
        const nextRegions = exists
            ? activeRegions.filter((r) => r !== region)
            : [...activeRegions, region];
        dispatch({
            type: 'UPDATE_NPC_REGIONS',
            payload: { artistName: selectedCanonical, regions: nextRegions },
        });
    };

    const runRealArtistSync = async (
        targetCanonical: string,
        queryArtistName: string,
        options?: { silentIfNotFound?: boolean; isAuto?: boolean },
    ) => {
        const cleanQuery = queryArtistName.trim();
        if (!targetCanonical || cleanQuery.length < 2) return false;

        if (options?.isAuto) {
            setAutoDetecting(true);
        } else {
            setImporting(true);
            setImportStatus(null);
        }

        try {
            const result = await fetchRealArtistReleases(cleanQuery);
            if (!result) {
                if (!options?.silentIfNotFound) {
                    setImportStatus({
                        text: `No matching real artist catalog found for "${cleanQuery}". You can still paste a direct Spotify artist, album, or song link.`,
                        isError: true,
                    });
                }
                return false;
            }

            const existingImgUrl =
                gameState.npcImages?.[activeDisplay] || gameState.npcImages?.[targetCanonical];
            const isVaultUpload = Boolean(existingImgUrl && existingImgUrl.startsWith('idb-media:'));
            const hasValidCustomPhoto = Boolean(
                existingImgUrl && !isBrokenOrGenericCover(existingImgUrl) && isVaultUpload,
            );
            const shouldUpdatePhoto =
                replaceProfilePic &&
                Boolean(result.image) &&
                (!options?.isAuto || !hasValidCustomPhoto);

            dispatch({
                type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
                payload: {
                    artistName: targetCanonical,
                    artistImage: result.image || undefined,
                    replaceProfileImage: shouldUpdatePhoto,
                    songs: result.tracks,
                    albums: result.albums,
                    pushToActive,
                },
            });

            const albumSongsTotal = result.albums.reduce(
                (sum, a) => sum + (a.songTitles?.length || 0),
                0,
            );
            const prefix = options?.isAuto ? 'Auto-detected real artist' : 'Synced real artist';
            setImportStatus({
                text: `${prefix} "${result.name}": imported ${result.albums.length} real albums/EPs and ${result.tracks.length + albumSongsTotal} songs & covers into discography bank.`,
            });
            return true;
        } catch (err: any) {
            if (!options?.silentIfNotFound) {
                setImportStatus({
                    text: err?.message || 'Real artist sync failed.',
                    isError: true,
                });
            }
            return false;
        } finally {
            if (options?.isAuto) {
                setAutoDetecting(false);
            } else {
                setImporting(false);
            }
        }
    };

    React.useEffect(() => {
        if (!selectedCanonical || !activeDisplay || hasCustomBankEdits) return;
        const autoKey = `${selectedCanonical}::${activeDisplay.toLowerCase()}`;
        if (checkedAutoKeysRef.current.has(autoKey)) return;
        checkedAutoKeysRef.current.add(autoKey);

        let cancelled = false;
        (async () => {
            if (cancelled) return;
            await runRealArtistSync(selectedCanonical, activeDisplay, {
                silentIfNotFound: true,
                isAuto: true,
            });
        })();

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCanonical, activeDisplay, hasCustomBankEdits]);

    const handleSpotifyImport = async () => {
        if (!selectedCanonical) return;
        const trimmed = spotifyUrl.trim();
        if (!trimmed) {
            setImportStatus({ text: 'Paste a Spotify artist, album, or song link (or type a real artist name).', isError: true });
            return;
        }

        const resolvedKind: 'artist' | 'album' | 'track' | null =
            spotifyKind === 'auto' ? detectSpotifyLinkKind(trimmed) : spotifyKind;

        if (!resolvedKind) {
            // Auto mode treats non-URL text as a real artist name lookup
            if (spotifyKind === 'auto' && !trimmed.includes('http://') && !trimmed.includes('https://')) {
                const ok = await runRealArtistSync(selectedCanonical, trimmed, {
                    silentIfNotFound: false,
                    isAuto: false,
                });
                if (ok) setSpotifyUrl('');
                return;
            }
            setImportStatus({
                text: 'Could not detect link type. Use a full open.spotify.com/artist, /album, or /track URL, or enter a real artist name.',
                isError: true,
            });
            return;
        }

        setImporting(true);
        setImportStatus(null);

        try {
            const endpoint =
                resolvedKind === 'artist'
                    ? `/api/spotify/artist?url=${encodeURIComponent(trimmed)}`
                    : resolvedKind === 'album'
                      ? `/api/spotify/album?url=${encodeURIComponent(trimmed)}`
                      : `/api/spotify/track?url=${encodeURIComponent(trimmed)}`;

            const res = await fetch(endpoint);
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data?.error || 'Failed to fetch from Spotify.');
            }

            if (resolvedKind === 'artist') {
                const tracks = Array.isArray(data.tracks)
                    ? data.tracks
                          .filter((t: any) => t?.title)
                          .map((t: any) => ({
                              title: String(t.title).trim(),
                              coverArt: t.image || data.image || undefined,
                          }))
                    : [];
                const albums = Array.isArray(data.albums)
                    ? data.albums
                          .filter((a: any) => a?.title)
                          .map((a: any) => ({
                              title: String(a.title).trim(),
                              coverArt: a.image || data.image || undefined,
                              songTitles: Array.isArray(a.songTitles) ? a.songTitles : [],
                          }))
                    : [];

                dispatch({
                    type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
                    payload: {
                        artistName: selectedCanonical,
                        artistImage: data.image || undefined,
                        replaceProfileImage: replaceProfilePic && Boolean(data.image),
                        songs: tracks,
                        albums,
                        pushToActive,
                    },
                });

                const albumSongsTotal = albums.reduce(
                    (sum: number, a: any) => sum + (a.songTitles?.length || 0),
                    0,
                );
                setImportStatus({
                    text: `Imported Spotify artist "${data.name || activeDisplay}": ${albums.length} albums/EPs and ${tracks.length + albumSongsTotal} songs with cover art added to discography bank.`,
                });
            } else if (resolvedKind === 'album') {
                const albumTitle = String(data.title || '').trim();
                if (!albumTitle) throw new Error('Album title was empty.');
                const albumCover = data.image || undefined;
                const tracks = Array.isArray(data.tracks)
                    ? data.tracks.map((t: any) => String(t?.title || '').trim()).filter(Boolean)
                    : [];

                dispatch({
                    type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
                    payload: {
                        artistName: selectedCanonical,
                        albums: [
                            {
                                title: albumTitle,
                                coverArt: albumCover,
                                songTitles: tracks,
                            },
                        ],
                        pushToActive,
                    },
                });

                setImportStatus({
                    text: `Imported album "${albumTitle}" with cover art and all ${tracks.length} songs into ${activeDisplay}'s discography bank.`,
                });
            } else {
                const songTitle = String(data.title || '').trim();
                if (!songTitle) throw new Error('Song title was empty.');
                dispatch({
                    type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
                    payload: {
                        artistName: selectedCanonical,
                        songs: [
                            {
                                title: songTitle,
                                coverArt: data.image || undefined,
                            },
                        ],
                        pushToActive,
                    },
                });
                setImportStatus({
                    text: `Imported song "${songTitle}" with cover art into ${activeDisplay}'s discography bank.`,
                });
            }

            setSpotifyUrl('');
        } catch (err: any) {
            setImportStatus({
                text: err?.message || 'Spotify import failed. Check the link and try again.',
                isError: true,
            });
        } finally {
            setImporting(false);
        }
    };

    const handleAddManualSong = () => {
        if (!selectedCanonical || !newSongTitle.trim()) return;
        dispatch({
            type: 'UPSERT_NPC_DISCOG_SONG',
            payload: {
                artistName: selectedCanonical,
                pushToActive,
                song: {
                    title: newSongTitle.trim(),
                    coverArt: newSongCover.trim() || undefined,
                    albumTitle: newSongAlbum.trim() || undefined,
                },
            },
        });
        setNewSongTitle('');
        setNewSongAlbum('');
        setNewSongCover('');
    };

    const handleAddManualAlbum = () => {
        if (!selectedCanonical || !newAlbumTitle.trim()) return;
        const songTitles = newAlbumTracksText
            .split(/\r?\n|,/)
            .map((t) => t.trim())
            .filter(Boolean);
        dispatch({
            type: 'UPSERT_NPC_DISCOG_ALBUM',
            payload: {
                artistName: selectedCanonical,
                addAlbumTracksAsSongs: true,
                pushToActive,
                album: {
                    title: newAlbumTitle.trim(),
                    coverArt: newAlbumCover.trim() || undefined,
                    songTitles,
                },
            },
        });
        setNewAlbumTitle('');
        setNewAlbumCover('');
        setNewAlbumTracksText('');
    };

    return (
        <div className="rm-bubble-card p-5 space-y-4">
            <div>
                <h2 className="text-lg font-black text-white">NPC Genre, Regions &amp; Discography Bank</h2>
                <p className="text-sm font-semibold text-rose-100/70">
                    Set an NPC&apos;s primary genre, popular streaming regions, and manage or import their songs, albums &amp; covers from Spotify links.
                </p>
            </div>

            <ScanAllNpcsBar npcs={allNpcOptions} replaceProfilePic={replaceProfilePic} />

            <div className="space-y-2">
                <input
                    type="text"
                    value={artistSearch}
                    onChange={(e) => setArtistSearch(e.target.value)}
                    placeholder="Filter NPC artist list..."
                    className="rm-bubble-input w-full px-3.5 py-2 text-sm font-bold text-white placeholder-rose-200/35"
                />
                <select
                    value={selectedCanonical}
                    onChange={(e) => {
                        setSelectedCanonical(e.target.value);
                        setImportStatus(null);
                    }}
                    className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white"
                >
                    <option value="">-- Select an NPC Artist --</option>
                    {filteredNpcOptions.map((item) => (
                        <option key={item.canonical} value={item.canonical}>
                            {item.display}
                            {item.display !== item.canonical ? ` (${item.canonical})` : ''}
                        </option>
                    ))}
                </select>
            </div>

            {selectedCanonical && (
                <div className="space-y-4 pt-1">
                    {/* Selected Artist Summary */}
                    <div className="rm-bubble-subcard p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                            <img
                                src={activeAvatar}
                                alt={activeDisplay}
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 rounded-2xl object-cover border-2 border-white/15 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="font-black text-base text-white truncate">{activeDisplay}</p>
                                <p className="text-xs font-bold text-rose-200/70 truncate">
                                    Genre: {activeGenre} · {mergedBank.songs.length} songs · {mergedBank.albums.length} albums
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={importing || autoDetecting}
                            onClick={() => runRealArtistSync(selectedCanonical, activeDisplay, { silentIfNotFound: false, isAuto: false })}
                            className="rm-bubble-btn-soft bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-400/35 text-emerald-200 font-black px-3 py-1.5 text-xs shrink-0 min-h-[36px] disabled:opacity-50"
                        >
                            {autoDetecting || importing ? 'Syncing...' : 'Sync Real-Life Releases'}
                        </button>
                    </div>

                    {/* Genre Assignment */}
                    <div className="rm-bubble-subcard p-3.5 space-y-2">
                        <label className="text-xs font-black uppercase tracking-wider text-rose-200/80 block">
                            NPC Primary Genre
                        </label>
                        <select
                            value={GENRES.includes(activeGenre) ? activeGenre : '__custom__'}
                            onChange={(e) => {
                                if (e.target.value !== '__custom__') {
                                    dispatch({
                                        type: 'UPDATE_NPC_GENRE',
                                        payload: { artistName: selectedCanonical, genre: e.target.value },
                                    });
                                }
                            }}
                            className="rm-bubble-input w-full px-3.5 py-2 text-sm font-bold text-white"
                        >
                            {!GENRES.includes(activeGenre) && (
                                <option value="__custom__">{activeGenre}</option>
                            )}
                            {GENRES.map((g) => (
                                <option key={g} value={g}>{g}</option>
                            ))}
                        </select>
                    </div>

                    {/* Popular Regions */}
                    <div className="rm-bubble-subcard p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <label className="text-xs font-black uppercase tracking-wider text-rose-200/80">
                                Popular Regions ({activeRegions.length > 0 ? `${activeRegions.length} selected` : 'Auto / Global'})
                            </label>
                            {activeRegions.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'UPDATE_NPC_REGIONS',
                                            payload: { artistName: selectedCanonical, regions: [] },
                                        })
                                    }
                                    className="text-[11px] font-extrabold text-rose-300 hover:text-white underline"
                                >
                                    Reset to Auto
                                </button>
                            )}
                        </div>
                        <p className="text-xs font-semibold text-rose-100/65">
                            Pick which regions this artist dominates on regional streaming charts. Leave empty for default genre spread.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {NPC_POPULAR_REGIONS.map((region) => {
                                const selected = activeRegions.includes(region);
                                return (
                                    <button
                                        key={region}
                                        type="button"
                                        onClick={() => handleToggleRegion(region)}
                                        className={`px-3 py-1.5 text-xs font-black min-h-[36px] transition-all ${
                                            selected
                                                ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                                : 'rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3b1c32] text-rose-100/80'
                                        }`}
                                    >
                                        {selected ? `✓ ${region}` : region}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Spotify Link Importer */}
                    <div className="rm-bubble-subcard p-4 space-y-3 border border-emerald-400/25">
                        <div>
                            <h3 className="text-sm font-black text-emerald-300">
                                Import from Spotify Link or Real Artist Name
                            </h3>
                            <p className="text-xs font-semibold text-rose-100/70 mt-0.5">
                                Paste a Spotify Artist, Album, or Song URL — or enter a real artist name like &quot;Taylor Swift&quot; — to fetch their real-life albums, singles &amp; covers into {activeDisplay}&apos;s discography bank.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {(
                                [
                                    { id: 'auto', label: 'Auto Detect' },
                                    { id: 'artist', label: 'Artist Link' },
                                    { id: 'album', label: 'Album Link' },
                                    { id: 'track', label: 'Song Link' },
                                ] as const
                            ).map((mode) => (
                                <button
                                    key={mode.id}
                                    type="button"
                                    onClick={() => setSpotifyKind(mode.id)}
                                    className={`px-2.5 py-1 text-[11px] font-black min-h-[32px] ${
                                        spotifyKind === mode.id
                                            ? 'rm-bubble-btn bg-emerald-500 text-zinc-950'
                                            : 'rm-bubble-btn-soft bg-[#2e1627] text-rose-100/75'
                                    }`}
                                >
                                    {mode.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap sm:flex-nowrap gap-2">
                            <input
                                type="text"
                                value={spotifyUrl}
                                onChange={(e) => setSpotifyUrl(e.target.value)}
                                placeholder="https://open.spotify.com/... or type artist name (e.g. Taylor Swift)"
                                className="rm-bubble-input flex-1 min-w-[180px] px-3.5 py-2 text-xs font-bold text-white placeholder-rose-200/35"
                            />
                            <button
                                type="button"
                                disabled={importing || autoDetecting || !spotifyUrl.trim()}
                                onClick={handleSpotifyImport}
                                className="rm-bubble-btn bg-gradient-to-r from-emerald-400 to-green-500 text-zinc-950 font-black px-4 py-2 text-xs shrink-0 min-h-[40px] disabled:opacity-50"
                            >
                                {importing ? 'Importing...' : 'Import'}
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-bold text-rose-100/80">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={pushToActive}
                                    onChange={(e) => setPushToActive(e.target.checked)}
                                    className="accent-emerald-400"
                                />
                                <span>Release all imported songs immediately (leave off to debut over time)</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={replaceProfilePic}
                                    onChange={(e) => setReplaceProfilePic(e.target.checked)}
                                    className="accent-emerald-400"
                                />
                                <span>Update NPC profile picture on Artist links</span>
                            </label>
                        </div>

                        {importStatus && (
                            <div
                                role="status"
                                className={`px-3 py-2 rounded-xl text-xs font-extrabold ${
                                    importStatus.isError
                                        ? 'bg-rose-950/70 text-rose-200 border border-rose-400/40'
                                        : 'bg-emerald-950/60 text-emerald-200 border border-emerald-400/40'
                                }`}
                            >
                                {importStatus.text}
                            </div>
                        )}
                    </div>

                    {/* Discography Bank Editor */}
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setBankTab('songs')}
                                    className={`px-4 py-2 text-xs font-black min-h-[38px] ${
                                        bankTab === 'songs'
                                            ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                            : 'rm-bubble-btn-soft bg-[#2e1627] text-rose-100/80'
                                    }`}
                                >
                                    Songs Bank ({mergedBank.songs.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setBankTab('albums')}
                                    className={`px-4 py-2 text-xs font-black min-h-[38px] ${
                                        bankTab === 'albums'
                                            ? 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                            : 'rm-bubble-btn-soft bg-[#2e1627] text-rose-100/80'
                                    }`}
                                >
                                    Albums Bank ({mergedBank.albums.length})
                                </button>
                            </div>

                            {hasCustomBankEdits && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'RESET_NPC_DISCOGRAPHY',
                                            payload: { artistName: selectedCanonical },
                                        })
                                    }
                                    className="rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-rose-100 text-xs font-extrabold px-3 py-1.5 min-h-[36px]"
                                >
                                    Reset Bank
                                </button>
                            )}
                        </div>

                        {bankTab === 'songs' ? (
                            <div className="space-y-3">
                                {/* Add Custom Song Form */}
                                <div className="rm-bubble-subcard p-3.5 space-y-2.5">
                                    <p className="text-xs font-black uppercase tracking-wider text-rose-200/80">
                                        Add Song to Discography Bank
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            value={newSongTitle}
                                            onChange={(e) => setNewSongTitle(e.target.value)}
                                            placeholder="Song title"
                                            className="rm-bubble-input px-3 py-2 text-xs font-bold text-white placeholder-rose-200/35"
                                        />
                                        <input
                                            type="text"
                                            value={newSongAlbum}
                                            onChange={(e) => setNewSongAlbum(e.target.value)}
                                            placeholder="Album title (optional)"
                                            className="rm-bubble-input px-3 py-2 text-xs font-bold text-white placeholder-rose-200/35"
                                        />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <input
                                            type="url"
                                            value={newSongCover}
                                            onChange={(e) => setNewSongCover(e.target.value)}
                                            placeholder="Cover image URL (optional)"
                                            className="rm-bubble-input flex-1 min-w-[140px] px-3 py-2 text-xs font-bold text-white placeholder-rose-200/35"
                                        />
                                        <label className="rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3a1c31] text-rose-100 text-xs font-extrabold px-3 py-2 cursor-pointer min-h-[38px] flex items-center">
                                            <span>{newSongCover ? 'Cover Set ✓' : 'Upload Cover'}</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    if (e.target.files?.[0]) {
                                                        const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 512, maxHeight: 512 });
                                                        setNewSongCover(url);
                                                    }
                                                }}
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            disabled={!newSongTitle.trim()}
                                            onClick={handleAddManualSong}
                                            className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-4 py-2 text-xs min-h-[38px] disabled:opacity-50"
                                        >
                                            Add Song
                                        </button>
                                    </div>
                                </div>

                                {/* Songs List */}
                                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {mergedBank.songs.map((song) => (
                                        <SongRowEditor
                                            key={song.id}
                                            artistName={selectedCanonical}
                                            song={song}
                                            fallbackCover={activeAvatar}
                                        />
                                    ))}
                                    {mergedBank.songs.length === 0 && (
                                        <p className="text-xs font-semibold text-rose-200/55 text-center py-4">
                                            No songs in {activeDisplay}&apos;s discography bank yet. Import a Spotify link or add songs above.
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {/* Add Custom Album Form */}
                                <div className="rm-bubble-subcard p-3.5 space-y-2.5">
                                    <p className="text-xs font-black uppercase tracking-wider text-rose-200/80">
                                        Add Album to Discography Bank
                                    </p>
                                    <div className="flex flex-wrap sm:flex-nowrap gap-2">
                                        <input
                                            type="text"
                                            value={newAlbumTitle}
                                            onChange={(e) => setNewAlbumTitle(e.target.value)}
                                            placeholder="Album title"
                                            className="rm-bubble-input flex-1 min-w-[140px] px-3 py-2 text-xs font-bold text-white placeholder-rose-200/35"
                                        />
                                        <input
                                            type="url"
                                            value={newAlbumCover}
                                            onChange={(e) => setNewAlbumCover(e.target.value)}
                                            placeholder="Cover URL (optional)"
                                            className="rm-bubble-input flex-1 min-w-[140px] px-3 py-2 text-xs font-bold text-white placeholder-rose-200/35"
                                        />
                                        <label className="rm-bubble-btn-soft bg-[#2e1627] hover:bg-[#3a1c31] text-rose-100 text-xs font-extrabold px-3 py-2 cursor-pointer min-h-[38px] flex items-center shrink-0">
                                            <span>{newAlbumCover ? 'Cover Set ✓' : 'Upload Cover'}</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    if (e.target.files?.[0]) {
                                                        const url = await storeUploadedImageInVault(e.target.files[0], { maxWidth: 512, maxHeight: 512 });
                                                        setNewAlbumCover(url);
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>
                                    <textarea
                                        rows={2}
                                        value={newAlbumTracksText}
                                        onChange={(e) => setNewAlbumTracksText(e.target.value)}
                                        placeholder="Optional album tracklist (one track per line or comma-separated — also adds them to Songs Bank)"
                                        className="rm-bubble-input w-full px-3 py-2 text-xs font-semibold text-white placeholder-rose-200/35"
                                    />
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            disabled={!newAlbumTitle.trim()}
                                            onClick={handleAddManualAlbum}
                                            className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-4 py-2 text-xs min-h-[38px] disabled:opacity-50"
                                        >
                                            Add Album
                                        </button>
                                    </div>
                                </div>

                                {/* Albums List */}
                                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                    {mergedBank.albums.map((album) => (
                                        <AlbumRowEditor
                                            key={album.id}
                                            artistName={selectedCanonical}
                                            album={album}
                                            fallbackCover={activeAvatar}
                                        />
                                    ))}
                                    {mergedBank.albums.length === 0 && (
                                        <p className="text-xs font-semibold text-rose-200/55 text-center py-4">
                                            No albums in {activeDisplay}&apos;s discography bank yet. Import a Spotify album/artist link or add an album above.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
