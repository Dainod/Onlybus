// components/maps/UserLocationMarker.tsx
// Ubicación del usuario con el azul de la marca (reemplaza el punto nativo de
// Google Maps, que en Android no permite cambiar de color).
import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useTheme } from '@/contexts/ThemeContext';

interface Coords {
  latitude: number;
  longitude: number;
}

export function UserLocationMarker({ initial }: { initial?: Coords }) {
  const { colors } = useTheme();
  const [coords, setCoords] = useState<Coords | null>(initial ?? null);
  const [tracking, setTracking] = useState(true);

  // Seguir la ubicación en vivo
  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;
    (async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted' || cancelled) return;
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 5, timeInterval: 3000 },
        (loc) => setCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude })
      );
      if (cancelled) sub.remove();
    })();
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);

  // Redibujar la vista del marcador solo cuando cambia el tema
  useEffect(() => {
    setTracking(true);
    const t = setTimeout(() => setTracking(false), 1000);
    return () => clearTimeout(t);
  }, [colors]);

  if (!coords) return null;

  return (
    <Marker
      coordinate={coords}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracking}
      zIndex={10}
      title="Tu ubicación"
    >
      {/* En Android, react-native-maps recorta los marcadores personalizados
          grandes; con 24px (igual que las paradas) se dibuja completo */}
      <View style={[styles.halo, { backgroundColor: `${colors.primary}40` }]} collapsable={false}>
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  halo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
});
