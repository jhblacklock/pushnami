import ToggleControl from '@/components/ToggleControl';

export const dynamic = 'force-dynamic';

const AB_SERVICE_URL = process.env.AB_TEST_SERVICE_URL ?? 'http://localhost:3003';

interface FeatureToggle {
  key: string;
  value: unknown;
  description: string;
  updated_at: string;
}

async function fetchToggles(): Promise<FeatureToggle[]> {
  try {
    const res = await fetch(`${AB_SERVICE_URL}/feature-toggles`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function TogglesPage() {
  const toggles = await fetchToggles();

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
          Feature Toggles
        </h1>
        <p style={{ color: '#6b7280', margin: 0 }}>
          Control landing page features in real time. Changes take effect on next page load.
        </p>
      </div>

      {toggles.length === 0 ? (
        <div style={{
          background: '#fff', borderRadius: 12, padding: 48,
          textAlign: 'center', color: '#6b7280', border: '1px solid #e5e7eb',
        }}>
          No feature toggles found. Check that the A/B Test Service is running.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {toggles.map((toggle) => (
            <ToggleControl key={toggle.key} toggle={toggle} />
          ))}
        </div>
      )}
    </div>
  );
}
