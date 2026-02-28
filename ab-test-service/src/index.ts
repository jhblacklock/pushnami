import express, { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import type { RedisReply } from 'rate-limit-redis';
import pool from './db/pool';
import redis from './db/redis';
import healthRouter from './routes/health';
import assignRouter from './routes/assign';
import experimentsRouter from './routes/experiments';
import togglesRouter from './routes/toggles';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT ?? 3003;

const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
  store: new RedisStore({
    sendCommand: (...args: string[]) =>
      redis.call(args[0], args.slice(1)) as Promise<RedisReply>,
    prefix: 'rl:global:',
  }),
});

app.use(globalLimiter);
app.use(express.json({ limit: '10kb' }));

app.use('/health', healthRouter);
app.use('/assign', assignRouter);
app.use('/experiments', experimentsRouter);
app.use('/feature-toggles', togglesRouter);

// Central error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => {
  console.log(`A/B Test service listening on port ${PORT}`);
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
