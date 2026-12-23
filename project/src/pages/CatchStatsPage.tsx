import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Fish as FishIcon,
  MapPin,
  NotebookPen,
  Scale,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { getFishName, getWaterbodies } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { loadDiaryEntries } from '@/data/diary';
import { getCatchStats, getMonthlyBuckets } from '@/data/catchStats';
import type { LanguageCode } from '@/data/translations';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { ToolView } from '@/lib/ui';
import { ghostButtonClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { formatNumber, localeFor } from '@/lib/format';

type CatchStatsPageProps = {
  onNavigateTool: (view: ToolView | 'tools') => void;
  onOpenDiary: () => void;
  onOpenRecords: () => void;
  onOpenWater: (waterId: string) => void;
  onOpenFishGuide: (fishId: FishId) => void;
};

type Metric = 'catches' | 'weight';

function monthLabel(month: number, language: LanguageCode, style: 'narrow' | 'short'): string {
  try {
    return new Intl.DateTimeFormat(localeFor(language), { month: style }).format(new Date(2024, month, 1));
  } catch {
    return String(month + 1);
  }
}

export function CatchStatsPage({
  onNavigateTool,
  onOpenDiary,
  onOpenRecords,
  onOpenWater,
  onOpenFishGuide,
}: CatchStatsPageProps) {
  const { t, language } = useLanguage();
  const [entries] = useState(() => loadDiaryEntries());
  const stats = useMemo(() => getCatchStats(entries), [entries]);
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const waterById = useMemo(() => new Map(waterbodies.map((water) => [water.id, water])), [waterbodies]);
  const [metric, setMetric] = useState<Metric>('catches');
  const [selectedYear, setSelectedYear] = useState(() =>
    stats.years.length > 0 ? stats.years[stats.years.length - 1].year : new Date().getFullYear(),
  );

  const monthly = useMemo(() => getMonthlyBuckets(entries, selectedYear), [entries, selectedYear]);

  const weightValue = (value: number, digits = 1) => `${formatNumber(value, language, digits)} ${t('diaryKg')}`;
  const unitLabel = metric === 'weight' ? t('diaryKg') : '';
  const metricValue = (bucket: { catches: number; weight: number }) =>
    metric === 'weight' ? bucket.weight : bucket.catches;
  const metricText = (bucket: { catches: number; weight: number }) =>
    metric === 'weight' ? formatNumber(bucket.weight, language, 1) : formatNumber(bucket.catches, language, 0);
  const maxMonthly = Math.max(...monthly.map(metricValue), 0);
  const maxYearly = Math.max(...stats.years.map(metricValue), 0);
  const maxSpecies = Math.max(...stats.bySpecies.map((item) => item.catches), 0);
  const maxWater = Math.max(...stats.byWater.map((item) => item.catches), 0);

  const statCards = [
    {
      icon: NotebookPen,
      label: t('catchStatsTotal'),
      value: formatNumber(stats.totalCatches, language, 0),
    },
    {
      icon: Scale,
      label: t('catchStatsTotalWeight'),
      value: weightValue(stats.totalWeight, 2),
    },
    {
      icon: FishIcon,
      label: t('catchStatsSpecies'),
      value: formatNumber(stats.speciesCount, language, 0),
    },
    {
      icon: MapPin,
      label: t('catchStatsWaters'),
      value: formatNumber(stats.watersCount, language, 0),
    },
    {
      icon: TrendingUp,
      label: t('catchStatsAverageWeight'),
      value: stats.weighedCatches > 0 ? weightValue(stats.averageWeight, 2) : '—',
    },
  ];

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('catchStatsNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('catchStatsTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('catchStatsText')}</p>
      </div>

      <ToolSwitcher current="catch-stats" onNavigate={onNavigateTool} />

      {entries.length === 0 ? (
        <section className="mt-8 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center sm:p-10">
          <BarChart3 size={40} className="mx-auto text-[var(--muted)]" />
          <p className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{t('catchStatsEmptyTitle')}</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-[var(--ink-2)]">{t('catchStatsEmptyText')}</p>
          <button type="button" onClick={onOpenDiary} className={`${primaryButtonClass} mt-5 px-5 py-3 text-xs`}>
            <NotebookPen size={15} /> {t('catchStatsOpenDiary')}
          </button>
        </section>
      ) : (
        <>
          <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" aria-label={t('catchStatsNav')}>
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                    <Icon size={14} className="shrink-0 text-[var(--accent)]" /> {card.label}
                  </div>
                  <p className="mt-2 font-display text-xl font-bold leading-tight text-[var(--ink)] sm:text-2xl">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </section>

          <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-start">
            <div className="grid min-w-0 gap-5">
              <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                      {t('catchStatsMonthly')}
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t('catchStatsMonthlyText')}</p>
                  </div>
                  <div
                    className="inline-flex shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
                    role="group"
                    aria-label={t('catchStatsMetricCatches')}
                  >
                    {(['catches', 'weight'] as const).map((item) => {
                      const active = metric === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setMetric(item)}
                          aria-pressed={active}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'text-[var(--ink-2)] hover:text-[var(--accent)]'
                          }`}
                        >
                          {item === 'catches' ? t('catchStatsMetricCatches') : t('catchStatsMetricWeight')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="scrollbar-hidden -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1"
                  role="group"
                  aria-label={t('catchStatsMonthly')}
                >
                  {stats.years.map((item) => {
                    const active = selectedYear === item.year;
                    return (
                      <button
                        key={item.year}
                        type="button"
                        onClick={() => setSelectedYear(item.year)}
                        aria-pressed={active}
                        className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                        }`}
                      >
                        {item.year}
                      </button>
                    );
                  })}
                </div>

                {metric === 'weight' && maxMonthly <= 0 ? (
                  <p className="mt-4 flex h-44 items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] px-4 text-center text-sm text-[var(--muted)] sm:h-52">
                    {t('catchStatsNoWeights')}
                  </p>
                ) : (
                  <div
                    className="mt-4 flex h-48 items-stretch gap-1 pt-5 sm:h-56 sm:gap-2"
                    role="img"
                    aria-label={`${t('catchStatsChartAria')}: ${selectedYear}, ${
                      metric === 'weight' ? t('catchStatsMetricWeight') : t('catchStatsMetricCatches')
                    }`}
                  >
                    {monthly.map((bucket) => {
                      const value = metricValue(bucket);
                      const height = maxMonthly > 0 ? (value / maxMonthly) * 100 : 0;
                      const valueText = metricText(bucket);
                      const fullMonth = monthLabel(bucket.month, language, 'short');
                      return (
                        <div key={bucket.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                          <div className="relative flex w-full flex-1 items-end justify-center">
                            <div
                              className={`relative w-full max-w-6 rounded-t-md transition-[height] duration-300 ${
                                value > 0 ? 'bg-[var(--accent)]' : 'bg-transparent'
                              }`}
                              style={{ height: value > 0 ? `${Math.max(4, height)}%` : '0%' }}
                              title={`${fullMonth}: ${valueText}${unitLabel ? ` ${unitLabel}` : ''}`}
                            >
                              {value > 0 && (
                                <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-bold text-[var(--ink-2)]">
                                  {valueText}
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`block w-full truncate text-center text-[9px] uppercase sm:text-[10px] ${
                              value > 0 ? 'font-bold text-[var(--ink-2)]' : 'text-[var(--muted)]'
                            }`}
                          >
                            <span className="sm:hidden">{monthLabel(bucket.month, language, 'narrow')}</span>
                            <span className="hidden sm:inline">{fullMonth}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {t('catchStatsYearly')}
                </h2>
                <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t('catchStatsYearlyText')}</p>
                {metric === 'weight' && maxYearly <= 0 ? (
                  <p className="mt-4 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-6 text-center text-sm text-[var(--muted)]">
                    {t('catchStatsNoWeights')}
                  </p>
                ) : (
                  <div className="mt-4 grid gap-3">
                    {[...stats.years].reverse().map((item) => {
                      const value = metricValue(item);
                      const width = maxYearly > 0 ? Math.max(4, (value / maxYearly) * 100) : 0;
                      return (
                        <div
                          key={item.year}
                          className="flex items-center gap-2.5 sm:gap-3"
                          title={`${item.year}: ${formatNumber(item.catches, language, 0)} · ${weightValue(item.weight, 1)}`}
                        >
                          <span className="w-10 shrink-0 text-xs font-bold tabular-nums text-[var(--ink)]">{item.year}</span>
                          <div className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
                            <div
                              className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                              style={{ width: `${width}%` }}
                            />
                          </div>
                          <span className="w-[104px] shrink-0 text-right text-[10.5px] font-semibold tabular-nums text-[var(--ink-2)] sm:w-32 sm:text-[11px]">
                            {formatNumber(item.catches, language, 0)} · {weightValue(item.weight, 1)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            <div className="grid min-w-0 gap-5">
              <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {t('catchStatsBySpecies')}
                </h2>
                <div className="mt-4 grid gap-3.5">
                  {stats.bySpecies.map((item) => {
                    const fishId = item.fishId;
                    const label = fishId ? getFishName(fishId, language) : t('catchStatsUnknownFish');
                    const width = maxSpecies > 0 ? Math.max(4, (item.catches / maxSpecies) * 100) : 0;
                    return (
                      <div key={fishId ?? 'unknown'}>
                        <div className="flex items-center justify-between gap-2">
                          {fishId ? (
                            <button
                              type="button"
                              onClick={() => onOpenFishGuide(fishId)}
                              className="min-w-0 truncate text-left text-sm font-bold text-[var(--ink)] transition hover:text-[var(--accent)]"
                            >
                              {label}
                            </button>
                          ) : (
                            <span className="min-w-0 truncate text-sm font-bold text-[var(--muted)]">{label}</span>
                          )}
                          <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[var(--muted)]">
                            {formatNumber(item.catches, language, 0)} · {weightValue(item.weight, 1)}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                          <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${width}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {t('catchStatsByWaters')}
                </h2>
                <div className="mt-4 grid gap-3.5">
                  {stats.byWater.slice(0, 5).map((item) => {
                    const name = waterById.get(item.waterId)?.name ?? item.waterId;
                    const width = maxWater > 0 ? Math.max(4, (item.catches / maxWater) * 100) : 0;
                    return (
                      <div key={item.waterId}>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenWater(item.waterId)}
                            className="min-w-0 truncate text-left text-sm font-bold text-[var(--ink)] transition hover:text-[var(--accent)]"
                          >
                            {name}
                          </button>
                          <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[var(--muted)]">
                            {formatNumber(item.catches, language, 0)} · {weightValue(item.weight, 1)}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                          <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${width}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenRecords}
                    className={`${ghostButtonClass} w-full px-4 py-2.5 text-xs`}
                  >
                    <Trophy size={14} className="text-[var(--accent)]" /> {t('catchStatsOpenRecords')}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenDiary}
                    className={`${ghostButtonClass} w-full px-4 py-2.5 text-xs`}
                  >
                    <NotebookPen size={14} className="text-[var(--accent)]" /> {t('catchStatsOpenDiary')}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </section>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
