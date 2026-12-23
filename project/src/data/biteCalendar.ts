import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import type { TranslationKey } from '@/data/translations';

export type DayPart = 'dawn' | 'morning' | 'day' | 'evening' | 'dusk' | 'night';
export type BiteLevel = 'low' | 'medium' | 'good' | 'excellent';
export type MoonPhaseIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type FishSelection = FishId | 'all';

export const dayPartOrder: DayPart[] = ['dawn', 'morning', 'day', 'evening', 'dusk', 'night'];
export const dayPartLabelKeys: Record<DayPart, TranslationKey> = {
  dawn: 'biteCalendarDaypartDawn',
  morning: 'biteCalendarDaypartMorning',
  day: 'biteCalendarDaypartDay',
  evening: 'biteCalendarDaypartEvening',
  dusk: 'biteCalendarDaypartDusk',
  night: 'biteCalendarDaypartNight',
};

export const moonPhaseLabelKeys: Record<MoonPhaseIndex, TranslationKey> = {
  0: 'biteCalendarMoonNew',
  1: 'biteCalendarMoonWaxingCrescent',
  2: 'biteCalendarMoonFirstQuarter',
  3: 'biteCalendarMoonWaxingGibbous',
  4: 'biteCalendarMoonFull',
  5: 'biteCalendarMoonWaningGibbous',
  6: 'biteCalendarMoonLastQuarter',
  7: 'biteCalendarMoonWaningCrescent',
};

type FishProfile = {
  /** Base activity for each month, January to December (1–10). */
  season: number[];
  bestParts: DayPart[];
};

/** Seasonal activity profiles for the fish in the encyclopedia (Northern Hemisphere). */
const fishProfiles: Record<FishId, FishProfile> = {
  pike: {
    season: [7, 7, 8, 8, 7, 5, 4, 4, 6, 8, 8, 7],
    bestParts: ['dawn', 'dusk', 'morning'],
  },
  perch: {
    season: [6, 6, 7, 8, 8, 7, 6, 6, 7, 8, 7, 6],
    bestParts: ['morning', 'dawn', 'day'],
  },
  zander: {
    season: [6, 6, 7, 7, 7, 6, 5, 5, 7, 8, 8, 7],
    bestParts: ['dusk', 'night', 'dawn'],
  },
  carp: {
    season: [2, 2, 3, 5, 7, 9, 10, 9, 8, 6, 4, 3],
    bestParts: ['dawn', 'morning', 'evening'],
  },
  trout: {
    season: [6, 7, 8, 8, 7, 6, 5, 5, 6, 7, 7, 7],
    bestParts: ['dawn', 'evening', 'night'],
  },
  catfish: {
    season: [2, 2, 3, 5, 7, 9, 10, 10, 8, 6, 4, 3],
    bestParts: ['evening', 'night', 'dawn'],
  },
  bream: {
    season: [4, 4, 6, 8, 9, 8, 7, 7, 8, 8, 6, 5],
    bestParts: ['dawn', 'morning', 'evening'],
  },
  crucian: {
    season: [2, 2, 3, 5, 8, 9, 10, 9, 8, 6, 4, 3],
    bestParts: ['dawn', 'morning', 'evening'],
  },
  roach: {
    season: [5, 5, 7, 8, 8, 7, 7, 7, 8, 8, 6, 5],
    bestParts: ['morning', 'day', 'evening'],
  },
  tench: {
    season: [2, 2, 3, 5, 8, 9, 9, 8, 7, 5, 3, 2],
    bestParts: ['dawn', 'morning', 'evening'],
  },
  chub: {
    season: [5, 6, 7, 8, 8, 7, 7, 7, 8, 8, 6, 5],
    bestParts: ['dawn', 'evening', 'day'],
  },
  asp: {
    season: [4, 4, 6, 7, 8, 8, 7, 7, 8, 8, 6, 5],
    bestParts: ['dawn', 'dusk', 'morning'],
  },
  burbot: {
    season: [8, 7, 5, 3, 2, 2, 2, 2, 2, 3, 5, 7],
    bestParts: ['night', 'dusk', 'dawn'],
  },
};

export type MoonInfo = {
  /** Days since the last new moon (0–29.53). */
  age: number;
  /** Percent of the visible disc, 0–100. */
  illumination: number;
  phaseIndex: MoonPhaseIndex;
};

export type BiteDay = {
  /** ISO date (YYYY-MM-DD). */
  date: string;
  score: number;
  level: BiteLevel;
  moon: MoonInfo;
  bestParts: DayPart[];
  topFish: Array<{ fishId: FishId; score: number }>;
};

const SYNODIC_MONTH = 29.530588853;
/** A known new moon: 6 January 2000, 18:14 UTC. */
const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(iso: string): Date {
  const parsed = new Date(`${iso}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function getMoonInfo(date: Date): MoonInfo {
  const midday = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const elapsedDays = (midday - REFERENCE_NEW_MOON) / 86_400_000;
  const age = ((elapsedDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phase = age / SYNODIC_MONTH;
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100);
  const phaseIndex = Math.min(7, Math.max(0, Math.floor(((phase + 1 / 16) % 1) * 8))) as MoonPhaseIndex;
  return { age, illumination, phaseIndex };
}

/** Activity bonus from the moon: new and full moons are traditionally the best, quarters the weakest. */
function moonBonus(date: Date): number {
  const { age } = getMoonInfo(date);
  const phase = age / SYNODIC_MONTH;
  const distance = Math.min(phase, Math.abs(phase - 0.5), 1 - phase);
  if (distance <= 0.08) return 1;
  if (distance <= 0.16) return 0.5;
  if (distance <= 0.22) return 0;
  return -0.5;
}

const clampScore = (value: number): number => Math.max(1, Math.min(10, Math.round(value)));

/** Seasonal activity of a fish for a month (0 = January), 1–10, without lunar bonus. */
export function getFishSeasonScore(fishId: FishId, monthIndex: number): number {
  return clampScore(fishProfiles[fishId].season[((monthIndex % 12) + 12) % 12]);
}

/** Best time-of-day parts for a fish, ordered from most to least active. */
export function getFishBestParts(fishId: FishId): DayPart[] {
  return fishProfiles[fishId].bestParts;
}

function fishScore(date: Date, fishId: FishId): number {
  const month = date.getMonth();
  return clampScore(fishProfiles[fishId].season[month] + moonBonus(date));
}

export function biteLevel(score: number): BiteLevel {
  if (score >= 8) return 'excellent';
  if (score >= 6) return 'good';
  if (score >= 4) return 'medium';
  return 'low';
}

export function biteLevelLabelKey(level: BiteLevel): TranslationKey {
  switch (level) {
    case 'excellent':
      return 'biteCalendarLevelExcellent';
    case 'good':
      return 'biteCalendarLevelGood';
    case 'medium':
      return 'biteCalendarLevelMedium';
    default:
      return 'biteCalendarLevelLow';
  }
}

export function biteTipKey(level: BiteLevel): TranslationKey {
  switch (level) {
    case 'excellent':
      return 'biteTipExcellent';
    case 'good':
      return 'biteTipGood';
    case 'medium':
      return 'biteTipMedium';
    default:
      return 'biteTipLow';
  }
}

export function getBiteDay(iso: string, selection: FishSelection): BiteDay {
  const date = parseIsoDate(iso);
  const moon = getMoonInfo(date);
  const topFish = fishIds
    .map((fishId) => ({ fishId, score: fishScore(date, fishId) }))
    .sort((a, b) => b.score - a.score || fishIds.indexOf(a.fishId) - fishIds.indexOf(b.fishId));

  const month = date.getMonth();
  const bonus = moonBonus(date);
  const score =
    selection === 'all'
      ? clampScore(fishIds.reduce((sum, fishId) => sum + fishProfiles[fishId].season[month], 0) / fishIds.length + bonus)
      : fishScore(date, selection);
  const bestParts =
    selection === 'all' ? fishProfiles[topFish[0].fishId].bestParts : fishProfiles[selection].bestParts;

  return {
    date: iso,
    score,
    level: biteLevel(score),
    moon,
    bestParts,
    topFish,
  };
}

export function getBiteMonth(year: number, month: number, selection: FishSelection): BiteDay[] {
  const total = new Date(year, month + 1, 0).getDate();
  const days: BiteDay[] = [];
  for (let day = 1; day <= total; day += 1) {
    days.push(getBiteDay(toIsoDate(new Date(year, month, day)), selection));
  }
  return days;
}
