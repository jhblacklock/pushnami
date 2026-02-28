import { Router, Request, Response } from 'express';
import pool from '../db/pool';
import redis from '../db/redis';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const [pgResult, redisResult] = await Promise.allSettled([
    pool.query('SELECT 1'),
    redis.ping(),
  ]);

  const pg = pgResult.status === 'fulfilled' ? 'ok' : 'error';
  const cache = redisResult.status === 'fulfilled' ? 'ok' : 'error';
  const status = pg === 'ok' && cache === 'ok' ? 'ok' : 'error';

  res.status(status === 'ok' ? 200 : 503).json({ status, pg, cache });
});

export default router;
