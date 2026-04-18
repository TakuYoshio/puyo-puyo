export type PuyoColor = 'RED' | 'BLUE' | 'GREEN' | 'YELLOW' | 'PURPLE' | 'EMPTY';
export type PieceType = 'PAIR' | 'TRIPLE_V' | 'TRIPLE_H' | 'L_SHAPE' | 'T_SHAPE';
export type TimeLimitOption = 30 | 60 | 90 | null;

export interface Cell {
  color: PuyoColor;
  isClearing: boolean;
  isFalling: boolean;
}

export type Board = Cell[][];

export interface PieceCell {
  dRow: number;
  dCol: number;
  color: PuyoColor;
}

export interface PuyoPiece {
  type: PieceType;
  cells: PieceCell[];
  originRow: number;
  originCol: number;
}

export type GamePhase =
  | 'IDLE'
  | 'START_SCREEN'
  | 'SPAWNING'
  | 'FALLING'
  | 'LOCKING'
  | 'CLEARING'
  | 'CHAIN_CHECK'
  | 'PAUSED'
  | 'GAMEOVER';

export interface TimerState {
  lastFallTime: number;
  lockTimer: number;
  lockMoveCount: number;
  clearTimer: number;
}

export interface ChainStep {
  chainNumber: number;
  clearedCells: [number, number][];
  clearedColors: Set<PuyoColor>;
  score: number;
}

export interface GameState {
  board: Board;
  currentPiece: PuyoPiece | null;
  nextPiece: PuyoPiece;
  phase: GamePhase;
  score: number;
  highScore: number;
  level: number;
  chainCount: number;
  totalClearedPuyos: number;
  timers: TimerState;
  pendingChains: ChainStep[];
  timeLimit: TimeLimitOption;
  gameEndTime: number | null;
  timeRemainingMs: number | null;
}
