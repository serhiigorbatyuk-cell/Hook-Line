import { useMemo, useState } from 'react';
import { Anchor, ArrowRight, Info, SlidersHorizontal, Sparkles, Star } from 'lucide-react';
import { fishIds, getFishName } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { pickLocalized } from '@/data/localize';
import { getRodRecommendations, rodBudgets, rodStyleOrder, rodStyles } from '@/data/rodPicker';
import type { RodBudgetId, RodStyleId } from '@/data/rodPicker';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { ToolView } from '@/lib/ui';
import { currency, fieldLabelClass, ghostButtonClass, inputClass, primaryButtonClass, useLanguage } from '@/lib/ui';

type RodPickerPageProps = {
  onNavigateTool: (view: ToolView | 'tools') => void;
  onOpenProduct: (productId: string) => void;
  onOpenCatalogRods: () => void;
};

const selectClass = `${inputClass} appearance-none font-semibold`;

export function RodPickerPage({ onNavigateTool, onOpenProduct, onOpenCatalogRods }: RodPickerPageProps) {
  const { t, language } = useLanguage();
  const [style, setStyle] = useState<RodStyleId>('spinning');
  const [fishId, setFishId] = useState<FishId | 'any'>('any');
  const [budget, setBudget] = useState<RodBudgetId>('any');

  const recommendations = useMemo(
    () => getRodRecommendations(language, style, fishId, budget),
    [language, style, fishId, budget],
  );
  const [best, ...others] = recommendations;

  const scoreLabel = (score: number) => `${t('rodPickerMatch')} ${score}%`;

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('rodPickerNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('rodPickerTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('rodPickerText')}</p>
      </div>

      <ToolSwitcher current="rod-picker" onNavigate={onNavigateTool} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start">
        <div className="grid gap-4">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              <SlidersHorizontal size={17} className="text-[var(--accent)]" />
              {t('rodPickerStyle')}
            </h2>
            <div className="mt-3.5 grid gap-2" role="group" aria-label={t('rodPickerStyle')}>
              {rodStyleOrder.map((styleId) => {
                const item = rodStyles.find((entry) => entry.id === styleId);
                if (!item) return null;
                const active = style === styleId;
                return (
                  <button
                    key={styleId}
                    type="button"
                    onClick={() => setStyle(styleId)}
                    aria-pressed={active}
                    className={`rounded-2xl border px-4 py-3 text-left transition ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft-2)] shadow-[0_0_24px_-10px_var(--glow)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--accent-border)]'
                    }`}
                  >
                    <span className={`block text-sm font-bold ${active ? 'text-[var(--accent)]' : 'text-[var(--ink)]'}`}>
                      {pickLocalized(item.label, language)}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-[var(--ink-2)]">
                      {pickLocalized(item.summary, language)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div>
              <label htmlFor="rod-fish" className={fieldLabelClass}>
                {t('rodPickerFish')}
              </label>
              <select
                id="rod-fish"
                value={fishId}
                onChange={(event) => setFishId(event.target.value as FishId | 'any')}
                className={selectClass}
              >
                <option value="any">{t('rodPickerAnyFish')}</option>
                {fishIds.map((id) => (
                  <option key={id} value={id}>
                    {getFishName(id, language)}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5">
              <p className={fieldLabelClass}>{t('rodPickerBudget')}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t('rodPickerBudget')}>
                {rodBudgets.map((item) => {
                  const active = budget === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBudget(item.id)}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                      }`}
                    >
                      {t(item.labelKey)}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        <div className="grid min-w-0 gap-4">
          {!best ? (
            <section className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
              <Anchor size={36} className="mx-auto text-[var(--muted)]" />
              <p className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{t('rodPickerEmptyTitle')}</p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[var(--ink-2)]">
                {t('rodPickerEmptyText')}
              </p>
              <button
                type="button"
                onClick={() => setBudget('any')}
                className={`${primaryButtonClass} mt-5 px-5 py-3 text-xs`}
              >
                {t('rodPickerEmptyAction')}
              </button>
            </section>
          ) : (
            <>
              <article className="relative overflow-hidden rounded-3xl border border-[var(--accent-border)] bg-[var(--surface)] p-5 shadow-[0_24px_52px_-30px_var(--glow)] sm:p-6">
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--accent-soft)] blur-3xl" />
                <div className="relative grid gap-5 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
                  <img
                    src={best.product.image}
                    alt={best.product.imageAlt}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] object-cover sm:aspect-[4/5]"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent)] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--accent-ink)]">
                        <Sparkles size={12} /> {t('rodPickerBest')}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
                        {scoreLabel(best.score)}
                      </span>
                    </div>

                    <h2 className="mt-3.5 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                      {best.product.name}
                    </h2>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                        <Star size={13} fill="currentColor" strokeWidth={0} /> {best.product.rating.toFixed(1)}
                      </span>
                      {best.product.badge && <span>{best.product.badge}</span>}
                      {best.fishMatch !== null && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${
                            best.fishMatch
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--muted)]'
                          }`}
                        >
                          {best.fishMatch ? t('rodPickerFishMatch') : t('rodPickerFishOther')}
                        </span>
                      )}
                    </p>

                    <p className="mt-3 text-sm leading-6 text-[var(--ink-2)]">{best.product.description}</p>

                    <div className="mt-4 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                        {t('rodPickerWhy')}
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">
                        {pickLocalized(best.reason, language)}
                      </p>
                    </div>

                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {best.product.specs.map((spec) => (
                        <li
                          key={spec}
                          className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-2)]"
                        >
                          {spec}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-display text-2xl font-bold text-[var(--ink)]">{currency(best.product.price)}</p>
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(best.product.id)}
                          className={`${primaryButtonClass} px-5 py-2.5 text-xs`}
                        >
                          {t('rodPickerOpen')} <ArrowRight size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigateTool('line-calculator')}
                          className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
                        >
                          {t('rodPickerLineCalc')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {others.length > 0 && (
                <section aria-label={t('rodPickerAlso')}>
                  <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                    {t('rodPickerAlso')}
                  </h2>
                  <div className="mt-3 grid gap-3">
                    {others.map((item) => (
                      <article
                        key={item.rod.id}
                        className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:p-5"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.imageAlt}
                          loading="lazy"
                          className="h-28 w-full rounded-xl bg-[var(--surface-2)] object-cover sm:h-24"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="min-w-0 font-display text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
                              {item.product.name}
                            </h3>
                            <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--muted)]">
                              {scoreLabel(item.score)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">
                            {pickLocalized(item.reason, language)}
                          </p>
                          {item.fishMatch === false && (
                            <p className="mt-1.5 text-[11px] font-semibold text-[var(--muted)]">
                              {t('rodPickerFishOther')}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <p className="font-display text-lg font-bold text-[var(--ink)]">{currency(item.product.price)}</p>
                          <button
                            type="button"
                            onClick={() => onOpenProduct(item.product.id)}
                            className={`${ghostButtonClass} shrink-0 px-3.5 py-2 text-xs`}
                          >
                            {t('rodPickerOpen')} <ArrowRight size={13} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
                <Info size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                {t('rodPickerHint')}
              </p>
              <button
                type="button"
                onClick={onOpenCatalogRods}
                className={`${ghostButtonClass} shrink-0 px-4 py-2.5 text-xs`}
              >
                {t('rodPickerCatalog')} <ArrowRight size={14} />
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
