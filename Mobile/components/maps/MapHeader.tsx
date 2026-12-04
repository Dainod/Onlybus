import { useMemo } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { useTheme, type ThemeColors } from '@/contexts/ThemeContext';
import { Fonts } from '@/constants/fonts';

interface MapHeaderProps {
  onBackPress?: () => void;
  avatarUrl?: string;
  initials?: string;
  onAvatarPress?: () => void;
}

export function MapHeader({ onBackPress, avatarUrl, initials, onAvatarPress }: MapHeaderProps) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']} pointerEvents="box-none">
      <View style={styles.header} pointerEvents="box-none">
        <View style={styles.left}>
          {onBackPress && (
            <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
              <FontAwesome6 name="arrow-left" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
          <Logo size={20} variant={isDark ? 'dark' : 'light'} />
        </View>
        <TouchableOpacity onPress={onAvatarPress} disabled={!onAvatarPress} hitSlop={8}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : initials ? (
            <View style={[styles.avatar, styles.avatarInitials]}>
              <Text style={styles.initialsText}>{initials}</Text>
            </View>
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <FontAwesome6 name="user" size={14} color={colors.textSecondary} />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      position: 'absolute',
      top: 1,
      left: 0,
      right: 0,
      zIndex: 20,
      backgroundColor: c.surface,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      height: 48,
    },
    left: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    backButton: {
      padding: 4,
    },
    avatar: {
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: c.border,
    },
    avatarPlaceholder: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surfaceAlt,
    },
    avatarInitials: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.primary,
      borderColor: c.primary,
    },
    initialsText: { color: c.onPrimary, fontFamily: Fonts.extrabold, fontSize: 13 },
  });
