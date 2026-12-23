import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { fetchAiStanTwitterPosts, StanTwitterMode } from '../utils/aiStanTwitter';

const MODES: Array<{ id: StanTwitterMode; label: string }> = [
    { id: 'timeline', label: 'Mix' },
    { id: 'drama', label: 'Drama' },
    { id: 'release', label: 'Release' },
    { id: 'chart', label: 'Charts' },
];

export const AiStanTwitterControls: React.FC = () => {
    const { gameState, activeArtist, activeArtistData, dispatch } = useGame();
    const [mode, setMode] = useState<StanTwitterMode>('timeline');
    const [loading, setLoading] = useState(false);
    const [statusMsg, setStatusMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    if (!activeArtist || !activeArtistData) return null;

    const isEnabled = Boolean(gameState.aiYPostsEnabled ?? !gameState.offlineMode);

    const handleToggle = () => {
        dispatch({ type: 'TOGGLE_AI_Y_POSTS', payload: { enabled: !isEnabled } });
        setStatusMsg(null);
        setErrorMsg(null);
    };

    const handleGenerate = async () => {
        setLoading(true);
        setErrorMsg(null);
        setStatusMsg(null);
        try {
            if (!isEnabled) {
                dispatch({ type: 'TOGGLE_AI_Y_POSTS', payload: { enabled: true } });
            }
            const result = await fetchAiStanTwitterPosts({
                artistName: activeArtist.name,
                artistData: activeArtistData,
                date: gameState.date,
                npcs: gameState.npcs,
                hot100: gameState.billboardHot100 || [],
                mode,
            });
            dispatch({
                type: 'ADD_AI_X_POSTS',
                payload: {
                    posts: result.posts,
                    users: result.users,
                    refreshKey: `${gameState.date.year}_W${gameState.date.week}`,
                },
            });
            setStatusMsg(`Added ${result.posts.length} realistic stan Twitter posts to Y.`);
        } catch (err: any) {
            setErrorMsg(err?.message || 'Failed to generate AI Stan Twitter posts.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="rm-bubble-card p-5 space-y-4 border border-sky-400/30">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                        <span>AI Stan Twitter (Y)</span>
                    </h2>
                    <p className="text-xs font-semibold text-rose-100/70 mt-0.5">
                        Auto-generates realistic stan culture posts, shade, memes, chart nerd takes, and Pop Base updates on Y.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleToggle}
                    aria-label="Toggle AI Stan Twitter Posts"
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                        isEnabled ? 'bg-sky-500' : 'bg-zinc-700'
                    }`}
                >
                    <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                            isEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                    />
                </button>
            </div>

            <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-rose-100/75">Status</span>
                <span className={isEnabled ? 'text-emerald-300' : 'text-zinc-400'}>
                    {isEnabled ? 'Enabled — refreshes weekly on Y' : 'Off — using realistic built-in posts'}
                </span>
            </div>

            <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-100/60 mb-1.5">
                    Timeline Vibe
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                    {MODES.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => setMode(m.id)}
                            className={`py-2 rounded-xl text-xs font-extrabold transition-colors ${
                                mode === m.id
                                    ? 'bg-sky-500 text-white'
                                    : 'bg-white/10 text-rose-100/80 hover:bg-white/15'
                            }`}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={loading}
                    className="rm-bubble-btn flex-1 bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-black py-2.5 text-sm min-h-[44px] disabled:opacity-60"
                >
                    {loading ? 'Generating Stan Posts...' : 'Generate Stan Y Posts Now'}
                </button>
                <button
                    type="button"
                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'x' })}
                    className="rm-bubble-btn-soft px-4 bg-[#2e1627] text-rose-100 font-extrabold text-xs min-h-[44px]"
                >
                    Open Y
                </button>
            </div>

            {statusMsg && (
                <p className="text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                    {statusMsg}
                </p>
            )}
            {errorMsg && (
                <p className="text-xs font-bold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                    {errorMsg}
                </p>
            )}
        </div>
    );
};
