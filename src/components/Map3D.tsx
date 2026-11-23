import { useCallback, useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Compass, Loader2, Maximize2, Mountain, ZoomIn, ZoomOut } from 'lucide-react';
import { statusColors, type Issue } from '@/lib/mockData';
import { categoryLabel } from '@/lib/categoryLabel';
import { formatLocation } from '@/lib/locationLabel';
import { useLanguage } from '@/contexts/LanguageContext';

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const BUILDING_LAYER = 'building-3d';
const DEFAULT_PITCH = 58;
const DEFAULT_BEARING = -18;
const MIN_3D_ZOOM = 14.5;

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
 * Builds a pin that reads as a physical object: a tinted base ring sits on the
 * ground, the body is tilted back in perspective, and a soft ellipse anchors it
 * with a shadow. The open-status ring pulses so a live report is easy to spot.
 */
let pinSequence = 0;

const createPinElement = (color: string, label: string, status: string) => {
  const gradientId = `map3d-pin-shade-${++pinSequence}`;
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'map3d-pin';
  el.dataset.status = status;
  el.style.setProperty('--pin-color', color);
  el.setAttribute('aria-label', label);
  el.title = label;
  el.innerHTML = `
    <span class="map3d-pin__pulse" aria-hidden="true"></span>
    <span class="map3d-pin__shadow" aria-hidden="true"></span>
    <span class="map3d-pin__base" aria-hidden="true" style="--pin-color:${color}"></span>
    <span class="map3d-pin__body" style="--pin-color:${color}">
      <svg viewBox="0 0 28 40" width="100%" height="100%" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id="${gradientId}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="rgba(255,255,255,.5)" />
            <stop offset="42%" stop-color="rgba(255,255,255,0)" />
            <stop offset="100%" stop-color="rgba(0,0,0,.32)" />
          </linearGradient>
        </defs>
        <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z"
          fill="${color}" stroke="white" stroke-width="2" />
        <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z"
          fill="url(#${gradientId})" />
        <circle cx="14" cy="14" r="6" fill="white" />
        <circle cx="12" cy="12" r="2.2" fill="rgba(255,255,255,.68)" />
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
  /** Share of the container hidden behind the dashboard sheet (0–0.8). */
  bottomInsetRatio?: number;
  /** Called when a pin is tapped, before the camera moves to it. */
  onPinFocus?: () => void;
}

const Map3D = ({
  issues,
  onIssueClick,
  center = [-17.83, 31.05],
  zoom = 15,
  interactive = true,
  bottomInsetRatio = 0,
  onPinFocus,
}: Map3DProps) => {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const openPopupIssueRef = useRef<string | null>(null);
  const fittedRef = useRef(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [bearing, setBearing] = useState(DEFAULT_BEARING);
  const [pitch, setPitch] = useState(DEFAULT_PITCH);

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
        zoom: Math.max(zoom, MIN_3D_ZOOM),
        pitch: DEFAULT_PITCH,
        bearing: DEFAULT_BEARING,
        maxPitch: 75,
        attributionControl: false,
        antialias: true,
        interactive,
        renderWorldCopies: false,
      });
    } catch {
      setFailed(true);
      return;
    }

    mapRef.current = map;

    // OpenFreeMap ships the 3D building layer already, but styles change. If it
    // is ever missing we add an equivalent extrusion from the same vector source
    // so the map never silently falls back to a flat city.
    const apply3DStyle = () => {
      if (!map.getLayer(BUILDING_LAYER) && map.getSource('openmaptiles')) {
        const firstSymbol = map.getStyle().layers?.find((layer) => layer.type === 'symbol')?.id;
        try {
          map.addLayer(
            {
              id: BUILDING_LAYER,
              type: 'fill-extrusion',
              source: 'openmaptiles',
              'source-layer': 'building',
              minzoom: 14,
              filter: ['!', ['has', 'hide_3d']],
              paint: {
                'fill-extrusion-color': [
                  'interpolate',
                  ['linear'],
                  ['coalesce', ['get', 'render_height'], 6],
                  0,
                  '#e4ebf3',
                  24,
                  '#c9d7e6',
                  60,
                  '#a9c0d6',
                  120,
                  '#8aa8c2',
                  220,
                  '#6d8eac',
                ],
                'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
                'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
                'fill-extrusion-opacity': 0.94,
                'fill-extrusion-vertical-gradient': true,
              },
            },
            firstSymbol
          );
        } catch {
          // If the style refuses the layer we still have pins and the base map.
        }
      }

      if (map.getLayer(BUILDING_LAYER)) {
        try {
          map.setPaintProperty(BUILDING_LAYER, 'fill-extrusion-color', [
            'interpolate',
            ['linear'],
            ['coalesce', ['get', 'render_height'], 6],
            0,
            '#e4ebf3',
            24,
            '#c9d7e6',
            60,
            '#a9c0d6',
            120,
            '#8aa8c2',
            220,
            '#6d8eac',
          ]);
          map.setPaintProperty(BUILDING_LAYER, 'fill-extrusion-height', ['coalesce', ['get', 'render_height'], 8]);
          map.setPaintProperty(BUILDING_LAYER, 'fill-extrusion-base', ['coalesce', ['get', 'render_min_height'], 0]);
          map.setPaintProperty(BUILDING_LAYER, 'fill-extrusion-opacity', 0.94);
          map.setPaintProperty(BUILDING_LAYER, 'fill-extrusion-vertical-gradient', true);
        } catch {
          // Older style specs may reject one of the paint properties.
        }
      }

      // A warm sun angle gives the extrusion faces different tones; the sky and
      // horizon haze are what make the pitch read as depth instead of a tilted
      // flat image.
      try {
        map.setLight({
          anchor: 'viewport',
          color: '#fff6e5',
          intensity: 0.42,
          position: [1.15, 210, 35],
        });
      } catch {
        // Light is optional; the skyline still works without it.
      }

      try {
        map.setSky({
          'sky-color': '#9fc4e8',
          'horizon-color': '#eef4fa',
          'fog-color': '#dfe9f3',
          'sky-horizon-blend': 0.58,
          'horizon-fog-blend': 0.72,
          'fog-ground-blend': 0.78,
          'atmosphere-blend': 0.6,
        });
      } catch {
        // Older MapLibre builds do not support sky; the map still works.
      }
    };

    map.on('load', () => {
      apply3DStyle();
      setReady(true);
    });
    map.on('style.load', apply3DStyle);

    // Allow the person to orbit and tilt the city instead of only looking
    // straight on. Drag-rotate and two-finger pitch make the depth explorable.
    if (interactive) {
      map.dragRotate.enable();
      map.touchZoomRotate.enableRotation();
      map.touchPitch.enable();
    }
    map.setMaxPitch(75);

    const syncCamera = () => {
      setBearing(map.getBearing());
      setPitch(map.getPitch());
    };
    map.on('rotate', syncCamera);
    map.on('pitch', syncCamera);
    syncCamera();

    // If tiles are slow the loader should not trap the page forever.
    const readyTimer = window.setTimeout(() => setReady(true), 9000);

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current);

    return () => {
      window.clearTimeout(readyTimer);
      ro.disconnect();
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      popupRef.current?.remove();
      popupRef.current = null;
      map.off('rotate', syncCamera);
      map.off('pitch', syncCamera);
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow prop changes without yanking the camera during normal browsing.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    fittedRef.current = false;
    map.easeTo({ center: [center[1], center[0]], zoom: Math.max(zoom, MIN_3D_ZOOM), duration: 700 });
  }, [center[0], center[1], zoom]);

  // The dashboard sheet covers the bottom of the map. Reserve that space so
  // fitBounds and the camera centre keep pins in the visible strip. The ratio
  // is read through a ref: re-applying padding while a pin is opening would
  // cancel its camera move, and the strip only ever needs the collapsed size.
  const insetRatioRef = useRef(bottomInsetRatio);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const applyPadding = () => {
      const height = map.getContainer().clientHeight || 0;
      const inset = Math.round(height * Math.min(Math.max(insetRatioRef.current, 0), 0.6));
      map.setPadding({ top: 60, right: 60, bottom: 60 + inset, left: 60 });
    };
    applyPadding();
    map.on('resize', applyPadding);
    return () => {
      map.off('resize', applyPadding);
    };
  }, []);

  // Rebuild pins whenever the visible report set changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const validIssues = issues.filter(hasValidCoordinates);

    const paint = () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      // A poll can replace the report list while a popup is open. Keep it on
      // screen unless its report has actually gone away.
      if (
        popupRef.current &&
        !validIssues.some((issue) => issue.id === openPopupIssueRef.current)
      ) {
        popupRef.current.remove();
        popupRef.current = null;
        openPopupIssueRef.current = null;
      }

      validIssues.forEach((issue) => {
        const statusLabel = t(`status.${issue.status === 'in-progress' ? 'inProgress' : issue.status}`);
        const categoryText = categoryLabel(t, issue.category);
        const color = statusColors[issue.status];
        const place = formatLocation(issue.location);

        const el = createPinElement(color, issue.title, issue.status);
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
          openPopupIssueRef.current = issue.id;

          // A popup anchored above the pin needs roughly 300px of headroom.
          // Park the pin in the lower part of the visible strip so the card
          // opens between the header and the dashboard sheet instead of
          // sliding underneath the header where its close button cannot be
          // tapped.
          const height = map.getContainer().clientHeight || 0;
          const insetRatio = onPinFocus
            ? Math.min(bottomInsetRatio, 0.34)
            : bottomInsetRatio;
          const inset = height * Math.min(Math.max(insetRatio, 0), 0.6);
          const visibleTop = 84;
          const visibleBottom = Math.max(height - inset - 20, visibleTop + 160);
          const targetY = Math.round(
            visibleTop + (visibleBottom - visibleTop) * 0.62
          );
          const roomAbove = targetY > 320;

          const photo = issue.photos?.[0];
          const popup = new maplibregl.Popup({
            anchor: roomAbove ? 'bottom' : 'top',
            offset: roomAbove ? [0, -46] : [0, 46],
            closeButton: true,
            closeOnClick: true,
            className: 'map3d-popup',
            maxWidth: '280px',
          })
            .setLngLat([issue.lng, issue.lat])
            .setHTML(
              `<div class="map3d-popup__card">
                ${
                  photo
                    ? `<img src="${escapeHtml(photo.url)}" alt="" loading="lazy" />`
                    : `<div class="map3d-popup__placeholder" style="--pin-color:${color}" aria-hidden="true"></div>`
                }
                <div class="map3d-popup__meta">
                  <span>${escapeHtml(categoryText)}</span>
                  <strong style="color:${color}">${escapeHtml(statusLabel)}</strong>
                </div>
                <p class="map3d-popup__title">${escapeHtml(issue.title)}</p>
                <p class="map3d-popup__place" title="${escapeHtml(issue.location)}">
                  <svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" fill="currentColor"/></svg>
                  <span>${escapeHtml(place)}</span>
                </p>
                <div class="map3d-popup__footer">
                  <span>${escapeHtml(issue.author)} · ${escapeHtml(issue.createdAt)}</span>
                  <button type="button" data-issue-id="${escapeHtml(issue.id)}">${escapeHtml(t('map.viewDetails'))}</button>
                </div>
              </div>`
            )
            .addTo(map);

          popupRef.current = popup;
          popup.on('close', () => {
            if (openPopupIssueRef.current === issue.id) {
              openPopupIssueRef.current = null;
            }
          });

          if (interactive) {
            onPinFocus?.();
            const settle = () => {
              if (map.isEasing()) {
                map.once('moveend', settle);
                return;
              }
              const point = map.project([issue.lng, issue.lat]);
              const delta = targetY - point.y;
              if (Math.abs(delta) <= 6) return;
              // Move the pin by an exact screen distance: the ground point that
              // is `delta` pixels below the camera centre becomes the new
              // centre, which slides the pin down to the target line. Doing it
              // through lnglat keeps the maths right at any pitch or padding.
              const cameraCenter = map.project(map.getCenter());
              const nextCenter = map.unproject([cameraCenter.x, cameraCenter.y - delta]);
              map.easeTo({ center: nextCenter, duration: 280 });
            };
            map.easeTo({
              center: [issue.lng, issue.lat],
              zoom: Math.max(map.getZoom(), 15.4),
              duration: 420,
            });
            map.once('moveend', settle);
          }
        });

        markersRef.current.push(marker);
      });

      if (!fittedRef.current && validIssues.length > 0) {
        const bounds = new maplibregl.LngLatBounds();
        validIssues.forEach((issue) => bounds.extend([issue.lng, issue.lat]));
        map.fitBounds(bounds, { maxZoom: 15.6, duration: 900 });
        fittedRef.current = true;
      }
    };

    // Pins are DOM markers, so they do not depend on the style finishing.
    // Painting straight away avoids a race where the style loads before the
    // reports arrive and the 'load' listener never fires again.
    paint();
    if (!map.isStyleLoaded()) map.once('load', paint);
  }, [issues, t, interactive, onPinFocus]);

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

  const zoomIn = useCallback(() => mapRef.current?.zoomIn({ duration: 250 }), []);
  const zoomOut = useCallback(() => mapRef.current?.zoomOut({ duration: 250 }), []);
  const resetView = useCallback(() => {
    mapRef.current?.easeTo({ bearing: DEFAULT_BEARING, pitch: DEFAULT_PITCH, duration: 550 });
  }, []);

  const fitReports = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const validIssues = issues.filter(hasValidCoordinates);
    if (validIssues.length === 0) return;
    const bounds = new maplibregl.LngLatBounds();
    validIssues.forEach((issue) => bounds.extend([issue.lng, issue.lat]));
    map.fitBounds(bounds, { maxZoom: 15.6, duration: 700 });
  }, [issues]);

  const isTilted = pitch > 20;
  const toggleTilt = useCallback(() => {
    mapRef.current?.easeTo({
      pitch: isTilted ? 0 : DEFAULT_PITCH,
      bearing: isTilted ? 0 : DEFAULT_BEARING,
      duration: 550,
    });
  }, [isTilted]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-200">
      <div ref={containerRef} className="h-full w-full" />

      {/* Atmosphere: soft horizon light that reinforces the perspective. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-sky-200/60 via-sky-100/20 to-transparent" />
      <div className="map3d-vignette pointer-events-none absolute inset-0" />

      {!ready && !failed && (
        <div className="absolute inset-0 z-[5] flex flex-col items-center justify-center gap-2 bg-slate-200/85 text-muted-foreground backdrop-blur-sm">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-[11px] font-medium">{t('map.loading3d')}</span>
        </div>
      )}

      {interactive && (
        <div className="map3d-controls" role="group" aria-label={t('map.controls')}>
          <button type="button" onClick={zoomIn} aria-label={t('map.zoomIn')} title={t('map.zoomIn')}>
            <ZoomIn className="h-4 w-4" />
          </button>
          <button type="button" onClick={zoomOut} aria-label={t('map.zoomOut')} title={t('map.zoomOut')}>
            <ZoomOut className="h-4 w-4" />
          </button>
          <button type="button" onClick={resetView} aria-label={t('map.resetView')} title={t('map.resetView')}>
            <Compass className="h-4 w-4 transition-transform" style={{ transform: `rotate(${-bearing}deg)` }} />
          </button>
          <button type="button" onClick={fitReports} aria-label={t('map.fitReports')} title={t('map.fitReports')}>
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleTilt}
            aria-label={t('map.tilt')}
            title={t('map.tilt')}
            className={isTilted ? 'is-active' : ''}
          >
            <Mountain className="h-4 w-4" />
            <span>{isTilted ? '2D' : '3D'}</span>
          </button>
        </div>
      )}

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
