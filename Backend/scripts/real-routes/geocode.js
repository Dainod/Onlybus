// scripts/real-routes/geocode.js
// Paso 1: obtiene las coordenadas de cada parada con Google y las guarda en
// stops.generated.json para revisarlas ANTES de cargarlas a la base de datos.
// También genera un mapa PNG por ruta con las paradas numeradas.
//
// Las paradas que ya tienen coordenadas en stops.generated.json (con la misma
// dirección) se reutilizan: así corregir una parada no mueve las demás.
// Para forzar que se busquen todas de nuevo:  --refresh
//
// Uso:  node scripts/real-routes/geocode.js [carpetaDeMapas] [--refresh]
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTES } from './routes.config.js';

const KEY = process.env.GOOGLE_MAPS_API_KEY;
if (!KEY) throw new Error('Falta GOOGLE_MAPS_API_KEY en Backend/.env');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'stops.generated.json');
const ARGS = process.argv.slice(2);
const REFRESH = ARGS.includes('--refresh');
const MAPS_DIR = ARGS.find((a) => !a.startsWith('--')) || HERE;
const PREVIOUS = !REFRESH && fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};

// Zona de Itagüí / Envigado: descarta resultados fuera de ella
const BOUNDS = { south: 6.13, west: -75.66, north: 6.21, east: -75.55 };
const inBounds = ({ lat, lng }) =>
  lat >= BOUNDS.south && lat <= BOUNDS.north && lng >= BOUNDS.west && lng <= BOUNDS.east;

async function getJson(url, init) {
  const res = await fetch(url, init);
  return res.json();
}

async function geocodeAddress(query) {
  const url =
    'https://maps.googleapis.com/maps/api/geocode/json?' +
    new URLSearchParams({
      address: query,
      region: 'co',
      bounds: `${BOUNDS.south},${BOUNDS.west}|${BOUNDS.north},${BOUNDS.east}`,
      components: 'country:CO',
      key: KEY,
    });
  const j = await getJson(url);
  const r = j.results?.find((x) => inBounds(x.geometry.location));
  if (!r) return null;
  return {
    lat: r.geometry.location.lat,
    lng: r.geometry.location.lng,
    found: r.formatted_address,
    precision: r.geometry.location_type, // ROOFTOP / RANGE_INTERPOLATED / GEOMETRIC_CENTER / APPROXIMATE
    method: 'geocode',
  };
}

async function searchPlace(query) {
  const j = await getJson('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location',
    },
    body: JSON.stringify({
      textQuery: query,
      locationRestriction: {
        rectangle: {
          low: { latitude: BOUNDS.south, longitude: BOUNDS.west },
          high: { latitude: BOUNDS.north, longitude: BOUNDS.east },
        },
      },
    }),
  });
  const p = j.places?.[0];
  if (!p) return null;
  return {
    lat: p.location.latitude,
    lng: p.location.longitude,
    found: `${p.displayName?.text} — ${p.formattedAddress}`,
    precision: 'PLACE',
    method: 'places',
  };
}

function staticMapUrl(stops) {
  const params = new URLSearchParams({ size: '640x640', scale: '2', key: KEY });
  const markers = stops
    .map((s, i) => {
      // Etiquetas 1-9 y A-Z (Static Maps solo admite un carácter); después, sin etiqueta
      const label = i < 9 ? String(i + 1) : i < 35 ? String.fromCharCode(56 + i) : '';
      const opts = label ? `size:mid|color:0x1763E0|label:${label}` : 'size:small|color:0xE5484D';
      return `&markers=${encodeURIComponent(`${opts}|${s.lat},${s.lng}`)}`;
    })
    .join('');
  const pathPts = [...stops, stops[0]].map((s) => `${s.lat.toFixed(5)},${s.lng.toFixed(5)}`).join('|');
  return (
    `https://maps.googleapis.com/maps/api/staticmap?${params}` +
    `&path=${encodeURIComponent(`color:0xFFC531CC|weight:3|${pathPts}`)}` +
    markers
  );
}

const result = {};
for (const route of ROUTES) {
  console.log(`\n=== ${route.name}`);
  const stops = [];
  for (const [i, stop] of route.stops.entries()) {
    let r = null;
    const prev = PREVIOUS[route.key]?.find(
      (p) => p.name === stop.name && p.query === (stop.query ?? null) && !stop.coords
    );
    if (prev) {
      r = { lat: prev.latitude, lng: prev.longitude, found: prev.found, precision: prev.precision };
    } else if (stop.coords) {
      // Coordenadas verificadas a mano: no se consulta a Google
      r = { lat: stop.coords[0], lng: stop.coords[1], found: 'coordenadas fijadas a mano', precision: 'MANUAL' };
    } else {
      r = stop.place ? await searchPlace(stop.query) : await geocodeAddress(stop.query);
      if (!r) r = stop.place ? await geocodeAddress(stop.query) : await searchPlace(stop.query);
    }
    if (!r) {
      console.log(`  ${i + 1}. ✗ ${stop.name}  (sin resultado para "${stop.query}")`);
      continue;
    }
    stops.push({
      name: stop.name,
      query: stop.query ?? null,
      latitude: r.lat,
      longitude: r.lng,
      found: r.found,
      precision: r.precision,
      ...(stop.skipInPath ? { skipInPath: true } : {}),
      ...(stop.viaAfter ? { viaAfter: stop.viaAfter } : {}),
    });
    console.log(`  ${String(i + 1).padStart(2)}. ${stop.name.padEnd(36)} ${r.precision.padEnd(18)} ${r.found}`);
  }
  result[route.key] = stops;

  const png = await fetch(staticMapUrl(stops.map((s) => ({ lat: s.latitude, lng: s.longitude }))));
  const file = path.join(MAPS_DIR, `${route.key}.png`);
  fs.writeFileSync(file, Buffer.from(await png.arrayBuffer()));
  console.log(`  mapa → ${file}`);
}

fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log(`\nCoordenadas guardadas en ${OUT}`);
