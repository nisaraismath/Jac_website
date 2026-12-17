import { Router } from 'express';
import { resendWebhookController } from '../controllers/webhook.controller.js';

const router = Router();
router.post('/resend', resendWebhookController);
export default router;
