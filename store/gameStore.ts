import { create } from 'zustand';

interface Game {
  id?: string;
  name: string;
  level: number;
  status: string;
  image: string;
  addedDate: Date;
}

interface GameStore {
  userGames: Game[];
  addGame: (game: Game) => void;
  updateGameLevel: (index: number, newLevel: number) => void;
  removeGame: (index: number) => void;
  clearAllGames: () => void;
  setUserGames: (games: Game[]) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  userGames: [],
  addGame: (game) => set((state) => {
    const existingIndex = state.userGames.findIndex(g => g.name === game.name);
    if (existingIndex !== -1) {
      // Update existing game
      const updatedGames = [...state.userGames];
      updatedGames[existingIndex] = game;
      return { userGames: updatedGames };
    } else {
      // Add new game
      return { userGames: [...state.userGames, { ...game, id: game.id }] };
    }
  }),
  updateGameLevel: (index, newLevel) => set((state) => {
    const updatedGames = [...state.userGames];
    updatedGames[index] = {
      ...updatedGames[index],
      level: newLevel,
      id: updatedGames[index].id,
    };
    return { userGames: updatedGames };
  }),
  removeGame: (index) => set((state) => ({
    userGames: state.userGames.filter((_, i) => i !== index)
  })),
  clearAllGames: () => set({ userGames: [] }),
  setUserGames: (games: Game[]) => set({ userGames: games }),
}));