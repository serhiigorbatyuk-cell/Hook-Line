import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Fish as FishIcon,
  Info,
  Lightbulb,
  Sparkles,
  Target,
  Worm,
  Wrench,
} from 'lucide-react';
import { fishIds, getFishName } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { pickLocalized } from '@/data/localize';
import {
  baitFishTips,
  baitSeasonLabelKeys,
  baitSeasonTips,
  baitSeasons,
  getBaitRecommendations,
  seasonForMonth,
} from '@/data/baitPicker';
import type { BaitSeason } from '@/data/baitPicker';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { ToolView } from '@/lib/ui';
import { ghostButtonClass, useLanguage } from '@/lib/ui';

type BaitPickerPageProps = {
  initialFishId?: FishId;
  onNavigateTool: (view: ToolView | 'tools') => void;
  onOpenRig: (fishId: FishId) => void;
  onOpenLurePicker: () => void;
  onOpenGuide: (fishId: FishId) => void;
};

export function BaitPickerPage({
  initialFishId,
  onNavigateTool,
  onOpenRig,
  onOpenLurePicker,
  onOpenGuide,
}: BaitPickerPageProps) {
  const { t, language } = useLanguage();
  const [fishId, setFishId] = useState<FishId>(initialFishId ?? 'pike');
  const [season, setSeason] = useState<BaitSeason>(() => seasonForMonth(new Date().getMonth()));

  const recommendations = useMemo(() => getBaitRecommendations(fishId, season), [fishId, season]);
  const [best, ...rest] = recommendations;
  const fishTip = baitFishTips[fishId];
  const seasonTip = baitSeasonTips[season];

  const rankLabel = (index: number) =>
    index === 0 ? t('baitPickerBest') : index === 1 ? t('baitPickerGood') : t('baitPickerAlso');

  const kindLabel = (kind: 'natural' | 'lure') =>
    kind === 'lure' ? t('baitPickerLure') : t('baitPickerNatural');

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('baitPickerNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('baitPickerTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('baitPickerText')}</p>
      </div>

      <ToolSwitcher current="bait-picker" onNavigate={onNavigateTool} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <div className="grid gap-4 lg:sticky lg:top-24">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              <FishIcon size={17} className="text-[var(--accent)]" />
              {t('baitPickerFish')}
            </h2>
            <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label={t('baitPickerFish')}>
              {fishIds.map((id) => {
                const active = fishId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFishId(id)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-2 text-xs font-bold transition sm:text-[13px] ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_0_24px_-8px_var(--glow)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {getFishName(id, language)}
                  </button>
                );
              })}
            </div>

            <h2 className="mt-6 flex items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              <Sparkles size={17} className="text-[var(--accent)]" />
              {t('baitPickerSeason')}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={t('baitPickerSeason')}>
              {baitSeasons.map((item) => {
                const active = season === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSeason(item)}
                    aria-pressed={active}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition sm:text-[13px] ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft-2)] text-[var(--accent)] shadow-[0_0_24px_-10px_var(--glow)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {t(baitSeasonLabelKeys[item])}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-5">
            <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              <Target size={14} /> {t('baitPickerFishTip')}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">{pickLocalized(fishTip, language)}</p>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
              <Lightbulb size={14} className="text-[var(--accent)]" /> {t('baitPickerSeasonTip')}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">{pickLocalized(seasonTip, language)}</p>
          </section>
        </div>

        <div className="grid gap-4">
          {best && (
            <article className="relative overflow-hidden rounded-3xl border border-[var(--accent-border)] bg-[var(--surface)] p-5 shadow-[0_24px_52px_-30px_var(--glow)] sm:p-6">
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--accent-soft)] blur-3xl" />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent)] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--accent-ink)]">
                    <Sparkles size={12} /> {rankLabel(0)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
                    {best.bait.kind === 'lure' ? <FishIcon size={12} /> : <Worm size={12} />}
                    {kindLabel(best.bait.kind)}
                  </span>
                </div>
                <h2 className="relative mt-3.5 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                  {pickLocalized(best.bait.name, language)}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-2)] sm:text-[15px] sm:leading-7">
                  {pickLocalized(best.note, language)}
                </p>
                <p className="mt-4 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  {t('baitPickerHow')}
                </p>
              </div>
            </article>
          )}

          {rest.length > 0 && (
            <section aria-label={t('baitPickerAlso')}>
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                {t('baitPickerAlso')}
              </h2>
              <div className="mt-3 grid gap-3">
                {rest.map((recommendation, index) => (
                  <article
                    key={recommendation.bait.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex min-w-0 items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                        {recommendation.bait.kind === 'lure' ? (
                          <FishIcon size={16} className="shrink-0 text-[var(--accent)]" />
                        ) : (
                          <Worm size={16} className="shrink-0 text-[var(--accent)]" />
                        )}
                        <span className="min-w-0">{pickLocalized(recommendation.bait.name, language)}</span>
                      </h3>
                      <span className="inline-flex shrink-0 items-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                        {rankLabel(index + 1)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                      {kindLabel(recommendation.bait.kind)}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">
                      {pickLocalized(recommendation.note, language)}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenRig(fishId)}
                className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
              >
                <Wrench size={14} className="text-[var(--accent)]" /> {t('baitPickerOpenRig')}
              </button>
              <button
                type="button"
                onClick={onOpenLurePicker}
                className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
              >
                {t('baitPickerOpenLure')} <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => onOpenGuide(fishId)}
                className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
              >
                {t('baitPickerOpenGuide')} <ArrowRight size={14} />
              </button>
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
              <Info size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              {t('baitPickerHint')}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
