// components/onboarding/StartButton.tsx
import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

interface StartButtonProps {
  label?: string;
  onPress?: () => void;
}

export default function StartButton({ label = "Empezar", onPress }: StartButtonProps) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.buttonText}>{label}</Text>
      <MaterialIcons name="arrow-forward" size={20} color={Colors.surface} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 4,
  },
  buttonText: {
    color: Colors.surface,
    fontSize: 18,
    fontFamily: Fonts.semibold,
  },
});