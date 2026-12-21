import React, { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import ShareIcon from './icons/ArrowUpOnBoxIcon';
import { GameDate } from '../types';
import { LABELS } from '../constants';
import {
    calculateAlbumUnits,
    getCertWeight,
    getSongEffectiveCertUnits,
    getSongMerchUnits,
} from '../utils/certificationUtils';
import { getEraConfiguration } from '../utils/eraUtils';

interface CertDetails {
    id: string;
    artist: string;
    title: string;
    format: 'SINGLE' | 'ALBUM';
    certifiedUnits: number; // in millions
    certName: string; // 'GOLD', 'PLATINUM', '2X MULTI PLATINUM', 'DIAMOND'
    certImageDetails: {
        text: string;
        color: string;
        ring: string;
    };
    label: string;
    date: string;
    releaseDate: string;
    genre: string;
    certType: string;
    isPlayer: boolean;
    history: string[];
}

const getCertLevel = (unitsInMillions: number) => {
    if (unitsInMillions >= 10) {
        const diamondMult = Math.floor(unitsInMillions / 10);
        const label = diamondMult === 1 ? 'DIAMOND' : `${diamondMult}X DIAMOND`;
        return { name: label, text: label, color: '#e0f7fa', ring: '#b2ebf2' };
    }
    if (unitsInMillions >= 2) {
        const platMult = Math.floor(unitsInMillions);
        return {
            name: `${platMult}X MULTI PLATINUM`,
            text: `${platMult}X PLATINUM`,
            color: '#e5e4e2',
            ring: '#d3d3d3',
        };
    }
    if (unitsInMillions >= 1) {
        return { name: 'PLATINUM', text: 'PLATINUM', color: '#e5e4e2', ring: '#d3d3d3' };
    }
    if (unitsInMillions >= 0.5) {
        return { name: 'GOLD', text: 'GOLD', color: '#ffd700', ring: '#e6c200' };
    }
    return null;
};

const formatGameDate = (date?: GameDate) => {
    if (!date) return 'Unknown';
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const weekIdx = Math.max(0, (date.week || 1) - 1);
    const month = months[Math.floor((weekIdx / 52) * 12) % 12];
    const day = ((weekIdx % 4) * 7) + 1;
    return `${month} ${day}, ${date.year}`;
};

const getDeterministicCertDate = (
    releaseDate: GameDate | undefined,
    requiredUnits: number,
    seedString: string,
    currentDate: GameDate,
) => {
    if (!releaseDate) return 'Unknown';
    let hash = 0;
    for (let i = 0; i < seedString.length; i++) {
        hash = seedString.charCodeAt(i) + ((hash << 5) - hash);
    }
    const pseudoRand = (Math.abs(hash) % 100) / 100;

    const releaseWeeks = releaseDate.year * 52 + (releaseDate.week || 1);
    const currentWeeks = currentDate.year * 52 + (currentDate.week || 1);

    let weeksTaken = 4;
    if (requiredUnits >= 10) weeksTaken = 104 + pseudoRand * 104;
    else if (requiredUnits >= 2) weeksTaken = 52 + pseudoRand * 52;
    else if (requiredUnits >= 1) weeksTaken = 26 + pseudoRand * 26;
    else weeksTaken = 8 + pseudoRand * 8;

    const clampedWeeks = Math.min(currentWeeks, Math.floor(releaseWeeks + weeksTaken));
    const yr = Math.floor((clampedWeeks - 1) / 52);
    const wk = ((clampedWeeks - 1) % 52) + 1;
    return formatGameDate({ year: yr, week: wk });
};

const getCertHistory = (
    units: number,
    releaseDate: GameDate | undefined,
    seedString: string,
    currentDate: GameDate,
    certifications?: { level: string; date: GameDate }[],
) => {
    if (certifications && certifications.length > 0) {
        return [...certifications].reverse().map((c) => `${c.level} | ${formatGameDate(c.date)}`);
    }

    const history: string[] = [];
    const maxUnitsToFake =
        units >= 10 ? 10 : units >= 2 ? Math.floor(units) : units >= 1 ? 1 : 0.5;
    const certDateStr = getDeterministicCertDate(releaseDate, maxUnitsToFake, seedString, currentDate);

    if (units >= 10) {
        const dMult = Math.floor(units / 10);
        history.push(`${dMult === 1 ? 'Diamond' : `${dMult}x Diamond`} | ${certDateStr}`);
        history.push(`Multi Platinum | ${getDeterministicCertDate(releaseDate, 2, seedString, currentDate)}`);
        history.push(`Platinum | ${getDeterministicCertDate(releaseDate, 1, seedString, currentDate)}`);
        history.push(`Gold | ${getDeterministicCertDate(releaseDate, 0.5, seedString, currentDate)}`);
    } else if (units >= 2) {
        history.push(`${Math.floor(units)}x Platinum | ${certDateStr}`);
        history.push(`Platinum | ${getDeterministicCertDate(releaseDate, 1, seedString, currentDate)}`);
        history.push(`Gold | ${getDeterministicCertDate(releaseDate, 0.5, seedString, currentDate)}`);
    } else if (units >= 1) {
        history.push(`Platinum | ${certDateStr}`);
        history.push(`Gold | ${getDeterministicCertDate(releaseDate, 0.5, seedString, currentDate)}`);
    } else if (units >= 0.5) {
        history.push(`Gold | ${certDateStr}`);
    }
    return history;
};

const getLatestCertDate = (
    units: number,
    releaseDate: GameDate | undefined,
    seedString: string,
    currentDate: GameDate,
    certifications?: { level: string; date: GameDate }[],
) => {
    if (certifications && certifications.length > 0) {
        return formatGameDate(certifications[certifications.length - 1].date);
    }
    const maxUnitsToFake =
        units >= 10 ? 10 : units >= 2 ? Math.floor(units) : units >= 1 ? 1 : 0.5;
    return getDeterministicCertDate(releaseDate, maxUnitsToFake, seedString, currentDate);
};

const CertItem: React.FC<{ cert: CertDetails }> = ({ cert }) => {
    const [expanded, setExpanded] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleShare = () => {
        const text = `${cert.artist} - "${cert.title}" (${cert.format}) is certified ${cert.certName} (${cert.certifiedUnits}M units) by the RIAA!`;
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(text).catch(() => {});
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-white text-black border border-black mb-4">
            <div className="flex p-4">
                <div
                    className="w-24 h-24 flex-shrink-0 relative rounded-full border-4 border-zinc-200 overflow-hidden flex items-center justify-center p-1"
                    style={{ backgroundColor: cert.certImageDetails.ring }}
                >
                    <div
                        className="w-full h-full rounded-full border border-black flex flex-col items-center justify-center"
                        style={{ backgroundColor: cert.certImageDetails.color }}
                    >
                        <span className="font-bold text-xs uppercase text-center leading-tight">
                            CERT
                            <br />
                            {cert.certImageDetails.text}
                        </span>
                    </div>
                </div>
                <div className="ml-4 flex-grow min-w-0">
                    <h2 className="text-2xl font-black uppercase font-sans tracking-tight leading-none mb-1 truncate">
                        {cert.artist}
                    </h2>
                    <p className="text-sm font-bold uppercase mb-1">
                        Title: <span className="font-normal">{cert.title}</span>
                    </p>
                    <p className="text-sm font-bold uppercase mb-1">
                        Certification Date: <span className="font-normal">{cert.date}</span>
                    </p>
                    <p className="text-sm font-bold uppercase mb-1">
                        Label: <span className="font-normal">{cert.label}</span>
                    </p>
                    <p className="text-sm font-bold uppercase mb-4">
                        Format: <span className="font-normal">{cert.format}</span>
                    </p>

                    <div className="flex justify-between items-end mt-4">
                        <button
                            type="button"
                            onClick={handleShare}
                            className="flex items-center text-xs font-bold uppercase hover:underline"
                        >
                            {copied ? 'Copied!' : 'Share'}{' '}
                            {!copied && <ShareIcon className="w-4 h-4 ml-1" />}
                        </button>
                        <button
                            type="button"
                            onClick={() => setExpanded(!expanded)}
                            className="text-xs font-bold uppercase hover:underline"
                        >
                            More Details {expanded ? '▲' : '▼'}
                        </button>
                    </div>
                </div>
            </div>
            {expanded && (
                <div className="bg-zinc-700 text-white p-4 text-sm mt-2">
                    <p>
                        <span className="font-bold">Release Date:</span> {cert.releaseDate}
                    </p>
                    <p>
                        <span className="font-bold">Type:</span> {cert.certType}
                    </p>
                    <p>
                        <span className="font-bold">Certified Units:</span> {cert.certifiedUnits}{' '}
                        Million
                    </p>
                    <p>
                        <span className="font-bold">Genre:</span> {cert.genre}
                    </p>
                    <p className="font-bold mt-2">Previous Certification:</p>
                    {cert.history.length > 0 ? (
                        <div className="text-zinc-300 ml-4">
                            {cert.history.map((h, i) => (
                                <div key={i}>{h}</div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-zinc-400 italic ml-4">None</p>
                    )}
                </div>
            )}
        </div>
    );
};

const RiaaView: React.FC = () => {
    const { gameState, dispatch } = useGame();
    const [searchTerm, setSearchTerm] = useState('');
    const [formatFilter, setFormatFilter] = useState<'All' | 'Albums/EPs' | 'Singles'>('All');
    const [scopeFilter, setScopeFilter] = useState<'All' | 'My Artists'>('All');
    const [displayLimit, setDisplayLimit] = useState(60);

    const allCerts = useMemo(() => {
        const certs: CertDetails[] = [];
        const { date } = gameState;
        const eraConfig = getEraConfiguration(date.year);

        const playerProfiles = [
            gameState.soloArtist,
            gameState.group,
            ...(gameState.extraPlayableArtists || []),
        ].filter(Boolean);

        // 1. Process all player artists
        Object.entries(gameState.artistsData || {}).forEach(([artistId, artistData]) => {
            if (!artistData) return;
            const profile = playerProfiles.find((p) => p && p.id === artistId);
            const playerArtistName = profile?.name || artistData.name || 'Unknown Artist';
            const fallbackGenre = (profile as any)?.genre || 'POP';

            let playerLabelStr = 'INDEPENDENT';
            if (artistData.contract) {
                const labelId = artistData.contract.labelId;
                const major = LABELS.find((l) => l.id === labelId);
                if (major) {
                    playerLabelStr = major.name;
                } else {
                    const custom = artistData.customLabels?.find((l) => l.id === labelId);
                    if (custom) {
                        if (custom.dealWithMajorId) {
                            const dist = LABELS.find((l) => l.id === custom.dealWithMajorId)?.name;
                            playerLabelStr = dist ? `${custom.name} / ${dist}` : custom.name;
                        } else {
                            playerLabelStr = custom.name;
                        }
                    }
                }
            }

            const releases = artistData.releases || [];
            const songs = artistData.songs || [];
            const merch = artistData.merch || [];

            // Player Singles / Songs
            songs.forEach((song) => {
                if (!song.isReleased && !song.releaseId && !song.lastCertification) return;

                const merchUnits = getSongMerchUnits(song, releases, merch);
                const effectiveUnits = getSongEffectiveCertUnits(song, merchUnits);
                const unitsInMillions = effectiveUnits / 1_000_000;
                const level = getCertLevel(unitsInMillions);

                if (level) {
                    const certDateStr = getLatestCertDate(
                        unitsInMillions,
                        song.releaseDate,
                        song.id,
                        date,
                        song.certifications,
                    );
                    const releaseDateStr = formatGameDate(song.releaseDate);
                    const songRel = releases.find((r) => r.id === song.releaseId);

                    let labelStr = playerLabelStr;
                    if (songRel?.releasingLabel) {
                        labelStr = songRel.releasingLabel.dealWithMajor
                            ? `${songRel.releasingLabel.name} / ${songRel.releasingLabel.dealWithMajor}`
                            : songRel.releasingLabel.name;
                    }

                    const hasStreams = (song.streams || 0) > 0;
                    const hasPureSales = (song.sales || 0) + merchUnits > 0;
                    const certType = hasStreams
                        ? hasPureSales
                            ? 'Digital / Streaming'
                            : 'Streaming'
                        : eraConfig.digitalSalesActive
                        ? 'Digital'
                        : 'Physical';

                    certs.push({
                        id: `${artistId}_song_${song.id}`,
                        artist: playerArtistName,
                        title: song.title,
                        format: 'SINGLE',
                        certifiedUnits: parseFloat(unitsInMillions.toFixed(1)),
                        certName: level.name,
                        certImageDetails: level,
                        label: labelStr,
                        date: certDateStr,
                        releaseDate: releaseDateStr,
                        genre: song.genre || fallbackGenre,
                        certType,
                        isPlayer: true,
                        history: getCertHistory(
                            unitsInMillions,
                            song.releaseDate,
                            song.id,
                            date,
                            song.certifications,
                        ),
                    });
                }
            });

            // Player Albums / EPs / Compilations (deluxe editions roll into standard edition)
            const deluxeMap = new Map<string, (typeof releases)[0]>();
            releases.forEach((r) => {
                if (r.standardEditionId) deluxeMap.set(r.standardEditionId, r);
            });

            releases
                .filter((r) => r.type !== 'Single' && !r.standardEditionId)
                .forEach((release) => {
                    const deluxeVersion = deluxeMap.get(release.id);
                    const rawAlbumUnits = calculateAlbumUnits(release, songs, releases, merch);
                    const effectiveAlbumUnits = Math.max(
                        rawAlbumUnits,
                        getCertWeight(release.lastCertification),
                        getCertWeight(deluxeVersion?.lastCertification),
                    );
                    const unitsInMillions = effectiveAlbumUnits / 1_000_000;
                    const level = getCertLevel(unitsInMillions);

                    if (level) {
                        const certsToUse =
                            release.certifications && release.certifications.length > 0
                                ? release.certifications
                                : deluxeVersion?.certifications;
                        const certDateStr = getLatestCertDate(
                            unitsInMillions,
                            release.releaseDate,
                            release.id,
                            date,
                            certsToUse,
                        );
                        const releaseDateStr = formatGameDate(release.releaseDate);

                        let labelStr = playerLabelStr;
                        if (release.releasingLabel) {
                            labelStr = release.releasingLabel.dealWithMajor
                                ? `${release.releasingLabel.name} / ${release.releasingLabel.dealWithMajor}`
                                : release.releasingLabel.name;
                        }

                        const trackIds = new Set([
                            ...(release.songIds || []),
                            ...(deluxeVersion?.songIds || []),
                        ]);
                        const hasAlbumStreams = songs.some(
                            (s) => trackIds.has(s.id) && (s.streams || 0) > 0,
                        );
                        const certType = hasAlbumStreams
                            ? 'Physical / Digital / Streaming'
                            : eraConfig.digitalSalesActive
                            ? 'Physical / Digital'
                            : 'Physical';

                        certs.push({
                            id: `${artistId}_album_${release.id}`,
                            artist: playerArtistName,
                            title: deluxeVersion ? deluxeVersion.title : release.title,
                            format: 'ALBUM',
                            certifiedUnits: parseFloat(unitsInMillions.toFixed(1)),
                            certName: level.name,
                            certImageDetails: level,
                            label: labelStr,
                            date: certDateStr,
                            releaseDate: releaseDateStr,
                            genre: (release as any).genre || fallbackGenre,
                            certType,
                            isPlayer: true,
                            history: getCertHistory(
                                unitsInMillions,
                                release.releaseDate,
                                release.id,
                                date,
                                certsToUse,
                            ),
                        });
                    }
                });
        });

        // 2. Process NPC Singles
        (gameState.npcs || []).forEach((npc) => {
            const seedStr = npc.uniqueId || `${npc.artist}_${npc.title}`;
            let hash = 0;
            for (let i = 0; i < seedStr.length; i++) {
                hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
            }
            const pseudoRand = (Math.abs(hash) % 100) / 100;

            let mockUnits = 0;
            if (npc.basePopularity >= 96) mockUnits = (6_000_000 + pseudoRand * 6_000_000) / 1_000_000;
            else if (npc.basePopularity >= 88) mockUnits = (1_800_000 + pseudoRand * 2_400_000) / 1_000_000;
            else if (npc.basePopularity >= 75) mockUnits = (900_000 + pseudoRand * 900_000) / 1_000_000;
            else if (npc.basePopularity >= 62) mockUnits = (500_000 + pseudoRand * 400_000) / 1_000_000;

            if (mockUnits >= 0.5) {
                const level = getCertLevel(mockUnits);
                if (level) {
                    const fallbackYear = Math.max(1950, date.year - 1 - Math.floor(pseudoRand * 3));
                    const mockReleaseDate = npc.releaseDate || { year: fallbackYear, week: 1 };
                    const certDateStr = getLatestCertDate(mockUnits, mockReleaseDate, seedStr, date);
                    const releaseDateStr = formatGameDate(mockReleaseDate);

                    const npcLabels = [
                        'YouMG',
                        'Rep Records',
                        'Arcay Records',
                        'Iland Records',
                        'Atlantik Records',
                        'Warnur Records',
                        'Kolumbia Records',
                    ];
                    const assignedLabel = npcLabels[Math.floor(pseudoRand * npcLabels.length)];

                    certs.push({
                        id: `npc_song_${seedStr}`,
                        artist: npc.artist,
                        title: npc.title,
                        format: 'SINGLE',
                        certifiedUnits: parseFloat(mockUnits.toFixed(1)),
                        certName: level.name,
                        certImageDetails: level,
                        label: assignedLabel,
                        date: certDateStr,
                        releaseDate: releaseDateStr,
                        genre: npc.genre || 'POP',
                        certType: eraConfig.streamingActive ? 'Digital / Streaming' : 'Physical',
                        isPlayer: false,
                        history: getCertHistory(mockUnits, mockReleaseDate, seedStr, date),
                    });
                }
            }
        });

        // 3. Process NPC Albums (salesPotential ranges 8,000 - 358,000)
        (gameState.npcAlbums || []).forEach((album, index) => {
            const idString = album.uniqueId || `npc_album_${album.artist}_${album.title}_${index}`;
            let hash = 0;
            for (let i = 0; i < idString.length; i++) {
                hash = idString.charCodeAt(i) + ((hash << 5) - hash);
            }
            const pseudoRand = (Math.abs(hash) % 100) / 100;
            const potential = album.salesPotential || 0;

            let mockUnitsMillions = 0;
            if (potential >= 290_000) {
                mockUnitsMillions = 3.5 + pseudoRand * 8.0; // 3.5M - 11.5M
            } else if (potential >= 180_000) {
                mockUnitsMillions = 1.2 + pseudoRand * 2.5; // 1.2M - 3.7M
            } else if (potential >= 95_000) {
                mockUnitsMillions = 0.55 + pseudoRand * 1.1; // 0.55M - 1.65M
            } else if (potential >= 45_000 && pseudoRand >= 0.35) {
                mockUnitsMillions = 0.5 + pseudoRand * 0.4; // 0.5M - 0.9M
            }

            if (mockUnitsMillions >= 0.5) {
                const level = getCertLevel(mockUnitsMillions);
                if (level) {
                    const fallbackYear = Math.max(1950, date.year - 1 - Math.floor(pseudoRand * 3));
                    const mockReleaseDate = album.releaseDate || { year: fallbackYear, week: 10 };
                    const certDateStr = getLatestCertDate(
                        mockUnitsMillions,
                        mockReleaseDate,
                        idString,
                        date,
                    );
                    const releaseDateStr = formatGameDate(mockReleaseDate);

                    const labelDisplayMap: Record<string, string> = {
                        UMG: 'YouMG',
                        Republic: 'Rep Records',
                        RCA: 'Arcay Records',
                        Island: 'Iland Records',
                        Atlantic: 'Atlantik Records',
                        Warner: 'Warnur Records',
                        Columbia: 'Kolumbia Records',
                    };
                    certs.push({
                        id: idString,
                        artist: album.artist,
                        title: album.title,
                        format: 'ALBUM',
                        certifiedUnits: parseFloat(mockUnitsMillions.toFixed(1)),
                        certName: level.name,
                        certImageDetails: level,
                        label: (album.label && labelDisplayMap[album.label]) || album.label || 'MAJOR LABEL',
                        date: certDateStr,
                        releaseDate: releaseDateStr,
                        genre: album.genre || 'POP',
                        certType: eraConfig.streamingActive ? 'Digital / Streaming' : 'Physical',
                        isPlayer: false,
                        history: getCertHistory(
                            mockUnitsMillions,
                            mockReleaseDate,
                            idString,
                            date,
                        ),
                    });
                }
            }
        });

        return certs.sort((a, b) => {
            if (b.certifiedUnits !== a.certifiedUnits) {
                return b.certifiedUnits - a.certifiedUnits;
            }
            return a.isPlayer === b.isPlayer ? 0 : a.isPlayer ? -1 : 1;
        });
    }, [gameState]);

    const filteredCerts = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        return allCerts.filter((c) => {
            const matchesScope = scopeFilter === 'All' || c.isPlayer;
            const matchesSearch =
                !q ||
                c.artist.toLowerCase().includes(q) ||
                c.title.toLowerCase().includes(q);
            const matchesFormat =
                formatFilter === 'All'
                    ? true
                    : formatFilter === 'Albums/EPs'
                    ? c.format === 'ALBUM'
                    : c.format === 'SINGLE';
            return matchesScope && matchesSearch && matchesFormat;
        });
    }, [allCerts, searchTerm, formatFilter, scopeFilter]);

    const visibleCerts = useMemo(() => {
        return filteredCerts.slice(0, displayLimit);
    }, [filteredCerts, displayLimit]);

    return (
        <div className="h-full w-full bg-white text-black overflow-y-auto">
            {/* RIAA Header Bar */}
            <div className="bg-black text-white p-4 flex items-center justify-between shadow-md">
                <button
                    type="button"
                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'apps' })}
                    className="p-2 mr-2 hover:bg-white/20 rounded-full"
                >
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="flex-grow">
                    <input
                        type="text"
                        placeholder="Search artist or title..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setDisplayLimit(60);
                        }}
                        className="w-full bg-white text-black px-4 py-2 text-lg focus:outline-none placeholder-zinc-500"
                    />
                </div>
            </div>

            {/* Advanced Search Options */}
            <div className="bg-zinc-700 text-white p-4">
                <div className="flex items-center justify-between text-xs uppercase mb-3 font-bold">
                    <span>RIAA Gold &amp; Platinum Database</span>
                    <span className="text-zinc-300">
                        {filteredCerts.length} Certified {filteredCerts.length === 1 ? 'Title' : 'Titles'}
                    </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 max-w-2xl mx-auto text-sm">
                    <div className="flex flex-wrap items-center gap-4">
                        <label className="flex items-center cursor-pointer">
                            <input
                                type="radio"
                                name="format"
                                checked={formatFilter === 'All'}
                                onChange={() => setFormatFilter('All')}
                                className="mr-1.5"
                            />
                            All Formats
                        </label>
                        <label className="flex items-center cursor-pointer">
                            <input
                                type="radio"
                                name="format"
                                checked={formatFilter === 'Albums/EPs'}
                                onChange={() => setFormatFilter('Albums/EPs')}
                                className="mr-1.5"
                            />
                            Albums/EPs
                        </label>
                        <label className="flex items-center cursor-pointer">
                            <input
                                type="radio"
                                name="format"
                                checked={formatFilter === 'Singles'}
                                onChange={() => setFormatFilter('Singles')}
                                className="mr-1.5"
                            />
                            Singles
                        </label>
                    </div>

                    <div className="flex items-center gap-3 border-l border-zinc-500 pl-4">
                        <label className="flex items-center cursor-pointer">
                            <input
                                type="radio"
                                name="scope"
                                checked={scopeFilter === 'All'}
                                onChange={() => setScopeFilter('All')}
                                className="mr-1.5"
                            />
                            All Artists
                        </label>
                        <label className="flex items-center cursor-pointer font-bold text-amber-300">
                            <input
                                type="radio"
                                name="scope"
                                checked={scopeFilter === 'My Artists'}
                                onChange={() => setScopeFilter('My Artists')}
                                className="mr-1.5"
                            />
                            My Artists
                        </label>
                    </div>
                </div>
            </div>

            <main className="max-w-3xl mx-auto p-4 space-y-6">
                {visibleCerts.length === 0 ? (
                    <p className="text-center text-zinc-500 my-8">No certifications found.</p>
                ) : (
                    <>
                        {visibleCerts.map((cert) => (
                            <CertItem key={cert.id} cert={cert} />
                        ))}
                        {filteredCerts.length > displayLimit && (
                            <div className="flex justify-center pb-6">
                                <button
                                    type="button"
                                    onClick={() => setDisplayLimit((prev) => prev + 60)}
                                    className="px-6 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors"
                                >
                                    Load More ({filteredCerts.length - displayLimit} Remaining)
                                </button>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default RiaaView;
