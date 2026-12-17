import type { Request, Response, NextFunction } from 'express';
import { submitLead } from '../services/lead.service.js';

export async function createLeadController(req: Request, res: Response, next: NextFunction) {
  try {
    const leadId = await submitLead(req.body ?? {});
    res.status(201).json({ leadId, message: 'Your request is saved and the email has been sent.' });
  } catch (error) { next(error); }
}
