'use client';

import { useState, useTransition } from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface FeatureToggle {
  key: string;
  value: unknown;
  description: string;
  updated_at: string;
}

interface ToggleControlProps {
  toggle: FeatureToggle;
}

export default function ToggleControl({ toggle }: ToggleControlProps) {
  const [currentValue, setCurrentValue] = useState(toggle.value);
  const [isPending, startTransition] = useTransition();

  const isBool = typeof currentValue === 'boolean';
  const isString = typeof currentValue === 'string';

  async function handleBoolToggle() {
    const newValue = !currentValue;
    setCurrentValue(newValue);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/toggles/${encodeURIComponent(toggle.key)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: newValue }),
        });
        if (!res.ok) {
          setCurrentValue(currentValue);
        }
      } catch {
        setCurrentValue(currentValue);
      }
    });
  }

  async function handleStringChange(val: string) {
    setCurrentValue(val);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/toggles/${encodeURIComponent(toggle.key)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: val }),
        });
        if (!res.ok) {
          setCurrentValue(currentValue);
        }
      } catch {
        setCurrentValue(currentValue);
      }
    });
  }

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-6',
        'rounded-xl border border-border px-6 py-5',
        'bg-card transition-opacity',
      )}
      style={{ opacity: isPending ? 0.7 : 1 }}
    >
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <code className="rounded bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-800">
            {toggle.key}
          </code>
          {isPending && <span className="text-xs text-muted-foreground">Saving…</span>}
        </div>
        <p className="m-0 text-sm text-muted-foreground">{toggle.description}</p>
      </div>

      <div>
        {isBool && (
          <Switch
            checked={currentValue as boolean}
            onCheckedChange={handleBoolToggle}
            disabled={isPending}
            aria-label={`Toggle ${toggle.key}`}
          />
        )}
        {isString && (
          <select
            value={currentValue as string}
            disabled={isPending}
            onChange={(e) => handleStringChange(e.target.value)}
            className="cursor-pointer rounded-lg border border-input bg-background px-3 py-2 font-sans text-sm"
          >
            <option value="primary">primary</option>
            <option value="urgency">urgency</option>
          </select>
        )}
      </div>
    </div>
  );
}
