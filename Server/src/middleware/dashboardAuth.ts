import { timingSafeEqual } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

export function requireDashboardKey(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.DASHBOARD_API_KEY;
  const suppliedBytes = Buffer.from(req.header('authorization')?.replace(/^Bearer\s+/i, '') ?? '');
  const expectedBytes = Buffer.from(expected ?? '');
  if (!expected || suppliedBytes.length !== expectedBytes.length || !timingSafeEqual(suppliedBytes, expectedBytes)) {
    res.status(401).json({ message: 'Enter a valid dashboard access key.' });
    return;
  }
  next();
}
