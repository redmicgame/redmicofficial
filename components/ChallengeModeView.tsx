import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Crown,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trophy,
  Users,
  X,
  AlertCircle,
  Music2,
  Play,
  Flag,
  LogOut,
} from 'lucide-react';
import { useGame, formatNumber } from '../context/GameContext';
import { useFirebase } from '../context/FirebaseContext';
import { getArtistColorAvatar } from '../constants';
import {
  CHALLENGE_CADENCES,
  CHALLENGE_CATEGORIES,
  CHALLENGE_DIFFICULTIES,
  ChallengeCadence,
  ChallengeCategoryKey,
  ChallengeDifficulty,
  ChallengeEntry,
  ChallengeRoom,
  createChallengeRoom,
  fetchActiveChallenges,
  finishChallengeRoom,
  formatCadenceLabel,
  formatDifficultyLabel,
  isValidRoomCodeInput,
  joinChallengeRoomByCode,
  leaveChallengeRoom,
  normalizeCadence,
  normalizeDifficulty,
  startChallengeRoom,
  subscribeToChallengeRoom,
  subscribeToRoomEntries,
  syncSaveToChallengeRoom,
  testFirestoreConnection,
} from '../utils/challengeMode';

const PLAYER_COUNT_OPTIONS = [2, 3, 4, 5, 6, 7, 8];

function formatStatValue(categoryKey: ChallengeCategoryKey, value: number): string {
  if (categoryKey === 'money') {
    const abs = Math.abs(value);
    const prefix = value < 0 ? '-$' : '$';
    return `${prefix}${formatNumber(abs)}`;
  }
  return formatNumber(value);
}

const ChallengeModeView: React.FC = () => {
  const { gameState, dispatch, activeArtist, activeArtistData } = useGame();
  const { user, isLoading: authLoading, login } = useFirebase();

  const [activeChallenges, setActiveChallenges] = useState<ChallengeRoom[]>([]);
  const [loadingChallenges, setLoadingChallenges] = useState(false);

  const [selectedRoomCode, setSelectedRoomCode] = useState<string | null>(null);
  const [currentRoom, setCurrentRoom] = useState<ChallengeRoom | null>(null);
  const [entries, setEntries] = useState<ChallengeEntry[]>([]);
  const [roomError, setRoomError] = useState<string | null>(null);

  // Lobby join bar
  const [joinCode, setJoinCode] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Create room modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newMaxPlayers, setNewMaxPlayers] = useState<number>(4);
  const [newDifficulty, setNewDifficulty] = useState<ChallengeDifficulty>(() =>
    normalizeDifficulty(gameState.difficultyMode)
  );
  const [newCadence, setNewCadence] = useState<ChallengeCadence>(() =>
    normalizeCadence(gameState.timeMode)
  );
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Room state
  const [activeCategory, setActiveCategory] = useState<ChallengeCategoryKey>('num1s');
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const currentArtistName =
    activeArtist?.name || gameState.soloArtist?.name || gameState.group?.name || 'Artist';
  const currentSaveDifficulty = normalizeDifficulty(gameState.difficultyMode);
  const currentSaveCadence = normalizeCadence(gameState.timeMode);

  useEffect(() => {
    testFirestoreConnection().catch(() => {});
  }, []);

  const loadChallenges = async () => {
    if (!user) return;
    setLoadingChallenges(true);
    setRoomError(null);
    try {
      const rooms = await fetchActiveChallenges(user.uid);
      setActiveChallenges(rooms);
    } catch (err) {
      setRoomError(
        err instanceof Error && err.message.includes('PERMISSION_DENIED')
          ? 'Could not load active challenges. Check permissions or sign in again.'
          : 'Could not load active challenges right now.'
      );
    } finally {
      setLoadingChallenges(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadChallenges();
    } else {
      setActiveChallenges([]);
      setSelectedRoomCode(null);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (!selectedRoomCode || !user) {
      setCurrentRoom(null);
      setEntries([]);
      return;
    }

    setRoomError(null);
    setSyncFeedback(null);

    const unsubRoom = subscribeToChallengeRoom(
      selectedRoomCode,
      (room) => {
        setCurrentRoom(room);
        if (!room) {
          setRoomError('This challenge room is no longer available.');
        }
      },
      () => {
        setRoomError('Unable to sync room details right now.');
      }
    );

    const unsubEntries = subscribeToRoomEntries(
      selectedRoomCode,
      (list) => {
        setEntries(list);
      },
      () => {
        // Non-fatal if user is still joining
      }
    );

    return () => {
      unsubRoom();
      unsubEntries();
    };
  }, [selectedRoomCode, user?.uid]);

  const myEntry = useMemo(
    () => entries.find((e) => e.userId === user?.uid) || null,
    [entries, user?.uid]
  );

  const selectedCategoryMeta = useMemo(
    () =>
      CHALLENGE_CATEGORIES.find((c) => c.key === activeCategory) ||
      CHALLENGE_CATEGORIES[0],
    [activeCategory]
  );

  const rankedEntries = useMemo(() => {
    return [...entries].sort(
      (a, b) =>
        selectedCategoryMeta.getValue(b) - selectedCategoryMeta.getValue(a)
    );
  }, [entries, selectedCategoryMeta]);

  const overallTop5Songs = useMemo(() => {
    const allSongs = entries.flatMap((entry) =>
      (entry.topSongs || []).map((song) => ({
        ...song,
        ownerUserId: entry.userId,
        ownerArtistName: entry.artistName,
        ownerAvatarUrl: entry.avatarUrl,
      }))
    );
    return allSongs.sort((a, b) => (b.streams || 0) - (a.streams || 0)).slice(0, 5);
  }, [entries]);

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const code = joinCode.replace(/\D/g, '').slice(0, 4);
    if (!isValidRoomCodeInput(code)) {
      setJoinError('Please enter a 4-digit room code.');
      return;
    }

    setJoinLoading(true);
    setJoinError(null);
    try {
      const room = await joinChallengeRoomByCode(code, user.uid);
      setJoinCode('');
      setSelectedRoomCode(room.roomCode);
      loadChallenges();
    } catch (err) {
      setJoinError(
        err instanceof Error ? err.message : 'Could not join that room.'
      );
    } finally {
      setJoinLoading(false);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreatingRoom(true);
    setCreateError(null);
    try {
      const room = await createChallengeRoom({
        userId: user.uid,
        hostArtistName: currentArtistName,
        name: newRoomName.trim() || `${currentArtistName}'s Challenge`,
        maxPlayers: newMaxPlayers,
        difficultyMode: newDifficulty,
        cadence: newCadence,
      });
      setShowCreateModal(false);
      setNewRoomName('');
      setSelectedRoomCode(room.roomCode);
      loadChallenges();
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Failed to create challenge room.'
      );
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleSyncSave = async () => {
    if (!user || !currentRoom) return;
    setSyncing(true);
    setSyncFeedback(null);
    try {
      const result = await syncSaveToChallengeRoom({
        room: currentRoom,
        userId: user.uid,
        gameState,
        activeArtist,
        activeArtistData,
        existingEntry: myEntry,
      });
      if (result.ok === false) {
        setSyncFeedback({ type: 'error', message: result.reason });
      } else {
        setSyncFeedback({
          type: 'success',
          message: `Synced "${result.entry.artistName}" (Year ${result.entry.saveYear}, Week ${result.entry.saveWeek}) to Room ${currentRoom.roomCode}.`,
        });
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      setSyncFeedback({
        type: 'error',
        message: raw.includes('PERMISSION_DENIED')
          ? 'Save declined by room rules. Verify your mode, Weekly/Daily setting, and single-save lock.'
          : 'Could not sync your save right now. Please try again.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleStartRoom = async () => {
    if (!currentRoom) return;
    setActionLoading(true);
    try {
      await startChallengeRoom(currentRoom.roomCode);
    } catch {
      setRoomError('Could not start the challenge.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFinishRoom = async () => {
    if (!currentRoom) return;
    setActionLoading(true);
    try {
      await finishChallengeRoom(currentRoom.roomCode);
    } catch {
      setRoomError('Could not end the challenge.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (!currentRoom || !user) return;
    setActionLoading(true);
    try {
      await leaveChallengeRoom(currentRoom.roomCode, user.uid);
      setSelectedRoomCode(null);
      loadChallenges();
    } catch {
      setRoomError('Could not leave the room.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard unavailable in some iframes
    }
  };

  const statusBadge = (status: ChallengeRoom['status']) => {
    if (status === 'active') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wide">
          Active
        </span>
      );
    }
    if (status === 'finished') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-zinc-700 text-zinc-300 border border-zinc-600 uppercase tracking-wide">
          Finished
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wide">
        Waiting
      </span>
    );
  };

  // Sign-in gate
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white pb-24">
        <div className="sticky top-0 z-10 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
            className="p-2 -ml-2 rounded-full hover:bg-zinc-800 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-red-500" />
            <h1 className="text-lg font-extrabold tracking-tight">Challenge Mode</h1>
          </div>
        </div>

        <div className="p-6 max-w-md mx-auto mt-10">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center">
              <Users className="w-7 h-7 text-red-400" />
            </div>
            <h2 className="text-xl font-bold">Compete with up to 8 players</h2>
            <p className="text-sm text-zinc-400">
              Sign in to create or join a 4-digit room, sync one save per room, and climb rankings across #1s, streams, sales, followers, YouView views, and more. Your email and private info are never shared.
            </p>
            <button
              onClick={login}
              className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-sm transition-colors"
            >
              Sign In with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active Room View
  if (selectedRoomCode && currentRoom) {
    const isHost = currentRoom.hostId === user?.uid;
    const isSaveMatching =
      currentSaveDifficulty === currentRoom.difficultyMode &&
      currentSaveCadence === currentRoom.cadence;
    const leader = rankedEntries[0] || null;
    const emptySlots = Math.max(0, currentRoom.maxPlayers - entries.length);

    return (
      <div className="min-h-screen bg-zinc-950 text-white pb-28">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => {
                setSelectedRoomCode(null);
                setSyncFeedback(null);
              }}
              className="p-2 -ml-2 rounded-full hover:bg-zinc-800 transition-colors shrink-0"
              aria-label="Back to lobby"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-extrabold truncate">{currentRoom.name}</h1>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="font-mono font-bold text-zinc-200 tracking-widest">
                  #{currentRoom.roomCode}
                </span>
                <span>•</span>
                <span>
                  {currentRoom.memberIds.length}/{currentRoom.maxPlayers} players
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleCopyCode(currentRoom.roomCode)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold shrink-0"
          >
            {copiedCode ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                {currentRoom.roomCode}
              </>
            )}
          </button>
        </div>

        <div className="max-w-3xl mx-auto p-4 space-y-5">
          {roomError && (
            <div className="flex items-center gap-2 bg-red-950/60 border border-red-800/60 text-red-200 rounded-xl p-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{roomError}</span>
            </div>
          )}

          {/* Room Summary & Controls */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {statusBadge(currentRoom.status)}
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-800 border border-zinc-700 text-zinc-200">
                  {formatDifficultyLabel(currentRoom.difficultyMode)} Mode
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-800 border border-zinc-700 text-zinc-200">
                  {formatCadenceLabel(currentRoom.cadence)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-800 border border-zinc-700 text-zinc-300">
                  Max {currentRoom.maxPlayers}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isHost && currentRoom.status === 'waiting' && (
                  <button
                    onClick={handleStartRoom}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start Challenge
                  </button>
                )}
                {isHost && currentRoom.status === 'active' && (
                  <button
                    onClick={handleFinishRoom}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-xs font-bold disabled:opacity-50"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    End Challenge
                  </button>
                )}
                {!isHost && (
                  <button
                    onClick={handleLeaveRoom}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-red-900/60 border border-zinc-700 text-xs font-bold text-zinc-300 hover:text-red-200 disabled:opacity-50"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Leave
                  </button>
                )}
              </div>
            </div>

            {/* Sync Save Bar */}
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span>Current save:</span>
                  <span className="font-bold text-white truncate">{currentArtistName}</span>
                  <span>•</span>
                  <span className={isSaveMatching ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                    {formatDifficultyLabel(currentSaveDifficulty)} / {formatCadenceLabel(currentSaveCadence)}
                  </span>
                </div>
                {myEntry ? (
                  <p className="text-[11px] text-amber-300/90 flex items-center gap-1">
                    <Lock className="w-3 h-3 shrink-0" />
                    Locked to <strong>{myEntry.artistName}</strong> (1 save per room)
                  </p>
                ) : (
                  <p className="text-[11px] text-zinc-500">
                    Saves that don&apos;t match {formatDifficultyLabel(currentRoom.difficultyMode)} /{' '}
                    {formatCadenceLabel(currentRoom.cadence)} are declined. Only 1 save allowed per room.
                  </p>
                )}
              </div>

              <button
                onClick={handleSyncSave}
                disabled={syncing || currentRoom.status === 'finished'}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-sm font-bold whitespace-nowrap transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing...' : myEntry ? 'Update Sync' : 'Sync Save'}
              </button>
            </div>

            {syncFeedback && (
              <div
                className={`flex items-start gap-2 rounded-xl p-3 text-sm border ${
                  syncFeedback.type === 'success'
                    ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
                    : 'bg-red-950/60 border-red-700/60 text-red-200'
                }`}
              >
                {syncFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                )}
                <span>{syncFeedback.message}</span>
              </div>
            )}
          </div>

          {/* Players & Synced Saves */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-400">
                Players &amp; Synced Saves ({entries.length}/{currentRoom.maxPlayers})
              </h2>
              <span className="text-[11px] text-zinc-500">No emails or private info shown</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {entries.map((entry) => {
                const isRoomHost = entry.userId === currentRoom.hostId;
                const isMe = entry.userId === user?.uid;
                return (
                  <div
                    key={entry.userId}
                    className={`rounded-xl p-3 border text-center space-y-2 ${
                      isMe
                        ? 'bg-red-950/25 border-red-500/40'
                        : 'bg-zinc-900 border-zinc-800'
                    }`}
                  >
                    <div className="relative w-14 h-14 mx-auto">
                      <img
                        src={entry.avatarUrl || getArtistColorAvatar(entry.artistName)}
                        alt={entry.artistName}
                        className="w-14 h-14 rounded-full object-cover border-2 border-zinc-700"
                        onError={(e) => {
                          e.currentTarget.src = getArtistColorAvatar(entry.artistName);
                        }}
                      />
                      {isRoomHost && (
                        <span
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center shadow"
                          title="Room Host"
                        >
                          <Crown className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">
                        {entry.artistName}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Year {entry.saveYear}, Wk {entry.saveWeek}
                      </p>
                      <p className="text-[10px] font-semibold text-zinc-500 mt-0.5">
                        {isMe ? 'You' : isRoomHost ? 'Host' : 'Synced'}
                      </p>
                    </div>
                  </div>
                );
              })}

              {Array.from({ length: emptySlots }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="rounded-xl p-3 border border-dashed border-zinc-800 bg-zinc-900/40 flex flex-col items-center justify-center text-center min-h-[126px] text-zinc-600"
                >
                  <Users className="w-6 h-6 mb-1.5 opacity-60" />
                  <p className="text-xs font-semibold">Open Slot</p>
                </div>
              ))}
            </div>
          </div>

          {/* Rankings */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                Rankings
              </h2>
            </div>

            {/* Category selector */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CHALLENGE_CATEGORIES.map((cat) => {
                const selected = cat.key === activeCategory;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setActiveCategory(cat.key)}
                    className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      selected
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Active Category Leaderboard */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base">{selectedCategoryMeta.label}</h3>
                <span className="text-xs text-zinc-400 font-medium">
                  {rankedEntries.length} ranked
                </span>
              </div>

              {rankedEntries.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 text-sm">
                  No saves synced yet. Tap <strong className="text-zinc-300">Sync Save</strong> above to enter the rankings!
                </div>
              ) : (
                <>
                  {/* Leader spotlight */}
                  {leader && (
                    <div className="rounded-xl bg-gradient-to-r from-amber-500/15 via-red-500/10 to-zinc-900 border border-amber-500/35 p-3.5 flex items-center gap-3">
                      <img
                        src={leader.avatarUrl || getArtistColorAvatar(leader.artistName)}
                        alt={leader.artistName}
                        className="w-14 h-14 rounded-full object-cover border-2 border-amber-400 shrink-0"
                        onError={(e) => {
                          e.currentTarget.src = getArtistColorAvatar(leader.artistName);
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5" />
                          #1 Leader
                        </p>
                        <p className="font-extrabold text-base truncate">{leader.artistName}</p>
                        {selectedCategoryMeta.getSubtitle?.(leader) && (
                          <p className="text-xs text-zinc-300 truncate">
                            {selectedCategoryMeta.getSubtitle(leader)}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xl font-black text-amber-300">
                          {formatStatValue(
                            selectedCategoryMeta.key,
                            selectedCategoryMeta.getValue(leader)
                          )}
                        </p>
                        {selectedCategoryMeta.key !== 'money' && (
                          <p className="text-[11px] text-zinc-400">
                            {selectedCategoryMeta.unit}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Full Player Rankings */}
                  <div className="space-y-2">
                    {rankedEntries.map((entry, idx) => {
                      const val = selectedCategoryMeta.getValue(entry);
                      const subtitle = selectedCategoryMeta.getSubtitle?.(entry);
                      const isMe = entry.userId === user?.uid;
                      return (
                        <div
                          key={entry.userId}
                          className={`flex items-center gap-3 p-3 rounded-xl border ${
                            isMe
                              ? 'bg-red-950/25 border-red-500/40'
                              : 'bg-zinc-950/60 border-zinc-800/80'
                          }`}
                        >
                          <div
                            className={`w-7 text-center font-black text-sm shrink-0 ${
                              idx === 0
                                ? 'text-amber-400'
                                : idx === 1
                                ? 'text-zinc-300'
                                : idx === 2
                                ? 'text-amber-600'
                                : 'text-zinc-500'
                            }`}
                          >
                            #{idx + 1}
                          </div>
                          <img
                            src={entry.avatarUrl || getArtistColorAvatar(entry.artistName)}
                            alt={entry.artistName}
                            className="w-10 h-10 rounded-full object-cover border border-zinc-700 shrink-0"
                            onError={(e) => {
                              e.currentTarget.src = getArtistColorAvatar(entry.artistName);
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-sm truncate flex items-center gap-1.5">
                              <span className="truncate">{entry.artistName}</span>
                              {isMe && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600/30 text-red-300 font-bold shrink-0">
                                  YOU
                                </span>
                              )}
                            </p>
                            {subtitle ? (
                              <p className="text-xs text-zinc-400 truncate">{subtitle}</p>
                            ) : (
                              <p className="text-[11px] text-zinc-500">
                                Year {entry.saveYear}, Wk {entry.saveWeek}
                              </p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-black text-sm text-white">
                              {formatStatValue(selectedCategoryMeta.key, val)}
                            </p>
                            {selectedCategoryMeta.key !== 'money' && (
                              <p className="text-[10px] text-zinc-500">
                                {selectedCategoryMeta.unit}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Dedicated Top 5 Songs Across Room when viewing Most Streamed Song */}
            {activeCategory === 'mostStreamedSong' && overallTop5Songs.length > 0 && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Music2 className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-extrabold text-base">Top 5 Songs Overall</h3>
                </div>
                <div className="space-y-2">
                  {overallTop5Songs.map((song, idx) => (
                    <div
                      key={`${song.ownerUserId}-${song.title}-${idx}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80"
                    >
                      <span
                        className={`w-6 text-center font-black text-sm shrink-0 ${
                          idx === 0 ? 'text-emerald-400' : 'text-zinc-500'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <img
                        src={song.coverUrl || song.ownerAvatarUrl || getArtistColorAvatar(song.title)}
                        alt={song.title}
                        className="w-11 h-11 rounded-lg object-cover border border-zinc-700 shrink-0"
                        onError={(e) => {
                          e.currentTarget.src = getArtistColorAvatar(song.artist || song.title);
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm truncate">{song.title}</p>
                        <p className="text-xs text-zinc-400 truncate">
                          {song.ownerArtistName}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-black text-sm text-emerald-300">
                          {formatNumber(song.streams)}
                        </p>
                        <p className="text-[10px] text-zinc-500">Streams</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Lobby View
  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-28">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
            className="p-2 -ml-2 rounded-full hover:bg-zinc-800 transition-colors"
            aria-label="Back to game"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-red-500" />
            <h1 className="text-lg font-extrabold tracking-tight">Challenge Mode</h1>
          </div>
        </div>
        <button
          onClick={loadChallenges}
          disabled={loadingChallenges}
          className="p-2 rounded-full hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
          aria-label="Refresh challenges"
        >
          <RefreshCw className={`w-4 h-4 ${loadingChallenges ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-5">
        {/* Top 4-Digit Room Code Entry */}
        <form
          onSubmit={handleJoinByCode}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3"
        >
          <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-400">
            Enter 4-Digit Room Code
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                setJoinError(null);
              }}
              placeholder="0000"
              className="flex-1 bg-zinc-950 border border-zinc-700 focus:border-red-500 rounded-xl px-4 py-3 text-center font-mono text-xl font-black tracking-[0.4em] outline-none placeholder:text-zinc-700"
            />
            <button
              type="submit"
              disabled={joinLoading || joinCode.length !== 4}
              className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 font-bold text-sm transition-colors"
            >
              {joinLoading ? 'Joining...' : 'Join'}
            </button>
          </div>
          {joinError && (
            <p className="text-xs text-red-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {joinError}
            </p>
          )}
        </form>

        {/* Create a Room CTA */}
        <button
          onClick={() => {
            setNewDifficulty(currentSaveDifficulty);
            setNewCadence(currentSaveCadence);
            setCreateError(null);
            setShowCreateModal(true);
          }}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          Create a Room
        </button>

        {/* Active Challenges List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-400">
              Active Challenges
            </h2>
            <span className="text-xs text-zinc-500">
              {activeChallenges.length} room{activeChallenges.length === 1 ? '' : 's'}
            </span>
          </div>

          {roomError && (
            <div className="flex items-center gap-2 bg-red-950/60 border border-red-800/60 text-red-200 rounded-xl p-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{roomError}</span>
            </div>
          )}

          {loadingChallenges && activeChallenges.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center text-zinc-500 text-sm">
              Loading your challenges...
            </div>
          ) : activeChallenges.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-2">
              <Trophy className="w-8 h-8 mx-auto text-zinc-700" />
              <p className="font-bold text-zinc-300">No active challenges yet</p>
              <p className="text-xs text-zinc-500">
                Create a room or enter a friend&apos;s 4-digit code above to compete.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeChallenges.map((room) => (
                <button
                  key={room.roomCode}
                  onClick={() => setSelectedRoomCode(room.roomCode)}
                  className="w-full text-left bg-zinc-900 hover:bg-zinc-800/90 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-4 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-extrabold text-base truncate">{room.name}</p>
                      <p className="text-xs text-zinc-400">
                        Host: {room.hostArtistName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {statusBadge(room.status)}
                      <span className="font-mono font-black text-sm px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 tracking-widest">
                        {room.roomCode}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {room.memberIds.length}/{room.maxPlayers}
                    </span>
                    <span>•</span>
                    <span>{formatDifficultyLabel(room.difficultyMode)}</span>
                    <span>•</span>
                    <span>{formatCadenceLabel(room.cadence)}</span>
                    {room.hostId === user?.uid && (
                      <>
                        <span>•</span>
                        <span className="text-amber-400 font-semibold">You&apos;re Host</span>
                      </>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRoom}
            className="w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Create Challenge Room</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Room Name
              </label>
              <input
                type="text"
                maxLength={60}
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder={`${currentArtistName}'s Challenge`}
                className="w-full bg-zinc-950 border border-zinc-700 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            {/* Amount of players toggle */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Amount of Players ({newMaxPlayers})
              </label>
              <div className="grid grid-cols-7 gap-1.5">
                {PLAYER_COUNT_OPTIONS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setNewMaxPlayers(count)}
                    className={`py-2 rounded-lg text-sm font-bold border transition-colors ${
                      newMaxPlayers === count
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Mode toggle */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Mode
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {CHALLENGE_DIFFICULTIES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setNewDifficulty(mode.id)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border transition-colors ${
                      newDifficulty === mode.id
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Weekly or Daily toggle */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Weekly or Daily Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CHALLENGE_CADENCES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setNewCadence(c.id)}
                    className={`py-2.5 rounded-xl text-sm font-bold border transition-colors ${
                      newCadence === c.id
                        ? 'bg-red-600 border-red-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-zinc-400 bg-zinc-950/70 border border-zinc-800 rounded-xl p-2.5">
              Your current save is{' '}
              <strong className="text-white">
                {formatDifficultyLabel(currentSaveDifficulty)} /{' '}
                {formatCadenceLabel(currentSaveCadence)}
              </strong>
              . Saves synced to this room must match its settings.
            </p>

            {createError && (
              <p className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {createError}
              </p>
            )}

            <button
              type="submit"
              disabled={creatingRoom}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 font-extrabold text-sm transition-colors"
            >
              {creatingRoom ? 'Creating Room...' : 'Create Room'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChallengeModeView;
