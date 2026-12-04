import { Router } from 'express';
import {
  getStops,
  createStop,
  getStopById,
  updateStop,
  deleteStop
} from '../controllers/stops.controller.js';
import { checkAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Lectura pública (app móvil). Escritura solo para administradores.
router.get('/', getStops);
router.post('/', checkAdmin, createStop);
router.get('/:id', getStopById);
router.put('/:id', checkAdmin, updateStop);
router.delete('/:id', checkAdmin, deleteStop);

export default router;
