// app/feedback.tsx
// Formulario "Enviar comentarios": los testers cuentan qué les gustó, qué falló
// o qué mejorarían. Se guarda en la tabla `feedback` junto con la versión de la
// app y el modelo del celular.
import { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

import api from '@/services/api';
import { useTheme, type ThemeColors } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

type Category = 'error' | 'sugerencia' | 'rutas' | 'diseno' | 'otro';

const CATEGORIES: { value: Category; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'error', label: 'Algo falló', icon: 'bug-outline' },
  { value: 'sugerencia', label: 'Sugerencia', icon: 'bulb-outline' },
  { value: 'rutas', label: 'Rutas/paradas', icon: 'bus-outline' },
  { value: 'diseno', label: 'Diseño', icon: 'color-palette-outline' },
  { value: 'otro', label: 'Otro', icon: 'chatbubble-outline' },
];

const MAX_LENGTH = 2000;

function deviceDescription() {
  const c = Platform.constants as unknown as { Brand?: string; Model?: string };
  const model = [c.Brand, c.Model].filter(Boolean).join(' ');
  const os = Platform.OS === 'android' ? `Android ${Platform.Version}` : `iOS ${Platform.Version}`;
  return [model, os].filter(Boolean).join(' · ');
}

export default function FeedbackScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [category, setCategory] = useState<Category | null>(null);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const canSend = !!category && message.trim().length >= 3 && !sending;

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    try {
      await api.post('/feedback', {
        category,
        rating: rating || null,
        message: message.trim(),
        app_version: Constants.expoConfig?.version ?? null,
        device: deviceDescription(),
      });
      Alert.alert('¡Gracias!', 'Recibimos tu comentario. Nos ayuda mucho a mejorar OnlyBus.', [
        { text: 'Listo', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert(
        'No se pudo enviar',
        e.response?.data?.error ?? 'Revisa tu conexión a internet e inténtalo de nuevo.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10} accessibilityLabel="Volver">
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Enviar comentarios</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.intro}>
            Estás probando OnlyBus antes que nadie. Cuéntanos qué te gustó, qué falló o qué
            mejorarías.
          </Text>

          <Text style={styles.label}>¿Sobre qué es?</Text>
          <View style={styles.chips}>
            {CATEGORIES.map((c) => {
              const active = category === c.value;
              return (
                <TouchableOpacity
                  key={c.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setCategory(c.value)}
                  activeOpacity={0.8}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Ionicons name={c.icon} size={16} color={active ? colors.onPrimary : colors.primary} />
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>¿Cómo calificas la app? (opcional)</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <TouchableOpacity
                key={n}
                onPress={() => setRating(n === rating ? 0 : n)}
                hitSlop={6}
                accessibilityLabel={`${n} estrellas`}
              >
                <Ionicons
                  name={n <= rating ? 'star' : 'star-outline'}
                  size={34}
                  color={n <= rating ? colors.accent : colors.outline}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Tu comentario</Text>
          <TextInput
            style={styles.input}
            value={message}
            onChangeText={setMessage}
            placeholder="Ej.: La parada de Capricentro está en otro lado, en realidad queda…"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={MAX_LENGTH}
            textAlignVertical="top"
          />
          <Text style={styles.counter}>
            {message.length}/{MAX_LENGTH}
          </Text>

          <TouchableOpacity
            style={[styles.button, !canSend && styles.buttonDisabled]}
            onPress={send}
            disabled={!canSend}
            activeOpacity={0.85}
          >
            {sending ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <>
                <Text style={[styles.buttonText, !canSend && styles.buttonTextDisabled]}>Enviar</Text>
                <Ionicons
                  name="send"
                  size={16}
                  color={canSend ? colors.onPrimary : colors.textSecondary}
                />
              </>
            )}
          </TouchableOpacity>
          {!category ? <Text style={styles.hint}>Elige una categoría para continuar</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: c.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      paddingHorizontal: 16,
      height: 56,
      backgroundColor: c.surface,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    headerTitle: { fontSize: 18, fontFamily: Fonts.bold, color: c.text },
    content: { padding: 16, paddingBottom: 40 },
    intro: { fontSize: 14, fontFamily: Fonts.regular, color: c.textSecondary, lineHeight: 20 },
    label: {
      fontSize: 13,
      fontFamily: Fonts.semibold,
      color: c.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginTop: 24,
      marginBottom: 10,
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 999,
      backgroundColor: c.primarySoft,
    },
    chipActive: { backgroundColor: c.primary },
    chipText: { fontSize: 14, fontFamily: Fonts.semibold, color: c.primary },
    chipTextActive: { color: c.onPrimary },
    stars: { flexDirection: 'row', gap: 10 },
    input: {
      minHeight: 140,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 16,
      padding: 14,
      fontSize: 15,
      fontFamily: Fonts.regular,
      color: c.text,
    },
    counter: {
      alignSelf: 'flex-end',
      fontSize: 12,
      fontFamily: Fonts.regular,
      color: c.textSecondary,
      marginTop: 6,
    },
    button: {
      marginTop: 20,
      minHeight: 52,
      borderRadius: 999,
      backgroundColor: c.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    buttonDisabled: { backgroundColor: c.surfaceAlt },
    buttonText: { fontSize: 16, fontFamily: Fonts.extrabold, color: c.onPrimary },
    buttonTextDisabled: { color: c.textSecondary },
    hint: {
      textAlign: 'center',
      fontSize: 13,
      fontFamily: Fonts.regular,
      color: c.textSecondary,
      marginTop: 10,
    },
  });
