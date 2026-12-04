// components/permissions/PermissionCard.tsx
import React from "react";
import { View, Text, Switch, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

interface PermissionCardProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  required?: boolean;
  blocked?: boolean; // denegado con "no volver a preguntar"
  onOpenSettings?: () => void;
}

export default function PermissionCard({
  icon,
  title,
  description,
  value,
  onValueChange,
  required,
  blocked,
  onOpenSettings,
}: PermissionCardProps) {
  return (
    <View style={[styles.card, value && styles.cardGranted]}>
      <View style={[styles.iconWrapper, value && styles.iconGranted]}>
        <MaterialIcons name={icon} size={24} color={value ? Colors.secondary : Colors.primary} />
      </View>
      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {required ? <Text style={styles.required}>Obligatorio</Text> : null}
          </View>
          <Switch
            value={value}
            onValueChange={onValueChange}
            trackColor={{ false: Colors.border, true: Colors.primary }}
            thumbColor="#ffffff"
          />
        </View>
        <Text style={styles.description}>{description}</Text>
        {blocked && !value ? (
          <TouchableOpacity onPress={onOpenSettings} style={styles.blockedRow} hitSlop={6}>
            <MaterialIcons name="settings" size={14} color="#D93025" />
            <Text style={styles.blockedText}>Permiso bloqueado · Abrir ajustes</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  cardGranted: {
    borderColor: "rgba(0,110,44,0.35)",
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "rgba(23,99,224,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconGranted: {
    backgroundColor: "rgba(0,110,44,0.12)",
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  titleRow: {
    flexShrink: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  required: {
    alignSelf: "flex-start",
    fontSize: 10,
    fontFamily: Fonts.bold,
    color: Colors.primary,
    backgroundColor: "rgba(23,99,224,0.10)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    overflow: "hidden",
  },
  description: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  blockedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  blockedText: {
    fontSize: 12,
    fontFamily: Fonts.semibold,
    color: "#D93025",
  },
});
