import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import type { RedisReply } from 'rate-limit-redis';
import redis from '../db/redis';

const sendCommand = (...args: string[]): Promise<RedisReply> =>
  redis.call(args[0], args.slice(1)) as Promise<RedisReply>;

export const eventsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
  store: new RedisStore({ sendCommand, prefix: 'rl:events:' }),
});

export const statsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
  store: new RedisStore({ sendCommand, prefix: 'rl:stats:' }),
});
