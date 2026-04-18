'use client';

import type { PuyoPiece } from '@/lib/game/types';
import { getAbsoluteCells } from '@/lib/game/puyo';
import { Puyo } from './Puyo';

interface NextPuyoProps {
  nextPiece: PuyoPiece;
}

const CELL = 32;

export function NextPuyo({ nextPiece }: NextPuyoProps) {
  const abs = getAbsoluteCells(nextPiece);

  // ピースを (0,0) 基準に正規化して表示用グリッドを計算
  const minRow = Math.min(...abs.map(c => c.row - nextPiece.originRow));
  const maxRow = Math.max(...abs.map(c => c.row - nextPiece.originRow));
  const minCol = Math.min(...abs.map(c => c.col - nextPiece.originCol));
  const maxCol = Math.max(...abs.map(c => c.col - nextPiece.originCol));

  const rows = maxRow - minRow + 1;
  const cols = maxCol - minCol + 1;

  // グリッドセルの存在マップ
  const cellMap = new Map(
    nextPiece.cells.map(c => [`${c.dRow - minRow},${c.dCol - minCol}`, c.color])
  );

  return (
    <div className="flex flex-col items-center gap-2 px-3 py-3
                    bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl"
         style={{ boxShadow: '0 0 20px rgba(139,92,246,0.1)' }}>
      <span className="text-[9px] font-bold text-white/40 tracking-[0.25em] uppercase">
        Next
      </span>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${CELL}px)`,
          gridTemplateRows: `repeat(${rows}, ${CELL}px)`,
        }}
      >
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => {
            const color = cellMap.get(`${r},${c}`);
            return (
              <div
                key={`${r},${c}`}
                className="flex items-center justify-center"
                style={{ width: CELL, height: CELL }}
              >
                {color ? <Puyo color={color} size={CELL - 4} /> : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
