/**
 * E2E: Event ingestion + stats aggregation
 * Requires: docker compose up --build
 */

const AB_URL = process.env.AB_URL ?? 'http://localhost:3003';
const METRICS_URL = process.env.METRICS_URL ?? 'http://localhost:3002';

// Unique experiment id per test run to avoid cross-run interference
const experimentId = `e2e_events_${Date.now()}`;

async function postEvent(overrides: Record<string, unknown> = {}) {
  return fetch(`${METRICS_URL}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      visitorId: 'e2e-visitor-events',
      experimentId,
      variant: 'control',
      eventType: 'page_view',
      ...overrides,
    }),
  });
}

describe('Events + Stats', () => {
  it('POST /events returns 201 with a string id', async () => {
    const res = await postEvent();
    expect(res.status).toBe(201);
    const body = await res.json() as { id: string };
    expect(typeof body.id).toBe('string');
  });

  it('POST /events returns 400 for missing required fields', async () => {
    const res = await fetch(`${METRICS_URL}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: 'v1' }), // missing experimentId, variant, eventType
    });
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe('Validation failed');
  });

  it('POST /events returns 400 for an invalid page URL', async () => {
    const res = await postEvent({ pageUrl: 'not-a-url' });
    expect(res.status).toBe(400);
  });

  describe('GET /stats reflects posted events', () => {
    beforeAll(async () => {
      // Post two page_views and one signup for control, one page_view for treatment
      await postEvent({ eventType: 'page_view', visitorId: 'e2e-u1' });
      await postEvent({ eventType: 'page_view', visitorId: 'e2e-u2' });
      await postEvent({ eventType: 'signup',    visitorId: 'e2e-u1' });
      await postEvent({ eventType: 'page_view', visitorId: 'e2e-u3', variant: 'treatment' });
    });

    it('GET /stats returns aggregated counts for both variants', async () => {
      const res = await fetch(`${METRICS_URL}/stats?experimentId=${experimentId}`);
      expect(res.status).toBe(200);

      const body = await res.json() as {
        experimentId: string;
        variants: Record<string, { total_visitors: number; events: Record<string, number> }>;
      };

      expect(body.experimentId).toBe(experimentId);

      const control = body.variants['control'];
      expect(control).toBeDefined();
      expect(control.events['page_view']).toBeGreaterThanOrEqual(2);
      expect(control.events['signup']).toBeGreaterThanOrEqual(1);
      expect(control.total_visitors).toBeGreaterThanOrEqual(2);

      const treatment = body.variants['treatment'];
      expect(treatment).toBeDefined();
      expect(treatment.events['page_view']).toBeGreaterThanOrEqual(1);
    });

    it('GET /stats 400 when experimentId is missing', async () => {
      const res = await fetch(`${METRICS_URL}/stats`);
      expect(res.status).toBe(400);
    });
  });
});
