import { Router } from 'express';
import { createLeadController } from '../controllers/lead.controller.js';

const router = Router();
router.post('/', createLeadController);
export default router;
