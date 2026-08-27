// components/maps/BusMarker.tsx
import { Marker } from 'react-native-maps';
import { View, StyleSheet } from 'react-native';
import { BusWithLocation } from './types';

interface BusMarkerProps {
  bus: BusWithLocation;
}

export function BusMarker({ bus }: BusMarkerProps) {
  if (bus.latitude === null || bus.longitude === null) return null;

  return (
    <Marker
      coordinate={{ latitude: bus.latitude, longitude: bus.longitude }}
      title={bus.plate}
      rotation={bus.heading ?? 0}
      anchor={{ x: 0.5, y: 0.5 }}
      flat
    >
      <View style={styles.busIcon} />
    </Marker>
  );
}

const styles = StyleSheet.create({
  busIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#f59e0b',
    borderWidth: 2,
    borderColor: '#fff',
  },
});