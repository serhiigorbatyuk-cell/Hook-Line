import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Fish as FishIcon,
  MapPin,
  MoonStar,
  Pencil,
  Plus,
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
import { loadTrips, saveTrips, tripStatuses } from '@/data/tripCalendar';
import type { Trip, TripStatus } from '@/data/tripCalendar';
import { toIsoDate } from '@/data/biteCalendar';
import { fieldLabelClass, ghostButtonClass, inputClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { formatDisplayDate, localeFor } from '@/lib/format';
import type { LanguageCode, TranslationKey } from '@/data/translations';

type TripCalendarPageProps = {
  initialDate?: string;
  onOpenBiteCalendar: () => void;
  onOpenFishGuide: (fishId: FishId) => void;
};

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const statusMeta: Record<TripStatus, { labelKey: TranslationKey; className: string }> = {
  planned: {
    labelKey: 'tripStatusPlanned',
    className: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]',
  },
  done: {
    labelKey: 'tripStatusDone',
    className: 'border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--ink)]',
  },
  cancelled: {
    labelKey: 'tripStatusCancelled',
    className: 'border-[var(--error-border)] bg-[var(--error-bg)] text-[var(--error-text)]',
  },
};

const notesClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-3 text-sm leading-6 text-[var(--ink)] outline-none transition placeholder:text-[var(--placeholder)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)]';

function validInitialDate(initialDate?: string): string {
  if (initialDate && datePattern.test(initialDate)) {
    const parsed = new Date(`${initialDate}T12:00:00`);
    if (!Number.isNaN(parsed.getTime())) return initialDate;
  }
  return toIsoDate(new Date());
}

function formatLongDate(iso: string, language: LanguageCode): string {
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  try {
    return parsed.toLocaleDateString(localeFor(language), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function monthLabel(year: number, month: number, language: LanguageCode): string {
  try {
    return new Date(year, month, 1).toLocaleDateString(localeFor(language), { month: 'long', year: 'numeric' });
  } catch {
    return `${month + 1}.${year}`;
  }
}

function weekdayLabels(language: LanguageCode): string[] {
  const labels: string[] = [];
  for (let index = 0; index < 7; index += 1) {
    // 1 January 2024 was a Monday.
    const date = new Date(2024, 0, 1 + index);
    try {
      labels.push(date.toLocaleDateString(localeFor(language), { weekday: 'short' }));
    } catch {
      labels.push(String(index + 1));
    }
  }
  return labels;
}

function newTripId(): string {
  return `trip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function TripCalendarPage({ initialDate, onOpenBiteCalendar, onOpenFishGuide }: TripCalendarPageProps) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const waterById = useMemo(() => new Map(waterbodies.map((water) => [water.id, water])), [waterbodies]);
  const waterGroups = useMemo(() => {
    const groups: Array<{ key: string; label: string; waters: ReturnType<typeof getWaterbodies> }> = [];
    const ukrainian = waterbodies.filter((water) => water.ukrainian);
    if (ukrainian.length > 0) groups.push({ key: 'ukraine', label: t('mapFilterUkraine'), waters: ukrainian });
    continentIds.forEach((continent) => {
      const waters = waterbodies.filter((water) => !water.ukrainian && water.continent === continent);
      if (waters.length > 0) groups.push({ key: continent, label: t(continentLabelKeys[continent]), waters });
    });
    return groups;
  }, [waterbodies, t]);

  const today = toIsoDate(new Date());
  const startIso = validInitialDate(initialDate);
  const startDate = new Date(`${startIso}T12:00:00`);

  const [trips, setTrips] = useState<Trip[]>(() => loadTrips());
  const [viewYear, setViewYear] = useState(startDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(startDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(startIso);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(startIso);
  const [time, setTime] = useState('');
  const [waterId, setWaterId] = useState('');
  const [fishId, setFishId] = useState<FishId | ''>('');
  const [status, setStatus] = useState<TripStatus>('planned');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const touch = () => {
    if (error) setError(null);
    if (savedNotice) setSavedNotice(false);
  };

  const resetForm = (nextDate?: string) => {
    setEditingId(null);
    setTitle('');
    setDate(nextDate ?? selectedDate);
    setTime('');
    setWaterId('');
    setFishId('');
    setStatus('planned');
    setNotes('');
    setError(null);
  };

  const tripsByDate = useMemo(() => {
    const map = new Map<string, Trip[]>();
    const ordered = [...trips].sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99') || a.createdAt - b.createdAt);
    ordered.forEach((trip) => {
      const list = map.get(trip.date) ?? [];
      list.push(trip);
      map.set(trip.date, list);
    });
    return map;
  }, [trips]);

  const monthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthTripsCount = useMemo(
    () => trips.filter((trip) => trip.date.startsWith(monthKey)).length,
    [trips, monthKey],
  );

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number } | null> = [];
    for (let index = 0; index < offset; index += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ iso: toIsoDate(new Date(viewYear, viewMonth, day)), day });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const weekdays = useMemo(() => weekdayLabels(language), [language]);
  const selectedTrips = tripsByDate.get(selectedDate) ?? [];

  const upcomingTrips = useMemo(
    () =>
      [...trips]
        .filter((trip) => trip.date >= today && trip.status !== 'cancelled')
        .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99:99').localeCompare(b.time || '99:99'))
        .slice(0, 6),
    [trips, today],
  );

  const goToMonth = (year: number, month: number, nextSelected?: string) => {
    const normalized = new Date(year, month, 1);
    const targetYear = normalized.getFullYear();
    const targetMonth = normalized.getMonth();
    setViewYear(targetYear);
    setViewMonth(targetMonth);
    if (nextSelected) {
      setSelectedDate(nextSelected);
      if (!editingId) setDate(nextSelected);
      return;
    }
    const prefix = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}`;
    if (!selectedDate.startsWith(prefix)) {
      const firstIso = toIsoDate(new Date(targetYear, targetMonth, 1));
      setSelectedDate(firstIso);
      if (!editingId) setDate(firstIso);
    }
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    goToMonth(next.getFullYear(), next.getMonth());
  };

  const goToToday = () => {
    const now = new Date(`${today}T12:00:00`);
    goToMonth(now.getFullYear(), now.getMonth(), today);
  };

  const selectDay = (iso: string) => {
    setSelectedDate(iso);
    if (!editingId) {
      setDate(iso);
      setError(null);
    }
  };

  const submitTrip = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const validDate = datePattern.test(date) && !Number.isNaN(new Date(`${date}T12:00:00`).getTime());
    if (!trimmedTitle || !validDate) {
      setError(t('tripError'));
      setSavedNotice(false);
      return;
    }
    const existing = editingId ? trips.find((trip) => trip.id === editingId) : undefined;
    const trip: Trip = {
      id: existing?.id ?? newTripId(),
      title: trimmedTitle.slice(0, 120),
      date,
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : '',
      waterId,
      fishId: fishId || undefined,
      status,
      notes: notes.trim().slice(0, 2000),
      createdAt: existing?.createdAt ?? Date.now(),
    };
    const next = existing ? trips.map((item) => (item.id === trip.id ? trip : item)) : [trip, ...trips];
    if (!saveTrips(next)) {
      setError(t('tripStorageError'));
      setSavedNotice(false);
      return;
    }
    setTrips(next);
    const savedYear = Number(trip.date.slice(0, 4));
    const savedMonth = Number(trip.date.slice(5, 7)) - 1;
    setViewYear(savedYear);
    setViewMonth(savedMonth);
    setSelectedDate(trip.date);
    resetForm(trip.date);
    setSavedNotice(true);
  };

  const startEdit = (trip: Trip) => {
    setEditingId(trip.id);
    setTitle(trip.title);
    setDate(trip.date);
    setTime(trip.time);
    setWaterId(trip.waterId);
    setFishId(trip.fishId ?? '');
    setStatus(trip.status);
    setNotes(trip.notes);
    setError(null);
    setSavedNotice(false);
    setSelectedDate(trip.date);
    const parsed = new Date(`${trip.date}T12:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const removeTrip = (id: string) => {
    const next = trips.filter((trip) => trip.id !== id);
    if (!saveTrips(next)) {
      setError(t('tripStorageError'));
      return;
    }
    setTrips(next);
    if (editingId === id) resetForm(selectedDate);
    setError(null);
  };

  const tripMeta = (trip: Trip) => {
    const water = trip.waterId ? waterById.get(trip.waterId) : undefined;
    return {
      water,
      fishName: trip.fishId ? getFishName(trip.fishId, language) : null,
      status: statusMeta[trip.status],
    };
  };

  const renderTripItem = (trip: Trip, compact = false) => {
    const meta = tripMeta(trip);
    return (
      <article
        key={trip.id}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {trip.time && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)]">
                  <Clock size={12} className="text-[var(--accent)]" />
                  {trip.time}
                </span>
              )}
              <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${meta.status.className}`}>
                {t(meta.status.labelKey)}
              </span>
            </div>
            <h4 className="mt-2 font-display text-base font-bold leading-snug text-[var(--ink)]">{trip.title}</h4>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => startEdit(trip)}
              aria-label={t('diaryEdit')}
              title={t('diaryEdit')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              onClick={() => removeTrip(trip.id)}
              aria-label={t('diaryDelete')}
              title={t('diaryDelete')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--error-border)] hover:bg-[var(--error-bg)] hover:text-[var(--error-text)]"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {(meta.water || meta.fishName) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-[var(--ink-2)]">
            {meta.water && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="shrink-0 text-[var(--accent)]" />
                {meta.water.name}
              </span>
            )}
            {trip.fishId && meta.fishName && (
              <button
                type="button"
                onClick={() => onOpenFishGuide(trip.fishId as FishId)}
                className="inline-flex items-center gap-1.5 text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
              >
                <FishIcon size={13} className="shrink-0" />
                {meta.fishName}
              </button>
            )}
          </div>
        )}

        {!compact && trip.notes && (
          <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-[var(--ink-2)]">{trip.notes}</p>
        )}
      </article>
    );
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="eyebrow">{t('tripCalendarNav')}</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
            {t('tripCalendarTitle')}
          </h1>
          <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('tripCalendarText')}</p>
        </div>
        <button type="button" onClick={onOpenBiteCalendar} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
          <MoonStar size={15} className="text-[var(--accent)]" /> {t('tripCalendarOpenBite')}
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        {/* Month calendar */}
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold capitalize tracking-[-0.02em] text-[var(--ink)] sm:text-2xl">
                {monthLabel(viewYear, viewMonth, language)}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[var(--muted)]">
                {t('tripCalendarTripsInMonth')}: <strong className="text-[var(--accent)]">{monthTripsCount}</strong>
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label={t('tripCalendarPrevMonth')}
                title={t('tripCalendarPrevMonth')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={goToToday}
                className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                {t('tripCalendarToday')}
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label={t('tripCalendarNextMonth')}
                title={t('tripCalendarNextMonth')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs leading-5 text-[var(--muted)]">{t('tripCalendarHint')}</p>

          <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5">
            {weekdays.map((label, index) => (
              <div
                key={index}
                className="pb-1 text-center text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--muted)] sm:text-[11px]"
              >
                {label}
              </div>
            ))}
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <span key={`empty-${index}`} aria-hidden="true" className="min-h-[44px] sm:min-h-[58px]" />;
              }
              const dayTrips = tripsByDate.get(cell.iso) ?? [];
              const selected = cell.iso === selectedDate;
              const isToday = cell.iso === today;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => selectDay(cell.iso)}
                  aria-pressed={selected}
                  aria-label={`${formatDisplayDate(cell.iso, language)}${isToday ? ` — ${t('tripCalendarToday')}` : ''}`}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl border px-0.5 py-1 text-sm font-bold transition sm:min-h-[58px] ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft-2)] text-[var(--accent)] shadow-[0_0_22px_-10px_var(--glow)]'
                      : dayTrips.length > 0
                        ? 'border-[var(--accent-border)] bg-[var(--surface-2)] text-[var(--ink)] hover:border-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--border-hover)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs sm:text-sm ${
                      isToday && !selected ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : ''
                    }`}
                  >
                    {cell.day}
                  </span>
                  <span className="flex h-1.5 items-center justify-center gap-0.5" aria-hidden="true">
                    {dayTrips.slice(0, 3).map((trip) => (
                      <span
                        key={trip.id}
                        className={`h-1.5 w-1.5 rounded-full ${
                          trip.status === 'cancelled'
                            ? 'bg-[var(--error-text)]'
                            : selected
                              ? 'bg-[var(--accent)]'
                              : 'bg-[var(--accent)] opacity-80'
                        }`}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected day + add/edit form */}
        <div className="grid gap-5">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <p className="eyebrow flex items-center gap-2">
              <CalendarDays size={13} className="text-[var(--accent)]" />
              {t('tripCalendarSelectedDay')}
            </p>
            <h2 className="mt-2 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
              {formatLongDate(selectedDate, language)}
            </h2>

            {selectedTrips.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-5 text-sm text-[var(--ink-2)]">
                {t('tripCalendarEmptyDay')}
              </p>
            ) : (
              <div className="mt-4 grid gap-3">{selectedTrips.map((trip) => renderTripItem(trip))}</div>
            )}
          </section>

          <div ref={formRef} className="scroll-mt-24">
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                {editingId ? (
                  <Pencil size={17} className="text-[var(--accent)]" />
                ) : (
                  <Plus size={18} className="text-[var(--accent)]" />
                )}
                <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {editingId ? t('tripCalendarEditTitle') : t('tripCalendarAdd')}
                </h2>
              </div>

              <form onSubmit={submitTrip} noValidate className="mt-5 grid gap-4">
                <div>
                  <label htmlFor="trip-title" className={fieldLabelClass}>
                    {t('tripTitle')}
                  </label>
                  <input
                    id="trip-title"
                    type="text"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      touch();
                    }}
                    maxLength={120}
                    placeholder={t('tripTitlePlaceholder')}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="trip-date" className={fieldLabelClass}>
                      {t('diaryDate')}
                    </label>
                    <input
                      id="trip-date"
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
                    <label htmlFor="trip-time" className={fieldLabelClass}>
                      {t('tripTime')}
                    </label>
                    <input
                      id="trip-time"
                      type="time"
                      value={time}
                      onChange={(event) => {
                        setTime(event.target.value);
                        touch();
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="trip-water" className={fieldLabelClass}>
                      {t('diaryWater')}
                    </label>
                    <select
                      id="trip-water"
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
                    <label htmlFor="trip-fish" className={fieldLabelClass}>
                      {t('diaryFish')}
                    </label>
                    <select
                      id="trip-fish"
                      value={fishId}
                      onChange={(event) => {
                        setFishId(event.target.value as FishId | '');
                        touch();
                      }}
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="">{t('tripNoFish')}</option>
                      {fishIds.map((id) => (
                        <option key={id} value={id}>
                          {getFishName(id, language)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="trip-status" className={fieldLabelClass}>
                    {t('tripStatus')}
                  </label>
                  <select
                    id="trip-status"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value as TripStatus);
                      touch();
                    }}
                    className={`${inputClass} appearance-none`}
                  >
                    {tripStatuses.map((item) => (
                      <option key={item} value={item}>
                        {t(statusMeta[item].labelKey)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="trip-notes" className={fieldLabelClass}>
                    {t('diaryNotes')}
                  </label>
                  <textarea
                    id="trip-notes"
                    rows={3}
                    value={notes}
                    onChange={(event) => {
                      setNotes(event.target.value);
                      touch();
                    }}
                    maxLength={2000}
                    placeholder={t('tripNotesPlaceholder')}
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
                    {editingId ? <Check size={15} /> : <Plus size={15} />}
                    {editingId ? t('tripUpdate') : t('tripSave')}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        resetForm(selectedDate);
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
                    <Check size={14} /> {t('tripSaved')}
                  </p>
                )}
              </form>
            </section>
          </div>
        </div>
      </div>

      {/* Upcoming trips */}
      <section className="mt-10">
        <p className="eyebrow">{t('tripCalendarUpcoming')}</p>
        {upcomingTrips.length === 0 ? (
          <div className="mt-3 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
            <CalendarDays size={36} className="mx-auto text-[var(--muted)]" />
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--ink-2)]">{t('tripCalendarUpcomingEmpty')}</p>
          </div>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {upcomingTrips.map((trip) => (
              <div
                key={`upcoming-${trip.id}`}
                className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate(trip.date);
                    const parsed = new Date(`${trip.date}T12:00:00`);
                    if (!Number.isNaN(parsed.getTime())) {
                      setViewYear(parsed.getFullYear());
                      setViewMonth(parsed.getMonth());
                    }
                    if (!editingId) setDate(trip.date);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-center justify-between gap-2 rounded-lg text-left"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--ink)]">
                    <CalendarDays size={14} className="text-[var(--accent)]" />
                    {formatDisplayDate(trip.date, language)}
                  </span>
                </button>
                <div className="mt-2 flex-1">{renderTripItem(trip, true)}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
