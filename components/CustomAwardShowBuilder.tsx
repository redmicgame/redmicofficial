import React, { useState } from 'react';
import { useGame } from '../context/GameContext';

export const CustomAwardShowBuilder: React.FC = () => {
    const { gameState: state, dispatch } = useGame();

    const existing = state.customAwardShow;

    const [name, setName] = useState(existing?.name || '');
    const [submissionWeek, setSubmissionWeek] = useState(existing?.submissionWeek || 5);
    const [nominationWeek, setNominationWeek] = useState(existing?.nominationWeek || 8);
    const [ceremonyWeek, setCeremonyWeek] = useState(existing?.ceremonyWeek || 10);
    const [categories, setCategories] = useState<any[]>(existing?.categories || []);

    const handleSave = () => {
        if (!name.trim()) return alert("Needs a name");
        if (categories.length === 0) return alert("Add at least one category");

        dispatch({
            type: 'CREATE_CUSTOM_AWARD_SHOW',
            payload: {
                customAwardShow: {
                    name,
                    submissionWeek,
                    nominationWeek,
                    ceremonyWeek,
                    categories
                }
            }
        });
        alert("Custom award show configured! Submissions will happen on week " + submissionWeek);
    };

    const addCategory = () => {
        setCategories([...categories, { id: Math.random().toString(), name: 'New Category', eligibility: 'song', genreFilter: '' }]);
    };

    const updateCategory = (id: string, field: string, value: string) => {
        setCategories(categories.map(c => c.id === id ? { ...c, [field]: value } : c));
    };

    const removeCategory = (id: string) => {
        setCategories(categories.filter(c => c.id !== id));
    };

    const setWinner = (categoryId: string, nomineeItemId: string) => {
        if (!state.customAwardNominations) return;
        const updated = state.customAwardNominations.map(cat => {
            if (cat.categoryId === categoryId) {
                return {
                    ...cat,
                    nominees: cat.nominees.map(n => ({
                        ...n,
                        isWinner: n.itemId === nomineeItemId
                    }))
                };
            }
            return cat;
        });
        dispatch({ type: 'JUDGE_CUSTOM_AWARDS', payload: { nominations: updated } });
    };

    return (
        <div className="rm-bubble-card p-5 space-y-4">
            <div>
                <h2 className="text-lg font-black text-rose-300">Custom Award Show Builder</h2>
                <p className="text-sm font-semibold text-rose-100/70">Create your own award show, define the categories, and choose the winners when the time comes.</p>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-rose-200/75 block">Award Show Name</label>
                <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="rm-bubble-input w-full px-3.5 py-2.5 text-sm font-bold text-white placeholder-rose-200/35"
                    placeholder="e.g. The Global Music Awards"
                />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
                <div>
                    <label className="text-xs font-extrabold text-rose-200/75 block mb-1">Submission Wk</label>
                    <input
                        type="number"
                        min="1"
                        max="52"
                        value={submissionWeek || ''}
                        onChange={e => setSubmissionWeek(parseInt(e.target.value) || 0)}
                        className="rm-bubble-input w-full px-3 py-2 text-sm font-bold text-white text-center"
                    />
                </div>
                <div>
                    <label className="text-xs font-extrabold text-rose-200/75 block mb-1">Nomination Wk</label>
                    <input
                        type="number"
                        min="1"
                        max="52"
                        value={nominationWeek || ''}
                        onChange={e => setNominationWeek(parseInt(e.target.value) || 0)}
                        className="rm-bubble-input w-full px-3 py-2 text-sm font-bold text-white text-center"
                    />
                </div>
                <div>
                    <label className="text-xs font-extrabold text-rose-200/75 block mb-1">Ceremony Wk</label>
                    <input
                        type="number"
                        min="1"
                        max="52"
                        value={ceremonyWeek || ''}
                        onChange={e => setCeremonyWeek(parseInt(e.target.value) || 0)}
                        className="rm-bubble-input w-full px-3 py-2 text-sm font-bold text-white text-center"
                    />
                </div>
            </div>

            <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-white">Categories</h3>
                    <button
                        onClick={addCategory}
                        className="rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-rose-100 px-3.5 py-1.5 text-xs font-extrabold"
                    >
                        + Add
                    </button>
                </div>
                {categories.map((cat) => (
                    <div key={cat.id} className="rm-bubble-subcard p-3.5 space-y-2.5 relative">
                        <button
                            onClick={() => removeCategory(cat.id)}
                            className="absolute top-2.5 right-3 text-rose-200/50 hover:text-rose-300 font-bold text-sm"
                            aria-label="Remove category"
                        >
                            ✕
                        </button>
                        <input
                            type="text"
                            value={cat.name}
                            onChange={e => updateCategory(cat.id, 'name', e.target.value)}
                            className="rm-bubble-input w-full px-3 py-2 text-sm font-bold text-white pr-8"
                            placeholder="Category Name"
                        />
                        <div className="flex gap-2">
                            <select
                                value={cat.eligibility}
                                onChange={e => updateCategory(cat.id, 'eligibility', e.target.value)}
                                className="rm-bubble-input flex-1 px-3 py-2 text-xs sm:text-sm font-bold text-white"
                            >
                                <option value="song">Song / Single</option>
                                <option value="album">Album / EP</option>
                                <option value="artist">Artist</option>
                            </select>
                            <input
                                type="text"
                                value={cat.genreFilter || ''}
                                onChange={e => updateCategory(cat.id, 'genreFilter', e.target.value)}
                                className="rm-bubble-input flex-1 px-3 py-2 text-xs sm:text-sm font-bold text-white placeholder-rose-200/35"
                                placeholder="Genre Filter (Optional)"
                            />
                        </div>
                    </div>
                ))}
            </div>

            <button
                onClick={handleSave}
                className="rm-bubble-btn w-full bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black py-3 text-sm mt-2"
            >
                {existing ? 'Update Award Show' : 'Create Award Show'}
            </button>

            {existing && (
                <div className="mt-1 text-xs font-semibold text-rose-200/60 text-center">
                    (Your award show is currently active and running in the background)
                </div>
            )}

            {state.customAwardNominations && (
                <div className="mt-4 space-y-3">
                    <h3 className="font-black text-rose-300">Pick Winners (Week {existing?.ceremonyWeek})</h3>
                    {state.customAwardNominations.map(catNom => {
                        const cat = existing?.categories.find(c => c.id === catNom.categoryId);
                        if (!cat) return null;
                        return (
                            <div key={catNom.categoryId} className="rm-bubble-subcard p-3.5 space-y-2">
                                <h4 className="font-extrabold text-white">{cat.name}</h4>
                                <div className="space-y-2">
                                    {catNom.nominees.map(nom => (
                                        <div key={nom.itemId} className="flex items-center justify-between text-sm gap-2">
                                            <span className="font-semibold text-rose-100 truncate">{nom.itemName} - {nom.artistName}</span>
                                            <button
                                                onClick={() => setWinner(catNom.categoryId, nom.itemId)}
                                                className={`px-3.5 py-1 text-xs font-black shrink-0 ${
                                                    nom.isWinner
                                                        ? 'rm-bubble-btn bg-amber-400 text-zinc-950'
                                                        : 'rm-bubble-btn-soft bg-[#33192c] hover:bg-[#422139] text-rose-100'
                                                }`}
                                            >
                                                {nom.isWinner ? 'WINNER' : 'Pick'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
