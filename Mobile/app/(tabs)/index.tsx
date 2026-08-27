import { useEffect, useState, useRef } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import * as Location from 'expo-location';
import BottomSheet from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MapView from 'react-native-maps';

import { BusMap } from '@/components/maps/BusMap';
import { MapHeader } from '@/components/maps/MapHeader';
import { MapControls } from '@/components/maps/MapControls';
import { SearchBar } from '@/components/maps/SearchBar';
import { RouteBottomSheet } from '@/components/maps/RouteBottomSheet';
import { useRoutes } from '@/components/maps/useRoutes';
import { useRouteDetails } from '@/components/maps/useRouteDetails';

// Alto aproximado del MapHeader (safe area + su contenido interno).
// Si luego cambias el alto del header, actualiza este valor o
// mejor aún, mide el header con onLayout y guarda su alto en estado.
const HEADER_HEIGHT = 100;

export default function IndexScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);

  // Estado local de la barra de búsqueda. Por ahora solo guarda el texto;
  // no dispara ninguna consulta todavía.
  const [searchQuery, setSearchQuery] = useState('');

  const { routes } = useRoutes();
  const { route: selectedRoute } = useRouteDetails(selectedRouteId);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const mapRef = useRef<MapView>(null);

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
    return (
      <View style={styles.centered}>
        {errorMsg ? <Text>{errorMsg}</Text> : <ActivityIndicator size="large" />}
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
        buses={[]}
        selectedRoute={selectedRoute}
      />

      <MapHeader avatarUrl={undefined} />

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
            // Ejemplo futuro:
            //   const results = await buscarLugares(text);
            //   setSuggestions(results);
          }}
        />
        {/* TODO: renderizar aquí un <SearchSuggestions /> tipo dropdown
            debajo del input cuando `suggestions.length > 0`, con cada
            item navegando/centrando el mapa en esa parada al tocarlo. */}
      </View>

      <MapControls
        onMyLocationPress={async () => {
          try {
            const loc = await Location.getCurrentPositionAsync({});
            setLocation(loc);
            mapRef.current?.animateCamera(
              {
                center: {
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                },
                heading: 0, // resetea al norte
                pitch: 0,
              },
              { duration: 500 }
            );
          } catch (e) {
            console.log('Error de ubicación:', e);
            setErrorMsg('No se pudo obtener tu ubicación');
          }
        }}
      />

      <RouteBottomSheet
        ref={bottomSheetRef}
        routes={routes}
        selectedRouteId={selectedRouteId}
        onSelectRoute={setSelectedRouteId}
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