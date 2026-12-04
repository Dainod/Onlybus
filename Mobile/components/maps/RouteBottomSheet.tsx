import { forwardRef, useMemo, useRef, useState, useImperativeHandle } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import Animated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';
import { FontAwesome6 } from '@expo/vector-icons';
import type { RouteSummary } from './types';
import { useTheme, type ThemeColors } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';
import { RouteRowSkeleton } from '@/components/ui/Skeleton';

type Props = {
  routes: RouteSummary[];
  selectedRouteId: number | null;
  onSelectRoute: (routeId: number) => void;
  loading?: boolean;
};

const COLLAPSED_SNAP = 60;
const EXPANDED_SNAP = '45%';

export const RouteBottomSheet = forwardRef<BottomSheet, Props>(
  ({ routes, selectedRouteId, onSelectRoute, loading }, ref) => {
    const snapPoints = useMemo(() => [COLLAPSED_SNAP, EXPANDED_SNAP], []);
    const { colors, isDark } = useTheme();
    const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);

    const internalRef = useRef<BottomSheet>(null);
    useImperativeHandle(ref, () => internalRef.current as BottomSheet);

    const [isExpanded, setIsExpanded] = useState(false);

    const handleTogglePress = () => {
      internalRef.current?.snapToIndex(isExpanded ? 0 : 1);
    };

    const renderHandle = () => (
      <View style={styles.handleContainer} pointerEvents="box-none">
        <TouchableOpacity
          onPress={handleTogglePress}
          activeOpacity={0.7}
          style={styles.handleWrapper}
          pointerEvents="auto"
        >
          <View style={styles.pill}>
            <FontAwesome6
              name={isExpanded ? 'chevron-down' : 'chevron-up'}
              size={14}
              color={isDark ? '#0B1530' : colors.onPrimary}
            />
          </View>
        </TouchableOpacity>
      </View>
    );

    const CustomBackground = ({ animatedIndex }: { animatedIndex: Animated.SharedValue<number> }) => {
      const containerStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
          animatedIndex.value,
          [0, 1],
          [0, 1],
          Extrapolation.CLAMP
        );

        return { opacity };
      });

      return (
        <Animated.View
          pointerEvents="none"
          style={[styles.animatedCardBackground, containerStyle]}
        />
      );
    };

    return (
      <BottomSheet
        ref={internalRef}
        index={0}
        snapPoints={snapPoints}
        handleComponent={renderHandle}
        backgroundComponent={CustomBackground}
        onChange={(index) => setIsExpanded(index === 1)}
        // 1. Quita la captura de gestos de fondo en la hoja completa
        enableContentPanningGesture={isExpanded}
        // 2. Si está colapsado, ignora completamente toques fuera de la pastilla
        enableHandlePanningGesture={true}
        // 3. Aplica estilos que impiden la interceptación de toques cuando está colapsado
        style={{ pointerEvents: isExpanded ? 'auto' : 'box-none' }}
        containerStyle={styles.bottomSheetContainer}
      >
        <BottomSheetFlatList
          data={routes}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.routeItem,
                selectedRouteId === item.id && styles.routeItemSelected,
              ]}
              onPress={() => onSelectRoute(item.id)}
            >
              <Text style={styles.routeName}>{item.name}</Text>
            </TouchableOpacity>
          )}
          ListHeaderComponent={<Text style={styles.title}>Últimas rutas usadas</Text>}
          ListEmptyComponent={
            loading ? <RouteRowSkeleton /> : <Text style={styles.empty}>No hay rutas todavía</Text>
          }
          contentContainerStyle={styles.containerContent}
        />
      </BottomSheet>
    );
  }
);

RouteBottomSheet.displayName = 'RouteBottomSheet';

// Botón de últimas rutas: azul ruta en modo claro, amarillo Farol en modo oscuro
const makeStyles = (c: ThemeColors, isDark: boolean) => StyleSheet.create({
  bottomSheetContainer: {
    pointerEvents: 'box-none',
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 10,
    pointerEvents: 'box-none',
  },
  handleWrapper: {
    alignItems: 'center',
  },
  pill: {
    width: 44,
    height: 28,
    borderRadius: 14,
    backgroundColor: isDark ? c.accent : c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  animatedCardBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: c.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  containerContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  title: { fontSize: 18, fontFamily: Fonts.extrabold, color: c.text, marginBottom: 12 },
  routeItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  routeItemSelected: { backgroundColor: c.primarySoft },
  routeName: { fontSize: 16, fontFamily: Fonts.semibold, color: c.text },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: c.textSecondary,
    fontFamily: Fonts.regular,
    paddingVertical: 20,
  },
});