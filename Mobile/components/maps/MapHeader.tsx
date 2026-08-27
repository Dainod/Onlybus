import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
interface MapHeaderProps {
  onBackPress?: () => void;
  avatarUrl?: string;
}

export function MapHeader({ onBackPress, avatarUrl }: MapHeaderProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']} pointerEvents="box-none">
        <View style={styles.header} pointerEvents="box-none">
        <View style={styles.left}>
          {onBackPress && (
            <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
              <FontAwesome6 name="arrow-left" size={20} color="#1a73e8" />
            </TouchableOpacity>
          )}
          <MaterialIcons name="directions-bus" size={24} color={Colors.primary} />
          <Text style={styles.title}>OnlyBus</Text>
          
        </View>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <FontAwesome6 name="user" size={16} color="#9aa0a6" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    position: 'absolute',
    top: 1,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: 'white',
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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a73e8',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  avatarPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
});