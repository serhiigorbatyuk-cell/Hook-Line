import { useEffect, useMemo, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getWaterbodies } from '@/data/fishing';
import type { CommunityCatch } from '@/data/community';
import { useLanguage } from '@/lib/ui';

type CommunityCatchMapProps = {
  catches: CommunityCatch[];
  selectedId: string | null;
  onSelect: (catchId: string) => void;
  ariaLabel: string;
  className?: string;
};

/* Same keyless Esri basemap as the waterbody map, so both maps look consistent. */
const MAP_BASE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const MAP_LABEL_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const MAP_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function catchIcon(active: boolean) {
  return L.divIcon({
    className: 'catch-marker',
    html: `<span class="catch-pin${active ? ' is-active' : ''}"></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    tooltipAnchor: [0, -17],
  });
}

/** Small deterministic offset so several catches from one waterbody do not sit on the exact same point. */
function markerCoords(lat: number, lng: number, index: number): [number, number] {
  const angle = index * 2.399;
  const radius = 0.045 + (index % 3) * 0.035;
  return [lat + Math.sin(angle) * radius, lng + Math.cos(angle) * radius];
}

export function CommunityCatchMap({
  catches,
  selectedId,
  onSelect,
  ariaLabel,
  className = 'h-[360px] w-full sm:h-[460px] lg:h-[520px]',
}: CommunityCatchMapProps) {
  const { t, language } = useLanguage();
  const waterbodies = useMemo(() => getWaterbodies(language), [language]);
  const waterById = useMemo(() => new Map(waterbodies.map((water) => [water.id, water])), [waterbodies]);

  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const markerEntries = useMemo(
    () =>
      catches
        .map((catchItem, index) => {
          const water = waterById.get(catchItem.waterId);
          if (!water) return null;
          const [lat, lng] = markerCoords(water.lat, water.lng, index);
          return { catchItem, lat, lng };
        })
        .filter((entry): entry is { catchItem: CommunityCatch; lat: number; lng: number } => Boolean(entry)),
    [catches, waterById],
  );
  const markerEntriesRef = useRef(markerEntries);
  markerEntriesRef.current = markerEntries;

  useEffect(() => {
    const element = mapElementRef.current;
    if (!element || mapRef.current) return;
    const map = L.map(element, {
      center: [49.0, 31.4],
      zoom: 5,
      minZoom: 1,
      maxZoom: 14,
      zoomSnap: 0.5,
      scrollWheelZoom: false,
      zoomControl: true,
    });
    L.tileLayer(MAP_BASE_TILES, { attribution: MAP_ATTRIBUTION, maxZoom: 16 }).addTo(map);
    L.tileLayer(MAP_LABEL_TILES, { maxZoom: 16, zIndex: 2 }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    const bounds: L.LatLngTuple[] = [];
    markerEntries.forEach(({ catchItem, lat, lng }) => {
      const water = waterById.get(catchItem.waterId);
      bounds.push([lat, lng]);
      const marker = L.marker([lat, lng], {
        icon: catchIcon(catchItem.id === selectedId),
        title: water?.name ?? '',
        keyboard: true,
      })
        .bindTooltip(`${water?.name ?? ''} · ${t('communityCatch')}`, { direction: 'top', opacity: 1 })
        .on('click', () => onSelectRef.current(catchItem.id));
      marker.addTo(layer);
    });
    const map = mapRef.current;
    if (map && bounds.length > 0) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [42, 42], maxZoom: 7 });
    }
  }, [markerEntries, selectedId, t, waterById]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const entry = markerEntriesRef.current.find((item) => item.catchItem.id === selectedId);
    if (!entry) return;
    map.flyTo([entry.lat, entry.lng], Math.max(map.getZoom(), 7), { duration: 0.6 });
  }, [selectedId, markerEntries]);

  return <div ref={mapElementRef} className={`${className} rounded-3xl`} aria-label={ariaLabel} />;
}
