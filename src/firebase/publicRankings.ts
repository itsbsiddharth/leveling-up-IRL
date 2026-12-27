import type { LeaderboardEntry } from './schema';
import { getCurrentRank, levelWithinRank } from '../utils/ranks';

type Score = { xp: number; streak: number; publicName?: string };

export function publicStandings(scores: readonly Score[]): LeaderboardEntry[] {
  return scores
    .filter(({ xp, streak }) => Number.isSafeInteger(xp) && xp >= 0 &&
      Number.isSafeInteger(streak) && streak >= 0)
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 15)
    .map(({ xp, streak, publicName }, index) => ({
      uid: 'public-' + index,
      displayName: typeof publicName === 'string' && /^[\p{L}\p{N}_-]{2,24}$/u.test(publicName)
        ? publicName : 'Hunter ' + (index + 1),
      photoURL: null,
      xp, streak,
      rank: getCurrentRank(xp).id,
      level: levelWithinRank(xp),
      achievementsUnlocked: 0,
      lastUpdated: 0,
    }));
}

export async function getPublicRankings(signal?: AbortSignal) {
  const response = await fetch('/standings.json', { signal, credentials: 'omit', cache: 'no-cache' });
  if (!response.ok) throw new Error('Public scores unavailable');
  const { asOf, scores } = await response.json();
  if (!Array.isArray(scores) || !Number.isSafeInteger(asOf)) throw new Error('Invalid standings');
  return publicStandings(scores).map(entry => ({ ...entry, lastUpdated: asOf }));
}
