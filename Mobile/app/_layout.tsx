import "../global.css"; // O la ruta correcta a tu global.css
import { Slot } from "expo-router";

export default function RootLayout() {
  return <Slot />;
}