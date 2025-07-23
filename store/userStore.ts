import { create } from 'zustand';

interface User {
  name: string;
  level: number;
  xp: number;
  coins: number;
  lastLoginDate: string | null;
  id?: string;
  tag?: string;
  total_xp?: number;
  total_coins?: number;
  avatar_id?: string;
  avatar_url?: string;
}

interface UserStore {
  user: User;
  setUser: (user: User) => void;
  logout: () => void;
  addXP: (amount: number) => void;
  updateLevel: () => void;
  addCoins: (amount: number) => void;
  checkDailyReward: () => boolean;
}

const levelThresholds = [100, 250, 500, 850, 1300, 1850, 2500, 3250, 4100, 5050, 6100, 7250, 8500, 9850, 11300];

export const useUserStore = create<UserStore>((set, get) => ({
  user: {
    name: 'User',
    level: 1,
    xp: 0,
    coins: 0,
    lastLoginDate: null,
  },
  setUser: (user) => set({ user }),
  logout: () => set({
    user: {
      name: 'User',
      level: 1,
      xp: 0,
      coins: 0,
      lastLoginDate: null,
    }
  }),
  addXP: (amount) => {
    const { user } = get();
    const oldLevel = user.level;
    const newXP = user.xp + amount;
    let newLevel = user.level;
    
    // Check for level up
    while (newLevel <= levelThresholds.length && 
           newXP >= levelThresholds[newLevel - 1]) {
      newLevel++;
    }
    
    set({
      user: {
        ...user,
        xp: newXP,
        level: newLevel,
      }
    });
    
    // Return level up info for UI handling
    return {
      leveledUp: newLevel > oldLevel,
      newLevel: newLevel,
      levelsGained: newLevel - oldLevel
    };
  },
  addCoins: (amount) => {
    const { user } = get();
    set({
      user: {
        ...user,
        coins: user.coins + amount,
      }
    });
  },
  checkDailyReward: () => {
    const { user, addCoins } = get();
    const today = new Date().toDateString();
    
    if (user.lastLoginDate !== today) {
      // Give daily reward
      addCoins(1);
      set({
        user: {
          ...user,
          lastLoginDate: today,
        }
      });
      return true; // New reward given
    }
    return false; // Already claimed today
  },
  updateLevel: () => {
    const { user } = get();
    let newLevel = 1;
    
    for (let i = 0; i < levelThresholds.length; i++) {
      if (user.xp >= levelThresholds[i]) {
        newLevel = i + 2;
      } else {
        break;
      }
    }
    
    set({
      user: {
        ...user,
        level: newLevel,
      }
    });
  },
}));