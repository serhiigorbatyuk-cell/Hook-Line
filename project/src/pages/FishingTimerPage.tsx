import { useEffect, useState } from 'react';
import {
  Backpack,
  Check,
  Clock,
  Info,
  Lightbulb,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { TranslationKey } from '@/data/translations';
import {
  elapsedMs,
  formatElapsed,
  loadTimerState,
  normalizePlannedMinutes,
  pauseTimer,
  resetTimer,
  saveTimerState,
  setTimerPlannedMinutes,
  startTimer,
  timerPresets,
} from '@/data/fishingTimer';
import type { FishingTimerState } from '@/data/fishingTimer';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { ToolView } from '@/lib/ui';
import { fieldLabelClass, ghostButtonClass, inputClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { localeFor } from '@/lib/format';

type FishingTimerPageProps = {
  onNavigateTool: (view: ToolView | 'tools') => void;
  onOpenDiary: () => void;
};

function plannedLabel(minutes: number, t: (key: TranslationKey) => string): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} ${t('groundbaitHourShort')}`);
  if (mins > 0) parts.push(`${mins} ${t('fishingTimerMinutesShort')}`);
  return parts.join(' ');
}

const RING_RADIUS = 88;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function FishingTimerPage({ onNavigateTool, onOpenDiary }: FishingTimerPageProps) {
  const { t, language } = useLanguage();
  const [timer, setTimer] = useState<FishingTimerState>(() => loadTimerState());
  const [now, setNow] = useState(() => Date.now());
  const [plannedDraft, setPlannedDraft] = useState(() => String(timer.plannedMinutes));

  useEffect(() => {
    saveTimerState(timer);
  }, [timer]);

  useEffect(() => {
    if (!timer.running) return;
    setNow(Date.now());
    const intervalId = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(intervalId);
  }, [timer.running]);

  const elapsed = elapsedMs(timer, now);
  const plannedMs = timer.plannedMinutes * 60_000;
  const progress = plannedMs > 0 ? Math.min(1, elapsed / plannedMs) : 0;
  const percent = Math.round(progress * 100);
  const remaining = Math.max(0, plannedMs - elapsed);
  const overBy = Math.max(0, elapsed - plannedMs);
  const done = elapsed >= plannedMs;
  const formattedElapsed = formatElapsed(elapsed);
  const formattedRemaining = formatElapsed(remaining);
  const formattedOver = formatElapsed(overBy);
  const ringOffset = RING_CIRCUMFERENCE * (1 - progress);

  let finishTime = '';
  try {
    finishTime = new Date(now + Math.max(0, plannedMs - elapsed)).toLocaleTimeString(localeFor(language), {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    finishTime = new Date(now + Math.max(0, plannedMs - elapsed)).toTimeString().slice(0, 5);
  }

  const statusLabel = timer.running
    ? t('fishingTimerRunning')
    : elapsed > 0
      ? t('fishingTimerPaused')
      : t('fishingTimerIdle');

  const handleStart = () => {
    const current = Date.now();
    setNow(current);
    setTimer((previous) => startTimer(previous, current));
  };

  const handlePause = () => {
    const current = Date.now();
    setNow(current);
    setTimer((previous) => pauseTimer(previous, current));
  };

  const handleReset = () => {
    setNow(Date.now());
    setTimer((previous) => resetTimer(previous));
  };

  const applyPlanned = () => {
    const trimmed = plannedDraft.trim();
    if (!trimmed) {
      setPlannedDraft(String(timer.plannedMinutes));
      return;
    }
    const parsed = Number(trimmed.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setPlannedDraft(String(timer.plannedMinutes));
      return;
    }
    const minutes = normalizePlannedMinutes(parsed);
    setPlannedDraft(String(minutes));
    setTimer((previous) => setTimerPlannedMinutes(previous, minutes));
  };

  const choosePlanned = (minutes: number) => {
    setPlannedDraft(String(minutes));
    setTimer((previous) => setTimerPlannedMinutes(previous, minutes));
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('fishingTimerNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('fishingTimerTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('fishingTimerText')}</p>
      </div>

      <ToolSwitcher current="fishing-timer" onNavigate={onNavigateTool} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-start">
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
          <div className="flex justify-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] ${
                timer.running
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  timer.running ? 'animate-pulse bg-[var(--accent)]' : 'bg-[var(--muted)]'
                }`}
              />
              {statusLabel}
            </span>
          </div>

          <div
            className="relative mx-auto mt-5 h-60 w-60 sm:h-72 sm:w-72"
            role="timer"
            aria-label={`${t('fishingTimerElapsed')}: ${formattedElapsed}`}
          >
            <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
              <circle
                cx="100"
                cy="100"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--surface-3)"
                strokeWidth="10"
              />
              <circle
                cx="100"
                cy="100"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 100 100)"
                style={{ transition: 'stroke-dashoffset 0.3s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
                {t('fishingTimerElapsed')}
              </p>
              <p className="mt-1.5 font-display text-[38px] font-bold leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums sm:text-[46px]">
                {formattedElapsed}
              </p>
              <p className="mt-2 text-xs font-bold text-[var(--accent)]">
                {percent}% · {plannedLabel(timer.plannedMinutes, t)}
              </p>
            </div>
          </div>

          <div className="mx-auto mt-6 grid max-w-xl gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                <Clock size={13} className="text-[var(--accent)]" />
                {done ? t('fishingTimerOverBy') : t('fishingTimerRemaining')}
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[var(--ink)]">
                {done ? formattedOver : formattedRemaining}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                <Check size={13} className="text-[var(--accent)]" />
                {t('fishingTimerFinish')}
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[var(--ink)]">
                {done ? '—' : finishTime}
              </p>
            </div>
          </div>

          {done && (
            <p
              role="status"
              className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-2 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 text-center text-xs font-bold text-[var(--accent)]"
            >
              <Check size={15} className="shrink-0" /> {t('fishingTimerOver')}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {timer.running ? (
              <button type="button" onClick={handlePause} className={`${primaryButtonClass} px-6 py-3 text-xs`}>
                <Pause size={15} /> {t('fishingTimerPause')}
              </button>
            ) : (
              <button type="button" onClick={handleStart} className={`${primaryButtonClass} px-6 py-3 text-xs`}>
                <Play size={15} /> {elapsed > 0 ? t('fishingTimerResume') : t('fishingTimerStart')}
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              disabled={elapsed === 0 && !timer.running}
              className={`${ghostButtonClass} px-5 py-3 text-xs disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <RotateCcw size={15} /> {t('fishingTimerReset')}
            </button>
          </div>
        </section>

        <div className="grid gap-4">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              {t('fishingTimerPlanned')}
            </h2>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{t('fishingTimerPlannedHint')}</p>

            <p className="mt-4 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
              {t('fishingTimerPresets')}
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2" role="group" aria-label={t('fishingTimerPresets')}>
              {timerPresets.map((minutes) => {
                const active = timer.plannedMinutes === minutes;
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => choosePlanned(minutes)}
                    aria-pressed={active}
                    className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold transition ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft-2)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {plannedLabel(minutes, t)}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <label htmlFor="timer-planned" className={fieldLabelClass}>
                {t('fishingTimerCustom')}
              </label>
              <div className="flex gap-2">
                <input
                  id="timer-planned"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1440}
                  step={5}
                  value={plannedDraft}
                  onChange={(event) => setPlannedDraft(event.target.value)}
                  onBlur={applyPlanned}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      applyPlanned();
                    }
                  }}
                  className={`${inputClass} min-w-0 flex-1`}
                />
                <button type="button" onClick={applyPlanned} className={`${ghostButtonClass} shrink-0 px-4 py-2.5 text-xs`}>
                  {t('fishingTimerApply')}
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[var(--accent)]">
              <Lightbulb size={17} /> {t('fishingTimerTipsTitle')}
            </h2>
            <ul className="mt-3 grid gap-2.5">
              {[t('fishingTimerTipOne'), t('fishingTimerTipTwo'), t('fishingTimerTipThree')].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5 text-sm leading-6 text-[var(--ink-2)]">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateTool('packing-list')}
                className={`${ghostButtonClass} w-full px-4 py-2.5 text-xs`}
              >
                <Backpack size={14} className="text-[var(--accent)]" /> {t('fishingTimerOpenPacking')}
              </button>
              <button
                type="button"
                onClick={onOpenDiary}
                className={`${ghostButtonClass} w-full px-4 py-2.5 text-xs`}
              >
                <NotebookPen size={14} className="text-[var(--accent)]" /> {t('fishingTimerOpenDiary')}
              </button>
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
              <Info size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              {t('fishingTimerHint')}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
