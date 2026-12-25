import React from 'react';
import { ArtistData, GameView } from '../types';
import { canUseLite } from '../utils/redmicPlus';
import SpotifyIcon from '../components/icons/SpotifyIcon';
import YouTubeIcon from '../components/icons/YouTubeIcon';
import XIcon from '../components/icons/XIcon';
import MicrophoneIcon from '../components/icons/MicrophoneIcon';
import BuildingOfficeIcon from '../components/icons/BuildingOfficeIcon';
import ShoppingBagIcon from '../components/icons/ShoppingBagIcon';
import MegaphoneIcon from '../components/icons/MegaphoneIcon';
import DollarIcon from '../components/icons/DollarIcon';
import ITunesIcon from '../components/icons/ITunesIcon';
import TrophyIcon from '../components/icons/TrophyIcon';
import ChartBarIcon from '../components/icons/ChartBarIcon';
import ArrowUpOnBoxIcon from '../components/icons/ArrowUpOnBoxIcon';
import TicketIcon from '../components/icons/TicketIcon';
import AppleMusicIcon from '../components/icons/AppleMusicIcon';
import OscarAwardIcon from '../components/icons/OscarAwardIcon';
import GoogleIcon from '../components/icons/GoogleIcon';
import RedditIcon from '../components/icons/RedditIcon';
import VogueIcon from '../components/icons/VogueIcon';
import RollingStoneIcon from '../components/icons/RollingStoneIcon';
import TikTokIcon from '../components/icons/TikTokIcon';
import TicBoostIcon from '../components/icons/TicBoostIcon';
import RiaaIcon from '../components/icons/RiaaIcon';
import InstagramIcon from '../components/icons/InstagramIcon';
import KiwiIcon from '../components/icons/KiwiIcon';
import DadaAwardIcon from '../components/icons/DadaAwardIcon';

export interface AppInfo {
    name: string;
    description: string;
    icon: React.ReactNode;
    view: GameView;
    bgColor?: string;
    iconColor?: string;
    textColor?: string;
}

export interface AppCategory {
    title: string;
    apps: AppInfo[];
}

export const APP_CATEGORIES: AppCategory[] = [
    {
        title: 'Music & Audio',
        apps: [
            { name: 'Greenify', description: 'Stream your music', icon: <SpotifyIcon className="w-8 h-8" />, view: 'spotify', bgColor: '#1DB954' },
            { name: 'Peache Music', description: 'Explore your catalog', icon: <AppleMusicIcon className="w-8 h-8" />, view: 'appleMusic', bgColor: '#fa243c' },
            { name: 'Kiwi', description: 'K-Pop Asia charts & profile', icon: <KiwiIcon className="w-8 h-8" />, view: 'kiwi', bgColor: '#00CD3C' },
            { name: 'Studio', description: 'Record your next hit song', icon: <MicrophoneIcon className="w-8 h-8" />, view: 'studio', bgColor: '#ef4444' },
            { name: 'Release Hub', description: 'Release unreleased music', icon: <ArrowUpOnBoxIcon className="w-8 h-8" />, view: 'releaseHub', bgColor: '#6366f1' },
            { name: 'uTunes', description: 'Climb the download charts', icon: <ITunesIcon className="w-8 h-8" />, view: 'itunes', bgColor: '#fa243c' },
            { name: 'Fork n’ Pitch', description: 'Get your music reviewed', icon: <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 fill-current"><title>Fork n’ Pitch</title><path d="M19.505 15.867v-3.32c0-1.74-1.29-2.31-2.07-2.31-.69 0-1.12.3-1.12.72 0 .54.495.69 1.125.84l2.19.495c2.31.525 3.51 1.74 3.51 4.155v3.375c0 3.315-2.73 4.155-5.61 4.155-2.715 0-5.415-.81-5.415-4.155v-3.375c0-1.74-1.29-2.31-2.07-2.31-.69 0-1.12.3-1.12.72 0 .54.495.69 1.125.84l2.19.495c2.31.525 3.51 1.74 3.51 4.155v3.32c0 2.22-1.26 3.75-4.59 3.75-2.925 0-4.2-1.2-4.2-3.75V.012h4.59v12.42c0 1.74 1.29 2.31 2.07 2.31.69 0 1.12-.3 1.12-.72 0-.54-.495-.69-1.125-.84l-2.19-.495c-2.31-.525-3.51-1.74-3.51-4.155V.012h4.59v12.42c0 1.74 1.29 2.31 2.07 2.31.69 0 1.12-.3 1.12-.72 0-.54-.495-.69-1.125-.84l-2.19-.495c-2.31-.525-3.51-1.74-3.51-4.155V.012h4.59v12.42c0 2.22 1.26 3.75 4.59 3.75 2.925 0 4.2-1.2 4.2-3.75V.012h-4.59v12.51c0 1.74-1.29 2.31-2.07 2.31-.69 0-1.12.3-1.12.72 0 .54.495.69 1.125.84l2.19.495c2.31.525 3.51 1.74 3.51 4.155z"></path></svg>, view: 'pitchfork', bgColor: '#000000' },
            { name: 'AlbumCritic', description: 'Critic & fan album scores', icon: <span className="font-black text-xl tracking-tight text-[#59c36a]">AC</span>, view: 'albumCritic', bgColor: '#1b1b1e', iconColor: '#59c36a' },
        ]
    },
    {
        title: 'Social & Video',
        apps: [
            { name: 'OurSpace', description: 'A place for friends', icon: <span className="font-bold text-lg text-[#003399]">Our</span>, view: 'myspace', bgColor: '#e9e9e9' },
            { name: 'DBMI', description: 'Movies, TV and Celebrities', icon: <span className="font-bold text-xl text-black">DBMI</span>, view: 'imdb', bgColor: '#f5c518' },
            { name: 'TV & Film', description: 'Start your own shows & movies', icon: <span className="font-bold text-xl text-amber-400">TV</span>, view: 'tvAndFilm', bgColor: '#18181b' },
            { name: 'TocTic', description: 'Make short videos', icon: <TikTokIcon className="w-8 h-8" />, view: 'tiktok', bgColor: '#000000', iconColor: '#25F4EE' },
            { name: 'IG', description: 'Share photos visually', icon: <InstagramIcon className="w-9 h-9" />, view: 'instagram', bgColor: '#18181b' },
            { name: 'Gaggle', description: 'Search the web', icon: <GoogleIcon className="w-8 h-8" />, view: 'google', bgColor: '#FFFFFF', iconColor: '#000000' },
            { name: 'Weirddit', description: 'Read popheads', icon: <RedditIcon className="w-8 h-8" />, view: 'reddit', bgColor: '#FF4500', iconColor: '#FFFFFF' },
            { name: 'Vogh', description: 'Fashion & Style', icon: <VogueIcon className="w-8 h-8" />, view: 'vogue', bgColor: '#FFFFFF', iconColor: '#000000' },
            { name: 'Falling Rocks', description: 'Culture & Music', icon: <RollingStoneIcon className="w-8 h-8" />, view: 'rollingstone', bgColor: '#DC2626', iconColor: '#FFFFFF' },
            { name: 'Y', description: 'Connect with fans worldwide', icon: <XIcon className="w-7 h-7" />, view: 'x', bgColor: '#000000' },
            { name: 'TV', description: 'Music Television', icon: <span className="font-black text-2xl italic">TV</span>, view: 'mtv', bgColor: '#000000' },
            { name: 'YouView', description: 'Watch and share videos', icon: <YouTubeIcon className="w-8 h-8" />, view: 'youtube', bgColor: '#FF0000' },
            { name: 'REVO', description: 'Distribute your music videos', icon: <span className="font-black text-2xl italic">REVO</span>, view: 'vevo', bgColor: '#FF0000' },
            { name: 'YouView Studio', description: 'Analyze your channel performance', icon: <YouTubeIcon className="w-8 h-8" />, view: 'youtubeStudio', bgColor: '#282828' },
            { name: 'YouView Music', description: 'Stream ad-free music', icon: <YouTubeIcon className="w-8 h-8" />, view: 'youtubeMusic', bgColor: '#000000' },
            { name: 'PrivatePays', description: 'Monetize exclusive content', icon: <span className="font-bold text-2xl">PP</span>, view: 'onlyfansSetup', bgColor: '#00AFF0' },
        ]
    },
    {
        title: 'Business & Promotion',
        apps: [
            { name: 'Hits Radio', description: 'Manage radio airplay', icon: <span className="font-black italic text-xl pr-1">HITS</span>, view: 'radioDash', bgColor: '#000000' },
            { name: 'Labels', description: 'Sign a record deal', icon: <BuildingOfficeIcon className="w-8 h-8" />, view: 'labels', bgColor: '#4b5563' },
            { name: 'Tour', description: 'Plan and manage your tours', icon: <TicketIcon className="w-8 h-8" />, view: 'tours', bgColor: '#026cdf' },
            { name: 'STS (Song to Streaming)', description: 'Digital streaming distribution rights', icon: <span className="font-bold text-xl text-white italic">STS</span>, view: 'ascap', bgColor: '#183b5e' },
            { name: 'Piracy', description: 'Monitor illegal downloads', icon: <span className="font-bold text-xl text-white">LW</span>, view: 'limewire', bgColor: '#2B8B3B' },
            { name: 'Payola', description: 'Influence the industry', icon: <MegaphoneIcon className="w-8 h-8" />, view: 'promote', bgColor: '#ef4444' },
            { name: 'TicBoost', description: 'Fund viral TocTic creator campaigns', icon: <TicBoostIcon className="w-8 h-8" />, view: 'ticBoost', bgColor: '#FFE600', iconColor: '#0A0A0A', textColor: '#0A0A0A' },
            { name: 'Gigs', description: 'Perform live shows', icon: <MicrophoneIcon className="w-8 h-8" />, view: 'gigs', bgColor: '#a855f7' },
            { name: 'Merch Store', description: 'Sell vinyls, CDs, and more', icon: <ShoppingBagIcon className="w-8 h-8" />, view: 'merchStore', bgColor: '#ec4899' },
            { name: 'Brand Store', description: 'Official consumer brand storefront & products', icon: <ShoppingBagIcon className="w-8 h-8 text-amber-300" />, view: 'businessStore', bgColor: '#d97706' },
            { name: 'Catalog', description: 'Manage your assets', icon: <DollarIcon className="w-8 h-8" />, view: 'catalog', bgColor: '#22c55e' },
            { name: 'Crypto', description: 'Make and manage your own cryptocurrency', icon: <span className="font-bold text-xl text-white">₿</span>, view: 'crypto', bgColor: '#f59e0b' },
        ]
    },
    {
        title: 'Charts & Career',
        apps: [
            { name: 'British Charts', description: 'British Singles & Albums Chart', icon: <span className="font-bold text-xl text-white">UK</span>, view: 'ukChart', bgColor: '#0024f0' },
            { name: 'Greenify Charts', description: 'Top 50 Global', icon: <SpotifyIcon className="w-8 h-8" />, view: 'spotifyChart', bgColor: '#1DB954' },
            { name: 'Kworb Data', description: 'Greenify streaming data & weekly leaderboards', icon: <span className="font-black text-xl text-white">kw</span>, view: 'kworbData', bgColor: '#00247d' },
            { name: 'Peache Music for Artists', description: 'Artist Dashboard', icon: <ITunesIcon className="w-8 h-8" />, view: 'itunesDashboard', bgColor: '#fa243c' },
            { name: 'Greenify Podcasts', description: 'Top podcasts', icon: <SpotifyIcon className="w-8 h-8" />, view: 'spotifyPodcasts', bgColor: '#1DB954' },
            { name: 'Greenify for Creators', description: 'Manage podcasts', icon: <SpotifyIcon className="w-8 h-8" />, view: 'spotifyForCreators', bgColor: '#1DB954' },
            { name: 'Greenify for Artists', description: 'Manage your artist profile', icon: <SpotifyIcon className="w-8 h-8" />, view: 'spotifyForArtists', bgColor: '#1DB954' },
            { name: 'Album Predictions', description: 'Album Sales Predictions', icon: <ChartBarIcon className="w-8 h-8" />, view: 'albumPredictions', bgColor: '#DC2626', textColor: '#ffffff' },
            { name: 'Talk of the Charts', description: 'Early Heat 100 Predictions', icon: <ChartBarIcon className="w-8 h-8" />, view: 'chartPredictions', bgColor: '#d99aff' },
            { name: 'Predictions', description: 'Prediction Markets', icon: <span className="font-extrabold text-[11px] leading-tight text-center text-white">Predict</span>, view: 'kalshi', bgColor: '#00D182' },
            { name: 'GRAMAYS', description: 'Your awards history', icon: <TrophyIcon className="w-8 h-8" />, view: 'grammys', bgColor: '#f59e0b' },
            { name: 'DADA Awards', description: 'K-Pop awards & nominations', icon: <DadaAwardIcon className="w-8 h-8 text-white" />, view: 'dada', bgColor: '#a21caf' },
            { name: 'Racros', description: 'Your film awards history', icon: <OscarAwardIcon className="w-8 h-8" />, view: 'oscars', bgColor: '#c7a34a' },
            { name: 'Globe Actor Awards', description: 'Your TV & film awards history', icon: <TrophyIcon className="w-8 h-8" />, view: 'goldenGlobes', bgColor: '#d97706' },
            { name: 'Achievements', description: 'View career milestones', icon: <TrophyIcon className="w-8 h-8" />, view: 'achievements', bgColor: '#ca8a04' },
            { name: 'Heat Chart History', description: 'Your Heat 100 & Heat 200 stats', icon: <ChartBarIcon className="w-8 h-8" />, view: 'billboardChartHistory', bgColor: '#10B981' },
            { name: 'British Chart History', description: 'Your British Singles & Albums stats', icon: <span className="font-bold text-xl text-white">UK</span>, view: 'ukChartHistory', bgColor: '#0022EB' },
            { name: 'Certifications', description: 'Gold & Platinum Awards', icon: <RiaaIcon className="w-8 h-8" />, view: 'riaa', bgColor: '#333333', iconColor: '#E5E4E2' },
        ]
    },
    {
        title: 'Personal & Life',
        apps: [
            { name: 'Pregnancy Tracker', description: 'Track baby growth & daily insights', icon: <span className="text-2xl">👶</span>, view: 'pregnancyTracker', bgColor: '#f43f5e', iconColor: '#ffffff' },
        ]
    }
];

export const ALL_DEFAULT_APPS: AppInfo[] = APP_CATEGORIES.flatMap(category => category.apps);

export const LEGACY_APP_NAME_TO_VIEW: Record<string, GameView> = {
    'Spotify': 'spotify',
    'Greenify': 'spotify',
    'Apple Music': 'appleMusic',
    'Peache Music': 'appleMusic',
    'Studio': 'studio',
    'Release Hub': 'releaseHub',
    'iTunes': 'itunes',
    'uTunes': 'itunes',
    'Pitchfork': 'pitchfork',
    'Fork n’ Pitch': 'pitchfork',
    'MySpace': 'myspace',
    'OurSpace': 'myspace',
    'IMDb': 'imdb',
    'DBMI': 'imdb',
    'TV & Film': 'tvAndFilm',
    'TikTok': 'tiktok',
    'TocTic': 'tiktok',
    'TicBoost': 'ticBoost',
    'Track Bounty': 'ticBoost',
    'Instagram': 'instagram',
    'IG': 'instagram',
    'Google': 'google',
    'Gaggle': 'google',
    'Reddit': 'reddit',
    'Weirddit': 'reddit',
    'Vogue': 'vogue',
    'Vogh': 'vogue',
    'Rolling Stone': 'rollingstone',
    'Falling Rocks': 'rollingstone',
    'X': 'x',
    'Y': 'x',
    'MTV': 'mtv',
    'TV': 'mtv',
    'YouTube': 'youtube',
    'YouView': 'youtube',
    'Vevo': 'vevo',
    'REVO': 'vevo',
    'YT Studio': 'youtubeStudio',
    'YouView Studio': 'youtubeStudio',
    'YT Music': 'youtubeMusic',
    'YouView Music': 'youtubeMusic',
    'OnlyFans': 'onlyfansSetup',
    'PrivatePays': 'onlyfansSetup',
    'Hits Radio': 'radioDash',
    'Labels': 'labels',
    'Ticketmaster': 'tours',
    'Tour': 'tours',
    'ASCAP': 'ascap',
    'STS (Song to Streaming)': 'ascap',
    'Piracy': 'limewire',
    'Payola': 'promote',
    'Gigs': 'gigs',
    'Merch Store': 'merchStore',
    'Brand Store': 'businessStore',
    'Catalog': 'catalog',
    'Crypto': 'crypto',
    'Official UK Charts': 'ukChart',
    'British Charts': 'ukChart',
    'Spotify Charts': 'spotifyChart',
    'Greenify Charts': 'spotifyChart',
    'Kworb Data': 'kworbData',
    'Apple Music for Artists': 'itunesDashboard',
    'Peache Music for Artists': 'itunesDashboard',
    'Spotify Podcasts': 'spotifyPodcasts',
    'Greenify Podcasts': 'spotifyPodcasts',
    'Spotify for Creators': 'spotifyForCreators',
    'Greenify for Creators': 'spotifyForCreators',
    'Spotify for Artists': 'spotifyForArtists',
    'Greenify for Artists': 'spotifyForArtists',
    'HITS Daily Double': 'albumPredictions',
    'Album Predictions': 'albumPredictions',
    'Talk of the Charts': 'chartPredictions',
    'Kalshi': 'kalshi',
    'Predictions': 'kalshi',
    'GRAMMYs': 'grammys',
    'GRAMAYS': 'grammys',
    'Oscars': 'oscars',
    'Racros': 'oscars',
    'Golden Globes': 'goldenGlobes',
    'Globe Actor Awards': 'goldenGlobes',
    'Achievements': 'achievements',
    'Billboard Chart History': 'billboardChartHistory',
    'Heat Chart History': 'billboardChartHistory',
    'UK Chart History': 'ukChartHistory',
    'British Chart History': 'ukChartHistory',
    'RIAA': 'riaa',
    'Certifications': 'riaa',
    'Pregnancy Tracker': 'pregnancyTracker',
    'AlbumCritic': 'albumCritic',
    'Kiwi': 'kiwi',
    'Melon': 'kiwi',
    'DADA Awards': 'dada',
};

export const getAppDisplayName = (
    view: GameView | string,
    activeArtistData?: ArtistData | null,
    fallbackName?: string
): string => {
    if (canUseLite(activeArtistData)) {
        const customName = activeArtistData?.redMicPro?.customApps?.[view]?.name?.trim();
        if (customName) return customName;
    }
    if (fallbackName) return fallbackName;
    const found = ALL_DEFAULT_APPS.find(app => app.view === view);
    return found?.name || view;
};

export const getAppCustomLogo = (
    view: GameView | string,
    activeArtistData?: ArtistData | null
): string | undefined => {
    if (!canUseLite(activeArtistData)) return undefined;
    return activeArtistData?.redMicPro?.customApps?.[view]?.logoUrl;
};
