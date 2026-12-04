import { Router } from 'express';
import { assignBusToRoute } from '../controllers/buses.controller.js';
import { checkAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/assign', checkAdmin, assignBusToRoute);

export default router;
