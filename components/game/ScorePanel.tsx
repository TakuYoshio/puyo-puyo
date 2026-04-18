'use client';

interface ScorePanelProps {
  score: number;
  highScore: number;
  level: number;
  chainCount: number;
}

export function ScorePanel({ score, highScore, level, chainCount }: ScorePanelProps) {
  return (
    <div className="flex flex-col gap-4 px-4 py-4
                    bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl min-w-[110px]"
         style={{ boxShadow: '0 0 20px rgba(139,92,246,0.1)' }}>
      <div className="flex flex-col gap-0.5">
        <span className="text-[9px] font-semibold text-white/40 tracking-[0.25em] uppercase">Hi-Score</span>
        <span className="text-sm font-mono font-bold text-yellow-400 tabular-nums">
          {highScore.toLocaleString()}
        </span>
      </div>

      <div className="flex flex-col gap-0.5">
        <span className="text-[9px] font-semibold text-white/40 tracking-[0.25em] uppercase">Score</span>
        <span className="text-xl font-mono font-bold text-white tabular-nums">
          {score.toLocaleString()}
        </span>
      </div>

      <div className="flex flex-col gap-0.5">
        <span className="text-[9px] font-semibold text-white/40 tracking-[0.25em] uppercase">Level</span>
        <span className="text-2xl font-mono font-bold tabular-nums"
              style={{ color: '#818cf8', textShadow: '0 0 12px #818cf8' }}>
          {level}
        </span>
      </div>

      {chainCount > 0 && (
        <div className="flex flex-col gap-0.5 animate-chain-glow">
          <span className="text-[9px] font-semibold text-white/40 tracking-[0.25em] uppercase">Chain</span>
          <span className="text-2xl font-mono font-bold tabular-nums"
                style={{ color: '#f472b6', textShadow: '0 0 16px #f472b6' }}>
            {chainCount}
          </span>
        </div>
      )}
    </div>
  );
}
