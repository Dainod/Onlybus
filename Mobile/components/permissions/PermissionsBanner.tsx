// components/permissions/PermissionsBanner.tsx
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";

interface PermissionsBannerProps {
  imageSource?: any;
  eyebrow?: string;
  title?: string;
}

// Reemplaza este placeholder por tu propio asset, ej:
// require("../../assets/images/permissions/fleet-banner.png")
const defaultImage = {
  uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuBQM7VpEP36u-WSLugZW-XoIRhYAEs4PjAoH77i-CYuNiE3pRqH_W7v6UTmo1ajV8Z-u6skcC6fJRq3Uq9pEIoEjoO5tGc4EHOB7-XG8Fk2jFxsAYbo3SyJr4RKouTDcUaSh7RWl5DSMHtNwFJ6KphvGvzLlIxi5T0xMgT2ZgLL7n8r24alvMT62rUIJaS1n-18eFLLPz6qm2B-mMt64JAKjYIfR4PZfnUzTCIvvbiH6LNRvGxHbbyCs_YSl_6DWVNP4aYPiJPPjD4L",
};

export default function PermissionsBanner({
  imageSource = defaultImage,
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
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
  },
});
