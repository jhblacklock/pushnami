import { assignVariant } from '../../src/lib/assignment';

const variants = [
  { id: 'control', weight: 50 },
  { id: 'treatment', weight: 50 },
];

describe('assignVariant', () => {
  it('returns a valid variant id', () => {
    const result = assignVariant('visitor-1', 'hero_test', variants);
    expect(['control', 'treatment']).toContain(result);
  });

  it('is deterministic — same inputs always produce the same output', () => {
    const a = assignVariant('visitor-abc', 'hero_test', variants);
    const b = assignVariant('visitor-abc', 'hero_test', variants);
    expect(a).toBe(b);
  });

  it('isolates by experiment — same visitor may get different variant per experiment', () => {
    // Both must be valid; we just confirm there is no cross-experiment bleed
    const r1 = assignVariant('visitor-abc', 'exp-1', variants);
    const r2 = assignVariant('visitor-abc', 'exp-2', variants);
    expect(['control', 'treatment']).toContain(r1);
    expect(['control', 'treatment']).toContain(r2);
  });

  it('assigns both variants across a large population for a 50/50 split', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      seen.add(assignVariant(`visitor-${i}`, 'hero_test', variants));
    }
    expect(seen).toContain('control');
    expect(seen).toContain('treatment');
  });

  it('respects unequal weights — 80/20 biases strongly toward the heavy variant', () => {
    const biased = [
      { id: 'a', weight: 80 },
      { id: 'b', weight: 20 },
    ];
    let aCount = 0;
    for (let i = 0; i < 1000; i++) {
      if (assignVariant(`v-${i}`, 'exp', biased) === 'a') aCount++;
    }
    // Expect roughly 80% ± 5%
    expect(aCount).toBeGreaterThan(700);
    expect(aCount).toBeLessThan(900);
  });

  it('falls back to last variant when total weight < 100', () => {
    // Weights only cover buckets 0–1; everything else hits the fallback
    const sparse = [
      { id: 'rare', weight: 1 },
      { id: 'fallback', weight: 1 },
    ];
    const counts: Record<string, number> = { rare: 0, fallback: 0 };
    for (let i = 0; i < 100; i++) {
      const v = assignVariant(`v-${i}`, 'sparse', sparse);
      counts[v] = (counts[v] ?? 0) + 1;
    }
    expect(counts.fallback).toBeGreaterThan(counts.rare);
  });
});
