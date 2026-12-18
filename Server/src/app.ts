import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import apiRoutes from './routes/api.routes.js';
import { HttpError } from './errors/HttpError.js';
const app = express();
const allowedOrigins = new Set([
  'http://localhost:5173',
  'https://jac-website-eight.vercel.app',
  ...(process.env.CLIENT_ORIGIN ?? '').split(',').map((value) => value.trim()).filter(Boolean),
]);
app.use(cors({ origin: [...allowedOrigins] }));
// Capture the raw body before express.json so Resend signatures can be verified.
app.use('/api/webhooks/resend', express.raw({ type: 'application/json', limit: '1mb' }));
app.use(express.json({ limit: '32kb' }));
app.use('/api', apiRoutes);

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) { res.status(error.status).json({ message: error.message }); return; }
  console.error('API request failed:', error);
  res.status(500).json({ message: 'The request could not be completed. Please try again.' });
};
app.use(errorHandler);

export default app;
