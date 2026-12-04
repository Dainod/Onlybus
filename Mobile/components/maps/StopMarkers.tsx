// components/maps/StopMarkers.tsx
// Indicadores pequeños para cada parada de la ruta seleccionada.
//  - Primera parada: punto azul relleno (origen)
//  - Paradas intermedias: punto rojo con borde blanco (resalta sobre la línea azul)
//  - Última parada: círculo con centro amarillo Farol (destino)
//  - Ruta circular: la primera parada es origen y destino (azul con centro amarillo)
// Al tocar una parada se muestra su nombre.
import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import type { Stop } from './types';
import { useTheme } from '@/contexts/ThemeContext';

interface Props {
  stops: Stop[];
  circular?: boolean;
}

export function StopMarkers({ stops, circular = false }: Props) {
  const { colors } = useTheme();

  // En Android, los marcadores con vista personalizada deben "trackear" cambios
  // hasta que se dibujan; luego se desactiva para no gastar rendimiento.
  const [tracking, setTracking] = useState(true);
  const stopsKey = stops.map((s) => s.id).join(',');
  useEffect(() => {
    setTracking(true);
    const timer = setTimeout(() => setTracking(false), 600);
    return () => clearTimeout(timer);
  }, [stopsKey, colors]);

  return (
    <>
      {stops.map((stop, i) => {
        const isFirst = i === 0;
        const isLast = !circular && i === stops.length - 1 && stops.length > 1;
        return (
          <Marker
            key={`${stop.id}-${i}`}
            coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
            title={stop.name}
            description={
              isFirst
                ? circular
                  ? 'Inicio y fin de la ruta (circular)'
                  : 'Inicio de la ruta'
                : isLast
                  ? 'Fin de la ruta'
                  : `Parada ${i + 1}`
            }
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={tracking}
            zIndex={isFirst || isLast ? 2 : 1}
          >
            <View style={styles.hitArea}>
              {isFirst && circular ? (
                <View style={[styles.origin, styles.loop, { backgroundColor: colors.primary, borderColor: '#FFFFFF' }]}>
                  <View style={[styles.endCenter, { backgroundColor: colors.accent }]} />
                </View>
              ) : isFirst ? (
                <View style={[styles.origin, { backgroundColor: colors.primary, borderColor: '#FFFFFF' }]} />
              ) : isLast ? (
                <View style={[styles.stop, styles.end, { borderColor: colors.primary }]}>
                  <View style={[styles.endCenter, { backgroundColor: colors.accent }]} />
                </View>
              ) : (
                <View style={[styles.stop, styles.midStop, { backgroundColor: colors.favorite }]} />
              )}
            </View>
          </Marker>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  // Área táctil un poco más grande que el punto visible
  hitArea: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  stop: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    backgroundColor: '#FFFFFF',
  },
  origin: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  end: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  midStop: { borderColor: '#FFFFFF', borderWidth: 2.5 },
  endCenter: { width: 6, height: 6, borderRadius: 3 },
  loop: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
