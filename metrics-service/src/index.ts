import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import pool from './db/pool';
import redis from './db/redis';
import healthRouter from './routes/health';
import eventsRouter from './routes/events';
import statsRouter from './routes/stats';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT ?? 3002;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? 'http://localhost:3000';

app.use(cors({
  origin: ALLOWED_ORIGIN,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json({ limit: '10kb' }));

app.use('/health', healthRouter);
app.use('/events', eventsRouter);
app.use('/stats', statsRouter);

// Central error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => {
  console.log(`Metrics service listening on port ${PORT}`);
});

const shutdown = () => {
  server.close(() => {
    Promise.all([pool.end(), redis.quit()])
      .catch(console.error)
      .finally(() => process.exit(0));
  });

  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

export default app;
