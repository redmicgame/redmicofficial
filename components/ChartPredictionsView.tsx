import React, { useMemo } from 'react';
import { useGame, formatNumber, DEFAULT_SPOTIFY_PLAYLISTS } from '../context/GameContext';
import { getBillboardFormula } from '../utils/eraUtils';
import { predictNextHot100 } from '../utils/hot100Predictions';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import ChartBarIcon from './icons/ChartBarIcon';

export const ChartPredictionsView: React.FC = () => {
    const { gameState, dispatch, activeArtistData } = useGame();
    
    // Simulate accurate Hot 100 prediction matching PROGRESS_WEEK formula
    const predictions = useMemo(() => {
        return predictNextHot100(gameState, {
            defaultSpotifyPlaylists: DEFAULT_SPOTIFY_PLAYLISTS,
            limit: 60,
        });
    }, [gameState]);

    if (!activeArtistData) return null;

    if (!activeArtistData.chartPredictionsSubscription) {
        return (
            <div className="h-full w-full bg-zinc-900 text-white flex flex-col items-center justify-center p-8">
                <header className="absolute top-0 left-0 w-full p-4 flex items-center gap-4">
                    <button onClick={() => dispatch({type: 'CHANGE_VIEW', payload: 'catalog'})} className="p-2 rounded-full hover:bg-white/10">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold">Talk of the Charts</h1>
                </header>
                <div className="bg-fuchsia-900/30 p-8 rounded-xl border border-fuchsia-500/50 max-w-sm text-center">
                    <ChartBarIcon className="w-16 h-16 text-fuchsia-400 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2 text-fuchsia-200">Early Heat 100 Predictions</h2>
                    <p className="text-zinc-300 mb-6 text-sm">Subscribe to see early predictions of the Heat 100 top 60, updating dynamically based on current trajectory.</p>
                    <button 
                        onClick={() => dispatch({ type: 'SUBSCRIBE_CHART_PREDICTIONS', payload: { cost: 1000 } })}
                        className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold py-3 rounded-xl transition-colors"
                    >
                        Subscribe for $1,000 / week
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full w-full bg-gradient-to-b from-[#d99aff] via-fuchsia-200 to-indigo-600 overflow-y-auto text-black">
            <header className="p-4 flex items-center gap-4 sticky top-0 bg-white/20 backdrop-blur-md z-10 border-b border-white/20">
                <button onClick={() => dispatch({type: 'CHANGE_VIEW', payload: 'catalog'})} className="p-2 rounded-full hover:bg-black/10">
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-2">
                    <div className="bg-black text-fuchsia-400 rounded-full w-6 h-6 flex items-center justify-center -rotate-90">
                        <ArrowLeftIcon className="w-4 h-4" />
                    </div>
                    <h1 className="text-xl font-bold text-black tracking-tight">@talkofthecharts</h1>
                </div>
            </header>
            
            <div className="p-4 space-y-6 max-w-4xl mx-auto pb-20">
                <div className="text-center mt-2 mb-6">
                    <h2 className="text-3xl font-black tracking-tight drop-shadow-md">Early Heat 100 Predictions</h2>
                    <p className="text-base font-medium opacity-80 uppercase mt-1">Week {gameState.date.week}, {gameState.date.year} chart</p>
                    {(() => {
                        const currentFormula = getBillboardFormula(gameState.date.year);
                        return (
                            <div className="inline-flex flex-wrap items-center justify-center gap-2 mt-3 px-3 py-1 bg-black/80 text-white rounded-full text-xs font-medium backdrop-blur shadow-sm border border-white/20">
                                <span className="bg-[#12FF80] text-black font-black px-2 py-0.5 rounded-full text-[10px] tracking-wider uppercase">{currentFormula.decade} Formula</span>
                                {currentFormula.streaming > 0 && <span>Streams: <strong className="text-[#12FF80]">{Math.round(currentFormula.streaming * 100)}%</strong></span>}
                                <span>Airplay: <strong className="text-cyan-300">{Math.round(currentFormula.radio * 100)}%</strong></span>
                                {currentFormula.digital > 0 && <span>Digital: <strong className="text-yellow-300">{Math.round(currentFormula.digital * 100)}%</strong></span>}
                                {currentFormula.physical > 0 && <span>Physical: <strong className="text-purple-300">{Math.round(currentFormula.physical * 100)}%</strong></span>}
                            </div>
                        );
                    })()}
                </div>

                <div className="bg-white/95 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-3xl border border-white/40">
                    <table className="w-full text-sm text-left font-medium p-2 block sm:table overflow-x-auto">
                        <thead className="text-xs uppercase tracking-wider text-black border-b-2 border-black">
                            <tr>
                                <th className="py-3 px-2 text-center w-8">Rank</th>
                                <th className="py-3 px-2 text-center w-10">+/-</th>
                                <th className="py-3 px-2 text-left">Song</th>
                                <th className="py-3 px-2 text-right">Sales</th>
                                <th className="py-3 px-2 text-right">Streams</th>
                                <th className="py-3 px-2 text-right">Radio</th>
                            </tr>
                        </thead>
                        <tbody>
                            {predictions.map((p) => {
                                const rank = p.rank;
                                const lastRank = p.lastRank;
                                let diffStr: React.ReactNode = <span className="text-black font-bold">=</span>;
                                let diffColor = 'bg-transparent';
                                if (lastRank === null) {
                                    diffStr = (
                                        <span className="text-zinc-500 font-bold">
                                            {p.previousWeeksOnChart > 0 ? 'RE' : 'NEW'}
                                        </span>
                                    );
                                    diffColor = 'bg-zinc-100/50';
                                } else if (rank < lastRank) {
                                    const jump = lastRank - rank;
                                    diffStr = <span className="text-green-600 font-bold">+{jump}</span>;
                                    if (jump >= 20) diffColor = 'bg-green-400/50';
                                    else if (jump >= 10) diffColor = 'bg-green-300/40';
                                    else diffColor = 'bg-green-200/30';
                                } else if (rank > lastRank) {
                                    const drop = rank - lastRank;
                                    diffStr = <span className="text-red-500 font-bold">-{drop}</span>;
                                    if (drop >= 20) diffColor = 'bg-red-400/50';
                                    else if (drop >= 10) diffColor = 'bg-red-300/40';
                                    else diffColor = 'bg-red-200/30';
                                }

                                return (
                                    <tr key={p.uniqueId} className={`border-b border-zinc-200/50 ${diffColor}`}>
                                        <td className="py-2 px-2 text-center font-bold text-zinc-900">{rank}</td>
                                        <td className="py-2 px-2 text-center text-xs">{diffStr}</td>
                                        <td className="py-2 px-2">
                                            <div className="flex items-center gap-3">
                                                <img src={p.coverArt} className="w-10 h-10 object-cover shadow-sm grayscale-[0.2]" />
                                                <div className="flex flex-col">
                                                    <span className={`font-extrabold leading-tight truncate max-w-[140px] sm:max-w-[200px] ${p.isPlayerSong ? 'text-red-600' : 'text-black'}`}>{p.title}</span>
                                                    <span className="text-xs text-zinc-600">{p.artist}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-2 px-2 text-right font-semibold text-zinc-800 bg-yellow-100/40">{formatNumber(Math.floor(p.sales))}</td>
                                        <td className="py-2 px-2 text-right font-semibold text-zinc-800 bg-green-100/40">{formatNumber(Math.floor(p.weeklyStreams))}</td>
                                        <td className="py-2 px-2 text-right font-semibold text-zinc-800 bg-blue-100/40">{formatNumber(Math.floor(p.radioImpressions))}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <div className="p-4 text-center text-white bg-[#8651c6] font-bold tracking-widest uppercase text-xs">
                        Top 60 available to subscribers
                    </div>
                </div>
            </div>
        </div>
    );
};
