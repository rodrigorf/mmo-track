export const levelThresholds = [
  100, 250, 500, 850, 1300, 1850, 2500, 3250, 
  4100, 5050, 6100, 7250, 8500, 9850, 11300,
  13000, 14800, 16700, 18700, 20800, 23000, 25300, 27700, 30200, 32800
];

export const statusOptions = [
  'Currently Playing',
  'Already Played',
  'Want to Play'
];

export const statusMap = {
  'Currently Playing': 'Playing',
  'Already Played': 'AlreadyPlayed',
  'Want to Play': 'WantToPlay',
};

export const coinRewards = {
  dailyLogin: 5,      // Era: +1
  addNewGame: 3,      // Era: +10
  levelUpGame: 2,     // Era: 0 (novo!)
  levelUpUser: 10,    // Era: +5
  weeklyStreak: 20    // 7 dias consecutivos
};

export const xpRewards = {
  DAILY_LOGIN: 5,
  ADD_GAME: 15,
  LEVEL_UP_GAME: 20,
  USER_LEVEL_UP: 0,
  WEEKLY_STREAK: 50,
};

export const dailyLimits = {
  GAME_LEVEL_UPS: 10,     // Máximo 10 level ups por jogo por dia
};