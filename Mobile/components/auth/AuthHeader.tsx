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
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerCentered: {
    justifyContent: "center",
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
    fontSize: 20,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  helpButton: {
    padding: 4,
  },
});
