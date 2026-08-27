// app/onboarding/permissions/index.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";

import PermissionsHeader from "../../components/permissions/PermissionsHeader";
import PermissionsBanner from "../../components/permissions/PermissionsBanner";
import PermissionCard from "../../components/permissions/PermissionCard";
import FinishButton from "../../components/permissions/FinishButton";
import PermissionsProgressBar from "../../components/permissions/PermissionsProgressBar";
import { Colors } from "@/constants/colors";

type SaveState = "idle" | "saving" | "saved";

export default function PermissionsScreen() {
  const router = useRouter();

  const [gpsEnabled, setGpsEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [storageEnabled, setStorageEnabled] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const handleFinish = () => {
    setSaveState("saving");

    // Aquí es donde deberías pedir los permisos reales del sistema,
    // por ejemplo con expo-location para GPS y expo-notifications
    // para notificaciones, antes de marcar como "saved".
    setTimeout(() => {
      setSaveState("saved");
      setTimeout(() => {
        router.replace("/(auth)/login");
      }, 600);
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />

      <PermissionsHeader onBack={() => router.back()} />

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
            value={gpsEnabled}
            onValueChange={setGpsEnabled}
          />
          <PermissionCard
            icon="notifications-active"
            title="Notificaciones"
            description="Reciba alertas críticas sobre incidencias, retrasos y estado del sistema."
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
          />
          <PermissionCard
            icon="folder-open"
            title="Almacenamiento"
            description="Permite guardar logs de operación y reportes de rendimiento localmente."
            value={storageEnabled}
            onValueChange={setStorageEnabled}
          />
        </View>

        <View style={styles.actionSection}>
          <FinishButton state={saveState} onPress={handleFinish} />
          <Text style={styles.versionLabel}>ONLYBUS SYSTEM Version Daiver.BETA</Text>
        </View>
      </ScrollView>

      <View style={styles.progressWrapper}>
        <PermissionsProgressBar progress={0.66} />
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
    fontWeight: "700",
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
  versionLabel: {
    marginTop: 16,
    fontSize: 11,
    fontWeight: "600",
    color: Colors.outline,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  progressWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
