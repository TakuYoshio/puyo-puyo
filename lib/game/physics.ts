import type { Board, ChainStep, PuyoColor } from './types';
import {
  findAllClearGroups,
  markClearingCells,
  removeClearingCells,
  applyFullGravity,
} from './board';
import { calcScore } from './scoring';

export interface ClearResult {
  board: Board;
  chainStep: ChainStep | null;
}

export function stepClear(board: Board, chainNumber: number): ClearResult {
  const groups = findAllClearGroups(board);
  if (groups.length === 0) return { board, chainStep: null };

  const allClearedCells = groups.flat() as [number, number][];
  const clearedColors = new Set<PuyoColor>(
    allClearedCells.map(([r, c]) => board[r][c].color as PuyoColor)
  );

  const score = calcScore(allClearedCells.length, chainNumber, groups, clearedColors);
  const markedBoard = markClearingCells(board, allClearedCells);

  return {
    board: markedBoard,
    chainStep: {
      chainNumber,
      clearedCells: allClearedCells,
      clearedColors,
      score,
    },
  };
}

export function resolveAfterClear(board: Board): Board {
  const withoutCleared = removeClearingCells(board);
  return applyFullGravity(withoutCleared);
}
