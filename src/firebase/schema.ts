// Database schema for Firebase Firestore
// This file defines the structure and types for our Firestore collections
import { Activity } from '@/context/GameContext';

export interface FirestoreUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  createdAt: number;
  lastActive: number;
  stats: UserStats;
  activities?: Activity[];
}

export interface UserStats {
  xp: number;
  hp: number;
  streak: number;
  maxStreak: number;
  level: number;
  rank: string;
  questsCompleted: number;
  achievementsUnlocked: number;
  totalProductiveMinutes: number;
  totalPhysicalMinutes: number;
  totalIntellectualMinutes: number;
  totalRecoveryMinutes: number;
  totalDistractionMinutes: number;
}

export interface LeaderboardEntry {
  publicName?: string;
  uid: string;
  displayName: string | null;
  photoURL: string | null;
  xp: number;
  rank: string;
  level: number;
  achievementsUnlocked: number;
  streak: number;
  lastUpdated: number;
}

// Collection names - used for consistent references throughout the app
export const COLLECTIONS = {
  USERS: 'users',
  LEADERBOARD: 'leaderboard',
  ACTIVITIES: 'activities',
  QUESTS: 'quests',
  ACHIEVEMENTS: 'achievements'
};

// Define subcollection names
export const SUBCOLLECTIONS = {
  USER_ACTIVITIES: 'userActivities',
  USER_QUESTS: 'userQuests',
  USER_ACHIEVEMENTS: 'userAchievements'
}; 
