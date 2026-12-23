import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Backpack,
  BarChart3,
  BookOpenCheck,
  CalendarRange,
  Camera,
  Check,
  Clock,
  LayoutGrid,
  Link2,
  ListChecks,
  Lightbulb,
  MoonStar,
  Ruler,
  Search,
  SlidersHorizontal,
  Target,
  Timer,
  Trophy,
  Wheat,
  Workflow,
  Wrench,
  Worm,
  X,
} from 'lucide-react';
import {
  academyCategoryOrder,
  academyDifficultyOrder,
  academyEntries,
  localizedAcademyText,
} from '@/data/academy';
import type { AcademyCategory, AcademyDifficulty, AcademyEntry } from '@/data/academy';
import { getFishName } from '@/data/fishing';
import { isKnotId } from '@/data/knotAnimations';
import { pickLocalized } from '@/data/localize';
import type { TranslationKey } from '@/data/translations';
import { KnotHelper } from '@/components/KnotHelper';
import { ghostButtonClass, useLanguage } from '@/lib/ui';

type AcademyPageProps = {
  onOpenTrips: () => void;
  onOpenBite: () => void;
  onOpenRigBuilder: () => void;
  onOpenLine: () => void;
  onOpenGroundbait: () => void;
  onOpenBaitPicker: () => void;
  onOpenPackingList: () => void;
  onOpenRodPicker: () => void;
  onOpenFishId: () => void;
  onOpenFishingTimer: () => void;
  onOpenCatchStats: () => void;
  onOpenPersonalRecords: () => void;
  onOpenTools: () => void;
};

type DifficultyFilter = 'all' | AcademyDifficulty;

const categoryMeta: Record<AcademyCategory, { labelKey: TranslationKey; icon: typeof Link2 }> = {
  knots: { labelKey: 'academyCatKnots', icon: Link2 },
  rigs: { labelKey: 'academyCatRigs', icon: Workflow },
  techniques: { labelKey: 'academyCatTechniques', icon: Target },
  tutorials: { labelKey: 'academyCatTutorials', icon: BookOpenCheck },
};

const difficultyMeta: Record<AcademyDifficulty, { labelKey: TranslationKey; className: string }> = {
  beginner: {
    labelKey: 'academyBeginner',
    className: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]',
  },
  intermediate: {
    labelKey: 'academyIntermediate',
    className: 'border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--ink-2)]',
  },
  advanced: {
    labelKey: 'academyAdvanced',
    className: 'border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error-text)]',
  },
};

export function AcademyPage({
  onOpenTrips,
  onOpenBite,
  onOpenRigBuilder,
  onOpenLine,
  onOpenGroundbait,
  onOpenBaitPicker,
  onOpenPackingList,
  onOpenRodPicker,
  onOpenFishId,
  onOpenFishingTimer,
  onOpenCatchStats,
  onOpenPersonalRecords,
  onOpenTools,
}: AcademyPageProps) {
  const { t, language } = useLanguage();
  const [category, setCategory] = useState<AcademyCategory>('knots');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const tools = [
    { key: 'trip', icon: CalendarRange, titleKey: 'tripCalendarNav' as const, textKey: 'tripCalendarCardText' as const, onClick: onOpenTrips },
    { key: 'bite', icon: MoonStar, titleKey: 'biteCalendarNav' as const, textKey: 'biteCalendarCardText' as const, onClick: onOpenBite },
    { key: 'rig', icon: Wrench, titleKey: 'rigBuilderNav' as const, textKey: 'rigBuilderCardText' as const, onClick: onOpenRigBuilder },
  ];

  const helpers = [
    { key: 'line', icon: Ruler, titleKey: 'lineCalcNav' as const, textKey: 'lineCalcCardText' as const, onClick: onOpenLine },
    { key: 'groundbait', icon: Wheat, titleKey: 'groundbaitNav' as const, textKey: 'groundbaitCardText' as const, onClick: onOpenGroundbait },
    { key: 'bait', icon: Worm, titleKey: 'baitPickerNav' as const, textKey: 'baitPickerCardText' as const, onClick: onOpenBaitPicker },
    { key: 'packing', icon: Backpack, titleKey: 'packingListNav' as const, textKey: 'packingListCardText' as const, onClick: onOpenPackingList },
    { key: 'rod', icon: SlidersHorizontal, titleKey: 'rodPickerNav' as const, textKey: 'rodPickerCardText' as const, onClick: onOpenRodPicker },
    { key: 'fish-id', icon: Camera, titleKey: 'fishIdNav' as const, textKey: 'fishIdCardText' as const, onClick: onOpenFishId },
    { key: 'timer', icon: Timer, titleKey: 'fishingTimerNav' as const, textKey: 'fishingTimerCardText' as const, onClick: onOpenFishingTimer },
    { key: 'stats', icon: BarChart3, titleKey: 'catchStatsNav' as const, textKey: 'catchStatsCardText' as const, onClick: onOpenCatchStats },
    { key: 'records', icon: Trophy, titleKey: 'recordsNav' as const, textKey: 'recordsCardText' as const, onClick: onOpenPersonalRecords },
  ];

  const searchIndex = useMemo(
    () => new Map(academyEntries.map((entry) => [entry.id, localizedAcademyText(entry, language)])),
    [language],
  );
  const counts = useMemo(() => {
    const result: Record<AcademyCategory, number> = { knots: 0, rigs: 0, techniques: 0, tutorials: 0 };
    academyEntries.forEach((entry) => {
      result[entry.category] += 1;
    });
    return result;
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      academyEntries.filter((entry) => {
        if (entry.category !== category) return false;
        if (difficulty !== 'all' && entry.difficulty !== difficulty) return false;
        if (!normalizedQuery) return true;
        return (searchIndex.get(entry.id) ?? '').includes(normalizedQuery);
      }),
    [category, difficulty, normalizedQuery, searchIndex],
  );

  const selected: AcademyEntry | null = filtered.find((entry) => entry.id === selectedId) ?? filtered[0] ?? null;

  const selectCategory = (next: AcademyCategory) => {
    setCategory(next);
    setDifficulty('all');
    setQuery('');
    setSelectedId(null);
  };

  const selectEntry = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
      window.requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('academyEyebrow')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('academyTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('academyText')}</p>
      </div>

      {/* Planning tools */}
      <section className="mt-8" aria-labelledby="academy-tools-title">
        <h2 id="academy-tools-title" className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-2xl">
          {t('academyToolsTitle')}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--ink-2)]">{t('academyToolsText')}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {tools.map(({ key, icon: Icon, titleKey, textKey, onClick }) => (
            <article
              key={key}
              className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-border)] hover:shadow-[0_22px_46px_-24px_var(--glow)] sm:p-6"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">{t(titleKey)}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-[var(--ink-2)]">{t(textKey)}</p>
              <button type="button" onClick={onClick} className={`${ghostButtonClass} mt-5 w-full px-4 py-2.5 text-xs`}>
                {t('toolsOpen')} <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Calculators & helpers */}
      <section className="mt-8" aria-labelledby="academy-helpers-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="academy-helpers-title"
              className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-2xl"
            >
              {t('academyHelpersTitle')}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--ink-2)]">{t('academyHelpersText')}</p>
          </div>
          <button type="button" onClick={onOpenTools} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
            <LayoutGrid size={14} className="text-[var(--accent)]" /> {t('toolsHubNav')} <ArrowRight size={14} />
          </button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {helpers.map(({ key, icon: Icon, titleKey, textKey, onClick }) => (
            <article
              key={key}
              className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-border)] hover:shadow-[0_22px_46px_-24px_var(--glow)] sm:p-6"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">{t(titleKey)}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-[var(--ink-2)]">{t(textKey)}</p>
              <button type="button" onClick={onClick} className={`${ghostButtonClass} mt-5 w-full px-4 py-2.5 text-xs`}>
                {t('toolsOpen')} <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Guide categories */}
      <section className="mt-10 sm:mt-12">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4" role="tablist" aria-label={t('academyEyebrow')}>
          {academyCategoryOrder.map((item) => {
            const meta = categoryMeta[item];
            const Icon = meta.icon;
            const active = item === category;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectCategory(item)}
                className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft-2)] text-[var(--accent)] shadow-[0_0_24px_-10px_var(--glow)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span className="min-w-0 flex-1 leading-tight">{t(meta.labelKey)}</span>
                <span
                  className={`flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full border px-1.5 text-[11px] font-bold ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]'
                  }`}
                >
                  {counts[item]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search and difficulty filters */}
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--accent)]" size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('academySearch')}
              aria-label={t('academySearch')}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--field)] pl-10 pr-10 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--placeholder)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t('clearSearch')}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('academyDifficulty')}>
            <button
              type="button"
              onClick={() => setDifficulty('all')}
              aria-pressed={difficulty === 'all'}
              className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                difficulty === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
              }`}
            >
              {t('academyAll')}
            </button>
            {academyDifficultyOrder.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setDifficulty(item)}
                aria-pressed={difficulty === item}
                className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                  difficulty === item
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                }`}
              >
                {t(difficultyMeta[item].labelKey)}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-3 text-xs font-semibold text-[var(--muted)]">
          {t('academyFound')} <strong className="text-[var(--ink)]">{filtered.length}</strong> {t('academyEntries')}
        </p>

        {filtered.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
            <BookOpenCheck size={38} className="mx-auto text-[var(--muted)]" />
            <p className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{t('academyEmptyTitle')}</p>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[var(--ink-2)]">{t('academyEmptyText')}</p>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
            <div className="grid gap-3">
              {filtered.map((entry) => {
                const active = selected?.id === entry.id;
                const diff = difficultyMeta[entry.difficulty];
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => selectEntry(entry.id)}
                    aria-pressed={active}
                    className={`rounded-2xl border p-4 text-left transition duration-200 sm:p-5 ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] shadow-[0_20px_44px_-26px_var(--glow)]'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:-translate-y-0.5 hover:border-[var(--accent-border)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
                        {pickLocalized(entry.title, language)}
                      </h3>
                      <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${diff.className}`}>
                        {t(diff.labelKey)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">{pickLocalized(entry.summary, language)}</p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={12} className="text-[var(--accent)]" />
                        {entry.durationMinutes} {t('academyMin')}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ListChecks size={12} className="text-[var(--accent)]" />
                        {t('academySteps')}: {entry.steps.length}
                      </span>
                    </p>
                  </button>
                );
              })}
            </div>

            <div ref={detailRef} className="scroll-mt-24 lg:sticky lg:top-24">
              {selected && (
                <article className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                    {t(categoryMeta[selected.category].labelKey)}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    {pickLocalized(selected.title, language)}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--ink-2)] sm:text-[15px] sm:leading-7">
                    {pickLocalized(selected.summary, language)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className={`rounded-full border px-2.5 py-1 ${difficultyMeta[selected.difficulty].className}`}>
                      {t(difficultyMeta[selected.difficulty].labelKey)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[var(--ink-2)]">
                      <Clock size={12} className="text-[var(--accent)]" />
                      {selected.durationMinutes} {t('academyMin')}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                      {t('academyFish')}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selected.fishIds.map((fishId) => (
                        <span
                          key={fishId}
                          className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-2)]"
                        >
                          {getFishName(fishId, language)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[var(--border)] pt-5">
                    <h3 className="flex items-center gap-2 font-display text-base font-bold text-[var(--ink)]">
                      <ListChecks size={17} className="text-[var(--accent)]" />
                      {t('academyMaterials')}
                    </h3>
                    <ul className="mt-3 grid gap-2">
                      {selected.materials.map((material, index) => (
                        <li key={index} className="flex items-start gap-2.5 text-sm leading-6 text-[var(--ink-2)]">
                          <Check size={15} className="mt-1 shrink-0 text-[var(--accent)]" />
                          <span>{pickLocalized(material, language)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 border-t border-[var(--border)] pt-5">
                    {selected.category === 'knots' && isKnotId(selected.id) ? (
                      <KnotHelper knotId={selected.id} steps={selected.steps} />
                    ) : (
                      <>
                        <h3 className="font-display text-base font-bold text-[var(--ink)]">{t('academySteps')}</h3>
                        <ol className="mt-3 grid gap-4">
                          {selected.steps.map((item, index) => (
                            <li key={index} className="flex gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] font-display text-xs font-bold text-[var(--accent)]">
                                {index + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[var(--ink)]">{pickLocalized(item.title, language)}</p>
                                <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{pickLocalized(item.text, language)}</p>
                              </div>
                            </li>
                          ))}
                        </ol>
                      </>
                    )}
                  </div>

                  <div className="mt-5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[var(--accent)]">
                      <Lightbulb size={16} />
                      {t('academyTips')}
                    </h3>
                    <ul className="mt-2.5 grid gap-2">
                      {selected.tips.map((tip, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm leading-6 text-[var(--ink-2)]">
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span>{pickLocalized(tip, language)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
