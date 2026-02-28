'use client';
import { useEffect, useState } from 'react';
import ExperimentCard from './ExperimentCard';
import LiveEventFeed from './LiveEventFeed';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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

interface Props {
  experiments: Experiment[];
  toggles: FeatureToggle[];
  initialStats: Record<string, StatsResponse | null>;
}

export default function DashboardClient({ experiments, toggles, initialStats }: Props) {
  const [statsMap, setStatsMap] = useState<Record<string, StatsResponse | null>>(initialStats);

  // Narrow to primitive string so effect doesn't re-run on every render (rerender-dependencies)
  const experimentIds = experiments.map((e) => e.id).join(',');

  useEffect(() => {
    async function refresh() {
      const results = await Promise.allSettled(
        experiments.map((e) =>
          fetch(`/api/stats?experimentId=${encodeURIComponent(e.id)}`).then((r) => r.json()),
        ),
      );
      setStatsMap((prev) => {
        const next = { ...prev };
        experiments.forEach((e, i) => {
          const r = results[i];
          if (r.status === 'fulfilled' && r.value?.variants) {
            next[e.id] = r.value as StatsResponse;
          }
        });
        return next;
      });
    }

    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experimentIds]);

  return (
    <div className="grid items-start gap-6" style={{ gridTemplateColumns: 'minmax(0, 1fr) 360px' }}>
      {/* Experiment cards */}
      <div>
        {experiments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No experiments found. Check that the A/B Test Service is running.
            </CardContent>
          </Card>
        ) : (
          experiments.map((exp) => (
            <div key={exp.id} className="mb-6">
              <ExperimentCard experiment={exp} stats={statsMap[exp.id] ?? null} toggles={toggles} />
            </div>
          ))
        )}
      </div>

      {/* Live event feed — sticky sidebar */}
      <div className="sticky top-[72px] min-w-0">
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="text-sm font-bold">Live Events</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <LiveEventFeed maxHeight="560px" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
