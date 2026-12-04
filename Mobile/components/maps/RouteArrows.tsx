// components/maps/RouteArrows.tsx
// Flechas ">" blancas DENTRO de la línea de la ruta que indican hacia dónde
// van los buses (del inicio al fin del recorrido).
//
// - Son FIJAS: se calculan una sola vez por ruta, cada SPACING_M metros y con
//   tamaño fijo en metros (como marcas pintadas en la calle). No cambian con el zoom.
// - Solo se muestran al acercar el mapa a nivel de calle (prop `visible`).
// - Por memoria, solo se dibujan las que caen en la zona visible, con un máximo.
//
// Cada flecha es una mini-polilínea nativa con forma de ">" (no un Marker):
// en Android los Marker con vistas personalizadas pierden las rotaciones y se
// desalinean, mientras que las polilíneas se dibujan perfectas y son livianas.
import { useMemo } from 'react';
import { Polyline } from 'react-native-maps';
import { distanceMeters, type LatLng } from './polyline';

export interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

interface Props {
  line: LatLng[]; // recorrido sobre el que se dibujan las flechas
  stops: LatLng[]; // paradas: se deja espacio libre alrededor de ellas
  visible: boolean; // true solo con zoom a nivel de calle
  bounds: Bounds | null; // zona visible: solo se dibujan flechas ahí
}

// Medidas fijas en metros sobre el terreno
const SPACING_M = 120; // distancia entre flechas
const ARM_M = 3.5; // largo de cada brazo de la ">"
const ARM_ANGLE = 42; // apertura de la ">" (grados respecto a la dirección)
const STOP_CLEARANCE_M = 25; // espacio libre alrededor de cada parada
// Máximo de flechas dibujadas a la vez. Cada flecha es un objeto nativo del mapa:
// sin este límite, en rutas largas se creaban cientos y la app se quedaba sin
// memoria (OutOfMemoryError).
const MAX_ARROWS = 60;

const inBounds = (p: LatLng, b: Bounds) =>
  p.latitude <= b.north && p.latitude >= b.south && p.longitude <= b.east && p.longitude >= b.west;

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

// Rumbo en grados (0 = norte, 90 = este)
function bearing(a: LatLng, b: LatLng) {
  const φ1 = toRad(a.latitude);
  const φ2 = toRad(b.latitude);
  const Δλ = toRad(b.longitude - a.longitude);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

// Desplaza un punto `meters` metros en la dirección `deg`
function offset(p: LatLng, deg: number, meters: number): LatLng {
  const north = Math.cos(toRad(deg)) * meters;
  const east = Math.sin(toRad(deg)) * meters;
  return {
    latitude: p.latitude + north / 111_320,
    longitude: p.longitude + east / (111_320 * Math.cos(toRad(p.latitude))),
  };
}

interface Chevron {
  center: LatLng;
  points: LatLng[];
}

// Se calcula una sola vez por ruta
function computeChevrons(line: LatLng[], stops: LatLng[]): Chevron[] {
  const chevrons: Chevron[] = [];
  let carry = SPACING_M / 2; // distancia que falta para la próxima flecha

  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i];
    const b = line[i + 1];
    const len = distanceMeters(a, b);
    if (len === 0) continue;

    let d = carry;
    while (d < len) {
      const k = d / len;
      const center = {
        latitude: a.latitude + (b.latitude - a.latitude) * k,
        longitude: a.longitude + (b.longitude - a.longitude) * k,
      };
      if (!stops.some((s) => distanceMeters(s, center) < STOP_CLEARANCE_M)) {
        const dir = bearing(a, b);
        // Punta un poco adelante del centro, brazos hacia atrás
        const tip = offset(center, dir, ARM_M * 0.35);
        chevrons.push({
          center,
          points: [
            offset(tip, dir + 180 - ARM_ANGLE, ARM_M),
            tip,
            offset(tip, dir + 180 + ARM_ANGLE, ARM_M),
          ],
        });
      }
      d += SPACING_M;
    }
    carry = d - len;
  }
  return chevrons;
}

export function RouteArrows({ line, stops, visible, bounds }: Props) {
  const all = useMemo(
    () => (line.length < 2 ? [] : computeChevrons(line, stops)),
    [line, stops]
  );

  const shown = useMemo(() => {
    if (!visible) return [];
    const inView = bounds ? all.filter((c) => inBounds(c.center, bounds)) : all;
    return inView.slice(0, MAX_ARROWS);
  }, [all, visible, bounds]);

  return (
    <>
      {shown.map((c) => (
        <Polyline
          // Clave estable por posición: la misma flecha no se recrea al mover el mapa
          key={`${c.center.latitude.toFixed(6)},${c.center.longitude.toFixed(6)}`}
          coordinates={c.points}
          strokeColor="#FFFFFF"
          strokeWidth={2.5}
          lineCap="round"
          lineJoin="round"
          zIndex={2}
          tappable={false}
        />
      ))}
    </>
  );
}
