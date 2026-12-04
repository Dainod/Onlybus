import { Router } from 'express';
import {
  getRoutes,
  createRoute,
  getRouteById,
  updateRoute,
  deleteRoute,
  addStopToRoute,
  removeStopFromRoute,
  getRouteDetails
} from '../controllers/routes.controller.js';
import { checkAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Lectura pública (app móvil). Escritura solo para administradores.
router.get('/', getRoutes);
router.post('/', checkAdmin, createRoute);
router.get('/:id', getRouteById);
router.put('/:id', checkAdmin, updateRoute);
router.delete('/:id', checkAdmin, deleteRoute);
router.post('/:id/stops', checkAdmin, addStopToRoute);
router.delete('/:id/stops/:stopId', checkAdmin, removeStopFromRoute);
router.get('/:id/details', getRouteDetails);

export default router;
