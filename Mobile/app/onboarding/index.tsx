// app/onboarding/index.tsx
import React from "react";
import { View, StyleSheet, SafeAreaView, StatusBar } from "react-native";
import { useRouter } from "expo-router";

import Header from "../../components/onboarding/Header";
import HeroCard from "../../components/onboarding/HeroCard";
import WelcomeSection from "../../components/onboarding/WelcomeSection";
import StartButton from "../../components/onboarding/StartButton";
import PermissionsProgressBar from "../../components/permissions/PermissionsProgressBar";
import { Colors } from "@/constants/colors";

export default function OnboardingScreen1() {
  const router = useRouter();

  const handleNext = () => {
    router.push("/permissions");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <Header />

      <View style={styles.main}>
        <HeroCard />

        <View style={styles.textSection}>
          <WelcomeSection />
          <StartButton onPress={handleNext} />
        </View>
      </View>

      <View style={styles.progressWrapper}>
        <PermissionsProgressBar progress={0.33} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  main: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  textSection: {
    marginBottom: 32,
    gap: 24,
  },
  progressWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
