// components/onboarding/Header.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";

export default function Header() {
  return (
    <View style={styles.header}>
      <MaterialIcons name="directions-bus" size={32} color={Colors.primary} />
      <Text style={styles.brand}>OnlyBus</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingTop: 48,
    paddingBottom: 16,
  },
  brand: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: -0.5,
  },
});
