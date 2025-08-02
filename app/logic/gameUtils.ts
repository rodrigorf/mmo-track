import { levelThresholds } from '../../config';
export { levelThresholds };

// Retorna o nível do usuário baseado no XP total
export function getLevelFromXP(userXP: number): number {
  const thresholds = levelThresholds;
  if (!userXP || userXP < 0) return 1;
  for (let i = 0; i < thresholds.length; i++) {
    if (userXP < thresholds[i]) {
      return i + 1;
    }
  }
  // Se passou de todos os thresholds, retorna o último nível
  return thresholds.length + 1;
}

export function getNextLevelXP(level: number) {
  return levelThresholds[level - 1] || levelThresholds[levelThresholds.length - 1];
}

export function getXPProgress(userLevel: number, userXP: number) {
  const thresholds = levelThresholds;
  const currentLevel = userLevel || 1;
  const maxXP = thresholds[thresholds.length - 1];
  // Se atingiu ou passou do XP máximo, barra cheia
  if ((userXP || 0) >= maxXP) {
    return 100;
  }
  // Se está no último nível, mas ainda não atingiu o XP máximo, mostrar progresso até o último threshold
  if (currentLevel >= thresholds.length) {
    const prevThreshold = thresholds[thresholds.length - 2] || 0;
    const xpInCurrentLevel = (userXP || 0) - prevThreshold;
    const xpNeeded = maxXP - prevThreshold;
    return Math.max(0, Math.min((xpInCurrentLevel / xpNeeded) * 100, 100));
  }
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