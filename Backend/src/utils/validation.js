export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (email) => email?.trim().toLowerCase();

export const isValidEmail = (email) => typeof email === 'string' && email.length <= 100 && EMAIL_REGEX.test(email);

// Devuelve el mensaje de error o null si la contraseña cumple la política
export const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
    return `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'La contraseña debe combinar letras y números.';
  }
  return null;
};

export const validateName = (name) => {
  const trimmed = name?.trim();
  if (!trimmed) return 'El nombre es obligatorio.';
  if (trimmed.length > 100) return 'El nombre no puede superar 100 caracteres.';
  return null;
};
