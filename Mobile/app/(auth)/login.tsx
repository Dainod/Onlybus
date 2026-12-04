import api from "../../services/api";
import { saveSession } from "../../services/session";
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
} from "react-native";
import { useRouter } from "expo-router";

import AuthHeader from "../../components/auth/AuthHeader";
import AuthHero from "../../components/auth/AuthHero";
import AuthTextField from "../../components/auth/AuthTextField";
import AuthPrimaryButton from "../../components/auth/AuthPrimaryButton";
import AuthDivider from "../../components/auth/AuthDivider";
import GoogleButton from "../../components/auth/GoogleButton";
import AuthFooterLink from "../../components/auth/AuthFooterLink";
import { Colors } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");


const handleLogin = async () => {
  if (!email.trim() || !password.trim()) {
    alert("Completa todos los campos");
    return;
  }

  try {
    const { data } = await api.post("/auth/login", {
      email,
      password,
    });

    console.log("Login exitoso:", data);

    await saveSession(data.token, data.user);

    alert(`Bienvenido ${data.user.name}`);

    router.replace("/(tabs)");

  } catch (error: any) {
    console.log(error.response?.data || error);

    alert(
      error.response?.data?.error ||
      "No se pudo iniciar sesión"
    );
  }
};

  const handleGoogleLogin = () => {
    // google 
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <AuthHeader />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <AuthHero />

          <View style={styles.card}>
            <AuthTextField
              label="Correo electrónico"
              icon="mail"
              placeholder="ejemplo@bus.com"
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

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>

            <View style={styles.actions}>
              <AuthPrimaryButton label="Iniciar Sesión" onPress={handleLogin} />
              <AuthDivider />
              <GoogleButton onPress={handleGoogleLogin} />
            </View>
          </View>

          <AuthFooterLink onPress={() => router.push("/(auth)/register")} />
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
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  forgotPassword: {
    alignItems: "flex-end",
    marginBottom: 8,
  },
  forgotPasswordText: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    color: Colors.primary,
  },
  actions: {
    marginTop: 8,
    gap: 12,
  },
});
