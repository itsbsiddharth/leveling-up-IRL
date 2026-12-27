import { Link } from 'react-router-dom';
import { Play, Trophy } from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import ActivityLog from '@/components/dashboard/ActivityLog';
import PageTransition from '@/components/layout/PageTransition';
import { useGame } from '@/context/GameContext';

export default function Index() {
  const { activeTimer } = useGame();
  const started = activeTimer.isRunning || activeTimer.elapsedTime > 0;
  return (
    <PageTransition>
      <div className="mx-auto max-w-lg space-y-5 px-4 pb-28 pt-7">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-cyber-blue cyber-text-glow">Leveling Up IRL</h1>
          <p className="mt-1 text-sm text-slate-300">
            {started ? (activeTimer.isRunning ? 'Timer running' : 'Timer paused') : 'Track your productivity, level up your life'}
          </p>
        </header>
        <StatsCard />
        <div className="actions">
          <Link to="/timer"><Play size={16} fill="currentColor" />{started ? 'View timer' : 'Open timer'}</Link>
          <Link to="/achievements?rankings=1"><Trophy size={17} />Leaderboard</Link>
        </div>
        <ActivityLog />
      </div>
    </PageTransition>
  );
}
