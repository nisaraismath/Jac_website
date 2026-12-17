import { Router } from 'express';
import { getLeadActivitiesController, getLeadsController } from '../controllers/dashboard.controller.js';
import { requireDashboardKey } from '../middleware/dashboardAuth.js';

const router = Router();
router.use(requireDashboardKey);
router.get('/leads', getLeadsController);
router.get('/leads/:id/activities', getLeadActivitiesController);
export default router;
