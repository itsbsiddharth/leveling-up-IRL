import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronsUp, Play, ScrollText, UserRound } from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import ActivityLog from '@/components/dashboard/ActivityLog';
import { useAuth } from '@/context/AuthContext';
import { useGame } from '@/context/GameContext';

export default function Index() {
  const { currentUser, isLoading } = useAuth();
  const { activeTimer } = useGame();
  const started = activeTimer.isRunning || activeTimer.elapsedTime > 0;

  return (
    <main className="dashboard min-h-screen px-4 pb-28 font-sans text-slate-100">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between gap-2 py-4">
          <div className="flex items-center gap-1 whitespace-nowrap text-base sm:text-lg font-bold tracking-tight">
            <ChevronsUp className="text-cyan-300" strokeWidth={3} aria-hidden="true" />
            Leveling Up <span className="text-cyan-300">IRL</span>
          </div>
          <Link to="/profile" className="flex min-h-11 items-center gap-2 text-sm text-slate-200 hover:text-cyan-300">
            <UserRound size={17} aria-hidden="true" />
            {currentUser || isLoading ? 'Profile' : 'Sign in'}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </header>
        <section className="summit rounded-3xl border border-indigo-300/20 px-5 py-8 sm:p-10">
          <h1 className="text-4xl font-bold leading-none tracking-tighter sm:text-6xl">
            {started ? 'Session' : 'Find your'}<br />
            <span className="text-cyan-200">{started ? 'in progress.' : 'focus.'}</span>
          </h1>
          <p className="my-5 max-w-[16rem] text-sm leading-6 text-slate-200 sm:text-base">
            {started ? 'Return to the timer to finish your session.' : 'Study or train to earn 1 XP per minute.'}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
            <Link to="/timer" className="flex min-h-12 items-center gap-2 rounded-xl bg-cyan-200 px-4 text-slate-950 hover:bg-white">
              <Play size={16} fill="currentColor" aria-hidden="true" />{started ? 'View timer' : 'Open timer'}
            </Link>
            <Link to="/quests" className="flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-slate-950/60 px-3 hover:bg-slate-800">
              <ScrollText size={16} aria-hidden="true" />Quests
            </Link>
          </div>
        </section>
        <div className="mt-5 grid items-start gap-5 md:grid-cols-2">
          <StatsCard />
          <ActivityLog />
        </div>
      </div>
    </main>
  );
}
