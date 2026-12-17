import type { Request, Response, NextFunction } from 'express';
import { handleResendWebhook } from '../services/resendWebhook.service.js';

export async function resendWebhookController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!Buffer.isBuffer(req.body)) { res.status(400).send('Expected a raw webhook request body.'); return; }
    const result = await handleResendWebhook(req.body, req.headers);
    res.status(200).json(result);
  } catch (error) { next(error); }
}
