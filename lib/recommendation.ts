import { TeaMoodId } from '@/data/teaMoods';

export type LocationHint = 'desk' | 'kitchen' | 'couch' | 'bed' | 'unknown';

export type FrameStats = {
  avgBrightness: number;
  avgSaturation: number;
  avgWarmth: number;
  motionLevel: number;
};

export const INITIAL_STATS: FrameStats = {
  avgBrightness: 0,
  avgSaturation: 0,
  avgWarmth: 0,
  motionLevel: 0
};

const locationBias: Record<LocationHint, TeaMoodId[]> = {
  desk: ['matcha', 'english-breakfast', 'strawberries-cream'],
  kitchen: ['english-breakfast', 'sticky-honey-chai', 'matcha'],
  couch: ['sticky-honey-chai', 'strawberries-cream', 'just-chamomile'],
  bed: ['just-chamomile', 'russian-caravan', 'sticky-honey-chai'],
  unknown: ['english-breakfast', 'matcha', 'just-chamomile']
};

export const getNextMood = (current: TeaMoodId): TeaMoodId => {
  const order: TeaMoodId[] = [
    'matcha',
    'english-breakfast',
    'strawberries-cream',
    'sticky-honey-chai',
    'just-chamomile',
    'russian-caravan'
  ];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
};

export const recommendTeaMood = (
  stats: FrameStats,
  hour: number,
  location: LocationHint
): TeaMoodId => {
  const bright = stats.avgBrightness;
  const sat = stats.avgSaturation;
  const warm = stats.avgWarmth;
  const motion = stats.motionLevel;

  if (motion > 0.23 && bright > 0.6) return 'matcha';
  if (bright < 0.33 && warm < 0.49) return 'russian-caravan';
  if (bright < 0.4 && warm >= 0.5 && hour >= 19) return 'sticky-honey-chai';
  if (hour >= 5 && hour <= 11 && bright >= 0.45) return 'english-breakfast';
  if (sat >= 0.43 && bright >= 0.48) return 'strawberries-cream';
  if (bright <= 0.52 && sat <= 0.3 && hour >= 20) return 'just-chamomile';

  return locationBias[location][0];
};
