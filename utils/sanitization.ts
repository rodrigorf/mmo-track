/**
 * Utilitários de sanitização para prevenir ataques de injeção
 */

/**
 * Sanitiza e valida nível de jogo
 */
export function sanitizeGameLevel(level: string | number): number {
  if (typeof level === 'number') {
    return Math.max(1, Math.min(9999, Math.floor(Math.abs(level))));
  }
  
  if (!level || typeof level !== 'string') return 1;
  
  // Remove todos os caracteres não numéricos
  const cleanLevel = level.replace(/[^\d]/g, '');
  
  if (!cleanLevel) return 1;
  
  const numLevel = parseInt(cleanLevel, 10);
  
  // Garante que está entre 1 e 9999
  return Math.max(1, Math.min(9999, numLevel));
}

/**
 * Valida se um nível é válido
 */
export function isValidGameLevel(level: string | number): boolean {
  const sanitized = sanitizeGameLevel(level);
  return sanitized >= 1 && sanitized <= 9999;
}

/**
 * Formatador de nível para exibição
 */
export function formatGameLevel(level: string | number): string {
  const sanitized = sanitizeGameLevel(level);
  return sanitized.toString();
}
