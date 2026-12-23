import { useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Fish as FishIcon,
  ImagePlus,
  Info,
  Loader2,
  NotebookPen,
  Sparkles,
  Trash2,
  Worm,
} from 'lucide-react';
import { fishIds, getFishName } from '@/data/fishing';
import type { FishId } from '@/data/fishing';
import { getFishGuide } from '@/data/fishGuide';
import { fishPhoto } from '@/data/fishGuide';
import { identifyFishFromPhoto } from '@/data/fishPhotoId';
import type { FishPhotoMatch } from '@/data/fishPhotoId';
import { ToolSwitcher } from '@/components/ToolSwitcher';
import type { ToolView } from '@/lib/ui';
import { ghostButtonClass, primaryButtonClass, useLanguage } from '@/lib/ui';

type FishIdPageProps = {
  onNavigateTool: (view: ToolView | 'tools') => void;
  onOpenGuide: (fishId: FishId) => void;
  onOpenBait: (fishId: FishId) => void;
  onAddToDiary: (fishId: FishId) => void;
};

const LOW_SIMILARITY = 45;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(file);
  });
}

export function FishIdPage({ onNavigateTool, onOpenGuide, onOpenBait, onAddToDiary }: FishIdPageProps) {
  const { t, language } = useLanguage();
  const [photo, setPhoto] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<FishPhotoMatch[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);

  const guideById = useMemo(() => new Map(getFishGuide(language).map((entry) => [entry.id, entry])), [language]);

  const handlePhotoFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      setError(t('fishIdError'));
      return;
    }

    requestRef.current += 1;
    const requestId = requestRef.current;
    setPhotoBusy(true);
    setError(null);
    setMatches(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (requestRef.current !== requestId) return;
      setPhoto(dataUrl);
      const result = await identifyFishFromPhoto(dataUrl);
      if (requestRef.current !== requestId) return;
      setMatches(result);
    } catch {
      if (requestRef.current !== requestId) return;
      setError(t('fishIdError'));
    } finally {
      if (requestRef.current === requestId) setPhotoBusy(false);
    }
  };

  const clearPhoto = () => {
    requestRef.current += 1;
    setPhoto('');
    setMatches(null);
    setError(null);
    setPhotoBusy(false);
  };

  const top = matches?.[0];
  const topGuide = top ? guideById.get(top.fishId) : undefined;
  const others = matches?.slice(1, 6) ?? [];
  const topName = top ? getFishName(top.fishId, language) : '';

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="eyebrow">{t('fishIdNav')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('fishIdTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('fishIdText')}</p>
      </div>

      <ToolSwitcher current="fish-id" onNavigate={onNavigateTool} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="grid gap-4">
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              <Camera size={17} className="text-[var(--accent)]" />
              {t('fishIdUpload')}
            </h2>

            <div className="mt-3.5 overflow-hidden rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)]">
              {photo ? (
                <img
                  src={photo}
                  alt={t('fishIdPhotoAlt')}
                  className="aspect-[4/3] w-full bg-[var(--surface-2)] object-contain"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={photoBusy}
                  className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 px-4 text-center text-[var(--muted)] transition hover:bg-[var(--surface-3)] hover:text-[var(--ink)] disabled:cursor-wait disabled:opacity-60"
                >
                  <ImagePlus size={32} className="text-[var(--accent)]" />
                  <span className="text-sm font-bold">
                    {photoBusy ? t('fishIdAnalyzing') : t('fishIdChoose')}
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
              aria-label={t('fishIdUpload')}
            />
            <p className="mt-2 text-[11px] font-semibold leading-5 text-[var(--muted)]">{t('fishIdPhotoHint')}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {photo && (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={photoBusy}
                    className={`${ghostButtonClass} px-3.5 py-2 text-xs`}
                  >
                    <Camera size={13} /> {t('fishIdChange')}
                  </button>
                  <button
                    type="button"
                    onClick={clearPhoto}
                    disabled={photoBusy}
                    className={`${ghostButtonClass} px-3.5 py-2 text-xs`}
                  >
                    <Trash2 size={13} /> {t('fishIdRemove')}
                  </button>
                </>
              )}
              {photoBusy && (
                <span
                  role="status"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent)]"
                >
                  <Loader2 size={14} className="animate-spin" /> {t('fishIdAnalyzing')}
                </span>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--error-text)]"
              >
                {error}
              </p>
            )}
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
              <Info size={14} className="text-[var(--accent)]" /> {t('fishIdHow')}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--ink-2)]">{t('fishIdHowText')}</p>
          </section>

          <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
              <BookOpen size={14} className="text-[var(--accent)]" /> {t('fishIdManual')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {fishIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenGuide(id)}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                >
                  {getFishName(id, language)}
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="grid min-w-0 gap-4">
          {top && topGuide ? (
            <>
              <article className="relative overflow-hidden rounded-3xl border border-[var(--accent-border)] bg-[var(--surface)] p-5 shadow-[0_24px_52px_-30px_var(--glow)] sm:p-6">
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[var(--accent-soft)] blur-3xl" />
                <div className="relative grid gap-5 sm:grid-cols-[minmax(0,190px)_minmax(0,1fr)]">
                  <img
                    src={fishPhoto(top.fishId)}
                    alt={topName}
                    className="aspect-[4/3] w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent)] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--accent-ink)]">
                        <Sparkles size={12} /> {t('fishIdBest')}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
                        {t('fishIdMatch')}: {top.similarity}%
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                      {topName}
                    </h2>
                    <p className="mt-1 text-xs font-semibold italic text-[var(--muted)]">{topGuide.latin}</p>
                    <p className="mt-3 text-sm leading-6 text-[var(--ink-2)]">{topGuide.features}</p>
                    <p className="mt-3 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 text-sm leading-6 text-[var(--ink-2)]">
                      <span className="font-bold text-[var(--accent)]">{t('baitPickerFishTip')}: </span>
                      {topGuide.tip}
                    </p>
                  </div>
                </div>

                {top.similarity < LOW_SIMILARITY && (
                  <p className="relative mt-4 rounded-2xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-xs font-semibold leading-5 text-[var(--error-text)]">
                    {t('fishIdLow')}
                  </p>
                )}

                <div className="relative mt-5 flex flex-wrap gap-2.5 border-t border-[var(--border)] pt-4">
                  <button
                    type="button"
                    onClick={() => onOpenGuide(top.fishId)}
                    className={`${primaryButtonClass} px-5 py-2.5 text-xs`}
                  >
                    <BookOpen size={14} /> {t('fishIdOpenGuide')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBait(top.fishId)}
                    className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
                  >
                    <Worm size={14} className="text-[var(--accent)]" /> {t('fishIdOpenBait')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToDiary(top.fishId)}
                    className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
                  >
                    <NotebookPen size={14} className="text-[var(--accent)]" /> {t('fishIdAddDiary')}
                  </button>
                </div>
              </article>

              {others.length > 0 && (
                <section aria-label={t('fishIdAlso')}>
                  <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                    {t('fishIdAlso')}
                  </h2>
                  <div className="mt-3 grid gap-3">
                    {others.map((match) => {
                      const name = getFishName(match.fishId, language);
                      return (
                        <article
                          key={match.fishId}
                          className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:gap-4 sm:p-4"
                        >
                          <img
                            src={fishPhoto(match.fishId)}
                            alt={name}
                            loading="lazy"
                            className="h-14 w-14 shrink-0 rounded-xl bg-[var(--surface-2)] object-cover sm:h-16 sm:w-16"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="min-w-0 truncate text-sm font-bold text-[var(--ink)] sm:text-[15px]">{name}</h3>
                              <span className="shrink-0 text-xs font-bold text-[var(--accent)]">{match.similarity}%</span>
                            </div>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                              <div
                                className="h-full rounded-full bg-[var(--accent)]"
                                style={{ width: `${Math.max(4, match.similarity)}%` }}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenGuide(match.fishId)}
                            aria-label={`${t('fishIdOpenGuide')}: ${name}`}
                            title={t('fishIdOpenGuide')}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--ink-2)] transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                          >
                            <ArrowRight size={15} />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          ) : (
            <section className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center sm:p-10">
              <FishIcon size={40} className="text-[var(--muted)]" />
              <p className="mt-3 font-display text-xl font-bold text-[var(--ink)]">{t('fishIdNav')}</p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[var(--ink-2)]">{t('fishIdEmpty')}</p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
