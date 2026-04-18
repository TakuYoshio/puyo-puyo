import type { PieceType, TimeLimitOption } from './types';

export const VISIBLE_ROWS = 12;
export const HIDDEN_ROWS = 2;
export const TOTAL_ROWS = VISIBLE_ROWS + HIDDEN_ROWS;
export const BOARD_COLS = 6;
export const SPAWN_COL = 2;

export const MIN_CLEAR_SIZE = 4;

export const PUYO_COLORS = ['RED', 'BLUE', 'GREEN', 'YELLOW', 'PURPLE'] as const;

export const LOCK_DELAY_MS = 500;
export const LOCK_MOVE_LIMIT = 15;
export const CLEAR_ANIM_MS = 400;

export const FALL_SPEED_TABLE: readonly number[] = [
  1000, 793, 618, 473, 355, 262, 190, 135,
  96, 68, 48, 34, 24, 17, 12, 9, 6, 4, 3, 50,
] as const;

export const LEVEL_UP_PUYO_COUNT = 30;

export const CHAIN_BONUS_TABLE: readonly number[] = [
  0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320,
] as const;

export const COLOR_BONUS_TABLE: Readonly<Record<number, number>> = {
  1: 0, 2: 3, 3: 6, 4: 12, 5: 24,
} as const;

export const GROUP_BONUS_TABLE: Readonly<Record<number, number>> = {
  3: 0, 4: 0, 5: 2, 6: 3, 7: 4, 8: 5, 9: 6, 10: 7, 11: 10,
} as const;

export const GROUP_BONUS_MAX_KEY = 11;

export const WALL_KICK_OFFSETS: readonly [number, number][] = [
  [0, 1], [0, -1], [-1, 0], [0, 2], [0, -2],
] as const;

// ぷよ形状: [dRow, dCol][] オリジン(0,0)からのオフセット
export const PIECE_SHAPES: Record<PieceType, readonly [number, number][]> = {
  PAIR:     [[0, 0], [-1, 0]],
  TRIPLE_V: [[0, 0], [-1, 0], [-2, 0]],
  TRIPLE_H: [[0, 0], [0, -1], [0, 1]],
  L_SHAPE:  [[0, 0], [-1, 0], [0, 1]],
  T_SHAPE:  [[0, 0], [0, -1], [0, 1], [-1, 0]],
} as const;

// 出現頻度の重み
export const PIECE_WEIGHTS: Record<PieceType, number> = {
  PAIR: 5,
  TRIPLE_V: 2,
  TRIPLE_H: 2,
  L_SHAPE: 1,
  T_SHAPE: 1,
};

export const TIME_LIMIT_OPTIONS: readonly TimeLimitOption[] = [30, 60, 90, null] as const;
