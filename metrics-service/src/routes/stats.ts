import { Router, Request, Response, NextFunction } from 'express';
import pool from '../db/pool';
import { statsLimiter } from '../middleware/rateLimiter';

const router = Router();

router.get('/', statsLimiter, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { experimentId } = req.query;
    if (!experimentId || typeof experimentId !== 'string') {
      res.status(400).json({ error: 'experimentId query parameter is required' });
      return;
    }

    const result = await pool.query(
      `SELECT
         variant,
         event_type,
         COUNT(*) as count,
         COUNT(DISTINCT visitor_id) as unique_visitors
       FROM events
       WHERE experiment_id = $1
       GROUP BY variant, event_type
       ORDER BY variant, event_type`,
      [experimentId]
    );

    const variantsMap: Record<string, { total_visitors: number; events: Record<string, number> }> = {};

    for (const row of result.rows) {
      if (!variantsMap[row.variant]) {
        variantsMap[row.variant] = { total_visitors: 0, events: {} };
      }
      variantsMap[row.variant].events[row.event_type] = parseInt(row.count, 10);
      if (row.event_type === 'page_view') {
        variantsMap[row.variant].total_visitors = parseInt(row.unique_visitors, 10);
      }
    }

    res.json({ experimentId, variants: variantsMap });
  } catch (err) {
    next(err);
  }
});

export default router;
