import type { ChapterId, SaveData } from './types.ts';

const STORAGE_KEY = 'hearthbell_3d_save_v2';

const VALID_IDS = new Set<ChapterId>(['candlewick', 'belfry', 'starspire', 'yule']);

const DEFAULT_SAVE: SaveData = {
  muted: false,
  bestScores: {},
  chapterStars: {},
  bestTimes: {},
  unlockedChapters: ['candlewick', 'yule'],
  completedChapters: [],
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        muted: false,
        bestScores: {},
        chapterStars: {},
        bestTimes: {},
        unlockedChapters: [...DEFAULT_SAVE.unlockedChapters],
        completedChapters: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const completed = Array.isArray(parsed.completedChapters)
      ? parsed.completedChapters.filter((id): id is ChapterId => VALID_IDS.has(id))
      : [];

    const unlocked = new Set<ChapterId>(['candlewick', 'yule']);
    // Derive sequential story unlocks strictly from completed chapters
    if (completed.includes('candlewick')) unlocked.add('belfry');
    if (completed.includes('belfry')) unlocked.add('starspire');
    if (completed.includes('starspire')) unlocked.add('yule');

    return {
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? { ...parsed.bestScores } : {},
      chapterStars: parsed.chapterStars && typeof parsed.chapterStars === 'object' ? { ...parsed.chapterStars } : {},
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? { ...parsed.bestTimes } : {},
      unlockedChapters: Array.from(unlocked),
      completedChapters: Array.from(new Set<ChapterId>(completed)),
    };
  } catch {
    return {
      muted: false,
      bestScores: {},
      chapterStars: {},
      bestTimes: {},
      unlockedChapters: [...DEFAULT_SAVE.unlockedChapters],
      completedChapters: [],
    };
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}
