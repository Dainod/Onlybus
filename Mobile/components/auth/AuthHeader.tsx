// components/auth/AuthHeader.tsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";

interface AuthHeaderProps {
  onHelpPress?: () => void;
}

export default function AuthHeader({ onHelpPress }: AuthHeaderProps) {
  return (
    <View style={[styles.header, onHelpPress ? styles.headerSpread : styles.headerCentered]}>
      <View style={styles.brandGroup}>
        <MaterialIcons name="directions-bus" size={24} color={Colors.primary} />
        <Text style={styles.brand}>OnlyBus</Text>
      </View>

      {onHelpPress && (
        <TouchableOpacity onPress={onHelpPress} style={styles.helpButton} hitSlop={8}>
          <MaterialIcons name="help-outline" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 110,
    paddingTop: 65,
    alignItems: "center",
    paddingHorizontal: 10,
    backgroundColor: Colors.surface,
    borderBottomColor: Colors.border,
  },
  headerCentered: {
    justifyContent: "center",
    paddingTop: 68,
  },
  headerSpread: {
    justifyContent: "space-between",
  },
  brandGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brand: {
    fontSize: 30,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: -0.5,
  },
   helpButton: {
    padding: 4,
    position: "absolute", // Saca al botón del flujo para no mover el título
    right: 16,            // Lo coloca a la derecha
    top: 68,              // Lo alinea verticalmente arriba con la misma altura del título
  },
});
