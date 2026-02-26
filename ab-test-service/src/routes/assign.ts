import { Router, Request, Response, NextFunction } from 'express';
import pool from '../db/pool';
import { assignVariant } from '../lib/assignment';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { visitorId, experimentId } = req.query;

    if (!visitorId || typeof visitorId !== 'string') {
      res.status(400).json({ error: 'visitorId query parameter is required' });
      return;
    }
    if (!experimentId || typeof experimentId !== 'string') {
      res.status(400).json({ error: 'experimentId query parameter is required' });
      return;
    }

    const result = await pool.query(
      'SELECT variants, is_active FROM experiments WHERE id = $1',
      [experimentId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Experiment not found' });
      return;
    }

    const experiment = result.rows[0];
    if (!experiment.is_active) {
      res.json({ variant: experiment.variants[0].id });
      return;
    }

    const variant = assignVariant(visitorId, experimentId, experiment.variants);
    res.json({ variant });
  } catch (err) {
    next(err);
  }
});

export default router;
