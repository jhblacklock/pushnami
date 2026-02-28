import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pushnami Admin',
  description: 'Admin dashboard for managing experiments and feature toggles',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 font-sans antialiased">
        <nav className="sticky top-0 z-50 flex h-14 items-center gap-8 bg-slate-900 px-6 text-white">
          <span className="text-lg font-bold">Pushnami Admin</span>
          <Link
            href="/"
            className="text-sm text-slate-400 no-underline transition-colors hover:text-white"
          >
            Dashboard
          </Link>
          <Link
            href="/toggles"
            className="text-sm text-slate-400 no-underline transition-colors hover:text-white"
          >
            Feature Toggles
          </Link>
        </nav>
        <main className="mx-auto max-w-[1400px] px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
