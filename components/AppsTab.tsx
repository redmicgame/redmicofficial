import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { GameView } from '../types';
import { getEraConfiguration, isSpotifyUnlockedForPlayer, getPlayerRegion } from '../utils/eraUtils';
import {
    APP_CATEGORIES,
    AppInfo,
    LEGACY_APP_NAME_TO_VIEW,
    getAppDisplayName,
    getAppCustomLogo,
} from '../constants/apps';
import { canUseLite, usePlus } from '../utils/redmicPlus';

const AppItem: React.FC<{ app: AppInfo; onMoveUp?: () => void; onMoveDown?: () => void; isEditing?: boolean }> = ({
    app,
    onMoveUp,
    onMoveDown,
    isEditing,
}) => {
    const { dispatch, activeArtistData } = useGame();
    const displayName = getAppDisplayName(app.view, activeArtistData, app.name);
    const customLogo = getAppCustomLogo(app.view, activeArtistData);

    const handleClick = () => {
        if (isEditing) return;
        if (app.view === 'onlyfansSetup' && activeArtistData?.onlyfans) {
            dispatch({ type: 'CHANGE_VIEW', payload: 'onlyfans' });
        } else {
            dispatch({ type: 'CHANGE_VIEW', payload: app.view });
        }
    };

    return (
        <div className="flex items-center">
            {isEditing && (
                <div className="flex flex-col mr-2 shrink-0">
                    <button onClick={onMoveUp} className="p-1 hover:bg-zinc-800 rounded text-zinc-400">▲</button>
                    <button onClick={onMoveDown} className="p-1 hover:bg-zinc-800 rounded text-zinc-400">▼</button>
                </div>
            )}
            <div
                className="w-16 h-16 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0"
                style={{ backgroundColor: customLogo ? '#18181b' : app.bgColor || '#3f3f46' }}
            >
                {customLogo ? (
                    <img src={customLogo} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                    <div className="p-2 flex items-center justify-center" style={{ color: app.iconColor || '#ffffff' }}>
                        {app.icon}
                    </div>
                )}
            </div>
            <div className="ml-4 flex-grow min-w-0 pr-2">
                <h3 className="font-bold text-lg truncate">{displayName}</h3>
                <p className="text-sm text-zinc-400">{app.description}</p>
            </div>
            {!isEditing && (
                <button
                    onClick={handleClick}
                    className="bg-red-600 text-white font-bold text-sm px-6 py-2 rounded-full hover:bg-red-700 transition-colors flex-shrink-0"
                >
                    OPEN
                </button>
            )}
        </div>
    );
};

const normalizeOrderKey = (key: string): string => {
    return LEGACY_APP_NAME_TO_VIEW[key] || key;
};

const AppsTab: React.FC = () => {
    const { gameState, dispatch, activeArtist } = useGame();
    const [isEditing, setIsEditing] = useState(false);
    const eraConfig = getEraConfiguration(gameState.date.year);
    const activeArtistData = gameState.artistsData[activeArtist?.id || ''];
    const playerRegion = getPlayerRegion(activeArtistData, gameState.soloArtist, gameState.group);
    const spotifyUnlocked = isSpotifyUnlockedForPlayer(playerRegion, gameState.date.year);

    const isAppAvailable = (appView: GameView) => {
        if (
            appView === 'spotify' ||
            appView === 'spotifyForArtists' ||
            appView === 'spotifyChart' ||
            appView === 'kworbData'
        ) {
            return spotifyUnlocked;
        }
        if (appView === 'spotifyPodcasts' || appView === 'spotifyForCreators') {
            return spotifyUnlocked && gameState.date.year >= 2020;
        }
        if (appView === 'appleMusic' || appView === 'itunesDashboard') return eraConfig.streamingActive;
        if (appView === 'itunes') return eraConfig.digitalSalesActive;
        if (appView === 'x') return eraConfig.xAvailable;
        if (appView === 'instagram') return eraConfig.instagramAvailable;
        if (appView === 'tiktok' || appView === 'ticBoost') return eraConfig.tiktokAvailable;
        if (appView === 'myspace') return eraConfig.myspaceAvailable;
        if (appView === 'youtube' || appView === 'youtubeStudio') return eraConfig.youtubeAvailable;
        if (appView === 'youtubeMusic') return eraConfig.youtubeAvailable && gameState.date.year >= 2015;
        if (appView === 'mtv') return gameState.date.year >= 1975 && gameState.date.year <= 2009;
        if (appView === 'onlyfansSetup') return eraConfig.onlyfansAvailable;
        if (appView === 'reddit') return gameState.date.year >= 2012;
        if (appView === 'limewire') return gameState.date.year >= 1999 && gameState.date.year <= 2008;
        if (appView === 'ascap') return gameState.date.year >= 2008;
        if (appView === 'pregnancyTracker') {
            return Boolean(activeArtistData?.pregnancy);
        }
        if (appView === 'merchStore' && gameState.date.year >= 2005) {
            return true;
        }
        return true;
    };

    const essentialViews: GameView[] = (
        ['spotify', 'spotifyForArtists', 'spotifyChart', 'catalog', 'x'] as GameView[]
    ).filter(isAppAvailable);

    const essentialApps = APP_CATEGORIES.flatMap(cat => cat.apps).filter(app =>
        essentialViews.includes(app.view)
    );

    usePlus();
    const hasRedMicPro = canUseLite(activeArtistData);
    const customOrder = hasRedMicPro ? (activeArtistData?.redMicPro?.appOrder || []).map(normalizeOrderKey) : [];

    const moveApp = (list: AppInfo[], index: number, direction: -1 | 1) => {
        if (index + direction < 0 || index + direction >= list.length) return;
        const appA = list[index].view;
        const appB = list[index + direction].view;

        let newOrder = [...customOrder];
        if (newOrder.length === 0) {
            newOrder = Array.from(
                new Set([
                    ...essentialApps.map(a => a.view),
                    ...APP_CATEGORIES.flatMap(c => c.apps.map(a => a.view)),
                ])
            );
        }

        const posA = newOrder.indexOf(appA);
        const posB = newOrder.indexOf(appB);

        if (posA !== -1 && posB !== -1) {
            newOrder[posA] = appB;
            newOrder[posB] = appA;
        } else if (posA !== -1) {
            newOrder.splice(posA + direction, 0, appB);
        } else if (posB !== -1) {
            newOrder.splice(posB - direction, 0, appA);
        }

        dispatch({ type: 'SET_APP_ORDER', payload: { appOrder: newOrder } });
    };

    const renderList = (title: string, list: AppInfo[]) => {
        if (list.length === 0) return null;
        const sortedList = [...list];
        if (customOrder.length > 0) {
            sortedList.sort((a, b) => {
                const indexA = customOrder.indexOf(a.view);
                const indexB = customOrder.indexOf(b.view);
                if (indexA === -1 && indexB === -1) return 0;
                if (indexA === -1) return 1;
                if (indexB === -1) return -1;
                return indexA - indexB;
            });
        }

        return (
            <div className="mb-8" key={title}>
                <h2 className="text-2xl font-bold mb-4">{title}</h2>
                <div className="space-y-6">
                    {sortedList.map((app, index) => (
                        <AppItem
                            key={`${title}-${app.view}`}
                            app={app}
                            isEditing={isEditing}
                            onMoveUp={() => moveApp(sortedList, index, -1)}
                            onMoveDown={() => moveApp(sortedList, index, 1)}
                        />
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="bg-[#121212] h-full overflow-y-auto p-4 text-white pb-24">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-4xl font-bold">Apps</h1>
                    <p className="text-zinc-400">Discover the best apps</p>
                </div>
                {hasRedMicPro && (
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`text-xs px-3 py-1.5 rounded-full font-bold ${
                            isEditing ? 'bg-red-500 text-white' : 'bg-zinc-800 text-zinc-300'
                        }`}
                    >
                        {isEditing ? 'DONE EDITING' : 'REARRANGE APPS'}
                    </button>
                )}
            </div>

            {renderList('Essential Apps', essentialApps)}

            <div className="space-y-8">
                {APP_CATEGORIES.map(category => {
                    const catApps = category.apps.filter(app => isAppAvailable(app.view));
                    return renderList(category.title, catApps);
                })}
            </div>
        </div>
    );
};

export default AppsTab;
