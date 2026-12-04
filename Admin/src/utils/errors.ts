import { isAxiosError } from 'axios';

export const getErrorMessage = (error: unknown, fallback = 'Ocurrió un error inesperado.') => {
  if (isAxiosError(error)) {
    return error.response?.data?.error ?? (error.response ? fallback : 'No se pudo conectar con el servidor.');
  }
  return error instanceof Error ? error.message : fallback;
};
