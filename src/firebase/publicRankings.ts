import type { LeaderboardEntry } from './schema';
import { getCurrentRank, levelWithinRank } from '../utils/ranks';

// Only publish opted-in scores. Never put account IDs or profile fields in this snapshot.
type Score = { xp: number; streak: number };
const publishedScores: Score[] = [];

export function publicStandings(scores: readonly Score[]): LeaderboardEntry[] {
  return scores
    .filter(({ xp, streak }) => Number.isSafeInteger(xp) && xp >= 0 &&
      Number.isSafeInteger(streak) && streak >= 0)
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 15)
    .map(({ xp, streak }, index) => ({
      uid: 'public-' + index,
      displayName: 'Hunter ' + (index + 1),
      photoURL: null,
      xp, streak,
      rank: getCurrentRank(xp).id,
      level: levelWithinRank(xp),
      achievementsUnlocked: 0,
      lastUpdated: 0,
    }));
}

export async function getPublicRankings() {
  return publicStandings(publishedScores);
}
