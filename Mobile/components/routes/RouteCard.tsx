import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useTheme, type ThemeColors } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

interface Props {
  name: string;
  description?: string | null;
  stopCount?: number;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}

export function RouteCard({
  name,
  description,
  stopCount,
  isFavorite,
  onPress,
  onToggleFavorite,
}: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconBox}>
        <MaterialIcons name="directions-bus" size={22} color={colors.onPrimary} />
        <View style={styles.lamp} />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        {description ? (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        ) : null}
        {stopCount !== undefined ? (
          <View style={styles.meta}>
            <Ionicons name="location-outline" size={13} color={colors.textSecondary} />
            <Text style={styles.metaText}>
              {stopCount} {stopCount === 1 ? 'parada' : 'paradas'}
            </Text>
          </View>
        ) : null}
      </View>

      <TouchableOpacity
        onPress={onToggleFavorite}
        hitSlop={12}
        style={styles.heart}
        accessibilityLabel={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={22}
          color={isFavorite ? colors.favorite : colors.outline}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderRadius: 20,
      padding: 14,
      gap: 14,
      borderWidth: 1,
      borderColor: c.border,
      shadowColor: c.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 1,
    },
    // Recuerda al ícono de la app: cuadro azul redondeado
    iconBox: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    lamp: {
      position: 'absolute',
      top: 7,
      right: 7,
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: c.accent,
    },
    info: { flex: 1 },
    name: { fontSize: 16, fontFamily: Fonts.bold, color: c.text },
    description: { fontSize: 13, fontFamily: Fonts.regular, color: c.textSecondary, marginTop: 2 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
    metaText: { fontSize: 12, fontFamily: Fonts.medium, color: c.textSecondary },
    heart: { padding: 4 },
  });
