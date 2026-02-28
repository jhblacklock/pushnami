import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import pool from '../db/pool';
import redis from '../db/redis';

const router = Router();

const UpdateToggleSchema = z.object({
  value: z.union([z.boolean(), z.string()]),
});

router.get('/', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM feature_toggles ORDER BY key');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.patch('/:key', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { value } = UpdateToggleSchema.parse(req.body);
    const result = await pool.query(
      `UPDATE feature_toggles
       SET value = $1, updated_at = NOW()
       WHERE key = $2
       RETURNING *`,
      [JSON.stringify(value), req.params.key]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Feature toggle not found' });
      return;
    }
    redis.del('toggle:' + req.params.key).catch(() => {});
    res.json(result.rows[0]);
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: err.errors });
      return;
    }
    next(err);
  }
});

export default router;
