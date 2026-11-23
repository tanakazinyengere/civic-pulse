import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, X } from 'lucide-react';
import { type Issue, statusColors } from '@/lib/mockData';
import { categoryLabel } from '@/lib/categoryLabel';
import { formatLocation } from '@/lib/locationLabel';
import { useLanguage } from '@/contexts/LanguageContext';
import Map3D from '@/components/Map3D';

export type MapViewStyle = 'streets' | 'satellite' | '3d';

const TILE_SOURCES: Record<'streets' | 'satellite', string> = {
  streets: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite:
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
};

const createMarkerIcon = (color: string, satellite = false) => {
  const ring = satellite ? '#ffffff' : 'white';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 28 40">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="${color}" stroke="${ring}" stroke-width="2"/>
    <circle cx="14" cy="14" r="6" fill="white"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    iconSize: [30, 42],
    iconAnchor: [15, 42],
    popupAnchor: [0, -42],
    className: 'custom-marker',
  });
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const hasValidCoordinates = (issue: Issue) =>
  Number.isFinite(issue.lat) &&
  Number.isFinite(issue.lng) &&
  Math.abs(issue.lat) <= 90 &&
  Math.abs(issue.lng) <= 180 &&
  !(issue.lat === 0 && issue.lng === 0);

interface IssueMapProps {
  issues: Issue[];
  onIssueClick: (id: string) => void;
  center?: [number, number];
  zoom?: number;
  viewStyle?: MapViewStyle;
  interactive?: boolean;
  showLegend?: boolean;
  bottomInsetRatio?: number;
  onPinFocus?: () => void;
}

const IssueMap = ({
  issues,
  onIssueClick,
  center = [-17.83, 31.05],
  zoom = 12,
  viewStyle = 'streets',
  interactive = true,
  showLegend = true,
  bottomInsetRatio = 0,
  onPinFocus,
}: IssueMapProps) => {
  const { t } = useLanguage();
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const isSatellite = viewStyle === 'satellite' || viewStyle === '3d';

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: center as L.LatLngExpression,
      zoom,
      zoomControl: false,
      attributionControl: false,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      boxZoom: false,
      keyboard: false,
    });

    tileRef.current = L.tileLayer(TILE_SOURCES.streets, {
      maxZoom: 19,
      crossOrigin: true,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro = new ResizeObserver(() => map.invalidateSize());
    if (containerRef.current) ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap tile providers when the view style changes
  useEffect(() => {
    if (!mapRef.current || !tileRef.current) return;
    const source = isSatellite ? TILE_SOURCES.satellite : TILE_SOURCES.streets;
    tileRef.current.setUrl(source);
    mapRef.current.invalidateSize({ animate: false });
  }, [isSatellite, viewStyle]);

  // Update center/zoom when props change
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView(center as L.LatLngExpression, zoom, { animate: true });
  }, [center[0], center[1], zoom]);

  // Update markers when issues change
  useEffect(() => {
    const addMarkers = () => {
      if (!mapRef.current || !markersRef.current) return;

      markersRef.current.clearLayers();

      const validIssues = issues.filter(hasValidCoordinates);

      validIssues.forEach((issue) => {
        const statusLabel = t(`status.${issue.status === 'in-progress' ? 'inProgress' : issue.status}`);
        const categoryText = categoryLabel(t, issue.category);

        const mk = L.marker([issue.lat, issue.lng], {
          icon: createMarkerIcon(statusColors[issue.status], isSatellite),
          title: issue.title,
        });

        const photo = issue.photos?.[0];
        mk.bindPopup(`
          <div style="font-family: Inter, sans-serif; min-width: 210px;">
            ${photo ? `<img src="${escapeHtml(photo.url)}" alt="" style="width:100%;height:90px;object-fit:cover;border-radius:6px;margin-bottom:6px;" />` : ''}
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
              <span style="font-size: 10px; text-transform: uppercase; letter-spacing: .04em; color: #6b7280;">${escapeHtml(categoryText)}</span>
              <span style="font-size: 11px; font-weight: 600; color: ${statusColors[issue.status]};">${statusLabel}</span>
            </div>
            <p style="font-weight: 600; font-size: 13px; line-height: 1.4; margin: 0 0 4px 0;">${escapeHtml(issue.title)}</p>
            <p style="font-size: 11px; color: #6b7280; margin: 0 0 8px 0;">${escapeHtml(formatLocation(issue.location))}</p>
            <button data-issue-id="${escapeHtml(issue.id)}" class="civic-popup-btn" style="font-size: 11px; font-weight: 500; padding: 4px 12px; border-radius: 6px; border: none; cursor: pointer; background: ${statusColors[issue.status]}18; color: ${statusColors[issue.status]};">
              ${escapeHtml(t('map.viewDetails'))}
            </button>
          </div>
        `);

        mk.addTo(markersRef.current!);
      });

      if (validIssues.length > 0) {
        const bounds = L.latLngBounds(validIssues.map((issue) => L.latLng(issue.lat, issue.lng)));
        if (bounds.isValid()) {
          mapRef.current!.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
        }
      }
    };

    const timer = setTimeout(addMarkers, 100);
    return () => clearTimeout(timer);
  }, [issues, t, isSatellite]);

  // Wire up popup buttons via the map container (avoids global window handlers)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest<HTMLElement>('[data-issue-id]');
      if (button) onIssueClick(button.dataset.issueId || '');
    };

    container.addEventListener('click', handleClick);
    return () => container.removeEventListener('click', handleClick);
  }, [onIssueClick]);

  const is3d = viewStyle === '3d';

  return (
    <div className="relative isolate z-0 h-full w-full overflow-hidden bg-muted">
      {/* Leaflet stays mounted so switching back from 3D is instant. */}
      <div className={is3d ? 'hidden' : 'h-full w-full'}>
        <div ref={containerRef} className="h-full w-full" />
      </div>

      {is3d && (
        <Map3D
          issues={issues}
          onIssueClick={onIssueClick}
          center={center}
          zoom={zoom}
          interactive={interactive}
          bottomInsetRatio={bottomInsetRatio}
          onPinFocus={onPinFocus}
        />
      )}

      {/* Legend */}
      {showLegend && (
      <div className="pointer-events-auto absolute bottom-4 left-4 z-[1000]">
        {legendOpen ? (
          <div className="w-40 rounded-2xl border bg-card/95 p-3 shadow-xl backdrop-blur">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t('map.status')}
              </p>
              <button
                onClick={() => setLegendOpen(false)}
                aria-label={t('common.close')}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-1.5">
              <LegendRow color={statusColors.open} label={t('status.open')} count={issues.filter((i) => i.status === 'open').length} />
              <LegendRow color={statusColors['in-progress']} label={t('status.inProgress')} count={issues.filter((i) => i.status === 'in-progress').length} />
              <LegendRow color={statusColors.resolved} label={t('status.resolved')} count={issues.filter((i) => i.status === 'resolved').length} />
            </div>
          </div>
        ) : (
          <button
            onClick={() => setLegendOpen(true)}
            className="flex h-10 items-center gap-2 rounded-full border bg-card/95 px-3 text-[11px] font-semibold text-foreground shadow-lg backdrop-blur transition-colors hover:bg-card"
          >
            <Layers className="h-4 w-4 text-muted-foreground" />
            {t('map.status')}
          </button>
        )}
      </div>
      )}
    </div>
  );
};

const LegendRow = ({ color, label, count }: { color: string; label: string; count: number }) => (
  <div className="flex items-center gap-2">
    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
    <span className="min-w-0 flex-1 truncate text-[11px] text-card-foreground">{label}</span>
    <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">{count}</span>
  </div>
);

export default IssueMap;
