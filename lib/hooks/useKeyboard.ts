'use client';

import { useEffect, useRef } from 'react';
import type { GameAction } from '@/lib/game/engine';

const KEY_MAP: Record<string, GameAction['type']> = {
  ArrowLeft: 'MOVE_LEFT',   KeyA: 'MOVE_LEFT',
  ArrowRight: 'MOVE_RIGHT', KeyD: 'MOVE_RIGHT',
  ArrowDown: 'SOFT_DROP',   KeyS: 'SOFT_DROP',
  Space: 'HARD_DROP',       ArrowUp: 'HARD_DROP', KeyW: 'HARD_DROP',
  KeyZ: 'ROTATE_LEFT',      KeyJ: 'ROTATE_LEFT',
  KeyX: 'ROTATE_RIGHT',     KeyK: 'ROTATE_RIGHT',
  KeyP: 'TOGGLE_PAUSE',     Escape: 'TOGGLE_PAUSE',
};

interface TouchState {
  startX: number;
  startY: number;
  startTime: number;
}

export function useKeyboard(dispatch: React.Dispatch<GameAction>): void {
  const touchRef = useRef<TouchState | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const actionType = KEY_MAP[e.code];
      if (!actionType) return;
      e.preventDefault();
      dispatch({ type: actionType } as GameAction);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      touchRef.current = {
        startX: t.clientX,
        startY: t.clientY,
        startTime: Date.now(),
      };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchRef.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchRef.current.startX;
      const dy = t.clientY - touchRef.current.startY;
      const dt = Date.now() - touchRef.current.startTime;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      const SWIPE_THRESHOLD = 30;

      if (dt < 200 && absDx < 20 && absDy < 20) {
        dispatch({ type: 'ROTATE_RIGHT' });
      } else if (absDy > SWIPE_THRESHOLD && absDy > absDx && dy < 0) {
        dispatch({ type: 'HARD_DROP' });
      } else if (absDy > SWIPE_THRESHOLD && absDy > absDx && dy > 0) {
        dispatch({ type: 'SOFT_DROP' });
      } else if (absDx > SWIPE_THRESHOLD && absDx > absDy) {
        dispatch({ type: dx > 0 ? 'MOVE_RIGHT' : 'MOVE_LEFT' });
      }

      touchRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [dispatch]);
}
