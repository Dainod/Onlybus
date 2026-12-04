// scripts/real-routes/build-paths.js
// Paso 2: con las paradas ya revisadas (stops.generated.json), pide a Google
// Directions el recorrido real por las calles y lo guarda comprimido
// ("encoded polyline") en paths.generated.json. Genera un mapa PNG por ruta.
//
// Uso:  node scripts/real-routes/build-paths.js [carpetaDeMapas]
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTES } from './routes.config.js';
import { decodePolyline, encodePolyline } from './polyline.js';

const KEY = process.env.GOOGLE_MAPS_API_KEY;
if (!KEY) throw new Error('Falta GOOGLE_MAPS_API_KEY en Backend/.env');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STOPS = JSON.parse(fs.readFileSync(path.join(HERE, 'stops.generated.json'), 'utf8'));
const OUT = path.join(HERE, 'paths.generated.json');
const MAPS_DIR = process.argv[2] || HERE;

const MAX_POINTS = 25; // origen + 23 intermedios + destino por consulta
const ll = (s) => `${s.latitude},${s.longitude}`;

function haversine(a, b) {
  const R = 6371000;
  const t = (d) => (d * Math.PI) / 180;
  const dLat = t(b.latitude - a.latitude);
  const dLng = t(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(t(a.latitude)) * Math.cos(t(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function directions(points) {
  const params = new URLSearchParams({
    origin: ll(points[0]),
    destination: ll(points[points.length - 1]),
    mode: 'driving',
    language: 'es',
    region: 'co',
    key: KEY,
  });
  const middle = points.slice(1, -1);
  // Los puntos de paso van con prefijo "via:" (no generan parada ni tramo)
  if (middle.length) params.set('waypoints', middle.map((p) => (p.via ? 'via:' : '') + ll(p)).join('|'));
  const legEnds = points.filter((p, i) => i === 0 || i === points.length - 1 || !p.via);
  const res = await fetch(`https://maps.googleapis.com/maps/api/directions/json?${params}`);
  const j = await res.json();
  if (j.status !== 'OK') throw new Error(`Directions: ${j.status} ${j.error_message ?? ''}`);
  const route = j.routes[0];
  // Se usan las polilíneas de cada paso (más detalladas que overview_polyline)
  const coords = [];
  let meters = 0;
  let seconds = 0;
  for (const [li, leg] of route.legs.entries()) {
    // Diagnóstico: tramos donde Google da mucha más vuelta que la línea recta
    const a = legEnds[li];
    const b = legEnds[li + 1];
    const straight = haversine(a, b);
    const ratio = leg.distance.value / Math.max(straight, 50);
    if (ratio > 2.2 && leg.distance.value > 400) {
      console.log(
        `  ⚠ desvío: ${a.name} → ${b.name}: ${leg.distance.value} m por calle vs ${Math.round(straight)} m en recta (x${ratio.toFixed(1)})`
      );
    }
    meters += leg.distance.value;
    seconds += leg.duration.value;
    for (const step of leg.steps) coords.push(...decodePolyline(step.polyline.points));
  }
  return { coords, meters, seconds };
}

const result = {};
for (const route of ROUTES) {
  const stops = STOPS[route.key];
  // Circular: el recorrido termina donde empezó
  const routed = stops.filter((s) => !s.skipInPath);
  const withVia = routed.flatMap((s) => [
    s,
    ...(s.viaAfter ?? []).map(([lat, lng]) => ({ latitude: lat, longitude: lng, via: true, name: 'punto de paso' })),
  ]);
  const points = route.circular ? [...withVia, routed[0]] : withVia;

  const coords = [];
  let meters = 0;
  let seconds = 0;
  for (let i = 0; i < points.length - 1; i += MAX_POINTS - 1) {
    const chunk = points.slice(i, i + MAX_POINTS);
    const r = await directions(chunk);
    coords.push(...r.coords);
    meters += r.meters;
    seconds += r.seconds;
  }
  // Quitar puntos consecutivos repetidos
  const clean = coords.filter(
    (p, i) => i === 0 || p.lat !== coords[i - 1].lat || p.lng !== coords[i - 1].lng
  );
  const encoded = encodePolyline(clean);
  result[route.key] = { path: encoded, points: clean.length, meters, seconds };
  console.log(
    `${route.name}: ${clean.length} puntos, ${(meters / 1000).toFixed(1)} km, ~${Math.round(seconds / 60)} min en carro`
  );

  // Mapa de revisión (polilínea simplificada para no exceder el largo de URL)
  const step = Math.max(1, Math.ceil(clean.length / 300));
  const preview = encodePolyline(clean.filter((_, i) => i % step === 0 || i === clean.length - 1));
  const stopMarkers = stops
    .map((s) => `&markers=${encodeURIComponent(`size:tiny|color:0xFFFFFF|${ll(s)}`)}`)
    .join('');
  const url =
    `https://maps.googleapis.com/maps/api/staticmap?size=640x640&scale=2&key=${KEY}` +
    `&path=${encodeURIComponent(`color:0x1763E0FF|weight:5|enc:${preview}`)}` +
    `&markers=${encodeURIComponent(`color:0xFFC531|label:S|${ll(stops[0])}`)}` +
    stopMarkers;
  const png = await fetch(url);
  const file = path.join(MAPS_DIR, `${route.key}-path.png`);
  fs.writeFileSync(file, Buffer.from(await png.arrayBuffer()));
  console.log(`  mapa → ${file}`);
}

fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log(`\nRecorridos guardados en ${OUT}`);
