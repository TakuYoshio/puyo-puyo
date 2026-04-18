import type { PuyoColor } from './types';
import {
  CHAIN_BONUS_TABLE,
  COLOR_BONUS_TABLE,
  GROUP_BONUS_TABLE,
  GROUP_BONUS_MAX_KEY,
} from './constants';

export function calcChainBonus(chainNumber: number): number {
  const idx = Math.min(chainNumber - 1, CHAIN_BONUS_TABLE.length - 1);
  return CHAIN_BONUS_TABLE[idx];
}

export function calcColorBonus(clearedColors: Set<PuyoColor>): number {
  const count = Math.min(clearedColors.size, 5);
  return COLOR_BONUS_TABLE[count] ?? 0;
}

export function calcGroupBonus(groups: [number, number][][]): number {
  return groups.reduce((sum, group) => {
    const key = Math.min(group.length, GROUP_BONUS_MAX_KEY);
    return sum + (GROUP_BONUS_TABLE[key] ?? GROUP_BONUS_TABLE[GROUP_BONUS_MAX_KEY]);
  }, 0);
}

export function calcScore(
  totalCleared: number,
  chainNumber: number,
  groups: [number, number][][],
  clearedColors: Set<PuyoColor>
): number {
  const base = totalCleared * 10;
  const bonus =
    calcChainBonus(chainNumber) +
    calcColorBonus(clearedColors) +
    calcGroupBonus(groups);
  return base * Math.max(1, bonus);
}

export function loadHighScore(): number {
  if (typeof window === 'undefined') return 0;
  const stored = localStorage.getItem('puyo-high-score');
  return stored ? parseInt(stored, 10) : 0;
}

export function saveHighScore(score: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('puyo-high-score', String(score));
}
