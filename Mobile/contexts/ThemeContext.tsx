// contexts/ThemeContext.tsx
// Modo claro / oscuro / sistema. La preferencia se elige en Perfil y se guarda.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import * as SystemUI from "expo-system-ui";
import { Brand } from "@/constants/colors";
import { storage } from "@/services/storage";

export type ThemePreference = "system" | "light" | "dark";
export type ColorScheme = "light" | "dark";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string; // inputs, píldoras, fondos secundarios
  text: string;
  textSecondary: string;
  border: string;
  outline: string;
  primary: string;
  primarySoft: string; // fondo tintado de azul (íconos, seleccionados)
  onPrimary: string;
  accent: string; // Farol
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  favorite: string;
  shadow: string;
}

const light: ThemeColors = {
  background: Brand.mist,
  surface: "#FFFFFF",
  surfaceAlt: "#EDF1F8",
  text: Brand.night,
  textSecondary: Brand.slate,
  border: "#E1E7F2",
  outline: Brand.haze,
  primary: Brand.blue,
  primarySoft: "rgba(23,99,224,0.10)",
  onPrimary: "#FFFFFF",
  accent: Brand.lamp,
  success: "#0F8A4B",
  successSoft: "rgba(15,138,75,0.12)",
  danger: "#D93025",
  dangerSoft: "#FDECEA",
  favorite: "#E5484D",
  shadow: "#0B1530",
};

// Modo oscuro basado en "Noche" (#0B1530), con el azul aclarado para
// mantener buen contraste sobre fondo oscuro.
const dark: ThemeColors = {
  background: Brand.night,
  surface: "#131F3D",
  surfaceAlt: "#1B2A4F",
  text: "#F4F7FC",
  textSecondary: "#A3B0CF",
  border: "#22325A",
  outline: "#3A4B78",
  primary: "#5B95FF",
  primarySoft: "rgba(91,149,255,0.16)",
  onPrimary: "#FFFFFF",
  accent: Brand.lamp,
  success: "#3DD68C",
  successSoft: "rgba(61,214,140,0.14)",
  danger: "#FF6B5E",
  dangerSoft: "rgba(255,107,94,0.14)",
  favorite: "#FF6B70",
  shadow: "#000000",
};

export const Palettes: Record<ColorScheme, ThemeColors> = { light, dark };

interface ThemeContextValue {
  colors: ThemeColors;
  scheme: ColorScheme;
  isDark: boolean;
  ready: boolean; // ya se leyó la preferencia guardada
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
}

const STORAGE_KEY = "onlybus.theme";

const ThemeContext = createContext<ThemeContextValue>({
  colors: light,
  scheme: "light",
  isDark: false,
  ready: false,
  preference: "system",
  setPreference: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    storage
      .getItem(STORAGE_KEY)
      .then((v) => {
        if (v === "light" || v === "dark" || v === "system") setPreferenceState(v);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const setPreference = (p: ThemePreference) => {
    setPreferenceState(p);
    storage.setItem(STORAGE_KEY, p).catch(() => {});
  };

  const scheme: ColorScheme =
    preference === "system" ? (system === "dark" ? "dark" : "light") : preference;

  // Fondo de la ventana nativa (evita destellos blancos al navegar en oscuro)
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(Palettes[scheme].background).catch(() => {});
  }, [scheme]);

  const value = useMemo(
    () => ({
      colors: Palettes[scheme],
      scheme,
      isDark: scheme === "dark",
      ready,
      preference,
      setPreference,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scheme, preference, ready]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
