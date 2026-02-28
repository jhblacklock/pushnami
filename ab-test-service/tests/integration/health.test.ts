import request from 'supertest';
import express from 'express';

jest.mock('../../src/db/pool', () => ({
  __esModule: true,
  default: { query: jest.fn() },
}));
jest.mock('../../src/db/redis', () => ({
  __esModule: true,
  default: {
    ping: jest.fn().mockResolvedValue('PONG'),
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK'),
    del: jest.fn().mockResolvedValue(1),
    call: jest.fn().mockResolvedValue(null),
    quit: jest.fn().mockResolvedValue('OK'),
  },
}));

import pool from '../../src/db/pool';
import redis from '../../src/db/redis';
import healthRouter from '../../src/routes/health';

const app = express();
app.use('/health', healthRouter);

const mockQuery = pool.query as jest.Mock;
const mockPing = redis.ping as jest.Mock;

describe('GET /health', () => {
  beforeEach(() => jest.clearAllMocks());

  it('200 ok when both pg and redis are healthy', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    mockPing.mockResolvedValueOnce('PONG');

    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', pg: 'ok', cache: 'ok' });
  });

  it('503 with pg:error when postgres is down', async () => {
    mockQuery.mockRejectedValueOnce(new Error('connection refused'));
    mockPing.mockResolvedValueOnce('PONG');

    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'error', pg: 'error', cache: 'ok' });
  });

  it('503 with cache:error when redis is down', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    mockPing.mockRejectedValueOnce(new Error('ECONNREFUSED'));

    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'error', pg: 'ok', cache: 'error' });
  });

  it('503 with both errors when all dependencies are down', async () => {
    mockQuery.mockRejectedValueOnce(new Error('pg down'));
    mockPing.mockRejectedValueOnce(new Error('redis down'));

    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'error', pg: 'error', cache: 'error' });
  });
});
