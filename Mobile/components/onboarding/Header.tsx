// components/onboarding/Header.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";
import { Logo } from "../brand/Logo";
import { Fonts } from "../../constants/fonts";

export default function Header() {
  return (
    <View style={styles.header}>
      <Logo size={30} />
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
    fontFamily: Fonts.bold,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
});
