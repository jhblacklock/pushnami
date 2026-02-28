import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import express from 'express';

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
import statsRouter from '../../src/routes/stats';

const app = express();
app.use(express.json());
app.use('/stats', statsRouter);

const mockQuery = pool.query as jest.Mock;

describe('GET /stats', () => {
  beforeEach(() => jest.clearAllMocks());

  it('400 when experimentId query param is missing', async () => {
    const res = await request(app).get('/stats');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/experimentId/);
  });

  it('returns empty variants map when no events recorded', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).get('/stats?experimentId=hero_test');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ experimentId: 'hero_test', variants: {} });
  });

  it('aggregates event counts and unique visitors per variant', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        { variant: 'control', event_type: 'page_view', count: '120', unique_visitors: '100' },
        { variant: 'control', event_type: 'signup', count: '30', unique_visitors: '28' },
        { variant: 'treatment', event_type: 'page_view', count: '115', unique_visitors: '95' },
        { variant: 'treatment', event_type: 'signup', count: '45', unique_visitors: '42' },
      ],
    });

    const res = await request(app).get('/stats?experimentId=hero_test');
    expect(res.status).toBe(200);

    const { variants } = res.body;
    expect(variants.control.events.page_view).toBe(120);
    expect(variants.control.events.signup).toBe(30);
    expect(variants.control.total_visitors).toBe(100);

    expect(variants.treatment.events.page_view).toBe(115);
    expect(variants.treatment.events.signup).toBe(45);
    expect(variants.treatment.total_visitors).toBe(95);
  });

  it('total_visitors is 0 for variants with no page_view event', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        { variant: 'control', event_type: 'signup', count: '5', unique_visitors: '5' },
      ],
    });

    const res = await request(app).get('/stats?experimentId=hero_test');
    expect(res.status).toBe(200);
    expect(res.body.variants.control.total_visitors).toBe(0);
    expect(res.body.variants.control.events.signup).toBe(5);
  });
});
