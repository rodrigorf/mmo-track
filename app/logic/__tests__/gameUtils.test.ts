  describe('getLevelFromXP', () => {
    it('returns level 1 for 0 or negative XP', () => {
      expect(getLevelFromXP(0)).toBe(1);
      expect(getLevelFromXP(-100)).toBe(1);
    });
    it('returns correct level for each threshold', () => {
      for (let i = 0; i < levelThresholds.length; i++) {
        const xp = levelThresholds[i] - 1;
        expect(getLevelFromXP(xp)).toBe(i + 1);
        expect(getLevelFromXP(levelThresholds[i])).toBe(i + 2);
      }
    });
    it('returns max level + 1 for XP above last threshold', () => {
      const maxXP = levelThresholds[levelThresholds.length - 1];
      expect(getLevelFromXP(maxXP + 1000)).toBe(levelThresholds.length + 1);
    });
  });
import {
  getNextLevelXP,
  getXPProgress,
  getLevelFromXP,
  normalizeStatus,
  getStatusLabel,
  getStatusColor,
  getLevelTitle,
  getLevelColor,
  levelThresholds
} from '../gameUtils';

describe('gameUtils', () => {
  describe('getNextLevelXP', () => {
    it('returns correct XP for each level', () => {
      expect(getNextLevelXP(1)).toBe(levelThresholds[0]);
      expect(getNextLevelXP(5)).toBe(levelThresholds[4]);
      // Para níveis dentro do array, retorna o valor correspondente
      expect(getNextLevelXP(20)).toBe(levelThresholds[19]);
      // Para níveis acima do array, retorna o último valor
      expect(getNextLevelXP(levelThresholds.length + 5)).toBe(levelThresholds[levelThresholds.length - 1]);
    });
  });

  describe('getXPProgress', () => {
    it('calculates progress for level 1', () => {
      expect(getXPProgress(1, 50)).toBeCloseTo(50 / levelThresholds[0] * 100);
    });
    it('calculates progress for higher levels', () => {
      expect(getXPProgress(2, 150)).toBeCloseTo((150 - levelThresholds[0]) / (levelThresholds[1] - levelThresholds[0]) * 100);
    });
    it('never returns less than 0 or more than 100', () => {
      expect(getXPProgress(1, -100)).toBe(0);
      expect(getXPProgress(1, 10000)).toBe(100);
    });

    it('shows correct progress at last level but below max XP', () => {
      const lastLevel = levelThresholds.length;
      const prevThreshold = levelThresholds[levelThresholds.length - 2];
      const maxXP = levelThresholds[levelThresholds.length - 1];
      const xp = prevThreshold + Math.floor((maxXP - prevThreshold) / 2); // metade do progresso no último nível
      const expected = ((xp - prevThreshold) / (maxXP - prevThreshold)) * 100;
      expect(getXPProgress(lastLevel, xp)).toBeCloseTo(expected);
    });

    it('shows 100% progress at or above max XP', () => {
      const lastLevel = levelThresholds.length;
      const maxXP = levelThresholds[levelThresholds.length - 1];
      expect(getXPProgress(lastLevel, maxXP)).toBe(100);
      expect(getXPProgress(lastLevel, maxXP + 1000)).toBe(100);
    });
  });

  describe('normalizeStatus', () => {
    it('normalizes status strings', () => {
      expect(normalizeStatus('want to play')).toBe('WantToPlay');
      expect(normalizeStatus('playing')).toBe('Playing');
      expect(normalizeStatus('completed')).toBe('Completed');
      expect(normalizeStatus('already played')).toBe('AlreadyPlayed');
      expect(normalizeStatus('dropped')).toBe('Dropped');
      expect(normalizeStatus('unknown')).toBe('unknown');
    });
  });

  describe('getStatusLabel', () => {
    it('returns correct label', () => {
      expect(getStatusLabel('want to play')).toBe('Want to Play');
      expect(getStatusLabel('playing')).toBe('Playing');
      expect(getStatusLabel('completed')).toBe('Completed');
      expect(getStatusLabel('unknown')).toBe('unknown');
    });
  });

  describe('getStatusColor', () => {
    it('returns correct color', () => {
      expect(getStatusColor('playing')).toBe('#10b981');
      expect(getStatusColor('already played')).toBe('#3b82f6');
      expect(getStatusColor('want to play')).toBe('#f59e0b');
      expect(getStatusColor('dropped')).toBe('#ef4444');
      expect(getStatusColor('unknown')).toBe('#6b7280');
    });
  });

  describe('getLevelTitle', () => {
    it('returns correct title for levels', () => {
      expect(getLevelTitle(1)).toBe('Novice');
      expect(getLevelTitle(3)).toBe('Explorer');
      expect(getLevelTitle(6)).toBe('Experienced Adventurer');
      expect(getLevelTitle(9)).toBe('Epic Veteran');
      expect(getLevelTitle(12)).toBe('World Master');
      expect(getLevelTitle(15)).toBe('MMO Legend');
    });
  });

  describe('getLevelColor', () => {
    it('returns correct color for levels', () => {
      expect(getLevelColor(1)).toBe('#6b7280');
      expect(getLevelColor(3)).toBe('#f59e0b');
      expect(getLevelColor(6)).toBe('#10b981');
      expect(getLevelColor(9)).toBe('#3b82f6');
      expect(getLevelColor(12)).toBe('#a855f7');
      expect(getLevelColor(15)).toBe('#fbbf24');
    });
  });
});
