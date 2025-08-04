import AsyncStorage from '@react-native-async-storage/async-storage';
import { dailyLimits } from '../config';

interface DailyGameLevelUps {
  [gameName: string]: {
    count: number;
    date: string; // Format: YYYY-MM-DD
  };
}

interface DailyBlogClicks {
  count: number;
  date: string; // Format: YYYY-MM-DD
}

const STORAGE_KEY_GAME_LEVELUPS = 'daily_game_levelups';
const STORAGE_KEY_BLOG_CLICKS = 'daily_blog_clicks';

// Helper function to get current date string in YYYY-MM-DD format
function getCurrentDateString(): string {
  return new Date().toISOString().split('T')[0];
}

// Helper function to get today's date in YYYY-MM-DD format
const getTodayString = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Get today's level up count for a specific game
export const getGameLevelUpCount = async (gameName: string): Promise<number> => {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY_GAME_LEVELUPS);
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
};// Check if user can level up a specific game today
export async function canGameLevelUp(gameName: string): Promise<boolean> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY_GAME_LEVELUPS);
    if (!storedData) return true;

    const data: DailyGameLevelUps = JSON.parse(storedData);
    const today = getCurrentDateString();
    
    // Clear old data if it's from a different day
    await clearOldData();
    
    const gameData = data[gameName];
    if (!gameData) return true;
    
    if (gameData.date !== today) return true;
    
    return gameData.count < dailyLimits.GAME_LEVEL_UPS;
  } catch (error) {
    console.error('Error checking game level up limit:', error);
    return true; // Allow if there's an error
  }
}

// Increment the level up count for a specific game
export async function incrementGameLevelUp(gameName: string): Promise<void> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY_GAME_LEVELUPS);
    const data: DailyGameLevelUps = storedData ? JSON.parse(storedData) : {};
    const today = getCurrentDateString();
    
    if (!data[gameName] || data[gameName].date !== today) {
      data[gameName] = { count: 1, date: today };
    } else {
      data[gameName].count += 1;
    }
    
    await AsyncStorage.setItem(STORAGE_KEY_GAME_LEVELUPS, JSON.stringify(data));
  } catch (error) {
    console.error('Error incrementing game level up count:', error);
  }
}

// Get remaining level ups for a game today
export const getRemainingLevelUps = async (gameName: string): Promise<number> => {
  const currentCount = await getGameLevelUpCount(gameName);
  return Math.max(0, dailyLimits.GAME_LEVEL_UPS - currentCount);
};

// Clear old data (call this once per day to keep storage clean)
export async function clearOldData(): Promise<void> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY_GAME_LEVELUPS);
    if (!storedData) return;

    const data: DailyGameLevelUps = JSON.parse(storedData);
    const today = getCurrentDateString();
    
    // Remove entries that are not from today
    const cleanedData: DailyGameLevelUps = {};
    for (const [gameName, gameData] of Object.entries(data)) {
      if (gameData.date === today) {
        cleanedData[gameName] = gameData;
      }
    }
    
    await AsyncStorage.setItem(STORAGE_KEY_GAME_LEVELUPS, JSON.stringify(cleanedData));
  } catch (error) {
    console.error('Error clearing old game level up data:', error);
  }
}

// === BLOG CLICKS FUNCTIONS ===

// Check if user can click blog today
export async function canBlogClick(): Promise<boolean> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY_BLOG_CLICKS);
    if (!storedData) return true;

    const data: DailyBlogClicks = JSON.parse(storedData);
    const today = getCurrentDateString();
    
    // Clear old data if it's from a different day
    await clearOldBlogData();
    
    if (data.date !== today) return true;
    
    return data.count < dailyLimits.BLOG_CLICKS;
  } catch (error) {
    console.error('Error checking blog click limit:', error);
    return true; // Allow if there's an error
  }
}

// Increment the blog click count
export async function incrementBlogClick(): Promise<void> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY_BLOG_CLICKS);
    const data: DailyBlogClicks = storedData ? JSON.parse(storedData) : { count: 0, date: getCurrentDateString() };
    const today = getCurrentDateString();
    
    if (data.date !== today) {
      data.count = 1;
      data.date = today;
    } else {
      data.count += 1;
    }
    
    await AsyncStorage.setItem(STORAGE_KEY_BLOG_CLICKS, JSON.stringify(data));
  } catch (error) {
    console.error('Error incrementing blog click count:', error);
  }
}

// Clear old blog data
async function clearOldBlogData(): Promise<void> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY_BLOG_CLICKS);
    if (!storedData) return;

    const data: DailyBlogClicks = JSON.parse(storedData);
    const today = getCurrentDateString();
    
    // If data is not from today, remove it
    if (data.date !== today) {
      await AsyncStorage.removeItem(STORAGE_KEY_BLOG_CLICKS);
    }
  } catch (error) {
    console.error('Error clearing old blog click data:', error);
  }
}

// === DEBUG FUNCTIONS (Para testes apenas) ===

// FUNÇÃO DE DEBUG: Limpar todos os dados de limites diários
export async function clearAllDailyLimits(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY_GAME_LEVELUPS);
    await AsyncStorage.removeItem(STORAGE_KEY_BLOG_CLICKS);
    console.log('All daily limits cleared successfully');
  } catch (error) {
    console.error('Error clearing all daily limits:', error);
  }
}

// FUNÇÃO DE DEBUG: Verificar dados armazenados
export async function debugGetStoredData(): Promise<void> {
  try {
    const gameData = await AsyncStorage.getItem(STORAGE_KEY_GAME_LEVELUPS);
    const blogData = await AsyncStorage.getItem(STORAGE_KEY_BLOG_CLICKS);
    
    console.log('=== DEBUG: Stored Data ===');
    console.log('Game Level Ups:', gameData ? JSON.parse(gameData) : 'No data');
    console.log('Blog Clicks:', blogData ? JSON.parse(blogData) : 'No data');
    console.log('========================');
  } catch (error) {
    console.error('Error getting debug data:', error);
  }
}
