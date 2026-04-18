'use client';

import { Fragment, useState } from 'react';
import type { GamePhase, TimeLimitOption } from '@/lib/game/types';
import type { GameAction } from '@/lib/game/engine';

interface GameOverlayProps {
  phase: GamePhase;
  score: number;
  highScore: number;
  timeLimit: TimeLimitOption;
  dispatch: React.Dispatch<GameAction>;
}

const ACTIVE_PHASES: GamePhase[] = [
  'FALLING', 'LOCKING', 'SPAWNING', 'CLEARING', 'CHAIN_CHECK',
];

const TIME_OPTIONS: { value: TimeLimitOption; label: string }[] = [
  { value: 30,   label: '30秒' },
  { value: 60,   label: '60秒' },
  { value: 90,   label: '90秒' },
  { value: null, label: '∞' },
];

export function GameOverlay({ phase, score, highScore, timeLimit, dispatch }: GameOverlayProps) {
  const [selected, setSelected] = useState<TimeLimitOption>(60);

  if (ACTIVE_PHASES.includes(phase)) return null;

  const isStart    = phase === 'START_SCREEN';
  const isPause    = phase === 'PAUSED';
  const isGameOver = phase === 'GAMEOVER';

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center
                    bg-black/80 backdrop-blur-lg rounded-2xl z-10 animate-float-in">

      {/* ━━━ スタート画面 ━━━ */}
      {isStart && (
        <>
          <div className="mb-1 text-5xl font-black tracking-tight select-none"
               style={{
                 background: 'linear-gradient(135deg, #f43f5e 0%, #c084fc 50%, #38bdf8 100%)',
                 WebkitBackgroundClip: 'text',
                 WebkitTextFillColor: 'transparent',
                 textShadow: 'none',
               }}>
            ぷよぷよ
          </div>
          <p className="text-white/30 text-[10px] tracking-[0.4em] mb-7 uppercase">Puyo Puyo</p>

          {/* 制限時間選択 */}
          <p className="text-white/50 text-xs mb-2 tracking-wider">制限時間</p>
          <div className="flex gap-2 mb-6">
            {TIME_OPTIONS.map(({ value, label }) => (
              <button
                key={String(value)}
                onClick={() => setSelected(value)}
                className={[
                  'px-3 py-1.5 rounded-full text-sm font-bold transition-all cursor-pointer',
                  selected === value
                    ? 'bg-violet-500 text-white shadow-lg'
                    : 'bg-white/10 text-white/60 hover:bg-white/20',
                ].join(' ')}
                style={selected === value ? { boxShadow: '0 0 16px rgba(139,92,246,0.6)' } : {}}
              >
                {label}
              </button>
            ))}
          </div>

          <ControlsHint />

          <Btn onClick={() => dispatch({ type: 'START_GAME', timestamp: performance.now(), timeLimit: selected })}>
            スタート
          </Btn>
        </>
      )}

      {/* ━━━ ポーズ画面 ━━━ */}
      {isPause && (
        <>
          <p className="text-3xl font-black text-white mb-8 tracking-widest"
             style={{ textShadow: '0 0 20px rgba(255,255,255,0.3)' }}>
            PAUSE
          </p>
          <Btn onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}>再開</Btn>
          <Btn variant="ghost"
               onClick={() => dispatch({ type: 'RESTART_GAME', timestamp: performance.now() })}>
            リスタート
          </Btn>
        </>
      )}

      {/* ━━━ 結果画面 ━━━ */}
      {isGameOver && (
        <>
          <p className="text-4xl font-black mb-5 tracking-tight"
             style={{ color: '#f43f5e', textShadow: '0 0 20px #f43f5e, 0 0 40px #f43f5e88' }}>
            GAME OVER
          </p>

          {timeLimit !== null && (
            <p className="text-white/40 text-xs tracking-widest mb-3 uppercase">
              {timeLimit}秒モード
            </p>
          )}

          <p className="text-white/50 text-xs mb-1 tracking-widest">SCORE</p>
          <p className="text-4xl font-mono font-black text-white mb-2 tabular-nums">
            {score.toLocaleString()}
          </p>

          {score > 0 && score >= highScore && (
            <p className="text-xs tracking-widest mb-5 font-bold uppercase"
               style={{ color: '#fbbf24', textShadow: '0 0 12px #fbbf24' }}>
              ✦ New Record ✦
            </p>
          )}
          {score > 0 && score < highScore && (
            <p className="text-white/30 text-xs mb-5">
              Best: {highScore.toLocaleString()}
            </p>
          )}

          <Btn onClick={() => dispatch({ type: 'RESTART_GAME', timestamp: performance.now() })}>
            もう一度
          </Btn>
        </>
      )}
    </div>
  );
}

function ControlsHint() {
  const rows = [
    ['← / A', '左移動'],
    ['→ / D', '右移動'],
    ['↓ / S', 'ソフトドロップ'],
    ['Space / W', 'ハードドロップ'],
    ['Z / J', '左回転'],
    ['X / K', '右回転'],
  ];
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-1 mb-6 text-xs">
      {rows.map(([key, label]) => (
        <Fragment key={key}>
          <span className="text-white/60 font-mono text-right">{key}</span>
          <span className="text-white/35">{label}</span>
        </Fragment>
      ))}
    </div>
  );
}

interface BtnProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'ghost';
}

function Btn({ children, onClick, variant = 'primary' }: BtnProps) {
  const base = 'px-8 py-2.5 rounded-full font-bold text-sm transition-all mb-3 w-36 text-center cursor-pointer';
  const style =
    variant === 'primary'
      ? `${base} bg-white text-black hover:bg-white/90 active:scale-95`
      : `${base} border border-white/20 text-white/60 hover:bg-white/10 active:scale-95`;
  return <button className={style} onClick={onClick}>{children}</button>;
}
