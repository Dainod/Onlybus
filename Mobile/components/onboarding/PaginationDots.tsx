// components/onboarding/PaginationDots.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";

interface PaginationDotsProps {
  total?: number;
  activeIndex?: number;
}

export default function PaginationDots({ total = 3, activeIndex = 0 }: PaginationDotsProps) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.outline,
  },
  dotActive: {
    backgroundColor: Colors.primary,
  },
});
