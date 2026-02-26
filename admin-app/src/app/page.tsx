import StatsDashboard from '@/components/StatsDashboard';
import ExperimentCard from '@/components/ExperimentCard';

export const dynamic = 'force-dynamic';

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

async function fetchStats(experimentId: string): Promise<StatsResponse | null> {
  try {
    const res = await fetch(`${METRICS_SERVICE_URL}/stats?experimentId=${experimentId}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const experiments = await fetchExperiments();
  const statsResults = await Promise.all(experiments.map((e) => fetchStats(e.id)));
  const statsMap = Object.fromEntries(
    experiments.map((e, i) => [e.id, statsResults[i]])
  );

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>
          Experiments Dashboard
        </h1>
        <p style={{ color: '#6b7280', margin: 0 }}>
          Monitor A/B test performance across all active experiments.
        </p>
      </div>

      {experiments.length === 0 ? (
        <div style={{
          background: '#fff', borderRadius: 12, padding: 48,
          textAlign: 'center', color: '#6b7280', border: '1px solid #e5e7eb',
        }}>
          No experiments found. Check that the A/B Test Service is running.
        </div>
      ) : (
        experiments.map((exp) => (
          <div key={exp.id} style={{ marginBottom: 32 }}>
            <ExperimentCard experiment={exp} />
            <StatsDashboard stats={statsMap[exp.id]} experimentId={exp.id} />
          </div>
        ))
      )}
    </div>
  );
}
