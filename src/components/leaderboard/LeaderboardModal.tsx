import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import LeaderboardTable, { type LeaderboardTableProps } from './LeaderboardTable';

interface LeaderboardModalProps extends LeaderboardTableProps {
  userRanking: { rank: number; totalUsers: number } | null;
}

export default function LeaderboardModal({ userRanking, ...tableProps }: LeaderboardModalProps) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4">
        <Dialog.Content className="cyber-panel flex max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] min-w-0 w-full max-w-3xl flex-col rounded-lg border-cyber-blue p-3 sm:p-4 before:pointer-events-none">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <Dialog.Title className="text-lg font-bold cyber-text-glow text-cyber-blue sm:text-xl">
              Hunter Leaderboard
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close leaderboard"
              className="shrink-0 rounded-full p-3 text-gray-400 hover:text-cyber-blue hover:bg-cyber-blue/10"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <div tabIndex={0} role="region" aria-label="Leaderboard results" className="min-h-0 overflow-y-auto overscroll-contain scrollbar-none">
            <Dialog.Description className="mb-2 text-gray-400 text-sm">
              {tableProps.currentUserId ? 'See how you rank among other hunters' : 'Top 15 by XP · Public nicknames'}
              {!tableProps.currentUserId && !!tableProps.entries[0]?.lastUpdated && (
                <> Updated {new Date(tableProps.entries[0].lastUpdated).toLocaleDateString()}.</>
              )}
            </Dialog.Description>
            {userRanking && userRanking.rank > 0 && (
              <p className="mb-2 text-sm text-cyber-blue">
                Your Rank: <span className="font-bold">{userRanking.rank}</span> of {userRanking.totalUsers}
              </p>
            )}
            <LeaderboardTable {...tableProps} />
          </div>
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Portal>
  );
}
