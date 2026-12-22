import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Fish as FishIcon,
  MapPin,
  MessageSquare,
  NotebookPen,
  Plus,
  Star,
  Trash2,
  Waves,
} from 'lucide-react';
import {
  continentLabelKeys,
  getFishHint,
  getFishName,
  getKit,
  getKits,
  getWaterbodies,
  googleMapsUrl,
  waterTypeLabelKeys,
} from '@/data/fishing';
import type { FishId, KitId } from '@/data/fishing';
import { fishPhoto, getFishGuide } from '@/data/fishGuide';
import { getProducts } from '@/data/products';
import type { Product } from '@/data/products';
import {
  getSeedWaterReviews,
  loadUserWaterReviews,
  saveUserWaterReviews,
} from '@/data/waterReviews';
import type { WaterReview } from '@/data/waterReviews';
import { KitCard } from '@/components/KitCard';
import { currency, fieldLabelClass, ghostButtonClass, inputClass, primaryButtonClass, useLanguage } from '@/lib/ui';
import { formatDisplayDate } from '@/lib/format';

type WaterPageProps = {
  waterId: string | null;
  onBack: () => void;
  onShowOnMap: (waterId: string) => void;
  onOpenFish: (fishId: FishId) => void;
  onOpenWater: (waterId: string) => void;
  onAddCatch: (waterId: string, fishId?: FishId) => void;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
  onAddKit: (kitId: KitId) => void;
};

const textareaClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--placeholder)] hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--ring)]';

function initials(author: string): string {
  return author
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function WaterPage({
  waterId,
  onBack,
  onShowOnMap,
  onOpenFish,
  onOpenWater,
  onAddCatch,
  onOpen,
  onAdd,
  onAddKit,
}: WaterPageProps) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const products = useMemo(() => getProducts(language), [language]);
  const kits = useMemo(() => getKits(language), [language]);
  const guideByFish = useMemo(
    () => new Map(getFishGuide(language).map((entry) => [entry.id, entry])),
    [language],
  );

  const [userReviews, setUserReviews] = useState<WaterReview[]>(() => loadUserWaterReviews());
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'storage-error'>('idle');

  const water = waterbodies.find((item) => item.id === waterId);

  if (!water) {
    return (
      <main className="container-wide animate-fade-up py-8 sm:py-12">
        <button type="button" onClick={onBack} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
          <ArrowLeft size={15} /> {t('waterBack')}
        </button>
        <p className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm font-semibold text-[var(--ink-2)]">
          {t('waterPageNotFound')}
        </p>
      </main>
    );
  }

  const kit = getKit(water.kitId, language);
  const stormKit = kits.find((item) => item.id === 'storm-weather');
  const kitProducts = kit.items
    .map((item) => ({ item, product: products.find((product) => product.id === item.productId) }))
    .filter((entry): entry is { item: (typeof kit.items)[number]; product: Product } => Boolean(entry.product));

  const waterReviews = [
    ...userReviews.filter((review) => review.waterId === water.id),
    ...getSeedWaterReviews(water.id),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const averageRating = waterReviews.length
    ? waterReviews.reduce((sum, review) => sum + review.rating, 0) / waterReviews.length
    : 0;

  const relatedWaters = waterbodies
    .filter((item) =>
      item.id !== water.id &&
      (water.ukrainian ? item.ukrainian : !item.ukrainian && item.continent === water.continent),
    )
    .slice(0, 4);

  const continentLabel = water.ukrainian ? t('mapFilterUkraine') : t(continentLabelKeys[water.continent]);

  const submitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedAuthor = author.trim();
    const trimmedText = reviewText.trim();
    if (!trimmedAuthor || trimmedText.length < 10) {
      setStatus('error');
      return;
    }
    const review: WaterReview = {
      id: `wr-user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      waterId: water.id,
      author: trimmedAuthor.slice(0, 60),
      rating,
      date: new Date().toISOString().slice(0, 10),
      text: trimmedText.slice(0, 1200),
      user: true,
    };
    const next = [review, ...userReviews];
    if (!saveUserWaterReviews(next)) {
      setStatus('storage-error');
      return;
    }
    setUserReviews(next);
    setAuthor('');
    setRating(5);
    setReviewText('');
    setStatus('success');
  };

  const deleteReview = (id: string) => {
    const next = userReviews.filter((review) => review.id !== id);
    if (!saveUserWaterReviews(next)) {
      setStatus('storage-error');
      return;
    }
    setUserReviews(next);
    setStatus('idle');
  };

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <button type="button" onClick={onBack} className={`${ghostButtonClass} px-4 py-2.5 text-xs`}>
        <ArrowLeft size={15} /> {t('waterBack')}
      </button>

      <section className="relative isolate mt-5 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 -z-10 h-72 w-72 rounded-full bg-[var(--accent-soft)] blur-3xl"
        />
        <p className="eyebrow">{water.region}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.04] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {water.name}
        </h1>
        <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[var(--ink-2)]">{water.description}</p>

        <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 text-[var(--accent)]">
            <Waves size={13} /> {t(waterTypeLabelKeys[water.type])}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[var(--ink-2)]">
            <MapPin size={13} className="text-[var(--accent)]" /> {continentLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[var(--ink-2)]">
            {t('waterCoordinates')}: {water.lat.toFixed(2)}, {water.lng.toFixed(2)}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onShowOnMap(water.id)}
            className={`${primaryButtonClass} px-5 py-3 text-xs`}
          >
            <MapPin size={15} /> {t('waterOnMap')}
          </button>
          <button
            type="button"
            onClick={() => onAddCatch(water.id)}
            className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
          >
            <NotebookPen size={15} className="text-[var(--accent)]" /> {t('waterAddCatch')}
          </button>
          <a
            href={googleMapsUrl(water.lat, water.lng)}
            target="_blank"
            rel="noreferrer"
            className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
          >
            <ExternalLink size={14} /> {t('openGoogleMaps')}
          </a>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{t('waterFishTitle')}</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
              {t('fishInWater')}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
            <FishIcon size={14} /> {water.fishIds.length}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {water.fishIds.map((id) => {
            const latin = guideByFish.get(id)?.latin;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onOpenFish(id)}
                className="group flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left transition hover:border-[var(--accent-border)] hover:bg-[var(--surface-2)]"
              >
                <img
                  src={fishPhoto(id)}
                  alt={getFishName(id, language)}
                  loading="lazy"
                  className="h-20 w-24 shrink-0 rounded-xl object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[var(--ink)] transition group-hover:text-[var(--accent)]">
                    {getFishName(id, language)}
                  </span>
                  {latin && <span className="block text-[11px] font-bold italic text-[var(--accent)]">{latin}</span>}
                  <span className="mt-1 line-clamp-2 block text-xs leading-5 text-[var(--muted)]">
                    {getFishHint(id, language)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-9 grid items-start gap-6 lg:grid-cols-[1.18fr_0.82fr]">
        <div className="min-w-0">
          <p className="eyebrow">{t('recommendedKit')}</p>
          <KitCard
            key={`${water.id}-${kit.id}`}
            kit={kit}
            layout="wide"
            className="mt-3"
            onOpen={onOpen}
            onAddKit={onAddKit}
          />
        </div>

        <div className="min-w-0">
          <p className="eyebrow">{t('recommendedGear')}</p>
          <ul className="mt-3 space-y-2.5">
            {kitProducts.map(({ item, product }) => (
              <li
                key={product.id}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 transition hover:border-[var(--border-hover)]"
              >
                <button
                  type="button"
                  onClick={() => onOpen(product)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <img
                    src={product.image}
                    alt=""
                    loading="lazy"
                    className="h-14 w-14 shrink-0 rounded-xl border border-[var(--border)] object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-[var(--ink)] transition hover:text-[var(--accent)]">
                      {product.name}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-[var(--muted)]">
                      {currency(product.price)}
                      {item.quantity > 1 ? ` × ${item.quantity}` : ''}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onAdd(product)}
                  aria-label={`${t('addToCart')}: ${product.name}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] hover:shadow-[0_0_22px_var(--glow)]"
                >
                  <Plus size={17} strokeWidth={2.6} />
                </button>
              </li>
            ))}
          </ul>

          {stormKit && stormKit.id !== kit.id && (
            <KitCard
              kit={stormKit}
              layout="strip"
              className="mt-4"
              onOpen={onOpen}
              onAddKit={onAddKit}
            />
          )}
        </div>
      </section>

      <section className="mt-10 grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="min-w-0">
          <p className="eyebrow">{t('waterReviewsTitle')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-0.5 text-[var(--accent)]" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  size={17}
                  fill={index < Math.round(averageRating) ? 'currentColor' : 'none'}
                />
              ))}
            </span>
            <span className="font-display text-2xl font-bold text-[var(--ink)]">
              {waterReviews.length ? averageRating.toFixed(1) : '—'}
            </span>
            <span className="text-xs font-semibold text-[var(--muted)]">
              {waterReviews.length} {t('waterReviewsCount')}
            </span>
          </div>

          {waterReviews.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">
              {t('waterReviewsEmpty')}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {waterReviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent)]">
                        {initials(review.author)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--ink)]">{review.author}</p>
                        <p className="text-[11px] font-semibold text-[var(--muted)]">
                          {formatDisplayDate(review.date, language)}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className="flex items-center gap-0.5 text-[var(--accent)]"
                        aria-label={`${t('waterReviewRating')}: ${review.rating}/5`}
                      >
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star key={index} size={13} fill={index < review.rating ? 'currentColor' : 'none'} />
                        ))}
                      </span>
                      {review.user && (
                        <button
                          type="button"
                          onClick={() => deleteReview(review.id)}
                          aria-label={t('waterReviewDelete')}
                          title={t('waterReviewDelete')}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--error-bg)] hover:text-[var(--error-text)]"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--ink-2)]">{review.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form
          onSubmit={submitReview}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 lg:sticky lg:top-24"
        >
          <p className="flex items-center gap-2 font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
            <MessageSquare size={18} className="text-[var(--accent)]" /> {t('waterReviewFormTitle')}
          </p>
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="water-review-name" className={fieldLabelClass}>
                {t('waterReviewName')}
              </label>
              <input
                id="water-review-name"
                value={author}
                onChange={(event) => {
                  setAuthor(event.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                maxLength={60}
                autoComplete="name"
                placeholder={t('waterReviewNamePlaceholder')}
                className={inputClass}
              />
            </div>

            <div>
              <span className={fieldLabelClass}>{t('waterReviewRating')}</span>
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label={t('waterReviewRating')}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} / 5`}
                    onClick={() => setRating(value)}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      value <= rating
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-hover)]'
                    }`}
                  >
                    <Star size={17} fill={value <= rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
                <span className="ml-1.5 text-xs font-bold text-[var(--ink-2)]">{rating} / 5</span>
              </div>
            </div>

            <div>
              <label htmlFor="water-review-text" className={fieldLabelClass}>
                {t('waterReviewText')}
              </label>
              <textarea
                id="water-review-text"
                rows={4}
                value={reviewText}
                onChange={(event) => {
                  setReviewText(event.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                maxLength={1200}
                placeholder={t('waterReviewPlaceholder')}
                className={textareaClass}
              />
            </div>

            {status === 'error' && (
              <p
                role="alert"
                className="rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--error-text)]"
              >
                {t('waterReviewError')}
              </p>
            )}
            {status === 'storage-error' && (
              <p
                role="alert"
                className="rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--error-text)]"
              >
                {t('waterReviewStorageError')}
              </p>
            )}
            {status === 'success' && (
              <p
                role="status"
                className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent)]"
              >
                {t('waterReviewSuccess')}
              </p>
            )}

            <button type="submit" className={`${primaryButtonClass} w-full sm:w-auto`}>
              <MessageSquare size={15} /> {t('waterReviewSubmit')}
            </button>
          </div>
        </form>
      </section>

      {relatedWaters.length > 0 && (
        <section className="mt-10">
          <p className="eyebrow">{t('waterRelated')}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {relatedWaters.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenWater(item.id)}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[var(--accent-border)] hover:bg-[var(--surface-2)]"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  {t(waterTypeLabelKeys[item.type])}
                </span>
                <p className="mt-1.5 text-sm font-bold text-[var(--ink)] transition group-hover:text-[var(--accent)]">
                  {item.name}
                </p>
                <p className="mt-1 line-clamp-1 text-xs font-semibold text-[var(--muted)]">{item.region}</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
