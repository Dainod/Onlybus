// components/onboarding/HeroCard.tsx
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

// Ajusta esta ruta según dónde termine viviendo este archivo
const busImage = require("../../assets/images/onboarding/BusOnly.png");

interface HeroCardProps {
  title?: string;
  subtitle?: string;
  liveTagLabel?: string;
  chipLabel?: string;
}

export default function HeroCard({
  title = "Tu ciudad, conectada",
  subtitle = "Llega a tu destino sin complicaciones y siempre a tiempo.",
  liveTagLabel = "EN TIEMPO REAL",
  chipLabel = "Bus puntual",
}: HeroCardProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image source={busImage} style={styles.image} resizeMode="cover" />
          <View style={styles.liveTag}>
            <View style={styles.liveDot} />
            <Text style={styles.liveTagText}>{liveTagLabel}</Text>
          </View>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardSubtitle}>{subtitle}</Text>
        </View>
      </View>

      <View style={styles.floatingChip}>
        <MaterialIcons name="check-circle" size={18} color={Colors.secondary} />
        <Text style={styles.floatingChipText}>{chipLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 40,
    alignItems: "center",
  },
  card: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(223,227,232,0.5)",
    padding: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.12,
    shadowRadius: 30,
    elevation: 6,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  liveTag: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.surface,
  },
  liveTagText: {
    color: Colors.surface,
    fontSize: 10,
    fontFamily: Fonts.semibold,
    letterSpacing: 0.5,
  },
  cardBody: {
    padding: 16,
    gap: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: Fonts.semibold,
    color: Colors.text,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  floatingChip: {
    position: "absolute",
    top: -16,
    right: -8,
    backgroundColor: Colors.secondaryContainer,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    transform: [{ rotate: "3deg" }],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  floatingChipText: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    color: Colors.secondary,
  },
});
