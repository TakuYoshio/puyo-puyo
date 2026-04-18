'use client';

import { useGame } from '@/lib/hooks/useGame';
import { useKeyboard } from '@/lib/hooks/useKeyboard';
import { Board } from './Board';
import { NextPuyo } from './NextPuyo';
import { ScorePanel } from './ScorePanel';
import { TimerDisplay } from './TimerDisplay';
import { GameOverlay } from './GameOverlay';

export function GameRoot() {
  const { state, dispatch } = useGame();
  useKeyboard(dispatch);

  return (
    <div
      className="flex items-center justify-center min-h-screen select-none"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(88,28,135,0.15) 0%, transparent 60%), linear-gradient(160deg, #050510 0%, #080820 50%, #050510 100%)',
      }}
    >
      {/* 背景グロー */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 50% 35% at 50% 50%, rgba(99,102,241,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex gap-3 items-start z-10">
        {/* 左カラム */}
        <div className="flex flex-col gap-3 pt-1">
          <ScorePanel
            score={state.score}
            highScore={state.highScore}
            level={state.level}
            chainCount={state.chainCount}
          />
          <TimerDisplay timeRemainingMs={state.timeRemainingMs} />
        </div>

        {/* 中央: フィールド */}
        <div className="relative">
          <Board board={state.board} currentPiece={state.currentPiece} />
          <GameOverlay
            phase={state.phase}
            score={state.score}
            highScore={state.highScore}
            timeLimit={state.timeLimit}
            dispatch={dispatch}
          />
        </div>

        {/* 右カラム */}
        <div className="flex flex-col gap-3 pt-1">
          <NextPuyo nextPiece={state.nextPiece} />
        </div>
      </div>
    </div>
  );
}
