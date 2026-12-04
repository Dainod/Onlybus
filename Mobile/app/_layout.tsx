import "../global.css";
import { useEffect, useState } from "react";
import { View, Platform } from "react-native";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import * as NavigationBar from "expo-navigation-bar";
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext";
import { FontAssets } from "@/constants/fonts";
import { AnimatedSplash } from "@/components/brand/AnimatedSplash";

const isAndroid = Platform.OS === "android";

if (isAndroid) {
  NavigationBar.setBackgroundColorAsync("#000000");
}

// Mantener el splash nativo hasta que carguen fuentes y tema
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppShell() {
  const { ready } = useTheme();
  // El splash animado se muestra una sola vez por arranque de la app
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
      {showIntro ? <AnimatedSplash onFinish={() => setShowIntro(false)} /> : null}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FontAssets);

  // Si fallan las fuentes, seguimos con la del sistema en vez de bloquear la app
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
