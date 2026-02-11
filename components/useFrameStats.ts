'use client';

import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { FrameStats, INITIAL_STATS } from '@/lib/recommendation';

type UseFrameStatsArgs = {
  videoRef: RefObject<HTMLVideoElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  enabled: boolean;
  sampleIntervalMs?: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function useFrameStats({
  videoRef,
  canvasRef,
  enabled,
  sampleIntervalMs = 250
}: UseFrameStatsArgs) {
  const [stats, setStats] = useState<FrameStats>(INITIAL_STATS);
  const prevGrayRef = useRef<Uint8Array | null>(null);

  useEffect(() => {
    if (!enabled) {
      setStats(INITIAL_STATS);
      prevGrayRef.current = null;
      return;
    }

    let rafId = 0;
    let lastSample = 0;

    const loop = (ts: number) => {
      rafId = requestAnimationFrame(loop);
      if (ts - lastSample < sampleIntervalMs) return;
      lastSample = ts;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const width = 96;
      const height = 54;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, width, height);
      const image = ctx.getImageData(0, 0, width, height);
      const data = image.data;

      let lumSum = 0;
      let satSum = 0;
      let warmthSum = 0;
      let motionAcc = 0;

      const gray = new Uint8Array(width * height);
      for (let i = 0, px = 0; i < data.length; i += 4, px += 1) {
        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const sat = max === 0 ? 0 : (max - min) / max;
        const warmth = clamp01((r - b + 1) / 2);

        lumSum += luma;
        satSum += sat;
        warmthSum += warmth;

        const grayValue = Math.round(luma * 255);
        gray[px] = grayValue;
        if (prevGrayRef.current) {
          motionAcc += Math.abs(grayValue - prevGrayRef.current[px]);
        }
      }

      const total = width * height;
      prevGrayRef.current = gray;

      setStats({
        avgBrightness: lumSum / total,
        avgSaturation: satSum / total,
        avgWarmth: warmthSum / total,
        motionLevel: clamp01(motionAcc / (total * 255))
      });
    };

    rafId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(rafId);
  }, [canvasRef, enabled, sampleIntervalMs, videoRef]);

  return stats;
}
