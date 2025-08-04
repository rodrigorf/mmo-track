import AsyncStorage from '@react-native-async-storage/async-storage';
import { dailyLimits } from '../config';

interface DailyGameLevelUps {
  [gameName: string]: {
    count: number;
    date: string; // Format: YYYY-MM-DD
  };
}

const STORAGE_KEY = 'daily_game_levelups';

// Helper function to get today's date in YYYY-MM-DD format
const getTodayString = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Get today's level up count for a specific game
export const getGameLevelUpCount = async (gameName: string): Promise<number> => {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY);
    if (!storedData) return 0;

    const data: DailyGameLevelUps = JSON.parse(storedData);
    const today = getTodayString();
    
    if (data[gameName] && data[gameName].date === today) {
      return data[gameName].count;
    }
    
    return 0;
  } catch (error) {
    console.error('Error getting game level up count:', error);
    return 0;
  }
};

// Check if a game can level up (hasn't reached daily limit)
export const canGameLevelUp = async (gameName: string): Promise<boolean> => {
  const currentCount = await getGameLevelUpCount(gameName);
  return currentCount < dailyLimits.GAME_LEVEL_UPS;
};

// Increment the level up count for a game
export const incrementGameLevelUp = async (gameName: string): Promise<boolean> => {
  try {
    const canLevelUp = await canGameLevelUp(gameName);
    if (!canLevelUp) return false;

    const storedData = await AsyncStorage.getItem(STORAGE_KEY);
    const data: DailyGameLevelUps = storedData ? JSON.parse(storedData) : {};
    const today = getTodayString();

    if (data[gameName] && data[gameName].date === today) {
      data[gameName].count += 1;
    } else {
      data[gameName] = {
        count: 1,
        date: today
      };
    }

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error incrementing game level up:', error);
    return false;
  }
};

// Get remaining level ups for a game today
export const getRemainingLevelUps = async (gameName: string): Promise<number> => {
  const currentCount = await getGameLevelUpCount(gameName);
  return Math.max(0, dailyLimits.GAME_LEVEL_UPS - currentCount);
};

// Clear old data (optional cleanup function)
export const clearOldData = async (): Promise<void> => {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY);
    if (!storedData) return;

    const data: DailyGameLevelUps = JSON.parse(storedData);
    const today = getTodayString();
    const cleanedData: DailyGameLevelUps = {};

    // Keep only today's data
    Object.keys(data).forEach(gameName => {
      if (data[gameName].date === today) {
        cleanedData[gameName] = data[gameName];
      }
    });

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedData));
  } catch (error) {
    console.error('Error clearing old data:', error);
  }
};
