import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Backpack,
  CalendarDays,
  Check,
  ClipboardList,
  Clock,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Fish as FishIcon,
  Gauge,
  MapPin,
  Plus,
  RotateCcw,
  Shirt,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import {
  activityScore,
  continentIds,
  continentLabelKeys,
  fishIds,
  getFishHint,
  getFishName,
  getWaterbodies,
  isRainyWeather,
  weatherKey,
} from '@/data/fishing';
import type { FishId, Waterbody, WaterWeather } from '@/data/fishing';
import { biteLevel, biteLevelLabelKey, dayPartLabelKeys } from '@/data/biteCalendar';
import { getBaitRecommendations, seasonForMonth } from '@/data/baitPicker';
import { getFishingChecklist } from '@/data/checklist';
import type { ChecklistGroup } from '@/data/checklist';
import { loadDiaryEntries } from '@/data/diary';
import { getPersonalForecast } from '@/data/personalForecast';
import { getProducts } from '@/data/products';
import type { Product } from '@/data/products';
import { pickLocalized } from '@/data/localize';
import { AdCard } from '@/components/AdCard';
import type { LanguageCode, TranslationKey } from '@/data/translations';
import { currency, ghostButtonClass, useLanguage } from '@/lib/ui';

type ForecastDay = {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  pressure: number;
  windSpeed: number;
  precipitation: number;
  precipProb: number;
  activity: number;
};

type ForecastResult = {
  waterId: string;
  days: ForecastDay[];
  live: boolean;
  updatedAt: number;
};

type OpenMeteoForecast = {
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_sum?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
  };
  hourly?: {
    time?: string[];
    pressure_msl?: Array<number | null>;
  };
};

type ForecastPageProps = {
  onMap: (waterId: string) => void;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
};

const checklistGroupMeta: Record<ChecklistGroup, { labelKey: TranslationKey; icon: typeof ClipboardList }> = {
  documents: { labelKey: 'checklistGroupDocuments', icon: ClipboardList },
  comfort: { labelKey: 'checklistGroupComfort', icon: Shirt },
  tackle: { labelKey: 'checklistGroupTackle', icon: FishIcon },
  safety: { labelKey: 'checklistGroupSafety', icon: Backpack },
};

const checklistGroupOrder: ChecklistGroup[] = ['documents', 'comfort', 'tackle', 'safety'];

function localDate(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function buildFallbackDays(water: Waterbody): ForecastDay[] {
  const base: WaterWeather = water.fallbackWeather;
  const offsets = [
    { code: base.weatherCode, temp: 0, pressure: 0, wind: 0, precip: base.precipitation, prob: base.precipitation > 0.5 ? 60 : 15 },
    { code: 2, temp: 1.5, pressure: 1, wind: 1, precip: 0, prob: 15 },
    { code: 3, temp: -0.5, pressure: -2, wind: 2, precip: 0.6, prob: 45 },
    { code: 61, temp: -1.5, pressure: 2, wind: 3, precip: 2.4, prob: 70 },
    { code: 1, temp: 1, pressure: 1, wind: -1, precip: 0, prob: 10 },
  ];
  return offsets.map((offset, index) => {
    const tempMax = Math.round(base.temperature + offset.temp + 2);
    const tempMin = Math.round(base.temperature + offset.temp - 3);
    const pressure = base.pressure + offset.pressure;
    const windSpeed = Math.max(2, base.windSpeed + offset.wind);
    const weather: WaterWeather = {
      temperature: (tempMax + tempMin) / 2,
      pressure,
      windSpeed,
      precipitation: offset.precip,
      cloudCover: 50,
      weatherCode: offset.code,
    };
    return {
      date: localDate(index),
      weatherCode: offset.code,
      tempMax,
      tempMin,
      pressure,
      windSpeed,
      precipitation: offset.precip,
      precipProb: offset.prob,
      activity: activityScore(weather, 0),
    };
  });
}

function parseForecast(water: Waterbody, data: OpenMeteoForecast): ForecastDay[] | null {
  const daily = data.daily;
  const times = daily?.time;
  if (!daily || !Array.isArray(times) || times.length === 0) return null;

  const pressureByDay = new Map<string, number[]>();
  const hourlyTimes = data.hourly?.time ?? [];
  const hourlyPressure = data.hourly?.pressure_msl ?? [];
  hourlyTimes.forEach((time, index) => {
    const value = hourlyPressure[index];
    if (typeof value !== 'number') return;
    const key = time.slice(0, 10);
    const bucket = pressureByDay.get(key) ?? [];
    bucket.push(value);
    pressureByDay.set(key, bucket);
  });

  const rawDays = times.slice(0, 5).map((date, index) => {
    const code = daily.weather_code?.[index];
    const tempMax = daily.temperature_2m_max?.[index];
    const tempMin = daily.temperature_2m_min?.[index];
    if (typeof code !== 'number' || typeof tempMax !== 'number' || typeof tempMin !== 'number') return null;
    const bucket = pressureByDay.get(date) ?? [];
    const pressure =
      bucket.length > 0
        ? bucket.reduce((sum, value) => sum + value, 0) / bucket.length
        : water.fallbackWeather.pressure;
    return {
      date,
      weatherCode: code,
      tempMax: Math.round(tempMax),
      tempMin: Math.round(tempMin),
      pressure,
      windSpeed: daily.wind_speed_10m_max?.[index] ?? water.fallbackWeather.windSpeed,
      precipitation: daily.precipitation_sum?.[index] ?? 0,
      precipProb: daily.precipitation_probability_max?.[index] ?? 0,
      activity: 0,
    };
  });
  if (rawDays.some((day) => day === null)) return null;

  const days = rawDays as ForecastDay[];
  return days.map((day, index) => {
    const previous = index > 0 ? days[index - 1].pressure : null;
    const trend = previous === null ? 0 : (day.pressure - previous) / 4;
    const weather: WaterWeather = {
      temperature: (day.tempMax + day.tempMin) / 2,
      pressure: day.pressure,
      windSpeed: day.windSpeed,
      precipitation: day.precipitation,
      cloudCover: 50,
      weatherCode: day.weatherCode,
    };
    return { ...day, activity: activityScore(weather, trend) };
  });
}

function WeatherIcon({ code, size = 22, className }: { code: number; size?: number; className?: string }) {
  if (code === 0 || code === 1) return <Sun size={size} className={className} />;
  if (code === 2) return <CloudSun size={size} className={className} />;
  if (code === 3) return <Cloud size={size} className={className} />;
  if (code === 45 || code === 48) return <CloudFog size={size} className={className} />;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return <CloudSnow size={size} className={className} />;
  if (code >= 95) return <CloudLightning size={size} className={className} />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return <CloudRain size={size} className={className} />;
  return <Cloud size={size} className={className} />;
}

function dayLabel(date: string, index: number, language: LanguageCode, t: (key: TranslationKey) => string): string {
  if (index === 0) return t('forecastToday');
  if (index === 1) return t('forecastTomorrow');
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  try {
    return parsed.toLocaleDateString(language, { weekday: 'short' });
  } catch {
    return date;
  }
}

function shortDate(date: string, language: LanguageCode): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  try {
    return parsed.toLocaleDateString(language, { day: 'numeric', month: 'short' });
  } catch {
    return date;
  }
}

function planningTips(days: ForecastDay[]): TranslationKey[] {
  const tips: TranslationKey[] = [];
  const first = days[0];
  if (!first) return tips;
  if (isRainyWeather(first.weatherCode) || first.precipitation > 1 || first.windSpeed >= 20) {
    tips.push('forecastTipRain');
  }
  if (first.pressure < 1000) tips.push('forecastTipLow');
  else if (first.pressure >= 1008 && first.pressure <= 1024) tips.push('forecastTipStable');
  if (first.tempMax >= 27) tips.push('forecastTipHeat');
  if (first.tempMax <= 3) tips.push('forecastTipCold');
  return tips.slice(0, 3);
}

export function ForecastPage({ onMap, onOpen, onAdd }: ForecastPageProps) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const products = useMemo(() => getProducts(language), [language]);
  const [selectedId, setSelectedId] = useState(() => waterbodies[0]?.id ?? '');
  const selectedWater = waterbodies.find((water) => water.id === selectedId) ?? waterbodies[0];

  const diaryEntries = useMemo(() => loadDiaryEntries(), []);
  const diaryFish = useMemo<FishId | null>(() => {
    const counts = new Map<FishId, number>();
    diaryEntries.forEach((entry) => {
      if (entry.fishId) counts.set(entry.fishId, (counts.get(entry.fishId) ?? 0) + 1);
    });
    let best: FishId | null = null;
    let bestCount = 0;
    counts.forEach((count, id) => {
      if (count > bestCount) {
        bestCount = count;
        best = id;
      }
    });
    return best;
  }, [diaryEntries]);
  const [fishChoice, setFishChoice] = useState<FishId | null>(null);
  const waterFishIds = selectedWater?.fishIds ?? [];
  const activeFish: FishId =
    fishChoice ??
    (diaryFish && (waterFishIds.length === 0 || waterFishIds.includes(diaryFish))
      ? diaryFish
      : waterFishIds[0] ?? diaryFish ?? 'pike');
  const otherFishIds = useMemo(
    () => fishIds.filter((id) => !(selectedWater?.fishIds ?? []).includes(id)),
    [selectedWater],
  );
  const [focusDay, setFocusDay] = useState<number | null>(null);

  const [result, setResult] = useState<ForecastResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [checklistDay, setChecklistDay] = useState(0);
  const [checkedByKey, setCheckedByKey] = useState<Record<string, string[]>>(() => {
    try {
      const saved = localStorage.getItem('kliov-checklist');
      const parsed: unknown = saved ? JSON.parse(saved) : {};
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const clean: Record<string, string[]> = {};
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (!Array.isArray(value)) continue;
        clean[key] = value.filter((id): id is string => typeof id === 'string');
      }
      return clean;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('kliov-checklist', JSON.stringify(checkedByKey));
  }, [checkedByKey]);

  const selectedWaterKey = selectedWater?.id ?? '';
  useEffect(() => {
    setChecklistDay(0);
  }, [selectedWaterKey]);

  useEffect(() => {
    setFocusDay(null);
  }, [selectedWaterKey, activeFish]);

  useEffect(() => {
    if (!selectedWater) return;
    const water = selectedWater;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          latitude: String(water.lat),
          longitude: String(water.lng),
          daily:
            'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,precipitation_probability_max',
          hourly: 'pressure_msl',
          timezone: 'auto',
          forecast_days: '5',
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Open-Meteo ${response.status}`);
        const data = (await response.json()) as OpenMeteoForecast;
        const days = parseForecast(water, data);
        if (!days) throw new Error('Unexpected forecast payload');
        if (cancelled) return;
        setResult({ waterId: water.id, days, live: true, updatedAt: Date.now() });
      } catch {
        if (cancelled) return;
        setResult({ waterId: water.id, days: buildFallbackDays(water), live: false, updatedAt: Date.now() });
      } finally {
        window.clearTimeout(timeout);
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [selectedWater]);

  const current = result && selectedWater && result.waterId === selectedWater.id ? result : null;
  const personal = useMemo(
    () => (current && selectedWater ? getPersonalForecast(current.days, activeFish, selectedWater) : null),
    [current, selectedWater, activeFish],
  );

  if (!selectedWater) return null;

  const showLoading = !current && loading;
  const focusIndex = personal
    ? focusDay === null
      ? personal.bestIndex
      : Math.max(0, Math.min(focusDay, personal.items.length - 1))
    : 0;
  const focusedPersonal = personal?.items[focusIndex] ?? null;
  const baitRecommendation = getBaitRecommendations(activeFish, seasonForMonth(new Date().getMonth()))[0] ?? null;
  const tips = current ? planningTips(current.days) : [];
  const safeDayIndex = current ? Math.min(checklistDay, Math.max(0, current.days.length - 1)) : 0;
  const checklistForecastDay = current?.days[safeDayIndex] ?? null;
  const checklist = checklistForecastDay
    ? getFishingChecklist({
        water: selectedWater,
        weather: {
          weatherCode: checklistForecastDay.weatherCode,
          tempMax: checklistForecastDay.tempMax,
          tempMin: checklistForecastDay.tempMin,
          pressure: checklistForecastDay.pressure,
          windSpeed: checklistForecastDay.windSpeed,
          precipitation: checklistForecastDay.precipitation,
          precipProb: checklistForecastDay.precipProb,
        },
        language,
      })
    : null;
  const checklistKey = checklistForecastDay ? `${selectedWater.id}|${checklistForecastDay.date}` : '';
  const checkedIds = checkedByKey[checklistKey] ?? [];
  const packedCount = checklist
    ? checklist.items.filter((item) => checkedIds.includes(item.id)).length
    : 0;
  const allPacked = Boolean(checklist && checklist.items.length > 0 && packedCount === checklist.items.length);

  const toggleChecklistItem = (id: string) => {
    if (!checklistKey) return;
    setCheckedByKey((previous) => {
      const active = previous[checklistKey] ?? [];
      const next = active.includes(id) ? active.filter((entry) => entry !== id) : [...active, id];
      return { ...previous, [checklistKey]: next };
    });
  };

  const resetChecklist = () => {
    if (!checklistKey) return;
    setCheckedByKey((previous) => ({ ...previous, [checklistKey]: [] }));
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('forecastNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('forecastTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('forecastText')}</p>
      </div>

      <section className="mt-8">
        <label
          htmlFor="forecast-water"
          className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]"
        >
          {t('forecastPickWater')}
        </label>
        <div className="relative mt-3 max-w-md">
          <MapPin
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--accent)]"
          />
          <select
            id="forecast-water"
            value={selectedWater.id}
            onChange={(event) => setSelectedId(event.target.value)}
            className="h-11 w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-9 text-sm font-bold text-[var(--ink)] outline-none transition focus:border-[var(--accent)]"
          >
            <optgroup label={t('mapFilterUkraine')}>
              {waterbodies
                .filter((water) => water.ukrainian)
                .map((water) => (
                  <option key={water.id} value={water.id}>
                    {water.name}
                  </option>
                ))}
            </optgroup>
            {continentIds.map((continent) => {
              const group = waterbodies.filter(
                (water) => water.continent === continent && !water.ukrainian,
              );
              if (group.length === 0) return null;
              return (
                <optgroup key={continent} label={t(continentLabelKeys[continent])}>
                  {group.map((water) => (
                    <option key={water.id} value={water.id}>
                      {water.name} — {water.region}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          >
            ▾
          </span>
        </div>
      </section>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
            {selectedWater.region}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
            {selectedWater.name}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {current && (
            <span className="text-[11px] font-semibold text-[var(--muted)]">
              {t('forecastUpdated')}:{' '}
              {new Date(current.updatedAt).toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button type="button" onClick={() => onMap(selectedWater.id)} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
            <MapPin size={15} className="text-[var(--accent)]" /> {t('exploreMap')}
          </button>
        </div>
      </section>

      {showLoading && (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-sm font-semibold text-[var(--muted)]">
          <CalendarDays size={18} className="animate-pulse text-[var(--accent)]" /> {t('forecastLoading')}
        </div>
      )}

      {current && (
        <>
          {!current.live && (
            <p className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs font-semibold leading-5 text-[var(--muted)]">
              {t('forecastOffline')}
            </p>
          )}

          {personal && personal.bestDay && focusedPersonal && (
            <section className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 max-w-2xl">
                  <p className="eyebrow flex items-center gap-2">
                    <Sparkles size={13} className="text-[var(--accent)]" />
                    {t('forecastPersonalEyebrow')}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                    {t('forecastPersonalTitle')}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">{t('forecastFishHint')}</p>
                  <p className="mt-2 text-xs font-semibold leading-5 text-[var(--muted)]">
                    {getFishName(activeFish, language)} — {getFishHint(activeFish, language)}
                  </p>
                </div>
                <div className="w-full shrink-0 lg:w-72">
                  <label
                    htmlFor="forecast-fish"
                    className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]"
                  >
                    {t('forecastPickFish')}
                  </label>
                  <div className="relative mt-2">
                    <FishIcon
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--accent)]"
                    />
                    <select
                      id="forecast-fish"
                      value={activeFish}
                      onChange={(event) => setFishChoice(event.target.value as FishId)}
                      className="h-11 w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--field)] pl-10 pr-9 text-sm font-bold text-[var(--ink)] outline-none transition focus:border-[var(--accent)]"
                    >
                      {waterFishIds.length > 0 && (
                        <optgroup label={t('fishInWater')}>
                          {waterFishIds.map((id) => (
                            <option key={id} value={id}>
                              {getFishName(id, language)}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {otherFishIds.length > 0 && (
                        <optgroup label={t('forecastOtherFish')}>
                          {otherFishIds.map((id) => (
                            <option key={id} value={id}>
                              {getFishName(id, language)}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    >
                      ▾
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] font-semibold leading-4 text-[var(--muted)]">
                    {diaryFish
                      ? `${t('forecastDiaryHint')}: ${getFishName(diaryFish, language)}`
                      : t('forecastDiaryEmpty')}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
                    {t('forecastBestDay')}
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-[var(--ink)]">
                    {dayLabel(personal.bestDay.day.date, personal.bestIndex, language, t)} ·{' '}
                    {shortDate(personal.bestDay.day.date, language)}
                  </p>
                  <div className="mt-2 flex items-end gap-3">
                    <span className="font-display text-4xl font-bold leading-none text-[var(--accent)]">
                      {personal.bestDay.score}
                      <span className="text-lg text-[var(--ink-2)]">/10</span>
                    </span>
                    <span className="pb-1 text-xs font-bold text-[var(--ink)]">
                      {t(biteLevelLabelKey(personal.bestDay.level))}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                    {t('forecastPersonalAverage')}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold leading-none text-[var(--ink)]">
                    {personal.averageScore.toFixed(1)}
                    <span className="text-base text-[var(--muted)]">/10</span>
                  </p>
                  <p className="mt-2 text-xs font-bold text-[var(--accent)]">
                    {t(biteLevelLabelKey(biteLevel(Math.round(personal.averageScore))))}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                    <Clock size={12} className="text-[var(--accent)]" />
                    {t('forecastBestTime')}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold leading-none text-[var(--ink)]">
                    {t(dayPartLabelKeys[personal.bestDay.bestPart])}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[var(--ink-2)]">
                    {getFishName(activeFish, language)} · {t(biteLevelLabelKey(personal.bestDay.level))}
                  </p>
                </div>
                {baitRecommendation && (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                      {t('forecastRecommendedBait')}
                    </p>
                    <p className="mt-2 font-display text-lg font-bold leading-tight text-[var(--ink)]">
                      {pickLocalized(baitRecommendation.bait.name, language)}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-[var(--ink-2)]">
                      {pickLocalized(baitRecommendation.note, language)}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('forecastPersonalScore')}>
                  {personal.items.map((item, index) => {
                    const active = index === focusIndex;
                    const isBest = index === personal.bestIndex;
                    return (
                      <button
                        key={item.day.date}
                        type="button"
                        onClick={() => setFocusDay(index)}
                        aria-pressed={active}
                        className={`flex min-w-[116px] flex-1 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition sm:flex-none ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft-2)] text-[var(--accent)]'
                            : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)]'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate">{dayLabel(item.day.date, index, language, t)}</span>
                          <span className="mt-0.5 block text-[10px] font-semibold opacity-70">
                            {shortDate(item.day.date, language)}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-display text-base leading-none">{item.score}/10</span>
                          {isBest && (
                            <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.04em]">
                              {t('forecastBestDayBadge')}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                          {t('forecastPersonalScore')}
                        </p>
                        <p className="mt-1 font-display text-lg font-bold leading-tight text-[var(--ink)]">
                          {dayLabel(focusedPersonal.day.date, focusIndex, language, t)} ·{' '}
                          {t(biteLevelLabelKey(focusedPersonal.level))}
                        </p>
                      </div>
                      <span className="shrink-0 font-display text-3xl font-bold leading-none text-[var(--accent)]">
                        {focusedPersonal.score}
                        <span className="text-sm text-[var(--muted)]">/10</span>
                      </span>
                    </div>
                    <div className="mt-3 flex gap-0.5" aria-hidden="true">
                      {Array.from({ length: 10 }, (_, bar) => (
                        <span
                          key={bar}
                          className={`h-2 flex-1 rounded-full ${
                            bar < focusedPersonal.score ? 'bg-[var(--accent)]' : 'bg-[var(--surface-3)]'
                          }`}
                        />
                      ))}
                    </div>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {focusedPersonal.factors.map((factor) => (
                        <li
                          key={factor.key}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-4 ${
                            factor.tone === 'positive'
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error-text)]'
                          }`}
                        >
                          {factor.tone === 'positive' ? '+' : '−'} {t(factor.key)}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-[var(--ink-2)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={12} className="text-[var(--accent)]" />
                        {t('forecastBestTime')}: {t(dayPartLabelKeys[focusedPersonal.bestPart])}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Activity size={12} className="text-[var(--accent)]" />
                        {t('forecastWeatherScore')}: {focusedPersonal.day.activity}/10
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-col rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
                      {t('forecastPersonalTip')}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[var(--ink)]">{t(focusedPersonal.tipKey)}</p>
                    {baitRecommendation && (
                      <p className="mt-auto pt-3 text-xs leading-5 text-[var(--ink-2)]">
                        <span className="font-bold text-[var(--ink)]">{t('forecastRecommendedBait')}:</span>{' '}
                        {pickLocalized(baitRecommendation.bait.name, language)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="mt-6">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays size={16} className="text-[var(--accent)]" />
              <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                {t('forecastDaysAhead')}
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {current.days.map((day, index) => {
                const personalDay = personal?.items[index];
                const isBestPersonalDay = Boolean(personal && index === personal.bestIndex);
                return (
                <article
                  key={day.date}
                  className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-border)] hover:shadow-[0_22px_46px_-24px_var(--glow)] sm:p-5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--ink)]">
                      {dayLabel(day.date, index, language, t)}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--muted)]">{shortDate(day.date, language)}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <WeatherIcon code={day.weatherCode} size={34} className="shrink-0 text-[var(--accent)]" />
                    <div className="text-right">
                      <p className="font-display text-2xl font-bold leading-none text-[var(--ink)]">{day.tempMax}°</p>
                      <p className="mt-1 text-xs font-semibold text-[var(--muted)]">{day.tempMin}°</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[var(--ink-2)]">{t(weatherKey(day.weatherCode))}</p>

                  <dl className="mt-4 space-y-2 border-t border-[var(--border)] pt-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[var(--muted)]">
                        <Gauge size={13} className="text-[var(--accent)]" /> {t('pressure')}
                      </dt>
                      <dd className="font-bold text-[var(--ink)]">{Math.round(day.pressure * 0.75006)} mmHg</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[var(--muted)]">
                        <Wind size={13} className="text-[var(--accent)]" /> {t('wind')}
                      </dt>
                      <dd className="font-bold text-[var(--ink)]">{Math.round(day.windSpeed)} km/h</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[var(--muted)]">
                        <Droplets size={13} className="text-[var(--accent)]" /> {t('forecastPrecipProb')}
                      </dt>
                      <dd className="font-bold text-[var(--ink)]">{Math.round(day.precipProb)}%</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[var(--muted)]">
                        <Droplets size={13} className="text-[var(--accent)]" /> {t('precipitation')}
                      </dt>
                      <dd className="font-bold text-[var(--ink)]">{day.precipitation.toFixed(1)} mm</dd>
                    </div>
                  </dl>

                  <div className="mt-4 border-t border-[var(--border)] pt-3">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                      <span className="flex items-center gap-1.5">
                        <Activity size={12} className="text-[var(--accent)]" /> {t('activity')}
                      </span>
                      <span className="text-[var(--accent)]">{day.activity}/10</span>
                    </div>
                    <div className="mt-2 flex gap-0.5" aria-hidden="true">
                      {Array.from({ length: 10 }, (_, bar) => (
                        <span
                          key={bar}
                          className={`h-1.5 flex-1 rounded-full ${
                            bar < day.activity ? 'bg-[var(--accent)]' : 'bg-[var(--surface-3)]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {personalDay && (
                    <div
                      className={`mt-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] font-bold ${
                        isBestPersonalDay
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <FishIcon size={12} className="shrink-0 text-[var(--accent)]" />
                        <span className="truncate">{getFishName(activeFish, language)}</span>
                        {isBestPersonalDay && (
                          <span className="shrink-0 rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.03em] text-[var(--accent-ink)]">
                            {t('forecastBestDayBadge')}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-[var(--accent)]">{personalDay.score}/10</span>
                    </div>
                  )}
                </article>
                );
              })}
            </div>
          </section>

          {tips.length > 0 && (
            <section className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <p className="eyebrow">{t('forecastTipLabel')}</p>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {tips.map((tipKey) => (
                  <li
                    key={tipKey}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-sm leading-6 text-[var(--ink-2)]"
                  >
                    {t(tipKey)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {checklist && checklistForecastDay && (
            <section className="mt-7 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl">
                  <p className="eyebrow flex items-center gap-2">
                    <Sparkles size={13} className="text-[var(--accent)]" />
                    {t('checklistEyebrow')}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                    {t('checklistTitle')}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">{t('checklistText')}</p>
                </div>
                <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
                  <p className="text-xs font-bold text-[var(--accent)]">
                    {packedCount}/{checklist.items.length} {t('checklistProgress')}
                  </p>
                  <div className="h-2 w-44 overflow-hidden rounded-full bg-[var(--surface-3)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                      style={{
                        width: `${checklist.items.length ? Math.round((packedCount / checklist.items.length) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  {packedCount > 0 && (
                    <button
                      type="button"
                      onClick={resetChecklist}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--muted)] transition hover:text-[var(--accent)]"
                    >
                      <RotateCcw size={12} /> {t('checklistReset')}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  {t('checklistPickDay')}
                </span>
                {current.days.map((day, index) => {
                  const active = safeDayIndex === index;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => setChecklistDay(index)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                      }`}
                    >
                      {dayLabel(day.date, index, language, t)}
                      <span className="opacity-70">{day.activity}/10</span>
                    </button>
                  );
                })}
              </div>

              {allPacked && (
                <p className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 text-sm font-bold text-[var(--accent)]">
                  <Check size={16} /> {t('checklistAllDone')}
                </p>
              )}

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                {checklistGroupOrder.map((group) => {
                  const items = checklist.items.filter((item) => item.group === group);
                  if (items.length === 0) return null;
                  const meta = checklistGroupMeta[group];
                  const Icon = meta.icon;
                  const groupDone = items.filter((item) => checkedIds.includes(item.id)).length;
                  return (
                    <div
                      key={group}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4"
                    >
                      <div className="flex items-center gap-2">
                        <Icon size={15} className="text-[var(--accent)]" />
                        <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                          {t(meta.labelKey)}
                        </h4>
                        <span className="ml-auto text-[11px] font-bold text-[var(--muted)]">
                          {groupDone}/{items.length}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {items.map((item) => {
                          const checked = checkedIds.includes(item.id);
                          const product = item.productId
                            ? products.find((entry) => entry.id === item.productId)
                            : undefined;
                          return (
                            <li
                              key={item.id}
                              className={`rounded-xl border p-3 transition ${
                                checked
                                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                                  : 'border-[var(--border)] bg-[var(--surface)]'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <button
                                  type="button"
                                  onClick={() => toggleChecklistItem(item.id)}
                                  aria-pressed={checked}
                                  aria-label={item.label}
                                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                                    checked
                                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                      : 'border-[var(--border)] bg-[var(--surface)] text-transparent hover:border-[var(--accent)]'
                                  }`}
                                >
                                  <Check size={13} />
                                </button>
                                <div className="min-w-0 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => toggleChecklistItem(item.id)}
                                    className={`block text-left text-sm font-semibold leading-5 transition ${
                                      checked
                                        ? 'text-[var(--muted)] line-through'
                                        : 'text-[var(--ink)]'
                                    }`}
                                  >
                                    {item.label}
                                  </button>
                                  <p className="mt-1 text-xs leading-5 text-[var(--ink-2)]">{item.hint}</p>
                                  {product && (
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => onOpen(product)}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                                      >
                                        <Sparkles size={11} />
                                        {t('checklistProductHint')}: {product.name} · {currency(product.price)}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onAdd(product)}
                                        aria-label={`${t('addToCart')} — ${product.name}`}
                                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                                      >
                                        <Plus size={14} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <div className="mt-7">
            <AdCard onOpen={onOpen} />
          </div>
        </>
      )}
    </main>
  );
}
