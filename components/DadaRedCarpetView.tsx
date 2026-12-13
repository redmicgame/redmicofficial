import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import CameraIcon from './icons/CameraIcon';
import DadaAwardIcon from './icons/DadaAwardIcon';

const DadaRedCarpetView: React.FC = () => {
    const { gameState, dispatch } = useGame();
    const { activeDadaRedCarpetOffer } = gameState;
    const [lookUrl, setLookUrl] = useState<string | null>(null);

    if (!activeDadaRedCarpetOffer) return null;

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const url = await storeUploadedImageInVault(e.target.files[0], {
                maxWidth: 768,
                maxHeight: 768,
            });
            setLookUrl(url);
        }
    };

    const handleAttend = () => {
        if (lookUrl) {
            dispatch({
                type: 'ACCEPT_DADA_RED_CARPET',
                payload: { emailId: activeDadaRedCarpetOffer.emailId, lookUrl },
            });
        }
    };

    return (
        <div className="h-full w-full bg-zinc-950 text-white flex flex-col overflow-y-auto">
            <header className="p-4 flex items-center gap-4 sticky top-0 bg-gradient-to-r from-fuchsia-950 via-zinc-900 to-purple-950 backdrop-blur-md z-20 border-b border-fuchsia-700/40 shrink-0">
                <button
                    type="button"
                    onClick={() =>
                        dispatch({
                            type: 'DECLINE_DADA_RED_CARPET',
                            payload: { emailId: activeDadaRedCarpetOffer.emailId },
                        })
                    }
                    className="p-2 rounded-full hover:bg-white/10 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-2">
                    <DadaAwardIcon className="w-6 h-6 text-amber-300" />
                    <h1 className="text-xl font-bold">DADA Awards Red Carpet</h1>
                </div>
            </header>

            <main className="flex-grow p-4 md:p-6 flex flex-col items-center text-center space-y-5 max-w-md mx-auto w-full pb-28 pt-4">
                <div className="p-3 bg-fuchsia-600/20 border border-fuchsia-500/30 rounded-2xl shrink-0">
                    <DadaAwardIcon className="w-10 h-10 text-amber-300" />
                </div>

                <div>
                    <h2 className="text-2xl font-black">Upload Your DADA Look</h2>
                    <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                        @DADAawards and Pop Base photographers are ready for your red carpet arrival.
                    </p>
                </div>

                <label htmlFor="dada-look-upload" className="cursor-pointer w-full">
                    <div className="w-full aspect-square rounded-2xl bg-zinc-900 border-2 border-dashed border-zinc-700 flex items-center justify-center hover:border-fuchsia-400 transition-all overflow-hidden">
                        {lookUrl ? (
                            <img
                                src={lookUrl}
                                alt="DADA Red Carpet Look"
                                className="w-full h-full object-cover rounded-2xl"
                            />
                        ) : (
                            <div className="text-zinc-400 p-6 space-y-2">
                                <div className="p-3 bg-zinc-800 rounded-full w-fit mx-auto">
                                    <CameraIcon className="w-8 h-8 text-zinc-300" />
                                </div>
                                <p className="font-semibold text-sm text-zinc-200">Tap to upload outfit photo</p>
                                <p className="text-xs text-zinc-500">Supports PNG, JPG, WEBP</p>
                            </div>
                        )}
                    </div>
                </label>
                <input
                    id="dada-look-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                />

                <button
                    type="button"
                    onClick={handleAttend}
                    disabled={!lookUrl}
                    className="w-full h-12 bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm"
                >
                    Walk Red Carpet &amp; Post Look
                </button>
            </main>
        </div>
    );
};

export default DadaRedCarpetView;
