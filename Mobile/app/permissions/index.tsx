// app/permissions/index.tsx
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  AppState,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";

import PermissionsHeader from "../../components/permissions/PermissionsHeader";
import PermissionsBanner from "../../components/permissions/PermissionsBanner";
import PermissionCard from "../../components/permissions/PermissionCard";
import FinishButton from "../../components/permissions/FinishButton";
import PermissionsProgressBar from "../../components/permissions/PermissionsProgressBar";
import { Colors } from "@/constants/colors";
import {
  PermissionResult,
  checkLocation,
  checkNotifications,
  checkStorage,
  requestLocation,
  requestNotifications,
  requestStorage,
} from "@/services/permissions";
import { setOnboardingDone } from "@/services/storage";
import { getToken, loadSession } from "@/services/session";
import { Fonts } from "../../constants/fonts";

type SaveState = "idle" | "saving" | "saved";
type PermissionKey = "gps" | "notifications" | "storage";

const REQUEST: Record<PermissionKey, () => Promise<PermissionResult>> = {
  gps: requestLocation,
  notifications: requestNotifications,
  storage: requestStorage,
};

const NAMES: Record<PermissionKey, string> = {
  gps: "Ubicación GPS",
  notifications: "Notificaciones",
  storage: "Almacenamiento",
};

export default function PermissionsScreen() {
  const router = useRouter();

  const [status, setStatus] = useState<Record<PermissionKey, PermissionResult>>({
    gps: "denied",
    notifications: "denied",
    storage: "denied",
  });
  const [saveState, setSaveState] = useState<SaveState>("idle");

  // Lee el estado real de los permisos en el sistema
  const refreshStatus = useCallback(async () => {
    try {
      const [gps, notifications, storage] = await Promise.all([
        checkLocation(),
        checkNotifications(),
        checkStorage(),
      ]);
      // Un "blocked" previo se mantiene hasta que el sistema diga "granted"
      setStatus((prev) => ({
        gps: gps === "granted" ? gps : prev.gps === "blocked" ? "blocked" : gps,
        notifications:
          notifications === "granted" ? notifications : prev.notifications === "blocked" ? "blocked" : notifications,
        storage: storage === "granted" ? storage : prev.storage === "blocked" ? "blocked" : storage,
      }));
    } catch (e) {
      console.log("Error leyendo permisos:", e);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
    // Al volver desde Ajustes del sistema, re-leer los permisos
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refreshStatus();
    });
    return () => sub.remove();
  }, [refreshStatus]);

  const openSettings = () => Linking.openSettings();

  const handleToggle = async (key: PermissionKey, enable: boolean) => {
    if (!enable) {
      // Android no permite que una app se quite permisos a sí misma
      if (status[key] === "granted") {
        Alert.alert(
          `Desactivar ${NAMES[key]}`,
          "Para quitar este permiso tienes que hacerlo desde los ajustes del sistema.",
          [
            { text: "Cancelar", style: "cancel" },
            { text: "Abrir ajustes", onPress: openSettings },
          ]
        );
      }
      return;
    }

    if (status[key] === "blocked") {
      Alert.alert(
        `${NAMES[key]} bloqueado`,
        "Denegaste este permiso anteriormente. Actívalo desde los ajustes del sistema.",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Abrir ajustes", onPress: openSettings },
        ]
      );
      return;
    }

    try {
      const result = await REQUEST[key]();
      setStatus((prev) => ({ ...prev, [key]: result }));
      if (result === "denied" && key !== "notifications") {
        Alert.alert(
          "Permiso necesario",
          `${NAMES[key]} es obligatorio para usar OnlyBus.`
        );
      }
    } catch (e) {
      console.log(`Error pidiendo ${key}:`, e);
      Alert.alert("Error", "No se pudo solicitar el permiso. Intenta de nuevo.");
    }
  };

  const requiredGranted = status.gps === "granted" && status.storage === "granted";
  const grantedCount = Object.values(status).filter((s) => s === "granted").length;

  const handleFinish = async () => {
    if (!requiredGranted) return;
    setSaveState("saving");
    await setOnboardingDone();
    await loadSession();
    setSaveState("saved");
    setTimeout(() => {
      // Si ya hay sesión guardada, ir directo al mapa
      router.replace(getToken() ? "/(tabs)" : "/(auth)/login");
    }, 600);
  };

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/onboarding");
  };

  const handleMore = () => {
    Alert.alert("Opciones", undefined, [
      { text: "Abrir ajustes del sistema", onPress: openSettings },
      {
        text: "¿Por qué pedimos permisos?",
        onPress: () =>
          Alert.alert(
            "Permisos de OnlyBus",
            "• Ubicación GPS (obligatorio): mostrarte en el mapa y los buses cercanos.\n\n" +
              "• Almacenamiento (obligatorio): guardar tu sesión, favoritos y datos locales.\n\n" +
              "• Notificaciones (opcional): avisarte de retrasos y alertas de tus rutas."
          ),
      },
      { text: "Cerrar", style: "cancel" },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />

      <PermissionsHeader onBack={handleBack} onMore={handleMore} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroText}>
          <Text style={styles.heading}>Permisos del Sistema</Text>
          <Text style={styles.subheading}>
            Para garantizar el seguimiento en tiempo real y la gestión eficiente de la
            flota, active los siguientes permisos.
          </Text>
        </View>

        <PermissionsBanner />

        <View style={styles.cardsList}>
          <PermissionCard
            icon="location-on"
            title="Ubicación GPS"
            description="Necesario para el rastreo en vivo de las unidades y optimización de rutas."
            value={status.gps === "granted"}
            onValueChange={(v) => handleToggle("gps", v)}
            required
            blocked={status.gps === "blocked"}
            onOpenSettings={openSettings}
          />
          <PermissionCard
            icon="notifications-active"
            title="Notificaciones"
            description="Reciba alertas críticas sobre incidencias, retrasos y estado del sistema."
            value={status.notifications === "granted"}
            onValueChange={(v) => handleToggle("notifications", v)}
            blocked={status.notifications === "blocked"}
            onOpenSettings={openSettings}
          />
          <PermissionCard
            icon="folder-open"
            title="Almacenamiento"
            description="Permite guardar logs de operación y reportes de rendimiento localmente."
            value={status.storage === "granted"}
            onValueChange={(v) => handleToggle("storage", v)}
            required
            blocked={status.storage === "blocked"}
            onOpenSettings={openSettings}
          />
        </View>

        <View style={styles.actionSection}>
          {!requiredGranted ? (
            <Text style={styles.hint}>
              Activa Ubicación GPS y Almacenamiento para continuar
            </Text>
          ) : null}
          <FinishButton state={saveState} disabled={!requiredGranted} onPress={handleFinish} />
          <Text style={styles.versionLabel}>ONLYBUS SYSTEM Version Daiver.BETA</Text>
        </View>
      </ScrollView>

      <View style={styles.progressWrapper}>
        <PermissionsProgressBar progress={0.33 + (grantedCount / 3) * 0.67} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    gap: 24,
  },
  heroText: {
    gap: 8,
  },
  heading: {
    fontSize: 24,
    fontFamily: Fonts.bold,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  subheading: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  cardsList: {
    gap: 16,
  },
  actionSection: {
    marginTop: 16,
    alignItems: "center",
  },
  hint: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 12,
  },
  versionLabel: {
    marginTop: 16,
    fontSize: 11,
    fontFamily: Fonts.semibold,
    color: Colors.outline,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  progressWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
