import { collection, query, orderBy, limit, getDocs, getDoc, doc } from 'firebase/firestore';
import { getCurrentRank, levelWithinRank } from '../utils/ranks';
import { db, auth } from '../firebase';
import { COLLECTIONS, LeaderboardEntry } from './schema';

const isRanked = (id: string, xp: number) =>
  !/^test-user-[123]$/.test(id) && Number.isSafeInteger(xp) && xp >= 0;

// Get global leaderboard (top users by XP)
export const getGlobalLeaderboard = async (limitCount = 100): Promise<LeaderboardEntry[]> => {
  try {
    // Check if Firebase is initialized
    if (!db) {
      console.error('Firebase not initialized');
      throw new Error('Firebase not initialized');
    }

    // Simple query - just order by XP descending
    const leaderboardQuery = query(
      collection(db, COLLECTIONS.LEADERBOARD),
      orderBy('xp', 'desc'),
      limit(limitCount + 4)
    );
    
    const snapshot = await getDocs(leaderboardQuery);
    
    // Older entries can be missing their level or have a stale rank.
    return snapshot.docs.flatMap(doc => {
      const data = doc.data() as LeaderboardEntry;
      if (!isRanked(doc.id, data.xp)) return [];
      return [{
        ...data,
        displayName: typeof data.publicName === 'string' && data.publicName.trim()
          ? data.publicName : data.displayName,
        uid: doc.id,
        streak: Number.isSafeInteger(data.streak) && data.streak >= 0 ? data.streak : 0,
        rank: getCurrentRank(data.xp).id,
        level: levelWithinRank(data.xp),
      }];
    }).slice(0, limitCount);
  } catch (error) {
    console.error('Error getting global leaderboard:', error);
    throw error;
  }
};

// Get current user's position in the global leaderboard
export const getCurrentUserRanking = async (): Promise<{ rank: number, totalUsers: number }> => {
  try {
    // Check if Firebase is initialized
    if (!db) {
      console.error('Firebase not initialized');
      throw new Error('Firebase not initialized');
    }

    const user = auth.currentUser;
    if (!user) {
      console.warn('No authenticated user when getting ranking');
      return { rank: -1, totalUsers: 0 };
    }
    
    // Get current user's leaderboard entry
    const userDoc = await getDoc(doc(db, COLLECTIONS.LEADERBOARD, user.uid));
    if (!userDoc.exists()) {
      console.warn(`User ${user.uid} not found in leaderboard`);
      return { rank: -1, totalUsers: 0 };
    }
    
    const userData = userDoc.data() as LeaderboardEntry;
    
    // Make sure XP is defined before counting users with higher XP
    if (userData.xp === undefined) {
      console.warn(`User ${user.uid} has undefined XP in leaderboard`);
      return { rank: -1, totalUsers: 0 };
    }
    
    // Count users with higher XP - requires index on xp field
    const higherXPQuery = query(
      collection(db, COLLECTIONS.LEADERBOARD),
      orderBy('xp', 'desc')
    );
    
    const higherXPSnapshot = await getDocs(higherXPQuery);
    
    const ranked = higherXPSnapshot.docs.filter(doc => isRanked(doc.id, doc.data().xp));
    const index = ranked.findIndex(doc => doc.id === user.uid);
    return {
      rank: index < 0 ? -1 : index + 1,
      totalUsers: ranked.length
    };
  } catch (error) {
    console.error('Error getting current user ranking:', error);
    throw error;
  }
}; 
