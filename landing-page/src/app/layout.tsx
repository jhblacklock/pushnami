import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pushnami — Build Something Great',
  description: 'The platform that helps you ship faster.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  );
}
