import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Anchor,
  Award,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Fish as FishIcon,
  Heart,
  ImagePlus,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Users,
  Waves,
  X,
} from 'lucide-react';
import { CommunityCatchMap } from '@/components/CommunityCatchMap';
import {
  communityChallenges,
  communityDemoPhotos,
  getCommunityMetricCount,
  getCommunityWeek,
  getSeedConversationMessages,
  loadCommunityState,
  localizeText,
  makeCommunityId,
  saveCommunityState,
  seedAnglers,
  seedCatches,
  seedStories,
  seedTeams,
  applyChallengeProgress,
} from '@/data/community';
import type {
  CommunityCatch,
  CommunityChallenge,
  CommunityMessage,
  CommunityState,
  CommunityStory,
  CommunityTeam,
  CommunityTeamEmblem,
} from '@/data/community';
import { loadDiaryEntries } from '@/data/diary';
import { getFish, getFishName, getWaterbodies } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import type { LanguageCode, TranslationKey } from '@/data/translations';
import { compressImageFile } from '@/lib/image';
import { formatDisplayDate, formatNumber, localeFor } from '@/lib/format';
import {
  fieldLabelClass,
  ghostButtonClass,
  inputClass,
  primaryButtonClass,
  stepCardClass,
  useLanguage,
} from '@/lib/ui';

type CommunityPageProps = {
  accountName: string;
  onOpenWater: (waterId: string) => void;
};

type CommunityTab = 'feed' | 'map' | 'challenges' | 'anglers' | 'messages' | 'teams' | 'voting';

const tabDefs: Array<{ id: CommunityTab; labelKey: TranslationKey; icon: typeof MapPin }> = [
  { id: 'feed', labelKey: 'communityTabFeed', icon: Sparkles },
  { id: 'map', labelKey: 'communityTabMap', icon: MapPin },
  { id: 'challenges', labelKey: 'communityTabChallenges', icon: Target },
  { id: 'anglers', labelKey: 'communityTabAnglers', icon: Users },
  { id: 'messages', labelKey: 'communityTabMessages', icon: MessageCircle },
  { id: 'teams', labelKey: 'communityTabTeams', icon: Anchor },
  { id: 'voting', labelKey: 'communityTabVoting', icon: Trophy },
];

const CHALLENGE_ICONS: Record<CommunityChallenge['icon'], typeof MapPin> = {
  map: MapPin,
  camera: Camera,
  vote: Trophy,
  follow: Users,
  team: Anchor,
  message: MessageCircle,
};

const TEAM_EMBLEM_ICONS: Record<CommunityTeamEmblem, typeof Waves> = {
  waves: Waves,
  fish: FishIcon,
  anchor: Anchor,
  trophy: Trophy,
};
const TEAM_EMBLEMS: CommunityTeamEmblem[] = ['waves', 'fish', 'anchor', 'trophy'];

const textareaClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-3 text-sm leading-6 text-[var(--ink)] outline-none transition placeholder:text-[var(--placeholder)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)]';
const selectClass = `${inputClass} appearance-none pr-8`;
const noticeClass =
  'rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent)]';
const errorClass =
  'rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--error-text)]';
const smallPrimaryClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60';
const smallGhostClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--accent-border)] hover:bg-[var(--surface-2)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60';
const smallActiveClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-bold text-[var(--accent)] transition hover:bg-[var(--accent-soft-2)]';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function formatChatTime(timestamp: number, language: LanguageCode): string {
  try {
    return new Date(timestamp).toLocaleTimeString(localeFor(language), { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function formatMeasures(catchItem: CommunityCatch, t: (key: TranslationKey) => string, language: LanguageCode): string {
  const parts = [getFishName(catchItem.fishId, language)];
  if (catchItem.weight) parts.push(`${formatNumber(catchItem.weight, language)} ${t('diaryKg')}`);
  if (catchItem.length) parts.push(`${formatNumber(catchItem.length, language)} ${t('diaryCm')}`);
  return parts.join(' · ');
}

function Avatar({
  name,
  colors,
  size = 'md',
}: {
  name: string;
  colors?: [string, string];
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'lg' ? 'h-14 w-14 text-base' : size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-10 w-10 text-xs';
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-bold ${sizeClass}`}
      style={
        colors
          ? { background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`, color: '#ffffff' }
          : { background: 'var(--accent)', color: 'var(--accent-ink)' }
      }
    >
      {initials(name)}
    </span>
  );
}

/* ---------------------------------------------------------------------------
   Story viewer modal
   --------------------------------------------------------------------------- */

function StoryViewer({
  stories,
  initialId,
  viewedIds,
  onViewed,
  onClose,
  anglerName,
  waterName,
}: {
  stories: CommunityStory[];
  initialId: string;
  viewedIds: string[];
  onViewed: (storyId: string) => void;
  onClose: () => void;
  anglerName: (anglerId: string) => string;
  waterName: (waterId: string) => string;
}) {
  const { t, language } = useLanguage();
  const [index, setIndex] = useState(() => {
    const found = stories.findIndex((story) => story.id === initialId);
    return found >= 0 ? found : 0;
  });
  const current = stories[index];

  const step = useCallback(
    (direction: 1 | -1) => {
      setIndex((value) => (value + direction + stories.length) % stories.length);
    },
    [stories.length],
  );

  useEffect(() => {
    if (!current) return;
    onViewed(current.id);
  }, [current, onViewed]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, step]);

  if (!current) return null;
  const viewed = viewedIds.includes(current.id);
  const caption = localizeText(current.caption, language);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t('communityStoryViewerAria')}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/10 bg-black shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative aspect-[9/14] max-h-[78vh] w-full bg-black">
          <img
            src={current.photo}
            alt={t('communityStoryAlt')}
            className="h-full w-full object-cover"
            draggable={false}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

          {stories.length > 1 && (
            <div className="absolute inset-x-4 top-3 flex gap-1">
              {stories.map((story, storyIndex) => (
                <span
                  key={story.id}
                  className={`h-0.5 flex-1 rounded-full ${
                    storyIndex === index ? 'bg-white' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="absolute left-4 right-4 top-6 flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-white/15 text-[10px] font-bold text-white">
              {initials(anglerName(current.anglerId))}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">{anglerName(current.anglerId)}</p>
              <p className="truncate text-[11px] font-semibold text-white/70">
                {waterName(current.waterId)} · {formatChatTime(current.createdAt, language)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('communityStoryClose')}
              title={t('communityStoryClose')}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition hover:bg-black/80"
            >
              <X size={17} />
            </button>
          </div>

          {stories.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={t('communityStoryPrev')}
                title={t('communityStoryPrev')}
                className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white transition hover:bg-black/80"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={t('communityStoryNext')}
                title={t('communityStoryNext')}
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white transition hover:bg-black/80"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              {viewed && current.user ? t('communityYou') : t('communityStoriesTitle')}
            </p>
            <p className="mt-1.5 text-sm leading-6 text-white">{caption}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Story composer
   --------------------------------------------------------------------------- */

function StoryComposer({
  onCancel,
  onPublish,
}: {
  onCancel: () => void;
  onPublish: (story: CommunityStory) => void;
}) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const [waterId, setWaterId] = useState('');
  const [caption, setCaption] = useState('');
  const [photo, setPhoto] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      setPhoto(await compressImageFile(file));
    } catch {
      setError(t('communityPhotoError'));
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = caption.trim();
    const water = waterbodies.find((item) => item.id === waterId);
    if (!water || !text || !photo) {
      setError(t('communityStoryError'));
      return;
    }
    setError('');
    onPublish({
      id: makeCommunityId('story'),
      anglerId: 'me',
      waterId: water.id,
      photo,
      caption: { en: text, uk: text },
      createdAt: Date.now(),
      user: true,
    });
  };

  return (
    <form onSubmit={submit} noValidate className={`${stepCardClass} mt-4`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
            {t('communityStoryFormTitle')}
          </h3>
          <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t('communityStoriesText')}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label={t('close')}
          title={t('close')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] transition hover:border-[var(--border-hover)] hover:text-[var(--ink)]"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className={fieldLabelClass}>{t('communityStoryWater')}</span>
          <select value={waterId} onChange={(event) => setWaterId(event.target.value)} className={selectClass}>
            <option value="">{t('communityCatchWaterPlaceholder')}</option>
            {waterbodies.map((water) => (
              <option key={water.id} value={water.id}>
                {water.name} — {water.region}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span className={fieldLabelClass}>{t('communityStoryPhoto')}</span>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="community-story-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                void handleFile(file);
              }}
            />
            <label htmlFor="community-story-photo" className={`${ghostButtonClass} cursor-pointer px-4 py-2.5 text-xs`}>
              <ImagePlus size={15} /> {busy ? t('communityPhotoProcessing') : t('communityPhotoChoose')}
            </label>
            {photo && (
              <button
                type="button"
                onClick={() => setPhoto('')}
                aria-label={t('diaryPhotoRemove')}
                title={t('diaryPhotoRemove')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--border-hover)] hover:text-[var(--ink)]"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <p className="mt-2 text-[11px] font-semibold text-[var(--muted)]">{t('communityPhotoDemo')}</p>
          <div className="mt-2 grid grid-cols-6 gap-2">
            {communityDemoPhotos.map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={() => setPhoto(url)}
                aria-pressed={photo === url}
                aria-label={`${t('communityPhotoDemo')} ${index + 1}`}
                className={`overflow-hidden rounded-lg border-2 transition ${
                  photo === url ? 'border-[var(--accent)]' : 'border-transparent hover:border-[var(--border-hover)]'
                }`}
              >
                <img src={url} alt="" loading="lazy" className="h-12 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <label className="block md:col-span-2">
          <span className={fieldLabelClass}>{t('communityStoryCaption')}</span>
          <textarea
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={220}
            rows={3}
            placeholder={t('communityStoryCaptionPlaceholder')}
            className={textareaClass}
          />
        </label>

        {photo && (
          <div className="md:col-span-2">
            <img
              src={photo}
              alt={t('communityStoryAlt')}
              className="h-44 w-full rounded-2xl border border-[var(--border)] object-cover sm:h-56"
            />
          </div>
        )}
      </div>

      {error && <p className={`${errorClass} mt-4`}>{error}</p>}

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <button type="submit" disabled={busy} className={`${primaryButtonClass} justify-center px-5 py-3`}>
          <Camera size={16} /> {t('communityStoryPublish')}
        </button>
        <button type="button" onClick={onCancel} className={`${ghostButtonClass} justify-center px-5 py-3`}>
          {t('close')}
        </button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------------------
   Share catch form (map + feed)
   --------------------------------------------------------------------------- */

function ShareCatchForm({
  onCancel,
  onPublish,
}: {
  onCancel: () => void;
  onPublish: (catchItem: CommunityCatch) => void;
}) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const fishList = useMemo(() => getFish(language), [language]);
  const diaryEntries = useMemo(() => loadDiaryEntries(), []);
  const [diaryId, setDiaryId] = useState('');
  const [waterId, setWaterId] = useState('');
  const [fishId, setFishId] = useState<FishId>('pike');
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [caption, setCaption] = useState('');
  const [photo, setPhoto] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const waterName = (id: string) => waterbodies.find((water) => water.id === id)?.name ?? id;

  const applyDiaryEntry = (id: string) => {
    setDiaryId(id);
    const entry = diaryEntries.find((item) => item.id === id);
    if (!entry) return;
    if (waterbodies.some((water) => water.id === entry.waterId)) setWaterId(entry.waterId);
    if (entry.fishId) setFishId(entry.fishId);
    setWeight(entry.weight ? String(entry.weight) : '');
    setLength(entry.length ? String(entry.length) : '');
    setCaption(entry.notes);
    if (entry.photo) setPhoto(entry.photo);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      setPhoto(await compressImageFile(file));
    } catch {
      setError(t('communityPhotoError'));
    } finally {
      setBusy(false);
    }
  };

  const parseOptionalPositive = (value: string): number | undefined | null => {
    const trimmed = value.trim().replace(',', '.');
    if (!trimmed) return undefined;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) return null;
    return parsed;
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const water = waterbodies.find((item) => item.id === waterId);
    const parsedWeight = parseOptionalPositive(weight);
    const parsedLength = parseOptionalPositive(length);
    if (!water || parsedWeight === null || parsedLength === null) {
      setError(t('communityCatchError'));
      return;
    }
    setError('');
    const text = caption.trim();
    onPublish({
      id: makeCommunityId('catch'),
      anglerId: 'me',
      waterId: water.id,
      fishId,
      weight: parsedWeight,
      length: parsedLength,
      photo: photo || undefined,
      caption: { en: text, uk: text },
      date: todayIso(),
      createdAt: Date.now(),
      likesBase: 0,
      user: true,
    });
  };

  return (
    <form onSubmit={submit} noValidate className={stepCardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
            {t('communityShareTitle')}
          </h3>
          <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t('communityShareText')}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label={t('close')}
          title={t('close')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] transition hover:border-[var(--border-hover)] hover:text-[var(--ink)]"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className={fieldLabelClass}>{t('communityFromDiary')}</span>
          <select
            value={diaryId}
            onChange={(event) => applyDiaryEntry(event.target.value)}
            className={selectClass}
            disabled={diaryEntries.length === 0}
          >
            <option value="">
              {diaryEntries.length === 0 ? t('communityFromDiaryEmpty') : t('communityFromDiaryNone')}
            </option>
            {diaryEntries.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {formatDisplayDate(entry.date, language)} · {waterName(entry.waterId)}
                {entry.fishId ? ` · ${getFishName(entry.fishId, language)}` : ''}
                {entry.weight ? ` · ${formatNumber(entry.weight, language)} ${t('diaryKg')}` : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={fieldLabelClass}>{t('communityCatchWater')}</span>
          <select value={waterId} onChange={(event) => setWaterId(event.target.value)} className={selectClass}>
            <option value="">{t('communityCatchWaterPlaceholder')}</option>
            {waterbodies.map((water) => (
              <option key={water.id} value={water.id}>
                {water.name} — {water.region}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={fieldLabelClass}>{t('communityCatchFish')}</span>
          <select
            value={fishId}
            onChange={(event) => setFishId(event.target.value as FishId)}
            className={selectClass}
          >
            {fishList.map((fish) => (
              <option key={fish.id} value={fish.id}>
                {fish.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={fieldLabelClass}>{t('communityCatchWeight')}</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            placeholder="0.0"
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className={fieldLabelClass}>{t('communityCatchLength')}</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={length}
            onChange={(event) => setLength(event.target.value)}
            placeholder="0"
            className={inputClass}
          />
        </label>

        <label className="block sm:col-span-2">
          <span className={fieldLabelClass}>{t('communityCatchCaption')}</span>
          <textarea
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            rows={3}
            maxLength={600}
            placeholder={t('communityCatchCaptionPlaceholder')}
            className={textareaClass}
          />
        </label>

        <div className="sm:col-span-2">
          <span className={fieldLabelClass}>{t('communityStoryPhoto')}</span>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="community-catch-photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                void handleFile(file);
              }}
            />
            <label htmlFor="community-catch-photo" className={`${ghostButtonClass} cursor-pointer px-4 py-2.5 text-xs`}>
              <ImagePlus size={15} /> {busy ? t('communityPhotoProcessing') : t('communityPhotoChoose')}
            </label>
            {photo && (
              <button
                type="button"
                onClick={() => setPhoto('')}
                aria-label={t('diaryPhotoRemove')}
                title={t('diaryPhotoRemove')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--border-hover)] hover:text-[var(--ink)]"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <p className="mt-2 text-[11px] font-semibold text-[var(--muted)]">{t('communityPhotoDemo')}</p>
          <div className="mt-2 grid grid-cols-6 gap-2">
            {communityDemoPhotos.map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={() => setPhoto(url)}
                aria-pressed={photo === url}
                aria-label={`${t('communityPhotoDemo')} ${index + 1}`}
                className={`overflow-hidden rounded-lg border-2 transition ${
                  photo === url ? 'border-[var(--accent)]' : 'border-transparent hover:border-[var(--border-hover)]'
                }`}
              >
                <img src={url} alt="" loading="lazy" className="h-12 w-full object-cover" />
              </button>
            ))}
          </div>
          {photo && (
            <img
              src={photo}
              alt={t('communityPhotoAlt')}
              className="mt-3 h-40 w-full rounded-2xl border border-[var(--border)] object-cover sm:h-48"
            />
          )}
        </div>
      </div>

      {error && <p className={`${errorClass} mt-4`}>{error}</p>}

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <button type="submit" disabled={busy} className={`${primaryButtonClass} justify-center px-5 py-3`}>
          <MapPin size={16} /> {t('communityCatchPublish')}
        </button>
        <button type="button" onClick={onCancel} className={`${ghostButtonClass} justify-center px-5 py-3`}>
          {t('close')}
        </button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------------------
   Create team form
   --------------------------------------------------------------------------- */

function CreateTeamForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (team: CommunityTeam) => void;
}) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [description, setDescription] = useState('');
  const [emblem, setEmblem] = useState<CommunityTeamEmblem>('waves');
  const [error, setError] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanRegion = region.trim();
    const cleanDescription = description.trim();
    if (cleanName.length < 3 || cleanRegion.length < 2 || cleanDescription.length < 10) {
      setError(t('communityTeamError'));
      return;
    }
    setError('');
    onCreated({
      id: makeCommunityId('team'),
      name: { en: cleanName, uk: cleanName },
      description: { en: cleanDescription, uk: cleanDescription },
      region: { en: cleanRegion, uk: cleanRegion },
      captainId: 'me',
      memberIds: ['me'],
      emblem,
      points: 0,
      createdAt: Date.now(),
      user: true,
    });
  };

  return (
    <form onSubmit={submit} noValidate className={`${stepCardClass} mt-4`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
            {t('communityCreateTeam')}
          </h3>
          <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">{t('communityTeamsText')}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label={t('close')}
          title={t('close')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] transition hover:border-[var(--border-hover)] hover:text-[var(--ink)]"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={fieldLabelClass}>{t('communityTeamName')}</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={48}
            placeholder={t('communityTeamNamePlaceholder')}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className={fieldLabelClass}>{t('communityTeamRegion')}</span>
          <input
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            maxLength={48}
            placeholder={t('communityTeamRegionPlaceholder')}
            className={inputClass}
          />
        </label>
        <div className="sm:col-span-2">
          <span className={fieldLabelClass}>{t('communityTeamEmblem')}</span>
          <div className="grid grid-cols-4 gap-2">
            {TEAM_EMBLEMS.map((item) => {
              const Icon = TEAM_EMBLEM_ICONS[item];
              const active = emblem === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEmblem(item)}
                  aria-pressed={active}
                  className={`flex h-14 items-center justify-center rounded-2xl border transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-[0_0_24px_-8px_var(--glow)]'
                      : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] hover:border-[var(--border-hover)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon size={22} />
                </button>
              );
            })}
          </div>
        </div>
        <label className="block sm:col-span-2">
          <span className={fieldLabelClass}>{t('communityTeamDescription')}</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={400}
            placeholder={t('communityTeamDescriptionPlaceholder')}
            className={textareaClass}
          />
        </label>
      </div>

      {error && <p className={`${errorClass} mt-4`}>{error}</p>}

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <button type="submit" className={`${primaryButtonClass} justify-center px-5 py-3`}>
          <Users size={16} /> {t('communityTeamCreate')}
        </button>
        <button type="button" onClick={onCancel} className={`${ghostButtonClass} justify-center px-5 py-3`}>
          {t('close')}
        </button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------------------
   Chat thread
   --------------------------------------------------------------------------- */

function ChatThread({
  anglerId,
  seedMessages,
  userMessages,
  onSend,
}: {
  anglerId: string;
  seedMessages: CommunityMessage[];
  userMessages: CommunityMessage[];
  onSend: (text: string) => void;
}) {
  const { t, language } = useLanguage();
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'nearest' });
  }, [anglerId, seedMessages.length, userMessages.length]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft('');
  };

  const allMessages = [...seedMessages, ...userMessages];

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex max-h-[420px] min-h-[260px] flex-1 flex-col gap-2.5 overflow-y-auto p-4 sm:p-5">
        {allMessages.length === 0 ? (
          <p className="my-auto text-center text-sm font-semibold text-[var(--muted)]">{t('communityMessageEmpty')}</p>
        ) : (
          allMessages.map((message) => {
            const mine = message.from === 'me';
            return (
              <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                    mine
                      ? 'rounded-br-md bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'rounded-bl-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                  <p
                    className={`mt-1 text-[10px] font-semibold ${
                      mine ? 'text-[var(--accent-ink)]/70' : 'text-[var(--muted)]'
                    }`}
                  >
                    {mine ? t('communityMessageYou') : ''} {formatChatTime(message.createdAt, language)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-[var(--border)] p-3 sm:p-4">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={2000}
          placeholder={t('communityMessagePlaceholder')}
          aria-label={t('communityMessagePlaceholder')}
          className={inputClass}
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label={t('communityMessageSend')}
          title={t('communityMessageSend')}
          className={`${primaryButtonClass} shrink-0 px-4 py-3`}
        >
          <Send size={17} />
          <span className="hidden sm:inline">{t('communityMessageSend')}</span>
        </button>
      </form>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Community page
   --------------------------------------------------------------------------- */

export function CommunityPage({ accountName, onOpenWater }: CommunityPageProps) {
  const { t, language } = useLanguage();
  const [state, setState] = useState<CommunityState>(() => loadCommunityState());
  const [storageError, setStorageError] = useState(false);
  const didMount = useRef(false);
  const [tab, setTab] = useState<CommunityTab>('feed');
  const [now] = useState(() => Date.now());

  const [feedFilter, setFeedFilter] = useState<'all' | 'following'>('all');
  const [storyComposerOpen, setStoryComposerOpen] = useState(false);
  const [storyViewerId, setStoryViewerId] = useState<string | null>(null);
  const [storyNotice, setStoryNotice] = useState('');

  const [mapFishFilter, setMapFishFilter] = useState<FishId | 'all'>('all');
  const [selectedCatchId, setSelectedCatchId] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [mapNotice, setMapNotice] = useState('');

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [teamComposerOpen, setTeamComposerOpen] = useState(false);
  const [teamNotice, setTeamNotice] = useState('');

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    setStorageError(!saveCommunityState(state));
  }, [state]);

  const update = useCallback((recipe: (current: CommunityState) => CommunityState) => {
    setState(recipe);
  }, []);

  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const waterById = useMemo(() => new Map(waterbodies.map((water) => [water.id, water])), [waterbodies]);
  const anglerById = useMemo(() => new Map(seedAnglers.map((angler) => [angler.id, angler])), []);
  const week = useMemo(() => getCommunityWeek(new Date(now)), [now]);

  const allCatches = useMemo(
    () => [...state.sharedCatches, ...seedCatches].sort((a, b) => b.createdAt - a.createdAt),
    [state.sharedCatches],
  );
  const allStories = useMemo(
    () => [...state.stories, ...seedStories].sort((a, b) => b.createdAt - a.createdAt),
    [state.stories],
  );

  const displayName = accountName.trim() || t('communityYou');
  const anglerName = useCallback(
    (anglerId: string) => {
      if (anglerId === 'me') return displayName;
      const angler = anglerById.get(anglerId);
      return angler ? localizeText(angler.name, language) : anglerId;
    },
    [anglerById, displayName, language],
  );
  const waterName = useCallback((waterId: string) => waterById.get(waterId)?.name ?? waterId, [waterById]);
  const anglerRegion = useCallback(
    (anglerId: string) => {
      if (anglerId === 'me') return t('communityYourProfile');
      const angler = anglerById.get(anglerId);
      return angler ? localizeText(angler.region, language) : '';
    },
    [anglerById, language, t],
  );

  /* ---------- Persisted interactions ---------- */

  const markStoryViewed = useCallback(
    (storyId: string) => {
      update((current) =>
        current.viewedStoryIds.includes(storyId)
          ? current
          : { ...current, viewedStoryIds: [...current.viewedStoryIds, storyId] },
      );
    },
    [update],
  );

  const toggleLike = (catchId: string) => {
    update((current) => ({
      ...current,
      likedCatchIds: current.likedCatchIds.includes(catchId)
        ? current.likedCatchIds.filter((id) => id !== catchId)
        : [...current.likedCatchIds, catchId],
    }));
  };

  const toggleFollow = (anglerId: string) => {
    update((current) => {
      const followed = current.followedAnglerIds.includes(anglerId);
      const next: CommunityState = {
        ...current,
        followedAnglerIds: followed
          ? current.followedAnglerIds.filter((id) => id !== anglerId)
          : [...current.followedAnglerIds, anglerId],
      };
      return followed ? next : applyChallengeProgress(next, 'follow');
    });
  };

  const publishStory = (story: CommunityStory) => {
    update((current) => applyChallengeProgress({ ...current, stories: [story, ...current.stories] }, 'story'));
    setStoryComposerOpen(false);
    setStoryNotice(t('communityStoryPublished'));
    setStoryViewerId(story.id);
  };

  const publishCatch = (catchItem: CommunityCatch) => {
    update((current) =>
      applyChallengeProgress({ ...current, sharedCatches: [catchItem, ...current.sharedCatches] }, 'catch'),
    );
    setSelectedCatchId(catchItem.id);
    setMapFishFilter('all');
    setShareOpen(false);
    setMapNotice(t('communityCatchPublished'));
  };

  const toggleChallenge = (challenge: CommunityChallenge) => {
    update((current) => {
      if (current.joinedChallenges.includes(challenge.id)) {
        const nextProgress = { ...current.challengeProgress };
        delete nextProgress[challenge.id];
        return {
          ...current,
          joinedChallenges: current.joinedChallenges.filter((id) => id !== challenge.id),
          challengeProgress: nextProgress,
        };
      }
      const progress = Math.min(challenge.target, getCommunityMetricCount(current, challenge.metric));
      return {
        ...current,
        joinedChallenges: [...current.joinedChallenges, challenge.id],
        challengeProgress: { ...current.challengeProgress, [challenge.id]: progress },
      };
    });
  };

  const sendMessage = (anglerId: string, text: string) => {
    update((current) => {
      const message: CommunityMessage = {
        id: makeCommunityId('msg'),
        from: 'me',
        text,
        createdAt: Date.now(),
      };
      return applyChallengeProgress(
        {
          ...current,
          messages: { ...current.messages, [anglerId]: [...(current.messages[anglerId] ?? []), message] },
        },
        'message',
      );
    });
  };

  const createTeam = (team: CommunityTeam) => {
    update((current) =>
      applyChallengeProgress(
        {
          ...current,
          customTeams: [team, ...current.customTeams],
          joinedTeamIds: current.joinedTeamIds.includes(team.id)
            ? current.joinedTeamIds
            : [...current.joinedTeamIds, team.id],
        },
        'team',
      ),
    );
    setTeamComposerOpen(false);
    setTeamNotice(t('communityTeamCreated'));
  };

  const toggleTeamMembership = (team: CommunityTeam) => {
    if (team.memberIds.includes('me')) return;
    update((current) => {
      if (current.joinedTeamIds.includes(team.id)) {
        return { ...current, joinedTeamIds: current.joinedTeamIds.filter((id) => id !== team.id) };
      }
      return applyChallengeProgress(
        { ...current, joinedTeamIds: [...current.joinedTeamIds, team.id] },
        'team',
      );
    });
  };

  const deleteTeam = (teamId: string) => {
    update((current) => ({
      ...current,
      customTeams: current.customTeams.filter((team) => team.id !== teamId),
      joinedTeamIds: current.joinedTeamIds.filter((id) => id !== teamId),
    }));
    setTeamNotice('');
  };

  const voteFor = (catchId: string) => {
    update((current) => {
      if (current.votes[catchId] === 'me') return current;
      return applyChallengeProgress({ ...current, votes: { [catchId]: 'me' } }, 'vote');
    });
  };

  /* ---------- Derived lists ---------- */

  const followingCatches = useMemo(
    () => allCatches.filter((item) => item.anglerId === 'me' || state.followedAnglerIds.includes(item.anglerId)),
    [allCatches, state.followedAnglerIds],
  );

  const mapFishOptions = useMemo(() => {
    const present = Array.from(new Set(allCatches.map((item) => item.fishId)));
    return present;
  }, [allCatches]);

  const filteredMapCatches = useMemo(
    () => allCatches.filter((item) => mapFishFilter === 'all' || item.fishId === mapFishFilter),
    [allCatches, mapFishFilter],
  );
  const selectedCatch =
    filteredMapCatches.find((item) => item.id === selectedCatchId) ?? filteredMapCatches[0] ?? null;

  const teams = useMemo(
    () =>
      [...state.customTeams, ...seedTeams].sort(
        (a, b) => Number(Boolean(b.user)) - Number(Boolean(a.user)) || b.points - a.points,
      ),
    [state.customTeams],
  );

  const joinedChallengesCount = communityChallenges.filter((challenge) =>
    state.joinedChallenges.includes(challenge.id),
  ).length;
  const completedChallengesCount = communityChallenges.filter(
    (challenge) =>
      state.joinedChallenges.includes(challenge.id) &&
      (state.challengeProgress[challenge.id] ?? 0) >= challenge.target,
  ).length;

  const myVoteId = Object.keys(state.votes)[0] ?? null;
  const tallyFor = useCallback(
    (catchItem: CommunityCatch) => (catchItem.seedVotes ?? 0) + (state.votes[catchItem.id] === 'me' ? 1 : 0),
    [state.votes],
  );
  const votingCandidates = useMemo(() => {
    const list = [...seedCatches.filter((item) => item.featured), ...state.sharedCatches];
    return list.sort((a, b) => tallyFor(b) - tallyFor(a) || b.createdAt - a.createdAt);
  }, [state.sharedCatches, tallyFor]);
  const maxVotes = Math.max(1, ...votingCandidates.map((item) => tallyFor(item)));
  const totalVotes = votingCandidates.reduce((sum, item) => sum + tallyFor(item), 0);

  const conversationAnglers = useMemo(() => {
    const lastActivity = (anglerId: string) => {
      const userMessages = state.messages[anglerId] ?? [];
      if (userMessages.length > 0) return userMessages[userMessages.length - 1].createdAt;
      const seed = getSeedConversationMessages(anglerId, language);
      return seed.length > 0 ? seed[seed.length - 1].createdAt : 0;
    };
    return [...seedAnglers].sort((a, b) => lastActivity(b.id) - lastActivity(a.id));
  }, [state.messages, language]);

  const activeAngler = activeChatId ? anglerById.get(activeChatId) ?? null : null;

  const openShareFrom = (target: CommunityTab) => {
    setTab(target);
    setShareOpen(true);
    setMapNotice('');
    if (target === 'map') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChatWith = (anglerId: string) => {
    setActiveChatId(anglerId);
    setTab('messages');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showOnMap = (catchId: string) => {
    setSelectedCatchId(catchId);
    setMapFishFilter('all');
    setTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stats: Array<{ labelKey: TranslationKey; value: number; icon: typeof Users }> = [
    { labelKey: 'communityStatAnglers', value: seedAnglers.length + 1, icon: Users },
    { labelKey: 'communityStatCatches', value: allCatches.length, icon: FishIcon },
    { labelKey: 'communityStatTeams', value: seedTeams.length + state.customTeams.length, icon: Anchor },
    { labelKey: 'communityStatChallenges', value: communityChallenges.length, icon: Target },
  ];

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="mb-7 max-w-3xl">
        <p className="eyebrow">{t('communityEyebrow')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('communityTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('communityText')}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.labelKey} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <Icon size={17} className="text-[var(--accent)]" />
              <p className="mt-2.5 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                {t(stat.labelKey)}
              </p>
            </div>
          );
        })}
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs font-semibold leading-5 text-[var(--muted)]">
        <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
        {t('communityLocalNote')}
      </p>
      {storageError && <p className={`${errorClass} mt-4`}>{t('communityStorageError')}</p>}

      <div
        id="community-tabs"
        role="tablist"
        aria-label={t('communityNav')}
        className="mt-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5"
      >
        {tabDefs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-bold transition sm:text-sm ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_0_24px_-8px_var(--glow)]'
                  : 'text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon size={15} />
              {t(item.labelKey)}
            </button>
          );
        })}
      </div>

      <section className="mt-6" role="tabpanel">
        {/* ============================== FEED ============================== */}
        {tab === 'feed' && (
          <div>
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-2xl">
                  <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    {t('communityStoriesTitle')}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('communityStoriesText')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStoryComposerOpen((open) => !open);
                    setStoryNotice('');
                  }}
                  className={`${smallPrimaryClass} px-4 py-2.5`}
                >
                  <Plus size={15} /> {t('communityAddStory')}
                </button>
              </div>

              {storyNotice && <p className={`${noticeClass} mt-4`}>{storyNotice}</p>}

              {storyComposerOpen && (
                <StoryComposer onCancel={() => setStoryComposerOpen(false)} onPublish={publishStory} />
              )}

              <div className="mt-5 flex gap-4 overflow-x-auto pb-2">
                {allStories.map((story) => {
                  const viewed = state.viewedStoryIds.includes(story.id);
                  return (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => setStoryViewerId(story.id)}
                      className="group flex w-[78px] shrink-0 flex-col items-center gap-2 text-center"
                    >
                      <span
                        className={`flex h-[72px] w-[72px] items-center justify-center rounded-full p-[3px] transition ${
                          viewed
                            ? 'bg-[var(--border-strong)]'
                            : 'bg-[conic-gradient(from_180deg,var(--accent),var(--accent-hover),var(--accent))] group-hover:scale-105'
                        }`}
                      >
                        <img
                          src={story.photo}
                          alt={localizeText(story.caption, language)}
                          loading="lazy"
                          className={`h-full w-full rounded-full object-cover ${viewed ? 'opacity-60' : ''}`}
                        />
                      </span>
                      <span className="w-full truncate text-[11px] font-bold text-[var(--ink-2)]">
                        {story.anglerId === 'me' ? t('communityYou') : anglerName(story.anglerId).split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                  {t('communityFeedTitle')}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-2)]">
                  {t('communityFollowingCount').replace('{count}', String(state.followedAnglerIds.length))}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1" role="group">
                  {(['all', 'following'] as const).map((filter) => {
                    const active = feedFilter === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setFeedFilter(filter)}
                        aria-pressed={active}
                        className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {filter === 'all' ? t('communityFeedAll') : t('communityFeedFollowing')}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => openShareFrom('map')}
                  className={`${smallPrimaryClass} px-4 py-2.5`}
                >
                  <Plus size={15} /> {t('communityShareCatch')}
                </button>
              </div>
            </div>

            {feedFilter === 'following' && followingCatches.length === 0 ? (
              <div className="mt-5 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
                <Users size={28} className="mx-auto text-[var(--accent)]" />
                <h3 className="mt-3 font-display text-xl font-bold text-[var(--ink)]">
                  {t('communityFeedEmptyTitle')}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--ink-2)]">
                  {t('communityFeedEmptyText')}
                </p>
                <button
                  type="button"
                  onClick={() => setTab('anglers')}
                  className={`${smallPrimaryClass} mt-4 px-4 py-2.5`}
                >
                  {t('communityFindAnglers')}
                </button>
              </div>
            ) : (
              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                {(feedFilter === 'following' ? followingCatches : allCatches).map((catchItem) => {
                  const angler = anglerById.get(catchItem.anglerId);
                  const authorName = anglerName(catchItem.anglerId);
                  const liked = state.likedCatchIds.includes(catchItem.id);
                  const likes = catchItem.likesBase + (liked ? 1 : 0);
                  const caption = localizeText(catchItem.caption, language);
                  const following = state.followedAnglerIds.includes(catchItem.anglerId);
                  return (
                    <article
                      key={catchItem.id}
                      className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--border-hover)]"
                    >
                      {catchItem.photo ? (
                        <img
                          src={catchItem.photo}
                          alt={t('communityPhotoAlt')}
                          loading="lazy"
                          className="aspect-[4/3] w-full bg-[var(--surface-3)] object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[16/9] w-full items-center justify-center bg-[var(--surface-2)] text-[var(--muted)]">
                          <FishIcon size={40} />
                        </div>
                      )}

                      <div className="flex flex-1 flex-col p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Avatar name={authorName} colors={angler?.colors} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-1.5 truncate text-sm font-bold text-[var(--ink)]">
                              <span className="truncate">{authorName}</span>
                              {catchItem.anglerId === 'me' && (
                                <span className="shrink-0 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--accent)]">
                                  {t('communityMyCatch')}
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[11px] font-semibold text-[var(--muted)]">
                              {anglerRegion(catchItem.anglerId)} · {formatDisplayDate(catchItem.date, language)}
                            </p>
                          </div>
                          {catchItem.anglerId !== 'me' && (
                            <button
                              type="button"
                              onClick={() => toggleFollow(catchItem.anglerId)}
                              aria-pressed={following}
                              className={following ? `${smallActiveClass} px-3 py-1.5` : `${smallGhostClass} px-3 py-1.5`}
                            >
                              {following && <Check size={13} />}
                              {following ? t('communityFollowing') : t('communityFollow')}
                            </button>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent)]">
                            <FishIcon size={12} />
                            {formatMeasures(catchItem, t, language)}
                          </span>
                        </div>

                        {caption && <p className="mt-3 text-sm leading-6 text-[var(--ink-2)]">{caption}</p>}

                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                          <button
                            type="button"
                            onClick={() => onOpenWater(catchItem.waterId)}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-bold text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                          >
                            <MapPin size={13} className="shrink-0 text-[var(--accent)]" />
                            <span className="truncate">{waterName(catchItem.waterId)}</span>
                          </button>
                          <span className="flex-1" />
                          <button
                            type="button"
                            onClick={() => toggleLike(catchItem.id)}
                            aria-pressed={liked}
                            aria-label={liked ? t('communityUnlike') : t('communityLike')}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                              liked
                                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-[var(--border)] text-[var(--ink-2)] hover:border-[var(--border-hover)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <Heart size={13} fill={liked ? 'currentColor' : 'none'} /> {likes}
                          </button>
                          <button
                            type="button"
                            onClick={() => showOnMap(catchItem.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                          >
                            <MapPin size={13} /> {t('communityShowOnMap')}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================== CATCH MAP ============================== */}
        {tab === 'map' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                  {t('communityMapTitle')}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('communityMapText')}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShareOpen((open) => !open);
                  setMapNotice('');
                }}
                className={`${shareOpen ? smallActiveClass : smallPrimaryClass} px-4 py-2.5`}
              >
                {shareOpen ? <X size={15} /> : <Plus size={15} />} {t('communityShareCatch')}
              </button>
            </div>

            {mapNotice && <p className={`${noticeClass} mt-4`}>{mapNotice}</p>}

            {shareOpen && (
              <div className="mt-4">
                <ShareCatchForm onCancel={() => setShareOpen(false)} onPublish={publishCatch} />
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label={t('communityCatchFish')}>
              <button
                type="button"
                onClick={() => setMapFishFilter('all')}
                aria-pressed={mapFishFilter === 'all'}
                className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                  mapFishFilter === 'all'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--ink-2)] hover:border-[var(--border-hover)] hover:text-[var(--ink)]'
                }`}
              >
                {t('communityMapAllFish')}
              </button>
              {mapFishOptions.map((fishId) => {
                const active = mapFishFilter === fishId;
                return (
                  <button
                    key={fishId}
                    type="button"
                    onClick={() => setMapFishFilter(fishId)}
                    aria-pressed={active}
                    className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] text-[var(--ink-2)] hover:border-[var(--border-hover)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {getFishName(fishId, language)}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
              <div className="min-w-0">
                <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2">
                  <CommunityCatchMap
                    catches={filteredMapCatches}
                    selectedId={selectedCatch?.id ?? null}
                    onSelect={(catchId) => setSelectedCatchId(catchId)}
                    ariaLabel={t('communityMapAria')}
                  />
                </div>

                {selectedCatch ? (
                  <article className="mt-4 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
                    <div className="flex flex-col sm:flex-row">
                      {selectedCatch.photo ? (
                        <img
                          src={selectedCatch.photo}
                          alt={t('communityPhotoAlt')}
                          className="h-48 w-full shrink-0 object-cover sm:h-auto sm:w-60"
                        />
                      ) : (
                        <div className="flex h-36 w-full shrink-0 items-center justify-center bg-[var(--surface-2)] text-[var(--muted)] sm:h-auto sm:w-60">
                          <div className="flex flex-col items-center gap-2 p-4 text-center">
                            <FishIcon size={30} />
                            <span className="text-[11px] font-semibold">{t('communityMapNoPhoto')}</span>
                          </div>
                        </div>
                      )}
                      <div className="min-w-0 flex-1 p-4 sm:p-5">
                        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                          {t('communityMapSelected')}
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                          {formatMeasures(selectedCatch, t, language)}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[var(--muted)]">
                          {anglerName(selectedCatch.anglerId)} · {formatDisplayDate(selectedCatch.date, language)}
                        </p>
                        {localizeText(selectedCatch.caption, language) && (
                          <p className="mt-2.5 text-sm leading-6 text-[var(--ink-2)]">
                            {localizeText(selectedCatch.caption, language)}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenWater(selectedCatch.waterId)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs font-bold text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                          >
                            <MapPin size={13} className="text-[var(--accent)]" />
                            {waterName(selectedCatch.waterId)}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLike(selectedCatch.id)}
                            aria-pressed={state.likedCatchIds.includes(selectedCatch.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                              state.likedCatchIds.includes(selectedCatch.id)
                                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-[var(--border)] text-[var(--ink-2)] hover:border-[var(--border-hover)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <Heart
                              size={13}
                              fill={state.likedCatchIds.includes(selectedCatch.id) ? 'currentColor' : 'none'}
                            />
                            {selectedCatch.likesBase + (state.likedCatchIds.includes(selectedCatch.id) ? 1 : 0)}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ) : (
                  <p className="mt-4 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-5 text-center text-sm font-semibold text-[var(--muted)]">
                    {t('communityMapEmpty')}
                  </p>
                )}
              </div>

              <aside className="min-w-0 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
                <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {t('communityMapListTitle')}
                </h3>
                {filteredMapCatches.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--muted)]">{t('communityMapEmpty')}</p>
                ) : (
                  <div className="mt-3 flex max-h-[520px] flex-col gap-2 overflow-y-auto pr-1">
                    {filteredMapCatches.map((catchItem) => {
                      const active = selectedCatch?.id === catchItem.id;
                      return (
                        <button
                          key={catchItem.id}
                          type="button"
                          onClick={() => setSelectedCatchId(catchItem.id)}
                          aria-pressed={active}
                          className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                            active
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--border-hover)]'
                          }`}
                        >
                          {catchItem.photo ? (
                            <img
                              src={catchItem.photo}
                              alt=""
                              loading="lazy"
                              className="h-14 w-14 shrink-0 rounded-xl object-cover"
                            />
                          ) : (
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-3)] text-[var(--muted)]">
                              <FishIcon size={20} />
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-[var(--ink)]">
                              {formatMeasures(catchItem, t, language)}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] font-semibold text-[var(--muted)]">
                              {anglerName(catchItem.anglerId)}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-[var(--muted)]">
                              {waterName(catchItem.waterId)}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </aside>
            </div>
          </div>
        )}

        {/* ============================== CHALLENGES ============================== */}
        {tab === 'challenges' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                  {t('communityChallengesTitle')}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('communityChallengesText')}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                <p className="flex items-center gap-2 text-xs font-bold text-[var(--accent)]">
                  <CalendarDays size={14} />
                  {t('communityWeekRange')
                    .replace('{start}', formatDisplayDate(week.start, language))
                    .replace('{end}', formatDisplayDate(week.end, language))}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[var(--muted)]">{t('communityWeekResets')}</p>
                <p className="mt-1 text-[11px] font-semibold text-[var(--ink-2)]">
                  {t('communityChallengesSummary')
                    .replace('{joined}', String(joinedChallengesCount))
                    .replace('{done}', String(completedChallengesCount))}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {communityChallenges.map((challenge) => {
                const Icon = CHALLENGE_ICONS[challenge.icon];
                const joined = state.joinedChallenges.includes(challenge.id);
                const done = joined ? Math.min(challenge.target, state.challengeProgress[challenge.id] ?? 0) : 0;
                const complete = joined && done >= challenge.target;
                const percent = Math.round((done / challenge.target) * 100);
                return (
                  <article
                    key={challenge.id}
                    className={`flex flex-col rounded-3xl border p-5 transition ${
                      complete
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon size={20} />
                      </span>
                      {complete ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                          <CheckCircle2 size={12} /> {t('communityChallengeComplete')}
                        </span>
                      ) : joined ? (
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
                          {t('communityChallengeJoined')}
                        </span>
                      ) : (
                        <span className="rounded-full border border-[var(--border)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                          +{challenge.target}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold leading-tight tracking-[-0.02em] text-[var(--ink)]">
                      {localizeText(challenge.title, language)}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[var(--ink-2)]">
                      {localizeText(challenge.description, language)}
                    </p>

                    <p className="mt-3 flex items-start gap-2 text-xs font-semibold text-[var(--ink-2)]">
                      <Award size={14} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                      <span>
                        <span className="text-[var(--muted)]">{t('communityChallengeReward')}:</span>{' '}
                        {localizeText(challenge.reward, language)}
                      </span>
                    </p>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[var(--muted)]">
                        <span>
                          {t('communityChallengeProgress')
                            .replace('{done}', String(done))
                            .replace('{target}', String(challenge.target))}
                        </span>
                        <span>{percent}%</span>
                      </div>
                      <div
                        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-3)]"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={challenge.target}
                        aria-valuenow={done}
                      >
                        <span
                          className="block h-full rounded-full bg-[var(--accent)] transition-[width] duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    {complete && (
                      <p className="mt-3 flex items-start gap-2 text-xs font-bold text-[var(--accent)]">
                        <Sparkles size={14} className="mt-0.5 shrink-0" />
                        {t('communityChallengeDone')}
                      </p>
                    )}

                    <div className="mt-4">
                      {joined ? (
                        <button
                          type="button"
                          onClick={() => toggleChallenge(challenge)}
                          className={`${smallGhostClass} w-full`}
                        >
                          {t('communityChallengeLeave')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleChallenge(challenge)}
                          className={`${smallPrimaryClass} w-full`}
                        >
                          <Target size={14} /> {t('communityChallengeJoin')}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================== ANGLERS / SUBSCRIPTIONS ============================== */}
        {tab === 'anglers' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                  {t('communityAnglersTitle')}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('communityAnglersText')}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFeedFilter('following');
                    setTab('feed');
                  }}
                  className={`${smallGhostClass} px-4 py-2.5`}
                >
                  <Users size={15} /> {t('communityFollowingFeed')}
                </button>
                <button
                  type="button"
                  onClick={() => openShareFrom('map')}
                  className={`${smallPrimaryClass} px-4 py-2.5`}
                >
                  <Plus size={15} /> {t('communityShareCatch')}
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-4 rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-5 sm:flex-row sm:items-center">
              <Avatar name={displayName} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  {t('communityYourProfile')}
                </p>
                <h3 className="mt-1 truncate font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)]">
                  {displayName}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[var(--ink-2)]">
                  {t('communityFollowingCount').replace('{count}', String(state.followedAnglerIds.length))} ·{' '}
                  {t('communityStatCatches')}: {state.sharedCatches.length} · {t('communityTeamsMine').replace('{count}', String(state.joinedTeamIds.length))}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {seedAnglers.map((angler) => {
                const following = state.followedAnglerIds.includes(angler.id);
                const latestCatch = allCatches.find((item) => item.anglerId === angler.id);
                const followers = angler.followersBase + (following ? 1 : 0);
                return (
                  <article
                    key={angler.id}
                    className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--border-hover)]"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={localizeText(angler.name, language)} colors={angler.colors} />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                          {localizeText(angler.name, language)}
                        </h3>
                        <p className="truncate text-[11px] font-semibold text-[var(--muted)]">
                          {localizeText(angler.region, language)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 flex-1 text-sm leading-6 text-[var(--ink-2)]">
                      {localizeText(angler.bio, language)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent)]">
                        <FishIcon size={12} />
                        {getFishName(angler.fishId, language)}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--muted)]">
                        {formatNumber(followers, language)} {t('communityFollowers')}
                      </span>
                    </div>

                    <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                        {t('communityLatestCatch')}
                      </p>
                      {latestCatch ? (
                        <p className="mt-1 text-xs font-bold text-[var(--ink)]">
                          {formatMeasures(latestCatch, t, language)} · {waterName(latestCatch.waterId)}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs font-semibold text-[var(--muted)]">{t('communityNoPostsYet')}</p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleFollow(angler.id)}
                        aria-pressed={following}
                        className={`${following ? smallActiveClass : smallPrimaryClass} flex-1`}
                      >
                        {following ? <Check size={14} /> : <Heart size={14} />}
                        {following ? t('communityFollowing') : t('communityFollow')}
                      </button>
                      <button
                        type="button"
                        onClick={() => openChatWith(angler.id)}
                        className={`${smallGhostClass} flex-1`}
                      >
                        <MessageCircle size={14} /> {t('communityMessage')}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================== MESSAGES ============================== */}
        {tab === 'messages' && (
          <div>
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                {t('communityMessagesTitle')}
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('communityMessagesText')}</p>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
              <aside className="min-w-0 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <h3 className="px-2 pb-2 pt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  {t('communityConversations')}
                </h3>
                <div className="flex max-h-[300px] flex-col gap-1 overflow-y-auto lg:max-h-[520px]">
                  {conversationAnglers.map((angler) => {
                    const userMessages = state.messages[angler.id] ?? [];
                    const seedMessages = getSeedConversationMessages(angler.id, language);
                    const lastMessage =
                      userMessages.length > 0 ? userMessages[userMessages.length - 1] : seedMessages[seedMessages.length - 1];
                    const preview = lastMessage
                      ? lastMessage.from === 'me'
                        ? `${t('communityMessageYou')}: ${lastMessage.text}`
                        : lastMessage.text
                      : t('communityMessageNoText');
                    const active = activeChatId === angler.id;
                    return (
                      <button
                        key={angler.id}
                        type="button"
                        onClick={() => setActiveChatId(angler.id)}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                            : 'border-transparent hover:bg-[var(--surface-2)]'
                        }`}
                      >
                        <Avatar name={localizeText(angler.name, language)} colors={angler.colors} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-[var(--ink)]">
                            {localizeText(angler.name, language)}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-[var(--muted)]">{preview}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </aside>

              <div className="flex min-h-[380px] min-w-0 flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
                {activeAngler && activeChatId ? (
                  <>
                    <div className="flex items-center gap-3 border-b border-[var(--border)] p-4">
                      <Avatar
                        name={localizeText(activeAngler.name, language)}
                        colors={activeAngler.colors}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[var(--ink)]">
                          {localizeText(activeAngler.name, language)}
                        </p>
                        <p className="truncate text-[11px] font-semibold text-[var(--muted)]">
                          {localizeText(activeAngler.region, language)} ·{' '}
                          {t('communityMessageStart').replace(
                            '{name}',
                            localizeText(activeAngler.name, language).split(' ')[0],
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFollow(activeAngler.id)}
                        aria-pressed={state.followedAnglerIds.includes(activeAngler.id)}
                        className={
                          state.followedAnglerIds.includes(activeAngler.id)
                            ? `${smallActiveClass} px-3 py-1.5`
                            : `${smallPrimaryClass} px-3 py-1.5`
                        }
                      >
                        {state.followedAnglerIds.includes(activeAngler.id)
                          ? t('communityFollowing')
                          : t('communityFollow')}
                      </button>
                    </div>
                    <ChatThread
                      anglerId={activeChatId}
                      seedMessages={getSeedConversationMessages(activeChatId, language)}
                      userMessages={state.messages[activeChatId] ?? []}
                      onSend={(text) => sendMessage(activeChatId, text)}
                    />
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                    <MessageCircle size={30} className="text-[var(--accent)]" />
                    <p className="mt-3 max-w-xs text-sm leading-6 text-[var(--ink-2)]">
                      {t('communityChooseConversation')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================== TEAMS ============================== */}
        {tab === 'teams' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                  {t('communityTeamsTitle')}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('communityTeamsText')}</p>
                <p className="mt-2 text-xs font-bold text-[var(--accent)]">
                  {t('communityTeamsMine').replace('{count}', String(state.joinedTeamIds.length))}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTeamComposerOpen((open) => !open);
                  setTeamNotice('');
                }}
                className={`${teamComposerOpen ? smallActiveClass : smallPrimaryClass} px-4 py-2.5`}
              >
                {teamComposerOpen ? <X size={15} /> : <Plus size={15} />} {t('communityCreateTeam')}
              </button>
            </div>

            {teamNotice && <p className={`${noticeClass} mt-4`}>{teamNotice}</p>}

            {teamComposerOpen && (
              <div className="mt-4">
                <CreateTeamForm onCancel={() => setTeamComposerOpen(false)} onCreated={createTeam} />
              </div>
            )}

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {teams.map((team) => {
                const Icon = TEAM_EMBLEM_ICONS[team.emblem];
                const isYours = team.memberIds.includes('me');
                const isMember = isYours || state.joinedTeamIds.includes(team.id);
                const memberNames = team.memberIds.map((id) =>
                  id === 'me' ? t('communityYou') : anglerName(id),
                );
                if (isMember && !team.memberIds.includes('me')) memberNames.push(t('communityYou'));
                return (
                  <article
                    key={team.id}
                    className={`flex flex-col rounded-3xl border p-5 transition ${
                      isYours
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon size={22} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-xl font-bold leading-tight tracking-[-0.02em] text-[var(--ink)]">
                            {localizeText(team.name, language)}
                          </h3>
                          {isYours && (
                            <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                              {t('communityTeamYours')}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] font-semibold text-[var(--muted)]">
                          <MapPin size={11} className="mr-1 inline text-[var(--accent)]" />
                          {localizeText(team.region, language)} · {t('communityTeamCaptain')}:{' '}
                          {team.captainId === 'me' ? displayName : anglerName(team.captainId)}
                        </p>
                      </div>
                      <span className="shrink-0 text-right">
                        <span className="block font-display text-xl font-bold tracking-[-0.02em] text-[var(--accent)]">
                          {formatNumber(team.points, language)}
                        </span>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                          {t('communityTeamPoints')}
                        </span>
                      </span>
                    </div>

                    <p className="mt-3 flex-1 text-sm leading-6 text-[var(--ink-2)]">
                      {localizeText(team.description, language)}
                    </p>

                    <div className="mt-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                        {t('communityTeamMembers')}: {memberNames.length}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {memberNames.map((name, index) => (
                          <span
                            key={`${name}-${index}`}
                            className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-2)]"
                          >
                            {name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {isMember && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-bold text-[var(--accent)]">
                          <Check size={12} /> {t('communityTeamJoined')}
                        </span>
                      )}
                      <span className="flex-1" />
                      {isYours ? (
                        <button
                          type="button"
                          onClick={() => deleteTeam(team.id)}
                          className={`${smallGhostClass} border-[var(--error-border)] text-[var(--error-text)] hover:border-[var(--error-border)] hover:bg-[var(--error-bg)] hover:text-[var(--error-text)]`}
                        >
                          <Trash2 size={14} /> {t('communityTeamDelete')}
                        </button>
                      ) : isMember ? (
                        <button
                          type="button"
                          onClick={() => toggleTeamMembership(team)}
                          className={`${smallGhostClass} px-4`}
                        >
                          {t('communityTeamLeave')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleTeamMembership(team)}
                          className={`${smallPrimaryClass} px-4`}
                        >
                          <Users size={14} /> {t('communityTeamJoin')}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================== VOTING ============================== */}
        {tab === 'voting' && (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                  {t('communityVotingTitle')}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-[var(--ink-2)]">{t('communityVotingText')}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                    <CalendarDays size={14} />
                    {t('communityVotingEnds').replace('{date}', formatDisplayDate(week.end, language))}
                  </span>
                  <span className="text-[var(--muted)]">
                    {t('communityVotingTotal').replace('{count}', String(totalVotes))}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openShareFrom('map')}
                className={`${smallPrimaryClass} px-4 py-2.5`}
              >
                <Plus size={15} /> {t('communityVotingAddCatch')}
              </button>
            </div>

            {votingCandidates.length === 0 ? (
              <p className={`${noticeClass} mt-5`}>{t('communityVotingEmpty')}</p>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {votingCandidates.map((catchItem) => {
                  const angler = anglerById.get(catchItem.anglerId);
                  const tally = tallyFor(catchItem);
                  const percent = Math.round((tally / maxVotes) * 100);
                  const mine = myVoteId === catchItem.id;
                  const caption = localizeText(catchItem.caption, language);
                  return (
                    <article
                      key={catchItem.id}
                      className={`flex flex-col overflow-hidden rounded-3xl border transition ${
                        mine
                          ? 'border-[var(--accent)] bg-[var(--surface)] shadow-[0_0_38px_-18px_var(--glow)]'
                          : 'border-[var(--border)] bg-[var(--surface)]'
                      }`}
                    >
                      <div className="relative">
                        {catchItem.photo ? (
                          <img
                            src={catchItem.photo}
                            alt={t('communityPhotoAlt')}
                            loading="lazy"
                            className="aspect-[4/3] w-full bg-[var(--surface-3)] object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--surface-2)] text-[var(--muted)]">
                            <FishIcon size={40} />
                          </div>
                        )}
                        {mine && (
                          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                            <Check size={12} /> {t('communityVotingYourPick')}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-4 sm:p-5">
                        <h3 className="font-display text-xl font-bold leading-tight tracking-[-0.02em] text-[var(--ink)]">
                          {formatMeasures(catchItem, t, language)}
                        </h3>
                        <div className="mt-2 flex items-center gap-2">
                          <Avatar name={anglerName(catchItem.anglerId)} colors={angler?.colors} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[var(--ink)]">
                              {anglerName(catchItem.anglerId)}
                            </p>
                            <p className="truncate text-[11px] font-semibold text-[var(--muted)]">
                              {waterName(catchItem.waterId)} · {formatDisplayDate(catchItem.date, language)}
                            </p>
                          </div>
                        </div>
                        {caption && (
                          <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-6 text-[var(--ink-2)]">{caption}</p>
                        )}

                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[var(--ink)]">
                              {tally} {t('communityVotingVotesLabel')}
                            </span>
                            {mine && <span className="text-[var(--accent)]">{t('communityVotingVoted')}</span>}
                          </div>
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
                            <span
                              className="block h-full rounded-full bg-[var(--accent)] transition-[width] duration-500"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={() => voteFor(catchItem.id)}
                            disabled={mine}
                            className={`${mine ? smallActiveClass : smallPrimaryClass} w-full`}
                          >
                            {mine ? (
                              <>
                                <Check size={14} /> {t('communityVotingVoted')}
                              </>
                            ) : (
                              <>
                                <Trophy size={14} />{' '}
                                {myVoteId ? t('communityVotingChange') : t('communityVotingVote')}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {storyViewerId && (
        <StoryViewer
          stories={allStories}
          initialId={storyViewerId}
          viewedIds={state.viewedStoryIds}
          onViewed={markStoryViewed}
          onClose={() => setStoryViewerId(null)}
          anglerName={anglerName}
          waterName={waterName}
        />
      )}
    </main>
  );
}
