// constants/colors.ts
// Paleta de marca OnlyBus (propuesta de logo v1)
//   Azul ruta #1763E0 · Noche #0B1530 · Farol #FFC531 · Neblina #F4F7FC
export const Brand = {
  blue: "#1763E0",   // Azul ruta
  night: "#0B1530",  // Noche
  lamp: "#FFC531",   // Farol
  mist: "#F4F7FC",   // Neblina
  slate: "#4A5878",  // texto secundario
  haze: "#C9D3EA",   // bordes suaves
};

// Colores del tema claro. Las pantallas de bienvenida, permisos y login
// usan esta paleta fija; las pestañas usan useTheme() (claro/oscuro).
export const Colors = {
  primary: Brand.blue,
  primaryContainer: Brand.blue,

  secondary: "#0F8A4B",
  secondaryContainer: "#86F898",

  accent: Brand.lamp,

  background: Brand.mist,

  surface: "#FFFFFF",

  text: Brand.night,

  textSecondary: Brand.slate,

  border: "#E1E7F2",

  outline: Brand.haze,

  // Estados (los usan el panel de administración y los gráficos)
  success: "#16A34A",
  warning: "#F59E0B",
  danger: "#DC2626",
};
