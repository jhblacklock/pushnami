import { simulateVisitor } from './simulator';

const AB_SERVICE_URL = process.env.AB_SERVICE_URL ?? 'http://localhost:3003';
const METRICS_SERVICE_URL = process.env.METRICS_SERVICE_URL ?? 'http://localhost:3002';
const WAVE_SIZE = parseInt(process.env.WAVE_SIZE ?? '5', 10);
const WAVE_INTERVAL_MS = parseInt(process.env.WAVE_INTERVAL_MS ?? '3000', 10);
const LOG_EVENTS = process.env.LOG_EVENTS === 'true';
const EXPERIMENT_ID = 'hero_test';

async function runWave(): Promise<void> {
  const visitors = Array.from({ length: WAVE_SIZE }, () =>
    simulateVisitor(AB_SERVICE_URL, METRICS_SERVICE_URL, EXPERIMENT_ID, LOG_EVENTS),
  );
  const results = await Promise.allSettled(visitors);
  const failed = results.filter((r) => r.status === 'rejected').length;
  if (failed > 0) {
    console.warn(`Wave complete: ${WAVE_SIZE - failed}/${WAVE_SIZE} succeeded`);
  }
}

console.log(
  `Simulation service starting — experiment=${EXPERIMENT_ID} wave_size=${WAVE_SIZE} interval=${WAVE_INTERVAL_MS}ms`,
);

// Fire immediately, then on interval
runWave().catch(console.error);
setInterval(() => runWave().catch(console.error), WAVE_INTERVAL_MS);
