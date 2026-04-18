'use client';

import type { PuyoColor } from '@/lib/game/types';

interface PuyoProps {
  color: PuyoColor;
  isClearing?: boolean;
  isFalling?: boolean;
  size?: number;
}

const COLOR_HEX: Record<PuyoColor, string> = {
  RED:     '#f43f5e',
  BLUE:    '#38bdf8',
  GREEN:   '#4ade80',
  YELLOW:  '#fbbf24',
  PURPLE:  '#c084fc',
  EMPTY:   'transparent',
};

const COLOR_DARK: Record<PuyoColor, string> = {
  RED:     '#9f1239',
  BLUE:    '#0369a1',
  GREEN:   '#166534',
  YELLOW:  '#92400e',
  PURPLE:  '#581c87',
  EMPTY:   'transparent',
};

const GLOW_COLOR: Record<PuyoColor, string> = {
  RED:    '#f43f5e',
  BLUE:   '#38bdf8',
  GREEN:  '#4ade80',
  YELLOW: '#fbbf24',
  PURPLE: '#c084fc',
  EMPTY:  'transparent',
};

export function Puyo({ color, isClearing, isFalling, size = 40 }: PuyoProps) {
  if (color === 'EMPTY') return null;

  const fill = COLOR_HEX[color];
  const dark = COLOR_DARK[color];
  const glow = GLOW_COLOR[color];

  const glowFilter = isClearing
    ? `drop-shadow(0 0 6px ${glow}) drop-shadow(0 0 14px ${glow})`
    : `drop-shadow(0 0 3px ${glow})`;

  const cls = isClearing ? 'animate-neon-clear' : isFalling ? 'animate-puyo-fall' : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      className={cls}
      style={{ display: 'block', filter: glowFilter }}
    >
      {/* 影 */}
      <ellipse cx="22" cy="41" rx="13" ry="3" fill="rgba(0,0,0,0.35)" />
      {/* 本体（外縁） */}
      <circle cx="22" cy="21" r="19" fill={dark} />
      {/* 本体（メイン） */}
      <circle cx="22" cy="20" r="18" fill={fill} />
      {/* ハイライト */}
      <ellipse cx="14" cy="12" rx="7" ry="5" fill="rgba(255,255,255,0.5)" />
      {/* 目（左） */}
      <circle cx="15" cy="20" r="3.5" fill="#0f0c29" />
      <circle cx="16" cy="18.5" r="1.2" fill="white" />
      {/* 目（右） */}
      <circle cx="29" cy="20" r="3.5" fill="#0f0c29" />
      <circle cx="30" cy="18.5" r="1.2" fill="white" />
      {/* 口 */}
      <path
        d="M 15 28 Q 22 34 29 28"
        stroke="#0f0c29"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
