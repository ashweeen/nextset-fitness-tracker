import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Condensed } from 'next/font/google';
import './globals.css';

// Downloaded at build time and served from this app, so nothing is fetched from Google when you use it.
const body = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-barlow', display: 'swap' });
const heading = Barlow_Condensed({ subsets: ['latin'], weight: ['600'], variable: '--font-barlow-condensed', display: 'swap' });

export const metadata: Metadata = {
  title: 'NextSet',
  description: 'Personal workout tracker',
  appleWebApp: { capable: true, title: 'NextSet' },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#1f2937' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
