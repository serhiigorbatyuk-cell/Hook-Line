import type { FishId, WaterType, Waterbody } from '@/data/fishing';
import { isRainyWeather } from '@/data/fishing';
import { biteLevel, getFishBestParts, getFishSeasonScore } from '@/data/biteCalendar';
import type { BiteLevel, DayPart } from '@/data/biteCalendar';
import type { TranslationKey } from '@/data/translations';

/** Minimal weather shape needed for the personal bite score. */
export type ForecastWeatherDay = {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  pressure: number;
  windSpeed: number;
  precipitation: number;
  precipProb: number;
};

export type PersonalFactorTone = 'positive' | 'negative';

export type PersonalFactor = {
  key: TranslationKey;
  tone: PersonalFactorTone;
  impact: number;
};

export type PersonalBiteDay<T extends ForecastWeatherDay = ForecastWeatherDay> = {
  day: T;
  score: number;
  level: BiteLevel;
  bestPart: DayPart;
  tipKey: TranslationKey;
  factors: PersonalFactor[];
};

export type PersonalForecast<T extends ForecastWeatherDay = ForecastWeatherDay> = {
  fishId: FishId;
  items: PersonalBiteDay<T>[];
  bestIndex: number;
  bestDay: PersonalBiteDay<T> | null;
  averageScore: number;
};

type FishWeatherProfile = {
  /** Comfortable air temperature range (°C). */
  tempMin: number;
  tempMax: number;
  /** -1 dislikes cloud, 0 neutral, +1 likes cloud. */
  likesCloud: number;
  /** -1 dislikes rain, 0 neutral, +1 likes light rain. */
  likesRain: number;
  /** Comfortable upper wind limit (km/h). */
  windMax: number;
  pressureMin: number;
  pressureMax: number;
  prefersWater: WaterType[];
};

const fishWeatherProfiles: Record<FishId, FishWeatherProfile> = {
  pike: {
    tempMin: 8,
    tempMax: 20,
    likesCloud: 0.8,
    likesRain: 0.5,
    windMax: 18,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['lake', 'reservoir', 'river'],
  },
  perch: {
    tempMin: 10,
    tempMax: 22,
    likesCloud: 0.5,
    likesRain: 0.3,
    windMax: 16,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['lake', 'river', 'reservoir'],
  },
  zander: {
    tempMin: 10,
    tempMax: 22,
    likesCloud: 1,
    likesRain: 0.5,
    windMax: 20,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['reservoir', 'river', 'estuary'],
  },
  carp: {
    tempMin: 16,
    tempMax: 26,
    likesCloud: -0.5,
    likesRain: -0.3,
    windMax: 12,
    pressureMin: 1008,
    pressureMax: 1024,
    prefersWater: ['lake', 'reservoir'],
  },
  trout: {
    tempMin: 6,
    tempMax: 16,
    likesCloud: 0.6,
    likesRain: 0.6,
    windMax: 12,
    pressureMin: 1005,
    pressureMax: 1022,
    prefersWater: ['river', 'lake'],
  },
  catfish: {
    tempMin: 18,
    tempMax: 28,
    likesCloud: 0.1,
    likesRain: 0.2,
    windMax: 14,
    pressureMin: 1000,
    pressureMax: 1022,
    prefersWater: ['river', 'lake', 'estuary'],
  },
  bream: {
    tempMin: 12,
    tempMax: 23,
    likesCloud: 0.5,
    likesRain: 0.3,
    windMax: 14,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['reservoir', 'river', 'lake'],
  },
  crucian: {
    tempMin: 16,
    tempMax: 27,
    likesCloud: -0.4,
    likesRain: -0.2,
    windMax: 10,
    pressureMin: 1008,
    pressureMax: 1024,
    prefersWater: ['lake', 'reservoir'],
  },
  roach: {
    tempMin: 10,
    tempMax: 22,
    likesCloud: 0.2,
    likesRain: 0.2,
    windMax: 14,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['river', 'lake', 'reservoir'],
  },
  tench: {
    tempMin: 16,
    tempMax: 25,
    likesCloud: 0.2,
    likesRain: 0,
    windMax: 10,
    pressureMin: 1005,
    pressureMax: 1024,
    prefersWater: ['lake', 'river'],
  },
  chub: {
    tempMin: 10,
    tempMax: 22,
    likesCloud: 0.3,
    likesRain: 0.3,
    windMax: 14,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['river'],
  },
  asp: {
    tempMin: 12,
    tempMax: 24,
    likesCloud: 0.5,
    likesRain: 0.2,
    windMax: 18,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['river', 'reservoir', 'estuary'],
  },
  burbot: {
    tempMin: 4,
    tempMax: 14,
    likesCloud: 0.8,
    likesRain: 0.3,
    windMax: 14,
    pressureMin: 1005,
    pressureMax: 1025,
    prefersWater: ['river', 'lake'],
  },
};

function personalTipKey(level: BiteLevel): TranslationKey {
  switch (level) {
    case 'excellent':
      return 'forecastPersonalTipExcellent';
    case 'good':
      return 'forecastPersonalTipGood';
    case 'medium':
      return 'forecastPersonalTipMedium';
    default:
      return 'forecastPersonalTipLow';
  }
}

function bestPartFor(day: ForecastWeatherDay, fishId: FishId): DayPart {
  const base = getFishBestParts(fishId);
  let pool = base;
  if (day.tempMax >= 26) {
    const cool = base.filter((part) => part === 'dawn' || part === 'dusk' || part === 'evening' || part === 'night');
    if (cool.length > 0) pool = cool;
  } else if (day.tempMax <= 4) {
    const warm = base.filter((part) => part === 'day' || part === 'morning' || part === 'evening');
    if (warm.length > 0) pool = warm;
  }
  return pool[0] ?? 'morning';
}

/** Personal bite score (1–10) for one fish in one waterbody on one day. */
export function getPersonalBiteDay<T extends ForecastWeatherDay>(
  day: T,
  fishId: FishId,
  water: Waterbody,
): PersonalBiteDay<T> {
  const profile = fishWeatherProfiles[fishId];
  const parsed = new Date(`${day.date}T12:00:00`);
  const month = Number.isNaN(parsed.getTime()) ? new Date().getMonth() : parsed.getMonth();
  const season = getFishSeasonScore(fishId, month);

  let score = season;
  const factors: PersonalFactor[] = [];
  const add = (key: TranslationKey, tone: PersonalFactorTone, impact: number) => {
    score += impact;
    factors.push({ key, tone, impact });
  };

  if (season >= 8) factors.push({ key: 'forecastReasonSeasonGood', tone: 'positive', impact: 0 });
  else if (season <= 3) factors.push({ key: 'forecastReasonSeasonLow', tone: 'negative', impact: 0 });

  const temp = (day.tempMax + day.tempMin) / 2;
  if (temp >= profile.tempMin && temp <= profile.tempMax) {
    add('forecastReasonTempGood', 'positive', 1.2);
  } else if (temp < profile.tempMin - 5 || temp > profile.tempMax + 6) {
    add('forecastReasonTempBad', 'negative', -1.8);
  } else {
    add('forecastReasonTempBad', 'negative', -0.6);
  }

  if (day.pressure >= profile.pressureMin && day.pressure <= profile.pressureMax) {
    add('forecastReasonPressureGood', 'positive', 0.6);
  } else if (day.pressure < 1000 || day.pressure > 1032) {
    add('forecastReasonPressureBad', 'negative', -1.1);
  }

  if (day.windSpeed >= 3 && day.windSpeed <= profile.windMax - 3) {
    add('forecastReasonWindGood', 'positive', 0.6);
  } else if (day.windSpeed > profile.windMax + 4 || day.windSpeed > 22) {
    add('forecastReasonWindBad', 'negative', -1.4);
  } else if (day.windSpeed > profile.windMax) {
    add('forecastReasonWindBad', 'negative', -0.6);
  }

  const rainy = day.precipitation > 0.5 || isRainyWeather(day.weatherCode);
  if (day.precipitation > 4 || day.weatherCode >= 95) {
    add('forecastReasonRainBad', 'negative', -1.2);
  } else if (rainy && profile.likesRain >= 0.3) {
    add('forecastReasonRainGood', 'positive', 0.3 + profile.likesRain * 0.5);
  } else if (rainy && profile.likesRain < 0) {
    add('forecastReasonRainBad', 'negative', -0.5);
  }

  const cloudy =
    day.weatherCode === 2 || day.weatherCode === 3 || day.weatherCode === 45 || day.weatherCode === 48 || rainy;
  if (cloudy) {
    if (profile.likesCloud >= 0.5) add('forecastReasonCloudGood', 'positive', 0.5);
    else if (profile.likesCloud <= -0.3) add('forecastReasonCloudBad', 'negative', -0.5);
  }

  if (water.fishIds.length > 0 && !water.fishIds.includes(fishId)) {
    add('forecastReasonNotInWater', 'negative', -2);
  }
  if (profile.prefersWater.includes(water.type)) {
    add('forecastReasonWaterGood', 'positive', 0.5);
  } else {
    add('forecastReasonWaterBad', 'negative', -0.5);
  }

  const clamped = Math.max(1, Math.min(10, Math.round(score)));
  const level = biteLevel(clamped);
  const sortedFactors = factors.slice().sort((a, b) => {
    if (a.tone !== b.tone) return a.tone === 'positive' ? -1 : 1;
    return Math.abs(b.impact) - Math.abs(a.impact);
  });

  return {
    day,
    score: clamped,
    level,
    bestPart: bestPartFor(day, fishId),
    tipKey: personalTipKey(level),
    factors: sortedFactors,
  };
}

/** Build a 5-day personal forecast for a fish in a specific waterbody. */
export function getPersonalForecast<T extends ForecastWeatherDay>(
  days: T[],
  fishId: FishId,
  water: Waterbody,
): PersonalForecast<T> {
  const items = days.map((day) => getPersonalBiteDay(day, fishId, water));
  let bestIndex = 0;
  items.forEach((item, index) => {
    if (item.score > items[bestIndex].score) bestIndex = index;
  });
  const total = items.reduce((sum, item) => sum + item.score, 0);
  return {
    fishId,
    items,
    bestIndex,
    bestDay: items[bestIndex] ?? null,
    averageScore: items.length > 0 ? Math.round((total / items.length) * 10) / 10 : 0,
  };
}
