'use client';

import { useState, useTransition } from 'react';
import StatsDashboard from './StatsDashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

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

interface VariantStats {
  total_visitors: number;
  events: Record<string, number>;
}

interface StatsResponse {
  experimentId: string;
  variants: Record<string, VariantStats>;
}

interface ExperimentCardProps {
  experiment: Experiment;
  stats: StatsResponse | null;
  toggles: FeatureToggle[];
}

const VARIANT_CLASSES: Record<
  string,
  { border: string; bg: string; label: string; topBorder: string }
> = {
  control: {
    border: 'border-l border-gray-200',
    bg: 'bg-gray-50',
    label: 'text-gray-500',
    topBorder: 'border-t-2 border-t-gray-200',
  },
  treatment: {
    border: 'border-l border-gray-200',
    bg: 'bg-blue-50',
    label: 'text-blue-600',
    topBorder: 'border-t-2 border-t-blue-200',
  },
  treatment_b: {
    border: 'border-l border-gray-200',
    bg: 'bg-violet-50',
    label: 'text-violet-600',
    topBorder: 'border-t-2 border-t-violet-200',
  },
};

function variantClasses(name: string) {
  return VARIANT_CLASSES[name] ?? VARIANT_CLASSES.control;
}

function conversionRate(variant: VariantStats): number {
  if (!variant.total_visitors) return 0;
  return ((variant.events['signup'] ?? 0) / variant.total_visitors) * 100;
}

function liftVsControl(treatment: VariantStats, control: VariantStats): number | null {
  const cr = conversionRate(control);
  if (!cr) return null;
  return (conversionRate(treatment) / cr - 1) * 100;
}

function findWinner(
  variantNames: string[],
  variantData: Record<string, VariantStats>,
): string | null {
  const controlName = variantNames.find((n) => n === 'control');
  if (!controlName) return null;
  const control = variantData[controlName];

  let winner: string | null = null;
  let bestCR = conversionRate(control);

  for (const name of variantNames) {
    if (name === 'control') continue;
    const v = variantData[name];
    if (v.total_visitors < 100) continue;
    const lift = liftVsControl(v, control);
    if (lift === null || lift < 5) continue;
    const cr = conversionRate(v);
    if (cr > bestCR) {
      bestCR = cr;
      winner = name;
    }
  }
  return winner;
}

export default function ExperimentCard({ experiment, stats, toggles }: ExperimentCardProps) {
  const [isActive, setIsActive] = useState(experiment.is_active);
  const [isPending, startTransition] = useTransition();
  const [showRaw, setShowRaw] = useState(false);

  async function toggleActive() {
    const newValue = !isActive;
    setIsActive(newValue);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/experiments/${encodeURIComponent(experiment.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active: newValue }),
        });
        if (!res.ok) setIsActive(isActive);
      } catch {
        setIsActive(isActive);
      }
    });
  }

  const variantNames = stats
    ? Object.keys(stats.variants).sort()
    : experiment.variants.map((v) => v.id);
  const controlStats = stats?.variants['control'];
  const winner = stats ? findWinner(variantNames, stats.variants) : null;

  const relatedToggles = toggles.filter(
    (t) =>
      t.key.toLowerCase().includes(experiment.id.toLowerCase()) ||
      t.description.toLowerCase().includes(experiment.id.toLowerCase()),
  );

  return (
    <Card
      className={cn(
        'overflow-hidden transition-opacity',
        isActive ? 'border-2 border-blue-500' : 'border-2 border-border',
        isPending && 'opacity-70',
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-6 border-b border-border px-6 py-4">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2.5">
            <h2 className="m-0 text-balance text-lg font-bold text-gray-900">{experiment.name}</h2>
            <Badge
              variant="outline"
              className={cn(
                isActive
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-gray-100 text-gray-500',
              )}
            >
              {isActive ? 'ACTIVE' : 'PAUSED'}
            </Badge>
          </div>
          {experiment.description ? (
            <p className="m-0 text-sm text-muted-foreground">{experiment.description}</p>
          ) : null}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleActive}
          disabled={isPending}
          className={cn(
            'shrink-0 font-semibold',
            isActive
              ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700'
              : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100',
          )}
        >
          {isPending ? '…' : isActive ? 'Pause' : 'Activate'}
        </Button>
      </div>

      {/* Variant performance panels */}
      <div
        className="grid border-b border-border"
        style={{ gridTemplateColumns: `repeat(${variantNames.length}, 1fr)` }}
      >
        {variantNames.map((name, idx) => {
          const v = stats?.variants[name];
          const lift =
            v && controlStats && name !== 'control' ? liftVsControl(v, controlStats) : null;
          const isWinner = winner === name;
          const vc = variantClasses(name);

          return (
            <div
              key={name}
              className={cn(
                'p-5',
                vc.bg,
                idx > 0 && 'border-l border-gray-200',
                isWinner ? 'border-t-2 border-t-green-500' : vc.topBorder,
              )}
            >
              <div className="mb-2.5 flex items-center gap-2">
                <span className={cn('text-xs font-bold capitalize', vc.label)}>{name}</span>
                {isWinner && (
                  <Badge className={cn(
                    'h-auto rounded border px-1.5 py-0',
                    'text-[11px]',
                    'border-green-300 bg-green-100 text-green-700',
                  )}>
                    WINNER
                  </Badge>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Metric label="Visitors" value={v ? v.total_visitors.toLocaleString() : '—'} />
                {v && (
                  <Metric
                    label="Clicks (CTR)"
                    value={
                      v.total_visitors
                        ? `${(v.events['click'] ?? 0).toLocaleString()} (${(((v.events['click'] ?? 0) / v.total_visitors) * 100).toFixed(1)}%)`
                        : '—'
                    }
                  />
                )}
                {v && (
                  <Metric
                    label="Signups (CR)"
                    value={
                      v.total_visitors
                        ? `${(v.events['signup'] ?? 0).toLocaleString()} (${(((v.events['signup'] ?? 0) / v.total_visitors) * 100).toFixed(1)}%)`
                        : '—'
                    }
                    bold
                  />
                )}
                {name !== 'control' && (
                  <>
                    <div className="my-0.5 border-t border-gray-200" />
                    <Metric
                      label="Signup lift"
                      value={lift !== null ? `${lift >= 0 ? '+' : ''}${lift.toFixed(1)}%` : '—'}
                      color={
                        lift === null ? undefined : lift >= 0 ? 'text-green-700' : 'text-red-600'
                      }
                      bold
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature toggle chips */}
      {relatedToggles.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-6 py-2.5">
          <span className="text-xs font-semibold text-gray-400">Toggles:</span>
          {relatedToggles.map((t) => (
            <a
              key={t.key}
              href="/toggles"
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-xs font-semibold no-underline transition-colors',
                t.is_enabled
                  ? 'border-green-300 bg-green-100 text-green-700'
                  : 'border-gray-200 bg-gray-100 text-gray-500',
              )}
            >
              {t.key}
            </a>
          ))}
        </div>
      )}

      {/* Collapsible raw data */}
      <div className="px-6 py-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowRaw((v) => !v)}
          className="h-auto px-0 py-1 font-normal text-muted-foreground hover:bg-transparent"
        >
          <span className="mr-1 text-[10px]">{showRaw ? '▼' : '▶'}</span>
          Raw event data
        </Button>
        {showRaw && (
          <div className="mb-2 mt-2">
            <StatsDashboard stats={stats} experimentId={experiment.id} />
          </div>
        )}
      </div>
    </Card>
  );
}

function Metric({
  label,
  value,
  color,
  bold,
}: {
  label: string;
  value: string;
  color?: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span
        className={cn(
          'text-[11px]',
          bold ? 'font-semibold text-muted-foreground' : 'font-normal text-gray-400',
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          'font-bold tabular-nums',
          bold ? 'text-[15px]' : 'text-[13px]',
          color ?? 'text-gray-900',
        )}
      >
        {value}
      </span>
    </div>
  );
}
