// services/permissions.ts
// Consulta y solicitud de permisos reales del sistema.
import { PermissionsAndroid, Platform } from 'react-native';
import * as Location from 'expo-location';
import { testLocalStorage } from './storage';

export type PermissionResult = 'granted' | 'denied' | 'blocked';
// blocked = el usuario marcó "no volver a preguntar"; solo se activa desde Ajustes

const androidVersion = Platform.OS === 'android' ? Number(Platform.Version) : 0;

// ---------- GPS ----------
export async function checkLocation(): Promise<PermissionResult> {
  const { status, canAskAgain } = await Location.getForegroundPermissionsAsync();
  if (status === 'granted') return 'granted';
  return canAskAgain ? 'denied' : 'blocked';
}

export async function requestLocation(): Promise<PermissionResult> {
  const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
  if (status === 'granted') return 'granted';
  return canAskAgain ? 'denied' : 'blocked';
}

// ---------- Notificaciones ----------
// Android 13+ (API 33) requiere POST_NOTIFICATIONS; antes se conceden solas.
export async function checkNotifications(): Promise<PermissionResult> {
  if (Platform.OS !== 'android' || androidVersion < 33) return 'granted';
  const ok = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  return ok ? 'granted' : 'denied';
}

export async function requestNotifications(): Promise<PermissionResult> {
  if (Platform.OS !== 'android' || androidVersion < 33) return 'granted';
  const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  return mapAndroidResult(res);
}

// ---------- Almacenamiento ----------
// Android 13+ eliminó el permiso general de almacenamiento (el sistema lo
// rechaza siempre). Ahí basta con verificar que la app puede guardar datos
// locales. En Android 12 o menos sí se pide READ/WRITE_EXTERNAL_STORAGE.
const needsStoragePermission = Platform.OS === 'android' && androidVersion < 33;

export async function checkStorage(): Promise<PermissionResult> {
  if (needsStoragePermission) {
    const [read, write] = await Promise.all([
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE),
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE),
    ]);
    if (!read || !write) return 'denied';
  }
  return (await testLocalStorage()) ? 'granted' : 'denied';
}

export async function requestStorage(): Promise<PermissionResult> {
  if (needsStoragePermission) {
    const res = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
    ]);
    const values = Object.values(res);
    if (values.some((v) => v === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN)) return 'blocked';
    if (values.some((v) => v !== PermissionsAndroid.RESULTS.GRANTED)) return 'denied';
  }
  return (await testLocalStorage()) ? 'granted' : 'denied';
}

function mapAndroidResult(res: string): PermissionResult {
  if (res === PermissionsAndroid.RESULTS.GRANTED) return 'granted';
  if (res === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) return 'blocked';
  return 'denied';
}
