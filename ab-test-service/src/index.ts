import express, { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import healthRouter from './routes/health';
import assignRouter from './routes/assign';
import experimentsRouter from './routes/experiments';
import togglesRouter from './routes/toggles';

const app = express();
const PORT = process.env.PORT ?? 3003;

const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

app.use(globalLimiter);
app.use(express.json({ limit: '10kb' }));

app.use('/health', healthRouter);
app.use('/assign', assignRouter);
app.use('/experiments', experimentsRouter);
app.use('/feature-toggles', togglesRouter);

// Central error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`A/B Test service listening on port ${PORT}`);
});

export default app;
