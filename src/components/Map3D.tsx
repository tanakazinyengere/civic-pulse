import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { statusColors, type Issue } from '@/lib/mockData';
import { categoryLabel } from '@/lib/categoryLabel';
import { useLanguage } from '@/contexts/LanguageContext';

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const BUILDING_LAYER = 'building-3d';

const hasValidCoordinates = (issue: Issue) =>
  Number.isFinite(issue.lat) &&
  Number.isFinite(issue.lng) &&
  Math.abs(issue.lat) <= 90 &&
  Math.abs(issue.lng) <= 180 &&
  !(issue.lat === 0 && issue.lng === 0);

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

/**
 * Builds a pin that reads as a physical object: the body is tilted back in
 * perspective and a soft ellipse sits underneath it as a ground shadow.
 */
let pinSequence = 0;

const createPinElement = (color: string, label: string) => {
  const gradientId = `map3d-pin-shade-${++pinSequence}`;
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'map3d-pin';
  el.setAttribute('aria-label', label);
  el.title = label;
  el.innerHTML = `
    <span class="map3d-pin__shadow" aria-hidden="true"></span>
    <span class="map3d-pin__body" style="--pin-color:${color}">
      <svg viewBox="0 0 28 40" width="28" height="40" aria-hidden="true">
        <defs>
          <linearGradient id="${gradientId}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="rgba(255,255,255,.45)" />
            <stop offset="45%" stop-color="rgba(255,255,255,0)" />
            <stop offset="100%" stop-color="rgba(0,0,0,.28)" />
          </linearGradient>
        </defs>
        <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z"
          fill="${color}" stroke="white" stroke-width="2" />
        <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z"
          fill="url(#${gradientId})" />
        <circle cx="14" cy="14" r="6" fill="white" />
        <circle cx="12" cy="12" r="2.2" fill="rgba(255,255,255,.65)" />
      </svg>
    </span>
  `;
  return el;
};

interface Map3DProps {
  issues: Issue[];
  onIssueClick: (id: string) => void;
  center?: [number, number];
  zoom?: number;
  interactive?: boolean;
}

const Map3D = ({ issues, onIssueClick, center = [-17.83, 31.05], zoom = 15, interactive = true }: Map3DProps) => {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const fittedRef = useRef(false);
  const [failed, setFailed] = useState(false);

  // Initialise the WebGL map once. Buildings come from the vector style's
  // fill-extrusion layer, so the map is genuinely 3D rather than a tilted image.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: MAP_STYLE,
        center: [center[1], center[0]],
        zoom: Math.max(zoom, 14.5),
        pitch: 58,
        bearing: -18,
        attributionControl: false,
        antialias: true,
        interactive,
      });
    } catch {
      setFailed(true);
      return;
    }

    mapRef.current = map;

    map.on('load', () => {
      // Deepen the building colour ramp so the skyline reads clearly.
      if (map.getLayer(BUILDING_LAYER)) {
        map.setPaintProperty(BUILDING_LAYER, 'fill-extrusion-color', [
          'interpolate',
          ['linear'],
          ['coalesce', ['get', 'render_height'], 6],
          0,
          '#dde6f0',
          24,
          '#c2d2e3',
          60,
          '#a4bcd2',
          120,
          '#86a3bf',
          220,
          '#6a8aa9',
        ]);
        map.setPaintProperty(BUILDING_LAYER, 'fill-extrusion-opacity', 0.94);
        // A real sky behind the skyline is what makes the pitch read as depth
        // rather than a tilted flat image.
        try {
          map.setSky({
            'sky-color': '#a9c9ea',
            'horizon-color': '#e8f0f8',
            'fog-color': '#dfe9f3',
            'sky-horizon-blend': 0.6,
            'horizon-fog-blend': 0.7,
            'fog-ground-blend': 0.75,
          });
        } catch {
          // Older MapLibre builds do not support sky; the map still works.
        }
      }
    });

    // Allow the person to orbit the city instead of only looking straight on.
    map.dragRotate.enable();
    map.touchZoomRotate.enableRotation();
    map.setMaxPitch(70);

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      popupRef.current?.remove();
      popupRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow prop changes without yanking the camera during normal browsing.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ center: [center[1], center[0]], zoom: Math.max(zoom, 14.5), duration: 700 });
  }, [center[0], center[1], zoom]);

  // Rebuild pins whenever the visible report set changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const validIssues = issues.filter(hasValidCoordinates);

    const paint = () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      validIssues.forEach((issue) => {
        const statusLabel = t(`status.${issue.status === 'in-progress' ? 'inProgress' : issue.status}`);
        const categoryText = categoryLabel(t, issue.category);
        const color = statusColors[issue.status];

        const el = createPinElement(color, issue.title);
        const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat([issue.lng, issue.lat])
          .addTo(map);

        // MapLibre labels every marker "Map marker" by default; put the real
        // report title back so screen readers announce the right thing.
        el.setAttribute('aria-label', `${issue.title} — ${statusLabel}`);
        el.title = issue.title;

        el.addEventListener('click', (event) => {
          event.stopPropagation();
          popupRef.current?.remove();
          popupRef.current = new maplibregl.Popup({
            offset: 30,
            closeButton: false,
            className: 'map3d-popup',
            maxWidth: '260px',
          })
            .setLngLat([issue.lng, issue.lat])
            .setHTML(
              `<div class="map3d-popup__card">
                ${issue.photos?.[0] ? `<img src="${escapeHtml(issue.photos[0].url)}" alt="" />` : ''}
                <div class="map3d-popup__meta">
                  <span>${escapeHtml(categoryText)}</span>
                  <strong style="color:${color}">${escapeHtml(statusLabel)}</strong>
                </div>
                <p class="map3d-popup__title">${escapeHtml(issue.title)}</p>
                <p class="map3d-popup__place">${escapeHtml(issue.location)}</p>
                <button type="button" data-issue-id="${escapeHtml(issue.id)}">${escapeHtml(t('map.viewDetails'))}</button>
              </div>`
            )
            .addTo(map);
        });

        markersRef.current.push(marker);
      });

      if (!fittedRef.current && validIssues.length > 0) {
        const bounds = new maplibregl.LngLatBounds();
        validIssues.forEach((issue) => bounds.extend([issue.lng, issue.lat]));
        map.fitBounds(bounds, { padding: 70, maxZoom: 15.6, duration: 900 });
        fittedRef.current = true;
      }
    };

    // Pins are DOM markers, so they do not depend on the style finishing.
    // Painting straight away avoids a race where the style loads before the
    // reports arrive and the 'load' listener never fires again.
    paint();
    if (!map.isStyleLoaded()) map.once('load', paint);
  }, [issues, t]);

  // Popup buttons are plain DOM, so delegate the click from the container.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest<HTMLElement>('[data-issue-id]');
      if (button?.dataset.issueId) {
        popupRef.current?.remove();
        onIssueClick(button.dataset.issueId);
      }
    };
    container.addEventListener('click', handleClick);
    return () => container.removeEventListener('click', handleClick);
  }, [onIssueClick]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-200">
      <div ref={containerRef} className="h-full w-full" />

      {/* Atmosphere: soft horizon light that reinforces the perspective. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-sky-200/60 via-sky-100/20 to-transparent" />

      {failed && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted px-6 text-center">
          <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
            This device could not start the 3D renderer. Switch to Streets in the map menu.
          </p>
        </div>
      )}

      <a
        href="https://openfreemap.org"
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-2 right-2 z-10 rounded bg-background/80 px-1.5 py-0.5 text-[9px] text-muted-foreground backdrop-blur hover:text-foreground"
      >
        © OpenStreetMap · OpenFreeMap
      </a>
    </div>
  );
};

export default Map3D;
