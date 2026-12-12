import type { SaveProgress } from './types';

const STORAGE_KEY = 'six_novembers_anniversary_v1';

export function defaultSaveProgress(): SaveProgress {
  return {
    highestUnlockedChapter: 0,
    unlockedPhotoIds: [],
    bestChapterTimes: {},
    totalSparksCollected: {},
  };
}

export function loadSaveProgress(): SaveProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSaveProgress();
    const parsed = JSON.parse(raw) as Partial<SaveProgress>;
    return {
      highestUnlockedChapter:
        typeof parsed.highestUnlockedChapter === 'number'
          ? Math.max(0, Math.min(3, parsed.highestUnlockedChapter))
          : 0,
      unlockedPhotoIds: Array.isArray(parsed.unlockedPhotoIds)
        ? parsed.unlockedPhotoIds.filter((v): v is string => typeof v === 'string')
        : [],
      bestChapterTimes: parsed.bestChapterTimes && typeof parsed.bestChapterTimes === 'object'
        ? parsed.bestChapterTimes
        : {},
      totalSparksCollected:
        parsed.totalSparksCollected && typeof parsed.totalSparksCollected === 'object'
          ? parsed.totalSparksCollected
          : {},
    };
  } catch {
    return defaultSaveProgress();
  }
}

export function persistSaveProgress(progress: SaveProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
