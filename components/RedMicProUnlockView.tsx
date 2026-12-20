import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import StarIcon from './icons/StarIcon';
import { RedMicProCodeModal } from './RedMicProCodeModal';
import {
    LITE_ID,
    PLUS_ID,
    TERMS_URL,
    PRIVACY_URL,
    LITE_FEATURES,
    PLUS_ONLY_FEATURES,
    buyLite,
    buyPlus,
    restorePurchases,
    getProducts,
    cachedProducts,
    usePlus,
    canUseLite,
    hasAdminAccess,
    type ProductInfo,
    type PurchaseResult,
    type RestoreResult,
} from '../utils/redmicPlus';

const RedMicProUnlockView: React.FC = () => {
    const { dispatch, activeArtistData } = useGame();
    const { tier, inApp } = usePlus();
    const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [isErrorMessage, setIsErrorMessage] = useState(false);
    const [prods, setProds] = useState<Record<string, ProductInfo>>(() => cachedProducts());

    useEffect(() => {
        getProducts().then(setProds);
    }, []);

    if (!activeArtistData) return null;

    const adminActive = hasAdminAccess(activeArtistData);
    const hasDashboardAccess = canUseLite(activeArtistData);

    const price = (id: string, fallback: string) => prods[id]?.displayPrice || fallback;

    async function runAction(
        action: () => Promise<PurchaseResult | RestoreResult>,
        okText: string,
    ) {
        setBusy(true);
        setMessage('');
        setIsErrorMessage(false);
        const r = await action();
        setBusy(false);
        if (r.ok) {
            setMessage(okText);
            setIsErrorMessage(false);
        } else if ('cancelled' in r && r.cancelled) {
            setMessage('');
            setIsErrorMessage(false);
        } else if ('pending' in r && r.pending) {
            setMessage('Waiting for approval (Ask to Buy).');
            setIsErrorMessage(false);
        } else {
            setMessage(r.error || 'Something went wrong. Please try again.');
            setIsErrorMessage(true);
        }
    }

    const faqs = [
        {
            question: "What's included in Red Mic+ Lite vs Red Mic+?",
            answer: "Red Mic+ Lite ($3.99/month) unlocks Gold Theme, editing hype, public image, followers, popularity, merch sales boost, app names/logos, editing NPC artist names & profile pictures, and uploading/downloading NPC name & photo packs. Red Mic+ ($8.99/month) includes all of Lite plus early access features, locked 1000 hype, career stages, label signing, custom NPCs, unreleased quality editing, Fork n' Pitch score editor, and more.",
        },
        {
            question: "Can I upgrade from Red Mic+ Lite to Red Mic+?",
            answer: "Yes! You can upgrade to Red Mic+ anytime inside the Red Mic iPhone app. Apple handles the subscription change automatically.",
        },
        {
            question: "How do I restore my subscription on a new device?",
            answer: "Tap Restore Purchases below while signed into the same Apple ID in the Red Mic iPhone app.",
        },
    ];

    return (
        <>
            <div className="rm-bubbly-ui h-full w-full overflow-y-auto relative bg-gradient-to-b from-[#1f0e1a] via-[#150a13] to-[#0f080e] text-white">
                {/* Ambient Bubbly Glows */}
                <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
                    <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-rose-500/15 blur-3xl" />
                    <div className="absolute top-1/3 -left-20 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl" />
                    <div className="absolute bottom-0 right-1/4 w-80 h-60 rounded-full bg-rose-400/10 blur-3xl" />
                </div>

                <header className="relative z-10 px-4 py-3 flex items-center justify-between sticky top-0 bg-[#1a0b15]/85 backdrop-blur-xl border-b-2 border-rose-300/10">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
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

                    <div className="flex items-center gap-2">
                        {hasDashboardAccess && (
                            <button
                                type="button"
                                onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProDashboard' })}
                                className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-4 py-2 text-xs min-h-[44px]"
                            >
                                Open Dashboard
                            </button>
                        )}
                    </div>
                </header>

                <main className="relative z-10 p-4 sm:p-6 max-w-4xl mx-auto space-y-6 pb-16">
                    {/* Hero Card */}
                    <section className="rm-bubble-card p-6 sm:p-8 text-center relative overflow-hidden">
                        <div className="w-20 h-20 mx-auto rounded-[1.75rem] bg-gradient-to-br from-rose-400 via-rose-500 to-amber-400 border-2 border-white/30 shadow-[0_6px_0_#9f1239,0_16px_30px_-8px_rgba(244,63,94,0.55)] flex items-center justify-center mb-5">
                            <StarIcon className="w-10 h-10 text-white drop-shadow" />
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                            Red Mic<span className="text-rose-400">+</span> &amp; Red Mic<span className="text-rose-300">+ Lite</span>
                        </h1>

                        <p className="mt-2.5 text-sm sm:text-base font-bold text-rose-100/85 max-w-xl mx-auto">
                            Take full control of your music career with creator tools, visual customization, chart controls, and early access perks.
                        </p>

                        {tier !== 'none' && (
                            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rm-bubble-subcard px-5 py-3 border-emerald-400/40 bg-emerald-950/35">
                                <span className="text-sm font-black text-emerald-300">
                                    You are subscribed to Red Mic+{tier === 'lite' ? ' Lite' : ''}.
                                </span>
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProDashboard' })}
                                    className="rm-bubble-btn bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 font-black px-4 py-2 text-xs min-h-[44px]"
                                >
                                    Go to Dashboard
                                </button>
                            </div>
                        )}

                        {tier === 'none' && adminActive && (
                            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rm-bubble-subcard px-5 py-3 border-pink-400/40 bg-pink-950/35">
                                <span className="text-sm font-black text-pink-200">
                                    Admin Dashboard Access Active
                                </span>
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProDashboard' })}
                                    className="rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black px-4 py-2 text-xs min-h-[44px]"
                                >
                                    Open Dashboard
                                </button>
                            </div>
                        )}

                        {!inApp && (
                            <div
                                role="note"
                                className="rm-bubble-subcard mt-5 px-4 py-3.5 text-xs sm:text-sm font-bold text-amber-200 border-amber-400/35 bg-amber-950/30 max-w-lg mx-auto"
                            >
                                Subscriptions are available in the Red Mic iPhone app.
                            </div>
                        )}
                    </section>

                    {/* Status Feedback */}
                    {message && (
                        <div
                            role="status"
                            className={`rm-bubble-subcard px-5 py-3.5 text-sm font-extrabold text-center ${
                                isErrorMessage
                                    ? 'border-rose-400/50 bg-rose-950/60 text-rose-200'
                                    : 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                            }`}
                        >
                            {message}
                        </div>
                    )}

                    {/* Plans Grid */}
                    <section className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                        {/* Red Mic+ Lite */}
                        <div
                            className={`rm-bubble-card p-6 flex flex-col justify-between gap-5 ${
                                tier === 'lite' ? 'border-rose-400/70' : ''
                            }`}
                        >
                            <div className="space-y-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-extrabold uppercase tracking-wider text-rose-300/80">
                                            Starter Plan
                                        </p>
                                        <h2 className="text-2xl font-black text-white mt-0.5">
                                            Red Mic+ Lite
                                        </h2>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-2xl font-black text-white tabular-nums">
                                            {price(LITE_ID, '$3.99')}
                                        </p>
                                        <p className="text-xs font-bold text-rose-200/70">/ month</p>
                                    </div>
                                </div>

                                <ul className="space-y-2.5 pt-2 border-t border-white/10">
                                    {LITE_FEATURES.map((feature) => (
                                        <li key={feature} className="flex items-start gap-2.5 text-sm font-bold text-rose-100/90">
                                            <span className="w-5 h-5 rounded-full bg-rose-500/25 border border-rose-300/30 text-rose-300 flex items-center justify-center text-xs shrink-0 mt-0.5">
                                                ✓
                                            </span>
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                type="button"
                                disabled={!inApp || busy || tier === 'lite' || tier === 'plus'}
                                onClick={() => runAction(buyLite, 'Welcome to Red Mic+ Lite!')}
                                className={`w-full py-3.5 px-5 font-black text-sm min-h-[48px] ${
                                    tier === 'lite'
                                        ? 'rm-bubble-btn-soft bg-emerald-950/60 border border-emerald-400/40 text-emerald-200 cursor-default'
                                        : tier === 'plus' || !inApp
                                            ? 'rm-bubble-btn-soft bg-[#2c1626] text-rose-200/50 cursor-not-allowed'
                                            : 'rm-bubble-btn bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                                }`}
                            >
                                {tier === 'lite'
                                    ? 'Current plan'
                                    : tier === 'plus'
                                        ? 'Included in Red Mic+'
                                        : !inApp
                                            ? 'Available in iPhone App'
                                            : busy
                                                ? 'Processing...'
                                                : `Subscribe to Lite (${price(LITE_ID, '$3.99')}/mo)`}
                            </button>
                        </div>

                        {/* Red Mic+ */}
                        <div
                            className={`rm-bubble-card p-6 flex flex-col justify-between gap-5 border-2 ${
                                tier === 'plus'
                                    ? 'border-amber-400/80'
                                    : 'border-amber-400/55 bg-gradient-to-b from-[#39192a] via-[#26111f] to-[#1a0c16]'
                            }`}
                        >
                            <div className="space-y-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                                            Full Access
                                        </p>
                                        <h2 className="text-2xl font-black text-white mt-0.5">
                                            Red Mic<span className="text-amber-300">+</span>
                                        </h2>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-2xl font-black text-amber-200 tabular-nums">
                                            {price(PLUS_ID, '$8.99')}
                                        </p>
                                        <p className="text-xs font-bold text-amber-100/75">/ month</p>
                                    </div>
                                </div>

                                <p className="text-xs font-black uppercase tracking-wider text-amber-300/90 pt-2 border-t border-white/10">
                                    Everything in Lite, plus:
                                </p>

                                <ul className="space-y-2.5">
                                    {PLUS_ONLY_FEATURES.map((feature) => (
                                        <li key={feature} className="flex items-start gap-2.5 text-sm font-bold text-rose-50">
                                            <span className="w-5 h-5 rounded-full bg-amber-400/25 border border-amber-300/40 text-amber-300 flex items-center justify-center text-xs shrink-0 mt-0.5">
                                                ★
                                            </span>
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                type="button"
                                disabled={!inApp || busy || tier === 'plus'}
                                onClick={() => runAction(buyPlus, 'Welcome to Red Mic+!')}
                                className={`w-full py-3.5 px-5 font-black text-sm min-h-[48px] ${
                                    tier === 'plus'
                                        ? 'rm-bubble-btn-soft bg-emerald-950/60 border border-emerald-400/40 text-emerald-200 cursor-default'
                                        : !inApp
                                            ? 'rm-bubble-btn-soft bg-[#2c1626] text-amber-200/50 cursor-not-allowed'
                                            : 'rm-bubble-btn bg-gradient-to-r from-amber-400 via-amber-300 to-rose-400 text-zinc-950'
                                }`}
                            >
                                {tier === 'plus'
                                    ? 'Current plan'
                                    : !inApp
                                        ? 'Available in iPhone App'
                                        : busy
                                            ? 'Processing...'
                                            : tier === 'lite'
                                                ? `Upgrade to Red Mic+ (${price(PLUS_ID, '$8.99')}/mo)`
                                                : `Subscribe to Red Mic+ (${price(PLUS_ID, '$8.99')}/mo)`}
                            </button>
                        </div>
                    </section>

                    {/* Restore Purchases & Apple Required Subscription Disclosure */}
                    <section className="rm-bubble-card p-5 sm:p-6 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <h2 className="text-base font-black text-white">Already subscribed?</h2>
                                <p className="text-xs font-semibold text-rose-100/70">
                                    Restore your active App Store subscription on this device.
                                </p>
                            </div>
                            <button
                                type="button"
                                disabled={!inApp || busy}
                                onClick={() => runAction(restorePurchases, 'Purchases restored.')}
                                className={`px-5 py-3 font-black text-xs sm:text-sm min-h-[44px] shrink-0 ${
                                    !inApp || busy
                                        ? 'rm-bubble-btn-soft bg-[#2c1626] text-rose-200/45 cursor-not-allowed'
                                        : 'rm-bubble-btn-soft bg-[#381b30] hover:bg-[#49233f] text-white border border-rose-300/25'
                                }`}
                            >
                                Restore Purchases
                            </button>
                        </div>

                        <div className="pt-3 border-t border-white/10 space-y-2.5 text-[11px] leading-relaxed font-medium text-rose-100/65">
                            <p>
                                Payment is charged to your Apple ID account at confirmation of purchase. Subscriptions
                                automatically renew each month at the price shown unless canceled at least 24 hours before
                                the end of the current period. Your account is charged for renewal within 24 hours before
                                the end of the current period. Manage or cancel anytime in your Apple ID account settings
                                (Settings, your name, Subscriptions).
                            </p>
                            <p className="font-bold text-rose-200/80 flex flex-wrap items-center gap-3">
                                <a href={TERMS_URL} target="_blank" rel="noreferrer" className="underline hover:text-white py-1">
                                    Terms of Use
                                </a>
                                <span aria-hidden="true">|</span>
                                <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline hover:text-white py-1">
                                    Privacy Policy
                                </a>
                            </p>
                        </div>
                    </section>

                    {/* FAQ Section */}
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
                    <div className="pt-4 flex justify-center">
                        <button
                            type="button"
                            onClick={() => setIsCodeModalOpen(true)}
                            className="text-[11px] font-semibold text-rose-200/30 hover:text-rose-200/80 transition-colors py-3 px-5 rounded-full focus:outline-none min-h-[44px]"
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
