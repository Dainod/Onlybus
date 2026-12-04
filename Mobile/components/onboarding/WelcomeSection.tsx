// components/onboarding/WelcomeSection.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

interface WelcomeSectionProps {
  title?: string;
  highlight?: string;
  subtitle?: string;
}

export default function WelcomeSection({
  title = "Moverse nunca fue",
  highlight = "tan sencillo",
  subtitle = "Consulta horarios, rutas y la ubicación exacta de tu autobús en segundos.",
}: WelcomeSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.headline}>
        {title}
        {"\n"}
        <Text style={styles.headlineHighlight}>{highlight}</Text>
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  headline: {
    fontSize: 28,
    fontFamily: Fonts.bold,
    color: Colors.text,
    textAlign: "center",
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  headlineHighlight: {
    color: Colors.primary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 16,
  },
});
