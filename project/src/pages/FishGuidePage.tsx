import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Fish as FishIcon,
  MapPin,
  Ruler,
  Search,
  ShieldAlert,
  Sparkles,
  Waves,
  X,
} from 'lucide-react';
import { getWaterbodies, waterTypeLabelKeys } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { getFishGuide } from '@/data/fishGuide';
import type { FishGuideEntry } from '@/data/fishGuide';
import { ghostButtonClass, primaryButtonClass, useLanguage } from '@/lib/ui';

type FishGuidePageProps = {
  selectedFishId: FishId | null;
  onSelectFish: (id: FishId | null) => void;
  onOpenWater: (waterId: string) => void;
  onOpenWaters: () => void;
};

function FishDetail({
  entry,
  onBack,
  onOpenWater,
  onOpenWaters,
}: {
  entry: FishGuideEntry;
  onBack: () => void;
  onOpenWater: (waterId: string) => void;
  onOpenWaters: () => void;
}) {
  const { t, language } = useLanguage();
  const [showAllWaters, setShowAllWaters] = useState(false);
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const waters = useMemo(
    () => waterbodies.filter((water) => water.fishIds.includes(entry.id)),
    [waterbodies, entry.id],
  );
  const visibleWaters = showAllWaters ? waters : waters.slice(0, 6);

  const sections = [
    { icon: Sparkles, title: t('fishGuideFeatures'), text: entry.features },
    { icon: Ruler, title: t('fishGuideSize'), text: entry.size },
    { icon: Waves, title: t('fishGuideHabitat'), text: entry.habitat },
    { icon: ShieldAlert, title: t('fishGuideRules'), text: entry.rules },
  ];

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <button type="button" onClick={onBack} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
        <ArrowLeft size={15} /> {t('fishGuideBack')}
      </button>

      <section className="mt-6 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <figure className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <img
            src={entry.photo}
            alt={entry.name}
            className="aspect-[4/3] w-full object-cover"
            loading="eager"
          />
          <figcaption className="border-t border-[var(--border)] px-4 py-2.5 text-[11px] font-semibold text-[var(--muted)]">
            {t('fishGuidePhotoCredit')}
          </figcaption>
        </figure>

        <div className="min-w-0">
          <p className="eyebrow">{t('fishGuideEyebrow')}</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
            {entry.name}
          </h1>
          <p className="text-sm font-bold italic text-[var(--accent)]">{entry.latin}</p>

          <div className="mt-5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
            <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
              <FishIcon size={14} /> {t('fishGuideTip')}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">{entry.tip}</p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink-2)]">
              <MapPin size={13} className="text-[var(--accent)]" />
              {waters.length} {t('fishGuideWatersCount')}
            </span>
          </div>
        </div>
      </section>

      <section className="mt-7 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <article
              key={section.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icon size={17} />
                </span>
                <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {section.title}
                </h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--ink-2)]">{section.text}</p>
            </article>
          );
        })}
      </section>

      <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs leading-5 text-[var(--muted)]">
        <ShieldAlert size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
        <span>{t('fishGuideRulesNote')}</span>
      </p>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{t('fishGuideWaters')}</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
              {entry.name}{' '}
              <span className="text-base font-semibold text-[var(--muted)]">
                · {waters.length} {t('fishGuideWatersCount')}
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenWaters}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
          >
            {t('fishGuideWatersMore')} <ArrowRight size={14} />
          </button>
        </div>

        {visibleWaters.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm font-semibold text-[var(--muted)]">
            {t('watersEmpty')}
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleWaters.map((water) => (
              <button
                key={water.id}
                type="button"
                onClick={() => onOpenWater(water.id)}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[var(--accent-border)] hover:bg-[var(--surface-2)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                    {t(waterTypeLabelKeys[water.type])}
                  </span>
                  <MapPin size={14} className="shrink-0 text-[var(--accent)]" />
                </div>
                <p className="mt-1.5 text-sm font-bold text-[var(--ink)] transition group-hover:text-[var(--accent)]">
                  {water.name}
                </p>
                <p className="mt-1 line-clamp-1 text-xs font-semibold text-[var(--muted)]">{water.region}</p>
              </button>
            ))}
          </div>
        )}

        {waters.length > 6 && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllWaters((current) => !current)}
              className={`${ghostButtonClass} px-5 py-2.5 text-xs`}
            >
              {showAllWaters ? t('diaryCancel') : t('watersShowMore')}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export function FishGuidePage({ selectedFishId, onSelectFish, onOpenWater, onOpenWaters }: FishGuidePageProps) {
  const { t, language } = useLanguage();
  const guide = useMemo(() => getFishGuide(language), [language]);
  const [query, setQuery] = useState('');

  const selectedEntry = selectedFishId ? guide.find((entry) => entry.id === selectedFishId) : undefined;

  const handleSelect = (id: FishId | null) => {
    onSelectFish(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (selectedFishId) {
    if (!selectedEntry) {
      return (
        <main className="container-wide animate-fade-up py-8 sm:py-12">
          <button
            type="button"
            onClick={() => handleSelect(null)}
            className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
          >
            <ArrowLeft size={15} /> {t('fishGuideBack')}
          </button>
          <p className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm font-semibold text-[var(--ink-2)]">
            {t('fishGuideNotFound')}
          </p>
        </main>
      );
    }
    return (
      <FishDetail
        key={selectedEntry.id}
        entry={selectedEntry}
        onBack={() => handleSelect(null)}
        onOpenWater={onOpenWater}
        onOpenWaters={onOpenWaters}
      />
    );
  }

  const needle = query.trim().toLowerCase();
  const filtered = needle ? guide.filter((entry) => entry.searchText.includes(needle)) : guide;

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="mb-7 max-w-3xl">
        <p className="eyebrow">{t('fishGuideEyebrow')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('fishGuideTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('fishGuideText')}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xl">
          <Search
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent)]"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('fishGuideSearchPlaceholder')}
            aria-label={t('fishGuideSearchPlaceholder')}
            className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] pl-11 pr-10 text-sm font-semibold text-[var(--ink)] outline-none transition placeholder:text-[var(--placeholder)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)] [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t('close')}
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] transition hover:text-[var(--ink)]"
            >
              <X size={15} />
            </button>
          )}
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
          {filtered.length} / {guide.length}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-sm font-semibold text-[var(--muted)]">
          {t('fishGuideEmpty')}
        </p>
      ) : (
        <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--border-hover)]"
            >
              <button
                type="button"
                onClick={() => handleSelect(entry.id)}
                className="group block text-left"
                aria-label={`${t('fishGuideOpen')}: ${entry.name}`}
              >
                <div className="relative overflow-hidden bg-[var(--surface-2)]">
                  <img
                    src={entry.photo}
                    alt={entry.name}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                </div>
              </button>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <p className="text-[11px] font-bold italic text-[var(--accent)]">{entry.latin}</p>
                <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {entry.name}
                </h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[var(--ink-2)]">{entry.tip}</p>
                <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                  <Ruler size={14} className="shrink-0 text-[var(--accent)]" />
                  <span className="line-clamp-1">{entry.size}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelect(entry.id)}
                  className={`${primaryButtonClass} mt-4 w-full px-4 py-2.5 text-xs`}
                >
                  {t('fishGuideOpen')} <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs leading-5 text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-start gap-2.5">
          <ShieldAlert size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
          {t('fishGuideRulesNote')}
        </span>
        <span className="shrink-0 font-semibold">{t('fishGuidePhotoCredit')}</span>
      </div>
    </main>
  );
}
