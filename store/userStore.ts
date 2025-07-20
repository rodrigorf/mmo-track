import { create } from 'zustand';

interface User {
  name: string;
  level: number;
  xp: number;
}

interface UserStore {
  user: User;
  setUser: (user: User) => void;
  addXP: (amount: number) => void;
  updateLevel: () => void;
}

const levelThresholds = [100, 250, 500, 850, 1300, 1850, 2500, 3250, 4100, 5050, 6100, 7250, 8500, 9850, 11300];

export const useUserStore = create<UserStore>((set, get) => ({
  user: {
    name: 'Usuário',
    level: 1,
    xp: 0,
  },
  setUser: (user) => set({ user }),
  addXP: (amount) => {
    const { user } = get();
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