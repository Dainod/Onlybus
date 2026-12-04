import jwt from 'jsonwebtoken';
import prisma from '../db/prisma.js';

const CATEGORIES = ['error', 'sugerencia', 'rutas', 'diseno', 'otro'];

// Si viene un token válido se asocia el comentario al usuario; si no, queda anónimo.
function userIdFromRequest(req) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    return decoded.id ?? null;
  } catch {
    return null;
  }
}

// POST /api/feedback — Enviar un comentario desde la app
export const createFeedback = async (req, res) => {
  const { category, rating, message, app_version, device } = req.body ?? {};

  const text = typeof message === 'string' ? message.trim() : '';
  if (text.length < 3) {
    return res.status(400).json({ error: 'Escribe un comentario de al menos 3 caracteres.' });
  }
  if (text.length > 2000) {
    return res.status(400).json({ error: 'El comentario no puede superar los 2000 caracteres.' });
  }
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Categoría inválida.' });
  }
  const stars = rating == null ? null : Number(rating);
  if (stars !== null && !(Number.isInteger(stars) && stars >= 1 && stars <= 5)) {
    return res.status(400).json({ error: 'La calificación debe ser de 1 a 5.' });
  }

  try {
    const feedback = await prisma.feedback.create({
      data: {
        user_id: userIdFromRequest(req),
        category,
        rating: stars,
        message: text,
        app_version: typeof app_version === 'string' ? app_version.slice(0, 20) : null,
        device: typeof device === 'string' ? device.slice(0, 100) : null,
      },
      select: { id: true, created_at: true },
    });
    return res.status(201).json({ ok: true, message: '¡Gracias por tu comentario!', data: feedback });
  } catch (error) {
    console.error('[createFeedback]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
