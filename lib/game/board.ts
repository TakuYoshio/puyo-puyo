import { TOTAL_ROWS, BOARD_COLS, HIDDEN_ROWS, MIN_CLEAR_SIZE } from './constants';
import type { Board, Cell, PuyoColor } from './types';

export const EMPTY_CELL: Cell = { color: 'EMPTY', isClearing: false, isFalling: false };

export function createBoard(): Board {
  return Array.from({ length: TOTAL_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, () => ({ ...EMPTY_CELL }))
  );
}

export function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => ({ ...cell })));
}

export function isEmpty(board: Board, row: number, col: number): boolean {
  if (row < 0 || row >= TOTAL_ROWS || col < 0 || col >= BOARD_COLS) return false;
  return board[row][col].color === 'EMPTY';
}

export function placeCell(board: Board, row: number, col: number, color: PuyoColor): Board {
  const next = cloneBoard(board);
  next[row][col] = { color, isClearing: false, isFalling: false };
  return next;
}

export function findConnectedGroup(
  board: Board,
  startRow: number,
  startCol: number
): [number, number][] {
  const color = board[startRow][startCol].color;
  if (color === 'EMPTY') return [];

  const visited = new Set<string>();
  const queue: [number, number][] = [[startRow, startCol]];
  const result: [number, number][] = [];
  const DIRS: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);
    result.push([r, c]);
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc;
      if (
        nr >= 0 && nr < TOTAL_ROWS && nc >= 0 && nc < BOARD_COLS &&
        !visited.has(`${nr},${nc}`) &&
        board[nr][nc].color === color
      ) {
        queue.push([nr, nc]);
      }
    }
  }
  return result;
}

export function findAllClearGroups(board: Board): [number, number][][] {
  const visited = new Set<string>();
  const groups: [number, number][][] = [];

  for (let r = 0; r < TOTAL_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const key = `${r},${c}`;
      if (visited.has(key) || board[r][c].color === 'EMPTY') continue;
      const group = findConnectedGroup(board, r, c);
      group.forEach(([gr, gc]) => visited.add(`${gr},${gc}`));
      if (group.length >= MIN_CLEAR_SIZE) groups.push(group);
    }
  }
  return groups;
}

export function markClearingCells(board: Board, cells: [number, number][]): Board {
  const next = cloneBoard(board);
  for (const [r, c] of cells) {
    next[r][c] = { ...next[r][c], isClearing: true };
  }
  return next;
}

export function removeClearingCells(board: Board): Board {
  const next = cloneBoard(board);
  for (let r = 0; r < TOTAL_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      if (next[r][c].isClearing) next[r][c] = { ...EMPTY_CELL };
    }
  }
  return next;
}

export function applyFullGravity(board: Board): Board {
  const next = cloneBoard(board);
  for (let c = 0; c < BOARD_COLS; c++) {
    let writeRow = TOTAL_ROWS - 1;
    for (let r = TOTAL_ROWS - 1; r >= 0; r--) {
      if (next[r][c].color !== 'EMPTY') {
        next[writeRow][c] = { ...next[r][c], isFalling: writeRow !== r };
        if (writeRow !== r) next[r][c] = { ...EMPTY_CELL };
        writeRow--;
      }
    }
    for (let r = writeRow; r >= 0; r--) {
      next[r][c] = { ...EMPTY_CELL };
    }
  }
  return next;
}
