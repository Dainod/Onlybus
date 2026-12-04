import { useMemo, type ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { useTheme, type ThemeColors } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

interface Props {
  title: string;
  subtitle?: string;
  children?: ReactNode; // contenido extra bajo el título (ej. SearchBar)
}

// Encabezado de las pestañas, con el mismo look que el MapHeader
export function ScreenHeader({ title, subtitle, children }: Props) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.brand}>
        <Logo size={20} variant={isDark ? 'dark' : 'light'} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children ? <View style={styles.extra}>{children}</View> : null}
    </SafeAreaView>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      backgroundColor: c.surface,
      paddingHorizontal: 16,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 48,
    },
    title: {
      fontSize: 28,
      fontFamily: Fonts.extrabold,
      color: c.text,
      marginTop: 4,
      letterSpacing: -0.6,
    },
    subtitle: { fontSize: 14, fontFamily: Fonts.regular, color: c.textSecondary, marginTop: 2 },
    extra: { marginTop: 12 },
  });
