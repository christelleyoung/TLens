'use client';

import { useEffect, useRef, useState } from 'react';
import { FrameStats } from '@/lib/recommendation';
import { useFrameStats } from './useFrameStats';

type CameraViewProps = {
  active: boolean;
  demoMode: boolean;
  onStats: (stats: FrameStats) => void;
  onPermissionChange: (state: PermissionState | 'unsupported') => void;
  onError: (message: string | null) => void;
};

export function CameraView({
  active,
  demoMode,
  onStats,
  onPermissionChange,
  onError
}: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const stats = useFrameStats({
    videoRef,
    canvasRef,
    enabled: active && !demoMode
  });

  useEffect(() => {
    onStats(stats);
  }, [onStats, stats]);

  useEffect(() => {
    let mounted = true;

    const setup = async () => {
      if (!active || demoMode) return;
      if (!navigator?.mediaDevices?.getUserMedia) {
        onPermissionChange('unsupported');
        onError('Camera API unavailable on this browser.');
        return;
      }

      try {
        const nextStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });

        if (!mounted) return;
        setStream(nextStream);
        onPermissionChange('granted');
        onError(null);

        if (videoRef.current) {
          videoRef.current.srcObject = nextStream;
          await videoRef.current.play().catch(() => null);
        }
      } catch (error) {
        onPermissionChange('denied');
        onError(error instanceof Error ? error.message : 'Unable to access camera.');
      }
    };

    setup();

    return () => {
      mounted = false;
    };
  }, [active, demoMode, onError, onPermissionChange]);

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          demoMode ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {demoMode ? (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#ffbb8f_0%,#7c588f_35%,#1e1d2e_75%)]" />
      ) : null}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </>
  );
}
