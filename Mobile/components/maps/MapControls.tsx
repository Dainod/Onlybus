// components/maps/MapControls.tsx
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';

interface MapControlsProps {
  onMyLocationPress: () => void;
  onLayersPress?: () => void;
}

export function MapControls({ onMyLocationPress, onLayersPress }: MapControlsProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onMyLocationPress}>
        <FontAwesome6 name="location-crosshairs" size={20} color="#80868b" />
      </TouchableOpacity>
      {onLayersPress && (
        <TouchableOpacity style={[styles.button, styles.squareButton]} onPress={onLayersPress}>
          <FontAwesome6 name="layer-group" size={20} color="#80868b" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 160, // debajo del header
    right: 16,
    gap: 8,
    zIndex: 10,
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  squareButton: {
    borderRadius: 12,
  },
});