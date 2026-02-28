export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const upstream = await fetch('http://metrics-service:3002/events/stream', {
    signal: request.signal,
    headers: { Accept: 'text/event-stream' },
  });
  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'X-Accel-Buffering': 'no',
    },
  });
}
