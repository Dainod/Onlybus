// components/auth/AuthDivider.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";

interface AuthDividerProps {
  label?: string;
}

export default function AuthDivider({ label = "o continúa con" }: AuthDividerProps) {
  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <Text style={styles.label}>{label}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  label: {
    marginHorizontal: 16,
    fontSize: 11,
    fontWeight: "600",
    color: Colors.outline,
  },
});
