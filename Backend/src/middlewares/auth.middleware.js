import jwt from 'jsonwebtoken';

export const checkAuth = (req, res, next) => {
  // 1. Leer el token que viene en los Headers de la petición
  const authHeader = req.headers.authorization;

  // El estándar en las APIs es enviar el token como: "Bearer CHORRO_DE_LETRAS_DEL_TOKEN"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Acceso denegado. No se proporcionó un token válido.' });
  }

  // 2. Extraer el token limpio (quitando la palabra 'Bearer ')
  const token = authHeader.split(' ')[1];

  try {
    // 3. Verificar si el token es real y no ha expirado
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'firma_secreta_onlybus_2026');

    // 4. Inyectar los datos del usuario en el objeto 'req' (request)
    // Así, cualquier controlador que vaya después sabrá exactamente quién hace la petición
    req.user = {
      id: decoded.id,
      role_id: decoded.role_id
    };

    // 5. ¡Todo en orden! Darle paso a la siguiente función (el controlador)
    next();

  } catch (error) {
    console.error('Error al verificar token:', error);
    return res.status(403).json({ error: 'Token inválido o expirado.' });
  }
};