import request from 'supertest';
import express from 'express';

jest.mock('../../src/db/pool', () => ({
  __esModule: true,
  default: { query: jest.fn() },
}));
jest.mock('../../src/db/redis', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK'),
    del: jest.fn().mockResolvedValue(1),
    ping: jest.fn().mockResolvedValue('PONG'),
    call: jest.fn().mockResolvedValue(null),
    quit: jest.fn().mockResolvedValue('OK'),
  },
}));

import pool from '../../src/db/pool';
import redis from '../../src/db/redis';
import assignRouter from '../../src/routes/assign';

const app = express();
app.use('/assign', assignRouter);

const mockQuery = pool.query as jest.Mock;
const mockGet = redis.get as jest.Mock;
const mockSet = redis.set as jest.Mock;

const activeExperiment = {
  variants: [{ id: 'control', weight: 50 }, { id: 'treatment', weight: 50 }],
  is_active: true,
};
const inactiveExperiment = {
  variants: [{ id: 'control', weight: 50 }, { id: 'treatment', weight: 50 }],
  is_active: false,
};

describe('GET /assign', () => {
  beforeEach(() => jest.clearAllMocks());

  it('400 when visitorId is missing', async () => {
    const res = await request(app).get('/assign?experimentId=hero_test');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/visitorId/);
  });

  it('400 when experimentId is missing', async () => {
    const res = await request(app).get('/assign?visitorId=abc');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/experimentId/);
  });

  it('returns variant from Redis cache on cache hit — no DB call', async () => {
    mockGet.mockResolvedValueOnce(JSON.stringify(activeExperiment));

    const res = await request(app).get('/assign?visitorId=v1&experimentId=hero_test');
    expect(res.status).toBe(200);
    expect(['control', 'treatment']).toContain(res.body.variant);
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it('queries DB on cache miss and fires-and-forgets cache write', async () => {
    mockGet.mockResolvedValueOnce(null);
    mockSet.mockResolvedValueOnce('OK');
    mockQuery.mockResolvedValueOnce({ rows: [activeExperiment] });

    const res = await request(app).get('/assign?visitorId=v1&experimentId=hero_test');
    expect(res.status).toBe(200);
    expect(['control', 'treatment']).toContain(res.body.variant);
    expect(mockQuery).toHaveBeenCalledTimes(1);

    // Let the fire-and-forget set() promise resolve
    await new Promise((r) => setImmediate(r));
    expect(mockSet).toHaveBeenCalledWith('exp:hero_test', expect.any(String), 'EX', 300);
  });

  it('404 when experiment does not exist in DB', async () => {
    mockGet.mockResolvedValueOnce(null);
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).get('/assign?visitorId=v1&experimentId=no-such-exp');
    expect(res.status).toBe(404);
  });

  it('returns first variant for inactive experiments (no randomisation)', async () => {
    mockGet.mockResolvedValueOnce(JSON.stringify(inactiveExperiment));

    const res = await request(app).get('/assign?visitorId=v1&experimentId=hero_test');
    expect(res.status).toBe(200);
    expect(res.body.variant).toBe('control'); // always the first
  });

  it('falls through to DB when Redis throws (Redis outage is non-fatal)', async () => {
    mockGet.mockRejectedValueOnce(new Error('redis unavailable'));
    mockQuery.mockResolvedValueOnce({ rows: [activeExperiment] });

    const res = await request(app).get('/assign?visitorId=v1&experimentId=hero_test');
    expect(res.status).toBe(200);
    expect(['control', 'treatment']).toContain(res.body.variant);
    expect(mockQuery).toHaveBeenCalledTimes(1);
  });
});
