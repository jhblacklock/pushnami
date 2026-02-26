import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pushnami — Build Something Great',
  description: 'The platform that helps you ship faster.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, backgroundColor: '#f9fafb' }}>
        {children}
      </body>
    </html>
  );
}
