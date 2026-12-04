// components/permissions/FinishButton.tsx
import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

type FinishButtonState = "idle" | "saving" | "saved";

interface FinishButtonProps {
  state?: FinishButtonState;
  disabled?: boolean;
  onPress?: () => void;
}

const LABELS: Record<FinishButtonState, string> = {
  idle: "Finalizar Configuración",
  saving: "Guardando...",
  saved: "Configuración Guardada",
};

export default function FinishButton({ state = "idle", disabled = false, onPress }: FinishButtonProps) {
  const isSaved = state === "saved";
  const isSaving = state === "saving";

  return (
    <TouchableOpacity
      style={[styles.button, isSaved && styles.buttonSaved, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled || isSaving || isSaved}
      activeOpacity={0.85}
      accessibilityState={{ disabled: disabled || isSaving || isSaved }}
    >
      <Text style={[styles.buttonText, disabled && styles.textDisabled]}>{LABELS[state]}</Text>
      {isSaving ? (
        <ActivityIndicator size="small" color="#ffffff" />
      ) : (
        <MaterialIcons
          name={isSaved ? "done-all" : disabled ? "lock" : "check-circle"}
          size={20}
          color={disabled ? Colors.textSecondary : "#ffffff"}
        />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 3,
  },
  buttonSaved: {
    backgroundColor: Colors.secondary,
  },
  buttonDisabled: {
    backgroundColor: Colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  textDisabled: {
    color: Colors.textSecondary,
  },
});
