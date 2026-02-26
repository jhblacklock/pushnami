import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import pool from '../db/pool';
import { validate } from '../middleware/validate';
import { eventsLimiter } from '../middleware/rateLimiter';

const router = Router();

const EventSchema = z.object({
  visitorId: z.string().min(1).max(36),
  experimentId: z.string().min(1).max(100),
  variant: z.string().min(1).max(50),
  eventType: z.string().min(1).max(100),
  eventData: z.record(z.unknown()).optional().default({}),
  pageUrl: z.string().url().max(500).optional(),
});

router.post('/', eventsLimiter, validate(EventSchema), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { visitorId, experimentId, variant, eventType, eventData, pageUrl } = req.body;
    const result = await pool.query(
      `INSERT INTO events (visitor_id, experiment_id, variant, event_type, event_data, page_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [visitorId, experimentId, variant, eventType, JSON.stringify(eventData), pageUrl ?? null]
    );
    res.status(201).json({ id: result.rows[0].id.toString() });
  } catch (err) {
    next(err);
  }
});

export default router;
