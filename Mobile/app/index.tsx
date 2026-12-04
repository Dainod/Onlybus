import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useSession } from "../services/session";
import { isOnboardingDone } from "../services/storage";
import { checkLocation, checkStorage } from "../services/permissions";
import { Colors } from "../constants/colors";

export default function Index() {
  const { loaded, isLoggedIn } = useSession();
  const [onboarding, setOnboarding] = useState<boolean | null>(null);
  const [permsOk, setPermsOk] = useState<boolean | null>(null);

  useEffect(() => {
    isOnboardingDone().then(setOnboarding);
    // Si el usuario quitó un permiso obligatorio desde Ajustes, lo volvemos a pedir
    Promise.all([checkLocation(), checkStorage()])
      .then(([gps, storage]) => setPermsOk(gps === "granted" && storage === "granted"))
      .catch(() => setPermsOk(false));
  }, []);

  // Esperar a leer sesión, onboarding y permisos antes de decidir
  if (!loaded || onboarding === null || permsOk === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // Primera vez → bienvenida + permisos
  if (!onboarding) return <Redirect href="/onboarding" />;
  // Ya vio la bienvenida pero falta un permiso obligatorio → solo permisos
  if (!permsOk) return <Redirect href="/permissions" />;
  // Con sesión → mapa; sin sesión → login
  return <Redirect href={isLoggedIn ? "/(tabs)" : "/(auth)/login"} />;
}
