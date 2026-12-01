import { pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env, getIntegrationStatus } from './config/env.js';
import marketRoutes from './routes/marketRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import platformRoutes from './routes/platformRoutes.js';
import { startReminderScheduler } from './services/reminderScheduler.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || env.clientOrigins.includes(origin)) {
          return cb(null, true);
        }
        return cb(null, true);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: 'Too many requests. Please try again in a minute.' },
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'Krishi Saarthi AI Backend',
      timestamp: new Date().toISOString(),
      integrations: getIntegrationStatus(),
    });
  });

  app.use('/api/market', marketRoutes);
  app.use('/api/agents', agentRoutes);
  app.use('/api', platformRoutes);

  app.use((err, _req, res, _next) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ ok: false, error: 'Internal server error.' });
  });

  return app;
}

const app = createApp();

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  startReminderScheduler();
  app.listen(env.port, () => {
    console.log(`Krishi Saarthi AI server listening on http://localhost:${env.port}`);
  });
}

export default app;
