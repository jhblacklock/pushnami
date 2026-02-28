import { NextRequest, NextResponse } from 'next/server';

const AB_SERVICE_URL = process.env.AB_TEST_SERVICE_URL ?? 'http://localhost:3003';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await req.json();

    const res = await fetch(`${AB_SERVICE_URL}/experiments/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    console.error('Experiment proxy error:', err);
    return NextResponse.json({ error: 'Failed to update experiment' }, { status: 502 });
  }
}
