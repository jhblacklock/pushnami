import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pushnami Admin',
  description: 'Admin dashboard for managing experiments and feature toggles',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, fontFamily: 'system-ui, sans-serif', backgroundColor: '#f3f4f6' }}>
        <nav style={{
          background: '#1e293b', color: '#fff',
          padding: '0 24px', height: 56,
          display: 'flex', alignItems: 'center', gap: 32,
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <span style={{ fontWeight: 700, fontSize: 18 }}>Pushnami Admin</span>
          <a href="/" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 14 }}>Dashboard</a>
          <a href="/toggles" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 14 }}>Feature Toggles</a>
        </nav>
        <main style={{ padding: '32px 24px', maxWidth: 1100, margin: '0 auto' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
