// Deben coincidir con Backend/src/constants/roles.js
export const ROLES = {
  ADMIN: 1,
  PASSENGER: 2,
} as const;

export const ROLE_LABELS: Record<number, string> = {
  [ROLES.ADMIN]: 'Administrador',
  [ROLES.PASSENGER]: 'Pasajero',
};
