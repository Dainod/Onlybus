import { forwardRef, useMemo, useState } from 'react';
import MapView, { PROVIDER_DEFAULT, Region } from 'react-native-maps';
import { StyleSheet, ViewStyle, StyleProp, Dimensions } from 'react-native';
import { RoutePolyline } from './RoutePolyline';
import { RouteArrows, type Bounds } from './RouteArrows';
import { BusMarker } from './BusMarker';
import { StopMarkers } from './StopMarkers';
import { UserLocationMarker } from './UserLocationMarker';
import { Route, BusWithLocation } from './types';
import { darkMapStyle } from './mapStyles';
import { useTheme } from '@/contexts/ThemeContext';

interface BusMapProps {
  initialRegion: Region;
  buses: BusWithLocation[];
  selectedRoute: Route | null;
  style?: StyleProp<ViewStyle>;
}

// Metros que ocupa un píxel en pantalla con el zoom actual (decide si se ven las
// flechas). Se redondea en pasos pequeños para no re-renderizar con cada leve movimiento.
function metersPerPixel(latitudeDelta: number) {
  const mpp = (latitudeDelta * 111_000) / Dimensions.get('window').height;
  return Math.pow(2, Math.round(Math.log2(Math.max(mpp, 0.05)) * 4) / 4);
}

// Las flechas de dirección solo se muestran con zoom a nivel de calle
// (menos de ~1,5 metros por píxel)
const ARROWS_MAX_MPP = 1.5;

// Límites de la región visible, ampliados un 25% para que al mover el mapa un
// poco ya haya flechas en los bordes
function regionBounds(r: Region): Bounds {
  const lat = (r.latitudeDelta / 2) * 1.25;
  const lng = (r.longitudeDelta / 2) * 1.25;
  return {
    north: r.latitude + lat,
    south: r.latitude - lat,
    east: r.longitude + lng,
    west: r.longitude - lng,
  };
}

export const BusMap = forwardRef<MapView, BusMapProps>(
  ({ initialRegion, buses, selectedRoute, style }, ref) => {
    const { isDark, colors } = useTheme();
    const [mpp, setMpp] = useState(() => metersPerPixel(initialRegion.latitudeDelta));
    // Zona visible (con margen) para dibujar flechas solo donde se ven
    const [bounds, setBounds] = useState<Bounds | null>(() => regionBounds(initialRegion));

    // Línea a dibujar: recorrido real por las calles o, si no existe, las paradas en recta
    const line = useMemo(() => selectedRoute?.path ?? selectedRoute?.stops ?? [], [selectedRoute]);
    const stopPoints = useMemo(() => selectedRoute?.stops ?? [], [selectedRoute]);

    return (
      <MapView
        ref={ref}
        provider={PROVIDER_DEFAULT}
        style={[styles.map, style]}
        initialRegion={initialRegion}
        // Se usa <UserLocationMarker /> con el azul de la marca
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
        // Android (Google Maps) usa customMapStyle; iOS (Apple Maps) userInterfaceStyle
        customMapStyle={isDark ? darkMapStyle : []}
        userInterfaceStyle={isDark ? 'dark' : 'light'}
        onRegionChangeComplete={(r) => {
          const next = metersPerPixel(r.latitudeDelta);
          if (next !== mpp) setMpp(next);
          setBounds(regionBounds(r));
        }}
      >
        {selectedRoute && (
          <>
            <RoutePolyline coordinates={line} color={colors.primary} width={10} />
            <RouteArrows line={line} stops={stopPoints} visible={mpp <= ARROWS_MAX_MPP} bounds={bounds} />
            <StopMarkers stops={selectedRoute.stops} circular={selectedRoute.circular} />
          </>
        )}
        {buses.map((bus) => (
          <BusMarker key={bus.id} bus={bus} />
        ))}
        <UserLocationMarker
          initial={{ latitude: initialRegion.latitude, longitude: initialRegion.longitude }}
        />
      </MapView>
    );
  }
);

BusMap.displayName = 'BusMap';

const styles = StyleSheet.create({
  map: { flex: 1 },
});
