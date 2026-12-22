import { localizeWithUk } from '@/data/localize';
import type { Localized } from '@/data/localize';

export type LineCalculatorValues = {
  rodLength: number;
  distance: number;
  fishRun: number;
  spareRigs: number;
  rigLength: number;
  wastePercent: number;
  onSpool: number;
};

export type LineCalculatorPreset = {
  id: string;
  name: Localized;
  values: LineCalculatorValues;
};

export type LineCalculation = {
  working: number;
  waste: number;
  rigs: number;
  total: number;
  toBuy: number;
  leftover: number;
  recommendedSpool: number;
};

export const defaultLineValues: LineCalculatorValues = {
  rodLength: 2.4,
  distance: 60,
  fishRun: 25,
  spareRigs: 3,
  rigLength: 0.8,
  wastePercent: 15,
  onSpool: 0,
};

export const linePresets: LineCalculatorPreset[] = [
  {
    id: 'spinning-shore',
    name: localizeWithUk('Spinning from shore', 'Спінінг з берега'),
    values: { rodLength: 2.4, distance: 60, fishRun: 25, spareRigs: 3, rigLength: 0.8, wastePercent: 15, onSpool: 0 },
  },
  {
    id: 'feeder',
    name: localizeWithUk('Feeder', 'Фідер'),
    values: { rodLength: 3.6, distance: 45, fishRun: 30, spareRigs: 4, rigLength: 1, wastePercent: 20, onSpool: 0 },
  },
  {
    id: 'float',
    name: localizeWithUk('Float rod', 'Поплавок'),
    values: { rodLength: 4.5, distance: 15, fishRun: 15, spareRigs: 2, rigLength: 1, wastePercent: 10, onSpool: 0 },
  },
  {
    id: 'carp',
    name: localizeWithUk('Carp fishing', 'Короп'),
    values: { rodLength: 3.6, distance: 80, fishRun: 40, spareRigs: 4, rigLength: 1.2, wastePercent: 20, onSpool: 0 },
  },
  {
    id: 'winter',
    name: localizeWithUk('Winter ice', 'Зимова вудка'),
    values: { rodLength: 0.6, distance: 15, fishRun: 8, spareRigs: 3, rigLength: 0.5, wastePercent: 10, onSpool: 0 },
  },
];

export const standardSpools = [100, 150, 200, 300, 500, 1000];

const clamp = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function calculateLine(input: Partial<LineCalculatorValues>): LineCalculation {
  const rodLength = clamp(input.rodLength ?? defaultLineValues.rodLength, 0.3, 10, defaultLineValues.rodLength);
  const distance = clamp(input.distance ?? defaultLineValues.distance, 0, 300, defaultLineValues.distance);
  const fishRun = clamp(input.fishRun ?? defaultLineValues.fishRun, 0, 150, defaultLineValues.fishRun);
  const spareRigs = Math.round(clamp(input.spareRigs ?? defaultLineValues.spareRigs, 0, 20, defaultLineValues.spareRigs));
  const rigLength = clamp(input.rigLength ?? defaultLineValues.rigLength, 0.2, 5, defaultLineValues.rigLength);
  const wastePercent = clamp(input.wastePercent ?? defaultLineValues.wastePercent, 0, 50, defaultLineValues.wastePercent);
  const onSpool = clamp(input.onSpool ?? defaultLineValues.onSpool, 0, 2000, defaultLineValues.onSpool);

  const working = rodLength + distance + fishRun;
  const waste = (working * wastePercent) / 100;
  const rigs = spareRigs * rigLength;
  const total = working + waste + rigs;
  const toBuy = Math.max(0, Math.ceil(total - onSpool));
  const leftover = Math.max(0, onSpool - total);
  const recommendedSpool = toBuy > 0 ? (standardSpools.find((size) => size >= toBuy) ?? Math.ceil(toBuy / 100) * 100) : 0;

  return { working, waste, rigs, total, toBuy, leftover, recommendedSpool };
}
