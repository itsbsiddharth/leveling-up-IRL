import { useEffect, useRef } from 'react';
import { FuturisticPopup, ProfileSetupPopup } from '@/components/popups';
import { usePopup } from '@/context/PopupContext';
import { useAuth } from '@/context/AuthContext';

/**
 * Component that manages all game-related popups in the app
 * This is meant to be included at the top level of the app once
 */
export function GamePopups() {
  const { 
    // Profile Setup
    isProfileSetupVisible,
    setProfileSetupVisible,
    // XP & HP
    xpChangeData,
    setXpChangeData,
    hpChangeData,
    setHpChangeData,
    
    // Level Up
    levelUpData,
    setLevelUpData,
    
    // Quests
    questCompleteData,
    setQuestCompleteData,
    questAddedData,
    setQuestAddedData,
  } = usePopup();
  
  const { currentUser, isLoading } = useAuth();
  const promptedUser = useRef<string>();

  useEffect(() => {
    if (!isLoading && currentUser && !currentUser.name && promptedUser.current !== currentUser.id) {
      promptedUser.current = currentUser.id;
      setProfileSetupVisible(true);
    }
  }, [currentUser, isLoading, setProfileSetupVisible]);

  return (
    <>
      {/* Profile Setup Popup - Shows when users log in for the first time */}
      <ProfileSetupPopup 
        visible={isProfileSetupVisible}
        onClose={() => setProfileSetupVisible(false)}
      />
      
      {/* XP Increase Popup */}
      <FuturisticPopup
        visible={xpChangeData.visible}
        title={xpChangeData.amount > 0 ? "XP Gained!" : "XP Reduced"}
        subtitle={`${xpChangeData.amount > 0 ? '+' : ''}${xpChangeData.amount} XP`}
        content={xpChangeData.reason ? <p className="text-gray-300 mb-4">{xpChangeData.reason}</p> : null}
        onClose={() => setXpChangeData(prev => ({ ...prev, visible: false }))}
        autoCloseDelay={3000}
        soundPath="/sounds/xp-gain.mp3"
      />
      
      {/* HP Change Popup */}
      <FuturisticPopup
        visible={hpChangeData.visible}
        title={hpChangeData.amount > 0 ? "HP Restored!" : "HP Lost"}
        subtitle={`${hpChangeData.amount > 0 ? '+' : ''}${hpChangeData.amount} HP`}
        content={hpChangeData.reason ? <p className="text-gray-300 mb-4">{hpChangeData.reason}</p> : null}
        onClose={() => setHpChangeData(prev => ({ ...prev, visible: false }))}
        autoCloseDelay={3000}
        soundPath="/sounds/hp-change.mp3"
        glowColor={hpChangeData.amount > 0 ? "green" : "red"}
      />
      
      {/* Level Up Popup */}
      <FuturisticPopup
        visible={levelUpData.visible}
        title="Level Up!"
        subtitle={`Level ${levelUpData.level} ${levelUpData.rank || ''}`}
        content={
          <p className="text-gray-300 mb-4">
            Congratulations! You've reached a new level. Keep up the good work!
          </p>
        }
        onClose={() => setLevelUpData(prev => ({ ...prev, visible: false }))}
        autoCloseDelay={5000}
        soundPath="/sounds/level-up.mp3"
        backgroundImage="/images/swirling-bg.gif"
        enableConfetti={true}
      />
      
      {/* Quest Complete Popup */}
      <FuturisticPopup
        visible={questCompleteData.visible}
        title="Quest Complete!"
        subtitle={questCompleteData.title}
        content={
          <p className="text-gray-300 mb-4">
            You've earned <span className="text-cyber-blue font-bold">+{questCompleteData.xp} XP</span>
          </p>
        }
        onClose={() => setQuestCompleteData(prev => ({ ...prev, visible: false }))}
        autoCloseDelay={3000}
        soundPath="/sounds/quest-complete.mp3"
      />
      
      {/* New Quest Added Popup */}
      <FuturisticPopup
        visible={questAddedData.visible}
        title="New Quest Available"
        subtitle={questAddedData.title}
        content={
          <p className="text-gray-300 mb-4">
            A new quest has been added to your quest log.
          </p>
        }
        onClose={() => setQuestAddedData(prev => ({ ...prev, visible: false }))}
        autoCloseDelay={3000}
        soundPath="/sounds/quest-added.mp3"
      />
    </>
  );
}
