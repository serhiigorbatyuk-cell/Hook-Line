import { Lock } from 'lucide-react';
import type { TranslationKey } from '@/data/translations';
import { useLanguage } from '@/lib/ui';
import type { SectionId } from '@/lib/ui';

export function Footer({
  onHome,
  onCatalog,
  onCommunity,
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
  onRodPicker,
  onFishId,
  onFishingTimer,
  onCatchStats,
  onPersonalRecords,
  onSection,
  locked,
}: {
  onHome: () => void;
  onCatalog: () => void;
  onCommunity: () => void;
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
  onRodPicker: () => void;
  onFishId: () => void;
  onFishingTimer: () => void;
  onCatchStats: () => void;
  onPersonalRecords: () => void;
  onSection: (section: SectionId) => void;
  locked: boolean;
}) {
  const { t } = useLanguage();

  const gatedLinks: Array<{ key: TranslationKey; onClick: () => void }> = [
    { key: 'communityNav', onClick: onCommunity },
    { key: 'watersNav', onClick: onWaters },
    { key: 'fishGuideNav', onClick: onFishGuide },
    { key: 'diaryNav', onClick: onDiary },
    { key: 'academyNav', onClick: onAcademy },
    { key: 'tripCalendarNav', onClick: onTripCalendar },
    { key: 'biteCalendarNav', onClick: onBiteCalendar },
    { key: 'rigBuilderNav', onClick: onRigBuilder },
    { key: 'toolsHubNav', onClick: onTools },
    { key: 'lineCalcNav', onClick: onLineCalculator },
    { key: 'groundbaitNav', onClick: onGroundbaitCalculator },
    { key: 'baitPickerNav', onClick: onBaitPicker },
    { key: 'packingListNav', onClick: onPackingList },
    { key: 'rodPickerNav', onClick: onRodPicker },
    { key: 'fishIdNav', onClick: onFishId },
    { key: 'fishingTimerNav', onClick: onFishingTimer },
    { key: 'catchStatsNav', onClick: onCatchStats },
    { key: 'recordsNav', onClick: onPersonalRecords },
    { key: 'delivery', onClick: () => onSection('delivery') },
  ];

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
          {gatedLinks.map((item) => (
            <button
              key={item.key}
              onClick={item.onClick}
              title={locked ? t('authRequiredBadge') : undefined}
              className="inline-flex items-center gap-1.5 font-semibold transition hover:text-[var(--accent)]"
            >
              {t(item.key)}
              {locked && <Lock size={12} className="text-[var(--muted)]" aria-hidden="true" />}
            </button>
          ))}
          <button onClick={() => onSection('about')} className="font-semibold transition hover:text-[var(--accent)]">
            {t('about')}
          </button>
          <span>© 2026 Hook &amp; Line</span>
        </div>
      </div>
    </footer>
  );
}
