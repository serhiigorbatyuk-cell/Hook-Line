import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';

export type DiaryEntry = {
  id: string;
  /** Compressed data URL of the catch photo. */
  photo?: string;
  fishId?: FishId;
  weight?: number;
  length?: number;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  waterId: string;
  notes: string;
  createdAt: number;
};

export const DIARY_STORAGE_KEY = 'hookline-diary';

const knownFishIds = new Set<string>(fishIds);

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function loadDiaryEntries(): DiaryEntry[] {
  try {
    const raw = localStorage.getItem(DIARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => {
        const fishId = typeof item.fishId === 'string' && knownFishIds.has(item.fishId) ? (item.fishId as FishId) : undefined;
        return {
          id: typeof item.id === 'string' ? item.id : '',
          photo: typeof item.photo === 'string' && item.photo.startsWith('data:image/') ? item.photo : undefined,
          fishId,
          weight: isPositiveNumber(item.weight) ? item.weight : undefined,
          length: isPositiveNumber(item.length) ? item.length : undefined,
          date: typeof item.date === 'string' ? item.date : '',
          waterId: typeof item.waterId === 'string' ? item.waterId : '',
          notes: typeof item.notes === 'string' ? item.notes : '',
          createdAt: typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? item.createdAt : 0,
        };
      })
      .filter((item) => item.id && item.waterId && /^\d{4}-\d{2}-\d{2}$/.test(item.date));
  } catch {
    return [];
  }
}

/** Returns false when the browser storage quota is exceeded or storage is unavailable. */
export function saveDiaryEntries(entries: DiaryEntry[]): boolean {
  try {
    localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}
