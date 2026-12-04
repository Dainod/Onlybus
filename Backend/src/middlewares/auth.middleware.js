import jwt from 'jsonwebtoken';
import prisma from '../db/prisma.js';
import { ROLES, ROLE_NAMES } from '../constants/roles.js';

// Lee y verifica el token del header "Authorization: Bearer <token>".
// Devuelve el payload decodificado o null si falta, es falso o expiró.
const decodeToken = (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split(' ')[1];

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

export const checkAuth = (req, res, next) => {

  // Si no hay token o no tiene el formato correcto, bloquear la petición
  if (!req.headers.authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Acceso denegado. No se proporcionó un token válido.' });
  }

  // jwt.verify falló: token falsificado, mal formado o expirado
  const decoded = decodeToken(req);
  if (!decoded) {
    return res.status(403).json({ error: 'Token inválido o expirado.' });
  }

  // Inyectar los datos del usuario en req.user para que los controladores los usen
  // Así no hay que pedirle el ID al cliente, se lee directo del token
  req.user = {
    id: decoded.id,
    role_id: decoded.role_id
  };

  // Solo los Pasajeros pueden acceder a estas rutas
  if (decoded.role_id !== ROLES.PASSENGER) {
    return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de Pasajero.' });
  }

  // Token válido y rol correcto → continuar al controlador
  next();
};

// ==========================================
// SOLO ADMINISTRADORES
// ==========================================
// Además de validar el token, consulta la BD en cada petición:
// si el usuario fue desactivado o perdió el rol de admin, el token deja de servir
// aunque todavía no haya expirado.
export const checkAdmin = async (req, res, next) => {
  const decoded = decodeToken(req);

  if (!decoded) {
    return res.status(401).json({ error: 'Acceso denegado. Token inválido o expirado.' });
  }

  try {
    const user = await prisma.users.findUnique({
      where: { id: decoded.id },
      include: { roles: true }
    });

    const isAdmin = user
      && user.is_active
      && user.role_id === ROLES.ADMIN
      && user.roles?.name === ROLE_NAMES.ADMIN;

    if (!isAdmin) {
      return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de Administrador.' });
    }

    req.user = {
      id: user.id,
      role_id: user.role_id,
      name: user.name,
      email: user.email
    };

    next();
  } catch (error) {
    console.error('[checkAdmin]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
