'use client';

import { TeaMood } from '@/data/teaMoods';

type AuraOverlayProps = {
  mood: TeaMood;
  reducedMotion: boolean;
};

export function AuraOverlay({ mood, reducedMotion }: AuraOverlayProps) {
  const motionClass = reducedMotion
    ? ''
    : mood.motionStyle === 'pulse'
      ? 'animate-[pulse_6s_ease-in-out_infinite]'
      : mood.motionStyle === 'drift'
        ? 'animate-[auraDrift_14s_ease-in-out_infinite]'
        : '';

  return (
    <>
      <div
        className={`pointer-events-none absolute inset-0 transition-all duration-[1000ms] ${motionClass}`}
        style={{
          background: `radial-gradient(circle at 45% 38%, ${mood.auraFrom} 0%, ${mood.auraTo} 54%, rgba(5, 5, 7, 0.34) 100%)`,
          mixBlendMode: 'screen'
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 40%, rgba(0, 0, 0, 0.42) 100%)'
        }}
      />
      <div className={`grain pointer-events-none absolute inset-0 opacity-20 ${reducedMotion ? 'opacity-10' : ''}`} />
      <style jsx>{`
        @keyframes auraDrift {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-1.2%, 1.6%, 0) scale(1.06); }
          100% { transform: translate3d(0, 0, 0) scale(1); }
        }
      `}</style>
    </>
  );
}
