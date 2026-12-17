import type { Request, Response, NextFunction } from 'express';
import { listActivities, listDashboardLeads } from '../services/dashboard.service.js';
import { sequelize } from '../db.js';

export async function getLeadsController(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await listDashboardLeads()); } catch (error) { next(error); }
}

export async function getLeadActivitiesController(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id;
    if (typeof id !== 'string') {
      res.status(400).json({ message: 'Invalid lead id' });
      return;
    }
    res.json(await listActivities(id));
  } catch (error) { next(error); }
}

export async function healthController(_req: Request, res: Response) {
  try { await sequelize.authenticate(); res.json({ status: 'ok' }); }
  catch { res.status(503).json({ status: 'database_unavailable' }); }
}
