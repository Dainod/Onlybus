import { Router } from 'express';
import { createFeedback } from '../controllers/feedback.controller.js';

const router = Router();

// Público: se puede enviar con o sin sesión (si hay token, se asocia al usuario)
router.post('/', createFeedback);

export default router;
