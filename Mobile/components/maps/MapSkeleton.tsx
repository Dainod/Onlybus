// components/maps/MapSkeleton.tsx
// Esqueleto de la pantalla del mapa mientras se obtiene la ubicación.
import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { MapHeader } from './MapHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { useTheme } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

// Calles de fondo (decorativas) para que se lea como un mapa
const STREETS = [
  'M -20 180 L 420 140',
  'M -20 420 L 420 470',
  'M -20 650 L 420 600',
  'M 90 -20 L 130 900',
  'M 260 -20 L 230 900',
  'M -20 300 Q 200 340 420 290',
];

export function MapSkeleton({ headerTop = 100 }: { headerTop?: number }) {
  const { colors } = useTheme();

  // Onda de "buscando ubicación"
  const ring = useSharedValue(0);
  useEffect(() => {
    ring.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.ease) }), -1);
  }, [ring]);
  const ringStyle = useAnimatedStyle(() => ({
    opacity: 1 - ring.value,
    transform: [{ scale: 0.6 + ring.value * 1.8 }],
  }));

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surfaceAlt }]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        {STREETS.map((d) => (
          <Path key={d} d={d} stroke={colors.surface} strokeWidth={14} fill="none" opacity={0.9} />
        ))}
      </Svg>

      <MapHeader />

      {/* Barra de búsqueda */}
      <View style={[styles.search, { top: headerTop }]}>
        <Skeleton height={48} radius={999} style={{ backgroundColor: colors.surface }} />
      </View>

      {/* Botón de ubicación */}
      <View style={styles.control}>
        <Skeleton width={48} height={48} radius={24} style={{ backgroundColor: colors.surface }} />
      </View>

      {/* Indicador central */}
      <View style={styles.center} pointerEvents="none">
        <View style={styles.dotWrap}>
          <Animated.View style={[styles.ring, { backgroundColor: colors.primary }, ringStyle]} />
          <View style={[styles.dot, { backgroundColor: colors.primary, borderColor: colors.surface }]} />
        </View>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Buscando tu ubicación…</Text>
      </View>

      {/* Asa de la hoja inferior */}
      <View style={styles.sheet}>
        <Skeleton width={44} height={28} radius={14} style={{ backgroundColor: colors.surface }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  search: { position: 'absolute', left: 16, right: 16 },
  control: { position: 'absolute', top: 160, right: 16 },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 14 },
  dotWrap: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 24, height: 24, borderRadius: 12 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 3 },
  label: { fontSize: 14, fontFamily: Fonts.semibold },
  sheet: { position: 'absolute', bottom: 16, left: 0, right: 0, alignItems: 'center' },
});
