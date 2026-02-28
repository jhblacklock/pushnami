import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import express from 'express';

// Bypass the rate limiter so it doesn't interfere with route logic tests
jest.mock('../../src/middleware/rateLimiter', () => ({
  eventsLimiter: (_req: Request, _res: Response, next: NextFunction) => next(),
  statsLimiter: (_req: Request, _res: Response, next: NextFunction) => next(),
}));
jest.mock('../../src/db/pool', () => ({
  __esModule: true,
  default: { query: jest.fn() },
}));
jest.mock('../../src/db/redis', () => ({
  __esModule: true,
  default: {
    ping: jest.fn(),
    call: jest.fn(),
    quit: jest.fn(),
  },
}));

import pool from '../../src/db/pool';
import eventsRouter from '../../src/routes/events';

const app = express();
app.use(express.json());
app.use('/events', eventsRouter);

const mockQuery = pool.query as jest.Mock;

const validPayload = {
  visitorId: 'visitor-abc',
  experimentId: 'hero_test',
  variant: 'control',
  eventType: 'page_view',
  eventData: { source: 'organic' },
  pageUrl: 'http://example.com/landing',
};

describe('POST /events', () => {
  beforeEach(() => jest.clearAllMocks());

  it('201 with event id on valid payload', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: BigInt(42) }] });

    const res = await request(app).post('/events').send(validPayload);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id', '42');
  });

  it('201 without optional fields (eventData and pageUrl)', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: BigInt(1) }] });
    const { eventData: _ed, pageUrl: _pu, ...minimal } = validPayload;

    const res = await request(app).post('/events').send(minimal);
    expect(res.status).toBe(201);
  });

  it('400 when visitorId is missing', async () => {
    const { visitorId: _, ...payload } = validPayload;
    const res = await request(app).post('/events').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('400 when experimentId is missing', async () => {
    const { experimentId: _, ...payload } = validPayload;
    const res = await request(app).post('/events').send(payload);
    expect(res.status).toBe(400);
  });

  it('400 when eventType is missing', async () => {
    const { eventType: _, ...payload } = validPayload;
    const res = await request(app).post('/events').send(payload);
    expect(res.status).toBe(400);
  });

  it('400 when pageUrl is not a valid URL', async () => {
    const res = await request(app)
      .post('/events')
      .send({ ...validPayload, pageUrl: 'not-a-url' });
    expect(res.status).toBe(400);
  });

  it('400 when visitorId exceeds max length', async () => {
    const res = await request(app)
      .post('/events')
      .send({ ...validPayload, visitorId: 'x'.repeat(37) });
    expect(res.status).toBe(400);
  });
});
