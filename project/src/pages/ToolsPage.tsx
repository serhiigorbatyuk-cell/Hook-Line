import { ArrowRight, Backpack, CalendarRange, GraduationCap, Ruler, Wheat, Worm } from 'lucide-react';
import type { TranslationKey } from '@/data/translations';
import { ghostButtonClass, useLanguage } from '@/lib/ui';

type ToolsPageProps = {
  onOpenLine: () => void;
  onOpenGroundbait: () => void;
  onOpenBait: () => void;
  onOpenPacking: () => void;
  onOpenAcademy: () => void;
  onOpenTripCalendar: () => void;
};

const toolCards: Array<{
  id: string;
  number: string;
  icon: typeof Ruler;
  titleKey: TranslationKey;
  textKey: TranslationKey;
  action: keyof Pick<ToolsPageProps, 'onOpenLine' | 'onOpenGroundbait' | 'onOpenBait' | 'onOpenPacking'>;
}> = [
  { id: 'line', number: '01', icon: Ruler, titleKey: 'lineCalcNav', textKey: 'lineCalcCardText', action: 'onOpenLine' },
  {
    id: 'groundbait',
    number: '02',
    icon: Wheat,
    titleKey: 'groundbaitNav',
    textKey: 'groundbaitCardText',
    action: 'onOpenGroundbait',
  },
  { id: 'bait', number: '03', icon: Worm, titleKey: 'baitPickerNav', textKey: 'baitPickerCardText', action: 'onOpenBait' },
  {
    id: 'packing',
    number: '04',
    icon: Backpack,
    titleKey: 'packingListNav',
    textKey: 'packingListCardText',
    action: 'onOpenPacking',
  },
];

export function ToolsPage({
  onOpenLine,
  onOpenGroundbait,
  onOpenBait,
  onOpenPacking,
  onOpenAcademy,
  onOpenTripCalendar,
}: ToolsPageProps) {
  const { t } = useLanguage();
  const actions = { onOpenLine, onOpenGroundbait, onOpenBait, onOpenPacking };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('toolsHubEyebrow')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('toolsHubTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('toolsHubText')}</p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5">
        {toolCards.map(({ id, number, icon: Icon, titleKey, textKey, action }) => (
          <article
            key={id}
            className="relative flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-border)] hover:shadow-[0_24px_52px_-28px_var(--glow)] sm:p-7"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--accent-soft)] blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Icon size={22} />
              </span>
              <span className="font-display text-sm font-bold tracking-[0.12em] text-[var(--muted)]">{number}</span>
            </div>
            <h2 className="relative mt-5 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
              {t(titleKey)}
            </h2>
            <p className="relative mt-2.5 flex-1 text-sm leading-6 text-[var(--ink-2)] sm:text-[15px] sm:leading-7">
              {t(textKey)}
            </p>
            <button
              type="button"
              onClick={actions[action]}
              className={`${ghostButtonClass} relative mt-6 w-full px-4 py-3 text-xs sm:w-auto sm:self-start sm:px-5`}
            >
              {t('toolsHubOpen')} <ArrowRight size={15} />
            </button>
          </article>
        ))}
      </div>

      <section className="mt-8 flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="eyebrow">{t('academyNav')}</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ink-2)]">{t('academyCardText')}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={onOpenAcademy} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
            <GraduationCap size={15} className="text-[var(--accent)]" /> {t('academyNav')}
          </button>
          <button type="button" onClick={onOpenTripCalendar} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
            <CalendarRange size={15} className="text-[var(--accent)]" /> {t('tripCalendarNav')}
          </button>
        </div>
      </section>
    </main>
  );
}
