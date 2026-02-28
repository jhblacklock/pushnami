const AB_SERVICE_URL = process.env.AB_TEST_SERVICE_URL ?? 'http://localhost:3003';

export interface AssignmentResult {
  variant: string;
}

export interface FeatureToggle {
  key: string;
  value: unknown;
  description: string;
}

export async function getVariantAssignment(
  visitorId: string,
  experimentId: string,
): Promise<string> {
  try {
    const res = await fetch(
      `${AB_SERVICE_URL}/assign?visitorId=${encodeURIComponent(visitorId)}&experimentId=${encodeURIComponent(experimentId)}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return 'control';
    const data: AssignmentResult = await res.json();
    return data.variant;
  } catch {
    return 'control';
  }
}

export async function getFeatureToggles(): Promise<Record<string, unknown>> {
  try {
    const res = await fetch(`${AB_SERVICE_URL}/feature-toggles`, { cache: 'no-store' });
    if (!res.ok) return {};
    const toggles: FeatureToggle[] = await res.json();
    return Object.fromEntries(toggles.map((t) => [t.key, t.value]));
  } catch {
    return {};
  }
}
