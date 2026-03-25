import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { type Issue, statusColors, categoryIcons, categoryLabels } from '@/lib/mockData';

// Fix default marker icon issue in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;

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
}

const MapBounds = ({ issues }: { issues: Issue[] }) => {
  const map = useMap();
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && issues.length > 0) {
      const bounds = L.latLngBounds(issues.map((i) => [i.lat, i.lng]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      initialized.current = true;
    }
  }, [issues, map]);

  return null;
};

const IssueMap = ({ issues, onIssueClick }: IssueMapProps) => {
  return (
    <div className="w-full h-full rounded-xl overflow-hidden border shadow-sm">
      <MapContainer
        center={[-17.83, 31.05]}
        zoom={12}
        className="w-full h-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />
        <MapBounds issues={issues} />
        {issues.map((issue) => (
          <Marker
            key={issue.id}
            position={[issue.lat, issue.lng]}
            icon={createMarkerIcon(statusColors[issue.status])}
            eventHandlers={{
              click: () => onIssueClick(issue.id),
            }}
          >
            <Popup>
              <div className="font-body min-w-[200px]">
                <div className="flex items-center gap-1.5 mb-1">
                  <span>{categoryIcons[issue.category]}</span>
                  <span className="text-xs font-medium" style={{ color: statusColors[issue.status] }}>
                    {issue.status === 'open' ? '● Open' : issue.status === 'in-progress' ? '● In Progress' : '● Resolved'}
                  </span>
                </div>
                <p className="font-semibold text-sm leading-snug">{issue.title}</p>
                <p className="text-xs text-gray-500 mt-1">{issue.location}</p>
                <button
                  onClick={() => onIssueClick(issue.id)}
                  className="mt-2 text-xs font-medium px-3 py-1 rounded-md"
                  style={{ backgroundColor: statusColors[issue.status] + '18', color: statusColors[issue.status] }}
                >
                  View Details →
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-card/90 backdrop-blur-sm rounded-lg border p-3 shadow-lg">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Status</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-destructive" />
            <span className="text-xs text-card-foreground">Open</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-warning" />
            <span className="text-xs text-card-foreground">In Progress</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-success" />
            <span className="text-xs text-card-foreground">Resolved</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueMap;
