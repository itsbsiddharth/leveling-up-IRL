import React from 'react';
import { ranks } from '../../utils/ranks';
import type { LeaderboardEntry } from '@/firebase/schema';
import { User, Trophy, Flame, Database, AlertTriangle } from 'lucide-react';

export interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  isLoading: boolean;
  error?: string;
}

const LeaderboardTable: React.FC<LeaderboardTableProps> = ({
  entries,
  currentUserId,
  isLoading,
  error
}) => {
  // Loading state
  if (isLoading) {
    return (
      <div className="cyber-panel p-6 rounded-lg">
        <div role="status" className="flex justify-center items-center h-40">
          <span className="sr-only">Loading leaderboard</span>
          <div className="w-8 h-8 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!currentUserId && !entries.length) {
    return (
      <div className="space-y-3 py-2">
        <p role={error ? "alert" : "status"} className="rounded-lg bg-slate-800/60 p-3 text-sm text-slate-300">
          {error || 'No public scores have been published yet.'}
        </p>
        <h3 className="font-semibold text-white">Rank requirements</h3>
        <ol className="divide-y divide-white/10">
          {ranks.slice().reverse().map(rank => (
            <li key={rank.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <span>{rank.title}</span>
              <span className="font-mono text-cyan-200">{rank.xpRequired.toLocaleString()} XP</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="cyber-panel p-6 rounded-lg text-center">
        <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-cyber-red" />
        <p role="alert" className="text-gray-400 mb-2 [overflow-wrap:anywhere]">{error}</p>
        <p className="text-sm text-gray-500">Please try again later or contact support.</p>
      </div>
    );
  }

  // Empty state - no entries
  if (!entries || entries.length === 0) {
    return (
      <div role="status" className="p-6 text-center">
        <Database className="w-8 h-8 mx-auto mb-3 text-cyber-blue" aria-hidden="true" />
        <p className="text-gray-300">No rankings yet.</p>
      </div>
    );
  }

  // Normal state - display leaderboard
  return (
    <table role="table" aria-label="Hunter standings" className="block w-full text-sm [overflow-wrap:anywhere] md:table md:table-fixed">
      <colgroup className="hidden md:table-column-group">
        <col className="w-14" />
        <col />
        <col className="w-[32%]" />
        <col className="w-28" />
        <col className="w-24" />
      </colgroup>
      <thead className="sr-only md:not-sr-only">
        <tr className="border-b border-gray-800">
          <th scope="col" className="py-2 px-3 text-left text-xs text-gray-400">#</th>
          <th scope="col" className="py-2 px-3 text-left text-xs text-gray-400">Hunter</th>
          <th scope="col" className="py-2 px-3 text-right text-xs text-gray-400">XP</th>
          <th scope="col" className="py-2 px-3 text-right text-xs text-gray-400">Rank / Lv.</th>
          <th scope="col" className="py-2 px-3 text-right text-xs text-gray-400">Streak</th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block md:table-row-group">
        {entries.map((entry, index) => {
          const isCurrentUser = entry.uid === currentUserId;

          return (
            <tr
              role="row"
              key={entry.uid}
              className={`grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-y-1 border-b py-3 md:table-row border-gray-800 ${isCurrentUser ? 'bg-cyber-blue/10' : ''}`}
            >
              <td role="cell" className="row-span-3 self-start pt-2 md:px-3 md:py-3">
                <div className="flex items-center">
                  {index === 0 && <Trophy aria-hidden="true" className="h-4 w-4 mr-1 text-yellow-400" />}
                  {index === 1 && <Trophy aria-hidden="true" className="h-4 w-4 mr-1 text-gray-400" />}
                  {index === 2 && <Trophy aria-hidden="true" className="h-4 w-4 mr-1 text-amber-700" />}
                  <span>{index + 1}</span>
                </div>
              </td>
              <td role="cell" className="col-span-2 md:px-3 md:py-3">
                <div className="flex items-center">
                  <div className="h-8 w-8 shrink-0 rounded-full overflow-hidden bg-gray-800 mr-2 flex items-center justify-center">
                    {entry.photoURL ? (
                      <img
                        src={entry.photoURL}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          // If image fails to load, show fallback
                          (e.target as HTMLImageElement).style.display = 'none';
                          (e.target as HTMLImageElement).parentElement!.innerHTML =
                            '<div class="h-full w-full flex items-center justify-center"><span class="text-gray-400"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></span></div>';
                        }}
                      />
                    ) : (
                      <User className="h-4 w-4 text-gray-400" />
                    )}
                  </div>
                  <div className={`min-w-0 font-medium ${isCurrentUser ? 'text-cyber-blue' : 'text-white'}`}>
                    {entry.displayName || 'Anonymous Hunter'}
                    {isCurrentUser && <span className="ml-2 text-xs text-cyber-blue">(You)</span>}
                  </div>
                </div>
              </td>
              <td role="cell" className="col-span-2 font-mono md:px-3 md:py-3 md:text-right">
                {entry.xp.toLocaleString()}<span className="md:hidden"> XP</span>
              </td>
              <td role="cell" className="md:px-3 md:py-3 md:text-right">
                <div className="flex items-center md:justify-end">
                  <span className={`px-2 py-0.5 rounded text-xs ${
                    entry.rank === 's-rank' ? 'bg-rose-500/15 text-rose-200' :
                    entry.rank === 'a-rank' || entry.rank === 'b-rank' ? 'bg-violet-500/20 text-violet-200' :
                    'bg-cyan-400/15 text-cyan-200'
                  }`}>
                    {entry.rank.toUpperCase().replace('-RANK', '')} &middot; Lv. {entry.level}
                  </span>
                </div>
              </td>
              <td role="cell" className="text-right md:px-3 md:py-3">
                <div className="flex items-center justify-end">
                  <Flame className="h-3 w-3 shrink-0 mr-1 text-yellow-400" />
                  <span>{entry.streak}<span className="md:hidden">{entry.streak === 1 ? ' day' : ' days'}</span></span>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default LeaderboardTable;