'use client';

import { useReducer, useEffect, useRef, useCallback } from 'react';
import { gameReducer, createInitialState } from '@/lib/game/engine';
import type { GameAction } from '@/lib/game/engine';
import type { GameState } from '@/lib/game/types';

export interface UseGameReturn {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export function useGame(): UseGameReturn {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const rafRef = useRef<number>(0);
  const stateRef = useRef<GameState>(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const loop = useCallback(
    (timestamp: number) => {
      const { phase } = stateRef.current;
      if (
        phase !== 'PAUSED' &&
        phase !== 'GAMEOVER' &&
        phase !== 'START_SCREEN' &&
        phase !== 'IDLE'
      ) {
        dispatch({ type: 'TICK', timestamp });
      }
      rafRef.current = requestAnimationFrame(loop);
    },
    [dispatch]
  );

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [loop]);

  return { state, dispatch };
}
