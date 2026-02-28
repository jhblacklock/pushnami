export type TrackPayload = {
  eventType: string;
  experimentId: string;
  variant: string;
  eventData?: Record<string, unknown>;
  pageUrl?: string;
};

export async function track(payload: TrackPayload): Promise<void> {
  await fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
