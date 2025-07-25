import { create } from 'zustand';

interface User {
  id?: string;
  tag: string;
  level: number;
  total_xp: number;
  total_coins: number;
  lastLoginDate: string | null;
  avatar_id?: string;
  avatar_url?: string;
  auth_id?: string;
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
    tag: 'User',
    level: 1,
    total_xp: 0,
    total_coins: 0,
    lastLoginDate: null,
  },
  setUser: (user) => set((state) => {
    if (JSON.stringify(state.user) !== JSON.stringify(user)) {
      return { user };
    }
    return state;
  }),
  logout: () => set({
    user: {
      tag: 'User',
      level: 1,
      total_xp: 0,
      total_coins: 0,
      lastLoginDate: null,
      avatar_id: undefined,
      avatar_url: undefined,
      id: undefined,
      auth_id: undefined,
    }
  }),
  addXP: (amount) => {
    const { user } = get();
    const oldLevel = user.level;
    const newXP = user.total_xp + amount;
    let newLevel = user.level;
    
    // Check for level up
    while (newLevel <= levelThresholds.length && 
           newXP >= levelThresholds[newLevel - 1]) {
      newLevel++;
    }
    
    set({
      user: {
        ...user,
        total_xp: newXP,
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
        total_coins: user.total_coins + amount,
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
      if (user.total_xp >= levelThresholds[i]) {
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