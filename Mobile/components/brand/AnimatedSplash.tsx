// components/brand/AnimatedSplash.tsx
// Pantalla de carga animada (basada en Splash.dc.html, con el orden invertido):
//  1. Aparece el logo con un pequeño rebote.
//  2. Aparece el texto "Contenido exclusivo: tu bus, en tiempo real".
//  3. El logo se desvanece y aparece el mapa con la ruta.
//  4. Un bus recorre la ruta, deteniéndose en cada parada, hasta el destino.
//  5. Toda la pantalla se desvanece y se muestra la app.
// Se reproduce una sola vez al abrir la app. Tocar la pantalla la salta.
import { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path, Circle, G, Rect } from 'react-native-svg';
import { LogoMark } from './Logo';
import { useTheme } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

// Duración total del ciclo del diseño. Cambia este valor para acelerar o
// alargar la animación completa manteniendo sus proporciones.
const DURATION = 5500;
const END_AT = 0.95; // momento del ciclo en que termina el fundido de salida

const ROUTE_D = 'M 40 250 L 40 185 L 150 185 L 150 120 L 260 120 L 260 70';
const POINTS = [
  [40, 250],
  [40, 185],
  [150, 185],
  [150, 120],
  [260, 120],
  [260, 70],
];
const ROUTE_LENGTH = 400; // 65 + 110 + 65 + 110 + 50
const STOP_1 = 175; // parada en (150,185)
const STOP_2 = 350; // parada en (260,120)
const BUS_SIZE = 38;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ease = Easing.bezierFn(0.65, 0, 0.35, 1);

// Distancia recorrida por el bus en el instante t (0..1), con pausas en paradas
// (el bus arranca cuando ya se fue el logo: entre 0.42 y 0.84 del ciclo)
function busDistance(t: number) {
  'worklet';
  if (t <= 0.42) return 0;
  if (t < 0.56) return STOP_1 * ease((t - 0.42) / 0.14);
  if (t <= 0.6) return STOP_1;
  if (t < 0.74) return STOP_1 + (STOP_2 - STOP_1) * ease((t - 0.6) / 0.14);
  if (t <= 0.78) return STOP_2;
  if (t < 0.84) return STOP_2 + (ROUTE_LENGTH - STOP_2) * ease((t - 0.78) / 0.06);
  return ROUTE_LENGTH;
}

// Punto (x, y) sobre la ruta a una distancia d del inicio
function pointAt(d: number) {
  'worklet';
  let remaining = d;
  for (let i = 0; i < POINTS.length - 1; i++) {
    const [x1, y1] = POINTS[i];
    const [x2, y2] = POINTS[i + 1];
    const len = Math.abs(x2 - x1) + Math.abs(y2 - y1); // segmentos rectos
    if (remaining <= len) {
      const k = remaining / len;
      return { x: x1 + (x2 - x1) * k, y: y1 + (y2 - y1) * k };
    }
    remaining -= len;
  }
  const [lx, ly] = POINTS[POINTS.length - 1];
  return { x: lx, y: ly };
}

interface Props {
  onFinish: () => void;
}

export function AnimatedSplash({ onFinish }: Props) {
  const { colors, isDark } = useTheme();
  const t = useSharedValue(0);
  const skip = useSharedValue(1);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onFinish();
  };

  useEffect(() => {
    t.value = withTiming(1, { duration: DURATION, easing: Easing.linear });
    const timer = setTimeout(finish, DURATION * END_AT);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSkip = () => {
    skip.value = withTiming(0, { duration: 220 });
    setTimeout(finish, 230);
  };

  // --- Estilos animados ---
  const screenStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(t.value, [0.88, 0.95], [1, 0], Extrapolation.CLAMP) * skip.value,
  }));

  // El mapa entra (crece y aparece) cuando el logo se va
  const mapStyle = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0.34, 0.4], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(t.value, [0.34, 0.4], [0.85, 1], Extrapolation.CLAMP) }],
  }));

  const routeProps = useAnimatedProps(() => ({
    strokeDashoffset: ROUTE_LENGTH - busDistance(t.value),
  }));

  const busStyle = useAnimatedStyle(() => {
    const p = pointAt(busDistance(t.value));
    return {
      transform: [{ translateX: p.x - BUS_SIZE / 2 }, { translateY: p.y - BUS_SIZE / 2 }],
    };
  });

  // Logo: rebote de entrada al inicio, y sale encogiéndose antes del mapa
  const logoStyle = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0.3, 0.36], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        scale:
          t.value < 0.3
            ? interpolate(t.value, [0.02, 0.09, 0.13], [0, 1.15, 1], Extrapolation.CLAMP)
            : interpolate(t.value, [0.3, 0.36], [1, 0.85], Extrapolation.CLAMP),
      },
    ],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity:
      t.value < 0.3
        ? interpolate(t.value, [0.12, 0.19], [0, 1], Extrapolation.CLAMP)
        : interpolate(t.value, [0.3, 0.36], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(t.value, [0.12, 0.19], [14, 0], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.screen, { backgroundColor: colors.background }, screenStyle]}
    >
      <Pressable
        style={styles.center}
        onPress={handleSkip}
        accessibilityLabel="Saltar animación de inicio"
      >
        {/* Mapa con la ruta y el bus */}
        <Animated.View style={[styles.map, mapStyle]}>
          <Svg width={300} height={300} viewBox="0 0 300 300">
            {/* Ruta pendiente (punteada) */}
            <Path
              d={ROUTE_D}
              stroke={colors.outline}
              strokeWidth={6}
              strokeDasharray="1 13"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Ruta recorrida (se va dibujando detrás del bus) */}
            <AnimatedPath
              d={ROUTE_D}
              stroke={colors.primary}
              strokeWidth={7}
              strokeDasharray={`${ROUTE_LENGTH} ${ROUTE_LENGTH}`}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              animatedProps={routeProps}
            />
            {/* Origen y paradas */}
            <Circle cx={40} cy={250} r={6} fill={colors.primary} />
            <Circle cx={150} cy={185} r={8} fill={colors.surface} stroke={colors.primary} strokeWidth={4} />
            <Circle cx={260} cy={120} r={8} fill={colors.surface} stroke={colors.primary} strokeWidth={4} />
            {/* Destino */}
            <G transform="translate(244 19) scale(0.32)">
              <Path
                d="M50 4 C25 4 6 23 6 47 C6 78 50 116 50 116 C50 116 94 78 94 47 C94 23 75 4 50 4 Z"
                fill={colors.text}
              />
              <Circle cx={50} cy={46} r={16} fill={colors.accent} />
            </G>
          </Svg>

          {/* Bus */}
          <Animated.View
            style={[
              styles.bus,
              { backgroundColor: colors.primary, borderColor: colors.surface },
              busStyle,
            ]}
          >
            <Svg width={22} height={24} viewBox="26 20 48 52">
              <Rect x={29} y={23} width={42} height={40} rx={9} fill="#FFFFFF" />
              <Rect x={34} y={29} width={32} height={15} rx={3} fill={colors.primary} />
              <Circle cx={38} cy={53} r={3.5} fill={colors.accent} />
              <Circle cx={62} cy={53} r={3.5} fill={colors.accent} />
              <Rect x={33} y={62} width={9} height={7} rx={2} fill="#FFFFFF" />
              <Rect x={58} y={62} width={9} height={7} rx={2} fill="#FFFFFF" />
            </Svg>
          </Animated.View>
        </Animated.View>

        {/* Logo + mensaje */}
        <View style={[StyleSheet.absoluteFill, styles.brand]} pointerEvents="none">
          <Animated.View style={logoStyle}>
            <LogoMark size={115} />
          </Animated.View>
          <Animated.View style={[styles.textBlock, textStyle]}>
            <Text style={[styles.word, { color: colors.text }]}>
              <Text style={{ fontFamily: Fonts.light }}>Only</Text>
              <Text style={{ fontFamily: Fonts.extrabold, color: isDark ? colors.accent : colors.primary }}>
                Bus
              </Text>
            </Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>
              Contenido exclusivo: tu bus, en tiempo real
            </Text>
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { zIndex: 1000, elevation: 1000 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  map: { width: 300, height: 300 },
  bus: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: BUS_SIZE,
    height: BUS_SIZE,
    borderRadius: BUS_SIZE / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B1530',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  brand: { alignItems: 'center', justifyContent: 'center', gap: 18 },
  textBlock: { alignItems: 'center', gap: 6 },
  word: { fontSize: 44, lineHeight: 58, letterSpacing: -0.9 },
  tagline: { fontSize: 15, fontFamily: Fonts.regular, textAlign: 'center', paddingHorizontal: 24 },
});
