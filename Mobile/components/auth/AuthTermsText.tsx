// components/auth/AuthTermsText.tsx
import React from "react";
import { Text, StyleSheet } from "react-native";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

interface AuthTermsTextProps {
  onTermsPress?: () => void;
  onPrivacyPress?: () => void;
}

export default function AuthTermsText({ onTermsPress, onPrivacyPress }: AuthTermsTextProps) {
  return (
    <Text style={styles.text}>
      Al registrarte, aceptas nuestros{" "}
      <Text style={styles.link} onPress={onTermsPress}>
        Términos de Servicio
      </Text>{" "}
      y{" "}
      <Text style={styles.link} onPress={onPrivacyPress}>
        Política de Privacidad
      </Text>
      .
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    marginTop: 24,
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 16,
  },
  link: {
    color: Colors.primary,
    fontFamily: Fonts.semibold,
  },
});
