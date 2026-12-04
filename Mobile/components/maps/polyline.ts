// components/maps/polyline.ts
// Decodifica el formato "encoded polyline" de Google (columna routes.path).
// https://developers.google.com/maps/documentation/utilities/polylinealgorithm

export interface LatLng {
  latitude: number;
  longitude: number;
}

export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    for (let k = 0; k < 2; k++) {
      let result = 0;
      let shift = 0;
      let b: number;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (k === 0) lat += delta;
      else lng += delta;
    }
    points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return points;
}

// Distancia aproximada en metros entre dos puntos
export function distanceMeters(a: LatLng, b: LatLng) {
  const R = 6371000;
  const t = (d: number) => (d * Math.PI) / 180;
  const dLat = t(b.latitude - a.latitude);
  const dLng = t(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(t(a.latitude)) * Math.cos(t(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
