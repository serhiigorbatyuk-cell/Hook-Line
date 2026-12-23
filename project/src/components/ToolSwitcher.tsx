import {
  Backpack,
  BarChart3,
  Camera,
  LayoutGrid,
  Ruler,
  SlidersHorizontal,
  Timer,
  Trophy,
  Wheat,
  Worm,
} from 'lucide-react';
import type { TranslationKey } from '@/data/translations';
import type { ToolView } from '@/lib/ui';
import { useLanguage } from '@/lib/ui';

type ToolSwitcherProps = {
  current: ToolView | 'tools';
  onNavigate: (view: ToolView | 'tools') => void;
};

const toolNavigation: Array<{ view: ToolView | 'tools'; labelKey: TranslationKey; icon: typeof Ruler }> = [
  { view: 'tools', labelKey: 'toolsBack', icon: LayoutGrid },
  { view: 'line-calculator', labelKey: 'lineCalcNav', icon: Ruler },
  { view: 'groundbait-calculator', labelKey: 'groundbaitNav', icon: Wheat },
  { view: 'bait-picker', labelKey: 'baitPickerNav', icon: Worm },
  { view: 'packing-list', labelKey: 'packingListNav', icon: Backpack },
  { view: 'rod-picker', labelKey: 'rodPickerNav', icon: SlidersHorizontal },
  { view: 'fish-id', labelKey: 'fishIdNav', icon: Camera },
  { view: 'fishing-timer', labelKey: 'fishingTimerNav', icon: Timer },
  { view: 'catch-stats', labelKey: 'catchStatsNav', icon: BarChart3 },
  { view: 'personal-records', labelKey: 'recordsNav', icon: Trophy },
];

export function ToolSwitcher({ current, onNavigate }: ToolSwitcherProps) {
  const { t } = useLanguage();

  return (
    <nav aria-label={t('toolsHubNav')} className="scrollbar-hidden -mx-3 mt-6 flex gap-2 overflow-x-auto px-3 pb-1">
      {toolNavigation.map(({ view, labelKey, icon: Icon }) => {
        const active = current === view;
        return (
          <button
            key={view}
            type="button"
            onClick={() => onNavigate(view)}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition sm:text-[13px] ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_0_24px_-8px_var(--glow)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
            }`}
          >
            <Icon size={14} className="shrink-0" />
            {t(labelKey)}
          </button>
        );
      })}
    </nav>
  );
}
