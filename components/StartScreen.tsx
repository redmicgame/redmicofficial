import React, { useState, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { useFirebase } from '../context/FirebaseContext';
import { storeUploadedImageInVault } from '../db/db';
import type { Artist, ArtistBirthDate, Group } from '../types';
import { MONTH_NAMES, getDaysInMonth, computeAgeOnGameDate } from '../utils/artistAgeUtils';

type Mode = 'solo' | 'group';

interface MemberState {
    name: string;
    legalName: string;
    birthMonth: number;
    birthDay: number;
    birthYear: number;
    birthYearInput: string;
    image: string | null;
}

const createDefaultMember = (startYear: number, index: number): MemberState => {
    const by = startYear - (18 + (index % 4));
    return {
        name: '',
        legalName: '',
        birthMonth: ((index * 3) % 12) + 1,
        birthDay: ((index * 7) % 27) + 1,
        birthYear: by,
        birthYearInput: String(by),
        image: null,
    };
};

const StartScreen: React.FC = () => {
    const { dispatch } = useGame();
    useFirebase();
    const currentCalendarYear = new Date().getFullYear();
    const maxStartYear = Math.max(2026, currentCalendarYear + 5);
    const [mode, setMode] = useState<Mode>('solo');
    
    // Solo state
    const [soloName, setSoloName] = useState('');
    const [soloLegalName, setSoloLegalName] = useState('');
    const [startYear, setStartYear] = useState(currentCalendarYear);
    const [startYearInput, setStartYearInput] = useState(String(currentCalendarYear));
    const [birthMonth, setBirthMonth] = useState<number>(1);
    const [birthDay, setBirthDay] = useState<number>(1);
    const [birthYear, setBirthYear] = useState<number>(currentCalendarYear - 18);
    const [birthYearInput, setBirthYearInput] = useState(String(currentCalendarYear - 18));
    const [birthYearTouched, setBirthYearTouched] = useState(false);
    const [soloCountry, setSoloCountry] = useState<string>('US');
    const [soloImage, setSoloImage] = useState<string | null>(null);
    const [soloFandomName, setSoloFandomName] = useState('');
    const [soloPronouns, setSoloPronouns] = useState<'he/him' | 'she/her' | 'they/them'>('they/them');
    const [difficulty, setDifficulty] = useState<'easy' | 'original' | 'normal' | 'hard' | 'extreme'>('normal');
    const [timeMode, setTimeMode] = useState<'weekly' | 'daily'>('weekly');
    
    // Group state
    const [groupName, setGroupName] = useState('');
    const [groupFandomName, setGroupFandomName] = useState('');
    const [groupImage, setGroupImage] = useState<string | null>(null);
    const [memberCount, setMemberCount] = useState(2);
    const [members, setMembers] = useState<MemberState[]>([
        createDefaultMember(currentCalendarYear, 0),
        createDefaultMember(currentCalendarYear, 1),
    ]);

    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const maxDaysInSoloMonth = getDaysInMonth(birthYear || startYear - 18, birthMonth);
    const clampedBirthDay = Math.min(birthDay, maxDaysInSoloMonth);
    const soloBirthDate: ArtistBirthDate = {
        year: birthYear,
        month: birthMonth,
        day: clampedBirthDay,
    };
    const startingAge = computeAgeOnGameDate(soloBirthDate, { year: startYear, week: 1, day: 1 });
    const yearTurningAge = startYear - birthYear;

    const applyStartYearUpdate = (nextYear: number) => {
        setStartYear(nextYear);
        if (!birthYearTouched) {
            const nextBirth = nextYear - 18;
            setBirthYear(nextBirth);
            setBirthYearInput(String(nextBirth));
        }
        setMembers(prev =>
            prev.map((m, i) => {
                if (m.birthYear >= nextYear - 15) {
                    const nextB = nextYear - (18 + (i % 4));
                    return { ...m, birthYear: nextB, birthYearInput: String(nextB) };
                }
                return m;
            })
        );
    };

    const handleStartYearChange = (rawVal: string) => {
        setStartYearInput(rawVal);
        const trimmed = rawVal.trim();
        if (!/^\d{4}$/.test(trimmed)) return;
        const parsed = parseInt(trimmed, 10);
        if (parsed >= 1980 && parsed <= maxStartYear) {
            applyStartYearUpdate(parsed);
        }
    };

    const handleStartYearBlur = () => {
        const parsed = parseInt(startYearInput.trim(), 10);
        const clamped = Number.isNaN(parsed)
            ? currentCalendarYear
            : Math.max(1980, Math.min(maxStartYear, parsed));
        setStartYearInput(String(clamped));
        applyStartYearUpdate(clamped);
    };

    const handleSoloBirthYearChange = (rawVal: string) => {
        setBirthYearTouched(true);
        setBirthYearInput(rawVal);
        const trimmed = rawVal.trim();
        if (!/^\d{4}$/.test(trimmed)) return;
        const parsed = parseInt(trimmed, 10);
        if (parsed >= 1940 && parsed <= startYear) {
            setBirthYear(parsed);
        }
    };

    const handleSoloBirthYearBlur = () => {
        const parsed = parseInt(birthYearInput.trim(), 10);
        const clamped = Number.isNaN(parsed)
            ? startYear - 18
            : Math.max(1940, Math.min(startYear - 16, parsed));
        setBirthYear(clamped);
        setBirthYearInput(String(clamped));
    };

    const handleMemberCountChange = (count: number) => {
        const newCount = Math.max(2, Math.min(6, count));
        setMemberCount(newCount);
        const newMembers = [...members];
        while (newMembers.length < newCount) {
            newMembers.push(createDefaultMember(startYear, newMembers.length));
        }
        setMembers(newMembers.slice(0, newCount));
    };

    const handleMemberChange = <K extends keyof MemberState>(index: number, field: K, value: MemberState[K]) => {
        const newMembers = [...members];
        const updated = { ...newMembers[index], [field]: value };
        const maxD = getDaysInMonth(updated.birthYear, updated.birthMonth);
        if (updated.birthDay > maxD) updated.birthDay = maxD;
        newMembers[index] = updated;
        setMembers(newMembers);
    };

    const handleMemberBirthYearChange = (index: number, rawVal: string) => {
        setMembers(prev => prev.map((m, idx) => {
            if (idx !== index) return m;
            const trimmed = rawVal.trim();
            const parsed = parseInt(trimmed, 10);
            const nextBirthYear = /^\d{4}$/.test(trimmed) && parsed >= 1940 && parsed <= startYear
                ? parsed
                : m.birthYear;
            const maxD = getDaysInMonth(nextBirthYear, m.birthMonth);
            return {
                ...m,
                birthYearInput: rawVal,
                birthYear: nextBirthYear,
                birthDay: Math.min(m.birthDay, maxD),
            };
        }));
    };

    const handleMemberBirthYearBlur = (index: number) => {
        setMembers(prev => prev.map((m, idx) => {
            if (idx !== index) return m;
            const parsed = parseInt(m.birthYearInput.trim(), 10);
            const clamped = Number.isNaN(parsed)
                ? startYear - 18
                : Math.max(1940, Math.min(startYear - 16, parsed));
            const maxD = getDaysInMonth(clamped, m.birthMonth);
            return {
                ...m,
                birthYear: clamped,
                birthYearInput: String(clamped),
                birthDay: Math.min(m.birthDay, maxD),
            };
        }));
    };

    const handleImageUpload = (setter: (value: string | null) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            storeUploadedImageInVault(file).then(setter).catch(() => {});
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const parsedStart = parseInt(startYearInput.trim(), 10);
        if (Number.isNaN(parsedStart) || parsedStart < 1980 || parsedStart > maxStartYear) {
            setError(`Start year must be between 1980 and ${maxStartYear}.`); return;
        }
        const effectiveStartYear = parsedStart;

        if (mode === 'solo') {
            if (!soloName.trim() || !soloImage || !soloFandomName.trim()) {
                setError('Artist name, image, and fandom name are required.'); return;
            }
            const parsedBirth = parseInt(birthYearInput.trim(), 10);
            if (Number.isNaN(parsedBirth) || parsedBirth < 1940 || parsedBirth > effectiveStartYear) {
                setError('Please enter a valid 4-digit birth year.'); return;
            }
            const effectiveBirthDate: ArtistBirthDate = {
                year: parsedBirth,
                month: birthMonth,
                day: Math.min(clampedBirthDay, getDaysInMonth(parsedBirth, birthMonth)),
            };
            const effectiveStartingAge = computeAgeOnGameDate(effectiveBirthDate, { year: effectiveStartYear, week: 1, day: 1 });
            if (effectiveStartingAge < 16) {
                setError(`Artist must be at least 16 years old when starting in ${effectiveStartYear} (currently ${effectiveStartingAge}).`); return;
            }
            const newArtist: Artist = {
                id: crypto.randomUUID(),
                name: soloName.trim(),
                legalName: soloLegalName.trim() || soloName.trim(),
                birthDate: effectiveBirthDate,
                debutYear: effectiveStartYear,
                age: effectiveStartingAge,
                country: soloCountry,
                image: soloImage,
                pronouns: soloPronouns,
                fandomName: soloFandomName.trim()
            };
            dispatch({ type: 'START_SOLO_GAME', payload: { artist: newArtist, startYear: effectiveStartYear, difficultyMode: difficulty, timeMode } });
        } else {
            if (!groupName.trim() || !groupImage || !groupFandomName.trim()) {
                setError('Group name, image, and fandom name are required.'); return;
            }
            if (members.some(m => !m.name.trim() || !m.image)) {
                setError('All group members must have a name and image.'); return;
            }
            const invalidMember = members.find(m => {
                const parsedMB = parseInt(m.birthYearInput.trim(), 10);
                if (Number.isNaN(parsedMB) || parsedMB < 1940) return true;
                const mAge = computeAgeOnGameDate({ year: parsedMB, month: m.birthMonth, day: m.birthDay }, { year: effectiveStartYear, week: 1, day: 1 });
                return mAge < 16;
            });
            if (invalidMember) {
                setError(`${invalidMember.name.trim() || 'Every member'} must be at least 16 years old at start year ${effectiveStartYear}.`); return;
            }

            const newGroup: Group = {
                id: crypto.randomUUID(),
                name: groupName.trim(),
                debutYear: effectiveStartYear,
                image: groupImage,
                fandomName: groupFandomName.trim(),
                members: members.map(m => {
                    const parsedMB = parseInt(m.birthYearInput.trim(), 10) || m.birthYear;
                    const memberBirth: ArtistBirthDate = {
                        year: parsedMB,
                        month: m.birthMonth,
                        day: Math.min(m.birthDay, getDaysInMonth(parsedMB, m.birthMonth)),
                    };
                    return {
                        id: crypto.randomUUID(),
                        name: m.name.trim(),
                        legalName: m.legalName.trim() || m.name.trim(),
                        birthDate: memberBirth,
                        debutYear: effectiveStartYear,
                        image: m.image!,
                        age: computeAgeOnGameDate(memberBirth, { year: effectiveStartYear, week: 1, day: 1 }),
                        country: Math.random() > 0.5 ? 'US' : 'UK',
                        pronouns: 'they/them',
                        fandomName: groupFandomName.trim()
                    };
                })
            };
            dispatch({ type: 'START_GROUP_GAME', payload: { group: newGroup, startYear: effectiveStartYear, difficultyMode: difficulty, timeMode } });
        }
    };

    const handleFileUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        setError('');
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }
    
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') {
                    throw new Error('Failed to read file content.');
                }
    
                const loadedState = JSON.parse(text);
                if (loadedState.careerMode && loadedState.artistsData) {
                    dispatch({ type: 'LOAD_GAME', payload: loadedState });
                } else {
                    throw new Error('Invalid save data structure.');
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
                console.error("Failed to import save data:", err);
                setError(`Invalid or corrupted save file. ${errorMessage}`);
            }
        };
        reader.onerror = () => {
             setError('Failed to read the save file.');
        }
        reader.readAsText(file);
    
        // Reset file input value to allow re-uploading the same file
        event.target.value = '';
    };


    return (
        <div className="min-h-[100dvh] bg-zinc-950 text-white flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden border border-zinc-800">
                <div className="flex bg-zinc-800">
                    <button type="button" onClick={() => setMode('solo')} className={`flex-1 py-4 font-bold text-sm transition-colors ${mode === 'solo' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:bg-zinc-700 hover:text-white'}`}>SOLO ARTIST</button>
                    <button type="button" onClick={() => setMode('group')} className={`flex-1 py-4 font-bold text-sm transition-colors ${mode === 'group' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:bg-zinc-700 hover:text-white'}`}>GROUP / BAND</button>
                </div>
                <div className="p-8">
                    <div className="flex justify-center mb-3">
                        <img
                            src="/assets/aistudio/IMG_2387_81f6ae9f.jpeg"
                            alt="Red Mic Logo"
                            className="w-20 h-20 rounded-2xl object-cover shadow-lg border border-zinc-800"
                        />
                    </div>
                    <h1 className="text-4xl font-black text-center text-red-500 mb-2 tracking-tighter">RED MIC</h1>
                    <p className="text-center text-zinc-400 mb-8 font-medium">Create your artist and start your career</p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'solo' ? (
                            <>
                            
                                <div className="flex justify-center">
                                    <label htmlFor="artist-image" className="cursor-pointer">
                                        <div className="w-32 h-32 rounded-full bg-zinc-700 border-2 border-dashed border-zinc-500 flex items-center justify-center hover:border-red-500 transition-colors">
                                            {soloImage ? (
                                                <img src={soloImage} alt="Artist" className="w-full h-full rounded-full object-cover" />
                                            ) : (
                                                <span className="text-zinc-400 text-sm text-center">Upload Image</span>
                                            )}
                                        </div>
                                    </label>
                                    <input id="artist-image" type="file" accept="image/*" className="hidden" onChange={handleImageUpload(setSoloImage)} />
                                </div>
                                <div>
                                    <label htmlFor="artist-name" className="block text-sm font-medium text-zinc-300">Artist Name</label>
                                    <input type="text" id="artist-name" value={soloName} onChange={e => setSoloName(e.target.value)} placeholder="Stage name (e.g. Johnny)" className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3"/>
                                </div>
                                <div>
                                    <label htmlFor="legal-name" className="block text-sm font-medium text-zinc-300">Legal Name</label>
                                    <input type="text" id="legal-name" value={soloLegalName} onChange={e => setSoloLegalName(e.target.value)} placeholder="e.g. John Doe" className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3"/>
                                </div>
                                <div>
                                    <label htmlFor="fandom-name" className="block text-sm font-medium text-zinc-300">Fandom Name</label>
                                    <input type="text" id="fandom-name" value={soloFandomName} onChange={e => setSoloFandomName(e.target.value)} placeholder="e.g. Swiftees, The Hyve" className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-300 mb-1">Birthday</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <select
                                            aria-label="Birth Month"
                                            value={birthMonth}
                                            onChange={e => setBirthMonth(parseInt(e.target.value, 10))}
                                            className="block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-2"
                                        >
                                            {MONTH_NAMES.map((m, idx) => (
                                                <option key={m} value={idx + 1}>{m}</option>
                                            ))}
                                        </select>
                                        <select
                                            aria-label="Birth Day"
                                            value={clampedBirthDay}
                                            onChange={e => setBirthDay(parseInt(e.target.value, 10))}
                                            className="block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-2"
                                        >
                                            {Array.from({ length: maxDaysInSoloMonth }, (_, i) => i + 1).map(d => (
                                                <option key={d} value={d}>{d}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="number"
                                            aria-label="Birth Year"
                                            min={1940}
                                            max={startYear - 16}
                                            value={birthYearInput}
                                            onChange={e => handleSoloBirthYearChange(e.target.value)}
                                            onBlur={handleSoloBirthYearBlur}
                                            className="block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3"
                                        />
                                    </div>
                                    <p className={`text-xs mt-1 ${startingAge < 16 ? 'text-red-400' : 'text-zinc-400'}`}>
                                        {startingAge < 16
                                            ? `Starting age (${startingAge}) must be at least 16 in ${startYear}.`
                                            : birthMonth === 1 && clampedBirthDay === 1
                                                ? `Starting age: ${startingAge} years old (ages up every Jan 1)`
                                                : `Starting age: ${startingAge} — turns ${yearTurningAge} on ${MONTH_NAMES[birthMonth - 1]} ${clampedBirthDay}, ${startYear}`}
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="pronouns" className="block text-sm font-medium text-zinc-300">Pronouns</label>
                                        <select id="pronouns" value={soloPronouns} onChange={e => setSoloPronouns(e.target.value as any)} className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3">
                                            <option>they/them</option>
                                            <option>she/her</option>
                                            <option>he/him</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="country" className="block text-sm font-medium text-zinc-300">Country</label>
                                        <select id="country" value={soloCountry} onChange={e => setSoloCountry(e.target.value as any)} className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3">
                                            <option value="US">US</option>
                                            <option value="UK">UK</option>
                                            <option value="Canada">Canada</option>
                                            <option value="Latin America">Latin America</option>
                                            <option value="Asia">Asia</option>
                                            <option value="Africa">Africa</option>
                                        </select>
                                    </div>
                                </div>
                            
                            </>
                        ) : (
                            <>
                            
                                <div className="flex justify-center">
                                    <label htmlFor="group-image" className="cursor-pointer">
                                        <div className="w-32 h-32 rounded-lg bg-zinc-700 border-2 border-dashed border-zinc-500 flex items-center justify-center hover:border-red-500 transition-colors">
                                            {groupImage ? (
                                                <img src={groupImage} alt="Group" className="w-full h-full rounded-lg object-cover" />
                                            ) : (
                                                <span className="text-zinc-400 text-sm text-center">Upload Group Image</span>
                                            )}
                                        </div>
                                    </label>
                                    <input id="group-image" type="file" accept="image/*" className="hidden" onChange={handleImageUpload(setGroupImage)} />
                                </div>
                                <div>
                                    <label htmlFor="group-name" className="block text-sm font-medium text-zinc-300">Group Name</label>
                                    <input type="text" id="group-name" value={groupName} onChange={e => setGroupName(e.target.value)} className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3"/>
                                </div>
                                <div>
                                    <label htmlFor="group-fandom-name" className="block text-sm font-medium text-zinc-300">Fandom Name</label>
                                    <input type="text" id="group-fandom-name" value={groupFandomName} onChange={e => setGroupFandomName(e.target.value)} placeholder="e.g. The Army, Directioners" className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-300">Members</label>
                                    <div className="mt-1 grid grid-cols-5 gap-2">
                                        {[2, 3, 4, 5, 6].map(count => (
                                            <button type="button" key={count} onClick={() => handleMemberCountChange(count)} className={`py-2 rounded-lg font-bold text-sm transition-colors ${memberCount === count ? 'bg-red-600' : 'bg-zinc-700 hover:bg-zinc-600'}`}>{count}</button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                    {members.map((member, index) => {
                                        const maxD = getDaysInMonth(member.birthYear, member.birthMonth);
                                        return (
                                            <div key={index} className="bg-zinc-800/70 border border-zinc-700/60 rounded-lg p-2.5 space-y-2">
                                                <div className="flex items-center gap-3">
                                                    <label htmlFor={`member-image-${index}`} className="cursor-pointer">
                                                        <div className="w-12 h-12 rounded-full bg-zinc-700 border-2 border-dashed border-zinc-600 flex items-center justify-center hover:border-red-500 transition-colors flex-shrink-0">
                                                            {member.image ? (
                                                                <img src={member.image} alt={`Member ${index + 1}`} className="w-full h-full rounded-full object-cover" />
                                                            ) : <span className="text-zinc-400 text-[10px] text-center">Img</span>}
                                                        </div>
                                                    </label>
                                                    <input id={`member-image-${index}`} type="file" accept="image/*" className="hidden" onChange={handleImageUpload((val) => handleMemberChange(index, 'image', val))} />
                                                    <div className="flex-1 space-y-1.5">
                                                        <input type="text" placeholder={`Member ${index + 1} Stage Name`} value={member.name} onChange={e => handleMemberChange(index, 'name', e.target.value)} className="block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-xs h-8 px-2.5"/>
                                                        <input type="text" placeholder={`Legal Name (optional)`} value={member.legalName} onChange={e => handleMemberChange(index, 'legalName', e.target.value)} className="block w-full bg-zinc-700/70 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-xs h-8 px-2.5"/>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    <select
                                                        value={member.birthMonth}
                                                        onChange={e => handleMemberChange(index, 'birthMonth', parseInt(e.target.value, 10))}
                                                        className="bg-zinc-700 border-zinc-600 rounded text-xs h-8 px-1.5"
                                                    >
                                                        {MONTH_NAMES.map((m, mi) => (
                                                            <option key={m} value={mi + 1}>{m.slice(0, 3)}</option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        value={Math.min(member.birthDay, maxD)}
                                                        onChange={e => handleMemberChange(index, 'birthDay', parseInt(e.target.value, 10))}
                                                        className="bg-zinc-700 border-zinc-600 rounded text-xs h-8 px-1.5"
                                                    >
                                                        {Array.from({ length: maxD }, (_, di) => di + 1).map(d => (
                                                            <option key={d} value={d}>{d}</option>
                                                        ))}
                                                    </select>
                                                    <input
                                                        type="number"
                                                        min={1940}
                                                        max={startYear - 16}
                                                        value={member.birthYearInput}
                                                        onChange={e => handleMemberBirthYearChange(index, e.target.value)}
                                                        onBlur={() => handleMemberBirthYearBlur(index)}
                                                        className="bg-zinc-700 border-zinc-600 rounded text-xs h-8 px-2"
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            
                            </>
                        )}
                        <div>
                             <label htmlFor="start-year" className="block text-sm font-medium text-zinc-300">Start Year</label>
                             <input type="number" id="start-year" min="1980" max={maxStartYear} value={startYearInput} onChange={e => handleStartYearChange(e.target.value)} onBlur={handleStartYearBlur} className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3"/>
                        </div>
                        <div className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-700/50">
                            <p className="text-xs text-zinc-400 font-semibold mb-1">
                                {startYear < 2003 ? '💿 The Physical Era' : startYear < 2013 ? '📱 The Digital Era' : startYear < 2020 ? '🎧 The Streaming Era' : '🚀 The Modern Era'}
                            </p>
                            <p className="text-[10px] text-zinc-500 leading-tight">
                                {startYear < 2003 ? 'Physical sales dominate the charts. No digital or streaming platforms exist.' : 
                                 startYear < 2006 ? 'Physical sales are strong, but digital downloads (uTunes) are beginning to rise. No streaming.' :
                                 startYear < 2010 ? 'Digital downloads are booming. Social media (Y) is emerging.' :
                                 startYear < 2013 ? 'Digital and physical sales remain, but streaming is on the horizon. IG is available.' :
                                 startYear < 2018 ? 'Streaming takes over as the primary way people consume music. Physical sales plummet.' :
                                 'Streaming dominates everything. TocTic is the main driver of viral hits. Physical sales are for collectors.'}
                            </p>
                        </div>
                        <div>
                             <label htmlFor="difficulty" className="block text-sm font-medium text-zinc-300">Difficulty</label>
                             <select id="difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value as any)} className="mt-1 block w-full bg-zinc-700 border-zinc-600 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm h-10 px-3">
                                  <option value="easy">Easy</option>
                                  <option value="original">Original</option>
                                  <option value="normal">Normal</option>
                                  <option value="hard">Hard</option>
                                  <option value="extreme">Extreme</option>
                             </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Game Pacing Mode</label>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setTimeMode('weekly')}
                                    className={`p-3 rounded-lg border text-left transition-all ${
                                        timeMode === 'weekly'
                                            ? 'bg-red-950/50 border-red-500 ring-1 ring-red-500 text-white'
                                            : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750 hover:text-zinc-200'
                                    }`}
                                >
                                    <div className="font-bold text-sm text-white flex items-center gap-1.5">
                                        <span>📅</span> Weekly
                                    </div>
                                    <p className="text-[11px] text-zinc-400 mt-1 leading-tight">
                                        Standard pace (1 turn = 1 week). Best for fast, long multi-year runs.
                                    </p>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTimeMode('daily')}
                                    className={`p-3 rounded-lg border text-left transition-all ${
                                        timeMode === 'daily'
                                            ? 'bg-red-950/50 border-red-500 ring-1 ring-red-500 text-white'
                                            : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750 hover:text-zinc-200'
                                    }`}
                                >
                                    <div className="font-bold text-sm text-white flex items-center gap-1.5">
                                        <span>☀️</span> Day by Day
                                    </div>
                                    <p className="text-[11px] text-zinc-400 mt-1 leading-tight">
                                        Detailed daily pace (1 turn = 1 day, 7 days/week). Track daily streams & events.
                                    </p>
                                </button>
                            </div>
                        </div>

                        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                        <button type="submit" className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-red-600/20">
                            START CAREER
                        </button>
                    </form>
                    <div className="mt-4 text-center">
                         <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileImport}
                            className="hidden"
                            accept=".json,application/json"
                        />
                        <button onClick={handleFileUploadClick} className="text-sm text-zinc-400 hover:text-white hover:underline">
                            Upload Save File (.json)
                        </button>
                                    </div>
            </div>
        </div>
            </div>
);
};

export default StartScreen;