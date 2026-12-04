// components/permissions/PermissionsHeader.tsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

interface PermissionsHeaderProps {
  title?: string;
  onBack?: () => void;
  onMore?: () => void;
}

export default function PermissionsHeader({
  title = "Configuración de Permisos",
  onBack,
  onMore,
}: PermissionsHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <TouchableOpacity onPress={onBack} style={styles.iconButton} hitSlop={8}>
          <MaterialIcons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
      </View>
      <TouchableOpacity onPress={onMore} style={styles.iconButton} hitSlop={8}>
        <MaterialIcons name="more-vert" size={24} color={Colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingTop: 30,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    flexShrink: 1,
  },
  iconButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: Fonts.semibold,
    color: Colors.primary,
    flexShrink: 1,
  },
});
