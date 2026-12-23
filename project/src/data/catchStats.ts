import type { DiaryEntry } from '@/data/diary';
import { fishIds } from '@/data/fishing';
import type { FishId } from '@/data/fishing';

export type CatchMonthBucket = {
  /** 0 = January. */
  month: number;
  catches: number;
  weight: number;
};

export type CatchYearBucket = {
  year: number;
  catches: number;
  weight: number;
};

export type CatchSpeciesBucket = {
  /** null when the diary entry has no fish species. */
  fishId: FishId | null;
  catches: number;
  weight: number;
};

export type CatchWaterBucket = {
  waterId: string;
  catches: number;
  weight: number;
};

export type CatchStats = {
  totalCatches: number;
  totalWeight: number;
  weighedCatches: number;
  averageWeight: number;
  speciesCount: number;
  watersCount: number;
  /** Ascending by year. */
  years: CatchYearBucket[];
  bySpecies: CatchSpeciesBucket[];
  byWater: CatchWaterBucket[];
};

export function getEntryYear(entry: DiaryEntry): number {
  const match = /^(\d{4})-/.exec(entry.date);
  if (match) {
    const year = Number(match[1]);
    if (Number.isFinite(year)) return year;
  }
  const fallback = new Date(entry.createdAt);
  return Number.isNaN(fallback.getTime()) ? new Date().getFullYear() : fallback.getFullYear();
}

export function getMonthlyBuckets(entries: DiaryEntry[], year: number): CatchMonthBucket[] {
  const buckets: CatchMonthBucket[] = Array.from({ length: 12 }, (_, month) => ({ month, catches: 0, weight: 0 }));
  for (const entry of entries) {
    if (getEntryYear(entry) !== year) continue;
    const monthMatch = /^\d{4}-(\d{2})-/.exec(entry.date);
    const monthIndex = monthMatch ? Number(monthMatch[1]) - 1 : new Date(entry.createdAt).getMonth();
    if (monthIndex < 0 || monthIndex > 11) continue;
    buckets[monthIndex].catches += 1;
    buckets[monthIndex].weight += entry.weight ?? 0;
  }
  return buckets;
}

export function getCatchStats(entries: DiaryEntry[]): CatchStats {
  const yearMap = new Map<number, CatchYearBucket>();
  const speciesMap = new Map<string, CatchSpeciesBucket>();
  const waterMap = new Map<string, CatchWaterBucket>();
  let totalWeight = 0;
  let weighedCatches = 0;

  for (const entry of entries) {
    const weight = entry.weight ?? 0;
    if (entry.weight !== undefined) {
      totalWeight += entry.weight;
      weighedCatches += 1;
    }

    const year = getEntryYear(entry);
    const yearBucket = yearMap.get(year) ?? { year, catches: 0, weight: 0 };
    yearBucket.catches += 1;
    yearBucket.weight += weight;
    yearMap.set(year, yearBucket);

    const speciesKey = entry.fishId ?? 'unknown';
    const speciesBucket = speciesMap.get(speciesKey) ?? { fishId: entry.fishId ?? null, catches: 0, weight: 0 };
    speciesBucket.catches += 1;
    speciesBucket.weight += weight;
    speciesMap.set(speciesKey, speciesBucket);

    const waterBucket = waterMap.get(entry.waterId) ?? { waterId: entry.waterId, catches: 0, weight: 0 };
    waterBucket.catches += 1;
    waterBucket.weight += weight;
    waterMap.set(entry.waterId, waterBucket);
  }

  const speciesOrder = (fishId: FishId | null) => {
    if (fishId === null) return fishIds.length;
    const index = fishIds.indexOf(fishId);
    return index === -1 ? fishIds.length : index;
  };

  const bySpecies = [...speciesMap.values()].sort(
    (a, b) =>
      b.catches - a.catches ||
      b.weight - a.weight ||
      speciesOrder(a.fishId) - speciesOrder(b.fishId),
  );

  const byWater = [...waterMap.values()].sort(
    (a, b) => b.catches - a.catches || b.weight - a.weight || a.waterId.localeCompare(b.waterId),
  );

  return {
    totalCatches: entries.length,
    totalWeight,
    weighedCatches,
    averageWeight: weighedCatches > 0 ? totalWeight / weighedCatches : 0,
    speciesCount: bySpecies.filter((item) => item.fishId !== null).length,
    watersCount: waterMap.size,
    years: [...yearMap.values()].sort((a, b) => a.year - b.year),
    bySpecies,
    byWater,
  };
}

export type FishRecord = {
  fishId: FishId;
  catches: number;
  totalWeight: number;
  heaviest?: DiaryEntry;
  longest?: DiaryEntry;
};

export type PersonalRecords = {
  heaviest: DiaryEntry | null;
  longest: DiaryEntry | null;
  fishRecords: FishRecord[];
  topHeavy: DiaryEntry[];
  topLong: DiaryEntry[];
  totalCatches: number;
  totalWeight: number;
};

export function getPersonalRecords(entries: DiaryEntry[]): PersonalRecords {
  let heaviest: DiaryEntry | null = null;
  let longest: DiaryEntry | null = null;
  let totalWeight = 0;

  for (const entry of entries) {
    if (entry.weight !== undefined) {
      totalWeight += entry.weight;
      if (!heaviest || entry.weight > (heaviest.weight ?? 0)) heaviest = entry;
    }
    if (entry.length !== undefined && (!longest || entry.length > (longest.length ?? 0))) {
      longest = entry;
    }
  }

  const fishRecords: FishRecord[] = fishIds.map((fishId) => {
    let catches = 0;
    let weightSum = 0;
    let bestWeight: DiaryEntry | undefined;
    let bestLength: DiaryEntry | undefined;
    for (const entry of entries) {
      if (entry.fishId !== fishId) continue;
      catches += 1;
      if (entry.weight !== undefined) {
        weightSum += entry.weight;
        if (!bestWeight || entry.weight > (bestWeight.weight ?? 0)) bestWeight = entry;
      }
      if (entry.length !== undefined && (!bestLength || entry.length > (bestLength.length ?? 0))) {
        bestLength = entry;
      }
    }
    return {
      fishId,
      catches,
      totalWeight: weightSum,
      heaviest: bestWeight,
      longest: bestLength,
    };
  });

  const topHeavy = entries
    .filter((entry) => entry.weight !== undefined)
    .sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0) || b.createdAt - a.createdAt)
    .slice(0, 5);

  const topLong = entries
    .filter((entry) => entry.length !== undefined)
    .sort((a, b) => (b.length ?? 0) - (a.length ?? 0) || b.createdAt - a.createdAt)
    .slice(0, 5);

  return {
    heaviest,
    longest,
    fishRecords,
    topHeavy,
    topLong,
    totalCatches: entries.length,
    totalWeight,
  };
}
