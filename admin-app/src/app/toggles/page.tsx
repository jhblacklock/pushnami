import ToggleControl from '@/components/ToggleControl';
import { Card, CardContent } from '@/components/ui/card';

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
      <div className="mb-8">
        <h1 className="mb-1 text-balance text-3xl font-bold text-gray-900">Feature Toggles</h1>
        <p className="text-sm text-gray-500">
          Control landing page features in real time. Changes take effect on next page load.
        </p>
      </div>

      {toggles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No feature toggles found. Check that the A/B Test Service is running.
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {toggles.map((toggle) => (
            <ToggleControl key={toggle.key} toggle={toggle} />
          ))}
        </div>
      )}
    </div>
  );
}
