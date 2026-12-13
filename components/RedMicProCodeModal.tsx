import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import StarIcon from './icons/StarIcon';

interface RedMicProCodeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

async function checkAdminCode(code: string): Promise<{ ok: boolean; rateLimited?: boolean }> {
    try {
        const r = await fetch('/api/admin-check', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: String(code || '').trim() }),
        });
        if (r.status === 429) {
            return { ok: false, rateLimited: true };
        }
        const data = await r.json().catch(() => null);
        return { ok: data?.ok === true };
    } catch {
        return { ok: false };
    }
}

export const RedMicProCodeModal: React.FC<RedMicProCodeModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const { dispatch } = useGame();
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const requestIdRef = React.useRef(0);

    if (!isOpen) return null;

    const handleUnlock = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isVerifying) return;
        setError('');

        const formattedCode = code.trim().toUpperCase();

        if (!formattedCode) {
            setError('Please enter the admin code.');
            return;
        }

        const currentRequestId = ++requestIdRef.current;
        setIsVerifying(true);
        const result = await checkAdminCode(formattedCode);
        if (currentRequestId !== requestIdRef.current) return;
        setIsVerifying(false);

        if (result.ok) {
            dispatch({ type: 'UNLOCK_RED_MIC_PRO', payload: { type: 'code', cost: 0 } });
            setIsSuccess(true);
            if (onSuccess) {
                onSuccess();
            }
        } else if (result.rateLimited) {
            setError('Too many attempts. Please wait a bit and try again.');
        } else {
            setError('Invalid code. Pro access is currently disabled ahead of the RED MIC+ launch.');
        }
    };

    const handleClose = () => {
        requestIdRef.current += 1;
        setCode('');
        setError('');
        setIsSuccess(false);
        setIsVerifying(false);
        onClose();
    };

    const handleGoToDashboard = () => {
        handleClose();
        dispatch({ type: 'CHANGE_VIEW', payload: 'redMicProDashboard' });
    };

    return (
        <div
            id="redmic-pro-code-modal-backdrop"
            className="rm-bubbly-ui fixed inset-0 bg-black/75 backdrop-blur-md z-[99999] flex items-center justify-center p-4"
            onClick={handleClose}
        >
            <div
                id="redmic-pro-code-modal-container"
                className="rm-bubble-card w-full max-w-md p-6 sm:p-7 relative text-white"
                onClick={e => e.stopPropagation()}
            >
                <button
                    id="close-pro-code-modal-btn"
                    type="button"
                    onClick={handleClose}
                    className="rm-bubble-btn-soft absolute top-4 right-4 w-9 h-9 bg-[#351a2d] hover:bg-[#46233c] border border-white/15 flex items-center justify-center text-rose-100"
                    aria-label="Close modal"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {isSuccess ? (
                    <div className="text-center py-3 space-y-4">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-rose-400 to-pink-600 border-2 border-white/30 shadow-[0_5px_0_#9f1239] flex items-center justify-center mx-auto">
                            <StarIcon className="w-9 h-9 text-white" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-white">Admin Verified</h3>
                            <p className="text-sm font-semibold text-rose-100/80 mt-2">
                                Access granted. You can now open the Red Mic+ Dashboard.
                            </p>
                        </div>
                        <div className="pt-2 flex flex-col gap-3">
                            <button
                                id="go-to-pro-dashboard-btn"
                                type="button"
                                onClick={handleGoToDashboard}
                                className="rm-bubble-btn w-full py-3.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black text-sm"
                            >
                                Open Dashboard
                            </button>
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rm-bubble-btn-soft w-full py-3 bg-[#32182b] hover:bg-[#412038] text-rose-100 font-bold text-sm"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                ) : (
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-rose-300/80 mb-1">
                            Admin Verification
                        </p>
                        <h2 className="text-2xl font-black text-white">
                            Are you an admin?
                        </h2>
                        <p className="text-xs sm:text-sm font-semibold text-rose-100/75 mt-1.5">
                            Enter your admin code to unlock Red Mic+ dashboard access.
                        </p>

                        <form onSubmit={handleUnlock} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs font-extrabold uppercase tracking-wider text-rose-200/80 mb-2">
                                    Admin Code
                                </label>
                                <input
                                    id="redmic-pro-code-input"
                                    type="text"
                                    value={code}
                                    onChange={e => {
                                        setCode(e.target.value);
                                        if (error) setError('');
                                    }}
                                    placeholder="Enter admin code..."
                                    autoFocus
                                    disabled={isVerifying}
                                    className="rm-bubble-input w-full px-4 py-3 text-sm font-mono tracking-wider text-white placeholder-rose-200/35 uppercase disabled:opacity-60"
                                />
                                {error && (
                                    <div className="mt-2.5 p-3 rounded-2xl bg-rose-950/70 border-2 border-rose-500/45 flex items-start gap-2 text-xs font-semibold text-rose-200">
                                        <svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>{error}</span>
                                    </div>
                                )}
                            </div>

                            <div className="pt-1 flex gap-3">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="rm-bubble-btn-soft flex-1 py-3 bg-[#32182b] hover:bg-[#412038] text-rose-100 font-bold text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    id="submit-pro-code-btn"
                                    disabled={isVerifying}
                                    className="rm-bubble-btn flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black text-sm disabled:opacity-60"
                                >
                                    {isVerifying ? 'Verifying...' : 'Verify Code'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RedMicProCodeModal;
