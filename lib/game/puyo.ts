import {
  SPAWN_COL, PUYO_COLORS, WALL_KICK_OFFSETS,
  TOTAL_ROWS, BOARD_COLS, PIECE_SHAPES, PIECE_WEIGHTS,
} from './constants';
import type { Board, PuyoPiece, PuyoColor, PieceCell, PieceType } from './types';
import { cloneBoard } from './board';

export function randomColor(): PuyoColor {
  return PUYO_COLORS[Math.floor(Math.random() * PUYO_COLORS.length)];
}

export function randomPieceType(): PieceType {
  const entries = Object.entries(PIECE_WEIGHTS) as [PieceType, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let rand = Math.random() * total;
  for (const [type, weight] of entries) {
    rand -= weight;
    if (rand <= 0) return type;
  }
  return 'PAIR';
}

export function createPiece(type?: PieceType): PuyoPiece {
  const pieceType = type ?? randomPieceType();
  const shape = PIECE_SHAPES[pieceType];
  const minDRow = Math.min(...shape.map(([dr]) => dr));
  const originRow = Math.max(0, -minDRow);

  // PAIR は2色、それ以外は全セル同色
  let cells: PieceCell[];
  if (pieceType === 'PAIR') {
    cells = shape.map(([dRow, dCol]) => ({ dRow, dCol, color: randomColor() }));
  } else {
    const baseColor = randomColor();
    cells = shape.map(([dRow, dCol]) => ({ dRow, dCol, color: baseColor }));
  }

  return { type: pieceType, cells, originRow, originCol: SPAWN_COL };
}

export function getAbsoluteCells(
  piece: PuyoPiece
): { row: number; col: number; color: PuyoColor }[] {
  return piece.cells.map(c => ({
    row: piece.originRow + c.dRow,
    col: piece.originCol + c.dCol,
    color: c.color,
  }));
}

export function canPlace(board: Board, piece: PuyoPiece): boolean {
  return getAbsoluteCells(piece).every(
    ({ row, col }) =>
      row >= 0 && row < TOTAL_ROWS &&
      col >= 0 && col < BOARD_COLS &&
      board[row][col].color === 'EMPTY'
  );
}

export function tryMove(
  board: Board,
  piece: PuyoPiece,
  dRow: number,
  dCol: number
): PuyoPiece | null {
  const moved: PuyoPiece = {
    ...piece,
    originRow: piece.originRow + dRow,
    originCol: piece.originCol + dCol,
  };
  return canPlace(board, moved) ? moved : null;
}

function rotateCells(cells: PieceCell[], clockwise: boolean): PieceCell[] {
  return cells.map(c =>
    clockwise
      ? { ...c, dRow: c.dCol, dCol: -c.dRow }
      : { ...c, dRow: -c.dCol, dCol: c.dRow }
  );
}

export function tryRotate(
  board: Board,
  piece: PuyoPiece,
  direction: 'LEFT' | 'RIGHT'
): PuyoPiece | null {
  const cw = direction === 'RIGHT';
  const rotated: PuyoPiece = { ...piece, cells: rotateCells(piece.cells, cw) };
  if (canPlace(board, rotated)) return rotated;

  for (const [dr, dc] of WALL_KICK_OFFSETS) {
    const kicked: PuyoPiece = {
      ...rotated,
      originRow: rotated.originRow + dr,
      originCol: rotated.originCol + dc,
    };
    if (canPlace(board, kicked)) return kicked;
  }
  return null;
}

export function isLanded(board: Board, piece: PuyoPiece): boolean {
  return tryMove(board, piece, 1, 0) === null;
}

export function hardDrop(board: Board, piece: PuyoPiece): PuyoPiece {
  let current = piece;
  let next: PuyoPiece | null;
  while ((next = tryMove(board, current, 1, 0)) !== null) {
    current = next;
  }
  return current;
}

export function placePieceOnBoard(board: Board, piece: PuyoPiece): Board {
  const next = cloneBoard(board);
  for (const { row, col, color } of getAbsoluteCells(piece)) {
    if (row >= 0 && row < TOTAL_ROWS && col >= 0 && col < BOARD_COLS) {
      next[row][col] = { color, isClearing: false, isFalling: false };
    }
  }
  return next;
}
