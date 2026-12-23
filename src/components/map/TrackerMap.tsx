import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useEffect, useRef, useState } from 'react';
import type { Feature, FeatureCollection, LineString, Point } from 'geojson';
import type { AssetManifest, RouteStop } from '../../types';
import { buildTravelledPath, buildUpcomingPath, computeTrackingState } from '../../services/tracking';
import { env, isMapboxConfigured } from '../../config/env';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { createSantaMarkerElement } from './SantaMarker';
import { MapFallback } from './MapFallback';
import styles from './TrackerMap.module.css';

export interface TrackerMapProps {
  /** Route stops, sorted by `order` ascending. */
  route: RouteStop[];
  journeyWindow: { startEpochMs: number; endEpochMs: number };
  mapStyle: string;
  assetManifest: AssetManifest;
  onSelectStop?: (stop: RouteStop) => void;
}

const TRAVELLED_SOURCE_ID = 'travelled-route';
const UPCOMING_SOURCE_ID = 'upcoming-route';
const DESTINATIONS_SOURCE_ID = 'destinations';
const DESTINATIONS_LAYER_ID = 'destinations-layer';

function lineFeature(coordinates: [number, number][]): Feature<LineString> {
  return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } };
}

function destinationsFeatureCollection(route: RouteStop[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: route.map((stop) => ({
      type: 'Feature',
      properties: { id: stop.id },
      geometry: { type: 'Point', coordinates: [stop.longitude, stop.latitude] },
    })),
  };
}

export function TrackerMap({ route, journeyWindow, mapStyle, assetManifest, onSelectStop }: TrackerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const routeByIdRef = useRef<Map<string, RouteStop>>(new Map());
  const [mapError, setMapError] = useState<'load-error' | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const totalDurationSeconds = (journeyWindow.endEpochMs - journeyWindow.startEpochMs) / 1000;

  useEffect(() => {
    routeByIdRef.current = new Map(route.map((stop) => [stop.id, stop]));
  }, [route]);

  useEffect(() => {
    if (!isMapboxConfigured() || !containerRef.current) return undefined;

    mapboxgl.accessToken = env.mapboxToken;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: mapStyle,
      center: [0, 15],
      zoom: 1.2,
      attributionControl: true,
    });
    mapRef.current = map;

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.on('error', () => setMapError('load-error'));

    map.on('load', () => {
      map.addSource(TRAVELLED_SOURCE_ID, { type: 'geojson', data: lineFeature([]) });
      map.addSource(UPCOMING_SOURCE_ID, { type: 'geojson', data: lineFeature([]) });
      map.addSource(DESTINATIONS_SOURCE_ID, { type: 'geojson', data: destinationsFeatureCollection(route) });

      map.addLayer({
        id: 'upcoming-route-layer',
        type: 'line',
        source: UPCOMING_SOURCE_ID,
        paint: { 'line-color': '#aebbd1', 'line-width': 2, 'line-dasharray': [2, 2], 'line-opacity': 0.7 },
      });
      map.addLayer({
        id: 'travelled-route-layer',
        type: 'line',
        source: TRAVELLED_SOURCE_ID,
        paint: { 'line-color': '#f2b705', 'line-width': 3 },
      });
      map.addLayer({
        id: DESTINATIONS_LAYER_ID,
        type: 'circle',
        source: DESTINATIONS_SOURCE_ID,
        paint: {
          'circle-radius': 4,
          'circle-color': '#2e8b57',
          'circle-stroke-width': 1,
          'circle-stroke-color': '#163f2a',
        },
      });

      map.on('mouseenter', DESTINATIONS_LAYER_ID, () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', DESTINATIONS_LAYER_ID, () => {
        map.getCanvas().style.cursor = '';
      });
      map.on('click', DESTINATIONS_LAYER_ID, (e) => {
        const feature = e.features?.[0];
        const id = feature?.properties?.id as string | undefined;
        const stop = id ? routeByIdRef.current.get(id) : undefined;
        if (!stop) return;

        popupRef.current?.remove();
        popupRef.current = new mapboxgl.Popup({ closeButton: true, offset: 12 })
          .setLngLat([stop.longitude, stop.latitude])
          .setHTML(`<strong>${stop.city}, ${stop.country}</strong><p>${stop.description}</p>`)
          .addTo(map);

        onSelectStop?.(stop);
      });

      markerRef.current = new mapboxgl.Marker({
        element: createSantaMarkerElement(assetManifest.markers.sleigh, "Santa Guinea Pig's sleigh"),
        anchor: 'center',
      })
        .setLngLat([route[0]?.longitude ?? 0, route[0]?.latitude ?? 0])
        .addTo(map);

      setMapReady(true);
    });

    return () => {
      markerRef.current?.remove();
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // Style/route identity intentionally not re-triggering teardown; the map is created once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useAnimationFrame(
    (nowEpochMs) => {
      const map = mapRef.current;
      if (!map || route.length === 0) return;

      const elapsedSeconds = Math.min(
        totalDurationSeconds,
        Math.max(0, (nowEpochMs - journeyWindow.startEpochMs) / 1000),
      );
      const state = computeTrackingState(route, elapsedSeconds, totalDurationSeconds);

      markerRef.current?.setLngLat([state.currentPosition.longitude, state.currentPosition.latitude]);

      const travelledSource = map.getSource(TRAVELLED_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
      const upcomingSource = map.getSource(UPCOMING_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
      travelledSource?.setData(lineFeature(buildTravelledPath(route, state)));
      upcomingSource?.setData(lineFeature(buildUpcomingPath(route, state)));
    },
    mapReady,
  );

  function handleRecenter() {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    map.flyTo({ center: marker.getLngLat(), zoom: Math.max(map.getZoom(), 3), essential: true });
  }

  if (!isMapboxConfigured()) {
    return <MapFallback reason="missing-token" />;
  }
  if (mapError) {
    return <MapFallback reason="load-error" />;
  }

  return (
    <div className={styles.wrapper}>
      <div ref={containerRef} className={styles.map} role="application" aria-label="Interactive world map tracking Santa Guinea Pig's journey" />
      <button type="button" className={styles.recenterButton} onClick={handleRecenter}>
        🎯 Find Santa
      </button>
    </div>
  );
}
