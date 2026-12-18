

import React, { useEffect, useMemo, useState } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { storeUploadedImageInVault } from '../db/db';
import { Email, GeniusOffer, FallonOffer, PopBaseOffer } from '../types';
import CoachellaSetlistModal from './CoachellaSetlistModal';
import CoachellaLiveAlbumModal from './CoachellaLiveAlbumModal';
import FestivalSetlistModal from './FestivalSetlistModal';
import MenuIcon from './icons/MenuIcon';
import StarIcon from './icons/StarIcon';
import SpotifyIcon from './icons/SpotifyIcon';
import YouTubeIcon from './icons/YouTubeIcon';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import BuildingOfficeIcon from './icons/BuildingOfficeIcon';
import GeniusIcon from './icons/GeniusIcon';
import TonightShowIcon from './icons/TonightShowIcon';
import TrophyIcon from './icons/TrophyIcon';
import MusicNoteIcon from './icons/MusicNoteIcon';
import ConfirmationModal from './ConfirmationModal';
import VogueIcon from './icons/VogueIcon';
import UserIcon from './icons/UserIcon';
import OnTheRadarIcon from './icons/OnTheRadarIcon';
import TrshdIcon from './icons/TrshdIcon';
import OscarAwardIcon from './icons/OscarAwardIcon';
import AmaAwardIcon from './icons/AmaAwardIcon';
import BritAwardIcon from './icons/BritAwardIcon';
import DadaAwardIcon from './icons/DadaAwardIcon';
import VmaAwardIcon from './icons/VmaAwardIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import TrashIcon from './icons/TrashIcon';
import BriefcaseIcon from './icons/BriefcaseIcon';
import { ACQUIRING_COMPANIES, buildAcquirerBlackLogoUrl } from '../utils/businessAcquisitionUtils';

const SenderAvatar: React.FC<{ email: Email }> = ({ email }) => {
    const { sender, senderIcon } = email;

    if (senderIcon === 'popbase') {
        return (
            <div className="w-10 h-10 rounded-full bg-[#728dfa] flex items-center justify-center p-1">
                <svg fill="#ffffff" viewBox="0 0 32 32" className="w-full h-full"><path d="M16 4c-6.6 0-12 5.4-12 12s5.4 12 12 12 12-5.4 12-12-5.4-12-12-12zm-3.2 21.2c-.8.8-2 .8-2.8 0l-1.2-1.2c-.8-.8-.8-2 0-2.8l7.6-7.6c.8-.8 2-.8 2.8 0l1.2 1.2c.8.8.8 2 0 2.8L12.8 25.2zm8-13.6c-.8-.8-2-.8-2.8 0l-1.2 1.2c-.8.8-.8 2 0 2.8l7.6 7.6c.8.8 2 .8 2.8 0l1.2-1.2c.8-.8.8-2 0-2.8L20.8 11.6z"></path></svg>
            </div>
        )
    }
    if (senderIcon === 'spotify') {
        return <SpotifyIcon className="w-10 h-10" />;
    }
    if (senderIcon === 'youtube') {
        return (
            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center">
                <YouTubeIcon className="w-6 h-6 text-white" />
            </div>
        )
    }
    if (senderIcon === 'label') {
        return (
             <div className="w-10 h-10 rounded-full bg-zinc-600 flex items-center justify-center">
                <BuildingOfficeIcon className="w-6 h-6 text-white" />
            </div>
        )
    }
    if (senderIcon === 'genius') {
        return (
            <div className="w-10 h-10 rounded-full bg-yellow-300 flex items-center justify-center p-1">
                <GeniusIcon className="w-full h-full text-black" />
            </div>
        )
    }
    if (senderIcon === 'ontheradar') {
        return (
            <div className="w-10 h-10 rounded-full bg-black border border-green-500 flex items-center justify-center p-1">
                <OnTheRadarIcon className="w-full h-full text-green-400" />
            </div>
        )
    }
    if (senderIcon === 'trshd') {
        return (
            <div className="w-10 h-10 rounded-full bg-[#FFC700] flex items-center justify-center p-1">
                <TrshdIcon className="w-full h-full text-black" />
            </div>
        )
    }
    if (senderIcon === 'fallon') {
        return (
            <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center p-1">
                <TonightShowIcon className="w-full h-full text-white" />
            </div>
        )
    }
    if (senderIcon === 'grammys') {
        return (
            <div className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center">
                <TrophyIcon className="w-6 h-6 text-black" />
            </div>
        )
    }
    if (senderIcon === 'amas') {
        return (
            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center">
                <AmaAwardIcon className="w-6 h-6 text-white" />
            </div>
        )
    }
    if (senderIcon === 'brits' || sender?.toLowerCase().includes('brit awards') || sender?.toLowerCase().includes('the brits') || sender?.toLowerCase().includes('official charts') || sender?.toLowerCase().includes('uk charts')) {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-900 via-red-600 to-red-700 flex items-center justify-center p-2 shadow-md">
                <BritAwardIcon className="w-full h-full text-white" />
            </div>
        )
    }
    if (senderIcon === 'dada' || sender?.toLowerCase().includes('dada awards')) {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-fuchsia-600 via-purple-600 to-amber-400 flex items-center justify-center p-2 shadow-md">
                <DadaAwardIcon className="w-full h-full text-white" />
            </div>
        )
    }
    if (senderIcon === 'oscars') {
        return (
            <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center">
                <OscarAwardIcon className="w-6 h-6 text-amber-400" />
            </div>
        )
    }
    if (senderIcon === 'goldenglobes' || senderIcon === 'hfpa' || sender?.toLowerCase().includes('golden globe') || sender?.toLowerCase().includes('globe actor') || sender?.toLowerCase().includes('hollywood foreign press')) {
        return (
            <div className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center">
                <TrophyIcon className="w-6 h-6 text-black" />
            </div>
        )
    }
    if (senderIcon === 'soundtrack') {
        return (
             <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
                <MusicNoteIcon className="w-6 h-6 text-white" />
            </div>
        )
    }
    if (senderIcon === 'onlyfans') {
        return (
             <div className="w-10 h-10 rounded-full bg-[#00aff0] flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2.5-8.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm5 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-2.5 4c-2.33 0-4.31-1.46-5.11-3.5h10.22c-.8 2.04-2.78 3.5-5.11 3.5z"/></svg>
            </div>
        )
    }
    if (senderIcon === 'vogue') {
        return (
            <div className="w-10 h-10 rounded-full bg-black border border-zinc-500 flex items-center justify-center p-1">
                <VogueIcon className="w-full h-full text-white" />
            </div>
        )
    }
    if (senderIcon === 'feature') {
        return (
            <div className="w-10 h-10 rounded-full bg-zinc-600 flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-white" />
            </div>
        )
    }
    if (senderIcon === 'legal') {
        return (
            <div className="w-10 h-10 rounded-full bg-amber-600 flex items-center justify-center">
                <span className="text-lg">⚖️</span>
            </div>
        )
    }
    if (senderIcon === 'tmz') {
        return (
            <div className="w-10 h-10 rounded-full bg-[#dc1a1a] border border-zinc-900 flex items-center justify-center font-black italic text-white text-xs tracking-tight shadow-md">
                TMI
            </div>
        )
    }
    if (senderIcon === 'cvmnews') {
        return (
            <div className="w-10 h-10 rounded-full bg-[#104496] flex items-center justify-center font-black text-white text-xs">
                CVM
            </div>
        )
    }
    if (senderIcon === 'twitch') {
        return (
            <div className="w-10 h-10 rounded-full bg-[#9146FF] flex items-center justify-center p-2 shadow-md">
                <svg viewBox="0 0 24 24" className="w-full h-full text-white" fill="currentColor">
                    <path d="M4 3L2 7v13h5v2.5L9.5 20H14l6-6V3H4zm14 10l-3 3h-4l-2.5 2.5V16H5V5h13v8z" />
                    <rect x="10" y="7.5" width="2" height="5" rx="0.5" />
                    <rect x="14" y="7.5" width="2" height="5" rx="0.5" />
                </svg>
            </div>
        )
    }
    if (senderIcon === 'tvshow' || email.offer?.type === 'tvPerformanceOffer') {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-fuchsia-600 flex items-center justify-center p-2 shadow-md border border-fuchsia-300/40">
                <svg viewBox="0 0 24 24" className="w-full h-full text-white" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M17 2l-5 5-5-5" />
                </svg>
            </div>
        )
    }
    if (senderIcon === 'festival' || email.offer?.type === 'festivalOffer' || email.offer?.type === 'festivalSelection') {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-b from-rose-500 via-amber-500 to-orange-600 flex items-center justify-center p-2 shadow-md border border-amber-300/40">
                <MusicNoteIcon className="w-5 h-5 text-white" />
            </div>
        )
    }
    if (senderIcon === 'coachella' || email.offer?.type === 'coachellaOffer' || email.offer?.type === 'coachellaSelection' || email.offer?.type === 'coachellaLiveAlbumOffer') {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-b from-amber-400 via-orange-500 to-rose-600 flex items-center justify-center p-1.5 shadow-md border border-amber-300/40">
                <svg viewBox="0 0 24 24" className="w-full h-full text-zinc-950" fill="none">
                    <circle cx="12" cy="9" r="4" fill="#FEF08A" />
                    <path d="M2 18.5C5.5 14 8.5 14 12 18.5C15 15 18 15 22 18.5V21H2V18.5Z" fill="currentColor" />
                    <path d="M16.5 15.5V9.5M16.5 9.5C14.8 8.7 13.8 9.2 13 10.2M16.5 9.5C18.2 8.7 19.2 9.2 20 10.2M16.5 9.5C15.5 7.7 16 6.8 17 6" stroke="#18181B" strokeWidth="1.35" strokeLinecap="round" />
                </svg>
            </div>
        )
    }
    if (senderIcon === 'event' && (email.subject?.toLowerCase().includes('met gala') || (email.offer?.type === 'eventInvitation' && email.offer.eventType === 'metGala'))) {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-950 via-zinc-900 to-amber-950 border border-amber-400/60 flex items-center justify-center p-2 shadow-md">
                <svg viewBox="0 0 24 24" className="w-full h-full text-amber-300" fill="none">
                    <path d="M6 4H18L21 9.5L12 20.5L3 9.5L6 4Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" fill="currentColor" fillOpacity="0.18" />
                    <path d="M3 9.5H21M8.5 4L12 20.5L15.5 4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                </svg>
            </div>
        )
    }
    if (senderIcon === 'business') {
        return (
            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-amber-400/50 flex items-center justify-center p-2 shadow-md">
                <BriefcaseIcon className="w-full h-full text-amber-400" />
            </div>
        )
    }
    if (senderIcon === 'trophy' || sender?.toLowerCase().includes('vma')) {
        return (
            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-600 flex items-center justify-center p-1.5 shadow-md">
                <VmaAwardIcon className="w-full h-full" />
            </div>
        )
    }


    const safeSender = sender || 'Unknown';
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-teal-500'];
    const color = colors[safeSender.charCodeAt(0) % colors.length];

    return (
        <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center`}>
            <span className="text-white font-bold text-xl">{safeSender.charAt(0)}</span>
        </div>
    );
}

const EmailItem: React.FC<{ email: Email; onClick: () => void }> = ({ email, onClick }) => {
    const formattedDate = useMemo(() => {
        if (!email.date) return 'Unknown Date';
        const date = new Date(email.date.year || 2024, 0, ((email.date.week || 1) - 1) * 7 + 1);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }, [email.date]);

    return (
        <button onClick={onClick} className="w-full text-left flex items-start gap-4 p-4 hover:bg-zinc-700/50 transition-colors">
            <SenderAvatar email={email} />
            <div className="flex-grow overflow-hidden">
                <p className={`font-semibold truncate ${!email.isRead ? 'text-white' : 'text-zinc-400'}`}>{email.sender}</p>
                <p className={`font-semibold truncate ${!email.isRead ? 'text-white' : 'text-zinc-400'}`}>{email.subject}</p>
                <p className="text-zinc-500 truncate">{(email.body || email.content || '').replace(/\n/g, ' ')}</p>
            </div>
            <div className="flex flex-col items-end gap-2 text-zinc-500 flex-shrink-0">
                <span className="text-xs font-semibold">{formattedDate}</span>
                <StarIcon className="w-6 h-6" />
            </div>
        </button>
    );
};

const EmailDetailView: React.FC<{ email: Email; onBack: () => void }> = ({ email, onBack }) => {
    const { gameState, dispatch, activeArtistData } = useGame();
    const [reply, setReply] = useState('');
    const [showSoundtrackConfirm, setShowSoundtrackConfirm] = useState(false);
    const [billionsClubPreviewUrl, setBillionsClubPreviewUrl] = useState<string | null>(null);
    const [isCoachellaModalOpen, setIsCoachellaModalOpen] = useState(false);
    const [isCoachellaLiveAlbumModalOpen, setIsCoachellaLiveAlbumModalOpen] = useState(false);
    const [isFestivalModalOpen, setIsFestivalModalOpen] = useState(false);

    const formattedDate = useMemo(() => {
        if (!email.date) return 'Unknown Date';
        const date = new Date(email.date.year || 2024, 0, ((email.date.week || 1) - 1) * 7 + 1);
        return date.toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' });
    }, [email.date]);

    const handleAcceptOffer = () => {
        if (!email.offer) return;
        switch(email.offer.type) {
            case 'actingPremiere':
                dispatch({ type: 'ATTEND_ACTING_PREMIERE', payload: { roleId: email.offer.roleId } });
                break;
            case 'geniusInterview':
                 dispatch({ type: 'ACCEPT_GENIUS_OFFER', payload: { songId: email.offer.songId, emailId: email.id } });
                 break;
            case 'onTheRadarOffer':
                dispatch({ type: 'ACCEPT_ONTHERADAR_OFFER', payload: { songId: email.offer.songId, emailId: email.id } });
                break;
            case 'trshdOffer':
                dispatch({ type: 'ACCEPT_TRSHD_OFFER', payload: { songId: email.offer.songId, emailId: email.id } });
                break;
            case 'fallonOffer':
                dispatch({ type: 'ACCEPT_FALLON_OFFER', payload: { releaseId: email.offer.releaseId, offerType: email.offer.offerType, emailId: email.id } });
                break;
            case 'grammySubmission':
                dispatch({ type: 'GO_TO_GRAMMY_SUBMISSIONS', payload: { emailId: email.id } });
                break;
            case 'grammyNominations':
                if (email.offer.hasPerformanceOffer) {
                    dispatch({ type: 'ACCEPT_GRAMMY_PERFORMANCE', payload: { emailId: email.id } });
                }
                break;
            case 'vmaRedCarpet':
                dispatch({ type: 'ACCEPT_VMA_RED_CARPET', payload: { emailId: email.id, lookUrl: '' } });
                break;
            case 'oscarRedCarpet':
                dispatch({ type: 'ACCEPT_OSCAR_RED_CARPET', payload: { emailId: email.id, lookUrl: '' } });
                break;
            case 'grammyRedCarpet':
                dispatch({ type: 'ACCEPT_GRAMMY_RED_CARPET', payload: { emailId: email.id, lookUrl: '' } }); // Will be handled by the view
                break;
            case 'amaSubmission':
                dispatch({ type: 'GO_TO_AMA_SUBMISSIONS', payload: { emailId: email.id } });
                break;
            case 'amaNominations':
                if (email.offer.hasPerformanceOffer) {
                    dispatch({ type: 'ACCEPT_AMA_PERFORMANCE', payload: { emailId: email.id } });
                }
                break;
            case 'amaRedCarpet':
                dispatch({ type: 'ACCEPT_AMA_RED_CARPET', payload: { emailId: email.id, lookUrl: '' } }); 
                break;
            case 'britSubmission':
                dispatch({ type: 'GO_TO_BRIT_SUBMISSIONS', payload: { emailId: email.id } });
                break;
            case 'britNominations':
                if (email.offer.hasPerformanceOffer) {
                    dispatch({ type: 'ACCEPT_BRIT_PERFORMANCE', payload: { emailId: email.id } });
                }
                break;
            case 'britRedCarpet':
                dispatch({ type: 'ACCEPT_BRIT_RED_CARPET', payload: { emailId: email.id, lookUrl: '' } });
                break;
            case 'dadaSubmission':
                dispatch({ type: 'GO_TO_DADA_SUBMISSIONS', payload: { emailId: email.id } });
                break;
            case 'dadaNominations':
                if (email.offer.hasPerformanceOffer) {
                    dispatch({ type: 'ACCEPT_DADA_PERFORMANCE', payload: { emailId: email.id } });
                }
                break;
            case 'dadaRedCarpet':
                dispatch({ type: 'ACCEPT_DADA_RED_CARPET', payload: { emailId: email.id, lookUrl: '' } });
                break;
            case 'goldenGlobeNominations':
                dispatch({ type: 'ACCEPT_GOLDEN_GLOBE_INVITE', payload: { emailId: email.id } });
                break;
            case 'goldenGlobeRedCarpet':
                dispatch({ type: 'ACCEPT_GOLDEN_GLOBE_RED_CARPET', payload: { emailId: email.id, lookUrl: '' } });
                break;

            case 'goldenGlobeSubmission':
                dispatch({ type: 'GO_TO_GOLDEN_GLOBE_SUBMISSIONS', payload: { emailId: email.id } });
                break;
            case 'oscarSubmission':
                dispatch({ type: 'GO_TO_OSCAR_SUBMISSIONS', payload: { emailId: email.id } });
                break;
            case 'kaiStreamSetup':
                dispatch({ type: 'GO_TO_KAI_STREAM_SETUP', payload: { emailId: email.id } });
                break;
            case 'oscarNominations':
                if (email.offer.hasPerformanceOffer) {
                    dispatch({ type: 'ACCEPT_OSCAR_PERFORMANCE', payload: { emailId: email.id } });
                }
                break;
            case 'onlyfansRequest':
                dispatch({ type: 'ACCEPT_ONLYFANS_REQUEST', payload: { emailId: email.id, payout: email.offer.payout } });
                break;
            case 'soundtrackOffer':
                setShowSoundtrackConfirm(true);
                break;
            case 'fifaWorldCupOffer':
                dispatch({ type: 'ACCEPT_FIFA_OFFER', payload: { emailId: email.id, collabs: email.offer.collabs }});
                break;
            case 'eventInvitation':
                dispatch({ type: 'ACCEPT_EVENT_INVITATION', payload: { emailId: email.id, eventName: email.offer.eventName, hostName: email.offer.hostName, associatedSoundtrack: email.offer.associatedSoundtrack, eventType: email.offer.eventType }});
                break;
            case 'vogueOffer':
                dispatch({ type: 'ACCEPT_VOGUE_OFFER', payload: { magazine: email.offer.magazine, emailId: email.id }});
                break;
            case 'npcContractRenewal':
                dispatch({ type: 'CHANGE_VIEW', payload: 'manageLabel'});
                break;
            case 'featureOffer':
                dispatch({ type: 'ACCEPT_FEATURE_OFFER', payload: email.offer });
                break;
            case 'featureVideoOffer':
                dispatch({ type: 'ACCEPT_FEATURE_VIDEO_OFFER', payload: { ...email.offer, emailId: email.id } });
                break;
            case 'promoInterview':
                dispatch({ type: 'ACCEPT_PROMO_INTERVIEW', payload: { emailId: email.id, source: email.offer.source } });
                break;
            case 'coachellaOffer':
                dispatch({ type: 'SUBMIT_COACHELLA', payload: { emailId: email.id } });
                break;
            case 'coachellaSelection':
                setIsCoachellaModalOpen(true);
                break;
            case 'coachellaLiveAlbumOffer':
                setIsCoachellaLiveAlbumModalOpen(true);
                break;
            case 'tvPerformanceOffer':
                dispatch({ type: 'ACCEPT_TV_PERFORMANCE_OFFER', payload: { showId: email.offer.showId, emailId: email.id } });
                break;
            case 'festivalOffer':
                dispatch({ type: 'SUBMIT_FESTIVAL', payload: { eventId: email.offer.eventId, emailId: email.id } });
                break;
            case 'festivalSelection':
                setIsFestivalModalOpen(true);
                break;
        }
    };
    
    const handlePopBaseReply = () => {
        if (reply.trim() && email.offer?.type.startsWith('popBase')) {
            dispatch({ type: 'ANSWER_POPBASE_QUESTION', payload: { emailId: email.id, answer: reply.trim() } });
        }
    }

    const renderOffer = () => {
        if (!email.offer) return null;

        if (email.offer.type === 'billionsClub') {
            const offer = email.offer;
            return (
                <div className="mt-6 pt-4 border-t border-zinc-700">
                    {!offer.hasUploadedImage ? (
                        <div className="space-y-4 text-center p-6 bg-zinc-800 rounded-xl border border-zinc-700">
                            {billionsClubPreviewUrl ? (
                                <div className="space-y-4">
                                    <h3 className="font-bold text-lg text-white">Preview Image</h3>
                                    <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-green-500">
                                        <img src={billionsClubPreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex gap-2 justify-center">
                                        <button 
                                            onClick={() => setBillionsClubPreviewUrl(null)}
                                            className="bg-zinc-700 hover:bg-zinc-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                                        >
                                            Change Image
                                        </button>
                                        <button 
                                            onClick={() => {
                                                dispatch({ type: 'UPLOAD_BILLIONS_CLUB_IMAGE', payload: { emailId: email.id, songId: offer.songId, imageUrl: billionsClubPreviewUrl }});
                                            }}
                                            className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                                        >
                                            Submit Photo
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="w-16 h-16 mx-auto bg-green-500 rounded-full flex items-center justify-center mb-4">
                                        <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.24 1.02zm1.44-3.3c-.301.42-.84.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.44-.539.18-1.08-.12-1.26-.66-.18-.54.12-1.08.66-1.26 4.32-1.26 9.72-.6 13.5 1.74.48.3.66.84.36 1.32zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.66.18-1.32-.18-1.5-.84-.18-.66.18-1.32.84-1.5 4.08-1.26 11.16-1.02 16.02 1.92.6.36.78 1.14.42 1.74-.36.6-1.14.78-1.74.42z"/>
                                        </svg>
                                    </div>
                                    <h3 className="font-bold text-lg text-white">Upload Plaque Photo</h3>
                                    <p className="text-sm text-zinc-400">Select an image to be featured on your Greenify Billions Club plaque and official playlist cover.</p>
                                    <label className="block w-full cursor-pointer bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                                        Choose Image
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            className="hidden"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    storeUploadedImageInVault(e.target.files[0], { maxWidth: 768, maxHeight: 768 })
                                                        .then(setBillionsClubPreviewUrl)
                                                        .catch(() => {});
                                                }
                                            }}
                                        />
                                    </label>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="text-center font-semibold p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl">
                            <div className="flex items-center justify-center space-x-2 mb-2">
                                <CheckCircleIcon className="w-6 h-6" />
                                <span>Image Uploaded Successfully!</span>
                            </div>
                            <p className="text-xs text-green-500/70">Your plaque is being generated.</p>
                        </div>
                    )}
                </div>
            )
        }

        if (email.offer.type === 'popBaseInterview' || email.offer.type === 'popBaseClarification') {
            const offer = email.offer;
            return (
                <div className="mt-6 pt-4 border-t border-zinc-700">
                    {!offer.isAnswered ? (
                        <div className="space-y-3">
                            <textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write your reply..." className="w-full bg-zinc-700 p-3 rounded-md focus:ring-blue-500 focus:border-blue-500" rows={3} />
                            <button onClick={handlePopBaseReply} disabled={!reply.trim()} className="w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg bg-blue-500 hover:bg-blue-600 text-white disabled:bg-zinc-600">Send Reply to Pop Base</button>
                        </div>
                    ) : (<div className="text-center font-semibold p-3 bg-zinc-700/50 rounded-lg">You have replied to this interview.</div>)}
                </div>
            )
        }
        
        if (email.offer.type === 'giveBirth') {
            const offer = email.offer;
            return (
                <div className="mt-6 pt-4 border-t border-zinc-700">
                    {!offer.isAnswered ? (
                        <div className="space-y-3">
                            <input type="text" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Enter child's name..." className="w-full bg-zinc-700 p-3 rounded-md focus:ring-pink-500 focus:border-pink-500 text-white" />
                            <button onClick={() => {
                                if (reply.trim()) {
                                    dispatch({ type: 'GIVE_BIRTH', payload: { childName: reply.trim() } });
                                    dispatch({ type: 'MARK_EMAIL_OFFER_ANSWERED', payload: { emailId: email.id } });
                                }
                            }} disabled={!reply.trim()} className="w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg bg-pink-500 hover:bg-pink-600 text-white disabled:bg-zinc-600">Name Child</button>
                        </div>
                    ) : (<div className="text-center font-semibold p-3 bg-zinc-700/50 rounded-lg">Welcome to the world!</div>)}
                </div>
            )
        }

        if (email.offer.type === 'actingTrailerUpload') {
            const offer = email.offer;
            return (
                <div className="mt-6 pt-4 border-t border-zinc-700">
                    {!(offer as any).isAnswered ? (
                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-zinc-300">Upload a thumbnail or trailer cover for "{offer.roleTitle}":</p>
                            <input 
                                type="file" 
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        storeUploadedImageInVault(file, { maxWidth: 1280, maxHeight: 720 })
                                            .then((result) => {
                                                dispatch({ type: 'SET_ACTING_TRAILER_URL', payload: { roleId: offer.roleId, trailerUrl: result } });
                                                (offer as any).isAnswered = true;
                                                dispatch({ type: 'MARK_EMAIL_OFFER_ANSWERED', payload: { emailId: email.id } });
                                            })
                                            .catch(() => {});
                                    }
                                }} 
                                className="w-full bg-zinc-700 p-3 rounded-md text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#f5c518] file:text-black hover:file:bg-[#f5c518]/90" 
                            />
                        </div>
                    ) : (<div className="text-center font-semibold p-3 bg-zinc-700/50 rounded-lg">Thumbnail Submitted!</div>)}
                </div>
            )
        }

        if (email.offer.type === 'actingCoverUpload') {
            const offer = email.offer;
            return (
                <div className="mt-6 pt-4 border-t border-zinc-700">
                    {!(offer as any).isAnswered ? (
                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-zinc-300">Upload a cover image for "{offer.roleTitle}":</p>
                            <input 
                                type="file" 
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        storeUploadedImageInVault(file, { maxWidth: 768, maxHeight: 768 })
                                            .then((result) => {
                                                dispatch({ type: 'SET_ACTING_COVER_URL', payload: { roleId: offer.roleId, coverUrl: result } });
                                                (offer as any).isAnswered = true;
                                                dispatch({ type: 'MARK_EMAIL_OFFER_ANSWERED', payload: { emailId: email.id } });
                                            })
                                            .catch(() => {});
                                    }
                                }} 
                                className="w-full bg-zinc-700 p-3 rounded-md text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#f5c518] file:text-black hover:file:bg-[#f5c518]/90" 
                            />
                        </div>
                    ) : (<div className="text-center font-semibold p-3 bg-zinc-700/50 rounded-lg">Cover Image Submitted!</div>)}
                </div>
            )
        }

        if (email.offer.type === 'cheatingScandal') {
            const offer = email.offer;
            return (
                <div className="mt-6 pt-4 border-t border-zinc-700">
                    {!offer.isAnswered ? (
                        <div className="space-y-3">
                            <button onClick={() => {
                                dispatch({ type: 'RESPOND_TO_CHEATING', payload: { response: 'break_up', relationshipId: offer.relationshipId } });
                                dispatch({ type: 'MARK_EMAIL_OFFER_ANSWERED', payload: { emailId: email.id } });
                            }} className="w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg bg-red-600 hover:bg-red-700 text-white">Break Up</button>
                            <button onClick={() => {
                                dispatch({ type: 'RESPOND_TO_CHEATING', payload: { response: 'forgive', relationshipId: offer.relationshipId } });
                                dispatch({ type: 'MARK_EMAIL_OFFER_ANSWERED', payload: { emailId: email.id } });
                            }} className="w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg bg-green-500 hover:bg-green-600 text-white">Forgive Them</button>
                            <button onClick={() => {
                                dispatch({ type: 'RESPOND_TO_CHEATING', payload: { response: 'ignore', relationshipId: offer.relationshipId } });
                                dispatch({ type: 'MARK_EMAIL_OFFER_ANSWERED', payload: { emailId: email.id } });
                            }} className="w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg bg-zinc-600 hover:bg-zinc-700 text-white">Ignore the Rumors</button>
                        </div>
                    ) : (<div className="text-center font-semibold p-3 bg-zinc-700/50 rounded-lg">Scandal Handled</div>)}
                </div>
            )
        }

        if (email.offer.type === 'supportPayment') {
            const offer = email.offer;
            const liveOb = (activeArtistData?.supportObligations || []).find((o) => o.id === offer.obligationId);
            const partnerDisplayName =
                offer.partnerName && offer.partnerName !== 'Former Partner' && offer.partnerName !== 'Ex-Partner'
                    ? offer.partnerName
                    : liveOb?.partnerName || offer.partnerName;
            const canAfford = (activeArtistData?.money || 0) >= offer.amount;
            return (
                <div className="mt-6 pt-4 border-t border-zinc-700 space-y-3">
                    <div className="bg-zinc-800/80 border border-zinc-700 rounded-lg p-3 text-sm space-y-1">
                        {offer.alimonyAmount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-zinc-400">Monthly Alimony ({partnerDisplayName}):</span>
                                <span className="font-bold text-white">${offer.alimonyAmount.toLocaleString()}</span>
                            </div>
                        )}
                        {offer.childSupportAmount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-zinc-400">Monthly Child Support ({partnerDisplayName}):</span>
                                <span className="font-bold text-white">${offer.childSupportAmount.toLocaleString()}</span>
                            </div>
                        )}
                        <div className="flex justify-between pt-1.5 border-t border-zinc-700 font-bold">
                            <span className="text-zinc-300">Total Due:</span>
                            <span className="text-emerald-400">${offer.amount.toLocaleString()}</span>
                        </div>
                    </div>
                    {!offer.isPaid ? (
                        <button
                            onClick={() => dispatch({ type: 'PAY_SUPPORT_EMAIL', payload: { emailId: email.id, obligationId: offer.obligationId, amount: offer.amount } })}
                            disabled={!canAfford}
                            className="w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 disabled:text-zinc-400 text-white"
                        >
                            {canAfford ? `Pay $${offer.amount.toLocaleString()}` : `Insufficient Funds ($${offer.amount.toLocaleString()} Required)`}
                        </button>
                    ) : (
                        <div className="text-center font-semibold p-3 bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 rounded-lg">
                            Monthly Support Paid
                        </div>
                    )}
                </div>
            );
        }

        if (email.offer.type === 'lawsuitNotice') {
            const offer = email.offer;
            const liveLawsuit = (activeArtistData?.lawsuits || []).find((l) => l.id === offer.lawsuitId);
            const effectiveStatus = liveLawsuit?.status ?? offer.status ?? (offer.isPaid ? 'paid' : 'pending');
            const effectiveAmount = liveLawsuit?.amount ?? offer.amount;
            const effectivePlaintiff = liveLawsuit?.plaintiff ?? offer.plaintiff;
            const effectiveFine = liveLawsuit?.fineAmount ?? offer.fineAmount;
            const isResolved =
                effectiveStatus === 'paid' ||
                effectiveStatus === 'won' ||
                effectiveStatus === 'lost' ||
                effectiveStatus === 'counter_won' ||
                Boolean(offer.isPaid);
            const canAfford = (activeArtistData?.money || 0) >= effectiveAmount;
            const curAbsWeek = (gameState?.date?.year || 0) * 52 + (gameState?.date?.week || 1);
            const initialWeeksLeft = Math.max(
                0,
                (liveLawsuit?.filedAbsWeek ?? curAbsWeek) + 4 - curAbsWeek
            );
            const finalWeeksLeft = Math.max(
                0,
                (liveLawsuit?.finalDeadlineAbsWeek ?? curAbsWeek + 2) - curAbsWeek
            );
            const outcomeBanner =
                liveLawsuit?.outcomeSummary || offer.outcomeText || 'Lawsuit Settled & Paid';

            return (
                <div className="mt-6 pt-4 border-t border-zinc-700 space-y-3">
                    <div className="bg-red-950/30 border border-red-800/60 rounded-lg p-3 text-sm space-y-1.5">
                        <div className="flex justify-between">
                            <span className="text-zinc-400">Plaintiff:</span>
                            <span className="font-bold text-white">{effectivePlaintiff}</span>
                        </div>
                        {effectiveFine && effectiveFine > 0 ? (
                            <div className="flex justify-between">
                                <span className="text-zinc-400">5% Late / Ignore Fine:</span>
                                <span className="font-bold text-amber-400">+${effectiveFine.toLocaleString()}</span>
                            </div>
                        ) : null}
                        <div className="flex justify-between">
                            <span className="text-zinc-400">Total Lawsuit Claim:</span>
                            <span className="font-bold text-red-400">${effectiveAmount.toLocaleString()}</span>
                        </div>
                        {!isResolved && effectiveStatus === 'pending' && (
                            <div className="flex justify-between pt-1 border-t border-red-900/40 text-xs">
                                <span className="text-zinc-400">Response Deadline:</span>
                                <span className="font-semibold text-amber-300">
                                    {initialWeeksLeft} week{initialWeeksLeft === 1 ? '' : 's'} left (5% fine if ignored)
                                </span>
                            </div>
                        )}
                        {!isResolved && effectiveStatus === 'final_warning' && (
                            <div className="flex justify-between pt-1 border-t border-red-900/40 text-xs">
                                <span className="text-amber-300 font-semibold">FINAL 2-WEEK WARNING:</span>
                                <span className="font-bold text-red-300">
                                    {finalWeeksLeft} week{finalWeeksLeft === 1 ? '' : 's'} until auto-loss
                                </span>
                            </div>
                        )}
                    </div>

                    {offer.outcomeText && !isResolved && (
                        <div className="text-xs font-medium p-2.5 bg-amber-950/50 border border-amber-500/40 text-amber-300 rounded-lg text-center">
                            {offer.outcomeText}
                        </div>
                    )}

                    {!isResolved ? (
                        <div className="space-y-2.5">
                            <button
                                onClick={() => dispatch({ type: 'PAY_LAWSUIT', payload: { emailId: email.id, lawsuitId: offer.lawsuitId } })}
                                disabled={!canAfford}
                                className="w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg bg-red-600 hover:bg-red-500 disabled:bg-zinc-700 disabled:text-zinc-400 text-white"
                            >
                                {canAfford ? `Pay Lawsuit Settlement ($${effectiveAmount.toLocaleString()})` : `Insufficient Funds ($${effectiveAmount.toLocaleString()} Required)`}
                            </button>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    onClick={() => dispatch({ type: 'FIGHT_LAWSUIT', payload: { emailId: email.id, lawsuitId: offer.lawsuitId } })}
                                    className="h-11 font-bold py-2 px-3 rounded-lg transition-colors bg-amber-600 hover:bg-amber-500 text-white text-sm"
                                >
                                    Fight in Court
                                </button>
                                <button
                                    onClick={() => dispatch({ type: 'COUNTERSUE_LAWSUIT', payload: { emailId: email.id, lawsuitId: offer.lawsuitId } })}
                                    className="h-11 font-bold py-2 px-3 rounded-lg transition-colors bg-indigo-600 hover:bg-indigo-500 text-white text-sm"
                                >
                                    Countersue
                                </button>
                            </div>
                            <button
                                onClick={() => dispatch({ type: 'IGNORE_LAWSUIT', payload: { emailId: email.id, lawsuitId: offer.lawsuitId } })}
                                className="w-full h-10 font-semibold py-2 px-4 rounded-lg transition-colors bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-300 text-sm"
                            >
                                {effectiveStatus === 'final_warning' ? 'Continue Ignoring (Auto-Loss After 2 Weeks)' : 'Ignore Lawsuit'}
                            </button>
                        </div>
                    ) : (
                        <div
                            className={`text-center font-semibold p-3 rounded-lg border ${
                                effectiveStatus === 'won' || effectiveStatus === 'counter_won'
                                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                                    : effectiveStatus === 'lost'
                                    ? 'bg-red-950/50 border-red-500/40 text-red-300'
                                    : 'bg-zinc-700/50 border-zinc-600 text-zinc-200'
                            }`}
                        >
                            {outcomeBanner}
                        </div>
                    )}
                </div>
            );
        }

        if (email.offer.type === 'businessAcquisitionOffer') {
            const offer = email.offer;
            const liveBrand = (activeArtistData?.businesses || []).find((b) => b.id === offer.businessId);
            const alreadyAcquired = Boolean(liveBrand?.acquiredBy);
            const companyMeta = ACQUIRING_COMPANIES.find((c) => c.id === offer.companyId);
            const blackLogoUrl = buildAcquirerBlackLogoUrl(offer.companyName, companyMeta?.logoStyle);

            return (
                <div className="mt-6 pt-4 border-t border-zinc-700 space-y-3">
                    <div className="bg-zinc-900/90 border border-zinc-700 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-3">
                            <img
                                src={blackLogoUrl}
                                alt={offer.companyName}
                                className="w-14 h-14 rounded-lg border border-zinc-700 bg-black shrink-0 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-black text-base text-white truncate">{offer.companyName}</h3>
                                    <span className="px-2 py-0.5 rounded text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                                        +{offer.premiumPercent}% Premium
                                    </span>
                                </div>
                                <p className="text-xs text-zinc-400">
                                    Acquisition Offer for <strong className="text-white">{offer.businessName}</strong>
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800 text-sm">
                            <div>
                                <span className="text-xs text-zinc-400 block">Estimated Brand Value</span>
                                <span className="font-bold text-white">${offer.valuation.toLocaleString()}</span>
                            </div>
                            <div className="text-right">
                                <span className="text-xs text-zinc-400 block">Total Cash Buyout</span>
                                <span className="font-black text-emerald-400">${offer.offerAmount.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {offer.isAccepted ? (
                        <div className="text-center font-semibold p-3 bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 rounded-lg">
                            Acquisition Accepted &mdash; Sold to {offer.companyName} for ${offer.offerAmount.toLocaleString()}
                        </div>
                    ) : offer.isDeclined ? (
                        <div className="text-center font-semibold p-3 bg-zinc-800/80 border border-zinc-700 text-zinc-400 rounded-lg">
                            Offer Declined
                        </div>
                    ) : alreadyAcquired ? (
                        <div className="text-center font-semibold p-3 bg-zinc-800/80 border border-zinc-700 text-zinc-300 rounded-lg">
                            {offer.businessName} has already been acquired by {liveBrand?.acquiredBy?.companyName}.
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            <button
                                onClick={() =>
                                    dispatch({
                                        type: 'ACCEPT_BUSINESS_ACQUISITION',
                                        payload: {
                                            businessId: offer.businessId,
                                            offerId: offer.offerId,
                                            emailId: email.id,
                                        },
                                    })
                                }
                                className="w-full h-12 font-black py-2 px-4 rounded-lg transition-colors shadow-lg bg-emerald-500 hover:bg-emerald-400 text-black"
                            >
                                Accept Acquisition (${offer.offerAmount.toLocaleString()})
                            </button>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    onClick={() =>
                                        dispatch({
                                            type: 'DECLINE_BUSINESS_ACQUISITION',
                                            payload: {
                                                businessId: offer.businessId,
                                                offerId: offer.offerId,
                                                emailId: email.id,
                                            },
                                        })
                                    }
                                    className="h-10 font-bold py-2 px-3 rounded-lg transition-colors bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-300 text-sm"
                                >
                                    Decline Offer
                                </button>
                                <button
                                    onClick={() => {
                                        dispatch({ type: 'CHANGE_TAB', payload: 'Business' });
                                        dispatch({ type: 'CHANGE_VIEW', payload: 'game' });
                                    }}
                                    className="h-10 font-bold py-2 px-3 rounded-lg transition-colors bg-zinc-800 hover:bg-zinc-700 border border-amber-500/40 text-amber-300 text-sm"
                                >
                                    Compare in Business
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        if (email.offer.type === 'featureRelease') return null;

        let buttonText = '';
        let buttonClass = '';
        let acceptedText = '';
        let isAccepted = false;
        let isActionable = true;

        switch(email.offer.type) {
            case 'geniusInterview':
                buttonText = "Accept & Create 'Verified' Video";
                buttonClass = "bg-yellow-400 hover:bg-yellow-500 text-black shadow-yellow-400/20";
                acceptedText = "Jeenius Offer Accepted";
                isAccepted = email.offer.isAccepted;
                break;
            case 'onTheRadarOffer':
                buttonText = "Accept On The Radar Performance";
                buttonClass = "bg-green-500 hover:bg-green-600 text-white shadow-green-500/20";
                acceptedText = "On The Radar Offer Accepted";
                isAccepted = email.offer.isAccepted;
                break;
            case 'trshdOffer':
                buttonText = "Accept TRSH'D Performance";
                buttonClass = "bg-[#FFC700] hover:bg-yellow-500 text-black shadow-yellow-400/20";
                acceptedText = "TRSH'D Offer Accepted";
                isAccepted = email.offer.isAccepted;
                break;
            case 'fallonOffer':
                buttonText = `Accept ${email.offer.offerType} on The Tonight Show`;
                buttonClass = "bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/20";
                acceptedText = "Tonight Show Offer Accepted";
                isAccepted = email.offer.isAccepted;
                break;
            case 'grammySubmission':
                buttonText = "Submit For GRAMAYS";
                buttonClass = "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-400/20";
                acceptedText = "Submissions Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'grammyNominations':
                if (email.offer.hasPerformanceOffer) {
                    buttonText = "Accept GRAMAYS Performance";
                    buttonClass = "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-400/20";
                    acceptedText = "Performance Accepted";
                    isAccepted = !!email.offer.isPerformanceAccepted;
                } else {
                    isActionable = false;
                }
                break;
            case 'vmaRedCarpet':
                buttonText = "Attend Red Carpet";
                buttonClass = "bg-zinc-800 hover:bg-zinc-700 text-white shadow-zinc-800/20";
                acceptedText = "You are attending the VMAs";
                isAccepted = !!email.offer.isAttending;
                break;
            case 'grammyRedCarpet':
                buttonText = "Attend Red Carpet";
                buttonClass = "bg-red-500 hover:bg-red-600 text-white shadow-red-500/20";
                acceptedText = "You are attending the GRAMAYS";
                isAccepted = !!email.offer.isAttending;
                break;
            case 'oscarRedCarpet':
                buttonText = "Attend Red Carpet";
                buttonClass = "bg-yellow-500 hover:bg-yellow-600 text-black shadow-yellow-500/20";
                acceptedText = "You are attending the Racros";
                isAccepted = !!email.offer.isAttending;
                break;
            case 'amaSubmission':
                buttonText = "Submit For MAMs";
                buttonClass = "bg-red-600 hover:bg-red-700 text-white shadow-red-600/20";
                acceptedText = "Submissions Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'amaNominations':
                if (email.offer.hasPerformanceOffer) {
                    buttonText = "Accept MAMs Performance";
                    buttonClass = "bg-red-600 hover:bg-red-700 text-white shadow-red-600/20";
                    acceptedText = "Performance Accepted";
                    isAccepted = !!email.offer.isPerformanceAccepted;
                } else {
                    isActionable = false;
                }
                break;
            case 'amaRedCarpet':
                buttonText = "Attend Red Carpet";
                buttonClass = "bg-red-600 hover:bg-red-700 text-white shadow-red-600/20";
                acceptedText = "You are attending the MAMs";
                isAccepted = !!email.offer.isAttending;
                break;
            case 'britSubmission':
                buttonText = "Submit For The BRITs";
                buttonClass = "bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-500 hover:to-blue-500 text-white shadow-red-600/20";
                acceptedText = "BRITs Submissions Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'britNominations':
                if (email.offer.hasPerformanceOffer) {
                    buttonText = "Accept BRITs Live Performance";
                    buttonClass = "bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-500 hover:to-blue-500 text-white shadow-red-600/20";
                    acceptedText = "Performance Accepted";
                    isAccepted = !!email.offer.isPerformanceAccepted;
                } else {
                    isActionable = false;
                }
                break;
            case 'britRedCarpet':
                buttonText = "Attend BRITs Red Carpet";
                buttonClass = "bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-500 hover:to-blue-500 text-white shadow-red-600/20";
                acceptedText = "Attending The BRIT Awards Red Carpet";
                isAccepted = !!email.offer.isAttending;
                break;
            case 'dadaSubmission':
                buttonText = "Submit For DADA Awards";
                buttonClass = "bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-white shadow-fuchsia-600/20";
                acceptedText = "DADA Submissions Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'dadaNominations':
                if (email.offer.hasPerformanceOffer) {
                    buttonText = "Accept DADA Awards Live Stage";
                    buttonClass = "bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-white shadow-fuchsia-600/20";
                    acceptedText = "Stage Performance Locked In";
                    isAccepted = !!email.offer.isPerformanceAccepted;
                } else {
                    isActionable = false;
                }
                break;
            case 'dadaRedCarpet':
                buttonText = "Attend DADA Seoul Red Carpet";
                buttonClass = "bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-white shadow-fuchsia-600/20";
                acceptedText = "Attending DADA Awards Red Carpet";
                isAccepted = !!email.offer.isAttending;
                break;
            case 'goldenGlobeNominations':
                buttonText = "Attend Ceremony";
                buttonClass = "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-400/20";
                acceptedText = "Attending Ceremony";
                isAccepted = !!email.offer.isAttending;
                break;
            case 'goldenGlobeRedCarpet':
                buttonText = "Attend Red Carpet";
                buttonClass = "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-400/20";
                acceptedText = "You are attending the Globe Actor Awards";
                isAccepted = !!email.offer.isAccepted;
                break;
            case 'goldenGlobeSubmission':
                buttonText = "Submit For Globe Actor Awards";
                buttonClass = "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-400/20";
                acceptedText = "Submissions Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'oscarSubmission':
                buttonText = "Submit For Racros";
                buttonClass = "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-400/20";
                acceptedText = "Submissions Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'kaiStreamSetup':
                buttonText = "Setup Twich Stream";
                buttonClass = "bg-[#9146FF] hover:bg-[#7d5bbe] text-white shadow-[#9146FF]/20";
                acceptedText = "Stream Setup Completed";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'oscarNominations':
                if (email.offer.hasPerformanceOffer) {
                    buttonText = "Accept Racros Performance";
                    buttonClass = "bg-amber-400 hover:bg-amber-500 text-black shadow-amber-400/20";
                    acceptedText = "Performance Accepted";
                    isAccepted = !!email.offer.isPerformanceAccepted;
                } else {
                    isActionable = false;
                }
                break;
            case 'onlyfansRequest':
                buttonText = `Accept Request ($${formatNumber(email.offer.payout)})`;
                buttonClass = "bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/20";
                acceptedText = "Request Fulfilled";
                isAccepted = email.offer.isFulfilled;
                break;
            case 'fifaWorldCupOffer':
                buttonText = 'Accept FIFA Offer';
                buttonClass = 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/20';
                acceptedText = 'Offer Accepted';
                isAccepted = email.offer.isAccepted;
                break;
            case 'soundtrackOffer':
                buttonText = `Contribute to "${email.offer.albumTitle}"`;
                buttonClass = "bg-purple-500 hover:bg-purple-600 text-white shadow-purple-500/20";
                acceptedText = "Soundtrack Contribution Accepted";
                isAccepted = email.offer.isAccepted;
                break;
            case 'eventInvitation':
                buttonText = `Attend ${email.offer.eventName}`;
                buttonClass = "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20";
                acceptedText = "Attending Event";
                isAccepted = email.offer.isAccepted;
                break;
            case 'vogueOffer':
                buttonText = `Accept ${email.offer.magazine.replace('Vogue', 'Vogh')} Cover`;
                buttonClass = "bg-zinc-200 hover:bg-zinc-300 text-black";
                acceptedText = "Vogh Offer Accepted";
                isAccepted = email.offer.isAccepted;
                break;
            case 'npcContractRenewal':
                buttonText = `Manage Label Roster`;
                buttonClass = "bg-red-600 hover:bg-red-500 text-white shadow-red-500/20";
                acceptedText = "";
                isAccepted = false; // Always jump to ManageLabel
                break;
            case 'featureOffer':
                buttonText = `Accept Feature`;
                buttonClass = "bg-green-500 hover:bg-green-600 text-white shadow-green-500/20";
                acceptedText = "Feature Accepted";
                isAccepted = email.offer.isAccepted;
                break;
            case 'featureVideoOffer':
                buttonText = `Shoot Music Video`;
                buttonClass = "bg-red-600 hover:bg-red-700 text-white shadow-red-600/20";
                acceptedText = "Shooting Scheduled";
                isAccepted = email.offer.isAccepted;
                break;
            case 'promoInterview':
                buttonText = `Schedule Interview`;
                buttonClass = "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20";
                acceptedText = "Interview Scheduled";
                isAccepted = email.offer.isAccepted;
                break;
            case 'actingPremiere':
                buttonText = "Attend Premiere";
                buttonClass = "bg-[#f5c518] hover:bg-[#f5c518]/90 text-black shadow-[#f5c518]/20";
                acceptedText = "You attended the premiere!";
                isAccepted = !!email.offer.isAccepted;
                break;
            case 'coachellaOffer':
                buttonText = "Submit for Coachella";
                buttonClass = "bg-[#ff8a65] hover:bg-[#ff7043] text-black shadow-orange-500/20";
                acceptedText = "Submission Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'coachellaSelection':
                buttonText = email.offer.isSetlistSelected ? "Update Setlist" : "Select Setlist";
                buttonClass = "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-black shadow-orange-500/20";
                acceptedText = "Setlist Confirmed";
                isAccepted = false;
                break;
            case 'coachellaLiveAlbumOffer':
                buttonText = email.offer.isReleased ? "View Album" : "Record Live Coachella Album";
                buttonClass = "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-black font-bold shadow-orange-500/20";
                acceptedText = "Album Released!";
                isAccepted = !!email.offer.isReleased;
                break;
            case 'tvPerformanceOffer':
                buttonText = `Film ${email.offer.showName} Performance`;
                buttonClass = "bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white shadow-fuchsia-600/20";
                acceptedText = "TV Performance Filmed";
                isAccepted = !!email.offer.isAccepted;
                break;
            case 'festivalOffer':
                buttonText = `Submit for ${email.offer.eventName}`;
                buttonClass = "bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-black font-bold shadow-rose-500/20";
                acceptedText = "Submission Sent";
                isAccepted = email.offer.isSubmitted;
                break;
            case 'festivalSelection':
                buttonText = email.offer.isSetlistSelected ? "Update Setlist" : "Select Setlist";
                buttonClass = "bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-black font-bold shadow-rose-500/20";
                acceptedText = "Setlist Confirmed";
                isAccepted = false;
                break;
        }

        if (!isActionable) return null;
        
        return (
            <div className="mt-6 pt-4 border-t border-zinc-700">
                {!isAccepted ? (
                    <button onClick={handleAcceptOffer} className={`w-full h-12 font-bold py-2 px-4 rounded-lg transition-colors shadow-lg ${buttonClass}`}>{buttonText}</button>
                ) : (
                    <div className="text-center font-semibold p-3 bg-zinc-700/50 rounded-lg">{acceptedText}</div>
                )}
            </div>
        )
    }

    return (
        <div className="h-full w-full bg-[#1c1c1e] text-white flex flex-col">
            {email.offer?.type === 'soundtrackOffer' && (
                <ConfirmationModal
                    isOpen={showSoundtrackConfirm}
                    onClose={() => setShowSoundtrackConfirm(false)}
                    onConfirm={() => {
                        if (email.offer?.type === 'soundtrackOffer') {
                            dispatch({ type: 'ACCEPT_SOUNDTRACK_OFFER', payload: { albumTitle: email.offer.albumTitle, emailId: email.id } });
                            setShowSoundtrackConfirm(false);
                        }
                    }}
                    title="Accept Soundtrack Offer?"
                    message={`Are you sure you want to contribute to the "${email.offer.albumTitle}" soundtrack? This will take you to the contribution screen.`}
                    confirmText="Yes"
                    cancelText="No"
                />
            )}
             <header className="p-4 flex items-center gap-4 sticky top-0 bg-[#1c1c1e]/80 backdrop-blur-sm z-10 border-b border-white/10">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10">
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <h1 className="text-xl font-bold truncate">{email.subject}</h1>
            </header>
            <main className="flex-grow overflow-y-auto p-4 space-y-4">
                <div className="flex items-center gap-4">
                    <SenderAvatar email={email} />
                    <div className="flex-grow">
                        <p className="font-semibold text-white">{email.sender}</p>
                        <p className="text-sm text-zinc-400">to me</p>
                    </div>
                    <p className="text-xs text-zinc-500 text-right">{formattedDate}</p>
                </div>
                <div className="whitespace-pre-wrap text-zinc-300 leading-relaxed pt-4 border-t border-zinc-700 mt-4">
                    {email.body || email.content}
                </div>
                {renderOffer()}
                {email.offer?.type === 'coachellaSelection' && (
                    <CoachellaSetlistModal
                        isOpen={isCoachellaModalOpen}
                        onClose={() => setIsCoachellaModalOpen(false)}
                        slot={email.offer.slot}
                        stage={email.offer.stage}
                        emailId={email.id}
                    />
                )}
                {email.offer?.type === 'coachellaLiveAlbumOffer' && (
                    <CoachellaLiveAlbumModal
                        isOpen={isCoachellaLiveAlbumModalOpen}
                        onClose={() => setIsCoachellaLiveAlbumModalOpen(false)}
                        emailId={email.id}
                        year={email.offer?.year}
                    />
                )}
                {email.offer?.type === 'festivalSelection' && (
                    <FestivalSetlistModal
                        isOpen={isFestivalModalOpen}
                        onClose={() => setIsFestivalModalOpen(false)}
                        eventId={email.offer.eventId}
                        eventName={email.offer.eventName}
                        year={email.offer.year}
                        slot={email.offer.slot}
                        stage={email.offer.stage}
                        emailId={email.id}
                    />
                )}
            </main>
        </div>
    );
};


const InboxView: React.FC = () => {
    const { dispatch, activeArtist, activeArtistData } = useGame();
    const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
    const [visibleEmailCount, setVisibleEmailCount] = useState(30);

    const inbox = activeArtistData?.inbox ?? [];

    useEffect(() => {
        if (activeArtist && activeArtistData && !selectedEmail) {
            dispatch({ type: 'MARK_INBOX_READ' });
        }
    }, [dispatch, selectedEmail, activeArtist, activeArtistData]);

    const filteredInbox = useMemo(() => {
        const query = searchQuery.toLowerCase();
        let list = inbox.filter(e => e != null);
        if (query) {
            list = list.filter(e => 
                e.subject?.toLowerCase().includes(query) || 
                e.sender?.toLowerCase().includes(query) || 
                e.body?.toLowerCase().includes(query) ||
                e.content?.toLowerCase().includes(query)
            );
        }
        return list.sort((a, b) => {
            const dateA = a.date || { year: 1, week: 1 };
            const dateB = b.date || { year: 1, week: 1 };
            return (dateB.year * 52 + dateB.week) - (dateA.year * 52 + dateA.week);
        });
    }, [inbox, searchQuery]);

    if (!activeArtist || !activeArtistData) return null;

    if (selectedEmail) {
        const currentEmail = inbox.find(e => e.id === selectedEmail.id) || selectedEmail;
        return <EmailDetailView email={currentEmail} onBack={() => setSelectedEmail(null)} />;
    }

    return (
        <div className="h-full w-full bg-[#1c1c1e] text-white flex flex-col">
            <ConfirmationModal
                isOpen={showDeleteAllModal}
                onClose={() => setShowDeleteAllModal(false)}
                onConfirm={() => {
                    dispatch({ type: 'DELETE_ALL_EMAILS' });
                    setShowDeleteAllModal(false);
                }}
                title="Delete All Emails?"
                message="Are you sure you want to permanently delete all emails in your inbox? This action cannot be undone."
                confirmText="Delete All"
                cancelText="Cancel"
            />
            <header className="p-4 sticky top-0 bg-[#1c1c1e]/80 backdrop-blur-sm z-10 space-y-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => dispatch({type: 'CHANGE_VIEW', payload: 'game'})} className="p-2 rounded-full hover:bg-white/10">
                        <MenuIcon className="w-6 h-6" />
                    </button>
                    <div className="flex-grow bg-zinc-700/80 rounded-full h-12 flex items-center px-4">
                        <input
                            type="text"
                            placeholder="Search in mail"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent text-white outline-none w-full placeholder:text-zinc-400"
                        />
                    </div>
                    <img src={activeArtist.image} alt={activeArtist.name} className="w-10 h-10 rounded-full object-cover" />
                </div>
            </header>
            <main className="flex-grow overflow-y-auto">
                <div className="px-4 py-2 flex items-center justify-between">
                    <h1 className="text-xs font-semibold uppercase text-zinc-400">Primary ({inbox.length})</h1>
                    {inbox.length > 0 && (
                        <button
                            onClick={() => setShowDeleteAllModal(true)}
                            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-medium px-2.5 py-1 rounded bg-red-950/40 hover:bg-red-900/50 border border-red-800/40 transition-colors"
                        >
                            <TrashIcon className="w-3.5 h-3.5" />
                            Delete All
                        </button>
                    )}
                </div>
                {filteredInbox.length > 0 ? (
                    <div>
                        {filteredInbox.slice(0, visibleEmailCount).map(email => <EmailItem key={email.id} email={email} onClick={() => setSelectedEmail(email)} />)}
                        {visibleEmailCount < filteredInbox.length && (
                            <div className="p-4 flex justify-center">
                                <button
                                    onClick={() => setVisibleEmailCount(c => c + 30)}
                                    className="px-5 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-zinc-200 transition-colors"
                                >
                                    Load More Emails ({filteredInbox.length - visibleEmailCount} remaining)
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <p className="text-center text-zinc-500 p-8">
                        {searchQuery ? 'No emails match your search.' : 'Your inbox is empty.'}
                    </p>
                )}
            </main>
        </div>
    );
};

export default InboxView;
