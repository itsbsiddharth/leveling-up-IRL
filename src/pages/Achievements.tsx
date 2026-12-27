import { useSearchParams } from 'react-router-dom';
import { getPublicRankings } from '@/firebase/publicRankings';
import React, { useEffect, useRef, memo, useCallback, useMemo, useState } from 'react';
import PageTransition from '@/components/layout/PageTransition';
import { useGame } from '@/context/GameContext';
import { useAuth } from '@/context/AuthContext';
import { ranks, getCurrentRank, getProgressToNextRank, Rank } from '@/utils/ranks';
import RankCard from '@/components/achievements/RankCard';
import { ChevronUp, ChevronDown, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import * as Dialog from '@radix-ui/react-dialog';
import LeaderboardModal from '@/components/leaderboard/LeaderboardModal';
import { getGlobalLeaderboard, getCurrentUserRanking } from '@/firebase/leaderboardService';
import { LeaderboardEntry } from '@/firebase/schema';

// Define interface for RankSection props
interface RankSectionProps {
  title: string;
  ranks: Rank[];
  isActive: boolean;
  currentXP: number;
  className?: string;
}

// Create a virtualized section renderer for better performance with many items
const RankSection = memo(({ title, ranks, isActive, currentXP, className = '' }: RankSectionProps) => {
  return (
    <div className={className}>
      <h2 className={`text-sm uppercase tracking-wider mb-3 text-center ${
        isActive ? 'text-cyber-blue cyber-text-glow' : 'text-gray-500'
      }`}>
        {title}
      </h2>
      <div className="space-y-4">
        {ranks.map((rank) => (
          <RankCard 
            key={rank.id}
            rank={rank}
            isUnlocked={currentXP >= rank.xpRequired}
            isActive={isActive}
            progress={isActive ? getProgressToNextRank(currentXP).percentage : 0}
          />
        ))}
      </div>
    </div>
  );
});

RankSection.displayName = 'RankSection';

function scrollRanks(container: HTMLDivElement, top: number) {
  container.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

// Memoize the component to prevent unnecessary re-renders
const Achievements = memo(() => {
  const { stats } = useGame();
  const { currentUser } = useAuth();
  const currentRankRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const [params, setParams] = useSearchParams();
  const showLeaderboard = params.get('rankings') === '1';
  const setShowLeaderboard = (open: boolean) => {
    const next = new URLSearchParams(params);
    if (open) next.set('rankings', '1');
    else next.delete('rankings');
    setParams(next, { replace: true });
  };
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(showLeaderboard);
  const [leaderboardError, setLeaderboardError] = useState<string | undefined>(undefined);
  const [userRanking, setUserRanking] = useState<{ rank: number, totalUsers: number } | null>(null);
  
  // Use useMemo for expensive calculations
  const currentRank = useMemo(() => getCurrentRank(stats.xp), [stats.xp]);
  
  // Sort and categorize ranks using useMemo to avoid recalculation
  const { higherRanks, lowerRanks } = useMemo(() => {
    // Sort ranks from highest to lowest
    const allRanks = [...ranks].sort((a, b) => b.xpRequired - a.xpRequired);
    
    // Categorize ranks based on current position
    const higher = allRanks.filter(rank => rank.xpRequired > stats.xp);
    const lower = allRanks.filter(rank => 
      rank.xpRequired < currentRank.xpRequired
    ).sort((a, b) => b.xpRequired - a.xpRequired); // Keep highest XP first
    
    return { higherRanks: higher, lowerRanks: lower };
  }, [stats.xp, currentRank.xpRequired]);
  
  const scrollToCurrentRank = useCallback(() => {
    const container = scrollContainerRef.current;
    const card = currentRankRef.current;
    if (container && card) {
      scrollRanks(container, card.offsetTop + (card.offsetHeight - container.clientHeight) / 2);
    }
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(scrollToCurrentRank);
    return () => cancelAnimationFrame(frame);
  }, [scrollToCurrentRank, currentRank.id]);

  useEffect(() => {
    if (!showLeaderboard) return;
    let active = true;
    setLeaderboardEntries([]);
    setLeaderboardError(undefined);
    setUserRanking(null);
    setIsLoadingLeaderboard(true);
    const controller = new AbortController();
    const request = currentUser ? getGlobalLeaderboard(15) : getPublicRankings(controller.signal);
    const timeout = window.setTimeout(() => {
      active = false;
      controller.abort();
      setIsLoadingLeaderboard(false);
      setLeaderboardError('Rankings are taking too long to load. Reopen to retry.');
    }, 8000);
    request.then(entries => {
      if (!active) return;
      setLeaderboardEntries(entries.map((entry, index) => ({
        ...entry,
        displayName: typeof entry.displayName === 'string' && !entry.displayName.includes('@')
          ? entry.displayName : 'Hunter ' + (index + 1),
        photoURL: null,
      })));
      if (currentUser) {
        getCurrentUserRanking().then(rank => {
          if (active) setUserRanking(rank);
        }).catch(() => { /* The list is still useful without a personal rank. */ });
      }
    }).catch(() => {
      if (active) setLeaderboardError(currentUser
        ? 'Rankings are unavailable right now.'
        : 'Public rankings are unavailable right now.');
    }).finally(() => {
      window.clearTimeout(timeout);
      if (active) setIsLoadingLeaderboard(false);
    });
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [showLeaderboard, currentUser]);

  // Memoize scroll functions
  const scrollToTop = useCallback(() => {
    if (higherRanks.length > 0 && scrollContainerRef.current) {
      scrollRanks(scrollContainerRef.current, 0);
    } else {
      toast.info("You've already reached the highest rank!");
    }
  }, [higherRanks.length]);
  
  const scrollToBottom = useCallback(() => {
    if (lowerRanks.length > 0 && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      scrollRanks(container, container.scrollHeight);
    } else {
      toast.info("You don't have any lower ranks to view!");
    }
  }, [lowerRanks.length]);
  
  return (
    <PageTransition>
      <div className="min-h-screen pb-20">
        <div className="max-w-xl mx-auto relative flex h-[calc(100dvh-6rem)] min-h-[26rem] flex-col">
          <div className="pt-4 pb-2 px-4">
            <div className="flex flex-wrap gap-2 justify-between items-center mb-1">
              <h1 className="text-xl sm:text-3xl font-bold cyber-text-glow text-cyber-blue">
                Hunter Ranks
              </h1>
              <Dialog.Root open={showLeaderboard} onOpenChange={setShowLeaderboard}>
                <Dialog.Trigger className="cyber-button-outline py-1.5 px-3 text-sm flex items-center">
                  <Trophy className="h-3.5 w-3.5 mr-1.5" /> Leaderboard
                </Dialog.Trigger>
                <LeaderboardModal
                  entries={leaderboardEntries}
                  isLoading={isLoadingLeaderboard}
                  currentUserId={currentUser?.id}
                  error={leaderboardError}
                  userRanking={userRanking}
                />
              </Dialog.Root>
            </div>
            <p className="text-gray-400 mb-6">Level up and unlock new abilities</p>
            
            {/* Navigation controls */}
            <div className="flex justify-center space-x-6 mb-2">
              <button 
                onClick={scrollToTop}
                className="flex flex-col items-center text-gray-400 hover:text-cyber-blue transition-colors"
              >
                <ChevronUp className="w-6 h-6" />
                <span className="text-xs">Higher Ranks</span>
              </button>
              
              <button 
                onClick={scrollToCurrentRank}
                className="flex flex-col items-center text-cyber-blue cyber-text-glow"
              >
                <div className="w-3 h-3 bg-cyber-blue rounded-full mb-1"></div>
                <span className="text-xs">Current Rank</span>
              </button>
              
              <button 
                onClick={scrollToBottom}
                className="flex flex-col items-center text-gray-400 hover:text-cyber-blue transition-colors"
              >
                <ChevronDown className="w-6 h-6" />
                <span className="text-xs">Lower Ranks</span>
              </button>
            </div>
          </div>
          
          {/* Main scroll container - optimized for all zoom levels */}
          <div 
            ref={scrollContainerRef}
            tabIndex={0}
            role="region"
            aria-label="Hunter ranks"
            className="relative min-h-0 flex-1 px-4 overflow-y-auto scrollbar-none"
          >
            {/* Flex container to ensure proper positioning */}
            <div className="flex flex-col min-h-full">
              {/* Top section with fixed minimum height */}
              <div className="min-h-[120px] pt-6">
                {higherRanks.length > 0 && (
                  <RankSection 
                    title="Higher Ranks"
                    ranks={higherRanks}
                    isActive={false}
                    currentXP={stats.xp}
                    className="mb-10"
                  />
                )}
              </div>
              
              {/* Current rank always visible on initial load */}
              <div ref={currentRankRef} className="mb-10 mt-4">
                <RankSection 
                  title="Current Rank"
                  ranks={[currentRank]}
                  isActive={true}
                  currentXP={stats.xp}
                />
              </div>
              
              {/* Bottom section with appropriate spacing */}
              <div className="min-h-[120px] pb-16">
                {lowerRanks.length > 0 && (
                  <RankSection 
                    title="Lower Ranks"
                    ranks={lowerRanks}
                    isActive={false}
                    currentXP={stats.xp}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </PageTransition>
  );
});

Achievements.displayName = 'Achievements';

export default Achievements;
