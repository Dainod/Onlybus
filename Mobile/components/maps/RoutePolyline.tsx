// components/maps/RoutePolyline.tsx
import { Polyline } from 'react-native-maps';
import { Stop } from './types';

interface RoutePolylineProps {
  stops: Stop[];
  color?: string;
  width?: number;
}

export function RoutePolyline({ stops, color = '#2563eb', width = 4 }: RoutePolylineProps) {
  if (stops.length < 2) return null;

  return (
    <Polyline
      coordinates={stops.map((s) => ({
        latitude: s.latitude,
        longitude: s.longitude,
      }))}
      strokeColor={color}
      strokeWidth={width}
    />
  );
}