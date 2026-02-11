'use client';

import { useMemo } from 'react';
import type { CSSProperties } from 'react';

type RitualAnimationProps = {
  accentColor: string;
  reducedMotion: boolean;
};

const steps = [
  'Warm the cup',
  'Add leaf',
  'Pour water',
  'Steep',
  'Sip'
];

export function RitualAnimation({ accentColor, reducedMotion }: RitualAnimationProps) {
  const duration = reducedMotion ? 12 : 20;

  const animationStyle = useMemo(
    () =>
      ({
        '--duration': `${duration}s`,
        '--accent': accentColor
      }) as CSSProperties,
    [accentColor, duration]
  );

  return (
    <div className="rounded-2xl border border-white/15 bg-black/35 p-3">
      <div className="mb-2 flex items-center justify-between text-xs tracking-[0.2em] text-white/70 uppercase">
        <span>Brew ritual</span>
        <span>{duration}s</span>
      </div>
      <div className="relative h-24 overflow-hidden rounded-xl bg-white/[0.04]" style={animationStyle}>
        <div className="ritual-glow absolute inset-0" />
        <div className="ritual-particles absolute inset-0" />
        <div className="ritual-shimmer absolute inset-0" />
        <div className="ritual-pulse absolute inset-0" />
      </div>
      <div className="mt-3 grid grid-cols-5 gap-1 text-[11px] text-white/75">
        {steps.map((step, idx) => (
          <div key={step} className="text-center">
            <div className="mx-auto mb-1 h-1 w-full rounded-full bg-white/15">
              <div
                className="ritual-progress h-full rounded-full"
                style={{
                  animationDelay: `${(idx * duration) / steps.length}s`
                }}
              />
            </div>
            <span>{step}</span>
          </div>
        ))}
      </div>
      <style jsx>{`
        .ritual-glow {
          background: radial-gradient(circle at center, color-mix(in srgb, var(--accent), transparent 45%) 0%, transparent 68%);
          animation: ritualGlow var(--duration) ease-in-out infinite;
        }
        .ritual-particles {
          background-image: radial-gradient(circle, color-mix(in srgb, var(--accent), white 20%) 2px, transparent 2px);
          background-size: 16px 16px;
          opacity: 0;
          animation: ritualParticles var(--duration) linear infinite;
        }
        .ritual-shimmer {
          background: linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--accent), white 30%) 35%, transparent 80%);
          transform: scaleY(0);
          transform-origin: top;
          animation: ritualShimmer var(--duration) ease-in-out infinite;
        }
        .ritual-pulse {
          border: 1px solid color-mix(in srgb, var(--accent), transparent 40%);
          border-radius: 12px;
          opacity: 0;
          animation: ritualPulse var(--duration) ease-in-out infinite;
        }
        .ritual-progress {
          background: color-mix(in srgb, var(--accent), white 25%);
          transform: scaleX(0);
          transform-origin: left;
          animation: ritualProgress calc(var(--duration) / 5) linear infinite;
        }
        @keyframes ritualGlow {
          0%, 18% { opacity: 0.2; transform: scale(0.7); }
          25%, 40% { opacity: 0.55; transform: scale(1.05); }
          45%, 100% { opacity: 0.3; transform: scale(1); }
        }
        @keyframes ritualParticles {
          0%, 20% { opacity: 0; transform: translateY(14px); }
          26%, 44% { opacity: 0.4; transform: translateY(0); }
          55%, 100% { opacity: 0; }
        }
        @keyframes ritualShimmer {
          0%, 40% { opacity: 0; transform: scaleY(0); }
          45%, 60% { opacity: 0.45; transform: scaleY(1); }
          70%, 100% { opacity: 0; transform: scaleY(0.65); }
        }
        @keyframes ritualPulse {
          0%, 60% { opacity: 0; transform: scale(0.96); }
          65%, 82% { opacity: 0.45; transform: scale(1.02); }
          90%, 100% { opacity: 0.1; transform: scale(1); }
        }
        @keyframes ritualProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ritual-glow,
          .ritual-particles,
          .ritual-shimmer,
          .ritual-pulse,
          .ritual-progress {
            animation-duration: 8s;
          }
        }
      `}</style>
    </div>
  );
}
