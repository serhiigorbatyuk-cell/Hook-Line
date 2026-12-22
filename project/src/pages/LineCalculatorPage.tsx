import { useMemo, useState } from 'react';
import { Check, CircleCheck, Copy, Info, Lightbulb, Ruler, Sparkles } from 'lucide-react';
import {
  calculateLine,
  defaultLineValues,
  linePresets,
  type LineCalculatorPreset,
  type LineCalculatorValues,
} from '@/data/lineCalculator';
import type { TranslationKey } from '@/data/translations';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import { fieldLabelClass, ghostButtonClass, inputClass, useLanguage } from '@/lib/ui';
import { formatNumber } from '@/lib/format';

type LineCalculatorPageProps = {
  onNavigateTool: (view: 'tools' | 'line-calculator' | 'groundbait-calculator' | 'bait-picker' | 'packing-list') => void;
};

type FieldKey = keyof LineCalculatorValues;

type FieldConfig = {
  key: FieldKey;
  labelKey: TranslationKey;
  min: number;
  max: number;
  step: number;
  integer?: boolean;
};

type FormState = Record<FieldKey, string>;

const fields: FieldConfig[] = [
  { key: 'rodLength', labelKey: 'lineCalcRod', min: 0.3, max: 10, step: 0.1 },
  { key: 'distance', labelKey: 'lineCalcDistance', min: 0, max: 300, step: 1 },
  { key: 'fishRun', labelKey: 'lineCalcRun', min: 0, max: 150, step: 1 },
  { key: 'spareRigs', labelKey: 'lineCalcSpareRigs', min: 0, max: 20, step: 1, integer: true },
  { key: 'rigLength', labelKey: 'lineCalcRigLength', min: 0.2, max: 5, step: 0.1 },
  { key: 'wastePercent', labelKey: 'lineCalcWaste', min: 0, max: 50, step: 1 },
  { key: 'onSpool', labelKey: 'lineCalcOnSpool', min: 0, max: 2000, step: 1 },
];

function formFromValues(values: LineCalculatorValues): FormState {
  return {
    rodLength: String(values.rodLength),
    distance: String(values.distance),
    fishRun: String(values.fishRun),
    spareRigs: String(values.spareRigs),
    rigLength: String(values.rigLength),
    wastePercent: String(values.wastePercent),
    onSpool: String(values.onSpool),
  };
}

function parseField(raw: string, config: FieldConfig): number {
  const parsed = Number.parseFloat(raw.replace(',', '.').trim());
  const fallback = defaultLineValues[config.key];
  const value = Number.isFinite(parsed) ? parsed : fallback;
  const clamped = Math.min(config.max, Math.max(config.min, value));
  return config.integer ? Math.round(clamped) : clamped;
}

export function LineCalculatorPage({ onNavigateTool }: LineCalculatorPageProps) {
  const { t, language } = useLanguage();
  const [form, setForm] = useState<FormState>(() => formFromValues(defaultLineValues));
  const [copied, setCopied] = useState(false);

  const values = useMemo(() => {
    const next = {} as LineCalculatorValues;
    fields.forEach((field) => {
      next[field.key] = parseField(form[field.key], field);
    });
    return next;
  }, [form]);

  const calculation = useMemo(() => calculateLine(values), [values]);

  const isPresetActive = (preset: LineCalculatorPreset) =>
    fields.every((field) => {
      const expected = field.integer ? Math.round(preset.values[field.key]) : preset.values[field.key];
      return Math.abs(values[field.key] - expected) < 0.001;
    });

  const updateField = (key: FieldKey, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setCopied(false);
  };

  const applyPreset = (preset: LineCalculatorPreset) => {
    setForm(formFromValues(preset.values));
    setCopied(false);
  };

  const resetAll = () => {
    setForm(formFromValues(defaultLineValues));
    setCopied(false);
  };

  const workingShare = (calculation.working / calculation.total) * 100;
  const wasteShare = (calculation.waste / calculation.total) * 100;
  const rigsShare = (calculation.rigs / calculation.total) * 100;

  const copyResult = () => {
    const text = [
      `${t('lineCalcResult')}: ${formatNumber(calculation.total, language, 1)} ${t('lineCalcM')}`,
      `${t('lineCalcBreakdown')}: ${formatNumber(calculation.working, language, 1)} + ${formatNumber(calculation.waste, language, 1)} + ${formatNumber(calculation.rigs, language, 1)} ${t('lineCalcM')}`,
      `${t('lineCalcBuy')}: ${formatNumber(calculation.toBuy, language)} ${t('lineCalcM')}`,
      calculation.toBuy > 0
        ? `${t('lineCalcSpool')}: ${formatNumber(calculation.recommendedSpool, language)} ${t('lineCalcM')}`
        : t('lineCalcEnough'),
    ].join('\n');
    navigator.clipboard
      ?.writeText(text)
      .then(() => setCopied(true))
      .catch(() => {});
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('lineCalcNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('lineCalcTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('lineCalcText')}</p>
      </div>

      <ToolSwitcher current="line-calculator" onNavigate={onNavigateTool} />

      <section className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Sparkles size={17} className="text-[var(--accent)]" />
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
            {t('lineCalcPresets')}
          </h2>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--ink-2)]">{t('lineCalcPresetsHint')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {linePresets.map((preset) => {
            const active = isPresetActive(preset);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                aria-pressed={active}
                className={`rounded-full border px-3.5 py-2 text-xs font-bold transition sm:text-[13px] ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_0_24px_-8px_var(--glow)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                }`}
              >
                {preset.name[language] ?? preset.name.en}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Ruler size={17} className="text-[var(--accent)]" />
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
              {t('lineCalcNav')}
            </h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.key}>
                <label htmlFor={`line-${field.key}`} className={fieldLabelClass}>
                  {t(field.labelKey)}
                </label>
                <input
                  id={`line-${field.key}`}
                  type="number"
                  inputMode="decimal"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={form[field.key]}
                  onChange={(event) => updateField(field.key, event.target.value)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button type="button" onClick={resetAll} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
              {t('lineCalcReset')}
            </button>
            <button type="button" onClick={copyResult} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
              {copied ? <Check size={14} className="text-[var(--accent)]" /> : <Copy size={14} />}
              {copied ? t('lineCalcCopied') : t('lineCalcCopy')}
            </button>
          </div>
        </section>

        <div className="grid gap-4 lg:sticky lg:top-24">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <p className="eyebrow">{t('lineCalcResult')}</p>
            <p className="mt-2 font-display text-4xl font-bold tracking-[-0.04em] text-[var(--accent)] sm:text-5xl">
              {formatNumber(calculation.total, language, 1)}{' '}
              <span className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">{t('lineCalcM')}</span>
            </p>
            <p className="mt-1.5 text-xs font-semibold text-[var(--muted)]">{t('lineCalcTotal')}</p>

            <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
              <span style={{ width: `${workingShare}%` }} className="bg-[var(--accent)]" />
              <span style={{ width: `${wasteShare}%` }} className="bg-[var(--ink-2)]" />
              <span style={{ width: `${rigsShare}%` }} className="bg-[var(--accent-border)]" />
            </div>

            <dl className="mt-4 grid gap-2.5">
              <div className="flex items-baseline justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3">
                <dt className="min-w-0">
                  <span className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                    {t('lineCalcWorking')}
                  </span>
                  <span className="mt-0.5 block pl-4 text-[11px] text-[var(--muted)]">{t('lineCalcWorkingHint')}</span>
                </dt>
                <dd className="shrink-0 text-sm font-bold text-[var(--ink)]">
                  {formatNumber(calculation.working, language, 1)} {t('lineCalcM')}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3">
                <dt className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--ink-2)]" />
                  {t('lineCalcWasteRow')}
                </dt>
                <dd className="shrink-0 text-sm font-bold text-[var(--ink)]">
                  {formatNumber(calculation.waste, language, 1)} {t('lineCalcM')}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3">
                <dt className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-border)]" />
                  {t('lineCalcRigsRow')}
                </dt>
                <dd className="shrink-0 text-sm font-bold text-[var(--ink)]">
                  {formatNumber(calculation.rigs, language, 1)} {t('lineCalcM')}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                    {t('lineCalcBuy')}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                    {formatNumber(calculation.toBuy, language)} {t('lineCalcM')}
                  </p>
                </div>
                {calculation.toBuy > 0 ? (
                  <span className="rounded-full border border-[var(--accent-border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--accent)]">
                    {t('lineCalcSpool')}: {formatNumber(calculation.recommendedSpool, language)} {t('lineCalcM')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                    <CircleCheck size={15} /> {t('lineCalcEnough')}
                  </span>
                )}
              </div>
              {calculation.toBuy > 0 ? (
                <p className="mt-2 text-xs leading-5 text-[var(--ink-2)]">{t('lineCalcSpoolNote')}</p>
              ) : (
                <p className="mt-2 text-xs leading-5 text-[var(--ink-2)]">
                  {t('lineCalcLeftover')}: {formatNumber(calculation.leftover, language, 1)} {t('lineCalcM')}
                </p>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
              <Info size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              {t('lineCalcHint')}
            </p>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-start gap-2.5">
              <Lightbulb size={17} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              <p className="text-sm leading-6 text-[var(--ink-2)]">{t('lineCalcTip')}</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
