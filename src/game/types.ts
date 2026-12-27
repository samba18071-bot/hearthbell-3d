export type GamePhase =
  | 'loading'
  | 'title'
  | 'intro'
  | 'playing'
  | 'paused'
  | 'victory'
  | 'dimmed';

export type ChapterId = 'candlewick' | 'belfry' | 'starspire' | 'yule';

export type CottageStyle = 'timber' | 'brick' | 'gingerbread' | 'slate' | 'alpine';

export type StorySpeakerId = 'narrator' | 'pip' | 'bram' | 'maren' | 'nora';

export type StoryCameraShot = 'panorama' | 'pip' | 'belfry' | 'market' | 'pond' | 'aurora';

export interface StoryLine {
  speaker: StorySpeakerId;
  text: string;
  cameraShot?: StoryCameraShot;
}

export interface Vec2 {
  x: number;
  z: number;
}

export interface CottageSpec {
  id: string;
  x: number;
  z: number;
  rotY: number;
  width: number;
  depth: number;
  wallHeight: number;
  roofHeight: number;
  style: CottageStyle;
  chimneyOffset: Vec2;
  /** Optional balcony/awnings or taller gabled dormer */
  hasAwning?: boolean;
  hasTower?: boolean;
}

export interface SpireBellSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  kind: 'clocktower' | 'arch' | 'chapel';
}

export interface OrnamentSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  hue: 'gold' | 'crimson' | 'emerald' | 'ice';
}

export interface SquallSpec {
  id: string;
  x: number;
  z: number;
  orbitRadius: number;
  speed: number;
  phase: number;
  radius: number;
}

export interface ChapterPostcard {
  title: string;
  tradition: string;
  origin: string;
  blurb: string;
}

export interface ChapterConfig {
  id: ChapterId;
  index: number;
  name: string;
  subtitle: string;
  description: string;
  timeLimitSec: number;
  isPeaceful: boolean;
  snowIntensity: number;
  windStrength: number;
  auroraHueShift: number;
  warmthDrainPerSec: number;
  cottages: CottageSpec[];
  bells: SpireBellSpec[];
  ornaments: OrnamentSpec[];
  squalls: SquallSpec[];
  postcard: ChapterPostcard;
}

export interface HudSnapshot {
  phase: GamePhase;
  chapter: ChapterConfig;
  hearthsLit: number;
  hearthsTotal: number;
  bellsRung: number;
  bellsTotal: number;
  ornamentsFound: number;
  ornamentsTotal: number;
  warmth: number; // 0..100
  timeRemainingSec: number;
  elapsedSec: number;
  score: number;
  combo: number;
  comboTimerFrac: number; // 0..1
  beatPulse: number; // 0..1
  inBeatWindow: boolean;
  isGliding: boolean;
  isInUpdraft: boolean;
  isOnIce: boolean;
  dashCooldownFrac: number; // 1 = ready
  bellCooldownFrac: number; // 1 = ready
  villageProgress: number; // 0..1
  targetBearingDeg: number; // relative to camera look vector
  targetDistance: number;
  targetLabel: string;
  toastText: string | null;
  toastTone: 'gold' | 'ice' | 'rose';
  muted: boolean;
  bestScore: number;
  bestScores: Partial<Record<ChapterId, number>>;
  chapterStars: Partial<Record<ChapterId, number>>;
  unlockedChapters: ChapterId[];
  completedChapters: ChapterId[];
  isTouchDevice: boolean;
  isNewBest: boolean;
  earnedStars: number;
  progressLabel: string;
  loadingProgress: number;
  // Story state
  questText: string;
  introLine: StoryLine | null;
  introIndex: number;
  introTotal: number;
  storyBanner: StoryLine | null;
  outroLines: StoryLine[];
  nextChapterId: ChapterId | null;
}

export interface SaveData {
  muted: boolean;
  bestScores: Partial<Record<ChapterId, number>>;
  chapterStars: Partial<Record<ChapterId, number>>;
  unlockedChapters: ChapterId[];
  completedChapters: ChapterId[];
  bestTimes: Partial<Record<ChapterId, number>>;
}

export interface InputState {
  moveX: number;
  moveZ: number;
  jumpHeld: boolean;
  jumpPressed: boolean;
  ringPressed: boolean;
  dashPressed: boolean;
  cameraYawDelta: number;
  cameraPitchDelta: number;
}

export interface UpdraftVolume {
  x: number;
  z: number;
  baseY: number;
  topY: number;
  radius: number;
  strength: number;
  active: boolean;
}

export interface BoxCollider {
  id: string;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  rotY: number;
  baseY: number;
  eaveY: number;
  peakY: number;
  hasRoofWalk: boolean;
}

export interface CircleCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
  topY: number;
}
