// components/brand/Logo.tsx
// Logo OnlyBus: pin de ubicación con un bus adentro + wordmark "OnlyBus"
// ("Only" ligero, "Bus" extra grueso). Basado en la propuesta de logo v1.
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import { Brand } from "@/constants/colors";
import { Fonts } from "@/constants/fonts";

const PIN = "M50 4 C25 4 6 23 6 47 C6 78 50 116 50 116 C50 116 94 78 94 47 C94 23 75 4 50 4 Z";

interface MarkProps {
  size?: number; // alto en px
  pinColor?: string;
  busColor?: string; // carrocería
  showWheels?: boolean;
}

// Solo el símbolo (pin + bus)
export function LogoMark({
  size = 32,
  pinColor = Brand.blue,
  busColor = "#FFFFFF",
  showWheels = true,
}: MarkProps) {
  return (
    <Svg width={(size * 100) / 120} height={size} viewBox="0 0 100 120">
      <Path d={PIN} fill={pinColor} />
      <Rect x={29} y={23} width={42} height={40} rx={9} fill={busColor} />
      <Rect x={34} y={29} width={32} height={15} rx={3} fill={pinColor} />
      <Circle cx={38} cy={53} r={3.5} fill={Brand.lamp} />
      <Circle cx={62} cy={53} r={3.5} fill={Brand.lamp} />
      {showWheels ? (
        <>
          <Rect x={33} y={62} width={9} height={7} rx={2} fill={busColor} />
          <Rect x={58} y={62} width={9} height={7} rx={2} fill={busColor} />
        </>
      ) : null}
    </Svg>
  );
}

interface LogoProps {
  size?: number; // tamaño del texto
  variant?: "light" | "dark"; // light = sobre fondo claro, dark = sobre fondo oscuro
}

// Versión horizontal: símbolo + "OnlyBus"
export function Logo({ size = 22, variant = "light" }: LogoProps) {
  const onDark = variant === "dark";
  return (
    <View style={styles.row}>
      <LogoMark
        size={size * 1.25}
        pinColor={onDark ? "#FFFFFF" : Brand.blue}
        busColor={onDark ? Brand.night : "#FFFFFF"}
        showWheels={!onDark}
      />
      <Text style={[styles.word, { fontSize: size, color: onDark ? "#FFFFFF" : Brand.night }]}>
        <Text style={{ fontFamily: Fonts.light }}>Only</Text>
        <Text style={{ fontFamily: Fonts.extrabold, color: onDark ? Brand.lamp : Brand.blue }}>
          Bus
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  word: { letterSpacing: -0.4, includeFontPadding: false },
});
