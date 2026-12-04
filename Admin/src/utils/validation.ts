// Debe coincidir con Backend/src/utils/validation.js
export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email: string) => email.length <= 100 && EMAIL_REGEX.test(email.trim());

export const validatePassword = (password: string): string | null => {
  if (password.length < PASSWORD_MIN_LENGTH) return `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'La contraseña debe combinar letras y números.';
  return null;
};

export type PasswordCheck = { label: string; ok: boolean };

export const passwordChecks = (password: string): PasswordCheck[] => [
  { label: `Al menos ${PASSWORD_MIN_LENGTH} caracteres`, ok: password.length >= PASSWORD_MIN_LENGTH },
  { label: 'Contiene letras', ok: /[A-Za-z]/.test(password) },
  { label: 'Contiene números', ok: /\d/.test(password) },
  { label: 'Mayúsculas y minúsculas (recomendado)', ok: /[a-z]/.test(password) && /[A-Z]/.test(password) },
  { label: 'Un símbolo (recomendado)', ok: /[^A-Za-z0-9]/.test(password) },
];
