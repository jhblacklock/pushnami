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
import experimentsRouter from '../../src/routes/experiments';

const app = express();
app.use(express.json());
app.use('/experiments', experimentsRouter);

const mockQuery = pool.query as jest.Mock;
const mockDel = redis.del as jest.Mock;

const sampleRow = {
  id: 'hero_test',
  name: 'Hero Test',
  description: null,
  is_active: true,
  variants: [{ id: 'control', weight: 50 }, { id: 'treatment', weight: 50 }],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

describe('Experiments routes', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /experiments', () => {
    it('returns experiment list', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [sampleRow] });
      const res = await request(app).get('/experiments');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([sampleRow]);
    });
  });

  describe('POST /experiments', () => {
    const validPayload = {
      id: 'new_exp',
      name: 'New Experiment',
      variants: [{ id: 'a', weight: 50 }, { id: 'b', weight: 50 }],
    };

    it('201 on valid create', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [{ ...sampleRow, id: 'new_exp' }] });
      const res = await request(app).post('/experiments').send(validPayload);
      expect(res.status).toBe(201);
    });

    it('400 when variants are missing', async () => {
      const res = await request(app).post('/experiments').send({ id: 'x', name: 'X' });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation failed');
    });

    it('400 when only one variant is provided (minimum is two)', async () => {
      const res = await request(app).post('/experiments').send({
        id: 'x',
        name: 'X',
        variants: [{ id: 'only', weight: 100 }],
      });
      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /experiments/:id', () => {
    it('updates experiment and invalidates Redis cache', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [{ ...sampleRow, is_active: false }] });
      mockDel.mockResolvedValueOnce(1);

      const res = await request(app)
        .patch('/experiments/hero_test')
        .send({ is_active: false });

      expect(res.status).toBe(200);
      expect(res.body.is_active).toBe(false);
      // del is fire-and-forget — flush microtasks
      await new Promise((r) => setImmediate(r));
      expect(mockDel).toHaveBeenCalledWith('exp:hero_test');
    });

    it('404 when experiment does not exist', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });
      const res = await request(app)
        .patch('/experiments/ghost')
        .send({ is_active: false });
      expect(res.status).toBe(404);
    });

    it('400 when body has no recognised fields', async () => {
      const res = await request(app).patch('/experiments/hero_test').send({});
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('No fields to update');
    });
  });
});
