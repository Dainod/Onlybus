// app/(tabs)/rutas.tsx
import { useMemo, useState } from 'react';
import { View, FlatList, RefreshControl, Alert, StyleSheet } from 'react-native';
import { RouteListSkeleton } from '@/components/ui/Skeleton';
import { useRouter } from 'expo-router';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/maps/SearchBar';
import { RouteCard } from '@/components/routes/RouteCard';
import { useRoutes } from '@/components/maps/useRoutes';
import { useFavorites } from '@/components/favorites/useFavorites';
import { useSession } from '@/services/session';
import { useTheme } from '@/contexts/ThemeContext';

// Quita acentos y pasa a minúsculas para que "Estacion" encuentre "Estación"
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function RutasScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { routes, loading, error, refetch } = useRoutes();
  const { isLoggedIn } = useSession();
  const favorites = useFavorites();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return routes;
    return routes.filter(
      (r) => normalize(r.name).includes(q) || normalize(r.description ?? '').includes(q)
    );
  }, [routes, query]);

  const openOnMap = (routeId: number) => {
    router.navigate({
      pathname: '/(tabs)',
      params: { routeId: String(routeId), t: String(Date.now()) },
    });
  };

  const handleToggleFavorite = async (routeId: number, routeName: string) => {
    if (!isLoggedIn) {
      Alert.alert('Inicia sesión', 'Necesitas una cuenta para guardar rutas favoritas.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Iniciar sesión', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    try {
      await favorites.toggle(routeId, routeName);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar tus favoritos. Intenta de nuevo.');
    }
  };

  const onRefresh = () => {
    refetch();
    if (isLoggedIn) favorites.refetch();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Rutas"
        subtitle={
          routes.length
            ? `${routes.length} ${routes.length === 1 ? "ruta disponible" : "rutas disponibles"}`
            : undefined
        }
      >
        <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar ruta" />
      </ScreenHeader>

      {loading && routes.length === 0 ? (
        <RouteListSkeleton />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={onRefresh} colors={[colors.primary]}
            progressBackgroundColor={colors.surface} />
          }
          renderItem={({ item }) => (
            <RouteCard
              name={item.name}
              description={item.description}
              stopCount={item.stopCount}
              isFavorite={favorites.isFavorite(item.id)}
              onPress={() => openOnMap(item.id)}
              onToggleFavorite={() => handleToggleFavorite(item.id, item.name)}
            />
          )}
          ListEmptyComponent={
            error ? (
              <EmptyState
                icon="cloud-offline-outline"
                title="Sin conexión"
                message={error}
                actionLabel="Reintentar"
                onAction={refetch}
              />
            ) : query ? (
              <EmptyState
                icon="search-outline"
                title="Sin resultados"
                message={`No encontramos rutas para "${query}"`}
              />
            ) : (
              <EmptyState icon="bus-outline" title="No hay rutas todavía" />
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 32, flexGrow: 1 },
});
