import { useLanguage } from '@/lib/ui';
import type { SectionId } from '@/lib/ui';

export function Footer({
  onHome,
  onCatalog,
  onWaters,
  onFishGuide,
  onDiary,
  onAcademy,
  onTripCalendar,
  onBiteCalendar,
  onRigBuilder,
  onTools,
  onLineCalculator,
  onGroundbaitCalculator,
  onBaitPicker,
  onPackingList,
  onSection,
}: {
  onHome: () => void;
  onCatalog: () => void;
  onWaters: () => void;
  onFishGuide: () => void;
  onDiary: () => void;
  onAcademy: () => void;
  onTripCalendar: () => void;
  onBiteCalendar: () => void;
  onRigBuilder: () => void;
  onTools: () => void;
  onLineCalculator: () => void;
  onGroundbaitCalculator: () => void;
  onBaitPicker: () => void;
  onPackingList: () => void;
  onSection: (section: SectionId) => void;
}) {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--footer-bg)] py-10">
      <div className="container-wide flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
        <button onClick={onHome} className="flex items-center gap-3 text-left">
          <img src="/logo.png" alt="Hook & Line" className="h-11 w-auto shrink-0 rounded-lg object-contain" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-base font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
              Hook &amp; Line
            </span>
            <span className="mt-1.5 text-[8.5px] font-bold uppercase tracking-[0.22em] text-[var(--muted)]">
              {t('brandTagline')}
            </span>
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
          <button onClick={onCatalog} className="font-semibold transition hover:text-[var(--accent)]">
            {t('catalog')}
          </button>
          <button onClick={onWaters} className="font-semibold transition hover:text-[var(--accent)]">
            {t('watersNav')}
          </button>
          <button onClick={onFishGuide} className="font-semibold transition hover:text-[var(--accent)]">
            {t('fishGuideNav')}
          </button>
          <button onClick={onDiary} className="font-semibold transition hover:text-[var(--accent)]">
            {t('diaryNav')}
          </button>
          <button onClick={onAcademy} className="font-semibold transition hover:text-[var(--accent)]">
            {t('academyNav')}
          </button>
          <button onClick={onTripCalendar} className="font-semibold transition hover:text-[var(--accent)]">
            {t('tripCalendarNav')}
          </button>
          <button onClick={onBiteCalendar} className="font-semibold transition hover:text-[var(--accent)]">
            {t('biteCalendarNav')}
          </button>
          <button onClick={onRigBuilder} className="font-semibold transition hover:text-[var(--accent)]">
            {t('rigBuilderNav')}
          </button>
          <button onClick={onTools} className="font-semibold transition hover:text-[var(--accent)]">
            {t('toolsHubNav')}
          </button>
          <button onClick={onLineCalculator} className="font-semibold transition hover:text-[var(--accent)]">
            {t('lineCalcNav')}
          </button>
          <button onClick={onGroundbaitCalculator} className="font-semibold transition hover:text-[var(--accent)]">
            {t('groundbaitNav')}
          </button>
          <button onClick={onBaitPicker} className="font-semibold transition hover:text-[var(--accent)]">
            {t('baitPickerNav')}
          </button>
          <button onClick={onPackingList} className="font-semibold transition hover:text-[var(--accent)]">
            {t('packingListNav')}
          </button>
          <button onClick={() => onSection('delivery')} className="font-semibold transition hover:text-[var(--accent)]">
            {t('delivery')}
          </button>
          <button onClick={() => onSection('about')} className="font-semibold transition hover:text-[var(--accent)]">
            {t('about')}
          </button>
          <span>© 2026 Hook &amp; Line</span>
        </div>
      </div>
    </footer>
  );
}
