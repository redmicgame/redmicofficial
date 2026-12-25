import React from 'react';
import { useGame } from '../context/GameContext';
import HomeTab from './HomeTab';
import AppsTab from './AppsTab';
import MiscTab from './MiscTab';
import BusinessTab from './BusinessTab';
import BottomNav from './BottomNav';
import { showInterstitialAd } from '../utils/redmicAds';
import { canUseLite } from '../utils/redmicPlus';

const GameUI: React.FC = () => {
    const { gameState, dispatch, activeArtistData } = useGame();
    const { activeTab } = gameState;

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'Home':
                return <HomeTab />;
            case 'Apps':
                return <AppsTab />;
            case 'Charts':
                return <HomeTab />;
            case 'Business':
                return <BusinessTab />;
            case 'Misc':
                return <MiscTab />;
            default:
                return <HomeTab />;
        }
    };

    const handleProgressWeek = () => {
        dispatch({ type: 'PROGRESS_WEEK' });
        if (!canUseLite(activeArtistData)) {
            void showInterstitialAd('between_weeks');
        }
    };

    return (
        <div className="h-full w-full flex flex-col bg-zinc-900 text-white relative">
            <main className="flex-1 overflow-y-auto pb-24 -webkit-overflow-scrolling-touch">
                {renderActiveTab()}
            </main>
            <button 
              onClick={handleProgressWeek}
              className="absolute z-20 bottom-24 right-4 bg-red-600 text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center hover:bg-red-700 transition-all transform hover:scale-105 shadow-red-600/30">
              <span className="font-bold text-sm text-center leading-tight">
                  {gameState.timeMode === 'daily' ? 'Next Day' : 'Next Week'}
              </span>
            </button>
            <BottomNav />
        </div>
    );
};

export default GameUI;
