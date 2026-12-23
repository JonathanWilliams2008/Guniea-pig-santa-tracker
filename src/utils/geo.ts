import type { GeoPosition } from '../types';

const EARTH_RADIUS_KM = 6371.0088;

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/** Great-circle distance between two positions, in kilometres (haversine formula). */
export function haversineDistanceKm(a: GeoPosition, b: GeoPosition): number {
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);
  const deltaLat = toRadians(b.latitude - a.latitude);
  const deltaLon = toRadians(b.longitude - a.longitude);

  const sinLat = Math.sin(deltaLat / 2);
  const sinLon = Math.sin(deltaLon / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return EARTH_RADIUS_KM * c;
}

/**
 * Interpolates along the great-circle path between two positions using
 * spherical linear interpolation (slerp). This behaves sensibly across the
 * International Date Line and at high latitudes, unlike naive linear
 * interpolation of latitude/longitude which cuts corners near the poles and
 * can jump the wrong way across the +/-180 degree meridian.
 *
 * `fraction` is clamped to [0, 1]. Returns `a` or `b` directly at the
 * endpoints, and the midpoint-safe great-circle position in between. Falls
 * back to `a` when the two points coincide or are antipodal (undefined
 * great-circle path).
 */
export function interpolateGreatCircle(a: GeoPosition, b: GeoPosition, fraction: number): GeoPosition {
  const t = Math.min(1, Math.max(0, fraction));
  if (t === 0) return { ...a };
  if (t === 1) return { ...b };

  const lat1 = toRadians(a.latitude);
  const lon1 = toRadians(a.longitude);
  const lat2 = toRadians(b.latitude);
  const lon2 = toRadians(b.longitude);

  const x1 = Math.cos(lat1) * Math.cos(lon1);
  const y1 = Math.cos(lat1) * Math.sin(lon1);
  const z1 = Math.sin(lat1);
  const x2 = Math.cos(lat2) * Math.cos(lon2);
  const y2 = Math.cos(lat2) * Math.sin(lon2);
  const z2 = Math.sin(lat2);

  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const angularDistance = Math.acos(dot);

  if (angularDistance < 1e-12 || Math.abs(angularDistance - Math.PI) < 1e-9) {
    // Coincident or antipodal points: no well-defined unique great-circle arc.
    return { ...a };
  }

  const sinTotal = Math.sin(angularDistance);
  const scaleA = Math.sin((1 - t) * angularDistance) / sinTotal;
  const scaleB = Math.sin(t * angularDistance) / sinTotal;

  const x = scaleA * x1 + scaleB * x2;
  const y = scaleA * y1 + scaleB * y2;
  const z = scaleA * z1 + scaleB * z2;

  const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
  const lon = Math.atan2(y, x);

  return { latitude: toDegrees(lat), longitude: toDegrees(lon) };
}
