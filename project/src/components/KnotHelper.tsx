import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { AcademyStep } from '@/data/academy';
import {
  knotAnimations,
  knotHookEye,
  knotHookPath,
  knotViewBox,
} from '@/data/knotAnimations';
import type { KnotId, KnotLineTone } from '@/data/knotAnimations';
import { pickLocalized } from '@/data/localize';
import { useLanguage } from '@/lib/ui';

type KnotHelperProps = {
  knotId: KnotId;
  steps: AcademyStep[];
};

const STEP_DURATION_MS = 1900;

const toneStroke: Record<KnotLineTone, string> = {
  main: 'var(--accent)',
  loop: 'var(--accent)',
  tag: 'var(--ink-2)',
};

const toneWidth: Record<KnotLineTone, number> = {
  main: 4,
  loop: 3.5,
  tag: 3,
};

/**
 * Interactive, animated knot walkthrough: draws the line for each step,
 * plays through automatically, and lets the user jump between steps.
 */
export function KnotHelper({ knotId, steps }: KnotHelperProps) {
  const { t, language } = useLanguage();
  const shapes = knotAnimations[knotId];
  const total = Math.min(shapes.length, steps.length);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [nonce, setNonce] = useState(0);

  // Reset the player whenever another knot is selected.
  useEffect(() => {
    setStep(0);
    setPlaying(false);
    setFinished(false);
    setNonce((value) => value + 1);
  }, [knotId]);

  // Auto-advance while playing.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step < total - 1) {
        setStep((value) => value + 1);
        setNonce((value) => value + 1);
      } else {
        setPlaying(false);
        setFinished(true);
      }
    }, STEP_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [playing, step, total]);

  const safeStep = Math.min(step, Math.max(0, total - 1));
  const shape = useMemo(() => shapes[safeStep] ?? shapes[0], [shapes, safeStep]);
  const currentStep = steps[safeStep];

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(total - 1, index));
    setPlaying(false);
    setFinished(false);
    setStep(clamped);
    setNonce((value) => value + 1);
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (finished || safeStep >= total - 1) {
      setPlaying(false);
      setFinished(false);
      setStep(0);
      setNonce((value) => value + 1);
      setPlaying(true);
      return;
    }
    setFinished(false);
    setPlaying(true);
  };

  const playLabel = playing ? t('knotPause') : finished ? t('knotReplay') : t('knotPlay');
  const PlayIcon = playing ? Pause : finished ? RotateCcw : Play;
  const progress = total > 0 ? ((safeStep + 1) / total) * 100 : 0;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5">
      <p className="eyebrow flex items-center gap-2">
        <Sparkles size={13} className="text-[var(--accent)]" />
        {t('knotHelperEyebrow')}
      </p>
      <h3 className="mt-2 font-display text-xl font-bold leading-tight tracking-[-0.02em] text-[var(--ink)]">
        {t('knotHelperTitle')}
      </h3>
      <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('knotHelperText')}</p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
        {/* Diagram + controls */}
        <div>
          <div className="relative overflow-hidden rounded-2xl border border-[var(--accent-border)] bg-[var(--field)]">
            <svg
              viewBox={`0 0 ${knotViewBox.width} ${knotViewBox.height}`}
              role="img"
              aria-label={`${currentStep ? pickLocalized(currentStep.title, language) : ''} — ${t('knotStep')} ${safeStep + 1}/${total}`}
              className="block h-auto w-full"
            >
              {/* Water shimmer */}
              <path
                d="M0 188 C40 178 72 198 112 188 C152 178 188 198 228 188 C260 180 290 194 320 186"
                fill="none"
                stroke="var(--border)"
                strokeWidth={1.5}
                strokeDasharray="4 6"
              />

              {/* Hook */}
              {shape.hook !== false && (
                <g>
                  <path
                    d={knotHookPath}
                    fill="none"
                    stroke="var(--muted)"
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={knotHookEye.x}
                    cy={knotHookEye.y}
                    r={knotHookEye.r}
                    fill="none"
                    stroke="var(--muted)"
                    strokeWidth={3.5}
                  />
                </g>
              )}

              {/* Animated line for the current step — key restarts the draw animation */}
              <g key={`${knotId}-${safeStep}-${nonce}`}>
                {shape.lines.map((line, index) => (
                  <path
                    key={index}
                    d={line.d}
                    fill="none"
                    stroke={toneStroke[line.tone]}
                    strokeWidth={toneWidth[line.tone]}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="knot-draw"
                    style={{ animationDelay: `${index * 130}ms` }}
                  />
                ))}
                {shape.tip && (
                  <g
                    className="knot-tip"
                    style={{ transform: `translate(${shape.tip.x}px, ${shape.tip.y}px)` }}
                  >
                    <circle r={8} fill="var(--accent)" opacity={0.22} />
                    <circle r={3.5} fill="var(--accent)" />
                  </g>
                )}
              </g>

              {shape.highlight && (
                <circle
                  key={`ring-${knotId}-${safeStep}`}
                  cx={shape.highlight.x}
                  cy={shape.highlight.y}
                  r={shape.highlight.r}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  className="knot-pulse"
                />
              )}
            </svg>

            <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-[var(--accent-border)] bg-[var(--surface)]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent)]">
              {t('knotStep')} {safeStep + 1}/{total}
            </span>
            {playing && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--surface)]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent)]"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
                {t('knotPlay')}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => goTo(safeStep - 1)}
              disabled={safeStep === 0}
              aria-label={t('knotPrev')}
              title={t('knotPrev')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] hover:shadow-[0_0_22px_var(--glow)]"
            >
              <PlayIcon size={15} />
              {playLabel}
            </button>
            <button
              type="button"
              onClick={() => goTo(safeStep + 1)}
              disabled={safeStep >= total - 1}
              aria-label={t('knotNext')}
              title={t('knotNext')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={safeStep + 1}
            aria-label={t('knotStep')}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Clickable step list */}
        <ol className="grid gap-2">
          {steps.slice(0, total).map((item, index) => {
            const active = index === safeStep;
            return (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-pressed={active}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition duration-200 ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] shadow-[0_16px_36px_-24px_var(--glow)]'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent-border)]'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-display text-xs font-bold ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block text-sm font-bold ${
                        active ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                      }`}
                    >
                      {pickLocalized(item.title, language)}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-[var(--ink-2)]">
                      {pickLocalized(item.text, language)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
