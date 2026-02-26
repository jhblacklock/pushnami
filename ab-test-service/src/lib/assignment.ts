import { createHash } from 'crypto';

interface Variant {
  id: string;
  weight: number;
}

export function assignVariant(visitorId: string, experimentId: string, variants: Variant[]): string {
  const hash = createHash('sha256').update(`${visitorId}:${experimentId}`).digest('hex');
  const bucket = parseInt(hash.slice(0, 8), 16) % 100; // 0-99
  let cumulative = 0;
  for (const v of variants) {
    cumulative += v.weight;
    if (bucket < cumulative) return v.id;
  }
  return variants[variants.length - 1].id;
}
