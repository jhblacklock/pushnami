/**
 * E2E: Assignment + cache invalidation
 * Requires: docker compose up --build
 * Uses the seeded hero_test experiment.
 */

const AB_URL = process.env.AB_URL ?? 'http://localhost:3003';

describe('GET /assign', () => {
  it('returns a valid variant for a known experiment', async () => {
    const res = await fetch(`${AB_URL}/assign?visitorId=e2e-visitor-1&experimentId=hero_test`);
    expect(res.status).toBe(200);
    const body = await res.json() as { variant: string };
    expect(['control', 'treatment']).toContain(body.variant);
  });

  it('is deterministic — same visitor always gets same variant', async () => {
    const url = `${AB_URL}/assign?visitorId=e2e-sticky-visitor&experimentId=hero_test`;
    const [r1, r2, r3] = await Promise.all([fetch(url), fetch(url), fetch(url)]);
    const [b1, b2, b3] = await Promise.all([r1.json(), r2.json(), r3.json()]) as { variant: string }[];
    expect(b1.variant).toBe(b2.variant);
    expect(b2.variant).toBe(b3.variant);
  });

  it('404 for a non-existent experiment', async () => {
    const res = await fetch(`${AB_URL}/assign?visitorId=e2e-v1&experimentId=does-not-exist`);
    expect(res.status).toBe(404);
  });

  it('400 when visitorId is omitted', async () => {
    const res = await fetch(`${AB_URL}/assign?experimentId=hero_test`);
    expect(res.status).toBe(400);
  });

  describe('cache invalidation on experiment update', () => {
    const visitor = 'e2e-cache-test-visitor';
    const experimentId = 'hero_test';

    it('warm-up: assigns a variant (populates cache)', async () => {
      const res = await fetch(`${AB_URL}/assign?visitorId=${visitor}&experimentId=${experimentId}`);
      expect(res.status).toBe(200);
    });

    it('deactivating experiment causes all visitors to receive the control variant', async () => {
      // Deactivate experiment — this must also invalidate the Redis cache
      const patch = await fetch(`${AB_URL}/experiments/${experimentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: false }),
      });
      expect(patch.status).toBe(200);

      // Short wait for cache invalidation to propagate
      await new Promise((r) => setTimeout(r, 100));

      const res = await fetch(`${AB_URL}/assign?visitorId=${visitor}&experimentId=${experimentId}`);
      expect(res.status).toBe(200);
      const body = await res.json() as { variant: string };
      expect(body.variant).toBe('control'); // inactive → always first variant
    });

    afterAll(async () => {
      // Restore experiment to active so other tests aren't affected
      await fetch(`${AB_URL}/experiments/${experimentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: true }),
      });
    });
  });
});
