import { useEffect, useMemo, useRef, useState } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowRight,
  BookOpen,
  CloudRainWind,
  Compass,
  ExternalLink,
  Fish as FishIcon,
  MapPin,
  Plus,
  Search,
  Wind,
  X,
} from 'lucide-react';
import {
  activityScore,
  continentIds,
  continentLabelKeys,
  getFishHint,
  getFishName,
  getKit,
  getKits,
  getWaterbodies,
  googleMapsUrl,
  isRainyWeather,
  weatherKey,
} from '@/data/fishing';
import type { ContinentId, KitId, WaterWeather, Waterbody } from '@/data/fishing';
import type { TranslationKey } from '@/data/translations';
import { getProducts } from '@/data/products';
import type { Product } from '@/data/products';
import { KitCard } from '@/components/KitCard';
import { currency, ghostButtonClass, useLanguage } from '@/lib/ui';

type MapPageProps = {
  initialWaterId?: string | null;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
  onAddKit: (kitId: KitId) => void;
  onOpenWater?: (waterId: string) => void;
};

type LiveWeather = WaterWeather & { trend: number };

type WaterFilter = 'all' | 'ukraine' | ContinentId;

const waterFilters: Array<{ id: WaterFilter; labelKey: TranslationKey }> = [
  { id: 'all', labelKey: 'mapFilterAll' },
  { id: 'ukraine', labelKey: 'mapFilterUkraine' },
  ...continentIds.map((id) => ({ id, labelKey: continentLabelKeys[id] })),
];

const WORLD_CENTER: [number, number] = [18, 20];
const WORLD_ZOOM = 0.5;

function matchesWaterFilter(water: Waterbody, filter: WaterFilter) {
  if (filter === 'all') return true;
  if (filter === 'ukraine') return water.ukrainian;
  // Ukrainian waters have their own chip and are not repeated under Europe.
  return !water.ukrainian && water.continent === filter;
}

function matchesWaterQuery(water: Waterbody, needle: string) {
  if (!needle) return true;
  return `${water.name} ${water.region} ${water.description}`.toLowerCase().includes(needle);
}

/* Esri "Dark Gray Canvas" is a keyless dark basemap; the reference layer adds place labels. */
const MAP_BASE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const MAP_LABEL_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const MAP_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function waterIcon(active: boolean) {
  return L.divIcon({
    className: 'water-marker',
    html: `<span class="water-pin${active ? ' is-active' : ''}"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    tooltipAnchor: [0, -15],
  });
}

export function MapPage({ initialWaterId, onOpen, onAdd, onAddKit, onOpenWater }: MapPageProps) {
  const { t, language, openAssistant } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const products = useMemo(() => getProducts(language), [language]);
  const kits = useMemo(() => getKits(language), [language]);

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialWaterId && waterbodies.some((water) => water.id === initialWaterId)) return initialWaterId;
    return waterbodies[0]?.id ?? '';
  });

  useEffect(() => {
    if (initialWaterId && waterbodies.some((water) => water.id === initialWaterId)) {
      setSelectedId(initialWaterId);
    }
  }, [initialWaterId, waterbodies]);

  const [waterFilter, setWaterFilter] = useState<WaterFilter>('all');
  const [query, setQuery] = useState('');
  const filteredWaterbodies = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return waterbodies.filter(
      (water) => matchesWaterFilter(water, waterFilter) && matchesWaterQuery(water, needle),
    );
  }, [waterbodies, waterFilter, query]);

  const selectedWater = waterbodies.find((water) => water.id === selectedId) ?? waterbodies[0];

  /* ---------- Leaflet map ---------- */
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    const element = mapElementRef.current;
    if (!element || mapRef.current) return;
    // Start with a whole-world overview so every waterbody on the map is visible.
    const map = L.map(element, {
      center: WORLD_CENTER,
      zoom: WORLD_ZOOM,
      minZoom: WORLD_ZOOM,
      maxZoom: 14,
      zoomSnap: 0.5,
      scrollWheelZoom: false,
      zoomControl: true,
    });
    L.tileLayer(MAP_BASE_TILES, {
      attribution: MAP_ATTRIBUTION,
      maxZoom: 16,
    }).addTo(map);
    L.tileLayer(MAP_LABEL_TILES, {
      maxZoom: 16,
      zIndex: 2,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    markersRef.current.clear();
    waterbodies.forEach((water) => {
      const marker = L.marker([water.lat, water.lng], {
        icon: waterIcon(water.id === selectedId),
        title: water.name,
        keyboard: true,
      })
        .bindTooltip(`${water.name} · ${water.region}`, { direction: 'top', opacity: 1 })
        .on('click', () => setSelectedId(water.id));
      marker.addTo(layer);
      markersRef.current.set(water.id, marker);
    });
  }, [waterbodies, selectedId]);

  const lastFlown = useRef<string | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedWater) return;
    // On first load keep the whole country in view unless a specific waterbody was requested
    // (runs on mount, then only when the user picks another waterbody).
    if (lastFlown.current === null && !initialWaterId) {
      lastFlown.current = selectedWater.id;
      return;
    }
    if (lastFlown.current === selectedWater.id) return;
    lastFlown.current = selectedWater.id;
    map.flyTo([selectedWater.lat, selectedWater.lng], Math.max(map.getZoom(), 7), { duration: 0.7 });
  }, [selectedWater, initialWaterId]);

  /* When a continent / Ukraine chip is chosen, frame that part of the world on the map. */
  const didFilterMount = useRef(false);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!didFilterMount.current) {
      didFilterMount.current = true;
      return;
    }
    if (waterFilter === 'all') {
      map.flyTo(WORLD_CENTER, WORLD_ZOOM, { duration: 0.8 });
      return;
    }
    const group = waterbodies.filter((water) => matchesWaterFilter(water, waterFilter));
    if (group.length === 0) return;
    if (group.length === 1) {
      map.flyTo([group[0].lat, group[0].lng], 7, { duration: 0.8 });
      return;
    }
    map.flyToBounds(
      L.latLngBounds(group.map((water) => [water.lat, water.lng] as [number, number])),
      { padding: [36, 36], maxZoom: 6, duration: 0.8 },
    );
  }, [waterFilter, waterbodies]);

  /* ---------- Live weather (Open-Meteo, static fallback) ---------- */
  const [weatherById, setWeatherById] = useState<Record<string, LiveWeather>>({});
  const [loadingWeather, setLoadingWeather] = useState(false);

  useEffect(() => {
    if (!selectedWater) return;
    const water = selectedWater;
    const controller = new AbortController();
    let cancelled = false;

    const load = async () => {
      try {
        setLoadingWeather(true);
        const params = new URLSearchParams({
          latitude: String(water.lat),
          longitude: String(water.lng),
          current: 'temperature_2m,pressure_msl,wind_speed_10m,precipitation,cloud_cover,weather_code',
          hourly: 'pressure_msl',
          past_hours: '3',
          forecast_hours: '1',
          timezone: 'auto',
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Open-Meteo ${response.status}`);
        const data = (await response.json()) as {
          current?: Record<string, number>;
          hourly?: { pressure_msl?: Array<number | null> };
        };
        const current = data.current;
        if (!current || typeof current.temperature_2m !== 'number') throw new Error('Unexpected weather payload');
        const hourly = Array.isArray(data.hourly?.pressure_msl) ? data.hourly!.pressure_msl! : [];
        const valid = hourly.filter((value): value is number => typeof value === 'number');
        const trend = valid.length >= 2 ? valid[valid.length - 1] - valid[0] : 0;
        if (cancelled) return;
        setWeatherById((previous) => ({
          ...previous,
          [water.id]: {
            temperature: current.temperature_2m,
            pressure: typeof current.pressure_msl === 'number' ? current.pressure_msl : water.fallbackWeather.pressure,
            windSpeed: typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : water.fallbackWeather.windSpeed,
            precipitation:
              typeof current.precipitation === 'number' ? current.precipitation : water.fallbackWeather.precipitation,
            cloudCover: typeof current.cloud_cover === 'number' ? current.cloud_cover : water.fallbackWeather.cloudCover,
            weatherCode:
              typeof current.weather_code === 'number' ? current.weather_code : water.fallbackWeather.weatherCode,
            trend,
          },
        }));
      } catch {
        // Network or API failure: the static fallback weather keeps the page working offline.
      } finally {
        if (!cancelled) setLoadingWeather(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selectedWater]);

  if (!selectedWater) return null;

  const handleFilter = (id: WaterFilter) => {
    setWaterFilter(id);
    const needle = query.trim().toLowerCase();
    const next = waterbodies.find(
      (water) => matchesWaterFilter(water, id) && matchesWaterQuery(water, needle),
    );
    if (next && next.id !== selectedId) {
      lastFlown.current = next.id;
      setSelectedId(next.id);
    }
  };

  const weather: LiveWeather = weatherById[selectedWater.id] ?? { ...selectedWater.fallbackWeather, trend: 0 };
  const score = activityScore(weather, weather.trend);
  const pressureMm = Math.round(weather.pressure * 0.75006);
  const trendMm = weather.trend * 0.75006;
  const trendSymbol = trendMm > 0.4 ? '↑' : trendMm < -0.4 ? '↓' : '→';
  const rough = isRainyWeather(weather.weatherCode) || weather.windSpeed >= 16 || weather.precipitation > 1;

  const kit = getKit(selectedWater.kitId, language);
  const stormKit = kits.find((item) => item.id === 'storm-weather');
  const kitProducts = kit.items
    .map((item) => ({ item, product: products.find((product) => product.id === item.productId) }))
    .filter((entry): entry is { item: (typeof kit.items)[number]; product: Product } => Boolean(entry.product));

  return (
    <main className="container-wide animate-fade-up py-8 sm:py-12">
      <div className="mb-7 max-w-3xl">
        <p className="eyebrow">{t('map')}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t('mapTitle')}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--ink-2)]">{t('mapText')}</p>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.42fr_0.58fr]">
        <div className="relative isolate h-[360px] overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] sm:h-[480px] lg:h-[560px]">
          <div ref={mapElementRef} className="h-full w-full" aria-label={t('map')} />
        </div>

        <aside className="flex h-[360px] flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] sm:h-[480px] lg:h-[560px]">
          <div className="border-b border-[var(--border)] px-4 pb-3 pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                <MapPin size={14} className="text-[var(--accent)]" /> {t('map')}
              </span>
              <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-bold text-[var(--muted)]">
                {filteredWaterbodies.length === waterbodies.length
                  ? waterbodies.length
                  : `${filteredWaterbodies.length} / ${waterbodies.length}`}
              </span>
            </div>
            <div className="relative mt-3">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('mapSearchPlaceholder')}
                aria-label={t('mapSearchPlaceholder')}
                className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pl-8 pr-8 text-xs font-semibold text-[var(--ink)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent-border)] [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t('close')}
                  className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] transition hover:text-[var(--ink)]"
                >
                  <X size={13} />
                </button>
              )}
            </div>
            <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1 scrollbar-hidden">
              {waterFilters.map(({ id, labelKey }) => {
                const active = waterFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleFilter(id)}
                    aria-pressed={active}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] text-[var(--ink-2)] hover:border-[var(--border-hover)]'
                    }`}
                  >
                    {t(labelKey)}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex-1 space-y-1 overflow-y-auto p-2">
            {filteredWaterbodies.length === 0 && (
              <p className="px-3 py-6 text-center text-xs font-semibold text-[var(--muted)]">
                {t('mapNoResults')}
              </p>
            )}
            {filteredWaterbodies.map((water) => {
              const active = water.id === selectedWater.id;
              const live = weatherById[water.id];
              return (
                <button
                  key={water.id}
                  type="button"
                  onClick={() => setSelectedId(water.id)}
                  aria-pressed={active}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                      : 'border-transparent hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm font-bold ${active ? 'text-[var(--accent)]' : 'text-[var(--ink)]'}`}>
                      {water.name}
                    </p>
                    {live && (
                      <span className="shrink-0 text-xs font-bold text-[var(--ink-2)]">
                        {Math.round(live.temperature)}°C
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--muted)]">
                    <span>{water.region}</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--muted)]" />
                    <span className="flex items-center gap-1.5 text-[var(--ink-2)]">
                      <FishIcon size={11} className="shrink-0 text-[var(--accent)]" />
                      {water.fishIds
                        .slice(0, 3)
                        .map((id) => getFishName(id, language))
                        .join(' · ')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </section>

      <section className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
        <div className="grid gap-7 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="eyebrow">{selectedWater.region}</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
              {selectedWater.name}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--ink-2)]">{selectedWater.description}</p>

            <div className="mt-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
                {t('fishInWater')}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {selectedWater.fishIds.map((id) => (
                  <span
                    key={id}
                    title={getFishHint(id, language)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent)]"
                  >
                    <FishIcon size={13} /> {getFishName(id, language)}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {onOpenWater && (
                <button
                  type="button"
                  onClick={() => onOpenWater(selectedWater.id)}
                  className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
                >
                  <BookOpen size={15} className="text-[var(--accent)]" /> {t('watersOpen')}
                  <ArrowRight size={13} />
                </button>
              )}
              <a
                href={googleMapsUrl(selectedWater.lat, selectedWater.lng)}
                target="_blank"
                rel="noreferrer"
                className={`${ghostButtonClass} px-4 py-2.5 text-xs`}
              >
                <MapPin size={15} className="text-[var(--accent)]" /> {t('openGoogleMaps')}
                <ExternalLink size={13} />
              </a>
              <button
                type="button"
                onClick={() => openAssistant()}
                className="text-xs font-bold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
              >
                {t('notSureFish')}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
                {t('weatherNow')}
              </p>
              <div className={`flex items-center gap-2 transition ${loadingWeather ? 'opacity-70' : ''}`}>
                <CloudRainWind size={18} className="text-[var(--accent)]" />
                <span className="font-display text-2xl font-bold text-[var(--ink)]">
                  {Math.round(weather.temperature)}°C
                </span>
                <span className="text-xs font-semibold text-[var(--ink-2)]">
                  {t(weatherKey(weather.weatherCode))}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  <Compass size={13} className="text-[var(--accent)]" /> {t('activity')}
                </div>
                <p className="mt-1.5 font-display text-xl font-bold text-[var(--ink)]">{score}/10</p>
                <div className="mt-2 flex gap-0.5" aria-hidden="true">
                  {Array.from({ length: 10 }, (_, index) => (
                    <span
                      key={index}
                      className={`h-1.5 flex-1 rounded-full ${
                        index < score ? 'bg-[var(--accent)]' : 'bg-[var(--surface-3)]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  <Wind size={13} className="text-[var(--accent)]" /> {t('pressure')}
                </div>
                <p className="mt-1.5 font-display text-xl font-bold text-[var(--ink)]">
                  {pressureMm} <span className="text-xs font-bold text-[var(--muted)]">mmHg</span>
                </p>
                <p className="mt-2 text-[11px] font-semibold text-[var(--muted)]">
                  <span className="text-[var(--accent)]">{trendSymbol}</span>{' '}
                  {Math.abs(trendMm).toFixed(1)} mmHg / 3h
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  <Wind size={13} className="text-[var(--accent)]" /> {t('wind')}
                </div>
                <p className="mt-1.5 font-display text-xl font-bold text-[var(--ink)]">
                  {Math.round(weather.windSpeed)} <span className="text-xs font-bold text-[var(--muted)]">km/h</span>
                </p>
                <p className="mt-2 text-[11px] font-semibold text-[var(--muted)]">
                  {Math.round(weather.cloudCover)}% · {weather.precipitation.toFixed(1)} mm
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid items-start gap-6 lg:grid-cols-[1.18fr_0.82fr]">
        <div className="min-w-0">
          <p className="eyebrow">{t('recommendedKit')}</p>
          <KitCard
            key={`${selectedWater.id}-${kit.id}`}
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

          {rough && stormKit && stormKit.id !== kit.id && (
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
    </main>
  );
}
