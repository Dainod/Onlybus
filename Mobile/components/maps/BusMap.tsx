import { forwardRef } from 'react';
import MapView, { PROVIDER_DEFAULT, Region } from 'react-native-maps';
import { StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { RoutePolyline } from './RoutePolyline';
import { BusMarker } from './BusMarker';
import { Route, BusWithLocation } from './types';

interface BusMapProps {
  initialRegion: Region;
  buses: BusWithLocation[];
  selectedRoute: Route | null;
  style?: StyleProp<ViewStyle>;
}

export const BusMap = forwardRef<MapView, BusMapProps>(
  ({ initialRegion, buses, selectedRoute, style }, ref) => {
    return (
      <MapView
        ref={ref}
        provider={PROVIDER_DEFAULT}
        style={[styles.map, style]}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
      >
        {selectedRoute && <RoutePolyline stops={selectedRoute.stops} />}
        {buses.map((bus) => (
          <BusMarker key={bus.id} bus={bus} />
        ))}
      </MapView>
    );
  }
);

BusMap.displayName = 'BusMap';

const styles = StyleSheet.create({
  map: { flex: 1 },
});