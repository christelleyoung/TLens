'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuraOverlay } from '@/components/AuraOverlay';
import { CameraView } from '@/components/CameraView';
import { RitualAnimation } from '@/components/RitualAnimation';
import { TeaMoodId, teaMoodById } from '@/data/teaMoods';
import {
  FrameStats,
  INITIAL_STATS,
  LocationHint,
  getNextMood,
  recommendTeaMood
} from '@/lib/recommendation';

type UiState = 'idle' | 'requesting' | 'scanning' | 'recommended' | 'locked' | 'error';

export default function HomePage() {
  const [uiState, setUiState] = useState<UiState>('idle');
  const [permissionState, setPermissionState] = useState<PermissionState | 'unsupported' | 'prompt'>('prompt');
  const [demoMode, setDemoMode] = useState(false);
  const [stats, setStats] = useState<FrameStats>(INITIAL_STATS);
  const [locationHint, setLocationHint] = useState<LocationHint>('unknown');
  const [activeMood, setActiveMood] = useState<TeaMoodId>('english-breakfast');
  const [lockedMood, setLockedMood] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const stableSinceRef = useRef<number | null>(null);

  const mood = teaMoodById[activeMood];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (uiState !== 'scanning' || lockedMood) return;

    const suggested = recommendTeaMood(stats, new Date().getHours(), locationHint);
    const confidence =
      stats.avgBrightness > 0.1 || stats.avgSaturation > 0.08 || stats.motionLevel > 0.02 || demoMode;

    if (!confidence) {
      stableSinceRef.current = null;
      return;
    }

    if (suggested !== activeMood) {
      stableSinceRef.current = performance.now();
      setActiveMood(suggested);
      return;
    }

    if (stableSinceRef.current === null) {
      stableSinceRef.current = performance.now();
      return;
    }

    if (performance.now() - stableSinceRef.current > 2000) {
      setUiState('recommended');
    }
  }, [activeMood, demoMode, locationHint, lockedMood, stats, uiState]);

  const startScanning = () => {
    setUiState('requesting');
    setDemoMode(false);
    setErrorMessage(null);
  };

  const onPermissionChange = useCallback((state: PermissionState | 'unsupported') => {
    setPermissionState(state);
    if (state === 'granted') {
      setUiState('scanning');
      stableSinceRef.current = null;
    }
    if (state === 'denied' || state === 'unsupported') {
      setUiState('error');
    }
  }, []);

  const onStats = useCallback((nextStats: FrameStats) => {
    setStats(nextStats);
  }, []);

  const startDemo = () => {
    setDemoMode(true);
    setPermissionState('prompt');
    setUiState('scanning');
    setErrorMessage(null);
    stableSinceRef.current = performance.now();
    setStats({ avgBrightness: 0.56, avgSaturation: 0.35, avgWarmth: 0.58, motionLevel: 0.04 });
  };

  const rescan = () => {
    setUiState('scanning');
    setLockedMood(false);
    stableSinceRef.current = null;
  };

  const lockMood = () => {
    setLockedMood(true);
    setUiState('locked');
  };

  const tryAnother = () => {
    const next = getNextMood(activeMood);
    setActiveMood(next);
    setUiState(lockedMood ? 'locked' : 'recommended');
  };

  const shareSnapshot = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    baseGradient.addColorStop(0, '#2e233a');
    baseGradient.addColorStop(1, '#101014');
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const aura = ctx.createRadialGradient(
      canvas.width * 0.45,
      canvas.height * 0.37,
      canvas.width * 0.12,
      canvas.width * 0.45,
      canvas.height * 0.37,
      canvas.width * 0.76
    );
    aura.addColorStop(0, mood.auraFrom);
    aura.addColorStop(0.6, mood.auraTo);
    aura.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f7f2e9';
    ctx.font = '600 56px serif';
    ctx.fillText(mood.name, 72, 260);
    ctx.font = '400 38px serif';
    ctx.fillText(`“${mood.poem}”`, 72, 330);
    ctx.font = '400 30px sans-serif';
    ctx.fillStyle = '#d7d0c4';
    ctx.fillText('T2 — Tea Aura Mapping', 72, canvas.height - 120);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return;

    const file = new File([blob], `tea-aura-${mood.id}.png`, { type: 'image/png' });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        title: 'Tea Aura Mapping',
        text: `${mood.name}: ${mood.poem}`,
        files: [file]
      });
      return;
    }

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `tea-aura-${mood.id}.png`;
    link.click();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const statusLine = useMemo(() => {
    if (uiState === 'requesting') return 'Requesting camera access…';
    if (uiState === 'scanning') return 'Point at your space. Hold still.';
    if (uiState === 'recommended') return 'Mood mapped.';
    if (uiState === 'locked') return 'Mood locked.';
    if (uiState === 'error') return 'Camera permission needed for live scan.';
    return 'WebAR-lite tea mood mapping.';
  }, [uiState]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-[#f6f2ec]">
      {(uiState === 'requesting' || uiState === 'scanning' || uiState === 'recommended' || uiState === 'locked' || uiState === 'error') && (
        <>
          <div className="absolute inset-0" style={{ filter: mood.filter, transition: 'filter 1000ms ease' }}>
            <CameraView
              active={uiState !== 'idle'}
              demoMode={demoMode}
              onStats={onStats}
              onPermissionChange={onPermissionChange}
              onError={setErrorMessage}
            />
          </div>
          <AuraOverlay mood={mood} reducedMotion={reducedMotion} />
        </>
      )}

      {uiState === 'idle' ? (
        <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <p className="mb-3 text-xs tracking-[0.34em] text-white/65 uppercase">T2</p>
          <h1 className="max-w-xl font-serif text-5xl leading-tight">Tea Aura Mapping</h1>
          <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-white/75">
            A camera-first tea ceremony for your space — utility plus poetry, composed privately on your device.
          </p>
          <button
            className="mt-10 rounded-full border border-white/35 bg-white/10 px-7 py-3 text-sm tracking-[0.2em] uppercase transition hover:bg-white/20"
            onClick={startScanning}
          >
            Start scanning
          </button>
        </section>
      ) : (
        <section className="relative z-10 flex min-h-screen flex-col justify-between p-5 sm:p-7">
          <div className="rounded-2xl border border-white/15 bg-black/25 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs tracking-[0.24em] text-white/75 uppercase">T2 Tea Aura Mapping</p>
                <p className="mt-1 text-sm text-white/90">{statusLine}</p>
              </div>
              <select
                value={locationHint}
                onChange={(e) => setLocationHint(e.target.value as LocationHint)}
                className="rounded-lg border border-white/25 bg-black/45 px-3 py-2 text-xs tracking-wide"
                aria-label="Where are you"
              >
                <option value="unknown">Where are you?</option>
                <option value="desk">Desk</option>
                <option value="kitchen">Kitchen</option>
                <option value="couch">Couch</option>
                <option value="bed">Bed</option>
              </select>
            </div>
            {(uiState === 'error' || permissionState === 'denied' || permissionState === 'unsupported') && (
              <div className="mt-3 rounded-xl border border-amber-200/30 bg-amber-100/10 p-3 text-sm text-amber-100">
                <p>Camera permission was denied or unavailable.</p>
                <p className="mt-1 text-amber-100/85">
                  Enable camera permissions in browser settings and refresh, or continue in demo mode.
                </p>
                <button
                  className="mt-3 rounded-full border border-amber-100/50 px-4 py-2 text-xs tracking-wider uppercase"
                  onClick={startDemo}
                >
                  Demo mode
                </button>
              </div>
            )}
            {errorMessage ? <p className="mt-3 text-xs text-red-200/90">{errorMessage}</p> : null}
          </div>

          {(uiState === 'recommended' || uiState === 'locked') && (
            <div className="self-center w-full max-w-xl rounded-3xl border border-white/15 bg-black/45 p-4 backdrop-blur-xl">
              <p className="text-xs tracking-[0.18em] text-white/70 uppercase">Recommended mood</p>
              <h2 className="mt-1 font-serif text-3xl">{mood.name}</h2>
              <p className="mt-2 max-w-[48ch] text-base leading-relaxed text-white/85">“{mood.poem}”</p>
              <div className="mt-4">
                <RitualAnimation accentColor={mood.accentColor} reducedMotion={reducedMotion} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button className="rounded-xl bg-white/10 px-3 py-2 text-xs" onClick={rescan}>
                  Rescan
                </button>
                <button className="rounded-xl bg-white/10 px-3 py-2 text-xs" onClick={lockMood}>
                  Lock this mood
                </button>
                <button className="rounded-xl bg-white/10 px-3 py-2 text-xs" onClick={tryAnother}>
                  Try another
                </button>
                <button className="rounded-xl bg-white/10 px-3 py-2 text-xs" onClick={shareSnapshot}>
                  Share
                </button>
              </div>
              {copied ? <p className="mt-2 text-xs text-emerald-100/90">Image downloaded.</p> : null}
            </div>
          )}

          {(uiState === 'scanning' || uiState === 'requesting') && (
            <div className="self-center rounded-full border border-white/25 bg-black/35 px-4 py-2 text-xs text-white/80 backdrop-blur">
              Brightness {stats.avgBrightness.toFixed(2)} · Saturation {stats.avgSaturation.toFixed(2)} · Warmth{' '}
              {stats.avgWarmth.toFixed(2)} · Motion {stats.motionLevel.toFixed(2)}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
