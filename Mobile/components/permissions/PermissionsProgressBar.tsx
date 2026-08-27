// components/permissions/PermissionsProgressBar.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";

interface PermissionsProgressBarProps {
  progress?: number; // 0 a 1
}

export default function PermissionsProgressBar({ progress = 0.66 }: PermissionsProgressBarProps) {
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${Math.min(Math.max(progress, 0), 1) * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    height: 6,
    borderRadius: 999,
    backgroundColor: Colors.border,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: Colors.primaryContainer,
  },
});
