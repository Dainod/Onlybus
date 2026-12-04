// components/permissions/PermissionsBanner.tsx
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { Colors } from "@/constants/colors"; // Usando alias
import { Fonts } from "../../constants/fonts";

interface PermissionsBannerProps {
  imageSource?: any;
  eyebrow?: string;
  title?: string;
}

// Ruta absoluta limpia con alias @
const bannerimg = require("@/assets/images/permissions/banner.png");

export default function PermissionsBanner({
  imageSource = bannerimg,
  eyebrow = "ESTADO DE SEGURIDAD",
  title = "Configuración Requerida",
}: PermissionsBannerProps) {
  return (
    <View style={styles.banner}>
      <Image source={imageSource} style={styles.image} resizeMode="cover" />
      <View style={styles.overlay} />
      <View style={styles.textContainer}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: "100%",
    height: 160,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.primaryContainer,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    opacity: 0.8,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.primaryContainer,
    opacity: 0.35,
  },
  textContainer: {
    position: "absolute",
    left: 24,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  eyebrow: {
    color: "#ffffff",
    fontSize: 12,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: {
    color: "#ffffff",
    fontSize: 20,
    fontFamily: Fonts.bold,
  },
});