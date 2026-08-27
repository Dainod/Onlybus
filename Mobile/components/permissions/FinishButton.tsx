// components/permissions/FinishButton.tsx
import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";

type FinishButtonState = "idle" | "saving" | "saved";

interface FinishButtonProps {
  state?: FinishButtonState;
  onPress?: () => void;
}

const LABELS: Record<FinishButtonState, string> = {
  idle: "Finalizar Configuración",
  saving: "Guardando...",
  saved: "Configuración Guardada",
};

export default function FinishButton({ state = "idle", onPress }: FinishButtonProps) {
  const isSaved = state === "saved";
  const isSaving = state === "saving";

  return (
    <TouchableOpacity
      style={[styles.button, isSaved && styles.buttonSaved]}
      onPress={onPress}
      disabled={isSaving || isSaved}
      activeOpacity={0.85}
    >
      <Text style={styles.buttonText}>{LABELS[state]}</Text>
      {isSaving ? (
        <ActivityIndicator size="small" color="#ffffff" />
      ) : (
        <MaterialIcons
          name={isSaved ? "done-all" : "check-circle"}
          size={20}
          color="#ffffff"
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
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
