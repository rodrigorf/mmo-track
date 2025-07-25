export const levelThresholds = [100, 250, 500, 850, 1300, 1850, 2500, 3250, 4100, 5050, 6100, 7250, 8500, 9850, 11300];

export function getNextLevelXP(level: number) {
  return levelThresholds[level - 1] || levelThresholds[levelThresholds.length - 1];
}

export function getXPProgress(userLevel: number, userXP: number) {
  const thresholds = levelThresholds;
  const currentLevel = userLevel || 1;
  const prevThreshold = currentLevel > 1 ? thresholds[currentLevel - 2] : 0;
  const nextThreshold = thresholds[currentLevel - 1];
  const xpInCurrentLevel = (userXP || 0) - prevThreshold;
  const xpNeeded = nextThreshold - prevThreshold;
  return Math.max(0, Math.min((xpInCurrentLevel / xpNeeded) * 100, 100));
}

export function normalizeStatus(status: string) {
  switch (status.trim().toLowerCase()) {
    case 'want to play':
    case 'wanttoplay':
      return 'WantToPlay';
    case 'playing':
      return 'Playing';
    case 'completed':
      return 'Completed';
    case 'already played':
    case 'alreadyplayed':
      return 'AlreadyPlayed';
    case 'dropped':
      return 'Dropped';
    default:
      return status;
  }
}

export function getStatusLabel(status: string) {
  switch (normalizeStatus(status)) {
    case 'WantToPlay':
      return 'Want to Play';
    case 'Playing':
      return 'Playing';
    case 'Completed':
      return 'Completed';
    default:
      return status;
  }
}

export function getStatusColor(status: string) {
  switch (normalizeStatus(status)) {
    case 'Playing':
      return '#10b981';
    case 'AlreadyPlayed':
      return '#3b82f6';
    case 'WantToPlay':
      return '#f59e0b';
    case 'Dropped':
      return '#ef4444';
    default:
      return '#6b7280';
  }
}

export function getLevelTitle(level: number) {
  if (level >= 15) return 'MMO Legend';
  if (level >= 12) return 'World Master';
  if (level >= 9) return 'Epic Veteran';
  if (level >= 6) return 'Experienced Adventurer';
  if (level >= 3) return 'Explorer';
  return 'Novice';
}

export function getLevelColor(level: number) {
  if (level >= 15) return '#fbbf24';
  if (level >= 12) return '#a855f7';
  if (level >= 9) return '#3b82f6';
  if (level >= 6) return '#10b981';
  if (level >= 3) return '#f59e0b';
  return '#6b7280';
}