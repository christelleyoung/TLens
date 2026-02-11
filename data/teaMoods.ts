export type TeaMoodId =
  | 'matcha'
  | 'russian-caravan'
  | 'just-chamomile'
  | 'english-breakfast'
  | 'strawberries-cream'
  | 'sticky-honey-chai';

export type MotionStyle = 'still' | 'drift' | 'pulse';

export type TeaMood = {
  id: TeaMoodId;
  name: string;
  poem: string;
  auraFrom: string;
  auraTo: string;
  accentColor: string;
  filter: string;
  motionStyle: MotionStyle;
};

export const teaMoods: TeaMood[] = [
  {
    id: 'matcha',
    name: 'Matcha ritual',
    poem: 'Green hush — clarity wakes.',
    auraFrom: 'rgba(126, 255, 179, 0.26)',
    auraTo: 'rgba(53, 153, 109, 0.08)',
    accentColor: '#8bffb2',
    filter: 'brightness(1.05) contrast(1.05) saturate(1.1) hue-rotate(-8deg)',
    motionStyle: 'pulse'
  },
  {
    id: 'russian-caravan',
    name: 'Russian Caravan',
    poem: 'Smoke, distance, and a slower hour.',
    auraFrom: 'rgba(103, 125, 177, 0.2)',
    auraTo: 'rgba(38, 43, 71, 0.08)',
    accentColor: '#8da8d3',
    filter: 'brightness(0.88) contrast(1.08) saturate(0.84) hue-rotate(8deg)',
    motionStyle: 'drift'
  },
  {
    id: 'just-chamomile',
    name: 'Just Chamomile',
    poem: 'Golden calm, unhurried.',
    auraFrom: 'rgba(251, 214, 122, 0.18)',
    auraTo: 'rgba(165, 131, 59, 0.07)',
    accentColor: '#ffdf98',
    filter: 'brightness(0.94) contrast(1.0) saturate(0.9) hue-rotate(-6deg)',
    motionStyle: 'still'
  },
  {
    id: 'english-breakfast',
    name: 'English Breakfast',
    poem: 'Bold, familiar — the day begins.',
    auraFrom: 'rgba(255, 188, 104, 0.2)',
    auraTo: 'rgba(115, 65, 21, 0.09)',
    accentColor: '#ffc174',
    filter: 'brightness(1.03) contrast(1.12) saturate(0.98) hue-rotate(-12deg)',
    motionStyle: 'drift'
  },
  {
    id: 'strawberries-cream',
    name: 'Strawberries & Cream',
    poem: 'Pink daylight, a playful drift.',
    auraFrom: 'rgba(255, 142, 174, 0.24)',
    auraTo: 'rgba(243, 224, 207, 0.09)',
    accentColor: '#ff98b7',
    filter: 'brightness(1.06) contrast(1.02) saturate(1.18) hue-rotate(-20deg)',
    motionStyle: 'pulse'
  },
  {
    id: 'sticky-honey-chai',
    name: 'Sticky Honey Chai',
    poem: 'Spice and gold — the room exhales.',
    auraFrom: 'rgba(255, 176, 86, 0.24)',
    auraTo: 'rgba(188, 87, 36, 0.08)',
    accentColor: '#ffb56d',
    filter: 'brightness(0.95) contrast(1.08) saturate(1.04) hue-rotate(-15deg)',
    motionStyle: 'pulse'
  }
];

export const teaMoodById: Record<TeaMoodId, TeaMood> = teaMoods.reduce(
  (acc, mood) => ({
    ...acc,
    [mood.id]: mood
  }),
  {} as Record<TeaMoodId, TeaMood>
);
