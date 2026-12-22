import { useMemo, useState } from 'react';
import { ArrowRight, Fish as FishIcon, MapPin, Search, Waves, X } from 'lucide-react';
import { continentLabelKeys, getFishName, getWaterbodies, waterTypeLabelKeys } from '@/data/fishing';
import type { WaterType } from '@/data/fishing';
import { ghostButtonClass, useLanguage } from '@/lib/ui';

type WatersPageProps = {
  onOpenWater: (waterId: string) => void;
};

type WaterTypeFilter = 'all' | WaterType;

const WATER_PAGE_SIZE = 24;

export function WatersPage({ onOpenWater }: WatersPageProps) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<WaterTypeFilter>('all');
  const [visibleCount, setVisibleCount] = useState(WATER_PAGE_SIZE);

  const searchIndex = useMemo(
    () =>
      new Map(
        waterbodies.map((water) => [
          water.id,
          `${water.name} ${water.region} ${water.description} ${water.fishIds
            .map((id) => getFishName(id, language))
            .join(' ')}`.toLowerCase(),
        ]),
      ),
    [waterbodies, language],
  );

  const needle = query.trim().toLowerCase();
  const filtered = waterbodies.filter(
    (water) =>
      (typeFilter === 'all' || water.type === typeFilter) &&
      (!needle || (searchIndex.get(water.id) ?? '').includes(needle)),
  );
  const visible = filtered.slice(0, visibleCount);

  const typeFilters: Array<{ id: WaterTypeFilter; label: string }> = [
    { id: 'all', label: t('watersTypeAll') },
    { id: 'lake', label: t('waterTypeLake') },
    { id: 'river', label: t('waterTypeRiver') },
    { id: 'reservoir', label: t('waterTypeReservoir') },
    { id: 'estuary', label: t('waterTypeEstuary') },
  ];

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="mb-7 max-w-3xl">
        <p className="eyebrow">{t('watersEyebrow')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('watersTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('watersText')}</p>
      </div>

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent)]"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(WATER_PAGE_SIZE);
              }}
              placeholder={t('watersSearchPlaceholder')}
              aria-label={t('watersSearchPlaceholder')}
              className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--field)] pl-11 pr-10 text-sm font-semibold text-[var(--ink)] outline-none transition placeholder:text-[var(--placeholder)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setVisibleCount(WATER_PAGE_SIZE);
                }}
                aria-label={t('close')}
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] transition hover:text-[var(--ink)]"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {typeFilters.map((filter) => {
              const active = typeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => {
                    setTypeFilter(filter.id);
                    setVisibleCount(WATER_PAGE_SIZE);
                  }}
                  aria-pressed={active}
                  className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--ink-2)] hover:border-[var(--border-hover)] hover:text-[var(--ink)]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]" aria-live="polite">
          {filtered.length} {t('watersFound')}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-sm font-semibold text-[var(--muted)]">
          {t('watersEmpty')}
        </p>
      ) : (
        <section className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((water) => (
            <article
              key={water.id}
              className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--border-hover)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  <MapPin size={13} className="shrink-0 text-[var(--accent)]" />
                  <span className="line-clamp-1">{water.region}</span>
                </span>
                <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--ink-2)]">
                  {t(waterTypeLabelKeys[water.type])}
                </span>
              </div>

              <h2 className="mt-2.5 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[var(--ink)]">
                {water.name}
              </h2>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--ink-2)]">{water.description}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {water.fishIds.slice(0, 3).map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent)]"
                  >
                    <FishIcon size={11} />
                    {getFishName(id, language)}
                  </span>
                ))}
                {water.fishIds.length > 3 && (
                  <span className="inline-flex items-center rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-bold text-[var(--muted)]">
                    +{water.fishIds.length - 3}
                  </span>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted)]">
                  <Waves size={13} className="text-[var(--accent)]" />
                  {water.ukrainian ? t('mapFilterUkraine') : t(continentLabelKeys[water.continent])}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenWater(water.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
                >
                  {t('watersOpen')} <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {filtered.length > visibleCount && (
        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((current) => current + WATER_PAGE_SIZE)}
            className={`${ghostButtonClass} px-6 py-3 text-xs`}
          >
            {t('watersShowMore')} ({filtered.length - visibleCount})
          </button>
        </div>
      )}
    </main>
  );
}
