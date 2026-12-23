import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Crown,
  Fish as FishIcon,
  Medal,
  NotebookPen,
  Ruler,
  Scale,
  Trophy,
} from 'lucide-react';
import { getFishName, getWaterbodies } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { loadDiaryEntries } from '@/data/diary';
import type { DiaryEntry } from '@/data/diary';
import { getPersonalRecords } from '@/data/catchStats';
import { getFishGuide, fishPhoto } from '@/data/fishGuide';
import type { LanguageCode } from '@/data/translations';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { ToolView } from '@/lib/ui';
import { ghostButtonClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { formatDisplayDate, formatNumber } from '@/lib/format';

type PersonalRecordsPageProps = {
  onNavigateTool: (view: ToolView | 'tools') => void;
  onOpenDiary: () => void;
  onOpenStats: () => void;
  onOpenFishGuide: (fishId: FishId) => void;
  onOpenWater: (waterId: string) => void;
};

type RankingMode = 'weight' | 'length';

function CatchThumb({
  entry,
  fishId,
  alt,
  className,
}: {
  entry: DiaryEntry;
  fishId?: FishId;
  alt: string;
  className: string;
}) {
  const src = entry.photo || (fishId ? fishPhoto(fishId) : '');
  if (!src) {
    return (
      <span className={`flex items-center justify-center bg-[var(--surface-2)] text-[var(--muted)] ${className}`}>
        <FishIcon size={20} />
      </span>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className={`bg-[var(--surface-2)] object-cover ${className}`} />;
}

function formatWeight(value: number, language: LanguageCode, unit: string): string {
  return `${formatNumber(value, language, 2)} ${unit}`;
}

function formatLength(value: number, language: LanguageCode, unit: string): string {
  return `${formatNumber(value, language, 1)} ${unit}`;
}

export function PersonalRecordsPage({
  onNavigateTool,
  onOpenDiary,
  onOpenStats,
  onOpenFishGuide,
  onOpenWater,
}: PersonalRecordsPageProps) {
  const { t, language } = useLanguage();
  const [entries] = useState(() => loadDiaryEntries());
  const [mode, setMode] = useState<RankingMode>('weight');

  const records = useMemo(() => getPersonalRecords(entries), [entries]);
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const waterById = useMemo(() => new Map(waterbodies.map((water) => [water.id, water])), [waterbodies]);
  const guide = useMemo(
    () => new Map(getFishGuide(language).map((item) => [item.id, item])),
    [language],
  );

  const waterName = (entry: DiaryEntry) => waterById.get(entry.waterId)?.name ?? entry.waterId;
  const catchName = (entry: DiaryEntry) =>
    entry.fishId ? getFishName(entry.fishId, language) : t('catchStatsUnknownFish');

  const top = mode === 'weight' ? records.topHeavy : records.topLong;

  const heroCards: Array<{
    id: string;
    icon: typeof Trophy;
    label: string;
    text: string;
    entry: DiaryEntry | null;
    value: string | null;
  }> = [
    {
      id: 'heaviest',
      icon: Trophy,
      label: t('recordsHeaviest'),
      text: t('recordsHeaviestText'),
      entry: records.heaviest,
      value: records.heaviest?.weight !== undefined
        ? formatWeight(records.heaviest.weight, language, t('diaryKg'))
        : null,
    },
    {
      id: 'longest',
      icon: Ruler,
      label: t('recordsLongest'),
      text: t('recordsLongestText'),
      entry: records.longest,
      value: records.longest?.length !== undefined
        ? formatLength(records.longest.length, language, t('diaryCm'))
        : null,
    },
  ];

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('recordsNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('recordsTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('recordsText')}</p>
      </div>

      <ToolSwitcher current="personal-records" onNavigate={onNavigateTool} />

      {entries.length === 0 ? (
        <section className="mt-8 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center sm:p-10">
          <Trophy size={40} className="mx-auto text-[var(--muted)]" />
          <p className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{t('recordsEmptyTitle')}</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-[var(--ink-2)]">{t('recordsEmptyText')}</p>
          <button type="button" onClick={onOpenDiary} className={`${primaryButtonClass} mt-5 px-5 py-3 text-xs`}>
            <NotebookPen size={15} /> {t('recordsOpenDiary')}
          </button>
        </section>
      ) : (
        <>
          <section className="mt-6 grid gap-4 md:grid-cols-2" aria-label={t('recordsNav')}>
            {heroCards.map((card) => {
              const Icon = card.icon;
              const entry = card.entry;
              return (
                <article
                  key={card.id}
                  className={`relative overflow-hidden rounded-3xl border p-5 sm:p-6 ${
                    entry
                      ? 'border-[var(--accent-border)] bg-[var(--surface)] shadow-[0_24px_52px_-30px_var(--glow)]'
                      : 'border-dashed border-[var(--border-strong)] bg-[var(--surface)]'
                  }`}
                >
                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--accent-soft)] blur-3xl" />
                  <div className="relative flex items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                        <Icon size={15} /> {card.label}
                      </p>
                      <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">{card.text}</p>
                    </div>
                    {entry && entry.fishId && (
                      <button
                        type="button"
                        onClick={() => onOpenFishGuide(entry.fishId as FishId)}
                        className="relative shrink-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        aria-label={`${t('recordsOpenGuide')}: ${catchName(entry)}`}
                        title={t('recordsOpenGuide')}
                      >
                        <CatchThumb
                          entry={entry}
                          fishId={entry.fishId}
                          alt={catchName(entry)}
                          className="h-20 w-24 rounded-2xl border border-[var(--border)] sm:h-24 sm:w-28"
                        />
                      </button>
                    )}
                  </div>

                  {entry ? (
                    <div className="relative mt-4">
                      <p className="font-display text-3xl font-bold leading-none tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
                        {card.value}
                      </p>
                      <p className="mt-2.5 font-display text-lg font-bold text-[var(--ink)]">{catchName(entry)}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[var(--ink-2)]">
                        <span>{formatDisplayDate(entry.date, language)}</span>
                        <button
                          type="button"
                          onClick={() => onOpenWater(entry.waterId)}
                          className="max-w-full truncate text-left transition hover:text-[var(--accent)]"
                        >
                          {waterName(entry)}
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {entry.weight !== undefined && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-2)]">
                            <Scale size={12} className="text-[var(--accent)]" />
                            {formatWeight(entry.weight, language, t('diaryKg'))}
                          </span>
                        )}
                        {entry.length !== undefined && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-2)]">
                            <Ruler size={12} className="text-[var(--accent)]" />
                            {formatLength(entry.length, language, t('diaryCm'))}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="relative mt-5 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-5 text-center text-sm text-[var(--muted)]">
                      {card.id === 'heaviest' ? t('recordsNoWeightYet') : t('recordsNoLengthYet')}
                    </p>
                  )}
                </article>
              );
            })}
          </section>

          <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
            <section className="min-w-0 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                    <Medal size={19} className="text-[var(--accent)]" /> {t('recordsTop')}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t('recordsTopText')}</p>
                </div>
                <div
                  className="inline-flex shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
                  role="group"
                  aria-label={t('recordsTop')}
                >
                  {(['weight', 'length'] as const).map((item) => {
                    const active = mode === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setMode(item)}
                        aria-pressed={active}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'text-[var(--ink-2)] hover:text-[var(--accent)]'
                        }`}
                      >
                        {item === 'weight' ? t('recordsRankWeight') : t('recordsRankLength')}
                      </button>
                    );
                  })}
                </div>
              </div>

              {top.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-6 text-center text-sm text-[var(--muted)]">
                  {mode === 'weight' ? t('recordsNoWeightYet') : t('recordsNoLengthYet')}
                </p>
              ) : (
                <ol className="mt-4 grid grid-cols-1 gap-2.5">
                  {top.map((entry, index) => {
                    const isHeaviest = mode === 'weight';
                    const metric =
                      isHeaviest && entry.weight !== undefined
                        ? formatWeight(entry.weight, language, t('diaryKg'))
                        : entry.length !== undefined
                          ? formatLength(entry.length, language, t('diaryCm'))
                          : '—';
                    const RankIcon = index === 0 ? Crown : index === 1 ? Medal : index === 2 ? Award : null;
                    return (
                      <li
                        key={entry.id}
                        className={`flex min-w-0 items-center gap-3 rounded-2xl border p-3 sm:gap-3.5 sm:p-3.5 ${
                          index === 0
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border)] bg-[var(--surface-2)]'
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                            index === 0
                              ? 'border-[var(--accent-border)] bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
                          }`}
                        >
                          {RankIcon ? <RankIcon size={15} /> : index + 1}
                        </span>
                        <CatchThumb
                          entry={entry}
                          fishId={entry.fishId}
                          alt={catchName(entry)}
                          className="h-11 w-11 shrink-0 rounded-xl border border-[var(--border)]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[var(--ink)]">{catchName(entry)}</p>
                          <p className="mt-0.5 truncate text-[11px] font-semibold text-[var(--muted)]">
                            {formatDisplayDate(entry.date, language)} · {waterName(entry)}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-display text-base font-bold tabular-nums text-[var(--ink)]">{metric}</p>
                          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                            {isHeaviest ? t('recordsRankWeight') : t('recordsRankLength')}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            <section className="min-w-0 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                <FishIcon size={19} className="text-[var(--accent)]" /> {t('recordsSpecies')}
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t('recordsSpeciesText')}</p>

              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {records.fishRecords.map((record) => {
                  const name = getFishName(record.fishId, language);
                  const info = guide.get(record.fishId);
                  const caught = record.catches > 0;
                  return (
                    <li key={record.fishId}>
                      <div
                        className={`flex h-full items-center gap-3 rounded-2xl border p-3 ${
                          caught
                            ? 'border-[var(--accent-border)] bg-[var(--surface-2)]'
                            : 'border-dashed border-[var(--border-strong)] bg-[var(--surface-2)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onOpenFishGuide(record.fishId)}
                          aria-label={`${t('recordsOpenGuide')}: ${name}`}
                          title={t('recordsOpenGuide')}
                          className={`shrink-0 overflow-hidden rounded-xl border border-[var(--border)] transition hover:border-[var(--accent-border)] ${
                            caught ? '' : 'opacity-60 grayscale'
                          }`}
                        >
                          <img
                            src={fishPhoto(record.fishId)}
                            alt={name}
                            loading="lazy"
                            className="h-12 w-12 bg-[var(--surface)] object-cover"
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1.5 truncate text-sm font-bold text-[var(--ink)]">
                            {name}
                            {caught && (
                              <span className="shrink-0 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-[var(--accent)]">
                                {t('recordsCatchesShort')}: {record.catches}
                              </span>
                            )}
                          </p>
                          {caught ? (
                            <p className="mt-1 truncate text-[11px] font-semibold text-[var(--ink-2)]">
                              {t('recordsHeaviestShort')}:{' '}
                              <span className="text-[var(--ink)]">
                                {record.heaviest?.weight !== undefined
                                  ? formatWeight(record.heaviest.weight, language, t('diaryKg'))
                                  : '—'}
                              </span>{' '}
                              · {t('recordsLongestShort')}:{' '}
                              <span className="text-[var(--ink)]">
                                {record.longest?.length !== undefined
                                  ? formatLength(record.longest.length, language, t('diaryCm'))
                                  : '—'}
                              </span>
                            </p>
                          ) : (
                            <p className="mt-1 truncate text-[11px] font-semibold text-[var(--muted)]">
                              {t('recordsNotCaught')}
                              {info ? ` · ${info.latin}` : ''}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenFishGuide(record.fishId)}
                          aria-label={`${t('recordsOpenGuide')}: ${name}`}
                          title={t('recordsOpenGuide')}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                        >
                          <BookOpen size={15} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <section className="mt-6 flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <p className="max-w-2xl text-sm leading-6 text-[var(--ink-2)]">{t('recordsFooterText')}</p>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={onOpenStats} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
                <Trophy size={14} className="text-[var(--accent)]" /> {t('recordsOpenStats')}
              </button>
              <button type="button" onClick={onOpenDiary} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
                <NotebookPen size={14} className="text-[var(--accent)]" /> {t('recordsOpenDiary')}
              </button>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
