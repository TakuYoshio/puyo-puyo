'use client';

import { VISIBLE_ROWS, BOARD_COLS, HIDDEN_ROWS } from '@/lib/game/constants';
import type { Board as BoardType, PuyoPiece, PuyoColor } from '@/lib/game/types';
import { getAbsoluteCells } from '@/lib/game/puyo';
import { Puyo } from './Puyo';

const CELL_SIZE = 44;

interface BoardProps {
  board: BoardType;
  currentPiece: PuyoPiece | null;
}

export function Board({ board, currentPiece }: BoardProps) {
  // 操作中ピースの絶対座標をMapに展開
  const activeCells = new Map<string, PuyoColor>();
  if (currentPiece) {
    for (const { row, col, color } of getAbsoluteCells(currentPiece)) {
      if (row >= 0) activeCells.set(`${row},${col}`, color);
    }
  }

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-white/10"
      style={{
        width: BOARD_COLS * CELL_SIZE,
        height: VISIBLE_ROWS * CELL_SIZE,
        background: 'linear-gradient(180deg, rgba(5,5,30,0.97) 0%, rgba(2,2,18,0.99) 100%)',
        boxShadow:
          '0 0 0 1px rgba(139,92,246,0.2), 0 0 40px rgba(139,92,246,0.1), inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      {/* セルグリッド */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          gridTemplateColumns: `repeat(${BOARD_COLS}, ${CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${VISIBLE_ROWS}, ${CELL_SIZE}px)`,
        }}
      >
        {Array.from({ length: VISIBLE_ROWS }, (_, vi) => {
          const ri = vi + HIDDEN_ROWS;
          return Array.from({ length: BOARD_COLS }, (_, ci) => {
            const key = `${ri},${ci}`;
            const activeColor = activeCells.get(key);
            const cell = board[ri][ci];
            const color: PuyoColor = activeColor ?? cell.color;

            return (
              <div
                key={key}
                className="flex items-center justify-center"
                style={{ width: CELL_SIZE, height: CELL_SIZE }}
              >
                <Puyo
                  color={color}
                  isClearing={!activeColor && cell.isClearing}
                  isFalling={!activeColor && cell.isFalling}
                  size={CELL_SIZE - 4}
                />
              </div>
            );
          });
        })}
      </div>

      {/* グリッドライン */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right,  rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
        }}
      />

      {/* 上端グロー */}
      <div
        className="absolute top-0 left-0 right-0 pointer-events-none"
        style={{
          height: 2,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(139,92,246,0.6) 50%, transparent 100%)',
        }}
      />
    </div>
  );
}
