// app/(tabs)/perfil.tsx
import { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { useFavorites } from '@/components/favorites/useFavorites';
import { useSession } from '@/services/session';
import { useTheme, type ThemeColors, type ThemePreference } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'light', label: 'Claro', icon: 'sunny-outline' },
  { value: 'dark', label: 'Oscuro', icon: 'moon-outline' },
  { value: 'system', label: 'Sistema', icon: 'phone-portrait-outline' },
];

type Styles = ReturnType<typeof makeStyles>;

interface OptionProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
  styles: Styles;
  colors: ThemeColors;
}

function Option({ icon, label, value, onPress, danger, styles, colors }: OptionProps) {
  return (
    <TouchableOpacity style={styles.option} onPress={onPress} disabled={!onPress} activeOpacity={0.6}>
      <View style={[styles.optionIcon, danger && { backgroundColor: colors.dangerSoft }]}>
        <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      </View>
      <Text style={[styles.optionLabel, danger && { color: colors.danger }]}>{label}</Text>
      {value ? <Text style={styles.optionValue}>{value}</Text> : null}
      {onPress && !danger ? <Ionicons name="chevron-forward" size={18} color={colors.outline} /> : null}
    </TouchableOpacity>
  );
}

export default function PerfilScreen() {
  const router = useRouter();
  const { user, isLoggedIn, logout } = useSession();
  const favorites = useFavorites();
  const { colors, preference, setPreference, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const confirmLogout = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const showAbout = () => {
    Alert.alert(
      'OnlyBus',
      `Versión ${version}\n\nTu bus, en tiempo real. Seguimiento de buses, rutas y paradas de transporte público.`
    );
  };

  const optionProps = { styles, colors };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Perfil" />

      <ScrollView contentContainerStyle={styles.content}>
        {isLoggedIn && user ? (
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(user.name)}</Text>
              <View style={styles.avatarLamp} />
            </View>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <View style={styles.badge}>
              <Ionicons name="person" size={12} color={colors.success} />
              <Text style={styles.badgeText}>Pasajero</Text>
            </View>

            <View style={styles.stats}>
              <TouchableOpacity style={styles.stat} onPress={() => router.navigate('/(tabs)/favoritos')}>
                <Text style={styles.statValue}>{favorites.items.length}</Text>
                <Text style={styles.statLabel}>Favoritos</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.profileCard}>
            <EmptyState
              icon="person-outline"
              title="No has iniciado sesión"
              message="Inicia sesión para guardar favoritos y personalizar tu experiencia."
              actionLabel="Iniciar sesión"
              onAction={() => router.push('/(auth)/login')}
            />
          </View>
        )}

        <Text style={styles.sectionTitle}>Apariencia</Text>
        <View style={[styles.section, styles.appearance]}>
          <View style={styles.appearanceHeader}>
            <View style={styles.optionIcon}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.optionLabel}>Modo oscuro</Text>
              <Text style={styles.appearanceHint}>
                {preference === 'system'
                  ? `Según tu teléfono (${isDark ? 'oscuro' : 'claro'})`
                  : isDark
                    ? 'Activado'
                    : 'Desactivado'}
              </Text>
            </View>
          </View>
          <View style={styles.segmented}>
            {THEME_OPTIONS.map((opt) => {
              const active = preference === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.segment, active && styles.segmentActive]}
                  onPress={() => setPreference(opt.value)}
                  activeOpacity={0.8}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Ionicons
                    name={opt.icon}
                    size={16}
                    color={active ? colors.onPrimary : colors.textSecondary}
                  />
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Text style={styles.sectionTitle}>General</Text>
        <View style={styles.section}>
          {isLoggedIn ? (
            <>
              <Option
                icon="heart-outline"
                label="Mis favoritos"
                onPress={() => router.navigate('/(tabs)/favoritos')}
                {...optionProps}
              />
              <View style={styles.divider} />
            </>
          ) : null}
          <Option
            icon="bus-outline"
            label="Explorar rutas"
            onPress={() => router.navigate('/(tabs)/rutas')}
            {...optionProps}
          />
          <View style={styles.divider} />
          <Option
            icon="location-outline"
            label="Permisos de ubicación"
            onPress={() => Linking.openSettings()}
            {...optionProps}
          />
          <View style={styles.divider} />
          <Option
            icon="chatbubble-ellipses-outline"
            label="Enviar comentarios"
            onPress={() => router.push('/feedback')}
            {...optionProps}
          />
        </View>

        <Text style={styles.sectionTitle}>Información</Text>
        <View style={styles.section}>
          <Option icon="information-circle-outline" label="Acerca de OnlyBus" onPress={showAbout} {...optionProps} />
          <View style={styles.divider} />
          <Option icon="code-slash-outline" label="Versión" value={version} {...optionProps} />
        </View>

        {isLoggedIn ? (
          <View style={[styles.section, { marginTop: 24 }]}>
            <Option icon="log-out-outline" label="Cerrar sesión" onPress={confirmLogout} danger {...optionProps} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { padding: 16, paddingBottom: 40 },
    profileCard: {
      backgroundColor: c.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      paddingVertical: 24,
      paddingHorizontal: 16,
    },
    avatar: {
      width: 84,
      height: 84,
      borderRadius: 28,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    avatarLamp: {
      position: 'absolute',
      top: 10,
      right: 10,
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: c.accent,
    },
    avatarText: { color: c.onPrimary, fontSize: 30, fontFamily: Fonts.extrabold },
    name: { fontSize: 20, fontFamily: Fonts.extrabold, color: c.text },
    email: { fontSize: 14, fontFamily: Fonts.regular, color: c.textSecondary, marginTop: 2 },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: c.successSoft,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      marginTop: 10,
    },
    badgeText: { fontSize: 12, fontFamily: Fonts.semibold, color: c.success },
    stats: {
      flexDirection: 'row',
      marginTop: 20,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: c.border,
      alignSelf: 'stretch',
      justifyContent: 'center',
    },
    stat: { alignItems: 'center', paddingHorizontal: 24 },
    statValue: { fontSize: 24, fontFamily: Fonts.extrabold, color: c.primary },
    statLabel: { fontSize: 12, fontFamily: Fonts.medium, color: c.textSecondary, marginTop: 2 },
    sectionTitle: {
      fontSize: 12,
      fontFamily: Fonts.semibold,
      color: c.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
      marginTop: 24,
      marginBottom: 8,
      marginLeft: 4,
    },
    section: {
      backgroundColor: c.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.border,
      overflow: 'hidden',
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 14,
      gap: 12,
    },
    optionIcon: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: c.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    optionLabel: { flex: 1, fontSize: 15, fontFamily: Fonts.semibold, color: c.text },
    optionValue: { fontSize: 14, fontFamily: Fonts.regular, color: c.textSecondary },
    divider: { height: 1, backgroundColor: c.border, marginLeft: 62 },
    appearance: { padding: 14, gap: 14 },
    appearanceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    appearanceHint: { fontSize: 13, fontFamily: Fonts.regular, color: c.textSecondary, marginTop: 1 },
    segmented: {
      flexDirection: 'row',
      backgroundColor: c.surfaceAlt,
      borderRadius: 999,
      padding: 4,
      gap: 4,
    },
    segment: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: 999,
    },
    segmentActive: { backgroundColor: c.primary },
    segmentText: { fontSize: 13, fontFamily: Fonts.semibold, color: c.textSecondary },
    segmentTextActive: { color: c.onPrimary, fontFamily: Fonts.bold },
  });
