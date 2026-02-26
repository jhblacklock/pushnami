import type { CSSProperties } from 'react';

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
      <div style={{
        background: '#fff', borderRadius: 12, padding: 32,
        border: '1px solid #e5e7eb', color: '#6b7280',
        textAlign: 'center', marginTop: 12,
      }}>
        No data yet for <strong>{experimentId}</strong>. Visit the landing page to generate events.
      </div>
    );
  }

  const allEventTypes = Array.from(
    new Set(Object.values(stats.variants).flatMap((v) => Object.keys(v.events)))
  ).sort();

  const variantNames = Object.keys(stats.variants).sort();

  return (
    <div style={{
      background: '#fff', borderRadius: 12,
      border: '1px solid #e5e7eb', overflow: 'hidden', marginTop: 12,
    }}>
      <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', background: '#f8fafc' }}>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#374151' }}>
          Event Statistics
        </h3>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              <th style={thStyle}>Metric</th>
              {variantNames.map((v) => (
                <th key={v} style={{ ...thStyle, textTransform: 'capitalize' }}>
                  {v}
                  <span style={{
                    display: 'block', fontSize: 11, fontWeight: 400,
                    color: '#9ca3af', marginTop: 2,
                  }}>
                    {stats.variants[v].total_visitors} visitors
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allEventTypes.map((evt, i) => (
              <tr key={evt} style={{ background: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                <td style={tdStyle}>
                  <code style={{ fontSize: 13, background: '#f3f4f6', padding: '2px 6px', borderRadius: 4 }}>
                    {evt}
                  </code>
                </td>
                {variantNames.map((v) => (
                  <td key={v} style={{ ...tdStyle, textAlign: 'center', fontWeight: 600 }}>
                    {stats.variants[v].events[evt] ?? 0}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle: CSSProperties = {
  padding: '12px 20px',
  textAlign: 'left',
  fontSize: 13,
  fontWeight: 600,
  color: '#374151',
  borderBottom: '1px solid #e5e7eb',
};

const tdStyle: CSSProperties = {
  padding: '12px 20px',
  fontSize: 14,
  color: '#374151',
  borderBottom: '1px solid #f3f4f6',
};
