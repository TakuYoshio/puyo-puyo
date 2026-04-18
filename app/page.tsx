'use client';

import dynamic from 'next/dynamic';

const GameRoot = dynamic(
  () => import('@/components/game/GameRoot').then(m => ({ default: m.GameRoot })),
  { ssr: false }
);

export default function Home() {
  return <GameRoot />;
}
