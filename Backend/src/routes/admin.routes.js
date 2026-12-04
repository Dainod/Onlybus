import { Router } from 'express';
import {
  getStats,
  getBuses,
  createBus,
  updateBus,
  deleteBus,
  assignRoute,
  unassignRoute,
  getGpsDevices,
  createGpsDevice,
  updateGpsDevice,
  getUsers,
  createUser,
  resetUserPassword,
  getRoles,
  updateUser,
  getNotifications,
  createNotification,
  deleteNotification,
  getAuditLogs
} from '../controllers/admin.controller.js';
import { getMe, updateMe, changeMyPassword } from '../controllers/account.controller.js';
import { getAnalytics } from '../controllers/analytics.controller.js';
import { downloadReportPdf, emailReport, getReportSchedule } from '../controllers/reports.controller.js';
import { checkAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas de este módulo son exclusivas de administradores
router.use(checkAdmin);

router.get('/me', getMe);
router.put('/me', updateMe);
router.put('/me/password', changeMyPassword);
router.get('/stats', getStats);
router.get('/analytics', getAnalytics);

router.get('/buses', getBuses);
router.post('/buses', createBus);
router.put('/buses/:id', updateBus);
router.delete('/buses/:id', deleteBus);
router.post('/buses/:id/routes', assignRoute);
router.delete('/buses/:id/routes/:routeId', unassignRoute);

router.get('/gps-devices', getGpsDevices);
router.post('/gps-devices', createGpsDevice);
router.put('/gps-devices/:id', updateGpsDevice);

router.get('/users', getUsers);
router.post('/users', createUser);
router.patch('/users/:id', updateUser);
router.put('/users/:id/password', resetUserPassword);
router.get('/roles', getRoles);

router.get('/notifications', getNotifications);
router.post('/notifications', createNotification);
router.delete('/notifications/:id', deleteNotification);

router.get('/audit-logs', getAuditLogs);

router.get('/reports/pdf', downloadReportPdf);
router.post('/reports/email', emailReport);
router.get('/reports/schedule', getReportSchedule);

export default router;
