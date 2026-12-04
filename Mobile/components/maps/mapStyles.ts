// components/maps/mapStyles.ts
// Estilo oscuro de Google Maps con los tonos "Noche" de la marca.
import type { MapStyleElement } from 'react-native-maps';

export const darkMapStyle: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#111C38' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8C9BC0' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0B1530' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#22325A' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#C9D3EA' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#7684A8' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#12283A' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#4F7A6A' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1E2D52' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0B1530' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9AA8CC' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2A3C6B' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#0B1530' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#D5DDF0' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1B2A4F' }] },
  { featureType: 'transit.station', elementType: 'labels.text.fill', stylers: [{ color: '#FFC531' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#08101F' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#4A5878' }] },
];
