import { useMemo, useState } from 'react';
import { Droplets, Info, Lightbulb, RotateCcw, Wheat } from 'lucide-react';
import { getFishName } from '@/data/fishing';
import { pickLocalized } from '@/data/localize';
import {
  calculateGroundbait,
  groundbaitFishIds,
  groundbaitIntensityIds,
  groundbaitIntensityLabels,
} from '@/data/groundbaitCalculator';
import type { GroundbaitFishId, GroundbaitIntensity } from '@/data/groundbaitCalculator';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { ToolView } from '@/lib/ui';
import { fieldLabelClass, ghostButtonClass, inputClass, useLanguage } from '@/lib/ui';
import { formatNumber } from '@/lib/format';

type GroundbaitCalculatorPageProps = {
  onNavigateTool: (view: ToolView | 'tools') => void;
};

const selectClass = `${inputClass} appearance-none font-semibold`;

const defaults = {
  fishId: 'bream' as GroundbaitFishId,
  hours: '4',
  spots: '1',
  intensity: 'medium' as GroundbaitIntensity,
};

const clamp = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function GroundbaitCalculatorPage({ onNavigateTool }: GroundbaitCalculatorPageProps) {
  const { t, language } = useLanguage();
  const [fishId, setFishId] = useState<GroundbaitFishId>(defaults.fishId);
  const [hours, setHours] = useState(defaults.hours);
  const [spots, setSpots] = useState(defaults.spots);
  const [intensity, setIntensity] = useState<GroundbaitIntensity>(defaults.intensity);

  const hoursValue = clamp(Number.parseFloat(hours.replace(',', '.')), 1, 12, 4);
  const spotsValue = Math.round(clamp(Number.parseFloat(spots.replace(',', '.')), 1, 4, 1));

  const result = useMemo(
    () => calculateGroundbait(fishId, hoursValue, spotsValue, intensity),
    [fishId, hoursValue, spotsValue, intensity],
  );

  const resetAll = () => {
    setFishId(defaults.fishId);
    setHours(defaults.hours);
    setSpots(defaults.spots);
    setIntensity(defaults.intensity);
  };

  const formatGrams = (value: number) => `${formatNumber(value, language)} ${t('groundbaitG')}`;
  const formatWater = (value: number) =>
    value >= 1000
      ? `${formatNumber(value, language)} ${t('groundbaitMl')} (≈ ${formatNumber(value / 1000, language, 2)} ${t('groundbaitL')})`
      : `${formatNumber(value, language)} ${t('groundbaitMl')}`;

  const recipe = result.recipe;
  const hoursLabel = `${formatNumber(hoursValue, language, 1)} ${t('groundbaitHourShort')}`;

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('groundbaitNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('groundbaitTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('groundbaitText')}</p>
      </div>

      <ToolSwitcher current="groundbait-calculator" onNavigate={onNavigateTool} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Wheat size={17} className="text-[var(--accent)]" />
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
              {t('groundbaitFish')}
            </h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="groundbait-fish" className={fieldLabelClass}>
                {t('groundbaitFish')}
              </label>
              <select
                id="groundbait-fish"
                value={fishId}
                onChange={(event) => setFishId(event.target.value as GroundbaitFishId)}
                className={selectClass}
              >
                {groundbaitFishIds.map((id) => (
                  <option key={id} value={id}>
                    {getFishName(id, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="groundbait-hours" className={fieldLabelClass}>
                {t('groundbaitHours')}
              </label>
              <input
                id="groundbait-hours"
                type="number"
                inputMode="decimal"
                min={1}
                max={12}
                step={1}
                value={hours}
                onChange={(event) => setHours(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="groundbait-spots" className={fieldLabelClass}>
                {t('groundbaitSpots')}
              </label>
              <input
                id="groundbait-spots"
                type="number"
                inputMode="numeric"
                min={1}
                max={4}
                step={1}
                value={spots}
                onChange={(event) => setSpots(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-5">
            <p className={fieldLabelClass}>{t('groundbaitIntensity')}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('groundbaitIntensity')}>
              {groundbaitIntensityIds.map((id) => {
                const active = intensity === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIntensity(id)}
                    aria-pressed={active}
                    className={`rounded-full border px-3.5 py-2 text-xs font-bold transition sm:text-[13px] ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_0_24px_-8px_var(--glow)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {pickLocalized(groundbaitIntensityLabels[id], language)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
              {t('groundbaitRate')}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-[var(--ink)]">
              {formatNumber(recipe.ratePerHour, language)} {t('groundbaitG')} / {t('groundbaitHourShort')} +{' '}
              {formatNumber(recipe.startPortion, language)} {t('groundbaitG')}
            </p>
            <p className="mt-1 text-xs leading-5 text-[var(--ink-2)]">
              {hoursLabel} × {formatNumber(spotsValue, language)} {t('groundbaitSpots').toLowerCase()}
            </p>
          </div>

          <button type="button" onClick={resetAll} className={`${ghostButtonClass} mt-5 px-4 py-2.5 text-xs`}>
            <RotateCcw size={14} /> {t('groundbaitReset')}
          </button>
        </section>

        <div className="grid gap-4 lg:sticky lg:top-24">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <p className="eyebrow">{t('groundbaitResult')}</p>
            <p className="mt-2 font-display text-4xl font-bold tracking-[-0.04em] text-[var(--accent)] sm:text-5xl">
              {formatNumber(result.total, language)}{' '}
              <span className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">{t('groundbaitG')}</span>
            </p>
            <p className="mt-1.5 text-xs font-semibold text-[var(--muted)]">{t('groundbaitTotal')}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {t('groundbaitPerSpot')}
                </p>
                <p className="mt-1 font-display text-lg font-bold text-[var(--ink)]">{formatGrams(result.perSpot)}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {t('groundbaitBalls')}
                </p>
                <p className="mt-1 font-display text-lg font-bold text-[var(--ink)]">
                  {formatNumber(result.balls, language)} {t('lineCalcPcs')}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {t('groundbaitFeeders')}
                </p>
                <p className="mt-1 font-display text-lg font-bold text-[var(--ink)]">
                  {formatNumber(result.feeders, language)} {t('lineCalcPcs')}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
              <div className="flex items-start gap-2.5">
                <Droplets size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--ink)]">
                    {t('groundbaitWater')}: {formatWater(result.waterMl)}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--ink-2)]">{t('groundbaitWaterNote')}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              <Wheat size={17} className="text-[var(--accent)]" />
              {t('groundbaitBreakdown')}
            </h2>
            <ul className="mt-4 grid gap-3.5">
              {result.ingredients.map((ingredient, index) => (
                <li key={ingredient.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 text-sm font-semibold text-[var(--ink)]">
                      {pickLocalized(ingredient.name, language)}
                    </span>
                    <span className="shrink-0 text-sm font-bold text-[var(--ink)]">
                      {formatNumber(ingredient.grams, language)} {t('groundbaitG')}
                      <span className="ml-1.5 text-xs font-semibold text-[var(--muted)]">
                        {formatNumber(ingredient.percent, language)}%
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <span
                      className="block h-full rounded-full bg-[var(--accent)]"
                      style={{ width: `${ingredient.percent}%`, opacity: Math.max(0.4, 1 - index * 0.14) }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
              <Info size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              {t('groundbaitHint')}
            </p>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-start gap-2.5">
              <Lightbulb size={17} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              <p className="text-sm leading-6 text-[var(--ink-2)]">{t('groundbaitTip')}</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
