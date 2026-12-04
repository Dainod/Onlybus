// services/storage.ts
// Envoltorio de AsyncStorage. Si el dev client se compiló sin el módulo
// nativo, cae a un almacenamiento en memoria (se pierde al cerrar la app).

interface KeyValueStorage {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, v: string) => Promise<void>;
  removeItem: (k: string) => Promise<void>;
}

const memory = new Map<string, string>();
const memoryStorage: KeyValueStorage = {
  getItem: async (k) => memory.get(k) ?? null,
  setItem: async (k, v) => void memory.set(k, v),
  removeItem: async (k) => void memory.delete(k),
};

let native: KeyValueStorage | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  native = require('@react-native-async-storage/async-storage').default;
} catch {
  console.warn('[storage] AsyncStorage no disponible, se usará memoria.');
}

export const isPersistentStorage = !!native;
export const storage: KeyValueStorage = native ?? memoryStorage;

// ---------- Onboarding ----------
const ONBOARDING_KEY = 'onlybus.onboardingDone';

export async function isOnboardingDone() {
  try {
    return (await storage.getItem(ONBOARDING_KEY)) === 'true';
  } catch {
    return false;
  }
}

export async function setOnboardingDone() {
  try {
    await storage.setItem(ONBOARDING_KEY, 'true');
  } catch (e) {
    console.warn('[storage] No se pudo guardar onboarding:', e);
  }
}

// Comprueba que la app puede escribir y leer datos locales
export async function testLocalStorage() {
  if (!native) return false;
  const key = 'onlybus.storageTest';
  const value = String(Date.now());
  try {
    await storage.setItem(key, value);
    const read = await storage.getItem(key);
    await storage.removeItem(key);
    return read === value;
  } catch {
    return false;
  }
}
