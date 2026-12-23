import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { getActiveSaveId } from '../db/db';
import { getArtistColorAvatar } from '../constants';
import type { Artist, ArtistData, GameState, Group } from '../types';

export type ChallengeDifficulty = 'easy' | 'original' | 'normal' | 'hard' | 'extreme';
export type ChallengeCadence = 'weekly' | 'daily';
export type ChallengeRoomStatus = 'waiting' | 'active' | 'finished';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export interface ChallengeRoom {
  roomCode: string;
  name: string;
  hostId: string;
  hostArtistName: string;
  maxPlayers: number;
  difficultyMode: ChallengeDifficulty;
  cadence: ChallengeCadence;
  status: ChallengeRoomStatus;
  memberIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
  startedAt?: unknown;
  finishedAt?: unknown;
}

export interface ChallengeTopSong {
  title: string;
  artist: string;
  streams: number;
  coverUrl: string;
}

export interface ChallengeEntry {
  userId: string;
  roomCode: string;
  saveId: string;
  artistName: string;
  avatarUrl: string;
  difficultyMode: ChallengeDifficulty;
  cadence: ChallengeCadence;
  saveYear: number;
  saveWeek: number;
  saveDay: number;
  num1s: number;
  mostStreamedSongStreams: number;
  mostStreamedSongTitle: string;
  topSongs: ChallengeTopSong[];
  singleSales: number;
  albumSales: number;
  totalSales: number;
  totalStreams: number;
  yFollowers: number;
  igFollowers: number;
  topYouViewViews: number;
  topYouViewTitle: string;
  heatEntries: number;
  monthlyListeners: number;
  money: number;
  certificationsCount: number;
  awardsCount: number;
  syncedAt?: unknown;
  updatedAt?: unknown;
}

export type ChallengeCategoryKey =
  | 'num1s'
  | 'mostStreamedSong'
  | 'singleSales'
  | 'albumSales'
  | 'yFollowers'
  | 'igFollowers'
  | 'topYouView'
  | 'heatEntries'
  | 'monthlyListeners'
  | 'totalStreams'
  | 'totalSales'
  | 'certifications'
  | 'awards'
  | 'money';

export interface ChallengeCategoryMeta {
  key: ChallengeCategoryKey;
  label: string;
  shortLabel: string;
  unit: string;
  getValue: (entry: ChallengeEntry) => number;
  getSubtitle?: (entry: ChallengeEntry) => string | undefined;
}

export const CHALLENGE_DIFFICULTIES: { id: ChallengeDifficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'original', label: 'Original' },
  { id: 'normal', label: 'Normal' },
  { id: 'hard', label: 'Hard' },
  { id: 'extreme', label: 'Extreme' },
];

export const CHALLENGE_CADENCES: { id: ChallengeCadence; label: string }[] = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'daily', label: 'Daily' },
];

export const CHALLENGE_CATEGORIES: ChallengeCategoryMeta[] = [
  {
    key: 'num1s',
    label: 'Most #1s',
    shortLabel: '#1s',
    unit: '#1 Hits',
    getValue: (e) => e.num1s || 0,
  },
  {
    key: 'mostStreamedSong',
    label: 'Most Streamed Song',
    shortLabel: 'Top Song',
    unit: 'Streams',
    getValue: (e) => e.mostStreamedSongStreams || 0,
    getSubtitle: (e) => e.mostStreamedSongTitle || undefined,
  },
  {
    key: 'singleSales',
    label: 'Most Single Sales',
    shortLabel: 'Single Sales',
    unit: 'Sales',
    getValue: (e) => e.singleSales || 0,
  },
  {
    key: 'albumSales',
    label: 'Most Album Sales',
    shortLabel: 'Album Sales',
    unit: 'Sales',
    getValue: (e) => e.albumSales || 0,
  },
  {
    key: 'yFollowers',
    label: 'Most Y Followers',
    shortLabel: 'Y Followers',
    unit: 'Followers',
    getValue: (e) => e.yFollowers || 0,
  },
  {
    key: 'igFollowers',
    label: 'Most IG Followers',
    shortLabel: 'IG Followers',
    unit: 'Followers',
    getValue: (e) => e.igFollowers || 0,
  },
  {
    key: 'topYouView',
    label: 'Most Viewed YouView Video',
    shortLabel: 'YouView',
    unit: 'Views',
    getValue: (e) => e.topYouViewViews || 0,
    getSubtitle: (e) => e.topYouViewTitle || undefined,
  },
  {
    key: 'heatEntries',
    label: 'Most Heat 100 Entries',
    shortLabel: 'Heat Entries',
    unit: 'Entries',
    getValue: (e) => e.heatEntries || 0,
  },
  {
    key: 'monthlyListeners',
    label: 'Most Monthly Listeners',
    shortLabel: 'Listeners',
    unit: 'Listeners',
    getValue: (e) => e.monthlyListeners || 0,
  },
  {
    key: 'totalStreams',
    label: 'Most Total Streams',
    shortLabel: 'Total Streams',
    unit: 'Streams',
    getValue: (e) => e.totalStreams || 0,
  },
  {
    key: 'totalSales',
    label: 'Most Career Sales',
    shortLabel: 'Total Sales',
    unit: 'Sales',
    getValue: (e) => e.totalSales || 0,
  },
  {
    key: 'certifications',
    label: 'Most Certifications',
    shortLabel: 'Certs',
    unit: 'Certs',
    getValue: (e) => e.certificationsCount || 0,
  },
  {
    key: 'awards',
    label: 'Most Awards',
    shortLabel: 'Awards',
    unit: 'Awards',
    getValue: (e) => e.awardsCount || 0,
  },
  {
    key: 'money',
    label: 'Highest Cash',
    shortLabel: 'Cash',
    unit: '$',
    getValue: (e) => e.money || 0,
  },
];

const DIFFICULTY_SET = new Set<ChallengeDifficulty>([
  'easy',
  'original',
  'normal',
  'hard',
  'extreme',
]);

export function normalizeDifficulty(mode?: string): ChallengeDifficulty {
  const lower = (mode || 'normal').toLowerCase() as ChallengeDifficulty;
  return DIFFICULTY_SET.has(lower) ? lower : 'normal';
}

export function normalizeCadence(timeMode?: string): ChallengeCadence {
  return timeMode === 'daily' ? 'daily' : 'weekly';
}

export function sanitizeText(value: string | undefined | null, maxLen: number, fallback = ''): string {
  const cleaned = (value || fallback).replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, maxLen);
}

export function sanitizePublicImageUrl(rawUrl: string | undefined | null, artistName: string): string {
  const fallback = getArtistColorAvatar(artistName || 'Artist');
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('data:')) {
    return fallback;
  }
  if ((trimmed.startsWith('https://') || trimmed.startsWith('http://')) && trimmed.length <= 600) {
    return trimmed;
  }
  return fallback;
}

export function getLocalSaveLockId(
  gameState: GameState,
  activeArtist?: Artist | Group | null
): string {
  const slotId = (() => {
    try {
      return getActiveSaveId();
    } catch {
      return 1;
    }
  })();
  const raw =
    gameState.cloudSaveId ||
    `slot_${slotId}_${activeArtist?.id || gameState.activeArtistId || 'main'}`;
  return sanitizeText(raw.replace(/[^a-zA-Z0-9_-]/g, '_'), 128, `slot_${slotId}`);
}

export function isValidRoomCodeInput(code: string): boolean {
  return /^[0-9]{4}$/.test(code.trim());
}

export function formatDifficultyLabel(mode: ChallengeDifficulty): string {
  const found = CHALLENGE_DIFFICULTIES.find((d) => d.id === mode);
  return found ? found.label : mode;
}

export function formatCadenceLabel(cadence: ChallengeCadence): string {
  return cadence === 'daily' ? 'Daily' : 'Weekly';
}

function safeNonNeg(n: number | undefined | null): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

export function extractChallengeEntryStats(
  gameState: GameState,
  activeArtist: Artist | Group | null | undefined,
  activeArtistData: ArtistData | null | undefined,
  userId: string,
  roomCode: string
): Omit<ChallengeEntry, 'syncedAt' | 'updatedAt'> {
  const artistName = sanitizeText(
    activeArtist?.name || gameState.soloArtist?.name || gameState.group?.name || 'Artist',
    80,
    'Artist'
  );
  const avatarUrl = sanitizePublicImageUrl(
    activeArtist?.image ||
      activeArtist?.imageUrl ||
      gameState.soloArtist?.image ||
      gameState.soloArtist?.imageUrl ||
      gameState.group?.image ||
      gameState.group?.imageUrl,
    artistName
  );
  const difficultyMode = normalizeDifficulty(gameState.difficultyMode);
  const cadence = normalizeCadence(gameState.timeMode);
  const saveId = getLocalSaveLockId(gameState, activeArtist);

  const songs = (activeArtistData?.songs || []).filter((s) => s && s.isReleased);
  const releases = (activeArtistData?.releases || []).filter((r) => r && r.isReleased);
  const chartHistory = gameState.chartHistory || {};
  const hot100 = gameState.billboardHot100 || [];

  // Heat 100 entries & #1s
  const chartedKeys = new Set<string>();
  const no1Keys = new Set<string>();

  for (const song of songs) {
    const key = song.uniqueId || song.id;
    const hist = chartHistory[key] || chartHistory[song.id];
    const currentEntry = hot100.find(
      (e) => e.uniqueId === song.uniqueId || e.songId === song.id
    );
    const peak = hist?.peak ?? currentEntry?.rank ?? null;
    if (peak !== null && peak >= 1 && peak <= 100) {
      chartedKeys.add(key);
    }
    if (peak === 1 || currentEntry?.rank === 1) {
      no1Keys.add(key);
    }
  }

  const num1s = Math.max(no1Keys.size, safeNonNeg(activeArtistData?.numberOneHits));
  const heatEntries = chartedKeys.size;

  // Streams & Top 5 Songs
  const sortedSongs = [...songs].sort(
    (a, b) => safeNonNeg(b.streams) - safeNonNeg(a.streams)
  );
  const topSongs: ChallengeTopSong[] = sortedSongs.slice(0, 5).map((song) => ({
    title: sanitizeText(song.title, 120, 'Untitled'),
    artist: sanitizeText(song.primaryArtist || artistName, 80, artistName),
    streams: safeNonNeg(song.streams),
    coverUrl: sanitizePublicImageUrl(song.coverArt, song.title || artistName),
  }));
  const mostStreamedSongStreams = topSongs[0]?.streams || 0;
  const mostStreamedSongTitle = topSongs[0]?.title || '';
  const totalStreams = songs.reduce((acc, s) => acc + safeNonNeg(s.streams), 0);

  // Sales (singles vs albums/EPs/mixtapes without double counting)
  const songSalesSum = songs.reduce((acc, s) => acc + safeNonNeg(s.sales), 0);
  const singleReleases = releases.filter((r) => r.type === 'Single');
  const singleSalesBySong = new Map<string, number>();
  for (const s of songs) {
    singleSalesBySong.set(s.id, safeNonNeg(s.sales));
  }
  let extraSingleReleaseSales = 0;
  for (const rel of singleReleases) {
    const relSales = safeNonNeg(rel.sales ?? rel.copiesSold);
    const linkedSongSales = (rel.songIds || []).reduce(
      (sum, id) => sum + (singleSalesBySong.get(id) || 0),
      0
    );
    if (relSales > linkedSongSales) {
      extraSingleReleaseSales += relSales - linkedSongSales;
    }
  }
  const singleSales = songSalesSum + extraSingleReleaseSales;

  const albumSales = releases
    .filter((r) => r.type !== 'Single')
    .reduce((acc, r) => acc + safeNonNeg(r.sales ?? r.copiesSold), 0);
  const totalSales = singleSales + albumSales;

  // Y followers (player account)
  const xUsers = activeArtistData?.xUsers || [];
  const selectedX = xUsers.find(
    (u) => u.id === activeArtistData?.selectedPlayerXUserId
  );
  const playerXUsers = xUsers.filter((u) => u.isPlayer);
  const yFollowers = Math.max(
    safeNonNeg(selectedX?.followersCount ?? selectedX?.followers),
    ...playerXUsers.map((u) => safeNonNeg(u.followersCount ?? u.followers)),
    0
  );

  // IG followers (main/public account)
  const igAccounts = activeArtistData?.instagramAccounts || [];
  const publicIgFollowers = igAccounts
    .filter((acc) => acc.type === 'public')
    .map((acc) => safeNonNeg(acc.followers));
  const igFollowers = Math.max(
    safeNonNeg(activeArtistData?.instagramFollowers),
    ...publicIgFollowers,
    0
  );

  // Most viewed YouView video
  const videos = activeArtistData?.videos || [];
  let topYouViewViews = 0;
  let topYouViewTitle = '';
  for (const v of videos) {
    const views = safeNonNeg(v.views);
    if (views > topYouViewViews) {
      topYouViewViews = views;
      topYouViewTitle = sanitizeText(v.title, 120, 'Video');
    }
  }

  // Monthly listeners
  const monthlyListeners = safeNonNeg(activeArtistData?.monthlyListeners);

  // Cash / Net worth
  const money =
    typeof activeArtistData?.money === 'number' && Number.isFinite(activeArtistData.money)
      ? Math.round(activeArtistData.money)
      : 0;

  // Certifications count
  const songCerts = songs.reduce(
    (acc, s) => acc + (s.certifications?.length || 0),
    0
  );
  const releaseCerts = releases.reduce(
    (acc, r) => acc + (r.certifications?.length || 0),
    0
  );
  const certificationsCount = songCerts + releaseCerts;

  // Awards count
  const awardsCount =
    (activeArtistData?.grammyHistory?.length || 0) +
    (activeArtistData?.amaHistory?.length || 0) +
    (activeArtistData?.britHistory?.length || 0) +
    (activeArtistData?.dadaHistory?.length || 0) +
    (activeArtistData?.oscarHistory?.length || 0) +
    (activeArtistData?.goldenGlobeHistory?.length || 0) +
    (activeArtistData?.vmaHistory?.length || 0);

  return {
    userId,
    roomCode,
    saveId,
    artistName,
    avatarUrl,
    difficultyMode,
    cadence,
    saveYear: safeNonNeg(gameState.date?.year || 2025),
    saveWeek: safeNonNeg(gameState.date?.week || 1),
    saveDay: safeNonNeg(gameState.date?.day || 1),
    num1s,
    mostStreamedSongStreams,
    mostStreamedSongTitle,
    topSongs,
    singleSales,
    albumSales,
    totalSales,
    totalStreams,
    yFollowers,
    igFollowers,
    topYouViewViews,
    topYouViewTitle,
    heatEntries,
    monthlyListeners,
    money,
    certificationsCount,
    awardsCount,
  };
}

export interface SaveValidationResult {
  ok: boolean;
  reason?: string;
}

export function validateSaveAgainstRoom(
  room: ChallengeRoom,
  gameState: GameState,
  activeArtist: Artist | Group | null | undefined,
  existingEntry?: ChallengeEntry | null
): SaveValidationResult {
  if (room.status === 'finished') {
    return {
      ok: false,
      reason: 'This challenge has finished and no longer accepts save syncs.',
    };
  }

  const saveDifficulty = normalizeDifficulty(gameState.difficultyMode);
  const saveCadence = normalizeCadence(gameState.timeMode);
  const saveId = getLocalSaveLockId(gameState, activeArtist);

  if (saveDifficulty !== room.difficultyMode) {
    return {
      ok: false,
      reason: `Save declined: this room requires ${formatDifficultyLabel(
        room.difficultyMode
      )} mode, but your current save is ${formatDifficultyLabel(saveDifficulty)} mode.`,
    };
  }

  if (saveCadence !== room.cadence) {
    return {
      ok: false,
      reason: `Save declined: this room requires ${formatCadenceLabel(
        room.cadence
      )} mode, but your current save is ${formatCadenceLabel(saveCadence)} mode.`,
    };
  }

  if (existingEntry && existingEntry.saveId && existingEntry.saveId !== saveId) {
    return {
      ok: false,
      reason: `Save declined: you can only use one save per room. This room is already locked to "${existingEntry.artistName}". Switch back to that save to update your stats.`,
    };
  }

  return { ok: true };
}

function generateFourDigitCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export async function createChallengeRoom(params: {
  userId: string;
  hostArtistName: string;
  name: string;
  maxPlayers: number;
  difficultyMode: ChallengeDifficulty;
  cadence: ChallengeCadence;
}): Promise<ChallengeRoom> {
  const clampedMax = Math.max(2, Math.min(8, Math.floor(params.maxPlayers)));
  const cleanName = sanitizeText(params.name, 60, 'Red Mic Challenge');
  const cleanHostArtist = sanitizeText(params.hostArtistName, 80, 'Artist');

  for (let attempt = 0; attempt < 12; attempt++) {
    const code = generateFourDigitCode();
    const roomRef = doc(db, 'challengeRooms', code);
    const path = `challengeRooms/${code}`;
    try {
      const existingSnap = await getDoc(roomRef);
      if (existingSnap.exists()) continue;

      const roomPayload: ChallengeRoom = {
        roomCode: code,
        name: cleanName,
        hostId: params.userId,
        hostArtistName: cleanHostArtist,
        maxPlayers: clampedMax,
        difficultyMode: params.difficultyMode,
        cadence: params.cadence,
        status: 'waiting',
        memberIds: [params.userId],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(roomRef, roomPayload);
      return roomPayload;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  throw new Error('Could not generate an available 4-digit room code. Please try again.');
}

export async function joinChallengeRoomByCode(
  roomCode: string,
  userId: string
): Promise<ChallengeRoom> {
  const cleanCode = roomCode.trim();
  if (!isValidRoomCodeInput(cleanCode)) {
    throw new Error('Enter a valid 4-digit room code.');
  }

  const path = `challengeRooms/${cleanCode}`;
  const roomRef = doc(db, 'challengeRooms', cleanCode);

  let snap;
  try {
    snap = await getDoc(roomRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!snap.exists()) {
    throw new Error(`No challenge room found with code ${cleanCode}.`);
  }

  const room = snap.data() as ChallengeRoom;
  if (room.memberIds.includes(userId)) {
    return room;
  }

  if (room.status === 'finished') {
    throw new Error('That challenge room has already finished.');
  }

  if (room.memberIds.length >= room.maxPlayers) {
    throw new Error(`Room ${cleanCode} is full (${room.maxPlayers}/${room.maxPlayers} players).`);
  }

  try {
    await updateDoc(roomRef, {
      memberIds: arrayUnion(userId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return {
    ...room,
    memberIds: [...room.memberIds, userId],
  };
}

export async function startChallengeRoom(roomCode: string): Promise<void> {
  const path = `challengeRooms/${roomCode}`;
  try {
    await updateDoc(doc(db, 'challengeRooms', roomCode), {
      status: 'active',
      startedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function finishChallengeRoom(roomCode: string): Promise<void> {
  const path = `challengeRooms/${roomCode}`;
  try {
    await updateDoc(doc(db, 'challengeRooms', roomCode), {
      status: 'finished',
      finishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function leaveChallengeRoom(roomCode: string, userId: string): Promise<void> {
  const path = `challengeRooms/${roomCode}`;
  try {
    await updateDoc(doc(db, 'challengeRooms', roomCode), {
      memberIds: arrayRemove(userId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncSaveToChallengeRoom(params: {
  room: ChallengeRoom;
  userId: string;
  gameState: GameState;
  activeArtist: Artist | Group | null | undefined;
  activeArtistData: ArtistData | null | undefined;
  existingEntry?: ChallengeEntry | null;
}): Promise<{ ok: true; entry: ChallengeEntry } | { ok: false; reason: string }> {
  const validation = validateSaveAgainstRoom(
    params.room,
    params.gameState,
    params.activeArtist,
    params.existingEntry
  );
  if (!validation.ok) {
    return { ok: false, reason: validation.reason || 'Save does not match room settings.' };
  }

  const stats = extractChallengeEntryStats(
    params.gameState,
    params.activeArtist,
    params.activeArtistData,
    params.userId,
    params.room.roomCode
  );

  const path = `challengeRooms/${params.room.roomCode}/entries/${params.userId}`;
  const entryRef = doc(db, 'challengeRooms', params.room.roomCode, 'entries', params.userId);

  try {
    if (params.existingEntry) {
      const {
        userId: _uid,
        roomCode: _rc,
        saveId: _sid,
        ...mutableFields
      } = stats;
      await updateDoc(entryRef, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(entryRef, {
        ...stats,
        syncedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, params.existingEntry ? OperationType.UPDATE : OperationType.CREATE, path);
  }

  return {
    ok: true,
    entry: stats,
  };
}

export async function fetchActiveChallenges(userId: string): Promise<ChallengeRoom[]> {
  const path = 'challengeRooms';
  try {
    const q = query(
      collection(db, 'challengeRooms'),
      where('memberIds', 'array-contains', userId),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ChallengeRoom)
      .sort((a, b) => {
        const score = (s: ChallengeRoomStatus) =>
          s === 'active' ? 0 : s === 'waiting' ? 1 : 2;
        return score(a.status) - score(b.status);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeToChallengeRoom(
  roomCode: string,
  onData: (room: ChallengeRoom | null) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `challengeRooms/${roomCode}`;
  return onSnapshot(
    doc(db, 'challengeRooms', roomCode),
    (snap) => {
      onData(snap.exists() ? (snap.data() as ChallengeRoom) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError) onError(wrapped as Error);
      }
    }
  );
}

export function subscribeToRoomEntries(
  roomCode: string,
  onData: (entries: ChallengeEntry[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `challengeRooms/${roomCode}/entries`;
  const q = query(collection(db, 'challengeRooms', roomCode, 'entries'), limit(8));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as ChallengeEntry));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError) onError(wrapped as Error);
      }
    }
  );
}
