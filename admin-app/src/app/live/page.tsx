import LiveEventFeed from '../../components/LiveEventFeed';

export default function LivePage() {
  return (
    <main style={{ padding: '2rem' }}>
      <h1 style={{ marginBottom: '1rem' }}>Live Events</h1>
      <LiveEventFeed />
    </main>
  );
}
