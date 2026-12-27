import type { ChapterConfig, ChapterId, CottageSpec, OrnamentSpec, SpireBellSpec } from './types.ts';

/**
 * Handcrafted village cottages forming sweeping lanes around Town Square,
 * the Gingerbread Market (West), Frozen Pond & Bridge (East), and Belfry Hill (North).
 */
const BASE_COTTAGES: CottageSpec[] = [
  // Inner Ring — Candlewick Lane
  { id: 'c_sw_bakery', x: -13.5, z: 7.5, rotY: 0.45, width: 5.8, depth: 4.8, wallHeight: 3.4, roofHeight: 2.8, style: 'gingerbread', chimneyOffset: { x: 1.5, z: -1.1 }, hasAwning: true },
  { id: 'c_se_watch', x: 7.4, z: 20.6, rotY: -0.42, width: 5.4, depth: 4.6, wallHeight: 3.2, roofHeight: 2.5, style: 'timber', chimneyOffset: { x: -1.3, z: -1.0 } },
  { id: 'c_w_bookshop', x: -15.5, z: -3.2, rotY: 1.42, width: 6.2, depth: 4.8, wallHeight: 3.6, roofHeight: 2.9, style: 'brick', chimneyOffset: { x: 1.6, z: 1.1 }, hasAwning: true },
  { id: 'c_nw_toymaker', x: -11.5, z: -13.5, rotY: 0.85, width: 5.6, depth: 4.6, wallHeight: 3.5, roofHeight: 2.7, style: 'alpine', chimneyOffset: { x: -1.4, z: -0.9 } },
  { id: 'c_ne_caroler', x: 12.2, z: -7.5, rotY: -0.9, width: 5.8, depth: 4.6, wallHeight: 3.4, roofHeight: 2.8, style: 'slate', chimneyOffset: { x: 1.4, z: -1.0 } },
  { id: 'c_e_boathouse', x: 25.5, z: 2.2, rotY: -1.38, width: 5.2, depth: 4.4, wallHeight: 3.0, roofHeight: 2.4, style: 'timber', chimneyOffset: { x: 0.9, z: -1.1 } },
  { id: 'c_s_inn', x: -8.6, z: 19.6, rotY: 0.28, width: 6.6, depth: 5.0, wallHeight: 3.8, roofHeight: 3.1, style: 'brick', chimneyOffset: { x: 1.9, z: -1.0 }, hasAwning: true },
  { id: 'c_n_rectory', x: 11.2, z: -17.5, rotY: -0.45, width: 5.6, depth: 4.7, wallHeight: 3.6, roofHeight: 2.9, style: 'alpine', chimneyOffset: { x: -1.3, z: -0.9 } },
];

const EXTRA_BELFRY_COTTAGES: CottageSpec[] = [
  { id: 'c_w_chalet', x: -25.8, z: 4.5, rotY: 1.15, width: 5.6, depth: 4.8, wallHeight: 3.7, roofHeight: 3.0, style: 'alpine', chimneyOffset: { x: 1.2, z: -1.2 }, hasTower: true },
  { id: 'c_nw_candler', x: -21.5, z: -16.8, rotY: 0.62, width: 5.2, depth: 4.4, wallHeight: 3.4, roofHeight: 2.6, style: 'gingerbread', chimneyOffset: { x: -1.2, z: -0.9 } },
  { id: 'c_se_lighthouse', x: 27.6, z: 19.2, rotY: -2.25, width: 5.4, depth: 4.8, wallHeight: 3.8, roofHeight: 2.8, style: 'slate', chimneyOffset: { x: 1.1, z: 1.0 }, hasTower: true },
];

const EXTRA_STARSPIRE_COTTAGES: CottageSpec[] = [
  { id: 'c_s_gatehouse', x: -18.2, z: 22.8, rotY: 0.48, width: 5.4, depth: 4.5, wallHeight: 3.5, roofHeight: 2.8, style: 'brick', chimneyOffset: { x: -1.4, z: -0.8 } },
  { id: 'c_ne_observatory', x: 22.8, z: -15.5, rotY: -1.1, width: 5.8, depth: 5.0, wallHeight: 4.1, roofHeight: 3.1, style: 'slate', chimneyOffset: { x: 1.4, z: -1.0 }, hasTower: true },
  { id: 'c_w_choirhouse', x: -26.5, z: -7.5, rotY: 1.62, width: 5.6, depth: 4.5, wallHeight: 3.6, roofHeight: 2.9, style: 'timber', chimneyOffset: { x: 1.2, z: 0.9 }, hasAwning: true },
];

const CLOCKTOWER_BELL: SpireBellSpec = {
  id: 'bell_clocktower',
  label: 'Midnight Belfry',
  x: 0,
  y: 12.6,
  z: -24.5,
  rotY: 0,
  kind: 'clocktower',
};

const MARKET_ARCH_BELL: SpireBellSpec = {
  id: 'bell_market',
  label: 'Market Arch Bell',
  x: -19.8,
  y: 7.4,
  z: 1.2,
  rotY: 1.35,
  kind: 'arch',
};

const CHAPEL_BELL: SpireBellSpec = {
  id: 'bell_chapel',
  label: 'Pond Chapel Bell',
  x: 30.2,
  y: 8.6,
  z: 8.0,
  rotY: -1.45,
  kind: 'chapel',
};

const BASE_ORNAMENTS: OrnamentSpec[] = [
  { id: 'o_1', x: -7.2, y: 2.4, z: 6.8, hue: 'gold' },
  { id: 'o_2', x: 16.5, y: 4.6, z: 11.5, hue: 'ice' }, // above the arched bridge
  { id: 'o_3', x: -13.5, y: 8.1, z: 7.5, hue: 'crimson' }, // above bakery roof
  { id: 'o_4', x: 12.2, y: 8.0, z: -7.5, hue: 'emerald' }, // above caroler roof
  { id: 'o_5', x: -8.6, y: 8.8, z: 19.6, hue: 'gold' }, // above inn roof
  { id: 'o_6', x: 0.0, y: 6.8, z: -13.5, hue: 'crimson' }, // en route to belfry
];

const BELFRY_ORNAMENTS: OrnamentSpec[] = [
  ...BASE_ORNAMENTS,
  { id: 'o_7', x: -25.8, y: 9.2, z: 4.5, hue: 'emerald' },
  { id: 'o_8', x: 27.6, y: 8.8, z: 19.2, hue: 'gold' },
];

const STARSPIRE_ORNAMENTS: OrnamentSpec[] = [
  ...BELFRY_ORNAMENTS,
  { id: 'o_9', x: 22.8, y: 9.6, z: -15.5, hue: 'ice' },
  { id: 'o_10', x: -26.5, y: 8.7, z: -7.5, hue: 'crimson' },
];

export const CHAPTERS: ChapterConfig[] = [
  {
    id: 'candlewick',
    index: 0,
    name: 'Candlewick Lane',
    subtitle: 'Chapter I · 11:50 PM · The First Ember',
    description: 'The Long Hush quenched Town Square. Rekindle Candlewick Lane and toll the Midnight Belfry.',
    timeLimitSec: 175,
    isPeaceful: false,
    snowIntensity: 0.72,
    windStrength: 0.28,
    auroraHueShift: 0.0,
    warmthDrainPerSec: 0.42,
    cottages: BASE_COTTAGES,
    bells: [CLOCKTOWER_BELL],
    ornaments: BASE_ORNAMENTS,
    squalls: [
      { id: 'sq_1', x: -4.5, z: -6.2, orbitRadius: 5.5, speed: 0.48, phase: 0.4, radius: 3.1 },
      { id: 'sq_2', x: 16.5, z: 12.0, orbitRadius: 6.2, speed: -0.42, phase: 2.1, radius: 3.1 },
    ],
    postcard: {
      title: 'Window Candles & Advent Light',
      tradition: 'Nordic & European Christmas Eve',
      origin: 'Scandinavia · Ireland · Central Europe',
      blurb: 'Across Nordic and Irish homes, glowing candles placed in frost-rimmed windows welcome travelers and symbolize warmth shining through the longest winter night.',
    },
  },
  {
    id: 'belfry',
    index: 1,
    name: 'Belfry Crossing',
    subtitle: 'Chapter II · 11:54 PM · Voices Across the Snow',
    description: 'Follow the carol out to the ridge chalets and harmonize the Market Arch with the Belfry.',
    timeLimitSec: 195,
    isPeaceful: false,
    snowIntensity: 0.9,
    windStrength: 0.48,
    auroraHueShift: 0.14,
    warmthDrainPerSec: 0.56,
    cottages: [...BASE_COTTAGES, ...EXTRA_BELFRY_COTTAGES],
    bells: [MARKET_ARCH_BELL, CLOCKTOWER_BELL],
    ornaments: BELFRY_ORNAMENTS,
    squalls: [
      { id: 'sq_1', x: -9.5, z: -5.5, orbitRadius: 6.8, speed: 0.58, phase: 0.2, radius: 3.3 },
      { id: 'sq_2', x: 16.5, z: 11.5, orbitRadius: 7.4, speed: -0.52, phase: 1.5, radius: 3.3 },
      { id: 'sq_3', x: -19.8, z: 1.2, orbitRadius: 5.6, speed: 0.62, phase: 3.6, radius: 3.2 },
      { id: 'sq_4', x: 4.5, z: -16.5, orbitRadius: 5.8, speed: -0.55, phase: 4.8, radius: 3.2 },
    ],
    postcard: {
      title: 'The Midnight Carillon',
      tradition: 'Carol Bells & Town Square Chimes',
      origin: 'England · Belgium · Czechia',
      blurb: 'Historic parish towers ring harmonized peals at midnight on Christmas Eve, knitting quiet snowy streets together with shared melody before Christmas morning.',
    },
  },
  {
    id: 'starspire',
    index: 2,
    name: 'Starspire Vigil',
    subtitle: 'Chapter III · 11:57 PM · The Midnight Chorus',
    description: 'Brave the final blizzard, awaken all 14 hearths, and unite all three bells to crown the Star.',
    timeLimitSec: 220,
    isPeaceful: false,
    snowIntensity: 1.15,
    windStrength: 0.66,
    auroraHueShift: 0.28,
    warmthDrainPerSec: 0.68,
    cottages: [...BASE_COTTAGES, ...EXTRA_BELFRY_COTTAGES, ...EXTRA_STARSPIRE_COTTAGES],
    bells: [MARKET_ARCH_BELL, CHAPEL_BELL, CLOCKTOWER_BELL],
    ornaments: STARSPIRE_ORNAMENTS,
    squalls: [
      { id: 'sq_1', x: -8.0, z: -4.0, orbitRadius: 7.2, speed: 0.66, phase: 0.0, radius: 3.4 },
      { id: 'sq_2', x: 16.5, z: 11.5, orbitRadius: 7.8, speed: -0.6, phase: 1.1, radius: 3.4 },
      { id: 'sq_3', x: -20.5, z: 0.5, orbitRadius: 6.2, speed: 0.68, phase: 2.3, radius: 3.3 },
      { id: 'sq_4', x: 29.8, z: 8.0, orbitRadius: 5.8, speed: -0.64, phase: 3.4, radius: 3.3 },
      { id: 'sq_5', x: 0.0, z: -18.5, orbitRadius: 6.6, speed: 0.72, phase: 4.5, radius: 3.3 },
      { id: 'sq_6', x: 16.0, z: -13.0, orbitRadius: 6.4, speed: -0.6, phase: 5.2, radius: 3.3 },
    ],
    postcard: {
      title: 'The Christbaum & Rising Star',
      tradition: 'Tree Lighting & Sky Lanterns',
      origin: 'Germany · Philippines (Parol) · Worldwide',
      blurb: 'From the first evergreen lights of the Christbaum to glowing star-shaped Parol lanterns across Southeast Asia, light gathers communities together under the winter sky.',
    },
  },
  {
    id: 'yule',
    index: 3,
    name: 'Peaceful Yule',
    subtitle: 'Epilogue · 12:00 AM · Free-Roam',
    description: 'Every hearth shines beneath the aurora — skate, glide, and ring bells to spark fireworks.',
    timeLimitSec: 0,
    isPeaceful: true,
    snowIntensity: 0.55,
    windStrength: 0.16,
    auroraHueShift: 0.08,
    warmthDrainPerSec: 0,
    cottages: [...BASE_COTTAGES, ...EXTRA_BELFRY_COTTAGES, ...EXTRA_STARSPIRE_COTTAGES],
    bells: [MARKET_ARCH_BELL, CHAPEL_BELL, CLOCKTOWER_BELL],
    ornaments: STARSPIRE_ORNAMENTS,
    squalls: [],
    postcard: {
      title: 'Hearthfire & Fellowship',
      tradition: 'Global Winter Celebrations',
      origin: 'Every Hearth, Everywhere',
      blurb: 'May your winter evening stay bright, warm, and filled with music. Ring the bell anytime to send lanterns and fireworks soaring into the aurora.',
    },
  },
];

export function getChapterById(id: ChapterId): ChapterConfig {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0]!;
}
