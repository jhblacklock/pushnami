import { NextRequest, NextResponse } from 'next/server';

const METRICS_SERVICE_URL = process.env.METRICS_SERVICE_URL ?? 'http://localhost:3002';

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const experimentId = searchParams.get('experimentId');

    if (!experimentId) {
      return NextResponse.json({ error: 'experimentId is required' }, { status: 400 });
    }

    const res = await fetch(
      `${METRICS_SERVICE_URL}/stats?experimentId=${encodeURIComponent(experimentId)}`,
      { cache: 'no-store' },
    );

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    console.error('Stats proxy error:', err);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 502 });
  }
}
