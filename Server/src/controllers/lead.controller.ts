import type { Request, Response, NextFunction } from 'express';
import { submitLead } from '../services/lead.service.js';

export async function createLeadController(req: Request, res: Response, next: NextFunction) {
  try {
    const idempotencyKey = req.header('Idempotency-Key') ?? '';
    const result = await submitLead(req.body ?? {}, idempotencyKey);
    res.status(result.duplicate ? 200 : 201).json({
      leadId: result.leadId,
      message: result.duplicate
        ? 'This request was already received. No duplicate lead or email was created.'
        : 'Your request is saved and the email has been sent.',
      duplicate: result.duplicate,
    });
  } catch (error) { next(error); }
}
