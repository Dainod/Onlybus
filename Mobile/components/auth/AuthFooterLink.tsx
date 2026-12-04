// components/auth/AuthFooterLink.tsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

interface AuthFooterLinkProps {
  question?: string;
  actionLabel?: string;
  onPress?: () => void;
}

export default function AuthFooterLink({
  question = "¿No tienes una cuenta?",
  actionLabel = "Crear Cuenta",
  onPress,
}: AuthFooterLinkProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.question}>
        {question}{" "}
        <Text style={styles.action} onPress={onPress}>
          {actionLabel}
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    alignItems: "center",
  },
  question: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  action: {
    color: Colors.primary,
    fontFamily: Fonts.bold,
  },
});
