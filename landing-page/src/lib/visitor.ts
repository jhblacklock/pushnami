import { cookies } from 'next/headers';
import { randomUUID } from 'crypto';

export async function getOrCreateVisitorId(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get('visitor_id');
  if (existing) return existing.value;
  return randomUUID();
}
