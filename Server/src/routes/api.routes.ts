import { Router } from 'express';
import { healthController } from '../controllers/dashboard.controller.js';
import leadRoutes from './lead.routes.js';
import webhookRoutes from './webhook.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();
router.get('/health', healthController);
router.use('/leads', leadRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/dashboard', dashboardRoutes);
export default router;
