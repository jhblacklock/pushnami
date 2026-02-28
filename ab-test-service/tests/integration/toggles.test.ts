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
import togglesRouter from '../../src/routes/toggles';

const app = express();
app.use(express.json());
app.use('/feature-toggles', togglesRouter);

const mockQuery = pool.query as jest.Mock;
const mockDel = redis.del as jest.Mock;

const sampleToggle = {
  key: 'show_social_proof',
  value: true,
  description: 'Show testimonials below hero',
  updated_at: new Date().toISOString(),
};

describe('Feature toggles routes', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('GET /feature-toggles', () => {
    it('returns toggle list', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [sampleToggle] });
      const res = await request(app).get('/feature-toggles');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([sampleToggle]);
    });
  });

  describe('PATCH /feature-toggles/:key', () => {
    it('updates toggle and invalidates Redis cache', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [{ ...sampleToggle, value: false }] });
      mockDel.mockResolvedValueOnce(1);

      const res = await request(app)
        .patch('/feature-toggles/show_social_proof')
        .send({ value: false });

      expect(res.status).toBe(200);
      await new Promise((r) => setImmediate(r));
      expect(mockDel).toHaveBeenCalledWith('toggle:show_social_proof');
    });

    it('404 when toggle does not exist', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });
      const res = await request(app)
        .patch('/feature-toggles/no-such-toggle')
        .send({ value: true });
      expect(res.status).toBe(404);
    });

    it('400 when value is not a boolean or string', async () => {
      const res = await request(app)
        .patch('/feature-toggles/show_social_proof')
        .send({ value: { nested: 'object' } });
      expect(res.status).toBe(400);
    });

    it('accepts string values', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [{ ...sampleToggle, value: '"urgency"' }] });
      const res = await request(app)
        .patch('/feature-toggles/cta_button_variant')
        .send({ value: 'urgency' });
      expect(res.status).toBe(200);
    });
  });
});
