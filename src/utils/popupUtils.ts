import { usePopup } from '@/context/PopupContext';
import { toast } from 'sonner';

// Create a singleton to store the popup context reference
// This allows us to use the popup context outside of React components
let popupContextRef: ReturnType<typeof usePopup> | null = null;

export const setPopupContextRef = (context: ReturnType<typeof usePopup>) => {
  popupContextRef = context;
};

export const getPopupContextRef = () => {
  return popupContextRef;
};

// This is a replacement for the toast.success method that shows our futuristic popup
export const showSuccessPopup = (title: string, options?: {
  description?: string;
  xp?: number;
  hp?: number;
  level?: number;
  rank?: string;
  questTitle?: string;
  icon?: React.ReactNode;
}) => {
  // Determine which type of popup to show based on the options
  if (popupContextRef) {
    if (options?.xp !== undefined) {
      popupContextRef.showXpChangePopup(options.xp, options.description);
    } else if (options?.hp !== undefined) {
      popupContextRef.showHpChangePopup(options.hp, options.description);
    } else if (options?.level !== undefined) {
      popupContextRef.showLevelUpPopup(options.level, options.rank);
    } else if (options?.questTitle !== undefined) {
      popupContextRef.showQuestCompletePopup(options.questTitle, options.xp || 0);
    } else {
      toast.success(title, { description: options?.description, icon: options?.icon });
    }
  }
};

type MessageOptions = { description?: string; icon?: React.ReactNode };

export const showErrorPopup = (title: string, options?: MessageOptions) => {
  toast.error(title, options);
};

export const showInfoPopup = (title: string, options?: MessageOptions) => {
  toast.info(title, options);
};

// Quest complete popup helper
export const showQuestCompletePopup = (questTitle: string, xpGained: number) => {
  if (popupContextRef) {
    popupContextRef.showQuestCompletePopup(questTitle, xpGained);
  }
};

// Level up popup helper
export const showLevelUpPopup = (level: number, rank?: string) => {
  if (popupContextRef) {
    popupContextRef.showLevelUpPopup(level, rank);
  }
};

// XP change popup helper
export const showXpGainPopup = (amount: number, reason?: string) => {
  if (popupContextRef) {
    popupContextRef.showXpChangePopup(amount, reason);
  }
};

// HP change popup helper
export const showHpChangePopup = (amount: number, reason?: string) => {
  if (popupContextRef) {
    popupContextRef.showHpChangePopup(amount, reason);
  }
};
