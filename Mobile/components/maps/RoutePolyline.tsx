// components/maps/RoutePolyline.tsx
import { Polyline } from 'react-native-maps';
import type { LatLng } from './polyline';

interface RoutePolylineProps {
  coordinates: LatLng[]; // recorrido real o, si no existe, las paradas en orden
  color?: string;
  width?: number;
}

export function RoutePolyline({ coordinates, color = '#1763E0', width = 4 }: RoutePolylineProps) {
  if (coordinates.length < 2) return null;

  return (
    <Polyline
      coordinates={coordinates}
      strokeColor={color}
      strokeWidth={width}
      lineCap="round"
      lineJoin="round"
    />
  );
}
