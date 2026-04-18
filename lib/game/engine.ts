import type { GameState, TimeLimitOption } from './types';
import { createBoard, applyFullGravity } from './board';
import { createPiece, tryMove, tryRotate, hardDrop, isLanded, placePieceOnBoard, canPlace } from './puyo';
import { stepClear, resolveAfterClear } from './physics';
import { loadHighScore, saveHighScore } from './scoring';
import {
  FALL_SPEED_TABLE,
  LOCK_DELAY_MS,
  LOCK_MOVE_LIMIT,
  CLEAR_ANIM_MS,
  LEVEL_UP_PUYO_COUNT,
} from './constants';

export type GameAction =
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'SOFT_DROP' }
  | { type: 'HARD_DROP' }
  | { type: 'ROTATE_LEFT' }
  | { type: 'ROTATE_RIGHT' }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'START_GAME'; timestamp: number; timeLimit: TimeLimitOption }
  | { type: 'RESTART_GAME'; timestamp: number }
  | { type: 'TICK'; timestamp: number };

export function createInitialState(): GameState {
  return {
    board: createBoard(),
    currentPiece: null,
    nextPiece: createPiece(),
    phase: 'START_SCREEN',
    score: 0,
    highScore: loadHighScore(),
    level: 1,
    chainCount: 0,
    totalClearedPuyos: 0,
    timers: { lastFallTime: 0, lockTimer: 0, lockMoveCount: 0, clearTimer: 0 },
    pendingChains: [],
    timeLimit: 60,
    gameEndTime: null,
    timeRemainingMs: null,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      if (state.score > state.highScore) saveHighScore(state.score);
      const gameEndTime = action.timeLimit !== null
        ? action.timestamp + action.timeLimit * 1000
        : null;
      return {
        ...createInitialState(),
        highScore: Math.max(state.score, state.highScore),
        timeLimit: action.timeLimit,
        gameEndTime,
        timeRemainingMs: action.timeLimit !== null ? action.timeLimit * 1000 : null,
        phase: 'SPAWNING',
      };
    }

    case 'RESTART_GAME': {
      if (state.score > state.highScore) saveHighScore(state.score);
      const gameEndTime = state.timeLimit !== null
        ? action.timestamp + state.timeLimit * 1000
        : null;
      return {
        ...createInitialState(),
        highScore: Math.max(state.score, state.highScore),
        timeLimit: state.timeLimit,
        gameEndTime,
        timeRemainingMs: state.timeLimit !== null ? state.timeLimit * 1000 : null,
        phase: 'SPAWNING',
      };
    }

    case 'TOGGLE_PAUSE': {
      if (state.phase === 'PAUSED') return { ...state, phase: 'FALLING' };
      if (state.phase === 'FALLING' || state.phase === 'LOCKING')
        return { ...state, phase: 'PAUSED' };
      return state;
    }

    case 'MOVE_LEFT':
    case 'MOVE_RIGHT': {
      if (state.phase !== 'FALLING' && state.phase !== 'LOCKING') return state;
      if (!state.currentPiece) return state;
      const dc = action.type === 'MOVE_LEFT' ? -1 : 1;
      const moved = tryMove(state.board, state.currentPiece, 0, dc);
      if (!moved) return state;
      if (state.phase === 'LOCKING') return applyLockMove({ ...state, currentPiece: moved });
      return { ...state, currentPiece: moved };
    }

    case 'SOFT_DROP': {
      if (state.phase !== 'FALLING' && state.phase !== 'LOCKING') return state;
      if (!state.currentPiece) return state;
      const dropped = tryMove(state.board, state.currentPiece, 1, 0);
      if (!dropped) return state;
      return { ...state, currentPiece: dropped };
    }

    case 'HARD_DROP': {
      if (state.phase !== 'FALLING' && state.phase !== 'LOCKING') return state;
      if (!state.currentPiece) return state;
      const landed = hardDrop(state.board, state.currentPiece);
      const newBoard = applyFullGravity(placePieceOnBoard(state.board, landed));
      return { ...state, board: newBoard, currentPiece: null, phase: 'CHAIN_CHECK' };
    }

    case 'ROTATE_LEFT':
    case 'ROTATE_RIGHT': {
      if (state.phase !== 'FALLING' && state.phase !== 'LOCKING') return state;
      if (!state.currentPiece) return state;
      const dir = action.type === 'ROTATE_LEFT' ? 'LEFT' : 'RIGHT';
      const rotated = tryRotate(state.board, state.currentPiece, dir);
      if (!rotated) return state;
      if (state.phase === 'LOCKING') return applyLockMove({ ...state, currentPiece: rotated });
      return { ...state, currentPiece: rotated };
    }

    case 'TICK':
      return handleTick(state, action.timestamp);

    default:
      return state;
  }
}

function applyLockMove(state: GameState): GameState {
  const newCount = state.timers.lockMoveCount + 1;
  if (newCount >= LOCK_MOVE_LIMIT && state.currentPiece) {
    const newBoard = placePieceOnBoard(state.board, state.currentPiece);
    return {
      ...state,
      board: newBoard,
      currentPiece: null,
      phase: 'CHAIN_CHECK',
      timers: { ...state.timers, lockMoveCount: 0 },
    };
  }
  return {
    ...state,
    timers: { ...state.timers, lockTimer: Date.now(), lockMoveCount: newCount },
  };
}

function handleTick(state: GameState, timestamp: number): GameState {
  // タイマーチェック（全フェーズ共通）
  let s = state;
  if (s.gameEndTime !== null) {
    const remaining = s.gameEndTime - timestamp;
    if (remaining <= 0) return { ...s, timeRemainingMs: 0, phase: 'GAMEOVER' };
    s = { ...s, timeRemainingMs: remaining };
  }

  switch (s.phase) {
    case 'SPAWNING': {
      const next = s.nextPiece;
      if (!canPlace(s.board, next)) return { ...s, phase: 'GAMEOVER' };
      return {
        ...s,
        currentPiece: next,
        nextPiece: createPiece(),
        phase: 'FALLING',
        timers: { ...s.timers, lastFallTime: timestamp },
      };
    }

    case 'FALLING': {
      if (!s.currentPiece) return { ...s, phase: 'SPAWNING' };
      if (isLanded(s.board, s.currentPiece)) {
        return {
          ...s,
          phase: 'LOCKING',
          timers: { ...s.timers, lockTimer: timestamp, lockMoveCount: 0 },
        };
      }
      const fallInterval =
        FALL_SPEED_TABLE[Math.min(s.level - 1, FALL_SPEED_TABLE.length - 1)];
      if (timestamp - s.timers.lastFallTime < fallInterval) return s;
      const dropped = tryMove(s.board, s.currentPiece, 1, 0);
      if (!dropped) {
        return {
          ...s,
          phase: 'LOCKING',
          timers: { ...s.timers, lockTimer: timestamp, lockMoveCount: 0 },
        };
      }
      return { ...s, currentPiece: dropped, timers: { ...s.timers, lastFallTime: timestamp } };
    }

    case 'LOCKING': {
      if (!s.currentPiece) return { ...s, phase: 'SPAWNING' };
      if (!isLanded(s.board, s.currentPiece)) return { ...s, phase: 'FALLING' };
      if (timestamp - s.timers.lockTimer >= LOCK_DELAY_MS) {
        const newBoard = applyFullGravity(placePieceOnBoard(s.board, s.currentPiece));
        return { ...s, board: newBoard, currentPiece: null, phase: 'CHAIN_CHECK' };
      }
      return s;
    }

    case 'CHAIN_CHECK': {
      const { board, chainStep } = stepClear(s.board, s.chainCount + 1);
      if (!chainStep) return { ...s, chainCount: 0, pendingChains: [], phase: 'SPAWNING' };
      const newScore = s.score + chainStep.score;
      const newCleared = s.totalClearedPuyos + chainStep.clearedCells.length;
      const newLevel = Math.min(
        Math.floor(newCleared / LEVEL_UP_PUYO_COUNT) + 1,
        FALL_SPEED_TABLE.length
      );
      if (newScore > s.highScore) saveHighScore(newScore);
      return {
        ...s,
        board,
        score: newScore,
        highScore: Math.max(newScore, s.highScore),
        level: newLevel,
        chainCount: chainStep.chainNumber,
        totalClearedPuyos: newCleared,
        phase: 'CLEARING',
        timers: { ...s.timers, clearTimer: timestamp },
        pendingChains: [...s.pendingChains, chainStep],
      };
    }

    case 'CLEARING': {
      if (timestamp - s.timers.clearTimer >= CLEAR_ANIM_MS) {
        return { ...s, board: resolveAfterClear(s.board), phase: 'CHAIN_CHECK' };
      }
      return s;
    }

    default:
      return s;
  }
}
