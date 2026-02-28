/**
 * E2E: Health checks
 * Requires: docker compose up --build (both services must be running)
 */

const AB_URL = process.env.AB_URL ?? 'http://localhost:3003';
const METRICS_URL = process.env.METRICS_URL ?? 'http://localhost:3002';

describe('Deep health checks', () => {
  it('ab-test-service returns {status:ok, pg:ok, cache:ok}', async () => {
    const res = await fetch(`${AB_URL}/health`);
    expect(res.status).toBe(200);
    const body = await res.json() as Record<string, string>;
    expect(body).toEqual({ status: 'ok', pg: 'ok', cache: 'ok' });
  });

  it('metrics-service returns {status:ok, pg:ok, cache:ok}', async () => {
    const res = await fetch(`${METRICS_URL}/health`);
    expect(res.status).toBe(200);
    const body = await res.json() as Record<string, string>;
    expect(body).toEqual({ status: 'ok', pg: 'ok', cache: 'ok' });
  });
});
