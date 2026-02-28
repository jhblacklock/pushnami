import DashboardClient from '@/components/DashboardClient';

const AB_SERVICE_URL = process.env.AB_TEST_SERVICE_URL ?? 'http://localhost:3003';
const METRICS_SERVICE_URL = process.env.METRICS_SERVICE_URL ?? 'http://localhost:3002';

interface Experiment {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  variants: { id: string; weight: number }[];
  created_at: string;
}

interface FeatureToggle {
  key: string;
  description: string;
  is_enabled: boolean;
}

interface StatsResponse {
  experimentId: string;
  variants: Record<string, { total_visitors: number; events: Record<string, number> }>;
}

async function fetchExperiments(): Promise<Experiment[]> {
  try {
    const res = await fetch(`${AB_SERVICE_URL}/experiments`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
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

async function fetchStats(experimentId: string): Promise<StatsResponse | null> {
  try {
    const res = await fetch(`${METRICS_SERVICE_URL}/stats?experimentId=${experimentId}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const [experiments, toggles] = await Promise.all([fetchExperiments(), fetchToggles()]);
  const statsResults = await Promise.all(experiments.map((e) => fetchStats(e.id)));
  const initialStats = Object.fromEntries(experiments.map((e, i) => [e.id, statsResults[i]]));

  return (
    <div>
      <div className="mb-6">
        <h1 className="mb-1 text-balance text-3xl font-bold text-gray-900">
          Experiments Dashboard
        </h1>
        <p className="text-sm text-gray-500">
          Variant performance updates every 5 s. Winner requires &gt;100 visitors and &gt;5% lift vs
          control.
        </p>
      </div>

      <DashboardClient experiments={experiments} toggles={toggles} initialStats={initialStats} />
    </div>
  );
}
