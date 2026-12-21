import React, { useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { isBrokenOrGenericCover } from '../constants';
import { fetchRealArtistReleases } from '../utils/spotifyClient';
import { getMergedNpcDiscography } from '../utils/npcDiscography';

interface ScanAllNpcsBarProps {
  npcs: { canonical: string; display: string }[];
  replaceProfilePic?: boolean;
  compact?: boolean;
}

export const ScanAllNpcsBar: React.FC<ScanAllNpcsBarProps> = ({
  npcs,
  replaceProfilePic = true,
  compact = false,
}) => {
  const { gameState, dispatch } = useGame();
  const [scanning, setScanning] = useState(false);
  const [skipAlreadySynced, setSkipAlreadySynced] = useState(false);
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
    currentName: string;
    matched: number;
    albumsAdded: number;
    songsAdded: number;
    stopped?: boolean;
  } | null>(null);
  const cancelledRef = useRef(false);

  const handleStartScan = async () => {
    if (scanning || npcs.length === 0) return;

    const queue = skipAlreadySynced
      ? npcs.filter(({ canonical }) => {
          const bank = getMergedNpcDiscography(canonical, gameState.customNpcDiscographies);
          const hasAlbums = bank.customAlbumsCount > 0;
          const hasSongs = bank.customSongsCount > 0;
          const existingImg =
            gameState.npcImages?.[canonical] ||
            gameState.npcImages?.[npcs.find((n) => n.canonical === canonical)?.display || ''];
          const hasValidImg = Boolean(existingImg && !isBrokenOrGenericCover(existingImg));
          return !(hasAlbums && hasSongs && hasValidImg);
        })
      : npcs;

    if (queue.length === 0) {
      setProgress({
        done: npcs.length,
        total: npcs.length,
        currentName: 'All NPCs already synced',
        matched: 0,
        albumsAdded: 0,
        songsAdded: 0,
      });
      return;
    }

    cancelledRef.current = false;
    setScanning(true);

    let done = 0;
    let matched = 0;
    let albumsAdded = 0;
    let songsAdded = 0;
    let cursor = 0;
    const total = queue.length;

    setProgress({
      done: 0,
      total,
      currentName: queue[0]?.display || '',
      matched: 0,
      albumsAdded: 0,
      songsAdded: 0,
    });

    const worker = async () => {
      while (!cancelledRef.current) {
        const idx = cursor++;
        if (idx >= queue.length) break;
        const { canonical, display } = queue[idx];

        setProgress((prev) =>
          prev
            ? {
                ...prev,
                currentName: display,
              }
            : null,
        );

        const result = await fetchRealArtistReleases(display);
        if (cancelledRef.current) break;

        if (result && (result.albums.length > 0 || result.tracks.length > 0)) {
          const existingImg =
            gameState.npcImages?.[display] || gameState.npcImages?.[canonical];
          const isVaultUpload = Boolean(existingImg && existingImg.startsWith('idb-media:'));
          const shouldReplacePhoto =
            replaceProfilePic && Boolean(result.image) && !isVaultUpload;

          dispatch({
            type: 'IMPORT_SPOTIFY_TO_NPC_DISCOG',
            payload: {
              artistName: canonical,
              artistImage: result.image || undefined,
              replaceProfileImage: shouldReplacePhoto,
              songs: result.tracks,
              albums: result.albums,
              pushToActive: false,
            },
          });

          const albSongs = result.albums.reduce(
            (sum, alb) => sum + (alb.songTitles?.length || 0),
            0,
          );
          matched += 1;
          albumsAdded += result.albums.length;
          songsAdded += result.tracks.length + albSongs;
        }

        done += 1;
        setProgress({
          done,
          total,
          currentName: display,
          matched,
          albumsAdded,
          songsAdded,
        });
      }
    };

    const concurrency = Math.min(3, queue.length);
    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    setProgress((prev) =>
      prev
        ? {
            ...prev,
            stopped: cancelledRef.current,
          }
        : null,
    );
    setScanning(false);
  };

  const handleStop = () => {
    cancelledRef.current = true;
  };

  const pct = progress && progress.total > 0
    ? Math.min(100, Math.round((progress.done / progress.total) * 100))
    : 0;

  return (
    <div
      className={`rm-bubble-subcard ${compact ? 'p-3' : 'p-3.5'} border border-emerald-400/25 bg-emerald-950/20 space-y-2.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-black text-emerald-300">
            Scan All NPCs for Real-Life Releases ({npcs.length} artists)
          </p>
          <p className="text-[11px] font-semibold text-rose-100/70">
            Scans your NPC list for real artists, adds their profile photos, albums &amp; covers into their banks, and lets songs debut gradually over time.
          </p>
        </div>
        {!scanning ? (
          <button
            type="button"
            disabled={npcs.length === 0}
            onClick={handleStartScan}
            className="rm-bubble-btn bg-gradient-to-r from-emerald-400 to-green-500 text-zinc-950 font-black px-4 py-2 text-xs shrink-0 min-h-[38px] disabled:opacity-50"
          >
            Scan All NPCs
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStop}
            className="rm-bubble-btn-soft bg-rose-900 hover:bg-rose-800 text-white font-black px-4 py-2 text-xs shrink-0 min-h-[38px]"
          >
            Stop Scan
          </button>
        )}
      </div>

      <label className="flex items-center gap-2 text-[11px] font-bold text-rose-100/75 cursor-pointer">
        <input
          type="checkbox"
          checked={skipAlreadySynced}
          disabled={scanning}
          onChange={(e) => setSkipAlreadySynced(e.target.checked)}
          className="accent-emerald-400"
        />
        <span>Skip NPCs that already have synced albums, songs &amp; profile photo</span>
      </label>

      {progress && (
        <div className="space-y-1.5 pt-0.5">
          <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-[11px] font-extrabold text-emerald-200">
            {scanning
              ? `Scanning ${progress.done}/${progress.total}: ${progress.currentName}... (${progress.matched} matched · ${progress.albumsAdded} albums · ${progress.songsAdded} songs)`
              : progress.stopped
                ? `Scan stopped at ${progress.done}/${progress.total}: matched ${progress.matched} real artists (${progress.albumsAdded} albums, ${progress.songsAdded} songs added).`
                : `Scan complete (${progress.done}/${progress.total}): matched ${progress.matched} real artists and imported ${progress.albumsAdded} albums & ${progress.songsAdded} songs into banks!`}
          </p>
        </div>
      )}
    </div>
  );
};
