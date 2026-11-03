import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { type Issue, statusColors, categoryLabels } from '@/lib/mockData';

const createMarkerIcon = (color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="${color}" stroke="white" stroke-width="2"/>
    <circle cx="14" cy="14" r="6" fill="white"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    iconSize: [28, 40],
    iconAnchor: [14, 40],
    popupAnchor: [0, -40],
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
}

const IssueMap = ({ issues, onIssueClick, center = [-17.83, 31.05], zoom = 12 }: IssueMapProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: center as L.LatLngExpression,
      zoom,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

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
        const statusLabel =
          issue.status === 'open' ? 'Open' : issue.status === 'in-progress' ? 'In Progress' : 'Resolved';

        const mk = L.marker([issue.lat, issue.lng], {
          icon: createMarkerIcon(statusColors[issue.status]),
          title: issue.title,
        });

        const photo = issue.photos?.[0];
        mk.bindPopup(`
          <div style="font-family: Inter, sans-serif; min-width: 210px;">
            ${photo ? `<img src="${escapeHtml(photo.url)}" alt="" style="width:100%;height:90px;object-fit:cover;border-radius:6px;margin-bottom:6px;" />` : ''}
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
              <span style="font-size: 10px; text-transform: uppercase; letter-spacing: .04em; color: #6b7280;">${escapeHtml(categoryLabels[issue.category])}</span>
              <span style="font-size: 11px; font-weight: 600; color: ${statusColors[issue.status]};">${statusLabel}</span>
            </div>
            <p style="font-weight: 600; font-size: 13px; line-height: 1.4; margin: 0 0 4px 0;">${escapeHtml(issue.title)}</p>
            <p style="font-size: 11px; color: #6b7280; margin: 0 0 8px 0;">${escapeHtml(issue.location)}</p>
            <button data-issue-id="${escapeHtml(issue.id)}" class="civic-popup-btn" style="font-size: 11px; font-weight: 500; padding: 4px 12px; border-radius: 6px; border: none; cursor: pointer; background: ${statusColors[issue.status]}18; color: ${statusColors[issue.status]};">
              View Details
            </button>
          </div>
        `);

        mk.addTo(markersRef.current!);
      });

      if (validIssues.length > 0) {
        const bounds = L.latLngBounds(validIssues.map((issue) => L.latLng(issue.lat, issue.lng)));
        if (bounds.isValid()) {
          mapRef.current!.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
        }
      }
    };

    const timer = setTimeout(addMarkers, 100);
    return () => clearTimeout(timer);
  }, [issues]);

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

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border shadow-sm relative">
      <div ref={containerRef} className="w-full h-full" />

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-card/90 backdrop-blur-sm rounded-lg border p-3 shadow-lg">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Status</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-destructive" />
            <span className="text-xs text-card-foreground">Open ({issues.filter(i => i.status === 'open').length})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-warning" />
            <span className="text-xs text-card-foreground">In Progress ({issues.filter(i => i.status === 'in-progress').length})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-success" />
            <span className="text-xs text-card-foreground">Resolved ({issues.filter(i => i.status === 'resolved').length})</span>
          </div>
        </div>
        <p className="text-[9px] text-muted-foreground mt-2">Map data © OpenStreetMap</p>
      </div>
    </div>
  );
};

export default IssueMap;
