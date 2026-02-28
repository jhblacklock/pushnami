import { randomUUID } from 'crypto';

const CONVERSION_RATES: Record<string, { click: number; signup: number }> = {
  control:     { click: 0.30, signup: 0.05 },
  treatment:   { click: 0.45, signup: 0.12 },
  treatment_b: { click: 0.38, signup: 0.09 },
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelay(): Promise<void> {
  return delay(500 + Math.random() * 1500);
}

function roll(probability: number): boolean {
  return Math.random() < probability;
}

async function postEvent(
  metricsUrl: string,
  visitorId: string,
  experimentId: string,
  variant: string,
  eventType: string,
  logEvents: boolean,
): Promise<void> {
  const body = JSON.stringify({ visitorId, experimentId, variant, eventType });
  const res = await fetch(`${metricsUrl}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
  if (!res.ok) {
    throw new Error(`POST /events failed: ${res.status}`);
  }
  if (logEvents) {
    console.log(`[${new Date().toISOString()}] ${eventType.padEnd(10)} variant=${variant.padEnd(12)} visitor=${visitorId.slice(0, 8)}`);
  }
}

export async function simulateVisitor(
  abServiceUrl: string,
  metricsUrl: string,
  experimentId: string,
  logEvents: boolean,
): Promise<void> {
  const visitorId = randomUUID();

  // 1. Assign variant
  const assignRes = await fetch(
    `${abServiceUrl}/assign?visitorId=${visitorId}&experimentId=${experimentId}`,
  );
  if (!assignRes.ok) {
    throw new Error(`GET /assign failed: ${assignRes.status}`);
  }
  const { variant } = (await assignRes.json()) as { variant: string };

  const rates = CONVERSION_RATES[variant] ?? CONVERSION_RATES['control'];

  // 2. Page view
  await postEvent(metricsUrl, visitorId, experimentId, variant, 'page_view', logEvents);

  // 3. Maybe click
  await randomDelay();
  if (!roll(rates.click)) return;
  await postEvent(metricsUrl, visitorId, experimentId, variant, 'click', logEvents);

  // 4. Maybe signup (only if clicked)
  await randomDelay();
  if (!roll(rates.signup)) return;
  await postEvent(metricsUrl, visitorId, experimentId, variant, 'signup', logEvents);
}
