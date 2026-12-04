import bcrypt from 'bcryptjs';
import prisma from '../db/prisma.js';
import { logAudit } from '../utils/audit.js';
import { isValidEmail, normalizeEmail, validateName, validatePassword } from '../utils/validation.js';

const PROFILE_SELECT = {
  id: true,
  name: true,
  email: true,
  role_id: true,
  created_at: true,
  roles: { select: { name: true } }
};

// ==========================================
// PERFIL DEL ADMIN AUTENTICADO
// ==========================================
// GET /api/admin/me — el Dashboard lo usa para validar la sesión contra la BD
export const getMe = async (req, res) => {
  try {
    const user = await prisma.users.findUnique({ where: { id: req.user.id }, select: PROFILE_SELECT });
    return res.status(200).json({ ok: true, data: user });
  } catch (error) {
    console.error('[getMe]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// PUT /api/admin/me — editar nombre y correo propios
export const updateMe = async (req, res) => {
  const name = req.body.name?.trim();
  const email = normalizeEmail(req.body.email);

  const nameError = validateName(name);
  if (nameError) return res.status(400).json({ error: nameError });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'El correo electrónico no es válido.' });

  try {
    const user = await prisma.users.update({
      where: { id: req.user.id },
      data: { name, email },
      select: PROFILE_SELECT
    });

    await logAudit(req, { table: 'users', recordId: user.id, action: 'UPDATE', description: `Perfil propio actualizado (${email}).` });
    return res.status(200).json({ ok: true, message: 'Perfil actualizado.', data: user });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ese correo ya está en uso por otra cuenta.' });
    }
    console.error('[updateMe]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

// PUT /api/admin/me/password — cambiar la contraseña propia (exige la actual)
export const changeMyPassword = async (req, res) => {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    return res.status(400).json({ error: 'La contraseña actual y la nueva son obligatorias.' });
  }

  const passwordError = validatePassword(new_password);
  if (passwordError) return res.status(400).json({ error: passwordError });

  try {
    const user = await prisma.users.findUnique({ where: { id: req.user.id } });

    const isCurrentValid = await bcrypt.compare(current_password, user.password);
    if (!isCurrentValid) {
      return res.status(400).json({ error: 'La contraseña actual no es correcta.' });
    }

    if (await bcrypt.compare(new_password, user.password)) {
      return res.status(400).json({ error: 'La nueva contraseña debe ser distinta de la actual.' });
    }

    const hashed = await bcrypt.hash(new_password, await bcrypt.genSalt(10));
    await prisma.users.update({ where: { id: user.id }, data: { password: hashed } });

    await logAudit(req, { table: 'users', recordId: user.id, action: 'UPDATE', description: 'Contraseña propia cambiada.' });
    return res.status(200).json({ ok: true, message: 'Contraseña actualizada.' });
  } catch (error) {
    console.error('[changeMyPassword]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
