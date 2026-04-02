import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { type Issue, statusColors, categoryIcons } from '@/lib/mockData';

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
      zoom: zoom,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri',
      maxZoom: 18,
    }).addTo(map);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18,
    }).addTo(map);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18,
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

  // Update markers when issues change - use a slight delay to ensure map is ready
  useEffect(() => {
    const addMarkers = () => {
      if (!mapRef.current || !markersRef.current) return;

      markersRef.current.clearLayers();

      console.log('[IssueMap] Adding', issues.length, 'markers');

      issues.forEach((issue) => {
        const statusLabel = issue.status === 'open' ? '● Open' : issue.status === 'in-progress' ? '● In Progress' : '● Resolved';

        const marker = L.marker([issue.lat, issue.lng], {
          icon: createMarkerIcon(statusColors[issue.status]),
        });

        marker.bindPopup(`
          <div style="font-family: Inter, sans-serif; min-width: 200px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
              <span>${categoryIcons[issue.category]}</span>
              <span style="font-size: 12px; font-weight: 500; color: ${statusColors[issue.status]};">${statusLabel}</span>
            </div>
            <p style="font-weight: 600; font-size: 13px; line-height: 1.4; margin: 0 0 4px 0;">${issue.title}</p>
            <p style="font-size: 11px; color: #6b7280; margin: 0 0 8px 0;">${issue.location}</p>
            <button onclick="window.__civicIssueClick__('${issue.id}')" style="font-size: 11px; font-weight: 500; padding: 4px 12px; border-radius: 6px; border: none; cursor: pointer; background: ${statusColors[issue.status]}18; color: ${statusColors[issue.status]};">
              View Details →
            </button>
          </div>
        `);

        marker.addTo(markersRef.current!);
      });

      if (issues.length > 0 && markersRef.current) {
      if (issues.length > 0) {
        const markerLatLngs = issues.map(i => L.latLng(i.lat, i.lng));
        const bounds = L.latLngBounds(markerLatLngs);
        if (bounds.isValid()) {
          mapRef.current.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
        }
      }
    };

    // Small delay to ensure map container is fully rendered
    const timer = setTimeout(addMarkers, 100);
    return () => clearTimeout(timer);
  }, [issues]);

  // Wire up click handler via window
  useEffect(() => {
    (window as any).__civicIssueClick__ = (id: string) => {
      onIssueClick(id);
    };
    return () => {
      delete (window as any).__civicIssueClick__;
    };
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
      </div>
    </div>
  );
};

export default IssueMap;
