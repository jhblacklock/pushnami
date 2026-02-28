import { createHash } from 'crypto';

/*   Here's the idea step by step:

  1. Hash the visitorId + experimentId together → you get a long hex string like a3f9c2b1...
  2. Take the first 8 characters of that hex string and convert to a number. That number gets % 100, giving you a value from 0 to 99 — that's the "bucket."
  3. Walk the variant list by cumulative weight. Say you have two variants, A (weight 50) and B (weight 50):
    - If bucket < 50 → variant A
    - If bucket < 100 → variant B

  The key insight: the same visitor always gets the same bucket for the same experiment, because SHA-256 is deterministic. So a visitor assigned to variant A today will still be in variant A tomorrow — the assignment is sticky without needing to store anything in a
  database.

  The weights let you do things like 80/20 splits — you're just carving up the 0–99 range proportionally.
*/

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
