import express from 'express';
import cors from 'cors';

export function createMicroservice({ serviceName, mountPath, router }) {
  const app = express();
  app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ success: true, service: serviceName, status: 'UP' });
  });

  app.use(mountPath, router);

  app.use((err, _req, res, _next) => {
    console.error(`[${serviceName}]`, err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  });

  return app;
}
