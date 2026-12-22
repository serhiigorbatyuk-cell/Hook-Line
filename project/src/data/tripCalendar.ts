import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';

export type TripStatus = 'planned' | 'done' | 'cancelled';

export type Trip = {
  id: string;
  title: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  /** 24-hour time (HH:MM) or an empty string. */
  time: string;
  waterId: string;
  fishId?: FishId;
  status: TripStatus;
  notes: string;
  createdAt: number;
};

export const TRIP_STORAGE_KEY = 'hookline-trips';
export const tripStatuses: TripStatus[] = ['planned', 'done', 'cancelled'];

const knownFishIds = new Set<string>(fishIds);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(TRIP_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => {
        const fishId =
          typeof item.fishId === 'string' && knownFishIds.has(item.fishId) ? (item.fishId as FishId) : undefined;
        const status: TripStatus =
          typeof item.status === 'string' && tripStatuses.includes(item.status as TripStatus)
            ? (item.status as TripStatus)
            : 'planned';
        return {
          id: typeof item.id === 'string' ? item.id : '',
          title: typeof item.title === 'string' ? item.title.slice(0, 120) : '',
          date: typeof item.date === 'string' ? item.date : '',
          time: typeof item.time === 'string' && timePattern.test(item.time) ? item.time : '',
          waterId: typeof item.waterId === 'string' ? item.waterId : '',
          fishId,
          status,
          notes: typeof item.notes === 'string' ? item.notes.slice(0, 2000) : '',
          createdAt: typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? item.createdAt : 0,
        };
      })
      .filter((item) => item.id && item.title.trim() && datePattern.test(item.date));
  } catch {
    return [];
  }
}

/** Returns false when browser storage is unavailable or full. */
export function saveTrips(trips: Trip[]): boolean {
  try {
    localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(trips));
    return true;
  } catch {
    return false;
  }
}
