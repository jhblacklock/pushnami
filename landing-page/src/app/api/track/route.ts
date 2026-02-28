import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const METRICS_URL = process.env.METRICS_SERVICE_URL ?? 'http://localhost:3002';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const cookieStore = await cookies();
    const visitorId = cookieStore.get('visitor_id')?.value;
    if (!visitorId) {
      return NextResponse.json({ error: 'No visitor ID' }, { status: 400 });
    }

    const body = await req.json();
    const { eventType, eventData, experimentId, variant, pageUrl } = body;

    if (!eventType || !experimentId || !variant) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const metricsRes = await fetch(`${METRICS_URL}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId,
        eventType,
        eventData: eventData ?? {},
        experimentId,
        variant,
        pageUrl,
      }),
    });

    if (!metricsRes.ok) {
      console.error('Metrics service error:', await metricsRes.text());
      return NextResponse.json({ error: 'Failed to track event' }, { status: 502 });
    }

    const result = await metricsRes.json();
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Track route error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
