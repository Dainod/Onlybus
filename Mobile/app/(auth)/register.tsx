// app/(auth)/register.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import api from "../../services/api";
import AuthHeader from "../../components/auth/AuthHeader";
import AuthTextField from "../../components/auth/AuthTextField";
import AuthPrimaryButton from "../../components/auth/AuthPrimaryButton";
import AuthTermsText from "../../components/auth/AuthTermsText";
import AuthFooterLink from "../../components/auth/AuthFooterLink";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

export default function RegisterScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

 

// ...

const handleRegister = async () => {
  if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
    alert("Completa todos los campos");
    return;
  }

  if (password !== confirmPassword) {
    alert("Las contraseñas no coinciden");
    return;
  }

  try {
    const { data } = await api.post("/auth/register", {
      name: fullName,
      email,
      password,
    });

    console.log("Registro exitoso:", data);
    alert("Cuenta creada. Ahora puedes iniciar sesión.");

    router.push("/(auth)/login");
  } catch (error: any) {
    console.log(error.response?.data || error);
    alert(
      error.response?.data?.error ||
      "No se pudo crear la cuenta"
    );
  }
};
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <AuthHeader onHelpPress={() => {}} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.title}>Crea tu cuenta</Text>
              <Text style={styles.subtitle}>Únete a OnlyBus y viaja sin preocupaciones.</Text>
            </View>

            <AuthTextField
              label="Nombre Completo"
              icon="person"
              placeholder="Ej. Daiver Duran"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
            <AuthTextField
              label="Correo Electrónico"
              icon="mail"
              placeholder="usuario@ejemplo.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <AuthTextField
              label="Contraseña"
              icon="lock"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <AuthTextField
              label="Confirmar Contraseña"
              icon="lock-clock"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />

            <View style={styles.submitWrapper}>
              <AuthPrimaryButton label="Registrarse" onPress={handleRegister} />
            </View>

            <AuthTermsText
              onTermsPress={() => Linking.openURL("https://maturini.com/terminos")}
              onPrivacyPress={() => Linking.openURL("https://maturini.com/privacidad")}
            />
          </View>

          <AuthFooterLink
            question="¿Ya tienes cuenta?"
            actionLabel="Iniciar Sesión"
            onPress={() => router.push("/(auth)/login")}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
    paddingTop: 0.5,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 3,
  },
  cardHeader: {
    marginBottom: 24,
  },
  title: {
    textAlign: "center",
    fontSize: 26,
    fontFamily: Fonts.bold,
    color: Colors.text,
    letterSpacing: -0.5,
    marginBottom: 35,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  submitWrapper: {
    marginTop: 8,
  },
});
