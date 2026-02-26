'use client';

import { useState, useTransition } from 'react';

interface Experiment {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  variants: { id: string; weight: number }[];
  created_at: string;
}

interface ExperimentCardProps {
  experiment: Experiment;
}

export default function ExperimentCard({ experiment }: ExperimentCardProps) {
  const [isActive, setIsActive] = useState(experiment.is_active);
  const [isPending, startTransition] = useTransition();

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

  return (
    <div style={{
      background: '#fff', borderRadius: 12,
      border: `2px solid ${isActive ? '#2563eb' : '#e5e7eb'}`,
      padding: '20px 24px',
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', gap: 24,
      opacity: isPending ? 0.7 : 1,
    }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
            {experiment.name}
          </h2>
          <span style={{
            fontSize: 12, fontWeight: 600,
            padding: '2px 10px', borderRadius: 999,
            background: isActive ? '#dbeafe' : '#f3f4f6',
            color: isActive ? '#1d4ed8' : '#6b7280',
          }}>
            {isActive ? 'ACTIVE' : 'PAUSED'}
          </span>
        </div>
        {experiment.description && (
          <p style={{ margin: '0 0 8px', fontSize: 13, color: '#6b7280' }}>{experiment.description}</p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {experiment.variants.map((v) => (
            <span key={v.id} style={{
              fontSize: 12, background: '#f1f5f9',
              padding: '2px 10px', borderRadius: 999, color: '#475569',
            }}>
              {v.id}: {v.weight}%
            </span>
          ))}
        </div>
      </div>
      <button
        onClick={toggleActive}
        disabled={isPending}
        style={{
          padding: '10px 20px', borderRadius: 8,
          border: `1px solid ${isActive ? '#fca5a5' : '#86efac'}`,
          background: isActive ? '#fff5f5' : '#f0fdf4',
          color: isActive ? '#dc2626' : '#16a34a',
          cursor: isPending ? 'not-allowed' : 'pointer',
          fontWeight: 600, fontSize: 14,
          whiteSpace: 'nowrap', fontFamily: 'inherit',
        }}
      >
        {isPending ? '…' : isActive ? 'Pause' : 'Activate'}
      </button>
    </div>
  );
}
