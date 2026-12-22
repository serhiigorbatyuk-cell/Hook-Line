import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  Check,
  ClipboardCheck,
  Copy,
  Info,
  RotateCcw,
  Tent,
  Wrench,
  Worm,
} from 'lucide-react';
import { fishIds, getFishName, waterTypeLabelKeys } from '@/data/fishing';
import type { FishId, WaterType } from '@/data/fishing';
import { pickLocalized } from '@/data/localize';
import { baitSeasonLabelKeys, baitSeasons, seasonForMonth } from '@/data/baitPicker';
import type { BaitSeason } from '@/data/baitPicker';
import {
  getPackingList,
  packingDurationLabelKeys,
  packingDurations,
  packingGroupOrder,
  packingMethods,
} from '@/data/packingList';
import type { PackingDuration, PackingGroup, PackingMethod } from '@/data/packingList';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { TranslationKey } from '@/data/translations';
import type { ToolView } from '@/lib/ui';
import { fieldLabelClass, ghostButtonClass, inputClass, useLanguage } from '@/lib/ui';

type PackingListPageProps = {
  initialFishId?: FishId;
  onNavigateTool: (view: ToolView | 'tools') => void;
  onOpenBait: (fishId: FishId) => void;
  onOpenRig: (fishId: FishId) => void;
};

const selectClass = `${inputClass} appearance-none font-semibold`;

const waterTypes: WaterType[] = ['lake', 'river', 'reservoir', 'estuary'];

const groupMeta: Record<PackingGroup, { titleKey: TranslationKey; icon: typeof Wrench }> = {
  tackle: { titleKey: 'packingListGroupTackle', icon: Wrench },
  bait: { titleKey: 'packingListGroupBait', icon: Worm },
  comfort: { titleKey: 'packingListGroupComfort', icon: Tent },
  essentials: { titleKey: 'packingListGroupEssentials', icon: ClipboardCheck },
};

type CopyState = 'idle' | 'copied' | 'failed';

export function PackingListPage({
  initialFishId,
  onNavigateTool,
  onOpenBait,
  onOpenRig,
}: PackingListPageProps) {
  const { t, language } = useLanguage();
  const [season, setSeason] = useState<BaitSeason>(() => seasonForMonth(new Date().getMonth()));
  const [method, setMethod] = useState<PackingMethod>('spinning');
  const [fishId, setFishId] = useState<FishId>(initialFishId ?? 'pike');
  const [waterType, setWaterType] = useState<WaterType>('lake');
  const [duration, setDuration] = useState<PackingDuration>('day');
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const items = useMemo(
    () => getPackingList({ season, method, fishId, waterType, duration }),
    [season, method, fishId, waterType, duration],
  );

  const packedCount = useMemo(
    () => items.reduce((sum, item) => sum + (checkedIds.has(item.id) ? 1 : 0), 0),
    [items, checkedIds],
  );
  const progress = items.length ? Math.round((packedCount / items.length) * 100) : 0;

  const methodLabel = pickLocalized(
    packingMethods.find((item) => item.id === method)?.label ?? packingMethods[0].label,
    language,
  );
  const seasonLabel = t(baitSeasonLabelKeys[season]);
  const fishLabel = getFishName(fishId, language);
  const waterLabel = t(waterTypeLabelKeys[waterType]);
  const durationLabel = t(packingDurationLabelKeys[duration]);

  const resetCopyState = () => {
    setCopyState('idle');
  };

  const toggleItem = (id: string) => {
    setCheckedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetChecks = () => {
    setCheckedIds(new Set());
    resetCopyState();
  };

  const copyList = () => {
    const groups = packingGroupOrder
      .map((group) => ({ group, groupItems: items.filter((item) => item.group === group) }))
      .filter((entry) => entry.groupItems.length > 0);
    const lines = [
      `${t('packingListSummary')}: ${fishLabel} · ${seasonLabel} · ${methodLabel} · ${waterLabel} · ${durationLabel}`,
      '',
      ...groups.flatMap(({ group, groupItems }) => [
        `${t(groupMeta[group].titleKey)}:`,
        ...groupItems.map(
          (item) => `${checkedIds.has(item.id) ? '[x]' : '[ ]'} ${pickLocalized(item.label, language)}`,
        ),
        '',
      ]),
    ];
    const text = lines.join('\n').trim();

    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
    if (!clipboard?.writeText) {
      setCopyState('failed');
      return;
    }
    clipboard
      .writeText(text)
      .then(() => {
        setCopyState('copied');
        copyTimer.current = window.setTimeout(() => setCopyState('idle'), 2400);
      })
      .catch(() => setCopyState('failed'));
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('packingListNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('packingListTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('packingListText')}</p>
      </div>

      <ToolSwitcher current="packing-list" onNavigate={onNavigateTool} />

      <section className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div>
            <label htmlFor="packing-season" className={fieldLabelClass}>
              {t('packingListSeason')}
            </label>
            <select
              id="packing-season"
              value={season}
              onChange={(event) => {
                setSeason(event.target.value as BaitSeason);
                resetCopyState();
              }}
              className={selectClass}
            >
              {baitSeasons.map((item) => (
                <option key={item} value={item}>
                  {t(baitSeasonLabelKeys[item])}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="packing-method" className={fieldLabelClass}>
              {t('packingListMethod')}
            </label>
            <select
              id="packing-method"
              value={method}
              onChange={(event) => {
                setMethod(event.target.value as PackingMethod);
                resetCopyState();
              }}
              className={selectClass}
            >
              {packingMethods.map((item) => (
                <option key={item.id} value={item.id}>
                  {pickLocalized(item.label, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="packing-fish" className={fieldLabelClass}>
              {t('packingListFish')}
            </label>
            <select
              id="packing-fish"
              value={fishId}
              onChange={(event) => {
                setFishId(event.target.value as FishId);
                resetCopyState();
              }}
              className={selectClass}
            >
              {fishIds.map((id) => (
                <option key={id} value={id}>
                  {getFishName(id, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="packing-water" className={fieldLabelClass}>
              {t('packingListWater')}
            </label>
            <select
              id="packing-water"
              value={waterType}
              onChange={(event) => {
                setWaterType(event.target.value as WaterType);
                resetCopyState();
              }}
              className={selectClass}
            >
              {waterTypes.map((item) => (
                <option key={item} value={item}>
                  {t(waterTypeLabelKeys[item])}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="packing-duration" className={fieldLabelClass}>
              {t('packingListDuration')}
            </label>
            <select
              id="packing-duration"
              value={duration}
              onChange={(event) => {
                setDuration(event.target.value as PackingDuration);
                resetCopyState();
              }}
              className={selectClass}
            >
              {packingDurations.map((item) => (
                <option key={item} value={item}>
                  {t(packingDurationLabelKeys[item])}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-start">
        <div className="grid gap-4 lg:sticky lg:top-24">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <p className="eyebrow">{t('packingListSummary')}</p>
            <p className="mt-2 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
              {fishLabel} · {seasonLabel}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-2)]">
                {methodLabel}
              </span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-2)]">
                {waterLabel}
              </span>
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
                {durationLabel}
              </span>
            </div>

            <div className="mt-5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  {t('packingListProgress')}
                </span>
                <span className="text-sm font-bold text-[var(--ink)]">
                  {packedCount} <span className="font-semibold text-[var(--muted)]">{t('packingListOf')} {items.length}</span>
                </span>
              </div>
              <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                <span
                  className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={copyList}
                className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
              >
                {copyState === 'copied' ? (
                  <Check size={14} className="text-[var(--accent)]" />
                ) : (
                  <Copy size={14} />
                )}
                {copyState === 'copied' ? t('packingListCopied') : t('packingListCopy')}
              </button>
              <button
                type="button"
                onClick={resetChecks}
                disabled={packedCount === 0 && checkedIds.size === 0}
                className={`${ghostButtonClass} px-4 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <RotateCcw size={14} /> {t('packingListReset')}
              </button>
            </div>
            {copyState === 'failed' && (
              <p className="mt-2 text-xs font-semibold text-[var(--error-text)]">{t('packingListCopyFailed')}</p>
            )}

            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
              <Info size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
              {t('packingListHint')}
            </p>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenBait(fishId)}
                className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
              >
                <Worm size={14} className="text-[var(--accent)]" /> {t('packingListOpenBait')}
              </button>
              <button
                type="button"
                onClick={() => onOpenRig(fishId)}
                className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
              >
                <Wrench size={14} className="text-[var(--accent)]" /> {t('packingListOpenRig')}
              </button>
            </div>
          </section>
        </div>

        <section aria-label={t('packingListTitle')} className="grid gap-4">
          {packingGroupOrder.map((group) => {
            const groupItems = items.filter((item) => item.group === group);
            if (groupItems.length === 0) return null;
            const meta = groupMeta[group];
            const Icon = meta.icon;
            const groupPacked = groupItems.filter((item) => checkedIds.has(item.id)).length;
            return (
              <article key={group} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex min-w-0 items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon size={17} />
                    </span>
                    <span className="min-w-0">{t(meta.titleKey)}</span>
                  </h2>
                  <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--muted)]">
                    {groupPacked}/{groupItems.length}
                  </span>
                </div>
                <ul className="mt-4 grid gap-1.5">
                  {groupItems.map((item) => {
                    const checked = checkedIds.has(item.id);
                    return (
                      <li key={item.id}>
                        <label
                          className={`flex cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 transition ${
                            checked ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-2)]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              toggleItem(item.id);
                              resetCopyState();
                            }}
                            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
                          />
                          <span
                            className={`min-w-0 text-sm leading-6 ${
                              checked ? 'text-[var(--muted)] line-through' : 'text-[var(--ink-2)]'
                            }`}
                          >
                            {pickLocalized(item.label, language)}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}

          <div className="flex items-center gap-2.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-sm text-[var(--ink-2)]">
            <Backpack size={18} className="shrink-0 text-[var(--accent)]" />
            <span>{t('packingListHint')}</span>
          </div>
        </section>
      </div>
    </main>
  );
}
