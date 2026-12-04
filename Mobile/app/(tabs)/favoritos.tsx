// app/(tabs)/favoritos.tsx
import { useMemo } from 'react';
import { View, FlatList, RefreshControl, Alert, StyleSheet } from 'react-native';
import { RouteListSkeleton } from '@/components/ui/Skeleton';
import { useRouter } from 'expo-router';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { RouteCard } from '@/components/routes/RouteCard';
import { useRoutes } from '@/components/maps/useRoutes';
import { useFavorites } from '@/components/favorites/useFavorites';
import { useSession } from '@/services/session';
import { useTheme } from '@/contexts/ThemeContext';

export default function FavoritosScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isLoggedIn, loaded, token } = useSession();
  const favorites = useFavorites();
  // Para mostrar descripción y número de paradas, que /favorites no trae
  const { routes } = useRoutes();

  const items = useMemo(() => {
    const byId = new Map(routes.map((r) => [r.id, r]));
    return favorites.items.map((f) => ({ ...f, route: byId.get(f.routeId) }));
  }, [favorites.items, routes]);

  const confirmRemove = (routeId: number, routeName: string) => {
    Alert.alert('Quitar favorito', `¿Quitar "${routeName}" de tus favoritos?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: () =>
          favorites.remove(routeId).catch(() =>
            Alert.alert('Error', 'No se pudo quitar el favorito. Intenta de nuevo.')
          ),
      },
    ]);
  };

  const openOnMap = (routeId: number) => {
    router.navigate({
      pathname: '/(tabs)',
      params: { routeId: String(routeId), t: String(Date.now()) },
    });
  };

  const renderBody = () => {
    if (!loaded) {
      return <RouteListSkeleton count={3} />;
    }
    if (!isLoggedIn) {
      return (
        <EmptyState
          icon="heart-outline"
          title="Guarda tus rutas favoritas"
          message="Inicia sesión para guardar las rutas que más usas y encontrarlas rápido."
          actionLabel="Iniciar sesión"
          onAction={() => router.push('/(auth)/login')}
        />
      );
    }
    const firstLoad = favorites.ownerToken !== token && !favorites.error;
    if ((favorites.loading || firstLoad) && favorites.items.length === 0) {
      return <RouteListSkeleton count={3} />;
    }
    return (
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.routeId)}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        refreshControl={
          <RefreshControl
            refreshing={favorites.loading}
            onRefresh={favorites.refetch}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        }
        renderItem={({ item }) => (
          <RouteCard
            name={item.route?.name ?? item.routeName}
            description={item.route?.description}
            stopCount={item.route?.stopCount}
            isFavorite
            onPress={() => openOnMap(item.routeId)}
            onToggleFavorite={() => confirmRemove(item.routeId, item.routeName)}
          />
        )}
        ListEmptyComponent={
          favorites.error ? (
            <EmptyState
              icon="cloud-offline-outline"
              title="Sin conexión"
              message={favorites.error}
              actionLabel="Reintentar"
              onAction={favorites.refetch}
            />
          ) : (
            <EmptyState
              icon="heart-outline"
              title="Aún no tienes favoritos"
              message="Toca el corazón en cualquier ruta para guardarla aquí."
              actionLabel="Ver rutas"
              onAction={() => router.navigate('/(tabs)/rutas')}
            />
          )
        }
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Favoritos"
        subtitle={
          isLoggedIn && favorites.items.length
            ? `${favorites.items.length} ${favorites.items.length === 1 ? 'ruta guardada' : 'rutas guardadas'}`
            : undefined
        }
      />
      {renderBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
});
