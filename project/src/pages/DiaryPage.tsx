import { useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  CalendarDays,
  Camera,
  Check,
  Fish as FishIcon,
  ImagePlus,
  MapPin,
  NotebookPen,
  Pencil,
  Ruler,
  Scale,
  Trash2,
} from 'lucide-react';
import {
  continentIds,
  continentLabelKeys,
  fishIds,
  getFishName,
  getWaterbodies,
} from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { loadDiaryEntries, saveDiaryEntries } from '@/data/diary';
import type { DiaryEntry } from '@/data/diary';
import { fieldLabelClass, ghostButtonClass, inputClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { formatDisplayDate, formatNumber } from '@/lib/format';
import { compressImageFile } from '@/lib/image';

type DiaryPageProps = {
  initialWaterId?: string;
  initialFishId?: FishId;
  onOpenWater: (waterId: string) => void;
  onOpenFishGuide: (fishId?: FishId) => void;
};

const notesClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--placeholder)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)]';

function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function DiaryPage({ initialWaterId, initialFishId, onOpenWater, onOpenFishGuide }: DiaryPageProps) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const waterById = useMemo(() => new Map(waterbodies.map((water) => [water.id, water])), [waterbodies]);
  const waterGroups = useMemo(() => {
    const groups: Array<{ key: string; label: string; waters: typeof waterbodies }> = [];
    const ukrainian = waterbodies.filter((water) => water.ukrainian);
    if (ukrainian.length > 0) {
      groups.push({ key: 'ukraine', label: t('mapFilterUkraine'), waters: ukrainian });
    }
    for (const continent of continentIds) {
      const waters = waterbodies.filter((water) => !water.ukrainian && water.continent === continent);
      if (waters.length > 0) {
        groups.push({ key: continent, label: t(continentLabelKeys[continent]), waters });
      }
    }
    return groups;
  }, [waterbodies, t]);

  const [entries, setEntries] = useState<DiaryEntry[]>(() => loadDiaryEntries());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [photo, setPhoto] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [fishId, setFishId] = useState<FishId | ''>(() =>
    initialFishId && fishIds.includes(initialFishId) ? initialFishId : '',
  );
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [date, setDate] = useState(() => todayIso());
  const [waterId, setWaterId] = useState<string>(() =>
    initialWaterId && waterbodies.some((water) => water.id === initialWaterId) ? initialWaterId : '',
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setPhoto('');
    setFishId('');
    setWeight('');
    setLength('');
    setDate(todayIso());
    setWaterId('');
    setNotes('');
    setError(null);
  };

  const touch = () => {
    if (error) setError(null);
    if (savedNotice) setSavedNotice(false);
  };

  const handlePhotoFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      setError(t('diaryPhotoError'));
      return;
    }
    setPhotoBusy(true);
    setError(null);
    setSavedNotice(false);
    try {
      const dataUrl = await compressImageFile(file);
      setPhoto(dataUrl);
    } catch {
      setError(t('diaryPhotoError'));
    } finally {
      setPhotoBusy(false);
    }
  };

  const submitEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedWeight = weight.trim() ? Number(weight.replace(',', '.')) : undefined;
    const parsedLength = length.trim() ? Number(length.replace(',', '.')) : undefined;
    const invalidWeight = parsedWeight !== undefined && (!Number.isFinite(parsedWeight) || parsedWeight <= 0);
    const invalidLength = parsedLength !== undefined && (!Number.isFinite(parsedLength) || parsedLength <= 0);
    if (!waterId || !date || invalidWeight || invalidLength) {
      setError(t('diaryError'));
      setSavedNotice(false);
      return;
    }

    const existing = editingId ? entries.find((entry) => entry.id === editingId) : undefined;
    const entry: DiaryEntry = {
      id: existing?.id ?? `catch-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      photo: photo || undefined,
      fishId: fishId || undefined,
      weight: parsedWeight,
      length: parsedLength,
      date,
      waterId,
      notes: notes.trim().slice(0, 2000),
      createdAt: existing?.createdAt ?? Date.now(),
    };
    const next = existing
      ? entries.map((item) => (item.id === entry.id ? entry : item))
      : [entry, ...entries];
    if (!saveDiaryEntries(next)) {
      setError(t('diaryStorageError'));
      setSavedNotice(false);
      return;
    }
    setEntries(next);
    resetForm();
    setSavedNotice(true);
  };

  const startEdit = (entry: DiaryEntry) => {
    setEditingId(entry.id);
    setPhoto(entry.photo ?? '');
    setFishId(entry.fishId ?? '');
    setWeight(entry.weight !== undefined ? String(entry.weight) : '');
    setLength(entry.length !== undefined ? String(entry.length) : '');
    setDate(entry.date);
    setWaterId(entry.waterId);
    setNotes(entry.notes);
    setError(null);
    setSavedNotice(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const removeEntry = (id: string) => {
    const next = entries.filter((entry) => entry.id !== id);
    if (!saveDiaryEntries(next)) {
      setError(t('diaryStorageError'));
      return;
    }
    setEntries(next);
    if (editingId === id) resetForm();
    setError(null);
  };

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
    [entries],
  );

  const stats = useMemo(() => {
    let totalWeight = 0;
    let heftiest: DiaryEntry | undefined;
    let longest: DiaryEntry | undefined;
    const waters = new Set<string>();
    for (const entry of entries) {
      if (entry.weight !== undefined) {
        totalWeight += entry.weight;
        if (!heftiest || entry.weight > (heftiest.weight ?? 0)) heftiest = entry;
      }
      if (entry.length !== undefined && (!longest || entry.length > (longest.length ?? 0))) {
        longest = entry;
      }
      waters.add(entry.waterId);
    }
    return { totalWeight, heftiest, longest, waters: waters.size };
  }, [entries]);

  const statSub = (entry: DiaryEntry | undefined) => {
    if (!entry) return '';
    if (entry.fishId) return getFishName(entry.fishId, language);
    return waterById.get(entry.waterId)?.name ?? '';
  };

  const statCards = [
    {
      icon: NotebookPen,
      label: t('diaryTotalCatches'),
      value: formatNumber(entries.length, language, 0),
      sub: '',
    },
    {
      icon: Scale,
      label: t('diaryTotalWeight'),
      value: `${formatNumber(stats.totalWeight, language)} ${t('diaryKg')}`,
      sub: '',
    },
    {
      icon: FishIcon,
      label: t('diaryBestCatch'),
      value: stats.heftiest?.weight !== undefined
        ? `${formatNumber(stats.heftiest.weight, language)} ${t('diaryKg')}`
        : '—',
      sub: statSub(stats.heftiest),
    },
    {
      icon: Ruler,
      label: t('diaryLongest'),
      value: stats.longest?.length !== undefined
        ? `${formatNumber(stats.longest.length, language)} ${t('diaryCm')}`
        : '—',
      sub: statSub(stats.longest),
    },
    {
      icon: MapPin,
      label: t('diaryWatersVisited'),
      value: formatNumber(stats.waters, language, 0),
      sub: '',
    },
  ];

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="mb-7 max-w-3xl">
        <p className="eyebrow">{t('diaryEyebrow')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('diaryTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('diaryText')}</p>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" aria-label={t('diaryEyebrow')}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                <Icon size={14} className="shrink-0 text-[var(--accent)]" /> {card.label}
              </div>
              <p className="mt-2 font-display text-xl font-bold leading-tight text-[var(--ink)] sm:text-2xl">
                {card.value}
              </p>
              {card.sub && <p className="mt-1 line-clamp-1 text-[11px] font-semibold text-[var(--muted)]">{card.sub}</p>}
            </div>
          );
        })}
      </section>

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <form
          onSubmit={submitEntry}
          noValidate
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
        >
          <p className="flex items-center gap-2 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
            <NotebookPen size={18} className="text-[var(--accent)]" />
            {editingId ? t('diaryEditTitle') : t('diaryFormTitle')}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <span className={fieldLabelClass}>{t('diaryPhoto')}</span>
              <div className="overflow-hidden rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)]">
                {photo ? (
                  <img src={photo} alt={t('diaryPhotoAlt')} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={photoBusy}
                    className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 px-4 text-center text-[var(--muted)] transition hover:bg-[var(--surface-3)] hover:text-[var(--ink)] disabled:cursor-wait disabled:opacity-60"
                  >
                    <ImagePlus size={30} className="text-[var(--accent)]" />
                    <span className="text-sm font-bold">
                      {photoBusy ? t('diaryPhotoProcessing') : t('diaryPhotoChoose')}
                    </span>
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handlePhotoFile}
                aria-label={t('diaryPhoto')}
              />
              <p className="mt-2 text-[11px] font-semibold text-[var(--muted)]">{t('diaryPhotoHint')}</p>
              {photo && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={photoBusy}
                    className={`${ghostButtonClass} px-3 py-2 text-[11px]`}
                  >
                    <Camera size={13} /> {photoBusy ? t('diaryPhotoProcessing') : t('diaryPhotoChange')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoto('');
                      setSavedNotice(false);
                    }}
                    disabled={photoBusy}
                    className={`${ghostButtonClass} px-3 py-2 text-[11px]`}
                  >
                    <Trash2 size={13} /> {t('diaryPhotoRemove')}
                  </button>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="diary-fish" className={fieldLabelClass}>
                {t('diaryFish')}
              </label>
              <select
                id="diary-fish"
                value={fishId}
                onChange={(event) => {
                  setFishId(event.target.value as FishId | '');
                  touch();
                }}
                className={`${inputClass} appearance-none`}
              >
                <option value="">{t('diaryFishNone')}</option>
                {fishIds.map((id) => (
                  <option key={id} value={id}>
                    {getFishName(id, language)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="diary-weight" className={fieldLabelClass}>
                  {t('diaryWeight')}
                </label>
                <input
                  id="diary-weight"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={weight}
                  onChange={(event) => {
                    setWeight(event.target.value);
                    touch();
                  }}
                  placeholder="0.0"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="diary-length" className={fieldLabelClass}>
                  {t('diaryLength')}
                </label>
                <input
                  id="diary-length"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  value={length}
                  onChange={(event) => {
                    setLength(event.target.value);
                    touch();
                  }}
                  placeholder="0"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="diary-date" className={fieldLabelClass}>
                {t('diaryDate')}
              </label>
              <input
                id="diary-date"
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  touch();
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="diary-water" className={fieldLabelClass}>
                {t('diaryWater')}
              </label>
              <select
                id="diary-water"
                value={waterId}
                onChange={(event) => {
                  setWaterId(event.target.value);
                  touch();
                }}
                className={`${inputClass} appearance-none`}
              >
                <option value="">{t('diaryWaterChoose')}</option>
                {waterGroups.map((group) => (
                  <optgroup key={group.key} label={group.label}>
                    {group.waters.map((water) => (
                      <option key={water.id} value={water.id}>
                        {water.name} · {water.region}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="diary-notes" className={fieldLabelClass}>
                {t('diaryNotes')}
              </label>
              <textarea
                id="diary-notes"
                rows={3}
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  touch();
                }}
                maxLength={2000}
                placeholder={t('diaryNotesPlaceholder')}
                className={notesClass}
              />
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
                <NotebookPen size={15} /> {editingId ? t('diaryUpdate') : t('diarySave')}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setSavedNotice(false);
                  }}
                  className={`${ghostButtonClass} px-4 py-3 text-xs`}
                >
                  {t('diaryCancel')}
                </button>
              )}
            </div>

            {savedNotice && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent)]"
              >
                <Check size={14} /> {t('diarySaved')}
              </p>
            )}
          </div>
        </form>

        <section className="min-w-0">
          <p className="eyebrow">{t('diaryListTitle')}</p>

          {sortedEntries.length === 0 ? (
            <div className="mt-3 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
              <FishIcon size={38} className="mx-auto text-[var(--muted)]" />
              <p className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{t('diaryEmptyTitle')}</p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[var(--ink-2)]">{t('diaryEmptyText')}</p>
            </div>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {sortedEntries.map((entry) => {
                const water = waterById.get(entry.waterId);
                const entryFishId = entry.fishId;
                return (
                  <article
                    key={entry.id}
                    className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]"
                  >
                    {entry.photo ? (
                      <img
                        src={entry.photo}
                        alt={t('diaryPhotoAlt')}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center bg-[var(--surface-2)]">
                        <FishIcon size={42} className="text-[var(--muted)]" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {entryFishId ? (
                            <button
                              type="button"
                              onClick={() => onOpenFishGuide(entryFishId)}
                              className="block max-w-full truncate text-left font-display text-lg font-bold text-[var(--ink)] transition hover:text-[var(--accent)]"
                            >
                              {getFishName(entryFishId, language)}
                            </button>
                          ) : (
                            <p className="truncate font-display text-lg font-bold text-[var(--muted)]">
                              {t('diaryFishNone')}
                            </p>
                          )}
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted)]">
                            <CalendarDays size={12} className="text-[var(--accent)]" />
                            {formatDisplayDate(entry.date, language)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            aria-label={t('diaryEdit')}
                            title={t('diaryEdit')}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeEntry(entry.id)}
                            aria-label={t('diaryDelete')}
                            title={t('diaryDelete')}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--error-border)] hover:bg-[var(--error-bg)] hover:text-[var(--error-text)]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {(entry.weight !== undefined || entry.length !== undefined) && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {entry.weight !== undefined && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
                              <Scale size={12} /> {formatNumber(entry.weight, language)} {t('diaryKg')}
                            </span>
                          )}
                          {entry.length !== undefined && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-bold text-[var(--ink-2)]">
                              <Ruler size={12} className="text-[var(--accent)]" />{' '}
                              {formatNumber(entry.length, language)} {t('diaryCm')}
                            </span>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenWater(entry.waterId)}
                        className="mt-3 inline-flex items-center gap-1.5 self-start text-left text-xs font-bold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
                      >
                        <MapPin size={13} className="shrink-0" /> {water?.name ?? entry.waterId}
                      </button>

                      {entry.notes && (
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[var(--ink-2)]">{entry.notes}</p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
