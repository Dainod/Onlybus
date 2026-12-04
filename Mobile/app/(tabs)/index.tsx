import { useEffect, useState, useRef, useMemo } from 'react'; // NUEVO: useMemo
import { View, Text, StyleSheet } from 'react-native';
import { MapSkeleton } from '@/components/maps/MapSkeleton';
import * as Location from 'expo-location';
import BottomSheet from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MapView from 'react-native-maps';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useSession } from '@/services/session';
import { Fonts } from '@/constants/fonts';

import { BusMap } from '@/components/maps/BusMap';
import { MapHeader } from '@/components/maps/MapHeader';
import { MapControls } from '@/components/maps/MapControls';
import { SearchBar } from '@/components/maps/SearchBar';
import { RouteBottomSheet } from '@/components/maps/RouteBottomSheet';
import { useRoutes } from '@/components/maps/useRoutes';
import { useRouteDetails } from '@/components/maps/useRouteDetails';
import { useBusSocket } from '@/components/maps/useBusSocket'; // NUEVO

// Alto aproximado del MapHeader (safe area + su contenido interno).
// Si luego cambias el alto del header, actualiza este valor o
// mejor aún, mide el header con onLayout y guarda su alto en estado.
const HEADER_HEIGHT = 100;

export default function IndexScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useSession();
  const initials = user?.name
    .trim()
    .split(/s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);
  // Se incrementa en cada selección para volver a encuadrar aunque sea la misma ruta
  const [fitRequest, setFitRequest] = useState(0);

  // Estado local de la barra de búsqueda. Por ahora solo guarda el texto;
  // no dispara ninguna consulta todavía.
  const [searchQuery, setSearchQuery] = useState('');

  const { routes, loading: routesLoading } = useRoutes();
  const { route: selectedRoute } = useRouteDetails(selectedRouteId);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const mapRef = useRef<MapView>(null);

  // NUEVO: posiciones en vivo que llegan por socket para la ruta seleccionada
  const liveBuses = useBusSocket(selectedRouteId);

  // Seleccionar una ruta: bajar la hoja y pedir que el mapa la encuadre
  const selectRoute = (id: number) => {
    setSelectedRouteId(id);
    setFitRequest((n) => n + 1);
    bottomSheetRef.current?.snapToIndex(0);
  };

  // Ruta que llega desde las pestañas Rutas / Favoritos (?routeId=...&t=...)
  // `t` cambia en cada toque, así funciona aunque se elija la misma ruta otra vez
  const { routeId: routeIdParam, t: selectNonce } = useLocalSearchParams<{
    routeId?: string;
    t?: string;
  }>();
  useEffect(() => {
    const id = Number(routeIdParam);
    if (routeIdParam && !Number.isNaN(id)) selectRoute(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeIdParam, selectNonce]);

  // Encuadrar la ruta seleccionada cuando ya cargaron sus paradas
  const hasLocation = !!location;
  useEffect(() => {
    if (!hasLocation || !selectedRoute || selectedRoute.id !== selectedRouteId) return;
    // Encuadrar el recorrido completo (o las paradas si la ruta no tiene recorrido)
    const source = selectedRoute.path ?? selectedRoute.stops;
    const coords = source.map((s) => ({ latitude: s.latitude, longitude: s.longitude }));
    if (coords.length === 0) return;

    // Pequeña espera para que el mapa y la hoja terminen de acomodarse
    const timer = setTimeout(() => {
      if (coords.length === 1) {
        mapRef.current?.animateCamera({ center: coords[0], zoom: 16 }, { duration: 600 });
        return;
      }
      mapRef.current?.fitToCoordinates(coords, {
        edgePadding: {
          top: HEADER_HEIGHT + 80, // header + barra de búsqueda
          right: 70, // botón de ubicación
          bottom: 110, // hoja inferior colapsada
          left: 40,
        },
        animated: true,
      });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoute, fitRequest, hasLocation]);

  // NUEVO: lista de buses para el mapa, armada con lo que llega por socket
  const buses = useMemo(
    () =>
      Object.values(liveBuses).map((b) => ({
        id: b.bus_id,
        plate: b.plate ?? '',
        isActive: true,
        latitude: b.latitude,
        longitude: b.longitude,
        heading: b.heading,
        speed: b.speed,
      })),
    [liveBuses]
  );

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado');
        return;
      }
      try {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      } catch (e) {
        console.log('Error de ubicación:', e);
        setErrorMsg('No se pudo obtener tu ubicación');
      }
    })();
  }, []);

  if (!location) {
    if (!errorMsg) return <MapSkeleton headerTop={HEADER_HEIGHT} />;
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, fontFamily: Fonts.medium }}>{errorMsg}</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BusMap
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        buses={buses} // NUEVO: antes era buses={[]}
        selectedRoute={selectedRoute}
      />

      <MapHeader initials={initials} onAvatarPress={() => router.navigate('/(tabs)/perfil')} />

      {/* Barra de búsqueda flotando justo debajo del header.
          pointerEvents="box-none" en el wrapper para que el espacio
          vacío alrededor del input no bloquee toques hacia el mapa. */}
      <View style={styles.searchWrap} pointerEvents="box-none">
        <SearchBar
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            // TODO: cuando exista el endpoint de búsqueda de lugares/paradas,
            // dispara aquí la consulta contra la tabla `stops` (por nombre)
            // y guarda los resultados en un estado tipo `suggestions`.
          }}
        />
        {/* TODO: renderizar aquí un <SearchSuggestions /> tipo dropdown
            debajo del input cuando `suggestions.length > 0`. */}
      </View>

      <MapControls
        onMyLocationPress={async () => {
          const goTo = (loc: Location.LocationObject) =>
            mapRef.current?.animateCamera(
              {
                center: { latitude: loc.coords.latitude, longitude: loc.coords.longitude },
                heading: 0, // resetea al norte
                pitch: 0,
              },
              { duration: 500 }
            );

          try {
            // 1) Al instante: última ubicación conocida (si es reciente)
            const last = await Location.getLastKnownPositionAsync({ maxAge: 60_000 });
            if (last) goTo(last);

            // 2) Luego: lectura nueva del GPS; solo se mueve otra vez si cambió de verdad
            const fresh = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
            setLocation(fresh);
            const moved =
              !last ||
              Math.abs(fresh.coords.latitude - last.coords.latitude) > 0.0002 ||
              Math.abs(fresh.coords.longitude - last.coords.longitude) > 0.0002;
            if (moved) goTo(fresh);
          } catch (e) {
            console.log('Error de ubicación:', e);
          }
        }}
      />

      <RouteBottomSheet
        ref={bottomSheetRef}
        routes={routes}
        selectedRouteId={selectedRouteId}
        onSelectRoute={selectRoute}
        loading={routesLoading}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchWrap: {
    position: 'absolute',
    top: HEADER_HEIGHT,
    left: 16,
    right: 16,
    zIndex: 15,
  },
});