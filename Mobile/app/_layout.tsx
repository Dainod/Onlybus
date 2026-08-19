import "../global.css";
import { Stack } from "expo-router";

import * as NavigationBar from "expo-navigation-bar";
import { Platform } from "react-native";

const isAndroid = Platform.OS === "android";

if (isAndroid) {
  NavigationBar.setBackgroundColorAsync("#000000");
  
}

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}

