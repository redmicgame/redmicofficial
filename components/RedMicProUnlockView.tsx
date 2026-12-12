import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import StarIcon from './icons/StarIcon';
import { RedMicProCodeModal } from './RedMicProCodeModal';

const RedMicProUnlockView: React.FC = () => {
    const { dispatch, activeArtistData } = useGame();
    const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    if (!activeArtistData) return null;

    const faqs = [
        {
            question: "When is RED MIC+ launching?",
            answer: "Late December to January"
        },
        {
            question: "How much is RED MIC+ ?",
            answer: "$8.99USD monthly"
        },
        {
            question: "What’s different from Pro",
            answer: "Nothing! Still the same features"
        }
    ];

    return (
        <>
            <div className="rm-bubbly-ui h-full w-full overflow-y-auto relative bg-gradient-to-b from-[#1f0e1a] via-[#150a13] to-[#0f080e] text-white">
                {/* Ambient Bubbly Glows */}
                <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
                    <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-rose-500/15 blur-3xl" />
                    <div className="absolute top-1/3 -left-20 w-64 h-64 rounded-full bg-pink-500/10 blur-3xl" />
                    <div className="absolute bottom-0 right-1/4 w-80 h-60 rounded-full bg-rose-400/10 blur-3xl" />
                </div>

                <header className="relative z-10 px-4 py-3.5 flex items-center justify-between sticky top-0 bg-[#1a0b15]/85 backdrop-blur-xl border-b-2 border-rose-300/10">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'game' })}
                            className="rm-bubble-btn-soft w-11 h-11 bg-[#2c1626] hover:bg-[#3a1d32] border-2 border-white/10 flex items-center justify-center text-rose-100"
                            aria-label="Back to game"
                        >
                            <ArrowLeftIcon className="w-5 h-5" />
                        </button>
                        <div className="flex items-center gap-2">
                            <span className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                RED MIC<span className="text-rose-400">+</span>
                            </span>
                        </div>
                    </div>
                    <span className="text-xs font-bold text-rose-200/70 tracking-wide">
                        Pro Disabled
                    </span>
                </header>

                <main className="relative z-10 p-4 sm:p-6 max-w-xl mx-auto space-y-6 pb-12">
                    {/* Hero Card */}
                    <section className="rm-bubble-card p-6 sm:p-8 text-center relative overflow-hidden">
                        <div className="w-20 h-20 mx-auto rounded-[1.75rem] bg-gradient-to-br from-rose-400 via-rose-500 to-pink-600 border-2 border-white/30 shadow-[0_6px_0_#9f1239,0_16px_30px_-8px_rgba(244,63,94,0.55)] flex items-center justify-center mb-5">
                            <StarIcon className="w-10 h-10 text-white drop-shadow" />
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                            RED MIC+ launching soon
                        </h1>

                        <p className="mt-3 text-base sm:text-lg font-extrabold text-rose-200">
                            Same Features As Pro. Just Better
                        </p>

                        <div className="rm-bubble-subcard mt-6 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-100/75">
                            Red Mic Pro is currently disabled for all players ahead of the RED MIC+ release.
                        </div>
                    </section>

                    {/* FAQ Section — Exactly 3 Questions */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-rose-100 px-2">
                            FAQ
                        </h2>
                        <div className="space-y-3">
                            {faqs.map((faq, index) => {
                                const isOpen = openFaq === index;
                                return (
                                    <div
                                        key={index}
                                        className="rm-bubble-card overflow-hidden transition-all duration-200"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenFaq(isOpen ? null : index)}
                                            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition-colors min-h-[56px]"
                                        >
                                            <span className="text-sm sm:text-base font-extrabold text-white">
                                                <span className="text-rose-400 mr-1.5">Q.</span>
                                                {faq.question}
                                            </span>
                                            <span
                                                className={`w-8 h-8 rounded-full bg-rose-500/20 border border-rose-300/25 flex items-center justify-center shrink-0 transition-transform duration-200 ${
                                                    isOpen ? 'rotate-180 bg-rose-500/35' : ''
                                                }`}
                                            >
                                                <svg className="w-4 h-4 text-rose-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="px-5 pb-4 pt-1 text-sm sm:text-base font-bold text-rose-100/90 border-t border-white/10 bg-black/15">
                                                <span className="text-rose-400 mr-1.5 font-black">A.</span>
                                                {faq.answer}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Hidden Admin Code Trigger */}
                    <div className="pt-8 flex justify-center">
                        <button
                            type="button"
                            onClick={() => setIsCodeModalOpen(true)}
                            className="text-[11px] font-semibold text-rose-200/25 hover:text-rose-200/75 transition-colors py-3 px-5 rounded-full focus:outline-none"
                        >
                            Are you an admin?
                        </button>
                    </div>
                </main>
            </div>

            <RedMicProCodeModal
                isOpen={isCodeModalOpen}
                onClose={() => setIsCodeModalOpen(false)}
            />
        </>
    );
};

export default RedMicProUnlockView;
