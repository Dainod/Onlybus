// URL del backend.
// - En la nube: se define EXPO_PUBLIC_API_URL en Mobile/.env.local
//   (por ejemplo https://onlybus-api.onrender.com) y se vuelve a generar el APK.
// - En desarrollo local: si no está definida, se usa la IP del PC en la red Wi-Fi.
export const SERVER_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://192.168.1.7:3000";

// IPs usadas antes en desarrollo:
// 172.20.10.2
// 192.168.1.10 casa
// 192.168.137.16
