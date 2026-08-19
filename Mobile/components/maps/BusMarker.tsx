import { Marker } from 'react-native-maps';
import { View, Text, StyleSheet } from 'react-native';

export type Bus = {
  id: string;
  latitude: number;
  longitude: number;
  routeName?: string;
};

type Props = {
  bus: Bus;
  onPress?: (bus: Bus) => void;
};

export function BusMarker({ bus, onPress }: Props) {
  return (
    <Marker
      coordinate={{ latitude: bus.latitude, longitude: bus.longitude }}
      title={bus.routeName ?? 'Bus'}
      onPress={() => onPress?.(bus)}
    >
      <View style={styles.pin}>
        <Text style={styles.pinText}>🚌</Text>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  pin: {
    backgroundColor: '#fff',
    padding: 4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  pinText: { fontSize: 16 },
});