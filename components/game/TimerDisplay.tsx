'use client';

interface TimerDisplayProps {
  timeRemainingMs: number | null;
}

export function TimerDisplay({ timeRemainingMs }: TimerDisplayProps) {
  if (timeRemainingMs === null) return null;

  const secs = Math.ceil(Math.max(0, timeRemainingMs) / 1000);
  const isDanger = secs <= 10;
  const mm = String(Math.floor(secs / 60)).padStart(1, '0');
  const ss = String(secs % 60).padStart(2, '0');

  return (
    <div className="flex flex-col items-center gap-1 px-4 py-3
                    bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl"
         style={{ boxShadow: isDanger ? '0 0 20px rgba(239,68,68,0.25)' : '0 0 20px rgba(139,92,246,0.1)' }}>
      <span className="text-[9px] font-bold text-white/40 tracking-[0.25em] uppercase">Time</span>
      <span
        className={[
          'text-2xl font-mono font-black tabular-nums',
          isDanger ? 'text-red-400 animate-timer-danger' : 'text-white',
        ].join(' ')}
      >
        {mm}:{ss}
      </span>
    </div>
  );
}
