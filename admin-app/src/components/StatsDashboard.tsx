import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface StatsResponse {
  experimentId: string;
  variants: Record<string, { total_visitors: number; events: Record<string, number> }>;
}

interface StatsDashboardProps {
  stats: StatsResponse | null;
  experimentId: string;
}

export default function StatsDashboard({ stats, experimentId }: StatsDashboardProps) {
  if (!stats || Object.keys(stats.variants).length === 0) {
    return (
      <p className="m-0 text-sm text-muted-foreground">
        No data yet for <strong>{experimentId}</strong>. Visit the landing page to generate events.
      </p>
    );
  }

  const allEventTypes = Array.from(
    new Set(Object.values(stats.variants).flatMap((v) => Object.keys(v.events))),
  ).sort();

  const variantNames = Object.keys(stats.variants).sort();

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Metric</TableHead>
            {variantNames.map((v) => (
              <TableHead key={v} className="font-semibold capitalize">
                {v}
                <span className="mt-0.5 block text-[11px] font-normal text-muted-foreground">
                  {stats.variants[v].total_visitors} visitors
                </span>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {allEventTypes.map((evt, i) => (
            <TableRow key={evt} className={i % 2 === 0 ? 'bg-background' : 'bg-muted/30'}>
              <TableCell>
                <code className="rounded bg-muted px-1.5 py-0.5 text-[13px]">{evt}</code>
              </TableCell>
              {variantNames.map((v) => (
                <TableCell key={v} className="text-center font-semibold tabular-nums">
                  {stats.variants[v].events[evt] ?? 0}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
