'use client';

import { useState, useTransition } from 'react';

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
    setCurrentValue(newValue); // optimistic
    startTransition(async () => {
      try {
        const res = await fetch(`/api/toggles/${encodeURIComponent(toggle.key)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: newValue }),
        });
        if (!res.ok) {
          setCurrentValue(currentValue); // revert on failure
        }
      } catch {
        setCurrentValue(currentValue);
      }
    });
  }

  async function handleStringChange(val: string) {
    setCurrentValue(val); // optimistic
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
    <div style={{
      background: '#fff', borderRadius: 12,
      border: '1px solid #e5e7eb',
      padding: '20px 24px',
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', gap: 24,
      opacity: isPending ? 0.7 : 1,
      transition: 'opacity 0.15s',
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <code style={{
            fontSize: 14, fontWeight: 600, color: '#1e293b',
            background: '#f1f5f9', padding: '2px 8px', borderRadius: 4,
          }}>{toggle.key}</code>
          {isPending && <span style={{ fontSize: 12, color: '#9ca3af' }}>Saving…</span>}
        </div>
        <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>{toggle.description}</p>
      </div>

      <div>
        {isBool && (
          <button
            onClick={handleBoolToggle}
            disabled={isPending}
            style={{
              width: 52, height: 28, borderRadius: 14,
              border: 'none', cursor: isPending ? 'not-allowed' : 'pointer',
              backgroundColor: currentValue ? '#2563eb' : '#d1d5db',
              position: 'relative', transition: 'background-color 0.2s',
              flexShrink: 0,
            }}
            aria-label={`Toggle ${toggle.key}`}
          >
            <span style={{
              position: 'absolute', top: 3,
              left: currentValue ? 27 : 3,
              width: 22, height: 22,
              borderRadius: '50%', background: '#fff',
              transition: 'left 0.2s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }} />
          </button>
        )}
        {isString && (
          <select
            value={currentValue as string}
            disabled={isPending}
            onChange={(e) => handleStringChange(e.target.value)}
            style={{
              padding: '8px 12px', borderRadius: 8,
              border: '1px solid #d1d5db', fontSize: 14,
              background: '#fff', cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <option value="primary">primary</option>
            <option value="urgency">urgency</option>
          </select>
        )}
      </div>
    </div>
  );
}
