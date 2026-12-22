import { useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Fish as FishIcon,
  Lightbulb,
  MoonStar,
} from 'lucide-react';
import { fishIds, getFishName } from '@/data/fishing';
import {
  biteLevelLabelKey,
  biteTipKey,
  dayPartLabelKeys,
  getBiteDay,
  getBiteMonth,
  moonPhaseLabelKeys,
  toIsoDate,
} from '@/data/biteCalendar';
import type { BiteDay, BiteLevel, FishSelection } from '@/data/biteCalendar';
import type { FishId } from '@/data/fishing';
import { fieldLabelClass, ghostButtonClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { localeFor } from '@/lib/format';
import type { LanguageCode } from '@/data/translations';

type BiteCalendarPageProps = {
  onPlanTrip: (date: string) => void;
  onForecast: () => void;
  onOpenFishGuide: (fishId: FishId) => void;
};

const levelChipClass: Record<BiteLevel, string> = {
  low: 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]',
  medium: 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]',
  good: 'border-[var(--accent-border)] bg-[var(--accent-soft-2)] text-[var(--accent)]',
  excellent: 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]',
};

const levelTextClass: Record<BiteLevel, string> = {
  low: 'text-[var(--muted)]',
  medium: 'text-[var(--ink)]',
  good: 'text-[var(--accent)]',
  excellent: 'text-[var(--accent)]',
};

const levelBarClass: Record<BiteLevel, string> = {
  low: 'bg-[var(--muted)]',
  medium: 'bg-[var(--ink-2)]',
  good: 'bg-[var(--accent)]',
  excellent: 'bg-[var(--accent)]',
};

const legendLevels: BiteLevel[] = ['low', 'medium', 'good', 'excellent'];

function dayCellClass(day: BiteDay, selected: boolean): string {
  const base =
    day.level === 'excellent'
      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
      : day.level === 'good'
        ? 'border-[var(--accent-border)] bg-[var(--accent-soft-2)] text-[var(--accent)]'
        : day.level === 'medium'
          ? 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]'
          : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]';
  const ring = selected ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface)]' : 'hover:border-[var(--accent-border)]';
  return `${base} ${ring}`;
}

function monthLabel(year: number, month: number, language: LanguageCode): string {
  try {
    return new Date(year, month, 1).toLocaleDateString(localeFor(language), { month: 'long', year: 'numeric' });
  } catch {
    return `${month + 1}.${year}`;
  }
}

function formatLongDate(iso: string, language: LanguageCode): string {
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  try {
    return parsed.toLocaleDateString(localeFor(language), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function weekdayLabels(language: LanguageCode): string[] {
  const labels: string[] = [];
  for (let index = 0; index < 7; index += 1) {
    const date = new Date(2024, 0, 1 + index);
    try {
      labels.push(date.toLocaleDateString(localeFor(language), { weekday: 'short' }));
    } catch {
      labels.push(String(index + 1));
    }
  }
  return labels;
}

export function BiteCalendarPage({ onPlanTrip, onForecast, onOpenFishGuide }: BiteCalendarPageProps) {
  const { t, language } = useLanguage();
  const today = toIsoDate(new Date());
  const todayDate = new Date(`${today}T12:00:00`);

  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);
  const [selection, setSelection] = useState<FishSelection>('all');

  const monthDays = useMemo(() => getBiteMonth(viewYear, viewMonth, selection), [viewYear, viewMonth, selection]);
  const dayByIso = useMemo(() => new Map(monthDays.map((day) => [day.date, day])), [monthDays]);
  const selectedDay = useMemo(() => getBiteDay(selectedDate, selection), [selectedDate, selection]);
  const weekdays = useMemo(() => weekdayLabels(language), [language]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number } | null> = [];
    for (let index = 0; index < offset; index += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ iso: toIsoDate(new Date(viewYear, viewMonth, day)), day });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goToMonth = (year: number, month: number, nextSelected?: string) => {
    const normalized = new Date(year, month, 1);
    const targetYear = normalized.getFullYear();
    const targetMonth = normalized.getMonth();
    setViewYear(targetYear);
    setViewMonth(targetMonth);
    if (nextSelected) {
      setSelectedDate(nextSelected);
      return;
    }
    const prefix = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}`;
    if (!selectedDate.startsWith(prefix)) {
      setSelectedDate(toIsoDate(new Date(targetYear, targetMonth, 1)));
    }
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    goToMonth(next.getFullYear(), next.getMonth());
  };

  const goToToday = () => {
    goToMonth(todayDate.getFullYear(), todayDate.getMonth(), today);
  };

  const levelLabel = t(biteLevelLabelKey(selectedDay.level));

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="eyebrow">{t('biteCalendarNav')}</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
            {t('biteCalendarTitle')}
          </h1>
          <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('biteCalendarText')}</p>
        </div>
        <button type="button" onClick={onForecast} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
          <Activity size={15} className="text-[var(--accent)]" /> {t('biteCalendarOpenForecast')}
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        {/* Month heatmap */}
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <MoonStar size={13} className="text-[var(--accent)]" />
                {t('biteCalendarTitle')}
              </p>
              <h2 className="mt-1.5 font-display text-xl font-bold capitalize tracking-[-0.02em] text-[var(--ink)] sm:text-2xl">
                {monthLabel(viewYear, viewMonth, language)}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label={t('tripCalendarPrevMonth')}
                title={t('tripCalendarPrevMonth')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={goToToday}
                className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                {t('tripCalendarToday')}
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label={t('tripCalendarNextMonth')}
                title={t('tripCalendarNextMonth')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="bite-fish" className={fieldLabelClass}>
              {t('biteCalendarFish')}
            </label>
            <div className="relative max-w-xs">
              <FishIcon
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--accent)]"
              />
              <select
                id="bite-fish"
                value={selection}
                onChange={(event) => setSelection(event.target.value as FishSelection)}
                className="h-11 w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--field)] pl-10 pr-9 text-sm font-bold text-[var(--ink)] outline-none transition hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)]"
              >
                <option value="all">{t('biteCalendarAllFish')}</option>
                {fishIds.map((id) => (
                  <option key={id} value={id}>
                    {getFishName(id, language)}
                  </option>
                ))}
              </select>
              <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                ▾
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1 sm:gap-1.5">
            {weekdays.map((label, index) => (
              <div
                key={index}
                className="pb-1 text-center text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--muted)] sm:text-[11px]"
              >
                {label}
              </div>
            ))}
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <span key={`empty-${index}`} aria-hidden="true" className="min-h-[46px] sm:min-h-[62px]" />;
              }
              const day = dayByIso.get(cell.iso);
              if (!day) return null;
              const selected = cell.iso === selectedDate;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  aria-pressed={selected}
                  aria-label={`${formatLongDate(cell.iso, language)}: ${day.score}/10, ${t(biteLevelLabelKey(day.level))}`}
                  className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl border py-1 transition sm:min-h-[62px] ${dayCellClass(day, selected)}`}
                >
                  <span className="text-[10px] font-bold leading-none opacity-70 sm:text-[11px]">{cell.day}</span>
                  <span className="font-display text-sm font-bold leading-none sm:text-lg">{day.score}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 border-t border-[var(--border)] pt-4">
            <p className="text-[11px] font-semibold text-[var(--muted)]">{t('biteCalendarLegend')}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {legendLevels.map((level) => (
                <span
                  key={level}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${levelChipClass[level]}`}
                >
                  {t(biteLevelLabelKey(level))}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Selected day details */}
        <div className="lg:sticky lg:top-24">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <p className="eyebrow flex items-center gap-2">
              <CalendarDays size={13} className="text-[var(--accent)]" />
              {t('biteCalendarSelectedDay')}
            </p>
            <h2 className="mt-2 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
              {formatLongDate(selectedDay.date, language)}
            </h2>

            <div className="mt-5 flex flex-wrap items-center gap-5">
              <div className="flex items-baseline gap-1">
                <span className={`font-display text-5xl font-bold leading-none ${levelTextClass[selectedDay.level]}`}>
                  {selectedDay.score}
                </span>
                <span className="text-sm font-bold text-[var(--muted)]">/10</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className={`font-display text-lg font-bold tracking-[-0.02em] ${levelTextClass[selectedDay.level]}`}>
                  {levelLabel}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                  <Activity size={12} className="text-[var(--accent)]" />
                  {t('activity')}
                </p>
                <div className="mt-2 flex gap-0.5" aria-hidden="true">
                  {Array.from({ length: 10 }, (_, bar) => (
                    <span
                      key={bar}
                      className={`h-1.5 flex-1 rounded-full ${
                        bar < selectedDay.score ? levelBarClass[selectedDay.level] : 'bg-[var(--surface-3)]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  <MoonStar size={13} className="text-[var(--accent)]" />
                  {t('biteCalendarMoon')}
                </p>
                <p className="mt-2 font-display text-base font-bold text-[var(--ink)]">
                  {t(moonPhaseLabelKeys[selectedDay.moon.phaseIndex])}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--ink-2)]">
                  {t('biteCalendarIllumination')}: {selectedDay.moon.illumination}%
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  <Clock size={13} className="text-[var(--accent)]" />
                  {t('biteCalendarBestTime')}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedDay.bestParts.map((part) => (
                    <span
                      key={part}
                      className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]"
                    >
                      {t(dayPartLabelKeys[part])}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--border)] pt-5">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[var(--ink)]">
                <FishIcon size={16} className="text-[var(--accent)]" />
                {t('biteCalendarTopFish')}
              </h3>
              <div className="mt-3 grid gap-2">
                {selectedDay.topFish.slice(0, 4).map((item) => (
                  <button
                    key={item.fishId}
                    type="button"
                    onClick={() => onOpenFishGuide(item.fishId)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                      selection === item.fishId
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft-2)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent-border)]'
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--ink)]">
                      {getFishName(item.fishId, language)}
                    </span>
                    <span className="flex w-24 shrink-0 items-center gap-2">
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-3)]">
                        <span
                          className="block h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${item.score * 10}%` }}
                        />
                      </span>
                      <span className="w-8 text-right text-xs font-bold text-[var(--accent)]">{item.score}/10</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  {t('biteCalendarTip')}
                </p>
                <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t(biteTipKey(selectedDay.level))}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onPlanTrip(selectedDay.date)}
                className={`${primaryButtonClass} flex-1 px-5 py-3 text-xs`}
              >
                <CalendarDays size={15} /> {t('biteCalendarPlanTrip')}
              </button>
              <button type="button" onClick={onForecast} className={`${ghostButtonClass} px-4 py-3 text-xs`}>
                <Activity size={15} className="text-[var(--accent)]" /> {t('biteCalendarOpenForecast')}
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
