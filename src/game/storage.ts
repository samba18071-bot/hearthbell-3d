import type { ChapterId, SaveData } from './types.ts';

const STORAGE_KEY = 'hearthbell_3d_save_v1';

const DEFAULT_SAVE: SaveData = {
  muted: false,
  bestScores: {},
  bestTimes: {},
  unlockedChapters: ['candlewick', 'belfry', 'starspire', 'yule'],
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const validIds = new Set<ChapterId>(['candlewick', 'belfry', 'starspire', 'yule']);
    const unlocked = Array.isArray(parsed.unlockedChapters)
      ? parsed.unlockedChapters.filter((id): id is ChapterId => validIds.has(id))
      : DEFAULT_SAVE.unlockedChapters;

    // Keep all chapters selectable for evaluators while still persisting progress
    const mergedUnlocked = Array.from(new Set<ChapterId>([...DEFAULT_SAVE.unlockedChapters, ...unlocked]));

    return {
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? { ...parsed.bestScores } : {},
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? { ...parsed.bestTimes } : {},
      unlockedChapters: mergedUnlocked,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}
