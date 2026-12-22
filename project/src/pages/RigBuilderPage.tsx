import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Anchor,
  Cable,
  Check,
  CircleCheck,
  CircleDot,
  Copy,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  TriangleAlert,
  Wrench,
} from 'lucide-react';
import { fishIds, getFishName } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import {
  defaultRigSelection,
  getRigWarnings,
  loadRigs,
  rigBaits,
  rigHooks,
  rigKinds,
  rigLeaders,
  rigLines,
  rigPresets,
  rigWeights,
  saveRigs,
} from '@/data/rigBuilder';
import type { RigKind, RigPreset, RigSelection, SavedRig } from '@/data/rigBuilder';
import { pickLocalized } from '@/data/localize';
import { fieldLabelClass, ghostButtonClass, inputClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { formatNumber } from '@/lib/format';

const selectClass = `${inputClass} appearance-none font-semibold`;

function newRigId(): string {
  return `rig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

type RigBuilderPageProps = {
  initialFishId?: FishId;
};

export function RigBuilderPage({ initialFishId }: RigBuilderPageProps) {
  const { t, language } = useLanguage();
  const [rigs, setRigs] = useState<SavedRig[]>(() => loadRigs());
  const [selection, setSelection] = useState<RigSelection>(() => ({
    ...defaultRigSelection,
    ...(initialFishId ? { fishId: initialFishId } : {}),
  }));
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const touch = () => {
    if (error) setError(null);
    if (savedNotice) setSavedNotice(false);
  };

  const updateSelection = (patch: Partial<RigSelection>) => {
    setSelection((previous) => ({ ...previous, ...patch }));
    touch();
  };

  const line = useMemo(() => rigLines.find((item) => item.id === selection.lineId) ?? rigLines[0], [selection.lineId]);
  const leader = useMemo(
    () => rigLeaders.find((item) => item.id === selection.leaderId) ?? rigLeaders[0],
    [selection.leaderId],
  );
  const hook = useMemo(() => rigHooks.find((item) => item.id === selection.hookId) ?? rigHooks[0], [selection.hookId]);
  const weight = useMemo(
    () => rigWeights.find((item) => item.id === selection.weightId) ?? rigWeights[0],
    [selection.weightId],
  );
  const bait = useMemo(() => rigBaits.find((item) => item.id === selection.baitId) ?? rigBaits[0], [selection.baitId]);
  const kind = useMemo(() => rigKinds.find((item) => item.id === selection.kind) ?? rigKinds[0], [selection.kind]);

  const warnings = useMemo(() => getRigWarnings(selection), [selection]);
  const effectiveStrength = leader.material === 'none' ? line.strengthKg : Math.min(line.strengthKg, leader.strengthKg);

  const chain = [
    { key: 'line', icon: Cable, roleKey: 'rigLine' as const, value: pickLocalized(line.label, language) },
    { key: 'leader', icon: Link2, roleKey: 'rigLeader' as const, value: pickLocalized(leader.label, language) },
    { key: 'hook', icon: CircleDot, roleKey: 'rigHook' as const, value: pickLocalized(hook.label, language) },
    { key: 'weight', icon: Anchor, roleKey: 'rigWeight' as const, value: pickLocalized(weight.label, language) },
    { key: 'bait', icon: Sparkles, roleKey: 'rigBait' as const, value: pickLocalized(bait.label, language) },
  ];

  const isPresetActive = (preset: RigPreset) =>
    !editingId &&
    (Object.keys(preset.selection) as Array<keyof RigSelection>).every(
      (key) => preset.selection[key] === selection[key],
    );

  const applyPreset = (preset: RigPreset) => {
    setSelection({ ...preset.selection });
    setEditingId(null);
    setName(pickLocalized(preset.name, language));
    setError(null);
    setSavedNotice(false);
  };

  const resetAll = () => {
    setSelection({ ...defaultRigSelection });
    setName('');
    setEditingId(null);
    setError(null);
    setSavedNotice(false);
  };

  const scrollToForm = () => {
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const submitRig = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(t('rigError'));
      setSavedNotice(false);
      return;
    }
    const now = Date.now();
    const existing = editingId ? rigs.find((rig) => rig.id === editingId) : undefined;
    const rig: SavedRig = {
      ...selection,
      id: existing?.id ?? newRigId(),
      name: trimmedName.slice(0, 80),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const next = existing ? rigs.map((item) => (item.id === rig.id ? rig : item)) : [rig, ...rigs];
    if (!saveRigs(next)) {
      setError(t('rigStorageError'));
      setSavedNotice(false);
      return;
    }
    setRigs(next);
    setEditingId(rig.id);
    setName(rig.name);
    setError(null);
    setSavedNotice(true);
  };

  const startEdit = (rig: SavedRig) => {
    setEditingId(rig.id);
    setName(rig.name);
    setSelection({
      kind: rig.kind,
      fishId: rig.fishId,
      lineId: rig.lineId,
      leaderId: rig.leaderId,
      hookId: rig.hookId,
      weightId: rig.weightId,
      baitId: rig.baitId,
    });
    setError(null);
    setSavedNotice(false);
    scrollToForm();
  };

  const duplicateRig = (rig: SavedRig) => {
    let suffix = 2;
    let candidate = `${rig.name} (${suffix})`;
    while (rigs.some((item) => item.name === candidate)) {
      suffix += 1;
      candidate = `${rig.name} (${suffix})`;
    }
    setEditingId(null);
    setName(candidate);
    setSelection({
      kind: rig.kind,
      fishId: rig.fishId,
      lineId: rig.lineId,
      leaderId: rig.leaderId,
      hookId: rig.hookId,
      weightId: rig.weightId,
      baitId: rig.baitId,
    });
    setError(null);
    setSavedNotice(false);
    scrollToForm();
  };

  const removeRig = (id: string) => {
    const next = rigs.filter((rig) => rig.id !== id);
    if (!saveRigs(next)) {
      setError(t('rigStorageError'));
      return;
    }
    setRigs(next);
    if (editingId === id) {
      setEditingId(null);
      setName('');
    }
    setError(null);
    setSavedNotice(false);
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('rigBuilderNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('rigBuilderTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('rigBuilderText')}</p>
      </div>

      {/* Presets */}
      <section className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Sparkles size={17} className="text-[var(--accent)]" />
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">{t('rigPresets')}</h2>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--ink-2)]">{t('rigPresetsHint')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {rigPresets.map((preset) => {
            const active = isPresetActive(preset);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                aria-pressed={active}
                className={`rounded-full border px-3.5 py-2 text-xs font-bold transition sm:text-[13px] ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_0_24px_-8px_var(--glow)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]'
                }`}
              >
                {pickLocalized(preset.name, language)}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        {/* Builder form */}
        <div ref={formRef} className="scroll-mt-24">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Wrench size={17} className="text-[var(--accent)]" />
              <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                {editingId ? t('rigUpdate') : t('rigBuilderTitle')}
              </h2>
            </div>

            <form onSubmit={submitRig} noValidate className="mt-5 grid gap-4">
              <div>
                <label htmlFor="rig-name" className={fieldLabelClass}>
                  {t('rigName')}
                </label>
                <input
                  id="rig-name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    touch();
                  }}
                  maxLength={80}
                  placeholder={t('rigNamePlaceholder')}
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rig-kind" className={fieldLabelClass}>
                    {t('rigKind')}
                  </label>
                  <select
                    id="rig-kind"
                    value={selection.kind}
                    onChange={(event) => updateSelection({ kind: event.target.value as RigKind })}
                    className={selectClass}
                  >
                    {rigKinds.map((item) => (
                      <option key={item.id} value={item.id}>
                        {pickLocalized(item.label, language)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rig-fish" className={fieldLabelClass}>
                    {t('rigFish')}
                  </label>
                  <select
                    id="rig-fish"
                    value={selection.fishId}
                    onChange={(event) => updateSelection({ fishId: event.target.value as FishId })}
                    className={selectClass}
                  >
                    {fishIds.map((id) => (
                      <option key={id} value={id}>
                        {getFishName(id, language)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rig-line" className={fieldLabelClass}>
                    {t('rigLine')}
                  </label>
                  <select
                    id="rig-line"
                    value={selection.lineId}
                    onChange={(event) => updateSelection({ lineId: event.target.value })}
                    className={selectClass}
                  >
                    {rigLines.map((item) => (
                      <option key={item.id} value={item.id}>
                        {pickLocalized(item.label, language)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rig-leader" className={fieldLabelClass}>
                    {t('rigLeader')}
                  </label>
                  <select
                    id="rig-leader"
                    value={selection.leaderId}
                    onChange={(event) => updateSelection({ leaderId: event.target.value })}
                    className={selectClass}
                  >
                    {rigLeaders.map((item) => (
                      <option key={item.id} value={item.id}>
                        {pickLocalized(item.label, language)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rig-hook" className={fieldLabelClass}>
                    {t('rigHook')}
                  </label>
                  <select
                    id="rig-hook"
                    value={selection.hookId}
                    onChange={(event) => updateSelection({ hookId: event.target.value })}
                    className={selectClass}
                  >
                    {rigHooks.map((item) => (
                      <option key={item.id} value={item.id}>
                        {pickLocalized(item.label, language)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rig-weight" className={fieldLabelClass}>
                    {t('rigWeight')}
                  </label>
                  <select
                    id="rig-weight"
                    value={selection.weightId}
                    onChange={(event) => updateSelection({ weightId: event.target.value })}
                    className={selectClass}
                  >
                    {rigWeights.map((item) => (
                      <option key={item.id} value={item.id}>
                        {pickLocalized(item.label, language)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="rig-bait" className={fieldLabelClass}>
                  {t('rigBait')}
                </label>
                <select
                  id="rig-bait"
                  value={selection.baitId}
                  onChange={(event) => updateSelection({ baitId: event.target.value })}
                  className={selectClass}
                >
                  {rigBaits.map((item) => (
                    <option key={item.id} value={item.id}>
                      {pickLocalized(item.label, language)}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--error-text)]"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button type="submit" className={`${primaryButtonClass} flex-1 px-5 py-3 text-xs`}>
                  {editingId ? <Check size={15} /> : <Plus size={15} />}
                  {editingId ? t('rigUpdate') : t('rigSave')}
                </button>
                <button type="button" onClick={resetAll} className={`${ghostButtonClass} px-4 py-3 text-xs`}>
                  <RotateCcw size={15} /> {t('rigReset')}
                </button>
              </div>

              {savedNotice && (
                <p
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent)]"
                >
                  <Check size={14} /> {t('rigSaved')}
                </p>
              )}
            </form>
          </section>
        </div>

        {/* Live preview */}
        <div className="lg:sticky lg:top-24">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <p className="eyebrow">{t('rigPreview')}</p>
            <h2 className="mt-2 break-words font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[var(--ink)]">
              {name.trim() || t('rigUntitled')}
            </h2>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent)]">
                {pickLocalized(kind.label, language)}
              </span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-2)]">
                {getFishName(selection.fishId, language)}
              </span>
            </div>

            <ol className="relative ml-4 mt-5 grid gap-3 border-l border-dashed border-[var(--border-strong)] pl-6">
              {chain.map(({ key, icon: Icon, roleKey, value }) => (
                <li key={key} className="relative">
                  <span className="absolute -left-[40px] top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--surface)] text-[var(--accent)]">
                    <Icon size={15} />
                  </span>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                      {t(roleKey)}
                    </p>
                    <p className="mt-0.5 text-sm font-bold leading-snug text-[var(--ink)]">{value}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                  {t('rigStrength')}
                </p>
                <p className="mt-1 font-display text-sm font-bold text-[var(--ink)]">
                  {formatNumber(effectiveStrength, language)} {t('rigKg')}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                  {t('rigTotalWeight')}
                </p>
                <p className="mt-1 font-display text-sm font-bold text-[var(--ink)]">
                  {formatNumber(weight.grams, language, 0)} {t('rigG')}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                  {t('rigHookSize')}
                </p>
                <p className="mt-1 font-display text-sm font-bold text-[var(--ink)]">
                  {pickLocalized(hook.label, language)}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--border)] pt-5">
              <h3 className="font-display text-base font-bold text-[var(--ink)]">{t('rigCompatibility')}</h3>
              {warnings.length === 0 ? (
                <p className="mt-3 flex items-start gap-2 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 text-sm leading-6 text-[var(--ink-2)]">
                  <CircleCheck size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                  {t('rigAllGood')}
                </p>
              ) : (
                <ul className="mt-3 grid gap-2">
                  {warnings.map((warningKey) => (
                    <li
                      key={warningKey}
                      className="flex items-start gap-2 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-3.5 py-2.5 text-sm leading-6 text-[var(--error-text)]"
                    >
                      <TriangleAlert size={15} className="mt-1 shrink-0" />
                      <span>{t(warningKey)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Saved rigs */}
      <section className="mt-10">
        <p className="eyebrow">{t('rigSavedList')}</p>
        {rigs.length === 0 ? (
          <div className="mt-3 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
            <Wrench size={36} className="mx-auto text-[var(--muted)]" />
            <p className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{t('rigSavedEmptyTitle')}</p>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[var(--ink-2)]">{t('rigSavedEmptyText')}</p>
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rigs.map((rig) => {
              const rigKind = rigKinds.find((item) => item.id === rig.kind) ?? rigKinds[0];
              const rigLine = rigLines.find((item) => item.id === rig.lineId) ?? rigLines[0];
              const rigLeader = rigLeaders.find((item) => item.id === rig.leaderId) ?? rigLeaders[0];
              const rigHook = rigHooks.find((item) => item.id === rig.hookId) ?? rigHooks[0];
              const rigWeight = rigWeights.find((item) => item.id === rig.weightId) ?? rigWeights[0];
              const rigBait = rigBaits.find((item) => item.id === rig.baitId) ?? rigBaits[0];
              const active = editingId === rig.id;
              return (
                <article
                  key={rig.id}
                  className={`flex flex-col rounded-3xl border bg-[var(--surface)] p-5 ${
                    active ? 'border-[var(--accent-border)] shadow-[0_20px_44px_-26px_var(--glow)]' : 'border-[var(--border)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-display text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
                        {rig.name}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--accent)]">
                          {pickLocalized(rigKind.label, language)}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--ink-2)]">
                          {getFishName(rig.fishId, language)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-4 grid gap-1.5 text-xs">
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 font-semibold text-[var(--muted)]">{t('rigLine')}</dt>
                      <dd className="min-w-0 font-bold text-[var(--ink-2)]">{pickLocalized(rigLine.label, language)}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 font-semibold text-[var(--muted)]">{t('rigLeader')}</dt>
                      <dd className="min-w-0 font-bold text-[var(--ink-2)]">{pickLocalized(rigLeader.label, language)}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 font-semibold text-[var(--muted)]">{t('rigHook')}</dt>
                      <dd className="min-w-0 font-bold text-[var(--ink-2)]">
                        {pickLocalized(rigHook.label, language)} · {pickLocalized(rigWeight.label, language)}
                      </dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-24 shrink-0 font-semibold text-[var(--muted)]">{t('rigBait')}</dt>
                      <dd className="min-w-0 font-bold text-[var(--ink-2)]">{pickLocalized(rigBait.label, language)}</dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
                    <button
                      type="button"
                      onClick={() => startEdit(rig)}
                      className={`${ghostButtonClass} px-3.5 py-2 text-xs`}
                    >
                      <Pencil size={13} /> {t('diaryEdit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateRig(rig)}
                      className={`${ghostButtonClass} px-3.5 py-2 text-xs`}
                    >
                      <Copy size={13} /> {t('rigDuplicate')}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRig(rig.id)}
                      aria-label={t('diaryDelete')}
                      title={t('diaryDelete')}
                      className="ml-auto flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--error-border)] hover:bg-[var(--error-bg)] hover:text-[var(--error-text)]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
