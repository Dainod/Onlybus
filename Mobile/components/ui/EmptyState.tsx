import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, type ThemeColors } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, message, actionLabel, onAction }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={32} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.button} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { alignItems: 'center', paddingHorizontal: 32, paddingVertical: 48 },
    iconCircle: {
      width: 72,
      height: 72,
      borderRadius: 24,
      backgroundColor: c.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    title: { fontSize: 18, fontFamily: Fonts.extrabold, color: c.text, textAlign: 'center' },
    message: {
      fontSize: 14,
      fontFamily: Fonts.regular,
      color: c.textSecondary,
      textAlign: 'center',
      marginTop: 6,
      lineHeight: 20,
    },
    // Botón píldora, como "Suscríbete a tu ruta" en la propuesta
    button: {
      marginTop: 20,
      backgroundColor: c.primary,
      paddingHorizontal: 28,
      minHeight: 48,
      justifyContent: 'center',
      borderRadius: 999,
    },
    buttonText: { color: c.onPrimary, fontFamily: Fonts.extrabold, fontSize: 15 },
  });
