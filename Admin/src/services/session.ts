import { TOKEN_STORAGE_KEY } from '@/constants/config';

// sessionStorage: el token se borra al cerrar el navegador (más seguro para un panel de admin)
export const session = {
  getToken: () => sessionStorage.getItem(TOKEN_STORAGE_KEY),
  setToken: (token: string) => sessionStorage.setItem(TOKEN_STORAGE_KEY, token),
  clear: () => sessionStorage.removeItem(TOKEN_STORAGE_KEY),
};
