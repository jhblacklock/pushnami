import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import pool from '../db/pool';
import { validate } from '../middleware/validate';
import { eventsLimiter } from '../middleware/rateLimiter';
import eventBus from '../lib/eventBus';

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
       RETURNING id, created_at`,
      [visitorId, experimentId, variant, eventType, JSON.stringify(eventData), pageUrl ?? null]
    );
    const row = result.rows[0];
    eventBus.emit('event', { id: String(row.id), ...req.body, createdAt: row.created_at });
    res.status(201).json({ id: row.id.toString() });
  } catch (err) {
    next(err);
  }
});

router.get('/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const send = (data: unknown) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  eventBus.on('event', send);

  const heartbeat = setInterval(() => res.write(':heartbeat\n\n'), 30_000);

  req.on('close', () => {
    eventBus.off('event', send);
    clearInterval(heartbeat);
  });
});

export default router;
