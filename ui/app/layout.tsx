import type { Metadata } from 'next';
import { IBM_Plex_Mono, Instrument_Sans, Newsreader } from 'next/font/google';
import AppShell from '@/components/shell/AppShell';
import { SearchProvider } from '@/lib/search';
import { themeBootScript } from '@/lib/themeScript';
import { ToastProvider } from '@/lib/toast';
import './globals.css';

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-instrument',
  display: 'swap',
});

const serif = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cairn — research desk',
  description:
    'Search the web, understand complex topics, and build knowledge from sources you can check.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The boot script stamps data-theme before hydration, so the server HTML
    // is expected to differ on this one element.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <head>
        {/* Applies the stored palette before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <ToastProvider>
          <SearchProvider>
            <AppShell>{children}</AppShell>
          </SearchProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
